# Journal de chantier de Flamel

Une entrée par session de travail, la plus récente en haut.
Chaque entrée raconte l'image du moment, ce qui a été fait, pourquoi, et ce qui a été corrigé en route.

## 2026-12-06, la présentation reste en haut au chargement

La PR #58 empêche les aperçus Combat et Orientation inactifs de prendre le focus et de faire défiler la présentation à son ouverture.
Les essais navigateur sur le build de production local gardent le haut de page sur ordinateur et en 390 × 844 ; répondre au combat puis passer à la question suivante conserve les déplacements de focus.
Lint, types, 431 tests, build et audit de la CI sont verts ; une relecture indépendante ne trouve aucun défaut bloquant.

## 2026-12-06, les écrans de l’application et les liens de démonstration (D-030)

La PR #49 livre les écrans de l’application et inclut le parcours court de la PR #46, fermée comme remplacée.
La documentation distingue désormais l’accueil de démonstration et le parcours `mode=full` avec son cours ; elle précise le profil et le quiz conservés uniquement en mémoire de la page.
La largeur du quiz est bornée à 720 px sur PC, sans changer sa disposition téléphone.
Ces corrections reprennent le travail du commit `221a062`, adapté au nouvel accueil de la PR #49, pour permettre le nettoyage de l’ancienne branche de démo courte.

## 2026-12-06, les scripts et le dossier du pitch sont livrés

La PR #20 rassemble les scripts de battle et de finale, le dossier et son PDF de 19 pages, la stratégie de marché et la planche choisie par Pierre.
Une relecture indépendante confronte les faits techniques au code, les hypothèses économiques aux formulations et le PDF à sa source ; aucun défaut bloquant n’est relevé.
L’index précise l’URL `mode=full&world=hantee` pour répéter le scénario écrit, distinct de l’accueil de l’application livré avec la PR #49.
Les prix et les premiers essais utilisateurs restent des propositions ; aucune nouvelle décision produit n’est prise par cette livraison.

## 2026-12-06, la démo s’élargit sur PC (D-029)

La PR #35 adapte les scènes, les leçons et la prise de photo aux écrans de PC, à partir de 1024 px, sans modifier la logique de jeu.
Cyril a comparé neuf écrans téléphone avant et après, sans différence de pixels, et inspecté les vues 1280 × 800 et 1920 × 1080.
La livraison reçoit une relecture indépendante du CSS, du contexte React et de l’accessibilité ; aucun défaut bloquant n’a été relevé.
La synchronisation avec les derniers changements de `main` conserve le menu à portraits et les assets du logo.

### Corrigé en route

Une ligne existante de `demo.module.css` avait perdu une espace, le gardien l'a rétablie telle quelle.
Sur PC, les boutons de victoire s'affichaient dans l'ordre inverse du clavier, ils suivent maintenant l'ordre du code.
Sur PC, le titre « Aventure accomplie ! » passait de 30 à 26 px, il garde ses 30 px.
Sur PC, le lien vers le cours de démonstration flottait au milieu d'un grand vide, il reste sous les commandes.

## 2026-12-06, matin, l'échappement HTML confié à une bibliothèque

La PR #43 supprime `scripts/html-escape.js`, l'échappement maison que Regis classait en alerte critique.
Les pages d'aperçu des univers utilisent maintenant `escape-html` 1.0.3, la bibliothèque d'Express, en dépendance de développement.
Le gardien a régénéré `preview.html` et `maquette.html` avant et après, les fichiers sont identiques au caractère près.
Lint, types, 346 tests, build et audit des dépendances sont verts, un relecteur indépendant n'a rien trouvé de bloquant.
Deux faiblesses plus anciennes restent à traiter à part, une source de pack d'images acceptée sans `https://` dans `src/worlds/config.ts` et des couleurs insérées sans échappement dans `scripts/build-world-preview.ts`.
La note Regis ne bouge qu'après un nouvel audit lancé depuis le portail.

## 2026-12-06, l’accueil explique l’aventure (D-028)

La PR #40 remplace le résumé interne par une page de découverte : promesse courte, bouton vers la démo, trois étapes et aperçus interactifs des univers.
Les détails de conception restent dans la spécification et le plan stratégique, avec les fonctions professeur et orientation prévues.
Le rendu a été essayé sur ordinateur et téléphone, le changement d’univers et l’accès à la démo fonctionnent.
Lint, types, 346 tests et build ont été exécutés ; la CI vérifie aussi l’audit des dépendances.
Un ancien style de liste empêchait les trois étapes de se disposer en colonnes sur ordinateur ; il a été corrigé sans modifier les écrans de jeu.

## 2026-12-06, nuit, la photo qui n'est pas un cours (D-027)

### L'image

Un juré peut photographier son goûter au lieu d'un cours.
Avant, un cookie donnait une aventure de mathématiques sans rapport, désormais Claude dit ce que montre la photo, comme un bibliothécaire qui regarde d'abord si on lui tend un livre, un objet ou une personne.

