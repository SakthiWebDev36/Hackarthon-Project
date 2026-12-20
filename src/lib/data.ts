import type {
  ExplanationResponse,
  SpaceNewsArticle,
  TimelineEvent,
} from "./types";

export const EXAMPLE_PROMPTS = [
  "Explain James Webb's Carina Nebula",
  "Summarize NOAA solar flare alert",
  "Why is Mars red?",
] as const;

export const FALLBACK_EXPLANATIONS: Record<string, ExplanationResponse> = {
  carina: {
    query: "Explain James Webb's Carina Nebula",
    mode: "url",
    groundingLabel: "Verified NASA JWST Data",
    usedFallback: true,
    source: {
      title: "Cosmic Cliffs in the Carina Nebula (NGC 3324)",
      url: "https://science.nasa.gov/mission/webb/carina-nebula/",
      domain: "science.nasa.gov",
      agency: "NASA",
      missionId: "JWST-NIRCAM-2022",
      date: "2022-07-12",
      excerpt:
        "Near-infrared observations reveal previously obscured star-forming regions at the edge of a giant gaseous cavity roughly 7,600 light-years away in the Carina Nebula.",
      imageUrl: "/images/space_image_set2_1_1200x900.jpg",
    },
    summary: {
      "grade6-8": {
        headline: "A giant cosmic nursery where baby stars are born",
        paragraphs: [
          "Those glowing orange peaks aren't solid mountains made of rock—they are towering clouds of gas and dust stretching 7 light-years high. Hot young stars above the ridge shine powerful ultraviolet light that carves the edge, almost like wind shaping sand dunes.",
          "Because the James Webb Space Telescope sees infrared light instead of ordinary visible light, it can peek right through thick cosmic dust and reveal hundreds of hidden baby stars sparkling inside.",
        ],
        keyTerms: [
          {
            term: "Infrared light",
            definition:
              "A type of light our eyes cannot see, felt as heat, that passes easily through thick space dust.",
          },
          {
            term: "Nebula",
            definition:
              "A giant cloud of gas and dust in space where new stars slowly form.",
          },
        ],
      },
      "grade9-10": {
        headline: "Photoionization sculpting NGC 3324's star-forming ridge",
        paragraphs: [
          "Captured by JWST's NIRCam instrument, this edge of NGC 3324 shows intense ultraviolet radiation and stellar winds from massive young stars eroding the surrounding molecular cloud, creating a carved cavity filled with ionized gas.",
          "Infrared wavelengths (0.9 to 4.7 microns) scatter far less than visible light, allowing astronomers to measure protostellar jets, accretion disks, and early star birth that Hubble's optical view could not resolve.",
        ],
        keyTerms: [
          {
            term: "NIRCam",
            definition:
              "Webb's primary Near-Infrared Camera designed to detect light from early stars and dusty nurseries.",
          },
          {
            term: "Protostar",
            definition:
              "A very young star still gathering gas and dust from its parent cloud before nuclear fusion stabilizes.",
          },
        ],
      },
    },
  },
  solarFlare: {
    query: "Summarize NOAA solar flare alert",
    mode: "question",
    groundingLabel: "Verified NOAA SWPC Advisory",
    usedFallback: true,
    source: {
      title: "G2 (Moderate) Geomagnetic Storm Watch — AR3912",
      url: "https://www.swpc.noaa.gov/products/alerts-watches-and-warnings",
      domain: "swpc.noaa.gov",
      agency: "NOAA SWPC",
      missionId: "SWPC-G2-AR3912",
      date: "2026-12-16",
      excerpt:
        "A fast-moving coronal mass ejection associated with an M-class solar flare is forecast to glance Earth's magnetosphere, prompting a G2 Moderate geomagnetic storm watch.",
      imageUrl: "/images/space_image_2_1200x900.jpg",
    },
    summary: {
      "grade6-8": {
        headline: "A big splash of solar energy could spark brighter auroras",
        paragraphs: [
          "Our Sun recently burst out a wave of charged particles called a coronal mass ejection. When that invisible wave brushes past Earth's magnetic shield, it can make the sky glow green, pink, and purple closer to the poles.",
          "This storm is rated G2 (Moderate), which means it is safe for people on the ground. Radio signals and GPS satellites might get a tiny bit fuzzy for a short time while the Sun's energy passes by.",
        ],
        keyTerms: [
          {
            term: "Solar flare",
            definition:
              "A sudden bright flash of energy released from the Sun's surface near magnetic sunspots.",
          },
          {
            term: "Aurora",
            definition:
              "Colorful glowing curtains in the night sky caused by solar particles hitting Earth's upper atmosphere.",
          },
        ],
      },
      "grade9-10": {
        headline: "Moderate G2 geomagnetic storm expected from glancing CME",
        paragraphs: [
          "NOAA's Space Weather Prediction Center issued a G2 watch after active region AR3912 produced an M-class flare paired with a coronal mass ejection. Charged plasma interacting with Earth's magnetosphere can drive geomagnetic indices up to Kp=6.",
          "At G2 levels, high-latitude power grids may observe minor voltage corrections, HF radio propagation can fade temporarily, and satellites in low Earth orbit experience slightly elevated atmospheric drag.",
        ],
        keyTerms: [
          {
            term: "CME (Coronal Mass Ejection)",
            definition:
              "A massive burst of magnetized solar plasma hurled into space from the Sun's outer atmosphere.",
          },
          {
            term: "Kp Index",
            definition:
              "A 0-to-9 scale measuring how strongly Earth's magnetic field is disturbed by solar activity.",
          },
        ],
      },
    },
  },
  mars: {
    query: "Why is Mars red?",
    mode: "question",
    groundingLabel: "Verified NASA Planetary Fact",
    usedFallback: true,
    source: {
      title: "Mars Surface Composition & Iron Oxide Dust",
      url: "https://science.nasa.gov/mars/facts/",
      domain: "science.nasa.gov",
      agency: "NASA",
      missionId: "MARS-ODYSSEY-FE",
      date: "2024-09-08",
      excerpt:
        "Mars owes its reddish appearance to iron-rich minerals in its soil and suspended atmospheric dust that oxidize, effectively rusting across billions of years.",
      imageUrl: "/images/space_image_3_1200x900.jpg",
    },
    summary: {
      "grade6-8": {
        headline: "Mars is covered in tiny flakes of space rust",
        paragraphs: [
          "Just like an old bicycle left out in the rain turns reddish-brown, the rocks and soil on Mars contain lots of iron. Over billions of years, that iron slowly reacted with tiny amounts of oxygen and sunlight to turn into rust.",
          "Strong Martian winds blow that rusty powder into the sky, giving the whole planet its glowing orange-red color even when you spot it from Earth without a telescope.",
        ],
        keyTerms: [
          {
            term: "Iron oxide",
            definition:
              "The scientific name for rust—formed when iron combines with oxygen.",
          },
          {
            term: "Atmosphere",
            definition:
              "The thin blanket of gases surrounding a planet; Mars has one mostly made of carbon dioxide.",
          },
        ],
      },
      "grade9-10": {
        headline: "Oxidized iron minerals dominate the Martian regolith",
        paragraphs: [
          "Spectroscopic data from orbiters and rovers shows that Martian soil and airborne dust are rich in ferric oxide (Fe2O3) and related iron-bearing minerals produced by both ancient water-rock weathering and long-term ultraviolet oxidation.",
          "Because fine dust particles constantly circulate through Mars's thin carbon dioxide atmosphere, they absorb blue wavelengths and scatter longer red-orange wavelengths across both the surface and daytime sky.",
        ],
        keyTerms: [
          {
            term: "Regolith",
            definition:
              "The loose layer of dust, broken rock, and soil sitting on top of solid bedrock.",
          },
          {
            term: "Spectroscopy",
            definition:
              "Studying the wavelengths of light reflected by a surface to determine what chemicals are there.",
          },
        ],
      },
    },
  },
};

