(() => {
  const states = new WeakMap();
  const particleBase = new URL('ambience/vendor/particles/', globalThis.FLAMEL_ASSET_BASE);
  const heart = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 20C4 14 1 10 1 6A5.5 5.5 0 0 1 12 4 5.5 5.5 0 0 1 23 6C23 10 20 14 12 20Z" fill="currentColor"/></svg>';
  const shield = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 1 22 5v6q-2 7-10 10Q4 18 2 11V5Z" fill="currentColor"/></svg>';
  const hull = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M2 12h20l-4 7H7ZM11 2h2v8h-2ZM3 21h18v-1H3Z" fill="currentColor"/><path d="M14 3v7h6Z" fill="currentColor" opacity=".7"/></svg>';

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
    const space = root.dataset.worldId === 'espace';
    const pirate = root.dataset.worldId === 'pirate';
    group?.setAttribute('aria-label', `${space ? 'Bouclier' : pirate ? 'Coque' : 'Cœurs'} : ${hearts.length} sur ${hearts.length}`);
    state.status.textContent = space ? 'Bouclier restauré. Prêt au décollage !' : pirate ? 'Coque réparée. Prêt à reprendre la mer !' : 'Cœurs restaurés. À toi de jouer !';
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

  function spaceVolley(root, kind) {
    const enemy = root.querySelector('.fm-enemy');
    const player = root.querySelector('.fm-player-back');
    const stage = enemy?.closest('.fm-battle-stage');
    if (!enemy || !player || !stage) return;
    const defender = kind === 'hit' ? enemy : player;
    const attacker = kind === 'hit' ? player : enemy;
    const [startX, startY] = centerIn(attacker, stage);
    const [endX, endY] = centerIn(defender, stage);
    const volley = layer(root, stage, `fm-space-volley is-${kind}`);
    volley.style.left = `${startX}px`;
    volley.style.top = `${startY}px`;
    volley.style.width = `${Math.hypot(endX - startX, endY - startY)}px`;
    volley.style.transform = `rotate(${Math.atan2(endY - startY, endX - startX)}rad)`;
    volley.innerHTML = '<i></i><i></i>';
    const impact = layer(root, stage, `fm-space-impact is-${kind}`);
    impact.style.left = `${endX}px`;
    impact.style.top = `${endY}px`;
    const label = document.createElement('span');
    label.className = 'fm-impact-label';
    label.textContent = kind === 'hit' ? 'Tir réussi !' : 'Bouclier touché';
    impact.appendChild(label);
    states.get(root).target = defender;
    defender.classList.add('fm-battle-react');
  }

  function navalVolley(root, kind) {
    const enemy = root.querySelector('.fm-enemy');
    const player = root.querySelector('.fm-player-back');
    const stage = enemy?.closest('.fm-battle-stage');
    if (!enemy || !player || !stage) return;
    const attacker = kind === 'hit' ? player : enemy;
    const defender = kind === 'hit' ? enemy : player;
    const [attackerX, attackerY] = centerIn(attacker, stage);
    const [defenderX, defenderY] = centerIn(defender, stage);
    const frame = stage.getBoundingClientRect();
    const scaleX = stage.clientWidth / (frame.width || stage.clientWidth || 1);
    const scaleY = stage.clientHeight / (frame.height || stage.clientHeight || 1);
    const attackerBox = attacker.getBoundingClientRect();
    const defenderBox = defender.getBoundingClientRect();
    const direction = Math.sign(defenderX - attackerX) || 1;
    const startX = attackerX + attackerBox.width * scaleX * .27 * direction;
    const startY = attackerY + attackerBox.height * scaleY * .25;
    const endX = defenderX - defenderBox.width * scaleX * .13 * direction;
    const endY = defenderY + defenderBox.height * scaleY * .25;

    const volley = layer(root, stage, `fm-naval-volley is-${kind}`);
    volley.style.left = `${startX}px`;
    volley.style.top = `${startY}px`;
    volley.style.setProperty('--shot-x', `${endX - startX}px`);
    volley.style.setProperty('--shot-y', `${endY - startY}px`);
    volley.style.setProperty('--shot-mid-y', `${(endY - startY) / 2 - 22}px`);
    for (let index = 0; index < 3; index++) {
      const ball = document.createElement('i');
      ball.className = 'fm-naval-ball';
      ball.style.setProperty('--shot-delay', `${index * .09}s`);
      volley.appendChild(ball);
    }
    const muzzle = layer(root, stage, 'fm-naval-muzzle');
    muzzle.style.left = `${startX}px`;
    muzzle.style.top = `${startY}px`;
    muzzle.innerHTML = '<i></i><i></i><i></i>';
    const impact = layer(root, stage, `fm-naval-impact is-${kind}`);
    impact.style.left = `${endX}px`;
    impact.style.top = `${endY}px`;
    for (let index = 0; index < 7; index++) {
      const spray = document.createElement('i');
      spray.className = 'fm-naval-spray';
      const angle = Math.PI + index * Math.PI / 6;
      spray.style.setProperty('--spray-x', `${Math.round(Math.cos(angle) * 44)}px`);
      spray.style.setProperty('--spray-y', `${Math.round(Math.sin(angle) * 44 + 12)}px`);
      impact.appendChild(spray);
    }
    const label = document.createElement('span');
    label.className = 'fm-impact-label';
    label.textContent = kind === 'hit' ? 'Touché à tribord !' : 'Coque touchée · −1';
    impact.appendChild(label);
    states.get(root).target = defender;
    defender.classList.add('fm-battle-react');
  }

  function play(root, kind) {
    if (!root || !['hit', 'hurt'].includes(kind)) return;
    mount(root);
    clear(root);
    const state = states.get(root);
    const space = root.dataset.worldId === 'espace';
    const pirate = root.dataset.worldId === 'pirate';
    const demoHearts = [...root.querySelectorAll('.fm-demo-hearts .fm-heart')];
    let lostHeart = null;
    if (kind === 'hurt' && demoHearts.length) {
      state.remaining ??= demoHearts.length;
      if (state.remaining === 0) {
        state.status.textContent = space ? 'Bouclier épuisé. Restaure-le pour repartir.' : pirate ? 'Coque endommagée. Répare-la pour reprendre la mer.' : 'Plus de cœur. Restaure les cœurs pour recommencer.';
        return;
      }
      state.remaining--;
      lostHeart = demoHearts[state.remaining];
      lostHeart.classList.add('is-lost');
      root.querySelector('.fm-demo-hearts')?.setAttribute('aria-label', `${space ? 'Bouclier' : pirate ? 'Coque' : 'Cœurs'} : ${state.remaining} sur ${demoHearts.length}`);
    }
    state.status.textContent = space
      ? (kind === 'hit' ? 'Tir laser réussi ! Le vaisseau adverse est touché.' : 'Riposte adverse. Ton bouclier perd un point.')
      : pirate
        ? (kind === 'hit' ? 'Bonne réponse ! La salve de canon touche le navire adverse.' : 'Riposte adverse. La coque perd un point de résistance.')
        : (kind === 'hit' ? 'Bien joué ! Le monstre recule.' : 'Un cœur perdu. Tu peux continuer !');
    globalThis.FLAMEL_DINOSAURS?.play(root, kind);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || root.matches('.fm-motion-paused,.fm-offscreen') || document.hidden) return;
    if (space) spaceVolley(root, kind);
    if (pirate) navalVolley(root, kind);
    if (kind === 'hit' && !space && !pirate) {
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
    } else if (kind === 'hurt') {
      const hearts = [...root.querySelectorAll('.fm-demo-hearts .fm-heart, .fm-enemy-hud [role="img"] svg')];
      const target = lostHeart || hearts[Math.min(3, hearts.length - 1)];
      const effect = layer(root, root, 'fm-heart-burst');
      const [x, y] = target ? centerIn(target, root) : [root.clientWidth / 2, 55];
      effect.style.left = `${x}px`;
      effect.style.top = `${y}px`;
      const icon = space ? shield : pirate ? hull : heart;
      effect.innerHTML = `<span class="fm-heart-half fm-heart-left">${icon}</span><span class="fm-heart-half fm-heart-right">${icon}</span><span class="fm-heart-loss">−1</span>`;
      for (let index = 0; index < 6; index++) particle(effect, 'spark_03', index);
    }
    state.timer = setTimeout(() => clear(root), pirate ? 1900 : 1400);
  }

  globalThis.FLAMEL_BATTLE = { mount, destroy, play, reset };
})();
