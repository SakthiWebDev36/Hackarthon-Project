import * as React from "react";
import { cn } from "@/lib/utils";

interface CosmoraMarkProps {
  className?: string;
  glow?: boolean;
}

export function CosmoraMark({ className, glow = true }: CosmoraMarkProps) {
  const uid = React.useId().replace(/:/g, "");
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-8 w-8 shrink-0", className)}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={`core-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#d8faff" />
          <stop offset="38%" stopColor="#4fe4ff" />
          <stop offset="100%" stopColor="#0ea5e9" />
        </radialGradient>
        <radialGradient id={`aura-${uid}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgba(0, 213, 249, 0.42)" />
          <stop offset="55%" stopColor="rgba(0, 213, 249, 0.12)" />
          <stop offset="100%" stopColor="rgba(0, 213, 249, 0)" />
        </radialGradient>
        <linearGradient
          id={`orbit-${uid}`}
          x1="14"
          y1="86"
          x2="106"
          y2="34"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#72efff" />
          <stop offset="50%" stopColor="#00d5f9" />
          <stop offset="100%" stopColor="#72efff" />
        </linearGradient>
      </defs>

      {glow && <circle cx="60" cy="60" r="42" fill={`url(#aura-${uid})`} />}

      {/* Subtle reticle circle */}
      <circle
        cx="60"
        cy="60"
        r="26"
        stroke="rgba(120, 224, 255, 0.34)"
        strokeWidth="0.9"
      />

      {/* Crosshair lines */}
      <line
        x1="60"
        y1="14"
        x2="60"
        y2="106"
        stroke="rgba(120, 224, 255, 0.36)"
        strokeWidth="0.9"
      />
      <line
        x1="28"
        y1="60"
        x2="92"
        y2="60"
        stroke="rgba(120, 224, 255, 0.36)"
        strokeWidth="0.9"
      />

      {/* Crosshair terminal dots */}
      <circle cx="60" cy="14" r="2.2" fill="#7beeff" />
      <circle cx="60" cy="106" r="2.2" fill="#7beeff" />
      <circle cx="28" cy="60" r="2.1" fill="#7beeff" />
      <circle cx="92" cy="60" r="2.1" fill="#7beeff" />

      {/* Glowing core planet */}
      <circle cx="60" cy="60" r="14" fill={`url(#core-${uid})`} />

      {/* Tilted orbital ring arc */}
      <path
        d="M52 67 C34 78 19 84 16 78 C12 71 29 54 55 41 C81 28 104 24 108 32 C111 39 97 53 74 66"
        stroke={`url(#orbit-${uid})`}
        strokeWidth="3.2"
        strokeLinecap="round"
        opacity="0.95"
      />

      {/* Orbiting moon */}
      <circle cx="97" cy="29" r="4.2" fill="#92f3ff" />
    </svg>
  );
}

interface CosmoraLogoProps {
  className?: string;
  showWordmark?: boolean;
  size?: "sm" | "md" | "lg";
}

export function CosmoraLogo({
  className,
  showWordmark = true,
  size = "md",
}: CosmoraLogoProps) {
  const markSize =
    size === "lg"
      ? "h-24 w-24 sm:h-28 sm:w-28"
      : size === "sm"
      ? "h-9 w-9 sm:h-10 sm:w-10"
      : "h-10 w-10 sm:h-12 sm:w-12";
  const textSize =
    size === "lg"
      ? "text-2xl sm:text-3xl tracking-[0.42em]"
      : size === "sm"
      ? "text-base sm:text-[17px] tracking-[0.28em]"
      : "text-lg sm:text-xl tracking-[0.3em]";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-2.5 select-none",
        size === "lg" && "flex-col gap-5",
        className
      )}
    >
      <CosmoraMark className={markSize} />
      {showWordmark && (
        <span
          className={cn(
            "font-display font-medium uppercase text-white",
            size === "lg" && "pl-[0.42em]",
            textSize
          )}
        >
          Cosmora
        </span>
      )}
    </span>
  );
}
