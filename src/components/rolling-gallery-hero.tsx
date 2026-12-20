"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown } from "lucide-react";
import type { SpaceNewsArticle } from "@/lib/types";

const TAGLINE_WORDS = ["clear.", "visual.", "human.", "yours."] as const;

interface RevealImage {
  id: string;
  src: string;
  title: string;
  prompt: string;
  sourceUrl: string;
  agency: "NASA" | "ESA" | "NOAA" | "Global";
  accent: "cyan" | "amber" | "violet";
  summary: string;
  widthClass: string;
}

const TOP_ROW_IMAGES: RevealImage[] = [
  {
    id: "apollo-11",
    src: "/hero/apollo-astronaut.jpg",
    title: "Apollo 11 Lunar Surface",
    prompt: "Explain how Apollo 11 astronauts walked on the Moon",
    sourceUrl: "https://www.nasa.gov/mission/apollo-11/",
    agency: "NASA",
    accent: "amber",
    summary:
      "Buzz Aldrin stands on the Sea of Tranquility during humanity's first crewed Moon landing in July 1969.",
    widthClass: "w-[220px] sm:w-[270px] lg:w-[310px]",
  },
  {
    id: "earth-orbit",
    src: "/hero/earth-orbit.webp",
    title: "Blue Marble from Orbit",
    prompt: "Why does Earth look bright blue from space?",
    sourceUrl: "https://science.nasa.gov/earth/",
    agency: "NASA",
    accent: "cyan",
    summary:
      "Earth's oceans, swirling clouds, and thin atmosphere shield life and reflect blue sunlight into space.",
    widthClass: "w-[175px] sm:w-[205px] lg:w-[230px]",
  },
  {
    id: "shuttle-launch",
    src: "/hero/shuttle-launch.jpg",
    title: "Orbital Ascent",
    prompt: "How do rockets escape Earth's gravity to reach orbit?",
    sourceUrl: "https://www.nasa.gov/missions/shuttle/",
    agency: "NASA",
    accent: "cyan",
    summary:
      "Twin solid rocket boosters and main engines accelerate spacecraft past Mach 25 to achieve stable orbit.",
    widthClass: "w-[240px] sm:w-[290px] lg:w-[340px]",
  },
  {
    id: "crescent-moon",
    src: "/hero/crescent-moon.jpg",
    title: "Crescent Moon & Starfield",
    prompt: "Why does the Moon change shape into a crescent every month?",
    sourceUrl: "https://science.nasa.gov/moon/moon-phases/",
    agency: "NASA",
    accent: "amber",
    summary:
      "As the Moon orbits Earth, sunlight illuminates different portions of its cratered near side.",
    widthClass: "w-[200px] sm:w-[240px] lg:w-[270px]",
  },
];

const BOTTOM_ROW_IMAGES: RevealImage[] = [
  {
    id: "purple-nebula",
    src: "/hero/purple-nebula.jpg",
    title: "Deep-Space Nebula",
    prompt: "What is a nebula and how are stars born inside it?",
    sourceUrl: "https://science.nasa.gov/astrophysics/",
    agency: "ESA",
    accent: "violet",
    summary:
      "Vast clouds of ionized hydrogen and cosmic dust glow in violet and magenta as newborn stars ignite.",
    widthClass: "w-[240px] sm:w-[290px] lg:w-[340px]",
  },
  {
    id: "green-comet",
    src: "/hero/green-comet.png",
    title: "Emerald Ion Comet",
    prompt: "Why do comets glow green and form long tails?",
    sourceUrl: "https://science.nasa.gov/solar-system/comets/",
    agency: "Global",
    accent: "cyan",
    summary:
      "Sunlight excites carbon gases inside a comet's coma while solar wind sweeps its luminous tail across space.",
    widthClass: "w-[210px] sm:w-[255px] lg:w-[290px]",
  },
  {
    id: "satellite-orbit",
    src: "/hero/satellite-orbit.jpg",
    title: "Earth Observing Satellite",
    prompt: "How do satellites track weather and space storms from orbit?",
    sourceUrl: "https://www.nesdis.noaa.gov/",
    agency: "NOAA",
    accent: "cyan",
    summary:
      "Solar-powered satellites orbit high above Earth's clouds to monitor hurricanes, climate, and geomagnetic activity.",
    widthClass: "w-[220px] sm:w-[265px] lg:w-[300px]",
  },
  {
    id: "milky-way-peak",
    src: "/hero/milky-way-peak.jpg",
    title: "Galactic Horizon",
    prompt: "How many stars are in the Milky Way galaxy?",
    sourceUrl: "https://science.nasa.gov/universe/galaxies/",
    agency: "ESA",
    accent: "violet",
    summary:
      "From high mountain skies free of city glare, the dusty central band of our home galaxy arches overhead.",
    widthClass: "w-[190px] sm:w-[230px] lg:w-[260px]",
  },
];

