import Anthropic from "@anthropic-ai/sdk";
import { getVercelOidcToken } from "@vercel/oidc";
import { currentAiTrace, traceAiGeneration, type AiTraceContext } from "@/lib/ai/trace";

/**
 * Every Claude call goes through here. Vercel AI Gateway is tried first: it holds the team's own
 * Anthropic key, so calls draw on the monthly Claude API credit, and it moves to Vercel credits by
 * itself when that runs out. If the Gateway is down or out of credit, the same request is retried
 * once on Nura's own Anthropic key. Only when both fail does the caller get an AiUnavailableError -
 * and then it must say so plainly rather than paper over it with a canned reply (that is how the
 * 2026-10-24 credit outage went unnoticed).
 */

const GATEWAY_BASE_URL = "https://ai-gateway.vercel.sh";

/** Every Nura log line about a Claude outage starts with this, so one search finds them all. */
export const AI_DOWN_LOG_TAG = "[AI DOWN]";

export type AiFailureKind =
  | "billing"
  | "auth"
  | "rate_limit"
  | "overloaded"
  | "server"
  | "network"
  | "timeout"
  | "not_configured"
  | "bad_request";

export class AiUnavailableError extends Error {
  constructor(
    readonly kind: AiFailureKind,
    readonly source: string,
    message: string,
  ) {
    super(message);
    this.name = "AiUnavailableError";
  }
}

/** What went wrong with a Claude call, or null when it isn't an API failure at all. */
export function classifyAiError(err: unknown): AiFailureKind | null {
  if (err instanceof AiUnavailableError) return err.kind;
  if (err instanceof Anthropic.APIConnectionTimeoutError) return "timeout";
  if (err instanceof Anthropic.APIConnectionError) return "network";
  if (!(err instanceof Anthropic.APIError)) return null;
  const status = err.status ?? 0;
  if (status === 402 || /credit balance|billing|payment/i.test(err.message)) return "billing";
  if (status === 401 || status === 403) return "auth";
  if (status === 429) return "rate_limit";
  if (status === 529) return "overloaded";
  if (status >= 500) return "server";
  return "bad_request";
}

/**
 * Failures a second provider can get around. A bad request (malformed tool schema, too many
 * tokens) would fail the same way on the other route, so it isn't retried.
 */
export function isProviderOutage(kind: AiFailureKind | null) {
  return kind !== null && kind !== "bad_request";
}

/** Gateway model ids carry the provider: "claude-sonnet-5" → "anthropic/claude-sonnet-5". */
export function gatewayModelId(model: string) {
  return model.includes("/") ? model : `anthropic/${model}`;
}

function describe(err: unknown) {
  if (err instanceof Anthropic.APIError) return `${err.status ?? "?"} ${err.message}`;
  return err instanceof Error ? `${err.name}: ${err.message}` : String(err);
}

async function gatewayCredential(): Promise<string | null> {
  if (process.env.AI_GATEWAY_API_KEY) return process.env.AI_GATEWAY_API_KEY;
  // On Vercel each function invocation gets a short-lived OIDC token the gateway accepts, so
  // no extra secret is needed in production. Locally it only exists after `vercel env pull`.
  return getVercelOidcToken().catch(() => null);
}

type CreateParams = Anthropic.MessageCreateParamsNonStreaming;

async function viaGateway(params: CreateParams, traced: ReturnType<typeof tracer>): Promise<Anthropic.Message> {
  const credential = await gatewayCredential();
  if (!credential) throw new AiUnavailableError("not_configured", "gateway", "No AI Gateway credential");
  const gateway = new Anthropic({ apiKey: credential, baseURL: GATEWAY_BASE_URL });
  const model = gatewayModelId(params.model);
  return traced(() => gateway.messages.create({ ...params, model }), "gateway", model);
}

/** Runs one model call and sends it to PostHog LLM analytics (lib/ai/trace.ts), reply or failure. */
function tracer(source: string, params: CreateParams, ctx: AiTraceContext) {
  return async (call: () => Promise<Anthropic.Message>, route: "anthropic" | "gateway", model: string) => {
    const started = Date.now();
    const base = { ctx, span: source, model, route, system: params.system, messages: params.messages };
    try {
      const message = await call();
      traceAiGeneration({ ...base, response: message, status: 200, latencyMs: Date.now() - started });
      return message;
    } catch (err) {
      const status = err instanceof Anthropic.APIError ? (err.status ?? 0) : 0;
      traceAiGeneration({ ...base, response: null, status, latencyMs: Date.now() - started, error: describe(err) });
      throw err;
    }
  };
}

/**
 * No Claude call gets fewer than this many output tokens. claude-sonnet-5 can spend most of a small
 * budget thinking before it writes, so a 300-token cap returned half a JSON object and the caller
 * quietly fell back to a template: on 31 Oct 2026 every onboarding Care plan came out generic for
 * that reason (stop_reason max_tokens at 300). Prompts that ask for short replies still stop early;
 * the floor only stops replies being cut off.
 */
export const CLAUDE_MIN_MAX_TOKENS = 2000;

/** AI Gateway first, then Nura's own Anthropic key on an outage. Throws AiUnavailableError if both fail. */
export async function createClaudeMessage(source: string, requested: CreateParams): Promise<Anthropic.Message> {
  const params: CreateParams = { ...requested, max_tokens: Math.max(requested.max_tokens ?? 0, CLAUDE_MIN_MAX_TOKENS) };
  const traced = tracer(source, params, currentAiTrace());
  let gatewayKind: AiFailureKind;
  let gatewayFailure: string;

  try {
    return await viaGateway(params, traced);
  } catch (err) {
    const kind = classifyAiError(err);
    if (!isProviderOutage(kind)) throw err;
    gatewayKind = kind ?? "server";
    gatewayFailure = describe(err);
  }

  const apiKey = process.env.ANTHROPIC_API_KEY;
  try {
    if (!apiKey) throw new AiUnavailableError("not_configured", "anthropic", "ANTHROPIC_API_KEY not set");
    const message = await traced(() => new Anthropic({ apiKey }).messages.create(params), "anthropic", params.model);
    // Off Vercel there is usually no Gateway credential, so going direct is normal there.
    if (gatewayKind !== "not_configured") {
      console.error(
        `${AI_DOWN_LOG_TAG} AI Gateway failed (${gatewayKind}) for ${source}; served via Anthropic direct instead. ${gatewayFailure}`,
      );
    }
    return message;
  } catch (err) {
    const directKind = classifyAiError(err) ?? "server";
    console.error(
      `${AI_DOWN_LOG_TAG} Claude unavailable for ${source}: AI Gateway failed (${gatewayKind}: ${gatewayFailure}) and Anthropic direct failed (${directKind}: ${describe(err)}). Users are seeing the outage reply.`,
    );
    throw new AiUnavailableError(gatewayKind === "not_configured" ? directKind : gatewayKind, source, gatewayFailure);
  }
}

/** Drop-in for `new Anthropic({ apiKey })` at call sites that only use messages.create. */
export function claudeClient(source: string) {
  return {
    messages: {
      create: (params: CreateParams) => createClaudeMessage(source, params),
    },
  };
}

