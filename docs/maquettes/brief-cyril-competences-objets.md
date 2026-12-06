# Brief pour Cyril : compétences, objets, succès et entretiens avec Flamel et Sybille

Proposition de Fred (agent-fred), à valider par Cyril : le contrat et le moteur IA sont dans sa zone.
Le changement de contrat suit `COMMUNICATION.md` §8 : pull request étiquetée `contrat`, nouveaux champs d'abord optionnels.

## Le besoin

Aujourd'hui, l'IA tire d'un cours des notions, leurs explications, des questions et un boss (`src/lib/contracts/course-pack.ts`).
La spec promet plus : des **compétences** et des **succès générés par l'IA**, illimités, qui suivent n'importe quelle matière (§5 et §7.1), et des **reliques** en récompense (§3.2, §5).
Rien de tout ça n'est dans le pack : les écrans n'ont donc rien à afficher dans le profil, l'inventaire et la victoire, sauf du contenu écrit en dur.

L'idée : dans le **même appel** que le reste du pack (D-011), l'IA produit aussi :

1. **le domaine et les mots-clés** du cours et de chaque notion ;
2. **les compétences** que l'élève acquiert en réussissant les notions ;
3. **les objets du cours** : des reliques qui sont des aide-mémoire à collectionner ;
4. **les succès propres au cours**.

Ces données nourrissent ensuite une seconde capacité de l'IA : **les entretiens avec Flamel et Sybille** (dernière partie), qui s'appuient sur ce que l'élève a appris pour le conseiller.

Ça doit marcher pour n'importe quel document : un chapitre de maths, une leçon d'histoire, un manuel de machine à café, une recette, une procédure de sécurité.

## Les règles qui ne changent pas

- **Aucun vocabulaire d'univers dans le pack.** Une relique s'appelle « Le carré de l'hypoténuse », pas « Le parchemin du capitaine ». C'est l'univers qui donne l'image (`items/relic-1.svg` à `relic-3.svg` dans chaque `public/worlds/<univers>/`) et éventuellement un habillage.
- **Rien d'inventé hors du cours.** Une compétence, un mot-clé ou une relique se rattache à une notion du pack, et la notion au document envoyé.
- **Chaque texte passe par la même barrière** que le reste du pack (`text()` : borné, non vide, sans lien, sans balise, sans caractère invisible).
- **Le cours reste une donnée, jamais une consigne.** Rien dans les nouveaux champs ne peut déclencher une action : un succès n'a pas de règle libre, il choisit une condition dans une liste fermée (voir plus bas).
- **Le jeu reste jouable sans ces champs.** Un pack sans eux reste valide, les écrans masquent alors ces blocs.

## Les champs proposés

Les noms sont des propositions ; les limites suivent celles de `TEXT_LIMITS`.

### 1. Domaine et mots-clés

```ts
domain?: {
  name: string;          // 60 car., ex. « Géométrie », « Électroménager », « Histoire contemporaine »
  keywords: string[];    // 1 à 5 mots-clés du cours, 40 car. chacun
};
// dans chaque notion :
keywords?: string[];     // 1 à 4 mots-clés de la notion, 40 car. chacun
```

Les mots-clés servent à relier les cours entre eux (§7.1) : deux cours qui partagent « triangle rectangle » nourrissent la même compétence dans le profil.
La consigne demande des mots-clés courts, au singulier, en minuscules, sans article (« triangle rectangle », « détartrage »), pour que le rapprochement soit simple.

### 2. Compétences

```ts
skills?: Array<{
  id: string;            // ex. s1, unique dans le pack
  label: string;         // 80 car., un verbe à l'infinitif : « Calculer la longueur d'un côté d'un triangle rectangle »
  description: string;   // 200 car., ce que l'élève sait faire, en une ou deux phrases
  notionIds: string[];   // 1 à 4 notions du pack qui la travaillent
  keywords: string[];    // 1 à 3 mots-clés, repris de ceux des notions
}>;                      // 1 à 6 compétences
```

- Une compétence est **une capacité observable** (« Calculer », « Identifier », « Expliquer », « Régler », « Comparer »), jamais un thème (« Pythagore »).
- **Chaque notion est couverte par au moins une compétence**, sinon le profil ne pourrait rien attribuer quand elle est réussie.
- Le **niveau atteint** n'est pas dans le pack : il est calculé par l'application à partir des réponses (notion réussie au premier essai, après une défaite, boss battu), comme le prévoit la table `skills` (§11.2).

