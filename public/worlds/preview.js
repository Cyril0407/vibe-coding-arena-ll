const inspector = document.querySelector('#inspector');
const inspectArt = document.querySelector('#inspect-art');
const { bindRecolor, bindInspector } = globalThis.FLAMEL_PREVIEW;

document.querySelectorAll('[data-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('[data-filter]').forEach((filter) => filter.setAttribute('aria-pressed', String(filter === button)));
    document.querySelectorAll('[data-world]').forEach((world) => {
      world.hidden = button.dataset.filter !== 'all' && button.dataset.filter !== world.dataset.world;
    });
  });
});

document.querySelector('#surface').addEventListener('change', (event) => {
  document.body.dataset.surface = event.target.value;
});

document.querySelectorAll('[data-outfit]').forEach((input) => {
  bindRecolor(input, () => input.closest('.world').querySelectorAll('[data-npc]'));
});

bindInspector(document.querySelectorAll('[data-inspect]'), {
  dialog: inspector,
  title: document.querySelector('#inspect-title'),
  source: document.querySelector('#inspect-source'),
  art: inspectArt,
}, ({ button, card, original: source }) => {
    const pixel = button.closest('.world').dataset.world === 'pixel';
    const width = Number(source.getAttribute('width'));
    const height = Number(source.getAttribute('height'));
    // Pixel previews use a whole-number scale, so individual pixels stay aligned.
    const scale = pixel ? 4 : width <= 192 ? 2 : 1;
    inspectArt.style.color = button.style.color;
    inspectArt.style.setProperty('--inspect-width', `${width * scale}px`);
    inspectArt.classList.toggle('pixel', pixel);
    document.querySelector('#inspect-meta').textContent = `${card.dataset.file} · ${width} × ${height} · ${pixel ? 'pixels natifs · zoom ×4' : 'SVG vectoriel'}`;
});

document.querySelector('#close-inspector').addEventListener('click', () => inspector.close());
