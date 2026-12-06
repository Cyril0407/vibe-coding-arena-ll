export const orientationTracks = [
  {
    id: "analyse",
    title: "Analyser et concevoir",
    study: "Sciences et numérique",
    job: "Recherche, ingénierie, développement",
    why: "Tu aimes explorer comment les choses fonctionnent et résoudre des problèmes.",
  },
  {
    id: "creation",
    title: "Créer et imaginer",
    study: "Arts, design et communication",
    job: "Illustration, conception, création de contenus",
    why: "Tu aimes donner forme à des idées et réaliser quelque chose de personnel.",
  },
  {
    id: "relation",
    title: "Aider et transmettre",
    study: "Éducation et sciences humaines",
    job: "Enseignement, médiation, accompagnement",
    why: "Tu aimes échanger, expliquer et comprendre les besoins des autres.",
  },
] as const;

export type OrientationInterest = (typeof orientationTracks)[number]["id"];

export const orientationQuestions = [
  {
    text: "Quelle activité te donne le plus envie de commencer ?",
    choices: ["Résoudre une énigme", "Imaginer une histoire ou une image", "Aider quelqu’un à comprendre"],
  },
  {
    text: "Dans un projet, qu’aimes-tu faire en premier ?",
    choices: ["Chercher comment cela fonctionne", "Proposer des idées originales", "Écouter les besoins de chacun"],
  },
  {
    text: "Quelle expérience aimerais-tu essayer ?",
    choices: ["Construire et tester une solution", "Créer une œuvre ou un objet", "Animer un atelier en groupe"],
  },
  {
    text: "Qu’aimerais-tu retrouver dans tes études ?",
    choices: ["Des problèmes à analyser", "De la place pour inventer", "Des échanges et de la transmission"],
  },
] as const;

export function getOrientationTracks(answers: readonly (OrientationInterest | undefined)[]) {
  return orientationTracks
    .map((track) => ({ ...track, score: answers.filter((answer) => answer === track.id).length }))
    .filter((track) => track.score > 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, 2);
}
