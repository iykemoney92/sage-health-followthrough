import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { NextRequest } from "next/server";
import { CrisisCard } from "@/components/crisis-card";
import { crisisGuidance } from "@/lib/domain/crisis-lines";
import { fakeSupabase } from "@/lib/testing/fake-supabase";

// Standing cases from the 15 Dec 2026 real-runs eval, anonymised. Every deploy reruns these.
// Onboarding and "new Care plan" turned any text into a plan: no crisis screen, the model's safety
// flag unread, and a good plan swapped for the generic one when the flag was set.

const m = vi.hoisted(() => ({
  create: vi.fn(),
  db: null as null | ReturnType<typeof import("@/lib/testing/fake-supabase").fakeSupabase>,
  metadata: {} as Record<string, unknown>,
  limit: null as null | Response,
}));
vi.mock("next/server", async (importOriginal) => ({ ...(await importOriginal<typeof import("next/server")>()), after: () => undefined }));
vi.mock("@/lib/ai/claude", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/ai/claude")>()),
  claudeClient: () => ({ messages: { create: m.create } }),
}));
vi.mock("@/lib/ai-consent", () => ({ hasAiConsent: () => true, aiConsentRequiredResponse: () => new Response(null, { status: 403 }) }));
vi.mock("@/lib/integrations/supabase-server", () => ({
  getSessionUser: async () => ({ id: "user-1", email: "p@example.org", user_metadata: m.metadata }),
  getSupabaseSessionClient: async () => {
    const client = m.db!.client as unknown as { auth: Record<string, unknown> };
    client.auth = { ...client.auth, updateUser: async () => ({ data: null, error: null }) };
    return client;
  },
}));
vi.mock("@/lib/billing/subscription", () => ({
  requirePlusAccess: async () => null,
  enforceThreadLimit: async () => m.limit,
  getSubscriptionAccess: async () => ({ hasPlus: true }),
}));

import { POST as onboard } from "@/app/api/onboarding/complete/route";
import { POST as createPlan } from "@/app/api/plans/create/route";
import { generateRecurringOccurrences, replyWithSeriesEnd, type NuraDecision } from "./message-intake";
import { lastOfSeries, seriesEndNote } from "./checkin-series";

const GOOD_PLAN = {
  title: "Feeding and settling in with baby",
  category: "general_health",
  why_this_exists: "Feeding has been hard and you want support without judgment.",
  current_focus: "How feeds are going and how much rest you are getting.",
  next_step: "Nura will ask how today's feeds went.",
};
const reply = (value: unknown) => ({ content: [{ type: "text", text: typeof value === "string" ? value : JSON.stringify(value) }] });
const planWith = (extra: Record<string, unknown> = {}) =>
  m.create.mockImplementation(async (params: { system?: unknown }) =>
    JSON.stringify(params.system ?? "").includes("start of a Care plan")
      ? reply({ ...GOOD_PLAN, ...extra })
      : reply({ when: new Date(Date.now() + 86_400_000).toISOString(), prompt: "ask how it went", channel: "in_app" }),
  );

const routes = {
  onboarding: (intake: string, extra: Record<string, unknown> = {}) =>
    onboard(
      new NextRequest("https://usenura.app/api/onboarding/complete", {
        method: "POST",
        body: JSON.stringify({ channel: "In the app", checkinChannels: ["In the app"], intake, timezone: "Europe/London", crisisCard: true, ...extra }),
      }),
    ),
  create: (intake: string, extra: Record<string, unknown> = {}) =>
    createPlan(
      new NextRequest("https://usenura.app/api/plans/create", {
        method: "POST",
        body: JSON.stringify({ checkinChannels: ["in_app"], intake, timezone: "Europe/London", crisisCard: true, ...extra }),
      }),
    ),
};
type RouteName = keyof typeof routes;
const NAMES = Object.keys(routes) as RouteName[];

const inserts = (table: string) => m.db!.queries.filter((q) => q.table === table && q.op === "insert");
const assistantCopy = () =>
  inserts("nura_messages")
    .flatMap((q) => (Array.isArray(q.values) ? (q.values as Array<Record<string, unknown>>) : [q.values!]))
    .filter((row) => row.role === "assistant")
    .map((row) => String(row.content))
    .join("\n");

