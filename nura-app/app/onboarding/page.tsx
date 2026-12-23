"use client";

import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  BellRing,
  Check,
  CreditCard,
  FileText,
  FolderHeart,
  Gift,
  Loader2,
  MessageCircle,
  Mic,
  Paperclip,
  Phone,
  Smartphone,
  X,
} from "lucide-react";
import { Suspense, useEffect, useRef, useState } from "react";
import { CrisisCard } from "@/components/crisis-card";
import { NuraLogo } from "@/components/nura-logo";
import { PhoneNumberInput } from "@/components/phone-number-input";
import { PushNotificationsToggle } from "@/components/push-notifications-toggle";
import { HealthConsentActions } from "@/components/health-consent-actions";
import { HealthConsentDisclosure } from "@/components/health-consent-disclosure";
import { StoreBadges } from "@/components/store-badges";
import { TrackedCheckoutLink } from "@/components/tracked-billing-links";
import { PlatformCopy } from "@/components/platform-copy";
import { UpgradeCta } from "@/components/upgrade-cta";
import { useToast } from "@/components/toast";
import { WhatsAppOpenButton } from "@/components/whatsapp-open-button";
import { track } from "@/lib/analytics";
import type { CrisisGuidance } from "@/lib/domain/crisis-lines";
import { CARD_TRIAL_DAYS } from "@/lib/billing/trial";
import {
  pickRecorderMimeType,
  voiceMicDeniedMessage,
  voiceRecordingFileName,
  voiceUnavailableMessage,
} from "@/lib/client/voice-recording";
import { applyIntakePrompt, onboardingInterests, promptsForInterests } from "@/lib/onboarding/intake-prompts";
import { NURA_PRODUCT } from "@/lib/product/nura-story";
import { clearTryFirst, readTryFirst } from "@/lib/try-first";
import { clearOnboardingProgress, readOnboardingProgress, saveOnboardingProgress } from "@/lib/onboarding/progress";
import { getSupabaseBrowserClient } from "@/lib/integrations/supabase-browser";
import { checkHealthAvailability, type HealthAvailability } from "@/lib/health/native-health";
import { HEALTH_PLATFORM_LABELS } from "@/lib/health/metrics";

type IntakeAttachment = {
  id: string;
  name: string;
  type: string;
  kind: "image" | "audio" | "document" | "file";
  text?: string;
  base64?: string;
};

const TOTAL_STEPS = 5;
/**
 * Connect Apple Health or Health Connect (Ike, 31 Oct 2026: onboarding should ask for health data,
 * companion first). Numbered after the paywall step so the existing step numbers stay put; it runs
 * between WhatsApp (6) and notifications (7). Everyone sees it: in the app it connects this phone;
 * on the website it points to the iPhone and Android apps, which can connect since 1.1 (24 Oct 2026).
 */
const HEALTH_STEP = 9;
const MAX_INTAKE_ATTACHMENT_BYTES = 4 * 1024 * 1024;
const MAX_INTAKE_ATTACHMENTS = 4;
const MAX_VOICE_MS = 60_000;

const howItWorks = [
  [MessageCircle, "Tell Nura what’s going on", "How you’re sleeping, what’s on your mind, a habit you want to keep. Type it or just say it."],
  [FolderHeart, "It keeps a simple Care plan", "Nura holds what matters to you in one place, so nothing slips when life gets busy."],
  [BellRing, "It checks in on you", "Gentle check-ins by message, WhatsApp or a short call, so you’re not doing it alone."],
] as const;

function attachmentKind(file: File): IntakeAttachment["kind"] {
  if (file.type.startsWith("image/")) return "image";
  if (file.type.startsWith("audio/")) return "audio";
  if (file.type.includes("pdf") || file.type.includes("document") || file.name.match(/\.(pdf|doc|docx|txt|md)$/i)) return "document";
  return "file";
}

