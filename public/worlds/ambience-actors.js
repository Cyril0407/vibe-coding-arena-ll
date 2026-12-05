(() => {
  const mounted = new WeakMap();
  const base = new URL('./', document.currentScript.src);

  function enemyMotion(enemy, root) {
    const world = globalThis.FLAMEL_WORLDS?.find((entry) => entry.id === root.dataset.worldId);
    const encounters = world ? [...world.zones.map((zone) => ({ name: zone.enemyName, sprite: zone.enemy })), world.boss] : [];
    const encounter = encounters.find((entry) => new URL(`${world.id}/${entry.sprite}`, base).href === enemy.src);
    const name = `${encounter?.name || ''} ${enemy.alt}`.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    if (/slime|gelatine/.test(name)) return 'slime';
    if (/fantome|spectre|chauve-souris|nuage/.test(name)) return 'ghost';
    if (/drone|croiseur|meteore/.test(name)) return 'robot';
    if (/zombie|rodeur|horde/.test(name)) return 'zombie';
    if (/squelette|chevalier|armure/.test(name)) return 'stiff';
    if (root.dataset.worldId === 'dinosaures') return 'dino';
    if (/dragon|bete|troll/.test(name)) return 'heavy';
    return { espace: 'robot', pirate: 'sway', zombies: 'zombie', 'post-apo': 'heavy' }[root.dataset.worldId] || 'breathe';
  }

  function dinosaur(stage) {
    const walker = document.createElement('span');
    walker.className = 'fm-dino-walker';
    walker.setAttribute('aria-hidden', 'true');
    const frames = document.createElement('span');
    frames.className = 'fm-dino-frames';
    for (let index = 1; index <= 8; index += 1) {
      const image = document.createElement('img');
      image.src = new URL(`dinosaures/animation/walk-${String(index).padStart(2, '0')}.png`, base).href;
      image.alt = '';
      image.draggable = false;
      image.style.setProperty('--fm-frame-index', index - 1);
      frames.appendChild(image);
    }
    walker.appendChild(frames);
    stage.appendChild(walker);
    return walker;
  }

  function citizen(stage) {
    const walker = document.createElement('span');
    walker.className = 'fm-citizen-walker';
    walker.setAttribute('aria-hidden', 'true');
    for (let index = 0; index < 8; index += 1) {
      const image = document.createElement('img');
      image.src = new URL(`fantasy-toon/vendor/kenney-toon-characters/Female person/PNG/Poses/character_femalePerson_walk${index}.png`, base).href;
      image.alt = '';
      image.draggable = false;
      image.style.setProperty('--fm-frame-index', index);
      walker.appendChild(image);
    }
    stage.appendChild(walker);
    return walker;
  }

  function mount(root) {
    if (mounted.has(root)) return;
    const additions = [];
    const enemies = [...root.querySelectorAll('.fm-enemy')];
    const refreshEnemy = (enemy) => { enemy.dataset.enemyMotion = enemyMotion(enemy, root); };
    const observer = new MutationObserver((changes) => changes.forEach(({ target }) => refreshEnemy(target)));
    enemies.forEach((enemy) => {
      refreshEnemy(enemy);
      observer.observe(enemy, { attributes: true, attributeFilter: ['src', 'alt'] });
    });
    const residents = [...root.querySelectorAll('.fm-resident')];
    residents.forEach((resident, index) => {
      const behavior = resident.dataset.actorBehavior || ['walk', 'lean', 'idle', 'walk'][index % 4];
      resident.classList.add(`fm-actor-${behavior}`);
      resident.style.setProperty('--fm-actor-delay', `${index * -3.1}s`);
      resident.style.setProperty('--fm-actor-direction', index % 2 ? '-1' : '1');
      if (behavior !== 'lean') return;
      const body = resident.querySelector('img');
      if (!body) return;
      body.classList.add('fm-actor-body');
      const feet = body.cloneNode();
      feet.className = 'fm-actor-feet';
      feet.alt = '';
      feet.setAttribute('aria-hidden', 'true');
      resident.insertBefore(feet, body.nextSibling);
      additions.push(feet);
    });
    if (root.dataset.worldId === 'dinosaures') {
      root.querySelectorAll('.fm-hub-stage').forEach((stage) => additions.push(dinosaur(stage)));
    }
    if (root.dataset.worldId === 'fantasy-toon') {
      root.querySelectorAll('.fm-hub-stage').forEach((stage) => additions.push(citizen(stage)));
    }
    mounted.set(root, { additions, residents, enemies, observer });
  }

  function destroy(root) {
    const state = mounted.get(root);
    if (!state) return;
    state.observer.disconnect();
    state.enemies.forEach((enemy) => { delete enemy.dataset.enemyMotion; });
    state.additions.forEach((element) => element.remove());
    state.residents.forEach((resident) => {
      resident.classList.remove('fm-actor-walk', 'fm-actor-lean', 'fm-actor-idle');
      resident.style.removeProperty('--fm-actor-delay');
      resident.style.removeProperty('--fm-actor-direction');
      resident.querySelector('.fm-actor-body')?.classList.remove('fm-actor-body');
    });
    mounted.delete(root);
  }

  globalThis.FLAMEL_ACTORS = { mount, destroy };
})();