export const TIMELINE_EVENTS: TimelineEvent[] = [
  {
    id: "1957-sputnik",
    year: 1957,
    date: "1957-10-04",
    title: "Sputnik 1 Orbits Earth",
    agency: "NASA",
    missionId: "SPUTNIK-01",
    summary:
      "The first artificial satellite reached orbit, transmitting radio pulses and marking the dawn of the Space Age.",
    sourceUrl: "https://nssdc.gsfc.nasa.gov/nmc/spacecraft/display.action?id=1957-001B",
    accent: "cyan",
  },
  {
    id: "1969-apollo11",
    year: 1969,
    date: "1969-07-20",
    title: "Apollo 11 Moon Landing",
    agency: "NASA",
    missionId: "APOLLO-11",
    summary:
      "Neil Armstrong and Buzz Aldrin landed in the Sea of Tranquility, becoming the first humans to walk on the Moon.",
    sourceUrl: "https://www.nasa.gov/mission/apollo-11/",
    accent: "amber",
  },
  {
    id: "1977-voyager",
    year: 1977,
    date: "1977-09-05",
    title: "Voyager 1 Launch",
    agency: "NASA",
    missionId: "VOYAGER-1",
    summary:
      "Launched to tour the outer gas giants, Voyager 1 later became humanity's farthest spacecraft in interstellar space.",
    sourceUrl: "https://science.nasa.gov/mission/voyager/",
    accent: "cyan",
  },
  {
    id: "1990-hubble",
    year: 1990,
    date: "1990-04-24",
    title: "Hubble Space Telescope Deployed",
    agency: "NASA",
    missionId: "HST-1990",
    summary:
      "Placed above Earth's blurry atmosphere, Hubble revolutionized astronomy with deep-field views of distant galaxies.",
    sourceUrl: "https://science.nasa.gov/mission/hubble/",
    accent: "violet",
  },
  {
    id: "2008-phoenix",
    year: 2008,
    date: "2008-05-25",
    title: "Phoenix Lands on Mars Arctic",
    agency: "NASA",
    missionId: "PHX-2008",
    summary:
      "NASA's polar lander dug into Martian permafrost and directly confirmed subsurface water ice near the north pole.",
    sourceUrl: "https://science.nasa.gov/mission/phoenix/",
    accent: "cyan",
  },
  {
    id: "2009-kepler",
    year: 2009,
    date: "2009-03-06",
    title: "Kepler Exoplanet Hunter Launches",
    agency: "NASA",
    missionId: "KEPLER-09",
    summary:
      "Kepler stared at over 150,000 stars to discover thousands of worlds orbiting beyond our solar system.",
    sourceUrl: "https://science.nasa.gov/mission/kepler/",
    accent: "violet",
  },
  {
    id: "2010-sdo",
    year: 2010,
    date: "2010-02-11",
    title: "Solar Dynamics Observatory Launch",
    agency: "NASA",
    missionId: "SDO-2010",
    summary:
      "NASA launched SDO to capture ultra-high-definition solar imagery and track space weather affecting satellites and power grids.",
    sourceUrl: "https://science.nasa.gov/mission/sdo/",
    accent: "amber",
  },
  {
    id: "2010-falcon9",
    year: 2010,
    date: "2010-06-04",
    title: "Falcon 9 Maiden Flight",
    agency: "SpaceX",
    missionId: "F9-001",
    summary:
      "The first Falcon 9 rocket lifted off from Cape Canaveral, launching a new era for commercial cargo delivery to orbit.",
    sourceUrl: "https://www.nasa.gov/commercial-orbital-transportation-services/",
    accent: "cyan",
  },
  {
    id: "2010-hayabusa",
    year: 2010,
    date: "2010-06-13",
    title: "Hayabusa Asteroid Return",
    agency: "JAXA",
    missionId: "MUSES-C",
    summary:
      "Japan's Hayabusa capsule returned the first dust grains collected directly from the surface of asteroid Itokawa.",
    sourceUrl: "https://global.jaxa.jp/projects/sas/hayabusa/",
    accent: "cyan",
  },
  {
    id: "2010-dragon",
    year: 2010,
    date: "2010-12-08",
    title: "Dragon C1 Splashdown",
    agency: "NASA",
    missionId: "COTS-C1",
    summary:
      "Dragon became the first commercial spacecraft to orbit Earth and safely return through the atmosphere to the Pacific.",
    sourceUrl: "https://www.nasa.gov/missions/station/commercial-resupply/",
    accent: "violet",
  },
  {
    id: "2011-curiosity",
    year: 2011,
    date: "2011-11-26",
    title: "Curiosity Rover Launch",
    agency: "NASA",
    missionId: "MSL-2011",
    summary:
      "A car-sized science lab blasted off toward Gale Crater to investigate whether ancient Mars could support microbes.",
    sourceUrl: "https://science.nasa.gov/mission/msl-curiosity/",
    accent: "cyan",
  },
  {
    id: "2012-curiosity-land",
    year: 2012,
    date: "2012-08-06",
    title: "Curiosity Sky-Crane Landing",
    agency: "NASA",
    missionId: "MSL-EDL",
    summary:
      "After seven minutes of terror, the rocket-powered sky crane lowered Curiosity gently onto the Martian floor.",
    sourceUrl: "https://science.nasa.gov/mission/msl-curiosity/",
    accent: "amber",
  },
  {
    id: "2014-rosetta",
    year: 2014,
    date: "2014-11-12",
    title: "Philae Lands on Comet 67P",
    agency: "ESA",
    missionId: "ROSETTA-67P",
    summary:
      "ESA's Rosetta mission achieved the first soft landing on a comet nucleus, studying icy ingredients from the early solar system.",
    sourceUrl: "https://www.esa.int/Science_Exploration/Space_Science/Rosetta",
    accent: "violet",
  },
  {
    id: "2015-pluto",
    year: 2015,
    date: "2015-07-14",
    title: "New Horizons Pluto Flyby",
    agency: "NASA",
    missionId: "NH-PLUTO",
    summary:
      "After a 9-year journey, New Horizons revealed nitrogen-ice plains and towering water-ice mountains on Pluto.",
    sourceUrl: "https://science.nasa.gov/mission/new-horizons/",
    accent: "cyan",
  },
  {
    id: "2021-jwst",
    year: 2021,
    date: "2021-12-25",
    title: "James Webb Telescope Launch",
    agency: "NASA",
    missionId: "JWST-2021",
    summary:
      "Launched aboard Ariane 5, Webb unfolded its 6.5-meter gold-coated mirror to peer back over 13 billion years.",
    sourceUrl: "https://science.nasa.gov/mission/webb/",
    accent: "amber",
  },
  {
    id: "2022-dart",
    year: 2022,
    date: "2022-09-26",
    title: "DART Asteroid Deflection Test",
    agency: "NASA",
    missionId: "DART-01",
    summary:
      "NASA intentionally impacted asteroid moonlet Dimorphos, successfully shortening its orbit in humanity's first planetary defense test.",
    sourceUrl: "https://science.nasa.gov/mission/dart/",
    accent: "cyan",
  },
  {
    id: "2024-europa",
    year: 2024,
    date: "2024-10-14",
    title: "Europa Clipper Launch",
    agency: "NASA",
    missionId: "EUROPA-CLIP",
    summary:
      "Set out for Jupiter's icy moon Europa to investigate a vast hidden ocean beneath its frozen crust.",
    sourceUrl: "https://science.nasa.gov/mission/europa-clipper/",
    accent: "cyan",
  },
  {
    id: "2025-euclid",
    year: 2025,
    date: "2025-03-19",
    title: "Euclid Quick Data Release 1",
    agency: "ESA",
    missionId: "EUCLID-Q1",
    summary:
      "ESA's Euclid mission released sweeping deep-field views mapping millions of galaxies to probe dark matter and dark energy.",
    sourceUrl: "https://www.esa.int/Science_Exploration/Space_Science/Euclid",
    accent: "violet",
  },
  {
    id: "2026-artemis",
    year: 2026,
    date: "2026-04-06",
    title: "Artemis Lunar Exploration Push",
    agency: "NASA",
    missionId: "ARTEMIS-II",
    summary:
      "Next-generation crewed deep-space testing continues preparing astronauts for sustained operations around the Moon.",
    sourceUrl: "https://www.nasa.gov/humans-in-space/artemis/",
    accent: "cyan",
  },
];

