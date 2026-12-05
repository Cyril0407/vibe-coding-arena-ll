(() => {
  const mounted = new Set();
  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let time = 'day';
  const assetBase = new URL('./', document.currentScript.src);
  let dinosaurLoading = false;

  function loadDinosaurArt() {
    if (globalThis.FLAMEL_DINOSAURS || dinosaurLoading) return;
    dinosaurLoading = true;
    if (!document.querySelector('link[data-dinosaur-art]')) {
      const style = document.createElement('link');
      style.rel = 'stylesheet';
      style.href = new URL('dinosaures/bestiary.css', assetBase).href;
      style.dataset.dinosaurArt = '';
      document.head.appendChild(style);
    }
    const script = document.createElement('script');
    script.src = new URL('dinosaures/bestiary.js', assetBase).href;
    script.onload = () => mounted.forEach((root) => globalThis.FLAMEL_DINOSAURS?.mount(root));
    script.onerror = () => { dinosaurLoading = false; script.remove(); };
    document.head.appendChild(script);
  }

  function atmosphere(stage, worldId) {
    if (stage.querySelector(':scope > .fm-atmosphere')) return;
    const layer = document.createElement('div');
    layer.className = 'fm-atmosphere';
    layer.dataset.biome = worldId;
    layer.setAttribute('aria-hidden', 'true');
    layer.innerHTML = '<div class="fm-atmo-sky"></div><div class="fm-atmo-cloud"></div><div class="fm-atmo-cloud"></div><div class="fm-atmo-cloud"></div><div class="fm-atmo-water"></div><div class="fm-atmo-mist"></div><div class="fm-atmo-particles">' + '<i></i>'.repeat(8) + '</div><div class="fm-atmo-light"></div><div class="fm-atmo-vignette"></div>';
    stage.appendChild(layer);
  }

  function mount(root) {
    if (!root || mounted.has(root)) return;
    mounted.add(root);
    root.dataset.time = time;
    root.classList.toggle('fm-motion-paused', paused || document.hidden);
    if (root.dataset.worldId === 'dinosaures') loadDinosaurArt();
    root.querySelectorAll('.fm-hub-stage,.fm-battle-stage,.fm-map-stage').forEach((stage) => atmosphere(stage, root.dataset.worldId));
    globalThis.FLAMEL_ACTORS?.mount(root);
    globalThis.FLAMEL_DINOSAURS?.mount(root);
    globalThis.FLAMEL_DIALOGUE?.mount(root);
    globalThis.FLAMEL_BATTLE?.mount(root);
    visibility.observe(root);
  }

  function destroy(root) {
    if (!root || !mounted.has(root)) return;
    visibility.unobserve(root);
    globalThis.FLAMEL_ACTORS?.destroy?.(root);
    globalThis.FLAMEL_DINOSAURS?.destroy(root);
    globalThis.FLAMEL_DIALOGUE?.destroy(root);
    globalThis.FLAMEL_BATTLE?.destroy?.(root);
    mounted.delete(root);
  }

  const visibility = new IntersectionObserver((entries) => {
    entries.forEach(({ target, isIntersecting }) => target.classList.toggle('fm-offscreen', !isIntersecting));
    document.dispatchEvent(new Event('flamel:visibility'));
  }, { rootMargin: '100px' });

  function setPaused(value) {
    paused = Boolean(value);
    mounted.forEach((root) => root.classList.toggle('fm-motion-paused', paused || document.hidden));
    document.dispatchEvent(new CustomEvent('flamel:motion', { detail: { paused: paused || document.hidden } }));
  }

  function setTime(value) {
    if (!['day', 'dusk', 'night'].includes(value)) return;
    time = value;
    mounted.forEach((root) => { root.dataset.time = time; });
  }

  document.addEventListener('visibilitychange', () => setPaused(paused));
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', (event) => setPaused(event.matches));
  new MutationObserver(() => mounted.forEach((root) => { if (!root.isConnected) destroy(root); }))
    .observe(document.documentElement, { childList: true, subtree: true });

  globalThis.FLAMEL_AMBIENCE = { mount, destroy, setPaused, setTime, get paused() { return paused; }, get time() { return time; } };
})();
