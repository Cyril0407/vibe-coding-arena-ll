import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { coursePackSchema } from "../contracts/course-pack";
import type { CourseModel } from "./generate-course-pack";
import { SYSTEM_PROMPT } from "./prompt";

/** Décision D-011, un seul modèle pour lire le cours et écrire le pack. */
export const COURSE_MODEL = "claude-opus-5-5";

/** La forme du pack imposée à Claude. Longueurs et cohérence sont revérifiées ensuite par parseCoursePack. */
const { schema } = zodOutputFormat(coursePackSchema);

/** Seul le texte après la dernière bascule de modèle compte, celui d'avant vient du modèle qui a refusé. */
export function finalText(content: Anthropic.Beta.BetaContentBlock[]): string {
  const lastFallback = content.map((block) => block.type).lastIndexOf("fallback");
  return content
    .slice(lastFallback + 1)
    .filter((block): block is Anthropic.Beta.BetaTextBlock => block.type === "text")
    .map((block) => block.text)
    .join("");
}

/**
 * Le seul endroit qui parle à l'API Claude. La clé est lue par le SDK dans ANTHROPIC_API_KEY, côté serveur.
 * Si Claude refuse la demande, l'API la relance sur un autre modèle de Claude dans le même appel (fallbacks).
 * Aucune relance automatique du SDK, generateCoursePack décide seul d'une seconde tentative dans son budget de temps.
 */
export function createClaudeModel(client = new Anthropic({ maxRetries: 0 })): CourseModel {
  return {
    async countTokens(messages) {
      const count = await client.beta.messages.countTokens({ model: COURSE_MODEL, system: SYSTEM_PROMPT, messages });
      return count.input_tokens;
    },

    async send(messages, { timeoutMs }) {
      const message = await client.beta.messages
        .stream(
          {
            model: COURSE_MODEL,
            max_tokens: 32_000,
            betas: ["server-side-fallback-2026-07-01"],
            fallbacks: "default",
            thinking: { type: "adaptive" },
            output_config: { effort: "medium", format: { type: "json_schema", schema } },
            system: SYSTEM_PROMPT,
            messages,
          },
          { timeout: Math.max(timeoutMs, 1_000) },
        )
        .finalMessage();

      return {
        stopReason: message.stop_reason ?? "unknown",
        text: finalText(message.content),
        usage: { inputTokens: message.usage.input_tokens, outputTokens: message.usage.output_tokens },
      };
    },
  };
}
