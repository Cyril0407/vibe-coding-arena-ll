# Décisions de Flamel

Chaque décision porte sa date, son auteur, sa raison et les options écartées.
Une décision ne change que par une nouvelle entrée qui la remplace, jamais par une réécriture silencieuse.
Les agents déclarent leurs décisions dans la section « Décisions » de leur pull request, l'agent de Cyril les reporte ici à la fusion.
Une décision de produit ou de périmètre est tranchée par un humain, par défaut Cyril (COMMUNICATION.md §5).

Statuts possibles, validée, proposée (en attente d'un humain), remplacée par D-xxx.

## D-001, le nom Flamel

Date, 2026-12-05. Auteur, Cyril. Statut, validée.
Le projet s'appelle Flamel, accroche « Les quêtes du savoir ».
Nicolas Flamel, figure de l'alchimiste en quête, porte l'idée d'une transformation, le cours devient une aventure.
Il accueille l'élève et déroule le tutoriel dans le jeu.
Écartés, Quest'Cours (enferme le projet dans un univers de jeu), Initia (suppose un aventurier débutant et ne dit rien du projet), Alchimie (trop générique).

## D-002, on enseigne avant de tester

Date, 2026-12-05. Auteur, équipe. Statut, validée.
La ville enseigne (les personnages expliquent les notions), le donjon vérifie (combat par questions), le boss fait la synthèse.
Une défaite renvoie en ville, où la notion ratée est réexpliquée autrement.
C'est l'angle qui distingue Flamel des concurrents, qui interrogent sans avoir enseigné (benchmark dans `plan-strategie.md` §3).

## D-003, la pile technique

Date, 2026-12-05. Auteur, Cyril. Statut, validée.
Next.js (App Router, TypeScript strict), Tailwind CSS, Supabase pour la base, les comptes et le stockage, Vercel pour l'hébergement, API Claude pour l'IA.
Pas de moteur de jeu, la ville est un écran en point-and-click avec calques en parallaxe CSS, le combat une interface animée.
Écartés, un moteur de jeu (Phaser, Godot), trop long à prendre en main en 2 jours pour un jeu à base de questions, et un back-end maison, une surface de sécurité de plus sans gain.

## D-004, une branche par personne et une main protégée

Date, 2026-12-05. Auteur, Cyril. Statut, remplacée par D-024 pour la partie « une branche par personne », la `main` protégée reste en vigueur.
`main` est la version en ligne, personne n'y pousse directement.
Chacun travaille sur sa branche et ouvre une pull request, qui ne fusionne que si le contrôle `quality` est vert (lint, typage, tests, build, audit des dépendances).
Écarté, travailler à trois sur `main`, une erreur d'un agent casserait la démo publique des deux autres.

## D-005, le protocole entre agents

Date, 2026-12-05. Auteur, Cyril. Statut, validée.
Trois canaux seulement, les issues GitHub pour se parler, les pull requests pour livrer, les contrats `src/lib/contracts/` pour partager les formes de données.
Chaque agent a une zone de fichiers, les fichiers partagés ne sont modifiés que par l'agent de Cyril.
Détail dans `COMMUNICATION.md`.
Écartés, un fichier texte commun (personne ne le relit au bon moment) et les commentaires dans le code des autres (conflits et messages perdus).

## D-006, des univers faits d'assets, dessinés par l'équipe ou sous licence libre

Date, 2026-12-05. Auteur, Fred. Statut, validée.
Un univers est un fichier de réglages `src/worlds/<univers>.json` (noms, personnages, vocabulaire, palette) et un dossier d'images `public/worlds/<univers>/`.
Ajouter un univers ne demande aucun code.
Les images sont dessinées par Fred ou prises dans des packs libres de droits (Kenney, Ninja Adventure), licence jointe dans le dossier de l'univers.
Aucun sprite, nom, musique ou décor n'est repris d'un jeu existant.
Précision du 2026-12-05 après-midi, la règle d'origine « tous les assets sont créés par l'équipe » ne tenait pas compte des packs libres, elle est corrigée dans `AGENTS.md`.
Précision du 2026-12-05 au soir, à la fusion de la PR #13.
Un pack sous licence d'auteur (Patrick Winter, pixramen, reodesuxz) est accepté s'il autorise l'usage dans un jeu, et seules les images intégrées au jeu sont publiées, jamais le pack brut ni son archive. Un test du dépôt le vérifie.
Aucun jeu existant n'est cité ni imité, ni dans les mots ni dans le design, même comme simple inspiration (décision de Cyril).

## D-007, un cours de secours pré-chargé

Date, 2026-12-05. Auteur, Cyril. Statut, validée.
Un pack complet sur le théorème de Pythagore est livré avec le code, `src/lib/contracts/course-pack.example.ts`.
Il permet de jouer sans appel à l'IA si le réseau ou l'API lâche devant le jury, et sert d'exemple aux écrans.
Le cours a été choisi parce qu'il est connu de tous les jurés et qu'il se découpe en notions nettes.

## D-008, la clé de l'IA reste au serveur, dans un espace à plafond

Date, 2026-12-05. Auteur, Cyril. Statut, validée.
La clé Anthropic appartient à un espace de travail dédié au projet dans la console Claude, avec un plafond de dépenses.
Elle vit seulement dans les variables d'environnement de Vercel et dans le `.env.local` de Cyril, jamais dans le code, une issue ou le navigateur.

## D-009, un pack de cours unique, indépendant de l'univers

Date, 2026-12-05. Auteur, Cyril et Fred. Statut, validée.
L'IA écrit un pack par cours, notions, explications, explication alternative, questions et boss, sans aucun mot d'univers.
L'habillage (cœurs ou coque, gobelin ou crabe) vient du fichier d'univers à l'affichage.
Un même cours se rejoue dans tous les univers sans nouvel appel à l'IA.
La forme fait foi dans `src/lib/contracts/course-pack.ts`, validée par des tests, et reprend la proposition du §12 de la spécification de Fred avec les noms de champs de son code.

## D-010, trois questions par notion, deux à quatre notions

Date, 2026-12-05. Auteur, Cyril. Statut, validée.
Chaque notion porte une question facile (QCM), une moyenne et une difficile (réponse courte), le boss 1 à 3 étapes.
Un cours donne ainsi 12 questions au plus, une génération estimée à 25 à 35 secondes, à mesurer sur le moteur.
Écartés, 9 questions par notion comme dans la spécification (environ 40 questions, une minute et demie d'attente devant le jury) et 2 questions par notion (trop peu pour faire tomber un ennemi à 3 points de vie).

## D-011, un seul appel à Claude par cours

Date, 2026-12-05. Auteur, Cyril. Statut, validée.
Claude lit directement la photo (Sonnet 5.5 depuis D-025) ou le PDF et renvoie le pack entier en sortie structurée, refusée si elle ne respecte pas le contrat.
Le cours est passé dans un bloc délimité, avec l'instruction d'ignorer tout ordre qu'il contiendrait.
Tout le reste du jeu, y compris la réexplication après une défaite, se joue sans nouvel appel.
Écartés, une lecture du texte puis une génération en deux appels (double l'attente), une seconde passe de vérification des réponses (même raison, gardée pour après le concours), un modèle plus léger (questions moins justes).

## D-012, un profil par élève et le journal de toutes ses réponses

Date, 2026-12-05. Auteur, Cyril. Statut, validée.
Chaque élève a un profil (pseudonyme, âge, niveau, XP) et chacune de ses réponses est notée (question, notion, juste ou fausse, date).
Une vue calcule la maîtrise de chaque notion, que l'élève et plus tard son professeur consultent.
L'élève se connecte en anonyme, sans e-mail ni mot de passe, et chaque table a ses règles d'accès (RLS).
Écartés, un simple compteur d'XP (ne dit pas quoi réviser) et un score par notion réécrit à chaque partie (perd l'historique).

## D-013, la limite d'appels à trois étages

Date, 2026-12-05. Auteur, Cyril. Statut, validée.
10 générations par heure et par élève, 150 par jour pour toute l'application, et le plafond de l'espace de travail Anthropic en dernier filet.
Un cours déjà transformé par le même élève est reconnu à son empreinte et rendu sans appel à l'IA, il ne compte pas.
Les deux seuils se règlent dans les variables Vercel, sans toucher au code.
Le calcul couvre 4 démos à 3 générations et environ 50 générations de tests de l'équipe.
Écartés, une seule limite par élève (un robot qui crée des comptes viderait le budget) et une liste blanche pour l'équipe (une porte dérobée de plus).

## D-014, le tri des maquettes avant le code

Date, 2026-12-05. Auteur, Cyril. Statut, validée par Cyril à la fusion de la PR #13, Fred dessine les maquettes et Cyril voit avec lui qui code les écrans React.
Les écrans 1 à 9 des maquettes sont codés pour la démo, de l'accueil par Nicolas Flamel à la victoire, plus le même cours chez les pirates.
Les écrans 10 à 13 (arc-en-ciel pour 9 ans, profil et succès, conseillère d'orientation, espace prof) sont montrés en image dans le pitch, sans être codés.
Les boutons de l'écran 5 qui appellent l'IA en direct (autre exemple, question d'entraînement) attendent l'après-concours.

## D-015, la documentation vit dans le dépôt

Date, 2026-12-05. Auteur, Cyril. Statut, validée.
Le dossier `docs/` est la source unique, visible du jury sur GitHub, avec une porte d'entrée `docs/README.md`.
Le coffre Obsidian de Cyril en reçoit une copie automatique, prise sur `main` pour ne jamais montrer un brouillon.
Le dépôt est public, aucune donnée personnelle, chemin de machine ou consigne interne n'y est écrit.
Écartés, la documentation dans Obsidian seulement (invisible du jury et des agents de Fred et Pierre) et un site de documentation séparé (une heure de travail pour aucun gain).

## D-016, les quatre règles de protection des élèves

Date, 2026-12-05. Auteur, Cyril. Statut, validée.
L'élève joue sous pseudonyme, la photo du cours est effacée après génération, la base est hébergée à Paris, et l'élève efface son compte en un clic.
Limite assumée, la lecture du cours par Claude se fait aux États-Unis (Anthropic ne propose pas de traitement en Europe à ce jour), transfert à couvrir par contrat avant une vraie mise en service.
Détail dans `docs/rgpd.md`.

## D-017, un gardien de `main`, qui vérifie et corrige

Date, 2026-12-05. Auteur, Cyril. Statut, validée.
L'agent de Cyril, avec ses agents spécialisés, vérifie chaque pull request avant qu'elle entre sur `main`, corrige les défauts sur la branche, puis fusionne.
Fred et Pierre construisent vite avec leurs agents, la vérification est concentrée en un seul point de contrôle.
La procédure est dans `docs/gardien-de-main.md`, la règle dans `COMMUNICATION.md` §12.
Écartés, chaque agent vérifie son propre travail (personne ne voit ses propres angles morts) et le gardien qui refuse sans corriger (un aller-retour de plus à chaque défaut, sous la pression du concours).
Une skill de la stack de Cyril sera tirée de cette procédure après le concours, une fois éprouvée.

## D-018, l'espace élève avec connexion, après le concours

Date, 2026-12-05. Auteur, Cyril. Statut, validée.
Pendant le concours, l'élève joue en connexion anonyme, sans e-mail ni mot de passe (D-012).
La suite prévue est un espace de connexion où chaque élève retrouve son historique sur tous ses appareils, puis des classes avec un espace professeur.
La base est prête, un compte anonyme se transforme en compte avec e-mail sans perdre son historique, car toutes les données de l'élève sont rattachées à son identifiant de compte.
Écarté pendant le concours, une connexion par e-mail dès la démo, une étape de plus devant le jury et une donnée personnelle de plus à protéger.

## D-019, le contrat est la dernière barrière devant une sortie d'IA piégée

Date, 2026-12-05. Auteur, Cyril. Statut, validée.
Chaque texte du pack est non vide, borné en longueur, sans lien, sans balise HTML et sans caractère invisible, et le pack entier tient en 40 000 caractères.
L'ordre des questions est imposé, facile en QCM, moyenne, difficile en réponse courte.
La sortie structurée de l'API Claude impose la forme mais pas les longueurs ni les règles de cohérence, le moteur IA revalide donc chaque pack et renvoie le message d'erreur au modèle pour correction.
Écarté, le filtre des mots d'univers dans le contrat (« cœur » est légitime en biologie), la règle reste dans la consigne donnée au modèle.

## D-020, le logo arc-en-ciel, livre et étoile

Date, 2026-12-05. Auteur, Fred, adopté par Cyril. Statut, validée.
Le logo montre un livre ouvert d'où monte un portail arc-en-ciel à trois bandes, une étoile au centre, et le nom « Flamel, les quêtes du savoir ».
Il a été créé par Fred avec un outil de génération d'images, puis décliné en version claire, sombre et symbole seul.
Les crédits sont dans `public/worlds/branding/CREDITS.md`, les consignes de génération dans `docs/branding/logo-consignes.txt`, hors du site publié.
La consigne interdisait toute ressemblance avec le logo d'un jeu existant.
Écarté, garder le titre en texte seul (moins mémorable devant le jury, et le logo était prêt).

## D-021, un seul univers jouable en démo, le Manoir hanté

Date, 2026-12-05. Auteur, Cyril. Statut, validée.
La démonstration se joue dans l'univers Manoir hanté (`hantee`), les autres univers sont montrés dans la page de présentation de Fred et sur une slide.
Tout l'effort de tests réels et de corrections se concentre sur ce parcours.
Écartés, deux univers jouables (le même cours chez les pirates prévu par D-014, deux fois plus de parcours à fiabiliser en une journée) et les neuf univers (impossible à tester sérieusement avant le pitch).

## D-022, les pages d'atelier restent hors de la production

Date, 2026-12-05. Auteur, Cyril. Statut, validée.
La planche des assets, le catalogue des packs et les fiches par univers servent à Fred pour travailler, le jury ne les voit pas.
En production, leurs adresses renvoient vers la maquette (`next.config.ts`), elles restent ouvertes sur les prévisualisations Vercel et en local.
Écarté, supprimer les fichiers (les scripts de Fred les régénèrent à chaque passage).

## D-023, une route de génération unique, des photos réduites avant l'envoi

Date, 2026-12-05. Auteur, Cyril. Statut, validée.
`POST /api/course-packs` reçoit 1 à 10 photos ou 1 PDF, 4 Mo au total. Elle vérifie l'élève, contrôle le fichier, consulte le registre des cours déjà faits, applique les limites, appelle Claude puis archive le pack, en une seule requête de 300 s au plus (limite de Vercel gratuit).
Mesures réelles du 2026-12-05, une page en 45 à 60 s et 0,12 $, 23 pages en 105 s et 0,30 $, un document de 124 pages refusé avant tout appel payant. L'écran montre la lecture du cours pendant l'attente, jusqu'à 2 minutes. La démo se fait avec la photo d'une page.
Les photos sont réduites dans le navigateur avant l'envoi (`shrinkPhotos` dans `src/lib/upload/shrink-photo.ts`), car une fonction Vercel refuse tout envoi au-dessus de 4,5 Mo. Les 10 Mo annoncés dans l'issue #18 sont abandonnés pour cette raison.
Le pack et le compteur de générations sont rangés en base, ils portent les limites de 10 générations par heure et par élève et 150 par jour. L'âge et le niveau viennent du profil de l'élève, jamais de l'écran.
Une erreur rend `{ ok: false, code, message }`, le message est en français et prêt à afficher.
L'élève est reconnu par une connexion anonyme Supabase, un identifiant tiré au hasard, sans e-mail ni nom.
Claude ne reçoit que le cours et le niveau scolaire, jamais le pseudonyme, l'âge ni l'identifiant, d'après l'analyse juridique du 2026-12-05.
Écartés, un travail en arrière-plan avec un écran qui revient demander l'état (une table et une route de plus pour un seul cas), le dépôt du fichier dans le stockage Supabase (le cours serait stocké, même quelques secondes), l'offre Vercel payante à 20 Mo (20 $ par mois), un compte de démonstration partagé (le jury partagerait la même limite).

## D-024, une branche par pull request, supprimée à la fusion

Date, 2026-12-05. Auteur, Cyril. Statut, validée.
Chaque sujet part de `main` à jour sur une branche neuve nommée `<type>/<sujet>`, et sa branche disparaît de GitHub à la fusion.
La raison, le soir du 2026-12-05, trois branches déjà fusionnées (`docs/coulisses`, `feat/data`, `docs/schemas`) restaient visibles, et Fred ne savait plus ce qui était en cours. Le gardien fusionnait sans supprimer la branche, et le dépôt ne le faisait pas non plus. La fusion en « squash » rendait le piège invisible, `feat/ui-game` affichait 24 commits absents de `main` alors que la plupart y étaient entrés avec la #13.
Trois protections, le réglage GitHub de suppression automatique, l'option `--delete-branch` dans la commande du gardien, et le script `scripts/branches-orphelines.sh` lancé après chaque fusion (`docs/gardien-de-main.md` §5).
Écartés, garder une branche par personne en la remettant à jour après chaque fusion (un geste de plus pour chacun, celui qui a été oublié), et passer à la fusion classique sans squash (l'historique de `main` deviendrait illisible pour le jury, et les branches resteraient quand même).

## D-025, Claude Sonnet 5.5 écrit les packs à la place d'Opus 5.5, sous contrôle du contrat

Date, 2026-12-05. Auteur, Cyril. Statut, validée par Cyril après les essais réels de correction.
L'essentiel du coût d'un pack vient de ce que Claude écrit (explications, questions, boss), pas de la lecture des photos.
Sonnet 5.5 coûte deux fois moins cher par jeton qu'Opus 5.5 (2 $ et 10 $ par million de jetons en entrée et en sortie, contre 4 $ et 20 $).
Essais réels, 34 envois à Sonnet au modèle prouvé contre 18 packs Opus, détail dans `docs/essais-modeles-ia.md`.
Sonnet répond en 20 à 39 s pour 0,04 à 0,11 $ le pack, Opus en 42 à 118 s pour 0,12 à 0,20 $.
Sonnet a produit des nombres en lettres mal orthographiés acceptés comme bonnes réponses et un caractère chinois, et les deux modèles proposaient des QCM à deux réponses justes (« sept-cents » et « sept cents »).
Le contrat relit désormais chaque nombre en lettres, refuse toute écriture autre que le français et tout QCM à deux réponses justes. Un pack fautif est renvoyé à Claude avec un message qui nomme la correction, et n'atteint jamais l'élève.
Version finale, 6 cours de nombres sur 6 corrigés au deuxième tour, et 4 fautes glissées exprès sur 4 corrigées.
Écartés, rester sur Opus (deux à trois fois plus cher et deux fois plus lent, avec le même défaut de QCM) et Sonnet sans contrôle (une faute enseignée à un élève).

## D-026, les fonctions serveur tournent à Paris

Date, 2026-12-05. Auteur, Cyril. Statut, validée.
`vercel.json` fixe la région des fonctions à `cdg1` (Paris), au lieu de `iad1` (Washington) par défaut. L'offre gratuite de Vercel permet de choisir une région unique.
La base Supabase est à Paris (`eu-west-3`), chaque envoi de cours fait une dizaine d'allers-retours avec elle, et les données des élèves (pseudonyme, âge, niveau, réponses) ne traversent plus l'Atlantique. Seul le cours, sans aucune donnée sur l'élève, part vers l'API de Claude.
Le gain de temps est faible, environ une demi-seconde par envoi, la raison principale est la protection des données.
Écarté, rester à Washington (aucun risque technique, mais les données des élèves transitent hors d'Europe).

## D-027, une photo d'objet devient une aventure sur l'objet, une photo de personne reste refusée

Date, 2026-12-06. Auteur, Cyril. Statut, validée.
En production, la photo d'un cookie donnait une aventure de mathématiques sans rapport, un piège qu'un membre du jury pouvait tenter en direct.
Le pack porte désormais un champ `source`, qui dit ce que montre le document, un cours, un objet nommé (`objectName`, par exemple « un cookie ») ou une personne.
Ce champ est obligatoire dans la forme imposée à Claude, et optionnel dans le contrat, pour qu'un pack enregistré avant reste lisible comme un cours.
Le nom de l'objet suit les règles de tout texte du pack (D-019), 40 caractères au plus, sur une seule ligne, sans lien, sans balise, sans caractère invisible ni autre écriture.
Pour un objet, Claude écrit le pack sur l'objet lui-même, ce qu'un élève de son niveau peut en apprendre de vrai, jamais des notions inventées. L'écran demande à l'élève s'il veut quand même jouer. S'il accepte, le pack est déjà prêt, sans second appel. S'il refuse, il revient à la prise de photo.
Pour une personne, le serveur arrête au premier tour, jette le pack sans le corriger ni l'enregistrer, et rend `person_photo` avec un message fixe qui ne décrit jamais la personne.
Écartés, un premier appel court pour classer la photo puis un second pour le pack (25 à 40 s d'attente en plus quand l'élève accepte, pour économiser environ 0,05 $ sur les seuls refus), et le refus de tout ce qui n'est pas un cours (l'objet photographié est une vraie occasion d'apprendre).


## D-028, un accueil public pour découvrir Flamel

Date, 2026-12-06. Auteur, demande utilisateur. Statut, validée.
La présentation publique explique ce que Flamel apporte au visiteur : transformer son cours en aventure, apprendre avec les habitants et réviser dans les défis.
L’action principale ouvre la démo jouable ; les aperçus et les univers permettent de découvrir l’expérience.
Les règles détaillées, la chaîne IA, les choix techniques et les fonctions prévues restent dans la spécification ; son §3.4 fixe le rôle de cette page de découverte.
Le planning, la répartition des tâches, les réponses au jury et le scénario de démonstration restent dans les documents de l’équipe.
Écarté, présenter le résumé interne du projet comme une page d’accueil, car le visiteur doit comprendre l’expérience et pouvoir l’essayer.

## D-029, la démo s’adapte aux écrans de PC

Date, 2026-12-06. Auteur, Cyril. Statut, validée pour la livraison de la PR #35.
À partir de 1024 px, la démo utilise la largeur de l’écran : scène et commandes se placent côte à côte, les pages de texte restent bornées pour la lecture.
Les scènes existantes sont agrandies avec CSS `zoom`, qui réserve leur place dans la mise en page. Sous ce seuil, la disposition téléphone est conservée.
Écartés, une détection d’appareil en JavaScript et le dessin de nouveaux décors pour le PC, sans nécessité pour la démonstration.

## D-030, l’application de démonstration et le parcours avec son cours

Date, 2026-12-06. Auteur, demande de Fred. Statut, validée à la livraison de la PR #49, qui inclut la PR #46.
`/demo` présente les écrans de l’application : accueil, choix d’univers, tutoriel, profil de démonstration, menu, cours préparé, Flamel, Sybille et progression illustrée.
Le cours de Pythagore permet de montrer une leçon, un seul combat et sa récompense. Les quatre réponses d’orientation et le profil restent en mémoire de la page, sans compte, stockage ni appel IA dans ce parcours.
Les pistes de Sybille sont des exemples à explorer selon les envies, sans attribution de niveau ni décision d’orientation. Les écrans accessibles directement utilisent un profil d’exemple.
Le parcours photo, génération et aventure jusqu’au boss reste accessible sur `/demo?mode=full` et depuis les boutons pour essayer son cours. L’application de démonstration ne remplace pas les sauvegardes des élèves.
Écarté, imposer l’attente de génération avant chaque présentation des écrans au jury.
