"use client";

import * as React from "react";
import { ArrowDown } from "lucide-react";

const UNICORN_SCRIPT_ID = "unicorn-studio-sdk";
const UNICORN_SCRIPT_SRC =
  "https://cdn.jsdelivr.net/gh/hiunicornstudio/unicornstudio.js@v2.6.6/dist/unicornStudio.umd.js";
const UNICORN_PROJECT_ID = "Sfrdg0zDPpoNKSGLM0do";

interface UnicornScene {
  destroy?: () => void;
  paused?: boolean;
}

interface UnicornStudioGlobal {
  isInitialized?: boolean;
  init?: () => Promise<UnicornScene[]> | UnicornScene[] | void;
  destroy?: () => void;
}

declare global {
  interface Window {
    UnicornStudio?: UnicornStudioGlobal;
  }
}

let sdkLoadPromise: Promise<UnicornStudioGlobal | null> | null = null;

function loadUnicornSdk(): Promise<UnicornStudioGlobal | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (window.UnicornStudio?.init) {
    return Promise.resolve(window.UnicornStudio);
  }
  if (sdkLoadPromise) {
    return sdkLoadPromise;
  }

  sdkLoadPromise = new Promise((resolve) => {
    const existing = document.getElementById(
      UNICORN_SCRIPT_ID
    ) as HTMLScriptElement | null;

    if (existing) {
      if (window.UnicornStudio?.init) {
        resolve(window.UnicornStudio);
        return;
      }
      existing.addEventListener("load", () =>
        resolve(window.UnicornStudio ?? null)
      );
      existing.addEventListener("error", () => resolve(null));
      return;
    }

    window.UnicornStudio = window.UnicornStudio ?? { isInitialized: false };

    const script = document.createElement("script");
    script.id = UNICORN_SCRIPT_ID;
    script.src = UNICORN_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.crossOrigin = "anonymous";
    script.onload = () => resolve(window.UnicornStudio ?? null);
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
  });

  return sdkLoadPromise;
}

export function UnicornHero() {
  const sectionRef = React.useRef<HTMLElement>(null);
  const sceneContainerRef = React.useRef<HTMLDivElement>(null);
  const scenesRef = React.useRef<UnicornScene[]>([]);
  const [ready, setReady] = React.useState(false);
  const [failed, setFailed] = React.useState(false);

  // Adaptive DPR/scale caps GPU load on Retina 3x and mobile devices
  const [perfConfig, setPerfConfig] = React.useState<{
    dpi: string;
    scale: string;
    fps: string;
  }>({ dpi: "1.5", scale: "1", fps: "60" });

  React.useEffect(() => {
    const isSmall = window.matchMedia("(max-width: 767px)").matches;
    const isReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const dpr = Math.min(window.devicePixelRatio || 1, isSmall ? 1.25 : 1.5);

    setPerfConfig({
      dpi: String(Number(dpr.toFixed(2))),
      scale: isSmall ? "0.9" : "1",
      fps: isReduced ? "24" : isSmall ? "45" : "60",
    });
  }, []);

  React.useEffect(() => {
    let cancelled = false;
    const container = sceneContainerRef.current;
    if (!container) return;

    // Detect when Unicorn Studio injects its WebGL <canvas> for a crisp fade-in
    const observer = new MutationObserver(() => {
      if (container.querySelector("canvas")) {
        setReady(true);
        observer.disconnect();
      }
    });
    observer.observe(container, { childList: true, subtree: true });

    const startInit = async () => {
      const sdk = await loadUnicornSdk();
      if (cancelled) return;

      if (!sdk?.init) {
        setFailed(true);
        return;
      }

      try {
        // Avoid double-init inside React StrictMode / Fast Refresh
        if (container.querySelector("canvas")) {
          setReady(true);
          return;
        }
        const maybeScenes = await sdk.init();
        if (cancelled) {
          if (Array.isArray(maybeScenes)) {
            maybeScenes.forEach((scene) => scene?.destroy?.());
          }
          return;
        }
        if (Array.isArray(maybeScenes)) {
          scenesRef.current = maybeScenes;
        }
        if (container.querySelector("canvas")) {
          setReady(true);
        }
      } catch {
        if (!cancelled) {
          setFailed(true);
        }
      }
    };

    void startInit();

    return () => {
      cancelled = true;
      observer.disconnect();
      if (scenesRef.current.length > 0) {
        scenesRef.current.forEach((scene) => {
          try {
            scene?.destroy?.();
          } catch {
            // ignore cleanup errors
          }
        });
        scenesRef.current = [];
      }
    };
  }, []);

  // Pause rendering whenever the hero scrolls out of view to free GPU for chat/timeline
  React.useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === "undefined") return;

    const io = new IntersectionObserver(
      (entries) => {
        const isVisible = entries[0]?.isIntersecting ?? true;
        scenesRef.current.forEach((scene) => {
          if (scene && typeof scene.paused === "boolean") {
            scene.paused = !isVisible;
          }
        });
      },
      { threshold: 0.05 }
    );

    io.observe(section);
    return () => io.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="top"
      aria-label="Cosmora Interactive Hero Showcase"
      className="relative flex h-[100svh] min-h-[560px] w-full flex-col justify-end overflow-hidden bg-black"
    >
      {/* Subtle pitch-black + orbital cyan placeholder while WebGL boots */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${
          ready ? "opacity-0" : "opacity-100"
        }`}
        style={{
          background:
            "radial-gradient(ellipse 65% 50% at 50% 48%, oklch(0.80 0.15 215 / 0.12) 0%, oklch(0.10 0.03 255 / 0.18) 42%, #000000 78%)",
        }}
      />

      {/* Responsive Unicorn Studio WebGL canvas wrapper (replaces fixed 1440x900) */}
      <div
        ref={sceneContainerRef}
        data-us-project={UNICORN_PROJECT_ID}
        data-us-dpi={perfConfig.dpi}
        data-us-scale={perfConfig.scale}
        data-us-fps={perfConfig.fps}
        data-us-lazyload="true"
        className={`absolute inset-0 h-full w-full transition-opacity duration-700 ease-out ${
          ready ? "opacity-100" : "opacity-0"
        }`}
        style={{ contain: "strict" }}
      />

      {/* Graceful fallback if CDN script is blocked or offline */}
      {failed && !ready && (
        <div className="pointer-events-none relative z-10 flex flex-1 flex-col items-center justify-center px-6 text-center">
          <p className="font-data text-[11px] uppercase tracking-[0.22em] text-[oklch(0.80_0.15_215)]">
            Cosmora
          </p>
          <p className="mt-2 font-display text-2xl sm:text-4xl font-medium text-white">
            Explore the Universe Clearly
          </p>
        </div>
      )}

      {/* Smooth bottom gradient scrim blending seamlessly into pitch-black translator */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-36 bg-gradient-to-t from-black via-black/55 to-transparent"
      />

      {/* Floating bottom scroll cue */}
      <div className="relative z-20 flex w-full justify-center pb-6 sm:pb-8">
        <a
          href="#translator"
          className="inline-flex min-h-[44px] items-center gap-2 whitespace-nowrap rounded-full border border-[oklch(0.80_0.14_215/0.22)] bg-black/55 px-5 text-xs sm:text-sm font-medium text-[oklch(0.88_0.02_255)] backdrop-blur-md transition-colors hover:border-[oklch(0.80_0.15_215/0.55)] hover:text-[oklch(0.86_0.14_215)]"
        >
          <span>Scroll to explore</span>
          <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
