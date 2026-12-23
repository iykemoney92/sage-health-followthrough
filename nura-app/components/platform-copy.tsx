"use client";

import { useSyncExternalStore } from "react";
import { Capacitor } from "@capacitor/core";

const noopSubscribe = () => () => {};
const clientIsNative = () => Capacitor.isNativePlatform();
// Server snapshot is "not native": the fallback copy is the web copy, and a
// wrong guess here only shows the web sentence for one paint before hydration.
const serverIsNative = () => false;

/** True inside the iOS/Android shell, false on the web and during SSR. */
export function useIsNativeShell() {
  return useSyncExternalStore(noopSubscribe, clientIsNative, serverIsNative);
}

const clientIsAndroid = () => Capacitor.getPlatform() === "android";

/** True only inside the Android app, where purchases go through Google Play. */
export function useIsAndroidShell() {
  return useSyncExternalStore(noopSubscribe, clientIsAndroid, serverIsNative);
}

/**
 * Renders different copy depending on where the app is running.
 *
 * The purchase mechanics genuinely differ by surface: on the web a card is
 * entered into Stripe Checkout and managed in Stripe's portal; in the app the
 * purchase is StoreKit and there is no card step at all — Apple bills the
 * account and manages cancellation in Settings. Telling an iOS user to
 * "add a card" is wrong, and App Review reads purchase copy closely, so the
 * two surfaces get their own sentences rather than one that is right for
 * neither. `native` is the iPhone wording; pass `android` wherever it names
 * Apple or the App Store, because Android buys through Google Play.
 */
export function PlatformCopy({
  web,
  native,
  android,
}: {
  web: React.ReactNode;
  native: React.ReactNode;
  android?: React.ReactNode;
}) {
  const isNative = useIsNativeShell();
  const isAndroid = useIsAndroidShell();
  if (isAndroid && android !== undefined) return <>{android}</>;
  return <>{isNative ? native : web}</>;
}
