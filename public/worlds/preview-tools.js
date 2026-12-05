(() => {
  function bindRecolor(input, targets) {
    input.addEventListener('input', () => {
      targets().forEach((node) => { node.style.color = input.value; });
    });
  }

  function bindInspector(buttons, elements, onOpen) {
    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        const card = button.closest('.asset-card');
        const original = button.firstElementChild;
        const graphic = original.cloneNode(true);
        elements.title.textContent = card.querySelector('strong').textContent;
        elements.source.href = card.querySelector('a').href;
        elements.art.replaceChildren(graphic);
        onOpen({ button, card, original, graphic });
        elements.dialog.showModal();
      });
    });
    elements.dialog.addEventListener('click', (event) => {
      if (event.target === elements.dialog) elements.dialog.close();
    });
  }

  globalThis.FLAMEL_PREVIEW = { bindRecolor, bindInspector };
})();
