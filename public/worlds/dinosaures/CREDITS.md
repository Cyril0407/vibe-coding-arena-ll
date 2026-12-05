# Dinosaures · Les Hautes Terres

## Direction artistique

Cet univers utilise des sprites et des tuiles de packs d’artistes. Les compositions du camp, des rencontres et de la carte sont assemblées pour Flamel à partir de ces tuiles. Les extractions, les changements de palette et les agrandissements conservent une grille de pixels nette, sans interpolation.

## Artistes et licences

| Éléments intégrés | Artiste et pack | Licence et provenance |
|---|---|---|
| Raptor animé en haute résolution | **2d Dino Character — Velociraptor, pixramen** | [Artiste](https://pixramen.itch.io/2d-dino-character-velociraptor) · [Conditions](vendor/pixramen/License.txt) · [Provenance](vendor/pixramen/source.json) |
| Tyrannosaure animé et icône | **T-Rex Animation Pack, Patrick_Winter** | [Artiste](https://patrick-winter.itch.io/t-rex-animation-pack) · [Conditions](vendor/patrick-winter/License.txt) · [Provenance](vendor/patrick-winter/source.json) |
| Parasaurolophus, Triceratops et Ankylosaurus | **Pixel Dinosaur Sprites by reodesuxz** | [Artiste](https://reodesuxz.itch.io/free-pixel-dinosaur-sprites-32x32) · [Licence](vendor/reodesuxz/License.txt) · [Sélection utilisée](vendor/reodesuxz/source.json) |
| Végétation, camp, sols, personnages et objets | **Ninja Adventure — Pixel-Boy et AAA** | CC0-1.0 · [Pack](https://pixel-boy.itch.io/ninja-adventure-asset-pack) · [Licence](vendor/ninja-adventure/LICENSE.txt) · [Sources du casting](vendor/ninja-adventure/cast-source.json) |
| Tuiles de marais et détails naturels | **swamp_ — Kevin’s Mom’s House / analogStudios_** | CC0-1.0 · [Pack](https://kevins-moms-house.itch.io/swamp) · [Licence](vendor/kevins-moms-house/swamp/License.txt) |
| Petit dinosaure en promenade au camp | **dinosaurs_ — Kevin’s Mom’s House** | CC0-1.0 · [Pack](https://kevins-moms-house.itch.io/dinosaurs) · [Licence](vendor/kevins-moms-house/dinosaurs/License.txt) |

Les licences de pixramen, Patrick_Winter et reodesuxz permettent l’usage dans les jeux personnels et commerciaux. Les sprites sont intégrés aux rencontres de Flamel. Les archives de ces packs ne sont pas proposées comme téléchargements autonomes. Ces licences sont distinctes du CC0 des décors et habitants.

Les pages pixramen, Patrick_Winter, reodesuxz et Kevin’s Mom’s House déclarent « No generative AI was used ». Les fichiers d’origine, les licences et la provenance des éléments utilisés sont conservés selon leurs conditions. Sybille conserve son sprite pixel transverse défini par le registre des personnages de Flamel.

## Reproduction

Depuis la racine du dépôt :

```powershell
node sources/worlds/dinosaures/build-cast.mjs
node sources/worlds/dinosaures/build-scenes.mjs
node sources/worlds/dinosaures/build-enemies.mjs <dossier-du-pack-reodesuxz>
node sources/worlds/dinosaures/build-detailed.mjs
node sources/worlds/dinosaures/build-preview.mjs
node scripts/check-worlds.ts dinosaures
node scripts/build-world-preview.ts
```

Le pack reodesuxz se télécharge auprès de l’artiste ; le script utilise son dossier extrait. Les vignettes du raptor et du tyrannosaure suivent les dimensions du registre ; les combats utilisent directement les cellules originales 128×64 et les animations dessinées par les artistes. Les images sont agrandies au plus proche voisin. Les noms d’espèces suivent les sprites sélectionnés. Les anciennes illustrations SVG sont archivées sous `vendor/legacy-toon/` et ne sont plus affichées.


## Flamel et Sybille · tenues de cet univers

Flamel naturaliste de terrain tient sa fiole et Sybille cartographe d’expédition tient son carnet, en pixel art 16 × 24.

Les deux dessins SVG dans `characters/flamel.svg` et `characters/sybille.svg` sont des créations vectorielles originales réalisées pour l’équipe Flamel avec Codex. Ils conservent l’identité des personnages communs et possèdent leurs propres vêtements et accessoires. Aucun pixel, tracé ni personnage d’un pack tiers ou d’une franchise n’est repris. Aucune licence de diffusion autonome n’est ajoutée à ces créations de l’équipe.
