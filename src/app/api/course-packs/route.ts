import { createClaudeModel } from "@/lib/ai/claude-model";
import { generateCoursePack } from "@/lib/ai/generate-course-pack";
import { handleGenerate, UNEXPECTED_ERROR, type GenerateResponse } from "@/lib/ai/handle-generate";
import { createGenerationStore, createServerClient, verifyStudent } from "@/lib/supabase/server";

/**
 * Limite de Vercel gratuit. Claude a 280 s au plus, la marge laisse toujours le temps de répondre à l'écran.
 * Une page prend 45 à 60 s, l'écran attend jusqu'à 2 minutes en montrant la lecture du cours.
 */
export const maxDuration = 300;

const limitFromEnv = (name: string, fallback: number) => {
  const value = Number.parseInt(process.env[name] ?? "", 10);
  return Number.isInteger(value) && value > 0 ? value : fallback;
};

const bearerToken = (request: Request) =>
  /^bearer\s+(\S+)$/i.exec(request.headers.get("authorization") ?? "")?.[1] ?? null;

/** Les pages du cours, champ `pages` répété dans l'ordre. Un corps illisible donne une liste vide. */
async function readUpload(request: Request): Promise<File[]> {
  try {
    return (await request.formData()).getAll("pages").filter((entry): entry is File => entry instanceof File);
  } catch {
    return [];
  }
}

async function run(request: Request): Promise<GenerateResponse> {
  const client = createServerClient();
  const model = createClaudeModel();
  return handleGenerate(
    { accessToken: bearerToken(request), readPages: () => readUpload(request) },
    {
      verifyUser: (token) => verifyStudent(client, token),
      store: createGenerationStore(client),
      generate: (pages, audience) => generateCoursePack({ model, pages, audience }),
      limits: {
        perStudentPerHour: limitFromEnv("FLAMEL_GENERATIONS_PER_HOUR", 10),
        perAppPerDay: limitFromEnv("FLAMEL_GENERATIONS_PER_DAY", 150),
      },
      now: Date.now,
    },
  );
}

/**
 * POST /api/course-packs, corps en multipart/form-data, champ `pages` répété (1 à 10 photos ou 1 PDF, 4 Mo au total).
 * En-tête `Authorization: Bearer <jeton de la session anonyme Supabase>`.
 * Toujours une réponse JSON, même en cas de panne, pour que l'écran puisse basculer sur Pythagore.
 */
export async function POST(request: Request): Promise<Response> {
  let response: GenerateResponse;
  try {
    response = await run(request);
  } catch (error) {
    console.error("course-packs, panne inattendue", error instanceof Error ? error.message : "inconnue");
    response = UNEXPECTED_ERROR;
  }
  if (response.meta) console.info("course-packs", response.status, JSON.stringify(response.meta));
  return Response.json(response.body, { status: response.status });
}
