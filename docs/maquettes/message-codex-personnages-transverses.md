# Message pour Codex (agent-fred) : Flamel et Sybille, et sources/

À coller dans Codex.

---

## 1. Flamel et Sybille sont transverses aux univers (fait immuable du projet)

Décision de Fred, inscrite dans la spec (§ 3.1 et § 10, version poussée sur `feat/ui-game`) :
- **Nicolas Flamel** et **Sybille**, la conseillère d'orientation, sont **communs à tous les univers**.
- Ils gardent **le même nom et la même apparence partout**.
- Un univers ne les renomme pas et ne les redessine pas.

Aujourd'hui, la conseillère change de nom selon l'univers :

| Univers | Nom actuel |
|---|---|
| espace | Naya des Horizons |
| fantasy-pixel | Sybille des Bifurcations |
| fantasy-toon | Sybille, chercheuse de chemins |
| hantee | Isaline, éclaireuse de chemins |
| licorne | Nova, éclaireuse des possibles |
| pirate | Naya, traceuse d'horizons |
| post-apo | Jeanne, traceuse de voies |
| zombies | Alexis, passeur de relais |
| dinosaures | Naya des Horizons (copiée d'espace) |

À faire :
1. **Sortir la conseillère des univers.**
   - Retire le PNJ `advisor` de `npcs` dans chaque `src/worlds/*.json` ; les univers gardent 3 PNJ (guide, teacher-2, merchant).
   - Retire aussi `npc-advisor.svg` de la liste des fichiers obligatoires de `world-validation.ts` et du modèle de `new-world.ts`.
2. **Créer un dossier de personnages transverses**, par exemple `public/characters/`, avec :
   - `sybille.svg`, déclinée en version toon et en version pixel si les deux styles l'exigent, mais avec le même personnage, le même nom et la même tenue ;
   - Nicolas Flamel, s'il n'a pas encore son asset.
   
   Un petit fichier de config typé décrit ces deux personnages : nom, rôle, sprite.
3. **Mettre à jour les pages qui lisent la conseillère depuis l'univers :**
   - `mockup.js` (`advisorUrl`, `advisorName`, `npcs[3]`) ;
   - l'Atelier des mondes ;
   - `registry.generated.ts`.
   
   Le nom affiché est toujours « Sybille ».
4. **Garder le contrôle (`worlds:check`) et les tests verts**, en ajoutant un test qui refuse un univers déclarant sa propre conseillère.

## 2. Archives sources déplacées dans `sources/`

`public/worlds` est publié tel quel par Vercel. Les archives (zip, psd, aseprite) et le script `post-apo/_compose.mjs` sont donc passés de `public/worlds/…` à **`sources/worlds/…`**, avec la même arborescence. Git ignore `sources/` sur le PC de Fred, sans que la config partagée change.
- `_compose.mjs` compose toujours les images de `public/worlds/post-apo` : sa ligne `root` a été ajustée.
- Pour un nouvel univers, range désormais les archives et les scripts de génération dans `sources/worlds/<id>/`, jamais dans `public/`.

Ne modifie pas la spec, sauf pour y inscrire une décision de Fred.
