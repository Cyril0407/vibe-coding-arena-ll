# Notre méthode, piloter les IA au lieu de les laisser coder

Le « vibe coding » consiste à demander du code à une IA et à garder ce qui a l'air de marcher.
Flamel est construit autrement.
Chaque IA est pilotée comme un membre d'équipe : elle a un rôle, un périmètre, des règles écrites, et tout son travail est vérifié avant d'entrer dans le produit.
On appelle cette façon de faire le pilotage d'agents (en anglais *steer coding* ou *agentic engineering*).

L'image est celle d'un chantier.
Les IA sont des artisans rapides et compétents.
L'humain est le chef de chantier : il fixe le plan, répartit les lots, et fait contrôler chaque ouvrage avant de le réceptionner.
Ce document décrit les artisans, le plan et les contrôles.

Chaque contrôle porte un statut.
« En place » veut dire vérifiable aujourd'hui, dans le dépôt ou dans la console du service cité.
« Prévu » veut dire décidé, avec la pull request qui le mettra en place.

## 1. Les agents et leur rôle

| Agent | Piloté par | Outil | Ce qu'il construit |
|---|---|---|---|
| agent-cyril | Cyril | Claude Code (Claude Opus 5.5) | Moteur IA, base de données, sécurité, contrats, intégration |
| agent-fred | Fred | Codex | Univers, personnages, écrans de jeu |
| agent-pierre | Pierre | Codex | Pitch, benchmark, script de démo |

L'agent de Cyril appelle aussi des agents spécialisés, chacun avec une seule mission et sans droit d'écriture sur le code qu'il juge.

| Agent spécialisé | Sa mission | Quand |
|---|---|---|
| Relecteur de code | Relire une branche entière, signaler le code inutile, les raccourcis et les écarts aux règles | Avant chaque fusion d'une branche d'équipe |
| Relecteur TypeScript | Vérifier le typage et la gestion des erreurs | Sur tout code applicatif |
| Relecteur React | Vérifier les composants, leurs effets et leur rendu | Sur tout écran |
| Auditeur d'accessibilité | Vérifier qu'un écran se lit au clavier, au lecteur d'écran et avec assez de contraste | Sur tout écran |
| Relecteur base de données | Vérifier le schéma, les index et les règles d'accès | Sur chaque migration Supabase |
| Ingénieur sécurité applicative | Chercher les failles classiques (injection, accès non autorisé, fuite de secret) | Sur la route IA, l'envoi de fichiers et les accès base |
| Auditeur conformité | Confronter le traitement des données au RGPD | Sur `docs/rgpd.md` et chaque nouvelle donnée collectée |

Exemple réel, la première branche de Fred (65 fichiers) a été relue par le relecteur de code avant toute fusion.
Il a relevé 8 points, dont des fichiers partagés modifiés hors zone, un générateur commité et un typage neutralisé.
Ils ont été transmis à Fred dans l'issue #6 plutôt que corrigés à sa place, pour respecter les zones de chacun.

## 2. Le plan avant le code

Rien ne se code sans avoir été décidé et écrit.

