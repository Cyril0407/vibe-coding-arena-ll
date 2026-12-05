globalThis.FLAMEL_ASSET_BASE = new URL("./", document.currentScript.src).href;
globalThis.FLAMEL_WORLDS = [
  {
    "id": "espace",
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
    "description": "Un équipage curieux, des cailloux têtus et un croiseur qui a surtout besoin qu’on lui explique calmement.",
    "palette": {
      "bg": "#182847",
      "accent": "#80D9D4",
      "panel": "#FFF3D6",
      "ink": "#2E2A3A"
    },
    "ui": {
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
      "hp": "Oxygène",
      "damage": "Impulsion",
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
      },
      {
        "role": "advisor",
        "name": "Naya des Horizons",
        "sprite": "npc-advisor.svg",
        "color": "#A994D8"
      }
    ],
    "zones": [
      {
        "name": "La station des Grandes Questions",
        "bg": "bg-zone-1.svg",
        "enemy": "enemy-1.svg",
        "enemyName": "Bip, drone distrait"
      },
      {
        "name": "La ceinture des Cailloux Rieurs",
        "bg": "bg-zone-2.svg",
        "enemy": "enemy-2.svg",
        "enemyName": "Oups, l’alien curieux"
      },
      {
        "name": "La lune Givrée",
        "bg": "bg-zone-3.svg",
        "enemy": "enemy-3.svg",
        "enemyName": "Capitaine Bric-à-Brac"
      },
      {
        "name": "Le secteur des Longs Détours",
        "bg": "bg-zone-4.svg",
        "enemy": "enemy-4.svg",
        "enemyName": "Météore Ronchon"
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
      "hub": "TODO",
      "battle": "TODO",
      "victory": "TODO"
    }
  },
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
    "ui": {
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
    "id": "hantee",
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
      },
      {
        "role": "advisor",
        "name": "Isaline, éclaireuse de chemins",
        "sprite": "npc-advisor.svg",
        "color": "#B586B7"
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
      "hub": "TODO",
      "battle": "TODO",
      "victory": "TODO"
    }
  },
  {
    "id": "licorne",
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
      "background": "#F8E8F0",
      "surface": "#FFF8E8",
      "elevated": "#F5E9FF",
      "ink": "#3D304F",
      "muted": "#6D587C",
      "accent": "#AA8BE1",
      "accentInk": "#251D35",
      "border": "#3D304F",
      "success": "#256A55",
      "danger": "#AA3B5D",
      "radius": "22px",
      "borderWidth": "3px",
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
      },
      {
        "role": "advisor",
        "name": "Nova, éclaireuse des possibles",
        "sprite": "npc-advisor.svg",
        "color": "#9EDCF0"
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
      "hub": "TODO",
      "battle": "TODO",
      "victory": "TODO"
    }
  },
  {
    "id": "pirate",
    "name": "L’Archipel des Petits Savoirs",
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
    "description": "Toutes voiles dehors ! Un équipage curieux, des îles à explorer et un kraken qui adore les grandes questions.",
    "palette": {
      "bg": "#83CBC7",
      "accent": "#ED826E",
      "panel": "#FFF1CF",
      "ink": "#233C50"
    },
    "ui": {
      "background": "#152D42",
      "surface": "#203E52",
      "elevated": "#2B5062",
      "ink": "#FFF1CF",
      "muted": "#CED9CF",
      "accent": "#ED826E",
      "accentInk": "#172B3B",
      "border": "#A7855C",
      "success": "#A5DBBC",
      "danger": "#FFB0A0",
      "radius": "10px",
      "borderWidth": "3px",
      "fontFamily": "'Nunito', 'Trebuchet MS', sans-serif",
      "frame": null
    },
    "vocab": {
      "hub": "Le pont de l’Étoile Curieuse",
      "hp": "Coque",
      "damage": "Abordage",
      "currency": "Doublons",
      "boss": "Krakou, gardien des marées",
      "adventureStart": "Lever l’ancre"
    },
    "hub": "bg-hub.svg",
    "map": "map.svg",
    "icon": "icon.svg",
    "assetPack": {
      "name": "Pirate Pack · voilier de la carte",
      "author": "Kenney Vleugels / Kenney",
      "license": "CC0-1.0",
      "source": "https://kenney.nl/assets/pirate-pack",
      "licenseFile": "vendor/kenney-pirate-pack/License.txt"
    },
    "player": {
      "front": "player-front.svg",
      "back": "player-back.svg"
    },
    "npcs": [
      {
        "role": "guide",
        "name": "Capitaine Barbécume",
        "sprite": "npc-guide.svg",
        "color": "#427A9C"
      },
      {
        "role": "teacher-2",
        "name": "Alma, maîtresse des vents",
        "sprite": "npc-teacher-2.svg",
        "color": "#53BDB5"
      },
      {
        "role": "merchant",
        "name": "Paco, roi du troc",
        "sprite": "npc-merchant.svg",
        "color": "#ED826E"
      },
      {
        "role": "advisor",
        "name": "Naya, traceuse d’horizons",
        "sprite": "npc-advisor.svg",
        "color": "#9475BF"
      }
    ],
    "zones": [
      {
        "name": "Le port des Alizés",
        "bg": "bg-zone-1.svg",
        "enemy": "enemy-1.svg",
        "enemyName": "Le marchand Vent-en-Poupe"
      },
      {
        "name": "L’île aux Coquillages",
        "bg": "bg-zone-2.svg",
        "enemy": "enemy-2.svg",
        "enemyName": "Le corsaire Corail"
      },
      {
        "name": "La mer des Mille Vagues",
        "bg": "bg-zone-3.svg",
        "enemy": "enemy-3.svg",
        "enemyName": "Le galion Doré"
      },
      {
        "name": "Le repaire des Marées",
        "bg": "bg-zone-4.svg",
        "enemy": "enemy-4.svg",
        "enemyName": "Requin Fripon"
      }
    ],
    "boss": {
      "name": "Krakou, gardien des marées",
      "sprite": "boss.svg",
      "bg": "bg-zone-4.svg"
    },
    "items": {
      "shield": {
        "name": "Voile de secours",
        "sprite": "items/shield.svg",
        "description": "Une voile solide pour protéger la coque après une mauvaise réponse."
      },
      "hint": {
        "name": "Longue-vue",
        "sprite": "items/hint.svg",
        "description": "Un coup d’œil au loin pour découvrir l’indice de la question."
      },
      "fiftyFifty": {
        "name": "Carte au trésor",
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
    "ui": {
      "background": "#151627",
      "surface": "#252744",
      "elevated": "#3F4366",
      "ink": "#FFFADE",
      "muted": "#DDE1D6",
      "accent": "#F6CE68",
      "accentInk": "#252744",
      "border": "#9DA4B9",
      "success": "#A1C878",
      "danger": "#F0A0A3",
      "radius": "0px",
      "borderWidth": "4px",
      "fontFamily": "'Pixelify Sans', monospace",
      "frame": "vendor/ninja-adventure/Ui/Theme/Wip/ThemeDark/nine_path_panel.png"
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
