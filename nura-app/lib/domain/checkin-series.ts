import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * Telling people when a run of recurring check-ins ends (15 Dec 2026 eval: a daily series stopped
 * after its 30th check-in and the person heard nothing more).
 */

const CADENCE: Record<string, { label: string; keep: string }> = {
  daily: { label: "daily", keep: "keep them daily" },
  weekdays: { label: "weekday", keep: "keep them on weekdays" },
  weekly: { label: "weekly", keep: "keep them weekly" },
};

function dayLabel(date: Date, timeZone: string) {
  const options: Intl.DateTimeFormatOptions = { weekday: "short", day: "numeric", month: "short" };
  try {
    return new Intl.DateTimeFormat("en-GB", { ...options, timeZone }).format(date);
  } catch {
    return new Intl.DateTimeFormat("en-GB", options).format(date);
  }
}

/** Added to Nura's reply when a series is booked. */
export function seriesBookedNote(last: Date, timeZone: string): string {
  return `These are booked until ${dayLabel(last, timeZone)}. I’ll tell you when we reach the last one, and you can ask me to carry on.`;
}

/** Sent with the last check-in of a series. Names the cadence so "yes" is enough to book it again. */
export function seriesEndNote(recurrence: string): string {
  const cadence = CADENCE[recurrence] ?? CADENCE.daily;
  return `This is the last of the ${cadence.label} check-ins I have booked. To carry on, reply “${cadence.keep}” and tell me what time suits you.`;
}

/** The same, for the owner of a plan about someone else. */
export function recipientSeriesEndNote(recurrence: string, firstName: string): string {
  const cadence = CADENCE[recurrence] ?? CADENCE.daily;
  return `Today’s is the last of the ${cadence.label} calls to ${firstName} that Nura has booked. To carry on, reply “${cadence.keep}” here and say what time suits them.`;
}

type SeriesRow = { id: string; plan_id: string; scheduled_for: string; recurrence?: string | null };

/**
 * Which of these due check-ins are the last of their series: recurring, with nothing from a series
 * still to come for the plan. Check id -> recurrence. A failed lookup only loses the note.
 */
export async function lastOfSeries(supabase: SupabaseClient, due: SeriesRow[]): Promise<Map<string, string>> {
  const latestByPlan = new Map<string, SeriesRow>();
  for (const row of due) {
    if (!row.recurrence || row.recurrence === "none") continue;
    const held = latestByPlan.get(row.plan_id);
    if (!held || Date.parse(row.scheduled_for) > Date.parse(held.scheduled_for)) latestByPlan.set(row.plan_id, row);
  }
  const last = new Map<string, string>();
  if (latestByPlan.size === 0) return last;
  try {
    const { data, error } = await supabase
      .from("nura_check_ins")
      .select("plan_id, recurrence")
      .in("plan_id", Array.from(latestByPlan.keys()))
      .is("completed_at", null)
      .is("triggered_at", null);
    if (error) return last;
    const stillToCome = new Set(
      ((data ?? []) as Array<{ plan_id: string; recurrence: string | null }>)
        .filter((row) => row.recurrence && row.recurrence !== "none")
        .map((row) => row.plan_id),
    );
    for (const [planId, row] of latestByPlan) if (!stillToCome.has(planId)) last.set(row.id, row.recurrence as string);
  } catch {
    // The check-ins themselves still go out.
  }
  return last;
}
