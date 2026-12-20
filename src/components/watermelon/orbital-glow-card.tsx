"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface OrbitalGlowCardProps extends React.HTMLAttributes<HTMLDivElement> {
  glowColor?: string;
}

/**
 * Watermelon UI-inspired spotlight card: subtle cursor-tracking orbital halo
 * layered behind crisp card content using GPU-friendly radial gradient opacity.
 */
export function OrbitalGlowCard({
  className,
  glowColor = "oklch(0.80 0.15 215 / 0.16)",
  children,
  onMouseMove,
  ...props
}: OrbitalGlowCardProps) {
  const [coords, setCoords] = React.useState<{ x: number; y: number } | null>(
    null
  );

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    onMouseMove?.(e);
  };

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setCoords(null)}
      className={cn("relative overflow-hidden", className)}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: coords ? 1 : 0,
          background: coords
            ? `radial-gradient(420px circle at ${coords.x}px ${coords.y}px, ${glowColor}, transparent 70%)`
            : undefined,
        }}
      />
      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
