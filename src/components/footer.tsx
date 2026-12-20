import { ArrowUpRight, Linkedin } from "lucide-react";
import { CosmoraLogo } from "./cosmora-logo";

const TEAM_MEMBERS = [
  {
    name: "Sakthishwaran",
    linkedin: "https://www.linkedin.com/in/sakthi-w-363128451",
  },
  {
    name: "Thushaar",
    linkedin: null,
  },
  {
    name: "Vishvesh",
    linkedin: null,
  },
] as const;

export function Footer() {
  return (
    <footer className="w-full border-t border-white/[0.08] bg-[oklch(0.03_0.01_255)] px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-10 md:grid-cols-12 md:items-start">
          {/* Brand */}
          <div className="md:col-span-5">
            <CosmoraLogo size="sm" />
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[oklch(0.68_0.025_255)]">
              Turning public space and climate data from NASA, NOAA, ESA, ISRO,
              JAXA, and CNSA into simple visuals and clear explanations.
            </p>
          </div>

          {/* Team Savith */}
          <div className="md:col-span-4">
            <p className="font-data text-[11px] uppercase tracking-[0.18em] text-[oklch(0.80_0.15_215)]">
              Team Savith
            </p>
            <ul className="mt-3 space-y-2.5 text-sm">
              {TEAM_MEMBERS.map((member) => (
                <li key={member.name} className="flex items-center gap-2">
                  {member.linkedin ? (
                    <a
                      href={member.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group inline-flex items-center gap-1.5 text-[oklch(0.90_0.015_255)] transition-colors hover:text-[oklch(0.82_0.15_215)]"
                    >
                      <span>{member.name}</span>
                      <Linkedin
                        className="h-3.5 w-3.5 text-[oklch(0.66_0.03_255)] transition-colors group-hover:text-[oklch(0.82_0.15_215)]"
                        aria-hidden="true"
                      />
                    </a>
                  ) : (
                    <span className="text-[oklch(0.80_0.02_255)]">
                      {member.name}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Links */}
          <div className="md:col-span-3">
            <p className="font-data text-[11px] uppercase tracking-[0.18em] text-[oklch(0.66_0.025_255)]">
              Explore
            </p>
            <nav
              aria-label="Footer navigation"
              className="mt-3 flex flex-col gap-2.5 text-sm text-[oklch(0.76_0.02_255)]"
            >
              <a
                href="#translator"
                className="w-fit transition-colors hover:text-white"
              >
                Translator
              </a>
              <a
                href="#data"
                className="w-fit transition-colors hover:text-white"
              >
                Charts
              </a>
              <a
                href="#timeline"
                className="w-fit transition-colors hover:text-white"
              >
                Timeline
              </a>
              <a
                href="#news"
                className="w-fit transition-colors hover:text-white"
              >
                News
              </a>
            </nav>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-white/[0.08] pt-6 text-xs text-[oklch(0.58_0.025_255)] sm:flex-row sm:items-center">
          <p>
            Built by <span className="text-[oklch(0.84_0.02_255)]">Team Savith</span> · ATLAS Hackathon 2026
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://api.nasa.gov/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 whitespace-nowrap transition-colors hover:text-[oklch(0.82_0.15_215)]"
            >
              NASA APIs
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
            <a
              href="https://www.swpc.noaa.gov/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 whitespace-nowrap transition-colors hover:text-[oklch(0.82_0.15_215)]"
            >
              NOAA SWPC
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
            <a
              href="https://www.linkedin.com/in/sakthi-w-363128451"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 whitespace-nowrap transition-colors hover:text-[oklch(0.82_0.15_215)]"
            >
              LinkedIn
              <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
