import { NextResponse } from "next/server";
import { TIMELINE_EVENTS } from "@/lib/data";
import type { AgencyTag, TimelineEvent } from "@/lib/types";

interface SnapiArticle {
  id: number;
  title: string;
  url: string;
  image_url: string | null;
  news_site: string;
  summary: string;
  published_at: string;
}

interface NasaImageItem {
  data?: Array<{
    nasa_id?: string;
    title?: string;
    date_created?: string;
    center?: string;
    description?: string;
  }>;
  links?: Array<{
    href?: string;
  }>;
}

const EXTRA_GLOBAL_MILESTONES: TimelineEvent[] = [
  {
    id: "2008-chandrayaan1",
    year: 2008,
    date: "2008-10-22",
    title: "Chandrayaan-1 Launches to the Moon",
    agency: "ISRO",
    country: "India",
    missionId: "ISRO-CH1",
    summary:
      "India's first lunar orbiter carried instruments that helped confirm the presence of water molecules on the Moon's surface.",
    sourceUrl: "https://www.isro.gov.in/Chandrayaan_1.html",
    accent: "amber",
    category: "milestone",
  },
  {
    id: "2013-mangalyaan",
    year: 2013,
    date: "2013-11-05",
    title: "Mars Orbiter Mission (Mangalyaan)",
    agency: "ISRO",
    country: "India",
    missionId: "ISRO-MOM",
    summary:
      "ISRO launched India's first interplanetary spacecraft, reaching Mars orbit on its very first attempt at a fraction of typical mission costs.",
    sourceUrl: "https://www.isro.gov.in/MarsOrbiterMissionSpacecraft.html",
    accent: "amber",
    category: "milestone",
  },
  {
    id: "2014-hayabusa2",
    year: 2014,
    date: "2014-12-03",
    title: "Hayabusa2 Launches to Asteroid Ryugu",
    agency: "JAXA",
    country: "Japan",
    missionId: "HYB2-2014",
    summary:
      "Japan sent its second sample-return explorer to study carbon-rich asteroid Ryugu and bring pristine dust back to Earth.",
    sourceUrl: "https://global.jaxa.jp/projects/sas/hayabusa2/",
    accent: "cyan",
    category: "milestone",
  },
  {
    id: "2019-change4",
    year: 2019,
    date: "2019-01-03",
    title: "Chang'e-4 Lands on Far Side of Moon",
    agency: "CNSA",
    country: "China",
    missionId: "CNSA-CE4",
    summary:
      "China's Chang'e-4 lander and Yutu-2 rover completed humanity's first soft landing on the Moon's far side.",
    sourceUrl: "https://www.cnsa.gov.cn/english/",
    accent: "violet",
    category: "milestone",
  },
  {
    id: "2020-perseverance",
    year: 2020,
    date: "2020-07-30",
    title: "Perseverance & Ingenuity Launch",
    agency: "NASA",
    country: "USA",
    missionId: "MARS-2020",
    summary:
      "Sent to Jezero Crater with a miniature helicopter to search for ancient microbial signs and test powered flight on Mars.",
    sourceUrl: "https://science.nasa.gov/mission/mars-2020-perseverance/",
    accent: "cyan",
    category: "milestone",
  },
  {
    id: "2020-tianwen1",
    year: 2020,
    date: "2020-07-23",
    title: "Tianwen-1 Mars Mission Launches",
    agency: "CNSA",
    country: "China",
    missionId: "CNSA-TW1",
    summary:
      "Combined an orbiter, lander, and the Zhurong rover in China's first independent Mars exploration mission.",
    sourceUrl: "https://www.cnsa.gov.cn/english/",
    accent: "violet",
    category: "milestone",
  },
  {
    id: "2021-tiangong",
    year: 2021,
    date: "2021-04-29",
    title: "Tianhe Core Module Launched",
    agency: "CNSA",
    country: "China",
    missionId: "CSS-TIANHE",
    summary:
      "The core living and control module of China's Tiangong space station reached low Earth orbit.",
    sourceUrl: "https://www.cnsa.gov.cn/english/",
    accent: "violet",
    category: "milestone",
  },
  {
    id: "2023-chandrayaan3",
    year: 2023,
    date: "2023-08-23",
    title: "Chandrayaan-3 South Pole Landing",
    agency: "ISRO",
    country: "India",
    missionId: "ISRO-CH3",
    summary:
      "India made history with the first soft landing near the Moon's south polar region, deploying the Pragyan rover.",
    sourceUrl: "https://www.isro.gov.in/Chandrayaan3.html",
    accent: "amber",
    category: "milestone",
  },
  {
    id: "2023-juice",
    year: 2023,
    date: "2023-04-14",
    title: "ESA JUICE Launches Toward Jupiter",
    agency: "ESA",
    country: "Europe",
    missionId: "ESA-JUICE",
    summary:
      "Europe's Jupiter Icy Moons Explorer departed to study Ganymede, Callisto, and Europa's hidden subsurface oceans.",
    sourceUrl: "https://www.esa.int/Science_Exploration/Space_Science/Juice",
    accent: "violet",
    category: "milestone",
  },
  {
    id: "2024-slim",
    year: 2024,
    date: "2024-01-19",
    title: "SLIM Pinpoint Lunar Landing",
    agency: "JAXA",
    country: "Japan",
    missionId: "JAXA-SLIM",
    summary:
      "Japan became the fifth nation to soft-land on the Moon, achieving unprecedented pinpoint landing accuracy.",
    sourceUrl: "https://global.jaxa.jp/projects/sas/slim/",
    accent: "cyan",
    category: "milestone",
  },
  {
    id: "2024-change6",
    year: 2024,
    date: "2024-06-25",
    title: "Chang'e-6 Returns Far-Side Samples",
    agency: "CNSA",
    country: "China",
    missionId: "CNSA-CE6",
    summary:
      "Delivered the first-ever lunar rock and soil samples collected from the far side of the Moon back to Earth.",
    sourceUrl: "https://www.cnsa.gov.cn/english/",
    accent: "violet",
    category: "milestone",
  },
  {
    id: "2010-esa-cryosat2",
    year: 2010,
    date: "2010-04-08",
    title: "ESA CryoSat-2 Ice Mission Launch",
    agency: "ESA",
    country: "Europe",
    missionId: "ESA-CRYOSAT2",
    summary:
      "Europe launched CryoSat-2 to precisely measure changes in Earth's polar ice sheets and floating sea ice thickness.",
    sourceUrl: "https://www.esa.int/Applications/Observing_the_Earth/FutureEO/CryoSat",
    accent: "violet",
    category: "milestone",
  },
  {
    id: "2010-isro-cartosat2b",
    year: 2010,
    date: "2010-07-12",
    title: "ISRO PSLV-C15 Multi-Satellite Launch",
    agency: "ISRO",
    country: "India",
    missionId: "PSLV-C15",
    summary:
      "India's PSLV rocket placed Cartosat-2B plus international university satellites from Algeria, Canada, and Switzerland into orbit.",
    sourceUrl: "https://www.isro.gov.in/PSLV_C15.html",
    accent: "amber",
    category: "milestone",
  },
  {
    id: "2010-cnsa-change2",
    year: 2010,
    date: "2010-10-01",
    title: "Chang'e-2 High-Res Lunar Orbiter",
    agency: "CNSA",
    country: "China",
    missionId: "CNSA-CE2",
    summary:
      "Mapped the lunar surface in crisp high resolution before heading outward to fly past asteroid 4179 Toutatis.",
    sourceUrl: "https://www.cnsa.gov.cn/english/",
    accent: "violet",
    category: "milestone",
  },
  {
    id: "1961-vostok1",
    year: 1961,
    date: "1961-04-12",
    title: "Yuri Gagarin First Human Spaceflight",
    agency: "Roscosmos",
    country: "USSR",
    missionId: "VOSTOK-1",
    summary:
      "Completed one orbit around Earth in 108 minutes, proving humans could survive launch, weightlessness, and reentry.",
    sourceUrl: "https://www.nasa.gov/history/yuri-gagarin-first-human-in-space/",
    accent: "amber",
    category: "milestone",
  },
  {
    id: "1975-aryabhata",
    year: 1975,
    date: "1975-04-19",
    title: "Aryabhata First Indian Satellite",
    agency: "ISRO",
    country: "India",
    missionId: "ISRO-ARYA",
    summary:
      "India entered the spacefaring era with Aryabhata, conducting X-ray astronomy and solar physics experiments in orbit.",
    sourceUrl: "https://www.isro.gov.in/Aryabhata.html",
    accent: "amber",
    category: "milestone",
  },
  {
    id: "2003-shenzhou5",
    year: 2003,
    date: "2003-10-15",
    title: "Shenzhou-5 First Chinese Astronaut",
    agency: "CNSA",
    country: "China",
    missionId: "SZ-5",
    summary:
      "Yang Liwei orbited Earth 14 times aboard Shenzhou-5, making China the third country to launch humans independently.",
    sourceUrl: "https://www.cnsa.gov.cn/english/",
    accent: "violet",
    category: "milestone",
  },
];

