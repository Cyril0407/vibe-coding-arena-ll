import { z } from "zod";

/**
 * Contrat du pack de cours, la seule source de vérité entre le moteur IA et les écrans.
 *
 * Le pack est produit une fois par l'IA à partir d'un cours (photo ou PDF).
 * Il ne contient aucun vocabulaire d'univers : l'habillage (cœurs, coque, PNJ) vient du JSON d'univers.
 * Un même pack se joue donc dans n'importe quel univers.
 *
 * Changer ce fichier suit COMMUNICATION.md §8 : pull request étiquetée `contrat`,
 * ajout d'abord en champ optionnel, jamais de renommage sans accord des deux côtés.
 */

export const COURSE_PACK_SCHEMA_VERSION = 1;

export const MIN_NOTIONS = 2;
export const MAX_NOTIONS = 4;
export const QUESTIONS_PER_NOTION = 3;
export const MCQ_CHOICES = 4;
export const MAX_BOSS_STEPS = 3;

export const difficultySchema = z.enum(["easy", "medium", "hard"]);

const questionBase = {
  id: z.string().describe("Identifiant stable et unique dans le pack, par exemple n1_q2."),
  difficulty: difficultySchema,
  prompt: z.string().describe("L'énoncé de la question, adressé à l'élève."),
  hint: z.string().describe("Indice affiché par le joker Indice, sans donner la réponse."),
  explanationIfWrong: z.string().describe("Correction courte affichée après une mauvaise réponse."),
};

export const mcqQuestionSchema = z.object({
  ...questionBase,
  type: z.literal("mcq"),
  choices: z.array(z.string()).length(MCQ_CHOICES),
  answerIndex: z.number().int().min(0).max(MCQ_CHOICES - 1),
});

export const shortQuestionSchema = z.object({
  ...questionBase,
  type: z.literal("short"),
  acceptedAnswers: z
    .array(z.string())
    .min(1)
    .describe("Réponses acceptées, de la plus attendue à la plus tolérée, sans faute."),
});

export const questionSchema = z.discriminatedUnion("type", [mcqQuestionSchema, shortQuestionSchema]);

export const notionSchema = z.object({
  id: z.string().describe("Identifiant stable et unique dans le pack, par exemple n1."),
  title: z.string(),
  summary: z.string().describe("La notion en une phrase."),
  explanation: z.string().describe("Explication principale, dite par un PNJ enseignant."),
  altExplanation: z
    .string()
    .describe("Autre façon d'expliquer, avec un exemple concret, utilisée après une défaite."),
  questions: z
    .array(questionSchema)
    .length(QUESTIONS_PER_NOTION)
    .describe("Une question facile, une moyenne, une difficile, dans cet ordre."),
});

export const bossSchema = z.object({
  title: z.string(),
  intro: z.string().describe("La mise en situation du problème final, sans vocabulaire d'univers."),
  notionIds: z.array(z.string()).min(1),
  steps: z
    .array(questionSchema)
    .min(1)
    .max(MAX_BOSS_STEPS)
    .describe("Une étape par question, chaque étape fait perdre 1 PV au boss."),
});

const packShape = z.object({
  schemaVersion: z.literal(COURSE_PACK_SCHEMA_VERSION),
  title: z.string(),
  subject: z.string().describe("La matière, par exemple Mathématiques."),
  courseDifficulty: difficultySchema,
  audience: z.object({
    age: z.number().int().min(6).max(99),
    level: z.string().describe("Le niveau scolaire ou la situation, par exemple 4e ou adulte."),
  }),
  notions: z.array(notionSchema).min(MIN_NOTIONS).max(MAX_NOTIONS),
  boss: bossSchema,
});

/** Vérifie ce que la forme seule ne peut pas garantir : identifiants uniques et renvois valides. */
function checkIntegrity(pack: z.infer<typeof packShape>, ctx: z.RefinementCtx): void {
  const notionIds = new Set<string>();
  const questionIds = new Set<string>();

  const claim = (set: Set<string>, id: string, path: (string | number)[]) => {
    if (set.has(id)) ctx.addIssue({ code: "custom", message: `Identifiant en double : ${id}`, path });
    set.add(id);
  };

  pack.notions.forEach((notion, n) => {
    claim(notionIds, notion.id, ["notions", n, "id"]);
    notion.questions.forEach((question, q) => {
      claim(questionIds, question.id, ["notions", n, "questions", q, "id"]);
    });
  });
  pack.boss.steps.forEach((step, s) => claim(questionIds, step.id, ["boss", "steps", s, "id"]));

  pack.boss.notionIds.forEach((id, i) => {
    if (!notionIds.has(id)) {
      ctx.addIssue({ code: "custom", message: `Notion inconnue : ${id}`, path: ["boss", "notionIds", i] });
    }
  });
}

export const coursePackSchema = packShape.superRefine(checkIntegrity);

export type Difficulty = z.infer<typeof difficultySchema>;
export type McqQuestion = z.infer<typeof mcqQuestionSchema>;
export type ShortQuestion = z.infer<typeof shortQuestionSchema>;
export type Question = z.infer<typeof questionSchema>;
export type Notion = z.infer<typeof notionSchema>;
export type Boss = z.infer<typeof bossSchema>;
export type CoursePack = z.infer<typeof coursePackSchema>;