export const FALLBACK_NEWS: SpaceNewsArticle[] = [
  {
    id: "news-europa-radar",
    title: "Europa Clipper Calibrates Ice-Penetrating Radar En Route to Jupiter",
    url: "https://science.nasa.gov/mission/europa-clipper/",
    imageUrl: "/images/space_image_set3_1_1200x900.jpg",
    newsSite: "NASA",
    agency: "NASA",
    publishedAt: "2026-12-18T14:00:00Z",
    summary:
      "Engineers verified the spacecraft's long radar antennas to prepare for scanning liquid water pockets hidden beneath Europa's frozen shell.",
    accent: "cyan",
  },
  {
    id: "news-noaa-g2",
    title: "G2 Geomagnetic Storm Watch Issued After Solar Flare Activity",
    url: "https://www.swpc.noaa.gov/products/alerts-watches-and-warnings",
    imageUrl: "/images/space_image_2_1200x900.jpg",
    newsSite: "NOAA SWPC",
    agency: "NOAA SWPC",
    publishedAt: "2026-12-16T09:30:00Z",
    summary:
      "Forecasters expect brighter aurora displays across northern skies as a fast-moving wave of solar particles glances Earth's magnetic field.",
    accent: "amber",
  },
  {
    id: "news-euclid-map",
    title: "Euclid Releases Deep-Field Mosaic of Millions of Distant Galaxies",
    url: "https://www.esa.int/Science_Exploration/Space_Science/Euclid",
    imageUrl: "/images/space_image_set2_2_1200x900.jpg",
    newsSite: "ESA",
    agency: "ESA",
    publishedAt: "2026-12-14T11:15:00Z",
    summary:
      "The European Space Agency's dark-universe telescope revealed sweeping gravitational lensing arcs that help map invisible dark matter.",
    accent: "violet",
  },
];

export function getTimelineForYear(year: number): {
  events: TimelineEvent[];
  exactYearMatch: boolean;
} {
  const exact = TIMELINE_EVENTS.filter((event) => event.year === year);
  if (exact.length > 0) {
    return { events: exact, exactYearMatch: true };
  }

  const nearest = [...TIMELINE_EVENTS]
    .sort((a, b) => Math.abs(a.year - year) - Math.abs(b.year - year))
    .slice(0, 4)
    .sort((a, b) => a.date.localeCompare(b.date));

  return { events: nearest, exactYearMatch: false };
}
