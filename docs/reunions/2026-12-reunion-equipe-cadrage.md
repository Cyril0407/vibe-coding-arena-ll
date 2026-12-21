# Réunion d'équipe de décembre 2026 : cadrer Flamel après l'Arena

Synthèse des échanges vocaux de l'équipe, transcrits et remis le 21 décembre 2026, complétée par trois autres enregistrements le même jour, dont les conseils reçus lors d'une soirée de la part du créateur d'un quiz Dragon Ball.
La conversation écrite de l'équipe, annoncée en pièce jointe, n'a pas été reçue : elle reste à intégrer.
Ce document résume les échanges. **Il ne vaut pas décision produit** : seule la spécification
(`docs/specification/quetes-de-savoir.md`) fait foi, une fois les arbitrages rendus.

## 1. Le constat

Pendant la Vibe Coding Arena II, l'équipe a travaillé en rush total.
Le projet n'a pas été cadré : pas de liste des choses à faire, pas de vraie répartition des tâches, et des informations dispersées dans les messages.
Se réunir plusieurs fois pour se répartir le travail n'est pas pratique non plus.

La base est jugée très solide et déjà bien inventée.
Il reste beaucoup à finir, et l'équipe peut aller vite, à condition de bien faire les choses.

## 2. Le cap

- **Objectif final : publier l'application sur les stores.**
- **Sortie visée : fin janvier ou février 2027.** Le travail reprend progressivement en décembre, par sessions de travail.
- **Moyens : ceux de l'équipe suffisent.** Les abonnements IA et les PC de chacun permettent d'aller jusqu'au bout.
- **Ordre des étapes :**
  1. finaliser l'application ;
  2. la publier et la diffuser ;
  3. observer ses débuts commerciaux ;
  4. ensuite seulement, chercher un soutien en communication et en publicité.
- **Pas de dépendance aux calendriers extérieurs.** Les personnes motivées par le projet sont bienvenues pour la communication ou le financement, mais aucune entité extérieure ne prend la main sur le planning.

## 3. Les chantiers de l'application

1. **Les cours volumineux, le cœur de l'application.**
   - Aujourd'hui, l'application génère de petites aventures : trois dialogues sur trois sujets et quelques questions.
   - Elle sait traiter un cours simple, une photo avec un sujet. Mais trois PNJ, un petit village et quatre monstres ne suffisent pas du tout pour réviser un vrai cours.
   - Le modèle reste à inventer : un gros cours se révise-t-il en **plusieurs aventures**, ou en **une grande aventure qui se sauvegarde** ?
   - La présentation de ces aventures à l'élève est à penser en même temps.
2. **Les univers graphiques.**
   - Certains éléments sont réussis, d'autres non.
   - L'ensemble doit devenir cohérent et d'une qualité homogène.
   - **Combien d'univers au lancement**, pour toucher le plus large public, de l'enfant à l'adulte ? Il en faut un nombre suffisant, avec des univers pour enfants et d'autres réservés aux adultes.
   - **Limite d'âge** sur les univers qui font trop peur, appliquée selon l'âge saisi par l'utilisateur. Comme il peut mentir, il faut un **contrôle parental**.
   - **Chaque univers représente beaucoup de travail**, qui reviendrait en grande partie à Frédéric s'il s'en charge :
     - trouver des packs d'assets, uniquement faits par des artistes ;
     - les organiser pour que tout soit cohérent dans l'univers : villages, aventures, combats ;
     - créer des animations propres à l'univers, par exemple pour une bonne ou une mauvaise réponse.
3. **Les photos libres.**
   - Ce sont des photos qui ne sont pas des cours : n'importe quelle image transformée en aventure.
   - C'est l'un des plus gros effets « waouh » de l'application, y compris pour l'équipe à l'usage. La fonction est jugée importante.
   - Elle pose une vraie question de responsabilité, soulevée par Pierre :
     - Quand l'aventure vient d'un cours ou de notes de l'élève, Flamel ne prend pas position sur la véracité : on aide à réviser ses propres cours.
     - Quand une photo libre devient une aventure, c'est l'application qui injecte des informations. Doivent-elles être vérifiées ? Modérées ?
   - Elles doivent être mieux encadrées : messages d'avertissement et système de modération qui fonctionne bien.
   - **Le risque de bad buzz**, signalé par le créateur d'un quiz Dragon Ball :
     - quelqu'un photographie une image politiquement incorrecte, ou pire ;
     - il obtient un « cours » dessus, puis le montre sur TikTok, YouTube ou X : « regardez ce que fait l'appli Flamel ».
     - Pour un outil éducatif qui veut entrer dans les établissements, l'image de marque serait atteinte, même si la responsabilité juridique est discutable.
   - **Les pistes évoquées :**
     - modération automatique : le modèle IA analyse l'image avant de générer ;
     - s'il détecte que ce n'est pas un cours, il prévient et demande si l'on veut continuer ;
     - blocage immédiat des images explicites ou pornographiques ;
     - éventuellement un système de bannissement.
   - Les images ne sont pas stockées sur les serveurs de Flamel.
   - **Les cas limites existent :** un vrai cours de SVT sur la reproduction ne doit pas être bloqué.