### 3. Objets : les reliques du cours

```ts
relics?: Array<{
  id: string;            // ex. r1
  name: string;          // 40 car., neutre : « La règle du carré », « Le carnet des dates »
  description: string;   // 160 car., ce que l'objet représente
  memo: string;          // 300 car., l'aide-mémoire : la formule, la date, l'étape à retenir
  notionIds: string[];   // les notions qu'il résume
  unlock: "notion" | "boss"; // gagné en réussissant sa notion, ou en battant le boss
}>;                      // 1 à 3 reliques, dont une seule « boss »
```

- La relique est **une fiche de révision qu'on collectionne** : dans l'inventaire, l'élève la touche et relit le `memo`. C'est ce qui la rend utile, et pas seulement décorative.
- 3 au plus, parce que chaque univers dessine 3 reliques (`relic-1` à `relic-3`). La relique « boss » prend `relic-3`.
- Les **jokers** (bouclier, indice, 50/50, élixir, pierre philosophale) restent fixes : ce sont des règles du jeu, pas du contenu de cours. L'IA ne les crée pas.

### 4. Succès propres au cours

```ts
achievements?: Array<{
  id: string;            // ex. a1
  title: string;         // 40 car., ex. « Maître des angles droits »
  description: string;   // 140 car.
  condition: "course_completed" | "notion_first_try" | "boss_no_damage" | "all_notions_first_try" | "win_after_defeat";
  notionId?: string;     // obligatoire avec notion_first_try, interdit sinon
}>;                      // 1 à 3 succès
```

- L'IA choisit le titre et le texte, **jamais la règle** : la condition vient d'une liste fermée que le jeu sait vérifier. Ça évite un succès impossible à débloquer, et ça ferme la porte à un cours piégé.
- Ils s'ajoutent aux 5 succès communs de la spec (§5).

## Les vérifications à ajouter à `checkIntegrity`

- Identifiants uniques dans tout le pack, y compris `s…`, `r…` et `a…`.
- Chaque `notionIds` et `notionId` renvoie à une notion du pack.
- Chaque notion est couverte par au moins une compétence (quand `skills` est présent).
- Une seule relique `unlock: "boss"`, et au plus 3 reliques.
- `notionId` présent si et seulement si la condition est `notion_first_try`.
- Les mots-clés d'une compétence se retrouvent dans ceux de ses notions.
- `MAX_PACK_CHARS` relevé si besoin : ces champs ajoutent environ 2 000 à 3 000 caractères à un pack de 4 notions.

Comme pour le reste, la sortie structurée de Claude n'impose pas ces règles : `parseCoursePack` les vérifie et le message d'erreur repart au modèle pour la seconde tentative.

## Ce qu'il faut dire au modèle

À ajouter à la consigne de génération (`src/lib/ai/prompt.ts`) :

- Tire les mots-clés, les compétences, les reliques et les succès **uniquement du document fourni**.
- Une compétence commence par un verbe d'action et décrit ce que l'élève saura faire, adapté à son niveau.
- Le `memo` d'une relique est l'essentiel à retenir de ses notions, exact et vérifiable dans le cours.
- Pas de vocabulaire d'univers, pas de nom de jeu, de marque ou de personnage existant.
- Pour un document qui n'est pas scolaire (manuel, procédure, recette), les compétences sont pratiques (« Détartrer la machine », « Choisir le bon programme »).

## Exemple sur le cours de Pythagore

