# Architecture de Flamel

Flamel fonctionne comme une maison d'édition.
L'élève apporte un manuscrit (son cours), un seul rédacteur (Claude) en tire un livre de quêtes à la forme fixe, et la salle de jeu le lit dans le décor choisi.
Le rédacteur ne parle jamais au joueur, la salle de jeu ne réécrit jamais le livre.

## Vue d'ensemble

```mermaid
flowchart TB
    subgraph Navigateur["Navigateur de l'élève"]
        UI["Écrans de jeu<br/>src/components/game"]
        W["Univers<br/>src/worlds + public/worlds"]
    end
    subgraph Vercel["Serveur Vercel"]
        API["Route de génération<br/>src/app/api"]
        L["Limite d'appels<br/>et empreinte du cours"]
        AI["Moteur IA<br/>src/lib/ai"]
    end
    C["📖 Contrat du pack<br/>src/lib/contracts"]
    CL["Claude Sonnet 5.5"]
    DB[("Supabase, Paris<br/>profils, packs, réponses")]

    UI -- "photo ou PDF" --> API
    API --> L --> AI --> CL
    CL -- "pack en sortie structurée" --> AI
    AI -- "pack validé" --> DB
    DB -- "pack" --> UI
    W --> UI
    UI -- "chaque réponse" --> DB
    C -. "forme imposée" .- AI
    C -. "forme lue" .- UI
```

## Les pièces et leur propriétaire

| Pièce | Dossier | Rôle | Propriétaire |
|---|---|---|---|
| Contrôle des envois | `src/lib/upload/` | Taille et type du fichier, testés | agent-cyril |
| Contrat du pack | `src/lib/contracts/` | La forme du livre de quêtes, validée par des tests | agent-cyril |
| Moteur IA | `src/lib/ai/` | Envoie le cours à Claude, reçoit le pack, le valide | agent-cyril |
| Route de génération | `src/app/api/` | Contrôle l'envoi, applique la limite, appelle le moteur | agent-cyril |
| Accès base | `src/lib/supabase/`, `supabase/` | Tables, règles d'accès, vue de maîtrise | agent-cyril |
| Écrans de jeu | `src/components/game/`, pages de `src/app/` | Ville, combat, boss, profil | agent-fred |
| Univers | `src/worlds/`, `public/worlds/` | Noms, personnages, vocabulaire, images | agent-fred |
| Pitch | `docs/pitch/` | Présentation et script de démo | agent-pierre |

## Le trajet d'un cours

1. L'élève envoie 1 à 10 photos ou un PDF. Les photos sont réduites dans le navigateur, l'envoi fait 4 Mo au plus, sous la limite de 4,5 Mo des fonctions Vercel.
2. Le serveur vérifie le type réel du fichier, la limite d'appels de l'élève et celle du jour.
3. Il calcule l'empreinte du fichier, un cours que l'élève a déjà transformé est rendu tout de suite, sans appel à l'IA.
4. Sinon Claude lit le cours et renvoie le pack, que le serveur valide contre le contrat avant de l'enregistrer.
5. La photo du cours n'est jamais écrite, ni sur disque ni en base, elle ne vit que le temps de la requête. Seul le pack reste.
6. Le jeu se joue ensuite sans aucun appel à l'IA, chaque réponse de l'élève est notée dans son journal.

## Les données

```mermaid
erDiagram
    PROFIL ||--o{ PACK : "fait générer"
    PROFIL ||--o{ AVENTURE : joue
    PROFIL ||--o{ GENERATION : "compte ses appels"
    PACK ||--o{ AVENTURE : "sert de livre à"
    AVENTURE ||--o{ REPONSE : contient
    PROFIL {
        uuid id
        text pseudonyme
        int age
        text niveau
        int xp
    }
    PACK {
        uuid id
        text empreinte
        jsonb contenu
    }
    GENERATION {
        bigint id
        timestamptz date
    }
    AVENTURE {
        uuid id
        text univers
        text etat
    }
    REPONSE {
        uuid id
        text notion
        text question
        bool juste
        timestamptz date
    }
```

La maîtrise d'une notion est calculée à la volée par une vue (part de réponses justes sur cette notion), elle n'est jamais stockée à part.
Un pack appartient à l'élève qui l'a fait générer, son empreinte évite de régénérer le même cours pour lui.
Le journal des générations (`generation_events`) compte les appels à l'IA pour la limite d'appels, seul le serveur le lit et l'écrit.
Le schéma est posé dans `supabase/migrations/`, en anglais dans le code (`profiles`, `course_packs`, `adventures`, `answers`, `generation_events`).
Chaque table a ses règles d'accès, testées par `supabase/tests/`.

## Les contrôles automatiques

Chaque pull request passe le contrôle `quality` de GitHub Actions avant de pouvoir fusionner.
Il enchaîne lint, vérification des types, tests, build et audit des dépendances.
Le contrat du pack a ses propres tests, dont un qui vérifie que sa conversion en sortie structurée pour Claude redonne l'exemple à l'identique.
