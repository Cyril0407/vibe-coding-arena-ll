(() => {
  'use strict';

  const selector = '.fm-dialogue, .fm-speech, [data-rpg-dialogue], [data-screen-id="accueil"] .fm-window > p:first-of-type';
  const interactive = 'a, button, input, select, textarea, [contenteditable="true"]';
  const excluded = `${interactive}, script, style, svg, .fm-display, .fm-next, [aria-hidden="true"], .fm-dialogue-control`;
  const roots = new WeakMap();
  const activeRoots = new Set();
  const reducedMotion = globalThis.matchMedia('(prefers-reduced-motion: reduce)');
  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter('fr', {granularity: 'grapheme'}) : null;
  let paused = false;

  const characters = (text) => segmenter ? Array.from(segmenter.segment(text), (entry) => entry.segment) : Array.from(text);

  function createDialogue(node) {
    const textNodes = [];
    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const current = walker.currentNode;
      if (current.textContent.trim() && !current.parentElement.closest(excluded)) textNodes.push(current);
    }
    if (!textNodes.length) return null;

    const letters = [];
    const replacements = [];
    const originalTabIndex = node.getAttribute('tabindex');
    const originalLive = node.getAttribute('aria-live');
    // The full sentence stays in the accessibility tree. Only opacity changes
    // during playback, so live regions never announce individual characters.
    node.setAttribute('aria-live', 'off');
    textNodes.forEach((textNode) => {
      const wrapper = document.createElement('span');
      wrapper.className = 'fm-type-line';
      characters(textNode.textContent).forEach((character) => {
        const letter = document.createElement('span');
        letter.className = 'fm-type-letter';
        letter.textContent = character;
        wrapper.appendChild(letter);
        letters.push(letter);
      });
      replacements.push({textNode, wrapper});
      textNode.replaceWith(wrapper);
    });

    const control = document.createElement('button');
    control.type = 'button';
    control.className = 'fm-dialogue-control';
    control.style.cssText = 'display:block;margin:8px 0 0;padding:4px 8px;min-height:44px;border:1px solid var(--fm-border,#4a5080);border-radius:4px;background:var(--fm-surface,#171a30);color:var(--fm-accent,#e8b54a);font-family:inherit;font-weight:600;font-size:13px;line-height:1.3;cursor:pointer';
    control.title = 'Afficher le dialogue en entier ou rejouer son apparition';
    node.appendChild(control);
    if (!node.matches(interactive) && originalTabIndex === null) node.tabIndex = 0;
    node.classList.add('fm-rpg-dialogue');

    let position = 0;
    let timer = 0;
    let destroyed = false;
    const motionSuppressed = () => paused || reducedMotion.matches || Boolean(node.closest('.fm-motion-paused'));
    const stop = () => { globalThis.clearTimeout(timer); timer = 0; };
    const label = () => {
      control.textContent = position < letters.length ? 'Tout afficher' : 'Rejouer le dialogue';
      control.disabled = motionSuppressed();
      node.dataset.dialogueState = position < letters.length ? 'typing' : 'complete';
    };
    const complete = () => {
      stop();
      letters.forEach((letter) => { letter.style.opacity = '1'; });
      position = letters.length;
      label();
    };
    const step = () => {
      timer = 0;
      if (destroyed) return;
      if (!node.isConnected) { destroy(); return; }
      if (motionSuppressed()) { complete(); return; }
      if (document.hidden || node.closest('.fm-offscreen')) return;
      const letter = letters[position];
      if (!letter) { label(); return; }
      letter.style.opacity = '1';
      position += 1;
      if (position === letters.length) label();
      if (position < letters.length) {
        const delay = /[.!?…]/u.test(letter.textContent) ? 220 : /[,;:]/u.test(letter.textContent) ? 110 : 24;
        timer = globalThis.setTimeout(step, delay);
      }
    };
    const resume = () => {
      if (destroyed) return;
      label();
      if (motionSuppressed()) { complete(); return; }
      stop();
      if (!paused && !document.hidden && !node.closest('.fm-offscreen') && position < letters.length) timer = globalThis.setTimeout(step, 24);
    };
    const replay = () => {
      if (motionSuppressed()) { complete(); return; }
      stop();
      position = 0;
      letters.forEach((letter) => { letter.style.opacity = '0'; });
      label();
      resume();
    };
    const click = (event) => {
      if (event.target.closest(interactive)) return;
      if (position < letters.length) complete();
    };
    const key = (event) => {
      if (event.target !== node || ![' ', 'Enter'].includes(event.key)) return;
      event.preventDefault();
      if (position < letters.length) complete();
      else replay();
    };
    const activate = () => position < letters.length ? complete() : replay();
    function destroy() {
      if (destroyed) return;
      destroyed = true;
      stop();
      control.removeEventListener('click', activate);
      node.removeEventListener('click', click);
      node.removeEventListener('keydown', key);
      control.remove();
      replacements.forEach(({textNode, wrapper}) => { if (wrapper.parentNode) wrapper.replaceWith(textNode); });
      node.classList.remove('fm-rpg-dialogue');
      delete node.dataset.dialogueState;
      if (originalTabIndex === null) node.removeAttribute('tabindex');
      else node.setAttribute('tabindex', originalTabIndex);
      if (originalLive === null) node.removeAttribute('aria-live');
      else node.setAttribute('aria-live', originalLive);
    }

    control.addEventListener('click', activate);
    node.addEventListener('click', click);
    node.addEventListener('keydown', key);
    replay();
    return {node, resume, stop, complete, destroy, isCurrent: () => control.parentNode === node && replacements.every(({wrapper}) => node.contains(wrapper))};
  }

  function destroy(root) {
    const state = roots.get(root);
    if (!state) return;
    if (state.observer) state.observer.disconnect();
    state.entries.forEach((entry) => entry.destroy());
    state.entries.clear();
    roots.delete(root);
    activeRoots.delete(root);
  }

  function mount(root) {
    if (!root || !root.isConnected || roots.has(root)) return;
    const state = {entries: new Map(), observer: null};
    const refresh = () => {
      if (!root.isConnected) { destroy(root); return; }
      state.entries.forEach((entry, node) => {
        if (!root.contains(node) || !entry.isCurrent()) { entry.destroy(); state.entries.delete(node); }
      });
      const candidates = [...root.querySelectorAll(selector)];
      if (root.matches(selector)) candidates.unshift(root);
      candidates.forEach((node) => {
        if (state.entries.has(node) || candidates.some((other) => other !== node && other.contains(node))) return;
        const entry = createDialogue(node);
        if (entry) state.entries.set(node, entry);
      });
    };
    roots.set(root, state);
    activeRoots.add(root);
    refresh();
    state.observer = new MutationObserver(refresh);
    state.observer.observe(root, {childList: true, subtree: true});
  }

  function updatePlayback() {
    activeRoots.forEach((root) => {
      if (!root.isConnected) { destroy(root); return; }
      roots.get(root).entries.forEach((entry) => {
        if (paused || reducedMotion.matches || root.matches('.fm-motion-paused')) entry.complete();
        else if (document.hidden || root.matches('.fm-offscreen')) entry.stop();
        else entry.resume();
      });
    });
  }
  document.addEventListener('flamel:motion', (event) => {
    paused = Boolean(event.detail && event.detail.paused);
    updatePlayback();
  });
  document.addEventListener('visibilitychange', updatePlayback);
  document.addEventListener('flamel:visibility', updatePlayback);
  reducedMotion.addEventListener('change', updatePlayback);
  const cleanup = new MutationObserver(() => {
    activeRoots.forEach((root) => { if (!root.isConnected) destroy(root); });
  });
  cleanup.observe(document.documentElement, {childList: true, subtree: true});
  globalThis.FLAMEL_DIALOGUE = {mount, destroy};
})();
