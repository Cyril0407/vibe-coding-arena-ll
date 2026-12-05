(() => {
  const header = document.querySelector('body > .top');
  const toggle = header?.querySelector('.atelier-menu-toggle');
  const navigation = document.getElementById('atelier-navigation');
  if (!header || !toggle || !navigation) return;

  const mobile = matchMedia('(max-width: 999px)');
  function setOpen(open) {
    header.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    if (open || !mobile.matches) {
      requestAnimationFrame(() => navigation.querySelector('[aria-current=page]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
    }
  }
  function close() {
    if (!mobile.matches || !header.classList.contains('is-open')) return;
    if (navigation.contains(document.activeElement)) toggle.focus({ preventScroll: true });
    setOpen(false);
  }

  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') close();
  });
  window.addEventListener('hashchange', close);
  document.addEventListener('flamelworldchange', close);
  mobile.addEventListener('change', () => {
    if (mobile.matches && navigation.contains(document.activeElement)) toggle.focus({ preventScroll: true });
    else if (!mobile.matches && document.activeElement === toggle) navigation.querySelector('[aria-current=page]')?.focus({ preventScroll: true });
    setOpen(false);
  });
})();