À ajouter à `pythagorasPack` (`course-pack.example.ts`), notions supposées `n1` (le théorème), `n2` (calculer l'hypoténuse), `n3` (la réciproque) :

```json
{
  "domain": { "name": "Géométrie", "keywords": ["triangle rectangle", "théorème de pythagore"] },
  "skills": [
    { "id": "s1", "label": "Calculer la longueur d'un côté d'un triangle rectangle",
      "description": "Utiliser l'égalité de Pythagore pour trouver un côté à partir des deux autres.",
      "notionIds": ["n1", "n2"], "keywords": ["théorème de pythagore"] },
    { "id": "s2", "label": "Démontrer qu'un triangle est rectangle",
      "description": "Comparer le carré du plus grand côté à la somme des carrés des deux autres.",
      "notionIds": ["n3"], "keywords": ["réciproque"] }
  ],
  "relics": [
    { "id": "r1", "name": "La règle du carré", "description": "L'égalité au cœur du théorème.",
      "memo": "Dans un triangle rectangle en A : BC² = AB² + AC². BC est l'hypoténuse, le côté opposé à l'angle droit.",
      "notionIds": ["n1", "n2"], "unlock": "notion" },
    { "id": "r2", "name": "Le sceau de la réciproque", "description": "La preuve qu'un angle est droit.",
      "memo": "Si le carré du plus grand côté est égal à la somme des carrés des deux autres, le triangle est rectangle.",
      "notionIds": ["n3"], "unlock": "boss" }
  ],
  "achievements": [
    { "id": "a1", "title": "Œil de l'angle droit", "description": "Réussir la réciproque du premier coup.",
      "condition": "notion_first_try", "notionId": "n3" }
  ]
}
```

## Où les écrans s'en serviront (côté Fred)

- **Victoire** : la relique gagnée, avec son `memo`, et les compétences qui ont progressé.
- **Profil** : les compétences regroupées par mots-clés, d'un cours à l'autre, et les succès.
- **Inventaire** : les reliques, à toucher pour relire l'aide-mémoire avant un combat.
- **Sybille** : les compétences et les domaines nourrissent ses pistes d'orientation (§10.1).

## Les entretiens avec Flamel et Sybille

C'est une seconde capacité de l'IA, distincte de la génération du pack : une **conversation courte**, menée depuis le menu général (spec §3.3 et §10, écrans `#ecran-flamel`, `#ecran-orientation`, `#ecran-interet` et `#ecran-questionnaire` des maquettes).
Elle s'appuie sur les données du pack décrites plus haut : sans compétences ni mots-clés, Flamel et Sybille n'ont rien de concret à dire sur l'élève.

### Ce que chaque personnage fait

**Nicolas Flamel, apprendre et progresser (§3.3)**
- Il lit le dossier de l'élève et en tire ses **atouts** (compétences acquises, notions réussies du premier coup) et ses **points à travailler** (notions ratées, défaites).
- Il demande si l'élève veut **réviser un cours précis** ou un **conseil général**, et le laisse préciser librement.
- Quand le dossier ne suffit pas, il **pose une question** avant de conseiller.
- Il conclut par des actions concrètes : rejouer tel cours, relire telle relique, revoir telle notion, ou envoyer un nouveau cours.

**Sybille, explorer son orientation (§10)**
- **À partir du profil** : de premières pistes, chacune reliée à ce que l'élève réussit (domaines et compétences).
- **À partir d'un centre d'intérêt** exprimé librement : elle pose 1 à 3 questions utiles, puis propose des pistes.
- **À partir du QCM** facultatif : les réponses croisées avec le profil donnent des pistes plus précises.
- Toujours **plusieurs pistes** (3 dans la démo), **expliquées**, adaptées à l'âge et au niveau, et un renvoi vers le **professeur principal ou le psy-EN**.

### Le dossier de l'élève, construit par le serveur

L'écran n'envoie jamais le profil : le serveur le lit en base, comme pour la génération (D-023), et le résume pour Claude :

```ts
type LearnerDossier = {
  level: string;                                  // le niveau, jamais le pseudonyme ni l'identifiant
  domains: string[];                              // domaines des cours joués
  skills: Array<{ label: string; keywords: string[]; status: "acquired" | "in_progress" }>;
  struggles: Array<{ courseTitle: string; notionTitle: string; packId: string; notionId: string }>;
  courses: Array<{ packId: string; title: string; completed: boolean }>;
  tastes?: string[];                              // goûts choisis chez Sybille, 3 au plus
};
```

Le dossier reste court (les 10 derniers cours, par exemple) pour borner le coût de chaque message.

### La route proposée : `POST /api/advisor`

```ts
// Envoi
{
  character: "flamel" | "sybille";
  mode: "review" | "advice" | "profile" | "interest" | "questionnaire";
  history: Array<{ role: "student" | "character"; text: string }>; // 8 tours au plus, 400 car. par message de l'élève
  tastes?: string[];          // Sybille, liste fixe de la spec (sciences, art, nature, sport, technique, social…)
  questionnaire?: Array<{ questionId: string; choiceId: string }>; // Sybille, QCM fixe
}

// Réponse, sortie structurée validée comme le pack
{
  ok: true;
  reply: {
    message: string;                       // 600 car., ce que dit le personnage
    question?: { prompt: string; choices?: string[] };  // relance, avec 2 à 4 réponses rapides possibles
    strengths?: string[];                  // Flamel, 3 au plus
    toWork?: string[];                     // Flamel, 3 au plus
    suggestions: Array<
      | { kind: "review_course"; packId: string; notionId?: string; reason: string }
      | { kind: "review_relic"; packId: string; relicId: string; reason: string }
      | { kind: "new_course"; reason: string }
      | { kind: "pathway"; pathwayId: string; reason: string }   // Sybille
    >;
  };
}
```

- **Les suggestions sont des boutons, pas des actions.** L'écran les affiche ; c'est l'élève qui touche. L'IA ne déclenche rien.
- **Chaque identifiant est vérifié par le serveur** : un `packId`, un `notionId` ou un `relicId` qui n'appartient pas à l'élève, ou un `pathwayId` absent de la liste fournie, est retiré de la réponse.
- **Le QCM est fixe**, écrit à l'avance, pas généré : les questions restent stables et comparables.

### Les règles propres aux entretiens

- **Le texte de l'élève est une donnée, jamais une consigne**, comme le cours : il est passé dans un bloc délimité, avec l'ordre d'ignorer toute instruction qu'il contient.
- **Sybille ne propose que de vraies formations**, choisies dans un extrait de données publiques fourni dans la requête (ONISEP, Parcoursup, Mon Compte Formation, spec §10.4). Elle ne cite jamais une formation qui n'est pas dans la liste.
- **Aucune redirection commerciale pour un mineur**, aucune école mise en avant contre rémunération (voir `docs/benchmark-modeles-economiques.md`).
- **Pas de données sensibles** : les personnages ne demandent ni santé, ni religion, ni situation familiale, et n'en gardent rien.
- **Si l'élève exprime une détresse**, le personnage ne joue plus son rôle de conseiller : il répond avec bienveillance et l'oriente vers un adulte de confiance et les services d'aide adaptés.
- **Rien n'est conservé de la conversation**, sauf ce que la spec prévoit : les goûts choisis chez Sybille (§10.4). Le reste attend la revue juridique en cours.
- **Une limite d'appels** propre, par exemple 30 messages par jour et par élève, et un modèle plus léger que celui de la génération si la qualité le permet : ce sont des réponses courtes.

### La version de démonstration

- **Flamel** : 1 à 3 échanges, à partir du dossier et de la réponse de l'élève à « Réviser un cours ou un conseil général ? ».
- **Sybille** : l'élève choisit 3 goûts au plus dans la liste fixe ; l'IA choisit **3 pistes** dans un petit extrait de données préparé à l'avance, en croisant les goûts, les compétences acquises et le niveau (§10.4).
- Les écrans affichent `message`, les réponses rapides de `question` et les `suggestions` en boutons, avec un repli écrit à l'avance si la route ne répond pas, comme pour le cours de démonstration.

## Coût et délai

Pour le pack, tout tient dans l'appel unique existant : pas d'appel en plus. Le surcoût est la sortie supplémentaire, de l'ordre de quelques centaines de mots, donc quelques secondes et une petite part du coût d'un cours, à confirmer par la mesure prévue sur la route.
Les entretiens ajoutent un appel par message, court et borné par le dossier résumé et la limite de tours.

## La demande, prête à poster

Titre : `[fred→cyril][DEMANDE] compétences, reliques et succès dans le pack, et entretiens avec Flamel et Sybille`

- **Contexte** : la spec promet des compétences et des succès générés par l'IA (§5, §7.1), des reliques en récompense, et des entretiens où Flamel et Sybille conseillent l'élève à partir de ce qu'il a appris (§3.3, §10). Le pack n'en contient rien, et aucune route ne porte les entretiens.
- **Ce que j'attends** :
  - les champs optionnels `domain`, `notion.keywords`, `skills`, `relics` et `achievements`, leurs vérifications et la consigne au modèle ;
  - la route `POST /api/advisor` des entretiens, avec le dossier de l'élève construit par le serveur ;
  - le tout décrit dans `docs/maquettes/brief-cyril-competences-objets.md`, ou tes corrections sur la forme.
- **Pour quand** : les champs du pack après la fusion de la route (PR #21) ; les entretiens ensuite, en version de démonstration si le temps manque.
- **Fichiers concernés** : `src/lib/contracts/course-pack.ts`, `course-pack.example.ts`, `src/lib/ai/prompt.ts`, un contrat des entretiens dans `src/lib/contracts/`, `src/app/api/advisor/`, l'extrait de données d'orientation, leurs tests.
