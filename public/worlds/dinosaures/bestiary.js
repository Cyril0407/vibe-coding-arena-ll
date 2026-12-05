(() => {
  'use strict';

  const base = new URL('./', document.currentScript.src);
  const roots = new WeakMap();
  const activeRoots = new Set();
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const definitions = {
    'enemy-1.png': {
      id: 'raptor', folder: 'vendor/pixramen/ready/', left: '40%', impact: [0.48, 0.8],
      animations: { idle: [2, 300], attack: [10, 100], hurt: [1, 350] },
    },
    'boss.png': {
      id: 'rex', folder: 'vendor/patrick-winter/ready/', left: '38%', impact: [0.5, 0.73],
      animations: { idle: [20, 100], attack: [10, 100], hurt: [9, 100] },
    },
  };

  function isPaused(root) {
    return reducedMotion.matches || document.hidden || root.matches('.fm-motion-paused,.fm-offscreen');
  }

  function stop(entry) {
    if (!entry.animation) return;
    entry.animation.onfinish = null;
    entry.animation.cancel();
    entry.animation = null;
  }

  function start(entry, mode) {
    if (!entry.definition) return;
    stop(entry);
    const [frameCount, frameDuration] = entry.definition.animations[mode];
    entry.mode = mode;
    entry.currentSource = new URL(`${entry.definition.folder}${mode}-strip.png`, base).href;
    if (entry.image.src !== entry.currentSource) entry.image.src = entry.currentSource;
    if (typeof entry.image.animate !== 'function') {
      if (mode !== 'idle') start(entry, 'idle');
      return;
    }
    const animation = entry.image.animate([
      { objectPosition: '0% 50%' },
      { objectPosition: frameCount === 1 ? '0% 50%' : '100% 50%' },
    ], {
      duration: frameCount * frameDuration,
      iterations: mode === 'idle' ? Infinity : 1,
      easing: frameCount === 1 ? 'linear' : `steps(${frameCount}, jump-none)`,
      fill: 'both',
    });
    entry.animation = animation;
    if (isPaused(entry.root)) animation.pause();
    if (mode !== 'idle') animation.onfinish = () => {
      if (entry.animation !== animation || !entry.definition) return;
      if (!entry.root.isConnected) { destroy(entry.root); return; }
      start(entry, 'idle');
    };
  }

  function clear(entry, restoreSource = false) {
    stop(entry);
    if (restoreSource && entry.originalSource && entry.image.src === entry.currentSource) entry.image.src = entry.originalSource;
    entry.definition = null;
    entry.currentSource = null;
    delete entry.image.dataset.dinoDetailed;
    delete entry.image.dataset.dinoImpactX;
    delete entry.image.dataset.dinoImpactY;
    entry.image.style.removeProperty('--dino-art-left');
  }

  function refresh(entry) {
    const source = entry.image.src;
    // Attribute observers also see our strip swaps. Those are already configured.
    if (entry.definition && source === entry.currentSource) return;
    const definition = Object.entries(definitions).find(([file]) => new URL(file, base).href === source)?.[1];
    clear(entry);
    if (!definition) return;
    entry.originalSource = source;
    entry.definition = definition;
    entry.image.dataset.dinoDetailed = definition.id;
    entry.image.dataset.dinoImpactX = definition.impact[0];
    entry.image.dataset.dinoImpactY = definition.impact[1];
    entry.image.style.setProperty('--dino-art-left', definition.left);
    start(entry, 'idle');
  }

  function mount(root) {
    if (!root || root.dataset.worldId !== 'dinosaures' || roots.has(root)) return;
    const entries = new Map();
    const observer = new MutationObserver((changes) => {
      changes.forEach(({ target }) => {
        const entry = entries.get(target);
        if (entry) refresh(entry);
      });
    });
    root.querySelectorAll('img.fm-enemy').forEach((image) => {
      const entry = { root, image, definition: null, originalSource: null, currentSource: null, animation: null, mode: 'idle' };
      entries.set(image, entry);
      refresh(entry);
      observer.observe(image, { attributes: true, attributeFilter: ['src', 'alt'] });
    });
    roots.set(root, { entries, observer });
    activeRoots.add(root);
  }

  function destroy(root) {
    const state = roots.get(root);
    if (!state) return;
    state.observer.disconnect();
    state.entries.forEach((entry) => clear(entry, true));
    state.entries.clear();
    roots.delete(root);
    activeRoots.delete(root);
  }

  function syncPlayback() {
    activeRoots.forEach((root) => {
      if (!root.isConnected) { destroy(root); return; }
      roots.get(root).entries.forEach((entry) => {
        if (!entry.definition) return;
        if (reducedMotion.matches && entry.mode !== 'idle') start(entry, 'idle');
        const animation = entry.animation;
        if (!animation) return;
        if (isPaused(root)) animation.pause();
        else animation.play();
      });
    });
  }

  function play(root, kind) {
    if (!root || !['hit', 'hurt'].includes(kind)) return;
    mount(root);
    if (isPaused(root)) return;
    roots.get(root)?.entries.forEach((entry) => {
      if (entry.definition) start(entry, kind === 'hurt' ? 'attack' : 'hurt');
    });
  }

  document.addEventListener('flamel:motion', syncPlayback);
  document.addEventListener('flamel:visibility', syncPlayback);
  document.addEventListener('visibilitychange', syncPlayback);
  reducedMotion.addEventListener('change', syncPlayback);
  globalThis.FLAMEL_DINOSAURS = { mount, destroy, play };
})();
