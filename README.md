# Flamel, les quêtes du savoir

Dépôt `vibe-coding-arena-ll`. Projet de l'équipe Cyril, Fred et Pierre pour la Vibe Coding Arena II (EuraTechnologies, Lille, 5 et 6 décembre 2026), thème Education of Tomorrow.

Tu prends ton cours en photo, l'IA en fait une aventure de jeu de rôle.

Les personnages de la ville t'apprennent la leçon, les monstres du donjon te la font réviser.

## Démarrer

```bash
npm install
npm run dev
```

Créer un fichier `.env.local` à la racine (jamais commité) avec ces variables, demander les valeurs à Cyril.

| Variable | Où elle sert |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Navigateur et serveur |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Navigateur et serveur |
| `SUPABASE_SECRET_KEY` | Serveur uniquement |
| `ANTHROPIC_API_KEY` | Serveur uniquement |

Ouvrir ensuite http://localhost:3000.

## Règles d'équipe

Tout est dans [AGENTS.md](AGENTS.md), lu automatiquement par Codex et Claude Code.

Plan stratégique dans [docs/plan-strategie.md](docs/plan-strategie.md).
