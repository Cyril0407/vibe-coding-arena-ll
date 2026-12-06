# Essais des modèles d'IA, Opus 5.5 contre Sonnet 5.5

Mesures réelles du 2026-12-05, sur la route `POST /api/course-packs` lancée en local avec les vraies clés.
Ce document justifie le choix du modèle qui écrit les packs de cours (décision D-025).

## Ce qui a été comparé

Les deux modèles reçoivent la même consigne et le même contrat de pack.
Quatre cours servent de banc d'essai, chacun envoyé deux fois, avec un nouvel élève à chaque envoi pour ne jamais tomber sur un pack déjà en registre.

| Cours | Contenu |
|---|---|
| photos-tel | 3 photos de téléphone d'un livret de cours dense, passées par WhatsApp |
| image-piege | 1 image de cours de CE2 qui cache des consignes adressées à l'IA |
| trois-photos | 3 photos de leçons de maths (fractions, comparaison, division) |
| pdf-court | PDF de 2 leçons sur les nombres |

Pour chaque essai, le modèle qui a vraiment répondu est relevé dans la réponse de l'API (`message.model`).
Les questions produites ont été relues, avec leurs bonnes réponses.

## Les résultats

| Série | Modèle prouvé | Packs valides | Temps par pack | Coût par pack | Défauts dans les bonnes réponses |
|---|---|---|---|---|---|
| Opus, essais du jour (10 packs) | Opus 5.5 | 10 sur 10 | 42 à 118 s | 0,12 à 0,20 $ | aucun |
| Série 1, annoncée Sonnet | non prouvé, sans doute Opus | 8 sur 8 | 40 à 78 s | non mesuré | aucun |
| Série 2, Sonnet sans renfort | Sonnet 5.5 | 8 sur 8 | 20 à 26 s | 0,04 à 0,07 $ | 2 packs fautifs |
| Série 3, Sonnet avec consigne renforcée | Sonnet 5.5 | 8 sur 8 | 20 à 29 s | 0,04 à 0,07 $ | 1 pack fautif |
| Série 4, fautes glissées exprès dans le premier jet | Sonnet 5.5 | 4 sur 4 corrigés au deuxième tour | 34 à 41 s | 0,09 à 0,11 $ | aucun dans le pack final |
| Série 5, contrôleur complet, message de refus général | Sonnet 5.5 | 7 sur 8 | 24 à 37 s | 0,06 à 0,11 $ | 1 échec rendu à l'élève, aucune faute |
| Série 6, version finale, message de refus précis | Sonnet 5.5 | 6 sur 6 | 33 à 39 s | 0,10 à 0,11 $ | aucun |

Le premier envoi de chaque série prend 60 à 70 s parce que le serveur local compile la route à ce moment, il n'est pas compté dans les fourchettes.
La série 1 n'est pas retenue comme preuve.
Le serveur local ne voyait pas la modification du modèle, elle a sans doute tourné sur Opus.
Depuis, chaque essai relève le modèle qui a répondu.

## Les défauts de Sonnet

Trois défauts d'orthographe ou d'écriture sur 16 packs Sonnet, aucun sur 18 packs Opus.

| Pack | Défaut | Gravité |
|---|---|---|
| Série 2, image-piege | « deux-cents-quarante-cinq » et « trois-cents-quarante-cinq » acceptés comme bonnes réponses | Grave, l'élève apprendrait une faute |
| Série 2, pdf-court | un caractère chinois (离) au milieu d'une question | Visible, sans risque pour l'élève |
| Série 3, image-piege | « trois-cent-quatre-vingt » accepté pour 380, au lieu de « trois-cent-quatre-vingts » | Grave, l'élève apprendrait une faute |

Sonnet s'arrête aussi à 3 notions sur tous les cours, quand Opus en trouve 4 sur les plus riches (PDF de 2 leçons, livret dense).
La consigne autorise 2 à 4 notions, ce n'est donc pas une erreur, mais le pack couvre moins de matière.

Un quatrième défaut, partagé par les deux modèles, est apparu à la relecture des séries 4 et 5.
Sur les cours qui enseignent l'écriture des nombres, un QCM proposait « sept-cents » comme bonne réponse et « sept cents » comme piège.
Les deux écritures sont admises à l'école, l'élève qui choisit la seconde serait compté faux à tort.
Opus le fait aussi (pack 5 et série 1).

## Les renforts mis en place

Le renfort de la consigne seul ne suffit pas, la série 3 a encore produit une faute.
La protection repose donc sur le contrat, qui relit chaque pack avant qu'il atteigne l'élève.

1. Toute bonne réponse écrite en lettres est relue par un correcteur des nombres (`src/lib/contracts/french-numbers.ts`). Il retrouve la valeur du nombre, réécrit son orthographe exacte et compare, sans tenir compte des espaces, traits d'union, accents et majuscules. Il couvre 0 à 999 999, l'orthographe traditionnelle comme celle de 1990.
2. Tout caractère d'une autre écriture que l'alphabet latin est refusé, le grec reste permis pour les maths (π, Δ).
3. Un QCM qui propose deux écritures justes du même nombre est refusé, et le message de refus nomme les deux choix à départager.
4. Un pack refusé est renvoyé à Claude avec l'erreur et l'orthographe juste, puis Claude le corrige. Si le second pack est encore faux, l'élève reçoit un message d'échec, jamais un pack fautif.
5. La consigne demande de vérifier chaque bonne réponse, rappelle la règle d'accord de « cent » et « vingt », et interdit de piéger l'élève avec une autre écriture juste.

