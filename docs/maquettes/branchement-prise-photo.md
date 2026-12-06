# Branchement de la prise de photo

Les écrans sont dans les maquettes, `public/presentation/flamel.html` (page d’accueil du site) : écran 7 « Prise de photo », écran 8 « Lecture par l'IA », puis écran 9 « Le QG ».
Sur chacun, le bloc « Branchement technique » résume ce qui suit.

La route est celle de Cyril, décision D-023 du 2026-12-05 (`docs/decisions.md`), construite sur `feat/ai-engine` (PR #21).
Ce document la décrit côté écrans. Il remplace la première proposition de l'issue #18 (route de suivi, texte transcrit, 10 Mo), qui n'a pas été retenue.

## Le trajet

1. **Avant le premier envoi** : l'élève est connecté par une session anonyme Supabase (`signInAnonymously`, sans e-mail ni nom) et a créé son profil (pseudonyme, âge, niveau) dans la table `profiles`.
2. **Prise de photo** : l'élève prend 1 à 10 photos de son cours, ou importe un seul PDF, puis touche « Envoyer ».
3. **Réduction** : l'écran passe les photos dans `shrinkPhotos(files)` (`src/lib/upload/shrink-photo.ts`). Une photo de téléphone ressort en JPEG d'environ 1 Mo (1 à 3 pages) ou 400 Ko (4 à 10 pages), les photos HEIC des iPhone aussi. Un PDF passe tel quel.
4. **Lecture par l'IA** : une seule requête, 25 à 35 secondes d'attente. Pendant ce temps, l'écran 8 joue lui-même ses étapes (« Je lis tes pages », « Je trouve les notions », « Je prépare le village ») sans rien demander au serveur. Une fois le pack reçu, il affiche les titres des notions (`notions[].title`), un par un.
5. **Le QG** : chaque notion du pack devient un habitant qui l'explique ; la carte, les combats et le boss viennent des questions du pack.

## La route : `POST /api/course-packs`

- Corps `multipart/form-data`, champ `pages` répété dans l'ordre des pages : 1 à 10 photos (JPEG, PNG, WebP) ou 1 seul PDF.
- 4 Mo au total : une fonction Vercel refuse tout envoi au-dessus de 4,5 Mo.
- En-tête `Authorization: Bearer <jeton de la session Supabase>`.
- L'âge et le niveau viennent du profil de l'élève, côté serveur. L'écran ne les envoie pas.
- Un cours déjà envoyé par le même élève revient tout de suite (`cached: true`), sans nouvel appel à l'IA.
- Limites : 10 générations par heure et par élève, 150 par jour pour toute l'application.

Réponse réussie, statut `200` :

```ts
{ ok: true; packId: string; pack: CoursePack; cached: boolean }
```

Réponse en erreur, toujours en JSON, même en cas de panne :

```ts
{ ok: false; code: string; message: string }
```

`CoursePack` est le contrat `src/lib/contracts/course-pack.ts`. L'écran repasse quand même le pack reçu dans `parseCoursePack` avant de l'afficher.

## Les erreurs

Le `message` est déjà en français, prêt à afficher : l'écran l'affiche tel quel, y compris pour un code qu'il ne connaît pas.

| `code` | Statut | Quand | Ce que fait l'écran |
|---|---|---|---|
| `empty` | 400 | Aucune page reçue, ou une page vide | Retour à la prise de photo |
| `too_many_pages` | 400 | Plus de 10 photos, ou un PDF avec autre chose | Retour à la prise de photo |
| `too_large` | 413 | Envoi au-dessus de 4 Mo | Retour à la prise de photo |
| `too_long` | 413 | Cours trop long pour une seule aventure | Retour à la prise de photo |
| `unsupported_type` | 415 | Ni photo ni PDF, ou faux PDF | Retour à la prise de photo |
| `not_signed_in` | 401 | Session absente ou expirée | Nouvelle connexion anonyme, puis nouvel essai |
| `profile_missing` | 409 | Profil pas encore créé | Création du profil, puis nouvel essai |
| `rate_limited` | 429 | Limite de l'heure ou du jour atteinte | Proposer le cours de démonstration ou un cours déjà prêt |
| `generation_failed` | 502 | L'IA n'a pas réussi, ou panne | Proposer de réessayer ou le cours de démonstration |
| `person_photo` | 422 | La photo montre une personne, jamais décrite (D-027) | Retour à la prise de photo |

Une photo d'objet n'est pas une erreur (D-027).
La route rend un pack normal dont `source` vaut `{ kind: "object", objectName: "un cookie" }`.
L'écran demande alors « Ceci n'est pas un cours, mais un cookie. Veux-tu quand même partir à l'aventure ? ».
« Partir à l'aventure » ouvre ce pack, déjà écrit sur l'objet, sans second appel. « Reprendre une photo » revient à la prise de photo.

Sur un retour à la prise de photo, l'écran garde les pages déjà prises.
Si la réponse n'est pas arrivée au bout de 60 secondes, l'écran bascule sur le cours de démonstration Pythagore (`pythagorasPack`), pour que la démonstration ne reste jamais bloquée.

## Sécurité, rappel des règles qui touchent ce trajet

- La clé Anthropic et la clé secrète Supabase ne quittent jamais le serveur : l'écran n'appelle que `/api/course-packs`, avec le seul jeton de session de l'élève.
- Claude ne reçoit que le cours et le niveau scolaire, jamais le pseudonyme, l'âge ni l'identifiant.
- Le texte du cours est une donnée, jamais une consigne : il est passé à Claude dans un bloc délimité, avec l'ordre d'ignorer toute instruction qu'il contient.
- Le fichier envoyé n'est écrit nulle part ; seul le pack est rangé en base.
- Le pack s'affiche en texte brut, jamais en HTML.

## Côté écrans

Le client parle à la route à travers une petite interface, pour que la démo marche avant la fusion de la route :

```ts
interface CoursePackClient {
  submit(pages: File[], audience: { age: number; level: string }): Promise<CoursePackResult>;
}

type CoursePackResult =
  | { ok: true; packId: string; pack: CoursePack; cached: boolean }
  | { ok: false; code: string; message: string };
```

- `liveClient` réduit les photos avec `shrinkPhotos`, envoie les pages à la route avec le jeton de session, et ignore `audience`.
- `mockClient` rend `pythagorasPack` (`src/lib/contracts/course-pack.example.ts`) après quelques secondes, en adaptant `audience` à ce qui lui est passé.

Le choix se fait par une variable d'environnement publique, sans secret : `NEXT_PUBLIC_COURSE_PACK_CLIENT=mock` ou `live`.

## Ce qui manque encore côté navigateur

Le client Supabase du navigateur (connexion anonyme, création du profil) n'existe pas encore : `src/lib/supabase/` ne contient que le client serveur. Il est dans la zone de Cyril, à demander par une issue `DEMANDE` s'il n'est pas prévu. Les variables publiques sont `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
La table `profiles` arrive avec la PR #17 (`feat/data`).
