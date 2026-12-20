import { NextResponse } from "next/server";
import { FALLBACK_EXPLANATIONS } from "@/lib/data";
import type { ExplanationResponse } from "@/lib/types";

interface ConversationTurn {
  role: "user" | "assistant";
  text: string;
}

interface ExplainRequestBody {
  query?: string;
  url?: string;
  imageBase64?: string;
  imageMimeType?: string;
  imageName?: string;
  sourceTitle?: string;
  sourceAgency?: string;
  sourceSummary?: string;
  sourceImageUrl?: string;
  conversationHistory?: ConversationTurn[];
  language?: string;
}

function pickFallback(body: ExplainRequestBody): ExplanationResponse {
  const combined = `${body.query ?? ""} ${body.url ?? ""} ${body.sourceTitle ?? ""}`.toLowerCase();

  if (
    combined.includes("carina") ||
    combined.includes("webb") ||
    combined.includes("jwst") ||
    combined.includes("nebula")
  ) {
    return {
      ...FALLBACK_EXPLANATIONS.carina,
      query: body.query || body.url || FALLBACK_EXPLANATIONS.carina.query,
      quiz: {
        question: "Why can James Webb see baby stars hidden inside the Carina Nebula's dust?",
        options: [
          "It captures infrared light that passes through thick dust",
          "It uses bright flashes of sound waves",
          "It flies physically inside the nebula",
        ],
        answerIndex: 0,
        explanation:
          "Infrared light has longer wavelengths that pass through space dust much more easily than visible light.",
      },
    };
  }

  if (
    combined.includes("solar") ||
    combined.includes("flare") ||
    combined.includes("noaa") ||
    combined.includes("aurora") ||
    combined.includes("geomagnetic") ||
    combined.includes("swpc")
  ) {
    return {
      ...FALLBACK_EXPLANATIONS.solarFlare,
      query: body.query || body.url || FALLBACK_EXPLANATIONS.solarFlare.query,
      quiz: {
        question: "What causes colorful auroras during a G2 geomagnetic storm?",
        options: [
          "Sunlight bouncing off ocean waves",
          "Charged solar particles hitting Earth's upper atmosphere",
          "Meteor dust burning up over the equator",
        ],
        answerIndex: 1,
        explanation:
          "When solar plasma guided by Earth's magnetic field collides with upper-atmosphere gases, they glow as auroras.",
      },
    };
  }

  if (combined.includes("mars") || combined.includes("red planet")) {
    return {
      ...FALLBACK_EXPLANATIONS.mars,
      query: body.query || FALLBACK_EXPLANATIONS.mars.query,
      quiz: {
        question: "Which chemical gives Mars its rusty orange-red color?",
        options: ["Liquid nitrogen", "Iron oxide (rust)", "Frozen methane"],
        answerIndex: 1,
        explanation:
          "Iron-rich rocks and fine dust on Mars oxidized over billions of years, coating the planet in rust.",
      },
    };
  }

  if (body.imageBase64) {
    return {
      query: body.query || `Explain uploaded image: ${body.imageName ?? "space photo"}`,
      mode: "image",
      groundingLabel: "AI Image Analysis (Demo Fallback)",
      usedFallback: true,
      source: {
        title: body.imageName || "Uploaded Space Observation",
        url: "https://images.nasa.gov/",
        domain: "local-upload",
        agency: "NASA",
        missionId: "IMG-UPLOAD-DEMO",
        date: new Date().toISOString().slice(0, 10),
        excerpt:
          "Add GEMINI_API_KEY in your environment to analyze any uploaded telescope or astronomy photo with live Gemini multimodal reasoning.",
      },
      summary: {
        "grade6-8": {
          headline: "Space photo ready for live AI analysis",
          paragraphs: [
            `We received "${body.imageName || "your space photo"}". Right now Cosmora is running in demo mode without a live Gemini API key, so it shows a sample explanation template.`,
            "Once GEMINI_API_KEY is configured on the server, Cosmora will examine the colors, shapes, planets, or nebula structures inside your uploaded image and explain them clearly.",
          ],
          keyTerms: [
            {
              term: "Infrared vs. Visible",
              definition:
                "Many space telescopes capture invisible light and shift it into colors our eyes can read.",
            },
          ],
        },
        "grade9-10": {
          headline: "Multimodal image pipeline connected (fallback preview)",
          paragraphs: [
            `Your image "${body.imageName || "space observation"}" was encoded and sent to /api/explain cleanly. In production with GEMINI_API_KEY configured, Gemini inspects the image directly and pairs visual features with astrophysical context.`,
            "Astronomers often map narrowband emission lines (like hydrogen-alpha or ionized oxygen) to distinct color channels to separate temperature and composition regions.",
          ],
          keyTerms: [
            {
              term: "Narrowband imaging",
              definition:
                "Filtering light down to specific atomic emission wavelengths to highlight gas clouds and shock fronts.",
            },
          ],
        },
      },
    };
  }

  const targetUrl =
    body.url ||
    (body.query && /^https?:\/\//i.test(body.query.trim())
      ? body.query.trim()
      : "https://science.nasa.gov/");
  let domain = "science.nasa.gov";
  try {
    domain = new URL(targetUrl).hostname.replace(/^www\./, "");
  } catch {
    domain = "science.nasa.gov";
  }

  const topicTitle = body.sourceTitle || body.query || "Space Science Brief";

  return {
    query: body.query || targetUrl,
    mode: body.url ? "url" : "question",
    groundingLabel: "Verified Agency Reference",
    usedFallback: true,
    source: {
      title: topicTitle,
      url: targetUrl,
      domain,
      agency:
        domain.includes("noaa")
          ? "NOAA SWPC"
          : domain.includes("esa")
          ? "ESA"
          : domain.includes("jaxa")
          ? "JAXA"
          : "NASA",
      missionId: "COSMORA-DEMO",
      date: new Date().toISOString().slice(0, 10),
      excerpt:
        body.sourceSummary ||
        "Connected to Cosmora's grounded fallback briefing. Add GEMINI_API_KEY for live real-time explanations tailored to any NASA/NOAA link or question.",
    },
    summary: {
      "grade6-8": {
        headline: `Breaking down: ${topicTitle.slice(0, 70)}`,
        paragraphs: [
          body.sourceSummary
            ? `${body.sourceSummary} Scientists share discoveries like this from public space agencies so anyone can follow along with real missions.`
            : `Great question! Cosmora translates tricky space words from "${topicTitle}" into simple everyday ideas using trusted agency sources like NASA, NOAA, and ESA.`,
          "Add your GEMINI_API_KEY in `.env.local` to unlock live custom explanations for every space question, URL, and uploaded photo.",
        ],
        keyTerms: [
          {
            term: "Space Agency Data",
            definition:
              "Real measurements and images shared openly by public organizations like NASA, NOAA, ESA, and JAXA.",
          },
        ],
      },
      "grade9-10": {
        headline: `Grounded summary: ${topicTitle.slice(0, 70)}`,
        paragraphs: [
          body.sourceSummary
            ? `${body.sourceSummary} This preview is grounded in the linked public agency metadata while running in offline fallback mode.`
            : `Your query "${topicTitle}" is wired to /api/explain and ready for Gemini live inference with verified NASA/NOAA source separation.`,
          "To enable live dynamic responses across arbitrary URLs and questions, set the GEMINI_API_KEY environment variable and restart the Next.js server.",
        ],
        keyTerms: [
          {
            term: "Telemetry",
            definition:
              "Raw measurements collected by spacecraft instruments and transmitted back to ground stations on Earth.",
          },
        ],
      },
    },
  };
}

