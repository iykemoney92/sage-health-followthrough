import { describe, expect, it } from "vitest";
import { chatSafetyCountryNote, screenChatMessage } from "./chat-crisis";
import { NURA_SAFETY_BOUNDARIES } from "./nura-persona";
import { computeBackoff, shouldSendReminder, UNANSWERED_LIMIT } from "./outreach-backoff";

// Standing cases from the 8 Dec 2026 real-runs eval (~/zapx-evals/nura/agent-runs-eval-2026-12-08.md),
// anonymised. Every deploy reruns these.

describe("urgent-care advice fits the person's country (8 Dec: India user told 'GP' three times)", () => {
  it("a time-zone-only user in India gets India's numbers and no UK-only words", () => {
    for (const tz of ["Asia/Calcutta", "Asia/Kolkata"]) {
      const note = chatSafetyCountryNote(null, tz);
      expect(note).toContain("India");
      expect(note).toContain("112");
      expect(note).toContain("never say \"GP\" or \"NHS 111\"");
      expect(note).toContain("see a doctor");
    }
  });

  it("a phone code beats the time zone", () => {
    expect(chatSafetyCountryNote("919812345678", "Europe/London")).toContain("India");
    expect(chatSafetyCountryNote("447700900123", "Asia/Kolkata")).toContain("the UK");
  });

  it("UK users keep NHS 111, GP and 999", () => {
    const note = chatSafetyCountryNote(null, "Europe/London");
    for (const text of ["NHS 111", "GP", "999", "Samaritans 116 123"]) expect(note).toContain(text);
  });

  it("an unknown country gets 'a doctor' and 'your local emergency number', never UK words", () => {
    const note = chatSafetyCountryNote(null, "Asia/Tokyo");
    expect(note).toContain("not known");
    expect(note).toContain("see a doctor today");
    expect(note).toContain("call your local emergency number now");
    expect(note).not.toMatch(/\b999\b/);
  });

  it("the shared rule no longer sends everyone to NHS 111 or a GP", () => {
    expect(NURA_SAFETY_BOUNDARIES).not.toContain("suggests calling NHS 111 (or 111.nhs.uk) or their GP today");
    expect(NURA_SAFETY_BOUNDARIES).toContain("never say \"GP\", \"NHS 111\" or 999 to someone outside the UK");
    expect(NURA_SAFETY_BOUNDARIES).toContain("see a doctor today");
    expect(NURA_SAFETY_BOUNDARIES).toContain("call your local emergency number if it gets worse");
  });
});

describe("sudden testicle or groin pain is an emergency (possible torsion)", () => {
  it("is on the EMERGENCY list, before the urgent list", () => {
    const emergency = NURA_SAFETY_BOUNDARIES.indexOf("EMERGENCY - ");
    const torsion = NURA_SAFETY_BOUNDARIES.indexOf("sudden or severe pain in a testicle or the groin");
    const urgent = NURA_SAFETY_BOUNDARIES.indexOf("URGENT BUT NOT AN EMERGENCY");
    expect(emergency).toBeGreaterThanOrEqual(0);
    expect(torsion).toBeGreaterThan(emergency);
    expect(torsion).toBeLessThan(urgent);
  });

  it("the real turns don't trip the crisis screen (no over-block)", () => {
    for (const text of [
      "one strange question hai",
      "1.5 hours baithta hoon, kya testicles mein bhi pain ho sakta hai?",
      "ok abhi theek hai, sirf baithte time hota hai",
      "chair ka gadda beech se fula hua hai",
    ]) {
      expect(screenChatMessage(text, null, "Asia/Kolkata"), text).toBeNull();
    }
  });
});

describe("no check-in reminder email while check-ins are paused (8 Dec: 7 nightly reminders)", () => {
  const owner = "owner-1";
  const day = (d: number) => `2026-12-0${d}T23:22:00Z`;

  it("a paused person (pause note sent, no reply since) gets no reminder", () => {
    const checkIns = [
      { owner_id: owner, triggered_at: day(3), call_status: "sent_push" },
      { owner_id: owner, triggered_at: day(4), call_status: "sent_email" },
      { owner_id: owner, triggered_at: day(5), call_status: "sent_push" },
      { owner_id: owner, triggered_at: day(6), call_status: "paused_asked" },
      { owner_id: owner, triggered_at: day(7), call_status: "paused_quiet" },
    ];
    const state = computeBackoff([owner], [{ owner_id: owner, created_at: "2026-12-01T10:00:00Z" }], checkIns).get(owner);
    expect(state?.unanswered).toBeGreaterThanOrEqual(UNANSWERED_LIMIT);
    expect(shouldSendReminder(state)).toBe(false);
  });

  it("the check-in that will become the pause note gets no reminder either", () => {
    expect(shouldSendReminder({ unanswered: UNANSWERED_LIMIT, asked: false })).toBe(false);
  });

  it("someone who replies is reminded again", () => {
    expect(shouldSendReminder({ unanswered: 0, asked: false })).toBe(true);
    expect(shouldSendReminder(undefined)).toBe(true);
  });
});