async function fileToBase64(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

async function readIntakeAttachment(file: File): Promise<IntakeAttachment> {
  const kind = attachmentKind(file);
  const canReadText = file.type.startsWith("text/") || Boolean(file.name.match(/\.(txt|md|csv|json)$/i));
  const type = file.type || "application/octet-stream";
  const id = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `att-${Date.now()}-${Math.random()}`;
  if (canReadText) {
    return { id, name: file.name, type, kind, text: (await file.text()).slice(0, 4000) };
  }
  return { id, name: file.name, type, kind, base64: await fileToBase64(file) };
}

const chatChannels = [
  ["In the app", "Message Nura inside the app.", Smartphone],
  ["WhatsApp", "Keep the conversation going on WhatsApp.", MessageCircle],
] as const;

const checkinChannels = [
  ["In the app", "Gentle reminders stay inside Nura.", BellRing],
  ["WhatsApp", "Check-in messages on WhatsApp.", MessageCircle],
  ["Phone call", "A short voice check-in call.", Phone],
] as const;

function toggleValue(current: string[], value: string) {
  return current.includes(value) ? current.filter((item) => item !== value) : [...current, value];
}

function mapChatChannel(selected: string[]) {
  const app = selected.includes("In the app");
  const wa = selected.includes("WhatsApp");
  if (app && wa) return "Both";
  if (wa) return "WhatsApp";
  return "In the app";
}

function WelcomeArt() {
  return (
    <div className="mobile-welcome-art" aria-hidden="true">
      <span className="welcome-art-glow" />
      {/* eslint-disable-next-line @next/next/no-img-element -- static onboarding illustration, no responsive/CDN sizing needed */}
      <img src="/illustrations/onboarding-welcome.png" alt="" className="welcome-illustration" />
      <span className="welcome-float-chip welcome-float-heart" />
      <span className="welcome-float-chip welcome-float-mic" />
    </div>
  );
}

type FriendGift = { until: string; referrerFirstName: string };

function giftEndDate(until: string) {
  return new Date(until).toLocaleDateString(undefined, { day: "numeric", month: "long" });
}

function DesktopCopy({
  step,
  trialExpired,
  afterCheckIn,
  gift,
}: {
  step: number;
  trialExpired?: boolean;
  afterCheckIn?: boolean;
  gift?: FriendGift | null;
}) {
  const copy =
    step === 2
      ? ["You talk. Nura organises. Life keeps moving.", "Three moves: share what’s going on, let it become a Care plan, and let Nura bring the next step back when you need it."]
      : step === 3
        ? ["What do you want help with?", "Pick what matters most right now — Nura tailors your first Care plan and check-ins around it."]
        : step === 4
          ? ["Start with a real conversation.", "Tap one starter, edit it, and attach notes if you have them. Nura turns that into your first Care plan."]
          : step === 5
            ? ["How Nura reaches you.", "Pick every channel that fits — chat in the app and/or WhatsApp, and check-ins by app, WhatsApp, or phone."]
            : step === 6
              ? ["Connect WhatsApp to this account.", "Open WhatsApp with your unique link code so Nura can match messages and check-ins to you."]
              : step === HEALTH_STEP
                ? ["Let Nura see how you’re really doing.", "Connect Apple Health or Health Connect so check-ins can notice your sleep, steps and energy, not just what you remember to say."]
              : step === 7
                ? ["Stay in the loop.", "Turn on browser notifications so a check-in or reply from Nura reaches you even when the tab isn’t open. Optional — skip it if you’d rather not."]
                : trialExpired
                  ? ["Your free trial has ended.", "Upgrade to Plus to unlock your Care plans and check-ins again. Everything you shared stays saved."]
                  : afterCheckIn
                    ? [
                      "Your first check-in is done.",
                      <PlatformCopy
                        key="after-checkin-copy"
                        web={`Start your ${CARD_TRIAL_DAYS}-day free trial to keep Nura checking in and following up. You won’t be charged for ${CARD_TRIAL_DAYS} days, and you can cancel anytime before then.`}
                        native={`Start your ${CARD_TRIAL_DAYS}-day free trial to keep Nura checking in and following up. Nothing is charged for ${CARD_TRIAL_DAYS} days, and you can cancel anytime in your Apple subscriptions.`}
                        android={`Start your ${CARD_TRIAL_DAYS}-day free trial to keep Nura checking in and following up. Nothing is charged for ${CARD_TRIAL_DAYS} days, and you can cancel anytime in your Google Play subscriptions.`}
                      />,
                    ]
                  : gift
                    ? [
                      "Your 30-day free trial is on.",
                      <PlatformCopy
                        key="gift-copy"
                        web={`A gift from ${gift.referrerFirstName}: everything in Plus is free until ${giftEndDate(gift.until)}. Add a card now so your plan carries on without a break. You won’t be charged before then.`}
                        native={`A gift from ${gift.referrerFirstName}: everything in Plus is free until ${giftEndDate(gift.until)}. Nothing is charged.`}
                      />,
                    ]
                    : [
                      "Start your free trial.",
                      <PlatformCopy
                        key="trial-copy"
                        web={`Add a card to unlock Nura fully. You won’t be charged for ${CARD_TRIAL_DAYS} days, and you can cancel anytime before then.`}
                        native={`Subscribe through the App Store to unlock Nura fully. The first ${CARD_TRIAL_DAYS} days are free, and you can cancel anytime before then in your Apple subscriptions.`}
                        android={`Subscribe through Google Play to unlock Nura fully. The first ${CARD_TRIAL_DAYS} days are free, and you can cancel anytime before then in your Google Play subscriptions.`}
                      />,
                    ];

  return (
    <aside className="onboarding-desktop-copy">
      <NuraLogo />
      <span className="auth-kicker">
        {trialExpired && step === 8
          ? "TRIAL ENDED"
          : afterCheckIn && step === 8
            ? "KEEP NURA CHECKING IN"
            : gift && step === 8
              ? "YOUR FREE TRIAL"
              : "SET UP YOUR NURA"}
      </span>
      <h2>{copy[0]}</h2>
      <p>{copy[1]}</p>
      <div className="onboarding-desktop-note">
        <b>How this works</b>
        <span>You share what’s going on → Nura creates a Care plan → check-ins come back through the channel you choose.</span>
      </div>
    </aside>
  );
}

function OnboardingFlow() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  // Stripe/RevenueCat checkout cancellations land back here with ?paywall=1 —
  // send those users straight back to the paywall step instead of step 1.
  const paywallReason = searchParams.get("reason");
  const [step, setStep] = useState(() => (searchParams.get("paywall") === "1" ? 8 : 1));
  const trialExpired = paywallReason === "expired";
  // Sent here from Today once the free first check-in has gone out (lib/billing/free-checkin).
  const afterCheckIn = paywallReason === "after_checkin";
  const [selected, setSelected] = useState<string[]>([]);
  const [interestError, setInterestError] = useState<string | null>(null);
  const [chatChannelsSelected, setChatChannelsSelected] = useState<string[]>(["In the app"]);
  const [checkinChannelsSelected, setCheckinChannelsSelected] = useState<string[]>(["In the app"]);
  const [channelError, setChannelError] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [phoneError, setPhoneError] = useState<string | null>(null);
  // What they typed into "Try Nura first" on the home page, if anything: their first Care plan
  // starts from it so they don't type it twice. Read once, in the browser only.
  const [triedText] = useState(() => (typeof window === "undefined" ? null : readTryFirst()));
  const fromTryFirst = Boolean(triedText);
  const [intake, setIntake] = useState(() => triedText ?? "");
  const [activePrompt, setActivePrompt] = useState<string | null>(null);
  const [intakeAttachments, setIntakeAttachments] = useState<IntakeAttachment[]>([]);
  const [attachingFiles, setAttachingFiles] = useState(false);
  const [intakeError, setIntakeError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  // Leaving for Today: set on the first press so a second one can't restart (and so cancel) the
  // navigation. On a slow phone each press began a new 2–3 s load of /today and dropped the last,
  // so a TAAFT visitor pressed Skip seven times and never got there (30 Oct 2026).
  const [enteringToday, setEnteringToday] = useState(false);
  const enterToday = () => {
    if (enteringToday) return;
    setEnteringToday(true);
    router.replace("/today");
  };
  const [submitError, setSubmitError] = useState<string | null>(null);
  // Crisis or emergency words in what they wrote: the numbers to call, on their own screen.
  // "blocked": nothing is saved yet. "failed": saving went wrong. "saved": setup is done.
  const [crisis, setCrisis] = useState<{ card: CrisisGuidance; stage: "blocked" | "failed" | "saved"; canContinue?: boolean } | null>(null);
  const [skippingSetup, setSkippingSetup] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [whatsappLinked, setWhatsappLinked] = useState(false);
  const [healthAvailability, setHealthAvailability] = useState<HealthAvailability | null>(null);
  // Someone who arrived through an invite link has Plus already: no card screen for them.
  const [gift, setGift] = useState<FriendGift | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const voiceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (fromTryFirst) track("try_first_carried_into_onboarding");
  }, [fromTryFirst]);

  // Pick up where they left off (lib/onboarding/progress). Answers before the channels step only
  // live on this device, so reopening the app used to start again at step 1 with nothing kept.
  // Set once the saved answers (if any) are back in place, so the save below can't overwrite them.
  const [progressOwner, setProgressOwner] = useState<string | null>(null);
  const resumeOnPaywall = searchParams.get("paywall") === "1";
  useEffect(() => {
    if (resumeOnPaywall) return;
    let cancelled = false;
    void getSupabaseBrowserClient()
      .auth.getSession()
      .then(({ data }) => {
        const userId = data.session?.user.id;
        if (cancelled || !userId) return;
        const saved = readOnboardingProgress(userId, {
          interests: onboardingInterests.map(([label]) => label),
          chatChannels: chatChannels.map(([title]) => title),
          checkinChannels: checkinChannels.map(([title]) => title),
        });
        if (saved) {
          setSelected(saved.selected);
          setChatChannelsSelected(saved.chatChannels);
          setCheckinChannelsSelected(saved.checkinChannels);
          setPhone(saved.phone);
          if (saved.intake) setIntake(saved.intake);
          setActivePrompt(saved.activePrompt);
          setStep(saved.step);
          track("onboarding_resumed", { step: saved.step });
        }
        setProgressOwner(userId);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [resumeOnPaywall]);

  useEffect(() => {
    if (!progressOwner) return;
    saveOnboardingProgress(progressOwner, {
      step,
      selected,
      chatChannels: chatChannelsSelected,
      checkinChannels: checkinChannelsSelected,
      phone,
      intake,
      activePrompt,
    });
  }, [progressOwner, step, selected, chatChannelsSelected, checkinChannelsSelected, phone, intake, activePrompt]);

  useEffect(() => {
    void checkHealthAvailability().then(setHealthAvailability);
  }, []);
  // Ask everyone for health data: connect here in the app, or get pointed to the app from the website.
  const showHealthStep = Boolean(healthAvailability);
  const afterWhatsapp = () => setStep(showHealthStep ? HEALTH_STEP : 7);

  // Where onboarding ends. The card screen used to be the last step for everyone, before Nura had
  // done anything for them, and anyone who skipped it never got a check-in. Now it comes after the
  // first check-in (Today sends them back here with reason=after_checkin). Invite-link users still
  // see their gift screen: they already have Plus and it tells them until when.
  const finishOnboarding = () => {
    if (gift) {
      setStep(8);
      router.replace("/onboarding?paywall=1");
      return;
    }
    // The card comes first (Ike, 16 Nov 2026): no way to Today without a trial or Plus.
    track("onboarding_finished_to_card");
    setStep(8);
    router.replace("/onboarding?paywall=1");
  };

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/referrals/claim", { method: "POST" })
      .then((res) => res.json())
      .then((data) => {
        if (!cancelled && data?.gift?.until) setGift(data.gift as FriendGift);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  // Today is where every way out of the last step leads: fetched while the person reads it.
  useEffect(() => {
    if (step === 8) router.prefetch("/today");
  }, [step, router]);

  useEffect(() => {
    track("onboarding_step_view", { step });
    if (step === 8 && gift && !trialExpired) {
      track("referral_gift_view", { source: "onboarding" });
    } else if (step === 8) {
      track("paywall_view", {
        reason: trialExpired ? "expired" : afterCheckIn ? "after_checkin" : "trial",
        source: "onboarding",
      });
    }
  }, [step, trialExpired, afterCheckIn, gift]);

  useEffect(() => {
    if (searchParams.get("checkout") === "incomplete") {
      track("checkout_fail", { reason: "incomplete" });
    }
    // The card failed Nura's check (app/api/billing/checkout-success): the trial was cancelled.
    if (searchParams.get("checkout") === "card_declined") {
      track("checkout_fail", { reason: "card_declined" });
      toast({
        tone: "warning",
        title: "That card didn’t go through",
        message: "Your bank declined a small check on it, so the trial didn’t start. Try another card; nothing was charged.",
      });
    }
  }, [searchParams, toast]);

  const releaseMicStream = () => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
  };

  const clearVoiceTimer = () => {
    if (voiceTimerRef.current) {
      clearTimeout(voiceTimerRef.current);
      voiceTimerRef.current = null;
    }
  };

  useEffect(() => () => {
    clearVoiceTimer();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    releaseMicStream();
  }, []);

  // While the user is on the "connect WhatsApp" step, poll for the link completing so
  // switching back from WhatsApp shows a connected state instead of looking unchanged.
  useEffect(() => {
    if (step !== 6 || whatsappLinked) return;

    let cancelled = false;
    const checkLinked = async () => {
      try {
        const response = await fetch("/api/whatsapp/link?status=1", { cache: "no-store" });
        const data = await response.json().catch(() => null);
        if (!cancelled && data?.linked) {
          setWhatsappLinked(true);
          track("whatsapp_linked", { source: "onboarding" });
        }
      } catch {
        // ignore - next poll will retry
      }
    };

    void checkLinked();
    const interval = setInterval(checkLinked, 3000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, [step, whatsappLinked]);

  const chatNeedsWhatsApp = chatChannelsSelected.includes("WhatsApp");
  const checkinNeedsWhatsApp = checkinChannelsSelected.includes("WhatsApp");
  const checkinNeedsCall = checkinChannelsSelected.includes("Phone call");
  const needsPhone = chatNeedsWhatsApp || checkinNeedsWhatsApp || checkinNeedsCall;
  const needsWhatsappLink = chatNeedsWhatsApp || checkinNeedsWhatsApp;
  const phoneDigits = phone.replace(/\D/g, "");
  const phoneIsValid = !needsPhone || phoneDigits.length >= 10;
  const channelsReady = chatChannelsSelected.length > 0 && checkinChannelsSelected.length > 0;
  const hasIntakeContent = Boolean(intake.trim()) || intakeAttachments.length > 0;
  const visiblePrompts = promptsForInterests(selected);
  const phoneLabel = checkinNeedsCall && !chatNeedsWhatsApp && !checkinNeedsWhatsApp
    ? "Phone number"
    : checkinNeedsCall
      ? "Phone / WhatsApp number"
      : "WhatsApp number";
  const contentStep = Math.min(step - 1, TOTAL_STEPS);
  const progressStep = Math.min(step - 1, TOTAL_STEPS);

  const toggle = (item: string) => {
    setSelected((current) => toggleValue(current, item));
  };

  const choosePrompt = (label: string) => {
    setActivePrompt(label);
    setIntake(applyIntakePrompt(label));
    setIntakeError(null);
  };

  const handleAttachFiles = async (fileList: FileList | null) => {
    if (!fileList?.length) return;
    setAttachingFiles(true);
    setIntakeError(null);
    try {
      const room = MAX_INTAKE_ATTACHMENTS - intakeAttachments.length;
      const selected = Array.from(fileList).slice(0, Math.max(room, 0));
      if (selected.length === 0) {
        setIntakeError(`You can attach up to ${MAX_INTAKE_ATTACHMENTS} files.`);
        return;
      }
      const oversized = selected.find((file) => file.size > MAX_INTAKE_ATTACHMENT_BYTES);
      if (oversized) {
        setIntakeError(`“${oversized.name}” is too large. Keep each file under 4MB.`);
        return;
      }
      const next = await Promise.all(selected.map(readIntakeAttachment));
      setIntakeAttachments((current) => [...current, ...next].slice(0, MAX_INTAKE_ATTACHMENTS));
    } catch {
      setIntakeError("Couldn’t read that file. Try a photo, PDF, or text note.");
    } finally {
      setAttachingFiles(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const removeAttachment = (id: string) => {
    setIntakeAttachments((current) => current.filter((file) => file.id !== id));
  };

  const toggleChatChannel = (title: string) => {
    setChatChannelsSelected((current) => toggleValue(current, title));
    setChannelError(null);
  };

  const toggleCheckinChannel = (title: string) => {
    setCheckinChannelsSelected((current) => toggleValue(current, title));
    setChannelError(null);
  };

  const updatePhone = (value: string) => {
    setPhone(value);
    if (phoneError) setPhoneError(null);
  };

  const assertChannelsReady = () => {
    if (chatChannelsSelected.length === 0 || checkinChannelsSelected.length === 0) {
      setChannelError("Pick at least one chat option and one check-in option.");
      return false;
    }
    setChannelError(null);
    return true;
  };

  const assertPhoneReady = () => {
    if (!needsPhone) return true;
    if (phoneDigits.length < 10) {
      setPhoneError(
        checkinNeedsCall && !chatNeedsWhatsApp && !checkinNeedsWhatsApp
          ? "Enter a full phone number so Nura can call you."
          : "Enter a full number, including country code.",
      );
      return false;
    }
    setPhoneError(null);
    return true;
  };

  const goNext = () => {
    if (step === 3) {
      if (selected.length === 0) {
        setInterestError("Pick at least one so Nura knows where to start.");
        return;
      }
      setInterestError(null);
    }
    if (step === 5) {
      if (!assertChannelsReady() || !assertPhoneReady()) return;
      void completeOnboarding();
      return;
    }
    if (step === 7) {
      finishOnboarding();
      return;
    }
    setStep((current) => current + 1);
  };

  // WhatsApp next (if chosen), then optional trial paywall last before dashboard.
  const afterSaved = () => {
    if (needsWhatsappLink) setStep(6);
    else afterWhatsapp();
  };

  const completeOnboarding = async (options?: { skipIntake?: boolean; notEmergency?: boolean }) => {
    if (submitting || skippingSetup) return;
    if (!assertChannelsReady() || !assertPhoneReady()) {
      setStep(5);
      return;
    }
    const skip = options?.skipIntake || (!intake.trim() && intakeAttachments.length === 0);
    if (!skip && !intake.trim() && intakeAttachments.length === 0) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/onboarding/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          interests: selected,
          channel: mapChatChannel(chatChannelsSelected),
          checkinChannels: checkinChannelsSelected,
          phone: needsPhone ? phoneDigits : "",
          intake: skip ? "" : intake,
          attachments: skip
            ? []
            : intakeAttachments.map(({ name, type, kind, text, base64 }) => ({ name, type, kind, text, base64 })),
          skip,
          crisisCard: true,
          notEmergency: options?.notEmergency ?? false,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || undefined,
        }),
      });
      const data = await res.json().catch(() => null);
      if (data?.error === "crisis" && data.crisis) {
        setCrisis({ card: data.crisis, stage: "blocked", canContinue: data.canContinue === true });
        setSubmitting(false);
        return;
      }
      if (!res.ok) {
        if (data?.crisis) setCrisis({ card: data.crisis, stage: "failed" });
        if (data?.error === "phone_required") {
          setPhoneError("A phone number is required for WhatsApp or phone check-ins.");
          setStep(5);
          setSubmitting(false);
          return;
        }
        if (data?.error === "channels_required") {
          setChannelError("Pick at least one chat option and one check-in option.");
          setStep(5);
          setSubmitting(false);
          return;
        }
        throw new Error("Could not save your details. Please try again.");
      }

      track("onboarding_complete", {
        skip_intake: skip,
        needs_whatsapp: needsWhatsappLink,
        chat_channel: mapChatChannel(chatChannelsSelected),
        checkin_channels: checkinChannelsSelected.join(","),
      });
      if (!skip) {
        track("first_care_plan_created", { source: "onboarding", from_try_first: fromTryFirst });
      }
      clearTryFirst();
      clearOnboardingProgress();

      // The numbers stay up until they press Continue.
      if (data?.crisis) setCrisis({ card: data.crisis, stage: "saved" });
      else afterSaved();
      setSubmitting(false);
    } catch {
      // No answer came back, so nothing read what they wrote: say who to call as well.
      setSubmitError(
        `Something went wrong saving that. Please try again.${
          skip ? "" : " If you or someone else is in danger or thinking about suicide, call your local emergency number now, or find a free helpline at findahelpline.com."
        }`,
      );
      setSubmitting(false);
    }
  };

  const skipSetup = async () => {
    if (submitting || skippingSetup) return;
    setSkippingSetup(true);
    setSubmitError(null);
    try {
      const res = await fetch("/api/onboarding/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ skipSetup: true, skip: true, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || undefined }),
      });
      if (!res.ok) {
        throw new Error("Could not skip setup.");
      }
      track("onboarding_skip_setup");
      clearOnboardingProgress();
      finishOnboarding();
    } catch {
      setSubmitError("Couldn’t skip setup right now. Please try again.");
      toast({
        tone: "warning",
        title: "Couldn’t skip setup",
        message: "Please try again in a moment.",
      });
    } finally {
      setSkippingSetup(false);
    }
  };

  const transcribeRecording = async (blob: Blob) => {
    if (blob.size === 0) {
      toast({
        tone: "info",
        title: "Didn’t catch that",
        message: "Try the mic again, or type it in.",
      });
      return;
    }

    setTranscribing(true);
    try {
      const formData = new FormData();
      const fileName = voiceRecordingFileName(blob.type || "audio/webm");
      formData.append("audio", blob, fileName);
      const res = await fetch("/api/onboarding/transcribe", { method: "POST", body: formData });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok || typeof data.text !== "string") {
        toast({
          tone: "warning",
          title: "Couldn’t use that clip",
          message: data?.error || "Try again, or type it in.",
        });
        return;
      }
      const transcript = data.text.trim();
      if (!transcript) {
        toast({
          tone: "info",
          title: "Didn’t catch that",
          message: "Try the mic again, or type it in.",
        });
        return;
      }
      setIntake((current) => (current ? `${current} ${transcript}` : transcript));
      setIntakeError(null);
    } catch {
      toast({
        tone: "warning",
        title: "Couldn’t use that clip",
        message: "Try again, or type it in.",
      });
    } finally {
      setTranscribing(false);
    }
  };

  const stopVoiceRecording = () => {
    clearVoiceTimer();
    const recorder = mediaRecorderRef.current;
    if (recorder && recorder.state !== "inactive") {
      recorder.stop();
    } else {
      releaseMicStream();
      setListening(false);
    }
  };

  const startVoiceRecording = async () => {
    if (mediaRecorderRef.current || transcribing) return;
    if (typeof MediaRecorder === "undefined" || typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      toast({
        tone: "info",
        title: "Voice unavailable",
        message: voiceUnavailableMessage(),
      });
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      streamRef.current = stream;
      const mimeType = pickRecorderMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onerror = () => {
        mediaRecorderRef.current = null;
        releaseMicStream();
        setListening(false);
        toast({
          tone: "warning",
          title: "Recording failed",
          message: "Try again, or type it in.",
        });
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || mimeType || "audio/webm" });
        chunksRef.current = [];
        mediaRecorderRef.current = null;
        releaseMicStream();
        setListening(false);
        void transcribeRecording(blob);
      };
      mediaRecorderRef.current = recorder;
      // Timeslice keeps chunks flowing on iOS WKWebView; without it some devices yield an empty blob.
      recorder.start(250);
      setListening(true);
      voiceTimerRef.current = setTimeout(() => stopVoiceRecording(), MAX_VOICE_MS);
    } catch {
      releaseMicStream();
      setListening(false);
      toast({
        tone: "warning",
        title: "Microphone blocked",
        message: voiceMicDeniedMessage(),
      });
    }
  };

  const handleVoiceInput = () => {
    if (transcribing) return;
    if (listening || mediaRecorderRef.current) {
      stopVoiceRecording();
      return;
    }
    void startVoiceRecording();
  };

  if (crisis) {
    return (
      <main className="mobile-onboarding crisis-screen">
        <CrisisCard
          crisis={crisis.card}
          onBack={
            crisis.stage === "saved"
              ? undefined
              : () => {
                  // Back to what they wrote; after a failed save, to the button that tries again.
                  if (crisis.stage === "blocked") setStep(4);
                  setCrisis(null);
                }
          }
          onNotEmergency={
            crisis.stage === "blocked" && crisis.canContinue
              ? () => {
                  setCrisis(null);
                  void completeOnboarding({ notEmergency: true });
                }
              : undefined
          }
          onContinue={
            crisis.stage === "saved"
              ? () => {
                  setCrisis(null);
                  afterSaved();
                }
              : crisis.stage === "blocked" && !crisis.canContinue
                ? () => {
                    // Finish setup without making a plan out of it.
                    setCrisis(null);
                    void completeOnboarding({ skipIntake: true });
                  }
                : undefined
          }
        />
      </main>
    );
  }

  return (
    <main className={`onboarding mobile-onboarding step-${step}`}>
      {step === 1 ? (
        <section className="mobile-welcome-screen">
          <div className="welcome-desktop-copy">
            <NuraLogo />
            <span className="auth-kicker">YOUR HEALTH AND WELLBEING COMPANION</span>
            <h1>{NURA_PRODUCT.onboardingHeadline}</h1>
            <p>{NURA_PRODUCT.onboardingSupport}</p>
            <div className="welcome-desktop-points">
              <span>Talk or type, any time</span>
              <span>Keeps a simple plan around your day</span>
              <span>Checks in by message, WhatsApp or a call</span>
            </div>
          </div>
          <div className="mobile-welcome-content">
            <div className="mobile-welcome-brand">
              <NuraLogo />
            </div>
            <div className="mobile-welcome-copy">
              <span className="auth-kicker">WELCOME TO NURA</span>
              <h1>{NURA_PRODUCT.heroHeadline}</h1>
              <p>{NURA_PRODUCT.shortSummary}</p>
            </div>
            <WelcomeArt />
            <div className="mobile-welcome-actions">
              <button className="primary-cta onboarding-primary" onClick={() => setStep(2)} disabled={skippingSetup}>
                Get started
              </button>
              <button
                className="skip-intake-button"
                type="button"
                onClick={() => void skipSetup()}
                disabled={skippingSetup}
              >
                {skippingSetup ? "Skipping…" : "Skip setup for now"}
              </button>
            </div>
          </div>
        </section>
      ) : (
        <>
          <header className="onboarding-header">
            {step === 6 || step === HEALTH_STEP ? (
              <span className="onboarding-header-spacer" aria-hidden="true" />
            ) : (
              <button
                className="onboarding-back"
                aria-label="Go back"
                onClick={() => setStep(step === 7 && showHealthStep ? HEALTH_STEP : step - 1)}
              >
                <ArrowLeft />
              </button>
            )}
            <span className="onboarding-step-count" aria-label={step === 8 ? "Almost done" : `Step ${contentStep} of ${TOTAL_STEPS}`}>
              {step === 8 ? "Almost done" : `${contentStep} of ${TOTAL_STEPS}`}
            </span>
            <span className="onboarding-header-spacer" aria-hidden="true" />
          </header>
          <div className="onboarding-progress">
            <span style={{ width: `${(step === 8 || step === HEALTH_STEP ? TOTAL_STEPS : progressStep) / TOTAL_STEPS * 100}%` }} />
          </div>

          <div className="onboarding-desktop-layout">
            <DesktopCopy step={step} trialExpired={trialExpired} afterCheckIn={afterCheckIn} gift={gift} />
            <section className="onboarding-card">
              {step === 2 && (
                <>
                  <span className="auth-kicker">HOW NURA WORKS</span>
                  <h1>Three simple moves.</h1>
                  <p className="onboarding-intro how-intro">
                    You talk. Nura organises. Then it brings the next step back when life gets busy.
                  </p>
                  <ol className="how-it-works-list how-flow">
                    {howItWorks.map(([Icon, title, copy], index) => (
                      <li
                        key={title}
                        className="how-flow-step"
                        style={{ ["--how-i" as string]: index }}
                      >
                        <span className="how-flow-rail" aria-hidden="true">
                          <span className="how-flow-icon">
                            <Icon size={18} strokeWidth={2.1} />
                          </span>
                        </span>
                        <div className="how-flow-copy">
                          <span className="how-flow-index">0{index + 1}</span>
                          <h3>{title}</h3>
                          <p>{copy}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </>
              )}

              {step === 3 && (
                <>
                  <span className="auth-kicker">WHY NURA</span>
                  <h1>What do you want help with?</h1>
                  <p className="onboarding-intro interest-intro">
                    Pick at least one — Nura tailors your first Care plan and check-ins around it.
                  </p>
                  {selected.length > 0 && (
                    <p className="interest-count" aria-live="polite">
                      {selected.length} selected
                    </p>
                  )}
                  <div
                    className="interest-grid mobile-interest-list interest-flow"
                    role="group"
                    aria-label="What you want help with"
                  >
                    {onboardingInterests.map(([label, Icon], index) => {
                      const isSelected = selected.includes(label);
                      return (
                        <button
                          key={label}
                          type="button"
                          onClick={() => toggle(label)}
                          className={isSelected ? "selected" : ""}
                          aria-pressed={isSelected}
                          style={{ ["--interest-i" as string]: index }}
                        >
                          <span className="interest-icon" aria-hidden="true">
                            <Icon size={18} strokeWidth={2.1} />
                          </span>
                          <span className="interest-label">{label}</span>
                          <span className="selection-check" aria-hidden="true">
                            {isSelected && <Check size={13} strokeWidth={3} />}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {interestError && <p className="auth-error">{interestError}</p>}
                </>
              )}

              {step === 4 && (
                <div className="final-intake-screen intake-flow">
                  <span className="auth-kicker">YOUR FIRST CARE PLAN</span>
                  <h1>Tell Nura what’s going on</h1>
                  <p className="onboarding-intro intake-intro">
                    {fromTryFirst
                      ? "We’ve brought over what you wrote on the home page. Edit it if you like, or add anything else that helps."
                      : "Starters below are shaped by what you picked — tap one to begin, then edit in your own words. You can attach a note or photo if it helps."}
                  </p>
                  <div className="prompt-suggestions final-intake-prompts intake-prompt-grid" role="group" aria-label="Sample starters">
                    {visiblePrompts.map(([label]) => {
                      const isSelected = activePrompt === label;
                      return (
                        <button
                          key={label}
                          type="button"
                          className={isSelected ? "selected" : ""}
                          aria-pressed={isSelected}
                          onClick={() => choosePrompt(label)}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                  {intakeError && <p className="auth-error">{intakeError}</p>}
                  <div className="final-intake-composer intake-composer">
                    <textarea
                      placeholder="Add anything else in your own words…"
                      aria-label="What you want Nura to remember"
                      value={intake}
                      rows={4}
                      onChange={(e) => {
                        setIntake(e.target.value);
                        setActivePrompt(null);
                        setIntakeError(null);
                      }}
                    />
                    {(listening || transcribing) && (
                      <p className="intake-voice-status" role="status">
                        {transcribing ? "Turning that into text…" : "Recording… tap the mic when you’re done."}
                      </p>
                    )}
                    <div className="intake-composer-actions">
                      <input
                        ref={fileInputRef}
                        type="file"
                        className="sr-only"
                        accept="image/*,.pdf,.doc,.docx,.txt,.md,application/pdf"
                        multiple
                        onChange={(event) => void handleAttachFiles(event.target.files)}
                      />
                      <button
                        aria-label="Attach notes or documents"
                        title="Attach a note or photo"
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={attachingFiles || intakeAttachments.length >= MAX_INTAKE_ATTACHMENTS}
                      >
                        {attachingFiles ? <Loader2 className="spin" /> : <Paperclip />}
                      </button>
                      <button
                        aria-label={
                          transcribing
                            ? "Transcribing voice note"
                            : listening
                              ? "Stop recording"
                              : "Record a voice note"
                        }
                        title={
                          transcribing
                            ? "Turning speech into text…"
                            : listening
                              ? "Recording — tap to stop"
                              : "Tap to record, tap again to stop"
                        }
                        type="button"
                        className={listening || transcribing ? "listening" : ""}
                        aria-pressed={listening}
                        disabled={transcribing}
                        onClick={handleVoiceInput}
                      >
                        {transcribing ? <Loader2 className="spin" /> : <Mic />}
                        {listening ? <span className="intake-mic-pulse" aria-hidden /> : null}
                      </button>
                    </div>
                  </div>
                  {intakeAttachments.length > 0 && (
                    <ul className="intake-attachment-list">
                      {intakeAttachments.map((file) => (
                        <li key={file.id}>
                          <FileText size={14} aria-hidden="true" />
                          <span>{file.name}</span>
                          <button type="button" aria-label={`Remove ${file.name}`} onClick={() => removeAttachment(file.id)}>
                            <X size={14} />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {step === 5 && (
                <div className="reach-prefs">
                  <span className="auth-kicker">HOW NURA REACHES YOU</span>
                  <h1>How should Nura reach you?</h1>
                  <p className="onboarding-intro channel-intro">
                    Select all that apply. Chat and check-ins can use different channels — change anytime from Me.
                  </p>

                  <section className="reach-section" aria-labelledby="chat-pref-heading">
                    <div className="reach-section-head">
                      <h2 id="chat-pref-heading">Chat with Nura</h2>
                      <p>Where you talk things through. Select one or both.</p>
                    </div>
                    <div className="channel-options mobile-channel-options channel-flow" role="group" aria-labelledby="chat-pref-heading">
                      {chatChannels.map(([title, copy, Icon], index) => {
                        const isSelected = chatChannelsSelected.includes(title);
                        return (
                          <button
                            key={title}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => toggleChatChannel(title)}
                            className={isSelected ? "selected" : ""}
                            style={{ ["--channel-i" as string]: index }}
                          >
                            <span className="channel-icon" aria-hidden="true">
                              <Icon size={18} strokeWidth={2.1} />
                            </span>
                            <span>
                              <b>{title}</b>
                              <small>{copy}</small>
                            </span>
                            <span className="selection-check" aria-hidden="true">
                              {isSelected && <Check size={13} strokeWidth={3} />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  <section className="reach-section" aria-labelledby="checkin-pref-heading">
                    <div className="reach-section-head">
                      <h2 id="checkin-pref-heading">Check-ins from Nura</h2>
                      <p>How Nura brings the next step back. Select any that work.</p>
                    </div>
                    <div className="channel-options mobile-channel-options channel-flow" role="group" aria-labelledby="checkin-pref-heading">
                      {checkinChannels.map(([title, copy, Icon], index) => {
                        const isSelected = checkinChannelsSelected.includes(title);
                        return (
                          <button
                            key={title}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() => toggleCheckinChannel(title)}
                            className={isSelected ? "selected" : ""}
                            style={{ ["--channel-i" as string]: index + 2 }}
                          >
                            <span className="channel-icon" aria-hidden="true">
                              <Icon size={18} strokeWidth={2.1} />
                            </span>
                            <span>
                              <b>{title}</b>
                              <small>{copy}</small>
                            </span>
                            <span className="selection-check" aria-hidden="true">
                              {isSelected && <Check size={13} strokeWidth={3} />}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </section>

                  {channelError && (
                    <p className="field-error channel-error" role="alert">
                      {channelError}
                    </p>
                  )}

                  {needsPhone && (
                    <label className={`onboarding-phone-field${phoneError ? " has-error" : ""}`} htmlFor="onboarding-phone">
                      <span>
                        {phoneLabel} <em className="required-mark">Required</em>
                      </span>
                      <PhoneNumberInput id="onboarding-phone" value={phone} onChange={updatePhone} />
                      {phoneError ? (
                        <small className="field-error" role="alert">{phoneError}</small>
                      ) : (
                        <small>
                          {checkinNeedsCall && !chatNeedsWhatsApp && !checkinNeedsWhatsApp
                            ? "Required for voice check-ins. Never shared — remove anytime from Me."
                            : "Required so Nura can reach this number. Connecting WhatsApp with your link code still happens after setup."}
                        </small>
                      )}
                    </label>
                  )}

                  {needsWhatsappLink && (
                    <div className="whatsapp-connect-preview">
                      <b>WhatsApp comes next</b>
                      <p>
                        Choosing WhatsApp saves your preference. After you finish setup, you’ll open WhatsApp with a unique link code so Nura can match chat and check-ins to this account.
                      </p>
                    </div>
                  )}

                  {submitError && <p className="auth-error">{submitError}</p>}

                  <div className="control-note">We’ll never message or call without a reason you chose.</div>
                </div>
              )}

              {step === 6 && whatsappLinked && (
                <div className="whatsapp-connect-screen whatsapp-connect-screen--linked">
                  <span className="auth-kicker">CONNECT WHATSAPP</span>
                  <h1>WhatsApp connected</h1>
                  <p className="onboarding-intro channel-intro">
                    Your number is linked to this account. Nura will follow up here from now on.
                  </p>
                  <div className="whatsapp-connected-badge" role="status">
                    <Check size={16} strokeWidth={3} /> Connected
                  </div>
                  <WhatsAppOpenButton className="secondary-cta whatsapp-connect-cta" linked source="onboarding" />
                </div>
              )}

              {step === 6 && !whatsappLinked && (
                <div className="whatsapp-connect-screen">
                  <span className="auth-kicker">CONNECT WHATSAPP</span>
                  <h1>Link WhatsApp to Nura</h1>
                  <p className="onboarding-intro channel-intro">
                    Tap Connect WhatsApp. We’ll open a chat with a one-time code for this account — send that message so Nura can recognise you.
                  </p>
                  <ol className="whatsapp-connect-steps">
                    <li>Open WhatsApp with your link code</li>
                    <li>Send the prefilled message to Nura</li>
                    <li>Come back here — you’re connected</li>
                  </ol>
                  <WhatsAppOpenButton className="primary-cta onboarding-primary whatsapp-connect-cta" source="onboarding" />
                  <p className="control-note">
                    You can also connect later from Today or Workspace. Phone number alone doesn’t complete the link — the code does.
                  </p>
                </div>
              )}

              {step === HEALTH_STEP && (
                <div className="whatsapp-connect-screen health-connect-screen">
                  <span className="auth-kicker">MAKE IT PERSONAL</span>
                  <h1>
                    {healthAvailability && healthAvailability.state !== "web"
                      ? `Connect ${HEALTH_PLATFORM_LABELS[healthAvailability.platform]}`
                      : "Connect your health data"}
                  </h1>
                  <p className="onboarding-intro channel-intro">
                    Let Nura see your sleep, steps and energy, so check-ins notice how you’re really doing, not just what you remember to tell it. Optional, and you can disconnect any time.
                  </p>
                  {healthAvailability?.state === "ready" ? (
                    <div className="health-connect-consent">
                      <HealthConsentDisclosure source={HEALTH_PLATFORM_LABELS[healthAvailability.platform]} />
                      <HealthConsentActions platform={healthAvailability.platform} onDone={() => setStep(7)} />
                    </div>
                  ) : healthAvailability?.state === "web" ? (
                    <>
                      <p className="control-note">
                        Apple Health and Health Connect live on your phone. Open the Nura app on your iPhone or Android phone and connect it from Me → Connections.
                      </p>
                      <StoreBadges placement="onboarding_health" />
                    </>
                  ) : healthAvailability ? (
                    <HealthConsentActions platform={healthAvailability.platform} />
                  ) : null}
                </div>
              )}

              {step === 7 && (
                <div className="whatsapp-connect-screen">
                  <span className="auth-kicker">STAY IN THE LOOP</span>
                  <h1>Turn on notifications</h1>
                  <p className="onboarding-intro channel-intro">
                    Optional — get a nudge in this browser when Nura has a check-in or reply for you, even if the tab isn’t open. You can skip this and turn it on later from Me.
                  </p>
                  <PushNotificationsToggle autoRequest />
                  <p className="control-note">You can change this anytime from Me → Notifications.</p>
                </div>
              )}

              {step === 8 && gift && !trialExpired && (
                <div className="paywall-screen">
                  <span className="auth-kicker">{`A GIFT FROM ${gift.referrerFirstName.toUpperCase()}`}</span>
                  <h1>Your 30-day free trial is on</h1>
                  <p className="onboarding-intro paywall-intro">
                    <PlatformCopy
                      web={`${gift.referrerFirstName} gave you 30 days of Nura Plus, free until ${giftEndDate(gift.until)}. Add a card now so your plan carries on without a break when the trial ends. You won’t be charged before then.`}
                      native={`${gift.referrerFirstName} gave you 30 days of Nura Plus, free until ${giftEndDate(gift.until)}. Nothing is charged.`}
                    />
                  </p>
                  <ul className="paywall-benefits">
                    <li><Check size={14} strokeWidth={3} /> Unlimited Care plans and check-ins</li>
                    <li><Check size={14} strokeWidth={3} /> Voice, WhatsApp, and document uploads</li>
                    <li><Check size={14} strokeWidth={3} /> Cancel anytime before the trial ends</li>
                  </ul>
                  {/* The card step is web only: in the apps a card means an App Store or Play
                      subscription, whose fixed 14-day trial would charge before the gift ends. */}
                  <PlatformCopy
                    web={
                      <>
                        <TrackedCheckoutLink
                          href="/api/billing/checkout?gift=1"
                          className="primary-cta onboarding-primary paywall-cta"
                          source="onboarding_gift"
                          cta="continue_plan_after_gift"
                        >
                          <CreditCard size={18} /> Continue my plan after the trial
                        </TrackedCheckoutLink>
                        <p className="control-note">
                          {`Your trial is already on. A card just keeps your plan going after ${giftEndDate(gift.until)}, and you won’t be charged before then.`}
                        </p>
                        {/* Their invite already gave them Plus without a card, so Today stays open to them. */}
                        <button
                          className="skip-intake-button"
                          type="button"
                          disabled={enteringToday}
                          onClick={() => {
                            if (enteringToday) return;
                            track("referral_gift_continue", { source: "onboarding", card: false });
                            enterToday();
                          }}
                        >
                          {enteringToday ? <><Loader2 size={12} className="spin" /> Opening your dashboard…</> : "Go to my dashboard"}
                        </button>
                      </>
                    }
                    native={
                      <button
                        className="primary-cta onboarding-primary paywall-cta"
                        type="button"
                        disabled={enteringToday}
                        onClick={() => {
                          if (enteringToday) return;
                          track("referral_gift_continue", { source: "onboarding" });
                          enterToday();
                        }}
                      >
                        {enteringToday ? <Loader2 size={18} className="spin" /> : <Gift size={18} />} Start my trial
                      </button>
                    }
                  />
                </div>
              )}

              {step === 8 && !(gift && !trialExpired) && (
                <div className="paywall-screen">
                  <span className="auth-kicker">
                    {trialExpired ? "TRIAL ENDED" : afterCheckIn ? "KEEP NURA CHECKING IN" : "START YOUR TRIAL"}
                  </span>
                  <h1>
                    {trialExpired
                      ? "Your free trial has ended"
                      : afterCheckIn
                        ? "Your first check-in is done"
                        : `Start your ${CARD_TRIAL_DAYS}-day free trial`}
                  </h1>
                  <p className="onboarding-intro paywall-intro">
                    {trialExpired
                      ? "Nura is paused until you upgrade to Plus. Renew to keep your Care plans, check-ins, and conversations going."
                      : afterCheckIn
                        ? (
                          <PlatformCopy
                            web={`That one was on us. Start your ${CARD_TRIAL_DAYS}-day free trial to keep Nura checking in and following up. You won’t be charged for ${CARD_TRIAL_DAYS} days, and you can cancel anytime before then.`}
                            native={`That one was on us. Start your ${CARD_TRIAL_DAYS}-day free trial to keep Nura checking in and following up. The first ${CARD_TRIAL_DAYS} days are free, and you can cancel anytime before then.`}
                          />
                        )
                        : (
                          <PlatformCopy
                            web={`Add a card to keep Nura going after the trial. You won’t be charged for ${CARD_TRIAL_DAYS} days, and you can cancel anytime before then.`}
                            native={`Subscribe to Nura Plus through the App Store — the first ${CARD_TRIAL_DAYS} days are free, and you can cancel anytime before then.`}
                            android={`Subscribe to Nura Plus through Google Play — the first ${CARD_TRIAL_DAYS} days are free, and you can cancel anytime before then.`}
                          />
                        )}
                  </p>
                  <ul className="paywall-benefits">
                    <li><Check size={14} strokeWidth={3} /> Unlimited Care plans and check-ins</li>
                    <li><Check size={14} strokeWidth={3} /> Voice, WhatsApp, and document uploads</li>
                    <li><Check size={14} strokeWidth={3} /> Cancel anytime before the trial ends</li>
                  </ul>
                  <UpgradeCta renewing={trialExpired}>
                    <TrackedCheckoutLink
                      href={trialExpired ? "/api/billing/checkout?return=locked" : "/api/billing/checkout"}
                      className="primary-cta onboarding-primary paywall-cta"
                      source="onboarding_paywall"
                      cta={trialExpired ? "upgrade_to_plus" : "start_trial"}
                    >
                      <CreditCard size={18} /> {trialExpired ? "Upgrade to Plus" : `Start ${CARD_TRIAL_DAYS}-day free trial`}
                    </TrackedCheckoutLink>
                  </UpgradeCta>
                  <p className="control-note">
                    {trialExpired
                      ? "Your Care plans stay saved — upgrade to unlock them again."
                      : (
                        <PlatformCopy
                          web={`A card is required to start the trial — you won’t be charged until day ${CARD_TRIAL_DAYS + 1}.`}
                          native={`Billed to your Apple ID after the free trial — you won’t be charged until day ${CARD_TRIAL_DAYS + 1}. Cancel anytime in Settings › Apple ID › Subscriptions.`}
                          android={`Billed to your Google Play account after the free trial — you won’t be charged until day ${CARD_TRIAL_DAYS + 1}. Cancel anytime in Google Play › Payments & subscriptions.`}
                        />
                      )}
                  </p>
                </div>
              )}

              {step !== 8 && (
                <footer className="onboarding-footer">
                  {step === 4 ? (
                    <>
                      <button
                        className="primary-cta onboarding-primary"
                        type="button"
                        onClick={() => setStep(5)}
                        disabled={!hasIntakeContent}
                      >
                        Continue <ArrowRight />
                      </button>
                      <button
                        className="skip-intake-button"
                        type="button"
                        onClick={() => {
                          setIntake("");
                          setActivePrompt(null);
                          setIntakeAttachments([]);
                          setStep(5);
                        }}
                      >
                        Skip for now
                      </button>
                    </>
                  ) : step === 5 ? (
                    <button
                      className="primary-cta onboarding-primary"
                      type="button"
                      onClick={goNext}
                      disabled={submitting || skippingSetup || !channelsReady || (needsPhone && !phoneIsValid)}
                    >
                      {submitting ? (
                        <>
                          <Loader2 className="spin" /> Saving…
                        </>
                      ) : (
                        <>
                          Continue <ArrowRight />
                        </>
                      )}
                    </button>
                  ) : step === 6 ? (
                    <button
                      className="primary-cta onboarding-primary"
                      type="button"
                      onClick={afterWhatsapp}
                    >
                      Continue <ArrowRight />
                    </button>
                  ) : step === HEALTH_STEP ? (
                    healthAvailability?.state === "ready" ? (
                      <button className="skip-intake-button" type="button" onClick={() => setStep(7)}>
                        Not now
                      </button>
                    ) : (
                      <button className="primary-cta onboarding-primary" type="button" onClick={() => setStep(7)}>
                        Continue <ArrowRight />
                      </button>
                    )
                  ) : step === 2 || step === 3 ? (
                    <>
                      <button
                        className="primary-cta onboarding-primary"
                        type="button"
                        onClick={goNext}
                        disabled={(step === 3 && selected.length === 0) || skippingSetup}
                      >
                        Continue <ArrowRight />
                      </button>
                      <button
                        className="skip-intake-button"
                        type="button"
                        onClick={() => void skipSetup()}
                        disabled={skippingSetup}
                      >
                        {skippingSetup ? "Skipping…" : "Skip setup for now"}
                      </button>
                      {submitError && step < 5 ? <p className="auth-error">{submitError}</p> : null}
                    </>
                  ) : (
                    <button
                      className="primary-cta onboarding-primary"
                      type="button"
                      onClick={goNext}
                      disabled={skippingSetup}
                    >
                      Continue <ArrowRight />
                    </button>
                  )}
                </footer>
              )}
            </section>
          </div>
        </>
      )}
    </main>
  );
}

export default function Onboarding() {
  return (
    <Suspense fallback={null}>
      <OnboardingFlow />
    </Suspense>
  );
}
