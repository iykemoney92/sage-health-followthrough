import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { WebOnly } from "@/components/web-only";
import { CARD_TRIAL_DAYS } from "@/lib/billing/trial";
import { APP_STORE_URL, GUIDE_APP_HREF, GUIDE_PLAY_HREF } from "@/lib/content/guide-links";
import { toolForGuide } from "@/lib/content/tools";
import { SocialLinks } from "@/components/social-links";

// Pieces every /guides/[slug] page shares, whichever list the guide comes from.

export type GuideTeaser = { src: string; width: number; height: number; alt: string };

/** The mid-article teaser: one line, a real screenshot of the product doing it, and the way in. */
export function GuideCta({ prompt, teaser }: { prompt: string; teaser?: GuideTeaser }) {
  return (
    <section className={teaser ? "guide-cta guide-cta-teaser" : "guide-cta"} aria-label="Try Clariti">
      {teaser && (
        <Link href="/example" className="guide-cta-shot" tabIndex={-1}>
          <Image src={teaser.src} width={teaser.width} height={teaser.height} alt={teaser.alt} sizes="160px" loading="lazy" />
        </Link>
      )}
      <div className="guide-cta-body">
      <p>{prompt}</p>
      <div className="guide-cta-actions">
        <Link className="guide-cta-primary" href={GUIDE_APP_HREF}>
          Explain my document <ArrowRight aria-hidden="true" />
        </Link>
        <Link href="/example">See an example analysis first</Link>
        <Link href="/videos/clariti-walkthrough">Watch the 90-second walkthrough</Link>
      </div>
      <WebOnly>
        <p className="guide-cta-note">
          Starts with a {CARD_TRIAL_DAYS}-day free trial. Also on <a href={GUIDE_PLAY_HREF}>Android</a> and{" "}
          <a href={APP_STORE_URL}>iPhone</a>.
        </p>
      </WebOnly>
      </div>
    </section>
  );
}

export function GuideFoot({ invented }: { invented: boolean }) {
  return (
    <footer className="guide-foot">
      General information, not medical or financial advice.{invented ? " The examples on this page are invented." : ""}{" "}
      Clariti explains paperwork in plain language; it does not diagnose or replace advice from your doctor, pharmacist
      or insurer.
      <SocialLinks placement="guide_footer" center />
    </footer>
  );
}

/** Points a guide at the free tool that does its arithmetic, when there is one (lib/content/tools.ts). */
export function ToolPromo({ slug }: { slug: string }) {
  const tool = toolForGuide(slug);
  if (!tool) return null;
  return (
    <aside className="tool-promo" aria-label={tool.name}>
      <Link href={`/tools/${tool.slug}`}>{tool.name} →</Link>
      <p>{tool.blurb}</p>
    </aside>
  );
}
