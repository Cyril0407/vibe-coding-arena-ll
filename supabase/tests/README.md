# Tests de la base

Ces deux scripts vérifient les règles d'accès (RLS) sur la vraie base, sans y laisser de trace.
Chacun s'exécute dans un bloc qui s'annule en finissant par une erreur volontaire portant le résultat.

| Script | Ce qu'il prouve | Résultat attendu |
|---|---|---|
| `rls_intrusion.sql` | L'élève B ne lit ni n'écrit rien chez l'élève A (11 tentatives) | `TEST RLS OK, 11 vérifications passées` |
| `rls_controle_positif.sql` | L'élève A voit et utilise bien ses propres données | `CONTRÔLE POSITIF … 2 réponses, maîtrise n1 = 50 pour cent` |

Dernière exécution, 2026-12-05, sur le projet Supabase de Flamel (Paris), les deux résultats attendus obtenus.
Un message commençant par « ÉCHEC » désigne la règle qui a cédé.
