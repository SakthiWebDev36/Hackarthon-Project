"use client";

import * as React from "react";
import type { SpaceNewsArticle } from "@/lib/types";
import { CameraShutterReveal } from "./shutter-intro";
import { Navbar } from "./navbar";
import { RollingGalleryHero } from "./rolling-gallery-hero";
import { SpaceTranslator } from "./space-translator";
import { LiveDataCharts } from "./live-data-charts";
import { BirthYearTimeline } from "./birth-year-timeline";
import { SpaceNewsGrid } from "./space-news-grid";
import { Footer } from "./footer";

export function CosmoraApp() {
  const [selectedArticle, setSelectedArticle] =
    React.useState<SpaceNewsArticle | null>(null);
  const [revealed, setRevealed] = React.useState(false);
  const [revealDone, setRevealDone] = React.useState(false);

  const handleReveal = React.useCallback(() => {
    setRevealed(true);
    window.setTimeout(() => setRevealDone(true), 1450);
  }, []);

  React.useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
  }, []);

  const handleSimplifyArticle = React.useCallback((article: SpaceNewsArticle) => {
    setSelectedArticle(article);
    const target = document.getElementById("translator");
    if (target) {
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  const handleClearExternalArticle = React.useCallback(() => {
    setSelectedArticle(null);
  }, []);

  return (
    <div className="relative min-h-[100svh] overflow-x-clip bg-black">
      <CameraShutterReveal onReveal={handleReveal} />

      <div
        className="relative min-h-[100svh]"
        style={
          revealDone
            ? undefined
            : {
                clipPath: revealed
                  ? "circle(150% at 50% 50%)"
                  : "circle(0% at 50% 50%)",
                opacity: revealed ? 1 : 0,
                transform: revealed ? "scale(1)" : "scale(0.97)",
                willChange: "clip-path, transform, opacity",
                transition:
                  "clip-path 1.35s cubic-bezier(0.16, 1, 0.3, 1), transform 1.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.9s cubic-bezier(0.22, 1, 0.36, 1)",
              }
        }
      >
        <Navbar />
        <main>
          <RollingGalleryHero onExploreItem={handleSimplifyArticle} />
          <SpaceTranslator
            externalArticle={selectedArticle}
            onClearExternalArticle={handleClearExternalArticle}
          />
          <LiveDataCharts onSummarize={handleSimplifyArticle} />
          <BirthYearTimeline onSimplifyEvent={handleSimplifyArticle} />
          <SpaceNewsGrid onSimplifyArticle={handleSimplifyArticle} />
        </main>
        <Footer />
      </div>
    </div>
  );
}
