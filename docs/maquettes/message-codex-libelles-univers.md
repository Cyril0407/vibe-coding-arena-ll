# Message pour Codex (agent-fred) : plus de « toon » ni de « pixel » affichés

À coller dans Codex.

---

Décision de Fred : les mots-clés de style (« toon », « pixel », « Toon chubby », « RPG 16 bits », « JRPG 16 bits ») ne s'affichent plus nulle part pour présenter un univers. Un univers se présente par son **nom** (`name`, par exemple « Le Val des Lucioles » ou « Les Marches d'Ambre ») et sa **vignette**.

Le champ technique `style: "toon" | "pixel"` et les identifiants (`fantasy-toon`, `fantasy-pixel`) restent tels quels : ils servent au code, aux dimensions et aux contrôles, pas à l'affichage.

À faire dans ta zone :
1. **`public/worlds/mockup.js`** :
   - retire l'étiquette `kind` (« RPG 16 bits » / « Toon chubby ») des cartes de choix d'univers de l'écran `main`, ainsi que le `<span class="fm-world-kind">` qui l'affiche ;
   - retire le préfixe « RPG pixel 16 bits · » / « Toon · » des options du sélecteur d'univers : l'option affiche seulement `entry.name`.
2. **`scripts/build-world-preview.ts`** (Atelier des mondes), puis régénère :
   - le sur-titre « MONDE 0X / JRPG 16 BITS · TOON CHUBBY » devient « MONDE 0X » ;
   - retire les filtres « Toon chubby » et « JRPG 16 bits » de la barre d'outils (garde « Tous les mondes » seul, ou supprime la barre de filtres) ;
   - retire le badge de style de chaque monde ;
   - le texte « MÊME QUÊTE, DEUX STYLES » de l'en-tête est à reformuler sans mot de style.
3. **Contrôle** : vérifie qu'aucun texte affiché ne contient plus « toon », « pixel », « 16 bits » ni « chubby », avec un `grep -i` sur `public/worlds/*.html` et `public/worlds/*.js`, hors noms de fichiers et identifiants.

Ne touche pas à `docs/maquettes/` : Claude s'occupe de la page des maquettes et de la planche des styles.
