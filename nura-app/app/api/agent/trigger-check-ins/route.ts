import { NextRequest, NextResponse } from "next/server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { getSubscriptionAccess } from "@/lib/billing/subscription";
import { ownersWhoUsedFreeCheckIn, pickFreeCheckIns } from "@/lib/billing/free-checkin";
import { getSupabaseServerClient } from "@/lib/integrations/supabase";
import { sendPlusSkipNotices } from "@/lib/domain/nudges";
import { isElevenLabsCallingConfigured, getConversationOutcome, VoiceCallStartError } from "@/lib/integrations/elevenlabs";
import { readVoiceCredits } from "@/lib/integrations/elevenlabs-credits";
import {
  alertOnCredits,
  alertVoiceCallFailed,
  checkVoiceGate,
  voiceSkippedNote,
  voiceUnavailableNote,
  type VoiceGate,
} from "@/lib/domain/voice-availability";
import { buildVoiceCheckinContext, NO_CIRCLE_PASS_ON } from "@/lib/domain/voice-checkin-context";
import { sendPushToOwner } from "@/lib/integrations/push";
import { checkInEmailHtml, checkInEmailText, nuraEmailLogoAttachment, sendAuthEmail } from "@/lib/integrations/resend";
import { placeCheckinCall, sendProactiveWhatsapp } from "@/lib/domain/whatsapp-outreach";
import { composeCheckinOpener, composeMissedCallFollowup } from "@/lib/domain/message-intake";
import { scheduleIdleWellnessCheckIns, isWithinQuietHours, nextTimeOutsideQuietHours } from "@/lib/domain/idle-wellness";
import { scheduleHealthSignalCheckIns } from "@/lib/health/health-signals";
import { readProfileSettings } from "@/lib/profile-settings";
import { backoffDecision, loadBackoff, pauseNote, PAUSE_ASKED, PAUSE_HELD } from "@/lib/domain/outreach-backoff";
import { lastOfSeries, recipientSeriesEndNote, seriesEndNote } from "@/lib/domain/checkin-series";
import { resolveUserTimeZone } from "@/lib/domain/user-timezone";
import { rerouteChannel, type CheckinChannel } from "@/lib/domain/checkin-channel";
import {
  RECIPIENT_QUIET_HOURS,
  hasCalledRecipientBefore,
  loadRecipientsForPlans,
} from "@/lib/care-recipient";
import {
  resolveCallForCheckIn,
  placeDueRedials,
  CALL_OUTCOME_CHECK_DELAY_SECONDS,
  CALL_OUTCOME_TIMEOUT_MINUTES,
  type ResolvableCheckIn,
} from "@/lib/domain/call-outcome";
import { withAiTrace } from "@/lib/ai/trace";

function toE164(digits: string) {
  return digits.startsWith("+") ? digits : `+${digits}`;
}

