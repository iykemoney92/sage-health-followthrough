"use client";

import { capturePostHog } from "@/lib/posthog";

/** Clariti's own accounts, each opened and checked on 17 Dec 2026. */
export const SOCIAL_LINKS = [
  { name: "LinkedIn", href: "https://www.linkedin.com/showcase/useclariti-app/" },
];

const ICONS: Record<string, string> = {
  LinkedIn:
    "M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z",
};

/** A row of round icon buttons. Styles are inline so it looks the same on every page. */
export function SocialLinks({ placement, center = false }: { placement: string; center?: boolean }) {
  return (
    <ul
      aria-label="Clariti on social media"
      style={{ display: "flex", flexWrap: "wrap", gap: 10, listStyle: "none", margin: "14px 0 0", padding: 0, justifyContent: center ? "center" : "flex-start" }}
    >
      {SOCIAL_LINKS.map((link) => (
        <li key={link.name} style={{ margin: 0, padding: 0 }}>
          <a
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Clariti on ${link.name}`}
            data-placement={placement}
            onClick={() => capturePostHog("social_link_clicked", { channel: link.name, placement })}
            style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 44, height: 44, borderRadius: 999, border: "1px solid color-mix(in srgb, currentColor 25%, transparent)", color: "inherit", textDecoration: "none" }}
          >
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true" style={{ display: "block", flex: "none" }}>
              <path d={ICONS[link.name]} />
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
