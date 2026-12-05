(() => {
  const states = new WeakMap();
  const particleBase = new URL('ambience/vendor/particles/', globalThis.FLAMEL_ASSET_BASE);
  const heart = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 20C4 14 1 10 1 6A5.5 5.5 0 0 1 12 4 5.5 5.5 0 0 1 23 6C23 10 20 14 12 20Z" fill="currentColor"/></svg>';

  function mount(root) {
    if (!root || states.has(root)) return;
    const status = document.createElement('span');
    status.className = 'fm-battle-status';
    if (!root.querySelector('.fm-feedback[role="status"]')) status.setAttribute('role', 'status');
    status.setAttribute('aria-atomic', 'true');
    root.appendChild(status);
    states.set(root, { status, timer: null, nodes: [], target: null, remaining: null });
  }

  function clear(root) {
    const state = states.get(root);
    if (!state) return;
    clearTimeout(state.timer);
    state.nodes.forEach((node) => node.remove());
    state.nodes.length = 0;
    state.target?.classList.remove('fm-battle-react');
    state.target = null;
  }

  function destroy(root) {
    clear(root);
    const state = states.get(root);
    state?.status.remove();
    states.delete(root);
  }

  function reset(root) {
    if (!root) return;
    mount(root);
    clear(root);
    const state = states.get(root);
    const hearts = [...root.querySelectorAll('.fm-demo-hearts .fm-heart')];
    hearts.forEach((entry) => entry.classList.remove('is-lost'));
    state.remaining = hearts.length || null;
    const group = root.querySelector('.fm-demo-hearts');
    group?.setAttribute('aria-label', `Cœurs : ${hearts.length} sur ${hearts.length}`);
    state.status.textContent = 'Cœurs restaurés. À toi de jouer !';
  }

  function centerIn(target, parent) {
    const box = target.getBoundingClientRect();
    const frame = parent.getBoundingClientRect();
    const scaleX = parent.clientWidth / (frame.width || parent.clientWidth || 1);
    const scaleY = parent.clientHeight / (frame.height || parent.clientHeight || 1);
    const anchorX = Number(target.dataset.dinoImpactX ?? .5);
    const anchorY = Number(target.dataset.dinoImpactY ?? .5);
    return [(box.left + box.width * anchorX - frame.left) * scaleX, (box.top + box.height * anchorY - frame.top) * scaleY];
  }

  function layer(root, parent, className) {
    const node = document.createElement('div');
    node.className = className;
    node.setAttribute('aria-hidden', 'true');
    parent.appendChild(node);
    states.get(root).nodes.push(node);
    return node;
  }

  function particle(parent, filename, index) {
    const sprite = document.createElement('img');
    sprite.className = 'fm-impact-particle';
    sprite.src = new URL(filename + '.png', particleBase).href;
    sprite.alt = '';
    const angle = index * Math.PI / 3;
    sprite.style.setProperty('--dx', `${Math.round(Math.cos(angle) * 55)}px`);
    sprite.style.setProperty('--dy', `${Math.round(Math.sin(angle) * 42)}px`);
    sprite.style.setProperty('--turn', `${index * 47}deg`);
    parent.appendChild(sprite);
  }

  function play(root, kind) {
    if (!root || !['hit', 'hurt'].includes(kind)) return;
    mount(root);
    clear(root);
    const state = states.get(root);
    const demoHearts = [...root.querySelectorAll('.fm-demo-hearts .fm-heart')];
    let lostHeart = null;
    if (kind === 'hurt' && demoHearts.length) {
      state.remaining ??= demoHearts.length;
      if (state.remaining === 0) {
        state.status.textContent = 'Plus de cœur. Restaure les cœurs pour recommencer.';
        return;
      }
      state.remaining--;
      lostHeart = demoHearts[state.remaining];
      lostHeart.classList.add('is-lost');
      root.querySelector('.fm-demo-hearts')?.setAttribute('aria-label', `Cœurs : ${state.remaining} sur ${demoHearts.length}`);
    }
    state.status.textContent = kind === 'hit' ? 'Bien joué ! Le monstre recule.' : 'Un cœur perdu. Tu peux continuer !';
    globalThis.FLAMEL_DINOSAURS?.play(root, kind);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || root.matches('.fm-motion-paused,.fm-offscreen') || document.hidden) return;
    if (kind === 'hit') {
      const enemy = root.querySelector('.fm-enemy');
      const stage = enemy?.closest('.fm-battle-stage');
      if (!enemy || !stage) return;
      state.target = enemy;
      enemy.classList.add('fm-battle-react');
      const effect = layer(root, stage, 'fm-impact');
      const [x, y] = centerIn(enemy, stage);
      effect.style.left = `${x}px`;
      effect.style.top = `${y}px`;
      const slash = document.createElement('img');
      slash.className = 'fm-impact-slash';
      slash.src = new URL('slash_01.png', particleBase).href;
      slash.alt = '';
      effect.appendChild(slash);
      for (let index = 0; index < 6; index++) particle(effect, index % 2 ? 'spark_03' : 'star_04', index);
      const label = document.createElement('span');
      label.className = 'fm-impact-label';
      label.textContent = 'Bien joué !';
      effect.appendChild(label);
      layer(root, stage, 'fm-impact-glow');
    } else {
      const hearts = [...root.querySelectorAll('.fm-demo-hearts .fm-heart, .fm-enemy-hud [role="img"] svg')];
      const target = lostHeart || hearts[Math.min(3, hearts.length - 1)];
      const effect = layer(root, root, 'fm-heart-burst');
      const [x, y] = target ? centerIn(target, root) : [root.clientWidth / 2, 55];
      effect.style.left = `${x}px`;
      effect.style.top = `${y}px`;
      effect.innerHTML = `<span class="fm-heart-half fm-heart-left">${heart}</span><span class="fm-heart-half fm-heart-right">${heart}</span><span class="fm-heart-loss">−1</span>`;
      for (let index = 0; index < 6; index++) particle(effect, 'spark_03', index);
    }
    state.timer = setTimeout(() => clear(root), 1400);
  }

  globalThis.FLAMEL_BATTLE = { mount, destroy, play, reset };
})();
