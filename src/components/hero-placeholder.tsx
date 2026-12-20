"use client";

import * as React from "react";
import { ArrowDown } from "lucide-react";

export function HeroPlaceholder() {
  return (
    <section
      id="top"
      aria-label="Hero showcase"
      className="relative flex min-h-[100svh] w-full flex-col items-center justify-center bg-black px-4 pt-20 pb-10 sm:px-6 lg:px-8 overflow-x-clip"
    >
      {/* Subtle reserved slot ready for your Rolling Image Gallery hero */}
      <div className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center">
        <div className="flex w-full min-h-[54svh] flex-col items-center justify-center rounded-2xl border border-dashed border-[oklch(0.80_0.14_215/0.16)] bg-[oklch(0.04_0.01_255/0.55)] px-6 py-16 text-center">
          <p className="font-data text-[11px] uppercase tracking-[0.22em] text-[oklch(0.62_0.03_255)]">
            Reserved Hero Container
          </p>
          <p className="mt-3 font-display text-lg sm:text-xl font-medium text-[oklch(0.82_0.02_255)]">
            Rolling Image Gallery Hero Slot
          </p>
          <p className="mt-2 max-w-md text-sm text-[oklch(0.58_0.02_255)]">
            Drop your interactive gallery component here. Styled on pure pitch black with zero overflow.
          </p>
        </div>
      </div>

      {/* Subtle bottom scroll cue */}
      <a
        href="#translator"
        className="mt-8 inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full px-4 text-xs sm:text-sm font-medium text-[oklch(0.72_0.03_255)] transition-colors hover:text-[oklch(0.80_0.15_215)]"
      >
        <span>Scroll to explore</span>
        <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    </section>
  );
}