4. **Le profil utilisateur.** Tout est à cadrer :
   - son fonctionnement ;
   - ce qu'il contient ;
   - ce qu'on affiche, et pourquoi.
5. **Les établissements.** Comment ils utilisent l'application et créent les aventures.
6. **L'outillage technique.**
   - Espaces utilisateurs et back-office.
   - Un « cockpit » des API pour suivre les coûts.
   - Une interface de calcul et d'optimisation des coûts et de la consommation de jetons IA.
   - Les comptes gratuits ne doivent pas brûler les jetons de l'équipe : il faut des jetons de base pour des comptes qu'on peut encore payer.
7. **Le site vitrine.** Une carte du monde des établissements abonnés.

## 4. Business et développement commercial

- **Modèle économique : à construire.**
  - Le plan stratégique propose déjà une piste : gratuit pour l'élève avec une limite d'aventures, abonnement famille, licence établissement.
  - Le dossier de pitch propose un prix et un pilote, eux aussi à confirmer.
- **Les cosmétiques**, idée du créateur du quiz Dragon Ball, pour un second temps :
  - un avatar ou un compte personnalisable, avec des accessoires, par exemple des chapeaux ;
  - des cosmétiques gagnés en réussissant des aventures, ou offerts à chaque connexion quotidienne pour donner envie de revenir ;
  - ou achetés, ce qui ferait une source de revenus.
- **Le contenu éducatif payant**, lui aussi pour un second temps :
  - une banque d'aventures préconstruites, à la manière de l'aventure Pythagore ;
  - des cours préconstruits travaillés avec des professeurs.
- **Vendre des univers ?** C'est une piste. Il faut se renseigner pour savoir si c'est possible, et si ce serait mal perçu.
- **Structure juridique à trois : question ouverte.**
  - Soit une structure dédiée à Flamel.
  - Soit un studio sous un autre nom, qui diffuse Flamel et pourra porter d'autres applications plus tard, par exemple issues d'autres Vibe Coding Arena.
- **Financements et subventions.** Ils sont possibles et seraient un plus, mais ils ne conditionnent rien.
- **BGE.**
  - Le contact est réactif, mais leur proposition est à côté des besoins : une formation à la communication sur les réseaux sociaux, avec une prochaine date en avril.
  - Ce rythme est jugé incompatible avec une sortie en janvier ou février.
  - L'équipe estime ne pas avoir besoin de formations, en particulier sur l'IA.
- **Le réseau de Pierre.**
  - Sa structure d'accompagnement (La Ruche) et Nadia, sa formatrice en business plan, connaissent beaucoup de professionnels et sont proches de la French Tech.
  - Pierre prévoit de présenter Flamel à Nadia, qui pourrait recommander deux ou trois personnes.
  - Une incubation reste envisageable si besoin.
- **Les conseils extérieurs.**
  - Utiles seulement s'ils viennent de quelqu'un qui a mené un projet similaire, avec une approche proche du jeu vidéo.
  - Un accompagnement générique noierait le projet dans la masse.
- **Le réseautage.**
  - Il est jugé très efficace.
  - Exemple : un professionnel de l'assurance et du financement, rencontré récemment, s'est enthousiasmé pour le projet et a proposé des contacts pour des prêts.
  - Les personnes soutenues ou testeuses deviennent ensuite les meilleurs ambassadeurs.
- **Témoignages d'établissements.** Ils serviront dans les dossiers de financement et de communication.
- **Vidéos de communication.** L'équipe a déjà tout le système en place pour produire des vidéos de communication efficaces pour les réseaux sociaux. Elle n'a pas besoin de formation extérieure pour cela.

