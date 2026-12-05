# Flamel, design system « Fenêtre d'or »

Synthèse arrêtée des trois directions proposées. La base est la direction « Fenêtre d'or » : fenêtres de JRPG console, jetons `--fm-*` compatibles avec mockup.js. On y greffe la règle « retirer avant d'ajouter » et la sobriété de « Encre et Or », ainsi que les états, le verrouillage des réponses et les écrans de chargement du « Grimoire de poche ».

Principe : **le décor porte l'univers, l'interface reste la même.** Un univers change la scène, les sprites, les jetons `--fm-*` et la police de titre. Il ne change jamais la structure.

---

## 0. Contraintes techniques (à lire avant de toucher un gabarit)

mockup.js (`themeStyle`) réécrit les styles inline des `tpl`. Ne pas modifier `public/worlds/mockup.js` ni `mockup.css`.

| Ce que tu écris dans le tpl | Ce que mockup.js en fait |
|---|---|
| `background:#E8B54A` | `var(--fm-accent)` + `color:var(--fm-accent-ink)` |
| `background:#14172E` / `#2C3366` / `#0B0D1C` | `var(--fm-elevated)` |
| `background:#CFF2D8` / `#FFD9DE` | succès / erreur à 18 % sur la surface |
| `background:#5FC48A` / `#E05A6B` | `var(--fm-success)` / `var(--fm-danger)` pleins |
| toute autre couleur de fond | `var(--fm-surface)` |
| `background:var(...)` ou `transparent` | conservé tel quel |
| `color:#A9AFD6` ou `#C9CDE8` | `var(--fm-muted)` |
| toute autre `color` (même `var()`) | `inherit` (donc ink) |
| `font-family:…` | `var(--fm-font)` |
| `border-radius:Npx` | `var(--fm-radius)` (seuls `%` et `99px` survivent) |
| `border:1px solid #…` | largeur `var(--fm-border-width)`, couleur `var(--fm-border)` |
| `box-shadow:… #hex` | couleur remplacée par `var(--fm-border)`, géométrie conservée |

