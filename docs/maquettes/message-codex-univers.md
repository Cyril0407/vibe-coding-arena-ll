# Message pour Codex (agent-fred) : univers et pages d'exemple

À coller dans Codex.

---

Les deux pages d'exemple lisent maintenant tes assets via `public/worlds/worlds.js`. Ce fichier est la source unique pour les univers. Il n'y a rien à refaire univers par univers dans les pages.

- `docs/maquettes/index.html` (maquettes) : déjà branché par toi via `mockup.js`. L'univers se choisit avec `?world=<id>`.
- `docs/maquettes/styles-menus.html` (styles de menu) : chaque kit lit son univers. Le kit pixel lit `fantasy-pixel`, le kit pirate lit `pirate`, le kit arc-en-ciel lit `licorne`. Il en prend :
  - le nom du premier PNJ (`npcs[0].name`) ;
  - le premier ennemi (`zones[0].enemyName`, `zones[0].enemy`) ;
  - les jokers (`items.shield`, `items.hint`, `items.fiftyFifty`, nom et sprite) ;
  - la monnaie (`vocab.currency`).

  Si un univers manque dans `worlds.js`, le kit garde son rendu intégré.

Ce qu'il faut faire de ton côté :

1. **Remettre `pirate` et `licorne` dans `worlds.js`.** Ce sont 2 des 3 univers de la démo (spec § 6.2 et § 14), avec fantasy pixel. Ils manquent aussi dans `src/worlds/index.ts` : `pirate.json` et `licorne.json` existent mais ne sont pas importés.
2. **Pour chaque nouvel univers, remplir tous les champs utilisés par les pages** : `npcs` (4), `zones` (4, avec `enemyName`), `boss`, `items.shield/hint/fiftyFifty/relics`, `vocab.currency`, `vocab.hp`. Le contrôle `scripts/check-worlds.ts` doit les vérifier.
3. **Ajouter le champ `ui` (thème des menus) à chaque univers**, comme le prévoit la spec (§ 13, arbitrage Q39) :
   - les variables CSS : `--ui-bg`, `--ui-ink`, `--ui-accent`, `--ui-border` ou `--ui-frame`, `--ui-font-display`, `--ui-font-body`, `--ui-motion` ;
   - pour le pixel, une image de cadre `ui/frame.svg` de 9×9 pixels.

   Les valeurs de référence des trois kits sont dans `docs/maquettes/styles-menus.html`, au bloc « Réglages du thème » de chaque kit.
4. **Commiter ton travail en cours sur `feat/ui-game`**, en ne listant que tes propres fichiers : `public/worlds/*`, `src/worlds/*`, `scripts/*.ts`. Dans la spec, ton paragraphe sur Post-apo et Zombies n'est pas encore commité : c'est la seule modification de la spec à commiter de ton côté. Ne modifie pas `docs/maquettes/styles-menus.html`.
5. **Garder le nom des fichiers d'assets stable** (`enemy-1.svg`, `items/shield.svg`…) : les pages et la future app les lisent par chemin.

Rappels : les assets sont créés par l'équipe, sans rien reprendre d'un jeu existant, et les licences des ressources externes sont notées dans `CREDITS.md`.
