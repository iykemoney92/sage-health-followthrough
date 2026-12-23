"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Browser } from "@capacitor/browser";
import { CreditCard, RotateCcw } from "lucide-react";
import { useIsAndroidShell } from "@/components/platform-copy";
import { track } from "@/lib/analytics";
import {
  configureNativePurchases,
  describePeriod,
  describeTrial,
  getPlusOffer,
  isNativePurchaseAvailable,
  purchasePlus,
  restorePlus,
  type PlusOffer,
} from "@/lib/billing/native-purchases";

/** Apple's standard EULA, which is also what the App Store listing links to. */
const APPLE_STANDARD_EULA = "https://www.apple.com/legal/internet-services/itunes/dev/stdeula/";

/**
 * The upgrade control inside the iOS/Android app.
 *
 * Apple's Guideline 3.1.1 requires digital subscriptions sold in the app to go
 * through In-App Purchase, so the web checkout link must not be reachable from
 * a native build. This renders in its place and reports, via `onUnavailable`,
 * when native purchasing isn't configured — the caller then falls back to the
 * web flow, which is correct on the web and never happens on device.
 */
export function NativeUpgrade({
  userId,
  onUnavailable,
  renewing,
}: {
  userId: string;
  onUnavailable: () => void;
  renewing: boolean;
}) {
  const router = useRouter();
  const isAndroid = useIsAndroidShell();
  const store = isAndroid ? "google" : "apple";
  const [offer, setOffer] = useState<PlusOffer | null>(null);
  const [busy, setBusy] = useState<"purchase" | "restore" | null>(null);
  const [message, setMessage] = useState<{ tone: "error" | "info"; text: string } | null>(null);

  useEffect(() => {
    if (!isNativePurchaseAvailable()) {
      onUnavailable();
      return;
    }

    let active = true;
    void (async () => {
      try {
        await configureNativePurchases(userId);
        const plus = await getPlusOffer();
        if (!active) return;
        // No offering usually means the product isn't approved or the store
        // isn't reachable. Falling back beats showing a button that can't work.
        if (!plus) onUnavailable();
        else setOffer(plus);
      } catch {
        if (active) onUnavailable();
      }
    })();

    return () => {
      active = false;
    };
  }, [userId, onUnavailable]);

  // Ask the server to read the entitlement from RevenueCat and write it to
  // the profile, then leave the lock screen. Relying on the webhook here left
  // a paying subscriber staring at "Your free trial has ended" after a
  // successful restore, because the webhook had never arrived.
  const unlock = useCallback(async () => {
    try {
      const res = await fetch("/api/billing/access", { cache: "no-store" });
      const data = (await res.json().catch(() => null)) as { hasPlus?: boolean } | null;
      if (data?.hasPlus) {
        router.replace("/today");
        router.refresh();
        return;
      }
    } catch {
      // Fall through to a plain refresh; the middleware sync covers the rest.
    }
    router.refresh();
  }, [router]);

  const buy = useCallback(async () => {
    if (!offer) return;
    setMessage(null);
    setBusy("purchase");
    track("checkout_start", { source: "billing", cta: renewing ? "renew_plus" : "upgrade_to_plus", store });

    const result = await purchasePlus(offer.package);
    setBusy(null);

    if (result.status === "cancelled") return;
    if (result.status === "error") {
      track("checkout_fail", { reason: "store_error" });
      setMessage({ tone: "error", text: result.message });
      return;
    }

    track("checkout_success", { store });
    setMessage({ tone: "info", text: "You’re on Plus. Thanks for supporting Nura." });
    await unlock();
  }, [offer, renewing, store, unlock]);

  const restore = useCallback(async () => {
    setMessage(null);
    setBusy("restore");
    const result = await restorePlus();
    setBusy(null);

    if (result.status === "error") {
      setMessage({ tone: "error", text: result.message });
      return;
    }
    if (result.restored) {
      setMessage({ tone: "info", text: "Your subscription is restored." });
      await unlock();
      return;
    }
    setMessage({ tone: "info", text: `No previous purchase found on this ${isAndroid ? "Google Play account" : "Apple Account"}.` });
  }, [isAndroid, unlock]);

  if (!offer) return null;

  const period = describePeriod(offer.period);
  const trial = describeTrial(offer.trial);
  const pricePerPeriod = period ? `${offer.priceString} per ${period}` : offer.priceString;

  return (
    <>
      <button type="button" className="primary-cta" onClick={() => void buy()} disabled={busy !== null}>
        <CreditCard />{" "}
        {busy === "purchase"
          ? isAndroid ? "Opening Google Play…" : "Opening the App Store…"
          : trial && !renewing
            ? `Start ${trial}`
            : `${renewing ? "Renew" : "Upgrade to"} Plus — ${pricePerPeriod}`}
      </button>
      <button type="button" className="secondary-cta" onClick={() => void restore()} disabled={busy !== null}>
        <RotateCcw /> {busy === "restore" ? "Restoring…" : "Restore purchases"}
      </button>
      {/* Guideline 3.1.2: the paywall itself must state the product, the
          length and price of each period, and link to the Terms of Use and
          privacy policy. Everything here comes from the store except the
          renewal sentence, which is Apple's standard wording. */}
      <p className="paywall-terms">
        {offer.title} · {trial ? `${trial}, then ` : ""}
        {pricePerPeriod}. {isAndroid
          ? "Billed to your Google Play account; renews automatically until cancelled. Cancel anytime in Google Play › Payments & subscriptions."
          : "Billed to your Apple Account; renews automatically until cancelled at least 24 hours before the period ends. Manage in Settings › Apple Account › Subscriptions."}{" "}
        {isAndroid ? (
          <Link href="/terms">Terms of Use</Link>
        ) : (
          <a
            href={APPLE_STANDARD_EULA}
            onClick={(event) => {
              // Inside the shell an external page would replace the app with no
              // way back, so it opens in the in-app browser sheet instead.
              event.preventDefault();
              void Browser.open({ url: APPLE_STANDARD_EULA });
            }}
          >
            Terms of Use
          </a>
        )}{" "}
        · <Link href="/privacy">Privacy Policy</Link>
      </p>
      {message && (
        <p className={message.tone === "error" ? "billing-notice billing-notice-error" : "billing-notice"} role="status">
          {message.text}
        </p>
      )}
    </>
  );
}