const LOCAL_FALLBACK_VISUALS = [
  "/images/space_image_set2_1_1200x900.jpg",
  "/images/space_image_2_1200x900.jpg",
  "/images/space_image_3_1200x900.jpg",
  "/images/space_image_set2_2_1200x900.jpg",
  "/images/space_image_set3_1_1200x900.jpg",
];

function pickLocalVisual(query: string): string {
  const q = query.toLowerCase();
  if (q.includes("sun") || q.includes("solar") || q.includes("flare") || q.includes("aurora") || q.includes("star")) {
    return "/images/space_image_2_1200x900.jpg";
  }
  if (q.includes("mars") || q.includes("red planet") || q.includes("rover")) {
    return "/images/space_image_3_1200x900.jpg";
  }
  if (q.includes("galaxy") || q.includes("dark matter") || q.includes("euclid") || q.includes("black hole") || q.includes("universe")) {
    return "/images/space_image_set2_2_1200x900.jpg";
  }
  if (q.includes("jupiter") || q.includes("europa") || q.includes("moon") || q.includes("ice")) {
    return "/images/space_image_set3_1_1200x900.jpg";
  }
  if (q.includes("nebula") || q.includes("webb") || q.includes("carina") || q.includes("jwst")) {
    return "/images/space_image_set2_1_1200x900.jpg";
  }
  const hash = Math.abs(
    Array.from(q).reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7)
  );
  return LOCAL_FALLBACK_VISUALS[hash % LOCAL_FALLBACK_VISUALS.length];
}