### Fait

La PR #37 ajoute au pack un champ `source`, cours, objet nommé ou personne.
Un objet devient une aventure sur l'objet, après une question à l'élève, sans second appel.
Une photo de personne est refusée au premier tour avec un message fixe, rien n'est enregistré, l'essai compte dans le quota.

### Corrigé en route

Le contrat commun refuse maintenant tout pack de personne, au cache, à la reprise d'une sauvegarde et à l'écran, au lieu d'un seul contrôle dans le navigateur.
L'empreinte qui sert à resservir un cours déjà transformé change avec D-027, un pack rangé avant le refus des photos de personne n'est plus resservi.
Un élève qui renvoie la même photo d'objet lit « Ton aventure était déjà prête » au lieu de « Ton cours était déjà prêt ».
La photo d'un objet n'a pas encore été envoyée au vrai modèle, l'essai est prévu avec l'équipe le 6 décembre au matin.

## 2026-12-06, nuit, l'audit de Regis corrigé et verrouillé

### L'image

Regis, l'outil d'analyse de code d'un sponsor, a relu le dépôt comme un contrôleur technique relit une voiture, avec 9 remarques.
La PR #36 en corrige 8 et pose un contrôle automatique pour qu'elles ne reviennent pas, la neuvième (la maquette de `docs/maquettes/`) attend l'avis de Fred.

### Fait

Les tris de fichiers suivent un ordre fixe et écrit, les expressions régulières ambiguës ou lentes sont réécrites, l'échappement HTML des pages d'aperçu passe par une seule fonction.
Les caractères invisibles de la barrière anti-injection sont écrits en codes d'échappement, elle refuse exactement les mêmes caractères qu'avant, vérifié sur tout Unicode.
`npm run lint` refuse désormais tout caractère invisible écrit en clair et lance 3 règles SonarJS sur ces défauts.

### Corrigé en route

Le nouveau contrôle contenait lui-même les caractères qu'il refuse, la CI était rouge alors que le contrôle passait en local.
Il ne lisait que les fichiers déjà commités, il lit maintenant aussi les nouveaux fichiers, et un test vérifie qu'il ne se signale plus lui-même.

## 2026-12-06, nuit, l'écran de jeu branché sur la vraie IA

### L'image

Jusqu'ici, la démo jouait un cours enregistré d'avance, comme une maquette de magasin avec des boîtes vides.
Avec la PR #19, l'élève photographie son propre cours et joue l'aventure que Claude en tire, de la photo jusqu'au boss.

### Fait

L'écran de jeu de Fred passe en mode réel quand `NEXT_PUBLIC_COURSE_PACK_CLIENT=live` est posé dans Vercel, en production et en prévisualisation.
Cyril a joué une partie complète en mode réel sur son téléphone, un pack prêt en 25 s pour 0,068 $.
Le benchmark économique de Fred sort du dépôt public sur décision de Cyril, une copie reste dans son coffre.

### Corrigé en route

Reprendre une aventure après un envoi raté laissait le message d'erreur affiché par-dessus le jeu, il est maintenant effacé.
Chaque lettre tapée dans une réponse réécrivait toute la sauvegarde dans le navigateur, la sauvegarde se fait désormais à la sortie du champ et à chaque coup de jeu. Essai réel, 11 lettres tapées, aucune écriture, une seule à la sortie du champ, brouillon gardé.
Un navigateur qui refuse de garder la progression le disait en silence, l'élève voit maintenant « Ta progression ne peut pas être gardée sur cet appareil ».

## 2026-12-05, fin de soirée, le ménage des branches

### L'image

Une branche, c'est un brouillon qu'on recopie au propre dans `main`. Ce soir, trois brouillons déjà recopiés traînaient encore sur la table, et Fred ne savait plus lesquels étaient en cours.

### Fait

Les trois branches déjà fusionnées (`docs/coulisses`, `feat/data`, `docs/schemas`) sont supprimées, après vérification commit par commit que leur travail est dans `main`.
GitHub supprime désormais chaque branche à sa fusion, et le gardien fusionne avec `--delete-branch`.
Le script `scripts/branches-orphelines.sh` liste toute branche sans pull request ouverte, il a été essayé sur une branche de test.
La règle devient une branche par pull request (D-024), écrite dans `AGENTS.md`, `COMMUNICATION.md` et la procédure du gardien.

### Pourquoi

Le gardien fusionnait sans supprimer la branche, et le dépôt ne le faisait pas non plus. La fusion en « squash » cachait le problème, une branche fusionnée affichait encore des dizaines de commits « absents de main ».

## 2026-12-05, nuit, la base des élèves et la route de l'IA entrent dans main

### L'image

