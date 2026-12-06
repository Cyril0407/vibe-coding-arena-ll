import { z } from "zod";
import { correctlySpelledNumber, misspelledNumber } from "./french-numbers";

/**
 * Contrat du pack de cours, la seule source de vérité entre le moteur IA et les écrans.
 *
 * Le pack est produit une fois par l'IA à partir d'un cours (photo ou PDF).
 * Il ne contient aucun vocabulaire d'univers : l'habillage (cœurs, coque, PNJ) vient du JSON d'univers.
 * Cette règle est donnée au modèle dans la consigne de génération, elle n'est pas vérifiée ici,
 * car un mot comme « cœur » est légitime dans un cours de biologie.
 *
 * Le pack est la dernière barrière devant une sortie d'IA manipulée par un cours piégé :
 * chaque texte est borné, non vide, sans lien, sans balise HTML et sans caractère invisible.
 *
 * La sortie structurée de l'API Claude n'impose ni les longueurs, ni le nombre d'éléments au-delà de 1,
 * ni les règles de cohérence (checkIntegrity). Le moteur IA doit donc toujours revalider avec
 * parseCoursePack et renvoyer le message d'erreur au modèle en cas d'échec.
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
export const MAX_ACCEPTED_ANSWERS = 5;
export const MIN_AGE = 6;
export const MAX_AGE = 99;
/** Taille maximale du pack sérialisé, environ 30 % au-dessus d'un pack de 4 notions bien rempli. */
export const MAX_PACK_CHARS = 40_000;

/** Longueur maximale de chaque texte, en caractères, calibrée pour un cours de collège ou de lycée. */
export const TEXT_LIMITS = {
  id: 40,
  title: 120,
  subject: 60,
  level: 40,
  summary: 200,
  explanation: 1200,
  bossIntro: 600,
  prompt: 300,
  hint: 200,
  explanationIfWrong: 400,
  choice: 120,
  answer: 120,
  objectName: 40,
} as const;

const INVISIBLE_OR_CONTROL = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2060-\u2069\uFEFF]/u;
const LINK = /(https?:\/\/|www\.|javascript:|data:|\]\()/iu;
const HTML_TAG = /<\/?(script|iframe|img|svg|style|object|embed|link|meta|form|input|a)\b[^<>]*>/iu;
const ID_FORMAT = /^[a-z0-9_-]+$/u;
/** Le pack est en français : alphabet latin, chiffres, ponctuation et symboles, plus le grec des maths (π, Δ). */
const FOREIGN_SCRIPT = /[^\p{Script=Latin}\p{Script=Greek}\p{Script=Common}\p{Script=Inherited}]/u;

/** Texte affiché à l'élève : non vide, borné, sans lien, sans balise, sans caractère invisible. */
const text = (max: number) =>
  z
    .string()
    .trim()
    .min(1, "Texte vide")
    .max(max, `Texte trop long, ${max} caractères au plus`)
    .refine((value) => !INVISIBLE_OR_CONTROL.test(value), "Caractère invisible ou de contrôle interdit")
    .refine((value) => !FOREIGN_SCRIPT.test(value), "Caractère d'une autre écriture que le français interdit")
    .refine((value) => !LINK.test(value), "Lien interdit")
    .refine((value) => !HTML_TAG.test(value), "Balise HTML interdite");

const identifier = z
  .string()
  .min(1, "Identifiant vide")
  .max(TEXT_LIMITS.id)
  .refine((value) => ID_FORMAT.test(value), "Identifiant en minuscules, chiffres, - et _ seulement");

export const difficultySchema = z.enum(["easy", "medium", "hard"]);

const questionBase = {
  id: identifier.describe("Identifiant stable et unique dans le pack, par exemple n1_q2."),
  difficulty: difficultySchema,
  prompt: text(TEXT_LIMITS.prompt).describe("L'énoncé de la question, adressé à l'élève."),
  hint: text(TEXT_LIMITS.hint).describe("Indice affiché par le joker Indice, sans donner la réponse."),
  explanationIfWrong: text(TEXT_LIMITS.explanationIfWrong).describe(
    "Correction courte affichée après une mauvaise réponse.",
  ),
};

export const mcqQuestionSchema = z.object({
  ...questionBase,
  type: z.literal("mcq"),
  choices: z.array(text(TEXT_LIMITS.choice)).length(MCQ_CHOICES).describe("4 choix, tous différents."),
  answerIndex: z.number().int().min(0).max(MCQ_CHOICES - 1),
});

export const shortQuestionSchema = z.object({
  ...questionBase,
  type: z.literal("short"),
  acceptedAnswers: z
    .array(text(TEXT_LIMITS.answer))
    .min(1)
    .max(MAX_ACCEPTED_ANSWERS)
    .describe("Réponses acceptées, de la plus attendue à la plus tolérée, sans faute."),
});

export const questionSchema = z.discriminatedUnion("type", [mcqQuestionSchema, shortQuestionSchema]);

