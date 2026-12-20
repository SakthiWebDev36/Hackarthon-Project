"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowUp,
  Check,
  Copy,
  ExternalLink,
  Globe,
  HelpCircle,
  ImagePlus,
  Loader2,
  Mic,
  MicOff,
  Paperclip,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
  Volume2,
  X,
} from "lucide-react";
import { EXAMPLE_PROMPTS } from "@/lib/data";
import type {
  ExplanationResponse,
  ReadingLevel,
  SpaceNewsArticle,
} from "@/lib/types";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { CosmoraMark } from "./cosmora-logo";
import { OrbitalGlowCard } from "./watermelon/orbital-glow-card";
import { LiveSpaceTicker } from "./watermelon/live-space-ticker";
import { cn } from "@/lib/utils";

const CHAT_COOKIE_SID = "cosmora_chat_sid";
const CHAT_COOKIE_META = "cosmora_chat_meta";
const CHAT_COOKIE_LANG = "cosmora_lang";
const CHAT_STORAGE_PREFIX = "cosmora_chat_thread_";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days

const CHAT_LANGUAGES = [
  { code: "English", label: "EN", name: "English", locale: "en-US" },
  { code: "Tamil", label: "TA", name: "தமிழ் (Tamil)", locale: "ta-IN" },
  { code: "Hindi", label: "HI", name: "हिन्दी (Hindi)", locale: "hi-IN" },
  { code: "Telugu", label: "TE", name: "తెలుగు (Telugu)", locale: "te-IN" },
  { code: "Kannada", label: "KN", name: "ಕನ್ನಡ (Kannada)", locale: "kn-IN" },
  { code: "Malayalam", label: "ML", name: "മലയാളം (Malayalam)", locale: "ml-IN" },
  { code: "Bengali", label: "BN", name: "বাংলা (Bengali)", locale: "bn-IN" },
  { code: "Marathi", label: "MR", name: "मराठी (Marathi)", locale: "mr-IN" },
  { code: "Gujarati", label: "GU", name: "ગુજરાતી (Gujarati)", locale: "gu-IN" },
  { code: "Punjabi", label: "PA", name: "ਪੰਜਾਬੀ (Punjabi)", locale: "pa-IN" },
  { code: "Spanish", label: "ES", name: "Español", locale: "es-ES" },
  { code: "French", label: "FR", name: "Français", locale: "fr-FR" },
  { code: "Arabic", label: "AR", name: "العربية", locale: "ar-SA" },
  { code: "Chinese", label: "ZH", name: "中文", locale: "zh-CN" },
  { code: "Japanese", label: "JA", name: "日本語", locale: "ja-JP" },
] as const;

function readCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=").slice(1).join("=")) : null;
}