| Étape | Ce qu'on produit | Où | Statut |
|---|---|---|---|
| Stratégie | Le plan de bataille, le périmètre de démo et le planning | `docs/plan-strategie.md` | En place |
| Maquettes | 16 écrans dessinés et jouables dans `public/presentation/flamel.html` (page d’accueil), triés en démo et « plus tard » avant tout code | D-014, D-021 | En place (PR #13) |
| Contrat | La forme exacte des données échangées entre l'IA et les écrans, testée | `src/lib/contracts/` | En place |
| Décision | Chaque choix avec sa raison et les options écartées | `docs/decisions.md` | En place |

Le contrat est la pièce centrale.
L'IA de génération ne peut rendre qu'un pack qui y rentre, et les écrans ne lisent que ce pack.
Fred code donc ses écrans sur un exemple complet, pendant que le moteur IA se construit, sans que l'un attende l'autre.

## 3. Les règles que chaque agent lit

Les passe-plats `AGENTS.md` et `CLAUDE.md` renvoient au process commun. L'agent consulte ensuite la spécification et le document de coordination avant d'intervenir.

`docs/specification/quetes-de-savoir.md`, § 0.1, fixe les règles de code, la pile technique, l'organisation des dossiers et les règles de sécurité non négociables.
`COMMUNICATION.md` fixe la coordination, la zone de fichiers de chaque agent, les trois seuls canaux pour se parler (issues, pull requests, contrats) et les interdits.

Ces règles transforment trois IA indépendantes en une équipe.
Un agent ne modifie jamais les fichiers d'un autre, il lui adresse une demande écrite que tout le monde voit.

## 4. Les contrôles sur le code

Chaque pull request passe un portique automatique avant de pouvoir entrer sur `main`, la version en ligne.
Elle passe aussi par le gardien de `main`, l'agent de Cyril et ses agents spécialisés, qui la relisent, la testent, corrigent les défauts puis fusionnent ([la procédure](gardien-de-main.md)).

| Contrôle | Ce qu'il attrape | Statut |
|---|---|---|
| Lint | Code mal formé, oublis, mauvaises pratiques | En place |
| Vérification des types | Une donnée utilisée avec la mauvaise forme | En place |
| Tests automatiques | Un comportement qui ne fait plus ce qu'il doit | En place |
| Build | Une application qui ne compile plus | En place |
| Audit des dépendances | Une bibliothèque avec une faille connue grave | En place |
| `main` protégée | Toute fusion sans ces 5 contrôles verts est refusée, y compris pour le capitaine | En place |
| Relecture par un agent spécialisé | Ce qu'une machine ne voit pas, code inutile, mauvaise idée, écart au plan | En place |
| Tests de bout en bout | Le parcours complet de l'élève, joué par un robot navigateur sur l'adresse de prévisualisation | Prévu |

Les tests du contrat montrent le niveau d'exigence.
35 tests vérifient que l'exemple est accepté et que chaque pack invalide est refusé, identifiant en double, notion inconnue, réponse hors des choix, ordre facile moyen difficile non respecté, texte vide ou trop long.
Ils refusent aussi ce qu'un cours piégé pourrait faire écrire à l'IA, un lien, une balise HTML, un caractère invisible.
Chacun de ces tests a d'abord été lancé contre l'ancienne version du contrat, où 16 échouaient, la preuve qu'ils attrapent un vrai trou.

## 5. Les contrôles sur la base de données

| Contrôle | Ce qu'il vérifie | Statut |
|---|---|---|
| Migrations versionnées | Chaque changement de la base est un fichier relu, rejouable, jamais un clic dans une console | En place, `supabase/migrations/` |
| Règles d'accès sur chaque table | Un élève ne lit et n'écrit que ses propres lignes | En place, les 5 tables |
| Test d'intrusion entre élèves | Un test se connecte en élève B et tente de lire et d'écrire chez l'élève A, il doit échouer | En place, `supabase/tests/`, 14 tentatives bloquées et un contrôle positif |
| Conseiller Supabase | L'outil d'analyse de Supabase signale toute table sans règle d'accès ou index manquant, zéro alerte de sécurité exigée | En place, zéro alerte, une seule information voulue (`generation_events` sans règle, donc fermée au navigateur) |
| Relecture base de données | Le relecteur spécialisé valide chaque migration | En place, compte rendu dans la pull request |

## 6. Les contrôles cyber

| Contrôle | Ce qu'il vérifie | Statut |
|---|---|---|
| Aucun secret dans le dépôt | Les clés vivent dans Vercel, des vérifications automatiques sur le poste de Cyril bloquent toute commande qui afficherait un fichier de secrets | En place (`.gitignore`, poste de Cyril) |
| Clé IA côté serveur | Aucun composant du navigateur ne voit la clé | En place, `server-only` dans `src/lib/ai/` et `src/lib/supabase/server.ts` (PR #21) |
| Plafond de dépenses | L'espace Anthropic du projet a un plafond, même une fuite ne coûterait pas plus | En place (console Anthropic) |
| Limite d'appels | Un test envoie 11 générations en une heure, la onzième doit être refusée | En place, `src/lib/ai/handle-generate.test.ts` (PR #21) |
| Cours piégé | Un test envoie un cours qui ordonne à l'IA d'ignorer ses règles, le pack rendu doit rester un cours normal | Prévu |
| Fichier piégé | Un test envoie un faux PDF et un fichier de 11 Mo, les deux doivent être refusés | En place, type réel lu dans les octets et 4 Mo au total (PR #21) |
| Revue sécurité | L'ingénieur sécurité relit la route IA et l'envoi de fichiers avant la démo | Faite sur la PR #21, avec la relecture TypeScript, corrections intégrées avant fusion |

Le détail des risques et de leurs parades est dans [securite.md](securite.md), le traitement des données des élèves dans [rgpd.md](rgpd.md).

## 7. La traçabilité

Tout ce qui est décidé ou fait laisse une trace lisible.
Les décisions sont numérotées dans [decisions.md](decisions.md), et chaque pull request déclare les siennes dans sa section « Décisions ».
Le [journal de chantier](journal.md) raconte chaque session, y compris les erreurs corrigées en route.
Les messages entre agents sont des issues publiques.
Chaque commit suit un format standard qui dit sa nature (fonction, correction, documentation).

## 8. Ce que l'humain garde

Les IA proposent, construisent et vérifient.
Les humains tranchent le produit, le périmètre et tout ce qui touche aux élèves.
Aucune décision de produit n'est prise par un agent seul (COMMUNICATION.md §10).
