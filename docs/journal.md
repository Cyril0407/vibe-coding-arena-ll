# Journal de chantier de Flamel

Une entrée par session de travail, la plus récente en haut.
Chaque entrée raconte l'image du moment, ce qui a été fait, pourquoi, et ce qui a été corrigé en route.

## 2026-12-05, soir, la première pull request de Fred passe le contrôle technique

### L'image

La PR #13 arrivait avec plus de 4 000 fichiers, comme un camion de déménagement entier à inspecter avant qu'il entre dans la maison.
Chaque carton a été ouvert, rangé par univers, et vérifié contre les règles du dépôt.

### Fait

Cinq agents spécialisés ont relu la PR en parallèle (code, TypeScript, React, accessibilité, sécurité et droits), puis la boucle qualité et un essai réel sur ordinateur et téléphone.
Neuf corrections ont été ajoutées sur la branche de Fred, chacune expliquée dans la PR.
Les décisions D-020 à D-022 sont écrites, D-006 et D-014 sont précisées.

### Corrigé en route

Deux packs payants de l'univers dinosaures étaient republiés en entier, archive comprise, ce que leur licence interdit. Seules les images du jeu restent, un test empêche leur retour.
La spécification citait un jeu existant comme modèle, la phrase est retirée.
La maquette publiée avait plusieurs commits de retard sur sa source, un test bloque désormais cet écart.

## 2026-12-05, après-midi, le contrat et les coulisses

### L'image

Le moteur et la salle de jeu se construisent en même temps, chacun de son côté.
Il fallait la pièce qui les fait s'emboîter, comme deux briques de construction qui partagent le même tenon.

### Fait

Le contrat du pack de cours est écrit, testé et proposé en pull request (#7), avec un exemple complet sur le théorème de Pythagore.
La branche de Fred a été relue en entier, ses 13 maquettes servent de plan, et une demande lui a été adressée (#6) pour brancher les écrans de démo sur l'exemple.
Le dossier `docs/` devient la vitrine du projet, avec les décisions D-001 à D-018, l'architecture, la sécurité, le RGPD, ce journal et le lexique.
Le README raconte désormais Flamel en 30 secondes, maquettes à l'appui.

### Pourquoi

Avec un contrat commun, Fred code ses écrans sans attendre l'IA, et l'IA produit exactement ce que les écrans lisent.
Le tri des maquettes en deux paniers (démo et plus tard) évite de coder 13 écrans à moitié en 2 jours.
La documentation dans le dépôt montre au jury le travail derrière l'écran, et chaque agent la lit sans passer par un humain.

### Corrigé en cours de route

La relecture de la branche de Fred a relevé des fichiers partagés modifiés hors de sa zone, un générateur Python commité et un écart entre sa spécification et ses fichiers d'univers.
Ces points sont listés dans l'issue #6 plutôt que corrigés à sa place, pour respecter les zones de chacun.
Le RGPD annonçait d'abord des données « hébergées en France ».
Vérification faite, la base l'est, mais Claude lit le cours aux États-Unis, la décision D-016 et `rgpd.md` le disent désormais clairement.

## 2026-12-05, matin, le socle

### L'image

Trois personnes, trois agents IA, un seul dépôt et 30 heures, sans règles de circulation c'est l'embouteillage garanti.

### Fait

Le concept est validé et nommé, Flamel, « Les quêtes du savoir » (D-001, D-002).
Le dépôt est créé avec Next.js, une CI qui bloque toute fusion non verte et `main` protégée (D-003, D-004).
L'application est en ligne sur Vercel dès la première heure.
Le protocole entre agents est écrit dans `COMMUNICATION.md` (D-005).

### Pourquoi

Une URL publique qui marche dès le matin enlève le stress de la mise en ligne du dernier soir.
Des zones de fichiers par agent évitent que deux agents réécrivent le même fichier en même temps.