const NASA_NOISE_TERMS = [
  "conference",
  "briefing",
  "portrait",
  "team",
  "engineer",
  "director",
  "badge",
  "patch",
  "logo",
  "award",
  "meeting",
  "ceremony",
  "headshot",
  "signing",
  "administrator",
  "interview",
  "press",
  "auditorium",
  "panel",
  "group photo",
  "certificate",
];

async function fetchNasaVisual(rawQuery: string): Promise<string> {
  const cleaned = rawQuery
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\b(explain|what|is|are|the|why|how|does|summarize|about|tell|me|can|you|in|of|a|an|for|on|to|more|it|this|that)\b/gi, " ")
    .replace(/[^a-zA-Z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .filter((w) => w.length > 1)
    .slice(0, 4)
    .join(" ");

  if (!cleaned) {
    return pickLocalVisual(rawQuery);
  }

  const queryTerms = cleaned.toLowerCase().split(" ").filter(Boolean);

  try {
    const res = await fetch(
      `https://images-api.nasa.gov/search?q=${encodeURIComponent(cleaned)}&media_type=image&page_size=12`,
      { signal: AbortSignal.timeout(5000) }
    );
    if (!res.ok) return pickLocalVisual(rawQuery);
    const data = (await res.json()) as {
      collection?: {
        items?: Array<{
          data?: Array<{ title?: string; keywords?: string[]; description?: string }>;
          links?: Array<{ href?: string; rel?: string }>;
        }>;
      };
    };

    const candidates = (data.collection?.items ?? [])
      .map((item) => {
        const href = item.links?.find((l) => l.href && /^https:\/\//i.test(l.href))?.href;
        if (!href) return null;
        const meta = item.data?.[0];
        const title = (meta?.title ?? "").toLowerCase();
        const keywords = (meta?.keywords ?? []).join(" ").toLowerCase();
        const haystack = `${title} ${keywords}`;

        // Skip press conferences, people portraits, patches, and logos
        if (NASA_NOISE_TERMS.some((term) => title.includes(term))) {
          return null;
        }

        let score = 0;
        for (const term of queryTerms) {
          if (title.includes(term)) score += 4;
          else if (keywords.includes(term)) score += 2;
        }
        if (haystack.includes(cleaned.toLowerCase())) score += 5;

        return { href, score };
      })
      .filter((entry): entry is { href: string; score: number } => entry !== null)
      .sort((a, b) => b.score - a.score);

    if (candidates.length > 0 && candidates[0].score > 0) {
      return candidates[0].href;
    }
    if (candidates.length > 0) {
      return candidates[0].href;
    }
  } catch {
    // Graceful local fallback
  }
  return pickLocalVisual(rawQuery);
}

export async function POST(req: Request) {
  let body: ExplainRequestBody;
  try {
    body = (await req.json()) as ExplainRequestBody;
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const queryText = (body.query ?? body.url ?? "").trim();
  if (!queryText && !body.imageBase64) {
    return NextResponse.json(
      { error: "Please enter a question, paste a NASA/NOAA URL, or attach an image." },
      { status: 400 }
    );
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(pickFallback(body));
  }

  try {
    const mode: "question" | "url" | "image" = body.imageBase64
      ? "image"
      : body.url || /^https?:\/\//i.test(queryText)
      ? "url"
      : "question";

    const historyLines = (body.conversationHistory ?? [])
      .slice(-6)
      .map((turn) => `${turn.role === "user" ? "Student" : "Cosmora"}: ${turn.text}`)
      .join("\n");

    const targetLanguage = (body.language ?? "English").trim() || "English";
    const languageInstruction =
      targetLanguage.toLowerCase() === "english"
        ? "Write all summary headlines, paragraphs, keyTerms, and quiz text in clear, natural English."
        : `IMPORTANT: Write ALL student-facing output (groundingLabel, summary.grade6-8 headline/paragraphs/keyTerms, summary.grade9-10 headline/paragraphs/keyTerms, and quiz question/options/explanation) natively in ${targetLanguage} (using its proper native script, natural student-friendly tone). Keep URLs, domain, agency names, missionId, and visualSearchQuery strictly in English.`;

    const systemPrompt = `You are Cosmora, a friendly and scientifically accurate Space Data Explorer for school students (Grades 6-10).
If prior conversation context is provided, resolve pronouns like "it", "they", or "tell me more" from that history and continue naturally.
${languageInstruction}
Return ONLY valid JSON matching this exact shape (no markdown fences):
{
  "groundingLabel": "Verified NASA/NOAA Source" or short agency label,
  "visualSearchQuery": "2-3 exact ENGLISH space nouns for NASA Image Library search (e.g. 'Saturn rings', 'Carina Nebula', 'Mars surface', 'Solar flare', 'Black hole'). Resolve pronouns using conversation history.",
  "source": {
    "title": "string",
    "url": "https://...",
    "domain": "science.nasa.gov",
    "agency": "NASA" | "NOAA" | "NOAA SWPC" | "ESA" | "JAXA" | "SpaceX",
    "missionId": "SHORT-ID",
    "date": "YYYY-MM-DD",
    "excerpt": "1 concise sentence describing the authoritative source context."
  },
  "summary": {
    "grade6-8": {
      "headline": "Short clear headline",
      "paragraphs": ["paragraph 1", "paragraph 2"],
      "keyTerms": [{"term": "word", "definition": "simple definition"}]
    },
    "grade9-10": {
      "headline": "Short clear headline",
      "paragraphs": ["paragraph 1", "paragraph 2"],
      "keyTerms": [{"term": "word", "definition": "clear scientific definition"}]
    }
  },
  "quiz": {
    "question": "One short multiple-choice check question for students",
    "options": ["option A", "option B", "option C"],
    "answerIndex": 0,
    "explanation": "One crisp sentence explaining the right answer."
  }
}
Never invent fake URLs—if unsure, link to the closest official top-level NASA, NOAA SWPC, ESA, or JAXA portal. Do NOT include imageUrl inside source.`;

    const parts: Array<Record<string, unknown>> = [
      {
        text: `${systemPrompt}${
          historyLines ? `\n\nPrior conversation:\n${historyLines}` : ""
        }\n\nCurrent student request (mode=${mode}): ${queryText || "Explain this space image."}${
          body.sourceTitle ? `\nArticle title: ${body.sourceTitle}` : ""
        }${body.sourceSummary ? `\nArticle summary: ${body.sourceSummary}` : ""}`,
      },
    ];

    if (body.imageBase64 && body.imageMimeType) {
      parts.push({
        inlineData: {
          mimeType: body.imageMimeType,
          data: body.imageBase64,
        },
      });
    }

    const models = ["gemini-3.5-flash-lite", "gemini-3.8-flash"];
    let rawText: string | undefined;

    for (const model of models) {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts }],
            generationConfig: {
              temperature: 0.4,
              responseMimeType: "application/json",
            },
          }),
        }
      );

      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        console.error(`[Cosmora /api/explain] ${model} failed (${res.status}):`, errText.slice(0, 300));
        continue;
      }

      const payload = (await res.json()) as {
        candidates?: Array<{
          content?: { parts?: Array<{ text?: string }> };
        }>;
      };
      const candidate = payload.candidates?.[0]?.content?.parts?.[0]?.text;
      if (candidate) {
        rawText = candidate;
        break;
      }
    }

    if (!rawText) {
      return NextResponse.json(pickFallback(body));
    }

    const cleanJson = rawText
      .trim()
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/, "");

    const parsed = JSON.parse(cleanJson) as Omit<
      ExplanationResponse,
      "query" | "mode" | "usedFallback"
    > & { visualSearchQuery?: string };

    // Use trusted source image if provided (e.g. from News/Hero card), otherwise
    // query NASA Image Library with Gemini's exact 2-3 word topic query so follow-ups
    // and questions always get relevant space imagery (never random press photos).
    const trustedCardImage =
      body.sourceImageUrl &&
      (/^https:\/\//i.test(body.sourceImageUrl) ||
        body.sourceImageUrl.startsWith("/"))
        ? body.sourceImageUrl
        : undefined;

    const visualUrl = trustedCardImage
      ? trustedCardImage
      : await fetchNasaVisual(
          parsed.visualSearchQuery || `${body.sourceTitle ?? ""} ${queryText}`
        );

    const result: ExplanationResponse = {
      query: queryText || body.imageName || "Uploaded space photo",
      mode,
      usedFallback: false,
      groundingLabel: parsed.groundingLabel || "Verified Agency Context",
      source: {
        ...parsed.source,
        imageUrl: visualUrl,
      },
      summary: parsed.summary,
      quiz: parsed.quiz,
    };

    return NextResponse.json(result);
  } catch (err) {
    console.error("[Cosmora /api/explain] Unexpected error:", err);
    return NextResponse.json(pickFallback(body));
  }
}
