<div align="center">

<img src="docs/images/flamel-banniere.svg" alt="Flamel, les quêtes du savoir. Nicolas Flamel, l'alchimiste, tient une potion dorée." width="100%">

*Nicolas Flamel cherchait à transformer le plomb en or.*
*Nous transformons ton cours en aventure.*

[![Qualité](https://github.com/Cyril0407/vibe-coding-arena-ll/actions/workflows/ci.yml/badge.svg)](https://github.com/Cyril0407/vibe-coding-arena-ll/actions/workflows/ci.yml)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)
![Supabase](https://img.shields.io/badge/Supabase-Paris-3FCF8E?logo=supabase&logoColor=white)
![Claude](https://img.shields.io/badge/Claude-Sonnet_5.5-D97757?logo=anthropic&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-en_ligne-000000?logo=vercel)

**[Jouer en ligne](https://flamel-seven.vercel.app)** · **[Les coulisses du projet](docs/README.md)** · **[Notre méthode](docs/methode.md)** · **[Les décisions](docs/decisions.md)**

Vibe Coding Arena II · EuraTechnologies, Lille · 5 et 6 décembre 2026 · thème *Education of Tomorrow*

</div>

---

![Le parcours de l'élève, de l'accueil par Nicolas Flamel à la victoire sur le boss](docs/images/parcours-eleve.jpg)

## Le grimoire en 30 secondes

Tu prends ton cours en photo, ou tu envoies son PDF.
L'IA le lit et en tire un livre de quêtes, les notions, leurs explications, des questions et un problème final.
Le jeu habille ce livre dans l'univers que tu choisis, village enchanté, navire pirate ou pays arc-en-ciel.

**La ville enseigne.** Chaque personnage du village t'explique une notion, avec un exemple.
**Le donjon vérifie.** Chaque monstre est une question, une bonne réponse frappe, une mauvaise te coûte un cœur.
**Le boss fait la synthèse.** Un dernier problème mobilise l'essentiel de ce que tu viens d'apprendre.

Tu perds ? Tu reviens au village, et le personnage te réexplique la notion ratée autrement.

## Pourquoi Flamel

Les applis de révision interrogent l'élève sur ce qu'il n'a pas encore compris.
Flamel fait l'inverse, **on enseigne avant de tester**.

| | Explique la leçon | Rattrape la notion ratée | N'importe quel cours | Monde de jeu cohérent |
|---|:---:|:---:|:---:|:---:|
| Quiz habillés en jeu | | | ✓ | |
| RPG éducatifs à contenu figé | ✓ | | | ✓ |
| Cartes mémoire IA | | | ✓ | |
| **Flamel** | ✓ | ✓ | ✓ | ✓ |

Le benchmark est dans le [plan de bataille](docs/plan-strategie.md), §3.

## Comment l'alchimie opère

```mermaid
flowchart LR
    A["📷 Photo ou PDF<br/>du cours"] --> B["🛡️ Contrôle<br/>type et taille"]
    B --> C["⚗️ Claude lit le cours<br/>un seul appel"]
    C --> D["📖 Livre de quêtes<br/>forme fixe et vérifiée"]
    D --> E["🏘️ La ville<br/>enseigne"]
    E --> F["⚔️ Le donjon<br/>vérifie"]
    F --> G["🐉 Le boss<br/>fait la synthèse"]
    F -. défaite .-> E
    D --- H["🎨 Univers<br/>habillage seul"]
```

Le livre de quêtes est écrit une seule fois par cours et par élève, sans aucun mot d'univers.
Le même cours se rejoue donc chez les pirates ou chez les licornes sans nouvel appel à l'IA.
Sa forme exacte est un contrat partagé entre l'IA et les écrans, [`src/lib/contracts/course-pack.ts`](src/lib/contracts/course-pack.ts).

![Le même cours dans trois univers, et la progression de l'élève](docs/images/univers-et-progression.jpg)

## Ce que le jeu retient de l'élève

Chaque réponse est notée dans un journal, la question, la notion, juste ou fausse, et quand.
Une vue en tire la maîtrise de chaque notion, par exemple « réciproque de Pythagore, 40 % ».
L'élève sait quoi réviser et, après le concours, le professeur verra les notions mal comprises de sa classe.

L'élève joue sous pseudonyme, sans e-mail ni date de naissance.
Le cadre complet est dans [docs/rgpd.md](docs/rgpd.md).

## Sécurité

La clé de l'IA ne quitte jamais le serveur.
Un vigile par table de la base, un élève ne verra que ses propres données (règles écrites et testées, en cours d'intégration).
Le texte du cours est traité comme une donnée, jamais comme une consigne donnée à l'IA.
Les envois seront contrôlés et les appels à l'IA limités.
Le détail, règle par règle avec son statut et sa preuve, est dans [docs/securite.md](docs/securite.md).

## Démarrer en local

```bash
npm install
npm run dev
```

Créer un fichier `.env.local` à la racine (jamais commité), demander les valeurs à Cyril.

| Variable | Où elle sert |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Navigateur et serveur |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Navigateur et serveur |
| `SUPABASE_SECRET_KEY` | Serveur uniquement |
| `ANTHROPIC_API_KEY` | Serveur uniquement |
| `NEXT_PUBLIC_COURSE_PACK_CLIENT` | Facultative : `mock` pour répéter sans réseau, `live` pour forcer le vrai cours. Sans valeur, le vrai cours est utilisé quand les deux variables publiques Supabase sont configurées. |
| `FLAMEL_GENERATIONS_PER_HOUR` | Serveur, facultative, générations par heure et par élève (10 par défaut) |
| `FLAMEL_GENERATIONS_PER_DAY` | Serveur, facultative, générations par jour pour toute l'application (150 par défaut) |

Puis ouvrir http://localhost:3210 (port fixé dans `package.json`).

La sauvegarde en ligne demande aussi la migration `supabase/migrations/20261206001000_progression_aventures.sql`.
Elle conserve les aventures, les réponses et l'XP dans une transaction serveur ; le navigateur ne peut pas modifier directement l'XP.
Le contrôle SQL à lancer ensuite est `supabase/tests/progression_aventures.sql` (il annule ses données de test).
Le cours Pythagore et les cours non archivés restent sauvegardés sur l'appareil. Une panne de synchronisation laisse aussi la reprise locale disponible.

Avant chaque envoi, la même boucle qualité que la CI.

```bash
npm run lint && npm run typecheck && npm test && npm run build && npm audit --omit=dev --audit-level=high
```

## La confrérie

| | Rôle | Avec |
|---|---|---|
| **Cyril** | Capitaine, IA, données, sécurité | Claude Code |
| **Fred** | Univers, personnages, écrans de jeu | Codex |
| **Pierre** | Pitch, benchmark, démo | Codex |

Trois humains, trois agents IA, un seul dépôt.
Les IA ne codent pas en roue libre, elles sont pilotées : rôles, règles écrites, contrats de données et contrôles automatiques à chaque étape, détaillés dans **[notre méthode](docs/methode.md)**.
Les agents se coordonnent par issues, pull requests et contrats de données, selon [COMMUNICATION.md](COMMUNICATION.md).
Les règles de code sont dans [AGENTS.md](AGENTS.md), lues automatiquement par chaque agent.

## Les coulisses

Le journal de chantier, les décisions, l'architecture, la sécurité, le RGPD, les maquettes et le pitch sont rassemblés dans **[docs/README.md](docs/README.md)**.

Nicolas Flamel, notre guide, a été dessiné par Fred.
Les univers et l'interface sont conçus par Fred, à partir de ses dessins et de packs graphiques libres de droits, dont la licence est jointe à chaque univers.
Aucun personnage, nom, musique ou décor n'est repris d'un jeu existant.
