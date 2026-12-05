// Fichier généré, ne pas modifier.
// Sources : src/worlds/*.json, src/worlds/characters.ts ; node scripts/build-world-preview.ts
(() => {
  globalThis.FLAMEL_ASSET_BASE = new URL("./", document.currentScript.src).href;
  globalThis.FLAMEL_CHARACTERS = {
  "flamel": {
    "id": "flamel",
    "name": "Nicolas Flamel",
    "role": "Alchimiste · tutoriel",
    "sprites": {
      "toon": {
        "sprite": "/characters/flamel.svg",
        "width": 190,
        "height": 190
      },
      "pixel": {
        "sprite": "/characters/flamel-pixel.svg",
        "width": 16,
        "height": 24
      }
    },
    "worldSprites": {
      "dinosaures": {
        "sprite": "/worlds/dinosaures/characters/flamel.svg",
        "width": 16,
        "height": 24
      },
      "espace": {
        "sprite": "/worlds/espace/characters/flamel.svg",
        "width": 64,
        "height": 64
      },
      "fantasy-pixel": {
        "sprite": "/worlds/fantasy-pixel/characters/flamel.svg",
        "width": 16,
        "height": 24
      },
      "fantasy-toon": {
        "sprite": "/worlds/fantasy-toon/characters/flamel.svg",
        "width": 64,
        "height": 64
      },
      "hantee": {
        "sprite": "/worlds/hantee/characters/flamel.svg",
        "width": 64,
        "height": 64
      },
      "licorne": {
        "sprite": "/worlds/licorne/characters/flamel.svg",
        "width": 64,
        "height": 64
      },
      "pirate": {
        "sprite": "/worlds/pirate/characters/flamel.svg",
        "width": 64,
        "height": 64
      },
      "post-apo": {
        "sprite": "/worlds/post-apo/characters/flamel.svg",
        "width": 64,
        "height": 64
      },
      "zombies": {
        "sprite": "/worlds/zombies/characters/flamel.svg",
        "width": 64,
        "height": 64
      }
    }
  },
  "sybille": {
    "id": "sybille",
    "name": "Sybille",
    "role": "Conseillère d’orientation",
    "sprites": {
      "toon": {
        "sprite": "/characters/sybille.svg",
        "width": 64,
        "height": 64
      },
      "pixel": {
        "sprite": "/characters/sybille-pixel.svg",
        "width": 16,
        "height": 24
      }
    },
    "worldSprites": {
      "dinosaures": {
        "sprite": "/worlds/dinosaures/characters/sybille.svg",
        "width": 16,
        "height": 24
      },
      "espace": {
        "sprite": "/worlds/espace/characters/sybille.svg",
        "width": 64,
        "height": 64
      },
      "fantasy-pixel": {
        "sprite": "/worlds/fantasy-pixel/characters/sybille.svg",
        "width": 16,
        "height": 24
      },
      "fantasy-toon": {
        "sprite": "/worlds/fantasy-toon/characters/sybille.svg",
        "width": 64,
        "height": 64
      },
      "hantee": {
        "sprite": "/worlds/hantee/characters/sybille.svg",
        "width": 64,
        "height": 64
      },
      "licorne": {
        "sprite": "/worlds/licorne/characters/sybille.svg",
        "width": 64,
        "height": 64
      },
      "pirate": {
        "sprite": "/worlds/pirate/characters/sybille.svg",
        "width": 64,
        "height": 64
      },
      "post-apo": {
        "sprite": "/worlds/post-apo/characters/sybille.svg",
        "width": 64,
        "height": 64
      },
      "zombies": {
        "sprite": "/worlds/zombies/characters/sybille.svg",
        "width": 64,
        "height": 64
      }
    }
  }
};
  const includeDrafts = new URLSearchParams(location.search).get("drafts") === "1";
  globalThis.FLAMEL_WORLDS = [
  {
    "id": "dinosaures",
    "status": "ready",
    "name": "Dinosaures · Les Hautes Terres",
    "style": "pixel",
    "layout": {
      "hub": [
        [
          27,
          48
        ],
        [
          72,
          48
        ],
        [
          25,
          74
        ],
        [
          74,
          74
        ]
      ],
      "player": [
        49,
        87
      ],
      "nodes": [
        [
          21,
          103
        ],
        [
          65,
          82
        ],
        [
          26,
          61
        ],
        [
          64,
          43
        ],
        [
          44,
          18
        ]
      ],
      "mapOffset": 1,
      "sprite": [
        16,
        24
      ],
      "scale": 4,
      "hubSize": [
        98,
        98
      ]
    },
    "description": "Un camp d’expédition au cœur des fougères et des marais, peuplé de dinosaures en pixel art. Chaque piste est une nouvelle occasion d’observer et de comprendre.",
    "palette": {
      "bg": "#111E20",
      "accent": "#F0C477",
      "panel": "#182C30",
      "ink": "#F4E9C3"
    },
    "ui": {
      "--ui-bg": "#182C30",
      "--ui-ink": "#F4E9C3",
      "--ui-accent": "#F0C477",
      "--ui-font-display": "'Pixelify Sans', monospace",
      "--ui-font-body": "'Atkinson Hyperlegible Next', system-ui, sans-serif",
      "--ui-motion": "steps(6)",
      "--ui-frame": "url(ui/frame.svg) 3 repeat",
      "background": "#111E20",
      "surface": "#182C30",
      "elevated": "#233E41",
      "ink": "#F4E9C3",
      "muted": "#A9BDAC",
      "accent": "#F0C477",
      "accentInk": "#1D271F",
      "border": "#9AAB79",
      "success": "#8FC58C",
      "danger": "#DF8F6E",
      "radius": "0px",
      "borderWidth": "3px",
      "fontFamily": "'Atkinson Hyperlegible Next', system-ui, sans-serif",
      "frame": "ui/frame.svg"
    },
    "vocab": {
      "hub": "Le camp des Hautes Terres",
      "hp": "Endurance",
      "damage": "Élan",
      "currency": "Crédits d’expédition",
      "boss": "Le grand prédateur",
      "adventureStart": "Ouvrir la piste"
    },
    "hub": "bg-hub.png",
    "map": "map.png",
    "icon": "icon.png",
    "player": {
      "front": "player-front.png",
      "back": "player-back.png"
    },
    "npcs": [
      {
        "role": "guide",
        "name": "Dr Aïcha Sorel, cheffe d’expédition",
        "sprite": "npc-guide.png",
        "color": "#668979"
      },
      {
        "role": "teacher-2",
        "name": "Malik Varenne, chercheur de terrain",
        "sprite": "npc-teacher-2.png",
        "color": "#A99D70"
      },
      {
        "role": "merchant",
        "name": "Jeanne Roussel, intendante",
        "sprite": "npc-merchant.png",
        "color": "#B87955"
      }
    ],
    "zones": [
      {
        "name": "La forêt primitive",
        "bg": "bg-zone-1.png",
        "enemy": "enemy-1.png",
        "enemyName": "Raptor des sous-bois"
      },
      {
        "name": "Les marais de brume",
        "bg": "bg-zone-2.png",
        "enemy": "enemy-2.png",
        "enemyName": "Parasaurolophus des berges"
      },
      {
        "name": "Le canyon des strates",
        "bg": "bg-zone-3.png",
        "enemy": "enemy-3.png",
        "enemyName": "Triceratops du canyon"
      },
      {
        "name": "Le territoire du grand prédateur",
        "bg": "bg-zone-4.png",
        "enemy": "enemy-4.png",
        "enemyName": "Ankylosaurus du plateau"
      }
    ],
    "boss": {
      "name": "Tyrannosaurus, le grand prédateur",
      "sprite": "boss.png",
      "bg": "bg-zone-4.png"
    },
    "items": {
      "shield": {
        "name": "Trousse de terrain",
        "sprite": "items/shield.png",
        "description": "Après une mauvaise réponse, préserve votre endurance. Une erreur fait aussi partie du chemin."
      },
      "hint": {
        "name": "Carnet d’observation",
        "sprite": "items/hint.png",
        "description": "Révèle l’indice de la question pour vous aider à reprendre le fil."
      },
      "fiftyFifty": {
        "name": "Carte de repérage",
        "sprite": "items/fifty-fifty.png",
        "description": "Écarte la moitié des mauvais choix d’un QCM pour clarifier la piste."
      },
      "relics": [
        {
          "name": "Échantillon de strate",
          "sprite": "items/relic-1.png",
          "description": "Une trace ancienne, souvenir de votre persévérance."
        },
        {
          "name": "Ambre des fougères",
          "sprite": "items/relic-2.png",
          "description": "Un fragment de lumière qui célèbre votre curiosité."
        },
        {
          "name": "Trophée des horizons",
          "sprite": "items/relic-3.png",
          "description": "L’emblème d’une expédition qui avance en reliant ses découvertes."
        }
      ]
    },
    "music": {
      "hub": null,
      "battle": null,
      "victory": null
    },
    "pixelPalette": [
      "#111E20",
      "#182C30",
      "#233E41",
      "#F4E9C3",
      "#A9BDAC",
      "#F0C477",
      "#1D271F",
      "#9AAB79",
      "#8FC58C",
      "#DF8F6E",
      "#285246",
      "#45704B",
      "#6B914E",
      "#9FAD68",
      "#4C493A",
      "#805D40",
      "#B47B4B",
      "#D49A60",
      "#E9BE77",
      "#F6DDA0",
      "#375F6B",
      "#57858A",
      "#263A35",
      "#5D4538"
    ],
    "assetPack": {
      "name": "Ninja Adventure · décors et habitants",
      "author": "Pixel-Boy et AAA",
      "license": "CC0-1.0",
      "source": "https://pixel-boy.itch.io/ninja-adventure-asset-pack",
      "licenseFile": "vendor/ninja-adventure/LICENSE.txt"
    },
    "tiles": "tiles.png"
  },
  {
    "id": "espace",
    "status": "ready",
    "name": "La Brigade des Étoiles",
    "style": "toon",
    "layout": {
      "hub": [
        [
          112,
          226
        ],
        [
          278,
          226
        ],
        [
          112,
          306
        ],
        [
          278,
          306
        ]
      ],
      "player": [
        195,
        335
      ],
      "nodes": [
        [
          91,
          411
        ],
        [
          247,
          337
        ],
        [
          111,
          260
        ],
        [
          238,
          175
        ],
        [
          181,
          80
        ]
      ],
      "mapOffset": 0,
      "sprite": [
        64,
        64
      ],
      "scale": 1,
      "hubSize": [
        390,
        390
      ]
    },
    "description": "Aux commandes du Petit-Orbite, révise tes notions pour tirer au laser, protéger ton bouclier et défier les vaisseaux de la galaxie.",
    "palette": {
      "bg": "#182847",
      "accent": "#80D9D4",
      "panel": "#FFF3D6",
      "ink": "#2E2A3A"
    },
    "ui": {
      "--ui-bg": "#101C32",
      "--ui-ink": "#EFF8FB",
      "--ui-accent": "#80D9D4",
      "--ui-font-display": "'Nunito', 'Trebuchet MS', sans-serif",
      "--ui-font-body": "'Nunito', 'Trebuchet MS', sans-serif",
      "--ui-motion": "cubic-bezier(.2,.7,.3,1)",
      "--ui-border": "2px solid #6096B0",
      "background": "#101C32",
      "surface": "#182847",
      "elevated": "#24395B",
      "ink": "#EFF8FB",
      "muted": "#B6CBDD",
      "accent": "#80D9D4",
      "accentInk": "#10243D",
      "border": "#6096B0",
      "success": "#9EE5BC",
      "danger": "#FFA4AA",
      "radius": "10px",
      "borderWidth": "2px",
      "fontFamily": "'Nunito', 'Trebuchet MS', sans-serif",
      "frame": null
    },
    "vocab": {
      "hub": "Le salon du Petit-Orbite",
      "hp": "Bouclier",
      "damage": "Tir laser",
      "currency": "Poussières d’étoile",
      "boss": "Le croiseur Grand-Bougon",
      "adventureStart": "Décoller vers les notions"
    },
    "hub": "bg-hub.svg",
    "map": "map.svg",
    "icon": "icon.svg",
    "player": {
      "front": "player-front.svg",
      "back": "player-back.svg"
    },
    "npcs": [
      {
        "role": "guide",
        "name": "Commandant Orbite",
        "sprite": "npc-guide.svg",
        "color": "#79AEE3"
      },
      {
        "role": "teacher-2",
        "name": "Docteure Pousse-Nébuleuse",
        "sprite": "npc-teacher-2.svg",
        "color": "#80D9D4"
      },
      {
        "role": "merchant",
        "name": "Boulon Troc-Éclair",
        "sprite": "npc-merchant.svg",
        "color": "#E6A676"
      }
    ],
    "zones": [
      {
        "name": "L’orbite des Grandes Questions",
        "bg": "bg-zone-1.svg",
        "enemy": "enemy-1.svg",
        "enemyName": "Bip, l’intercepteur distrait"
      },
      {
        "name": "La ceinture des Cailloux Rieurs",
        "bg": "bg-zone-2.svg",
        "enemy": "enemy-2.svg",
        "enemyName": "Oups, la soucoupe curieuse"
      },
      {
        "name": "L’orbite de la lune Givrée",
        "bg": "bg-zone-3.svg",
        "enemy": "enemy-3.svg",
        "enemyName": "La frégate Bric-à-Brac"
      },
      {
        "name": "Le secteur des Longs Détours",
        "bg": "bg-zone-4.svg",
        "enemy": "enemy-4.svg",
        "enemyName": "Le chasseur Ronchon"
      }
    ],
    "boss": {
      "name": "Le croiseur Grand-Bougon",
      "sprite": "boss.svg",
      "bg": "bg-zone-4.svg"
    },
    "items": {
      "shield": {
        "name": "Bulle de secours",
        "sprite": "items/shield.svg",
        "description": "Pour garder son calme même quand ça secoue dans les étoiles."
      },
      "hint": {
        "name": "Radar à idées",
        "sprite": "items/hint.svg",
        "description": "Il repère une piste, même derrière un gros nuage de questions."
      },
      "fiftyFifty": {
        "name": "Balise à deux voies",
        "sprite": "items/fifty-fifty.svg",
        "description": "Deux signaux bien distincts pour éclaircir le trajet."
      },
      "relics": [
        {
          "name": "Éclat de Lune",
          "sprite": "items/relic-1.svg",
          "description": "Un petit morceau de ciel pour les grandes curiosités."
        },
        {
          "name": "Boussole orbitale",
          "sprite": "items/relic-2.svg",
          "description": "Elle indique toujours la direction d’une nouvelle découverte."
        },
        {
          "name": "Flocon de cristal",
          "sprite": "items/relic-3.svg",
          "description": "La lune Givrée applaudit à sa façon : avec un peu de fraîcheur."
        }
      ]
    },
    "music": {
      "hub": null,
      "battle": null,
      "victory": null
    }
  },
  {
    "id": "fantasy-pixel",
    "status": "ready",
    "name": "Les Marches d'Ambre",
    "style": "pixel",
    "layout": {
      "hub": [
        [
          30,
          58
        ],
        [
          67,
          58
        ],
        [
          30,
          78
        ],
        [
          67,
          78
        ]
      ],
      "player": [
        49,
        87
      ],
      "nodes": [
        [
          43,
          104
        ],
        [
          22,
          81
        ],
        [
          63,
          62
        ],
        [
          25,
          41
        ],
        [
          49,
          18
        ]
      ],
      "mapOffset": 1,
      "sprite": [
        16,
        24
      ],
      "scale": 4,
      "hubSize": [
        98,
        98
      ]
    },
    "description": "Une aventure rétro habillée avec les personnages, monstres et tuiles du pack libre Ninja Adventure.",
    "assetPack": {
      "name": "Ninja Adventure",
      "author": "Pixel-Boy et AAA",
      "license": "CC0-1.0",
      "source": "https://pixel-boy.itch.io/ninja-adventure-asset-pack",
      "licenseFile": "vendor/ninja-adventure/LICENSE.txt"
    },
    "palette": {
      "bg": "#3A7050",
      "accent": "#7757A6",
      "panel": "#252744",
      "ink": "#FFFADE"
    },
    "ui": {
      "--ui-bg": "linear-gradient(#262B78, #141742)",
      "--ui-ink": "#F1EBD3",
      "--ui-accent": "#FFD866",
      "--ui-font-display": "'Jersey 10'",
      "--ui-font-body": "'DotGothic16'",
      "--ui-motion": "steps(6)",
      "--ui-frame": "url(ui/frame.svg) 3 repeat",
      "background": "#141742",
      "surface": "#262B78",
      "elevated": "#303680",
      "ink": "#F1EBD3",
      "muted": "#DDE1D6",
      "accent": "#FFD866",
      "accentInk": "#141742",
      "border": "#9DA4B9",
      "success": "#A1C878",
      "danger": "#F0A0A3",
      "radius": "0px",
      "borderWidth": "4px",
      "fontFamily": "'DotGothic16', monospace",
      "frame": "ui/frame.svg"
    },
    "pixelPalette": [
      "#151627",
      "#252744",
      "#3F4366",
      "#686C89",
      "#9DA4B9",
      "#DDE1D6",
      "#FFFADE",
      "#1F473E",
      "#3A7050",
      "#6BA660",
      "#A1C878",
      "#6B3D38",
      "#AB6A43",
      "#E6AE6D",
      "#F5D6A0",
      "#49346B",
      "#7757A6",
      "#B994CE",
      "#234D7A",
      "#3E7FA6",
      "#74BCC5",
      "#F6CE68",
      "#CE5B60",
      "#7D3449"
    ],
    "vocab": {
      "hub": "L'auberge du Départ",
      "hp": "Cœurs",
      "damage": "Coup d'éclat",
      "currency": "Écus",
      "boss": "Le dragon Bibliogriffe",
      "adventureStart": "Emprunter le vieux chemin"
    },
    "hub": "pack/bg-hub.png",
    "map": "pack/map.png",
    "icon": "pack/icon.png",
    "tiles": "pack/tiles.png",
    "player": {
      "front": "pack/player-front.png",
      "back": "pack/player-back.png"
    },
    "npcs": [
      {
        "role": "guide",
        "name": "Orin le Veilleur",
        "sprite": "pack/npc-guide.png",
        "color": "#7757A6"
      },
      {
        "role": "teacher-2",
        "name": "Ada des Archives",
        "sprite": "pack/npc-teacher-2.png",
        "color": "#3E7FA6"
      },
      {
        "role": "merchant",
        "name": "Milo, sac à astuces",
        "sprite": "pack/npc-merchant.png",
        "color": "#3A7050"
      }
    ],
    "zones": [
      {
        "name": "La plaine des Hautes Herbes",
        "bg": "pack/bg-zone-1.png",
        "enemy": "pack/enemy-1.png",
        "enemyName": "Slime à ressort"
      },
      {
        "name": "Le donjon des Murmures",
        "bg": "pack/bg-zone-2.png",
        "enemy": "pack/enemy-2.png",
        "enemyName": "Squelette tête en l'air"
      },
      {
        "name": "Les pics d'Ambre",
        "bg": "pack/bg-zone-3.png",
        "enemy": "pack/enemy-3.png",
        "enemyName": "La bête des sommets"
      },
      {
        "name": "Le repaire de Bibliogriffe",
        "bg": "pack/bg-zone-4.png",
        "enemy": "pack/enemy-4.png",
        "enemyName": "Chevalier des remparts"
      }
    ],
    "boss": {
      "name": "Le dragon Bibliogriffe",
      "sprite": "pack/boss.png",
      "bg": "pack/bg-zone-4.png"
    },
    "items": {
      "shield": {
        "name": "Écu d'Ambre",
        "sprite": "pack/items/shield.png",
        "description": "Un écu pour reprendre ses esprits."
      },
      "hint": {
        "name": "Grimoire des Échos",
        "sprite": "pack/items/hint.png",
        "description": "Il murmure une piste, jamais la réponse."
      },
      "fiftyFifty": {
        "name": "Pièce à deux faces",
        "sprite": "pack/items/fifty-fifty.png",
        "description": "Une pièce magique pour éclaircir les choix."
      },
      "relics": [
        {
          "name": "Clé d'or",
          "sprite": "pack/items/relic-1.png",
          "description": "Pour ouvrir la porte de la prochaine énigme."
        },
        {
          "name": "Coupe du Voyageur",
          "sprite": "pack/items/relic-2.png",
          "description": "Une petite victoire à garder près du cœur."
        },
        {
          "name": "Cristal violet",
          "sprite": "pack/items/relic-3.png",
          "description": "Bibliogriffe vous confie un peu de sa magie."
        }
      ]
    },
    "music": {
      "hub": null,
      "battle": null,
      "victory": null
    }
  },
  {
    "id": "fantasy-toon",
    "status": "ready",
    "name": "Le Val des Lucioles",
    "style": "toon",
    "layout": {
      "hub": [
        [
          117,
          215
        ],
        [
          273,
          215
        ],
        [
          117,
          281
        ],
        [
          273,
          281
        ]
      ],
      "player": [
        195,
        265
      ],
      "nodes": [
        [
          91,
          411
        ],
        [
          247,
          337
        ],
        [
          111,
          260
        ],
        [
          238,
          175
        ],
        [
          181,
          80
        ]
      ],
      "mapOffset": 0,
      "sprite": [
        64,
        64
      ],
      "scale": 1,
      "hubSize": [
        390,
        390
      ]
    },
    "description": "Un village tout rond, des sous-bois malicieux et un sorcier qui a perdu le fil de son cours.",
    "palette": {
      "bg": "#9CCB78",
      "accent": "#8170BD",
      "panel": "#FFF3D6",
      "ink": "#2E2A3A"
    },
    "ui": {
      "--ui-bg": "#E7F0DA",
      "--ui-ink": "#2E2A3A",
      "--ui-accent": "#6C579F",
      "--ui-font-display": "'Nunito', 'Trebuchet MS', sans-serif",
      "--ui-font-body": "'Nunito', 'Trebuchet MS', sans-serif",
      "--ui-motion": "cubic-bezier(.2,.7,.3,1)",
      "--ui-border": "3px solid #4C405B",
      "background": "#E7F0DA",
      "surface": "#FFF3D6",
      "elevated": "#FFFAEC",
      "ink": "#2E2A3A",
      "muted": "#655A6B",
      "accent": "#6C579F",
      "accentInk": "#FFF8E8",
      "border": "#4C405B",
      "success": "#2F7051",
      "danger": "#AB465A",
      "radius": "18px",
      "borderWidth": "3px",
      "fontFamily": "'Nunito', 'Trebuchet MS', sans-serif",
      "frame": null
    },
    "vocab": {
      "hub": "La place des Lucioles",
      "hp": "Cœurs",
      "damage": "Étincelle",
      "currency": "Graines d'or",
      "boss": "Le sorcier Tournebulle",
      "adventureStart": "Suivre les lucioles"
    },
    "hub": "bg-hub.svg",
    "map": "map.svg",
    "icon": "icon.svg",
    "player": {
      "front": "player-front.svg",
      "back": "player-back.svg"
    },
    "npcs": [
      {
        "role": "guide",
        "name": "Maître Brindille",
        "sprite": "npc-guide.svg",
        "color": "#8170BD"
      },
      {
        "role": "teacher-2",
        "name": "Professeure Pimprenelle",
        "sprite": "npc-teacher-2.svg",
        "color": "#68B8A0"
      },
      {
        "role": "merchant",
        "name": "Basile Troc-et-Tout",
        "sprite": "npc-merchant.svg",
        "color": "#E69B61"
      }
    ],
    "zones": [
      {
        "name": "Le bois Chuchoteur",
        "bg": "bg-zone-1.svg",
        "enemy": "enemy-1.svg",
        "enemyName": "Le gobelin Gribouille"
      },
      {
        "name": "La grotte aux Échos",
        "bg": "bg-zone-2.svg",
        "enemy": "enemy-2.svg",
        "enemyName": "Le troll du petit pont"
      },
      {
        "name": "Les ruines Feuille-à-Feuille",
        "bg": "bg-zone-3.svg",
        "enemy": "enemy-3.svg",
        "enemyName": "Le slime Menthol"
      },
      {
        "name": "La tour Tournebulle",
        "bg": "bg-zone-4.svg",
        "enemy": "enemy-4.svg",
        "enemyName": "La chauve-souris Chut"
      }
    ],
    "boss": {
      "name": "Le sorcier Tournebulle",
      "sprite": "boss.svg",
      "bg": "bg-zone-4.svg"
    },
    "items": {
      "shield": {
        "name": "Bouclier de feuille",
        "sprite": "items/shield.svg",
        "description": "Une feuille solide pour garder le sourire."
      },
      "hint": {
        "name": "Carnet à idées",
        "sprite": "items/hint.svg",
        "description": "Une petite lecture quand tout semble touffu."
      },
      "fiftyFifty": {
        "name": "Fioles jumelles",
        "sprite": "items/fifty-fifty.svg",
        "description": "Deux petites fioles pour éclaircir les réponses."
      },
      "relics": [
        {
          "name": "Médaillon de curiosité",
          "sprite": "items/relic-1.svg",
          "description": "Chaque question fait pousser quelque chose."
        },
        {
          "name": "Grimoire des sous-bois",
          "sprite": "items/relic-2.svg",
          "description": "Pour ouvrir la prochaine page de l'aventure."
        },
        {
          "name": "Couronne des Lucioles",
          "sprite": "items/relic-3.svg",
          "description": "Une récompense qui brille même sans pile."
        }
      ]
    },
    "music": {
      "hub": null,
      "battle": null,
      "victory": null
    }
  },
  {
    "id": "hantee",
    "status": "ready",
    "name": "Le Manoir des Murmures",
    "style": "toon",
    "layout": {
      "hub": [
        [
          117,
          224
        ],
        [
          273,
          224
        ],
        [
          117,
          309
        ],
        [
          273,
          309
        ]
      ],
      "player": [
        195,
        282
      ],
      "nodes": [
        [
          91,
          411
        ],
        [
          247,
          337
        ],
        [
          111,
          260
        ],
        [
          238,
          175
        ],
        [
          181,
          80
        ]
      ],
      "mapOffset": 0,
      "sprite": [
        64,
        64
      ],
      "scale": 1,
      "hubSize": [
        390,
        390
      ]
    },
    "description": "Un manoir plein de petits frissons, de grands livres et de fantômes qui disent pardon quand ils traversent les murs.",
    "palette": {
      "bg": "#B8A0B9",
      "accent": "#7963A6",
      "panel": "#FFF3D6",
      "ink": "#2E2A3A"
    },
    "ui": {
      "--ui-bg": "#251D34",
      "--ui-ink": "#FFF3D6",
      "--ui-accent": "#E3B66F",
      "--ui-font-display": "'Nunito', 'Trebuchet MS', sans-serif",
      "--ui-font-body": "'Nunito', 'Trebuchet MS', sans-serif",
      "--ui-motion": "cubic-bezier(.2,.7,.3,1)",
      "--ui-border": "2px solid #A789B8",
      "background": "#251D34",
      "surface": "#372B49",
      "elevated": "#49375E",
      "ink": "#FFF3D6",
      "muted": "#D6BFD7",
      "accent": "#E3B66F",
      "accentInk": "#2E2238",
      "border": "#A789B8",
      "success": "#8DDDC9",
      "danger": "#F1A2A8",
      "radius": "16px",
      "borderWidth": "2px",
      "fontFamily": "'Nunito', 'Trebuchet MS', sans-serif",
      "frame": null
    },
    "vocab": {
      "hub": "Le hall des Petits Frissons",
      "hp": "Bravoure",
      "damage": "Éclat de courage",
      "currency": "Luciolettes",
      "boss": "Le spectre Chut-de-Lune",
      "adventureStart": "Pousser la porte qui grince"
    },
    "hub": "bg-hub.svg",
    "map": "map.svg",
    "icon": "icon.svg",
    "player": {
      "front": "player-front.svg",
      "back": "player-back.svg"
    },
    "npcs": [
      {
        "role": "guide",
        "name": "Gaspard, gardien des clefs",
        "sprite": "npc-guide.svg",
        "color": "#7963A6"
      },
      {
        "role": "teacher-2",
        "name": "Professeure Lune",
        "sprite": "npc-teacher-2.svg",
        "color": "#679F9A"
      },
      {
        "role": "merchant",
        "name": "Mirette, chineuse de bougies",
        "sprite": "npc-merchant.svg",
        "color": "#BE8F6F"
      }
    ],
    "zones": [
      {
        "name": "La bibliothèque des Chuchotis",
        "bg": "bg-zone-1.svg",
        "enemy": "enemy-1.svg",
        "enemyName": "Plumo, fantôme distrait"
      },
      {
        "name": "Le grenier des Trouvailles",
        "bg": "bg-zone-2.svg",
        "enemy": "enemy-2.svg",
        "enemyName": "Potiron, roi de la grimace"
      },
      {
        "name": "La cave aux Bocaux",
        "bg": "bg-zone-3.svg",
        "enemy": "enemy-3.svg",
        "enemyName": "Filomène, huit petites chaussettes"
      },
      {
        "name": "La galerie de Minuit",
        "bg": "bg-zone-4.svg",
        "enemy": "enemy-4.svg",
        "enemyName": "Sir Cling, armure désaccordée"
      }
    ],
    "boss": {
      "name": "Le spectre Chut-de-Lune",
      "sprite": "boss.svg",
      "bg": "bg-zone-4.svg"
    },
    "items": {
      "shield": {
        "name": "Bougie de courage",
        "sprite": "items/shield.svg",
        "description": "Une petite flamme pour les grands moments de doute."
      },
      "hint": {
        "name": "Loupe des indices",
        "sprite": "items/hint.svg",
        "description": "Les idées timides adorent se cacher dans les détails."
      },
      "fiftyFifty": {
        "name": "Miroir jumeau",
        "sprite": "items/fifty-fifty.svg",
        "description": "Deux reflets pour faire le ménage dans les réponses."
      },
      "relics": [
        {
          "name": "La clef des Mystères",
          "sprite": "items/relic-1.svg",
          "description": "Elle ouvre les portes, surtout celles de la curiosité."
        },
        {
          "name": "Le livre de Minuit",
          "sprite": "items/relic-2.svg",
          "description": "Un ouvrage qui garde ses meilleures histoires pour toi."
        },
        {
          "name": "La lanterne des Braves",
          "sprite": "items/relic-3.svg",
          "description": "Pour éclairer ta prochaine aventure, même en plein jour."
        }
      ]
    },
    "music": {
      "hub": null,
      "battle": null,
      "victory": null
    }
  },
  {
    "id": "licorne",
    "status": "ready",
    "name": "Arc-en-ciel et licornes",
    "style": "toon",
    "layout": {
      "hub": [
        [
          112,
          232
        ],
        [
          278,
          232
        ],
        [
          112,
          312
        ],
        [
          278,
          312
        ]
      ],
      "player": [
        195,
        273
      ],
      "nodes": [
        [
          91,
          411
        ],
        [
          247,
          337
        ],
        [
          111,
          260
        ],
        [
          238,
          175
        ],
        [
          181,
          80
        ]
      ],
      "mapOffset": 0,
      "sprite": [
        64,
        64
      ],
      "scale": 1,
      "hubSize": [
        390,
        390
      ]
    },
    "description": "Une maison dans les nuages, des jardins de bonbons et cinq rencontres à apprivoiser, une idée lumineuse à la fois.",
    "palette": {
      "bg": "#CDEBDD",
      "accent": "#AA8BE1",
      "panel": "#FFF8E8",
      "ink": "#3D304F"
    },
    "ui": {
      "--ui-bg": "#FFFFFF",
      "--ui-ink": "#3B2A5C",
      "--ui-accent": "#C2358E",
      "--ui-font-display": "'Baloo 2'",
      "--ui-font-body": "'Nunito'",
      "--ui-motion": "cubic-bezier(.2,.8,.3,1.2)",
      "--ui-border": "5px solid",
      "background": "#F8E8F0",
      "surface": "#FFFFFF",
      "elevated": "#F5E9FF",
      "ink": "#3B2A5C",
      "muted": "#6D587C",
      "accent": "#C2358E",
      "accentInk": "#FFFFFF",
      "border": "#C2358E",
      "success": "#256A55",
      "danger": "#AA3B5D",
      "radius": "22px",
      "borderWidth": "5px",
      "fontFamily": "'Nunito', 'Trebuchet MS', sans-serif",
      "frame": null
    },
    "vocab": {
      "hub": "La maison des nuages",
      "hp": "Cœurs",
      "damage": "Étincelle",
      "currency": "Perles de rosée",
      "boss": "La reine des ombres",
      "adventureStart": "Suivre l'arc-en-ciel"
    },
    "hub": "bg-hub.svg",
    "map": "map.svg",
    "icon": "icon.svg",
    "assetPack": {
      "name": "Candy Caverns · référence d'accessoires",
      "author": "Kenney / Kenney Vleugels",
      "license": "CC0-1.0",
      "source": "https://kenney.nl/assets/platformer-art-candy",
      "licenseFile": "vendor/kenney-candy-caverns/license.txt"
    },
    "player": {
      "front": "player-front.svg",
      "back": "player-back.svg"
    },
    "npcs": [
      {
        "role": "guide",
        "name": "Céleste, licorne des idées",
        "sprite": "npc-guide.svg",
        "color": "#AA8BE1"
      },
      {
        "role": "teacher-2",
        "name": "Flora, fée des découvertes",
        "sprite": "npc-teacher-2.svg",
        "color": "#F49BC0"
      },
      {
        "role": "merchant",
        "name": "Pralin, ourson confiseur",
        "sprite": "npc-merchant.svg",
        "color": "#8DDDC9"
      }
    ],
    "zones": [
      {
        "name": "Les champs de fleurs",
        "bg": "bg-zone-1.svg",
        "enemy": "enemy-1.svg",
        "enemyName": "Le nuage grognon"
      },
      {
        "name": "La forêt de bonbons",
        "bg": "bg-zone-2.svg",
        "enemy": "enemy-2.svg",
        "enemyName": "La sorcière boudeuse"
      },
      {
        "name": "Le château de cristal",
        "bg": "bg-zone-3.svg",
        "enemy": "enemy-3.svg",
        "enemyName": "Le troll farceur"
      },
      {
        "name": "Le domaine de la reine des ombres",
        "bg": "bg-zone-4.svg",
        "enemy": "enemy-4.svg",
        "enemyName": "Le dragon d'orage"
      }
    ],
    "boss": {
      "name": "La reine des ombres",
      "sprite": "boss.svg",
      "bg": "bg-zone-4.svg"
    },
    "items": {
      "shield": {
        "name": "Bouclier de nuage",
        "sprite": "items/shield.svg",
        "description": "Un nuage tout doux protège un cœur après une mauvaise réponse."
      },
      "hint": {
        "name": "Étincelle d'idée",
        "sprite": "items/hint.svg",
        "description": "Une petite lumière révèle l'indice de la question."
      },
      "fiftyFifty": {
        "name": "Rubans jumeaux",
        "sprite": "items/fifty-fifty.svg",
        "description": "Deux rubans écartent la moitié des mauvais choix d'un QCM."
      },
      "relics": [
        {
          "name": "Perle de rosée",
          "sprite": "items/relic-1.svg",
          "description": "Une petite découverte à garder au creux d'une fleur."
        },
        {
          "name": "Cristal d'aurore",
          "sprite": "items/relic-2.svg",
          "description": "Toutes les couleurs d'une idée enfin comprise."
        },
        {
          "name": "Couronne des aurores",
          "sprite": "items/relic-3.svg",
          "description": "Le trésor de celles et ceux qui osent poser des questions."
        }
      ]
    },
    "music": {
      "hub": null,
      "battle": null,
      "victory": null
    }
  },
  {
    "id": "pirate",
    "status": "ready",
    "name": "Les Corsaires du Savoir",
    "style": "toon",
    "layout": {
      "hub": [
        [
          113,
          218
        ],
        [
          277,
          218
        ],
        [
          114,
          295
        ],
        [
          276,
          295
        ]
      ],
      "player": [
        195,
        280
      ],
      "nodes": [
        [
          74,
          406
        ],
        [
          257,
          330
        ],
        [
          102,
          256
        ],
        [
          251,
          179
        ],
        [
          178,
          82
        ]
      ],
      "mapOffset": 0,
      "sprite": [
        64,
        64
      ],
      "scale": 1,
      "hubSize": [
        390,
        390
      ]
    },
    "description": "Embarque sur l’Astrée, explore les îles des Alizés et affronte une flotte de corsaires. Chaque bonne réponse fait tonner les canons !",
    "palette": {
      "bg": "#0C3D4B",
      "accent": "#E4B66B",
      "panel": "#142E38",
      "ink": "#F8EBD1"
    },
    "ui": {
      "--ui-bg": "linear-gradient(160deg, #142E38, #0A1D28)",
      "--ui-ink": "#F8EBD1",
      "--ui-accent": "#E4B66B",
      "--ui-font-display": "'IM Fell English SC'",
      "--ui-font-body": "'Atkinson Hyperlegible Next'",
      "--ui-motion": "cubic-bezier(.2,.7,.3,1)",
      "--ui-border": "1px solid #927248",
      "background": "#0A1D28",
      "surface": "#142E38",
      "elevated": "#203E47",
      "ink": "#F8EBD1",
      "muted": "#BCCBC5",
      "accent": "#E4B66B",
      "accentInk": "#20180D",
      "border": "#927248",
      "success": "#93D6B6",
      "danger": "#FFA28E",
      "radius": "5px",
      "borderWidth": "1px",
      "fontFamily": "'Atkinson Hyperlegible Next', 'Trebuchet MS', sans-serif",
      "frame": null
    },
    "vocab": {
      "hub": "Le pont de l’Astrée",
      "hp": "Coque",
      "damage": "Salve de canons",
      "currency": "Doublons",
      "boss": "Le Souverain des Brumes",
      "adventureStart": "Mettre les voiles"
    },
    "hub": "bg-hub.svg",
    "map": "map.svg",
    "icon": "icon.svg",
    "player": {
      "front": "player-front.svg",
      "back": "player-back.svg"
    },
    "npcs": [
      {
        "role": "guide",
        "name": "Capitaine Éloi, maître à bord",
        "sprite": "npc-guide.svg",
        "color": "#245568"
      },
      {
        "role": "teacher-2",
        "name": "Alma, maîtresse des vents",
        "sprite": "npc-teacher-2.svg",
        "color": "#278B88"
      },
      {
        "role": "merchant",
        "name": "Paco, maître des provisions",
        "sprite": "npc-merchant.svg",
        "color": "#A34D49"
      }
    ],
    "zones": [
      {
        "name": "La rade des Alizés",
        "bg": "bg-zone-1.svg",
        "enemy": "enemy-1.svg",
        "enemyName": "Le Brise-Lame"
      },
      {
        "name": "Le lagon de Corail",
        "bg": "bg-zone-2.svg",
        "enemy": "enemy-2.svg",
        "enemyName": "La Rapière Écarlate"
      },
      {
        "name": "La mer d’Ambre",
        "bg": "bg-zone-3.svg",
        "enemy": "enemy-3.svg",
        "enemyName": "Le Galion du Soleil"
      },
      {
        "name": "Le détroit des Naufragés",
        "bg": "bg-zone-4.svg",
        "enemy": "enemy-4.svg",
        "enemyName": "L’Orage de Minuit"
      }
    ],
    "boss": {
      "name": "Le Souverain des Brumes",
      "sprite": "boss.svg",
      "bg": "bg-zone-4.svg"
    },
    "items": {
      "shield": {
        "name": "Coque renforcée",
        "sprite": "items/shield.svg",
        "description": "Des renforts de chêne absorbent une riposte après une mauvaise réponse."
      },
      "hint": {
        "name": "Longue-vue",
        "sprite": "items/hint.svg",
        "description": "Un coup d’œil au loin pour découvrir l’indice de la question."
      },
      "fiftyFifty": {
        "name": "Carte des courants",
        "sprite": "items/fifty-fifty.svg",
        "description": "Une route plus claire pour écarter la moitié des mauvais choix du QCM."
      },
      "relics": [
        {
          "name": "Boussole des savoirs",
          "sprite": "items/relic-1.svg",
          "description": "La curiosité indique toujours un nouvel horizon."
        },
        {
          "name": "Perle des marées",
          "sprite": "items/relic-2.svg",
          "description": "Un petit trésor pour les grandes découvertes."
        },
        {
          "name": "Couronne des Sept Mers",
          "sprite": "items/relic-3.svg",
          "description": "Le trésor d’un équipage qui apprend ensemble."
        }
      ]
    },
    "music": {
      "hub": null,
      "battle": null,
      "victory": null
    }
  },
  {
    "id": "post-apo",
    "status": "ready",
    "name": "Les Terres du Renouveau",
    "style": "toon",
    "layout": {
      "hub": [
        [
          94,
          237
        ],
        [
          291,
          237
        ],
        [
          107,
          316
        ],
        [
          285,
          316
        ]
      ],
      "player": [
        195,
        285
      ],
      "nodes": [
        [
          80,
          410
        ],
        [
          249,
          331
        ],
        [
          107,
          257
        ],
        [
          240,
          169
        ],
        [
          177,
          71
        ]
      ],
      "mapOffset": 0,
      "sprite": [
        64,
        64
      ],
      "scale": 1,
      "hubSize": [
        390,
        390
      ]
    },
    "description": "Un abri de béton, des routes dévastées et des machines oubliées : reconstruire dans un monde qui reverdit.",
    "palette": {
      "bg": "#65775C",
      "accent": "#D8B875",
      "panel": "#293F34",
      "ink": "#E3DFC7"
    },
    "ui": {
      "--ui-bg": "#1B2922",
      "--ui-ink": "#E3DFC7",
      "--ui-accent": "#D8B875",
      "--ui-font-display": "'Trebuchet MS', Arial, sans-serif",
      "--ui-font-body": "'Trebuchet MS', Arial, sans-serif",
      "--ui-motion": "cubic-bezier(.2,.7,.3,1)",
      "--ui-border": "2px solid #8C9B72",
      "background": "#1B2922",
      "surface": "#293F34",
      "elevated": "#344B3B",
      "ink": "#E3DFC7",
      "muted": "#C4CBB5",
      "accent": "#D8B875",
      "accentInk": "#24352B",
      "border": "#8C9B72",
      "success": "#AED092",
      "danger": "#E3A28E",
      "radius": "4px",
      "borderWidth": "2px",
      "fontFamily": "'Trebuchet MS', Arial, sans-serif",
      "frame": null
    },
    "vocab": {
      "hub": "L’Abri des Semences",
      "hp": "Énergie",
      "damage": "Déclic",
      "currency": "Pièces de récupération",
      "boss": "Le Gardien des Racines",
      "adventureStart": "Reprendre la route"
    },
    "hub": "pack/bg-hub.png",
    "map": "pack/map.png",
    "icon": "icon.svg",
    "player": {
      "front": "pack/player-front.png",
      "back": "pack/player-back.png"
    },
    "npcs": [
      {
        "role": "guide",
        "name": "Élias, mémoire de l’abri",
        "sprite": "pack/npc-guide.png",
        "color": "#6F7F5E"
      },
      {
        "role": "teacher-2",
        "name": "Nora, agronome",
        "sprite": "pack/npc-teacher-2.png",
        "color": "#657F75"
      },
      {
        "role": "merchant",
        "name": "Samir, récupérateur",
        "sprite": "pack/npc-merchant.png",
        "color": "#9A7951"
      }
    ],
    "zones": [
      {
        "name": "La Rocade verte",
        "bg": "pack/bg-zone-1.png",
        "enemy": "pack/enemy-1.png",
        "enemyName": "Le Drone des chaussées"
      },
      {
        "name": "Le Triage des oubliés",
        "bg": "pack/bg-zone-2.png",
        "enemy": "pack/enemy-2.png",
        "enemyName": "L’Arpenteur des voies"
      },
      {
        "name": "Les Serres dormantes",
        "bg": "pack/bg-zone-3.png",
        "enemy": "pack/enemy-3.png",
        "enemyName": "Le Régulateur des serres"
      },
      {
        "name": "Le Relais des racines",
        "bg": "pack/bg-zone-4.png",
        "enemy": "pack/enemy-4.png",
        "enemyName": "La Sentinelle du relais"
      }
    ],
    "boss": {
      "name": "Le Gardien des Racines",
      "sprite": "pack/boss.png",
      "bg": "pack/bg-zone-4.png"
    },
    "items": {
      "shield": {
        "name": "Plaque de protection",
        "sprite": "items/shield.svg",
        "description": "Pour conserver son énergie et reprendre le raisonnement."
      },
      "hint": {
        "name": "Carnet de terrain",
        "sprite": "items/hint.svg",
        "description": "Une piste à consulter quand le chemin se brouille."
      },
      "fiftyFifty": {
        "name": "Plans recoupés",
        "sprite": "items/fifty-fifty.svg",
        "description": "Comparer les pistes permet d’écarter des réponses."
      },
      "relics": [
        {
          "name": "Clé de l’abri",
          "sprite": "items/relic-1.svg",
          "description": "Les connaissances ouvrent de nouveaux lieux."
        },
        {
          "name": "Réserve de semences",
          "sprite": "items/relic-2.svg",
          "description": "Ce que l’on apprend prépare ce qui grandira demain."
        },
        {
          "name": "Balise du renouveau",
          "sprite": "items/relic-3.svg",
          "description": "Un signal à transmettre à celles et ceux qui suivent."
        }
      ]
    },
    "music": {
      "hub": null,
      "battle": null,
      "victory": null
    },
    "assetPack": {
      "name": "Ruined Modern City + Helix + Mechs",
      "author": "Viktor Hahn, TokyoGeisha, DeMoNiCaTeD et Skorpio",
      "license": "CC-BY-4.0 / CC0-1.0 / CC-BY-SA-4.0 / CC-BY-SA-3.0",
      "source": "https://opengameart.org/content/ruined-modern-city-tileset",
      "licenseFile": "CREDITS.md"
    }
  },
  {
    "id": "zombies",
    "status": "ready",
    "name": "Les Veilleurs de Saint-Orme",
    "style": "toon",
    "layout": {
      "hub": [
        [
          88,
          235
        ],
        [
          297,
          235
        ],
        [
          92,
          330
        ],
        [
          292,
          330
        ]
      ],
      "player": [
        198,
        325
      ],
      "nodes": [
        [
          82,
          406
        ],
        [
          248,
          330
        ],
        [
          98,
          254
        ],
        [
          247,
          175
        ],
        [
          180,
          77
        ]
      ],
      "mapOffset": 0,
      "sprite": [
        64,
        64
      ],
      "scale": 1,
      "hubSize": [
        390,
        390
      ]
    },
    "description": "Un refuge tient encore au milieu de Saint-Orme. Préparez votre sortie, traversez la ville et rétablissez le contact au terminal de quarantaine.",
    "palette": {
      "bg": "#354D51",
      "accent": "#C4B37E",
      "panel": "#233D47",
      "ink": "#E0E2CA"
    },
    "ui": {
      "--ui-bg": "#1A2B30",
      "--ui-ink": "#E0E2CA",
      "--ui-accent": "#C4B37E",
      "--ui-font-display": "'Trebuchet MS', Arial, sans-serif",
      "--ui-font-body": "'Trebuchet MS', Arial, sans-serif",
      "--ui-motion": "cubic-bezier(.2,.7,.3,1)",
      "--ui-border": "2px solid #7C9491",
      "background": "#1A2B30",
      "surface": "#233D47",
      "elevated": "#354D51",
      "ink": "#E0E2CA",
      "muted": "#BBC7BC",
      "accent": "#C4B37E",
      "accentInk": "#1B2D33",
      "border": "#7C9491",
      "success": "#A5C997",
      "danger": "#E3A28E",
      "radius": "3px",
      "borderWidth": "2px",
      "fontFamily": "'Trebuchet MS', Arial, sans-serif",
      "frame": null
    },
    "vocab": {
      "hub": "Le refuge des Veilleurs",
      "hp": "Cœurs",
      "damage": "Riposte",
      "currency": "Jetons de réserve",
      "boss": "Le Gardien du confinement",
      "adventureStart": "Préparer la sortie"
    },
    "hub": "bg-hub.png",
    "map": "map.png",
    "icon": "icon.png",
    "player": {
      "front": "player-front.png",
      "back": "player-back.png"
    },
    "npcs": [
      {
        "role": "guide",
        "name": "Samuel, coordinateur du refuge",
        "sprite": "npc-guide.png",
        "color": "#839B8A"
      },
      {
        "role": "teacher-2",
        "name": "Noé, médecin de terrain",
        "sprite": "npc-teacher-2.png",
        "color": "#789B99"
      },
      {
        "role": "merchant",
        "name": "Idriss, responsable des réserves",
        "sprite": "npc-merchant.png",
        "color": "#B3A177"
      }
    ],
    "zones": [
      {
        "name": "Le boulevard silencieux",
        "bg": "bg-zone-1.png",
        "enemy": "enemy-1.png",
        "enemyName": "Le Rôdeur du boulevard"
      },
      {
        "name": "La supérette des Halles",
        "bg": "bg-zone-2.png",
        "enemy": "enemy-2.png",
        "enemyName": "Le Veilleur des rayons"
      },
      {
        "name": "L’hôpital Saint-Orme",
        "bg": "bg-zone-3.png",
        "enemy": "enemy-3.png",
        "enemyName": "L’Errant des urgences"
      },
      {
        "name": "Le terminal de quarantaine",
        "bg": "bg-zone-4.png",
        "enemy": "enemy-4.png",
        "enemyName": "L’Ouvrier du cordon"
      }
    ],
    "boss": {
      "name": "Le Gardien du confinement",
      "sprite": "boss.png",
      "bg": "bg-zone-4.png"
    },
    "items": {
      "shield": {
        "name": "Plaque de protection",
        "sprite": "items/shield.png",
        "description": "Pour vous protéger et reprendre votre raisonnement sereinement."
      },
      "hint": {
        "name": "Radio de liaison",
        "sprite": "items/hint.png",
        "description": "Le refuge vous transmet une piste. La prochaine étape vous appartient."
      },
      "fiftyFifty": {
        "name": "Fiche de repérage",
        "sprite": "items/fifty-fifty.png",
        "description": "Écartez des pistes pour mieux examiner les choix qui restent."
      },
      "relics": [
        {
          "name": "Insigne des Veilleurs",
          "sprite": "items/relic-1.png",
          "description": "Le souvenir d’un cap franchi avec méthode et persévérance."
        },
        {
          "name": "Batterie de secours",
          "sprite": "items/relic-2.png",
          "description": "Une réserve pour entretenir l’envie de poursuivre votre parcours."
        },
        {
          "name": "Semences préservées",
          "sprite": "items/relic-3.png",
          "description": "Apprendre, c’est aussi préparer ce qui pourra grandir après nous."
        }
      ]
    },
    "music": {
      "hub": null,
      "battle": null,
      "victory": null
    },
    "assetPack": {
      "name": "Ruined Modern City +LPC Modern Streets +Helix +Zombie Sprites",
      "author": "Viktor Hahn, Faufilage, DeMoNiCaTeD, Clint Bellanger",
      "license": "CC-BY-4.0 /CC0-1.0 /CC-BY-SA-4.0 /CC-BY-3.0",
      "source": "https://opengameart.org/content/ruined-modern-city-tileset",
      "licenseFile": "CREDITS.md"
    }
  }
].filter((world) => world.status === "ready" || includeDrafts);
})();
