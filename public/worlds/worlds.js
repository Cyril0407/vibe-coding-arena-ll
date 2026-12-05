globalThis.FLAMEL_ASSET_BASE = new URL("./", document.currentScript.src).href;
globalThis.FLAMEL_WORLDS = [
  {
    "id": "fantasy-toon",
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
      },
      {
        "role": "advisor",
        "name": "Sybille, chercheuse de chemins",
        "sprite": "npc-advisor.svg",
        "color": "#D47CA1"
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
      "hub": "TODO",
      "battle": "TODO",
      "victory": "TODO"
    }
  },
  {
    "id": "fantasy-pixel",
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
      },
      {
        "role": "advisor",
        "name": "Sybille des Bifurcations",
        "sprite": "pack/npc-advisor.png",
        "color": "#CE5B60"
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
      "hub": "TODO",
      "battle": "TODO",
      "victory": "TODO"
    }
  }
];
