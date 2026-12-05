# Flamel, plan de bataille (Vibe Coding Arena II)

Version 1 du 2026-12-05, validée par Cyril. Nom Flamel retenu le même jour, accroche « Les quêtes du savoir ».

Sources lues : notes Granola (présentation événement, débrief idées, brainstorm), page Notion du projet (encore vide), site vca.euratechnologies.com, benchmark web.

## 1. Le cadre imposé

Thème retenu : Education of Tomorrow.

Présélection demain après-midi en battle, 1 minute problème plus solution, puis démo.

Finale : 5 minutes de pitch et démo, 5 minutes de questions.

Démo obligatoirement sur une URL publique, pas de PC sur scène, l'URL peut changer entre présélection et finale.

Bonus "Ship Clean" pour la qualité du code, sans pénalité si absent.

Prix : 3 000 €, 1 500 €, 500 € prix du public.

## 2. Le concept en une phrase

Tu prends ton cours en photo, l'IA en fait une aventure de jeu de rôle où les personnages t'apprennent la leçon en ville, puis les monstres du donjon te la font réviser.

## 3. Ce qui existe déjà (benchmark express)

| Concurrent | Ce qu'il fait | Sa limite |
|---|---|---|
| StudyQuest | Notes vers 70 mini-jeux, combats de boss | Teste seulement, n'enseigne pas, pas de monde cohérent |
| StudyFetch PDF to Game | PDF vers jeux de quiz | Quiz habillé, pas d'aventure |
| Gizmo | Notes vers cartes mémoire IA | Pas de jeu narratif |
| Prodigy Math | Vrai RPG éducatif | Contenu figé, maths uniquement |
| NotebookLM | PDF vers podcast ou slides | Aucun jeu, aucune progression |

Notre angle différenciant, à marteler dans le pitch :

1. On enseigne avant de tester. Les PNJ (personnages non joueurs) expliquent la leçon, le donjon la vérifie. Les autres font l'inverse, ils interrogent sans avoir appris.
2. La boucle de rattrapage. Tu perds, tu reviens en ville, le PNJ réexplique précisément la notion ratée.
3. N'importe quel cours, n'importe quel niveau, en français.
4. Un espace prof qui crée une aventure pour sa classe et suit les élèves.

## 4. Ce qu'on montre en démo (périmètre minimum gagnant)

Obligatoire, sans quoi pas de démo :

1. Envoi d'une photo ou d'un PDF de cours.
2. L'IA extrait 3 à 5 notions et génère la ville (3 PNJ qui enseignent), le donjon (5 questions) et le boss (3 questions de synthèse).
   Précisé depuis par D-010, 2 à 4 notions, 3 questions par notion et un boss en 1 à 3 étapes (`docs/decisions.md`).
3. Combat au tour par tour, bonne réponse frappe, mauvaise réponse encaisse, bouclier égale un indice.
4. Victoire, récompense, barre d'XP qui monte avec effet "casino".

Bonus, seulement si l'obligatoire tourne en production :

1. Deuxième univers (pixel art ou chibi), simple changement d'habillage.
2. Vue prof, création d'aventure et suivi de 3 élèves fictifs.
3. Boucle de rattrapage ciblée sur la notion ratée.

Filet de sécurité démo : un cours pré-chargé (théorème de Pythagore) qui marche sans appel IA, au cas où le réseau ou l'API lâche sur scène.

## 5. Pile technique

Next.js (App Router) sur Vercel, Supabase pour base, stockage des photos et comptes.

IA Claude via l'API Anthropic, vision pour lire la photo du cours, sortie JSON structurée pour l'aventure.

Une seule génération par cours, mise en cache dans Supabase, pour tenir le budget de jetons.

Rendu "2.5D" sans moteur de jeu, ville en point-and-click avec calques en parallaxe (CSS), combat en interface animée.

Raison : un moteur type Phaser coûte 4 à 6 heures d'intégration, la parallaxe donne l'effet HD-2D pour une fraction du temps.

## 6. Organisation du dépôt GitHub

Dépôt public sur le compte Cyril0407, nécessaire pour le bonus Ship Clean et pour que chaque IA de l'équipe s'y branche.

`main` égale la production Vercel, protégée, on n'y pousse jamais en direct.

Une branche par pull request, supprimée à la fusion (D-024, qui remplace le découpage d'origine ci-dessous). Les chantiers restent répartis ainsi.

| Chantier d'origine | Responsable | Contenu |
|---|---|---|
| `feat/ui-game` | Fred | Écrans, ville, combat, effets, assets par univers |
| `feat/ai-engine` | Cyril | Lecture du cours, génération d'aventure, routes serveur |
| `feat/data` | Cyril | Schéma Supabase, sécurité des données |
| `feat/teacher` | Bonus | Espace prof |
| `docs/pitch` | Pierre | Pitch, script de démo, benchmark, page de présentation |

Fichiers de règles communs à la racine, lus automatiquement par chaque IA :

- `AGENTS.md` pour Codex, `CLAUDE.md` pour Claude Code, même contenu (stack, conventions, interdits, branche à utiliser).

## 7. La boucle qualité

À chaque demande de fusion, GitHub Actions lance lint, vérification des types, tests et build.

Vercel publie une URL de prévisualisation par branche, Fred et Pierre testent sans rien installer.

Avant fusion, revue automatique par un agent de relecture de code et de sécurité.

Rien n'entre dans `main` si un contrôle est rouge.

## 8. Sécurité (le volet cyber)

Clé API Anthropic uniquement côté serveur, dans les variables Vercel, jamais dans le navigateur.

Règles d'accès Supabase (RLS) sur chaque table, un élève ne voit que ses aventures.

Limite d'appels sur la route IA, sinon 200 participants avec l'URL publique vident le crédit.

Contrôle des fichiers envoyés (1 à 10 photos ou 1 PDF, 4 Mo au total).

Le texte du cours est traité comme une donnée, jamais comme une consigne pour l'IA (protection contre l'injection de prompt).

Pas de donnée personnelle d'élève mineur, jeu en session anonyme pour la démo.

## 9. Direction artistique

Inspiration genre JRPG en HD-2D, univers arc-en-ciel comme base, déclinable.

Assets créés par nos soins (Codex, Stitch), aucun sprite, nom ou décor repris d'Octopath Traveler ou Live A Live : URL publique, jury, droits.

Google Stitch : le pack officiel `google-labs-code/stitch-skills` (Google Labs, Apache-2.0) branche Claude Code et Codex sur Stitch. Il demande une clé `STITCH_API_KEY`. Usage prévu, écrans d'interface (menus, espace prof) convertis en composants.

## 10. Pitch et valeur

Accroche battle (1 minute) : un élève sur deux décroche devant sa fiche de révision, on transforme cette fiche en aventure en 30 secondes.

Modèle économique à présenter : gratuit pour l'élève avec limite d'aventures, abonnement famille, licence établissement pour les profs.

## 11. Planning jusqu'à la présélection

| Créneau | Cyril | Fred | Pierre |
|---|---|---|---|
| 11h à 13h | Dépôt, socle Next.js, Supabase, déploiement Vercel, CI | Maquettes ville et combat | Benchmark, trame pitch |
| 13h à 19h | Génération d'aventure de bout en bout | Assets univers 1, écrans | Script démo, page de présentation |
| 19h à 1h | Branchement IA et visuels, sécurité | Effets XP, univers 2 | Répétitions |
| Demain 9h à 11h | Corrections, gel de la démo à 11h | Finitions | Pitch final |
| Demain 11h et après | Mentors, répétition sur l'URL publique | | |
