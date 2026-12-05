# Origine des assets · Les Veilleurs de Saint-Orme

Les images actives de cet univers sont des PNG composés pour Flamel à partir de quatre packs gratuits aux licences conservées ci-dessous. La famille technique `toon` conserve les dimensions déjà gérées par le projet ; la planche utilise `image-rendering: pixelated` pour préserver les pixels des sources.

## Packs utilisés et attribution

| Pack | Auteur | Licence retenue | Fichiers actifs dérivés |
| --- | --- | --- | --- |
| [Ruined Modern City Tileset](https://opengameart.org/content/ruined-modern-city-tileset) | **Viktor Hahn (Viktor.Hahn@web.de)** | [CC BY 4.0](vendor/viktor-hahn-ruins/LICENSE-CC-BY-4.0.txt) | `bg-hub.png`, `bg-zone-1.png` à `bg-zone-4.png`, `map.png`, brique de `icon.png` |
| [LPC Modern Streets](https://opengameart.org/content/lpc-modern-streets) | **Faufilage** | [CC0 1.0](vendor/lpc-modern-streets/LICENSE-CC0-1.0.txt) | Chaussées et fissures des décors et de la carte |
| [8 Directional 2D Point and Click Male Character](https://opengameart.org/content/8-directional-2d-point-and-click-male-character) | **DeMoNiCaTeD** | [CC BY-SA 4.0](vendor/demonicated-helix/LICENSE-CC-BY-SA-4.0.txt), choisie parmi les deux licences proposées | `player-front.png`, `player-back.png`, `npc-guide.png`, `npc-teacher-2.png`, `npc-merchant.png`, `npc-advisor.png` |
| [Zombie Sprites](https://opengameart.org/node/3034) | **Clint Bellanger** | [CC BY 3.0](vendor/bellanger-zombie/LICENSE-CC-BY-3.0.txt) | `enemy-1.png` à `enemy-4.png`, `boss.png`, personnage de `icon.png` |

Les dérivés de personnages Helix sont distribués sous **CC BY-SA 4.0**. Ils modifient les couleurs des vestes et ajoutent des accessoires originaux, en gardant les proportions et les cadres entiers du pack. La pose de dos provient d’une véritable direction arrière.

Les décors modifient la composition et la colorimétrie des sources. Ils utilisent des textures répétables et des fenêtres entières, complétées par du mobilier et du matériel originaux en pixels. Les dérivés du tileset de Viktor Hahn conservent l’attribution et la licence **CC BY 4.0**.

Les sprites de zombie sont extraits de cadres d’animation complets, recadrés sur leur emprise alpha puis redimensionnés au plus proche. Les rougeurs sont désaturées. Chaque rencontre reçoit une pose et du matériel distincts ; le boss ajoute un équipement de confinement complet et deux réservoirs qui modifient sa silhouette. Ces dérivés conservent l’attribution **Clint Bellanger** et la licence **CC BY 3.0**.

Le sprite `enemy-2.png` a été retouché avec l’outil imagegen intégré pour retirer le tablier et le sac rectangulaires qui masquaient sa silhouette. Le résultat conserve un cadre transparent de 128×128, adapté au plus proche. Le prompt de retouche est conservé dans `pack/source.json`.

Les coordonnées des cadres, les recadrages alpha et les transformations réellement utilisés sont disponibles dans [pack/source.json](pack/source.json). Chaque source a également son propre `vendor/<pack>/source.json`. Les fichiers source sont conservés sans modifier leur contenu.

## Compléments originaux

Les six objets dans `items/` sont des dessins originaux réalisés pour l’équipe Flamel : protection, radio, fiche de repérage, insigne, batterie et semences. Leur source SVG est conservée à côté du PNG. Ils sont rendus sur une grille puis agrandis au plus proche. Aucune licence de diffusion supplémentaire n’est attribuée à ces créations de l’équipe.

Le mobilier et les équipements ajoutés aux compositions ne proviennent d’aucune franchise existante. Les ajouts intégrés à un dérivé sous partage à l’identique suivent la licence de ce dérivé.

## Packs déjà présents, non incorporés

Les ressources Kenney locales ont été inspectées. Leurs vues du dessus ou leurs personnages cartoon ne correspondent pas aux proportions retenues ici ; aucun de leurs pixels n’est repris dans les images actives de ce lot. Elles sont conservées sans modification avec leurs licences et leur provenance préexistantes :

- **Top-down Shooter**, Kenney / Kenney Vleugels, **CC0-1.0** : [page officielle](https://kenney.nl/assets/top-down-shooter), [licence](vendor/kenney-top-down-shooter/License.txt), [provenance](vendor/kenney-top-down-shooter/source.json).
- **Toon Characters · Zombie**, Kenney, **CC0-1.0** : [licence](vendor/kenney-toon-zombie/License.txt), [provenance](vendor/kenney-toon-zombie/source.json).


## Flamel et Sybille · tenues de cet univers

Flamel médecin chimiste tient sa fiole et Sybille éclaireuse du refuge tient son carnet d’orientation, en silhouettes adultes sur grille de pixels. La radio reste un accessoire secondaire de Sybille.

Les deux dessins SVG dans `characters/flamel.svg` et `characters/sybille.svg` sont des créations vectorielles originales réalisées pour l’équipe Flamel avec Codex. Ils conservent l’identité des personnages communs et possèdent leurs propres vêtements et accessoires. Aucun pixel, tracé ni personnage d’un pack tiers ou d’une franchise n’est repris. Aucune licence de diffusion autonome n’est ajoutée à ces créations de l’équipe.
