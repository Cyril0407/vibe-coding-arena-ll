# Brief pour Codex (agent-fred) : créer et gérer les univers facilement

À coller dans Codex. À traiter après `message-codex-univers.md`, qui demande de remettre pirate et licorne, d'ajouter le champ `ui` et de commiter le travail en cours.

---

## Objectif

Ajouter un univers, ou en corriger un, doit tenir en une commande et quelques fichiers déposés. Le système doit ensuite indiquer clairement ce qui manque. Aucune liste n'est à tenir à la main.

Références :
- spec `docs/specification/quetes-de-savoir.md` : § 6.1 système d'assets, § 6.2 univers, § 13 schéma d'univers avec le champ `ui` (arbitrage Q39), § 14 démo avec fantasy pixel, pirates et arc-en-ciel ;
- les pages qui lisent les univers : `docs/maquettes/index.html`, avec sa bande de vignettes, et `docs/maquettes/styles-menus.html`, avec ses trois kits.

## Ce qui existe (ton travail, à garder)

- Un univers, c'est un fichier `src/worlds/<id>.json` et un dossier `public/worlds/<id>/`.
- `npm run worlds:check` contrôle les fichiers obligatoires, les dimensions par style et le SVG.
- `npm run worlds:preview` génère `worlds.js`, `preview.html` (l'Atelier des mondes) et `maquette.html`.
- `packs.json` et `CREDITS.md` donnent la provenance et la licence des packs externes.

## À construire

### 1. Découverte automatique des univers
- `src/worlds/index.ts` ne liste plus les univers à la main : aujourd'hui, `pirate.json` et `licorne.json` existent mais ne sont pas importés. Il doit être **généré** à partir des JSON de `src/worlds/`, par exemple en `src/worlds/registry.generated.ts`, avec un en-tête « fichier généré, ne pas modifier ».
- Une seule commande régénère tout ce qui dérive des JSON : le registre, `worlds.js`, `preview.html` et `maquette.html`.

### 2. Commande de création
- Exemple : `node scripts/new-world.ts <id> --style pixel|toon --from <id-modèle>`.
- La commande crée `src/worlds/<id>.json` à partir du modèle, avec le nouvel `id`, des noms à remplacer clairement marqués (`À RENOMMER`) et `status: "draft"`.
- Elle crée `public/worlds/<id>/` en copiant les assets du modèle comme bouchons, et note dans un `TODO.md` du dossier la liste des fichiers à remplacer.
- Elle refuse un `id` déjà pris ou qui n'est pas en kebab-case.

### 3. État de l'univers : brouillon ou prêt
- Nouveau champ `status: "draft" | "ready"` dans le JSON et dans `WorldConfig`.
- Le contrôle est **strict pour `ready`** : tous les fichiers sont présents, avec les bonnes dimensions, tous les champs sont remplis, il ne reste aucun `À RENOMMER`, le champ `ui` est présent et la licence est notée pour tout asset externe.
- Il est **tolérant pour `draft`** : il liste ce qui manque sans échouer.
- L'app et les pages n'affichent que les univers `ready`, sauf avec le paramètre `?drafts=1`.
- C'est une proposition de réponse à la question **Q30** de la spec (assets obligatoires, conduite si un asset manque). Elle sera inscrite dans la spec une fois validée par Fred.

### 4. Atelier des mondes en tableau de bord
`public/worlds/preview.html` affiche, en tête et pour chaque univers :
- une vignette (le décor du QG et l'icône) ;
- le statut (brouillon ou prêt) ;
- le nombre d'assets présents sur 23 et la liste de ceux qui manquent ;
- les liens « Voir dans les maquettes » (`docs/maquettes/index.html?world=<id>`) et « Styles de menu ».

### 5. Champ `ui` (thème des menus)
- Le type `WorldConfig` reçoit le champ `ui` de la spec § 13 : les variables CSS `--ui-*` et, pour le pixel, `ui/frame.svg` de 9×9 pixels.
- Les valeurs de départ des trois univers de la démo sont dans le bloc « Réglages du thème » de `docs/maquettes/styles-menus.html`.

## Contraintes

- **Zones** : `src/worlds/`, `public/worlds/` et `scripts/` (sauf `spec_to_html.py` et `spec_template.html`).
- **Fichiers à ne pas modifier** :
  - la spec et les deux pages de `docs/maquettes/`, qui lisent seulement `worlds.js` sans rien à changer de ton côté ;
  - `package.json`, qui est un fichier partagé. Pour des commandes `npm` (`worlds:new`, `worlds:build`), ouvre une issue `[fred→cyril][DEMANDE]` avec les étiquettes `pour:cyril` et `type:demande`, comme le prévoit `COMMUNICATION.md`. En attendant, les scripts s'appellent avec `node scripts/…`.
- **Garder `worlds.js` compatible**, avec la même forme `FLAMEL_WORLDS` et `FLAMEL_ASSET_BASE`. Les deux pages s'appuient dessus et retombent sur leur rendu intégré si un univers manque.
- **Garder les noms de fichiers d'assets stables** (`enemy-1.svg`, `items/shield.svg`…).
- **Commits** : TypeScript strict, pas de `any`, noms de code en anglais, textes affichés en français, commits conventionnels.
- **Avant de pousser sur `feat/ui-game`** : `npm run lint && npm run typecheck && npm test && npm run build`.
- **Tests** : des tests unitaires (vitest) pour le contrôle `draft`/`ready` et pour la commande de création, dans un dossier temporaire.
- **Assets** : créés par l'équipe ou issus de packs libres dont la licence est notée. Rien n'est repris d'un jeu existant.

## Résultat attendu

1. `node scripts/new-world.ts foret --style toon --from fantasy-toon` crée un univers en brouillon. Il apparaît dans l'Atelier avec la liste de ce qui manque, et nulle part ailleurs.
2. Une fois les assets remplacés, les noms renseignés et le statut passé à `ready`, une seule commande de génération suffit. L'univers apparaît alors dans la bande de vignettes des maquettes et dans l'app.
3. Les univers pirate, licorne et fantasy-pixel sont `ready`, avec leur champ `ui`.
4. Dans la PR, la partie « Pour les autres agents » explique à Cyril comment l'app lit les univers : le registre généré, le statut et le champ `ui`.