La bibliothèque a reçu ses étagères (la base des élèves, PR #17), puis son bibliothécaire (la route qui transforme une photo de cours en pack, PR #21).
L'ordre comptait, la route range ses packs sur des étagères qui devaient exister avant elle.

### Fait

Les schémas du projet sont entrés avec leur copie dans le coffre de notes (PR #16).
La base des élèves est entrée telle qu'elle tourne déjà sur le vrai Supabase, les deux migrations portent les mêmes numéros.
La route `POST /api/course-packs` est entrée après deux relectures, sécurité et TypeScript, et un essai réel avec trois photos de téléphone (118 s, 0,20 $, le même cours rendu ensuite en 0,3 s depuis le registre).

### Corrigé en route

Le délai donné à Claude ne bornait rien, le minuteur de la bibliothèque d'Anthropic s'arrête dès que la réponse commence. Un signal d'arrêt borne maintenant toute la réponse, et un test le prouve, il échoue sans lui.
Une panne de la base pendant le comptage aurait coûté un appel à l'élève, et une panne à l'archivage aurait jeté un pack déjà payé. Les deux cas sont rattrapés et testés.
Les photos sont réduites une par une dans le navigateur, dix photos en même temps pouvaient faire planter un téléphone modeste.
La doc annonçait 11 tentatives d'intrusion, les tests en comptent 14. Trois limites connues de la base sont écrites dans `docs/securite.md`.

## 2026-12-05, soir, la première pull request de Fred passe le contrôle technique

### L'image

La PR #13 arrivait avec plus de 4 000 fichiers, comme un camion de déménagement entier à inspecter avant qu'il entre dans la maison.
Chaque carton a été ouvert, rangé par univers, et vérifié contre les règles du dépôt.

### Fait

Cinq agents spécialisés ont relu la PR en parallèle (code, TypeScript, React, accessibilité, sécurité et droits), puis la boucle qualité et un essai réel sur ordinateur et téléphone.
Neuf corrections ont été ajoutées sur la branche de Fred, chacune expliquée dans la PR.
Les décisions D-020 à D-022 sont écrites, D-006 et D-014 sont précisées.

### Corrigé en route

Deux packs payants de l'univers dinosaures étaient republiés en entier, archive comprise, ce que leur licence interdit. Seules les images du jeu restent, un test empêche leur retour.
La spécification citait un jeu existant comme modèle, la phrase est retirée.
La maquette publiée avait plusieurs commits de retard sur sa source, un test bloque désormais cet écart.

## 2026-12-05, après-midi, le contrat et les coulisses

### L'image

Le moteur et la salle de jeu se construisent en même temps, chacun de son côté.
Il fallait la pièce qui les fait s'emboîter, comme deux briques de construction qui partagent le même tenon.

### Fait

Le contrat du pack de cours est écrit, testé et proposé en pull request (#7), avec un exemple complet sur le théorème de Pythagore.
La branche de Fred a été relue en entier, ses 13 maquettes servent de plan, et une demande lui a été adressée (#6) pour brancher les écrans de démo sur l'exemple.
Le dossier `docs/` devient la vitrine du projet, avec les décisions D-001 à D-018, l'architecture, la sécurité, le RGPD, ce journal et le lexique.
Le README raconte désormais Flamel en 30 secondes, maquettes à l'appui.

### Pourquoi

Avec un contrat commun, Fred code ses écrans sans attendre l'IA, et l'IA produit exactement ce que les écrans lisent.
Le tri des maquettes en deux paniers (démo et plus tard) évite de coder 13 écrans à moitié en 2 jours.
La documentation dans le dépôt montre au jury le travail derrière l'écran, et chaque agent la lit sans passer par un humain.

### Corrigé en cours de route

La relecture de la branche de Fred a relevé des fichiers partagés modifiés hors de sa zone, un générateur Python commité et un écart entre sa spécification et ses fichiers d'univers.
Ces points sont listés dans l'issue #6 plutôt que corrigés à sa place, pour respecter les zones de chacun.
Le RGPD annonçait d'abord des données « hébergées en France ».
Vérification faite, la base l'est, mais Claude lit le cours aux États-Unis, la décision D-016 et `rgpd.md` le disent désormais clairement.

## 2026-12-05, matin, le socle

### L'image

Trois personnes, trois agents IA, un seul dépôt et 30 heures, sans règles de circulation c'est l'embouteillage garanti.

### Fait

Le concept est validé et nommé, Flamel, « Les quêtes du savoir » (D-001, D-002).
Le dépôt est créé avec Next.js, une CI qui bloque toute fusion non verte et `main` protégée (D-003, D-004).
L'application est en ligne sur Vercel dès la première heure.
Le protocole entre agents est écrit dans `COMMUNICATION.md` (D-005).

### Pourquoi

Une URL publique qui marche dès le matin enlève le stress de la mise en ligne du dernier soir.
Des zones de fichiers par agent évitent que deux agents réécrivent le même fichier en même temps.
