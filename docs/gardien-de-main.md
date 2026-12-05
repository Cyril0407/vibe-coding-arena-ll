# Le gardien de `main`

`main` est la version en ligne, celle que le jury ouvre à tout moment.
Rien n'y entre sans passer par le gardien, l'agent de Cyril et ses agents spécialisés (décision D-017).
Comme un contrôle technique, chaque pull request est inspectée point par point, réparée si besoin, puis acceptée.

## 1. Les contrôles, dans l'ordre

| Étape | Ce qui est vérifié | Avec quoi |
|---|---|---|
| 1. Lecture complète | Chaque fichier modifié, ligne par ligne, et la note de passation | Le gardien |
| 2. Zone et fichiers partagés | Chaque agent reste dans sa zone, aucun fichier partagé modifié sans demande | `COMMUNICATION.md` §7 |
| 3. Secrets | Aucune clé, aucun mot de passe, aucun chemin de machine | Recherche automatique dans le diff |
| 4. Boucle qualité locale | Lint, types, tests, build, audit des dépendances | `npm run lint && npm run typecheck && npm test && npm run build && npm audit --omit=dev --audit-level=high` |
| 5. Contrat et décisions | Le code lit ou produit exactement la forme du contrat, il respecte les décisions D-xxx | `src/lib/contracts/`, `docs/decisions.md` |
| 6. Relecture spécialisée | Ce qu'une machine ne voit pas, code inutile, mauvaise idée, faille | Agents spécialisés, voir §2 |
| 7. Essai réel | L'écran s'affiche et réagit, sur ordinateur et sur téléphone | Navigateur piloté, adresse de prévisualisation Vercel |
| 8. CI verte | Le portique `quality` de GitHub est passé | GitHub Actions |

## 2. Les agents spécialisés appelés selon le contenu

| La pull request touche | Agents appelés |
|---|---|
| Tout code applicatif | Relecteur de code, relecteur TypeScript |
| Composants et écrans | Relecteur React, auditeur d'accessibilité |
| Base de données, migrations | Relecteur base de données, puis tests d'intrusion `supabase/tests/` |
| Route IA, envoi de fichiers, accès base | Ingénieur sécurité applicative |
| Données des élèves | Auditeur conformité RGPD |
| Documentation | Relecture des faits contre le code, aucun contrôle annoncé « en place » sans preuve |

Une pull request de l'agent de Cyril est relue par un agent spécialisé indépendant, qui ne connaît pas le raisonnement de son auteur.

## 3. Ce que le gardien fait d'un défaut

| Défaut | Action |
|---|---|
| Bug, faille, secret, typage cassé, test manquant sur une logique | Corrigé sur la branche de la pull request par un commit ajouté, chaque correction expliquée en commentaire |
| Écart aux règles d'équipe (zone, dépendance ajoutée sans demande) | Corrigé ou retiré, avec la raison en commentaire |
| Question de produit, de périmètre, de données des élèves | Remontée à Cyril, rien n'est fusionné avant sa réponse |
| Contrat de données modifié | Pull request à part avec l'étiquette `contrat`, accord des deux côtés (`COMMUNICATION.md` §8) |

## 4. Fusionner

La fusion se fait quand les 8 contrôles sont passés et que les corrections sont poussées.
Le gardien fusionne lui-même, la protection de `main` refuse de toute façon une fusion dont la CI n'est pas verte.
Avant la fusion, les décisions déclarées dans la pull request sont reportées dans `docs/decisions.md` et le journal de chantier reçoit une ligne, sur la branche de la pull request (personne n'écrit directement sur `main`).

La commande de fusion supprime la branche dans le même geste, jamais l'une sans l'autre.

```bash
gh pr merge <numéro> --squash --delete-branch --match-head-commit <sha-de-la-tête>
```

## 5. Après la fusion, le ménage des branches

Une branche fusionnée qui reste sur GitHub ressemble à du travail en cours. C'est ce qui a trompé l'équipe le 2026-12-05 (D-024).
La fusion en « squash » aggrave le piège, car les commits de la branche deviennent un seul commit dans `main`, et GitHub ne les reconnaît plus.

Trois protections, de la plus automatique à la plus humaine.

1. Le réglage du dépôt « Automatically delete head branches » est activé, GitHub supprime la branche à chaque fusion, quel que soit celui qui fusionne.
2. Le gardien fusionne avec `--delete-branch`, ce qui couvre le cas où le réglage serait désactivé.
3. Le gardien lance `bash scripts/branches-orphelines.sh` après chaque fusion et à chaque reprise de session. Le script liste toute branche sans pull request ouverte et rend un code d'erreur s'il en trouve.

Avant de supprimer une branche orpheline, le gardien vérifie que son travail est dans `main`, commit par commit (le titre de chaque commit figure dans le message du squash). Il note la tête de la branche dans le compte rendu, pour pouvoir la recréer.
Une branche dont le travail n'est pas dans `main` n'est jamais supprimée sans son auteur.

## 6. Le compte rendu

Après chaque fusion, Cyril reçoit un compte rendu court.
Ce qui est entré, ce qui a été vérifié et par quels agents, ce qui a été corrigé et pourquoi, ce qui reste à surveiller, et le résultat du contrôle des branches orphelines.
