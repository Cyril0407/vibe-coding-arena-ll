# Protection des données des élèves (RGPD)

Flamel s'adresse à des élèves, souvent mineurs.
Le principe directeur est de collecter le moins possible, et de garder seulement ce qui sert à apprendre.
Ce document décrit le cadre du prototype de concours, et ce qu'il faudra compléter avant une vraie mise en service.

## Ce que Flamel garde

| Donnée | Pourquoi | Combien de temps |
|---|---|---|
| Pseudonyme, âge, niveau scolaire | Adapter le ton et la difficulté des questions | Jusqu'à l'effacement du compte |
| XP | Faire progresser le joueur | Jusqu'à l'effacement du compte |
| Pack de cours généré | Rejouer le cours sans nouvel appel à l'IA | Jusqu'à l'effacement du compte |
| Journal des réponses (question, notion, juste ou faux, date) | Calculer la maîtrise de chaque notion et dire à l'élève quoi réviser | Jusqu'à l'effacement du compte |

## Ce que Flamel ne garde pas

Ni nom, ni e-mail, ni mot de passe, ni date de naissance, l'élève se connecte de façon anonyme.
Ni la photo ou le PDF du cours, qui seront effacés dès que le pack est généré.
Ni adresse précise, ni contact des parents, ni traceur publicitaire.

## Où vont les données

| Service | Rôle | Lieu |
|---|---|---|
| Supabase | Base de données et comptes anonymes | Région Paris (`eu-west-3`) |
| Vercel | Hébergement de l'application | Fonctions serveur à régler sur Paris (`cdg1`) |
| Anthropic (Claude) | Lecture du cours et écriture du pack | États-Unis |

Le cours transite par Anthropic le temps de la génération.
Anthropic propose aujourd'hui un traitement aux États-Unis ou mondial, pas en Europe.
C'est un transfert hors de l'Union européenne, à couvrir par l'accord de traitement des données d'Anthropic et ses clauses contractuelles types avant une vraie mise en service.
Pour le concours, les cours envoyés sont des supports scolaires, sans donnée personnelle attendue, et l'écran d'envoi le rappelle.
La durée de conservation chez Anthropic suit sa [politique de conservation des données commerciales](https://privacy.claude.com/en/articles/7996866-how-long-do-you-store-my-organization-s-data).

## Les droits de l'élève

L'élève pourra effacer son compte et toutes ses données en un clic, depuis son profil (la base efface déjà tout en cascade avec le compte).
Comme il n'y a ni nom ni e-mail, il n'existe aucun autre moyen de le retrouver, ce qui protège aussi sa vie privée.

## Les mineurs

En France, un mineur de moins de 15 ans a besoin de l'accord de ses parents pour un service en ligne qui traite ses données sur la base du consentement.
Pour une vraie mise en service, deux chemins existent, passer par l'établissement scolaire (le professeur crée la classe, l'école est responsable du traitement) ou demander l'accord parental.
Le prototype de concours ne collecte pas de donnée identifiante, ce qui limite le risque pendant la démo.

## Avant une vraie mise en service

1. Mentions d'information lisibles par un enfant, sur l'écran d'accueil.
2. Registre des traitements et analyse d'impact (AIPD), recommandée pour des données d'élèves mineurs.
3. Accord de traitement signé avec chaque sous-traitant (Supabase, Vercel, Anthropic).
4. Choix du chemin pour les moins de 15 ans, établissement ou accord parental.
5. Durée de conservation par défaut pour un compte inactif, par exemple effacement après un an sans connexion.
