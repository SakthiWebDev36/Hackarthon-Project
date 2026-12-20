import { NextResponse } from "next/server";
import { FALLBACK_NEWS } from "@/lib/data";
import type { AgencyTag, SpaceNewsArticle } from "@/lib/types";

interface SnapiArticle {
  id: number;
  title: string;
  url: string;
  image_url: string | null;
  news_site: string;
  summary: string;
  published_at: string;
}

const NASA_NOISE_TERMS = [
  "conference",
  "briefing",
  "portrait",
  "team",
  "engineer",
  "director",
  "badge",
  "patch",
  "logo",
  "award",
  "meeting",
  "headshot",
  "certificate",
];

function inferAgencyAndAccent(
  newsSite: string,
  title: string
): { agency: AgencyTag; accent: "cyan" | "amber" | "violet" } {
  const text = `${newsSite} ${title}`.toLowerCase();
  if (text.includes("noaa") || text.includes("solar") || text.includes("swpc")) {
    return { agency: "NOAA SWPC", accent: "amber" };
  }
  if (
    text.includes("esa") ||
    text.includes("european") ||
    text.includes("euclid") ||
    text.includes("uk ")
  ) {
    return { agency: "ESA", accent: "violet" };
  }
  if (text.includes("isro") || text.includes("india") || text.includes("chandrayaan")) {
    return { agency: "ISRO", accent: "amber" };
  }
  if (text.includes("jaxa") || text.includes("japan")) {
    return { agency: "JAXA", accent: "cyan" };
  }
  if (text.includes("cnsa") || text.includes("china") || text.includes("tiangong")) {
    return { agency: "CNSA", accent: "violet" };
  }
  if (text.includes("spacex") || text.includes("starship") || text.includes("falcon")) {
    return { agency: "SpaceX", accent: "cyan" };
  }
  return { agency: "NASA", accent: "cyan" };
}

function cleanSummary(summary: string): string {
  return summary
    .replace(/\s*The post .+ appeared first on .+$/i, "")
    .replace(/\[…\]|\[\.\.\.\]/g, "…")
    .trim();
}

async function isImageReachable(url: string | null): Promise<boolean> {
  if (!url || !/^https?:\/\//i.test(url)) return false;
  try {
    const res = await fetch(url, {
      method: "HEAD",
      signal: AbortSignal.timeout(3500),
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Safari/537.36",
      },
    });
    const contentType = res.headers.get("content-type") ?? "";
    return res.ok && contentType.startsWith("image/");
  } catch {
    return false;
  }
}

async function fetchNasaImageForTitle(title: string, fallback: string): Promise<string> {
  const keywords = title
    .replace(/[^a-zA-Z0-9\s-]/g, " ")
    .replace(
      /\b(the|and|for|with|from|into|that|this|set|after|over|first|new|about|revealed|moves|around|percent|will|has|have|was|are)\b/gi,
      " "
    )
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter((w) => w.length > 2)
    .slice(0, 3)
    .join(" ");

  if (!keywords) return fallback;

  try {
    const res = await fetch(
      `https://images-api.nasa.gov/search?q=${encodeURIComponent(keywords)}&media_type=image&page_size=8`,
      { signal: AbortSignal.timeout(4000), next: { revalidate: 3600 } }
    );
    if (!res.ok) return fallback;
    const data = (await res.json()) as {
      collection?: {
        items?: Array<{
          data?: Array<{ title?: string }>;
          links?: Array<{ href?: string }>;
        }>;
      };
    };

    for (const item of data.collection?.items ?? []) {
      const t = (item.data?.[0]?.title ?? "").toLowerCase();
      if (NASA_NOISE_TERMS.some((term) => t.includes(term))) continue;
      const href = item.links?.find((l) => l.href && /^https:\/\//i.test(l.href))?.href;
      if (href) return href;
    }
  } catch {
    // ignore errors
  }

  return fallback;
}

export async function GET() {
  try {
    const res = await fetch(
      "https://api.spaceflightnewsapi.net/v4/articles/?limit=9&ordering=-published_at",
      {
        next: { revalidate: 3600 }, // Auto-refreshes live daily feed every hour
        headers: { Accept: "application/json" },
      }
    );

    if (!res.ok) {
      return NextResponse.json({ articles: FALLBACK_NEWS, source: "fallback" });
    }

    const data = (await res.json()) as { results?: SnapiArticle[] };
    const results = data.results;
    if (!results || results.length === 0) {
      return NextResponse.json({ articles: FALLBACK_NEWS, source: "fallback" });
    }

    // Prefer 3 articles with diverse titles; resolve reachable live images (or NASA Image Library)
    const picked: SnapiArticle[] = [];
    const seenPrefixes = new Set<string>();
    for (const item of results) {
      const prefix = item.title.toLowerCase().slice(0, 18);
      if (seenPrefixes.has(prefix)) continue;
      seenPrefixes.add(prefix);
      picked.push(item);
      if (picked.length === 3) break;
    }
    while (picked.length < 3 && results[picked.length]) {
      picked.push(results[picked.length]);
    }

    const articles: SpaceNewsArticle[] = await Promise.all(
      picked.map(async (item, index) => {
        const { agency, accent } = inferAgencyAndAccent(item.news_site, item.title);
        const fallbackImg = FALLBACK_NEWS[index % FALLBACK_NEWS.length].imageUrl;
        const ok = await isImageReachable(item.image_url);
        const imageUrl = ok
          ? item.image_url!
          : await fetchNasaImageForTitle(item.title, fallbackImg);

        return {
          id: String(item.id),
          title: item.title,
          url: item.url,
          imageUrl,
          newsSite: item.news_site || agency,
          agency,
          publishedAt: item.published_at,
          summary: cleanSummary(item.summary),
          accent,
        };
      })
    );

    return NextResponse.json({ articles, source: "live" });
  } catch {
    return NextResponse.json({ articles: FALLBACK_NEWS, source: "fallback" });
  }
}
