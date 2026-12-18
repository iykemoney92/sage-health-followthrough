import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { generateText } from "ai";
import { MockLanguageModelV4 } from "ai/test";
import { claudeModel, gatewayClaudeModelId, gatewayModelIdFor, hasClaude, hasGatewayAuth, withFallback } from "./claude-model";

const usage = { inputTokens: { total: 1, noCache: 1, cacheRead: undefined, cacheWrite: undefined }, outputTokens: { total: 1, text: 1, reasoning: undefined } };
const answers = (text: string) =>
  new MockLanguageModelV4({ doGenerate: async () => ({ content: [{ type: "text", text }], finishReason: { unified: "stop", raw: "end_turn" }, usage, warnings: [] }) });
const fails = (statusCode: number) =>
  new MockLanguageModelV4({ doGenerate: async () => { throw Object.assign(new Error("no"), { statusCode }); } });

beforeEach(() => {
  for (const key of ["VERCEL", "VERCEL_OIDC_TOKEN", "AI_GATEWAY_API_KEY", "AI_GATEWAY_MODEL", "AI_GATEWAY_VISION_MODEL", "ANTHROPIC_API_KEY", "ANTHROPIC_MODEL"]) vi.stubEnv(key, "");
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe("choosing the Claude route", () => {
  it("knows a live Vercel function can use the Gateway though VERCEL_OIDC_TOKEN is not in its environment", () => {
    expect(hasGatewayAuth()).toBe(false);
    expect(hasClaude()).toBe(false);
    vi.stubEnv("VERCEL", "1");
    expect(hasGatewayAuth()).toBe(true);
  });

  it("explains on AI_GATEWAY_MODEL, reads on AI_GATEWAY_VISION_MODEL, and copies the direct model when neither is set", () => {
    expect(gatewayModelIdFor("claude-sonnet-4-5-20250929")).toBe("anthropic/claude-sonnet-4.5");
    expect(gatewayModelIdFor("claude-opus-5")).toBe("anthropic/claude-opus-5");
    vi.stubEnv("ANTHROPIC_MODEL", "claude-sonnet-5");
    expect(gatewayClaudeModelId("explain")).toBe("anthropic/claude-sonnet-5");
    vi.stubEnv("AI_GATEWAY_MODEL", "anthropic/claude-opus-5");
    expect(gatewayClaudeModelId("explain")).toBe("anthropic/claude-opus-5");
    expect(gatewayClaudeModelId("read")).toBe("anthropic/claude-opus-5");
    vi.stubEnv("AI_GATEWAY_VISION_MODEL", "anthropic/claude-sonnet-5");
    expect(gatewayClaudeModelId("read")).toBe("anthropic/claude-sonnet-5");
  });

  it("never uses the retired Sonnet 4.5, even when ANTHROPIC_MODEL still names it", () => {
    expect(gatewayClaudeModelId("explain")).toBe("anthropic/claude-sonnet-4.6");
    vi.stubEnv("ANTHROPIC_MODEL", "claude-sonnet-4-5-20250929");
    expect(gatewayClaudeModelId("explain")).toBe("anthropic/claude-sonnet-4.6");
    vi.stubEnv("ANTHROPIC_API_KEY", "test-only");
    expect((claudeModel("explain") as { modelId: string }).modelId).toBe("claude-sonnet-4-6");
  });

  it("tries the Gateway first on Vercel and wraps both routes", () => {
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("ANTHROPIC_API_KEY", "test-only");
    const wrapped: string[] = [];
    claudeModel("explain", (model) => {
      wrapped.push((model as { provider: string }).provider.split(".")[0]);
      return model;
    });
    expect(wrapped).toEqual(["gateway", "anthropic"]);
  });

  it("goes direct where there is no Gateway login", () => {
    vi.stubEnv("ANTHROPIC_API_KEY", "test-only");
    expect((claudeModel("explain") as { provider: string }).provider).toMatch(/^anthropic/);
  });
});

describe("withFallback", () => {
  const ask = (model: Parameters<typeof generateText>[0]["model"]) => generateText({ model, prompt: "hi", maxRetries: 0 });

  it("does not touch the second route when the first answers", async () => {
    const second = answers("direct");
    expect((await ask(withFallback(answers("gateway"), second))).text).toBe("gateway");
    expect(second.doGenerateCalls).toHaveLength(0);
  });

  it("answers on the direct key when the Gateway is out of credit", async () => {
    expect((await ask(withFallback(fails(402), answers("direct")))).text).toBe("direct");
  });

  it("does not repeat a bad request", async () => {
    const second = answers("direct");
    await expect(ask(withFallback(fails(400), second))).rejects.toThrow();
    expect(second.doGenerateCalls).toHaveLength(0);
  });
});
