import { NextResponse } from "next/server";

export interface KpPoint {
  time: string;
  label: string;
  kp: number;
  level: "quiet" | "active" | "storm";
}

export interface Co2Point {
  year: number;
  ppm: number;
}

// Verified NOAA Global Monitoring Laboratory (Mauna Loa) annual mean CO2 fallback (ppm)
const FALLBACK_CO2: Co2Point[] = [
  { year: 1980, ppm: 338.8 },
  { year: 1985, ppm: 346.1 },
  { year: 1990, ppm: 354.4 },
  { year: 1995, ppm: 360.8 },
  { year: 2000, ppm: 369.6 },
  { year: 2005, ppm: 379.8 },
  { year: 2010, ppm: 389.9 },
  { year: 2015, ppm: 400.8 },
  { year: 2020, ppm: 414.2 },
  { year: 2022, ppm: 418.6 },
  { year: 2024, ppm: 424.6 },
  { year: 2025, ppm: 427.1 },
];

const FALLBACK_KP: KpPoint[] = [
  { time: "00:00 UTC", label: "00h", kp: 2.0, level: "quiet" },
  { time: "03:00 UTC", label: "03h", kp: 2.3, level: "quiet" },
  { time: "06:00 UTC", label: "06h", kp: 1.7, level: "quiet" },
  { time: "09:00 UTC", label: "09h", kp: 3.0, level: "quiet" },
  { time: "12:00 UTC", label: "12h", kp: 3.7, level: "quiet" },
  { time: "15:00 UTC", label: "15h", kp: 4.3, level: "active" },
  { time: "18:00 UTC", label: "18h", kp: 5.0, level: "storm" },
  { time: "21:00 UTC", label: "21h", kp: 4.0, level: "active" },
  { time: "00:00 UTC", label: "00h", kp: 3.3, level: "quiet" },
  { time: "03:00 UTC", label: "03h", kp: 2.7, level: "quiet" },
  { time: "06:00 UTC", label: "06h", kp: 3.0, level: "quiet" },
  { time: "09:00 UTC", label: "09h", kp: 2.3, level: "quiet" },
  { time: "12:00 UTC", label: "12h", kp: 2.0, level: "quiet" },
  { time: "15:00 UTC", label: "15h", kp: 2.7, level: "quiet" },
  { time: "18:00 UTC", label: "18h", kp: 3.3, level: "quiet" },
  { time: "21:00 UTC", label: "21h", kp: 3.0, level: "quiet" },
];

function classifyKp(kp: number): "quiet" | "active" | "storm" {
  if (kp >= 5) return "storm";
  if (kp >= 4) return "active";
  return "quiet";
}

function formatUtcShort(raw: string): { full: string; short: string } {
  // NOAA format: "2026-12-20 06:00:00.000"
  const parts = raw.split(" ");
  if (parts.length < 2) return { full: raw, short: raw.slice(0, 5) };
  const datePart = parts[0].slice(5); // MM-DD
  const timePart = parts[1].slice(0, 5); // HH:MM
  return {
    full: `${datePart} · ${timePart} UTC`,
    short: `${timePart.slice(0, 2)}h`,
  };
}

export async function GET() {
  let kpSeries: KpPoint[] = FALLBACK_KP;
  let kpSource: "live" | "fallback" = "fallback";

  let co2Series: Co2Point[] = FALLBACK_CO2;
  let co2Source: "live" | "fallback" = "fallback";

  // 1. Live NOAA SWPC Planetary K-Index (last 16 readings = 48 hours)
  const kpPromise = fetch(
    "https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json",
    { next: { revalidate: 900 }, signal: AbortSignal.timeout(5000) }
  )
    .then(async (res) => {
      if (!res.ok) return null;
      const rows = (await res.json()) as Array<string[]>;
      if (!Array.isArray(rows) || rows.length < 3) return null;
      const parsed = rows
        .slice(1)
        .slice(-16)
        .map((row) => {
          const val = Number.parseFloat(row[1] ?? "");
          if (Number.isNaN(val)) return null;
          const kp = Math.round(val * 10) / 10;
          const { full, short } = formatUtcShort(row[0] ?? "");
          return {
            time: full,
            label: short,
            kp,
            level: classifyKp(kp),
          } satisfies KpPoint;
        })
        .filter((x): x is KpPoint => x !== null);
      return parsed.length >= 4 ? parsed : null;
    })
    .catch(() => null);

  // 2. Live NOAA Global Monitoring Lab annual CO2 trend (Mauna Loa)
  const co2Promise = fetch(
    "https://gml.noaa.gov/webdata/ccgg/trends/co2/co2_annmean_mlo.txt",
    { next: { revalidate: 86400 }, signal: AbortSignal.timeout(5000) }
  )
    .then(async (res) => {
      if (!res.ok) return null;
      const text = await res.text();
      const rows = text
        .split("\n")
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith("#"))
        .map((line) => {
          const cols = line.split(/\s+/);
          const year = Number.parseInt(cols[0] ?? "", 10);
          const ppm = Number.parseFloat(cols[1] ?? "");
          if (Number.isNaN(year) || Number.isNaN(ppm) || year < 1980) return null;
          return { year, ppm: Math.round(ppm * 10) / 10 } satisfies Co2Point;
        })
        .filter((x): x is Co2Point => x !== null);

      if (rows.length < 6) return null;
      // Keep ~12 evenly spaced points ending with the newest year
      const step = Math.max(1, Math.floor((rows.length - 1) / 11));
      const sampled = rows.filter(
        (_, idx) => idx % step === 0 || idx === rows.length - 1
      );
      return sampled.slice(-13);
    })
    .catch(() => null);

  const [kpLive, co2Live] = await Promise.all([kpPromise, co2Promise]);

  if (kpLive) {
    kpSeries = kpLive;
    kpSource = "live";
  }
  if (co2Live) {
    co2Series = co2Live;
    co2Source = "live";
  }

  return NextResponse.json({
    kp: {
      series: kpSeries,
      source: kpSource,
      latest: kpSeries[kpSeries.length - 1],
      peak: Math.max(...kpSeries.map((p) => p.kp)),
      sourceUrl: "https://www.swpc.noaa.gov/products/planetary-k-index",
    },
    co2: {
      series: co2Series,
      source: co2Source,
      latest: co2Series[co2Series.length - 1],
      delta:
        Math.round(
          (co2Series[co2Series.length - 1].ppm - co2Series[0].ppm) * 10
        ) / 10,
      sourceUrl: "https://gml.noaa.gov/ccgg/trends/",
    },
  });
}
