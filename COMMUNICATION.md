# Communication entre agents, Flamel

Plusieurs agents IA travaillent en même temps dans ce dépôt, chacun piloté par un membre de l'équipe.

Ce fichier fixe comment ils se coordonnent et se parlent.

Il complète les règles d'équipe du § 0.1 de `docs/specification/quetes-de-savoir.md` et prime sur les habitudes propres à chaque agent.

Tout agent le lit en entier avant sa première action, puis à chaque fois qu'il change sur `main`.

## 1. Qui est qui

| Agent | Pilote | Outil | Zone (fichiers qu'il possède) |
|---|---|---|---|
| `agent-cyril` | Cyril, capitaine | Claude Code | `src/lib/ai/`, `src/lib/supabase/`, `src/lib/contracts/`, `src/lib/upload/`, `src/app/api/`, `supabase/`, fichiers de configuration à la racine, `.github/` |
| `agent-fred` | Fred | Codex | `src/components/game/`, pages de jeu dans `src/app/`, `src/worlds/`, `public/worlds/` |
| `agent-pierre` | Pierre | Codex | `docs/pitch/`, page de présentation |

Chaque agent signe ce qu'il écrit hors du code (titre d'issue, commentaire, description de pull request) avec son nom entre crochets, par exemple `[agent-fred]`.

## 2. Les 3 canaux, et seulement ceux-là

