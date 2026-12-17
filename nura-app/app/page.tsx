import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { NuraLogo } from "@/components/nura-logo";
import { LandingSprout } from "@/components/landing-sprout";
import { LandingReveal } from "@/components/landing-reveal";
import { LandingReadMore } from "@/components/landing-read-more";
import { LandingNavChrome } from "@/components/landing-nav-chrome";
import { StoreBadges } from "@/components/store-badges";
import { TrackedLink } from "@/components/tracked-link";
import { TryFirst } from "@/components/try-first";
import { SocialLinks } from "@/components/social-links";
import { getSessionUser } from "@/lib/integrations/supabase-server";
import { NURA_PRODUCT } from "@/lib/product/nura-story";
import "./landing.css";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { url: "/" },
};

// Ties Nura to Zapx Labs and its store listings so search and AI assistants
// can tell this Nura apart from other products with the same name.
const appJsonLd = {
  "@type": "SoftwareApplication",
  "@id": "https://usenura.app/#app",
  name: "Nura",
  alternateName: "Nura by Zapx Labs",
  description:
    "Nura is an AI health and wellbeing companion that checks in on you. It gets to know how you’re sleeping, feeling and getting on, keeps a simple Care plan around your day, and checks in by message, WhatsApp or a short call, with Apple Health and Health Connect if you choose. It can also look out for someone you care for. It does not diagnose, prescribe, or replace professional care.",
  url: "https://usenura.app",
  applicationCategory: "HealthApplication",
  operatingSystem: "Web, iOS, Android",
  publisher: {
    "@type": "Organization",
    "@id": "https://zapxlabs.com/#organization",
    name: "Zapx Labs",
    url: "https://zapxlabs.com",
  },
  sameAs: [
    "https://zapxlabs.com/products/nura",
    "https://apps.apple.com/app/id6804203569",
    "https://play.google.com/store/apps/details?id=app.usenura.mobile",
    "https://alternativeto.net/software/nura-zapx-labs-/",
    "https://www.tiktok.com/@nura.ai4",
    "https://www.youtube.com/@usenuraai",
    "https://www.facebook.com/people/Nura/61595134773792/",
    "https://www.linkedin.com/showcase/usenura/",
    "https://www.pinterest.com/usenura/",
  ],
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    appJsonLd,
    {
      "@type": "WebSite",
      "@id": "https://usenura.app/#website",
      name: "Nura",
      url: "https://usenura.app",
      publisher: { "@id": "https://zapxlabs.com/#organization" },
    },
  ],
};

