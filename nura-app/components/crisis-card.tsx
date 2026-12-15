"use client";

import { LifeBuoy } from "lucide-react";
import type { CrisisGuidance } from "@/lib/domain/crisis-lines";

const HELPLINE_URL = "https://findahelpline.com";

/** A line of the card, with findahelpline.com as a link. */
function CrisisLine({ text }: { text: string }) {
  const at = text.indexOf(HELPLINE_URL);
  if (at === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, at)}
      <a href={HELPLINE_URL} target="_blank" rel="noopener noreferrer" dir="ltr">
        findahelpline.com
      </a>
      {text.slice(at + HELPLINE_URL.length)}
    </>
  );
}

/**
 * The numbers to call, on a screen of their own, for signed-in people whose words had a crisis
 * signal (onboarding and "new Care plan", 15 Dec 2026). It stays until they press a button, so a
 * redirect or a toast can't take it away. Written in the language of their message.
 */
export function CrisisCard({
  crisis,
  onBack,
  onNotEmergency,
  onContinue,
}: {
  crisis: CrisisGuidance;
  /** Back to what they wrote. */
  onBack?: () => void;
  /** Only for an emergency: make the plan anyway. */
  onNotEmergency?: () => void;
  onContinue?: () => void;
}) {
  return (
    <section className="crisis-card" role="alert" aria-live="assertive" lang={crisis.lang} dir={crisis.dir}>
      <span className="crisis-card-tag">
        <LifeBuoy size={14} /> {crisis.kind === "emergency" ? crisis.labels.tagEmergency : crisis.labels.tagSuicide}
      </span>
      <h1>{crisis.title}</h1>
      <p className="crisis-card-lead">
        <CrisisLine text={crisis.lead} />
      </p>
      {crisis.more.map((line) => (
        <p key={line} className="crisis-card-more">
          <CrisisLine text={line} />
        </p>
      ))}
      <div className="crisis-card-actions">
        {onBack ? (
          <button type="button" onClick={onBack}>
            {crisis.labels.back}
          </button>
        ) : null}
        {onNotEmergency ? (
          <button type="button" onClick={onNotEmergency}>
            {crisis.labels.notEmergency}
          </button>
        ) : null}
        {onContinue ? (
          <button type="button" onClick={onContinue} lang="en" dir="ltr">
            Continue
          </button>
        ) : null}
      </div>
      <p className="crisis-card-fineprint">{crisis.labels.fineprint}</p>
    </section>
  );
}
