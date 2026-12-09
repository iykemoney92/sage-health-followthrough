/**
 * Onboarding progress kept on the person's own device until they finish setup.
 *
 * Nothing in onboarding reaches the server until "Continue" on the channels step
 * (/api/onboarding/complete). Before this, every answer lived in React state, so closing and
 * reopening the app sent people back to step 1 with everything gone. On 9 Dec 2026 a new iPhone
 * user reached step 5, left, came back 25 minutes later to step 1, and gave up.
 *
 * Saved per account (a shared phone never shows one person's answers to another) and only for the
 * steps before anything is saved on our side. Cleared once onboarding is saved or skipped. Files
 * attached to the first message are not kept: they can be large and are easy to attach again.
 */
export const ONBOARDING_PROGRESS_KEY = "nura.onboardingProgress";
export const ONBOARDING_PROGRESS_MAX_AGE_MS = 14 * 24 * 60 * 60 * 1000;
/** The steps before /api/onboarding/complete. Later steps already have the account saved. */
export const LAST_RESUMABLE_STEP = 5;
/** The interests step: later steps need at least one interest picked. */
const INTERESTS_STEP = 3;
const MAX_INTAKE_CHARS = 8000;

export type OnboardingProgress = {
  step: number;
  selected: string[];
  chatChannels: string[];
  checkinChannels: string[];
  phone: string;
  intake: string;
  activePrompt: string | null;
};

type Stored = OnboardingProgress & { userId: string; savedAt: number };

type StorageLike = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function defaultStorage(): StorageLike | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

function strings(value: unknown, allowed?: readonly string[]): string[] {
  if (!Array.isArray(value)) return [];
  const list = value.filter((item): item is string => typeof item === "string");
  const kept = allowed ? list.filter((item) => allowed.includes(item)) : list;
  return Array.from(new Set(kept));
}

export function saveOnboardingProgress(
  userId: string,
  progress: OnboardingProgress,
  options: { storage?: StorageLike | null; now?: number } = {},
) {
  const storage = options.storage === undefined ? defaultStorage() : options.storage;
  if (!storage || !userId) return;
  if (progress.step < 1 || progress.step > LAST_RESUMABLE_STEP) return;
  const stored: Stored = {
    ...progress,
    intake: progress.intake.slice(0, MAX_INTAKE_CHARS),
    userId,
    savedAt: options.now ?? Date.now(),
  };
  try {
    storage.setItem(ONBOARDING_PROGRESS_KEY, JSON.stringify(stored));
  } catch {
    // Private mode or storage full: onboarding still works, it just can't resume.
  }
}

/**
 * What this account had answered, or null when there is nothing worth resuming (no save, another
 * account's save, too old, unreadable, or still on the first screen).
 */
export function readOnboardingProgress(
  userId: string,
  options: {
    storage?: StorageLike | null;
    now?: number;
    interests?: readonly string[];
    chatChannels?: readonly string[];
    checkinChannels?: readonly string[];
  } = {},
): OnboardingProgress | null {
  const storage = options.storage === undefined ? defaultStorage() : options.storage;
  if (!storage || !userId) return null;
  let saved: Partial<Stored>;
  try {
    const raw = storage.getItem(ONBOARDING_PROGRESS_KEY);
    if (!raw) return null;
    saved = JSON.parse(raw) as Partial<Stored>;
  } catch {
    return null;
  }
  if (!saved || typeof saved !== "object" || saved.userId !== userId) return null;
  const now = options.now ?? Date.now();
  if (typeof saved.savedAt !== "number" || now - saved.savedAt > ONBOARDING_PROGRESS_MAX_AGE_MS) {
    clearOnboardingProgress({ storage });
    return null;
  }
  const rawStep = typeof saved.step === "number" && Number.isInteger(saved.step) ? saved.step : 1;
  if (rawStep <= 1 || rawStep > LAST_RESUMABLE_STEP) return null;

  const selected = strings(saved.selected, options.interests);
  // Steps after the interests one can't be reached without an interest: go back to pick one.
  const step = rawStep > INTERESTS_STEP && selected.length === 0 ? INTERESTS_STEP : rawStep;
  const chatChannels = strings(saved.chatChannels, options.chatChannels);
  const checkinChannels = strings(saved.checkinChannels, options.checkinChannels);

  return {
    step,
    selected,
    chatChannels: chatChannels.length ? chatChannels : ["In the app"],
    checkinChannels: checkinChannels.length ? checkinChannels : ["In the app"],
    phone: typeof saved.phone === "string" ? saved.phone : "",
    intake: typeof saved.intake === "string" ? saved.intake.slice(0, MAX_INTAKE_CHARS) : "",
    activePrompt: typeof saved.activePrompt === "string" ? saved.activePrompt : null,
  };
}

export function clearOnboardingProgress(options: { storage?: StorageLike | null } = {}) {
  const storage = options.storage === undefined ? defaultStorage() : options.storage;
  try {
    storage?.removeItem(ONBOARDING_PROGRESS_KEY);
  } catch {
    // Nothing to clear.
  }
}