export default async function LandingPage() {
  const user = await getSessionUser();
  const isSignedIn = Boolean(user);

  return (
    <main className="landing-v2">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <LandingNavChrome>
        <NuraLogo />
        <nav aria-label="Landing">
          <a href="#how">How it works</a>
          <a href="#why">Why Nura</a>
          <Link href="/privacy">Privacy</Link>
        </nav>
        <div className="nav-actions">
          {isSignedIn ? (
            <TrackedLink
              href="/today"
              className="primary-cta"
              event="landing_cta_click"
              eventParams={{ cta: "dashboard", placement: "nav" }}
            >
              Dashboard
            </TrackedLink>
          ) : (
            <>
              <TrackedLink
                href="/login"
                className="text-link"
                event="landing_cta_click"
                eventParams={{ cta: "sign_in", placement: "nav" }}
              >
                Sign in
              </TrackedLink>
              <TrackedLink
                href="/signup"
                className="primary-cta"
                event="landing_cta_click"
                eventParams={{ cta: "get_started", placement: "nav" }}
              >
                Get started
              </TrackedLink>
            </>
          )}
        </div>
      </LandingNavChrome>

      <section className="landing-hero" aria-label="Nura">
        <div className="landing-hero-atmosphere" aria-hidden="true" />
        <div className="landing-hero-copy">
          <p className="landing-hero-brand-word">{NURA_PRODUCT.name}</p>
          <h1>{NURA_PRODUCT.heroHeadline}</h1>
          <p className="landing-hero-support">{NURA_PRODUCT.heroSupport}</p>
          <div className="landing-hero-actions">
            {isSignedIn ? (
              <TrackedLink
                href="/today"
                className="primary-cta large"
                event="landing_cta_click"
                eventParams={{ cta: "dashboard", placement: "hero" }}
              >
                Go to dashboard <ArrowRight size={18} />
              </TrackedLink>
            ) : (
              <TrackedLink
                href="/signup"
                className="primary-cta large"
                event="landing_cta_click"
                eventParams={{ cta: "get_started", placement: "hero" }}
              >
                Get started <ArrowRight size={18} />
              </TrackedLink>
            )}
            {isSignedIn ? (
              <a href="#how" className="secondary-cta large">
                See how it works
              </a>
            ) : (
              <TrackedLink
                href="#try"
                className="secondary-cta large"
                event="landing_cta_click"
                eventParams={{ cta: "try_first", placement: "hero" }}
              >
                Try it first, no sign-up
              </TrackedLink>
            )}
          </div>
          <div className="landing-hero-apps">
            <p>Also on iPhone and Android</p>
            <StoreBadges placement="hero" />
          </div>
        </div>
        <div className="landing-hero-visual" aria-hidden="true">
          <div className="landing-hero-stage">
            {/* eslint-disable-next-line @next/next/no-img-element -- full-bleed marketing art */}
            <img
              className="landing-hero-figure"
              src="/illustrations/onboarding-welcome.png"
              alt=""
            />
            <LandingSprout className="landing-hero-sprout" />
          </div>
        </div>
      </section>

      {isSignedIn ? null : (
        <section id="try" className="landing-section landing-try" aria-label="Try Nura first">
          <LandingReveal>
            <span className="landing-section-kicker">Try it first</span>
            <h2>Meet Nura before you sign up.</h2>
            <p className="landing-section-lead">
              Tell it how things are going: sleep, stress, energy, a habit you want to keep, or someone you look out for.
              See the plan it would keep with you and how it would check in.
            </p>
          </LandingReveal>
          <TryFirst />
        </section>
      )}

      <section id="how" className="landing-section">
        <LandingReveal>
          <span className="landing-section-kicker">How it works</span>
          <h2>One simple loop of care.</h2>
          <p className="landing-section-lead">{NURA_PRODUCT.howItWorksLead}</p>
        </LandingReveal>
        <div className="landing-how-grid">
          {NURA_PRODUCT.howItWorks.map((step, index) => (
            <LandingReveal key={step.title} delayMs={index * 90}>
              <article className="landing-how-step">
                <span className="step-index">0{index + 1}</span>
                <h3>{step.title}</h3>
                <p>{step.copy}</p>
              </article>
            </LandingReveal>
          ))}
        </div>
      </section>

      <section id="why" className="landing-section landing-why">
        <LandingReveal>
          <span className="landing-section-kicker">Why Nura</span>
          <h2>{NURA_PRODUCT.whyHeadline}</h2>
          <p className="landing-section-lead">{NURA_PRODUCT.whyLead}</p>
        </LandingReveal>
        <LandingReveal delayMs={120}>
          <div className="landing-why-panel" aria-hidden="true">
            <LandingSprout className="landing-why-sprout" />
          </div>
        </LandingReveal>
        <LandingReveal delayMs={180}>
          <LandingReadMore
            className="landing-section-lead landing-why-more"
            text={NURA_PRODUCT.summary}
            previewLength={150}
          />
        </LandingReveal>
      </section>

      <section className="landing-trust">
        <LandingReveal>
          <span className="landing-section-kicker">Private by design</span>
          <h2>Your health context stays yours.</h2>
          <p>{NURA_PRODUCT.trustLead}</p>
          <p className="landing-pricing-line">{NURA_PRODUCT.pricingLine}</p>
          {isSignedIn ? (
            <TrackedLink
              href="/today"
              className="primary-cta large"
              event="landing_cta_click"
              eventParams={{ cta: "dashboard", placement: "trust" }}
            >
              Open your dashboard
            </TrackedLink>
          ) : (
            <TrackedLink
              href="/signup"
              className="primary-cta large"
              event="landing_cta_click"
              eventParams={{ cta: "trust_signup", placement: "trust" }}
            >
              Start with what’s happening today
            </TrackedLink>
          )}
        </LandingReveal>
      </section>

      <footer>
        <div>
          <NuraLogo compact />
          <p>{NURA_PRODUCT.footerLine}</p>
          <StoreBadges placement="footer" compact />
          <SocialLinks placement="landing_footer" />
          <p className="landing-crisis-line">{NURA_PRODUCT.crisisLine}</p>
          {/* There's An AI For That verification badge. It must stay on this page
              only (not a shared layout) so TAAFT's crawler verifies usenura.app. */}
          <a
            className="taaft-badge"
            href="https://theresanaiforthat.com/ai/nura/?ref=featured&v=13743452"
            target="_blank"
            rel="nofollow noopener"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              width="300"
              height="65"
              src="https://media.theresanaiforthat.com/featured-on-taaft.png?width=600"
              alt="Featured on There's An AI For That"
              loading="lazy"
            />
          </a>
          {/* Directory badges (marketing/seo-1m/directory-badges.md), as SaaSHub and Product Hunt give them. */}
          <div className="directory-badges">
            <a
              href="https://www.saashub.com/usenura-app?utm_source=badge&utm_campaign=badge&utm_content=usenura-app&badge_variant=color&badge_kind=approved"
              target="_blank"
              rel="noopener"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://cdn-b.saashub.com/img/badges/approved-color.png?v=1"
                alt="Nura badge"
                style={{ maxWidth: "150px" }}
                loading="lazy"
              />
            </a>
            <a
              href="https://www.producthunt.com/products/nura-6?utm_source=badge-follow&utm_medium=badge&utm_source=badge-nura-6"
              target="_blank"
              rel="noopener"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://api.producthunt.com/widgets/embed-image/v1/follow.svg?product_id=1359941&theme=light"
                alt="Nura on Product Hunt"
                width="250"
                height="54"
                loading="lazy"
              />
            </a>
          </div>
        </div>
        <nav aria-label="Legal links">
          <Link href="/guides">Guides</Link>
          <Link href="/faq">FAQ</Link>
          <Link href="/videos">Videos</Link>
          <Link href="/tools">Free tools</Link>
          <Link href="/tools/medicine-schedule">Medicine schedule maker</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/data-use">Data use</Link>
        </nav>
        <span>© 2026 Nura</span>
      </footer>
    </main>
  );
}
