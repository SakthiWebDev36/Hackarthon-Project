"use client";

import * as React from "react";

const T_BLACK_HOLD = 250;
const T_BUILDUP_END = 1550;
const T_EXPLOSION_END = 3350;
const T_LOGO_SHOW = 1950;
const T_HERO_REVEAL = 2350;
const T_OVERLAY_FADE = 3050;
const T_DONE = 3950;

interface BuildupParticle {
  angle: number;
  startDist: number;
  speed: number;
  size: number;
}

interface BurstParticle {
  angle: number;
  curl: number;
  maxDist: number;
  size: number;
  color: string;
  delay: number;
  alpha: number;
}

interface EnergyRing {
  delay: number;
  maxScale: number;
  width: number;
  alpha: number;
  color: string;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function easeOutQuint(t: number): number {
  return 1 - Math.pow(1 - t, 5);
}

/**
 * Full-screen Black-to-Blue Cosmic Explosion + Cosmora SVG Logo Intro.
 * Uses GPU-friendly 2D canvas particles + opacity/transform logo reveal,
 * then unmounts cleanly so it never blocks pointer events or scrolling.
 */
interface CameraShutterRevealProps {
  onReveal?: () => void;
}

export function CameraShutterReveal({ onReveal }: CameraShutterRevealProps) {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = React.useState(true);
  const [logoVisible, setLogoVisible] = React.useState(false);
  const [fading, setFading] = React.useState(false);
  const onRevealRef = React.useRef(onReveal);
  onRevealRef.current = onReveal;

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Lock body scroll at top while intro plays
    window.scrollTo(0, 0);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize);

    const buildupParticles: BuildupParticle[] = Array.from(
      { length: 56 },
      () => ({
        angle: Math.random() * Math.PI * 2,
        startDist: 35 + Math.random() * 140,
        speed: 0.6 + Math.random() * 0.9,
        size: 0.8 + Math.random() * 1.8,
      })
    );

    const maxDim = Math.hypot(window.innerWidth, window.innerHeight) * 0.58;
    const burstParticles: BurstParticle[] = Array.from({ length: 165 }, () => {
      const paletteRoll = Math.random();
      let color = "126, 242, 255";
      if (paletteRoll > 0.65) color = "46, 196, 255";
      else if (paletteRoll > 0.88) color = "185, 230, 255";
      return {
        angle: Math.random() * Math.PI * 2,
        curl: (Math.random() - 0.5) * 0.45,
        maxDist: (0.22 + Math.pow(Math.random(), 1.4) * 0.95) * maxDim,
        size: 1.0 + Math.random() * 2.8,
        color,
        delay: Math.random() * 0.14,
        alpha: 0.45 + Math.random() * 0.55,
      };
    });

    const energyRings: EnergyRing[] = [
      {
        delay: 0.0,
        maxScale: 1.05,
        width: 2.6,
        alpha: 0.72,
        color: "126, 242, 255",
      },
      {
        delay: 0.08,
        maxScale: 0.88,
        width: 1.8,
        alpha: 0.55,
        color: "46, 196, 255",
      },
      {
        delay: 0.18,
        maxScale: 0.72,
        width: 1.3,
        alpha: 0.42,
        color: "185, 230, 255",
      },
    ];

    const renderFrame = (elapsed: number) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const cx = w / 2;
      const cy = h / 2;
      const maxRadius = Math.hypot(cx, cy) * 1.15;

      // 1. Pure black base
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#000000";
      ctx.fillRect(0, 0, w, h);

      if (elapsed < T_BLACK_HOLD) return;

      // 2. Energy build-up phase
      if (elapsed < T_BUILDUP_END) {
        const p = (elapsed - T_BLACK_HOLD) / (T_BUILDUP_END - T_BLACK_HOLD);
        const eased = easeInOutCubic(p);

        const glowRadius = 18 + eased * 135;
        const glowGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, glowRadius);
        glowGrad.addColorStop(
          0,
          `rgba(220, 252, 255, ${(0.25 + eased * 0.75).toFixed(3)})`
        );
        glowGrad.addColorStop(
          0.18,
          `rgba(126, 242, 255, ${(eased * 0.65).toFixed(3)})`
        );
        glowGrad.addColorStop(
          0.5,
          `rgba(46, 196, 255, ${(eased * 0.22).toFixed(3)})`
        );
        glowGrad.addColorStop(1, "rgba(0, 0, 0, 0)");

        ctx.fillStyle = glowGrad;
        ctx.beginPath();
        ctx.arc(cx, cy, glowRadius, 0, Math.PI * 2);
        ctx.fill();