function inferAgency(text: string): {
  agency: AgencyTag;
  accent: "cyan" | "amber" | "violet";
  country: string;
} {
  const t = text.toLowerCase();
  if (t.includes("isro") || t.includes("india") || t.includes("chandrayaan") || t.includes("pslv")) {
    return { agency: "ISRO", accent: "amber", country: "India" };
  }
  if (t.includes("esa") || t.includes("european") || t.includes("ariane") || t.includes("euclid")) {
    return { agency: "ESA", accent: "violet", country: "Europe" };
  }
  if (t.includes("jaxa") || t.includes("japan") || t.includes("hayabusa") || t.includes("h3")) {
    return { agency: "JAXA", accent: "cyan", country: "Japan" };
  }
  if (t.includes("cnsa") || t.includes("china") || t.includes("chang'e") || t.includes("tiangong") || t.includes("shenzhou")) {
    return { agency: "CNSA", accent: "violet", country: "China" };
  }
  if (t.includes("roscosmos") || t.includes("soyuz") || t.includes("russia")) {
    return { agency: "Roscosmos", accent: "amber", country: "Russia" };
  }
  if (t.includes("noaa") || t.includes("swpc") || t.includes("geomagnetic") || t.includes("solar flare")) {
    return { agency: "NOAA SWPC", accent: "amber", country: "USA" };
  }
  if (t.includes("spacex") || t.includes("starship") || t.includes("falcon")) {
    return { agency: "SpaceX", accent: "cyan", country: "USA" };
  }
  if (t.includes("nasa") || t.includes("artemis") || t.includes("webb") || t.includes("hubble")) {
    return { agency: "NASA", accent: "cyan", country: "USA" };
  }
  return { agency: "Global", accent: "cyan", country: "International" };
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const rawYear = searchParams.get("year") ?? "2010";
  const year = Number.parseInt(rawYear, 10);

  if (Number.isNaN(year) || year < 1957 || year > 2026) {
    return NextResponse.json(
      { error: "Please provide a year between 1957 and 2026." },
      { status: 400 }
    );
  }

  // 1. Curated global historical milestones
  const allCurated: TimelineEvent[] = [
    ...TIMELINE_EVENTS.map((e) => ({ ...e, category: "milestone" as const })),
    ...EXTRA_GLOBAL_MILESTONES,
  ];
  const curatedMatches = allCurated.filter((e) => e.year === year);

  // 2. Live worldwide space news articles for this year (Spaceflight News API v4)
  const snapiPromise = fetch(
    `https://api.spaceflightnewsapi.net/v4/articles/?published_at_gte=${year}-01-01T00:00:00Z&published_at_lte=${year}-12-31T23:59:59Z&limit=6&ordering=-published_at`,
    { next: { revalidate: 3600 }, headers: { Accept: "application/json" } }
  )
    .then(async (res) => {
      if (!res.ok) return [] as TimelineEvent[];
      const data = (await res.json()) as { results?: SnapiArticle[] };
      return (data.results ?? []).map((item): TimelineEvent => {
        const meta = inferAgency(`${item.news_site} ${item.title} ${item.summary}`);
        return {
          id: `snapi-${item.id}`,
          year,
          date: item.published_at.slice(0, 10),
          title: item.title,
          agency: meta.agency,
          country: meta.country,
          missionId: item.news_site.toUpperCase().slice(0, 12),
          summary:
            item.summary.length > 155
              ? `${item.summary.slice(0, 152)}...`
              : item.summary,
          sourceUrl: item.url,
          imageUrl: item.image_url ?? undefined,
          accent: meta.accent,
          category: "article",
        };
      });
    })
    .catch(() => [] as TimelineEvent[]);

  // 3. NASA Image & Video Library archive entries for this year
  const nasaPromise = fetch(
    `https://images-api.nasa.gov/search?q=mission&year_start=${year}&year_end=${year}&media_type=image&page_size=4`,
    { next: { revalidate: 3600 } }
  )
    .then(async (res) => {
      if (!res.ok) return [] as TimelineEvent[];
      const data = (await res.json()) as {
        collection?: { items?: NasaImageItem[] };
      };
      return (data.collection?.items ?? [])
        .filter((item) => item.data?.[0]?.title && item.data?.[0]?.nasa_id)
        .map((item): TimelineEvent => {
          const d = item.data![0];
          const rawDesc = (d.description ?? "Official NASA archival mission photograph and log.")
            .replace(/<[^>]+>/g, "")
            .trim();
          return {
            id: `nasa-${d.nasa_id}`,
            year,
            date: (d.date_created ?? `${year}-01-01`).slice(0, 10),
            title: d.title!,
            agency: "NASA",
            country: "USA",
            missionId: (d.center || "NASA-ARC").toUpperCase().slice(0, 12),
            summary: rawDesc.length > 155 ? `${rawDesc.slice(0, 152)}...` : rawDesc,
            sourceUrl: `https://images.nasa.gov/details/${d.nasa_id}`,
            imageUrl: item.links?.[0]?.href,
            accent: "cyan",
            category: "archive",
          };
        });
    })
    .catch(() => [] as TimelineEvent[]);

  const [snapiEvents, nasaEvents] = await Promise.all([snapiPromise, nasaPromise]);

  // Combine, deduplicate by title prefix, sort chronologically
  const mergedMap = new Map<string, TimelineEvent>();
  for (const item of [...curatedMatches, ...snapiEvents, ...nasaEvents]) {
    const key = item.title.toLowerCase().slice(0, 36);
    if (!mergedMap.has(key)) {
      mergedMap.set(key, item);
    }
  }

  let events = Array.from(mergedMap.values()).sort((a, b) =>
    a.date.localeCompare(b.date)
  );
  let exactYearMatch = events.length > 0;

  // Graceful fallback to closest global landmarks if an obscure year returns empty
  if (events.length === 0) {
    exactYearMatch = false;
    events = [...allCurated]
      .sort((a, b) => Math.abs(a.year - year) - Math.abs(b.year - year))
      .slice(0, 6)
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  return NextResponse.json({
    year,
    exactYearMatch,
    count: events.length,
    liveArticlesCount: snapiEvents.length,
    nasaArchiveCount: nasaEvents.length,
    events: events.slice(0, 12),
  });
}