Conséquences pratiques :
- **Filet fin qui reste à 1 px** : `box-shadow:inset 0 -1px 0 #2E3354` (séparateurs de liste, bas de barre de titre). Une `border` prend l'épaisseur de l'univers (jusqu'à 3 px en pixel).
- **Texte en accent, succès ou danger** : impossible en inline. On passe par une classe de `index.html` (`.fm-text-accent`, `.fm-text-success`, `.fm-text-danger`). C'est voulu : le texte coloré reste rare.
- **Police de titre** : `.flamel-screen h1, .fm-display { font-family: var(--fm-font-display, 'Alegreya SC', serif); }` dans `index.html`. Le jeton `ui.fontDisplay` (→ `--fm-font-display`) est à demander à Codex.
- **Pseudo-éléments, focus, animations, reduced-motion** : classes dans `index.html` (`.fm-window`, `.fm-btn`, `.fm-row`…), jamais dupliquées en inline.

Sélecteurs à garder tels quels : `sc-for[as="w"]` avec un `<button>` (main), `sc-if[value="{{s4}}"]` (accueil), `a[href="Hub.dc.html"]` (scan), `svg[width="390"][height="390"]`, `sc-for[list="{{pnj}}"] a[href="{{p.href}}"]`, `h1`, `a[href="Carte.dc.html"]` (hub), `svg[width="354"][height="470"]` + `h1` (carte), `svg[width="390"][height="320"]` et dernier enfant du panneau = conteneur des 3 jokers dans l'ordre bouclier, indice, 50/50 (combat), `svg[width="52"][height="52"]` (victoire), `span[style="{{i.icon}}"]` et `body.firstElementChild.children[1].firstElementChild` = portrait (profil, leçon), `children[2]` = portrait + dialogue et `h1` unique (orientation). La sobriété passe par les styles, pas par le déplacement de ces nœuds.

---

## 1. Typographie

### Polices (Google Fonts)

Une seule requête :

```
https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;600;700&family=Alegreya+SC:wght@700&family=Pixelify+Sans:wght@600&family=IM+Fell+English+SC&family=Oxanium:wght@600&family=Barlow+Condensed:wght@600&family=Fredoka:wght@600&display=swap
```

- **Interface et texte, tous univers** : `'Atkinson Hyperlegible Next', 'Atkinson Hyperlegible', system-ui, sans-serif`, en 400, 600 et 700. Elle est conçue pour la lisibilité (I/l/1 et O/0 distincts). Chiffres : `font-variant-numeric: tabular-nums lining-nums`.
- **Titres** (h1, titre de fenêtre, plaque de nom, nom de l'ennemi, chiffres de dégâts, jamais le corps ni les boutons), via `--fm-font-display` :

| Univers | Police d'affichage |
|---|---|
| base, fantasy-toon, hantée, dinosaures | `'Alegreya SC', serif` 700 |
| fantasy-pixel | `'Pixelify Sans', monospace` 600 |
| pirate | `'IM Fell English SC', serif` 400 |
| espace | `'Oxanium', sans-serif` 600 |
| post-apo, zombies | `'Barlow Condensed', sans-serif` 600 (casse normale) |
| licorne / arc-en-ciel | `'Fredoka', sans-serif` 600 |
| prof | aucune, Atkinson seule |

`ui.fontFamily` vaut `'Atkinson Hyperlegible Next', system-ui, sans-serif` dans **tous** les `src/worlds/*.json` (remplace Trebuchet MS, Georgia, Baloo, Nunito).

### Échelle mobile (390 px), 7 tailles

| Rôle | Taille / interligne | Police, graisse |
|---|---|---|
| Titre d'événement (victoire seulement) | 30/36 | affichage |
| Titre d'écran `h1` | 22/28 | affichage |
| Question de combat | 19/26 | Atkinson 600 |
| Titre de fenêtre ou de section | 17/24 | affichage |
| Dialogue, texte de leçon | 17/26 | Atkinson 400, notions en 700 |
| Corps, boutons, lignes de menu | 16/24 (boutons 16/20) | Atkinson 400 ; libellés 600 ; CTA 700 |
| Secondaire, sous-libellés, plaque de nom, HUD | 15/20 | Atkinson 400 ; HUD et plaque 700 |
| Minimum : légendes, unités, compteurs, onglets de carte | 13/18 | Atkinson 600 |

Prof (bureau) : h1 28/36, section 20/28, texte 16/24, tableau 15/22.

Règles : graisses 400, 600 et 700 seulement, trois par écran au plus. Rien sous 13 px. Pas de MAJUSCULES continues, pas de `letter-spacing` positif (l'affichage peut prendre `-0.01em`). Casse de phrase partout. `text-wrap: balance` sur les titres, `pretty` sur les paragraphes. Au plus 60 caractères par ligne de texte long. L'emphase passe par la graisse, pas par la couleur ni l'italique (exception : réplique de l'ennemi en italique muted).

---

## 2. Couleur

### Base « Flamel nuit » (cadre de page, accueil, main, scan, leçon, profil, orientation, univers par défaut)

```css
:root {
  --fm-background: #0E1020;   /* fond d'écran */
  --fm-surface:    #171A30;   /* fenêtres */
  --fm-elevated:   #20243F;   /* champs, ligne active, slots */
  --fm-border:     #2E3354;   /* filets */
  --line-strong:   #4A5080;   /* contours des contrôles secondaires, chemin de carte */
  --fm-ink:        #EDE8DA;   /* texte, ~15:1 sur surface */
  --fm-muted:      #A8ADC8;   /* secondaire, ~7,5:1 sur surface */
  --faint:         #858BAB;   /* désactivé, décoratif */
  --fm-accent:     #D9A845;   /* or alchimique */
  --fm-accent-ink: #17120A;   /* texte sur or */
  --accent-soft:   rgba(217,168,69,.14); /* ligne sélectionnée */
  --fm-success:    #6CC28F;
  --fm-danger:     #E8707A;
  --hp:            #E0566A;   /* PV joueur et ennemi */
  --scrim:         rgba(14,16,32,.88); /* voile sur décor, + backdrop-filter: blur(6px) */
  --fm-radius:     6px;
  --fm-border-width: 1px;
}
```

**Rôles stricts**
- L'**or** sert au CTA principal, à la sélection, au focus, à la jauge d'XP, à l'élément « actuel » (nœud de carte, onglet) et aux ornements de coin. Une seule grande surface accent par écran. Jamais sur des titres, tags, chiffres de stats ou pointillés.
- **Rouge** = PV et erreur. **Vert** = réussite. Rien d'autre.
- Le lavande `#8E7CF0` et le violet de PNJ `#5B3FA8` quittent l'interface : ils restent dans les illustrations.
- Aucun dégradé, halo ni lueur dans l'interface. Les illustrations en ont le droit.
- Un état n'est jamais signalé par la couleur seule : couleur + icône + texte (visible ou `sr-only`).

### Déclinaison par univers (`ui` de `src/worlds/*.json`, à transmettre à Codex/Cyril)

Ordre : background / surface / elevated / ink / muted / accent / accentInk / border / success / danger / radius / borderWidth.

| Univers | Valeurs |
|---|---|
| fantasy-toon | #1C1830 / #242036 / #302A47 / #F4EEDD / #B7AFC8 / #E2B65A / #1C1830 / #5A4F78 / #7FCB97 / #EE8290 / 6px / 1px |
| fantasy-pixel | #10122E / #1A1E4A / #252A63 / #F1EBD3 / #C3BFDD / #FFD866 / #10122E / #E9E2C8 / #8BD48F / #FF9AA6 / 0px / 3px (frame.svg conservé, `image-rendering: pixelated`) |
| pirate (parchemin) | #0F2230 / #F1E3C2 / #FBF3DE / #2E1D0F / #6A5034 / #8E2A2A / #FFF6E6 / #6B4424 / #2F6B45 / #9C2F2F / 4px / 2px |
| licorne (clair, 9 ans) | #FBEFF5 / #FFFFFF / #F6EEFF / #35234F / #6B5A80 / #B42F84 / #FFFFFF / #E7CFE2 / #23705A / #A8365A / 14px / 2px |
| hantée | #17121F / #221A2E / #2E2440 / #F2E9DA / #BFAFC9 / #D9AE6A / #1E1626 / #4E3F63 / #8DDDC9 / #F1A2A8 / 6px / 1px |
| espace | #0A1222 / #111C33 / #1A2946 / #EAF4F8 / #A9BED0 / #7FD6D0 / #08202A / #2D4566 / #9EE5BC / #FFA4AA / 4px / 1px |
| post-apo | #161D18 / #1F2A22 / #2A372D / #E4DFC8 / #B6BCA6 / #D2B06A / #1C2119 / #475444 / #AED092 / #E3A28E / 2px / 1px |
| zombies | #131D20 / #1B2A2E / #25383C / #E2E4D0 / #AFBCB4 / #B8D07A / #142018 / #3E5459 / #A5C997 / #E8907E / 2px / 1px |
| dinosaures | #1A2620 / #EDE4CC / #F8F3E6 / #1E2A24 / #556458 / #A4542E / #FFFFFF / #8A7A58 / #2F6B45 / #9D4335 / 6px / 1px |

Plafonds : `borderWidth` ≤ 3px, `radius` ≤ 14px. Profil 10 ans et moins (licorne, CM1) : `--fs-scale: 1.125` multiplie dialogue, corps et légendes (dialogue 19/28, corps 18/26, légende 15/20).

### Interface prof (claire, outil de travail)

bg `#F6F5F1`, surface `#FFFFFF`, line `#E4E1D8`, ink `#1B1A22`, muted `#5E5B66`, accent `#4B3FA0` + texte `#FFFFFF`, succès `#1F7A4A`, alerte `#B3261E`. Barre latérale `#14162A`, texte `#EDE8DA`, lien actif fond `#22264A` + barre gauche 3 px `#D9A845`. L'or n'apparaît que sur le logo.

### Contraste (AA vérifié pour chaque univers)

Texte ≥ 4,5:1 (ink et muted sur surface et elevated, accentInk sur accent). Contours d'état, jauges et icônes ≥ 3:1. `--faint` seulement pour le décoratif ou le texte ≥ 18 px.

---

## 3. Espacement et mise en page

**Grille de 4.** Valeurs autorisées : `4, 8, 12, 16, 20, 24, 32, 48`. Toute autre valeur (6, 10, 14, 18, 22, 26, 28…) est un bogue.

Écran 390×844 :
- marges latérales 20 px (zone utile 350) ; sur scène, fenêtres à 12 px des bords ;
- entre blocs 24 ; dans un bloc 12 ; entre éléments en ligne 8 ; padding de fenêtre 16 (dialogue 20) ;
- **barre de titre** (écrans de menu) : 56 px ; bouton retour 44×44 sans fond, chevron 20 px ink ; h1 22 px aligné à gauche à 8 px ; rien à droite sauf une action icône au plus ; filet bas `box-shadow: inset 0 -1px 0 #2E3354` ;
- **zone d'action** : fixe en bas, `padding: 16px 20px calc(24px + env(safe-area-inset-bottom))`, un CTA de 56 px pleine largeur. Action secondaire en lien de 44 px **au-dessus** du CTA, jamais à côté. Le contenu défile au-dessus, jamais derrière ;
- **densité** : 3 blocs visibles au plus sous la barre de titre, plus la zone d'action. Le reste passe en liste défilante, en « Voir le détail » replié ou sur un second écran ;
- **un seul niveau de surface** : jamais de carte dans une carte. Les listes sont des lignes séparées par des filets.

Scènes : hub 390×390, combat 390×320, carte 354×470 (tailles exigées). La fenêtre de contenu se pose **sur** la scène (`margin: -24px 12px 0`), rayon du jeton sur les 4 coins. Ce n'est pas une bottom sheet.

**Rayons** : `var(--fm-radius)` partout (6 par défaut, 0 pixel, 4 pirate, 14 licorne), plus `50%` pour pastilles et portraits ronds. `99px` est interdit dans les tpl. Les jauges prennent le jeton : c'est voulu.

**Bordures** : 1 filet par élément (jeton de l'univers), plus éventuellement le highlight interne. Pas de trait empilé, pas de bordure de 4 à 7 px.

**Ombres**, deux seulement :
- fenêtres sombres : `box-shadow: inset 0 1px 0 rgba(255,255,255,.06)` ;
- fenêtres flottantes (dialogue sur scène, feuille de retour, modale, fenêtre du hub) : `0 12px 32px rgba(0,0,0,.40)`.

Rien d'autre : ni ombre dure décalée (`0 3px 0`, `0 5px 0`…), ni ombre sur un élément posé à plat.

**Cibles tactiles** : 44×44 minimum, 56 pour CTA, réponses, lignes de menu avec avatar et jokers ; 8 px au moins entre deux cibles.

---

## 4. Composants

Six états dessinés pour tout contrôle : défaut, pressé, focus, sélectionné, désactivé (avec la raison affichée), chargement (`aria-busy`).
Focus partout : `outline: 2px solid var(--fm-accent); outline-offset: 2px;` (classe `index.html`, sans transition).

### Fenêtre (le composant central)
`background:#171A30; border:1px solid #2E3354; border-radius:6px; padding:16px; box-shadow:inset 0 1px 0 rgba(255,255,255,.06)`. Sur un décor, la surface est à 94 %.
**Signature Flamel** (classe `.fm-window`) : 4 ornements de coin en L de 8×8 px, trait 1,5 px accent à 70 %, à 4 px à l'intérieur des coins (pseudo-éléments ; en pixel, `frame.svg`). Aucune autre décoration.

### Plaque de nom
Sur le bord haut de la fenêtre, à 16 px du bord gauche, `top:-12px`. Hauteur 24, `padding:0 12px`, fond accent (`#E8B54A` dans le tpl), texte accentInk en affichage 15 px. Le nom du PNJ n'est plus en couleur : il est sur sa plaque.

### Fenêtre de dialogue
`padding:20px 20px 16px`, texte 17/26. Portrait optionnel de 72×72 dans un cadre elevated à filet 1 px (vrai sprite, jamais d'initiale). Indicateur de suite « ▼ » 10 px accent à 8 px du coin bas droit, visible seulement quand le texte est complet. Toute la fenêtre est la cible (≥ 44) : un tap complète la phrase, le suivant passe à la réplique d'après.

### Boutons
| Type | Spécification |
|---|---|
| Principal (un seul par écran) | 56 px, pleine largeur, `padding:0 24px`, fond `#E8B54A`, Atkinson 700 16 px, sans bordure ni ombre. Icône 20 px à gauche, gap 8. Pressé : `translateY(1px)` + `filter:brightness(.92)`. |
| Secondaire | 48 px, fond transparent, filet 1 px `--line-strong`, texte ink 600 16 px. |
| Lien (tertiaire) | 44 px de zone, texte ink 600 16 px, souligné (`text-underline-offset:4px`). |
| Icône | 44×44, sans fond au repos, pictogramme 24 px à trait 2 px, fond elevated au pressé, `aria-label`. |
| Désactivé | opacité .4, et une ligne 15 px muted sous le bouton qui dit pourquoi (« Choisis un univers pour continuer »). |
| Chargement | `aria-busy="true"`, spinner 20 px + libellé au présent (« Lecture du cours… »), largeur figée. |

Les libellés de boutons ne portent ni récompense (« J'ai compris », pas « J'ai compris · +20 XP ») ni point d'exclamation.

### Ligne de menu (remplace cartes, puces et tags)
Hauteur 52 (56 avec avatar), `padding:0 16px`, séparateur `box-shadow:inset 0 -1px 0 #2E3354` (sauf la dernière). Avatar ou icône 24 à 40 px, libellé 16/600, sous-libellé 15 muted sur une ligne, chevron 16 px muted à droite. Tout le menu tient dans **une** fenêtre.
- Sélection ou focus : fond `--accent-soft`, barre gauche 3 px accent, curseur « ▸ » 12 px accent à 4 px à gauche du libellé.
- Statut : « Nouveau » = point accent de 8 px + texte masqué « nouvelle notion » ; « Vu » = coche 16 px success. Les tags Boutique/Conseils disparaissent (déduits du rôle).

### Onglets
Hauteur 44, conteneur avec filet bas 1 px. Actif : ink 600 + soulignement 2 px accent sur la largeur du libellé. Inactif : muted 400. `role="tablist"`, `aria-selected`. Les segments remplis d'or disparaissent. Utilisés pour le scan, le profil et l'orientation.

### Barre d'onglets (navigation du QG)
64 px + zone sûre, 3 entrées : QG, Sac, Chemins. Icône 24 + libellé 13/600. Actif : icône et libellé ink, trait accent de 3×24 px au-dessus de l'icône, `aria-current="page"`. Elle remplace la nav en liens texte.

### Champs
Libellé 15/600 muted, 8 px au-dessus. Champ 48 px, fond elevated (`#14172E`), filet 1 px, `padding:0 12px`, texte 16. Focus : anneau 2 px accent, décalage 2 px. Erreur : filet danger + icône + message 13/600 sous le champ, relié par `aria-describedby`. Select avec chevron SVG maison 16 px. L'âge est un sélecteur, pas un champ texte.

### Choix d'univers (main)
Grille de 3 colonnes, gap 8, tuiles de 104 px de haut (≈111 de large) : vignette de l'univers 64 px de haut en tête, nom 15/600 dessous. Non sélectionnée : filet 1 px. Sélectionnée : contour 2 px accent + coche 16 px en haut à droite + `aria-pressed="true"`. La pastille de couleur seule disparaît.

### Barre d'état (HUD, hub et combat)
Une seule barre de 44 px à 12 px des bords, fond `--scrim` + `backdrop-filter:blur(6px)`, rayon du jeton, `padding:0 12px`, gap 12. Ordre : « Nv 4 » (affichage 15) avec jauge XP 64×4 dessous · 5 cœurs de 16 px (gap 4, vides à 30 %) · pièces (icône 16 + chiffre 15/700 tabulaire). Pas de pseudo (il est sur le profil), pas de pilule, pas d'ombre décalée.

### Jauges
PV ennemi 8 px ; XP et PV joueur 6 px (4 dans le HUD). Piste `rgba(255,255,255,.10)` sur fond sombre, `rgba(0,0,0,.08)` sur fond clair. Remplissage `--hp` ou accent. Valeur 13 tabulaire à droite au-dessus (« 2 sur 3 », « 40 sur 600 XP »). Perte : traînée blanche à 60 % qui rejoint la valeur.

### Slots (jokers, inventaire)
56×56, fond elevated, filet 1 px, rayon du jeton, icône 28 px centrée. Compteur en indice bas droite (13/700, fond `--fm-background`, `padding:0 4px`). Nom en `aria-label` et infobulle. Épuisé : opacité .35 + `grayscale(1)` + `aria-disabled`. Actif (50/50 en cours) : contour 2 px accent.

### Combat
- HUD ennemi : fenêtre compacte à 12 px des bords, nom en affichage 15, jauge 8 px, chiffres tabulaires. La réplique de l'ennemi apparaît une seule fois, 15 italique muted, en tête du panneau.
- Question : 19/26 600, toujours le texte le plus grand du panneau, avant les réponses dans l'ordre de lecture.
- **Réponses : une colonne**, 4 lignes de 56 px min, gap 8, `padding:12px 16px`, fond surface, filet 1 px, texte 16/600 aligné à gauche, pastille-lettre A à D de 28×28 (fond elevated, 15/700).

| État | Rendu |
|---|---|
| pressé | fond elevated |
| choisi | contour 2 px accent, pastille accent ; **les autres passent en `aria-disabled`, opacité .45, verrouillées** |
| juste | filet 2 px success, fond `#CFF2D8`, pastille success + coche, « Bonne réponse » masqué |
| faux | filet 2 px danger, fond `#FFD9DE`, pastille danger + croix ; la bonne réponse est révélée en vert |
| éliminée (50/50) | opacité .35, texte barré, reste à sa place |

- **Feuille de retour** : `position:absolute`, posée sur la rangée des jokers (pas de saut de mise en page), fond surface, barre gauche 4 px success ou danger, `padding:20px`, ombre flottante. Titre 17/700 avec icône (« Juste ! » / « Pas tout à fait »), explication 15/22, puis un CTA « Continuer ». Sur erreur avec un bouclier disponible : CTA « Utiliser le bouclier », lien « Continuer sans » (fin du doublon avec la rangée jokers). Insérée avant les jokers via `sc-if`, pour que les jokers restent le dernier enfant.
- **Jokers** : 3 slots de 56 dans l'ordre bouclier, indice, 50/50. Ce conteneur reste le dernier enfant du panneau.

### Carte
Nœuds de 32 px visuels, zone tactile 44 :
- terminé : plein accent, coche accentInk ;
- actuel : anneau 2 px accent sur surface + impulsion, étiquette visible ;
- verrouillé : filet 1 px `--line-strong`, numéro muted, cadenas à 40 % ;
- boss : losange de 40 px, étiquette visible.

Les autres étiquettes sont masquées (au tap seulement). Étiquette : plaque surface 13/600, `padding:4px 8px`. Chemin : pointillé 2 px (6/6) `--line-strong`, tronçon parcouru en accent. L'inventaire de la carte devient une ligne 15 muted : « 1 bouclier, 2 indices, 1 joker 50/50 ».

### Récompenses (victoire)
Une seule fenêtre à 3 colonnes séparées par des filets verticaux de 1 px : chiffre 22 affichage, unité 13 muted dessous. Les tuiles de stats disparaissent. Maîtrise par notion repliée derrière « Voir le détail » (nom 15, barre 80 px, pourcentage 13).

### Modale
Fenêtre de 350 px centrée, voile `rgba(0,0,0,.55)`, titre affichage 17, corps 16, deux boutons empilés pleine largeur (principal puis secondaire), gap 8.

### Chargement IA (scan)
Liste de 3 étapes nommées : « Lecture du cours », « Repérage des notions », « Création des lieux ». Icône d'état 20 px : fait = coche success, en cours = spinner, à venir = cercle filet. Squelette de la carte dessous. En cas d'échec : fenêtre avec message clair et CTA « Reprendre la photo ». Jamais de spinner seul.

### Placeholders
Aucun texte « Sprite… », « Maison arc-en-ciel » ni initiale dans un rond. Un asset manquant devient une silhouette neutre à la forme du personnage ou du bâtiment, en `--line-strong` à 40 %, `alt=""` si décorative.

### Icônes
SVG maison, grille de 24, trait 2 px, extrémités arrondies, une seule famille pour tous les univers sauf pixel (grille 16, sans anticrénelage). Aucun emoji dans l'interface.

---

## 5. Composition par écran

- **Cadre index.html** : en-tête de 64 px (logo « Flamel » en Alegreya SC 24 accent, puis onglets soulignés de 44 px). Le paragraphe d'introduction passe dans le Résumé. Vignettes d'univers 120×72, rayon 6, sélection en contour 2 px accent. Téléphones : rayon 32, `box-shadow:0 0 0 1px #2E3354, 0 24px 48px rgba(0,0,0,.45)`. Gouttière entre écrans 32. Conteneur 1200 max, marges 32.
- **Accueil** : Flamel 160 px centré à 72 px du haut, sans halo. Dialogue ancré en bas avec la plaque « Nicolas Flamel ». Indicateur « 2 sur 5 » en 13 muted au-dessus du CTA (pas de points). Le « Retour » de la 1re étape est masqué. Pas de doublon titre/accroche. `sc-if {{s4}}` reste dans la fenêtre.
- **Main** : h1 « Ton profil », une fenêtre avec les champs, puis « Choisis ton univers » (titre 17 affichage) et la grille 3 colonnes, puis le CTA.
- **Scan** : onglets Photo, Dictée, Code prof. Viseur de 260 px sur `#07080F` avec 4 coins de 24 px accent (2 px). Pas de feuille inclinée. `a[href="Hub.dc.html"]` = CTA.
- **Hub** : décor intact, HUD unique, fenêtre « menu » posée à -24 px : en-tête = `h1` nom du lieu (affichage 17) + « 2 sur 4 notions » 15 muted à droite. PNJ en lignes de menu de 56. `a[href="Carte.dc.html"]` = CTA « Partir à l'aventure ». Barre d'onglets en bas.
- **Leçon** : portrait 88×88 + dialogue (structure `children[1]` conservée). Fenêtre « notion » : h1 22, formule centrée en affichage 22/28 sur elevated, exemple 16/24. Actions : « J'ai compris » (CTA), « Demander à … » (lien au-dessus).
- **Carte** : h1, scène 354×470, ligne d'inventaire, CTA.
- **Combat** : voir composant. Décor 320, HUD ennemi, panneau : réplique, question, réponses, (feuille de retour), jokers.
- **Victoire** (4 blocs) : « Défi accompli » 15 affichage muted, h1 30 (`.fm-text-accent`), médaillon de 96 px fond elevated + anneau 1 px accent contenant le svg 52×52, fenêtre récompenses, maîtrise repliée, CTA « Retour au QG », lien « Revoir mes 2 erreurs ».
- **Profil** : en-tête portrait 80 (`children[1].firstElementChild`), nom affichage 22, rang 15, jauge XP 6. Onglets. Stats en lignes clé/valeur de 48. Inventaire en grille de slots 56 (`span {{i.icon}}` conservé).
- **Orientation** (4 blocs) : h1 = nom de la conseillère, onglets élève/adulte, dialogue dans `children[2]`, points forts en une phrase (« Tu es fort en logique, en dessin et en patience. »), pistes en lignes de menu de 64 avec chevron. Source en 13 muted.
- **Prof** : barre latérale 240 px, contenu à 32 px, grille 12 colonnes gouttière 24, tableaux en lignes de 52 à filets, en-têtes 13/600 muted en casse de phrase, un seul bouton principal en haut à droite (44 px). Libellé : « Flamel » + « Espace prof » en muted.

### Kits de styles-menus.html
Chaque kit garde 4 pièces (dialogue, question, HUD, menu du QG).
- **pixel** : titres Pixelify Sans, corps Atkinson 16 (DotGothic16 et Jersey 10 supprimées). Fenêtre : un trait 3 px `#E9E2C8` + contour 3 px `#07081A`. Boutons : ombre `0 3px 0 #07081A` seulement (seule ombre dure tolérée, c'est le langage pixel). Animations en `steps(4)`.
- **pirate** : parchemin, bordure 2 px `#6B4424` + un filet intérieur 1 px `#B98552` en inset 4 px, ombre `0 12px 32px rgba(0,0,0,.4)`. Options séparées par des filets pleins. Bouton `#8E2A2A` sans bordure, libellé Atkinson 700. IM Fell English SC pour le titre et la plaque seulement (Pirata One supprimée).
- **arc-en-ciel** : fenêtre blanche, filet 2 px `#E7CFE2`, rayon 14. L'arc-en-ciel se réduit à une bande de 4 px en haut de la plaque de nom. Options en lignes, pas en pilules. Bannière blanche à filet 2 px accent.

---

## 6. Mouvement

Le mouvement explique un changement d'état, il ne décore pas.

| Durée | Usage |
|---|---|
| 100 ms | appui (`translateY(1px)`) |
| 160 ms | survol, sélection de ligne, apparition du curseur ▸ |
| 220 ms | entrée de fenêtre (opacité 0→1, `translateY(8px)`→0) |
| 280 ms | transition d'écran (fondu + glissement 12 px dans le sens de navigation) ; feuille de retour (`translateY(100%)`→0) |
| 400 ms | jauges, traînée de dégâts |
| 600 ms | chiffre de dégâts (monte de 24 px puis fondu) |
| 700 ms | révélation de la victoire : titre, puis médaillon `scale(.92)`→1, puis récompenses décalées de 80 ms |

Courbes : entrée `cubic-bezier(.2,.7,.2,1)` ; sortie `cubic-bezier(.4,0,1,1)` ; jauges `cubic-bezier(.3,0,.2,1)` ; pixel `steps(4)` ; licorne `cubic-bezier(.2,.8,.3,1.15)` pour les entrées seulement.

Dialogue : machine à écrire à 40 caractères/s, complétée au premier tap.

Combat :
- bonne réponse : la ligne passe au vert (160 ms), l'ennemi clignote en blanc 2 fois (160 ms), puis chiffre de dégâts et jauge ;
- mauvaise réponse : secousse horizontale de 4 px, 3 allers-retours en 240 ms, bord danger 2 px pendant 300 ms, un cœur se vide (`scale(.8)`→1, 200 ms).

**Une seule boucle par écran**, au choix : curseur ▸ de la ligne active (`translateX` 0→3 px, 1,2 s) ; impulsion du nœud actuel de la carte (anneau `scale` 1→1,35, opacité .6→0, 1,6 s) ; indicateur ▼ du dialogue (opacité 1→.4, 1,2 s).

Survol : seulement un changement de fond (accent mêlé de 8 % d'ink, ou elevated). Jamais de `translateY` négatif ni d'ombre qui grandit.

`@media (prefers-reduced-motion: reduce)` : aucune boucle, secousse, flash, recul ni comptage. Texte affiché d'un coup. Transitions en opacité seule, 120 ms. Jauges sans animation. Les états restent lisibles par couleur, icône et texte.

---

## 7. À ne plus faire

1. Baloo 2, Nunito, DotGothic16, Jersey 10, Pirata One, Trebuchet MS, Georgia, Arial comme police principale.
2. Graisses 800 et 900. Plus de trois graisses par écran.
3. Texte sous 13 px. Question de combat plus petite que les réponses.
4. MAJUSCULES espacées en sur-titre (« TES POINTS FORTS », « JOKERS »).
5. Chaînes de « · » (au plus un par écran), points d'exclamation dans les boutons et étiquettes, récompenses dans les libellés de boutons.
6. Rangées de 3 tuiles de statistiques (victoire, profil). Piles de cartes arrondies. Carte dans une carte.
7. Pilules à 99px : chips d'objets, points forts, tags, badges, morceaux de HUD, « Page détectée ».
8. Contours de 3 px `#2E2A3A` et ombres dures décalées (`0 3px 0`, `0 4px 0`, `0 5px 0`, `0 6px 0`) façon autocollant, sauf le kit pixel.
9. Bordures de 4 à 7 px, traits empilés (bordure + inset + contour + ombre), bordure en dégradé arc-en-ciel, options en pointillés.
10. Dégradés, halos radiaux, lueurs dans l'interface. Feuille de cours inclinée. Flèche de bulle en carré pivoté.
11. Or décoratif : titres, tags, chiffres, pointillés, bordures de relique. Texte coloré décoratif (nom de PNJ violet).
12. Plus d'un CTA principal par écran, CTA de hauteur ou de rayon variable selon l'écran.
13. Grille de réponses 2×2. Réponses encore cliquables après le choix. Retour qui pousse la mise en page. Retour signalé par la couleur seule. Doublon « Lever le bouclier » + joker Bouclier.
14. Jokers en pastels différents avec texte de 12 px qui passe à la ligne.
15. Blocs provisoires visibles (« Sprite PNJ… », « Sprite · Galion », « Maison arc-en-ciel »), initiales dans des ronds, pastilles de couleur en guise d'icône d'univers.
16. Segments remplis d'or (scan, orientation), commandes de 40 px, cibles sous 44 px.
17. Doublon de marque (« Les quêtes du savoir » au-dessus de « Flamel »), « Quêtes de Savoir · Prof ». Libellé unique : « Flamel ».
18. Clignotements « new », étoiles scintillantes, icônes qui rebondissent, flèches qui clignotent, plus d'une boucle par écran.
19. `translateY(-2px)` ou `(-4px)` au survol des cartes et tuiles, ombres qui grandissent.
20. Valeurs hors grille (6, 10, 14, 18, 22, 26 px d'espacement), rayons fixes autres que `--fm-radius` et `50%`, `99px` dans un tpl.
21. Spinner seul pendant une génération IA, bouton désactivé sans raison affichée.
22. Toucher `public/worlds/mockup.js` ou `mockup.css`, déplacer un nœud ciblé par mockup.js.
23. Reprendre un nom, sprite, glyphe ou motif de cadre d'un jeu existant. Les ornements de coin en L et la plaque de nom sont propres à Flamel.

## 8. Demandes à transmettre

- **Codex** : ajouter `ui.fontDisplay` → `--fm-font-display` dans `themeVariables` ; passer `ui.fontFamily` à Atkinson Hyperlegible Next dans tous les univers ; appliquer les jetons du tableau §2 ; ajouter la requête Google Fonts unique dans `mockup.css` à la place des imports actuels.
- **Cyril** : valider les jetons `ui` (schéma `src/worlds/types.ts`, plafonds `borderWidth` ≤ 3 et `radius` ≤ 14 dans `world-validation.ts`).
