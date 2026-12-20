import { NextResponse } from "next/server";
import type { LiveSpaceStats } from "@/lib/types";

function describeKp(kp: number): string {
  if (kp >= 7) return "G3–G5 Strong Storm";
  if (kp >= 6) return "G2 Moderate Storm";
  if (kp >= 5) return "G1 Minor Storm";
  if (kp >= 4) return "Active Solar Wind";
  return "Quiet Magnetosphere";
}

export async function GET() {
  let peopleInSpace = 7;
  let kpIndex = 3;
  let isLive = false;

  const astrosPromise = fetch("http://api.open-notify.org/astros.json", {
    next: { revalidate: 300 },
  })
    .then(async (res) => {
      if (!res.ok) return null;
      const data = (await res.json()) as { number?: number };
      return typeof data.number === "number" ? data.number : null;
    })
    .catch(() => null);

  const kpPromise = fetch(
    "https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json",
    { next: { revalidate: 300 } }
  )
    .then(async (res) => {
      if (!res.ok) return null;
      const rows = (await res.json()) as Array<string[]>;
      if (!Array.isArray(rows) || rows.length < 2) return null;
      const latest = rows[rows.length - 1];
      const val = Number.parseFloat(latest?.[1] ?? "");
      return Number.isNaN(val) ? null : Math.round(val * 10) / 10;
    })
    .catch(() => null);

  const [astrosVal, kpVal] = await Promise.all([astrosPromise, kpPromise]);

  if (astrosVal !== null) {
    peopleInSpace = astrosVal;
    isLive = true;
  }
  if (kpVal !== null) {
    kpIndex = kpVal;
    isLive = true;
  }

  const stats: LiveSpaceStats = {
    peopleInSpace,
    kpIndex,
    geomagneticStatus: describeKp(kpIndex),
    activeAgencies: ["NASA", "NOAA", "ESA", "ISRO", "JAXA", "CNSA"],
    source: isLive ? "live" : "fallback",
    updatedAt: new Date().toISOString(),
  };

  return NextResponse.json(stats);
}
