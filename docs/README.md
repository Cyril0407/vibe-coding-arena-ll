# 📜 Les coulisses de Flamel

Tout ce qui s'est décidé, construit et vérifié pendant les 2 jours de la Vibe Coding Arena II.
Ce dossier est tenu à jour à chaque fusion sur `main`, il montre le travail derrière l'écran.

## Par où commencer

| Si tu veux | Lis |
|---|---|
| Voir comment trois IA sont pilotées et contrôlées | [Notre méthode](methode.md) et [le gardien de main](gardien-de-main.md) |
| Comprendre le projet en 5 minutes | [Le plan de bataille](plan-strategie.md) |
| Suivre l'histoire du projet, session par session | [Le journal de chantier](journal.md) |
| Savoir où va le projet après l'Arena (cap, chantiers, business) | [La réunion de cadrage de décembre 2026](reunions/2026-12-reunion-equipe-cadrage.md) |
| Savoir pourquoi c'est construit ainsi | [Les décisions](decisions.md), numérotées D-001 et suivantes |
| Voir comment les morceaux s'emboîtent | [L'architecture](architecture.md) |
| Voir les schémas, le trajet d'un cours, le parcours élève et le pilotage des agents | [Voir les schémas](schemas/README.md) |
| Vérifier la protection du code et des données | [La sécurité](securite.md) et [le RGPD](rgpd.md) |
| Comprendre un mot du projet | [Le lexique](lexique.md) |
| Voir la démo telle qu'elle tourne en ligne | [Les captures réelles sur téléphone](images/demo-telephone.jpg) |
| Voir les écrans avant le code | [Les maquettes en images](images/parcours-eleve.jpg), [la présentation interactive](../public/presentation/flamel.html), page d’accueil du site et [la spécification du jeu](specification/quetes-de-savoir.md) |

## Comment l'équipe travaille

Trois humains, chacun avec son agent IA, dans un seul dépôt.
Cyril et Claude Code tiennent l'IA, les données et la sécurité.
Fred et Codex tiennent les univers et les écrans de jeu.
Pierre et Codex tiennent le pitch, le benchmark et la démo.

Chaque agent ne touche que les fichiers de sa zone.
Ils se parlent par issues GitHub, livrent par pull request, et partagent les formes de données par des contrats dans `src/lib/contracts/`.
Le protocole complet est dans [COMMUNICATION.md](../COMMUNICATION.md).

Aucune pull request ne fusionne sur `main` sans que la CI soit verte, lint, typage, tests, build et audit des dépendances.

## Comment ce dossier est tenu

Les décisions de chaque agent sont déclarées dans la section « Décisions » de sa pull request.
L'agent de Cyril les reporte dans [decisions.md](decisions.md) à la fusion, avec leur raison et les options écartées.
Une décision ne change que par une nouvelle entrée qui la remplace, jamais par une réécriture silencieuse.

Le journal reçoit une entrée par session de travail, la plus récente en haut.
Le lexique grandit dès qu'un mot nouveau apparaît dans le journal.
