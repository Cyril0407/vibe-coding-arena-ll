const inspector = document.querySelector('#inspector');
const inspectArt = document.querySelector('#inspect-art');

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
  input.addEventListener('input', () => {
    input.closest('.world').querySelectorAll('[data-npc]').forEach((npc) => { npc.style.color = input.value; });
  });
});

document.querySelectorAll('[data-inspect]').forEach((button) => {
  button.addEventListener('click', () => {
    const card = button.closest('.asset-card');
    const pixel = button.closest('.world').dataset.world === 'pixel';
    const source = button.firstElementChild;
    const graphic = source.cloneNode(true);
    const width = Number(source.getAttribute('width'));
    const height = Number(source.getAttribute('height'));
    // Pixel previews use a whole-number scale, so individual pixels stay aligned.
    const scale = pixel ? 4 : width <= 192 ? 2 : 1;
    inspectArt.replaceChildren(graphic);
    inspectArt.style.color = button.style.color;
    inspectArt.style.setProperty('--inspect-width', `${width * scale}px`);
    inspectArt.classList.toggle('pixel', pixel);
    document.querySelector('#inspect-title').textContent = card.querySelector('strong').textContent;
    document.querySelector('#inspect-meta').textContent = `${card.dataset.file} · ${width} × ${height} · ${pixel ? 'pixels natifs · zoom ×4' : 'SVG vectoriel'}`;
    document.querySelector('#inspect-source').href = card.querySelector('a').href;
    inspector.showModal();
  });
});

document.querySelector('#close-inspector').addEventListener('click', () => inspector.close());
inspector.addEventListener('click', (event) => { if (event.target === inspector) inspector.close(); });
