(() => {
  "use strict";

  const worlds = globalThis.FLAMEL_COMPARISON ?? [];
  const grid = document.querySelector("#world-grid");
  const tableBody = document.querySelector("#comparison-body");
  const sceneControl = document.querySelector("#scene");
  const inspector = document.querySelector("#inspect");
  const statusLabels = {
    configured: "Univers configuré",
    assets: "Assets disponibles",
    references: "Ressources de référence",
    planned: "À concevoir",
  };
  const styleLabels = { toon: "Illustration toon", pixel: "Pixel art rétro", survie: "Survie · direction adulte", spatial: "Science-fiction" };
  const sceneLabels = { hub: "Le QG", map: "La carte", battle: "Le combat" };
  let activeFilter = "all";

  function element(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
  }

  function image(file, alt, className) {
    const node = element("img", className);
    node.src = file;
    node.alt = alt;
    node.loading = "lazy";
    node.decoding = "async";
    return node;
  }

  function link(href, label) {
    const node = element("a", "", label);
    node.href = href;
    return node;
  }

  function status(world) {
    const node = element("p", "status");
    const dot = element("span", `status-dot ${world.status}`);
    dot.setAttribute("aria-hidden", "true");
    node.append(dot, document.createTextNode(statusLabels[world.status]));
    return node;
  }

  function openInspector(world, file, label) {
    document.querySelector("#inspect-title").textContent = `${world.label} · ${label}`;
    const preview = document.querySelector("#inspect-image");
    preview.src = file;
    preview.alt = `${label} — ${world.name}`;
    document.querySelector("#inspect-source").href = file;
    inspector.classList.toggle("pixel", world.style === "pixel");
    inspector.showModal();
  }

  function scene(world) {
    const view = sceneControl.value;
    const file = world[view];
    const label = sceneLabels[view];
    if (file) {
      const node = element("button", "scene");
      node.type = "button";
      node.setAttribute("aria-label", `Agrandir ${label.toLocaleLowerCase("fr")} : ${world.name}`);
      node.append(image(file, `${label} — ${world.name}`));
      if (view === "battle") {
        if (world.enemy) node.append(image(world.enemy, "", "scene-foe"));
        if (world.player) node.append(image(world.player, "", "scene-player"));
      }
      node.append(element("span", "scene-label", label));
      const zoom = element("span", "scene-zoom", "↗");
      zoom.setAttribute("aria-hidden", "true");
      node.append(zoom);
      node.addEventListener("click", () => openInspector(world, file, label));
      return node;
    }
    if (world.status === "references" && world.packPreviews.length) {
      const node = element("div", "scene reference-scene");
      for (const file of world.packPreviews) node.append(image(file, `Ressource graphique de référence : ${world.label}`));
      node.append(element("span", "scene-label", "Références disponibles · rendu à composer"));
      return node;
    }
    const node = element("div", "scene placeholder");
    const content = element("div");
    const symbol = element("span", "placeholder-symbol", world.id === "post-apo" ? "◇" : "✦");
    symbol.setAttribute("aria-hidden", "true");
    content.append(symbol, element("strong", "", world.status === "planned" ? "Un nouveau territoire" : `${label} à illustrer`), element("p", "", world.status === "planned" ? "Direction prévue · visuels à concevoir" : "Ce visuel n’est pas encore disponible."));
    node.append(content);
    return node;
  }

  function castItem(world, field, label) {
    const figure = element("figure");
    const art = element("div", "cast-art");
    if (world[field]) art.append(image(world[field], `${label} — ${world.label}`));
    else {
      const missing = element("span", "cast-missing", "—");
      missing.setAttribute("aria-label", "Visuel à créer");
      art.append(missing);
    }
    figure.append(art, element("figcaption", "", label));
    return figure;
  }

  function credits(world) {
    const details = element("details");
    details.append(element("summary", "", "Ressources & crédits"));
    const content = element("div", "credits");
    content.append(element("p", "", "Les packs ci-dessous sont disponibles pour cet univers. Ils peuvent servir de référence ou être utilisés dans les assets."));
    for (const pack of world.packs) {
      const paragraph = element("p");
      const source = link(pack.source, pack.name);
      source.target = "_blank";
      source.rel = "noopener";
      paragraph.append(source, element("br"), document.createTextNode(`${pack.author} · ${pack.license}`));
      if (pack.licenseUrl) paragraph.append(element("br"), link(pack.licenseUrl, "Consulter la licence ↗"));
      content.append(paragraph);
    }
    details.append(content);
    return details;
  }

  function card(world, index) {
    const node = element("article", `world-card ${world.style === "pixel" ? "pixel" : ""}`);
    node.id = `univers-${world.id}`;
    node.dataset.id = world.id;
    node.setAttribute("aria-labelledby", `title-${world.id}`);
    for (const [key, color] of Object.entries(world.palette)) node.style.setProperty(`--world-${key}`, color);
    const top = element("div", "card-topline");
    top.append(element("span", "card-number", `${String(index + 1).padStart(2, "0")} / ${String(worlds.length).padStart(2, "0")}`), element("span", "card-category", styleLabels[world.style] ?? world.style));
    node.append(top, scene(world));
    const body = element("div", "card-body");
    const title = element("h3", "", world.name);
    title.id = `title-${world.id}`;
    body.append(status(world), element("p", "world-label", world.label), title, element("p", "card-description", world.description));
    const palette = element("div", "palette");
    palette.setAttribute("role", "img");
    palette.setAttribute("aria-label", `Palette ${world.status === "planned" ? "proposée" : "de l’univers"} : ${Object.values(world.palette).join(", ")}`);
    for (const color of Object.values(world.palette)) {
      const swatch = element("span", "swatch");
      swatch.style.backgroundColor = color;
      swatch.title = color;
      palette.append(swatch);
    }
    body.append(palette);
    const meta = element("div", "card-meta");
    meta.append(element("span", "", world.audience));
    body.append(meta);
    const cast = element("div", "cast");
    cast.append(castItem(world, "player", "Le joueur"), castItem(world, "guide", "Un guide"), castItem(world, "boss", "Le boss"));
    body.append(cast);
    const menu = element("div", "menu-sample");
    menu.append(element("span", "", "▸"), document.createTextNode("Continuer l’aventure"));
    body.append(menu, element("p", "menu-note", world.status === "planned" ? "Intention de palette · à concevoir" : "Intention de menu · aperçu de la palette"));
    const links = element("div", "card-links");
    links.append(link(world.detailUrl ?? `#row-${world.id}`, world.detailUrl ? "La planche complète ↗" : "Comparer les repères ↓"));
    if (world.packs.length) links.append(credits(world));
    body.append(links);
    node.append(body);
    return node;
  }

  function row(world) {
    const node = element("tr");
    node.id = `row-${world.id}`;
    const title = element("th");
    title.scope = "row";
    title.append(link(`#univers-${world.id}`, world.label), element("small", "", world.name));
    node.append(title);
    const style = element("td");
    style.append(document.createTextNode(styleLabels[world.style] ?? world.style), element("br"), element("small", "", world.audience));
    node.append(style);
    for (const field of ["hub", "hp", "currency"]) {
      const value = world.vocab[field];
      const cell = element("td");
      cell.append(element("span", !value || value === "À définir" ? "not-defined" : "", value || "À définir"));
      node.append(cell);
    }
    const availability = element("td");
    availability.append(status(world));
    node.append(availability);
    return node;
  }

  function matches(world) {
    if (activeFilter === "all") return true;
    if (activeFilter === "adult") return world.audience.toLocaleLowerCase("fr").includes("adulte");
    if (activeFilter === "preparation") return world.status !== "configured";
    return world.style === activeFilter;
  }

  function render() {
    const visible = worlds.filter(matches);
    grid.replaceChildren(...visible.map(world => card(world, worlds.indexOf(world))));
    tableBody.replaceChildren(...visible.map(row));
    document.querySelector("#visible-count").textContent = `${visible.length} univers ${activeFilter === "all" ? "réunis sur une planche" : `sur ${worlds.length}`}`;
    document.querySelector("#world-total").textContent = worlds.length;
    if (!visible.length) grid.append(element("p", "empty", "Aucun univers ne correspond à ce filtre pour le moment."));
  }

  for (const button of document.querySelectorAll("[data-filter]")) {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      for (const filter of document.querySelectorAll("[data-filter]")) filter.setAttribute("aria-pressed", String(filter === button));
      render();
    });
  }
  sceneControl.addEventListener("change", render);
  document.querySelector("#print").addEventListener("click", () => window.print());
  document.querySelector("#close-inspect").addEventListener("click", () => inspector.close());
  inspector.addEventListener("click", (event) => {
    if (event.target !== inspector) return;
    const bounds = inspector.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) inspector.close();
  });
  window.addEventListener("beforeprint", () => {
    grid.replaceChildren(...worlds.map(card));
    tableBody.replaceChildren(...worlds.map(row));
    document.querySelector("#visible-count").textContent = `${worlds.length} univers réunis sur une planche`;
  });
  window.addEventListener("afterprint", render);
  render();
})();
