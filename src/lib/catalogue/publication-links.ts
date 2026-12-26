import type { Publication } from "./types";

const platformHosts: Record<string, readonly string[]> = {
  Telegram: ["t.me"],
  Дзен: ["dzen.ru", "www.dzen.ru"],
};

// Keep platform domains out of anchors so cosmetic blockers don't hide reviews.
export function publicationHref(id: string): string {
  return `/go/${encodeURIComponent(id)}`;
}

export function publicationTarget(publication: Publication): string | null {
  try {
    const url = new URL(publication.url);
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.port ||
      !platformHosts[publication.platform]?.includes(url.hostname)
    )
      return null;
    return url.href;
  } catch {
    return null;
  }
}