function appBaseUrl() {
  return (process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://usenura.app").replace(/\/$/, "");
}

// Google sign-ups get their email address as display_name; never greet someone as "Hi jo@gmail.com".
function firstNameOf(displayName: string) {
  const first = displayName.trim().split(" ").filter(Boolean)[0] ?? "";
  return first && !first.includes("@") ? first : "there";
}

// Every proactive check-in - regardless of which channel actually delivered it - should show
// up as Nura's own opening line in the shared conversation. Without this, a WhatsApp text or
// push notification lands somewhere the in-app chat never reflects, and a check-in stops being
// a conversation Nura started and becomes an isolated one-off message the user can't reply into.
async function insertOpenerMessage(
  supabase: ReturnType<typeof getSupabaseServerClient>,
  ownerId: string,
  planId: string,
  content: string,
) {
  try {
    await supabase.from("nura_messages").insert({
      owner_id: ownerId,
      plan_id: planId,
      role: "assistant",
      content,
    });
  } catch {
    // Non-blocking — delivery already happened on the outbound channel.
  }
}

// A call about someone the owner cares for went wrong before it rang - the owner hears about it
// in the plan's conversation and by push. Nothing goes to the person themselves.
async function notifyOwnerAboutRecipientCall(
  supabase: ReturnType<typeof getSupabaseServerClient>,
  checkIn: DueCheckIn,
  body: string,
  title: string,
) {
  await insertOpenerMessage(supabase, checkIn.owner_id, checkIn.plan_id, body);
  await sendPushToOwner(checkIn.owner_id, { title, body, url: `/plans/${checkIn.plan_id}` }).catch(() => null);
}

// Push first, then email. Most web sign-ups never allow notifications (no real user who signed up
// 31 Oct-4 Nov 2026 had push), so a push-only check-in silently failed and the free check-in never
// reached anyone. Email carries the same opener with a link straight back into the conversation.
async function pushOrEmail(
  supabase: ReturnType<typeof getSupabaseServerClient>,
  checkIn: DueCheckIn,
  opener: string,
  pushTitle: string,
  emailKey = `checkin-email:${checkIn.id}`,
): Promise<{ via: "push" | "email" | null; error: string | null }> {
  const path = `/workspace?planId=${checkIn.plan_id}`;
  const pushResult = await sendPushToOwner(checkIn.owner_id, { title: pushTitle, body: opener, url: path }).catch(() => null);
  if (pushResult && pushResult.sent > 0) return { via: "push", error: null };

  const pushError =
    pushResult?.skipped === "no_subscriptions"
      ? "No browser push subscription"
      : pushResult?.skipped === "not_configured"
        ? "Browser push is not configured on the server"
        : pushResult?.error || "Push notification was not delivered";

  const { data: authData } = await supabase.auth.admin.getUserById(checkIn.owner_id).catch(() => ({ data: null }));
  const email = authData?.user?.email ?? null;
  // Demo accounts (sarah.nura.demo@example.com etc.) would only bounce and hurt sending reputation.
  if (!email || /@example\.(com|org|net)$/i.test(email)) return { via: null, error: `${pushError}; no email address.` };

  const planTitle = checkIn.nura_plans?.title ?? "your Care plan";
  const emailInput = { workspaceUrl: `${appBaseUrl()}${path}`, planTitle, opener };
  const sent = await sendAuthEmail({
    to: email,
    subject: `Nura: checking in about ${planTitle}`,
    html: checkInEmailHtml(emailInput),
    text: checkInEmailText(emailInput),
    idempotencyKey: emailKey,
    attachments: nuraEmailLogoAttachment(),
    optOut: true,
  });
  return sent.ok ? { via: "email", error: `${pushError}; sent by email.` } : { via: null, error: `${pushError}; email failed: ${sent.error}` };
}

// The check-in goes out as a text instead of a call: WhatsApp when the person allows it, otherwise
// push, otherwise email - and always into the conversation. Never throws.
async function textInsteadOfCall(
  supabase: ReturnType<typeof getSupabaseServerClient>,
  checkIn: DueCheckIn,
  phoneDigits: string,
  allowed: string[],
  opener: string,
  whatsappStatus: "sent_whatsapp" | "escalated_whatsapp",
  pushTitle: string,
  firstName?: string,
): Promise<{ status: string; via: "whatsapp" | "push" | "email" | null; error: string | null }> {
  if (phoneDigits && allowed.includes("whatsapp")) {
    try {
      const outcome = await sendProactiveWhatsapp(supabase, phoneDigits, opener, {
        firstName,
        topic: checkIn.nura_plans?.title,
      });
      if (outcome.skipped || outcome.error) throw new Error(outcome.error ?? "WhatsApp is not configured.");
      await insertOpenerMessage(supabase, checkIn.owner_id, checkIn.plan_id, opener);
      return { status: whatsappStatus, via: "whatsapp", error: null };
    } catch {
      // Fall through to push / email.
    }
  }
  await insertOpenerMessage(supabase, checkIn.owner_id, checkIn.plan_id, opener);
  const reach = await pushOrEmail(supabase, checkIn, opener, pushTitle);
  const status = reach.via === "push" ? "escalated_push" : reach.via === "email" ? "escalated_email" : "failed";
  return { status, via: reach.via, error: reach.error };
}

// Dispatcher lag (a stalled droplet tick, a manual re-fire after downtime) can still leave a
// check-in unclaimed for a while. Still place the voice call within this window so a late tick
// does not silently drop the check-in.
const MAX_VOICE_LATENESS_MINUTES = 6 * 60;

type DueCheckIn = {
  id: string;
  owner_id: string;
  plan_id: string;
  prompt: string;
  scheduled_for: string;
  contact_phone: string | null;
  channel: string | null;
  recurrence?: string | null;
  nura_plans?: { title?: string; category?: string | null } | null;
};

type PlacedCall = ResolvableCheckIn;

// Resolves calls that were placed on an earlier tick and whose outcome the ElevenLabs post-call
// webhook hasn't (yet) reported - normally that webhook resolves a call within seconds of the
// conversation ending, so this is now a safety net for missed/delayed webhook deliveries rather
// than the primary detection path. Shares resolveCallForCheckIn with the webhook handler so the
// two paths can never disagree about what counts as "connected".
async function resolveOutstandingCalls(supabase: ReturnType<typeof getSupabaseServerClient>) {
  const checkableCutoff = new Date(Date.now() - CALL_OUTCOME_CHECK_DELAY_SECONDS * 1000).toISOString();
  const timeoutCutoff = Date.now() - CALL_OUTCOME_TIMEOUT_MINUTES * 60_000;

  const { data: placedCalls } = await supabase
    .from("nura_check_ins")
    .select("id, owner_id, plan_id, prompt, contact_phone, call_conversation_id, triggered_at, call_attempts, nura_plans(title)")
    .eq("call_status", "placed")
    .not("call_conversation_id", "is", null)
    .lte("triggered_at", checkableCutoff)
    .limit(40);

  const calls = (placedCalls ?? []) as PlacedCall[];
  if (calls.length === 0) return;

  await Promise.all(
    calls.map(async (call) => {
      const isStuck = new Date(call.triggered_at).getTime() < timeoutCutoff;
      const outcome = call.call_conversation_id ? await getConversationOutcome(call.call_conversation_id) : null;
      await resolveCallForCheckIn(supabase, call, outcome, isStuck);
    }),
  );
}

const STALE_GRACE_HOURS = 24;
const TERMINAL_UNREACHED_STATUSES = ["failed", "escalated_whatsapp", "escalated_email", "escalated_push"];

type StaleCheckIn = {
  id: string;
  owner_id: string;
  plan_id: string;
  prompt: string;
  recurrence: string | null;
  contact_phone: string | null;
  call_status: string;
  call_attempts: number | null;
};

// "failed" with no call ever placed means nothing reached the person at all. Those become
// `missed_undelivered`, which doesn't use up the free check-in (lib/billing/free-checkin.ts).
function isUndelivered(row: StaleCheckIn) {
  return row.call_status === "failed" && !(row.call_attempts && row.call_attempts > 0);
}

// Once voice + WhatsApp + push + email have all failed (or been exhausted) for a check-in, nothing used
// to ever revisit it - it just stayed incomplete forever. This sweep marks those rows
// `missed_stale` (a status messages/route.ts already surfaces as conversation context, but never
// actually got written anywhere) and, for one-off Care plans with no other open check-in, lays
// down a fresh in-app follow-up so the wellness thread doesn't just end.
async function sweepStaleCheckIns(supabase: ReturnType<typeof getSupabaseServerClient>) {
  const cutoff = new Date(Date.now() - STALE_GRACE_HOURS * 60 * 60_000).toISOString();
  const { data: staleRows } = await supabase
    .from("nura_check_ins")
    .select("id, owner_id, plan_id, prompt, recurrence, contact_phone, call_status, call_attempts")
    .in("call_status", TERMINAL_UNREACHED_STATUSES)
    .is("completed_at", null)
    .lte("triggered_at", cutoff)
    .limit(50);

  const rows = (staleRows ?? []) as StaleCheckIn[];
  if (rows.length === 0) return { marked: 0, requeued: 0 };

  const undeliveredIds = rows.filter(isUndelivered).map((r) => r.id);
  const staleIds = rows.filter((r) => !isUndelivered(r)).map((r) => r.id);
  if (staleIds.length > 0) {
    await supabase.from("nura_check_ins").update({ call_status: "missed_stale" }).in("id", staleIds);
  }
  if (undeliveredIds.length > 0) {
    await supabase.from("nura_check_ins").update({ call_status: "missed_undelivered" }).in("id", undeliveredIds);
  }

  // Recurring series already lay down their next occurrence independently - only one-off
  // check-ins with nothing else open for the plan need a fresh follow-up here.
  const oneOffRows = rows.filter((r) => !r.recurrence || r.recurrence === "none");
  let requeued = 0;
  await Promise.all(
    oneOffRows.map(async (row) => {
      const { count } = await supabase
        .from("nura_check_ins")
        .select("id", { count: "exact", head: true })
        .eq("plan_id", row.plan_id)
        .neq("id", row.id)
        .is("completed_at", null);
      if ((count ?? 0) > 0) return;

      // in_app is deliberately the follow-up channel: voice and WhatsApp already failed once
      // for this thread, so retry through the one channel that doesn't depend on reachability.
      const { error } = await supabase.from("nura_check_ins").insert({
        owner_id: row.owner_id,
        plan_id: row.plan_id,
        channel: "in_app",
        prompt: row.prompt,
        scheduled_for: new Date(Date.now() + 24 * 60 * 60_000).toISOString(),
        contact_phone: row.contact_phone,
      });
      if (!error) requeued += 1;
    }),
  );

  return { marked: rows.length, requeued };
}

/**
 * Defers due voice/WhatsApp check-ins whose owner is currently in quiet hours to the end of that
 * window, instead of letting a call ring or a WhatsApp text buzz overnight. in_app-only check-ins
 * are unaffected (a badge landing quietly is not the same disruption). Idle-wellness check-ins
 * already self-defer at creation time; this is the safety net for every other origin
 * (conversational scheduling, the schedule-checkin agent tool, recurring series, etc.).
 */
async function deferQuietHoursCheckIns(
  supabase: SupabaseClient,
  dueCheckIns: DueCheckIn[],
): Promise<{ ready: DueCheckIn[]; deferred: number }> {
  const ownerIds = Array.from(new Set(dueCheckIns.map((c) => c.owner_id)));
  const { data: profiles } = await supabase
    .from("nura_profiles")
    .select("id, phone, preferred_checkin_channels")
    .in("id", ownerIds);

  const allowedByOwner = new Map<string, CheckinChannel[]>(
    (profiles ?? []).map((p) => [p.id, (p.preferred_checkin_channels as CheckinChannel[] | null) ?? ["voice", "whatsapp", "in_app"]]),
  );
  const phoneByOwner = new Map((profiles ?? []).map((p) => [p.id, (p.phone as string | null) ?? null]));
  const recipientsByPlan = await loadRecipientsForPlans(supabase, dueCheckIns.map((c) => c.plan_id));

  const ready: DueCheckIn[] = [];
  const deferredUpdates: Array<{ id: string; scheduled_for: string }> = [];

  await Promise.all(
    dueCheckIns.map(async (checkIn) => {
      // Calls to someone the owner cares for only ring in their daytime, whatever the owner's
      // own quiet-hours settings say. Without consent they're skipped later, so pass through.
      const recipient = recipientsByPlan.get(checkIn.plan_id);
      if (recipient) {
        const dueAt = new Date(checkIn.scheduled_for);
        if (recipient.consent_status !== "granted" || !isWithinQuietHours(dueAt, RECIPIENT_QUIET_HOURS, recipient.time_zone)) {
          ready.push(checkIn);
        } else {
          deferredUpdates.push({
            id: checkIn.id,
            scheduled_for: nextTimeOutsideQuietHours(dueAt, RECIPIENT_QUIET_HOURS, recipient.time_zone).toISOString(),
          });
        }
        return;
      }

      const allowed = allowedByOwner.get(checkIn.owner_id) ?? (["voice", "whatsapp", "in_app"] as CheckinChannel[]);
      const effectiveChannel = rerouteChannel(checkIn.channel, allowed);
      if (effectiveChannel === "in_app") {
        ready.push(checkIn);
        return;
      }

      try {
        const { data: authData } = await supabase.auth.admin.getUserById(checkIn.owner_id);
        const metadata = (authData?.user?.user_metadata ?? null) as Record<string, unknown> | null;
        const settings = readProfileSettings(metadata);
        if (!settings.quietHours.enabled) {
          ready.push(checkIn);
          return;
        }

        const timeZone = await resolveUserTimeZone(supabase, checkIn.owner_id, {
          phoneDigits: phoneByOwner.get(checkIn.owner_id) ?? null,
          authMetadata: metadata,
        });
        const dueAt = new Date(checkIn.scheduled_for);
        if (!isWithinQuietHours(dueAt, settings.quietHours, timeZone)) {
          ready.push(checkIn);
          return;
        }

        const rescheduled = nextTimeOutsideQuietHours(dueAt, settings.quietHours, timeZone);
        deferredUpdates.push({ id: checkIn.id, scheduled_for: rescheduled.toISOString() });
      } catch {
        // If quiet-hours resolution fails for any reason, fail open - deliver the check-in
        // rather than silently losing it.
        ready.push(checkIn);
      }
    }),
  );

  if (deferredUpdates.length > 0) {
    await Promise.all(
      deferredUpdates.map((row) =>
        supabase.from("nura_check_ins").update({ scheduled_for: row.scheduled_for }).eq("id", row.id).is("triggered_at", null),
      ),
    );
  }

  return { ready, deferred: deferredUpdates.length };
}

function isAuthorizedTrigger(request: NextRequest) {
  const agentSecret = process.env.AGENT_TOOL_SECRET;
  if (agentSecret && request.headers.get("x-agent-secret") === agentSecret) return true;

  // Vercel Cron sends Authorization: Bearer <CRON_SECRET>
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const auth = request.headers.get("authorization") || "";
    if (auth === `Bearer ${cronSecret}`) return true;
  }

  return false;
}

