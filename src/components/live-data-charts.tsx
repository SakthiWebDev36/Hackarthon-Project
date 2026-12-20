"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Activity, ExternalLink, Leaf, Sparkles } from "lucide-react";
import type { SpaceNewsArticle } from "@/lib/types";
import { OrbitalGlowCard } from "./watermelon/orbital-glow-card";
import { cn } from "@/lib/utils";

interface KpPoint {
  time: string;
  label: string;
  kp: number;
  level: "quiet" | "active" | "storm";
}

interface Co2Point {
  year: number;
  ppm: number;
}

interface ChartPayload {
  kp: {
    series: KpPoint[];
    source: "live" | "fallback";
    latest: KpPoint;
    peak: number;
    sourceUrl: string;
  };
  co2: {
    series: Co2Point[];
    source: "live" | "fallback";
    latest: Co2Point;
    delta: number;
    sourceUrl: string;
  };
}

const INITIAL_DATA: ChartPayload = {
  kp: {
    series: [
      { time: "00:00 UTC", label: "12am", kp: 2.0, level: "quiet" },
      { time: "03:00 UTC", label: "3am", kp: 2.3, level: "quiet" },
      { time: "06:00 UTC", label: "6am", kp: 1.7, level: "quiet" },
      { time: "09:00 UTC", label: "9am", kp: 3.0, level: "quiet" },
      { time: "12:00 UTC", label: "12pm", kp: 3.7, level: "quiet" },
      { time: "15:00 UTC", label: "3pm", kp: 4.3, level: "active" },
      { time: "18:00 UTC", label: "6pm", kp: 5.0, level: "storm" },
      { time: "21:00 UTC", label: "9pm", kp: 4.0, level: "active" },
      { time: "00:00 UTC", label: "12am", kp: 3.3, level: "quiet" },
      { time: "03:00 UTC", label: "3am", kp: 2.7, level: "quiet" },
      { time: "06:00 UTC", label: "6am", kp: 3.0, level: "quiet" },
      { time: "09:00 UTC", label: "9am", kp: 2.3, level: "quiet" },
    ],
    source: "fallback",
    latest: { time: "09:00 UTC", label: "9am", kp: 2.3, level: "quiet" },
    peak: 5.0,
    sourceUrl: "https://www.swpc.noaa.gov/products/planetary-k-index",
  },
  co2: {
    series: [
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
    ],
    source: "fallback",
    latest: { year: 2025, ppm: 427.1 },
    delta: 88.3,
    sourceUrl: "https://gml.noaa.gov/ccgg/trends/",
  },
};

function friendlySolarStatus(kp: number): {
  label: string;
  headline: string;
  body: string;
} {
  if (kp >= 5) {
    return {
      label: "Solar Storm",
      headline: "The Sun is very active right now",
      body: "Strong bursts from the Sun are hitting Earth's magnetic shield. You may see bright northern lights in the sky, and GPS signals could wobble slightly.",
    };
  }
  if (kp >= 4) {
    return {
      label: "Active",
      headline: "Solar wind is picking up",
      body: "A steady breeze of particles from the Sun is reaching Earth. People near the poles might spot colorful auroras tonight.",
    };
  }
  return {
    label: "Calm",
    headline: "Everything is quiet in space",
    body: "The Sun is calm right now. Satellites, GPS maps, flights, and phone networks are all running normally.",
  };
}

interface LiveDataChartsProps {
  onSummarize?: (article: SpaceNewsArticle) => void;
}

