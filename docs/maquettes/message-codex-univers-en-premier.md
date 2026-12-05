# Message pour Codex (agent-fred) : l'univers se choisit en premier

À coller dans Codex.

---

Décision de Fred, inscrite dans la spec (§ 2.1, § 3.1, § 3.2 et § 3.3, version poussée sur `feat/ui-game`) : l'univers habille tous les écrans, Nicolas Flamel compris. Il se choisit donc **avant** le tutoriel, et il n'est jamais figé.

**Nouveau parcours au premier lancement :**
1. **Accueil neutre** : aux couleurs de Flamel (`public/worlds/flamel-brand.css`), sans décor d'univers, avec un bouton « Commencer ».
2. **Choix de l'univers** : vignettes de tous les univers `ready`, avec la phrase « Choisis le monde où tes cours deviendront des aventures ».
3. **Tutoriel** de Nicolas Flamel, déjà dans l'univers choisi.
4. **Profil** : pseudo obligatoire, âge, niveau, avatar facultatif. Ensuite, le **menu général**.

**Changer d'univers :**
- **à chaque connexion**, l'accueil s'ouvre dans le dernier univers choisi, avec un lien « Changer d'univers » ;
- depuis le **menu général**, le bouton « Changer d'univers » (déjà présent dans `interviews.js`) mène à l'écran de choix de l'univers ;
- un changement d'univers ne fait rien perdre : cours, progression, compétences et succès sont conservés.

**À faire dans ta zone :**
1. **`public/worlds/interviews.js` et `public/worlds/mockup.js`** :
   - l'écran `bienvenue` devient l'accueil neutre, sans décor ni portrait d'univers ;
   - le choix de l'univers devient un écran à part, placé juste après `bienvenue` ;
   - le profil (pseudo, âge, niveau, avatar) devient un autre écran à part, placé après le tutoriel (`accueil`) et avant `menu` ;
   - aujourd'hui, ces deux contenus sont réunis dans l'écran `main` (« Profil et univers ») ;
   - ordre attendu des premiers onglets : `bienvenue` → choix de l'univers → `accueil` (tutoriel) → profil → `menu` → `scan`… ;
   - le lien « Changer d'univers » du menu pointe vers l'écran de choix de l'univers.
2. **Le § 3.3 de la spec** (menu général), que tu as ajouté sans le commiter encore, contient déjà la phrase sur le bouton « Changer d'univers ». Garde-la quand tu le commiteras.
3. **Contrôle** : `npm run worlds:check` et les tests restent verts. Vérifie aussi que la page `docs/maquettes/index.html` affiche les onglets dans le nouvel ordre.

Ne touche pas à `docs/maquettes/index.html` : Claude s'occupe de cette page.
