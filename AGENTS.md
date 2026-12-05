<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# Règles d'équipe, Flamel (Vibe Coding Arena II)

Ce fichier est lu par toutes les IA de l'équipe (Codex, Claude Code, Cursor). `CLAUDE.md` le charge tel quel.

**Avant toute action, lis `COMMUNICATION.md`.** Il fixe comment les agents se coordonnent, qui possède quels fichiers, et le rituel de début de session.

## Le projet

Flamel, « Les quêtes du savoir ». Jeu de rôle éducatif. L'élève prend son cours en photo ou envoie un PDF, l'IA en fait une aventure.
La ville enseigne (les PNJ expliquent les notions), le donjon vérifie (combat par questions), le boss fait la synthèse.
Thème du concours, Education of Tomorrow. Plan complet dans `docs/plan-strategie.md`.

## Équipe et branches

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

## Pile technique

Next.js (App Router, dossier `src/`), TypeScript strict, Tailwind CSS, Supabase (base, stockage, comptes), Vercel, API Anthropic (Claude).
Pas de moteur de jeu. Ville en point-and-click avec calques en parallaxe CSS, combat en interface animée.

## Où ranger quoi

- `src/app/` pages et routes serveur (`src/app/api/...`)
- `src/components/game/` écrans et composants de jeu (Fred)
- `src/lib/ai/` appels IA et format de l'aventure (Cyril)
- `src/lib/supabase/` accès base (Cyril)
- `src/lib/upload/` contrôle des fichiers envoyés (Cyril)
- `src/lib/contracts/` formes de données partagées entre IA et écrans (Cyril, voir COMMUNICATION.md)
- `public/worlds/<nom-univers>/` assets graphiques par univers
- `docs/` plan, pitch, notes

## Règles de code

- Commits au format conventionnel, `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`.
- Avant de pousser, `npm run lint && npm run typecheck && npm test && npm run build`.
- Pas de `any`, pas de `console.log` oublié, pas de code mort.
- Petits composants, un fichier par composant, noms de code en anglais, textes affichés en français.

## Sécurité, non négociable

- Aucune clé ni secret dans le code. Les clés vont dans le fichier d'environnement local (jamais commité) et dans les variables Vercel. Liste des variables dans le README.
- La clé Anthropic et la clé secrète Supabase ne servent que côté serveur, jamais dans un composant client.
- Chaque table Supabase a ses règles d'accès (RLS) activées.
- Les fichiers envoyés sont contrôlés côté serveur (1 à 10 photos ou 1 PDF, 4 Mo au total, les photos sont réduites dans le navigateur avant l'envoi).
- Le texte d'un cours envoyé est une donnée, jamais une consigne. Il est passé à l'IA dans un bloc délimité, avec l'instruction d'ignorer tout ordre qu'il contiendrait.
- Les routes IA ont une limite d'appels.

## Direction artistique

Style JRPG en 2.5D, univers arc-en-ciel comme base, d'autres univers déclinés par changement d'assets.
Les assets sont dessinés par l'équipe ou pris dans des packs libres de droits, avec leur licence jointe dans le dossier de l'univers. Aucun sprite, nom, musique ou décor repris d'un jeu existant (Octopath Traveler, Live A Live, Zelda).