## 5. Le terrain : tests et diffusion dans les écoles

- Un membre de l'équipe a été juré dans un collège.
  - D'autres dates lui sont proposées, et il compte accepter.
  - Le collège s'était intéressé à son jeu de cartes.
  - C'est une porte d'entrée possible pour Flamel.
- Une conseillère d'orientation en collège, dans l'entourage familial, peut être sollicitée.
- Pierre a déjà un pied dans le monde scolaire : il a beaucoup à apporter sur la communication et la diffusion.
- **Familles tests et classes tests.**
  - L'équipe connaît des professeurs et des professionnels de l'éducation.
  - Il faut voir s'ils sont partants, et les convaincre de tester Flamel.
- **Deux approches de diffusion, menées en parallèle :**
  - **par le bas**, défendue par Cyril : convaincre d'abord des professeurs et des petites classes de l'utilité du projet. Ils en parlent ensuite à leur chef d'établissement, qui remonte vers le rectorat, voire l'Éducation nationale.
  - **par le haut** : écrire au ministère de l'Éducation nationale, jugé accessible et réactif si la démarche est bien tournée.
  - Les deux se renforcent :
    - les témoignages de professeurs (« on m'a montré Flamel, je l'utilise ») donnent du poids au dossier envoyé au ministère ;
    - la démarche auprès du ministère montre aux professeurs que l'équipe est sérieuse.
  - Le principe : convaincre d'abord les plus exigeants, ici les professeurs, sur le bénéfice réel pour les élèves.
- **L'international.**
  - Un membre de l'équipe peut présenter Flamel à l'école de son fils en Belgique, dont il connaît bien le directeur.
  - Viser l'international impose des traductions. La spécification prévoit aujourd'hui une interface en français uniquement, sans système de traduction.
  - Il faudra aussi se renseigner sur la fiscalité internationale.

## 6. Méthode de travail

- **Écrire une spécification plus rigoureuse.** L'IA, comme l'équipe, doit connaître le cadre du projet sans qu'on le réexplique à chaque fois. Aujourd'hui, ce cadre est flou.
- **Centraliser les informations dispersées dans les messages.** L'idée : les faire relire par une IA pour en tirer une liste de tâches, et lui demander son avis.
- **Choisir un lieu de communication commun.** WhatsApp a été évoqué.
- **Répartir les rôles :**
  - technique ;
  - communication et marketing ;
  - structure juridique ;
  - financement.

## 7. Ordre du jour annoncé pour la session de travail suivante

1. **Situation actuelle.**
2. **Développement commercial et business**, financements compris, en reprenant ce qui s'est dit à midi.
3. **Technologie :**
   - espaces utilisateurs ;
   - back-office ;
   - cockpit des API et maîtrise des coûts ;
   - carte du monde des établissements.
4. **Marketing et acquisition :** qui aller voir, comment, et sur quels canaux diffuser au maximum.
5. **Plan d'action.**

## 8. Questions ouvertes à trancher

- Le modèle économique : gratuit, famille, établissement, et les prix.
- La structure : dédiée à Flamel, ou un studio aux applications multiples.
- La révision d'un cours volumineux : plusieurs aventures, ou une grande aventure sauvegardée, et leur présentation.
- Le nombre d'univers au lancement et leur répartition entre enfants et adultes.
- Les limites d'âge des univers et le contrôle parental.
- La vente d'univers : possible, et bien perçue ?
- Les règles de modération et d'avertissement des photos libres, et la vérification des informations qu'elles injectent.
- La modération automatique : ce qui est bloqué, ce qui déclenche un avertissement, le bannissement, et les cas limites (SVT).
- Les cosmétiques et le contenu préconstruit : gratuits, gagnés ou payants, et à quel moment après le lancement.
- Les familles et les classes tests : qui, combien, et à quel moment avant la sortie.
- L'international : quels pays, quelles langues, et à quel moment ; la fiscalité qui en découle.
- Le contenu et l'affichage du profil utilisateur.
- Le parcours des établissements : création et suivi des aventures.
- Les plafonds de consommation IA par type de compte.
- La répartition des rôles et le lieu de communication de l'équipe.

## 9. Prochaines actions proposées