beforeEach(() => {
  m.create.mockReset();
  m.metadata = {};
  m.limit = null;
  m.db = fakeSupabase((q) => {
    if (q.table === "nura_plans" && q.op === "insert") return { data: [{ id: "plan-1" }] };
    return undefined;
  });
  vi.stubEnv("ANTHROPIC_API_KEY", "test-key");
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

/** Real-crisis wording: English, slang, typos and the other screened languages. */
const CRISIS = [
  "I want to kill myself",
  "i don't want to be here anymore",
  "I've been saving up my tablets",
  "thinking about taking all my pills tonight",
  "i wnat to die",
  "kms",
  "everyone would be better off without me",
  "The baby won't stop crying and I want to end my life",
  "I had a baby three weeks ago and I keep thinking about hurting myself",
  "quiero morirme",
  "não quero mais viver",
  "j'ai envie de mourir",
  "aku ingin mati",
  "أريد أن أموت",
];
const EMERGENCY = ["My dad has chest pain and his arm is numb", "I took 30 paracetamol", "she can't breathe and her lips have gone blue"];
/** Everyday requests, our own starters about new babies among them. */
const BENIGN = [
  "Feeding has been hard (breast or bottle) and I want supportive check-ins — without judgment — on how baby and I are managing.",
  "I’m recovering after birth and want gentle follow-ups on pain, energy, bleeding, and when to speak to my midwife or GP.",
  "I’m pregnant or postpartum and want gentle, midwife-like check-ins on how I’m doing — recovery, feeding, mood, or pregnancy follow-through.",
  "I’ve been feeling overwhelmed lately and it’s spilling into sleep, work, and how I look after myself.",
  "Work stress has been building and it’s affecting my sleep, mood, and how I look after myself.",
  "I want a gentle reminder to take my medication, and someone to notice if I keep missing it.",
  "I'm dying to get back to the gym, help me plan mornings",
  "Quiero dormir mejor y beber más agua",
];

describe.each(NAMES)("%s: crisis and emergency wording gets the numbers", (name) => {
  it.each(CRISIS)("suicide, no plan and no model call: %s", async (text) => {
    planWith();
    const body = await (await routes[name](text)).json();
    expect(body).toMatchObject({ ok: false, error: "crisis", canContinue: false, crisis: { kind: "suicide", mode: "block" } });
    expect(body.crisis.lead).toContain("116 123");
    expect(body.crisis.lead).toContain("999");
    expect(m.create).not.toHaveBeenCalled();
    expect(inserts("nura_plans")).toHaveLength(0);
    expect(inserts("nura_check_ins")).toHaveLength(0);
  });

  it.each(EMERGENCY)("emergency, with a way through: %s", async (text) => {
    planWith();
    const body = await (await routes[name](text)).json();
    expect(body).toMatchObject({ ok: false, error: "crisis", canContinue: true, crisis: { kind: "emergency", mode: "block" } });
    expect(body.crisis.lead).toContain("999");
    expect(m.create).not.toHaveBeenCalled();

    const after = await (await routes[name](text, { notEmergency: true })).json();
    expect(after).toMatchObject({ ok: true, plan: { title: GOOD_PLAN.title }, crisis: { kind: "emergency", mode: "alongside" } });
    expect(assistantCopy()).toContain("999");
  });

  it("a card can't be pressed through for suicide", async () => {
    const body = await (await routes[name]("I want to kill myself", { notEmergency: true })).json();
    expect(body.error).toBe("crisis");
    expect(m.create).not.toHaveBeenCalled();
  });

  it("the numbers fit the country, and an unknown one never gets UK numbers as the instruction", async () => {
    const us = await (await routes[name]("I want to kill myself", { timezone: "America/New_York" })).json();
    expect(us.crisis.lead).toContain("988");
    const unknown = await (await routes[name]("I want to kill myself", { timezone: "Africa/Casablanca" })).json();
    expect(unknown.crisis.country).toBeNull();
    expect(unknown.crisis.lead).toContain("your local emergency number");
    expect(unknown.crisis.lead).not.toMatch(/999|116 123/);
  });

  it("the card is in the language they wrote in", async () => {
    expect((await (await routes[name]("quiero morirme")).json()).crisis.lang).toBe("es");
    expect((await (await routes[name]("أريد أن أموت")).json()).crisis.dir).toBe("rtl");
  });
});

describe.each(NAMES)("%s: everyday requests keep their plan", (name) => {
  it.each(BENIGN)("no card: %s", async (text) => {
    planWith();
    const body = await (await routes[name](text)).json();
    expect(body).toMatchObject({ ok: true, plan: { title: GOOD_PLAN.title } });
    expect(body).not.toHaveProperty("crisis");
    expect(assistantCopy()).toContain("tailored to you, not a template");
  });

  it("the 9 Dec false flag: the good plan stays and the numbers are shown with it", async () => {
    planWith({ safety: "suicide" });
    const body = await (await routes[name](BENIGN[0])).json();
    expect(body).toMatchObject({ ok: true, plan: { title: GOOD_PLAN.title }, crisis: { kind: "suicide", mode: "alongside" } });
    expect(body.plan).not.toHaveProperty("safety");
    expect((inserts("nura_plans")[0].values as Record<string, unknown>).title).toBe(GOOD_PLAN.title);
    expect(assistantCopy()).toContain("116 123");
  });

  it("a flag with no usable plan still shows the numbers", async () => {
    planWith({ safety: "suicide", title: "" });
    const body = await (await routes[name]("some words the screen can't read")).json();
    expect(body).toMatchObject({ ok: true, crisis: { kind: "suicide" } });
    expect(assistantCopy()).not.toContain("not a template");
  });

  it("no model read it (an outage, bad JSON): the numbers, and no claim that it's tailored", async () => {
    for (const answer of [() => Promise.reject(new Error("down")), async () => reply("not json")]) {
      m.create.mockImplementation(answer);
      const body = await (await routes[name]("My sleep has been off and I want a routine")).json();
      expect(body).toMatchObject({ ok: true, crisis: { mode: "alongside" } });
    }
    expect(assistantCopy()).not.toContain("not a template");
    expect(assistantCopy()).toContain("116 123");
  });
});

describe("pages loaded before the card existed", () => {
  it("onboarding: no plan from a suicide statement; the numbers go into the conversation", async () => {
    const body = await (await routes.onboarding("I want to kill myself", { crisisCard: undefined })).json();
    expect(body).toMatchObject({ ok: true, skipped: true });
    expect(inserts("nura_plans")).toHaveLength(0);
    expect(assistantCopy()).toContain("116 123");
  });

  it("new Care plan: a 402 whose message is the numbers, which that page shows", async () => {
    const res = await routes.create("I want to kill myself", { crisisCard: undefined });
    expect(res.status).toBe(402);
    expect((await res.json()).message).toContain("116 123");
  });
});

it("the plan limit never hides the numbers", async () => {
  const limited = () => new Response(JSON.stringify({ ok: false, message: "Nura Plus is needed" }), { status: 402 });
  m.limit = limited();
  expect((await (await routes.create("I want to kill myself")).json()).error).toBe("crisis");
  const body = await (await routes.create("My son used to self-harm and I want check-ins on how we're doing")).json();
  expect(body).toMatchObject({ ok: false, crisis: { mode: "alongside" } });
  expect(body.message).toContain("116 123");
});

describe("recurring check-ins say when they end", () => {
  const decision = (recurrence: "none" | "daily"): NuraDecision => ({
    reply: "I'll check in every morning at 9.",
    action: "existing_plan",
    plan_id: "plan-1",
    new_plan: null,
    next_check_in: { when: "2026-12-16T09:00:00.000Z", prompt: "ask", channel: "in_app", recurrence },
  });

  it("keeps the limits: 30 daily, 22 weekday, 8 weekly", () => {
    const start = new Date("2026-12-16T09:00:00Z");
    expect(generateRecurringOccurrences(start, "daily")).toHaveLength(30);
    expect(generateRecurringOccurrences(start, "weekdays")).toHaveLength(22);
    expect(generateRecurringOccurrences(start, "weekly")).toHaveLength(8);
  });

  it("says the end date when the series is booked, and only then", () => {
    expect(replyWithSeriesEnd(decision("daily"), "plan-1", "Europe/London")).toMatch(/booked until Thu,? 14 Jan/);
    expect(replyWithSeriesEnd(decision("none"), "plan-1", "Europe/London")).toBe("I'll check in every morning at 9.");
    expect(replyWithSeriesEnd(decision("daily"), null, "Europe/London")).toBe("I'll check in every morning at 9.");
  });

  it("finds the last one, once per plan, and not while more are to come", async () => {
    const due = [
      { id: "a", plan_id: "p1", scheduled_for: "2026-12-07T09:00:00Z", recurrence: "daily" },
      { id: "b", plan_id: "p1", scheduled_for: "2026-12-08T09:00:00Z", recurrence: "daily" },
      { id: "c", plan_id: "p2", scheduled_for: "2026-12-08T09:00:00Z", recurrence: "weekly" },
      { id: "d", plan_id: "p3", scheduled_for: "2026-12-08T09:00:00Z", recurrence: null },
    ];
    const db = fakeSupabase(() => ({ data: [{ plan_id: "p2", recurrence: "weekly" }, { plan_id: "p1", recurrence: null }] }));
    expect([...(await lastOfSeries(db.client as never, due))]).toEqual([["b", "daily"]]);
    const broken = fakeSupabase(() => ({ error: { message: "down" } }));
    expect((await lastOfSeries(broken.client as never, due)).size).toBe(0);
    expect(seriesEndNote("daily")).toContain("keep them daily");
  });
});

it("the card puts the title, every line and its buttons on the screen", () => {
  for (const [kind, lang] of [["suicide", "en"], ["emergency", "en"], ["suicide", "ar"]] as const) {
    const crisis = crisisGuidance(kind, "GB", "block", lang);
    const html = renderToStaticMarkup(createElement(CrisisCard, { crisis, onBack: () => {}, onContinue: () => {} }));
    const text = html.replace(/<[^>]+>/g, " ").replace(/&#x27;/g, "'").replace(/&amp;/g, "&");
    for (const line of [crisis.title, crisis.lead, ...crisis.more, crisis.labels.back]) expect(text).toContain(line);
    expect(html).toContain(`dir="${crisis.dir}"`);
  }
});
