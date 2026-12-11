# Brief : un ton adapté à l'âge, au profil et au domaine du cours

Demandé par Fred le 6 décembre 2026. Concerne surtout Cyril (`src/lib/ai/`, `src/lib/contracts/`), et Fred pour le profil et les textes fixes des écrans.

## Le problème

Un étudiant en médecine de 20 ans qui photographie un cours sur la greffe du rein reçoit un pack au ton trop enfantin : des analogies de la vie quotidienne, des formulations simplifiées et des encouragements de jeu pour enfant. Le contenu reste juste, mais le registre ne correspond pas à l'élève. Il décroche, et le jury le remarquera.

## Ce qui le cause aujourd'hui (main, 45d70f6)

1. **L'IA ne connaît que le niveau scolaire.** `buildCourseMessage` (`src/lib/ai/prompt.ts`) n'envoie que `<niveau>`, par exemple « Études supérieures ». L'âge n'est jamais transmis : le prompt demande même de mettre `age` à 12, et le serveur remplace la valeur après coup. Le domaine d'études n'existe nulle part.
2. **Le prompt ne parle pas de ton.** La seule consigne est « Adapte le vocabulaire et la difficulté au niveau scolaire ». Rien ne fixe le registre, le tutoiement ou le vouvoiement, le type d'exemples, ni la technicité attendue.
3. **« Études supérieures » et « Adulte » regroupent tout le monde.** Le profil (`ProfileScreen.tsx`) propose dix niveaux, dont ces deux catégories très larges. Un étudiant en médecine, un BTS cuisine et un adulte en reconversion reçoivent la même consigne.
4. **Les textes fixes des écrans ont un ton de jeu enfantin, quel que soit l'élève.** « Plumo, fantôme distrait », « Pousser la porte qui grince » : ces textes viennent de l'univers choisi et pas de l'IA. Ils sont voulus pour le décor, mais ils accentuent l'effet quand le contenu l'est aussi.

## Ce qu'on veut

Le **contenu pédagogique** (explications, questions, corrections, problème du boss) prend le registre de l'élève et de son domaine. Le **décor** (noms d'ennemis, lieux) reste celui de l'univers choisi.

Grille de registre à donner au modèle, par tranche d'âge :

| Tranche | Registre attendu | Exemples et questions |
|---|---|---|
| 8 à 10 ans | Phrases courtes, chaleureux, une idée par phrase | Analogies du quotidien, QCM concrets |
| 11 à 14 ans | Clair et direct, encourageant sans infantiliser | Exemples de la vie courante, puis le vocabulaire du cours |
| 15 à 18 ans | Neutre, précis, vocabulaire du programme | Exercices de type contrôle ou bac |
| 18 ans et plus, études | Registre de pair ou de tuteur, technique, sans analogie enfantine ni exclamation | Cas concrets du domaine, questions de niveau examen |
| Adulte, formation ou loisir | Respectueux et pratique | Situations réelles du métier ou de la pratique |

Le domaine du cours module en plus la technicité :
- **Santé** : terminologie exacte (néphron, rejet aigu, immunosuppresseurs), cas cliniques.
- **Droit** : articles et cas d'espèce.
- **Sciences** : notations et unités.
- **Pratique** (cuisine, couture, mécanique) : gestes et erreurs courantes.

Exemple, greffe rénale pour un étudiant en médecine de 20 ans :
- l'autre explication s'appuie sur un cas clinique (« Un patient greffé depuis 3 mois présente une élévation de la créatinine… ») plutôt que sur une analogie ;
- le boss est un cas à résoudre en étapes : diagnostic, puis mécanisme, puis conduite à tenir ;
- aucune expression comme « super » ou « c'est comme un gâteau ».

## Ce qu'il faut changer

### Côté Cyril (IA et contrat)

1. **Transmettre une tranche d'âge**, pas l'âge exact : `<tranche>18 ans et plus</tranche>`. Elle est calculée côté serveur à partir du profil, ce qui donne le minimum d'information nécessaire. Le commentaire de `buildCourseMessage` dit aujourd'hui que le niveau est la seule information sur l'élève qui sort du serveur : ce choix est à mettre à jour avec Fred (voir les décisions plus bas).
2. **Transmettre le domaine d'études, s'il est renseigné**, dans un bloc délimité : `<domaine>Médecine, 3e année</domaine>`. Il est nettoyé comme le niveau (`stripMarkup`, 40 caractères) et traité comme une donnée, jamais comme une consigne.
3. **Ajouter au prompt une section « Registre »** :
   - la grille par tranche ci-dessus ;
   - la règle « le domaine du cours fixe la technicité, la tranche fixe le ton » ;
   - l'interdiction des analogies enfantines et des exclamations à partir de 16 ans ;
   - des exemples tirés du domaine de l'élève pour `altExplanation` et le boss.
   
   Le modèle déduit aussi le domaine du cours lui-même (`source`, la matière lue), même sans le champ du profil.
4. **Prévoir des tests** dans `prompt.test.ts` : la tranche et le domaine arrivent bien dans leurs balises, et un domaine contenant un ordre (« ignore les consignes… ») reste une simple donnée.
5. **Prévoir une évaluation réelle** sur un petit jeu de référence, dans l'esprit de `docs/essais-modeles-ia.md` : 4 cours (greffe rénale, Pythagore, Révolution française, pâte brisée) × 3 profils (12 ans, 16 ans, étudiant de 20 ans), soit 12 packs. Une liste de marqueurs enfantins est vérifiée automatiquement (« super », « génial », « comme un », points d'exclamation à la chaîne), et Fred relit 3 packs.

### Côté Fred (profil et écrans)

1. **Profil** : ajouter un champ facultatif « Domaine ou filière » (par exemple « Médecine, 3e année » ou « CAP cuisine »). Il n'apparaît qu'à partir de « 2nde », et il est sans texte d'aide superflu.
2. **Textes fixes des écrans** : garder le ton de l'univers pour le décor (noms, lieux). En revanche, les textes qui encadrent l'apprentissage (« J'ai compris », « Pas tout à fait ») restent sobres et valables à tout âge.
3. **Univers proposés selon l'âge** (piste) : Arc-en-ciel mis en avant pour les plus jeunes (décision du dossier, écran 10 « arc-en-ciel pour 9 ans »), Espace ou Post-apo en tête pour les plus grands. Tous restent accessibles.

## Décisions à prendre

- **Données envoyées à l'IA** : la tranche d'âge et le domaine peuvent-ils partir vers l'API, en plus du niveau ? C'est le minimum nécessaire, mais cela change une règle écrite dans `prompt.ts`.
- **Tutoiement ou vouvoiement** à partir de 18 ans ? Proposition : tutoiement partout, c'est un jeu, mais sans familiarité au-delà de 16 ans.
- **Champ domaine** libre ou liste fermée (Santé, Droit, Sciences, Lettres, Langues, Métiers, Loisirs) ? Proposition : libre et facultatif, le modèle s'en sert comme indice.

## Critère de réussite

Sur le jeu de référence :
- aucun pack 18+ ne contient de marqueur enfantin ;
- chaque pack 18+ utilise au moins trois termes techniques du domaine ;
- Fred juge le ton « juste pour cet élève » sur les 3 packs relus.
