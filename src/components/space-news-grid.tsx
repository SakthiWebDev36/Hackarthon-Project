"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ExternalLink, Sparkles } from "lucide-react";
import { FALLBACK_NEWS } from "@/lib/data";
import type { SpaceNewsArticle } from "@/lib/types";
import { formatIsoDate } from "@/lib/utils";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { OrbitalGlowCard } from "./watermelon/orbital-glow-card";

interface SpaceNewsGridProps {
  onSimplifyArticle: (article: SpaceNewsArticle) => void;
}

export function SpaceNewsGrid({ onSimplifyArticle }: SpaceNewsGridProps) {
  const [articles, setArticles] = React.useState<SpaceNewsArticle[]>(FALLBACK_NEWS);
  const [feedSource, setFeedSource] = React.useState<"loading" | "live" | "fallback">(
    "loading"
  );

  React.useEffect(() => {
    let active = true;
    async function loadNews() {
      try {
        const res = await fetch("/api/space-news");
        if (!res.ok) throw new Error("News fetch failed");
        const data = (await res.json()) as {
          articles?: SpaceNewsArticle[];
          source?: "live" | "fallback";
        };
        if (active && data.articles && data.articles.length > 0) {
          setArticles(data.articles);
          setFeedSource(data.source ?? "live");
        } else if (active) {
          setFeedSource("fallback");
        }
      } catch {
        if (active) {
          setFeedSource("fallback");
        }
      }
    }
    void loadNews();
    return () => {
      active = false;
    };
  }, []);

  return (
    <section
      id="news"
      aria-labelledby="news-heading"
      className="w-full border-t border-white/[0.08] px-4 py-24 sm:px-6 lg:px-8"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-data text-[11px] uppercase tracking-[0.2em] text-[oklch(0.80_0.15_215)]">
              Live Agency Feeds
            </p>
            <h2
              id="news-heading"
              className="heading-gradient mt-2 font-display text-2xl sm:text-3xl font-medium tracking-tight pb-0.5"
            >
              Latest Space News
            </h2>
          </div>

          <p className="font-data text-[11px] uppercase tracking-[0.12em] text-[oklch(0.58_0.025_255)]">
            {feedSource === "live"
              ? "Spaceflight News API v4 · Live"
              : "Seeded Agency Feed"}
          </p>
        </div>

        <div className="mt-9 grid gap-5 md:grid-cols-3">
          {articles.map((article, index) => (
            <motion.div
              key={article.id}
              initial={{ opacity: 0, y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{
                duration: 0.5,
                delay: index * 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              whileHover={{ y: -4 }}
              className="h-full"
            >
              <OrbitalGlowCard className="cosmora-card flex h-full flex-col overflow-hidden rounded-xl transition-colors duration-200 hover:border-[oklch(0.80_0.15_215/0.38)]">
                <article className="flex h-full flex-col">
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-black">
                    <img
                      src={article.imageUrl}
                      alt={article.title}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        const target = e.currentTarget;
                        const fallback =
                          FALLBACK_NEWS[index % FALLBACK_NEWS.length].imageUrl;
                        if (!target.src.endsWith(fallback)) {
                          target.src = fallback;
                        }
                      }}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out hover:scale-[1.04]"
                    />
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant={article.accent}>{article.agency}</Badge>
                      <time
                        dateTime={article.publishedAt}
                        className="font-data text-[11px] text-[oklch(0.62_0.025_255)]"
                      >
                        {formatIsoDate(article.publishedAt)}
                      </time>
                    </div>

                    <h3 className="mt-3 font-display text-base font-semibold leading-snug text-white">
                      {article.title}
                    </h3>

                    <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-[oklch(0.72_0.025_255)]">
                      {article.summary}
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-2.5 border-t border-white/[0.08] pt-4">
                      <Button asChild variant="outline" size="sm">
                        <a
                          href={article.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Read Original
                          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                      </Button>

                      <Button
                        type="button"
                        size="sm"
                        onClick={() => onSimplifyArticle(article)}
                      >
                        <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                        Simplify with AI
                      </Button>
                    </div>
                  </div>
                </article>
              </OrbitalGlowCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
