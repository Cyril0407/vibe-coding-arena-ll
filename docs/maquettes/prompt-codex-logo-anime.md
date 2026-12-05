# Prompt pour Codex : proposer une animation du logo Flamel

Lis `AGENTS.md` et `COMMUNICATION.md` avant de commencer.

## Ce que je veux voir

Une proposition d'animation d'apparition du logo Flamel, plus belle et plus « premium » que la version actuelle. C'est une proposition à comparer : ne remplace rien de ce qui existe.

L'animation joue quand on ouvre la Présentation de `docs/maquettes/index.html` (logo en haut à droite) et en ouverture de l'écran 2 « Accueil de Flamel » (logo seul, centré sur fond sombre, puis l'écran apparaît).

## Le scénario, dans l'ordre

1. On ne voit que le fond sombre (#0E1020).
2. Le livre s'ouvre : les deux pages se déplient depuis la reliure, comme un vrai livre.
3. L'arc-en-ciel s'étend en partant du pied gauche, monte, passe par le sommet et redescend à droite.
4. Le nom « Flamel » apparaît de façon stylée, puis « Les quêtes du savoir ».
5. L'étoile s'allume au centre du portail, puis luit doucement en boucle.

Durée totale : 2 secondes au maximum. Ça doit être vif, net et soigné, jamais mou.

## Matériel disponible

Le logo est une image matricielle, déjà découpée en calques de même taille (800 × 728, fond transparent), dans `public/worlds/branding/` :

- `flamel-logo-rainbow.png` : l'arc-en-ciel seul ;
- `flamel-logo-book.png` : le livre ouvert seul, reliure vers (400, 466) ;
- `flamel-logo-text.png` : « Flamel » (y 455 à 660) et « Les quêtes du savoir » (y 672 à 728) ;
- `flamel-logo-star.png` : l'étoile seule, 149 × 154, à placer en (325, 162) sur le logo ;
- `flamel-logo-transparent.png` : le logo complet, pour référence.

Le centre de l'arc-en-ciel est vers (400, 248).

Si tu juges qu'une version vectorielle (SVG redessiné fidèlement) donnerait un bien meilleur résultat, tu peux la proposer. Le dessin doit rester exactement celui du logo, sans réinterprétation.

## Version actuelle, à dépasser

Elle est dans `public/worlds/flamel-brand.js` (calques) et `public/worlds/flamel-brand.css` (animations `fm-page-left`, `fm-page-right`, `fm-arc-draw`, `fm-ink`, `fm-star-in`) :

- les pages tournent en `rotateY` depuis la reliure, avec une lueur dorée ;
- l'arc-en-ciel est révélé par un masque conique animé ;
- le texte est révélé de gauche à droite, précédé d'un trait de lumière dorée.

Ne modifie pas ces fichiers ni `docs/maquettes/index.html` : ils sont dans la zone de Claude.

## Ce que tu livres

- Une page autonome `public/worlds/branding/logo-anim-codex.html`, qui montre ton animation en grand sur fond #0E1020, avec un bouton « Rejouer ».
- Le CSS et le JS dans cette page ou dans des fichiers à côté, préfixés `logo-anim-codex`.
- Trois lignes en tête de la page : ce que fait chaque étape et pourquoi c'est mieux.

## Contraintes

- HTML, CSS et JS natifs, sans bibliothèque ni dépendance npm.
- Fluide à 60 images par seconde : animer surtout `transform`, `opacity`, `clip-path` et les masques.
- Avec `prefers-reduced-motion: reduce`, le logo s'affiche directement, complet et sans mouvement.
- Le logo garde un nom accessible (`role="img"` et `aria-label="Flamel, les quêtes du savoir"`) ; les calques sont décoratifs.
- Aucun asset repris d'un jeu ou d'une marque existante.
- Pas de `console.log` oublié, pas de code mort.
- Commit au format conventionnel sur ta branche, sans pousser sur `main`.
