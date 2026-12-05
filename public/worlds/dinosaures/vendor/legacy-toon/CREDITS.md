# Dinosaures · Les Hautes Terres

## Création et provenance

Les 24 illustrations SVG de cet univers sont des créations originales réalisées pour l’équipe Flamel : décors, carte, personnages, animaux, matériel et emblème. Aucun pack externe, sprite existant ou élément de franchise n’est incorporé. Les références scientifiques ci-dessous servent à vérifier les formes anatomiques ; leurs images ne sont ni copiées ni intégrées.

Le QG utilise les trois PNJ de la configuration et **Sybille**, personnage transverse défini par le registre `src/characters/index.ts`. Son illustration commune, `public/characters/sybille.svg`, est intégrée telle quelle à la planche sans être copiée dans cet univers. Le quatrième personnage original, `npc-advisor.svg`, représente Elias Morel, éclaireur complémentaire ; il ne remplace pas Sybille et n’est pas enregistré comme conseillère. Le nom de fichier issu du contrat initial est conservé.

## Références anatomiques

Sources primaires consultées le 5 décembre 2026 : **Natural History Museum, Londres**, fiches du Dino Directory et articles scientifiques de médiation du musée.

| Asset | Référence | Caractères retenus |
|---|---|---|
| `enemy-1.svg` | [Pachycephalosaurus](https://www.nhm.ac.uk/discover/dino-directory/pachycephalosaurus.html) | Bipédie, calotte crânienne bombée, petits nodules crâniens, bec et queue équilibrant le tronc. |
| `enemy-2.svg` | [Edmontosaurus](https://www.nhm.ac.uk/discover/dino-directory/edmontosaurus.html) | Bec large, absence de grande crête osseuse, pattes arrière puissantes et membres antérieurs plus courts ; posture à quatre appuis. |
| `enemy-3.svg` | [Triceratops](https://www.nhm.ac.uk/discover/dino-directory/triceratops.html) | Trois cornes, collerette osseuse, bec et corps massif sur quatre membres. |
| `enemy-4.svg` | [Ankylosaurus](https://www.nhm.ac.uk/discover/dino-directory/ankylosaurus.html), [Les ankylosaures et leur armure](https://www.nhm.ac.uk/discover/ankylosaurs-the-dinosaurs-with-built-in-armour.html) | Corps bas et large, ostéodermes, quatre membres et massue caudale. |
| `boss.svg` | [Tyrannosaurus](https://www.nhm.ac.uk/discover/dino-directory/tyrannosaurus.html), [Mythes et représentations des dinosaures](https://www.nhm.ac.uk/discover/debunking-dinosaur-myths-and-movie-misconceptions.html) | Crâne robuste, bipédie, petits bras à deux doigts, mains orientées l’une vers l’autre, queue portée en équilibre. |

Les silhouettes privilégient ces caractères distinctifs et des corps entiers, lisibles dans les dimensions du contrat. Les couleurs, les motifs de peau, la végétation et la géographie sont des choix d’illustration. L’expédition humaine est une fiction : l’univers habille tout type de cours et ne représente pas une reconstitution documentaire de la vie au Crétacé. Les compositions de combat utilisent les gabarits de sprites du jeu.

## Fichiers et validation

La configuration de référence est `src/worlds/dinosaures.json`. Depuis la racine du dépôt :

```powershell
node scripts/check-worlds.ts dinosaures
node scripts/build-world-preview.ts
```

`preview.html` contient ses styles, ses illustrations et sa loupe. Il s’ouvre directement dans un navigateur sans serveur ni ressource distante ; les liens des noms de fichiers ouvrent les SVG locaux. L’enregistrement dans l’application est produit par l’outil officiel `node scripts/build-world-preview.ts`.
