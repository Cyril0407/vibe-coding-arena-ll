(() => {
  const worlds = globalThis.FLAMEL_WORLDS;
  if (!Array.isArray(worlds) || worlds.length === 0) throw new Error('Les configurations des univers sont absentes.');
  const requestedWorld = new URLSearchParams(location.search).get('world');
  const state = { worldId: requestedWorld === null ? 'fantasy-pixel' : requestedWorld, encounter: 0 };

  function world(id = state.worldId) {
    const selected = worlds.find((entry) => entry.id === id);
    if (!selected) throw new Error(`Univers inconnu : ${id}`);
    if (!selected.ui) throw new Error(`Thème d'interface absent : ${id}`);
    return selected;
  }

  function asset(current, filename) {
    return new URL(`${current.id}/${filename}`, globalThis.FLAMEL_ASSET_BASE).href;
  }

  function selectWorld(id) {
    if (!worlds.some((entry) => entry.id === id)) throw new Error(`Univers inconnu : ${id}`);
    state.worldId = id;
    state.encounter = 0;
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
  const elevatedColors = new Set(['#14172E', '#2C3366', '#0B0D1C', '#F4E9D3', '#F5F4FA', '#F0EEF6', '#EFEAFB']);
  const correctColors = new Set(['#8EE0A6', '#CFF2D8', '#5FC48A', '#3E8E5E', '#BDEBC8']);
  const incorrectColors = new Set(['#FF9AA8', '#FFD9DE', '#F2546A']);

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
        else if (['#8EE0A6', '#CFF2D8'].includes(color)) return `${separator}${property}:color-mix(in srgb,var(--fm-success) 18%,var(--fm-surface))`;
        else if (['#FF9AA8', '#FFD9DE'].includes(color)) return `${separator}${property}:color-mix(in srgb,var(--fm-danger) 18%,var(--fm-surface))`;
        else if (correctColors.has(color)) token = 'success';
        else if (incorrectColors.has(color)) token = 'danger';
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
    const roles = ['Mentor · les notions', 'Professeure · les exemples', 'Marchand · les jokers', 'Conseillère · les chemins'];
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
      advisorUrl: asset(current, current.npcs[3].sprite),
      advisorName: current.npcs[3].name,
      hubStageStyle: `width:${layout.hubSize[0] * layout.scale}px;height:${layout.hubSize[1] * layout.scale}px`,
      hubPlayerStyle: placedSprite(layout.player, layout),
      residents: current.npcs.map((npc, index) => ({
        name: npc.name, shortName: npc.name.split(',')[0],
        sprite: asset(current, npc.sprite), href: routes[index],
        pos: placedSprite(layout.hub[index], layout),
      })),
      mapUrl: asset(current, current.map),
      nodes: [...current.zones.map((zone) => zone.name), current.boss.name].map((name, index) => ({
        name, num: index === current.zones.length ? '★' : String(index + 1),
        pos: `left:${layout.nodes[index][0] * layout.scale - layout.mapOffset}px;top:${layout.nodes[index][1] * layout.scale - layout.mapOffset}px`,
        pick: () => { state.encounter = index; location.hash = 'ecran-combat'; },
      })),
      enemyName,
      battleBg: asset(current, isBoss ? current.boss.bg : encounter.bg),
      enemyUrl: asset(current, isBoss ? current.boss.sprite : encounter.enemy),
      enemyClass: isBoss ? 'fm-enemy fm-boss' : 'fm-enemy',
      playerBackUrl: asset(current, current.player.back),
      bossName: current.boss.name,
      relicUrl: asset(current, current.items.relics[0].sprite),
      relicName: current.items.relics[0].name,
      relicDescription: current.items.relics[0].description,
      shieldUrl: asset(current, current.items.shield.sprite), shieldName: current.items.shield.name,
      hintUrl: asset(current, current.items.hint.sprite), hintName: current.items.hint.name,
      fiftyUrl: asset(current, current.items.fiftyFifty.sprite), fiftyName: current.items.fiftyFifty.name,
    };
    if (screen.id === 'main') {
      extra.current = current.name;
      extra.worlds = worlds.map((entry) => ({
        name: entry.name, icon: asset(entry, entry.icon),
        kind: entry.style === 'pixel' ? 'RPG 16 bits' : 'Toon chubby',
        pick: () => selectWorld(entry.id),
        style: `min-height:120px;border-radius:var(--fm-radius);cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:12px 8px;font-family:inherit;color:var(--fm-ink);background:var(--fm-${entry.id === current.id ? 'elevated' : 'surface'});border:var(--fm-border-width) solid var(--fm-${entry.id === current.id ? 'accent' : 'border'})`,
      }));
    }
    if (screen.id === 'hub' || screen.id === 'hub-licorne') extra.pnj = current.npcs.map((npc, index) => ({
      ...base.pnj[index], name: npc.name, role: roles[index],
      sprite: asset(current, npc.sprite), href: routes[index],
    }));
    if (screen.id === 'profil') {
      extra.items = items.map((item, index) => ({
        name: item.name, sprite: asset(current, item.sprite), kind: index < 3 ? 'Joker' : 'Relique',
      }));
      extra.succes = base.succes.map((entry) => ({...entry, desc: entry.desc.replaceAll('PV', current.vocab.hp)}));
    }
    if (screen.id === 'orientation') extra.pistes = base.pistes.map((entry) => ({
      ...entry, desc: entry.desc.replaceAll('Sybille', current.npcs[3].name),
    }));
    if (Array.isArray(base.hearts)) extra.hearts = base.hearts.map((color) => /^#[\da-f]{3,8}$/i.test(color) ? (color === '#E3D6B5' ? current.ui.elevated : current.ui.danger) : color);
    return extra;
  }

  globalThis.mountFlamelMockup = (screen, instance) => {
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
  const battleArt = `<div class="fm-battle-stage"><img class="fm-battle-bg" src="{{battleBg}}" alt="Décor de la rencontre"><img class="{{enemyClass}}" src="{{enemyUrl}}" alt="{{enemyName}}"><img class="fm-player-back" src="{{playerBackUrl}}" alt="Lina face à la rencontre"></div>`;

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
    get('hub').desc = 'Le décor et les cinq personnages utilisent les assets du monde choisi. Cliquez sur un compagnon pour continuer.';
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
      root.lastElementChild.classList.add('fm-combat-panel');
      const buttons = root.lastElementChild.lastElementChild.querySelectorAll('button');
      const art = [
        '<img src="{{shieldUrl}}" alt=""><span>{{shieldName}} ×1</span>',
        '<img src="{{hintUrl}}" alt=""><span>{{hintName}} ×2</span>',
        '<img src="{{fiftyUrl}}" alt=""><span>{{fiftyName}}</span>',
      ];
      buttons.forEach((button, index) => { button.classList.add('fm-joker'); button.innerHTML = art[index]; });
    });
    get('combat').tpl = get('combat').tpl.replaceAll('Bougrol, troll du pont', '{{enemyName}}').replaceAll('Bougrol', '{{enemyName}}').replaceAll('un coup de massue', 'sa riposte');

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