export const notionSchema = z.object({
  id: identifier.describe("Identifiant stable et unique dans le pack, par exemple n1."),
  title: text(TEXT_LIMITS.title),
  summary: text(TEXT_LIMITS.summary).describe("La notion en une phrase."),
  explanation: text(TEXT_LIMITS.explanation).describe("Explication principale, dite par un PNJ enseignant."),
  altExplanation: text(TEXT_LIMITS.explanation).describe(
    "Autre façon d'expliquer, avec un exemple concret, utilisée après une défaite.",
  ),
  questions: z
    .array(questionSchema)
    .length(QUESTIONS_PER_NOTION)
    .describe("Dans cet ordre, une question facile en QCM, une moyenne, une difficile en réponse courte."),
});

export const bossSchema = z.object({
  title: text(TEXT_LIMITS.title),
  intro: text(TEXT_LIMITS.bossIntro).describe("La mise en situation du problème final, sans vocabulaire d'univers."),
  notionIds: z.array(identifier).min(1).max(MAX_NOTIONS).describe("Les notions mobilisées, sans doublon."),
  steps: z
    .array(questionSchema)
    .min(1)
    .max(MAX_BOSS_STEPS)
    .describe("Une étape par question, chaque étape fait perdre 1 PV au boss."),
});

/** À qui s'adresse le pack. Le serveur le remplit depuis le profil de l'élève, jamais depuis Claude. */
export const audienceSchema = z.object({
  age: z.number().int().min(MIN_AGE).max(MAX_AGE),
  level: text(TEXT_LIMITS.level).describe("Le niveau scolaire ou la situation, par exemple 4e ou adulte."),
});

const LINE_BREAK = /[\n\r\u2028\u2029]/u;

/**
 * Ce que montre la photo (D-027). Un objet est nommé pour que l'écran demande à l'élève s'il veut quand même jouer,
 * l'aventure porte alors sur l'objet lui-même. Une personne n'est jamais décrite, le serveur refuse le pack.
 * Champ optionnel : un pack enregistré avant D-027 se lit comme un cours.
 */
export const courseSourceSchema = z
  .discriminatedUnion("kind", [
    z.object({ kind: z.literal("course") }),
    z.object({
      kind: z.literal("object"),
      objectName: text(TEXT_LIMITS.objectName)
        .refine((value) => !LINE_BREAK.test(value), "Nom d'objet sur une seule ligne")
        .describe("Le nom de l'objet avec son article, en 1 à 4 mots, par exemple un cookie."),
    }),
    z.object({ kind: z.literal("person") }),
  ])
  .describe("course pour un cours, object pour un objet sans personne, person pour une photo de personne.");

const packShape = z.object({
  schemaVersion: z.literal(COURSE_PACK_SCHEMA_VERSION),
  title: text(TEXT_LIMITS.title),
  subject: text(TEXT_LIMITS.subject).describe("La matière, par exemple Mathématiques."),
  courseDifficulty: difficultySchema,
  audience: audienceSchema,
  notions: z.array(notionSchema).min(MIN_NOTIONS).max(MAX_NOTIONS),
  boss: bossSchema,
  source: courseSourceSchema.optional(),
});

type PackShape = z.infer<typeof packShape>;
type Path = (string | number)[];

const EXPECTED_ORDER = ["easy", "medium", "hard"] as const;

function checkNotionQuestions(pack: PackShape, ctx: z.RefinementCtx): void {
  pack.notions.forEach((notion, n) => {
    notion.questions.forEach((question, q) => {
      const path = ["notions", n, "questions", q];
      if (question.difficulty !== EXPECTED_ORDER[q]) {
        ctx.addIssue({ code: "custom", message: `Difficulté attendue : ${EXPECTED_ORDER[q]}`, path: [...path, "difficulty"] });
      }
    });
    const [easy, , hard] = notion.questions;
    if (easy?.type !== "mcq") {
      ctx.addIssue({ code: "custom", message: "La question facile doit être un QCM", path: ["notions", n, "questions", 0, "type"] });
    }
    if (hard?.type !== "short") {
      ctx.addIssue({ code: "custom", message: "La question difficile doit être à réponse courte", path: ["notions", n, "questions", 2, "type"] });
    }
  });
}

/**
 * Les bonnes réponses sont ce que l'élève apprend : un nombre écrit en lettres doit l'être sans faute.
 * Sonnet a accepté « deux-cents-quarante-cinq » et « trois-cent-quatre-vingt » lors des essais du 2026-12-05.
 */
function checkAnswerSpelling(question: PackShape["boss"]["steps"][number], path: Path, ctx: z.RefinementCtx): void {
  const answers = question.type === "mcq" ? [question.choices[question.answerIndex] ?? ""] : question.acceptedAnswers;
  answers.forEach((answer) => {
    const expected = misspelledNumber(answer);
    if (expected) {
      ctx.addIssue({
        code: "custom",
        message: `Faute dans une bonne réponse, « ${answer} » s'écrit « ${expected} »`,
        path,
      });
    }
  });
}