function writeCookie(name: string, value: string, maxAge = COOKIE_MAX_AGE) {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

function deleteCookie(name: string) {
  if (typeof document === "undefined") return;
  document.cookie = `${name}=; path=/; max-age=0; SameSite=Lax`;
}

interface PendingRequestPayload {
  query: string;
  url?: string;
  imageBase64?: string;
  imageMimeType?: string;
  imageName?: string;
  imagePreviewUrl?: string;
  sourceTitle?: string;
  sourceAgency?: string;
  sourceSummary?: string;
  sourceImageUrl?: string;
}

interface ChatTurn {
  id: string;
  question: string;
  imagePreviewUrl?: string;
  imageName?: string;
  payload: PendingRequestPayload;
  status: "fetching" | "translating" | "ready" | "error";
  response?: ExplanationResponse;
  errorMsg?: string;
  readingLevel: ReadingLevel;
  showQuiz: boolean;
  selectedQuizOption: number | null;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpaceTranslatorProps {
  externalArticle?: SpaceNewsArticle | null;
  onClearExternalArticle?: () => void;
}

export function SpaceTranslator({
  externalArticle,
  onClearExternalArticle,
}: SpaceTranslatorProps) {
  const [input, setInput] = React.useState("");
  const [turns, setTurns] = React.useState<ChatTurn[]>([]);
  const [isBusy, setIsBusy] = React.useState(false);
  const [language, setLanguage] = React.useState<string>("English");

  const [copiedId, setCopiedId] = React.useState<string | null>(null);
  const [speakingId, setSpeakingId] = React.useState<string | null>(null);
  const [listening, setListening] = React.useState(false);
  const [inlineError, setInlineError] = React.useState<string | null>(null);

  const [attachedImage, setAttachedImage] = React.useState<{
    name: string;
    mimeType: string;
    base64: string;
    previewUrl: string;
  } | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const recognitionRef = React.useRef<SpeechRecognitionInstance | null>(null);
  const threadEndRef = React.useRef<HTMLDivElement>(null);
  const sessionIdRef = React.useRef<string>("");
  const turnsRef = React.useRef<ChatTurn[]>([]);
  const hydratedRef = React.useRef(false);

  // Keep turnsRef synced for building follow-up conversationHistory cleanly
  React.useEffect(() => {
    turnsRef.current = turns;
  }, [turns]);

  // Restore conversation using persistent cookie session ID on mount
  React.useEffect(() => {
    try {
      let sid = readCookie(CHAT_COOKIE_SID);
      if (!sid) {
        sid = `sid-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
        writeCookie(CHAT_COOKIE_SID, sid);
      }
      sessionIdRef.current = sid;

      const savedLang = readCookie(CHAT_COOKIE_LANG);
      if (savedLang && CHAT_LANGUAGES.some((l) => l.code === savedLang)) {
        setLanguage(savedLang);
      }

      const saved = window.localStorage.getItem(`${CHAT_STORAGE_PREFIX}${sid}`);
      if (saved) {
        const parsed = JSON.parse(saved) as ChatTurn[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setTurns(parsed);
        }
      }
    } catch {
      // ignore storage/cookie access errors
    } finally {
      hydratedRef.current = true;
    }
  }, []);

  // Save conversation metadata to cookie + full thread (without large base64) to localStorage
  React.useEffect(() => {
    if (!hydratedRef.current) return;
    const sid = sessionIdRef.current;
    if (!sid) return;

    try {
      const serializable = turns
        .filter((t) => t.status === "ready" || t.status === "error")
        .slice(-12)
        .map((t) => ({
          ...t,
          imagePreviewUrl: undefined,
          payload: {
            query: t.payload.query,
            url: t.payload.url,
            sourceTitle: t.payload.sourceTitle,
            sourceAgency: t.payload.sourceAgency,
            sourceSummary: t.payload.sourceSummary,
            sourceImageUrl: t.payload.sourceImageUrl,
          },
        }));

      if (serializable.length > 0) {
        window.localStorage.setItem(
          `${CHAT_STORAGE_PREFIX}${sid}`,
          JSON.stringify(serializable)
        );
        writeCookie(
          CHAT_COOKIE_META,
          JSON.stringify({
            count: serializable.length,
            lastQuery: serializable[serializable.length - 1].question.slice(0, 80),
          })
        );
      } else {
        window.localStorage.removeItem(`${CHAT_STORAGE_PREFIX}${sid}`);
        deleteCookie(CHAT_COOKIE_META);
      }
    } catch {
      // ignore quota errors
    }
  }, [turns]);

  // Stop speech synthesis on unmount
  React.useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      recognitionRef.current?.stop();
    };
  }, []);

  // Scroll latest turn into view when conversation grows
  React.useEffect(() => {
    if (turns.length === 0) return;
    threadEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [turns.length, isBusy]);

  const updateTurn = React.useCallback(
    (id: string, updater: (turn: ChatTurn) => ChatTurn) => {
      setTurns((prev) => prev.map((t) => (t.id === id ? updater(t) : t)));
    },
    []
  );

  const sendTurn = React.useCallback(
    async (payload: PendingRequestPayload, retryTurnId?: string) => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        setSpeakingId(null);
      }

      setInlineError(null);
      // Immediately clear the input box so it is empty and ready for the next question
      setInput("");
      setAttachedImage(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }

      const turnId = retryTurnId ?? `turn-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      if (retryTurnId) {
        updateTurn(retryTurnId, (t) => ({
          ...t,
          status: "fetching",
          errorMsg: undefined,
        }));
      } else {
        const newTurn: ChatTurn = {
          id: turnId,
          question: payload.query,
          imagePreviewUrl: payload.imagePreviewUrl,
          imageName: payload.imageName,
          payload,
          status: "fetching",
          readingLevel: "grade6-8",
          showQuiz: false,
          selectedQuizOption: null,
        };
        setTurns((prev) => [...prev, newTurn]);
      }

      setIsBusy(true);

      const stepTimer = window.setTimeout(() => {
        updateTurn(turnId, (t) =>
          t.status === "fetching" ? { ...t, status: "translating" } : t
        );
      }, 340);

      try {
        const { imagePreviewUrl: _omit, ...apiBody } = payload;
        void _omit;

        // Send prior conversation turns so Gemini remembers the thread on follow-ups
        const conversationHistory = turnsRef.current
          .filter((t) => t.id !== turnId && t.status === "ready" && t.response)
          .slice(-6)
          .flatMap((t) => {
            const summary = t.response!.summary[t.readingLevel];
            return [
              { role: "user" as const, text: t.question },
              {
                role: "assistant" as const,
                text: `${summary.headline}. ${summary.paragraphs[0] ?? ""}`,
              },
            ];
          });

        const res = await fetch("/api/explain", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...apiBody, conversationHistory, language }),
        });

        window.clearTimeout(stepTimer);

        if (!res.ok) {
          const err = (await res.json().catch(() => ({}))) as { error?: string };
          throw new Error(err.error || "Could not reach Cosmora translator.");
        }

        const data = (await res.json()) as ExplanationResponse;
        updateTurn(turnId, (t) => ({
          ...t,
          status: "ready",
          response: data,
          errorMsg: undefined,
        }));
      } catch (error) {
        window.clearTimeout(stepTimer);
        updateTurn(turnId, (t) => ({
          ...t,
          status: "error",
          errorMsg:
            error instanceof Error
              ? error.message
              : "Something went wrong while translating. Please try again.",
        }));
      } finally {
        setIsBusy(false);
      }
    },
    [updateTurn, language]
  );

  // Triggered from Space News or Global Timeline "Simplify with AI" / "Explain with AI"
  React.useEffect(() => {
    if (!externalArticle) return;
    void sendTurn({
      query: externalArticle.title,
      url: externalArticle.url,
      sourceTitle: externalArticle.title,
      sourceAgency: externalArticle.agency,
      sourceSummary: externalArticle.summary,
      sourceImageUrl: externalArticle.imageUrl,
    });
    onClearExternalArticle?.();
  }, [externalArticle, onClearExternalArticle, sendTurn]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setInlineError("Please choose an image file (JPG, PNG, or WebP).");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || "");
      const base64 = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
      setAttachedImage({
        name: file.name,
        mimeType: file.type,
        base64,
        previewUrl: dataUrl,
      });
      setInlineError(null);
    };
    reader.readAsDataURL(file);
  };

  const handleVoiceToggle = () => {
    if (typeof window === "undefined") return;
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

    if (!SpeechRec) {
      setInlineError("Voice input is supported in Chrome, Edge, and Safari.");
      return;
    }

    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const activeLocale =
      CHAT_LANGUAGES.find((l) => l.code === language)?.locale ?? "en-US";
    const recognition = new SpeechRec();
    recognition.lang = activeLocale;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) {
        void sendTurn({ query: transcript });
      }
      setListening(false);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    setListening(true);
    recognition.start();
  };

  const handleSpeakToggle = (turn: ChatTurn) => {
    if (
      typeof window === "undefined" ||
      !("speechSynthesis" in window) ||
      !turn.response
    ) {
      return;
    }

    if (speakingId === turn.id) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();
    const summary = turn.response.summary[turn.readingLevel];
    const activeLocale =
      CHAT_LANGUAGES.find((l) => l.code === language)?.locale ?? "en-US";
    const utterance = new SpeechSynthesisUtterance(
      `${summary.headline}. ${summary.paragraphs.join(" ")}`
    );
    utterance.lang = activeLocale;
    utterance.rate = 0.96;
    utterance.onend = () => setSpeakingId(null);
    utterance.onerror = () => setSpeakingId(null);
    setSpeakingId(turn.id);
    window.speechSynthesis.speak(utterance);
  };

  const handleCopySummary = async (turn: ChatTurn) => {
    if (!turn.response) return;
    const summary = turn.response.summary[turn.readingLevel];
    const text = `Q: ${turn.question}\n\n${summary.headline}\n\n${summary.paragraphs.join("\n\n")}\n\nSource: ${turn.response.source.url}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(turn.id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed && !attachedImage) return;

    const isUrl = /^https?:\/\//i.test(trimmed);
    void sendTurn({
      query: trimmed || `Explain this space photo: ${attachedImage?.name ?? ""}`,
      url: isUrl ? trimmed : undefined,
      imageBase64: attachedImage?.base64,
      imageMimeType: attachedImage?.mimeType,
      imageName: attachedImage?.name,
      imagePreviewUrl: attachedImage?.previewUrl,
    });
  };

  const handleChipClick = (prompt: string) => {
    void sendTurn({ query: prompt });
  };

  const handleNewChat = () => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      setSpeakingId(null);
    }
    try {
      const oldSid = sessionIdRef.current;
      if (oldSid) {
        window.localStorage.removeItem(`${CHAT_STORAGE_PREFIX}${oldSid}`);
      }
      const nextSid = `sid-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      sessionIdRef.current = nextSid;
      writeCookie(CHAT_COOKIE_SID, nextSid);
      deleteCookie(CHAT_COOKIE_META);
    } catch {
      // ignore storage errors
    }
    setTurns([]);
    setInput("");
    setAttachedImage(null);
    setInlineError(null);
  };

  const hasTurns = turns.length > 0;

  return (
    <section
      id="translator"
      aria-labelledby="translator-heading"
      className="relative flex min-h-[96svh] w-full flex-col justify-center overflow-x-clip px-4 pt-36 pb-28 sm:px-6 sm:pt-44 sm:pb-32 lg:px-8"
    >
      {/* Ambient orbital cyan halo behind the AI Command Console */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[780px] max-w-[140vw] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-3xl"
        style={{
          background:
            "radial-gradient(ellipse at center, oklch(0.80 0.15 215 / 0.24) 0%, oklch(0.64 0.21 295 / 0.10) 45%, transparent 72%)",
        }}
      />

      <motion.div
        initial={{ opacity: 0, y: 40 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto flex w-full max-w-5xl flex-col"
      >
        {/* Live global space telemetry strip (editorial, no pills) */}
        <LiveSpaceTicker />

        {/* Heading — minimal & human-crafted */}
        <motion.div
          layout
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            "text-center transition-all",
            hasTurns ? "mb-6" : "mb-10"
          )}
        >
          {!hasTurns && (
            <p className="font-data mb-4 inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[oklch(0.80_0.15_215)]">
              <CosmoraMark className="h-4 w-4" glow={false} />
              <span>AI Space Translator</span>
            </p>
          )}

          <div className="flex flex-wrap items-center justify-center gap-4">
            <h1
              id="translator-heading"
              className={cn(
                "heading-gradient font-display font-medium tracking-tight pb-0.5",
                hasTurns
                  ? "text-xl sm:text-2xl"
                  : "text-3xl sm:text-5xl leading-[1.08]"
              )}
            >
              Ask Cosmora anything about space
            </h1>

            {hasTurns && (
              <button
                type="button"
                onClick={handleNewChat}
                className="inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap border-b border-white/20 pb-0.5 text-xs font-medium text-[oklch(0.76_0.025_255)] transition-colors hover:border-[oklch(0.80_0.15_215)] hover:text-white"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                New chat
              </button>
            )}
          </div>

          {!hasTurns && (
            <p className="mx-auto mt-3.5 max-w-xl text-sm sm:text-base text-[oklch(0.73_0.025_255)]">
              Type or speak a question, paste any NASA/NOAA/ESA link, or attach a telescope photo for a simple explanation with a quick quiz.
            </p>
          )}
        </motion.div>

        {/* Conversation Thread — Question on top, Answer below */}
        {hasTurns && (
          <div
            aria-label="Conversation"
            className="mb-6 flex flex-col gap-7"
          >
            <AnimatePresence initial={false}>
              {turns.map((turn) => {
                const activeSummary = turn.response?.summary[turn.readingLevel];

                return (
                  <motion.div
                    key={turn.id}
                    layout
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
                    className="flex flex-col gap-3.5"
                  >
                    {/* User Question Bubble on TOP (right-aligned) */}
                    <div className="flex justify-end">
                      <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl rounded-br-md border border-[oklch(0.80_0.15_215/0.32)] bg-[oklch(0.18_0.045_235)] px-4 py-3 text-sm sm:text-[15px] text-white shadow-sm">
                        {turn.imagePreviewUrl && (
                          <div className="mb-2 overflow-hidden rounded-xl border border-white/10">
                            <img
                              src={turn.imagePreviewUrl}
                              alt={turn.imageName || "Attached space photo"}
                              className="max-h-40 w-full object-cover"
                            />
                          </div>
                        )}
                        <p className="break-words leading-relaxed">
                          {turn.question}
                        </p>
                      </div>
                    </div>

                    {/* Cosmora Assistant Response directly BELOW the question */}
                    {(turn.status === "fetching" ||
                      turn.status === "translating") && (
                      <div
                        className="cosmora-card-glow rounded-2xl p-5 sm:p-6"
                        aria-live="polite"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 text-sm font-medium text-[oklch(0.86_0.14_215)]">
                            <Sparkles
                              className="h-4 w-4 shrink-0"
                              aria-hidden="true"
                            />
                            <span>
                              {turn.status === "fetching"
                                ? "Fetching source..."
                                : "Simplifying the science..."}
                            </span>
                          </div>
                          <span className="font-data text-[11px] uppercase tracking-wider text-[oklch(0.65_0.03_255)]">
                            {turn.status === "fetching"
                              ? "Step 1 / 2"
                              : "Step 2 / 2"}
                          </span>
                        </div>

                        <div className="mt-4 h-1 w-full overflow-hidden rounded-full bg-white/5">
                          <motion.div
                            className="h-full rounded-full bg-[oklch(0.80_0.15_215)]"
                            initial={{ scaleX: 0.15, originX: 0 }}
                            animate={{
                              scaleX: turn.status === "fetching" ? 0.5 : 0.88,
                            }}
                            transition={{
                              duration: 0.32,
                              ease: [0.22, 1, 0.36, 1],
                            }}
                          />
                        </div>

                        <div className="mt-5 space-y-2.5">
                          <div className="h-3.5 w-3/4 rounded-md bg-white/[0.06]" />
                          <div className="h-3.5 w-full rounded-md bg-white/[0.04]" />
                          <div className="h-3.5 w-5/6 rounded-md bg-white/[0.04]" />
                        </div>
                      </div>
                    )}

                    {turn.status === "error" && (
                      <div
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-red-400/25 bg-[oklch(0.14_0.03_20)] p-5"
                        role="alert"
                      >
                        <div className="flex items-start gap-3">
                          <AlertCircle
                            className="mt-0.5 h-5 w-5 shrink-0 text-red-300"
                            aria-hidden="true"
                          />
                          <div>
                            <p className="text-sm font-medium text-white">
                              Couldn&apos;t complete that answer
                            </p>
                            <p className="mt-1 text-xs sm:text-sm text-[oklch(0.76_0.02_255)]">
                              {turn.errorMsg}
                            </p>
                          </div>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => void sendTurn(turn.payload, turn.id)}
                          className="shrink-0"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                          Retry
                        </Button>
                      </div>
                    )}

                    {turn.status === "ready" &&
                      turn.response &&
                      activeSummary && (
                        <OrbitalGlowCard
                          glowColor="oklch(0.80 0.15 215 / 0.18)"
                          className="cosmora-card-glow flex flex-col overflow-hidden rounded-3xl"
                        >
                          {/* Full-width NASA / Agency Visual Banner */}
                          {turn.response.source.imageUrl && (
                            <div className="relative aspect-[16/9] max-h-[380px] w-full overflow-hidden bg-black">
                              <img
                                src={turn.response.source.imageUrl}
                                alt={turn.response.source.title}
                                className="h-full w-full object-cover"
                              />
                              <div
                                aria-hidden="true"
                                className="absolute inset-0 bg-gradient-to-t from-[oklch(0.13_0.025_255)] via-[oklch(0.08_0.02_255/0.35)] to-transparent"
                              />

                              {/* Floating top metadata (plain editorial, no pills) */}
                              <div className="absolute inset-x-0 top-0 flex flex-wrap items-center justify-between gap-2 p-4 sm:p-5">
                                <span className="font-data inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-[oklch(0.92_0.02_255)] drop-shadow">
                                  <ShieldCheck
                                    className="h-3.5 w-3.5 text-[oklch(0.80_0.15_215)]"
                                    aria-hidden="true"
                                  />
                                  {turn.response.source.agency} · Verified
                                </span>

                                <span className="font-data text-[11px] uppercase tracking-[0.12em] text-[oklch(0.86_0.02_255)] drop-shadow">
                                  {turn.response.source.missionId} ·{" "}
                                  {turn.response.source.date}
                                </span>
                              </div>

                              {/* Bottom title overlay on visual */}
                              <div className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-5 sm:p-6">
                                <p className="font-data text-[11px] uppercase tracking-[0.16em] text-[oklch(0.80_0.15_215)]">
                                  {turn.response.groundingLabel}
                                </p>
                                <h2 className="heading-gradient font-display text-xl sm:text-3xl font-semibold leading-tight tracking-tight pb-0.5">
                                  {activeSummary.headline}
                                </h2>
                              </div>
                            </div>
                          )}

                          {/* Main Highlighted Output Body */}
                          <div className="flex flex-col p-5 sm:p-8">
                            {/* Header row if no image banner + reading-level toggle */}
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div className="flex flex-wrap items-center gap-2">
                                <Badge variant="violet">
                                  <Sparkles
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                  Simple Explanation
                                </Badge>
                                <a
                                  href={turn.response.source.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex min-h-[32px] items-center gap-1 whitespace-nowrap border-b border-[oklch(0.80_0.14_215/0.35)] pb-0.5 text-xs font-medium text-[oklch(0.82_0.14_215)] transition-colors hover:border-white hover:text-white"
                                >
                                  <span>{turn.response.source.domain}</span>
                                  <ExternalLink
                                    className="h-3 w-3"
                                    aria-hidden="true"
                                  />
                                </a>
                              </div>
                            </div>

                            {!turn.response.source.imageUrl && (
                              <h2 className="heading-gradient mt-4 font-display text-xl sm:text-3xl font-semibold leading-tight pb-0.5">
                                {activeSummary.headline}
                              </h2>
                            )}

                            {/* Big, clear explanation copy */}
                            <div className="mt-5 space-y-4 text-[15px] sm:text-[17px] leading-relaxed text-[oklch(0.92_0.01_255)]">
                              {activeSummary.paragraphs.map((paragraph, idx) => (
                                <p key={idx}>{paragraph}</p>
                              ))}
                            </div>

                            {/* Source excerpt callout */}
                            <div className="mt-5 flex flex-col gap-1 rounded-2xl border border-[oklch(0.80_0.14_215/0.14)] bg-black/35 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                              <div className="min-w-0">
                                <p className="font-data text-[11px] uppercase tracking-wider text-[oklch(0.68_0.03_255)]">
                                  Source Reference · {turn.response.source.title}
                                </p>
                                <p className="mt-0.5 text-xs sm:text-sm text-[oklch(0.76_0.02_255)]">
                                  {turn.response.source.excerpt}
                                </p>
                              </div>
                              <a
                                href={turn.response.source.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-2 inline-flex min-h-[36px] shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-medium text-[oklch(0.80_0.15_215)] transition-colors hover:text-[oklch(0.88_0.14_215)] sm:mt-0"
                              >
                                Read Original
                                <ExternalLink
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                              </a>
                            </div>

                            {/* Key Terms Grid */}
                            {activeSummary.keyTerms.length > 0 && (
                              <div className="mt-5 grid gap-3 sm:grid-cols-2">
                                {activeSummary.keyTerms.map((item) => (
                                  <div
                                    key={item.term}
                                    className="rounded-2xl border border-[oklch(0.80_0.14_215/0.16)] bg-[oklch(0.09_0.02_255/0.8)] p-4"
                                  >
                                    <p className="font-data text-xs font-semibold text-[oklch(0.80_0.15_215)]">
                                      {item.term}
                                    </p>
                                    <p className="mt-1 text-sm leading-snug text-[oklch(0.80_0.02_255)]">
                                      {item.definition}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Interactive Quiz Me mini-check */}
                            {turn.response.quiz && turn.showQuiz && (
                              <motion.div
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="mt-5 rounded-2xl border border-[oklch(0.80_0.15_215/0.28)] bg-black/50 p-4 sm:p-5"
                              >
                                <p className="text-sm font-semibold text-white">
                                  {turn.response.quiz.question}
                                </p>
                                <div className="mt-3 grid gap-2">
                                  {turn.response.quiz.options.map(
                                    (opt, idx) => {
                                      const answered =
                                        turn.selectedQuizOption !== null;
                                      const isCorrect =
                                        idx === turn.response!.quiz!.answerIndex;
                                      const isPicked =
                                        idx === turn.selectedQuizOption;
                                      return (
                                        <button
                                          key={opt}
                                          type="button"
                                          onClick={() =>
                                            updateTurn(turn.id, (t) => ({
                                              ...t,
                                              selectedQuizOption: idx,
                                            }))
                                          }
                                          className={cn(
                                            "rounded-xl border px-3.5 py-2.5 text-left text-sm transition-colors",
                                            !answered &&
                                              "border-white/10 bg-white/[0.03] text-[oklch(0.86_0.02_255)] hover:border-[oklch(0.80_0.15_215/0.45)]",
                                            answered &&
                                              isCorrect &&
                                              "border-emerald-400/50 bg-emerald-500/15 text-emerald-200",
                                            answered &&
                                              isPicked &&
                                              !isCorrect &&
                                              "border-red-400/50 bg-red-500/15 text-red-200",
                                            answered &&
                                              !isPicked &&
                                              !isCorrect &&
                                              "border-white/5 bg-white/[0.02] text-[oklch(0.55_0.02_255)]"
                                          )}
                                        >
                                          {opt}
                                        </button>
                                      );
                                    }
                                  )}
                                </div>
                                {turn.selectedQuizOption !== null && (
                                  <p className="mt-3 text-sm text-[oklch(0.84_0.03_255)]">
                                    {turn.selectedQuizOption ===
                                    turn.response.quiz.answerIndex
                                      ? "Spot on! "
                                      : "Good try — "}
                                    {turn.response.quiz.explanation}
                                  </p>
                                )}
                              </motion.div>
                            )}

                            {/* Action footer: Listen / Copy / Quiz Me */}
                            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[oklch(0.80_0.14_215/0.14)] pt-4">
                              <span className="font-data text-xs text-[oklch(0.66_0.03_255)]">
                                Ready ·{" "}
                                {turn.response.usedFallback
                                  ? "Grounded demo mode"
                                  : "Live Gemini synthesis"}
                              </span>

                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleSpeakToggle(turn)}
                                  className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/12 bg-white/[0.04] px-3 text-xs font-medium text-[oklch(0.86_0.02_255)] transition-colors hover:border-[oklch(0.80_0.15_215/0.4)] hover:text-white"
                                >
                                  {speakingId === turn.id ? (
                                    <Square className="h-3 w-3 text-[oklch(0.80_0.15_215)]" />
                                  ) : (
                                    <Volume2 className="h-3.5 w-3.5" />
                                  )}
                                  {speakingId === turn.id ? "Stop" : "Listen"}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => void handleCopySummary(turn)}
                                  className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-white/12 bg-white/[0.04] px-3 text-xs font-medium text-[oklch(0.86_0.02_255)] transition-colors hover:border-[oklch(0.80_0.15_215/0.4)] hover:text-white"
                                >
                                  {copiedId === turn.id ? (
                                    <Check className="h-3.5 w-3.5 text-emerald-300" />
                                  ) : (
                                    <Copy className="h-3.5 w-3.5" />
                                  )}
                                  {copiedId === turn.id ? "Copied" : "Copy"}
                                </button>

                                {turn.response.quiz && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateTurn(turn.id, (t) => ({
                                        ...t,
                                        showQuiz: !t.showQuiz,
                                      }))
                                    }
                                    className={cn(
                                      "inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-lg border px-3.5 text-xs font-semibold transition-colors",
                                      turn.showQuiz
                                        ? "border-[oklch(0.80_0.15_215/0.6)] bg-[oklch(0.80_0.15_215)] text-[#010919]"
                                        : "border-[oklch(0.80_0.15_215/0.35)] bg-[oklch(0.80_0.15_215/0.12)] text-[oklch(0.88_0.14_215)] hover:bg-[oklch(0.80_0.15_215/0.2)]"
                                    )}
                                  >
                                    <HelpCircle className="h-3.5 w-3.5" />
                                    Quiz Me
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </OrbitalGlowCard>
                      )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
            <div ref={threadEndRef} />
          </div>
        )}

        {inlineError && (
          <p className="mb-3 text-center text-xs text-red-300" role="alert">
            {inlineError}
          </p>
        )}

        {/* Always-empty Gemini-Style Glowing Chat Input Bar */}
        <motion.div
          layout
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="relative rounded-[26px] p-[1px]"
          style={{
            background:
              "linear-gradient(120deg, oklch(0.80 0.15 215 / 0.45), oklch(0.64 0.21 295 / 0.28), oklch(0.80 0.15 215 / 0.22))",
            boxShadow: "0 20px 60px -24px oklch(0.80 0.15 215 / 0.35)",
          }}
        >
          <form
            onSubmit={handleSubmit}
            className="w-full rounded-[25px] bg-[oklch(0.11_0.025_255/0.96)] p-2 sm:p-2.5 backdrop-blur-xl"
          >
            {attachedImage && (
              <div className="mb-2 flex items-center gap-2.5 rounded-2xl border border-[oklch(0.80_0.14_215/0.14)] bg-black/50 p-2">
                <img
                  src={attachedImage.previewUrl}
                  alt={attachedImage.name}
                  className="h-10 w-10 rounded-lg object-cover"
                />
                <span className="min-w-0 flex-1 truncate text-xs text-[oklch(0.86_0.02_255)]">
                  {attachedImage.name}
                </span>
                <button
                  type="button"
                  onClick={() => setAttachedImage(null)}
                  aria-label="Remove attached image"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[oklch(0.72_0.02_255)] hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-1.5 sm:flex-nowrap sm:gap-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="sr-only"
                aria-label="Upload space photo"
              />

              {/* Full-width typing row on mobile, inline flex-1 on desktop */}
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={
                  listening
                    ? "Listening... ask your space question"
                    : hasTurns
                    ? "Ask a follow-up question..."
                    : "Ask a question, paste a link, or attach a photo..."
                }
                aria-label="Ask Cosmora about space"
                className="order-first w-full basis-full min-w-0 bg-transparent px-3 pt-2.5 pb-2 text-[15px] text-white placeholder:text-[oklch(0.58_0.025_255)] focus:outline-none sm:order-none sm:w-auto sm:basis-auto sm:flex-1 sm:px-1 sm:py-2.5"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Upload space photo"
                aria-label="Attach a space photo"
                className="order-1 sm:order-first inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[oklch(0.74_0.03_255)] transition-colors hover:bg-white/8 hover:text-[oklch(0.80_0.15_215)]"
              >
                {attachedImage ? (
                  <ImagePlus className="h-4 w-4 text-[oklch(0.80_0.15_215)]" />
                ) : (
                  <Paperclip className="h-4 w-4" />
                )}
              </button>

              {/* Regional language selector (compact on mobile, inline on desktop) */}
              <div
                title="Output language"
                className="order-2 relative inline-flex h-10 max-w-[146px] sm:max-w-[164px] shrink-0 items-center rounded-lg border border-white/10 bg-black/35 px-2 transition-colors hover:border-[oklch(0.80_0.15_215/0.35)]"
              >
                <Globe
                  className="mr-1.5 h-3.5 w-3.5 shrink-0 text-[oklch(0.80_0.15_215)]"
                  aria-hidden="true"
                />
                <label htmlFor="chat-language-select" className="sr-only">
                  Summary language
                </label>
                <select
                  id="chat-language-select"
                  value={language}
                  onChange={(e) => {
                    const next = e.target.value;
                    setLanguage(next);
                    writeCookie(CHAT_COOKIE_LANG, next);
                  }}
                  aria-label="Choose response language"
                  className="font-data w-full min-w-0 truncate cursor-pointer bg-transparent pr-1 text-[11px] font-medium text-[oklch(0.88_0.02_255)] focus:outline-none"
                >
                  {CHAT_LANGUAGES.map((lang) => (
                    <option
                      key={lang.code}
                      value={lang.code}
                      className="bg-[#091224] text-white"
                    >
                      {lang.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Push mic & send to right edge on mobile */}
              <div className="order-3 flex-1 sm:hidden" aria-hidden="true" />

              <button
                type="button"
                onClick={handleVoiceToggle}
                title={listening ? "Stop voice input" : "Ask by voice"}
                aria-label={listening ? "Stop listening" : "Speak question"}
                className={cn(
                  "order-4 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors",
                  listening
                    ? "bg-red-500/20 text-red-300"
                    : "text-[oklch(0.74_0.03_255)] hover:bg-white/8 hover:text-[oklch(0.80_0.15_215)]"
                )}
              >
                {listening ? (
                  <MicOff className="h-4 w-4" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
              </button>

              <motion.button
                type="submit"
                disabled={isBusy || (!input.trim() && !attachedImage)}
                whileHover={
                  !isBusy && (input.trim() || attachedImage)
                    ? { scale: 1.04 }
                    : undefined
                }
                whileTap={
                  !isBusy && (input.trim() || attachedImage)
                    ? { scale: 0.94 }
                    : undefined
                }
                aria-label="Send prompt"
                className="order-5 group relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#010919] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[oklch(0.80_0.15_215)] disabled:cursor-not-allowed disabled:opacity-40"
                style={{
                  background:
                    "linear-gradient(135deg, #c8f7ff 0%, #00d5f9 55%, #38bdf8 100%)",
                  boxShadow:
                    !isBusy && (input.trim() || attachedImage)
                      ? "0 0 24px -4px rgba(0, 213, 249, 0.75)"
                      : "none",
                }}
              >
                {isBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ArrowUp
                    className="h-4 w-4 stroke-[2.5] transition-transform duration-200 group-hover:-translate-y-0.5"
                    aria-hidden="true"
                  />
                )}
              </motion.button>
            </div>
          </form>
        </motion.div>

        {/* 3 Clickable Example Prompts — minimal flat hairline links (no pills) */}
        {!hasTurns && (
          <div className="mt-6 grid gap-2 sm:grid-cols-3">
            {EXAMPLE_PROMPTS.map((prompt, i) => (
              <motion.button
                key={prompt}
                type="button"
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 + i * 0.06, duration: 0.4 }}
                whileHover={{ y: -2 }}
                onClick={() => handleChipClick(prompt)}
                className="group flex min-h-[48px] items-center justify-between gap-2 rounded-lg border border-white/[0.09] bg-[oklch(0.11_0.02_255/0.75)] px-3.5 py-2.5 text-left text-xs font-medium text-[oklch(0.80_0.02_255)] transition-colors hover:border-[oklch(0.80_0.15_215/0.4)] hover:bg-[oklch(0.14_0.025_255)] hover:text-white"
              >
                <span className="leading-snug">{prompt}</span>
                <ArrowUp
                  className="h-3.5 w-3.5 shrink-0 rotate-45 text-[oklch(0.55_0.02_255)] transition-colors group-hover:text-[oklch(0.80_0.15_215)]"
                  aria-hidden="true"
                />
              </motion.button>
            ))}
          </div>
        )}
      </motion.div>
    </section>
  );
}
