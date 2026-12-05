(() => {
  'use strict';

  const names = { dinosaures: 'Dinosaures', 'fantasy-pixel': 'Fantasy rétro', 'fantasy-toon': 'Fantasy', pirate: 'Pirates', licorne: 'Arc-en-ciel', hantee: 'Manoir hanté', espace: 'Espace', 'post-apo': 'Après le monde', zombies: 'Zombies' };
  const moods = {
    dinosaures: ['La forêt retient son souffle.', 'Brume des sous-bois', 'Dino en promenade', 'Lumière de canopée'],
    'fantasy-pixel': ['Au détour du vieux chemin.', 'Slime à ressort', 'Nuages de passage', 'Pollen doré'],
    'fantasy-toon': ['Un village qui a des choses à raconter.', 'Habitants en balade', 'Rayons de soleil', 'Poussière magique'],
    pirate: ['Le large n’attend que vous.', 'Vagues sur la coque', 'Embruns salés', 'Ciel en mouvement'],
    licorne: ['Quelque chose de merveilleux approche.', 'Pétales au vent', 'Lueur arc-en-ciel', 'Petits bonds'],
    hantee: ['Même les ombres ont une histoire.', 'Brume au sol', 'Lueurs errantes', 'Souffle des fantômes'],
    espace: ['Au-delà du prochain signal.', 'Poussières d’étoiles', 'Lévitation', 'Étoiles filantes'],
    'post-apo': ['La vie trouve toujours un chemin.', 'Poussière en suspension', 'Lumière ambrée', 'Veilleurs du refuge'],
    zombies: ['Le refuge est encore éveillé.', 'Bruine silencieuse', 'Brume froide', 'Rôdeurs aux aguets'],
  };
  const lines = {
    dinosaures: 'Doucement… Tu entends les feuilles ? Un petit dinosaure traverse le camp. Ici, on observe avant de se lancer. Chaque trace raconte une histoire.',
    'fantasy-pixel': 'Bienvenue aux Marches d’Ambre ! Les nuages prennent leur temps, les slimes beaucoup moins. Approche : j’ai une histoire et quelques astuces pour ta quête.',
    'fantasy-toon': 'Installe-toi un instant. Le village s’éveille, et chacun prépare sa journée. Quand tu seras prêt, nous chercherons ensemble le secret de ta prochaine aventure.',
    pirate: 'Tu sens ce vent salé ? Tant que les vagues portent notre navire, aucune énigme n’est hors de portée. Regarde autour de toi… puis cap sur le savoir !',
    licorne: 'Chut… un pétale vient de se poser sur ton épaule. Dans ce monde, même les petites découvertes font de grandes étincelles. On essaie ensemble ?',
    hantee: 'Ne crains pas la brume. Ce manoir garde des souvenirs, et ses habitants aiment les partager. Une bonne question ouvre parfois une porte que la force ne peut pas pousser.',
    espace: 'Signal reçu, exploratrice. Le poste orbital est stable et la prochaine planète nous attend. Prends le temps de comprendre les indices avant d’allumer les propulseurs.',
    'post-apo': 'Le monde a changé, mais nous sommes toujours là. Une idée partagée peut rallumer tout un refuge. Viens près de la lumière : nous avons beaucoup à reconstruire.',
    zombies: 'Reste près du refuge. La pluie couvre nos pas, et les rôdeurs ne sont jamais loin. Nous avançons ensemble, une observation et une bonne idée à la fois.',
  };
  let release = () => {};

  const element = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  };

  function image(src, className, alt = '') {
    const node = element('img', className);
    node.src = src;
    node.alt = alt;
    node.draggable = false;
    return node;
  }

  function mount(host) {
    release();
    const select = document.getElementById('flamel-world-select');
    const world = globalThis.FLAMEL_WORLDS.find((entry) => entry.id === select.value);
    if (!world) return;
    const asset = (file) => new URL(`${world.id}/${file}`, globalThis.FLAMEL_ASSET_BASE).href;
    const info = moods[world.id] || [world.name, 'Habitants en balade', 'Nuages de passage', 'Lumière vivante'];
    const shell = element('section', 'fm-showcase');
    shell.setAttribute('aria-labelledby', 'ambience-title');
    shell.innerHTML = '<header class="fm-showcase-heading"><div><p class="fm-showcase-eyebrow">LES MONDES PRENNENT VIE</p><h1 id="ambience-title">Le goût de l’aventure.</h1></div><p class="fm-showcase-intro">Un nuage qui passe. Un habitant qui flâne.<br>Entrez, et prenez le temps de regarder.</p></header><nav class="fm-showcase-worlds" aria-label="Explorer les ambiances"></nav><div class="fm-showcase-worldhead"><div><p class="fm-showcase-eyebrow">VOUS ÊTES ICI</p><h2></h2><p class="fm-showcase-mood"></p></div><div class="fm-showcase-controls"><div class="fm-showcase-times" role="group" aria-label="Lumière du monde"></div><button class="fm-showcase-pause" type="button"></button></div></div><div class="fm-showcase-root flamel-screen"><div class="fm-showcase-landscape"><section class="fm-showcase-hub"><div class="fm-showcase-scene-head"><span>01 — Le lieu de vie</span><a href="#ecran-hub">Explorer le QG ↗</a></div><div class="fm-showcase-hub-frame fm-showcase-frame"></div><div class="fm-showcase-scene-foot"><span class="fm-showcase-live-dot" aria-hidden="true"></span><span>Approchez un habitant pour lui parler.</span></div></section><section class="fm-showcase-encounter"><div class="fm-showcase-scene-head"><span>02 — La rencontre</span><a href="#ecran-combat">Entrer en combat ↗</a></div><div class="fm-showcase-battle-frame fm-showcase-frame"></div><div class="fm-showcase-battle-bar"><div class="fm-demo-hearts" role="img" aria-label="Cœurs : 5 sur 5"></div><span class="fm-showcase-enemy-name"></span></div><div class="fm-showcase-actions"><button type="button" data-action="hit">Toucher le monstre <span aria-hidden="true">✦</span></button><button type="button" data-action="hurt">Perdre un cœur <span aria-hidden="true">♥</span></button><button type="button" data-action="reset" aria-label="Rétablir les cinq cœurs">Rétablir</button></div></section></div><div class="fm-showcase-bottom"><section class="fm-showcase-conversation" aria-label="Conversation"><img class="fm-showcase-portrait" alt=""><div class="fm-showcase-speech"><p class="fm-showcase-speaker fm-display"></p><div class="fm-dialogue" data-rpg-dialogue></div></div></section><aside class="fm-showcase-details"><p class="fm-showcase-eyebrow">DANS L’AIR</p><ul></ul><p>Changez de lumière, parlez aux habitants, puis provoquez une rencontre.</p></aside></div></div><footer class="fm-showcase-footer"><span>Neuf mondes, neuf façons d’habiter l’aventure.</span><a href="#univers">Voir tous les univers ↗</a><a href="' + new URL('ambience/vendor/credits.html', globalThis.FLAMEL_ASSET_BASE).href + '" class="fm-showcase-credits">Crédits des nouveaux assets ↗</a></footer>';
    host.appendChild(shell);
    shell.querySelector('.fm-showcase-worldhead h2').textContent = world.name;
    shell.querySelector('.fm-showcase-mood').textContent = info[0];

    const root = shell.querySelector('.fm-showcase-root');
    const announcement = element('p', 'fm-showcase-announcement');
    announcement.setAttribute('role', 'status');
    announcement.setAttribute('aria-live', 'polite');
    announcement.setAttribute('aria-atomic', 'true');
    root.appendChild(announcement);
    let hasSpoken = false;
    root.dataset.worldId = world.id;
    root.dataset.worldStyle = world.style;
    root.dataset.screenId = 'ambience';
    const ui = world.ui;
    const tokens = { background: ui.background, surface: ui.surface, elevated: ui.elevated, ink: ui.ink, muted: ui.muted, accent: ui.accent, 'accent-ink': ui.accentInk, border: ui.border, success: ui.success, danger: ui.danger, radius: ui.radius, 'border-width': ui.borderWidth, font: ui.fontFamily };
    Object.entries(tokens).forEach(([key, value]) => root.style.setProperty(`--fm-${key}`, value));

    globalThis.FLAMEL_WORLDS.forEach((entry, index) => {
      const button = element('button', 'fm-showcase-world');
      button.type = 'button';
      button.dataset.showcaseWorld = entry.id;
      button.setAttribute('aria-pressed', String(entry.id === world.id));
      button.append(image(new URL(`${entry.id}/${entry.icon}`, globalThis.FLAMEL_ASSET_BASE).href, '', ''), element('span', '', names[entry.id] || entry.name));
      button.style.setProperty('--world-color', entry.palette.accent);
      button.title = `${index + 1}. ${entry.name}`;
      button.addEventListener('click', () => {
        if (select.value === entry.id) return;
        select.value = entry.id;
        select.dispatchEvent(new Event('change', { bubbles: true }));
        document.querySelector(`[data-showcase-world="${entry.id}"]`)?.focus({ preventScroll: true });
      });
      shell.querySelector('.fm-showcase-worlds').appendChild(button);
    });

    const timeGroup = shell.querySelector('.fm-showcase-times');
    [['day', 'Jour'], ['dusk', 'Crépuscule'], ['night', 'Nuit']].forEach(([value, label]) => {
      const button = element('button', '', label);
      button.type = 'button';
      button.dataset.timeChoice = value;
      button.setAttribute('aria-pressed', String(globalThis.FLAMEL_AMBIENCE.time === value));
      button.addEventListener('click', () => {
        globalThis.FLAMEL_AMBIENCE.setTime(value);
        timeGroup.querySelectorAll('button').forEach((choice) => choice.setAttribute('aria-pressed', String(choice === button)));
      });
      timeGroup.appendChild(button);
    });
    const pause = shell.querySelector('.fm-showcase-pause');
    const updatePause = () => {
      pause.textContent = globalThis.FLAMEL_AMBIENCE.paused ? 'Reprendre les animations' : 'Mettre en pause';
      pause.setAttribute('aria-pressed', String(globalThis.FLAMEL_AMBIENCE.paused));
    };
    updatePause();
    pause.addEventListener('click', () => { globalThis.FLAMEL_AMBIENCE.setPaused(!globalThis.FLAMEL_AMBIENCE.paused); updatePause(); });
    document.addEventListener('flamel:motion', updatePause);

    const layout = world.layout;
    const width = layout.hubSize[0] * layout.scale;
    const height = layout.hubSize[1] * layout.scale;
    const hub = element('div', 'fm-hub-stage');
    hub.style.cssText = `width:${width}px;height:${height}px`;
    hub.appendChild(image(asset(world.hub), 'fm-hub-bg', world.vocab.hub));
    const companions = [...world.npcs];
    const advisor = globalThis.FLAMEL_CHARACTERS?.sybille;
    if (advisor?.sprites[world.style]) companions.push({ name: advisor.name, sprite: new URL(`..${advisor.sprites[world.style].sprite}`, globalThis.FLAMEL_ASSET_BASE).href, shared: true });
    const position = (node, point) => { node.style.cssText = `left:${point[0] * layout.scale}px;top:${point[1] * layout.scale}px;width:${layout.sprite[0] * layout.scale}px;height:${layout.sprite[1] * layout.scale}px`; };
    const speak = (npc, index) => {
      globalThis.FLAMEL_DIALOGUE?.destroy(root);
      const portrait = shell.querySelector('.fm-showcase-portrait');
      portrait.src = npc.shared ? npc.sprite : asset(npc.sprite);
      portrait.alt = npc.name;
      shell.querySelector('.fm-showcase-speaker').textContent = npc.name.split(',')[0];
      shell.querySelector('[data-rpg-dialogue]').textContent = index === 3 ? 'Chaque chemin commence par une découverte. Observe ce qui t’entoure : les mondes changent, et tes idées grandissent avec eux.' : index === 2 ? 'Prends ton temps. J’ai préparé de quoi t’aider pour la suite : un indice, un peu de courage, et surtout le droit de te tromper.' : lines[world.id] || world.description;
      if (hasSpoken) announcement.textContent = `${npc.name}. ${shell.querySelector('[data-rpg-dialogue]').textContent}`;
      hasSpoken = true;
      globalThis.FLAMEL_DIALOGUE?.mount(root);
    };
    companions.forEach((npc, index) => {
      const resident = element('button', 'fm-resident');
      resident.type = 'button';
      resident.setAttribute('aria-label', `Parler à ${npc.name}`);
      position(resident, layout.hub[index]);
      resident.append(image(npc.shared ? npc.sprite : asset(npc.sprite), '', ''), element('span', 'fm-resident-name', npc.name.split(',')[0]));
      resident.addEventListener('click', () => speak(npc, index));
      hub.appendChild(resident);
    });
    const player = image(asset(world.player.front), 'fm-hub-player', 'Votre aventurière');
    position(player, layout.player);
    hub.appendChild(player);
    const hubFrame = shell.querySelector('.fm-showcase-hub-frame');
    hubFrame.style.aspectRatio = `${width}/${height}`;
    hubFrame.appendChild(hub);

    const zone = world.zones[0];
    const battle = element('div', 'fm-battle-stage');
    battle.style.cssText = 'width:390px;height:320px';
    battle.append(image(asset(zone.bg), 'fm-battle-bg', zone.name), image(asset(zone.enemy), 'fm-enemy', zone.enemyName), image(asset(world.player.back), 'fm-player-back', 'Votre aventurière face au monstre'));
    const battleFrame = shell.querySelector('.fm-showcase-battle-frame');
    battleFrame.appendChild(battle);
    shell.querySelector('.fm-showcase-enemy-name').textContent = zone.enemyName;
    const encounters = element('label', 'fm-showcase-encounter-select');
    encounters.appendChild(element('span', '', 'Rencontre'));
    const encounterSelect = element('select');
    encounterSelect.setAttribute('aria-label', 'Choisir un adversaire');
    const encounterList = [...world.zones.map((entry) => ({ name: entry.enemyName, bg: entry.bg, sprite: entry.enemy, boss: false })), { name: world.boss.name, bg: world.boss.bg, sprite: world.boss.sprite, boss: true }];
    encounterList.forEach((entry, index) => {
      const option = element('option', '', entry.name);
      option.value = String(index);
      encounterSelect.appendChild(option);
    });
    encounters.appendChild(encounterSelect);
    shell.querySelector('.fm-showcase-encounter').appendChild(encounters);
    encounterSelect.addEventListener('change', () => {
      globalThis.FLAMEL_BATTLE?.reset(root);
      const entry = encounterList[Number(encounterSelect.value)];
      const enemy = battle.querySelector('.fm-enemy');
      enemy.src = asset(entry.sprite);
      enemy.alt = entry.name;
      enemy.classList.toggle('fm-boss', entry.boss);
      battle.querySelector('.fm-battle-bg').src = asset(entry.bg);
      battle.querySelector('.fm-battle-bg').alt = entry.name;
      shell.querySelector('.fm-showcase-enemy-name').textContent = entry.name;
    });
    const hearts = shell.querySelector('.fm-demo-hearts');
    const restoreHearts = (announce = true) => {
      if (announce) globalThis.FLAMEL_BATTLE?.reset?.(root);
      hearts.replaceChildren(...Array.from({ length: 5 }, () => element('span', 'fm-heart', '♥')));
      hearts.setAttribute('aria-label', 'Cœurs : 5 sur 5');
    };
    restoreHearts(false);
    shell.querySelectorAll('[data-action]').forEach((button) => button.addEventListener('click', () => {
      if (button.dataset.action === 'reset') restoreHearts();
      else globalThis.FLAMEL_BATTLE?.play(root, button.dataset.action);
    }));
    info.slice(1).forEach((label) => shell.querySelector('.fm-showcase-details ul').appendChild(element('li', '', label)));
    speak(companions[0], 0);
    globalThis.FLAMEL_AMBIENCE.mount(root);

    const fit = () => {
      hub.style.transform = `scale(${hubFrame.clientWidth / width})`;
      battle.style.transform = `scale(${battleFrame.clientWidth / 390})`;
    };
    const resize = new ResizeObserver(fit);
    resize.observe(hubFrame);
    resize.observe(battleFrame);
    fit();
    const removal = new MutationObserver(() => { if (!shell.isConnected) release(); });
    removal.observe(host, { childList: true });
    release = () => {
      resize.disconnect();
      removal.disconnect();
      document.removeEventListener('flamel:motion', updatePause);
      globalThis.FLAMEL_AMBIENCE.destroy(root);
      release = () => {};
    };
  }

  globalThis.FLAMEL_SHOWCASE = { mount, destroy: () => release() };
})();
