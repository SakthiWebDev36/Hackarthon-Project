"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Globe2,
  Loader2,
  Rocket,
  Sparkles,
} from "lucide-react";
import { getTimelineForYear } from "@/lib/data";
import type { SpaceNewsArticle, TimelineEvent } from "@/lib/types";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { OrbitalGlowCard } from "./watermelon/orbital-glow-card";
import { cn } from "@/lib/utils";

const FILTER_TABS = ["All", "NASA", "ESA", "ISRO", "JAXA", "CNSA", "Global"] as const;
type FilterTab = (typeof FILTER_TABS)[number];

interface BirthYearTimelineProps {
  onSimplifyEvent?: (article: SpaceNewsArticle) => void;
}

export function BirthYearTimeline({ onSimplifyEvent }: BirthYearTimelineProps) {
  const [yearInput, setYearInput] = React.useState("2010");
  const [activeYear, setActiveYear] = React.useState(2010);
  const [activeFilter, setActiveFilter] = React.useState<FilterTab>("All");
  const [slideIndex, setSlideIndex] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);
  const [validationError, setValidationError] = React.useState<string | null>(
    null
  );
  const [loading, setLoading] = React.useState(false);
  const [launchCount, setLaunchCount] = React.useState(0);
  const [justLaunched, setJustLaunched] = React.useState(false);
  const gridRef = React.useRef<HTMLDivElement>(null);

  const initial = React.useMemo(() => getTimelineForYear(2010), []);
  const [events, setEvents] = React.useState<TimelineEvent[]>(initial.events);
  const [exactYearMatch, setExactYearMatch] = React.useState(
    initial.exactYearMatch
  );
  const [sourceMeta, setSourceMeta] = React.useState<{
    liveArticlesCount: number;
    nasaArchiveCount: number;
  }>({ liveArticlesCount: 0, nasaArchiveCount: 0 });

  const fetchTimeline = React.useCallback(async (year: number, animate = false) => {
    setLoading(true);
    setActiveFilter("All");
    setSlideIndex(0);
    try {
      const res = await fetch(`/api/timeline?year=${year}`);
      if (!res.ok) throw new Error("Timeline fetch failed");
      const data = (await res.json()) as {
        events?: TimelineEvent[];
        exactYearMatch?: boolean;
        liveArticlesCount?: number;
        nasaArchiveCount?: number;
      };
      if (data.events && data.events.length > 0) {
        setEvents(data.events);
        setExactYearMatch(Boolean(data.exactYearMatch));
        setSourceMeta({
          liveArticlesCount: data.liveArticlesCount ?? 0,
          nasaArchiveCount: data.nasaArchiveCount ?? 0,
        });
      }
    } catch {
      const fallback = getTimelineForYear(year);
      setEvents(fallback.events);
      setExactYearMatch(fallback.exactYearMatch);
      setSourceMeta({ liveArticlesCount: 0, nasaArchiveCount: 0 });
    } finally {
      setLoading(false);
      if (animate) {
        setLaunchCount((c) => c + 1);
        setJustLaunched(true);
        window.setTimeout(() => setJustLaunched(false), 1800);
        gridRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }
  }, []);

  React.useEffect(() => {
    void fetchTimeline(activeYear, false);
  }, [activeYear, fetchTimeline]);

  const handleYearChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 4);
    setYearInput(digitsOnly);
    setValidationError(null);
    setJustLaunched(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number.parseInt(yearInput, 10);
    if (Number.isNaN(parsed) || parsed < 1957 || parsed > 2026) {
      setValidationError("Enter a year between 1957 and 2026.");
      return;
    }
    setValidationError(null);
    setActiveYear(parsed);
    void fetchTimeline(parsed, true);
  };

  const filteredEvents = React.useMemo(() => {
    const subset =
      activeFilter === "All"
        ? events
        : activeFilter === "Global"
        ? events.filter(
            (ev) =>
              ev.category === "article" ||
              ev.agency === "Global" ||
              ev.agency === "Roscosmos" ||
              ev.agency === "SpaceX"
          )
        : events.filter((ev) => ev.agency === activeFilter);

    // Sort by priority: major curated milestones first, then live global articles, then archive logs
    const rank = (category?: TimelineEvent["category"]) => {
      if (category === "milestone") return 0;
      if (category === "article") return 1;
      return 2;
    };

    return [...subset].sort((a, b) => {
      const diff = rank(a.category) - rank(b.category);
      if (diff !== 0) return diff;
      return a.date.localeCompare(b.date);
    });
  }, [activeFilter, events]);

  // Keep top 6 most important space events only
  const topEvents = React.useMemo(
    () => filteredEvents.slice(0, 6),
    [filteredEvents]
  );

  // Auto-advance every 3 seconds when there are more than 3 cards
  React.useEffect(() => {
    if (isPaused || topEvents.length <= 1) return;
    const timer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % topEvents.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [isPaused, topEvents.length]);

  // Shortest circular offset so cards slide continuously around the ring
  const getOffset = (idx: number) => {
    const count = topEvents.length;
    if (count === 0) return 0;
    let diff = idx - slideIndex;
    if (diff > count / 2) diff -= count;
    if (diff < -count / 2) diff += count;
    return diff;
  };

  const goPrev = () => {
    if (topEvents.length <= 1) return;
    setSlideIndex((prev) => (prev - 1 + topEvents.length) % topEvents.length);
  };

  const goNext = () => {
    if (topEvents.length <= 1) return;
    setSlideIndex((prev) => (prev + 1) % topEvents.length);
  };

  const handleExplainEvent = (event: TimelineEvent) => {
    onSimplifyEvent?.({
      id: event.id,
      title: event.title,
      url: event.sourceUrl,
      imageUrl: event.imageUrl ?? "/images/space_image_1_1200x900.jpg",
      newsSite: event.agency,
      agency: event.agency,
      publishedAt: event.date,
      summary: event.summary,
      accent: event.accent,
    });
  };

  return (
    <section
      id="timeline"
      aria-labelledby="timeline-heading"
      className="w-full border-t border-[oklch(0.80_0.14_215/0.1)] px-4 py-20 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 font-data text-[11px] uppercase tracking-[0.18em] text-[oklch(0.80_0.15_215)]">
              <Globe2 className="h-3.5 w-3.5" aria-hidden="true" />
              Global Space Timeline &amp; Archive
            </p>
            <h2
              id="timeline-heading"
              className="heading-gradient mt-2 font-display text-2xl sm:text-3xl font-medium tracking-tight pb-0.5"
            >
              Pick a year. Relive space history.
            </h2>
            <p className="mt-2 max-w-xl text-sm text-[oklch(0.72_0.025_255)]">
              Type any year (1957–2026) to pull milestones, archival NASA photos, and global space articles from NASA, ESA, ISRO, JAXA, CNSA, and more.
            </p>
          </div>

          {/* Unified Cockpit Launch Bar */}
          <form
            onSubmit={handleSubmit}
            className="relative z-10 inline-flex items-center rounded-xl border border-[oklch(0.80_0.15_215/0.26)] bg-[oklch(0.11_0.025_255/0.95)] p-1.5 shadow-[0_12px_36px_-18px_oklch(0.80_0.15_215/0.45)] transition-colors focus-within:border-[oklch(0.80_0.15_215/0.6)]"
            noValidate
          >
            <div className="flex items-center gap-2 pl-3 pr-2">
              <label
                htmlFor="birth-year-input"
                className="font-data text-[10px] uppercase tracking-[0.18em] text-[oklch(0.62_0.03_255)]"
              >
                Year
              </label>
              <input
                id="birth-year-input"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={4}
                autoComplete="off"
                placeholder="2010"
                value={yearInput}
                onChange={handleYearChange}
                className="font-data h-10 w-20 bg-transparent text-center text-lg font-semibold tracking-wider text-white placeholder:text-[oklch(0.46_0.025_255)] focus:outline-none"
              />
            </div>

            <motion.button
              type="submit"
              disabled={loading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.96 }}
              className="group relative inline-flex h-10 items-center gap-2 overflow-hidden whitespace-nowrap rounded-lg px-4 text-sm font-semibold text-[#010919] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[oklch(0.80_0.15_215)] disabled:opacity-70"
              style={{
                background: justLaunched
                  ? "linear-gradient(135deg, #6ee7b7 0%, #34d399 100%)"
                  : "linear-gradient(135deg, #c8f7ff 0%, #00d5f9 55%, #38bdf8 100%)",
                boxShadow: justLaunched
                  ? "0 0 22px -6px rgba(52, 211, 153, 0.7)"
                  : "0 0 24px -6px rgba(0, 213, 249, 0.65)",
              }}
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : justLaunched ? (
                <Check className="h-4 w-4 stroke-[2.5]" aria-hidden="true" />
              ) : (
                <Rocket
                  className="h-4 w-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              )}
              <span>
                {loading
                  ? "Launching..."
                  : justLaunched
                  ? `Launched ${activeYear}`
                  : "Launch Timeline"}
              </span>
            </motion.button>
          </form>
        </div>

        {validationError && (
          <p className="mt-3 text-xs text-red-300" role="alert">
            {validationError}
          </p>
        )}

        {/* Minimal hairline divider */}
        <div className="mt-8 flex items-center justify-between border-b border-white/[0.08] pb-3">
          <p className="font-data text-[11px] uppercase tracking-[0.14em] text-[oklch(0.62_0.025_255)]">
            {exactYearMatch
              ? `Top ${topEvents.length} key events · ${activeYear}`
              : `Closest milestones around ${activeYear}`}
          </p>
        </div>

        {/* Orbital scan progress bar during launch */}
        {loading && (
          <div className="mt-4 h-[2px] w-full overflow-hidden rounded-full bg-white/[0.06]">
            <motion.div
              className="h-full w-1/3 rounded-full bg-gradient-to-r from-transparent via-[oklch(0.80_0.15_215)] to-transparent"
              animate={{ x: ["-100%", "350%"] }}
              transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
        )}

        <div
          ref={gridRef}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          key={`carousel-${activeYear}-${launchCount}`}
          style={{ perspective: "1400px" }}
          className="mask-carousel-x relative mt-8 flex min-h-[430px] sm:min-h-[460px] w-full items-center justify-center overflow-hidden scroll-mt-24 py-4"
        >
          {topEvents.map((event, idx) => {
            const offset = getOffset(idx);
            const absOffset = Math.abs(offset);
            const isCenter = offset === 0;
            const translateX = offset * 82; // percentage spacing so side cards peek clearly
            const rotateY = offset * -14;
            const scale = isCenter ? 1 : absOffset === 1 ? 0.84 : 0.7;
            const opacity =
              absOffset > 2 ? 0 : isCenter ? 1 : absOffset === 1 ? 0.42 : 0.14;
            const zIndex = 30 - absOffset * 10;

            return (
              <motion.div
                key={event.id}
                initial={false}
                animate={{
                  x: `${translateX}%`,
                  scale,
                  opacity,
                  rotateY,
                }}
                transition={{
                  duration: 0.72,
                  ease: [0.22, 1, 0.36, 1],
                }}
                style={{
                  zIndex,
                  transformStyle: "preserve-3d",
                  pointerEvents: absOffset <= 1 ? "auto" : "none",
                }}
                onClick={() => !isCenter && setSlideIndex(idx)}
                className={cn(
                  "absolute w-[86vw] max-w-[440px]",
                  !isCenter && "cursor-pointer"
                )}
              >
                <OrbitalGlowCard
                  className={cn(
                    "flex h-full flex-col overflow-hidden rounded-2xl bg-[oklch(0.13_0.025_255)] transition-colors duration-300",
                    isCenter
                      ? "border border-[oklch(0.80_0.15_215/0.45)] shadow-[0_24px_70px_-22px_oklch(0.80_0.15_215/0.42)]"
                      : "border border-white/10 shadow-2xl"
                  )}
                >
                  <article className="flex h-full flex-col">
                    {event.imageUrl && (
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-black">
                        <img
                          src={event.imageUrl}
                          alt={event.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    )}

                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <div className="flex items-center justify-between gap-2">
                        <Badge variant={event.accent}>
                          {event.agency}
                          {event.country ? ` · ${event.country}` : ""}
                        </Badge>
                        <span className="font-data text-[11px] text-[oklch(0.68_0.025_255)]">
                          {event.date}
                        </span>
                      </div>

                      <h3 className="mt-3 font-display text-lg font-semibold leading-snug text-white">
                        {event.title}
                      </h3>

                      <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-[oklch(0.74_0.025_255)]">
                        {event.summary}
                      </p>

                      <div className="mt-5 flex items-center justify-between gap-2.5 border-t border-white/[0.08] pt-4">
                        <a
                          href={event.sourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          tabIndex={isCenter ? 0 : -1}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/12 bg-white/[0.03] px-3.5 text-xs font-medium text-[oklch(0.84_0.02_255)] transition-colors hover:border-[oklch(0.80_0.15_215/0.4)] hover:text-white"
                        >
                          Source
                          <ExternalLink className="h-3 w-3" aria-hidden="true" />
                        </a>

                        {onSimplifyEvent && (
                          <motion.button
                            type="button"
                            tabIndex={isCenter ? 0 : -1}
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleExplainEvent(event);
                            }}
                            className="group/ai inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg px-4 text-xs font-semibold text-[#010919] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[oklch(0.80_0.15_215)]"
                            style={{
                              background:
                                "linear-gradient(135deg, #c8f7ff 0%, #00d5f9 55%, #38bdf8 100%)",
                              boxShadow:
                                "0 0 18px -6px rgba(0, 213, 249, 0.55)",
                            }}
                          >
                            <Sparkles
                              className="h-3.5 w-3.5 transition-transform duration-200 group-hover/ai:rotate-12 group-hover/ai:scale-110"
                              aria-hidden="true"
                            />
                            Summarize with AI
                          </motion.button>
                        )}
                      </div>
                    </div>
                  </article>
                </OrbitalGlowCard>
              </motion.div>
            );
          })}
        </div>

        {/* Minimal hairline progress bars + arrow controls (no pills) */}
        {topEvents.length > 1 && (
          <div className="mt-7 flex items-center justify-between gap-4">
            <div
              className="flex items-center gap-2"
              role="tablist"
              aria-label="Timeline card indicators"
            >
              {topEvents.map((ev, idx) => {
                const active = idx === slideIndex;
                return (
                  <button
                    key={ev.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Show ${ev.title}`}
                    onClick={() => setSlideIndex(idx)}
                    className={cn(
                      "h-[2px] transition-all duration-300",
                      active
                        ? "w-8 bg-[oklch(0.80_0.15_215)]"
                        : "w-3 bg-white/25 hover:bg-white/55"
                    )}
                  />
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous event"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-[oklch(0.11_0.02_255)] text-[oklch(0.82_0.02_255)] transition-colors hover:border-[oklch(0.80_0.15_215/0.45)] hover:text-white"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next event"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-[oklch(0.11_0.02_255)] text-[oklch(0.82_0.02_255)] transition-colors hover:border-[oklch(0.80_0.15_215/0.45)] hover:text-white"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        {filteredEvents.length === 0 && !loading && (
          <p className="mt-8 text-center text-sm text-[oklch(0.68_0.025_255)]">
            No {activeFilter} entries logged for {activeYear}. Switch back to{" "}
            <button
              type="button"
              onClick={() => setActiveFilter("All")}
              className="text-[oklch(0.80_0.15_215)] underline underline-offset-4"
            >
              All agencies
            </button>
            .
          </p>
        )}
      </div>
    </section>
  );
}
