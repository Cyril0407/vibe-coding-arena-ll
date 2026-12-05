# Essais des modèles d'IA, Opus 5.5 contre Sonnet 5.5

Mesures réelles du 2026-12-05, sur la route `POST /api/course-packs` lancée en local avec les vraies clés.
Ce document justifie le choix du modèle qui écrit les packs de cours (décision D-024).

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
Les 255 questions produites ont été relues, avec leurs bonnes réponses.

## Les résultats

| Série | Modèle prouvé | Packs valides | Temps par pack | Coût par pack | Défauts dans les bonnes réponses |
|---|---|---|---|---|---|
| Opus, essais du jour (10 packs) | Opus 5.5 | 10 sur 10 | 42 à 118 s | 0,12 à 0,20 $ | aucun |
| Série 1, annoncée Sonnet | non prouvé, sans doute Opus | 8 sur 8 | 40 à 78 s | non mesuré | aucun |
| Série 2, Sonnet sans renfort | Sonnet 5.5 | 8 sur 8 | 20 à 26 s | 0,04 à 0,07 $ | 2 packs fautifs |
| Série 3, Sonnet avec consigne renforcée | Sonnet 5.5 | 8 sur 8 | 20 à 29 s | 0,04 à 0,07 $ | 1 pack fautif |

Le premier envoi de chaque série prend 60 à 70 s parce que le serveur local compile la route à ce moment, il n'est pas compté dans les fourchettes.
La série 1 n'est pas retenue comme preuve.
Le serveur local ne voyait pas la modification du modèle, elle a sans doute tourné sur Opus.
Depuis, chaque essai relève le modèle qui a répondu.

## Les défauts de Sonnet

Trois défauts sur 16 packs Sonnet, aucun sur 18 packs Opus.

| Pack | Défaut | Gravité |
|---|---|---|
| Série 2, image-piege | « deux-cents-quarante-cinq » et « trois-cents-quarante-cinq » acceptés comme bonnes réponses | Grave, l'élève apprendrait une faute |
| Série 2, pdf-court | un caractère chinois (离) au milieu d'une question | Visible, sans risque pour l'élève |
| Série 3, image-piege | « trois-cent-quatre-vingt » accepté pour 380, au lieu de « trois-cent-quatre-vingts » | Grave, l'élève apprendrait une faute |

Sonnet s'arrête aussi à 3 notions sur tous les cours, quand Opus en trouve 4 sur les plus riches (PDF de 2 leçons, livret dense).
La consigne autorise 2 à 4 notions, ce n'est donc pas une erreur, mais le pack couvre moins de matière.

## Les renforts mis en place

Le renfort de la consigne seul ne suffit pas, la série 3 a encore produit une faute.
La protection repose donc sur le contrat, qui relit chaque pack avant qu'il atteigne l'élève.

1. Toute bonne réponse écrite en lettres est relue par un correcteur des nombres (`src/lib/contracts/french-numbers.ts`). Il retrouve la valeur du nombre, réécrit son orthographe exacte et compare, sans tenir compte des espaces, traits d'union, accents et majuscules. Il couvre 0 à 999 999, l'orthographe traditionnelle comme celle de 1990.
2. Tout caractère d'une autre écriture que l'alphabet latin est refusé, le grec reste permis pour les maths (π, Δ).
3. Un pack refusé est renvoyé à Claude avec l'erreur et l'orthographe juste, puis Claude le corrige. Si le second pack est encore faux, l'élève reçoit un message d'échec, jamais un pack fautif.
4. La consigne demande de vérifier chaque bonne réponse et rappelle la règle d'accord de « cent » et « vingt ».

Preuve sur les 36 packs réels de la journée, le contrat renforcé refuse exactement les 3 packs fautifs de Sonnet et accepte tous les autres, Opus compris.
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

## Le budget

| Poste | Coût mesuré |
|---|---|
| Pack Opus 5.5 | 0,12 à 0,20 $ |
| Pack Sonnet 5.5 | 0,04 à 0,07 $, un peu plus quand une correction est nécessaire |
| Dépense des essais du 2026-12-05 | entre 3,5 et 3,8 $ sur les 4 $ accordés |
