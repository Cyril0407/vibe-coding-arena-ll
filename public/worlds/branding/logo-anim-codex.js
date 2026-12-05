(() => {
  const preview = document.getElementById('preview');
  const replay = document.getElementById('replay');
  const modes = document.querySelectorAll('[data-mode][aria-pressed]');
  const note = document.getElementById('context-note');
  const status = document.querySelector('.motion-status');
  const presentation = document.querySelector('.presentation-copy');
  const welcome = document.querySelector('.welcome-copy');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 1920;
  let ready = false;
  let frame = 0;
  let announcement = 0;
  let generation = 0;

  const notes = {
    logo: 'Le logo en grand, dans son dessin d’origine.',
    presentation: 'Étude du logo en haut à droite de la Présentation. La maquette existante reste inchangée.',
    welcome: 'Étude d’ouverture de l’Accueil : logo centré, puis apparition de l’écran à 1,92 s.',
  };

  function play() {
    window.cancelAnimationFrame(frame);
    window.clearTimeout(announcement);
    const current = ++generation;
    preview.classList.remove('is-playing');
    preview.dataset.state = 'loading';
    status.textContent = '';

    if (motion.matches) {
      preview.dataset.state = 'complete';
      status.textContent = 'Mouvement réduit · logo complet, sans animation.';
      return;
    }
    if (!ready) return;

    // Deux images pour réinitialiser aussi un rejeu très rapide, sans lecture de layout.
    frame = window.requestAnimationFrame(() => {
      frame = window.requestAnimationFrame(() => {
        if (current !== generation) return;
        preview.classList.add('is-playing');
        preview.dataset.state = 'playing';
        announcement = window.setTimeout(() => {
          preview.dataset.state = 'complete';
          status.textContent = '1,92 s · animation terminée.';
        }, duration);
      });
    });
  }

  modes.forEach((button) => {
    button.addEventListener('click', () => {
      const mode = button.dataset.mode;
      preview.dataset.mode = mode;
      modes.forEach((option) => option.setAttribute('aria-pressed', String(option === button)));
      presentation.hidden = mode !== 'presentation';
      welcome.hidden = mode !== 'welcome';
      note.textContent = notes[mode];
      play();
    });
  });
  replay.addEventListener('click', play);
  motion.addEventListener('change', play);

  async function prepare() {
    const files = ['rainbow', 'book', 'text', 'star'];
    await Promise.all(files.map(async (name) => {
      const image = new Image();
      image.src = `flamel-logo-${name}.png`;
      try {
        await image.decode();
      } catch {
        // Une ressource manquante ne doit pas laisser tout le logo invisible.
      }
    }));
    ready = true;
    play();
  }

  void prepare();
})();
