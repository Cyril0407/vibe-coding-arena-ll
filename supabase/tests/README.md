# Tests de la base

Ces deux scripts vérifient les règles d'accès (RLS) sur la vraie base, sans y laisser de trace.
Chacun s'exécute dans un bloc qui s'annule en finissant par une erreur volontaire portant le résultat.

| Script | Ce qu'il prouve | Résultat attendu |
|---|---|---|
| `rls_intrusion.sql` | L'élève B ne lit ni n'écrit rien chez l'élève A, personne ne forge son XP, le serveur lui-même ne peut pas mêler deux élèves (14 tentatives) | `TEST RLS OK, 14 vérifications passées` |
| `rls_controle_positif.sql` | L'élève A voit et utilise bien ses propres données | `CONTRÔLE POSITIF … finit en won, lit 2 réponses, maîtrise n1 = 50 pour cent` |

Dernière exécution, 2026-12-05 après la migration `durcissement_droits`, sur le projet Supabase de Flamel (Paris), les deux résultats attendus obtenus.
Un message commençant par « ÉCHEC » désigne la règle qui a cédé.

## Progression des aventures

Après la migration `20261206001000_progression_aventures.sql`, lancer `progression_aventures.sql` avec le rôle administrateur du projet.
Le script vérifie les conflits de versions, le renvoi d'une sauvegarde sans double crédit d'XP, le journal immuable, l'isolation des élèves et l'accès serveur seul au RPC.
Il termine par `ROLLBACK` : aucune donnée de test n'est conservée. Le résultat attendu est le message `PROGRESSION OK`.
Ce nouveau script n'a pas encore été exécuté sur la base de Flamel.
