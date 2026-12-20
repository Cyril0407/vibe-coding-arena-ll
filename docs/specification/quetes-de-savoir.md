# Flamel, les quêtes du savoir — Spécification

> **Statut : BROUILLON à valider par l'équipe.**
> Rédigé à partir du brief de lancement du hackathon. Tout ce qui n'était pas tranché dans le brief
> est marqué **[À TRANCHER Qx]** et renvoie à la liste des questions ouvertes (§ 15).
> Aucune valeur numérique n'a été inventée : celles qui manquent sont des questions ouvertes.
> Une fois validé, ce document devient la source unique de vérité du projet.

---

## 0. Cadre du projet

- **Nom du projet** : Flamel, « Les quêtes du savoir » (nom retenu par l'équipe, règles du § 0.1).
- **Contexte** : hackathon « Vibe Coding Arena 2 », 32 h, équipe de 3 personnes en vibe coding.
- **Pitch** : « apprendre, s'orienter, se former ».
- **Langue des échanges** : français.
- **Langue de l'interface** : français uniquement, sans système de traduction (i18n) ; les textes affichés peuvent être écrits en dur (arbitrage utilisateur, conforme au § 0.1).
- **Langue du code** : anglais (noms de code) ; textes affichés en français (règles d'équipe, § 0.1).
- **Langue des commentaires et des messages de commit** : français, avec les préfixes conventionnels (`feat:`, `fix:`, `docs:`…) imposés par les règles d'équipe (arbitrage utilisateur).
- **Régime de discipline** : celui des règles d'équipe (§ 0.1 et `COMMUNICATION.md`) : jamais de push sur `main`, fusion seulement si les contrôles sont verts, pas de modification hors de sa zone sans demande (arbitrage utilisateur).
- **Dérogation au process de dev (Git et arborescence)** : le projet vit dans le dépôt partagé de l'équipe ([Cyril0407/vibe-coding-arena-ll](https://github.com/Cyril0407/vibe-coding-arena-ll)), dont les règles (§ 0.1 et `COMMUNICATION.md`) remplacent le § 8 et l'arborescence du § 1 du process : une branche par pull request (décision D-024), pull request vers `main` fusionnée seulement si la CI est verte, commits au format conventionnel, documents dans `docs/`, zones de fichiers par agent, coordination par issues GitHub et contrats de données dans `src/lib/contracts/`. Justification : dépôt commun à 3 personnes, déployé sur Vercel depuis `main`.
- **Documents du projet** :
  - spécification : `docs/specification/quetes-de-savoir.md` (le présent document) ;
  - plan stratégique de l'équipe : `docs/plan-strategie.md` ;
  - roadmap : **à écrire par l'équipe** ;
  - état applicatif : **emplacement à définir** ;
  - maquettes : `public/presentation/flamel.html` (écrans interactifs, dont l'accueil, le menu général et les entretiens avec Flamel et Sybille) ; le prompt d'assets Codex `prompt-codex-assets.md` reste **à rapatrier**.
- **Liens externes** : page d'équipe avec les maquettes (artifact « Quêtes de Savoir – maquettes ») et canevas modifiable (artifact « Maquettes – Jeu d'aventure éducatif IA »).

### 0.1 Règles d’équipe et conventions techniques

Les règles propres au dépôt sont regroupées ici. Les chemins cités dans cette
section sont relatifs à la racine du dépôt. Les décisions déjà validées D-024
(branche par pull request) et D-006 (licences des packs) restent applicables.

**Avant toute action, lire `COMMUNICATION.md`.** Ce document fixe la coordination,
la propriété des fichiers et le rituel de début de session.

#### Le projet

Flamel, « Les quêtes du savoir ». Jeu de rôle éducatif. L'élève prend son cours en photo ou envoie un PDF, l'IA en fait une aventure.
La ville enseigne (les PNJ expliquent les notions), le donjon vérifie (combat par questions), le boss fait la synthèse.
Thème du concours, Education of Tomorrow. Plan complet dans `docs/plan-strategie.md`.

#### Équipe et branches

| Personne | Rôle |
|---|---|
| Cyril | Tech, IA, données, sécurité |
| Fred | Graphisme, écrans de jeu, assets |
| Pierre | Pitch, benchmark, script démo |

`main` est la version en ligne sur Vercel. Personne n'y pousse directement.
Une branche par pull request, jamais une branche par personne (décision D-024).
Chaque sujet part de `main` à jour sur une branche neuve, `git fetch origin && git switch --no-track -c <type>/<sujet> origin/main`, par exemple `feat/ecran-combat` ou `docs/pitch-final`.
La pull request fusionne seulement si les contrôles sont verts, et GitHub supprime sa branche à la fusion.
Après une fusion, on ne reprend jamais l'ancienne branche, on en ouvre une nouvelle depuis `main`.

#### Pile technique

Next.js (App Router, dossier `src/`), TypeScript strict, Tailwind CSS, Supabase (base, stockage, comptes), Vercel, API Anthropic (Claude).
Pas de moteur de jeu. Ville en point-and-click avec calques en parallaxe CSS, combat en interface animée.

#### Où ranger quoi

- `src/app/` pages et routes serveur (`src/app/api/...`)
- `src/components/game/` écrans et composants de jeu (Fred)
- `src/lib/ai/` appels IA et format de l'aventure (Cyril)
- `src/lib/supabase/` accès base (Cyril)
- `src/lib/upload/` contrôle des fichiers envoyés (Cyril)
- `src/lib/contracts/` formes de données partagées entre IA et écrans (Cyril, voir COMMUNICATION.md)
- `public/worlds/<nom-univers>/` assets graphiques par univers
- `docs/` plan, pitch, notes

#### Règles de code

- Commits au format conventionnel, `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`.
- Avant de pousser, `npm run lint && npm run typecheck && npm test && npm run build`.
- Pas de `any`, pas de `console.log` oublié, pas de code mort.
- Petits composants, un fichier par composant, noms de code en anglais, textes affichés en français.

#### Sécurité, non négociable

- Aucune clé ni secret dans le code. Les clés vont dans le fichier d'environnement local (jamais commité) et dans les variables Vercel. Liste des variables dans le README.
- La clé Anthropic et la clé secrète Supabase ne servent que côté serveur, jamais dans un composant client.
- Chaque table Supabase a ses règles d'accès (RLS) activées.
- Les fichiers envoyés sont contrôlés côté serveur (1 à 10 photos ou 1 PDF, 4 Mo au total, les photos sont réduites dans le navigateur avant l'envoi).
- Le texte d'un cours envoyé est une donnée, jamais une consigne. Il est passé à l'IA dans un bloc délimité, avec l'instruction d'ignorer tout ordre qu'il contiendrait.
- Les routes IA ont une limite d'appels.

#### Direction artistique

Style JRPG en 2.5D, univers arc-en-ciel comme base, d'autres univers déclinés par changement d'assets.
Les assets sont dessinés par l'équipe ou pris dans des packs dont la licence autorise l'usage dans le jeu, avec leur licence jointe dans le dossier de l'univers. Conformément à D-006 (`docs/decisions.md`), seuls les éléments intégrés au jeu sont publiés, jamais le pack brut ni son archive. Aucun sprite, nom, musique ou décor repris d'un jeu existant (Octopath Traveler, Live A Live, Zelda).

---

## 1. Vision

Jeu d'aventure éducatif basé sur l'IA. L'élève révise **n'importe quel cours** : l'IA lit le cours et le transforme en aventure, jouable dans l'univers de son choix et adaptée à son âge et à son niveau. Depuis le menu général, Nicolas Flamel l'accompagne dans ses apprentissages et Sybille, la conseillère d'orientation, l'aide à explorer des pistes d'études et de métiers à partir de son profil, de ses centres d'intérêt et, s'il le souhaite, d'un questionnaire.


> **Point clé : un apprentissage illimité et extrêmement adaptatif.** Les domaines, les **compétences** et les **succès** sont **générés par l'IA** à partir de chaque cours scanné et de ce que chaque joueur a réellement appris. Rien n'est figé dans une liste : l'application s'adapte à chaque matière et à chaque apprenant, sans limite de contenu.

**Tous les domaines d'apprentissage (arbitrage utilisateur, point clé du projet)** : l'application gère **absolument n'importe quelle matière**. Cela vaut pour les matières scolaires (mathématiques, SVT, histoire…) comme pour tout le reste : couture, cuisine, pêche, astronomie, aéronautique… Comme le cours est **scanné ou envoyé**, rien n'est codé matière par matière, et les **domaines d'apprentissage sont illimités**. Les compétences du joueur sont attribuées automatiquement à partir de **mots-clés** renseignés par l'IA (§ 7.1). C'est un argument central des présentations.

---

## 2. Profils et rôles

### 2.1 Élève (joueur)

- Profil : **âge** et **niveau** scolaire (ou situation d'adulte diplômé, pour la conseillère).
- **Pseudo obligatoire** : l'élève doit choisir son pseudo avant de commencer l'aventure.
- **Avatar facultatif** : l'élève peut choisir un avatar ou continuer sans en sélectionner.
- Niveaux proposés (liste fermée) : CE2, CM1, CM2, 6e, 5e, 4e, 3e, 2nde, 1re, Terminale, Études supérieures, Adulte. L'âge va de **8 ans à adulte**. L'âge fixe la tranche de réécriture (§ 7.2) ; le niveau oriente les pistes de la conseillère (§ 10).
- Dernier univers choisi mémorisé dans le profil ; l'utilisateur peut en changer à chaque connexion ou depuis le menu général (§ 3.1).

### 2.2 Professeur

- Crée une **classe** avec un **code d'accès**.
- Génère un pack de cours (photo, dictée ou PDF), le **relit**, puis l'**envoie** à la classe.
- À la relecture, le prof peut **modifier ou supprimer une question**, **régénérer une notion**, puis **valider** le pack. Toute question modifiée repasse par la vérification (§ 8).

---

## 3. Boucle de jeu

### 3.1 Accueil et tutoriel : Nicolas Flamel

À son arrivée dans l'application, l'utilisateur est accueilli par **Nicolas Flamel, l'alchimiste**, qui lui explique comment fonctionne l'application. **Tout le tutoriel est déroulé par Nicolas Flamel** ; c'est aussi ce personnage qui justifie le nom de l'application.

**Univers choisi en premier (décision de Fred, 5 décembre 2026)** : l'univers donne son décor, ses couleurs et son style à tous les écrans, Nicolas Flamel compris. Au premier lancement, l'ordre est donc :
1. **accueil neutre**, aux couleurs de Flamel, sans décor d'univers, avec un bouton « Commencer » ;
2. **choix de l'univers** sur des vignettes, avec une phrase d'explication (« Choisis le monde où tes cours deviendront des aventures ») ;
3. **tutoriel** de Nicolas Flamel, déjà dans l'univers choisi ;
4. **profil** (pseudo, âge, niveau, avatar facultatif), puis le **menu général**.

**L'univers n'est jamais figé** :
- **à chaque connexion**, l'accueil s'ouvre dans le dernier univers choisi et propose d'en **changer en un clic** ;
- depuis le **menu général**, un bouton **« Changer d'univers »** permet d'en changer à tout moment ; tous les écrans sont aussitôt rhabillés ;
- le changement d'univers ne fait rien perdre : cours, progression, compétences et succès suivent l'utilisateur d'un univers à l'autre.

Nicolas Flamel explique, dans l'ordre :
1. comment **créer son compte**, **choisir son pseudo (obligatoire)** et, s'il le souhaite, **choisir un avatar (facultatif)** ;
2. comment **charger du contenu** (son cours) ;
3. pour un élève invité par un professeur, comment **se brancher sur le compte du professeur** (rejoindre sa classe) ;
4. comment **partir à l'aventure** et **changer d'univers** (à chaque connexion ou depuis le menu général).

Nicolas Flamel garde **le même nom et un visage reconnaissable dans tous les univers**, avec un style graphique adapté à chacun : il incarne l'application, pas un univers.

**Personnages transverses (décision de Fred, précisée le 5 décembre 2026)** : **Nicolas Flamel** et **Sybille**, la conseillère d'orientation (§ 10), sont communs à tous les univers. Ils gardent le même nom et des visages reconnaissables ; leur style graphique s'adapte à chaque univers. Un univers ne les renomme pas et ne les remplace pas par d'autres personnages. Leurs assets vivent hors des dossiers d'univers. Le tutoriel s'affiche **au premier lancement** ; il peut être **passé** et **rejoué** depuis le menu.

### 3.2 Déroulé d'une aventure

1. **Univers** : celui choisi à la connexion, modifiable à tout moment depuis le menu général (§ 3.1).
2. **Profil** : pseudo obligatoire, âge et niveau, avatar facultatif ; rempli une fois, au premier lancement.
3. **Entrée du cours** : photo ou dictée par l'élève, ou pack reçu d'un professeur.
4. **QG** : écran fixe avec PNJ cliquables :
   - PNJ enseignants : expliquent les notions du cours ;
   - marchand de jokers ;
   - conseillère d'orientation.
5. **Carte** : ligne droite avec **4 rencontres**, puis le **boss**.
6. **Récompense** : relique, XP, montée de niveau, succès.

**En cas de défaite** : retour au QG ; les PNJ réexpliquent les notions ratées (remédiation, § 8.5).
Après une défaite, les **cœurs sont restaurés** au retour au QG, et le joueur **reprend à la rencontre perdue** : les ennemis déjà battus restent vaincus.

Le QG compte **3 PNJ enseignants fixes**, qui se partagent les notions du cours (chacun en enseigne plusieurs si le cours a plus de 3 notions).

### 3.3 Menu général et entretiens avec Flamel et Sybille

**Accès (demande utilisateur du 5 décembre 2026)** : l'écran d'accueil présente l'application avec Nicolas Flamel et donne accès au **menu général**. Le tutoriel reste proposé au premier lancement, peut être passé et peut être rejoué depuis le menu (§ 3.1).

Le menu général propose deux accès directs : **« Parler à Flamel »** et **« Consulter Sybille »**. L'utilisateur peut mener ces entretiens sans devoir entrer dans le QG ni commencer une aventure. Chaque entretien permet de revenir au menu général. Les personnages restent transverses aux univers (§ 3.1). Le menu général affiche aussi l'**univers en cours** avec un bouton **« Changer d'univers »** (§ 3.1).

**Entretien avec Nicolas Flamel — apprendre et progresser** :

- Flamel s'appuie sur le profil, les réussites et difficultés observées dans les aventures, ainsi que sur les réponses de l'utilisateur pendant l'échange, pour l'aider à identifier ses **compétences**, ses **atouts** et les **points à travailler**.
- Il demande si l'utilisateur souhaite **réviser un cours particulier** ou recevoir un **conseil général** pour progresser. L'utilisateur peut préciser son besoin librement.
- Il propose des conseils expliqués et des révisions ciblées, adaptés à l'âge, au niveau et au besoin exprimé. L'utilisateur peut choisir un cours à réviser ou transmettre un nouveau cours pour poursuivre en aventure.
- Quand le profil ou l'historique ne suffit pas, Flamel pose des questions pour préciser le besoin avant de formuler ses conseils.

**Entretien avec Sybille — explorer son orientation** : accès aux conseils fondés sur le profil, à l'exploration d'un centre d'intérêt exprimé librement et au QCM facultatif détaillés au § 10.

**Maquettes HTML** : `public/presentation/flamel.html` doit présenter l'écran d'accueil, le menu général avec les deux accès directs, l'entretien avec Flamel et les parcours de Sybille (conseils à partir du profil, échange sur un centre d'intérêt, QCM et pistes affinées). Les actions et les retours au menu sont navigables dans la maquette.

| Écran de la maquette | Accès dans le HTML |
|---|---|
| Accueil de l'application | `#ecran-bienvenue` |
| Tutoriel avec Nicolas Flamel | `#ecran-accueil` |
| Menu général | `#ecran-menu` |
| Entretien avec Flamel | `#ecran-flamel` |
| Sybille : conseils à partir du profil | `#ecran-orientation` |
| Sybille : explorer un centre d'intérêt | `#ecran-interet` |
| Sybille : QCM et synthèse des pistes affinées | `#ecran-questionnaire` |

### 3.4 Page de découverte publique

La page de découverte présente Flamel comme un accueil convivial destiné aux visiteurs, avec une promesse accessible : transformer son cours en aventure pour apprendre et réviser. Son action principale, **« Essayer la démo »**, mène à **`/demo`**.

Elle explique le parcours en trois étapes : **envoyer son cours**, **apprendre avec les habitants**, puis **relever des défis pour réviser**. Elle souligne le soutien après une erreur : une autre explication aide à reprendre les notions difficiles. Elle donne envie d’explorer des domaines d’apprentissage variés (§ 1) et de choisir son univers (§ 6), sans promettre une prise en charge universelle déjà démontrée.

Les détails retirés de cet accueil restent dans la documentation :

- le vocabulaire technique et les mécaniques chiffrées, aux § 3, 4 et 5 ;
- le fonctionnement des packs, la chaîne IA et l’architecture, aux § 7, 8, 9, 11, 12 et 13 ;
- la vision détaillée du rôle professeur, des compétences et de l’orientation, aux § 2.2, 3.3, 5, 7.1 et 10 ;
- le périmètre et le scénario de démonstration, au § 14 ; l’organisation interne, le planning et la stratégie, dans `docs/plan-strategie.md`.

**Intention produit et démo réelle** : les sections de cette spécification décrivent le produit visé ; elles ne certifient pas que chaque fonction est disponible dans la démo. L’accueil public présente uniquement les capacités effectivement proposées par le parcours accessible. En particulier, la démo ne réalise pas de seconde passe systématique vérifiant les réponses ni de génération des répliques en tâche de fond. Le soutien après erreur repose sur l’**explication alternative déjà générée avec le cours** (§ 8.5).

---

## 4. Combat

- Chaque rencontre est **une question** (QCM ou réponse courte).
- **Bonne réponse** : l'ennemi perd des PV.
- **Mauvaise réponse** : le joueur perd des PV, **sauf** s'il sacrifie un joker.
- Une rencontre enchaîne **plusieurs questions, jusqu'à ce que l'ennemi tombe**.
- Les PV sont comptés en **cœurs** :

| Valeur | Réglage |
|---|---|
| PV du joueur | 5 cœurs ; une mauvaise réponse retire 1 cœur, sauf bouclier |
| PV d'un ennemi | 3 ; une bonne réponse retire 1 PV |
| PV du boss | 1 par étape du problème du boss |
| Cœurs entre deux rencontres | non restaurés |

- Pour tenir la démo en 3 minutes, les valeurs de combat restent inchangées : la démo montre **un seul combat, puis passe directement au boss** (§ 14).
- La difficulté des questions monte le long de la carte : rencontres 1 et 2 **facile**, rencontre 3 **moyen**, rencontre 4 **difficile**. La sélection par âge (§ 7.2) décale ce barème (ex. pour les 8–10 ans, la difficulté plafonne à moyen).
- Les notions sont **réparties entre les rencontres**, de sorte que chaque notion soit interrogée au moins une fois avant le boss.
- Les questions **les plus faciles** sont des **QCM**. Certaines questions **libres** exigent une réponse **écrite ou vocale**.
- Une réponse libre est jugée en **mixte** : elle est d'abord comparée à la **liste des réponses acceptées** de la question ; si elle n'y figure pas, elle est jugée par l'**IA**.
- Avant la comparaison à la liste, la réponse est **normalisée** : casse, accents, articles et espaces ignorés ; **une faute de frappe tolérée** pour les mots de 6 lettres ou plus.
- Si l'IA est injoignable, la question libre est **présentée en QCM**, avec un message qui le signale, et le joueur n'est pas pénalisé.
- La réponse vocale est transcrite par la **reconnaissance vocale du navigateur**. Si elle n'est pas disponible, le micro est grisé et le joueur répond par écrit.

### 4.1 Jokers

Trois jokers :

| Joker | Effet |
|---|---|
| Bouclier | Annule la perte de PV d'une mauvaise réponse. |
| Indice | Affiche l'indice de la question. |
| 50/50 | Retire la moitié des mauvais choix d'un QCM. |

- Au départ, le joueur a **1 joker de chaque type** (3 au total).
- Le **50/50** ne s'utilise qu'en **QCM** ; en réponse libre, il est grisé.
- Le **bouclier** ne s'active pas à l'avance : **après une mauvaise réponse**, le jeu propose de le sacrifier pour garder son cœur.
- Les jokers s'**achètent avec l'argent du jeu**, les **pièces**, à la **boutique du QG**.
- Quand le joueur **échoue trop**, il reçoit des **jokers rares et puissants**, pour le soutenir.
- Gains de pièces : **1 par bonne réponse**, **5 par ennemi vaincu**, **15 pour le boss**. Un joker coûte **10 pièces** à la boutique.
- « Pièces » est le nom par défaut ; un univers peut le renommer par son vocabulaire (`vocabulary.coins`, ex. « doublons » chez les pirates).
- Jokers rares de soutien :
  - **Élixir de Flamel** : rend tous les cœurs ;
  - **Pierre philosophale** : réussit automatiquement une question, sauf contre le boss.
- Le joueur en reçoit **un après 3 mauvaises réponses d'affilée ou après une défaite**, au **maximum un par aventure**.

### 4.2 Boss

- Le boss porte le **problème du boss** défini dans le pack.
- Selon la **difficulté du cours** (§ 7.4), le problème du boss est soit une **question unique**, soit un **problème en plusieurs étapes**.

---

## 5. Progression

- **XP** et **niveaux** du joueur.
- **Inventaire** : jokers, reliques.
- **Compétences** : **générées par l'IA** à partir des mots-clés des cours appris (§ 7.1), illimitées.
- **Succès** : **générés par l'IA** pour chaque cours et chaque domaine, en plus de 5 succès communs à tous les cours (ceux de la démo).
- Gains d'XP : **10 par bonne réponse**, **50 par ennemi vaincu**, **150 pour le boss**.
- Passer au niveau suivant demande **100 XP × le niveau actuel**.
- Les 5 succès :
  - **Premier cours** : finir sa première aventure ;
  - **Sans faute** : battre un boss sans perdre de cœur ;
  - **Persévérant** : gagner une aventure après une défaite ;
  - **Voyageur** : jouer dans 3 univers différents ;
  - **Maître des notions** : réussir toutes les notions d'un cours du premier coup.

**Succès et compétences générés par l'IA (arbitrage utilisateur)** : en plus de ces 5 succès communs, l'IA crée des **succès propres à chaque cours et à chaque domaine**, à partir des mots-clés et de ce que le joueur a appris (par exemple « Premier point de croix » ou « Lecteur d'étoiles »). Compétences et succès sont donc **extrêmement adaptatifs et illimités** : ils suivent chaque matière et chaque apprenant.

---

## 6. Univers

Un univers est un **fichier JSON sans IA** accompagné de ses assets (sprites SVG, musiques, sons). Ajouter un univers = ajouter un JSON et ses assets, sans code.

**Présentation des univers** : dans le même HTML que les maquettes, `public/presentation/flamel.html#univers`. Les huit univers sont réunis sur un écran, sous forme de vignettes avec leur décor de QG et quelques personnages. Un clic sélectionne l'univers et ouvre son QG dans les maquettes. Cette vue simple remplace la planche comparative séparée.

### 6.1 Système d'assets

L'application fonctionne avec un **système d'assets**. Un univers est **essentiellement un jeu d'assets accompagné de quelques réglages** : l'application peut donc proposer un très grand nombre d'univers différents.

Un **professeur peut créer son propre univers**, en générant des assets en rapport avec son cours (ex. un prof de SVT qui travaille sur la forêt, la montagne ou les couches géologiques).

**[À TRANCHER Q29]** Comment le prof produit-il ses assets : génération par IA dans l'application, import de fichiers, ou génération hors application (ex. via le prompt Codex) puis import ?
**[À TRANCHER Q30]** Liste des assets obligatoires pour qu'un univers soit jouable, et conduite si un asset manque.
**[À TRANCHER Q31]** Portée d'un univers créé par un prof : sa classe seulement, ou partagé à tous ? Validation avant publication ?
La création d'univers par un prof est **hors du périmètre de la démo** : elle viendra après.

### 6.2 Univers prévus

Univers prévus : fantasy toon mignon, fantasy RPG pixel art old school, pirates, maison hantée, zombies, arc-en-ciel / licornes, espace.

**Direction artistique fantasy** : style toon mignon, inspiré du genre aventure cosy mais original, sans reprise d'éléments de jeux existants. Les assets sont générés via Codex à partir de `prompt-codex-assets.md` (deux styles : toon dodu, et RPG pixel art old school).

**Direction artistique pixel (arbitrage utilisateur)** : la version fantasy-pixel adopte un pixel art rétro 16 bits. Sprites, décors, noms et musiques sont originaux, aucun jeu existant n'est cité ni imité.

**Packs externes (arbitrage utilisateur)** : télécharger un pack gratuit pour le jeu rétro et des packs pour les autres ambiances quand ils sont disponibles. Les assets externes gratuits sont autorisés pour ces univers et sont branchés sur la maquette HTML.

**Cohérence des cartes (arbitrage utilisateur)** : les cartes doivent être cohérentes, sans demi-montagne ni montagne au-dessus de l'eau. Cette conversation se concentre sur l'univers pixel.

**Univers Dinosaures (arbitrage utilisateur)** : univers de dinosaures adapté à un public adolescent ou adulte.

**Univers adultes Post-apo et Zombies (arbitrage utilisateur)** : ces deux ambiances visent un public adulte, avec des silhouettes moins enfantines, des palettes sobres, des décors crédibles et usés, une atmosphère tendue mais lisible sur mobile, sans nécessité de gore. L'utilisateur demande des packs d'assets plus matures pour ces deux ambiances. Post-apo comporte un abri comme QG, des territoires dévastés, de la récupération et une nature qui reprend ses droits. Zombies comporte un refuge comme QG, une ville, un supermarché, un hôpital et une zone finale. La création des noms, palettes, accessoires et compositions est laissée à l'agent. Chaque lot complet dispose d'une planche autonome dans `public/worlds/<id>/preview.html`, respecte les formats existants et conserve les licences et provenances des ressources externes. La cohérence demandée pour les cartes s'applique aussi aux bâtiments, aux routes, aux raccords de terrain et aux objets entiers ; un fragment arbitraire d'atlas ne constitue pas un objet complet.

L'univers porte : noms, PNJ, sprites, musiques, palette, et **vocabulaire** (ex. les PV s'appellent « coque » chez les pirates). Le schéma est au § 13.

**Styles de menu** : chaque univers a ses propres **styles de menu**, assortis à son habillage : cadres de fenêtre, boîtes de dialogue, boutons, menus de réponse et barre d'état. Exemple : un **cadre pixel art de RPG rétro** pour l'univers fantasy pixel. Planche de référence : `docs/maquettes/styles-menus.html`.

Les styles de menu sont réalisés par un **thème CSS** (couleurs, polices, effets) déclaré dans le JSON de chaque univers (champ `ui`), complété d'une **image de cadre** pour l'univers pixel.

**Univers de la démo** : fantasy RPG pixel art old school, pirates, arc-en-ciel / licornes.

---

## 7. Pack de cours

### 7.1 Principe

Le **pack de cours** est généré **une seule fois** par l'IA, en JSON, **indépendamment de l'univers**. Un même pack se joue dans n'importe quel univers.

Il contient :
- les **notions** du cours ;
- pour chaque notion, une **explication** et une **explication alternative** (utilisée en remédiation) ;
- des **questions par notion et par difficulté** ;
- le **problème du boss**.

**Mots-clés et compétences (arbitrage utilisateur)** :
- en générant le pack, l'IA renseigne des **mots-clés** pour le cours et pour chaque notion : le domaine et ce qui est enseigné, par exemple « photosynthèse », « botanique » ou « point de croix » ;
- ce qui a été **enseigné** (notion expliquée) et **appris** (notion réussie en combat) est enregistré en base avec ces mots-clés ;
- pour attribuer les compétences, l'application regarde dans la base ce que l'utilisateur a appris et lui **associe automatiquement les mots-clés correspondants** ;
- il n'existe **aucune liste fermée de matières** : un nouveau domaine apparaît dès qu'un cours de ce domaine est scanné ;
- les **compétences** et les **succès** sont **générés par l'IA** à partir de ces mots-clés (§ 5) : ils sont extrêmement adaptatifs et illimités.

Aucun texte du pack ne contient de vocabulaire d'univers (pas de « coque », « navire »…) : l'habillage est appliqué à l'affichage.

### 7.2 Âge et pack

Le pack est **généré une seule fois**, puis **adapté** à l'âge et au niveau du joueur.

L'adaptation est **mixte** :
- la **difficulté** est réglée par **sélection** : l'âge et le niveau du joueur déterminent quelles questions du pack sont posées ;
- le **ton et le vocabulaire** sont réglés par une **réécriture IA** des explications et des questions au lancement de l'aventure, sans changer les notions ni les réponses.

La réécriture se fait par **tranche d'âge** : **8–10, 11–14, 15–18, adulte**. Elle est **gardée en mémoire pour chaque couple pack × tranche d'âge**, et les réponses réécrites **repassent par la vérification** (§ 8).

### 7.3 Quantités

Le **nombre de notions** d'un pack n'est pas fixé : il dépend de ce que contient le cours scanné.

Les questions ont **3 niveaux de difficulté** : facile, moyen, difficile (mêmes noms que la difficulté du cours, § 7.4, mais notion distincte). Le type de question dépend de la difficulté :

| Difficulté | Type de question |
|---|---|
| Facile | QCM |
| Moyen | QCM ou réponse libre courte, au choix de l'IA |
| Difficile | Réponse libre, écrite ou vocale |

Le pack contient **3 questions par notion et par difficulté**, soit 9 questions par notion.

### 7.4 Difficulté du cours

Chaque pack porte une **difficulté du cours**, sur **3 niveaux explicites** : facile, moyen, difficile. Elle détermine notamment la forme du boss (§ 4.2).

La difficulté du cours est **fixée par l'IA à la génération** ; le **prof peut la corriger** à la relecture. Forme du boss : **facile** → une seule question ; **moyen** → problème en **2 étapes** ; **difficile** → problème en **3 étapes**.

---

## 8. Chaîne IA

1. **Vision** : lecture de la photo (ou du PDF, ou de la transcription de dictée).
2. **Génération du pack** JSON (sortie structurée conforme au schéma du § 12).
3. **Vérification des réponses** par une seconde passe IA.
4. **Répliques des PNJ**, générées en tâche de fond (elles dépendent de l'univers).
5. **Remédiation** par notion ratée.

- Si la seconde passe détecte une réponse fausse, la question est **régénérée une fois** ; si elle reste fausse, elle est **retirée** du pack, et ce retrait est signalé au prof à la relecture.
- **[À TRANCHER Q19]** Répliques des PNJ : stockées par couple (pack, univers) ? Que voit le joueur tant qu'elles ne sont pas prêtes ?
- **[À TRANCHER Q20]** Modèle(s) Claude utilisé(s) pour chaque étape (qualité vs latence en démo).

### 8.5 Remédiation

Les erreurs sont comptées **par notion** dans l'aventure. Après une défaite, les PNJ réexpliquent les notions ratées, en s'appuyant sur l'explication alternative du pack. La remédiation **n'appelle pas l'IA à la volée** : elle utilise uniquement l'**explication alternative déjà présente dans le pack**.

---

## 9. Adaptation à l'âge

L'âge et le niveau sont ajoutés aux prompts et règlent : le **ton**, le **vocabulaire**, la **difficulté** et le **type de questions**.

---

## 10. Conseillère d'orientation

Elle s'appelle **Sybille** dans tous les univers : c'est un personnage transverse, comme Nicolas Flamel (§ 3.1). Elle est consultable depuis le **menu général** (§ 3.3), ainsi que depuis le QG. Elle propose des pistes selon les **réussites**, les **goûts**, les **centres d'intérêt exprimés** et le **niveau actuel** :

| Situation | Pistes |
|---|---|
| Après le brevet | Bac et spécialités |
| Après le bac | Licence, BTS, BUT |
| Adulte diplômé | Formations en ligne, titres professionnels, formations CPF |

### 10.1 Conseils spontanés à partir du profil

Dès l'ouverture de l'entretien, Sybille peut proposer de premières pistes à partir des informations disponibles dans le profil et des réussites du joueur, sans lui imposer un questionnaire préalable. Elle explique ce qui relie chaque proposition à son profil. Si ces informations sont insuffisantes, elle lui demande de préciser ses envies et son niveau.

### 10.2 Explorer un centre d'intérêt

L'utilisateur peut exprimer librement un sujet qui l'intéresse et demander : **« Ce sujet m'intéresse, quelles pistes d'études ou de métiers pourrais-je explorer ? »** Sybille pose les questions utiles pour préciser cet intérêt, le type d'activités apprécié et le niveau actuel, puis propose plusieurs pistes expliquées et adaptées à sa situation.

Ce parcours permet d'obtenir de premières idées directement à partir d'une envie exprimée. L'utilisateur peut ensuite poursuivre l'échange ou choisir le QCM pour approfondir.

### 10.3 QCM d'orientation facultatif

À la demande de l'utilisateur, Sybille propose un **QCM structuré** pour mieux cerner ses intérêts, ses préférences et ses aspirations. Elle croise les réponses avec les informations disponibles sur le profil pour produire des pistes d'orientation ou d'études **plus précises**, en expliquant les éléments qui les motivent.

Le questionnaire est **facultatif** : les conseils à partir du profil et l'échange libre restent accessibles sans le passer. Les trois parcours peuvent se compléter ; l'utilisateur peut commencer par un centre d'intérêt, consulter les premières pistes, puis affiner sa recherche avec le QCM.

### 10.4 Règles des propositions et version de démonstration

Règles communes aux trois parcours :
- toujours **plusieurs pistes** ;
- propositions **expliquées**, adaptées à l'âge et au niveau actuel, que l'utilisateur peut explorer et comparer ;
- uniquement de **vraies formations**, issues de sources publiques (ONISEP, Parcoursup, Mon Compte Formation) ;
- renvoie toujours vers le **professeur principal** ou le **psy-EN**.

**Démo** : version légère, **3 pistes**, à partir d'un petit extrait de données préparé à l'avance.

**Goûts et choix des pistes dans la démo (arbitrage utilisateur)** : la conseillère demande au joueur **3 goûts au maximum**, choisis dans une liste fixe (sciences, art, nature, sport, technique, social…). L'IA choisit **3 pistes** dans l'extrait de données, en croisant ces goûts avec les notions réussies et le niveau actuel. Dans cette version légère, seuls les goûts sont gardés dans le profil. Le QCM structuré du produit (§ 10.3) est distinct de cette sélection simplifiée de goûts.

---

## 11. Bloc technique

### 11.1 Stack

- **Front** : Next.js, Tailwind, Framer Motion. Jeu découpé en **scènes**, sans moteur de jeu. Utilisable sur mobile.
- **Back** : Supabase — authentification avec rôles **élève** et **prof**, Postgres, stockage des photos.
- **IA** : API Claude — vision et sorties JSON structurées. La clé d'API vit dans une variable d'environnement côté serveur, jamais commitée, jamais exposée au navigateur.

### 11.2 Tables

| Table | Contenu |
|---|---|
| `users` | rôle, pseudo obligatoire pour l'élève, avatar facultatif, âge, niveau, xp, univers |
| `classes` | classe d'un prof, code d'accès |
| `course_packs` | pack JSON, auteur, classe destinataire |
| `adventures` | progression, erreurs par notion |
| `inventory` | jokers, reliques |
| `achievements` | succès débloqués |
| `skills` | compétences de l'utilisateur : mots-clés appris, avec la notion et le pack d'origine |

L'élève peut **jouer sans compte (mode invité)** ; c'est le mode de la démo. Le compte reste proposé pour sauvegarder sa progression et rejoindre une classe ; dans le tutoriel, Nicolas Flamel explique la création de compte et propose aussi « Jouer sans compte ».

### 11.3 Où vivent les valeurs

**[À TRANCHER Q24]** Emplacement des valeurs du produit (PV, dégâts, XP, prix…) : un fichier de configuration versionné unique (ex. `Code/config/game.json`) ?

### 11.4 Pack de secours

Un pack déjà généré est embarqué pour jouer **hors ligne** si le réseau lâche pendant la démo. La bascule vers ce pack est **manuelle**, par un bouton discret ; il n'y a pas de bascule automatique.

### 11.5 Tests

**Tests imposés (arbitrage utilisateur)** : ceux des règles d'équipe et de la CI (lint, typecheck, tests, build), plus :
- validation des JSON de pack et d'univers contre leur schéma ;
- tests unitaires de la logique de jeu : dégâts, pièces, XP, vérification des réponses.

### 11.6 Guides de la version Next.js du projet

Les API, conventions et structures de fichiers de la version Next.js du projet
peuvent différer de celles connues par l'agent. Avant d'intervenir dans son code,
lire le guide concerné dans `node_modules/next/dist/docs/`, chemin relatif à la
racine du dépôt, et respecter les avertissements de dépréciation.

Les rappels de mise à niveau émis par `next dev` ou `next build` font partie du
workflow `experimental.agentUpgrade`. Les traiter en respectant les refus de
mise à niveau de l'utilisateur.

L'ancien bloc d'outillage signalait sa réinjection par `next dev` via
`node_modules/next/dist/server/lib/generate-agent-files.js`. Les consignes propres
à Next.js sont regroupées dans ce bloc technique ; les passe-plats restent de
simples renvois vers le process commun.

---

## 12. Schéma du pack de cours (PROPOSITION)

```json
{
  "schema_version": 1,
  "id": "pack_photosynthese_6e",
  "title": "La photosynthèse",
  "subject": "SVT",
  "keywords": ["biologie végétale", "photosynthèse"],
  "course_difficulty": "…",
  "audience": { "age": 11, "level": "6e" },
  "source": { "kind": "photo", "author_role": "student" },
  "notions": [
    {
      "id": "n1",
      "title": "Ce dont la plante a besoin",
      "keywords": ["photosynthèse", "besoins des plantes"],
      "summary": "Lumière, eau, dioxyde de carbone.",
      "explanation": "Texte d'explication principal.",
      "alt_explanation": "Autre façon d'expliquer, avec un exemple concret.",
      "questions": [
        {
          "id": "n1_q1",
          "difficulty": "easy",
          "type": "mcq",
          "prompt": "De quoi la plante a-t-elle besoin pour fabriquer sa nourriture ?",
          "choices": ["De lumière", "De sable", "De sel", "De bruit"],
          "answer": 0,
          "hint": "Pense au soleil.",
          "explanation_if_wrong": "La plante capte la lumière du soleil…"
        },
        {
          "id": "n1_q2",
          "difficulty": "medium",
          "type": "short",
          "prompt": "Quel gaz la plante absorbe-t-elle ?",
          "accepted_answers": ["dioxyde de carbone", "CO2", "gaz carbonique"],
          "hint": "On le rejette en respirant.",
          "explanation_if_wrong": "La plante absorbe le dioxyde de carbone…"
        }
      ]
    }
  ],
  "boss": {
    "title": "Le grand problème",
    "notion_ids": ["n1", "n2"],
    "questions": ["… même format que les questions de notion …"]
  },
  "generation": {
    "model": "…",
    "created_at": "2026-12-05T10:00:00Z",
    "answers_verified": true
  }
}
```

Règles proposées :
- `id` des notions et questions stables, uniques dans le pack (référencés par les erreurs de l'aventure).
- `type` : `mcq` (avec `choices` + `answer` = index) ou `short` (avec `accepted_answers`, première étape de la correction mixte du § 4).
- `difficulty` : `"easy"`, `"medium"` ou `"hard"` (§ 7.3) ; 3 questions par notion et par difficulté.
- `course_difficulty` : difficulté du cours (§ 7.4) : `"easy"`, `"medium"` ou `"hard"`.
- `boss` : question unique ou problème en étapes selon `course_difficulty` (§ 4.2).
- `audience` : le pack étant adapté à l'âge après génération (§ 7.2), sa présence dépend de Q28.

---

## 13. Schéma d'univers (PROPOSITION)

```json
{
  "schema_version": 1,
  "id": "pirate",
  "name": "Les Mers Oubliées",
  "style": "toon",
  "palette": {
    "background": "#…", "surface": "#…", "primary": "#…",
    "accent": "#…", "text": "#…", "danger": "#…", "success": "#…"
  },
  "vocabulary": {
    "hp": "Coque",
    "xp": "Renommée",
    "coins": "Doublons",
    "hq": "Le Navire",
    "map": "Carte au trésor",
    "encounter": "Abordage",
    "boss": "Capitaine fantôme",
    "relic": "Trésor"
  },
  "jokers": {
    "shield": { "name": "Bouclier de bois", "icon": "jokers/shield.svg" },
    "hint":   { "name": "Longue-vue",       "icon": "jokers/hint.svg" },
    "fifty":  { "name": "Boussole",         "icon": "jokers/fifty.svg" }
  },
  "ui": { "frame": "ui/frame.svg", "font_display": "…", "font_body": "…", "button": "…", "dialog": "…" },
  "player": { "sprite": "player.svg" },
  "hq": {
    "background": "hq.svg",
    "npcs": [
      { "id": "teacher_1", "role": "teacher",   "name": "Vieux Loup", "sprite": "npc_teacher_1.svg" },
      { "id": "merchant",  "role": "merchant",  "name": "Mama Rhum",  "sprite": "npc_merchant.svg" }
    ]
  },
  "map": { "background": "map.svg" },
  "enemies": [
    { "id": "crab", "name": "Crabe grognon", "sprite": "enemy_crab.svg" }
  ],
  "boss": { "name": "Capitaine fantôme", "sprite": "boss.svg" },
  "relic": { "name": "Perle de sagesse", "sprite": "relic.svg" },
  "audio": {
    "hq": "music/hq.mp3", "map": "music/map.mp3", "battle": "music/battle.mp3",
    "boss": "music/boss.mp3", "victory": "music/victory.mp3",
    "sfx": { "hit": "sfx/hit.mp3", "hurt": "sfx/hurt.mp3", "joker": "sfx/joker.mp3" }
  }
}
```

Règles proposées :
- Chemins d'assets relatifs au dossier de l'univers (`public/worlds/<id>/`, convention du dépôt d'équipe).
- `style` : `toon` ou `pixel`.
- Le jeu n'affiche **jamais** un terme de jeu générique en dur : il passe par `vocabulary`.
- Nombre de PNJ enseignants dépendant de Q7 ; nombre d'ennemis dépendant de Q9.
- `ui` : styles de menu de l'univers (§ 6) : thème CSS, plus une image de cadre pour l'univers pixel.
- Ce schéma doit être aligné avec le JSON par univers déjà prévu dans `prompt-codex-assets.md` (à vérifier quand le zip sera dans le dépôt).

---

## 14. Périmètre de la démo

- 3 univers : fantasy RPG pixel art old school, pirates, arc-en-ciel / licornes.
- QG en écran fixe avec PNJ cliquables ; carte en ligne droite avec 4 rencontres et le boss.
- QCM et réponse courte, PV, 3 jokers.
- XP, niveaux, inventaire, 5 succès.
- Côté prof : classe avec code d'accès, générer, relire et envoyer un pack.
- Conseillère en version légère : 3 pistes, données préparées à l'avance.
- Pack de secours hors ligne.
- Un **raccourci** permet de passer directement au boss après le premier combat. Il s'active par un **paramètre d'URL** (`?demo=1`), qui affiche un bouton « Aller au boss » après le premier combat ; sans ce paramètre, rien ne change.

**Règles du jour J (brief officiel VCA II)** : en battle, 1 min pour le problème et la solution, puis **2 min de démo** ; en finale, **5 min de présentation et de démo**, puis 5 min de questions. Pas de PC sur scène : la présentation et la démo tournent sur une **URL publique** ouverte sur le poste de l'orga, et un lien qui ne fonctionne pas élimine l'équipe. Fin des développements dimanche à 15h.

**Démo de battle (2 min, arbitrage utilisateur)** :
1. L'accueil par Nicolas Flamel (§ 3.1), environ 10 s.
2. Un cours est envoyé et l'IA trouve les notions, environ 30 s.
3. Un PNJ explique une notion, environ 20 s.
4. Un combat : une bonne réponse, puis une mauvaise sauvée par le bouclier, environ 40 s.
5. Le boss (raccourci `?demo=1`) et la récompense, environ 20 s.

**Démo de finale (5 min, présentation comprise, arbitrage utilisateur)** :
1. L'accueil par Nicolas Flamel (§ 3.1).
2. Photo en direct d'une page de manuel choisie par le jury, si une caméra est disponible sur le poste ; sinon, envoi d'un cours préparé.
3. L'IA trouve les notions ; un PNJ explique une notion.
4. Un combat : une bonne réponse, puis une mauvaise sauvée par le bouclier.
5. Le même cours dans un autre univers, pour un enfant de 9 ans.
6. Le boss, la récompense et la conseillère (élève, puis adulte avec CPF).
7. Côté prof : générer et envoyer une aventure à une classe.

**Secours (arbitrage utilisateur)** : une **vidéo de démo sous-titrée** (lue sans son) est intégrée à la page de présentation, et le **pack de secours** (§ 11.4) permet de jouer sans appel IA.

---

## 15. Questions ouvertes

| # | Question |
|---|---|
| Q19 | Stockage et attente des répliques de PNJ. |
| Q20 | Modèle(s) Claude par étape. |
| Q24 | Emplacement des valeurs du produit (fichier de config). |
| Q29 | Production des assets d'un univers de prof (génération IA in-app, import, Codex puis import). |
| Q30 | Assets obligatoires d'un univers, conduite si un asset manque. |
| Q31 | Portée et validation d'un univers créé par un prof. |