interface RollingGalleryHeroProps {
  onExploreItem?: (article: SpaceNewsArticle) => void;
}

export function RollingGalleryHero({ onExploreItem }: RollingGalleryHeroProps) {
  const [wordIndex, setWordIndex] = React.useState(0);

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      setWordIndex((prev) => (prev + 1) % TAGLINE_WORDS.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, []);

  const handleSelectImage = (item: RevealImage) => {
    if (!onExploreItem) return;
    onExploreItem({
      id: `hero-${item.id}`,
      title: item.prompt,
      url: item.sourceUrl,
      imageUrl: item.src,
      newsSite: item.agency,
      agency: item.agency,
      publishedAt: new Date().toISOString(),
      summary: item.summary,
      accent: item.accent,
    });
  };

  // Duplicate rows for seamless infinite horizontal rolling
  const topLoop = [...TOP_ROW_IMAGES, ...TOP_ROW_IMAGES, ...TOP_ROW_IMAGES];
  const bottomLoop = [
    ...BOTTOM_ROW_IMAGES,
    ...BOTTOM_ROW_IMAGES,
    ...BOTTOM_ROW_IMAGES,
  ];

  return (
    <section
      id="top"
      aria-label="Cosmora Space Image Reveal Hero"
      className="relative flex h-[100svh] min-h-[600px] w-full flex-col justify-between overflow-hidden bg-black pt-16 pb-5 sm:pt-20 sm:pb-7"
    >
      {/* Top counter-scrolling image reveal row (matches Spline Image Reveal layout) */}
      <motion.div
        initial={{ opacity: 0, x: 140 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{
          type: "spring",
          stiffness: 75,
          damping: 16,
          delay: 0.1,
        }}
        className="mask-carousel-x relative z-10 w-full overflow-hidden"
      >
        {/* Top soft shadow vignette blending cleanly into black */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-16 bg-gradient-to-b from-black via-black/45 to-transparent"
        />
        <motion.div
          animate={{ x: ["0%", "-33.333%"] }}
          transition={{
            duration: 38,
            repeat: Infinity,
            ease: "linear",
          }}
          className="flex w-max items-center gap-3.5 sm:gap-4 px-2 will-change-transform"
        >
          {topLoop.map((item, idx) => (
            <button
              key={`top-${item.id}-${idx}`}
              type="button"
              onClick={() => handleSelectImage(item)}
              aria-label={`Ask Cosmora about ${item.title}`}
              className={`group relative h-[130px] sm:h-[168px] lg:h-[188px] shrink-0 overflow-hidden rounded-[15px] border border-white/20 bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[oklch(0.80_0.15_215)] ${item.widthClass}`}
            >
              <img
                src={item.src}
                alt={item.title}
                loading={idx < 4 ? "eager" : "lazy"}
                draggable={false}
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
              />
              <div className="pointer-events-none absolute inset-0 bg-black/15 transition-opacity duration-300 group-hover:bg-black/0" />
            </button>
          ))}
        </motion.div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-14 bg-gradient-to-t from-black via-black/40 to-transparent"
        />
      </motion.div>

      {/* Center Tagline — editorial lockup with subtle crosshair framing & rotating accent word */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{
          type: "spring",
          stiffness: 85,
          damping: 15,
          delay: 0.25,
        }}
        className="relative z-20 mx-auto flex max-w-5xl flex-col items-center px-5 py-4 text-center"
      >
        {/* Minimal crosshair eyebrow framing */}
        <div className="mb-3 flex items-center gap-3">
          <span className="h-px w-8 bg-gradient-to-r from-transparent to-[oklch(0.80_0.15_215/0.65)]" />
          <span className="font-data text-[11px] uppercase tracking-[0.34em] text-[oklch(0.82_0.14_215)]">
            Cosmora
          </span>
          <span className="h-px w-8 bg-gradient-to-l from-transparent to-[oklch(0.80_0.15_215/0.65)]" />
        </div>

        {/* High-impact mixed-tone headline with locked prefix & fixed-width rotating word */}
        <h1 className="inline-flex flex-wrap items-baseline justify-center gap-x-[0.28em] font-display text-4xl sm:text-6xl lg:text-[4.65rem] font-semibold leading-[1.02] tracking-[-0.04em] text-white">
          <span className="shrink-0 whitespace-nowrap bg-gradient-to-b from-white via-white to-white/55 bg-clip-text text-transparent">
            Make space
          </span>
          <span className="relative inline-block whitespace-nowrap text-left">
            {/* Invisible sizer locks slot width to the widest word so "Make space" never shifts */}
            <span
              aria-hidden="true"
              className="invisible inline-block italic font-medium pr-2 select-none"
            >
              visual.
            </span>
            <AnimatePresence mode="wait">
              <motion.span
                key={TAGLINE_WORDS[wordIndex]}
                initial={{ opacity: 0, y: 16, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -16, filter: "blur(6px)" }}
                transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="absolute left-0 top-0 inline-block whitespace-nowrap bg-gradient-to-r from-[#e2fbff] via-[oklch(0.82_0.15_215)] to-[#38bdf8] bg-clip-text italic font-medium text-transparent drop-shadow-[0_0_28px_oklch(0.80_0.15_215/0.35)] pr-2"
              >
                {TAGLINE_WORDS[wordIndex]}
              </motion.span>
            </AnimatePresence>
            {/* Subtle glowing hairline under the rotating word */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-1 left-0 right-1 h-[1.5px] bg-gradient-to-r from-[oklch(0.80_0.15_215/0.75)] via-[oklch(0.80_0.15_215/0.3)] to-transparent"
            />
          </span>
        </h1>
      </motion.div>

      {/* Bottom counter-scrolling image reveal row */}
      <motion.div
        initial={{ opacity: 0, x: -140 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{
          type: "spring",
          stiffness: 75,
          damping: 16,
          delay: 0.18,
        }}
        className="mask-carousel-x relative z-10 w-full overflow-hidden"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-14 bg-gradient-to-b from-black via-black/40 to-transparent"
        />
        <motion.div
          animate={{ x: ["-33.333%", "0%"] }}
          transition={{
            duration: 42,
            repeat: Infinity,
            ease: "linear",
          }}
          className="flex w-max items-center gap-3.5 sm:gap-4 px-2 will-change-transform"
        >
          {bottomLoop.map((item, idx) => (
            <button
              key={`bottom-${item.id}-${idx}`}
              type="button"
              onClick={() => handleSelectImage(item)}
              aria-label={`Ask Cosmora about ${item.title}`}
              className={`group relative h-[130px] sm:h-[168px] lg:h-[188px] shrink-0 overflow-hidden rounded-[15px] border border-white/20 bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[oklch(0.80_0.15_215)] ${item.widthClass}`}
            >
              <img
                src={item.src}
                alt={item.title}
                loading={idx < 4 ? "eager" : "lazy"}
                draggable={false}
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.06]"
              />
              <div className="pointer-events-none absolute inset-0 bg-black/15 transition-opacity duration-300 group-hover:bg-black/0" />
            </button>
          ))}
        </motion.div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-16 bg-gradient-to-t from-black via-black/55 to-transparent"
        />
      </motion.div>

      {/* Bottom scroll down cue */}
      <div className="pointer-events-none absolute inset-x-0 bottom-2 sm:bottom-3 z-30 flex justify-center">
        <a
          href="#translator"
          className="pointer-events-auto inline-flex min-h-[38px] items-center gap-2 font-data text-[11px] uppercase tracking-[0.22em] text-[oklch(0.76_0.025_255)] transition-colors hover:text-[oklch(0.84_0.14_215)]"
        >
          <span>Scroll down</span>
          <motion.span
            animate={{ y: [0, 4, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </motion.span>
        </a>
      </div>
    </section>
  );
}
