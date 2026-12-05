(() => {
  const worlds = globalThis.FLAMEL_WORLDS;
  if (!Array.isArray(worlds) || worlds.length === 0) throw new Error('Les configurations des univers sont absentes.');
  const state = { worldId: 'fantasy-pixel', encounter: 0 };

  function world() {
    const selected = worlds.find((entry) => entry.id === state.worldId);
    if (!selected) throw new Error(`Univers inconnu : ${state.worldId}`);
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

  function values(screen, base) {
    const current = world();
    const layout = current.layout;
    const isBoss = state.encounter === current.zones.length;
    const encounter = isBoss ? current.boss : current.zones[state.encounter];
    const items = [current.items.shield, current.items.hint, current.items.fiftyFifty, ...current.items.relics];
    const roles = ['Mentor · les notions', 'Professeure · les exemples', 'Marchand · les jokers', 'Conseillère · les chemins'];
    const routes = ['Lecon.dc.html', 'Lecon.dc.html', 'Profil.dc.html', 'Orientation.dc.html'];
    const enemyName = isBoss ? current.boss.name : encounter.enemyName;
    const extra = {
      assetStyle: current.style,
      worldName: current.name,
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
        style: `min-height:120px;border-radius:12px;cursor:pointer;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;padding:12px 8px;font-family:inherit;color:#F3EEDF;background:${entry.id === current.id ? '#2C3366' : '#20254A'};border:2px solid ${entry.id === current.id ? '#E8B54A' : '#3A4176'}`,
      }));
    }
    if (screen.id === 'hub') extra.pnj = current.npcs.map((npc, index) => ({
      ...base.pnj[index], name: npc.name, role: roles[index],
      sprite: asset(current, npc.sprite), href: routes[index],
    }));
    if (screen.id === 'profil') extra.items = items.map((item, index) => ({
      name: item.name, sprite: asset(current, item.sprite), kind: index < 3 ? 'Joker' : 'Relique',
    }));
    return extra;
  }

  globalThis.mountFlamelMockup = (screen, instance) => {
    const original = instance.renderVals.bind(instance);
    instance.renderVals = () => {
      const base = original();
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

    editTemplate(get('victoire'), (body) => {
      insertMarkup(required(body, 'svg[width="52"][height="52"]'), '<img class="fm-relic" src="{{relicUrl}}" alt="{{relicName}}">');
      body.firstElementChild.children[1].classList.add('fm-reward-panel');
    });
    get('victoire').tpl = get('victoire').tpl.replace('Le Sorcier est vaincu', '{{bossName}} est vaincu').replace("Relique : l'Équerre d'Or", 'Relique : {{relicName}}').replace('Exposée dans ta tour. Ajoute +1 bouclier à chaque aventure de géométrie.', '{{relicDescription}}');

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

    const picker = document.createElement('label');
    picker.className = 'fm-global-picker';
    picker.innerHTML = '<span>Voir les maquettes dans cet univers</span><select id="flamel-world-select" aria-label="Univers de la maquette"></select><a href="../../public/worlds/preview.html">Planche des assets ↗</a>';
    required(picker, 'a').href = new URL('preview.html', globalThis.FLAMEL_ASSET_BASE).href;
    document.querySelector('header.top').appendChild(picker);
    const select = required(picker, 'select');
    worlds.forEach((entry) => {
      const option = document.createElement('option');
      option.value = entry.id;
      option.textContent = `${entry.style === 'pixel' ? 'RPG pixel 16 bits' : 'Fantasy toon'} · ${entry.name}`;
      select.appendChild(option);
    });
    select.value = state.worldId;
    select.addEventListener('change', () => selectWorld(select.value));
  };
})();