async function runTriggerCheckIns(request: NextRequest) {
  if (!process.env.AGENT_TOOL_SECRET && !process.env.CRON_SECRET) {
    return NextResponse.json({ ok: false, error: "agent tool is not configured" }, { status: 503 });
  }
  if (!isAuthorizedTrigger(request)) {
    return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  }

  let supabase: ReturnType<typeof getSupabaseServerClient>;
  try {
    supabase = getSupabaseServerClient();
  } catch (error) {
    return NextResponse.json({ ok: false, error: error instanceof Error ? error.message : "Supabase is not configured" }, { status: 503 });
  }

  // Resolve outcomes for calls placed on earlier ticks first (safety net for a missed webhook),
  // place any redial whose cooldown has elapsed, then sweep check-ins that never got completed
  // after every channel was exhausted - regardless of whether anything new is due right now.
  await resolveOutstandingCalls(supabase);
  const redialsPlaced = await placeDueRedials(supabase);
  const stale = await sweepStaleCheckIns(supabase).catch(() => ({ marked: 0, requeued: 0 }));

  const now = new Date();
  const nowIso = now.toISOString();

  // Every tick (an existing request - no extra cron) looks at the ElevenLabs balance, cached for a
  // few minutes, so Ike hears it's running low before calls start failing.
  await alertOnCredits(await readVoiceCredits(now.getTime()));

  // When Care-plan cadence has gone quiet (no open check-ins / no recent contact), invent a
  // gentle wellness check-in so Nura still reaches out — empty appointment calendar does not
  // block this. Inserted rows are due immediately and fall through the normal claim path below.
  const idle = await scheduleIdleWellnessCheckIns(supabase, now).catch(() => ({
    scheduled: [] as string[],
    skipped: 0,
  }));
  // Shared health data that has dropped well below the person's normal (sleep, activity).
  // Off unless HEALTH_SIGNALS_ENABLED; runs after idle-wellness so the two never double up.
  const healthSignals = await scheduleHealthSignalCheckIns(supabase, now).catch(() => ({
    scheduled: [] as string[],
    skipped: 0,
  }));

  const { data: dueCheckIns, error: dueError } = await supabase
    .from("nura_check_ins")
    .select("id, owner_id, plan_id, prompt, scheduled_for, contact_phone, channel, recurrence, nura_plans(title, category)")
    .is("completed_at", null)
    .is("triggered_at", null)
    .lte("scheduled_for", nowIso)
    .order("scheduled_for", { ascending: true })
    .limit(50);

  if (dueError) {
    return NextResponse.json({ ok: false, error: dueError.message }, { status: 500 });
  }

  if (!dueCheckIns || dueCheckIns.length === 0) {
    return NextResponse.json({
      ok: true,
      triggered: [],
      idleScheduled: idle.scheduled.length,
      idleSkipped: idle.skipped,
      healthSignalsScheduled: healthSignals.scheduled.length,
      redialsPlaced,
      staleMarked: stale.marked,
      staleRequeued: stale.requeued,
    });
  }

  // Never let a call ring or a WhatsApp text buzz during quiet hours - reschedule those instead
  // of firing them. in_app-only check-ins pass straight through.
  const { ready: readyCheckIns, deferred: quietDeferred } = await deferQuietHoursCheckIns(
    supabase,
    dueCheckIns as DueCheckIn[],
  );

  if (readyCheckIns.length === 0) {
    return NextResponse.json({
      ok: true,
      triggered: [],
      idleScheduled: idle.scheduled.length,
      idleSkipped: idle.skipped,
      healthSignalsScheduled: healthSignals.scheduled.length,
      redialsPlaced,
      staleMarked: stale.marked,
      staleRequeued: stale.requeued,
      quietDeferred,
    });
  }

  // Claim these rows atomically before doing anything else. Previously triggered_at was
  // only set after the outbound call finished, leaving a window where a second overlapping
  // invocation (an overlapping cron tick, a retry) could select the same still-unclaimed
  // check-ins and place a duplicate call. The `.is("triggered_at", null)` condition means
  // only rows nobody has claimed yet actually get updated - `.select()` returns exactly
  // those, so anything already claimed by a concurrent run is dropped from this run.
  const { data: claimed, error: claimError } = await supabase
    .from("nura_check_ins")
    .update({ triggered_at: nowIso, call_status: "processing" })
    .in("id", readyCheckIns.map((c) => c.id))
    .is("triggered_at", null)
    .select("id");

  if (claimError) {
    return NextResponse.json({ ok: false, error: claimError.message }, { status: 500 });
  }

  const claimedIds = new Set((claimed ?? []).map((row) => row.id as string));
  const claimedCheckIns = readyCheckIns.filter((c) => claimedIds.has(c.id));
  if (claimedCheckIns.length === 0) {
    return NextResponse.json({
      ok: true,
      triggered: [],
      idleScheduled: idle.scheduled.length,
      idleSkipped: idle.skipped,
      healthSignalsScheduled: healthSignals.scheduled.length,
      redialsPlaced,
      staleMarked: stale.marked,
      staleRequeued: stale.requeued,
      quietDeferred,
    });
  }

  // Resolve a call-target phone per check-in: the check-in's own contact_phone
  // (captured directly from whoever messaged, e.g. via WhatsApp) if present,
  // otherwise the owning account's actively linked WhatsApp number.
  const ownersNeedingLookup = Array.from(
    new Set(
      claimedCheckIns
        .filter((c) => !c.contact_phone)
        .map((c) => c.owner_id),
    ),
  );

  const [{ data: links }, { data: profiles }] = await Promise.all([
    ownersNeedingLookup.length > 0
      ? supabase
          .from("nura_channel_links")
          .select("owner_id, channel_identifier")
          .in("owner_id", ownersNeedingLookup)
          .eq("provider", "whatsapp")
          .eq("status", "active")
      : Promise.resolve({ data: [] as { owner_id: string; channel_identifier: string }[] }),
    supabase
      .from("nura_profiles")
      .select("id, display_name, phone, preferred_checkin_channels")
      .in("id", Array.from(new Set(claimedCheckIns.map((c) => c.owner_id)))),
  ]);

  const linkedPhoneByOwner = new Map((links ?? []).map((l) => [l.owner_id, l.channel_identifier as string]));
  const nameByOwner = new Map((profiles ?? []).map((p) => [p.id, (p.display_name as string | null) ?? ""]));
  const profilePhoneByOwner = new Map((profiles ?? []).map((p) => [p.id, (p.phone as string | null) ?? ""]));
  const allowedChannelsByOwner = new Map<string, CheckinChannel[]>(
    (profiles ?? []).map((p) => [p.id, ((p.preferred_checkin_channels as CheckinChannel[] | null) ?? ["voice", "whatsapp", "in_app"])]),
  );

  const plusByOwner = new Map<string, boolean>();
  await Promise.all(Array.from(new Set(claimedCheckIns.map((c) => c.owner_id))).map(async (ownerId) => {
    plusByOwner.set(ownerId, (await getSubscriptionAccess(supabase, ownerId)).hasPlus);
  }));
  // No free check-in any more: a card comes first (Ike, 16 Nov 2026), so check-ins go to Plus only.
  // (lib/billing/free-checkin keeps the picker should a free first check-in come back.)
  const freeCheckInIds = FREE_FIRST_CHECKIN
    ? pickFreeCheckIns(
      claimedCheckIns,
      plusByOwner,
      await ownersWhoUsedFreeCheckIn(
        supabase,
        Array.from(plusByOwner.entries()).filter(([, hasPlus]) => !hasPlus).map(([ownerId]) => ownerId),
      ),
    )
    : new Set<string>();

  const recipientsByPlan = await loadRecipientsForPlans(supabase, claimedCheckIns.map((c) => c.plan_id));
  // Someone who hasn't answered the last few check-ins gets one "I'll pause these" note, then quiet
  // until they reply (lib/domain/outreach-backoff.ts). Never stops calls to a person being cared for.
  const backoff = await loadBackoff(supabase, claimedCheckIns.map((c) => c.owner_id)).catch(() => new Map());
  const pauseAskCheckIns: DueCheckIn[] = [];
  const heldCheckInIds: string[] = [];

  // The last check-in of a daily, weekday or weekly series says so, and how to carry on.
  const seriesEnds = await lastOfSeries(supabase, claimedCheckIns);
  const withSeriesEnd = (checkIn: DueCheckIn, opener: string) => {
    const recurrence = seriesEnds.get(checkIn.id);
    return recurrence ? `${opener}\n\n${seriesEndNote(recurrence)}` : opener;
  };
  // For a call or a WhatsApp template, which can't carry the note themselves.
  const sendSeriesEnd = async (checkIn: DueCheckIn, alreadyInChat = false) => {
    const recurrence = seriesEnds.get(checkIn.id);
    if (!recurrence) return;
    const note = seriesEndNote(recurrence);
    if (!alreadyInChat) await insertOpenerMessage(supabase, checkIn.owner_id, checkIn.plan_id, note);
    await pushOrEmail(supabase, checkIn, note, "Nura", `checkin-series-end:${checkIn.id}`).catch(() => null);
  };

  const results: Record<string, unknown>[] = [];
  const pushCheckIns: DueCheckIn[] = [];
  const gatedCheckInIds: string[] = [];
  const noConsentCheckInIds: string[] = [];
  const phoneGroups = new Map<string, DueCheckIn[]>();
  const whatsappTargets: Array<{ checkIn: DueCheckIn; phone: string }> = [];

  for (const checkIn of claimedCheckIns) {
    if (!plusByOwner.get(checkIn.owner_id) && !freeCheckInIds.has(checkIn.id)) {
      gatedCheckInIds.push(checkIn.id);
      continue;
    }

    // A plan about someone else: always a call to them, and only once they've agreed. Never a
    // WhatsApp or push to them - they have no account - and never the owner's own number.
    const recipient = recipientsByPlan.get(checkIn.plan_id);
    if (recipient) {
      if (recipient.consent_status !== "granted") {
        noConsentCheckInIds.push(checkIn.id);
        continue;
      }
      const group = phoneGroups.get(recipient.phone) ?? [];
      group.push(checkIn);
      phoneGroups.set(recipient.phone, group);
      continue;
    }

    const state = backoff.get(checkIn.owner_id);
    const decision = backoffDecision(state);
    if (decision === "ask") {
      pauseAskCheckIns.push(checkIn);
      backoff.set(checkIn.owner_id, { unanswered: state?.unanswered ?? 0, asked: true });
      continue;
    }
    if (decision === "hold") {
      heldCheckInIds.push(checkIn.id);
      continue;
    }

    // The AI decides a channel per check-in when it schedules the follow-up (voice call,
    // WhatsApp text, or in-app only) - honour that, rerouted through the owner's currently
    // allowed channels in case their preference changed since this was scheduled.
    const allowed = allowedChannelsByOwner.get(checkIn.owner_id) ?? (["voice", "whatsapp", "in_app"] as CheckinChannel[]);
    const effectiveChannel = rerouteChannel(checkIn.channel, allowed);

    if (effectiveChannel === "in_app") {
      pushCheckIns.push(checkIn);
      continue;
    }

    // Prefer a phone captured directly on the check-in (e.g. via WhatsApp), then an
    // active WhatsApp link, then the phone number the user gave us at onboarding/in
    // Settings - this last tier is what lets in-app-only accounts still get real calls.
    const phone = checkIn.contact_phone || linkedPhoneByOwner.get(checkIn.owner_id) || profilePhoneByOwner.get(checkIn.owner_id);
    if (!phone) {
      pushCheckIns.push(checkIn);
      continue;
    }

    if (effectiveChannel === "whatsapp") {
      whatsappTargets.push({ checkIn, phone: phone.replace(/[^\d]/g, "") });
      continue;
    }

    const key = phone.replace(/[^\d]/g, "");
    const group = phoneGroups.get(key) ?? [];
    group.push(checkIn);
    phoneGroups.set(key, group);
  }

  if (heldCheckInIds.length > 0) {
    await supabase
      .from("nura_check_ins")
      .update({ triggered_at: nowIso, call_status: PAUSE_HELD, call_error: "Paused: no reply to the last check-ins." })
      .in("id", heldCheckInIds);
    for (const id of heldCheckInIds) results.push({ checkInId: id, status: PAUSE_HELD });
  }

  if (pauseAskCheckIns.length > 0) {
    await Promise.all(
      pauseAskCheckIns.map(async (checkIn) => {
        const note = pauseNote(firstNameOf((nameByOwner.get(checkIn.owner_id) ?? "").trim()));
        await insertOpenerMessage(supabase, checkIn.owner_id, checkIn.plan_id, note);
        const reach = await pushOrEmail(supabase, checkIn, note, "Nura");
        await supabase
          .from("nura_check_ins")
          .update({ triggered_at: nowIso, call_status: PAUSE_ASKED, call_error: reach.error })
          .eq("id", checkIn.id);
        results.push({ checkInId: checkIn.id, status: PAUSE_ASKED, via: reach.via });
      }),
    );
  }

  if (pushCheckIns.length > 0) {
    // No phone to call, or the check-in was explicitly scheduled as in-app-only - this is
    // the gap "In the app" / no-phone users fall into. A check-in is Nura opening a real
    // conversation, not a link to a static page, so this composes the same kind of opener
    // WhatsApp gets, writes it into the shared conversation, and sends the push straight into
    // the chat (not the Journey checklist) so the notification is an entry point to actually
    // talk, not a dead end.
    await Promise.all(
      pushCheckIns.map(async (checkIn) => {
        const displayName = (nameByOwner.get(checkIn.owner_id) ?? "").trim();
        const firstName = firstNameOf(displayName);
        const planTitle = checkIn.nura_plans?.title ?? "your Care plan";
        const opener = withSeriesEnd(checkIn, await withAiTrace({ distinctId: checkIn.owner_id, sessionId: checkIn.plan_id }, () => composeCheckinOpener(firstName, planTitle, checkIn.prompt, checkIn.nura_plans?.category)));
        await insertOpenerMessage(supabase, checkIn.owner_id, checkIn.plan_id, opener);

        const reach = await pushOrEmail(supabase, checkIn, opener, "Nura");
        const status = reach.via === "push" ? "sent_push" : reach.via === "email" ? "sent_email" : "failed";
        await supabase
          .from("nura_check_ins")
          .update({ triggered_at: nowIso, call_status: status, call_error: reach.error })
          .eq("id", checkIn.id);

        results.push({ checkInId: checkIn.id, status, error: reach.error });
      }),
    );
  }

  if (whatsappTargets.length > 0) {
    await Promise.all(
      whatsappTargets.map(async ({ checkIn, phone }) => {
        const displayName = (nameByOwner.get(checkIn.owner_id) ?? "").trim();
        const firstName = firstNameOf(displayName);
        const planTitle = checkIn.nura_plans?.title ?? "your Care plan";
        const opener = withSeriesEnd(checkIn, await withAiTrace({ distinctId: checkIn.owner_id, sessionId: checkIn.plan_id }, () => composeCheckinOpener(
          firstName,
          planTitle,
          checkIn.prompt,
          checkIn.nura_plans?.category,
        )));

        try {
          const outcome = await sendProactiveWhatsapp(supabase, phone, opener, { firstName, topic: checkIn.nura_plans?.title });
          if (outcome.skipped) throw new Error("WhatsApp is not configured.");
          if (outcome.error) throw new Error(outcome.error);

          await insertOpenerMessage(supabase, checkIn.owner_id, checkIn.plan_id, opener);
          await supabase
            .from("nura_check_ins")
            .update({ triggered_at: nowIso, call_status: "sent_whatsapp" })
            .eq("id", checkIn.id);
          // Outside WhatsApp's 24h window only the approved template goes out, without the note.
          if (outcome.via === "template") await sendSeriesEnd(checkIn, true);
          results.push({ checkInId: checkIn.id, planTitle, status: "sent_whatsapp" });
        } catch (error) {
          const message = error instanceof Error ? error.message : "WhatsApp send failed.";
          await insertOpenerMessage(supabase, checkIn.owner_id, checkIn.plan_id, opener);
          const reach = await pushOrEmail(supabase, checkIn, opener, "Nura");
          const status = reach.via === "push" ? "escalated_push" : reach.via === "email" ? "escalated_email" : "failed";

          await supabase
            .from("nura_check_ins")
            .update({
              triggered_at: nowIso,
              call_status: status,
              call_error: reach.via ? `WhatsApp failed (${message}); sent ${reach.via} instead.` : `WhatsApp failed (${message}); ${reach.error}`,
            })
            .eq("id", checkIn.id);
          results.push({ checkInId: checkIn.id, planTitle, status, error: message });
        }
      }),
    );
  }

  if (gatedCheckInIds.length > 0) {
    await supabase
      .from("nura_check_ins")
      .update({ triggered_at: nowIso, call_status: "skipped_plus_required" })
      .in("id", gatedCheckInIds);
    for (const id of gatedCheckInIds) {
      results.push({ checkInId: id, status: "skipped_plus_required" });
    }
    // Tell them, at most once a week, instead of going quiet (lib/domain/nudges).
    const gated = new Set(gatedCheckInIds);
    await sendPlusSkipNotices(supabase, claimedCheckIns.filter((c) => gated.has(c.id))).catch((error) =>
      console.error("[trigger-check-ins] skip notices failed", error),
    );
  }

  if (noConsentCheckInIds.length > 0) {
    await supabase
      .from("nura_check_ins")
      .update({ triggered_at: nowIso, call_status: "skipped_no_consent" })
      .in("id", noConsentCheckInIds);
    for (const id of noConsentCheckInIds) {
      results.push({ checkInId: id, status: "skipped_no_consent" });
    }
  }

  if (phoneGroups.size > 0 && !isElevenLabsCallingConfigured()) {
    return NextResponse.json({ ok: false, error: "ElevenLabs outbound calling is not configured." }, { status: 503 });
  }

  // Credits under one call's worth, or ElevenLabs refused a call minutes ago: don't ring, text.
  const voiceGate: VoiceGate | null = phoneGroups.size > 0 ? await checkVoiceGate(supabase, now) : null;

  for (const [phoneKey, group] of phoneGroups) {
    // Newest-due check-in in the group carries the call; everything older for
    // this same number is folded in as missed context rather than dialed separately.
    const sorted = [...group].sort(
      (a, b) => new Date(b.scheduled_for).getTime() - new Date(a.scheduled_for).getTime(),
    );
    const primary = sorted[0];
    const backlog = sorted.slice(1);
    const planTitle = primary.nura_plans?.title ?? "your Care plan";
    const displayName = (nameByOwner.get(primary.owner_id) ?? "").trim();
    const firstName = firstNameOf(displayName);
    const allowed = allowedChannelsByOwner.get(primary.owner_id) ?? ["voice", "whatsapp", "in_app"];
    const toNumber = toE164(phoneKey);
    const minutesOverdue = (now.getTime() - new Date(primary.scheduled_for).getTime()) / 60_000;
    const recipient = recipientsByPlan.get(primary.plan_id) ?? null;

    // A plan about someone else: the owner hears that this run of calls ends here, whatever
    // happens to today's call.
    const recipientSeries = recipient ? seriesEnds.get(primary.id) : undefined;
    if (recipient && recipientSeries) {
      await notifyOwnerAboutRecipientCall(
        supabase,
        primary,
        recipientSeriesEndNote(recipientSeries, recipient.first_name),
        `Last booked call to ${recipient.first_name}`,
      );
    }

    if (backlog.length > 0) {
      await supabase
        .from("nura_check_ins")
        .update({ triggered_at: nowIso, call_status: "missed_consolidated" })
        .in("id", backlog.map((c) => c.id));
      for (const c of backlog) {
        results.push({ checkInId: c.id, planTitle, status: "missed_consolidated" });
      }
    }

    if (recipient && minutesOverdue > MAX_VOICE_LATENESS_MINUTES) {
      // Too late to ring someone who isn't expecting it - tell the owner instead.
      await notifyOwnerAboutRecipientCall(
        supabase,
        primary,
        `Nura didn't get to call ${recipient.first_name} about ${planTitle} on time, so it skipped this one. The next check-in will go ahead as planned.`,
        `Nura missed a call to ${recipient.first_name}`,
      );
      await supabase
        .from("nura_check_ins")
        .update({ triggered_at: nowIso, call_status: "failed", call_error: `Call to ${recipient.first_name} was ${Math.round(minutesOverdue)}m overdue; skipped.` })
        .eq("id", primary.id);
      results.push({ checkInId: primary.id, planTitle, status: "failed", overdueMinutes: Math.round(minutesOverdue) });
      continue;
    }

    // Too late for a cold call (dispatcher lag past 6h) — still reach the user by text/push.
    if (minutesOverdue > MAX_VOICE_LATENESS_MINUTES) {
      const opener = withSeriesEnd(primary, await withAiTrace({ distinctId: primary.owner_id, sessionId: primary.plan_id }, () => composeCheckinOpener(
        firstName,
        planTitle,
        primary.prompt,
        primary.nura_plans?.category,
      )));
      const sent = await textInsteadOfCall(supabase, primary, phoneKey, allowed, opener, "sent_whatsapp", "Nura", firstName);
      const status = sent.status;
      const callError =
        sent.via === "whatsapp"
          ? `Skipped stale voice call (${Math.round(minutesOverdue)}m overdue); sent WhatsApp instead.`
          : sent.via
            ? `Skipped stale voice call (${Math.round(minutesOverdue)}m overdue); sent ${sent.via} instead.`
            : `Skipped stale voice call (${Math.round(minutesOverdue)}m overdue); no WhatsApp/push/email delivery (${sent.error}).`;

      await supabase
        .from("nura_check_ins")
        .update({ triggered_at: nowIso, call_status: status, call_error: callError })
        .eq("id", primary.id);
      results.push({ checkInId: primary.id, planTitle, status, overdueMinutes: Math.round(minutesOverdue) });
      continue;
    }

    if (voiceGate && !voiceGate.allowed) {
      const note = voiceSkippedNote(voiceGate.reason);
      if (recipient) {
        // Never a text to someone without an account - the owner hears instead.
        await notifyOwnerAboutRecipientCall(
          supabase,
          primary,
          `Nura couldn't call ${recipient.first_name} about ${planTitle} today because of a problem on Nura's side, not theirs. It will try again at the next check-in.`,
          `Nura's call to ${recipient.first_name} didn't go ahead`,
        );
        await supabase
          .from("nura_check_ins")
          .update({ triggered_at: nowIso, call_status: "failed", call_error: note })
          .eq("id", primary.id);
        results.push({ checkInId: primary.id, planTitle, status: "failed", voiceUnavailable: true });
        continue;
      }
      // Same opener a WhatsApp check-in gets - the call never happened, so nothing to apologise for.
      const opener = withSeriesEnd(primary, await withAiTrace({ distinctId: primary.owner_id, sessionId: primary.plan_id }, () =>
        composeCheckinOpener(firstName, planTitle, primary.prompt, primary.nura_plans?.category),
      ));
      const sent = await textInsteadOfCall(supabase, primary, phoneKey, allowed, opener, "sent_whatsapp", "Nura", firstName);
      const callError = sent.via
        ? `${note}; sent ${sent.via} instead of calling.`
        : `${note}; no WhatsApp/push/email delivery (${sent.error}).`;
      await supabase
        .from("nura_check_ins")
        .update({ triggered_at: nowIso, call_status: sent.status, call_error: callError })
        .eq("id", primary.id);
      results.push({ checkInId: primary.id, planTitle, status: sent.status, voiceUnavailable: true });
      continue;
    }

    try {
      const context = await buildVoiceCheckinContext(
        supabase,
        primary.owner_id,
        primary.plan_id,
        firstName,
        recipient
          ? {
              recipient,
              ownerFirstName: firstName,
              isFirstCall: !(await hasCalledRecipientBefore(supabase, primary.plan_id)),
            }
          : undefined,
      );
      const dynamicVariables = {
        ...(context?.dynamicVariables ?? {
          user_name: firstName,
          user_id: primary.owner_id,
          plan_id: primary.plan_id,
          thread_title: planTitle,
          thread_context: "",
          circle_pass_on: NO_CIRCLE_PASS_ON,
          checkin_goal: primary.prompt,
        }),
        checkin_goal: primary.prompt || context?.dynamicVariables.checkin_goal || "",
      };

      // Rings on WhatsApp when this is their linked WhatsApp number and they've allowed calls,
      // otherwise on the phone line. Calls to someone the owner cares for always use the phone.
      const call = await placeCheckinCall(supabase, {
        toNumber,
        dynamicVariables,
        agentId: context?.elevenLabsAgentId,
        firstMessage: context?.firstMessage,
        allowWhatsapp: !recipient,
        firstName,
      });

      await supabase
        .from("nura_check_ins")
        .update({
          triggered_at: nowIso,
          call_status: "placed",
          call_conversation_id: call.conversation_id ?? null,
          call_attempts: 1,
        })
        .eq("id", primary.id);

      // Parallel nudge so the user knows to pick up — and so there's still a signal if the
      // ring fails silently on the carrier side.
      void sendPushToOwner(
        primary.owner_id,
        recipient
          ? {
              title: `Nura is calling ${recipient.first_name}`,
              body: `Checking in about ${planTitle}. You'll get a summary afterwards.`,
              url: `/plans/${primary.plan_id}`,
            }
          : {
              title: "Nura is calling",
              body: `Pick up — checking in about ${planTitle}.`,
              url: `/workspace?planId=${primary.plan_id}`,
            },
      ).catch(() => null);

      if (!recipient) await sendSeriesEnd(primary);

      results.push({ checkInId: primary.id, planTitle, toNumber, status: "placed", via: call.via, conversationId: call.conversation_id });
    } catch (error) {
      // The call never started (ElevenLabs refused it, credits gone, network...). The phone never
      // rang, so this is on Nura: record the real reason, tell Ike, text the person instead.
      const message = error instanceof Error ? error.message : "Outbound call failed.";
      const accountWide = error instanceof VoiceCallStartError && error.accountWide;
      await alertVoiceCallFailed({ stage: "start", reason: message, accountWide, checkInId: primary.id });
      const failNote = accountWide ? voiceUnavailableNote(`call failed to start: ${message}`) : `Call failed to start (${message})`;
      if (recipient) {
        await notifyOwnerAboutRecipientCall(
          supabase,
          primary,
          `Nura couldn't place today's call to ${recipient.first_name} about ${planTitle} - a problem on Nura's side, not theirs. It will try again at the next check-in.`,
          `Nura couldn't reach ${recipient.first_name}`,
        );
        await supabase
          .from("nura_check_ins")
          .update({ triggered_at: nowIso, call_status: "failed", call_error: failNote })
          .eq("id", primary.id);
        results.push({ checkInId: primary.id, planTitle, toNumber, status: "failed", error: message });
        continue;
      }
      const opener = withSeriesEnd(primary, await withAiTrace({ distinctId: primary.owner_id, sessionId: primary.plan_id }, () =>
        composeMissedCallFollowup(firstName, planTitle, primary.prompt, "platform_failure"),
      ));
      const sent = await textInsteadOfCall(supabase, primary, phoneKey, allowed, opener, "escalated_whatsapp", "Nura", firstName);
      const callError = sent.via ? `${failNote}; sent ${sent.via} instead.` : `${failNote} (${sent.error})`;

      await supabase
        .from("nura_check_ins")
        .update({ triggered_at: nowIso, call_status: sent.status, call_error: callError })
        .eq("id", primary.id);
      results.push({ checkInId: primary.id, planTitle, toNumber, status: sent.status, error: message });
    }
  }

  return NextResponse.json({
    ok: true,
    triggered: results,
    idleScheduled: idle.scheduled.length,
    idleSkipped: idle.skipped,
    healthSignalsScheduled: healthSignals.scheduled.length,
    redialsPlaced,
    staleMarked: stale.marked,
    staleRequeued: stale.requeued,
    quietDeferred,
  });
}

/** Vercel Cron uses GET; agent/manual triggers use POST. */

/** The free first check-in for people without Plus (31 Oct 2026), off since the card comes first. */
const FREE_FIRST_CHECKIN = false;
export async function GET(request: NextRequest) {
  return runTriggerCheckIns(request);
}

export async function POST(request: NextRequest) {
  return runTriggerCheckIns(request);
}