export function LiveDataCharts({ onSummarize }: LiveDataChartsProps) {
  const [tab, setTab] = React.useState<"kp" | "co2">("kp");
  const [data, setData] = React.useState<ChartPayload>(INITIAL_DATA);
  const [hoveredKp, setHoveredKp] = React.useState<number | null>(null);
  const [hoveredCo2, setHoveredCo2] = React.useState<number | null>(null);

  React.useEffect(() => {
    let mounted = true;
    fetch("/api/climate-space-chart")
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: ChartPayload | null) => {
        if (mounted && payload?.kp?.series?.length) {
          setData(payload);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const handleSummarize = () => {
    if (!onSummarize) return;
    if (tab === "kp") {
      const status = friendlySolarStatus(data.kp.latest.kp);
      onSummarize({
        id: "chart-noaa-kp",
        title: `Explain what today's ${status.label.toLowerCase()} solar activity (${data.kp.latest.kp} out of 9) means for Earth`,
        url: data.kp.sourceUrl,
        imageUrl: "/images/space_image_2_1200x900.jpg",
        newsSite: "NOAA SWPC",
        agency: "NOAA SWPC",
        publishedAt: new Date().toISOString(),
        summary: status.body,
        accent: "amber",
      });
    } else {
      onSummarize({
        id: "chart-noaa-co2",
        title: `Explain in simple words why Earth's CO₂ jumped from ${data.co2.series[0].ppm} in ${data.co2.series[0].year} to ${data.co2.latest.ppm} in ${data.co2.latest.year}`,
        url: data.co2.sourceUrl,
        imageUrl: "/hero/earth-orbit.webp",
        newsSite: "NOAA GML",
        agency: "NOAA",
        publishedAt: new Date().toISOString(),
        summary: `Earth's carbon dioxide blanket has risen steadily over the past ${
          data.co2.latest.year - data.co2.series[0].year
        } years.`,
        accent: "cyan",
      });
    }
  };

  // SVG dimensions for CO2 area chart
  const co2Points = data.co2.series;
  const co2Min = Math.floor(Math.min(...co2Points.map((p) => p.ppm)) / 10) * 10 - 5;
  const co2Max = Math.ceil(Math.max(...co2Points.map((p) => p.ppm)) / 10) * 10 + 5;
  const svgW = 640;
  const svgH = 220;
  const padX = 28;
  const padY = 20;

  const getCo2X = (i: number) =>
    padX + (i / Math.max(1, co2Points.length - 1)) * (svgW - padX * 2);
  const getCo2Y = (ppm: number) =>
    svgH - padY - ((ppm - co2Min) / Math.max(1, co2Max - co2Min)) * (svgH - padY * 2);

  const linePath = co2Points
    .map(
      (p, i) =>
        `${i === 0 ? "M" : "L"}${getCo2X(i).toFixed(1)},${getCo2Y(p.ppm).toFixed(1)}`
    )
    .join(" ");

  const areaPath = `${linePath} L${getCo2X(co2Points.length - 1).toFixed(1)},${(
    svgH - padY
  ).toFixed(1)} L${padX},${(svgH - padY).toFixed(1)} Z`;

  const activeKpPoint =
    hoveredKp !== null ? data.kp.series[hoveredKp] : data.kp.latest;
  const activeKpInfo = friendlySolarStatus(activeKpPoint.kp);
  const latestKpInfo = friendlySolarStatus(data.kp.latest.kp);
  const activeCo2Point =
    hoveredCo2 !== null ? co2Points[hoveredCo2] : data.co2.latest;

  return (
    <section
      id="data"
      aria-labelledby="data-heading"
      className="w-full border-t border-white/[0.08] px-4 py-20 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 font-data text-[11px] uppercase tracking-[0.18em] text-[oklch(0.80_0.15_215)]">
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              Live Public Charts
            </p>
            <h2
              id="data-heading"
              className="heading-gradient mt-2 font-display text-2xl sm:text-3xl font-medium tracking-tight pb-0.5"
            >
              Real science data, made easy to read.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Choose dataset chart"
            className="flex items-center gap-2 border-b border-white/[0.1]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === "kp"}
              onClick={() => setTab("kp")}
              className={cn(
                "relative inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap px-3 font-data text-xs uppercase tracking-[0.1em] transition-colors",
                tab === "kp"
                  ? "text-[oklch(0.84_0.14_215)]"
                  : "text-[oklch(0.64_0.025_255)] hover:text-white"
              )}
            >
              <Activity className="h-3.5 w-3.5" aria-hidden="true" />
              Solar Activity
              {tab === "kp" && (
                <motion.span
                  layoutId="chart-tab-underline"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute inset-x-0 -bottom-px h-[2px] bg-[oklch(0.80_0.15_215)]"
                />
              )}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={tab === "co2"}
              onClick={() => setTab("co2")}
              className={cn(
                "relative inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap px-3 font-data text-xs uppercase tracking-[0.1em] transition-colors",
                tab === "co2"
                  ? "text-[oklch(0.84_0.14_215)]"
                  : "text-[oklch(0.64_0.025_255)] hover:text-white"
              )}
            >
              <Leaf className="h-3.5 w-3.5" aria-hidden="true" />
              Earth&apos;s Air (CO₂)
              {tab === "co2" && (
                <motion.span
                  layoutId="chart-tab-underline"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  className="absolute inset-x-0 -bottom-px h-[2px] bg-[oklch(0.80_0.15_215)]"
                />
              )}
            </button>
          </div>
        </div>

        <OrbitalGlowCard className="cosmora-card mt-7 rounded-2xl p-5 sm:p-7">
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            {/* Left: Easy-to-Read Chart */}
            <div className="lg:col-span-8">
              <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <span className="font-display text-2xl sm:text-3xl font-semibold text-white">
                    {tab === "kp"
                      ? activeKpInfo.label
                      : `${Math.round(activeCo2Point.ppm)} units`}
                  </span>
                  <span className="ml-2.5 text-xs sm:text-sm text-[oklch(0.68_0.025_255)]">
                    {tab === "kp"
                      ? `Level ${activeKpPoint.kp} of 9 · ${activeKpPoint.time}`
                      : `CO₂ in air · Year ${activeCo2Point.year}`}
                  </span>
                </div>

                <span className="font-data text-[11px] uppercase tracking-[0.12em] text-[oklch(0.62_0.025_255)]">
                  {tab === "kp" ? "Last 48 hours · NOAA" : "Since 1980 · NOAA"}
                </span>
              </div>

              {tab === "kp" ? (
                <div>
                  <div className="relative w-full pt-4">
                    {/* Plain-English storm line */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 flex items-center gap-2 border-t border-dashed border-amber-400/40"
                      style={{ bottom: `${(5 / 9) * 100}%` }}
                    >
                      <span className="-mt-5 font-data text-[10px] uppercase tracking-wider text-amber-300/90">
                        Storm starts here
                      </span>
                    </div>

                    <div className="flex h-[220px] items-end gap-1.5 sm:gap-2">
                      {data.kp.series.map((pt, idx) => {
                        const heightPct = Math.max(8, Math.min(100, (pt.kp / 9) * 100));
                        const isActive = hoveredKp === idx;
                        const barColor =
                          pt.level === "storm"
                            ? "linear-gradient(180deg, #fda4af 0%, #f43f5e 100%)"
                            : pt.level === "active"
                            ? "linear-gradient(180deg, #fde68a 0%, #f59e0b 100%)"
                            : "linear-gradient(180deg, #9ceeff 0%, #00b8e6 100%)";

                        return (
                          <button
                            key={`${pt.time}-${idx}`}
                            type="button"
                            onMouseEnter={() => setHoveredKp(idx)}
                            onMouseLeave={() => setHoveredKp(null)}
                            onFocus={() => setHoveredKp(idx)}
                            onBlur={() => setHoveredKp(null)}
                            aria-label={`${pt.time}: ${friendlySolarStatus(pt.kp).label} (${pt.kp} out of 9)`}
                            className="flex h-full flex-1 flex-col items-center justify-end focus:outline-none"
                          >
                            <motion.div
                              initial={{ scaleY: 0 }}
                              animate={{ scaleY: 1 }}
                              transition={{
                                duration: 0.45,
                                delay: idx * 0.025,
                                ease: [0.22, 1, 0.36, 1],
                              }}
                              style={{
                                height: `${heightPct}%`,
                                transformOrigin: "bottom",
                                background: barColor,
                                opacity:
                                  hoveredKp === null || isActive ? 0.92 : 0.42,
                              }}
                              className="w-full rounded-t-md transition-opacity duration-150"
                            />
                            <span className="font-data mt-2 hidden text-[10px] text-[oklch(0.58_0.025_255)] sm:block">
                              {idx % 2 === 0 ? pt.label : ""}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Plain color legend */}
                  <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[oklch(0.72_0.025_255)]">
                    <span className="inline-flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-sm bg-[#00b8e6]" />
                      Calm (normal day)
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-sm bg-[#f59e0b]" />
                      Active (sky may glow)
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <span className="h-2.5 w-2.5 rounded-sm bg-[#f43f5e]" />
                      Storm (bright auroras)
                    </span>
                  </div>
                </div>
              ) : (
                <div>
                  <svg
                    viewBox={`0 0 ${svgW} ${svgH}`}
                    className="h-[230px] w-full overflow-visible"
                    role="img"
                    aria-label="Carbon dioxide levels rising from 1980 to 2025"
                  >
                    <defs>
                      <linearGradient id="co2Area" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#00d5f9" stopOpacity="0.34" />
                        <stop offset="100%" stopColor="#00d5f9" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {[0.25, 0.5, 0.75].map((ratio) => {
                      const y = padY + ratio * (svgH - padY * 2);
                      return (
                        <line
                          key={ratio}
                          x1={padX}
                          x2={svgW - padX}
                          y1={y}
                          y2={y}
                          stroke="rgba(255,255,255,0.08)"
                          strokeDasharray="4 4"
                        />
                      );
                    })}

                    <motion.path
                      d={areaPath}
                      fill="url(#co2Area)"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.6 }}
                    />

                    <motion.path
                      d={linePath}
                      fill="none"
                      stroke="#00d5f9"
                      strokeWidth="2.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
                    />

                    {co2Points.map((pt, i) => {
                      const cx = getCo2X(i);
                      const cy = getCo2Y(pt.ppm);
                      const isActive =
                        hoveredCo2 === i ||
                        (hoveredCo2 === null && i === co2Points.length - 1);
                      return (
                        <g
                          key={pt.year}
                          onMouseEnter={() => setHoveredCo2(i)}
                          onMouseLeave={() => setHoveredCo2(null)}
                          className="cursor-pointer"
                        >
                          <circle cx={cx} cy={cy} r="14" fill="transparent" />
                          <circle
                            cx={cx}
                            cy={cy}
                            r={isActive ? 5.5 : 3.2}
                            fill={isActive ? "#e0fbff" : "#00d5f9"}
                            stroke="#020b1a"
                            strokeWidth="2"
                          />
                          {(i === 0 || i === co2Points.length - 1 || i % 3 === 0) && (
                            <text
                              x={cx}
                              y={svgH - 2}
                              textAnchor="middle"
                              fill="rgba(180,196,220,0.68)"
                              fontSize="11"
                              fontFamily="var(--font-mono-data), monospace"
                            >
                              {pt.year}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </svg>

                  <p className="mt-2 text-xs text-[oklch(0.72_0.025_255)]">
                    Hover any dot to compare a year with today. Higher line means more heat trapped around Earth.
                  </p>
                </div>
              )}
            </div>

            {/* Right: Simple Plain-English Explanation + Action */}
            <div className="flex flex-col border-t border-white/[0.08] pt-6 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
              <p className="font-data text-[11px] uppercase tracking-[0.16em] text-[oklch(0.80_0.15_215)]">
                What this means
              </p>

              <h3 className="mt-2 font-display text-lg sm:text-xl font-semibold leading-snug text-white">
                {tab === "kp"
                  ? latestKpInfo.headline
                  : `Up by +${Math.round(data.co2.delta)} units since ${data.co2.series[0].year}`}
              </h3>

              <p className="mt-2.5 text-sm leading-relaxed text-[oklch(0.76_0.025_255)]">
                {tab === "kp"
                  ? latestKpInfo.body
                  : "Carbon dioxide acts like a thin blanket around our planet. Every bar up means Earth keeps a little more warmth from the Sun."}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-2.5">
                {onSummarize && (
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleSummarize}
                    className="group inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-xs font-semibold text-[#010919]"
                    style={{
                      background:
                        "linear-gradient(135deg, #c8f7ff 0%, #00d5f9 55%, #38bdf8 100%)",
                      boxShadow: "0 0 18px -6px rgba(0, 213, 249, 0.55)",
                    }}
                  >
                    <Sparkles
                      className="h-3.5 w-3.5 transition-transform duration-200 group-hover:rotate-12"
                      aria-hidden="true"
                    />
                    Explain in chat
                  </motion.button>
                )}

                <a
                  href={tab === "kp" ? data.kp.sourceUrl : data.co2.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/12 bg-white/[0.03] px-3.5 text-xs font-medium text-[oklch(0.84_0.02_255)] transition-colors hover:border-[oklch(0.80_0.15_215/0.4)] hover:text-white"
                >
                  Source
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </OrbitalGlowCard>
      </div>
    </section>
  );
}
