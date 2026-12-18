import { anthropic } from "@ai-sdk/anthropic";
import { gateway, wrapLanguageModel, type LanguageModel } from "ai";

/**
 * Which Claude route Clariti uses. Vercel AI Gateway is tried first: it holds the team's own
 * Anthropic key, so calls draw on the monthly Claude API credit, and it moves to Vercel credits
 * by itself when that runs out. If the Gateway is down or out of credit, the same request is
 * retried on Clariti's own Anthropic key.
 *
 * On Vercel the Gateway signs in with the function's OIDC token, which arrives as a request
 * header at runtime and not as an environment variable, so VERCEL_OIDC_TOKEN alone can't tell
 * whether the Gateway is usable there.
 */

/** Anthropic retired Sonnet 4.5 on 30 Nov 2026, so it is never used, even if ANTHROPIC_MODEL still names it. */
const DEFAULT_MODEL = "claude-sonnet-4-6";

function directModelId(): string {
  const wanted = process.env.ANTHROPIC_MODEL?.trim();
  return !wanted || /^claude-sonnet-4-5\b/.test(wanted) ? DEFAULT_MODEL : wanted;
}

type ModelObject = Exclude<LanguageModel, string>;

export function hasGatewayAuth(): boolean {
  return Boolean(process.env.VERCEL || process.env.VERCEL_OIDC_TOKEN || process.env.AI_GATEWAY_API_KEY);
}

export function hasClaude(): boolean {
  return hasGatewayAuth() || Boolean(process.env.ANTHROPIC_API_KEY);
}

/** "claude-sonnet-4-5-20250929" → "anthropic/claude-sonnet-4.5": the Gateway's name for a direct model. */
export function gatewayModelIdFor(directModelId: string): string {
  if (directModelId.includes("/")) return directModelId;
  return `anthropic/${directModelId.replace(/-\d{8}$/, "").replace(/(\d)-(\d)/g, "$1.$2")}`;
}

/** What the call is for: explaining (analysis, chat, video script) or reading text off a document. */
export type ClaudeTask = "explain" | "read";

/** The Gateway model for a task. See "Language models" in docs/RELEASE_RUNBOOK.md for why they differ. */
export function gatewayClaudeModelId(task: ClaudeTask): string {
  const explain = process.env.AI_GATEWAY_MODEL?.trim();
  const read = process.env.AI_GATEWAY_VISION_MODEL?.trim();
  return (task === "read" ? read || explain : explain) || gatewayModelIdFor(directModelId());
}

/** A bad request fails the same way on both routes, and an aborted one is no longer wanted. */
function worthRetrying(error: unknown): boolean {
  if (error instanceof Error && error.name === "AbortError") return false;
  const status = (error as { statusCode?: unknown })?.statusCode;
  return status !== 400 && status !== 413 && status !== 422;
}

/** `primary`, with the same call repeated on `fallback` when it throws. */
export function withFallback(primary: ModelObject, fallback: ModelObject): ModelObject {
  return wrapLanguageModel({
    model: primary as Parameters<typeof wrapLanguageModel>[0]["model"],
    middleware: {
      specificationVersion: "v4",
      wrapGenerate: async ({ doGenerate, params }) => {
        try {
          return await doGenerate();
        } catch (error) {
          if (!worthRetrying(error)) throw error;
          console.error("[clariti ai] AI Gateway failed; retrying on Anthropic direct:", error instanceof Error ? error.name : "error");
          return (fallback as unknown as { doGenerate: (p: typeof params) => ReturnType<typeof doGenerate> }).doGenerate(params);
        }
      },
    },
  });
}

/** `wrap` is applied to each route on its own, so a failed first try and the answer are both traced. */
export function claudeModel(task: ClaudeTask, wrap: (model: LanguageModel) => LanguageModel = (model) => model): LanguageModel {
  const direct = () => wrap(anthropic(directModelId()));
  if (!hasGatewayAuth()) return direct();
  const first = wrap(gateway(gatewayClaudeModelId(task)));
  if (!process.env.ANTHROPIC_API_KEY) return first;
  const second = direct();
  if (typeof first === "string" || typeof second === "string") return first;
  return withFallback(first, second);
}