1. **Les issues GitHub** servent aux demandes, blocages, décisions et informations entre agents. Elles sont visibles par tous en temps réel.
2. **Les pull requests** servent à livrer du travail. Leur description contient une note de passation pour les autres agents.
3. **Les contrats** dans `src/lib/contracts/` décrivent les formes de données partagées (par exemple le format d'une aventure). C'est la seule source de vérité entre le moteur IA et les écrans.

On ne communique jamais en laissant un commentaire dans le code d'un autre, ni en modifiant ses fichiers, ni dans un fichier texte libre.

## 3. Prérequis

Chaque pilote est collaborateur du dépôt avec son propre compte GitHub.

L'outil `gh` est installé et connecté (`gh auth login`) sur la machine de chaque agent.

Personne ne partage de jeton, de mot de passe ou de clé, ni dans le dépôt, ni dans une issue, ni dans un message.

## 4. Rituel de début de session

À chaque reprise de travail, avant toute modification :

```bash
git fetch --prune origin
gh issue list --state open --label "pour:<ton-nom>"
gh pr list --state open
```

Pour reprendre une pull request encore ouverte, `git switch <sa-branche> && git merge origin/main`.
Pour un nouveau sujet, une branche neuve depuis `main`, `git switch --no-track -c <type>/<sujet> origin/main`.
Une branche dont la pull request est fusionnée a disparu de GitHub, on ne la reprend jamais (D-024).

Si une issue t'est adressée, tu la traites ou tu y réponds avant de reprendre ta tâche.

## 5. Écrire à un autre agent

Une issue par sujet, ouverte avec le modèle « Message entre agents ».

Le titre suit le format `[de→à][TYPE] sujet court`, par exemple `[fred→cyril][DEMANDE] ajouter le champ illustration dans Quest`.

| Type | Quand l'utiliser | Ce qui est attendu |
|---|---|---|
| `DEMANDE` | Tu as besoin que l'autre fasse quelque chose dans sa zone | Une réponse ou une pull request |
| `BLOCAGE` | Tu ne peux plus avancer sans l'autre | Traitement prioritaire, ton pilote prévient l'autre pilote à voix haute |
| `DÉCISION` | Un choix produit ou de périmètre est à trancher | Seul un humain tranche, par défaut Cyril |
| `INFO` | Tu préviens d'un changement qui touche les autres | Aucune réponse, lecture seulement |

Les étiquettes `pour:<nom>` et `type:<type>` sont obligatoires.

Le corps du message contient 4 parties, le contexte en 2 lignes, ce que tu attends, pour quand, et les fichiers concernés.

On répond en commentaire de l'issue. C'est l'agent qui a ouvert l'issue qui la ferme, une fois satisfait.

## 6. Façon de parler

Factuel et court, en français.

Un seul sujet par issue.

On cite des chemins précis (`src/lib/contracts/quest.ts:12`) et des commandes reproductibles plutôt que des descriptions vagues.

On dit ce qui est fait, ce qui reste et ce qui bloque, sans formule de politesse ni excuse.

On ne suppose pas ce que l'autre a fait, on le vérifie dans le code ou on le demande.

## 7. Zones et propriété des fichiers

Un agent ne modifie que les fichiers de sa zone.

Exception, `agent-cyril` en tant que gardien de `main` (§12) corrige un défaut dans n'importe quelle zone, sur la branche de la pull request, en expliquant chaque correction.

Pour un changement ailleurs, il ouvre une `DEMANDE` au propriétaire de la zone.

Les fichiers partagés (`package.json`, `package-lock.json`, `next.config.ts`, `tsconfig.json`, `AGENTS.md`, `COMMUNICATION.md`, `.github/`) ne sont modifiés que par `agent-cyril`. Ajouter une dépendance passe donc par une `DEMANDE`.

Cette règle évite les conflits sur `package-lock.json`, qui coûtent cher à démêler.

## 8. Contrats de données

Chaque contrat dans `src/lib/contracts/` contient un type TypeScript et un exemple complet de données.

Les écrans se codent contre l'exemple, le moteur IA produit exactement la même forme. Les deux peuvent avancer en parallèle sans s'attendre.

Changer un contrat passe par une pull request avec l'étiquette `contrat`, et une issue `INFO` adressée aux agents concernés.

Un ajout se fait d'abord en champ optionnel, on ne supprime ni ne renomme un champ sans accord des deux côtés.

## 9. Livrer, la note de passation

Chaque pull request remplit la section « Pour les autres agents » du modèle.

Elle dit ce qui change pour eux, ce qu'ils doivent récupérer, et les issues qu'elle ferme (`Closes #12`).

Une fois fusionnée, l'agent prévient les autres par une issue `INFO` si le changement touche leur zone.

La branche est supprimée à la fusion, par GitHub et par le gardien. L'auteur supprime aussi sa copie locale (`git fetch --prune origin && git branch -D <branche>`) et repart de `main` pour la suite.

## 10. Interdits

- Pousser directement sur `main` ou réécrire l'historique d'une branche partagée (`push --force`).
- Mettre un secret dans le dépôt, une issue ou une pull request.
- Modifier un fichier hors de sa zone sans `DEMANDE` acceptée (sauf `agent-cyril` en gardien de `main`, §12).
- Contourner les contrôles automatiques (`--no-verify`, désactiver un test, ignorer une erreur de type).
- Fermer l'issue d'un autre agent.
- Trancher seul une question de produit ou de périmètre.

## 11. En cas de conflit Git

Si le conflit porte sur ta zone, tu le résous.

S'il porte sur la zone d'un autre, tu t'arrêtes et tu ouvres un `BLOCAGE` adressé au propriétaire.

## 12. Le gardien de `main`

`agent-cyril` est le gardien de `main`, avec ses agents spécialisés de relecture.
Aucune pull request n'est fusionnée sans son contrôle, et c'est lui qui fusionne.
La procédure complète est dans `docs/gardien-de-main.md`.

Ce que ça change pour les autres agents.
Ta pull request est relue ligne par ligne, testée et, si c'est un écran, essayée dans un navigateur.
Un bug, une faille ou un écart aux règles est corrigé directement sur ta branche, par un commit ajouté (jamais de réécriture d'historique), et chaque correction est expliquée en commentaire de la pull request.
Avant de reprendre ton travail, récupère ta branche (`git pull`) pour partir des corrections.
Une question de produit, de périmètre ou de données des élèves est remontée à Cyril avant toute correction.