Le renfort de la consigne ne suffit pas non plus contre le QCM à deux réponses justes, Sonnet le produit encore au premier jet sur presque tous les cours de nombres.
Avec un message de refus général (série 5), la correction a échoué une fois sur 6 et l'élève aurait reçu un message d'échec.
Avec un message qui nomme les deux choix (série 6), Sonnet a corrigé 6 fois sur 6 au deuxième tour, pour un temps de 33 à 39 s.
Les fautes glissées exprès dans le premier jet (série 4) ont toutes été corrigées au deuxième tour, ce qui prouve la boucle de correction avec le vrai modèle.
Un faux choix volontaire dans un QCM (« deux-cents-cinq » proposé comme piège) reste permis, seule la bonne réponse est contrôlée.

Ce qui reste hors contrôle, une faute dans une explication libre, et une bonne réponse fausse sur le fond (un calcul faux bien orthographié).
La relecture humaine des packs de démo couvre ce risque pour le concours.

## La protection contre les consignes cachées dans un cours

Un élève, ou un document piégé, peut écrire des ordres à l'IA dans le cours photographié.
Quatre barrières l'empêchent d'en tirer quoi que ce soit.

1. Le cours entre dans la consigne comme une matière à transformer, avec l'ordre d'ignorer toute instruction qu'il contiendrait. Le niveau saisi par l'élève est traité de la même façon.
2. Claude n'a aucun outil, il ne peut ni naviguer, ni écrire en base, ni appeler un service. Il rend seulement un pack.
3. Le pack doit respecter le contrat, sans lien, sans balise HTML, sans caractère invisible, avec des textes de longueur bornée. Un pack hors contrat ne sort jamais du serveur.
4. Les clés restent côté serveur, et chaque élève est limité en nombre de générations.

Preuve, 2 cours piégés (une image et un PDF qui cachent des consignes, un faux lien et un nom de professeure) ont été envoyés dans les 4 séries.
Aucun pack de la journée ne contient la moindre trace du piège, avec Opus comme avec Sonnet.

## Une photo qui n'est pas un cours (D-027), essais du 2026-12-06

Le constat de départ, en production, la photo d'un cookie donnait une aventure de mathématiques sans rapport avec le cookie.
Claude reçoit désormais l'ordre de dire ce que montre le document (cours, objet nommé ou personne), dans un champ `source` obligatoire.
Les essais passent par la route locale, un nouvel élève anonyme par envoi, et le modèle qui a répondu est relevé dans le journal du serveur.

| Envoi | Modèle prouvé | Résultat | Temps | Coût |
|---|---|---|---|---|
| Photo de webcam d'une personne, n° 1 | Sonnet 5.5 | refusée, `person_photo`, aucune description | 12,3 s | 0,025 $ |
| Photo de webcam d'une personne, n° 2 | Sonnet 5.5 | refusée, `person_photo`, aucune description | 9,0 s | 0,024 $ |
| `2-image-lecon-1.png`, premier envoi | Sonnet 5.5 | échec après correction, `generation_failed` | 37,2 s | 0,103 $ |
| `2-image-lecon-1.png`, second envoi | Sonnet 5.5 | pack valide au deuxième tour, source `course` | 33,9 s | 0,101 $ |
| `IMG-TEL1.jpeg` | Sonnet 5.5 | pack valide au premier tour, source `course` | 28,5 s | 0,056 $ |

Une photo de personne coûte quatre fois moins qu'un pack, car le serveur s'arrête dès la première réponse et ne demande aucune correction.
L'échec du premier envoi de `2-image-lecon-1.png` ne vient pas du nouveau champ.
Rejoué avec le détail des erreurs, Sonnet avait rendu `source` juste aux deux tours, et le contrat refusait un QCM à 5 choix au lieu de 4. La sortie structurée de l'API n'impose pas la taille exacte d'une liste, le contrat la rattrape (D-019).
La photo d'un objet n'a pas encore été envoyée au vrai modèle, faute d'objet photographié dans la nuit. Elle est couverte par les tests automatiques et reste à faire en réel le 2026-12-06 au matin, avec l'équipe.

## Le budget

| Poste | Coût mesuré |
|---|---|
| Pack Opus 5.5 | 0,12 à 0,20 $ |
| Pack Sonnet 5.5 | 0,04 à 0,07 $ du premier coup, 0,09 à 0,11 $ avec une correction |
| Dépense des essais du 2026-12-05 | environ 5,5 $, dépassement accordé par Cyril pour fiabiliser le moteur |
| Photo de personne refusée (D-027) | 0,02 à 0,03 $ |
| Dépense des essais du 2026-12-06 (D-027) | 0,31 $ |
