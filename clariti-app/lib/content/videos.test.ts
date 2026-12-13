import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { VIDEOS, videoObjectJsonLd } from "@/lib/content/videos";

const llms = readFileSync(join(import.meta.dirname, "../../public/llms.txt"), "utf8");
const appUrl = "https://useclariti.app";

/** ISO 8601 datetime with an explicit timezone (Z or ±HH:MM). */
const uploadDateWithTimezone = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:Z|[+-]\d{2}:\d{2})$/;

function isoSeconds(iso: string) {
  const match = /^PT(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso);
  if (!match) throw new Error(`not an ISO 8601 duration: ${iso}`);
  return Number(match[1] ?? 0) * 60 + Number(match[2] ?? 0);
}

describe("/videos watch pages", () => {
  for (const video of VIDEOS) {
    describe(video.slug, () => {
      it("has an ISO duration that matches its seconds", () => {
        expect(isoSeconds(video.isoDuration)).toBe(video.seconds);
      });
      it("keeps the title within snippet length", () => {
        expect(video.metaTitle.length).toBeLessThanOrEqual(60);
      });
      it("serves media over https", () => {
        expect(video.src).toMatch(/^https:\/\/.+\.mp4$/);
        expect(video.poster).toMatch(/^https:\/\//);
      });
      it("has a YouTube id in the right shape", () => {
        expect(video.youtubeId).toMatch(/^[A-Za-z0-9_-]{11}$/);
      });
      it("has a transcript", () => {
        expect(video.transcript.length).toBeGreaterThan(0);
      });
      it("is listed in llms.txt", () => {
        expect(llms).toContain(`https://useclariti.app/videos/${video.slug})`);
      });
      it("uses an uploadDate with timezone for VideoObject and the video sitemap", () => {
        expect(video.uploadDate).toMatch(uploadDateWithTimezone);
      });
      it("builds VideoObject JSON-LD with Google's required and recommended fields", () => {
        const jsonLd = videoObjectJsonLd(video, appUrl);
        expect(jsonLd["@type"]).toBe("VideoObject");
        expect(jsonLd.name).toBe(video.title);
        expect(jsonLd.description).toBe(video.description);
        expect(jsonLd.thumbnailUrl).toEqual([video.poster]);
        expect(jsonLd.uploadDate).toBe(video.uploadDate);
        expect(jsonLd.uploadDate).toMatch(uploadDateWithTimezone);
        expect(jsonLd.contentUrl).toBe(video.src);
        expect(jsonLd.embedUrl).toBe(`https://www.youtube.com/embed/${video.youtubeId}`);
        expect(jsonLd.url).toBe(`${appUrl}/videos/${video.slug}`);
        expect(jsonLd.duration).toBe(video.isoDuration);
      });
    });
  }
});

describe("/videos listing JSON-LD", () => {
  it("does not emit incomplete VideoObject stubs (use ItemList links instead)", () => {
    const listingSource = readFileSync(join(import.meta.dirname, "../../app/videos/page.tsx"), "utf8");
    expect(listingSource).toContain('"@type": "ItemList"');
    expect(listingSource).not.toMatch(/"@type":\s*"VideoObject"/);
  });
});

