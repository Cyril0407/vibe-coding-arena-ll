(() => {
  const worlds = globalThis.FLAMEL_WORLDS;
  if (!Array.isArray(worlds) || worlds.length === 0) throw new Error('Les configurations des univers sont absentes.');
  const requestedWorld = new URLSearchParams(location.search).get('world');
  const readyWorlds = worlds.filter((entry) => entry.status === 'ready');
  if (readyWorlds.length === 0) throw new Error('Aucun univers prêt à jouer.');
  function readStored(key) {
    try { return JSON.parse(globalThis.localStorage?.getItem(key) || 'null'); }
    catch { return null; }
  }
  function storeValue(key, value) {
    try { globalThis.localStorage?.setItem(key, JSON.stringify(value)); }
    catch { /* La maquette reste utilisable quand le stockage est indisponible. */ }
  }
  const savedWorld = readStored('flamel.mockup.world');
  const savedProfile = readStored('flamel.mockup.profile');
  const rememberedWorld = readyWorlds.find((entry) => entry.id === savedWorld);
  const previewWorld = worlds.find((entry) => entry.id === requestedWorld);
  const state = {
    worldId: (previewWorld || rememberedWorld || readyWorlds[0]).id,
    hasWorldChoice: !!rememberedWorld,
    profile: savedProfile && typeof savedProfile.nickname === 'string' && savedProfile.nickname.trim() ? savedProfile : null,
    encounter: 0,
  };
  const screenStates = new Map();

  function world(id = state.worldId) {
    const selected = worlds.find((entry) => entry.id === id);
    if (!selected) throw new Error(`Univers inconnu : ${id}`);
    if (!selected.ui) throw new Error(`Thème d'interface absent : ${id}`);
    return selected;
  }

  function asset(current, filename) {
    return new URL(`${current.id}/${filename}`, globalThis.FLAMEL_ASSET_BASE).href;
  }

  function character(id, current) {
    const config = globalThis.FLAMEL_CHARACTERS?.[id];
    const variant = config?.worldSprites && Object.hasOwn(config.worldSprites, current.id)
      ? config.worldSprites[current.id] : config?.sprites[current.style];
    if (!variant) throw new Error(`Personnage transverse absent : ${id} (${current.style})`);
    return { ...config, ...variant, sprite: new URL(`..${variant.sprite}`, globalThis.FLAMEL_ASSET_BASE).href };
  }

  function selectWorld(id) {
    if (!worlds.some((entry) => entry.id === id)) throw new Error(`Univers inconnu : ${id}`);
    state.worldId = id;
    if (world(id).status === 'ready') {
      state.hasWorldChoice = true;
      storeValue('flamel.mockup.world', id);
    }
    document.getElementById('flamel-world-select').value = id;
    document.dispatchEvent(new Event('flamelworldchange'));
  }

  function placedSprite(point, layout) {
    const [x, y] = point.map((value) => value * layout.scale);
    const [width, height] = layout.sprite.map((value) => value * layout.scale);
    return `left:${x}px;top:${y}px;width:${width}px;height:${height}px`;
  }

  const accentColors = new Set(['#E8B54A', '#FFC94A', '#5B3FA8', '#7B5BD6', '#A1306E']);
  const mutedColors = new Set(['#A9AFD6', '#C9CDE8', '#6B5A3A', '#5E5446', '#5E5A72', '#6B4A78', '#6B6B6B']);
  const elevatedColors = new Set(['#14172E', '#2C3366', '#0B0D1C', '#F4E9D3', '#F5F4FA', '#F0EEF6', '#EFEAFB', '#3A4176', '#E3D6B5']);
  const correctColors = new Set(['#8EE0A6', '#CFF2D8', '#3E8E5E', '#BDEBC8']);
  const incorrectColors = new Set(['#FF9AA8', '#FFD9DE']);

  function themeStyle(source) {
    let accentBackground = false;
    const themed = source.replace(/(^|;)\s*([a-z-]+)\s*:\s*([^;]*)/gi, (declaration, separator, property, raw) => {
      const value = raw.trim();
      const color = value.toUpperCase();
      if (value.includes('{{')) return declaration;
      if (property === 'background' || property === 'background-color') {
        if (value === 'transparent' || value === 'none' || value.includes('var(')) return declaration;
        let token = 'surface';
        if (accentColors.has(color)) { token = 'accent'; accentBackground = true; }
        else if (elevatedColors.has(color)) token = 'elevated';
        else if (correctColors.has(color)) return `${separator}${property}:color-mix(in srgb,var(--fm-success) 18%,var(--fm-surface))`;
        else if (incorrectColors.has(color)) return `${separator}${property}:color-mix(in srgb,var(--fm-danger) 18%,var(--fm-surface))`;
        else if (color === '#5FC48A') token = 'success';
        else if (['#F2546A', '#E05A6B'].includes(color)) token = 'danger';
        return `${separator}${property}:var(--fm-${token})`;
      }
      if (property === 'color') return `${separator}color:${mutedColors.has(color) ? 'var(--fm-muted)' : 'inherit'}`;
      if (property === 'font-family') return `${separator}font-family:var(--fm-font)`;
      if (property === 'border-radius' && !value.includes('%') && value !== '99px') return `${separator}border-radius:var(--fm-radius)`;
      if (/^(border|border-top|border-bottom|border-left|border-right|outline)$/.test(property) && value !== '0') {
        return `${separator}${property}:${value.replace(/[\d.]+px/, 'var(--fm-border-width)').replace(/#[\da-f]{3,8}\b/gi, 'var(--fm-border)')}`;
      }
      if (property === 'box-shadow') return `${separator}box-shadow:${value.replace(/#[\da-f]{3,8}\b/gi, 'var(--fm-border)')}`;
      return declaration;
    });
    return themed + (accentBackground ? ';color:var(--fm-accent-ink)' : '');
  }

  function themeValues(value) {
    if (Array.isArray(value)) return value.map(themeValues);
    if (value !== null && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, themeValues(entry)]));
    if (typeof value === 'string' && /(?:^|;)\s*(?:background|color|border|font-family)\s*:/.test(value)) return themeStyle(value);
    return value;
  }

  function themeVariables(current) {
    const ui = current.ui;
    return Object.entries({
      background: ui.background, surface: ui.surface, elevated: ui.elevated,
      ink: ui.ink, muted: ui.muted, accent: ui.accent, 'accent-ink': ui.accentInk,
      border: ui.border, success: ui.success, danger: ui.danger, radius: ui.radius,
      'border-width': ui.borderWidth, font: ui.fontFamily,
      frame: ui.frame === null ? 'none' : `url("${asset(current, ui.frame)}")`,
    }).map(([key, value]) => `--fm-${key}:${value}`).join(';');
  }

  function values(screen, base) {
    const current = world();
    const layout = current.layout;
    const encounterIndex = state.encounter;
    const isBoss = encounterIndex === current.zones.length;
    const encounter = isBoss ? current.boss : current.zones[encounterIndex];
    const items = [current.items.shield, current.items.hint, current.items.fiftyFifty, ...current.items.relics];
    const advisor = character('sybille', current);
    const flamel = character('flamel', current);
    const companions = [...current.npcs.map((npc) => ({ ...npc, sprite: asset(current, npc.sprite) })), advisor];
    const roles = ['Mentor · les notions', 'Professeure · les exemples', 'Marchand · les jokers', advisor.role];
    const routes = ['Lecon.dc.html', 'Lecon.dc.html', 'Profil.dc.html', 'Orientation.dc.html'];
    const enemyName = isBoss ? current.boss.name : encounter.enemyName;
    const extra = {
      assetStyle: current.style,
      worldId: current.id,
      worldThemeStyle: themeVariables(current),
      worldName: current.name,
      worldDescription: current.description,
      hpName: current.vocab.hp,
      attackName: current.vocab.damage,
      currencyName: current.vocab.currency,
      teacherName: current.npcs[1].name,
      worldIcon: asset(current, current.icon),
      hubName: current.vocab.hub,
      adventureStart: current.vocab.adventureStart,
      hubUrl: asset(current, current.hub),
      playerUrl: asset(current, current.player.front),
      guideUrl: asset(current, current.npcs[0].sprite),
      guideName: current.npcs[0].name,
      advisorUrl: advisor.sprite,
      advisorName: advisor.name,
      flamelUrl: flamel.sprite,
      flamelName: flamel.name,
      hasWorldChoice: state.hasWorldChoice,
      noWorldChoice: !state.hasWorldChoice,
      hasProfile: !!state.profile,
      noProfile: !state.profile,
      displayName: state.profile?.nickname || 'Lina',
      worldNext: state.profile ? 'Menu.dc.html' : 'Accueil.dc.html',
      tutorialNext: state.profile ? 'Menu.dc.html' : 'CreationProfil.dc.html',
      confirmWorld: () => {
        if (world().status !== 'ready') return;
        selectWorld(state.worldId);
        location.hash = state.profile ? 'ecran-menu' : 'ecran-accueil';
      },
      hubStageStyle: `width:${layout.hubSize[0] * layout.scale}px;height:${layout.hubSize[1] * layout.scale}px`,
      hubPlayerStyle: placedSprite(layout.player, layout),
      residents: companions.map((npc, index) => ({
        name: npc.name, shortName: npc.name.split(',')[0],
        sprite: npc.sprite, href: routes[index],
        pos: placedSprite(layout.hub[index], layout),
      })),
      mapUrl: asset(current, current.map),
      nodes: [...current.zones.map((zone) => zone.name), current.boss.name].map((name, index) => ({
        name, num: index === current.zones.length ? '★' : String(index + 1),
        pos: `left:${layout.nodes[index][0] * layout.scale - layout.mapOffset}px;top:${layout.nodes[index][1] * layout.scale - layout.mapOffset}px`,
        pick: () => {
          state.encounter = index;
          screenStates.delete('combat');
          screenStates.delete('combat-pirate');
          location.hash = 'ecran-combat';
        },
      })),
      enemyName,
      battleBg: asset(current, isBoss ? current.boss.bg : encounter.bg),
      enemyUrl: asset(current, isBoss ? current.boss.sprite : encounter.enemy),
      enemyClass: isBoss ? 'fm-enemy fm-boss' : 'fm-enemy',
      playerBackUrl: asset(current, current.player.back),
      playerBattleAlt: current.id === 'espace' ? 'Le Petit-Orbite, votre vaisseau' : current.id === 'pirate' ? 'L’Astrée, votre brick aux voiles ivoire' : 'Lina face à la rencontre',
      battleTaunt: current.id === 'pirate' ? 'À vos postes ! Une bonne réponse, et nos canons font feu.' : 'Personne ne passe sans répondre !',
      battleSuccess: current.id === 'pirate' ? 'Touché ! Belle salve.' : 'Juste',
      battleFailure: current.id === 'pirate' ? 'La coque est touchée !' : 'Pas tout à fait',
      battleProtection: current.id === 'pirate' ? 'Renforcer la coque' : 'Utiliser le bouclier',
      hpIconPath: current.id === 'pirate' ? 'M2 5h20v14H2z' : 'M12 21C5 16 2 12 2 7a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 5-3 9-10 14Z',
      bossName: current.boss.name,
      relicUrl: asset(current, current.items.relics[0].sprite),
      relicName: current.items.relics[0].name,
      relicDescription: current.items.relics[0].description,
      shieldUrl: asset(current, current.items.shield.sprite), shieldName: current.items.shield.name,
      hintUrl: asset(current, current.items.hint.sprite), hintName: current.items.hint.name,
      fiftyUrl: asset(current, current.items.fiftyFifty.sprite), fiftyName: current.items.fiftyFifty.name,
    };
    if (current.id === 'espace' && ['combat', 'combat-pirate'].includes(screen.id)) {
      extra.trollHp = base.trollHp?.replace('PV', 'points de coque');
      extra.heartsLabel = base.heartsLabel?.replace('Tes cœurs', 'Ton bouclier');
    }
    if (current.id === 'pirate' && ['combat', 'combat-pirate'].includes(screen.id)) {
      extra.trollHp = base.trollHp?.replace('PV', 'points de coque');
      extra.heartsLabel = base.heartsLabel?.replace('Tes cœurs', 'Ta coque');
    }
    if (screen.id === 'main') {
      extra.current = current.name;
      extra.worlds = readyWorlds.map((entry) => ({
        id: entry.id, name: entry.name, icon: asset(entry, entry.icon), thumb: asset(entry, entry.hub),
        pressed: String(entry.id === current.id),
        kind: entry.id === 'pirate' ? 'Aventure maritime' : entry.style === 'pixel' ? 'RPG 16 bits' : 'Toon chubby',
        pick: () => selectWorld(entry.id),
        style: `min-height:120px;border-radius:var(--fm-radius);cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:12px 8px;font-family:inherit;color:var(--fm-ink);background:var(--fm-${entry.id === current.id ? 'elevated' : 'surface'});border:var(--fm-border-width) solid var(--fm-${entry.id === current.id ? 'accent' : 'border'})`,
      }));
    }
    if (screen.id === 'bienvenue' && !state.hasWorldChoice) {
      extra.assetStyle = 'brand';
      extra.worldId = 'flamel';
      extra.worldThemeStyle = '';
    }
    if (screen.id === 'creation-profil') {
      extra.nickname = state.profile?.nickname || '';
      extra.ages = Array.from({ length: 11 }, (_, index) => {
        const value = String(index + 8);
        return { value, label: index === 10 ? '18 ans et plus' : value + ' ans', selected: value === (state.profile?.age || '14') };
      });
      extra.levels = ['Primaire', '6e', '5e', '4e', '3e', '2nde', '1re', 'Terminale', 'Études supérieures', 'Adulte'].map((value) => ({ value, selected: value === (state.profile?.level || '3e') }));
      extra.hasAvatar = state.profile?.avatar === 'explorer';
      extra.noAvatar = !extra.hasAvatar;
      extra.saveProfile = (event) => {
        const form = event.currentTarget.closest('form');
        const nickname = form.elements.namedItem('nickname');
        nickname.value = nickname.value.trim();
        if (!form.reportValidity()) return;
        state.profile = Object.fromEntries(new FormData(form));
        storeValue('flamel.mockup.profile', state.profile);
        location.hash = 'ecran-menu';
      };
    }
    if (screen.id === 'hub' || screen.id === 'hub-licorne') extra.pnj = companions.map((npc, index) => ({
      ...base.pnj[index], name: npc.name, role: roles[index],
      sprite: npc.sprite, href: routes[index],
    }));
    if (screen.id === 'profil') {
      extra.items = items.map((item, index) => ({
        name: item.name, sprite: asset(current, item.sprite), kind: index < 3 ? 'Joker' : 'Relique',
      }));
      extra.succes = base.succes.map((entry) => ({...entry, desc: entry.desc.replaceAll('PV', current.vocab.hp)}));
    }
    if (Array.isArray(base.hearts)) extra.hearts = base.hearts.map((color) => /^#[\da-f]{3,8}$/i.test(color) ? (color === '#E3D6B5' ? current.ui.elevated : current.id === 'pirate' ? current.ui.accent : current.ui.danger) : color);
    return extra;
  }

  globalThis.mountFlamelMockup = (screen, instance) => {
    if (typeof instance.setState === 'function') {
      if (screenStates.has(screen.id)) instance.state = { ...screenStates.get(screen.id) };
      const originalSetState = instance.setState.bind(instance);
      instance.setState = (patch) => {
        originalSetState(patch);
        screenStates.set(screen.id, { ...instance.state });
      };
    }
    const original = instance.renderVals.bind(instance);
    instance.renderVals = () => {
      const base = themeValues(original());
      return Object.assign(base, values(screen, base));
    };
  };

  function editTemplate(screen, edit) {
    const body = new DOMParser().parseFromString(`<body>${screen.tpl}</body>`, 'text/html').body;
    edit(body);
    body.firstElementChild.classList.add('flamel-screen');
    body.firstElementChild.setAttribute('data-world-style', '{{assetStyle}}');
    screen.tpl = body.innerHTML;
  }

  function required(root, selector) {
    const node = root.querySelector(selector);
    if (!node) throw new Error(`Élément de maquette absent : ${selector}`);
    return node;
  }

  function insertMarkup(node, markup) {
    const template = document.createElement('template');
    template.innerHTML = markup;
    node.replaceWith(template.content);
  }

  const hubArt = `<div class="fm-hub-stage" style="{{hubStageStyle}}">
    <img class="fm-hub-bg" src="{{hubUrl}}" alt="{{hubName}}">
    <sc-for list="{{residents}}" as="p"><a class="fm-resident" style="{{p.pos}}" href="{{p.href}}" aria-label="{{p.name}}"><img src="{{p.sprite}}" alt=""><span class="fm-resident-name">{{p.shortName}}</span></a></sc-for>
    <img class="fm-hub-player" style="{{hubPlayerStyle}}" src="{{playerUrl}}" alt="Lina, votre aventurière">
  </div>`;
  const mapArt = `<img class="fm-map-bg" src="{{mapUrl}}" alt="Carte de {{worldName}}">
    <sc-for list="{{nodes}}" as="n"><a class="fm-map-node" style="{{n.pos}}" href="Combat.dc.html" onClick="{{n.pick}}" aria-label="Rencontre : {{n.name}}"><span>{{n.num}}</span><strong>{{n.name}}</strong></a></sc-for>`;
  const battleArt = `<div class="fm-battle-stage"><img class="fm-battle-bg" src="{{battleBg}}" alt="Décor de la rencontre"><img class="{{enemyClass}}" src="{{enemyUrl}}" alt="{{enemyName}}"><img class="fm-player-back" src="{{playerBackUrl}}" alt="{{playerBattleAlt}}"></div>`;

  globalThis.prepareFlamelMockup = (screens) => {
    const byId = new Map(screens.map((screen) => [screen.id, screen]));
    const get = (id) => {
      const screen = byId.get(id);
      if (!screen) throw new Error(`Scène de maquette absente : ${id}`);
      return screen;
    };

    editTemplate(get('main'), (body) => {
      const choices = required(body, 'sc-for[as="w"]');
      choices.parentElement.style.gridTemplateColumns = 'repeat(2,minmax(0,1fr))';
      required(choices, 'button').innerHTML = '<img class="fm-world-icon" src="{{w.icon}}" alt=""><span class="fm-world-kind">{{w.kind}}</span><span style="font-weight:800;font-size:13px;line-height:1.15">{{w.name}}</span>';
    });
    get('main').tpl = get('main').tpl.replaceAll('Quêtes de Savoir', 'Flamel');

    editTemplate(get('accueil'), (body) => {
      insertMarkup(required(body, 'svg[aria-label="Nicolas Flamel, l\'alchimiste"]'), '<img class="fm-flamel-portrait" src="{{flamelUrl}}" alt="{{flamelName}}" width="190" height="190">');
      required(body, 'sc-if[value="{{s1}}"]').innerHTML = '<p class="fm-small">Ton pseudo, ton âge et ton niveau seront renseignés à l’étape suivante. Tu peux aussi choisir un avatar.</p>';
      required(body, 'sc-if[value="{{s4}}"]').innerHTML = '<div class="fm-universe-banner"><img src="{{worldIcon}}" alt=""><span>{{worldName}}<br>{{worldDescription}}</span></div>';
    });
    editTemplate(get('scan'), (body) => {
      required(body, 'a[href="Hub.dc.html"]').textContent = 'Entrer : {{hubName}}';
    });

    editTemplate(get('hub'), (body) => {
      insertMarkup(required(body, 'svg[width="390"][height="390"]'), hubArt);
      const row = required(body, 'sc-for[list="{{pnj}}"] a[href="{{p.href}}"]');
      insertMarkup(row.firstElementChild, '<img class="fm-avatar" src="{{p.sprite}}" alt="">');
      required(body, 'h1').textContent = '{{hubName}}';
      required(body, 'a[href="Carte.dc.html"]').textContent = '{{adventureStart}}';
      body.firstElementChild.lastElementChild.classList.add('fm-hub-panel');
    });
    get('hub').title = 'QG : habitants & mentor';
    get('hub').desc = 'Trois habitants du monde, Sybille et votre aventurière se retrouvent au QG. Cliquez sur un compagnon pour continuer.';
    get('hub').tpl = get('hub').tpl.replace('>120</div>', '>120 {{currencyName}}</div>');

    editTemplate(get('lecon'), (body) => {
      const portrait = body.firstElementChild.children[1].firstElementChild;
      insertMarkup(portrait, '<div class="fm-portrait"><img src="{{guideUrl}}" alt="{{guideName}}"></div>');
      body.firstElementChild.children[1].lastElementChild.classList.add('fm-dialogue');
    });
    get('lecon').tpl = get('lecon').tpl.replaceAll('Maître Hypoténus', '{{guideName}}');

    editTemplate(get('carte'), (body) => {
      const frame = required(body, 'svg[width="354"][height="470"]').parentElement;
      frame.classList.add('fm-map-stage');
      frame.innerHTML = mapArt;
      required(body, 'h1').textContent = '{{worldName}}';
      const entry = body.firstElementChild.lastElementChild;
      entry.textContent = "Entrer dans l'aventure";
    });
    get('carte').tpl = get('carte').tpl
      .replace('Bouclier ×1', '{{shieldName}} ×1')
      .replace("Potion d'indice ×2", '{{hintName}} ×2')
      .replace('Parchemin 50/50 ×1', '{{fiftyName}} ×1');

    editTemplate(get('combat'), (body) => {
      insertMarkup(required(body, 'svg[width="390"][height="320"]'), battleArt);
      const root = body.firstElementChild;
      root.firstElementChild.children[1].classList.add('fm-enemy-hud');
      const hpIcon = root.firstElementChild.children[1].querySelector('[role="img"] svg');
      hpIcon.setAttribute('viewBox', '0 0 24 24');
      hpIcon.innerHTML = '<path d="{{hpIconPath}}" fill="{{h}}"></path>';
      root.lastElementChild.classList.add('fm-combat-panel');
      const buttons = root.lastElementChild.lastElementChild.querySelectorAll('button');
      const art = [
        '<img src="{{shieldUrl}}" alt=""><span>{{shieldName}} ×1</span>',
        '<img src="{{hintUrl}}" alt=""><span>{{hintName}} ×2</span>',
        '<img src="{{fiftyUrl}}" alt=""><span>{{fiftyName}}</span>',
      ];
      buttons.forEach((button, index) => { button.classList.add('fm-joker'); button.innerHTML = art[index]; });
    });
    get('combat').tpl = get('combat').tpl.replaceAll('Bougrol, troll du pont', '{{enemyName}}').replaceAll('Bougrol', '{{enemyName}}').replaceAll('un coup de massue', 'sa riposte')
      .replace(/Personne ne passe sans répondre(?:&nbsp;|\s)*!/, '{{battleTaunt}}')
      .replace('>Juste<', '>{{battleSuccess}}<').replace('Juste</strong>', '{{battleSuccess}}</strong>')
      .replace('Pas tout à fait', '{{battleFailure}}').replace('Utiliser le bouclier', '{{battleProtection}}');

    get('combat-pirate').tpl = get('combat').tpl;
    get('combat-pirate').code = get('combat').code;
    get('combat-pirate').title = 'Combat · réviser une notion';
    get('combat-pirate').desc = "La question et ses réponses restent les mêmes ; l'adversaire et l'interface suivent l'univers choisi.";

    editTemplate(get('victoire'), (body) => {
      insertMarkup(required(body, 'svg[width="52"][height="52"]'), '<img class="fm-relic" src="{{relicUrl}}" alt="{{relicName}}">');
      body.firstElementChild.children[1].classList.add('fm-reward-panel');
    });
    get('victoire').tpl = get('victoire').tpl.replace('Le Sorcier est vaincu', 'Défi accompli : {{bossName}}').replace("Relique : l'Équerre d'Or", 'Relique : {{relicName}}').replace('Exposée dans ta tour. Ajoute +1 bouclier à chaque aventure de géométrie.', '{{relicDescription}}');

    editTemplate(get('profil'), (body) => {
      const portrait = body.firstElementChild.children[1].firstElementChild;
      insertMarkup(portrait, '<div class="fm-profile-portrait"><img src="{{playerUrl}}" alt="Votre aventurière"></div>');
      insertMarkup(required(body, 'span[style="{{i.icon}}"]'), '<img class="fm-inventory-icon" src="{{i.sprite}}" alt="">');
    });

    editTemplate(get('orientation'), (body) => {
      const portrait = body.firstElementChild.children[2].firstElementChild;
      insertMarkup(portrait, '<div class="fm-advisor-portrait"><img src="{{advisorUrl}}" alt="{{advisorName}}"></div>');
      body.firstElementChild.children[2].lastElementChild.classList.add('fm-dialogue');
      required(body, 'h1').textContent = '{{advisorName}}';
    });

    get('hub-licorne').tpl = get('hub').tpl.replaceAll('Lina', 'Zoé');
    get('hub-licorne').code = get('hub').code;
    get('hub-licorne').title = 'QG · version jeune élève';
    get('hub-licorne').desc = "Les mêmes compagnons et le même QG dans l'univers sélectionné, pour découvrir les notions à son rythme.";

    const textReplacements = [
      ['Tour du mage', '{{hubName}}'],
      ["Ah, jeune Lina ! Les bâtisseurs de la tour utilisent un secret vieux de 2500 ans pour vérifier que leurs murs sont bien droits…", 'Observons ensemble les trois côtés du triangle : ils nous aident à reconnaître un angle droit.'],
      ['Demander au mage', 'Demander à {{guideName}}'],
      ['Points de vie', '{{hpName}}'],
      ['Coup critique !', '{{attackName}} !'],
      ['perd 1 cœur', 'perd 1 point de {{hpName}}'],
      ['Lever le bouclier', 'Utiliser {{shieldName}}'],
      ["pièces d'or", '{{currencyName}}'],
      ['Mage confirmé', 'Explorateur confirmé'],
      ['Grand Mage', 'Explorateur du savoir'],
      ['Dame Équerre propose', '{{teacherName}} propose'],
      ['Village', 'QG'],
      ['Quêtes de Savoir · Prof', 'Flamel · Prof'],
    ];
    for (const screen of screens) {
      for (const [source, replacement] of textReplacements) screen.tpl = screen.tpl.replaceAll(source, replacement);
      editTemplate(screen, (body) => {
        const root = body.firstElementChild;
        for (const node of root.querySelectorAll('[style]')) {
          if (node.closest('svg')) continue;
          const original = node.getAttribute('style');
          node.setAttribute('style', themeStyle(original));
          if (/background\s*:/.test(original) && /padding\s*:/.test(original) && ['div', 'section', 'nav', 'article'].includes(node.localName)) node.classList.add('fm-panel');
        }
        for (const svg of root.querySelectorAll('svg')) {
          if (screen.id === 'accueil') continue;
          for (const node of [svg, ...svg.querySelectorAll('*')]) {
            for (const attribute of ['fill', 'stroke']) {
              const paint = node.getAttribute(attribute);
              if (paint === null || !/^#[\da-f]{3,8}$/i.test(paint)) continue;
              const paper = ['#FFFFFF', '#FFF', '#FFF3D6', '#F4E9D3'].includes(paint.toUpperCase());
              node.setAttribute(attribute, attribute === 'fill' && node.localName !== 'text' && paper ? 'var(--fm-elevated)' : 'currentColor');
            }
          }
        }
        root.setAttribute('style', `${themeStyle(root.getAttribute('style'))};background:var(--fm-background);color:var(--fm-ink);font-family:var(--fm-font);overflow-x:hidden;overflow-y:auto;{{worldThemeStyle}}`);
        root.setAttribute('data-world-id', '{{worldId}}');
        root.setAttribute('data-screen-id', screen.id);
        if (['accueil', 'scan', 'prof'].includes(screen.id)) {
          root.insertAdjacentHTML('afterbegin', '<div class="fm-universe-banner"><img src="{{worldIcon}}" alt=""><span>{{worldName}}</span></div>');
        }
      });
    }

    const picker = document.createElement('label');
    picker.className = 'fm-global-picker';
    picker.innerHTML = '<span>Voir les maquettes dans cet univers</span><select id="flamel-world-select" aria-label="Univers de la maquette"></select><a href="../../public/worlds/preview.html">Planche des assets ↗</a>';
    required(picker, 'a').href = new URL('preview.html', globalThis.FLAMEL_ASSET_BASE).href;
    document.querySelector('header.top').appendChild(picker);
    const select = required(picker, 'select');
    worlds.forEach((entry) => {
      const option = document.createElement('option');
      option.value = entry.id;
      option.textContent = `${entry.style === 'pixel' ? 'RPG pixel 16 bits' : 'Toon'} · ${entry.name}`;
      select.appendChild(option);
    });
    select.value = state.worldId;
    select.addEventListener('change', () => selectWorld(select.value));
  };
})();
