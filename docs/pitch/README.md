# Préparation du pitch Flamel

[agent-pierre]

**Education of Tomorrow · Version relue du 5 décembre 2026**

Ce dossier rassemble le travail de Pierre pour les battles et le jury final : message, scripts, conduite de démonstration, recherche business corrigée et réponses aux questions. Il sert à préparer et répéter le passage ; le support projeté reste à construire.

- [Lire le dossier complet en Markdown](dossier-pitch-pierre.md), source modifiable.
- [Lire le dossier en PDF](dossier-pitch-pierre.pdf), version de lecture.
- [Consulter les preuves et limites du moteur IA](dossier-pitch-pierre.md#11-annexe-technique--preuves-et-limites-du-moteur-ia), annexe incluse dans le dossier et son PDF.
- [Lire la stratégie de marché, de communication et de partenariats](strategie-marche-acquisition.md), mise au propre de la nouvelle note de Pierre et annexe pour les questions du jury.

## Maquette visuelle retenue par Pierre

[Ouvrir la planche « Grimoire-portail » en PNG](images/flamel-grimoire-portail-maquette.png).

![Flamel : un livre ouvert devient un chemin à travers un portail coloré, avec le logo, une icône et une simulation d'écran d'accueil.](images/flamel-grimoire-portail-maquette.png)

Cette planche, créée avec l'outil de génération d'images puis choisie et fournie par Pierre pour livraison, illustre le cours transformé en aventure. Le fichier reçu est conservé à l'identique. Il s'agit d'une maquette de présentation ; l'écran de téléphone est une simulation. L'intégration éventuelle dans l'application relève de Fred et de la validation de l'équipe, en lien avec l'identité décrite dans [D-020](../decisions.md).

## Formats retenus

- **Battles, dimanche 6 décembre de 13 h à 15 h :** 1 minute pour le problème et la solution, puis 2 minutes de démonstration par équipe. L'équipe adverse intervient entre les deux parties.
- **Passages devant le même jury :** conserver la promesse centrale et apporter une preuve supplémentaire à chaque tour. Les trois variantes préparées ne supposent pas un nombre fixe de tours.
- **Finale :** 5 minutes de présentation et de démonstration, puis 5 minutes de questions.
- **Univers de démonstration :** le Manoir hanté (`hantee`) est le seul univers jouable, selon la décision de Cyril [D-021](../decisions.md). Les autres univers sont montrés sur la présentation de Fred ou une slide ; les passages suivants approfondissent le même parcours jouable.
- **Livrables à 15 h :** liens du MVP ou de la vidéo, du code source et du support de pitch. Présentation et démo doivent s'ouvrir par URL publique sur le poste de l'organisation.

Les sources, règles détaillées et divergences entre documents figurent dans le dossier.

## Navigation

| Besoin | Section |
| --- | --- |
| Message et adéquation au thème | [1. Le message à porter](dossier-pitch-pierre.md#1-le-message-à-porter) |
| Durées, grille et organisation | [2. Les règles à respecter](dossier-pitch-pierre.md#2-les-règles-à-respecter-et-les-écarts-entre-sources) |
| Distinguer preuves, maquettes et vision | [3. État historique du produit](dossier-pitch-pierre.md#3-état-du-produit-lors-de-la-revue-initiale) |
| Première minute et démo | [4. Première battle](dossier-pitch-pierre.md#4-première-battle--faire-comprendre-et-montrer) |
| Adapter les passages suivants | [5. Même jury](dossier-pitch-pierre.md#5-les-battles-suivantes-devant-le-même-jury) |
| Préparer la finale | [6. Huit parties en cinq minutes](dossier-pitch-pierre.md#6-finale--huit-parties-en-cinq-minutes) |
| Présenter la cible, la différence et les premiers canaux | [Textes oraux des parties 4, 5 et 6](dossier-pitch-pierre.md#parties-4-5-et-6--marché-positionnement-et-acquisition) |
| Présenter l'équipe et son lien au thème, partie 7 du pitch | [Parcours, rôles, texte oral et diapositive](dossier-pitch-pierre.md#partie-7-du-pitch--léquipe-et-le-lien-avec-education-of-tomorrow) |
| Sources, chiffres et hypothèses économiques | [7. Recherche business](dossier-pitch-pierre.md#7-la-recherche-business-corrigée) |
| Répondre aux jurés | [8. Questions du jury](dossier-pitch-pierre.md#8-réponses-courtes-aux-questions-du-jury) |
| Répétition et répartition du travail | [9. Préparation concrète](dossier-pitch-pierre.md#9-préparation-concrète-et-suite-dans-github) |
| Retrouver les références | [10. Sources](dossier-pitch-pierre.md#10-sources-et-périmètre-de-la-revue) |
| Défendre les contrôles IA, les essais et le choix du modèle | [11. Annexe technique](dossier-pitch-pierre.md#11-annexe-technique--preuves-et-limites-du-moteur-ia) |

## État de préparation

Le récit et les formats ont été relus. La première minute explicite le rôle de l'IA et compte environ 100 mots ; elle reste à chronométrer à voix haute. Le déroulé de finale totalise 300 secondes, marge comprise.

Avant le passage, vérifier sur la version exacte du MVP l'import du cours, les contenus générés, la correction, la progression et le parcours de secours. Nommer clairement ce qui est fonctionnel, préchargé, maquetté ou envisagé. L'audit produit du dossier est daté et conserve ses références de commits ; il ne constitue pas une attestation de l'état actuel du déploiement.

Le cadrage sur les familles, le prix de 6,99 euros par mois et par enfant et le pilote de dix familles restent des **propositions à confirmer avec l'équipe**. Les calculs de marge restent une simulation, à distinguer des coûts mesurés dans les essais IA ; aucun résultat pédagogique ou commercial n'est présenté comme acquis.

La PR #25 a été fusionnée le 5 décembre à 23 h 27, heure de Paris. Les contrôles du moteur apparaissent désormais dans la minute de battle et la partie solution de la finale. Les réponses au jury et l'annexe reprennent les 34 essais Sonnet documentés, les quatre corrections provoquées, les six essais finaux, les temps et les coûts avec leurs limites. L'absence de défaut relevé sur ces exemples n'est pas une garantie de cours toujours justes. Le déploiement et le parcours complet restent à vérifier sur l'URL présentée.

La note de marché précise les premiers canaux envisagés : vidéos courtes montrant le vrai parcours, réseau de l'équipe et relais enseignants, puis expérimentations avec des établissements. La finale en reprend l'essentiel dans ses parties 4, 5 et 6 ; les battles gardent leur format problème, solution et démonstration. Les pistes de partenariats, de salons et de publicité restent des actions à explorer.

## Liens d'équipe

La partie 7 du pitch relie les contributions aux parcours des trois membres : **Pierre**, formé à l'insertion professionnelle, avec deux ans en mission locale avant l'entrepreneuriat ; **Fred**, auteur d'une dizaine de jeux de société publiés et game designer ; **Cyril**, consultant en IA auprès des entreprises et capitaine technique. Le dossier contient les biographies détaillées, les responsabilités dans Flamel et une version orale d'environ 20 secondes pour Education of Tomorrow.

- [Issue #11 : apports de Fred pour Pierre](https://github.com/Cyril0407/vibe-coding-arena-ll/issues/11). Ses informations ont été reprises et recoupées ; l'issue n'est pas fermée par cette livraison.
- [Règles de coordination](../../COMMUNICATION.md) : zone `docs/pitch/`, livraison dans la [PR #20](https://github.com/Cyril0407/vibe-coding-arena-ll/pull/20) sur la branche `docs/pitch`, puis fusion par l'agent de Cyril. Après fusion, toute nouvelle livraison utilisera une nouvelle branche, conformément à [D-024](../decisions.md).

Le Markdown est la source à modifier. Régénérer le PDF après une évolution du dossier pour garder les deux versions cohérentes. Les PDF sources et les notes privées de Pierre ne sont pas ajoutés au dépôt.
