import type { CoursePack } from "./course-pack";

/**
 * Pack complet sur le théorème de Pythagore.
 * Les écrans se codent contre cet exemple, et il sert de pack de secours en démo.
 */
export const pythagorasPack: CoursePack = {
  schemaVersion: 1,
  title: "Le théorème de Pythagore",
  subject: "Mathématiques",
  courseDifficulty: "medium",
  audience: { age: 13, level: "4e" },
  source: { kind: "course" },
  notions: [
    {
      id: "n1",
      title: "Le triangle rectangle et son hypoténuse",
      summary: "Un triangle rectangle a un angle droit, le côté en face de cet angle s'appelle l'hypoténuse.",
      explanation:
        "Un triangle rectangle possède un angle droit, comme le coin d'une feuille. Le côté situé en face de cet angle droit est toujours le plus long, on l'appelle l'hypoténuse. Les deux autres côtés forment l'angle droit.",
      altExplanation:
        "Pose une équerre dans le coin d'une pièce. Les deux bords de l'équerre longent les murs, ce sont les côtés de l'angle droit. Le grand bord en biais qui relie leurs extrémités, c'est l'hypoténuse.",
      questions: [
        {
          id: "n1_q1",
          difficulty: "easy",
          type: "mcq",
          prompt: "Comment s'appelle le côté en face de l'angle droit ?",
          choices: ["La médiane", "L'hypoténuse", "La hauteur", "La diagonale"],
          answerIndex: 1,
          hint: "C'est toujours le plus long côté du triangle.",
          explanationIfWrong: "Le côté en face de l'angle droit s'appelle l'hypoténuse.",
        },
        {
          id: "n1_q2",
          difficulty: "medium",
          type: "mcq",
          prompt: "Dans le triangle ABC rectangle en B, quelle est l'hypoténuse ?",
          choices: ["[AB]", "[BC]", "[AC]", "On ne peut pas savoir"],
          answerIndex: 2,
          hint: "Cherche le côté qui ne touche pas le point B.",
          explanationIfWrong: "L'angle droit est en B, donc l'hypoténuse est le côté opposé à B, c'est [AC].",
        },
        {
          id: "n1_q3",
          difficulty: "hard",
          type: "short",
          prompt: "Le triangle EFG est rectangle en F. Écris le nom de son hypoténuse.",
          acceptedAnswers: ["EG", "[EG]", "GE", "[GE]"],
          hint: "Le côté opposé à l'angle droit ne passe pas par F.",
          explanationIfWrong: "L'angle droit est en F, donc l'hypoténuse est [EG].",
        },
      ],
    },
    {
      id: "n2",
      title: "L'égalité de Pythagore",
      summary: "Dans un triangle rectangle, le carré de l'hypoténuse est égal à la somme des carrés des deux autres côtés.",
      explanation:
        "Si un triangle est rectangle, alors le carré de l'hypoténuse est égal à la somme des carrés des deux autres côtés. Dans un triangle ABC rectangle en A, on écrit BC² = AB² + AC².",
      altExplanation:
        "Dessine un carré sur chaque côté d'un triangle rectangle de côtés 3, 4 et 5. Les deux petits carrés ont pour aires 9 et 16. Ensemble ils font 25, exactement l'aire du grand carré construit sur l'hypoténuse.",
      questions: [
        {
          id: "n2_q1",
          difficulty: "easy",
          type: "mcq",
          prompt: "Le triangle ABC est rectangle en A. Quelle égalité est vraie ?",
          choices: ["AB² = AC² + BC²", "BC² = AB² + AC²", "AC² = AB² + BC²", "BC = AB + AC"],
          answerIndex: 1,
          hint: "L'hypoténuse est seule d'un côté du signe égal.",
          explanationIfWrong: "L'angle droit est en A, donc l'hypoténuse est [BC] et BC² = AB² + AC².",
        },
        {
          id: "n2_q2",
          difficulty: "medium",
          type: "short",
          prompt: "Un triangle rectangle a deux côtés de l'angle droit de 6 cm et 8 cm. Combien mesure l'hypoténuse, en cm ?",
          acceptedAnswers: ["10", "10 cm", "10cm"],
          hint: "Calcule 6² + 8², puis cherche le nombre dont le carré donne ce résultat.",
          explanationIfWrong: "6² + 8² = 36 + 64 = 100, et la racine carrée de 100 est 10. L'hypoténuse mesure 10 cm.",
        },
        {
          id: "n2_q3",
          difficulty: "hard",
          type: "short",
          prompt: "Dans un triangle rectangle, l'hypoténuse mesure 13 cm et un côté mesure 5 cm. Combien mesure le troisième côté, en cm ?",
          acceptedAnswers: ["12", "12 cm", "12cm"],
          hint: "Cette fois, retire un carré au carré de l'hypoténuse.",
          explanationIfWrong: "13² − 5² = 169 − 25 = 144, et la racine carrée de 144 est 12. Le côté mesure 12 cm.",
        },
      ],
    },
    {
      id: "n3",
      title: "La réciproque, prouver qu'un triangle est rectangle",
      summary: "Si le carré du plus grand côté est égal à la somme des carrés des deux autres, le triangle est rectangle.",
      explanation:
        "La réciproque sert à prouver qu'un triangle est rectangle. On calcule le carré du plus grand côté d'un côté, la somme des carrés des deux autres de l'autre. Si les deux résultats sont égaux, le triangle est rectangle. Sinon, il ne l'est pas.",
      altExplanation:
        "Les maçons utilisent une corde à 13 nœuds pour tracer un angle droit. Ils forment un triangle de côtés 3, 4 et 5 nœuds. Comme 5² = 3² + 4², l'angle obtenu est forcément droit.",
      questions: [
        {
          id: "n3_q1",
          difficulty: "easy",
          type: "mcq",
          prompt: "À quoi sert la réciproque du théorème de Pythagore ?",
          choices: [
            "Calculer l'aire d'un triangle",
            "Prouver qu'un triangle est rectangle",
            "Mesurer un angle avec un rapporteur",
            "Trouver le périmètre d'un cercle",
          ],
          answerIndex: 1,
          hint: "Elle part des longueurs pour arriver à l'angle droit.",
          explanationIfWrong: "La réciproque sert à prouver qu'un triangle est rectangle à partir des longueurs de ses côtés.",
        },
        {
          id: "n3_q2",
          difficulty: "medium",
          type: "mcq",
          prompt: "Un triangle a des côtés de 3 cm, 4 cm et 5 cm. Est-il rectangle ?",
          choices: [
            "Oui, car 5² = 3² + 4²",
            "Non, car 5 n'est pas égal à 3 + 4",
            "Oui, car tous ses côtés sont différents",
            "On ne peut pas savoir sans rapporteur",
          ],
          answerIndex: 0,
          hint: "Compare 5² avec 3² + 4².",
          explanationIfWrong: "5² = 25 et 3² + 4² = 9 + 16 = 25. L'égalité est vraie, donc le triangle est rectangle.",
        },
        {
          id: "n3_q3",
          difficulty: "hard",
          type: "short",
          prompt: "Un triangle a des côtés de 4 cm, 6 cm et 7 cm. Est-il rectangle ? Réponds par oui ou non.",
          acceptedAnswers: ["non"],
          hint: "Compare 7² avec 4² + 6².",
          explanationIfWrong: "7² = 49 alors que 4² + 6² = 16 + 36 = 52. Les résultats sont différents, donc le triangle n'est pas rectangle.",
        },
      ],
    },
  ],
  boss: {
    title: "L'échelle contre le mur",
    intro:
      "Une échelle de 5 m est posée contre un mur vertical. Son pied est à 3 m du mur, sur un sol horizontal. On cherche à quelle hauteur elle touche le mur.",
    notionIds: ["n1", "n2"],
    steps: [
      {
        id: "boss_s1",
        difficulty: "medium",
        type: "mcq",
        prompt: "Le mur, le sol et l'échelle forment un triangle rectangle. Quel côté est l'hypoténuse ?",
        choices: ["Le sol", "Le mur", "L'échelle", "Aucun des trois"],
        answerIndex: 2,
        hint: "L'angle droit est entre le mur et le sol.",
        explanationIfWrong: "L'angle droit est entre le mur et le sol, donc l'hypoténuse est l'échelle.",
      },
      {
        id: "boss_s2",
        difficulty: "hard",
        type: "short",
        prompt: "À quelle hauteur, en mètres, l'échelle touche-t-elle le mur ?",
        acceptedAnswers: ["4", "4 m", "4m"],
        hint: "Calcule 5² − 3², puis la racine carrée du résultat.",
        explanationIfWrong: "5² − 3² = 25 − 9 = 16, et la racine carrée de 16 est 4. L'échelle touche le mur à 4 m.",
      },
    ],
  },
};