function checkMcqChoices(question: PackShape["boss"]["steps"][number], path: Path, ctx: z.RefinementCtx): void {
  if (question.type !== "mcq") return;
  const normalized = question.choices.map((choice) => choice.toLocaleLowerCase("fr"));
  if (new Set(normalized).size !== normalized.length) {
    ctx.addIssue({ code: "custom", message: "Deux choix identiques dans le QCM", path: [...path, "choices"] });
  }
  const firstChoiceOfValue = new Map<number, string>();
  question.choices.forEach((choice) => {
    const value = correctlySpelledNumber(choice);
    if (value === null) return;
    const twin = firstChoiceOfValue.get(value);
    if (twin === undefined) {
      firstChoiceOfValue.set(value, choice);
      return;
    }
    ctx.addIssue({
      code: "custom",
      message: `Les choix « ${twin} » et « ${choice} » sont deux écritures justes du même nombre, l'élève qui prend l'autre serait compté faux. Garde la bonne réponse et remplace l'autre choix par une écriture vraiment fausse (faute d'accord ou de trait d'union, par exemple).`,
      path: [...path, "choices"],
    });
  });
}

/** Vérifie ce que la forme seule ne peut pas garantir : identifiants uniques, renvois valides, ordre des difficultés. */
function checkIntegrity(pack: PackShape, ctx: z.RefinementCtx): void {
  const notionIds = new Set<string>();
  const allIds = new Set<string>();

  const claim = (id: string, path: Path) => {
    if (allIds.has(id)) ctx.addIssue({ code: "custom", message: `Identifiant en double : ${id}`, path });
    allIds.add(id);
  };

  pack.notions.forEach((notion, n) => {
    claim(notion.id, ["notions", n, "id"]);
    notionIds.add(notion.id);
    notion.questions.forEach((question, q) => {
      const path = ["notions", n, "questions", q];
      claim(question.id, [...path, "id"]);
      checkMcqChoices(question, path, ctx);
      checkAnswerSpelling(question, path, ctx);
    });
  });
  pack.boss.steps.forEach((step, s) => {
    claim(step.id, ["boss", "steps", s, "id"]);
    checkMcqChoices(step, ["boss", "steps", s], ctx);
    checkAnswerSpelling(step, ["boss", "steps", s], ctx);
  });

  const bossNotions = new Set<string>();
  pack.boss.notionIds.forEach((id, i) => {
    if (bossNotions.has(id)) ctx.addIssue({ code: "custom", message: `Notion répétée dans le boss : ${id}`, path: ["boss", "notionIds", i] });
    bossNotions.add(id);
    if (!notionIds.has(id)) ctx.addIssue({ code: "custom", message: `Notion inconnue : ${id}`, path: ["boss", "notionIds", i] });
  });

  checkNotionQuestions(pack, ctx);

  if (JSON.stringify(pack).length > MAX_PACK_CHARS) {
    ctx.addIssue({ code: "custom", message: `Pack trop volumineux, ${MAX_PACK_CHARS} caractères au plus`, path: [] });
  }
}

/** Un pack fait d'une photo de personne n'est jamais gardé ni affiché (D-027) : le contrat le refuse au cache, à la reprise et à l'écran. */
export const coursePackSchema = packShape.superRefine((pack, ctx) => {
  if (pack.source?.kind === "person") {
    ctx.addIssue({ code: "custom", message: "Une photo de personne ne devient jamais un pack", path: ["source"] });
    return;
  }
  checkIntegrity(pack, ctx);
});

/** La forme imposée à Claude : la source y est obligatoire, pour qu'il dise toujours ce que montre la photo. */
export const generatedCoursePackSchema = packShape.extend({ source: courseSourceSchema }).superRefine(checkIntegrity);

export type ParseCoursePackResult =
  | { ok: true; pack: CoursePack }
  | { ok: false; message: string; issues: z.core.$ZodIssue[] };

/** Valide un pack inconnu, et rend en cas d'échec un message lisible à renvoyer au modèle pour correction. */
export function parseCoursePack(input: unknown): ParseCoursePackResult {
  const result = coursePackSchema.safeParse(input);
  if (result.success) return { ok: true, pack: result.data };
  return { ok: false, message: z.prettifyError(result.error), issues: result.error.issues };
}

/** Le nom de l'objet photographié à la place d'un cours, ou null pour un vrai cours. */
export const objectNameOf = (pack: CoursePack): string | null =>
  pack.source?.kind === "object" ? pack.source.objectName : null;

export const isMcq = (question: Question): question is McqQuestion => question.type === "mcq";

export type Difficulty = z.infer<typeof difficultySchema>;
export type McqQuestion = z.infer<typeof mcqQuestionSchema>;
export type ShortQuestion = z.infer<typeof shortQuestionSchema>;
export type Question = z.infer<typeof questionSchema>;
export type Notion = z.infer<typeof notionSchema>;
export type Boss = z.infer<typeof bossSchema>;
export type CoursePack = z.infer<typeof coursePackSchema>;
export type CourseSource = z.infer<typeof courseSourceSchema>;