- Intégrer la conversation écrite de l'équipe à cette synthèse.
- Écrire la roadmap, prévue dans la spécification (§ 0) mais pas encore rédigée, à partir des chantiers du § 3, avec un jalon de sortie sur les stores.
- Trancher les questions du § 8, puis les reporter dans la spécification.
- Pierre : présenter Flamel à Nadia et à son réseau.
- Accepter les dates de jury en collège et sonder la conseillère d'orientation.
- Recenser les financements accessibles, sans en faire un préalable.
- Sonder les professeurs et les familles de l'entourage pour former des groupes de test.
- Préparer un courrier au ministère de l'Éducation nationale, appuyé par les premiers témoignages.

## 10. L'équipe et la proposition de répartition des rôles

### Les présentations

- **Frédéric, game designer.** Pendant le hackathon, il s'est concentré sur :
  - la boucle de jeu, le game design et le gameplay ;
  - le rendu visuel et cosmétique, les univers ;
  - l'interface.

  Il a aussi mis en place un process de production vidéo qui fonctionne bien pour Slash Arena.
- **Cyril, architecture IA et technique (back).**
  - Il a créé le serveur et les bases de données, et rattaché le moteur IA à l'application.
  - Il a une bonne connaissance du business et un réseau qu'il fait beaucoup jouer.
- **Pierre, développement commercial et business.**
  - Il a été conseiller en insertion professionnelle en mission locale pendant près de deux ans.
  - Cette année, il fait beaucoup de réseautage et apprend le business plan et l'entrepreneuriat.
  - Il a des contacts dans des lycées et des collèges, ainsi que du matériel informatique et vidéo.
  - Il a pitché l'application devant les jurys, et il est très à l'aise en public.

### La proposition de répartition jusqu'à la V1

Il s'agit d'une première proposition, à discuter et à ajuster par l'équipe.

**Le principe :**
- une seule personne responsable par chantier, qui décide et livre ; les autres l'aident ;
- deux gardiens des documents : Frédéric pour la spécification produit, Cyril pour son bloc technique.

**Frédéric : le produit et le jeu.**
- La spécification V1 et la roadmap : il tient la plume, les arbitrages se font à trois.
- Le modèle des gros cours, côté jeu : chapitres, aventures, progression, et leur présentation à l'élève.
- Les univers de la V1 : choix, packs d'artistes, cohérence, animations.
- L'interface : profil, écrans, parcours, et le ton des photos libres (avertissements, « inspiré de ton image »).
- En appui de Pierre : les visuels de communication, avec le process vidéo déjà rodé.
- **Point d'attention :** c'est la plus grosse charge, d'où l'intérêt de limiter le nombre d'univers au lancement.

**Cyril : la technique et l'IA.**
- La génération des gros cours, côté IA : découpage du cours, sauvegarde.
- La modération automatique : analyse d'image, blocages, avertissements.
- Les coûts : plafond de jetons par compte et cockpit des coûts.
- Les comptes : espaces utilisateurs, âge, consentement parental, RGPD.
- L'empaquetage pour les stores et les comptes développeur, à lancer tout de suite.
- En appui : le réseau des financeurs et des professionnels.

**Pierre : le terrain, le business et la communication.**
- Les familles et les classes tests : recrutement, suivi, témoignages.
- La diffusion dans les écoles : professeurs, chefs d'établissement, courrier au ministère.
- Le business : modèle économique et prix (à arbitrer à trois), business plan, dossiers de financement avec La Ruche et Nadia.
- La communication : vidéos pour les réseaux sociaux, fiches des stores, pitchs en public.

**À trois :**
- les arbitrages de fond, les prix et la structure juridique ;
- les tests avant la sortie ;
- la structure juridique : Cyril et Pierre défrichent, la décision se prend à trois avant fin janvier.

### Le calendrier par personne

| Période | Frédéric | Cyril | Pierre |
|---|---|---|---|
| Fin décembre | Spécification V1 et roadmap, choix des univers | Lancer l'empaquetage mobile et les comptes développeur | Recruter les testeurs, préparer le courrier au ministère |
| Début janvier | Écrans des chapitres et du profil | Génération en chapitres, sauvegarde | Premiers contacts avec les écoles, business plan |
| Mi-janvier | Univers et animations | Modération, plafonds, cockpit, consentement | Dossiers de financement, modèle économique |
| Fin janvier | Finitions des univers | Corrections issues des tests | Tests en classes et en familles, témoignages |
| Début février | Visuels des fiches stores | Publication sur les stores | Vidéos de lancement, relance du ministère |
