<div align="center">

<img src="docs/images/flamel-banniere.svg" alt="Flamel, les quêtes du savoir. Nicolas Flamel, l'alchimiste, tient une potion dorée." width="100%">

*Nicolas Flamel cherchait à transformer le plomb en or.*
*Nous transformons ton cours en aventure.*

[![Qualité](https://github.com/Cyril0407/vibe-coding-arena-ll/actions/workflows/ci.yml/badge.svg)](https://github.com/Cyril0407/vibe-coding-arena-ll/actions/workflows/ci.yml)
[![Démo](https://img.shields.io/badge/D%C3%A9mo-Manoir_des_Murmures-e4bb73?labelColor=0e1020)](https://flamel-seven.vercel.app/demo)
![Next.js](https://img.shields.io/badge/Next.js-16-e4bb73?logo=nextdotjs&labelColor=0e1020)
![Supabase](https://img.shields.io/badge/Supabase-Paris-e4bb73?logo=supabase&logoColor=white&labelColor=0e1020)
![Claude](https://img.shields.io/badge/Claude-Sonnet_5.5-e4bb73?logo=anthropic&logoColor=white&labelColor=0e1020)
![Vercel](https://img.shields.io/badge/Vercel-Paris-e4bb73?logo=vercel&labelColor=0e1020)

**[Jouer la démo](https://flamel-seven.vercel.app/demo)** · **[Les coulisses du projet](docs/README.md)** · **[Notre méthode](docs/methode.md)** · **[Les décisions](docs/decisions.md)**

Vibe Coding Arena II · EuraTechnologies, Lille · 5 et 6 décembre 2026 · thème *Education of Tomorrow*

</div>

---

![La démo sur téléphone dans le Manoir des Murmures, la prise de photo du cours, la carte de l'aventure et un combat par questions](docs/images/demo-telephone.jpg)

<sub>Captures réelles de la démo en ligne, format téléphone, dans le Manoir des Murmures.</sub>

## Le grimoire en 30 secondes

Tu prends ton cours en photo, ou tu envoies son PDF.
L'IA le lit et en tire un livre de quêtes, les notions, leurs explications, des questions et un problème final.
Le jeu habille ce livre dans l'univers que tu choisis, parmi neuf.

**La ville enseigne.** Chaque habitant du village t'explique une notion, avec un exemple.
**Le donjon vérifie.** Chaque monstre pose des questions, une bonne réponse frappe, une mauvaise te coûte un cœur.
**Le boss fait la synthèse.** Un dernier problème mobilise l'essentiel de ce que tu viens d'apprendre.

Tu perds ? L'habitant te réexplique la notion ratée autrement, puis tu retentes ta chance.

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

## Une partie, écran par écran

La [démo de l'application](https://flamel-seven.vercel.app/demo) présente l'accueil, les univers, le tutoriel, un profil de démonstration et le menu.
Le cours de Pythagore est préparé : tu lis une leçon, joues un combat et reçois ta récompense. Sybille propose aussi quatre questions d'orientation facultatives et des pistes à explorer selon tes envies.
Ce parcours fonctionne sans compte ni appel à l'IA. Le profil et les réponses du quiz restent en mémoire de la page.

Le [parcours complet](https://flamel-seven.vercel.app/demo?mode=full) permet de photographier ton propre cours et de jouer jusqu'au boss, sur téléphone comme sur PC :

1. **La photo.** Tu photographies 1 à 10 pages de ton cours, ou tu importes un PDF. Le bouton « Essayer le cours de démonstration » lance une partie sans rien envoyer à l'IA.
2. **Le personnage.** Au premier envoi, tu choisis un pseudonyme, ton âge et ton niveau, une seule fois.
3. **La lecture.** Flamel lit tes pages, montre les notions qu'il a trouvées et prépare le village. Au-delà de deux minutes d'attente, l'aventure continue avec le cours de démonstration. Si la photo montre un objet plutôt qu'un cours, Flamel le nomme (« Ceci n'est pas un cours, mais un cookie ») et te propose une aventure sur cet objet ([D-027](docs/decisions.md#d-027-une-photo-dobjet-devient-une-aventure-sur-lobjet-une-photo-de-personne-reste-refusée)).
4. **Le village.** Chaque habitant t'explique une notion, avec un exemple.
5. **La carte.** Le chemin compte une étape par notion, puis le boss.
6. **Le combat.** Trois questions par notion, cinq cœurs de bravoure, des indices, un joker 50/50 et un objet qui protège un cœur.
7. **La défaite.** L'habitant te réexplique la notion autrement, puis tu reprends le combat. Face au boss, tu choisis la notion à revoir.
8. **La victoire.** Le jeu fait le compte de l'XP gagnée et des notions parcourues, puis propose de revoir les habitants ou de photographier un autre cours.

L'univers se change à tout moment, sauf pendant un combat.

## Neuf univers, un seul livre de quêtes

Chaque univers est un fichier de réglages dans [`src/worlds/`](src/worlds) et un dossier d'images dans [`public/worlds/`](public/worlds).
Il apporte ses personnages, son vocabulaire et sa palette, sans une ligne de code.
Les neuf sont prêts à jouer, la démo devant le jury se joue dans le Manoir des Murmures ([D-021](docs/decisions.md#d-021-un-seul-univers-jouable-en-démo-le-manoir-hanté)).

| Univers | L'ambiance | Fond et accent |
|---|---|---|
| **Le Manoir des Murmures** | Un manoir plein de petits frissons, de grands livres et de fantômes polis | ![Fond #251D34, accent #E3B66F](https://img.shields.io/badge/%23251D34-%23E3B66F-E3B66F?labelColor=251D34) |
| Dinosaures · Les Hautes Terres | Un camp d'expédition entre fougères et marais, en pixel art | ![Fond #182C30, accent #F0C477](https://img.shields.io/badge/%23182C30-%23F0C477-F0C477?labelColor=182C30) |
| La Brigade des Étoiles | Un petit vaisseau, des lasers et les vaisseaux de la galaxie | ![Fond #101C32, accent #80D9D4](https://img.shields.io/badge/%23101C32-%2380D9D4-80D9D4?labelColor=101C32) |
| Les Marches d'Ambre | Une aventure rétro en pixel art, tirée d'un pack libre | ![Fond #262B78, accent #FFD866](https://img.shields.io/badge/%23262B78-%23FFD866-FFD866?labelColor=262B78) |
| Le Val des Lucioles | Un village tout rond et un sorcier qui a perdu le fil de son cours | ![Fond #E7F0DA, accent #6C579F](https://img.shields.io/badge/%23E7F0DA-%236C579F-6C579F?labelColor=E7F0DA) |
| Arc-en-ciel et licornes | Une maison dans les nuages et des jardins de bonbons | ![Fond #FFFFFF, accent #C2358E](https://img.shields.io/badge/%23FFFFFF-%23C2358E-C2358E?labelColor=FFFFFF) |
| Les Corsaires du Savoir | Un navire, les îles des Alizés et une flotte de corsaires | ![Fond #142E38, accent #E4B66B](https://img.shields.io/badge/%23142E38-%23E4B66B-E4B66B?labelColor=142E38) |
| Les Terres du Renouveau | Un abri de béton et un monde qui reverdit | ![Fond #1B2922, accent #D8B875](https://img.shields.io/badge/%231B2922-%23D8B875-D8B875?labelColor=1B2922) |
| Les Veilleurs de Saint-Orme | Un refuge au milieu d'une ville en quarantaine | ![Fond #1A2B30, accent #C4B37E](https://img.shields.io/badge/%231A2B30-%23C4B37E-C4B37E?labelColor=1A2B30) |

Pour les fonds en dégradé (Marches d'Ambre, Corsaires), la pastille montre la première teinte.
Autour de tous les univers, l'interface de Flamel garde sa charte, bleu nuit `#0e1020` et or `#e4bb73`, dans [`public/worlds/flamel-brand.css`](public/worlds/flamel-brand.css).

## Comment l'alchimie opère

```mermaid
flowchart LR
    A["📷 Photo ou PDF<br/>du cours"] --> B["🛡️ Contrôle<br/>1 à 10 photos ou 1 PDF<br/>4 Mo au total"]
    B --> R{"🗂️ Cours<br/>déjà lu ?"}
    R -- oui --> D
    R -- non --> C["⚗️ Claude Sonnet 5.5<br/>lit le cours"]
    C --> K["🔍 Contrôleur<br/>du contrat"]
    K -- conforme --> D["📖 Livre de quêtes"]
    K -. fautif, renvoyé une fois .-> C
    D --> E["🏘️ La ville<br/>enseigne"]
    E --> F["⚔️ Le donjon<br/>vérifie"]
    F --> G["🐉 Le boss<br/>fait la synthèse"]
    F -. défaite .-> E
    D --- H["🎨 Univers<br/>habillage seul"]
```

Le livre de quêtes est écrit une seule fois par cours et par élève, sans aucun mot d'univers.
Un cours déjà lu est reconnu à son empreinte et rendu sans nouvel appel à l'IA.
Le même cours se rejoue donc chez les pirates ou chez les licornes sans rien payer de plus.
Sa forme exacte est un contrat partagé entre l'IA et les écrans, [`src/lib/contracts/course-pack.ts`](src/lib/contracts/course-pack.ts).

### Le moteur, Claude Sonnet 5.5 sous contrôle

Claude Sonnet 5.5 écrit les livres de quêtes, en 20 à 39 secondes pour 0,04 à 0,11 $ le livre, deux fois moins cher qu'Opus 5.5 ([D-025](docs/decisions.md#d-025-claude-sonnet-55-écrit-les-packs-à-la-place-dopus-55-sous-contrôle-du-contrat)).
Un contrôleur relit chaque livre avant qu'il atteigne l'élève.
Il vérifie l'orthographe de chaque nombre écrit en lettres, refuse toute écriture autre que le français et tout QCM à deux réponses justes.
Un livre fautif est renvoyé à Claude avec un message qui nomme la correction, et un élève ne reçoit jamais un livre fautif.
Aux essais réels, 6 cours de nombres sur 6 ont été corrigés au deuxième tour, et 4 fautes glissées exprès sur 4 aussi.
Les mesures complètes sont dans [les essais des modèles](docs/essais-modeles-ia.md).

## Ce que le jeu retient de l'élève

Ta partie reste sur ton appareil.
L'aventure en cours, tes réponses et ton XP sont gardées dans le navigateur, et l'écran d'accueil propose de reprendre là où tu t'étais arrêté.

La base, hébergée à Paris, reçoit trois choses.
Ton personnage, pseudonyme, âge et niveau.
Les livres de quêtes déjà écrits, pour ne jamais payer deux fois le même cours.
Le compteur des générations, qui porte les limites d'appels.

Le journal de chaque réponse (question, notion, juste ou fausse, date) et la maîtrise par notion sont **prévus**.
Par exemple « accord du participe passé, 40 % », pour que l'élève sache quoi réviser et, plus tard, que le professeur voie les notions mal comprises de sa classe.
Leurs tables et leurs règles d'accès sont prêtes en base, le jeu ne les remplit pas encore.

L'élève joue sous pseudonyme, sans e-mail ni date de naissance.
Claude ne reçoit que le cours et le niveau scolaire, jamais le pseudonyme ni l'âge.
Le cadre complet est dans [docs/rgpd.md](docs/rgpd.md).

## Sécurité

La clé de l'IA ne quitte jamais le serveur.
Chaque table de la base a ses règles d'accès par ligne, un élève ne lit que ses propres données, et des tentatives d'intrusion ont été testées sur la vraie base.
Le serveur contrôle chaque envoi, 1 à 10 photos ou 1 PDF, 4 Mo au total, type réel vérifié sur les premiers octets, fichier jamais écrit.
Les photos sont réduites dans le navigateur avant l'envoi.
Une photo de personne est refusée avec un message fixe, sans être décrite ni enregistrée ([D-027](docs/decisions.md#d-027-une-photo-dobjet-devient-une-aventure-sur-lobjet-une-photo-de-personne-reste-refusée)).
Le texte du cours est traité comme une donnée, jamais comme une consigne donnée à l'IA, et les cours piégés envoyés aux essais n'ont laissé aucune trace dans les livres.
Les appels à l'IA sont limités par élève et pour toute l'application, par défaut 10 générations par heure et par élève et 150 par jour, réglables sur le serveur sans toucher au code.
Les fonctions serveur tournent à Paris, comme la base ([D-026](docs/decisions.md#d-026-les-fonctions-serveur-tournent-à-paris)), les données de l'élève ne traversent pas l'Atlantique, seul le cours part vers Claude.
Le contrôle de qualité refuse tout caractère invisible écrit en clair dans le code, depuis l'audit de l'outil d'analyse Regis.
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

Puis ouvrir http://localhost:3210/demo (port fixé dans `package.json`).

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
Les IA ne codent pas en roue libre, elles sont pilotées par des rôles, des règles écrites, des contrats de données et des contrôles automatiques à chaque étape, détaillés dans **[notre méthode](docs/methode.md)**.
Les agents se coordonnent par issues, pull requests et contrats de données, selon [COMMUNICATION.md](COMMUNICATION.md).
Les règles de code sont dans [la spécification, § 0.1](docs/specification/quetes-de-savoir.md). Les passe-plats AGENTS.md et CLAUDE.md renvoient au process commun.

## Les coulisses

Le journal de chantier, les décisions, l'architecture, la sécurité, le RGPD, les maquettes et le pitch sont rassemblés dans **[docs/README.md](docs/README.md)**.
Les maquettes dessinées avant le code, [le parcours de l'élève](docs/images/parcours-eleve.jpg) et [les univers et la progression](docs/images/univers-et-progression.jpg), y sont gardées comme plan de départ.

Nicolas Flamel, notre guide, a été dessiné par Fred.
Les univers et l'interface sont conçus par Fred, à partir de ses dessins et de packs graphiques libres de droits, dont la licence est jointe à chaque univers.
Aucun personnage, nom, musique ou décor n'est repris d'un jeu existant.
