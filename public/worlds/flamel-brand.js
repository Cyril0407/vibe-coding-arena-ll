(() => {
  const assetBase = new URL('./branding/', document.currentScript?.src || document.baseURI);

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
    // Sur fond sombre, la version détourée se pose directement sur le fond de la page.
    logo.src = new URL(light ? `flamel-${artwork}-on-light.png` : `flamel-${artwork}-transparent.png`, assetBase).href;
    logo.alt = 'Flamel, les quêtes du savoir';
    const size = { logo: light ? [1536, 1024] : [800, 728], symbol: light ? [1254, 1254] : [400, 336] }[artwork];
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
        layer.src = new URL(`flamel-logo-${file}.png`, assetBase).href;
        layer.alt = '';
        layer.decoding = 'async';
        art.append(layer);
      }
      element.append(art);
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
