import { describe, expect, it } from "vitest";
import {
  clearOnboardingProgress,
  ONBOARDING_PROGRESS_KEY,
  ONBOARDING_PROGRESS_MAX_AGE_MS,
  readOnboardingProgress,
  saveOnboardingProgress,
  type OnboardingProgress,
} from "./progress";

function memoryStorage() {
  const map = new Map<string, string>();
  return {
    map,
    getItem: (key: string) => map.get(key) ?? null,
    setItem: (key: string, value: string) => void map.set(key, value),
    removeItem: (key: string) => void map.delete(key),
  };
}

const progress: OnboardingProgress = {
  step: 5,
  selected: ["Sleep and routine", "Work stress or burnout"],
  chatChannels: ["In the app"],
  checkinChannels: ["In the app", "Phone call"],
  phone: "+44 7700 900123",
  intake: "I keep waking at 3am before shifts.",
  activePrompt: "Sleep",
};

describe("onboarding progress", () => {
  it("brings back the same answers for the same account", () => {
    const storage = memoryStorage();
    saveOnboardingProgress("user-a", progress, { storage, now: 1000 });
    expect(readOnboardingProgress("user-a", { storage, now: 2000 })).toEqual(progress);
  });

  it("never shows one account's answers to another on a shared phone", () => {
    const storage = memoryStorage();
    saveOnboardingProgress("user-a", progress, { storage });
    expect(readOnboardingProgress("user-b", { storage })).toBeNull();
  });

  it("forgets answers older than the limit", () => {
    const storage = memoryStorage();
    saveOnboardingProgress("user-a", progress, { storage, now: 0 });
    expect(readOnboardingProgress("user-a", { storage, now: ONBOARDING_PROGRESS_MAX_AGE_MS + 1 })).toBeNull();
    expect(storage.map.has(ONBOARDING_PROGRESS_KEY)).toBe(false);
  });

  it("does not save steps after the account is saved, or resume from the first screen", () => {
    const storage = memoryStorage();
    saveOnboardingProgress("user-a", { ...progress, step: 6 }, { storage });
    expect(storage.map.size).toBe(0);
    saveOnboardingProgress("user-a", { ...progress, step: 1 }, { storage });
    expect(readOnboardingProgress("user-a", { storage })).toBeNull();
  });

  it("sends someone with no interest picked back to the interests step", () => {
    const storage = memoryStorage();
    saveOnboardingProgress("user-a", { ...progress, selected: [] }, { storage });
    expect(readOnboardingProgress("user-a", { storage })?.step).toBe(3);
  });

  it("drops values the screens no longer offer and keeps a usable default channel", () => {
    const storage = memoryStorage();
    saveOnboardingProgress(
      "user-a",
      { ...progress, selected: ["Sleep and routine", "Gone"], chatChannels: ["Pager"], checkinChannels: [] },
      { storage },
    );
    const read = readOnboardingProgress("user-a", {
      storage,
      interests: ["Sleep and routine"],
      chatChannels: ["In the app", "WhatsApp"],
      checkinChannels: ["In the app", "WhatsApp", "Phone call"],
    });
    expect(read?.selected).toEqual(["Sleep and routine"]);
    expect(read?.chatChannels).toEqual(["In the app"]);
    expect(read?.checkinChannels).toEqual(["In the app"]);
  });

  it("survives unreadable or blocked storage", () => {
    const storage = memoryStorage();
    storage.setItem(ONBOARDING_PROGRESS_KEY, "{not json");
    expect(readOnboardingProgress("user-a", { storage })).toBeNull();
    const blocked = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
      removeItem: () => {
        throw new Error("blocked");
      },
    };
    expect(() => saveOnboardingProgress("user-a", progress, { storage: blocked })).not.toThrow();
    expect(readOnboardingProgress("user-a", { storage: blocked })).toBeNull();
    expect(() => clearOnboardingProgress({ storage: blocked })).not.toThrow();
  });

  it("clears after setup is saved", () => {
    const storage = memoryStorage();
    saveOnboardingProgress("user-a", progress, { storage });
    clearOnboardingProgress({ storage });
    expect(readOnboardingProgress("user-a", { storage })).toBeNull();
  });
});
