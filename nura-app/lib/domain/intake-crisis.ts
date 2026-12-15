import { chatCrisisCountry, crisisChatText } from "@/lib/domain/chat-crisis";
import { crisisGuidance, messageLanguage, screenCrisis, type CrisisGuidance } from "@/lib/domain/crisis-lines";
import type { PlanDraft } from "@/lib/domain/draft-plan-from-intake";

/**
 * The try-first crisis handling for the two signed-in routes that turn free text into a Care plan
 * (/api/onboarding/complete and /api/plans/create). Until 15 Dec 2026 neither ran the screen nor
 * read the model's safety flag, so someone writing about suicide at sign-up got a routine plan and
 * no numbers.
 *
 * - The screen says "block" (a crisis statement): the card right away, before any model call.
 * - The screen says "alongside", the model flags it on its own, or no model read the text: the plan
 *   is kept and the numbers are shown with it.
 */
export type IntakePerson = { phone: string | null | undefined; timeZone: string | null | undefined };

/** The screen's card for what they wrote, or null. No model call. */
export function screenIntake(text: string, person: IntakePerson): CrisisGuidance | null {
  const screen = screenCrisis(text);
  if (!screen) return null;
  return crisisGuidance(
    screen.kind,
    chatCrisisCountry(person.phone, person.timeZone),
    screen.mode,
    messageLanguage(text, null, screen.lang),
  );
}

/**
 * The card to show with a saved plan, or null. `screened` is screenIntake's answer. A shared file
 * ("discharged after a heart attack") is not a statement about now, so it only ever adds the lines.
 */
export function planCrisis(
  text: string,
  fileTexts: string[],
  draft: Pick<PlanDraft, "safety" | "unchecked">,
  screened: CrisisGuidance | null,
  person: IntakePerson,
): CrisisGuidance | null {
  const fromFiles = screened ? null : (fileTexts.map((t) => screenCrisis(t)).find((s) => s !== null) ?? null);
  const seen = [screened?.kind, draft.safety, fromFiles?.kind];
  // Suicide wins when they differ: its card carries the emergency number too. Nothing seen, but no
  // model read the text either: the lines are shown in case the screen missed something.
  const kind = seen.includes("suicide") ? "suicide" : (seen.find(Boolean) ?? (draft.unchecked ? "suicide" : null));
  if (!kind) return null;
  return crisisGuidance(
    kind,
    chatCrisisCountry(person.phone, person.timeZone),
    "alongside",
    messageLanguage(text, null, screened?.lang ?? fromFiles?.lang),
  );
}

/** The plan's first message with the numbers under it, so they stay in the conversation. */
export function withCrisisCard(copy: string, crisis: CrisisGuidance | null): string {
  return crisis ? `${copy}\n\n${crisisChatText(crisis)}` : copy;
}

/** "tailored to you, not a template" only when the model wrote the plan (15 Dec 2026 eval). */
export function planReadyCopy(draft: Pick<PlanDraft, "template">, whenLabel: string): string {
  return draft.template
    ? `I’ve started a simple Care plan and scheduled a check-in for ${whenLabel}. ` +
        `Tell me a bit more any time and I’ll shape it around you. We can change the timing too.`
    : `I’ve built a Care plan from what you shared — tailored to you, not a template — and scheduled a check-in for ${whenLabel}. ` +
        `We can change the timing anytime.`;
}