        ctx.globalCompositeOperation = "lighter";
        for (const pt of buildupParticles) {
          const dist = pt.startDist * (1 - eased * 0.82);
          const ang = pt.angle + eased * 2.2 * pt.speed;
          const px = cx + Math.cos(ang) * dist;
          const py = cy + Math.sin(ang) * dist;
          const alpha = Math.sin(p * Math.PI) * 0.75;
          if (alpha <= 0.01) continue;

          ctx.fillStyle = `rgba(126, 242, 255, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, pt.size * (0.6 + eased * 0.5), 0, Math.PI * 2);
          ctx.fill();
        }

        const coreR =
          1.5 + eased * 5.5 + Math.sin(elapsed * 0.025) * 0.6 * eased;
        ctx.fillStyle = `rgba(255, 255, 255, ${(0.35 + eased * 0.65).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.max(1, coreR), 0, Math.PI * 2);
        ctx.fill();
        return;
      }

      // 3. Cosmic explosion + black-to-blue volumetric transform
      const expElapsed = elapsed - T_BUILDUP_END;
      const expDuration = T_EXPLOSION_END - T_BUILDUP_END;
      const p = Math.min(expElapsed / expDuration, 1);
      const easedWave = easeOutCubic(p);
      const easedAtmosphere = easeOutQuint(p);

      const bgRadius = Math.max(40, easedAtmosphere * maxRadius * 1.28);
      const bgGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, bgRadius);
      const edgeFade = Math.min(1, p * 1.45);
      bgGrad.addColorStop(0, `rgba(18, 56, 108, ${edgeFade.toFixed(3)})`);
      bgGrad.addColorStop(0.32, `rgba(11, 36, 71, ${edgeFade.toFixed(3)})`);
      bgGrad.addColorStop(
        0.68,
        `rgba(7, 25, 54, ${(edgeFade * 0.96).toFixed(3)})`
      );
      bgGrad.addColorStop(1, "rgba(0, 0, 0, 0)");

      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      ctx.globalCompositeOperation = "lighter";
      const lightR = 45 + easedWave * maxRadius * 0.85;
      const lightAlpha = Math.max(0, 1 - p * 0.92);
      const lightGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, lightR);
      lightGrad.addColorStop(
        0,
        `rgba(165, 246, 255, ${(0.52 * lightAlpha).toFixed(3)})`
      );
      lightGrad.addColorStop(
        0.25,
        `rgba(46, 196, 255, ${(0.38 * lightAlpha).toFixed(3)})`
      );
      lightGrad.addColorStop(
        0.6,
        `rgba(11, 36, 71, ${(0.18 * lightAlpha).toFixed(3)})`
      );
      lightGrad.addColorStop(1, "rgba(0, 0, 0, 0)");

      ctx.fillStyle = lightGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, lightR, 0, Math.PI * 2);
      ctx.fill();

      for (const ring of energyRings) {
        const rp = Math.max(
          0,
          Math.min(1, (p - ring.delay) / (1 - ring.delay))
        );
        if (rp <= 0) continue;
        const rEased = easeOutCubic(rp);
        const radius = rEased * maxRadius * ring.maxScale;
        const alpha = ring.alpha * Math.pow(1 - rp, 1.5);
        if (alpha <= 0.005) continue;

        ctx.strokeStyle = `rgba(${ring.color}, ${alpha.toFixed(3)})`;
        ctx.lineWidth = ring.width * (1 - rp * 0.5);
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      for (const pt of burstParticles) {
        const pp = Math.max(0, Math.min(1, (p - pt.delay) / (1 - pt.delay)));
        if (pp <= 0) continue;
        const dist = easeOutQuint(pp) * pt.maxDist;
        const ang = pt.angle + pp * pt.curl;
        const px = cx + Math.cos(ang) * dist;
        const py = cy + Math.sin(ang) * dist;

        const alpha = pt.alpha * Math.pow(1 - pp, 1.35);
        if (alpha <= 0.01) continue;

        const r = pt.size * (1 - pp * 0.45);
        const pGrad = ctx.createRadialGradient(px, py, 0, px, py, r * 3.2);
        pGrad.addColorStop(0, `rgba(${pt.color}, ${alpha.toFixed(3)})`);
        pGrad.addColorStop(1, `rgba(${pt.color}, 0)`);

        ctx.fillStyle = pGrad;
        ctx.beginPath();
        ctx.arc(px, py, r * 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      renderFrame(elapsed);
      if (elapsed < T_DONE) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    const tLogo = window.setTimeout(() => setLogoVisible(true), T_LOGO_SHOW);
    const tReveal = window.setTimeout(() => {
      window.scrollTo(0, 0);
      onRevealRef.current?.();
    }, T_HERO_REVEAL);
    const tFade = window.setTimeout(() => setFading(true), T_OVERLAY_FADE);
    const tDone = window.setTimeout(() => {
      document.body.style.overflow = prevOverflow;
      setVisible(false);
    }, T_DONE);

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(tLogo);
      window.clearTimeout(tReveal);
      window.clearTimeout(tFade);
      window.clearTimeout(tDone);
      window.removeEventListener("resize", resize);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  if (!visible) return null;

  // Satellite resting peak on ellipse (rx=130, ry=30, angle=-0.52)
  const satX = (130 * Math.cos(-0.52)).toFixed(2);
  const satY = (30 * Math.sin(-0.52)).toFixed(2);

  return (
    <div
      aria-hidden="true"
      className={`fixed inset-0 z-[70] flex flex-col items-center justify-center bg-black transition-all duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        fading ? "opacity-0 pointer-events-none scale-[1.04]" : "opacity-100 scale-100"
      }`}
    >
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-[71] block h-full w-full"
      />

      <div
        className={`relative z-[72] flex w-[min(440px,86vw)] flex-col items-center justify-center will-change-[transform,opacity] ${
          fading
            ? "opacity-0 scale-[1.08] transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
            : logoVisible
            ? "opacity-100 scale-100 transition-[transform,opacity] duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
            : "opacity-0 scale-[0.84]"
        }`}
      >
        <svg
          viewBox="0 0 360 320"
          xmlns="http://www.w3.org/2000/svg"
          className="h-auto w-[min(320px,72vw)] overflow-visible"
        >
          <defs>
            <radialGradient id="introCoreGrad" cx="46%" cy="44%" r="55%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="28%" stopColor="#8bf4ff" />
              <stop offset="68%" stopColor="#19b5fe" />
              <stop offset="100%" stopColor="#026aa7" />
            </radialGradient>
            <radialGradient id="introHaloGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#7ef2ff" stopOpacity="0.65" />
              <stop offset="45%" stopColor="#19b5fe" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#0b2447" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="introSatGlowGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
              <stop offset="45%" stopColor="#8bf4ff" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#2ec4ff" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="introOrbitGrad" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#7ef2ff" />
              <stop offset="50%" stopColor="#2ec4ff" />
              <stop offset="100%" stopColor="#7ef2ff" />
            </linearGradient>
          </defs>

          {/* Crosshair Axes & Concentric Circle */}
          <g opacity="0.85">
            <circle
              cx="180"
              cy="160"
              r="64"
              fill="none"
              stroke="#46b6e8"
              strokeWidth="0.9"
              opacity="0.35"
            />
            <line
              x1="180"
              y1="36"
              x2="180"
              y2="284"
              stroke="#46b6e8"
              strokeWidth="0.9"
              opacity="0.55"
            />
            <line
              x1="82"
              y1="160"
              x2="278"
              y2="160"
              stroke="#46b6e8"
              strokeWidth="0.9"
              opacity="0.55"
            />
            <circle cx="180" cy="36" r="3" fill="#6de7ff" />
            <circle cx="180" cy="284" r="3" fill="#6de7ff" />
            <circle cx="82" cy="160" r="3" fill="#6de7ff" />
            <circle cx="278" cy="160" r="3" fill="#6de7ff" />
          </g>

          {/* Back Half of Tilted Orbit */}
          <g transform="translate(180 160) rotate(-22)">
            <ellipse
              cx="0"
              cy="0"
              rx="130"
              ry="30"
              fill="none"
              stroke="url(#introOrbitGrad)"
              strokeWidth="3.2"
              strokeDasharray="220 260"
              strokeDashoffset="10"
              opacity="0.7"
            />
          </g>

          {/* Central Glowing Core */}
          <g>
            <circle cx="180" cy="160" r="76" fill="url(#introHaloGrad)" />
            <circle cx="180" cy="160" r="24" fill="url(#introCoreGrad)" />
          </g>

          {/* Front Half of Tilted Orbit + Satellite Dot */}
          <g transform="translate(180 160) rotate(-22)">
            <ellipse
              cx="0"
              cy="0"
              rx="130"
              ry="30"
              fill="none"
              stroke="url(#introOrbitGrad)"
              strokeWidth="4.2"
              strokeDasharray="210 280"
              strokeDashoffset="-205"
              strokeLinecap="round"
              opacity="0.95"
            />
            <circle cx={satX} cy={satY} r="16" fill="url(#introSatGlowGrad)" />
            <circle cx={satX} cy={satY} r="6" fill="#e6fcff" />
          </g>
        </svg>

        <div className="mt-1.5 text-center">
          <div className="font-display pl-[0.36em] text-[clamp(1.75rem,4.8vw,2.75rem)] font-medium tracking-[0.36em] text-white">
            COSMORA
          </div>
          <div className="font-data mt-2.5 pl-[0.46em] text-[clamp(0.65rem,1.6vw,0.85rem)] uppercase tracking-[0.46em] text-[#79c7ef]">
            Space Intelligence
          </div>
        </div>
      </div>
    </div>
  );
}
