"use client";

import * as React from "react";
import { Activity, Globe2, Orbit } from "lucide-react";
import type { LiveSpaceStats } from "@/lib/types";

const INITIAL_STATS: LiveSpaceStats = {
  peopleInSpace: 7,
  kpIndex: 3,
  geomagneticStatus: "Quiet",
  activeAgencies: ["NASA", "NOAA", "ESA", "ISRO", "JAXA", "CNSA"],
  source: "fallback",
  updatedAt: "",
};

/**
 * Clean, pill-free and slash-free live telemetry strip with subtle icons.
 */
export function LiveSpaceTicker() {
  const [stats, setStats] = React.useState<LiveSpaceStats>(INITIAL_STATS);

  React.useEffect(() => {
    let mounted = true;
    fetch("/api/space-stats")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: LiveSpaceStats | null) => {
        if (mounted && data) setStats(data);
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div
      aria-label="Live global space telemetry"
      className="mx-auto mb-9 grid w-full max-w-3xl grid-cols-1 gap-4 border-y border-white/[0.08] py-4 sm:grid-cols-3 sm:gap-0 sm:divide-x sm:divide-white/[0.08]"
    >
      <div className="flex items-center justify-center gap-3 px-4">
        <Orbit
          className="h-4 w-4 shrink-0 text-[oklch(0.80_0.15_215)]"
          aria-hidden="true"
        />
        <div className="text-left">
          <p className="font-data text-sm font-semibold leading-none text-white">
            {stats.peopleInSpace}
          </p>
          <p className="mt-1 text-[11px] text-[oklch(0.64_0.025_255)]">
            Humans in orbit
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center gap-3 px-4">
        <Activity
          className="h-4 w-4 shrink-0 text-[oklch(0.82_0.15_75)]"
          aria-hidden="true"
        />
        <div className="text-left">
          <p className="font-data text-sm font-semibold leading-none text-white">
            Kp {stats.kpIndex}
          </p>
          <p className="mt-1 text-[11px] text-[oklch(0.64_0.025_255)]">
            {stats.geomagneticStatus}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center gap-3 px-4">
        <Globe2
          className="h-4 w-4 shrink-0 text-[oklch(0.76_0.16_295)]"
          aria-hidden="true"
        />
        <div className="text-left">
          <p className="font-data text-sm font-semibold leading-none text-white">
            6 Agencies
          </p>
          <p className="mt-1 text-[11px] text-[oklch(0.64_0.025_255)]">
            Global space feeds
          </p>
        </div>
      </div>
    </div>
  );
}
