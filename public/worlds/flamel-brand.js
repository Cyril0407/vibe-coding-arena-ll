(() => {
  const assetBase = new URL('./branding/', document.currentScript?.src || document.baseURI);
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Gerbe d'étincelles dorées autour d'un point de l'écran : un éclair, des points et des étoiles qui s'envolent.
  function sparkBurst(x, y) {
    const burst = document.createElement('div');
    burst.className = 'fm-spark-burst';
    burst.setAttribute('aria-hidden', 'true');
    burst.style.left = x + 'px';
    burst.style.top = y + 'px';
    burst.innerHTML = '<span class="flash"></span>';
    for (let i = 0; i < 44; i++) {
      const spark = document.createElement('i');
      const angle = Math.random() * Math.PI * 2, reach = 90 + Math.random() * 230;
      if (i % 3 === 0) spark.className = 'star';
      spark.style.setProperty('--x', Math.cos(angle) * reach + 'px');
      spark.style.setProperty('--y', Math.sin(angle) * reach + 'px');
      spark.style.setProperty('--s', (i % 3 === 0 ? 12 + Math.random() * 10 : 3 + Math.random() * 5) + 'px');
      spark.style.setProperty('--d', 700 + Math.random() * 700 + 'ms');
      spark.style.setProperty('--r', (Math.random() * 360 - 180) + 'deg');
      burst.appendChild(spark);
    }
    document.body.appendChild(burst);
    setTimeout(() => burst.remove(), 1600);
  }

  function enhance(element) {
    if (element.dataset.fmBrandReady === 'true') return;
    const header = element.classList.contains('brand');
    const context = header ? element.querySelector('span')?.textContent.trim() : '';
    const variant = element.dataset.flamelBrand;
    // En-tête et page de présentation : le logo complet, avec le nom ; ailleurs, le symbole seul.
    const artwork = header || variant === 'hero' ? 'logo' : 'symbol';
    const light = element.dataset.flamelBrandSurface === 'light';
    element.dataset.fmBrandReady = 'true';
    element.classList.add('fm-brand');
    if (variant === 'hero' || variant === 'compact') element.classList.add(`fm-brand--${variant}`);
    element.replaceChildren();

    const logo = document.createElement('img');
    logo.className = 'fm-brand-logo';
    // Sur fond sombre, la version détourée se pose directement sur le fond de la page,
    // en WebP réduit : hors présentation, le logo ne dépasse pas 112 pixels.
    logo.src = new URL(light ? `flamel-${artwork}-on-light.png` : `flamel-${artwork}-small.webp`, assetBase).href;
    logo.alt = 'Flamel, les quêtes du savoir';
    const size = { logo: light ? [1536, 1024] : [256, 233], symbol: light ? [1254, 1254] : [256, 215] }[artwork];
    [logo.width, logo.height] = size;
    logo.decoding = 'async';
    if (variant === 'hero' && !light) {
      // Logo de la présentation, en calques : les pages du livre s'ouvrent, l'arc-en-ciel se trace, un trait de lumière écrit le nom, l'étoile s'allume.
      const art = document.createElement('span');
      art.className = 'fm-brand-logo fm-brand-art';
      art.setAttribute('role', 'img');
      art.setAttribute('aria-label', logo.alt);
      for (const [name, file] of [['rainbow', 'rainbow'], ['page-left', 'book'], ['page-right', 'book'], ['title', 'text'], ['title-shine', 'text'], ['tagline', 'text'], ['tagline-shine', 'text'], ['star', 'star']]) {
        const layer = document.createElement('img');
        layer.className = `fm-brand-${name}`;
        layer.src = new URL(`flamel-logo-${file}.webp`, assetBase).href;
        layer.alt = '';
        layer.decoding = 'async';
        art.append(layer);
      }
      element.append(art);
      // Les étincelles jaillissent de la reliure au moment où les pages s'ouvrent.
      if (!calm()) {
        setTimeout(() => {
          const box = art.getBoundingClientRect();
          if (art.isConnected && box.width) sparkBurst(box.left + box.width / 2, box.top + box.height * 0.64);
        }, 250);
      }
    } else {
      element.append(logo);
    }
    if (context) {
      const label = document.createElement('span');
      label.className = 'fm-brand-context';
      label.textContent = context;
      element.append(label);
    }
  }

  function enhanceWithin(root) {
    if (root instanceof Element && root.matches('.brand, [data-flamel-brand]')) enhance(root);
    root.querySelectorAll('.brand, [data-flamel-brand]').forEach(enhance);
  }

  enhanceWithin(document);
  const view = document.getElementById('view');
  if (view) {
    new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        for (const node of mutation.addedNodes) {
          if (node instanceof Element) enhanceWithin(node);
        }
      }
    }).observe(view, { childList: true, subtree: true });
  }
})();
