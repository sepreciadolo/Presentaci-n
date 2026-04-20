"use client";

import { motion, Reorder } from "framer-motion";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Brain,
  Check,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Coins,
  FileText,
  Lock,
  MessageSquare,
  ShieldAlert,
  Target,
  Users,
  X,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import type {
  ForceGraphMethods,
  LinkObject as ForceLinkObject,
  NodeObject as ForceNodeObject,
} from "react-force-graph-2d";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { ComponentType, ReactNode } from "react";

import { THEMES } from "@/components/presentation/deck/theme";
import type { DeckSlide } from "@/components/presentation/deck/types";
import {
  deriveLiveRecommendation,
  usePresentationStore,
  type ComparatorContext,
  type ComparatorPriority,
  type ComparatorTask,
} from "@/components/presentation/state/presentation-store";

const ForceGraph2D = dynamic(() => import("react-force-graph-2d"), { ssr: false }) as unknown as ComponentType<
  Record<string, unknown> & { ref?: unknown }
>;

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.02,
    },
  },
};

const item = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.28 } },
};

const stepContainer = {
  hidden: { opacity: 0, x: 22, y: 6 },
  show: {
    opacity: 1,
    x: 0,
    y: 0,
    transition: {
      duration: 0.28,
      staggerChildren: 0.06,
      delayChildren: 0.04,
    },
  },
};

type DeckFrameProps = {
  slide: DeckSlide;
  index: number;
  total: number;
};

type DeckSlideRendererProps = DeckFrameProps & {
  buildStep: number;
};

function wordsCount(text?: string) {
  if (!text) return 0;
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function compactText(text: string | undefined, maxWords: number) {
  if (!text) return "";
  const cleaned = text.replace(/\s+/g, " ").trim();
  const words = cleaned.split(" ");
  if (words.length <= maxWords) return cleaned;
  const clipped = words.slice(0, maxWords).join(" ").replace(/[,:;]$/, "");
  return `${clipped}…`;
}

function compactList(items: string[] | undefined, maxItems: number, maxWordsPerItem: number) {
  return (items ?? []).slice(0, maxItems).map((text) => compactText(text, maxWordsPerItem));
}

function normalizeTextForMatch(text?: string) {
  return (text ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

const PROMPTING_BLOCK_IDS = new Set(["s25", "s27", "s28", "s30", "s32"]);
const NON_SEQUENTIAL_MAP_IDS = new Set(["s04d", "s04e", "s04f", "s04i", "s24"]);

function isPromptingBlockSlide(slide: DeckSlide) {
  return PROMPTING_BLOCK_IDS.has(slide.id);
}

function slideWordCount(slide: DeckSlide) {
  const chunks: string[] = [];
  const scalarKeys: Array<keyof DeckSlide> = [
    "title",
    "subtitle",
    "caption",
    "insight",
    "panelText",
    "small",
    "promptSimple",
    "promptPro",
    "whenNot",
  ];
  for (const key of scalarKeys) {
    const value = slide[key];
    if (typeof value === "string") chunks.push(value);
  }
  for (const key of ["bullets", "good", "bad", "cases", "chips", "headers"] as const) {
    for (const entry of slide[key] ?? []) chunks.push(entry);
  }
  for (const row of slide.rows ?? []) {
    for (const entry of row) chunks.push(entry);
  }
  for (const item of slide.items ?? []) {
    if (item.t) chunks.push(item.t);
    if (item.d) chunks.push(item.d);
  }
  for (const card of slide.cards6 ?? []) {
    if (card.title) chunks.push(card.title);
    if (card.text) chunks.push(card.text);
  }
  for (const card of slide.cards ?? []) {
    if (card.title) chunks.push(card.title);
    if (card.text) chunks.push(card.text);
  }
  for (const block of slide.blocks ?? []) {
    if (block.label) chunks.push(block.label);
    if (block.text) chunks.push(block.text);
  }
  for (const step of slide.steps ?? []) {
    if (step.t) chunks.push(step.t);
    if (step.s) chunks.push(step.s);
  }
  for (const item of slide.bottom ?? []) {
    if (item.title) chunks.push(item.title);
    if (item.text) chunks.push(item.text);
  }
  return chunks.reduce((acc, chunk) => acc + wordsCount(chunk), 0);
}

function isDenseSlide(slide: DeckSlide) {
  return slideWordCount(slide) >= 72 || slide.type === "usecase";
}

const EMPHASIS_REGEX =
  /\b(IA|LLM|contexto|verificación|verificar|evidencia|riesgo|privacidad|calidad|modelo|clínico|clínica|prompt|objetivo|método|sesgo|error|errores|utilidad|integración|validación)\b/giu;

function highlightKeywords(text: string, accent: string, keyPrefix: string) {
  const nodes: ReactNode[] = [];
  let cursor = 0;

  for (const match of text.matchAll(EMPHASIS_REGEX)) {
    const start = match.index ?? 0;
    const keyword = match[0] ?? "";
    if (!keyword) continue;

    if (start > cursor) {
      nodes.push(text.slice(cursor, start));
    }

    nodes.push(
      <span key={`${keyPrefix}-${start}`} className="font-semibold" style={{ color: accent }}>
        {keyword}
      </span>,
    );
    cursor = start + keyword.length;
  }

  if (cursor < text.length) {
    nodes.push(text.slice(cursor));
  }

  return nodes;
}

function renderEmphasisText(text: string | undefined, accent: string) {
  if (!text) return null;
  const chunks = text.split(/(\*\*[^*]+\*\*)/g).filter(Boolean);

  return chunks.map((chunk, idx) => {
    const isStrong = chunk.startsWith("**") && chunk.endsWith("**") && chunk.length > 4;
    const clean = isStrong ? chunk.slice(2, -2) : chunk;
    const content = highlightKeywords(clean, accent, `chunk-${idx}`);

    if (isStrong) {
      return (
        <strong key={`strong-${idx}`} className="font-extrabold" style={{ color: accent }}>
          {content}
        </strong>
      );
    }

    return <Fragment key={`text-${idx}`}>{content}</Fragment>;
  });
}

function StepReveal({
  show,
  children,
  className,
}: {
  show: boolean;
  children: ReactNode;
  className?: string;
}) {
  if (!show) return null;

  return (
    <motion.div
      className={className}
      variants={stepContainer}
      initial={false}
      animate="show"
    >
      {children}
    </motion.div>
  );
}

function TopBar({ slide, index, total }: DeckFrameProps) {
  const t = THEMES[slide.theme];
  return (
    <motion.div variants={item} className="mb-4 flex items-center justify-between">
      <div
        className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[13px] font-extrabold uppercase tracking-[0.09em]"
        style={{ background: t.soft, borderColor: t.border, color: t.accent }}
      >
        <span className="h-2 w-2 rounded-full" style={{ background: t.accent }} />
        {slide.section}
      </div>
      <p className="text-[15px] font-semibold text-[#6a84a9]">
        Slide {index + 1}/{total}
      </p>
    </motion.div>
  );
}

function SlideShell({
  slide,
  index,
  total,
  children,
}: DeckFrameProps & { children: ReactNode }) {
  const t = THEMES[slide.theme];

  return (
    <motion.section
      variants={container}
      initial={false}
      animate="show"
      className="relative h-full overflow-hidden rounded-[22px] border border-[#d2dbe8] bg-[#f8fafc] shadow-[0_14px_34px_rgba(15,23,42,0.13)]"
    >
      <div className="absolute inset-0" style={{ background: t.gradient }} />
      <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[radial-gradient(circle_at_35%_35%,rgba(255,255,255,.92),transparent_70%)] opacity-80" />
      <div className="relative flex h-full min-h-0 flex-col p-4 md:p-6">
        <TopBar slide={slide} index={index} total={total} />
        <div className="min-h-0 flex-1">{children}</div>
      </div>
    </motion.section>
  );
}

function Title({ title, subtitle, compact = false }: { title: string; subtitle?: string; compact?: boolean }) {
  return (
    <>
      <motion.h2
        variants={item}
        className={`text-balance font-heading font-black leading-[1.08] tracking-[-0.015em] text-[#0b1f44] ${
          compact ? "text-[38px] md:text-[44px]" : "text-[42px] md:text-[50px]"
        }`}
      >
        {title}
      </motion.h2>
      {subtitle ? (
        <motion.p
          variants={item}
          className={`mb-2 mt-1 leading-[1.2] text-[#5c789f] ${
            compact ? "text-[24px] md:text-[28px]" : "text-[25px] md:text-[30px]"
          }`}
        >
          {subtitle}
        </motion.p>
      ) : null}
    </>
  );
}

function BulletList({ bullets, accent, compact = false }: { bullets?: string[]; accent: string; compact?: boolean }) {
  return (
    <motion.ul variants={container} className={compact ? "space-y-1" : "space-y-1.5"}>
      {(bullets ?? []).map((b) => (
        <motion.li key={b} variants={item} className="flex items-start gap-3">
          <span
            className="mt-1 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-white"
            style={{ background: accent }}
          >
            <Check className="h-3.5 w-3.5" />
          </span>
          <p className={`leading-[1.28] text-[#0f284e] ${compact ? "text-[18px] md:text-[20px]" : "text-[20px] md:text-[22px]"}`}>
            {renderEmphasisText(b, accent)}
          </p>
        </motion.li>
      ))}
    </motion.ul>
  );
}

function SidePanel({
  title,
  text,
  theme,
  compact = false,
}: {
  title?: string;
  text?: string;
  theme: (typeof THEMES)[keyof typeof THEMES];
  compact?: boolean;
}) {
  return (
    <motion.div
      variants={item}
      className="rounded-[14px] border p-3.5"
      style={{
        background: theme.panel,
        borderColor: theme.border,
        boxShadow: `inset 4px 0 0 0 ${theme.accent}`,
      }}
    >
      <h3
        className={`font-heading font-extrabold leading-tight ${compact ? "text-[22px]" : "text-[24px]"}`}
        style={{ color: theme.accent }}
      >
        {title ?? "Clave"}
      </h3>
      <p className={`mt-1.5 leading-[1.3] text-[#1f3a64] ${compact ? "text-[19px]" : "text-[21px]"}`}>
        {renderEmphasisText(text, theme.accent)}
      </p>
    </motion.div>
  );
}

const WORDMARK_LOGO_HINTS = [
  "anthropic",
  "claude",
  "copilot",
  "deepseek",
  "gemini",
  "gpt",
  "kimi",
  "llama",
  "meta",
  "mistral",
  "moonshot",
  "openai",
  "ollama",
  "perplexity",
  "qwen",
  "google",
  "runway",
  "stable-diffusion",
  "suno",
  "udio",
  "xai",
  "midjourney",
  "universal-music-group",
];

function isWordmarkLogo(src: string) {
  const normalized = src.toLowerCase();
  return WORDMARK_LOGO_HINTS.some((hint) => normalized.includes(hint));
}

function LogoStrip({ logos }: { logos?: DeckSlide["logos"] }) {
  if (!logos?.length) return null;

  return (
    <motion.div variants={item} className="mb-3 flex flex-wrap items-center gap-2.5">
      {logos.map((logo) => {
        const wordmark = isWordmarkLogo(logo.src);
        return (
          <span
            key={`${logo.src}-${logo.label}`}
            title={logo.label}
            className={`inline-flex items-center rounded-xl border border-[#d6e2f2] bg-white/95 shadow-[0_1px_2px_rgba(15,23,42,0.05)] ${
              wordmark ? "px-3 py-1.5" : "gap-1.5 px-2.5 py-1.5"
            }`}
          >
            <Image
              src={`/assets/logos/${logo.src}`}
              alt={logo.label}
              width={wordmark ? 132 : 22}
              height={wordmark ? 28 : 22}
              quality={100}
              unoptimized
              className={`${wordmark ? "h-6 max-w-[132px]" : "h-[22px] w-[22px]"} w-auto object-contain`}
            />
            {!wordmark ? <span className="text-[13px] font-semibold leading-none text-[#375a84]">{logo.label}</span> : null}
          </span>
        );
      })}
    </motion.div>
  );
}

type PredictionVectorKey = "urgencia" | "seguridad" | "evidencia" | "especificidad";

type PredictionVector = Record<PredictionVectorKey, number>;

type PromptVariant = {
  id: "v1" | "v2" | "v3";
  label: string;
  text: string;
};

type CandidateToken = {
  token: string;
  bias: number;
  color: string;
  vector: PredictionVector;
};

const PREDICTION_VECTOR_KEYS: Array<{ key: PredictionVectorKey; label: string; color: string }> = [
  { key: "urgencia", label: "Urgencia", color: "#d97706" },
  { key: "seguridad", label: "Seguridad", color: "#0f9f74" },
  { key: "evidencia", label: "Evidencia", color: "#2563eb" },
  { key: "especificidad", label: "Especificidad", color: "#7c3aed" },
];

const PREDICTION_PROMPT_VARIANTS: PromptVariant[] = [
  {
    id: "v1",
    label: "Iteración 1",
    text: "Paciente con cefalea intensa y déficit focal. La respuesta más segura es",
  },
  {
    id: "v2",
    label: "Iteración 2",
    text: "Paciente con cefalea holocraneana de alta intensidad, súbita y parálisis de la boca, no de la frente. La respuesta inicial prudente al manejo en urgencias es",
  },
  {
    id: "v3",
    label: "Iteración 3",
    text: "Eres una neuróloga experta en un hospital de segundo nivel. Llega femenina 64 años, desviación comisura labial, cefalea en trueno. Dame una serie estructurada de pasos para su atención.",
  },
];

const WORD_VECTOR_MAP: Record<string, Partial<PredictionVector>> = {
  cefalea: { urgencia: 0.32, especificidad: 0.24 },
  holocraneana: { urgencia: 0.24, especificidad: 0.34 },
  alta: { urgencia: 0.22 },
  intensidad: { urgencia: 0.5 },
  intensa: { urgencia: 0.68 },
  persistente: { evidencia: 0.33, seguridad: 0.22 },
  subita: { urgencia: 0.84 },
  parálisis: { urgencia: 0.64, especificidad: 0.44 },
  paralisis: { urgencia: 0.64, especificidad: 0.44 },
  boca: { especificidad: 0.26 },
  frente: { especificidad: 0.58, evidencia: 0.2 },
  deficit: { urgencia: 0.58, especificidad: 0.52 },
  urgencias: { urgencia: 0.74, seguridad: 0.3 },
  manejo: { evidencia: 0.36, seguridad: 0.24 },
  signo: { evidencia: 0.28 },
  focal: { especificidad: 0.64 },
  focalidad: { especificidad: 0.74 },
  neurologo: { especificidad: 0.66, evidencia: 0.3 },
  neurologa: { especificidad: 0.66, evidencia: 0.3 },
  neurolgoo: { especificidad: 0.66, evidencia: 0.3 },
  experto: { evidencia: 0.38, seguridad: 0.24 },
  experta: { evidencia: 0.38, seguridad: 0.24 },
  hospital: { seguridad: 0.34 },
  segundo: { especificidad: 0.12 },
  nivel: { seguridad: 0.16 },
  llega: { urgencia: 0.24 },
  femenina: { especificidad: 0.18 },
  "64": { evidencia: 0.2, especificidad: 0.14 },
  desviacion: { especificidad: 0.54 },
  comisura: { especificidad: 0.52 },
  labial: { especificidad: 0.43 },
  trueno: { urgencia: 0.82, especificidad: 0.34 },
  serie: { evidencia: 0.38 },
  estructurada: { evidencia: 0.56, seguridad: 0.34, especificidad: 0.46 },
  pasos: { evidencia: 0.62, seguridad: 0.36 },
  atencion: { seguridad: 0.4, evidencia: 0.3 },
  neurologica: { especificidad: 0.39 },
  segura: { seguridad: 0.9 },
  prudente: { seguridad: 0.78, evidencia: 0.34 },
  inicial: { seguridad: 0.42 },
  inmediata: { urgencia: 0.76 },
  especifica: { especificidad: 0.86 },
  respuesta: { evidencia: 0.24 },
};

const PREDICTION_CANDIDATE_TOKENS: CandidateToken[] = [
  {
    token: "estabilizar",
    bias: 0.08,
    color: "#d97706",
    vector: { urgencia: 0.95, seguridad: 0.57, evidencia: 0.27, especificidad: 0.38 },
  },
  {
    token: "tomografía",
    bias: 0.05,
    color: "#2563eb",
    vector: { urgencia: 0.84, seguridad: 0.46, evidencia: 0.67, especificidad: 0.92 },
  },
  {
    token: "secuenciar",
    bias: 0.04,
    color: "#7c3aed",
    vector: { urgencia: 0.58, seguridad: 0.82, evidencia: 0.88, especificidad: 0.84 },
  },
  {
    token: "verificar",
    bias: 0.03,
    color: "#0f9f74",
    vector: { urgencia: 0.34, seguridad: 0.74, evidencia: 0.96, especificidad: 0.58 },
  },
];

const VARIANT_CANDIDATE_LOGIT_BONUS: Record<PromptVariant["id"], Record<string, number>> = {
  v1: {
    estabilizar: 0.14,
    verificar: 0.06,
    tomografía: 0.02,
    secuenciar: -0.02,
  },
  v2: {
    tomografía: 0.16,
    estabilizar: 0.08,
    verificar: 0.03,
    secuenciar: 0.0,
  },
  v3: {
    secuenciar: 0.18,
    verificar: 0.08,
    tomografía: 0.04,
    estabilizar: -0.03,
  },
};

function emptyPredictionVector(): PredictionVector {
  return {
    urgencia: 0,
    seguridad: 0,
    evidencia: 0,
    especificidad: 0,
  };
}

function normalizeToken(raw: string) {
  return raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/[^a-z0-9]/g, "");
}

function softmax(values: number[]) {
  const max = Math.max(...values);
  const expValues = values.map((value) => Math.exp(value - max));
  const sum = expValues.reduce((acc, value) => acc + value, 0) || 1;
  return expValues.map((value) => value / sum);
}

function dotPredictionVector(a: PredictionVector, b: PredictionVector) {
  return (
    a.urgencia * b.urgencia +
    a.seguridad * b.seguridad +
    a.evidencia * b.evidencia +
    a.especificidad * b.especificidad
  );
}

function embedPromptToVector(prompt: string) {
  const words = prompt.split(/\s+/).map(normalizeToken).filter(Boolean);
  const vector = emptyPredictionVector();
  const tokenWeights = new Map<string, number>();
  let matchedWords = 0;

  for (const word of words) {
    const contribution = WORD_VECTOR_MAP[word];
    if (!contribution) continue;
    matchedWords += 1;

    let absWeight = 0;
    for (const entry of PREDICTION_VECTOR_KEYS) {
      const value = contribution[entry.key] ?? 0;
      vector[entry.key] += value;
      absWeight += Math.abs(value);
    }
    tokenWeights.set(word, (tokenWeights.get(word) ?? 0) + absWeight);
  }

  if (matchedWords > 0) {
    for (const entry of PREDICTION_VECTOR_KEYS) {
      vector[entry.key] = Math.min(1, vector[entry.key] / matchedWords);
    }
  }

  const topTokens = Array.from(tokenWeights.entries())
    .map(([token, weight]) => ({ token, weight }))
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 4);

  return { vector, topTokens };
}

function TokenPredictionDemo({ accent }: { accent: string }) {
  const [variantId, setVariantId] = useState<PromptVariant["id"]>("v1");
  const selectedVariant = PREDICTION_PROMPT_VARIANTS.find((variant) => variant.id === variantId) ?? PREDICTION_PROMPT_VARIANTS[0];

  const embedding = useMemo(() => embedPromptToVector(selectedVariant.text), [selectedVariant.text]);

  const rankedCandidates = useMemo(() => {
    const variantBonus = VARIANT_CANDIDATE_LOGIT_BONUS[selectedVariant.id] ?? {};
    const logits = PREDICTION_CANDIDATE_TOKENS.map(
      (candidate) =>
        dotPredictionVector(embedding.vector, candidate.vector) +
        candidate.bias +
        (variantBonus[candidate.token] ?? 0),
    );
    const probabilities = softmax(logits);

    return PREDICTION_CANDIDATE_TOKENS.map((candidate, idx) => ({
      ...candidate,
      probability: probabilities[idx],
      logit: logits[idx],
    })).sort((a, b) => b.probability - a.probability);
  }, [embedding.vector, selectedVariant.id]);

  return (
    <div className="mt-2 rounded-xl border border-[#dbe5f3] bg-[#f8fbff] p-2.5">
      <p className="text-[13px] font-bold uppercase tracking-[0.08em]" style={{ color: accent }}>
        Simulación de predicción de token
      </p>
      <div className="mt-1.5 flex flex-wrap gap-1">
        {PREDICTION_PROMPT_VARIANTS.map((variant) => (
          <button
            key={variant.id}
            type="button"
            onClick={() => setVariantId(variant.id)}
            className={`rounded-md border px-2 py-1 text-[12px] font-semibold transition ${
              variant.id === selectedVariant.id
                ? "border-[#95b9ed] bg-white text-[#19477f]"
                : "border-[#cfddef] bg-[#f2f7ff] text-[#5a7598] hover:bg-[#eaf2ff]"
            }`}
          >
            {variant.label}
          </button>
        ))}
      </div>

      <div className="mt-2 rounded-lg border border-[#d5e3f6] bg-[#0f284e] px-2 py-1.5 font-mono text-[14px] leading-[1.35] text-[#8ec5ff]">
        prompt&gt; {selectedVariant.text}
      </div>

      <div className="mt-2 grid gap-2 md:grid-cols-2">
        <div className="rounded-lg border border-[#dbe5f3] bg-white p-2">
          <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#56739a]">Pesos del vector del prompt</p>
          <div className="mt-1.5 space-y-1.5">
            {PREDICTION_VECTOR_KEYS.map((entry) => {
              const value = embedding.vector[entry.key];
              return (
                <div key={entry.key}>
                  <div className="mb-0.5 flex items-center justify-between text-[13px] text-[#4f6d95]">
                    <span>{entry.label}</span>
                    <span>{Math.round(value * 100)}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#e4edf9]">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: entry.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.max(4, Math.round(value * 100))}%` }}
                      transition={{ duration: 0.28, ease: "easeOut" }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {embedding.topTokens.map((token) => (
              <span key={token.token} className="rounded-full border border-[#d7e3f4] bg-[#f8fbff] px-1.5 py-0.5 text-[13px] text-[#47658b]">
                {token.token}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-[#dbe5f3] bg-white p-2">
          <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#56739a]">Probabilidad de siguiente palabra</p>
          <div className="mt-1.5 space-y-1.5">
            {rankedCandidates.map((candidate) => (
              <div key={candidate.token}>
                <div className="mb-0.5 flex items-center justify-between text-[13px]">
                  <span className="font-semibold text-[#274267]">{candidate.token}</span>
                  <span className="text-[#4f6d95]">{Math.round(candidate.probability * 100)}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-[#e4edf9]">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: candidate.color }}
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.max(3, Math.round(candidate.probability * 100))}%` }}
                    transition={{ duration: 0.32, ease: "easeOut" }}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-1.5 text-[13px] text-[#5a7598]">
            El modelo elige el token con mayor probabilidad condicional, no con “entendimiento humano”.
          </p>
        </div>
      </div>
    </div>
  );
}

function LlmFlowDiagram({ accent }: { accent: string }) {
  const stages = [
    { label: "Input clínico", hint: "síntomas + objetivo", icon: FileText, tone: "#2f6cd7" },
    { label: "Contexto", hint: "guía + paper + límites", icon: BookOpen, tone: "#0f9f74" },
    { label: "Tokenización", hint: "unidades de texto", icon: MessageSquare, tone: "#7c3aed" },
    { label: "Predicción", hint: "probabilidad condicional", icon: Brain, tone: "#d17a09" },
    { label: "Verificación", hint: "salida usable", icon: ShieldAlert, tone: "#0ea5a0" },
  ];

  const innerEngine = [
    {
      title: "Pesos del modelo",
      detail: "patrones aprendidos",
      tone: "#7c3aed",
    },
    {
      title: "Atención al contexto",
      detail: "prioriza señales útiles",
      tone: "#2f6cd7",
    },
    {
      title: "Salida textual",
      detail: "borrador, no verdad final",
      tone: "#d17a09",
    },
  ];

  return (
    <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-4 shadow-[0_6px_16px_rgba(15,23,42,0.08)]">
      <div className="flex items-center justify-between gap-2">
        <p className="text-[16px] font-bold uppercase tracking-[0.08em]" style={{ color: accent }}>
          Flujo del LLM (versión operativa)
        </p>
        <span className="rounded-full border border-[#d5e3f6] bg-[#f7fbff] px-2.5 py-1 text-[13px] font-semibold text-[#45678f]">
          Fluidez ≠ veracidad
        </span>
      </div>

      <div className="mt-2.5 rounded-xl border border-[#dbe5f3] bg-[linear-gradient(180deg,#fbfdff,#f3f8ff)] p-3">
        <div className="flex flex-wrap items-center gap-2 md:flex-nowrap">
          {stages.map((stage, idx) => (
            <Fragment key={`${stage.label}-${idx}`}>
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: idx * 0.06, duration: 0.24 }}
                whileHover={{ y: -2 }}
                className="min-w-[176px] flex-1 rounded-xl border border-[#dbe5f3] bg-white p-2.5"
                style={{ boxShadow: `inset 0 3px 0 0 ${stage.tone}` }}
              >
                <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full border" style={{ borderColor: `${stage.tone}55`, background: `${stage.tone}16` }}>
                  <stage.icon className="h-4.5 w-4.5" style={{ color: stage.tone }} />
                </div>
                <p className="mt-1 text-center text-[18px] font-extrabold leading-[1.1] text-[#0f284e]">{stage.label}</p>
                <p className="mt-0.5 text-center text-[15px] leading-[1.24] text-[#557399]">{stage.hint}</p>
              </motion.div>
              {idx < stages.length - 1 ? (
                <motion.div
                  initial={{ opacity: 0, x: -5 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.06 + 0.1, duration: 0.2 }}
                  className="hidden items-center justify-center md:flex"
                >
                  <ArrowRight className="h-5 w-5 text-[#7f9fc9]" />
                </motion.div>
              ) : null}
            </Fragment>
          ))}
        </div>

        <div className="mt-2.5 grid gap-2 md:grid-cols-3">
          {innerEngine.map((block) => (
            <motion.div
              key={block.title}
              variants={item}
              className="rounded-lg border border-[#dbe5f3] bg-white px-3 py-2"
              style={{ boxShadow: `inset 3px 0 0 0 ${block.tone}` }}
            >
              <p className="text-[17px] font-extrabold leading-tight" style={{ color: block.tone }}>
                {block.title}
              </p>
              <p className="mt-0.5 text-[15px] leading-[1.25] text-[#4f6d95]">{block.detail}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-[#dce8f8]">
          <motion.div
            className="h-full rounded-full"
            style={{ background: "linear-gradient(90deg,#2f6cd7 0%,#7c3aed 45%,#d17a09 75%,#0ea5a0 100%)" }}
            initial={{ width: "8%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 1, ease: "easeOut" }}
          />
        </div>
      </div>

      <div className="mt-2 grid gap-2 md:grid-cols-2">
        <div className="rounded-lg border border-[#dbe5f3] bg-[#f8fbff] px-3 py-2.5">
          <p className="text-[16px] font-extrabold text-[#2f6cd7]">Clave clínica</p>
          <p className="mt-0.5 text-[16px] leading-[1.3] text-[#4f6e95]">Una respuesta plausible no es suficiente si no puedes rastrear evidencia.</p>
        </div>
        <div className="rounded-lg border border-[#dbe5f3] bg-[#f8fbff] px-3 py-2.5">
          <p className="text-[16px] font-extrabold text-[#0f9f74]">Control operativo</p>
          <p className="mt-0.5 text-[16px] leading-[1.3] text-[#4f6e95]">Contexto explícito + verificación externa convierten texto en apoyo clínico útil.</p>
        </div>
      </div>
    </motion.div>
  );
}

function FunctionMapDiagram({ accent }: { accent: string }) {
  const groups = [
    { title: "Generalistas", detail: "estructurar, resumir, iterar", tone: "#2f6cd7" },
    { title: "Búsqueda con fuentes", detail: "explorar evidencia inicial", tone: "#0f9f74" },
    { title: "Corpus propio", detail: "comparar documentos", tone: "#7c3aed" },
    { title: "Código/automatización", detail: "apps y flujos", tone: "#d17a09" },
  ];

  return (
    <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-3.5">
      <p className="text-[15px] font-bold uppercase tracking-[0.08em]" style={{ color: accent }}>
        Esquema por función
      </p>
      <div className="mt-2.5 grid gap-2 md:grid-cols-2">
        {groups.map((group) => (
          <motion.div
            key={group.title}
            variants={item}
            className="rounded-lg border border-[#dbe5f3] bg-[#f8fbff] p-3"
            style={{ boxShadow: `inset 3px 0 0 0 ${group.tone}` }}
          >
            <p className="text-[24px] font-extrabold leading-[1.1]" style={{ color: group.tone }}>
              {group.title}
            </p>
            <p className="mt-1 text-[19px] leading-[1.22] text-[#35557d]">{group.detail}</p>
          </motion.div>
        ))}
      </div>
      <p className="mt-2.5 text-[16px] font-semibold leading-[1.28] text-[#4f6b90]">
        Primero define la tarea; después eliges la marca.
      </p>
    </motion.div>
  );
}

function ContextEngineeringDiagram({ accent }: { accent: string }) {
  const layers = [
    { label: "Objetivo clínico", width: "100%", icon: Target },
    { label: "Audiencia", width: "90%", icon: Users },
    { label: "Fuentes válidas", width: "78%", icon: BookOpen },
    { label: "Restricciones", width: "66%", icon: ShieldAlert },
    { label: "Formato de salida", width: "56%", icon: ClipboardList },
  ];

  return (
    <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-3">
      <p className="text-sm font-bold uppercase tracking-[0.08em]" style={{ color: accent }}>
        Funnel de contexto
      </p>
      <div className="mt-2 flex flex-col items-center gap-2">
        {layers.map((layer, idx) => (
          <motion.div
            key={layer.label}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.08, duration: 0.22 }}
            className="flex items-center gap-2 rounded-lg border border-[#dbe5f3] bg-[#f8fbff] px-3 py-2"
            style={{ width: layer.width }}
          >
            <layer.icon className="h-4 w-4 shrink-0" style={{ color: accent }} />
            <span className="text-[15px] font-semibold text-[#1f3a64]">{layer.label}</span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

function AgentFlowDiagram({ accent }: { accent: string }) {
  const stages = [
    "Objetivo",
    "Agente evidencia",
    "Agente método",
    "Agente síntesis",
    "Humano",
  ];

  return (
    <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-3">
      <p className="text-[15px] font-bold uppercase tracking-[0.08em]" style={{ color: accent }}>
        Orquestación de agentes
      </p>
      <div className="mt-2 grid grid-cols-2 gap-2 md:grid-cols-5">
        {stages.map((stage, idx) => (
          <motion.div
            key={stage}
            initial={{ opacity: 0, scale: 0.96, y: 4 }}
            animate={{
              opacity: [0.58, 1, 1],
              scale: [0.98, 1.04, 1],
              y: 0,
              borderColor: ["#dbe5f3", accent, accent],
              backgroundColor: ["#f8fbff", "#eef5ff", "#eef5ff"],
            }}
            transition={{ delay: idx * 0.22, duration: 0.36, ease: "easeOut" }}
            className="rounded-lg border p-2 text-center text-[14px] font-semibold text-[#1f3a64]"
          >
            {stage}
          </motion.div>
        ))}
      </div>
      <motion.div
        className="mt-2 h-1.5 rounded-full bg-[#e1eaf7]"
        initial={{ opacity: 0.6 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25 }}
      >
        <motion.div
          className="h-full rounded-full"
          style={{ background: accent }}
          initial={{ width: "8%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 1.3, ease: "easeOut" }}
        />
      </motion.div>
    </motion.div>
  );
}

function LiveRecommendationPanel({ accent }: { accent: string }) {
  const selection = usePresentationStore((state) => state.comparator);
  const recommendation = deriveLiveRecommendation(selection);

  return (
    <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-3">
      <p className="text-[13px] font-bold uppercase tracking-[0.08em]" style={{ color: accent }}>
        Estado global del dashboard
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <span className="rounded-full border border-[#d5e3f6] bg-[#f7fbff] px-2.5 py-1 text-[13px] font-semibold text-[#32547c]">
          Tarea: {selection.task}
        </span>
        <span className="rounded-full border border-[#d5e3f6] bg-[#f7fbff] px-2.5 py-1 text-[13px] font-semibold text-[#32547c]">
          Prioridad: {selection.priority}
        </span>
        <span className="rounded-full border border-[#d5e3f6] bg-[#f7fbff] px-2.5 py-1 text-[13px] font-semibold text-[#32547c]">
          Contexto: {selection.context}
        </span>
      </div>
      <div className="mt-2 rounded-lg border border-[#dce7f5] bg-[#f8fbff] px-2.5 py-2">
        <p className="text-[15px] font-extrabold" style={{ color: accent }}>
          Recomendación viva: {recommendation.model}
        </p>
        <p className="mt-1 text-[14px] leading-[1.32] text-[#395b83]">{recommendation.action}</p>
        <p className="mt-1 text-[14px] leading-[1.32] text-[#6d6080]">{recommendation.warning}</p>
      </div>
    </motion.div>
  );
}

type EpistemicMode = "plausible" | "probable" | "contingente";

const EPISTEMIC_MODE_CONFIG: Array<{
  id: EpistemicMode;
  label: string;
  explanation: string;
  freqHint: string;
  fluency: number;
  utility: number;
  clinicalExample: string;
  operationalAction: string;
}> = [
  {
    id: "plausible",
    label: "Plausible",
    explanation: "Suena coherente con el lenguaje, pero no garantiza evidencia.",
    freqHint: "Alta fluidez, baja confiabilidad clínica.",
    fluency: 90,
    utility: 34,
    clinicalExample: "“Cuadro compatible con ACV” sin citar guía, escala NIHSS ni imágenes.",
    operationalAction: "No decidir conducta final. Pedir fuentes, límites y verificación externa.",
  },
  {
    id: "probable",
    label: "Probable",
    explanation: "Tiene respaldo en contexto, datos y frecuencia esperada.",
    freqHint: "Balance útil para decidir con control.",
    fluency: 78,
    utility: 85,
    clinicalExample: "Prioriza ACV isquémico con criterios explícitos, diferencial y referencias.",
    operationalAction: "Usar como apoyo razonado y corroborar con guía/paper primario.",
  },
  {
    id: "contingente",
    label: "Contingente",
    explanation: "Es físicamente posible, pero prácticamente no ocurre.",
    freqHint: "Posible en teoría, irrelevante en práctica clínica.",
    fluency: 25,
    utility: 5,
    clinicalExample: "P(vaso roto se recompone solo) ≈ 10^(-10^100).",
    operationalAction: "No usar para justificar decisiones: no es operativamente accionable.",
  },
];

function EpistemicConceptsPanel({ accent }: { accent: string }) {
  return (
    <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-4">
      <p className="text-[14px] font-bold uppercase tracking-[0.08em]" style={{ color: accent }}>
        Cómo leer plausible, probable y contingente
      </p>
      <div className="mt-3 grid gap-2.5">
        {EPISTEMIC_MODE_CONFIG.map((entry) => (
          <motion.div
            key={entry.id}
            variants={item}
            className="rounded-lg border border-[#d7e4f5] bg-[#f8fbff] px-3.5 py-3"
          >
            <div className="flex items-center justify-between gap-3">
              <p className="text-[20px] font-extrabold text-[#1f3b64]">{entry.label}</p>
              <span className="rounded-full border border-[#cfe0f4] bg-white px-2.5 py-0.5 text-[13px] font-semibold text-[#486486]">
                {entry.freqHint}
              </span>
            </div>
            <p className="mt-1.5 text-[17px] leading-[1.35] text-[#345579]">{entry.explanation}</p>
            <p className="mt-1.5 text-[16px] leading-[1.35] text-[#2e4a70]">
              <span className="font-semibold text-[#1f3b64]">Ejemplo:</span> {entry.clinicalExample}
            </p>
          </motion.div>
        ))}
      </div>
      <div className="mt-3 rounded-lg border border-[#d6e2f2] bg-[#0f284e] px-3.5 py-3 font-mono text-[17px] leading-[1.45] text-[#a9d7ff]">
        Regla clínica: decidir con salida probable + trazabilidad + verificación externa.
      </div>
    </motion.div>
  );
}

function EpistemicProbabilityDemo({ accent }: { accent: string }) {
  const [mode, setMode] = useState<EpistemicMode>("plausible");
  const selected = EPISTEMIC_MODE_CONFIG.find((entry) => entry.id === mode) ?? EPISTEMIC_MODE_CONFIG[0];

  return (
    <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-4">
      <p className="text-[13px] font-bold uppercase tracking-[0.08em]" style={{ color: accent }}>
        Simulador clínico de confianza
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        {EPISTEMIC_MODE_CONFIG.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => setMode(entry.id)}
            className={`rounded-md border px-2.5 py-1 text-[13px] font-semibold transition ${
              entry.id === mode
                ? "border-[#93b8eb] bg-[#eef5ff] text-[#1d4d89]"
                : "border-[#d6e2f2] bg-[#f8fbff] text-[#5d7698] hover:bg-[#eff5ff]"
            }`}
          >
            {entry.label}
          </button>
        ))}
      </div>

      <div className="mt-2.5 rounded-lg border border-[#d9e5f4] bg-[#f8fbff] p-3">
        <div className="flex items-center justify-between text-[14px]">
          <p className="text-[18px] font-extrabold text-[#1f3a64]">{selected.label}</p>
          <span className="font-semibold text-[#5b7292]">{selected.freqHint}</span>
        </div>
        <p className="mt-1.5 text-[15px] leading-[1.35] text-[#46648a]">{selected.explanation}</p>

        <div className="mt-2">
          <div className="flex items-center justify-between text-[13px] font-semibold text-[#415f86]">
            <span>Fluidez lingüística</span>
            <span>{selected.fluency}%</span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-[#e2ebf8]">
            <motion.div
              className="h-full rounded-full"
              style={{ background: accent }}
              initial={{ width: 0 }}
              animate={{ width: `${selected.fluency}%` }}
              transition={{ duration: 0.35, ease: "easeOut" }}
            />
          </div>
        </div>

        <div className="mt-2">
          <div className="flex items-center justify-between text-[13px] font-semibold text-[#415f86]">
            <span>Utilidad clínica operativa</span>
            <span>{selected.utility}%</span>
          </div>
          <div className="mt-1 h-2 rounded-full bg-[#e2ebf8]">
            <motion.div
              className="h-full rounded-full bg-[#16a34a]"
              initial={{ width: 0 }}
              animate={{ width: `${selected.utility}%` }}
              transition={{ duration: 0.35, ease: "easeOut" }}
            />
          </div>
        </div>
      </div>

      <div className="mt-2.5 rounded-lg border border-[#d6e2f2] bg-[#f8fbff] px-3.5 py-3">
        <p className="text-[14px] font-bold text-[#24466e]">Caso simulado: déficit focal agudo</p>
        <p className="mt-1 text-[15px] leading-[1.35] text-[#35577f]">
          <span className="font-semibold text-[#1f3a64]">Salida del modelo:</span> {selected.clinicalExample}
        </p>
        <p className="mt-1 text-[14px] leading-[1.35] text-[#4a6689]">
          <span className="font-semibold text-[#1f3a64]">Decisión operativa:</span> {selected.operationalAction}
        </p>
      </div>

      <div className="mt-2.5 rounded-lg border border-[#d6e2f2] bg-[#0f284e] px-3.5 py-3 font-mono text-[15px] leading-[1.45] text-[#9ad1ff]">
        Mensaje clave: “no alucines” no elimina el riesgo; solo cambia ligeramente la distribución de salida.
      </div>

      <p className="mt-2.5 text-[15px] leading-[1.35] text-[#5b7292]">
        En clínica, la pregunta no es “¿suena bien?” sino “¿es verificable y útil para decidir?”.
      </p>
    </motion.div>
  );
}

function SplitSupplement({ slide, accent }: { slide: DeckSlide; accent: string }) {
  const normalizedTitle = normalizeTextForMatch(slide.title);

  if (slide.id === "s08" || normalizedTitle.includes("modelo de lenguaje")) return <LlmFlowDiagram accent={accent} />;
  if (slide.id === "s04m" || normalizedTitle.includes("clasificar por funcion")) return <FunctionMapDiagram accent={accent} />;
  if (NON_SEQUENTIAL_MAP_IDS.has(slide.id)) {
    return <CapabilityMapDiagram slide={slide} accent={accent} />;
  }
  if (slide.id === "s04c") {
    return <MiniFlowDiagram bullets={slide.bullets} accent={accent} title="Esquema de decisión" />;
  }
  if (slide.id === "s30" || normalizedTitle.includes("ingenieria de contexto")) return <ContextEngineeringDiagram accent={accent} />;
  if (slide.id === "s09" || normalizedTitle.includes("alucinacion y falsa seguridad")) {
    return <EpistemicProbabilityDemo accent={accent} />;
  }
  if (slide.id === "s30b") return <LiveRecommendationPanel accent={accent} />;
  return null;
}

function CapabilityMapDiagram({ slide, accent }: { slide: DeckSlide; accent: string }) {
  const tones = ["#2f6cd7", "#0f9f74", "#7c3aed", "#d17a09"];
  const isLimitsSlide = slide.id === "s24";
  if (isLimitsSlide) {
    const riskMatrix = [
      {
        title: "Escenario",
        tone: "#d97706",
        rows: [
          "Código ictus / déficit focal agudo",
          "Paciente inestable o deterioro rápido",
          "Decisiones irreversibles o de alto impacto",
        ],
      },
      {
        title: "Riesgo de delegar al modelo",
        tone: "#dc2626",
        rows: [
          "Falsa seguridad por lenguaje fluido",
          "Sesgo por contexto incompleto",
          "Confundir plausibilidad con evidencia",
        ],
      },
      {
        title: "Control obligatorio",
        tone: "#0f9f74",
        rows: [
          "Verificación con guía/paper primario",
          "Corroboración clínica independiente",
          "Trazabilidad de supuestos y límites",
        ],
      },
    ];

    return (
      <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-4">
        <p className="text-[15px] font-bold uppercase tracking-[0.08em]" style={{ color: accent }}>
          Matriz de seguridad clínica (no secuencial)
        </p>

        <div className="mt-2.5 grid gap-2.5 md:grid-cols-3">
          {riskMatrix.map((block) => (
            <motion.div
              key={block.title}
              variants={item}
              className="rounded-lg border border-[#dbe5f3] bg-[#f8fbff] p-3"
              style={{ boxShadow: `inset 3px 0 0 0 ${block.tone}` }}
            >
              <p className="text-[17px] font-extrabold leading-[1.15]" style={{ color: block.tone }}>
                {block.title}
              </p>
              <ul className="mt-1.5 space-y-1">
                {block.rows.map((row) => (
                  <li key={row} className="text-[15px] leading-[1.28] text-[#315379]">
                    - {row}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>

        <div className="mt-2.5 grid gap-2 md:grid-cols-2">
          <motion.div variants={item} className="rounded-lg border border-[#dbe5f3] bg-[#f8fbff] p-3" style={{ boxShadow: "inset 3px 0 0 0 #2f6cd7" }}>
            <p className="text-[16px] font-extrabold text-[#1f4c8c]">Sí puede aportar</p>
            <p className="mt-1 text-[15px] leading-[1.28] text-[#3a5d85]">
              Estructurar diferenciales, resumir evidencia y generar checklist verificables.
            </p>
          </motion.div>
          <motion.div variants={item} className="rounded-lg border border-[#dbe5f3] bg-[#f8fbff] p-3" style={{ boxShadow: "inset 3px 0 0 0 #d97706" }}>
            <p className="text-[16px] font-extrabold text-[#b45309]">No debe decidir sola</p>
            <p className="mt-1 text-[15px] leading-[1.28] text-[#3a5d85]">
              Diagnóstico final, indicación terapéutica crítica o conducta sin validación clínica externa.
            </p>
          </motion.div>
        </div>

        <p className="mt-2 text-[16px] font-semibold leading-[1.3] text-[#587394]">
          Regla de oro: si el riesgo clínico es alto, la IA propone; el médico decide y verifica.
        </p>
      </motion.div>
    );
  }

  const criteriaSource: Array<string | NonNullable<DeckSlide["mapItems"]>[number]> =
    slide.mapItems && slide.mapItems.length > 0 ? slide.mapItems : (slide.bullets ?? []).slice(0, 4);

  const criteria = criteriaSource.map(
    (entry, idx) => {
      if (typeof entry !== "string") {
        const detail = (entry.text ?? entry.d ?? entry.s ?? "").trim();
        return {
          title: (entry.title ?? entry.label ?? `Criterio ${idx + 1}`).trim(),
          detail: detail || `Seleccionar por ajuste a tarea y contexto clínico.`,
          tone: tones[idx % tones.length],
        };
      }

      const splitIdx = entry.indexOf(":");
      if (splitIdx > 0 && splitIdx < entry.length - 1) {
        return {
          title: entry.slice(0, splitIdx).trim(),
          detail: entry.slice(splitIdx + 1).trim(),
          tone: tones[idx % tones.length],
        };
      }
      return {
        title: `Criterio ${idx + 1}`,
        detail: entry,
        tone: tones[idx % tones.length],
      };
    },
  );

  const support = (slide.support ?? []).slice(0, 2);

  return (
    <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-4">
      <p className="text-[15px] font-bold uppercase tracking-[0.08em]" style={{ color: accent }}>
        {isLimitsSlide ? "Mapa de líneas rojas (no secuencial)" : "Mapa comparativo (no secuencial)"}
      </p>

      <div className="mt-2.5 grid gap-2.5 md:grid-cols-2">
        {criteria.map((criterion) => (
          <motion.div
            key={`${criterion.title}-${criterion.detail}`}
            variants={item}
            className="rounded-lg border border-[#dbe5f3] bg-[#f8fbff] p-3"
            style={{ boxShadow: `inset 3px 0 0 0 ${criterion.tone}` }}
          >
            <p className="text-[18px] font-extrabold leading-[1.14]" style={{ color: criterion.tone }}>
              {criterion.title}
            </p>
            <p className="mt-1 text-[16px] leading-[1.26] text-[#35557d]">{renderEmphasisText(compactText(criterion.detail, 10), accent)}</p>
          </motion.div>
        ))}
      </div>

      {!!support.length && (
        <div className="mt-2 grid gap-2 md:grid-cols-2">
          {support.map((entry, idx) => (
            <motion.div
              key={`${entry.title}-${entry.text}`}
              variants={item}
              className="rounded-lg border border-[#dbe5f3] bg-white px-3 py-2.5"
              style={{ boxShadow: `inset 3px 0 0 0 ${tones[(idx + 1) % tones.length]}` }}
            >
              <p className="text-[17px] font-bold text-[#1f3a64]">{entry.title}</p>
              <p className="mt-0.5 text-[15px] leading-[1.28] text-[#486889]">{renderEmphasisText(compactText(entry.text, 12), accent)}</p>
            </motion.div>
          ))}
        </div>
      )}

      <p className="mt-2 text-[16px] font-semibold leading-[1.3] text-[#587394]">
        Se elige por ajuste a tarea y contexto, no por una secuencia fija.
      </p>
    </motion.div>
  );
}

function MiniFlowDiagram({
  bullets,
  accent,
  title = "Esquema operativo",
}: {
  bullets?: string[];
  accent: string;
  title?: string;
}) {
  const labels = useMemo(() => {
    const raw = (bullets ?? []).slice(0, 3).map((entry) => compactText(entry, 12));
    if (!raw.length) return [] as string[];
    return raw.length >= 2 ? raw : [raw[0], "Resultado verificable"];
  }, [bullets]);

  if (!labels.length) return null;

  return (
    <motion.div variants={item} className="flex min-h-0 flex-1 flex-col rounded-xl border border-[#dbe5f3] bg-white p-4">
      <p className="text-[15px] font-bold uppercase tracking-[0.08em]" style={{ color: accent }}>
        {title}
      </p>
      <div className="mt-2 flex min-h-0 flex-1 flex-wrap items-stretch gap-2 rounded-lg border border-[#dbe5f3] bg-[linear-gradient(180deg,#fbfdff,#f3f8ff)] p-2.5">
        {labels.map((label, idx) => (
          <Fragment key={`${label}-${idx}`}>
            <motion.div
              variants={item}
              className="min-w-[210px] flex-1 rounded-xl border border-[#d2e2f6] bg-white px-3 py-2.5"
              style={{ boxShadow: `inset 0 3px 0 0 ${accent}` }}
            >
              <p className="text-[14px] font-bold uppercase tracking-[0.08em] text-[#6b86aa]">Paso {idx + 1}</p>
              <p className="mt-1 text-[20px] font-semibold leading-[1.28] text-[#1f3a64]">{label}</p>
            </motion.div>
            {idx < labels.length - 1 ? (
              <div className="hidden items-center px-0.5 md:flex">
                <ArrowRight className="h-5 w-5 text-[#7f9fc9]" />
              </div>
            ) : null}
          </Fragment>
        ))}
      </div>
      <div className="mt-2 h-1.5 rounded-full bg-[#dce8f8]">
        <motion.div
          className="h-full rounded-full"
          style={{ background: accent }}
          initial={{ width: "12%" }}
          animate={{ width: "100%" }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
      </div>
    </motion.div>
  );
}

type DeploymentPoint = {
  autonomy: number;
  coverage: number;
  risk: number;
  netValue: number;
};

function clampUnit(value: number) {
  return Math.min(1, Math.max(0, value));
}

function coverageAtAutonomy(autonomy: number) {
  const a = clampUnit(autonomy);
  return clampUnit(0.2 + 0.8 * Math.pow(a, 0.78));
}

function riskAtAutonomy(autonomy: number) {
  const a = clampUnit(autonomy);
  return clampUnit(0.08 + 0.82 * Math.pow(a, 2.15));
}

function deploymentAtAutonomy(autonomy: number): DeploymentPoint {
  const a = clampUnit(autonomy);
  const coverage = coverageAtAutonomy(a);
  const risk = riskAtAutonomy(a);
  const netValue = clampUnit(0.18 + coverage * 0.95 - risk * 0.9);
  return { autonomy: a, coverage, risk, netValue };
}

function buildDeploymentCurve() {
  const values: DeploymentPoint[] = [];
  for (let i = 0; i <= 24; i += 1) {
    values.push(deploymentAtAutonomy(i / 24));
  }
  return values;
}

function calculateAuv(points: DeploymentPoint[]) {
  let auv = 0;
  for (let i = 1; i < points.length; i += 1) {
    const dx = points[i].autonomy - points[i - 1].autonomy;
    const avgY = (points[i].netValue + points[i - 1].netValue) / 2;
    auv += dx * avgY;
  }
  return auv;
}

function findOptimalPoint(points: DeploymentPoint[]) {
  return points.reduce((best, point) => (point.netValue > best.netValue ? point : best), points[0]);
}

function DeploymentValueCurveInteractive({ accent, compact = false }: { accent: string; compact?: boolean }) {
  const [autonomy, setAutonomy] = useState(0.56);
  const curve = useMemo(() => buildDeploymentCurve(), []);
  const auv = useMemo(() => calculateAuv(curve), [curve]);
  const optimalPoint = useMemo(() => findOptimalPoint(curve), [curve]);
  const point = useMemo(() => deploymentAtAutonomy(autonomy), [autonomy]);

  const chart = useMemo(() => {
    const width = 900;
    const height = 360;
    const padding = { top: 24, right: 20, bottom: 56, left: 72 };
    const innerW = width - padding.left - padding.right;
    const innerH = height - padding.top - padding.bottom;
    const toX = (value: number) => padding.left + innerW * value;
    const toY = (value: number) => padding.top + innerH * (1 - value);

    const valuePath = curve
      .map((p, idx) => `${idx === 0 ? "M" : "L"} ${toX(p.autonomy).toFixed(1)} ${toY(p.netValue).toFixed(1)}`)
      .join(" ");
    const coveragePath = curve
      .map((p, idx) => `${idx === 0 ? "M" : "L"} ${toX(p.autonomy).toFixed(1)} ${toY(p.coverage).toFixed(1)}`)
      .join(" ");
    const riskPath = curve
      .map((p, idx) => `${idx === 0 ? "M" : "L"} ${toX(p.autonomy).toFixed(1)} ${toY(p.risk).toFixed(1)}`)
      .join(" ");
    const areaPath = `${valuePath} L ${toX(1).toFixed(1)} ${toY(0).toFixed(1)} L ${toX(0).toFixed(1)} ${toY(0).toFixed(1)} Z`;
    const currentX = toX(point.autonomy);
    const currentY = toY(point.netValue);
    const optimalX = toX(optimalPoint.autonomy);
    const optimalY = toY(optimalPoint.netValue);

    return {
      width,
      height,
      padding,
      toX,
      toY,
      valuePath,
      coveragePath,
      riskPath,
      areaPath,
      currentX,
      currentY,
      optimalX,
      optimalY,
    };
  }, [curve, point, optimalPoint]);

  const interpretation =
    autonomy >= 0.75
      ? "Zona de sobreautomatización: aumenta cobertura, pero el riesgo residual empieza a superar la ganancia neta."
      : autonomy <= 0.3
        ? "Zona conservadora: riesgo bajo, pero desaprovechas valor operacional de la IA."
        : "Zona de equilibrio: buena cobertura con riesgo controlado y mayor valor neto de despliegue.";

  return (
    <motion.div variants={item} className="flex h-full min-h-0 flex-col overflow-hidden rounded-xl border border-[#dbe5f3] bg-white p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={`${compact ? "text-[16px]" : "text-[17px]"} font-extrabold uppercase tracking-[0.06em]`} style={{ color: accent }}>
          Frontera de despliegue IA (interactiva)
        </p>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded-full border border-[#d5e3f6] bg-[#f7fbff] px-2.5 py-1 text-[12px] font-semibold text-[#2f6cd7]">
            Valor neto: {(point.netValue * 100).toFixed(0)}%
          </span>
          <span className="rounded-full border border-[#d5e3f6] bg-[#f7fbff] px-2.5 py-1 text-[12px] font-semibold text-[#0f9f74]">
            Cobertura automatizada: {(point.coverage * 100).toFixed(0)}%
          </span>
          <span className="rounded-full border border-[#d5e3f6] bg-[#f7fbff] px-2.5 py-1 text-[12px] font-semibold text-[#b45309]">
            Riesgo residual: {(point.risk * 100).toFixed(0)}%
          </span>
          <span className="rounded-full border border-[#d5e3f6] bg-[#f7fbff] px-2.5 py-1 text-[12px] font-semibold text-[#5b7292]">
            AUV aprox: {auv.toFixed(2)}
          </span>
        </div>
      </div>

      <div className="mt-2 min-h-0 rounded-xl border border-[#dbe5f3] bg-[linear-gradient(180deg,#fbfdff,#f5f9ff)] p-2">
        <div className={`${compact ? "h-[200px] md:h-[220px]" : "h-[240px] md:h-[280px]"} min-h-0`}>
        <svg viewBox={`0 0 ${chart.width} ${chart.height}`} className="h-full w-full">
          <line x1={chart.padding.left} y1={chart.toY(0)} x2={chart.toX(1)} y2={chart.toY(0)} stroke="#9eb4d3" strokeWidth="2.5" />
          <line x1={chart.padding.left} y1={chart.toY(0)} x2={chart.padding.left} y2={chart.toY(1)} stroke="#9eb4d3" strokeWidth="2.5" />

          {[0.25, 0.5, 0.75].map((tick) => (
            <g key={`tick-${tick}`}>
              <line x1={chart.toX(tick)} y1={chart.toY(0)} x2={chart.toX(tick)} y2={chart.toY(1)} stroke="#e1eaf7" strokeDasharray="6 8" />
              <line x1={chart.padding.left} y1={chart.toY(tick)} x2={chart.toX(1)} y2={chart.toY(tick)} stroke="#e1eaf7" strokeDasharray="6 8" />
            </g>
          ))}

          <line x1={chart.toX(0)} y1={chart.toY(0.12)} x2={chart.toX(1)} y2={chart.toY(0.12)} stroke="#b8c9e2" strokeDasharray="7 8" strokeWidth="2" />
          <path d={chart.coveragePath} fill="none" stroke="#2f6cd7" strokeWidth="3" strokeDasharray="8 8" strokeLinecap="round" />
          <path d={chart.riskPath} fill="none" stroke="#d97706" strokeWidth="3" strokeDasharray="6 7" strokeLinecap="round" />
          <path d={chart.areaPath} fill={`${accent}1C`} />
          <path d={chart.valuePath} fill="none" stroke={accent} strokeWidth="5.5" strokeLinecap="round" />

          <line x1={chart.currentX} y1={chart.toY(0)} x2={chart.currentX} y2={chart.currentY} stroke="#6d88ad" strokeDasharray="5 5" />
          <line x1={chart.padding.left} y1={chart.currentY} x2={chart.currentX} y2={chart.currentY} stroke="#6d88ad" strokeDasharray="5 5" />
          <circle cx={chart.currentX} cy={chart.currentY} r="9" fill="#fff" stroke={accent} strokeWidth="4.5" />
          <circle cx={chart.optimalX} cy={chart.optimalY} r="7.5" fill="#fff" stroke="#7c3aed" strokeWidth="4" />

          <text x={chart.width / 2} y={chart.height - 10} textAnchor="middle" fontSize="18" fontWeight="700" fill="#35557d">
            Autonomía operativa (asistido → semiautónomo → automático)
          </text>
          <text x={16} y={chart.height / 2} transform={`rotate(-90 16 ${chart.height / 2})`} textAnchor="middle" fontSize="18" fontWeight="700" fill="#35557d">
            Valor neto clínico-operativo
          </text>
          <text x={chart.currentX + 12} y={chart.currentY - 12} fontSize="16" fontWeight="700" fill="#1f3a64">
            A={(point.autonomy * 100).toFixed(0)}%
          </text>
          <text x={chart.optimalX + 12} y={chart.optimalY + 20} fontSize="15" fontWeight="700" fill="#6b21a8">
            Óptimo
          </text>

          <g transform={`translate(${chart.toX(0.69).toFixed(1)} ${chart.toY(0.96).toFixed(1)})`}>
            <line x1="0" y1="0" x2="24" y2="0" stroke="#2f6cd7" strokeWidth="3" strokeDasharray="8 8" />
            <text x="30" y="4" fontSize="13" fontWeight="700" fill="#2f6cd7">Cobertura</text>
            <line x1="122" y1="0" x2="146" y2="0" stroke="#d97706" strokeWidth="3" strokeDasharray="6 7" />
            <text x="152" y="4" fontSize="13" fontWeight="700" fill="#b45309">Riesgo</text>
            <line x1="236" y1="0" x2="260" y2="0" stroke={accent} strokeWidth="5" />
            <text x="266" y="4" fontSize="13" fontWeight="700" fill={accent}>Valor neto</text>
          </g>

          <text x={chart.toX(0.02)} y={chart.toY(0.16)} fontSize="13" fontWeight="600" fill="#53759f">
            Referencia mínima de utilidad
          </text>
        </svg>
        </div>
      </div>

      <div className="mt-2 rounded-xl border border-[#dbe5f3] bg-[#f8fbff] p-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className={`${compact ? "text-[16px]" : "text-[18px]"} font-bold text-[#1f3a64]`}>Mueve el nivel de autonomía operativa</p>
          <span className="rounded-full border border-[#d5e3f6] bg-white px-2.5 py-1 text-[13px] font-semibold text-[#46678f]">
            Autonomía actual: {(autonomy * 100).toFixed(0)}%
          </span>
        </div>
        <input
          type="range"
          min={0.05}
          max={0.95}
          step={0.01}
          value={autonomy}
          onChange={(event) => setAutonomy(Number(event.target.value))}
          className="mt-2 w-full accent-[#2f6cd7]"
          aria-label="Nivel de autonomía operativa en el despliegue IA"
        />
        <div className="mt-1 flex items-center justify-between text-[13px] font-semibold text-[#6a84a9]">
          <span>Más asistido</span>
          <span>Más automático</span>
        </div>
        <p className={`${compact ? "text-[15px]" : "text-[17px]"} mt-1.5 leading-[1.3] text-[#35557d]`}>{interpretation}</p>
      </div>
    </motion.div>
  );
}

type Point2D = { x: number; y: number };

const VISUAL_PATH_POINTS: Point2D[] = [
  { x: 78, y: 176 },
  { x: 162, y: 140 },
  { x: 252, y: 122 },
  { x: 334, y: 124 },
  { x: 420, y: 124 },
  { x: 522, y: 124 },
  { x: 620, y: 114 },
  { x: 748, y: 98 },
];

const FLOW_STAGES = [
  { at: 0.02, neuro: "Retina", ai: "Input clínico" },
  { at: 0.2, neuro: "Nervio óptico", ai: "Tokenización" },
  { at: 0.36, neuro: "Quiasma", ai: "Atención" },
  { at: 0.56, neuro: "Tracto óptico", ai: "Capas ocultas" },
  { at: 0.74, neuro: "Tálamo (LGN)", ai: "Proyección" },
  { at: 0.92, neuro: "Occipital (V1)", ai: "Salida" },
];

function clampPercent(value: number) {
  return Math.min(100, Math.max(0, value));
}

function interpolatePolyline(points: Point2D[], t: number): Point2D {
  if (points.length <= 1) return points[0] ?? { x: 0, y: 0 };
  if (t <= 0) return points[0];
  if (t >= 1) return points[points.length - 1];

  let totalLength = 0;
  const lengths: number[] = [];
  for (let i = 0; i < points.length - 1; i += 1) {
    const dx = points[i + 1].x - points[i].x;
    const dy = points[i + 1].y - points[i].y;
    const segment = Math.sqrt(dx * dx + dy * dy);
    lengths.push(segment);
    totalLength += segment;
  }

  const targetDistance = t * totalLength;
  let walked = 0;

  for (let i = 0; i < lengths.length; i += 1) {
    const segment = lengths[i];
    if (walked + segment >= targetDistance) {
      const localT = (targetDistance - walked) / segment;
      return {
        x: points[i].x + (points[i + 1].x - points[i].x) * localT,
        y: points[i].y + (points[i + 1].y - points[i].y) * localT,
      };
    }
    walked += segment;
  }

  return points[points.length - 1];
}

function VisualScrollytellingDemo({ accent }: { accent: string }) {
  const [progress, setProgress] = useState(12);
  const normalized = progress / 100;
  const tracerPoint = useMemo(() => interpolatePolyline(VISUAL_PATH_POINTS, normalized), [normalized]);
  const activeStage = useMemo(() => {
    let stageIndex = 0;
    for (let i = 0; i < FLOW_STAGES.length; i += 1) {
      if (normalized >= FLOW_STAGES[i].at) stageIndex = i;
    }
    return stageIndex;
  }, [normalized]);

  const updateByScroll = (deltaY: number) => {
    const direction = deltaY > 0 ? 1 : -1;
    setProgress((prev) => clampPercent(prev + direction * 5));
  };

  return (
    <motion.div variants={item} className="flex h-full min-h-0 flex-col rounded-2xl border border-[#dbe5f3] bg-white p-3 shadow-[0_6px_16px_rgba(15,23,42,0.06)]">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <p className="text-[17px] font-extrabold" style={{ color: accent }}>
          Scrollytelling clínico: de retina a corteza, de input a output
        </p>
        <span className="rounded-full border border-[#d2e0f4] bg-[#f8fbff] px-2 py-1 text-[12px] font-semibold text-[#5b7292]">
          Usa rueda del mouse o slider
        </span>
      </div>

      <div className="mt-2 rounded-xl border border-[#dbe5f3] bg-[linear-gradient(180deg,#fbfdff,#f5f9ff)] p-2.5" onWheel={(event) => {
        event.preventDefault();
        updateByScroll(event.deltaY);
      }}>
        <svg viewBox="0 0 820 230" className="w-full">
          <path d="M72 176 C140 142, 220 124, 336 124 C450 124, 560 118, 752 98" fill="none" stroke="#cedbeb" strokeWidth="8" strokeLinecap="round" />
          <path d="M72 56 C142 88, 220 108, 336 124 C450 140, 560 140, 752 156" fill="none" stroke="#d8e3f2" strokeWidth="6" strokeLinecap="round" strokeDasharray="7 10" />
          <motion.path
            d="M72 176 C140 142, 220 124, 336 124 C450 124, 560 118, 752 98"
            fill="none"
            stroke={accent}
            strokeWidth="8"
            strokeLinecap="round"
            initial={false}
            animate={{ pathLength: normalized }}
            transition={{ duration: 0.35, ease: "easeOut" }}
          />

          {FLOW_STAGES.map((stage, idx) => {
            const point = interpolatePolyline(VISUAL_PATH_POINTS, stage.at);
            const isActive = idx <= activeStage;
            return (
              <g key={`${stage.neuro}-${stage.ai}`}>
                <circle cx={point.x} cy={point.y} r="9" fill={isActive ? accent : "#d3e0f2"} />
                <text x={point.x} y={point.y - 15} textAnchor="middle" fontSize="10" fill={isActive ? "#274267" : "#7f96b4"} fontWeight="700">
                  {stage.neuro}
                </text>
              </g>
            );
          })}

          <motion.circle
            cx={tracerPoint.x}
            cy={tracerPoint.y}
            r="10"
            fill="#ffffff"
            stroke={accent}
            strokeWidth="4"
            initial={false}
            animate={{ cx: tracerPoint.x, cy: tracerPoint.y }}
            transition={{ duration: 0.24, ease: "easeOut" }}
          />
        </svg>
      </div>

      <div className="mt-2 rounded-xl border border-[#dbe5f3] bg-[#f8fbff] p-2.5">
        <div className="mb-1 flex items-center justify-between">
          <p className="text-[12px] font-bold uppercase tracking-[0.08em]" style={{ color: accent }}>
            Progreso narrativo
          </p>
          <span className="text-[12px] font-semibold text-[#5b7292]">{Math.round(progress)}%</span>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={progress}
          onChange={(event) => setProgress(clampPercent(Number(event.target.value)))}
          className="h-2 w-full cursor-pointer accent-[#2f6cd7]"
        />
        <div className="mt-1.5 grid gap-1.5 md:grid-cols-6">
          {FLOW_STAGES.map((stage, idx) => {
            const isActive = idx <= activeStage;
            return (
              <button
                key={stage.neuro}
                type="button"
                onClick={() => setProgress(Math.round(stage.at * 100))}
                className={`rounded-lg border px-2 py-1 text-left transition ${
                  isActive ? "border-[#9ec0ee] bg-white" : "border-[#dbe5f3] bg-[#f2f7ff]"
                }`}
              >
                <p className={`text-[11px] font-bold ${isActive ? "text-[#1e4f9a]" : "text-[#6f87a7]"}`}>{stage.neuro}</p>
                <p className={`mt-0.5 text-[11px] ${isActive ? "text-[#274267]" : "text-[#7c95b4]"}`}>{stage.ai}</p>
              </button>
            );
          })}
        </div>
      </div>

    </motion.div>
  );
}

type ActivationInputPreset = "Guardia neurológica" | "Neuro-oftalmología" | "Consulta ambulatoria";

type ActivationNode = {
  id: string;
  label: string;
  layer: "input" | "hidden" | "output";
  activation: number;
};

type ActivationLink = {
  source: string | ActivationNode;
  target: string | ActivationNode;
  weight: number;
  signal: number;
  active: boolean;
};

const ACTIVATION_PRESET_OPTIONS: ActivationInputPreset[] = [
  "Guardia neurológica",
  "Neuro-oftalmología",
  "Consulta ambulatoria",
];

const ACTIVATION_PRESET_INPUTS: Record<ActivationInputPreset, [number, number, number, number]> = {
  "Guardia neurológica": [0.92, 0.68, 0.33, 0.56],
  "Neuro-oftalmología": [0.82, 0.91, 0.45, 0.38],
  "Consulta ambulatoria": [0.56, 0.44, 0.58, 0.52],
};

const ACTIVATION_INPUT_LABELS = ["Historia", "Exploración", "Imagen", "Laboratorio"];
const ACTIVATION_HIDDEN_LABELS = ["Filtro 1", "Filtro 2", "Filtro 3", "Filtro 4", "Filtro 5"];
const ACTIVATION_OUTPUT_LABELS = ["Hipótesis principal", "Diagnóstico alterno"];

const WEIGHTS_INPUT_HIDDEN = [
  [0.92, 0.64, 0.35, 0.48, 0.56],
  [0.76, 0.88, 0.32, 0.51, 0.42],
  [0.44, 0.59, 0.86, 0.61, 0.73],
  [0.63, 0.47, 0.58, 0.82, 0.68],
];

const WEIGHTS_HIDDEN_OUTPUT = [
  [0.9, 0.52],
  [0.78, 0.67],
  [0.66, 0.76],
  [0.88, 0.58],
  [0.72, 0.84],
];

function sigmoid(value: number) {
  return 1 / (1 + Math.exp(-value));
}

function ActivationGraphDemo({ accent }: { accent: string }) {
  const graphRef = useRef<ForceGraphMethods<ActivationNode, ActivationLink> | undefined>(undefined);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [viewportWidth, setViewportWidth] = useState(760);
  const [signalStrength, setSignalStrength] = useState(72);
  const [threshold, setThreshold] = useState(52);
  const [preset, setPreset] = useState<ActivationInputPreset>("Guardia neurológica");

  useEffect(() => {
    const element = wrapperRef.current;
    if (!element) return;

    const setFromElement = () => {
      const next = Math.max(420, Math.round(element.clientWidth - 8));
      setViewportWidth(next);
    };

    setFromElement();

    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => setFromElement());
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const activationResult = useMemo(() => {
    const signal = signalStrength / 100;
    const thresholdNorm = threshold / 100;

    const inputs = ACTIVATION_PRESET_INPUTS[preset].map((value) => Math.min(1, value * signal));
    const hidden = ACTIVATION_HIDDEN_LABELS.map((_, hiddenIndex) => {
      let sum = 0;
      for (let inputIndex = 0; inputIndex < ACTIVATION_INPUT_LABELS.length; inputIndex += 1) {
        sum += inputs[inputIndex] * WEIGHTS_INPUT_HIDDEN[inputIndex][hiddenIndex];
      }
      return sigmoid(sum * 2.2 - 0.9);
    });

    const outputs = ACTIVATION_OUTPUT_LABELS.map((_, outputIndex) => {
      let sum = 0;
      for (let hiddenIndex = 0; hiddenIndex < ACTIVATION_HIDDEN_LABELS.length; hiddenIndex += 1) {
        sum += hidden[hiddenIndex] * WEIGHTS_HIDDEN_OUTPUT[hiddenIndex][outputIndex];
      }
      return sigmoid(sum * 2.1 - 1.05);
    });

    const nodes: ActivationNode[] = [
      ...ACTIVATION_INPUT_LABELS.map((label, idx) => ({
        id: `in-${idx}`,
        label,
        layer: "input" as const,
        activation: inputs[idx],
      })),
      ...ACTIVATION_HIDDEN_LABELS.map((label, idx) => ({
        id: `hid-${idx}`,
        label,
        layer: "hidden" as const,
        activation: hidden[idx],
      })),
      ...ACTIVATION_OUTPUT_LABELS.map((label, idx) => ({
        id: `out-${idx}`,
        label,
        layer: "output" as const,
        activation: outputs[idx],
      })),
    ];

    const links: ActivationLink[] = [];

    for (let i = 0; i < ACTIVATION_INPUT_LABELS.length; i += 1) {
      for (let h = 0; h < ACTIVATION_HIDDEN_LABELS.length; h += 1) {
        const signalValue = inputs[i] * WEIGHTS_INPUT_HIDDEN[i][h];
        links.push({
          source: `in-${i}`,
          target: `hid-${h}`,
          weight: WEIGHTS_INPUT_HIDDEN[i][h],
          signal: signalValue,
          active: signalValue >= thresholdNorm * 0.8 && hidden[h] >= thresholdNorm,
        });
      }
    }

    for (let h = 0; h < ACTIVATION_HIDDEN_LABELS.length; h += 1) {
      for (let o = 0; o < ACTIVATION_OUTPUT_LABELS.length; o += 1) {
        const signalValue = hidden[h] * WEIGHTS_HIDDEN_OUTPUT[h][o];
        links.push({
          source: `hid-${h}`,
          target: `out-${o}`,
          weight: WEIGHTS_HIDDEN_OUTPUT[h][o],
          signal: signalValue,
          active: signalValue >= thresholdNorm * 0.8 && outputs[o] >= thresholdNorm,
        });
      }
    }

    const strongestOutputIndex = outputs[0] >= outputs[1] ? 0 : 1;
    const strongestOutput = ACTIVATION_OUTPUT_LABELS[strongestOutputIndex];
    const strongestScore = Math.round(outputs[strongestOutputIndex] * 100);
    const activeLinks = links.filter((link) => link.active).length;
    const activeNodes = nodes.filter((node) => node.activation >= thresholdNorm).length;

    return {
      nodes,
      links,
      strongestOutput,
      strongestScore,
      activeLinks,
      activeNodes,
      thresholdNorm,
    };
  }, [preset, signalStrength, threshold]);

  const graphHeight = Math.max(220, Math.min(300, Math.round(viewportWidth * 0.3)));

  return (
    <motion.div variants={item} className="flex h-full min-h-0 flex-col rounded-2xl border border-[#dbe5f3] bg-white p-3 shadow-[0_6px_16px_rgba(15,23,42,0.06)]">
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <p className="text-[17px] font-extrabold" style={{ color: accent }}>
          Grafo de activación neuronal en vivo (físicas + señal)
        </p>
        <span className="rounded-full border border-[#d2e0f4] bg-[#f8fbff] px-2 py-1 text-[12px] font-semibold text-[#5b7292]">
          react-force-graph · layout dinámico
        </span>
      </div>

      <div className="mt-2 grid gap-2 md:grid-cols-3">
        <label className="text-[12px] font-semibold text-[#4d678a]">
          Escenario
          <select
            value={preset}
            onChange={(event) => setPreset(event.target.value as ActivationInputPreset)}
            className="mt-1 h-9 w-full rounded-lg border border-[#c9d9ee] bg-white px-2 text-sm text-[#12305f] outline-none focus:border-[#87aee5]"
          >
            {ACTIVATION_PRESET_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        <label className="text-[12px] font-semibold text-[#4d678a]">
          Intensidad de entrada: {signalStrength}%
          <input
            type="range"
            min={15}
            max={100}
            value={signalStrength}
            onChange={(event) => setSignalStrength(Number(event.target.value))}
            className="mt-1 h-2 w-full cursor-pointer accent-[#2f6cd7]"
          />
        </label>
        <label className="text-[12px] font-semibold text-[#4d678a]">
          Umbral de activación: {threshold}%
          <input
            type="range"
            min={25}
            max={85}
            value={threshold}
            onChange={(event) => setThreshold(Number(event.target.value))}
            className="mt-1 h-2 w-full cursor-pointer accent-[#2f6cd7]"
          />
        </label>
      </div>

      <div ref={wrapperRef} className="mt-2 min-h-0 flex-1 overflow-hidden rounded-xl border border-[#dbe5f3] bg-[linear-gradient(180deg,#fbfdff,#f5f9ff)]">
        <ForceGraph2D
          ref={graphRef}
          graphData={{
            nodes: activationResult.nodes,
            links: activationResult.links,
          }}
          width={viewportWidth}
          height={graphHeight}
          cooldownTicks={60}
          onEngineStop={() => graphRef.current?.zoomToFit(250, 60)}
          d3VelocityDecay={0.35}
          d3AlphaDecay={0.035}
          nodeRelSize={8}
          nodeCanvasObject={(node: ForceNodeObject<ActivationNode>, ctx: CanvasRenderingContext2D, globalScale: number) => {
            const fontSize = 11 / globalScale;
            const isAboveThreshold = node.activation >= activationResult.thresholdNorm;
            const radius = Math.max(6, 8 + node.activation * 11);
            const x = node.x ?? 0;
            const y = node.y ?? 0;

            const layerColor =
              node.layer === "input" ? "#2563eb" : node.layer === "hidden" ? "#0f9f74" : "#7c3aed";
            const fill = isAboveThreshold ? layerColor : "#d6e2f3";

            ctx.beginPath();
            ctx.arc(x, y, radius, 0, 2 * Math.PI);
            ctx.fillStyle = fill;
            ctx.fill();
            ctx.lineWidth = isAboveThreshold ? 2.2 : 1.3;
            ctx.strokeStyle = isAboveThreshold ? "#0f284e" : "#b9cde8";
            ctx.stroke();

            ctx.font = `${fontSize}px ui-sans-serif, system-ui`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillStyle = "#0f284e";
            ctx.fillText(node.label, x, y + radius + 9);
          }}
          linkColor={(link: ForceLinkObject<ActivationNode, ActivationLink>) => (link.active ? accent : "#c9d8ec")}
          linkWidth={(link: ForceLinkObject<ActivationNode, ActivationLink>) => (link.active ? 2.6 : 0.8)}
          linkDirectionalParticles={(link: ForceLinkObject<ActivationNode, ActivationLink>) => (link.active ? 3 : 0)}
          linkDirectionalParticleWidth={(link: ForceLinkObject<ActivationNode, ActivationLink>) => (link.active ? 2.4 : 0)}
          linkDirectionalParticleSpeed={(link: ForceLinkObject<ActivationNode, ActivationLink>) =>
            Math.max(0.003, link.signal * 0.018)
          }
          linkCanvasObjectMode={() => "after"}
          linkCanvasObject={(link: ForceLinkObject<ActivationNode, ActivationLink>, ctx: CanvasRenderingContext2D) => {
            if (!link.active) return;
            const startX = ((link.source as { x?: number }).x ?? 0);
            const startY = ((link.source as { y?: number }).y ?? 0);
            const endX = ((link.target as { x?: number }).x ?? 0);
            const endY = ((link.target as { y?: number }).y ?? 0);
            const midX = (startX + endX) / 2;
            const midY = (startY + endY) / 2;

            ctx.font = "10px ui-sans-serif, system-ui";
            ctx.fillStyle = "#3b5f8d";
            ctx.fillText(`${Math.round(link.weight * 100)}%`, midX + 4, midY - 4);
          }}
          nodeLabel={(node: ForceNodeObject<ActivationNode>) =>
            `${node.label} · activación ${(node.activation * 100).toFixed(0)}%`
          }
        />
      </div>

      <div className="mt-2 grid gap-2 md:grid-cols-3">
        <div className="rounded-lg border border-[#dbe5f3] bg-[#f8fbff] p-2">
          <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#4b6e9b]">Salida dominante</p>
          <p className="mt-1 text-[14px] font-extrabold text-[#0f284e]">
            {activationResult.strongestOutput} ({activationResult.strongestScore}%)
          </p>
        </div>
        <div className="rounded-lg border border-[#dbe5f3] bg-[#f8fbff] p-2">
          <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#4b6e9b]">Nodos activos</p>
          <p className="mt-1 text-[14px] font-extrabold text-[#0f284e]">{activationResult.activeNodes}</p>
        </div>
        <div className="rounded-lg border border-[#dbe5f3] bg-[#f8fbff] p-2">
          <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#4b6e9b]">Conexiones activas</p>
          <p className="mt-1 text-[14px] font-extrabold text-[#0f284e]">{activationResult.activeLinks}</p>
        </div>
      </div>

    </motion.div>
  );
}

function MedicalTableDemo({ accent }: { accent: string }) {
  const [flags, setFlags] = useState({
    inicioSubito: false,
    focalidad: false,
    afasia: false,
    cefaleaSevera: false,
  });

  const toggleFlag = (key: keyof typeof flags) => {
    setFlags((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const positiveCount = Object.values(flags).filter(Boolean).length;
  const priority =
    positiveCount >= 3
      ? { label: "Prioridad alta", tone: "text-[#b42318] bg-[#fff2f0] border-[#f3b6af]" }
      : positiveCount >= 2
        ? { label: "Prioridad intermedia", tone: "text-[#b45309] bg-[#fffbeb] border-[#f5d08b]" }
        : { label: "Prioridad baja", tone: "text-[#166534] bg-[#f0fdf4] border-[#b7e5c2]" };

  const rows = [
    { key: "inicioSubito", label: "Inicio súbito" },
    { key: "focalidad", label: "Déficit focal objetivo" },
    { key: "afasia", label: "Afasia/disartria nueva" },
    { key: "cefaleaSevera", label: "Cefalea severa atípica" },
  ] as const;

  return (
    <motion.div variants={item} className="rounded-2xl border border-[#dbe5f3] bg-white p-4 shadow-[0_6px_16px_rgba(15,23,42,0.06)]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[17px] font-extrabold" style={{ color: accent }}>
          Demo interactiva: tabla médica
        </p>
        <span className="text-[12px] font-semibold text-[#5b7292]">React recalcula en tiempo real</span>
      </div>

      <div className="mt-3 grid gap-2 md:grid-cols-2">
        {rows.map((row) => {
          const isActive = flags[row.key];
          return (
            <button
              key={row.key}
              type="button"
              onClick={() => toggleFlag(row.key)}
              className={`rounded-lg border px-3 py-2 text-left text-sm transition ${
                isActive
                  ? "border-[#7aa0d8] bg-[#edf4ff] text-[#12305f]"
                  : "border-[#dbe5f3] bg-[#f8fbff] text-[#4b6486] hover:bg-[#f2f7ff]"
              }`}
            >
              <span className="font-semibold">{row.label}</span>
              <span className="ml-2 text-[12px]">{isActive ? "Sí" : "No"}</span>
            </button>
          );
        })}
      </div>

      <div className={`mt-3 rounded-lg border px-3 py-2 text-sm font-semibold ${priority.tone}`}>
        Resultado dinámico: {priority.label} ({positiveCount}/4 flags)
      </div>
      <p className="mt-2 text-[12px] text-[#5b7292]">Ventaja frente a slide estática: la priorización cambia al modificar inputs.</p>
    </motion.div>
  );
}

type ModelProfile = {
  id: string;
  name: string;
  company: string;
  logo: string;
  precision: number;
  speed: number;
  cost: number;
  privacy: number;
  coding: number;
  research: number;
  realtime: number;
  note: string;
};

function ModelComparatorDemo({ accent }: { accent: string }) {
  const { task, priority, context } = usePresentationStore((state) => state.comparator);
  const setComparatorSelection = usePresentationStore((state) => state.setComparatorSelection);

  const models: ModelProfile[] = [
    {
      id: "gpt",
      name: "GPT 5.2",
      company: "OpenAI",
      logo: "gpt.png",
      precision: 9,
      speed: 8,
      cost: 6,
      privacy: 5,
      coding: 9,
      research: 8,
      realtime: 6,
      note: "Muy equilibrado para trabajo clínico-docente y código.",
    },
    {
      id: "gemini",
      name: "Gemini 3.1 Pro",
      company: "Google",
      logo: "gemini.png",
      precision: 8,
      speed: 8,
      cost: 7,
      privacy: 6,
      coding: 7,
      research: 8,
      realtime: 7,
      note: "Fuerte cuando se integra con ecosistema de Google.",
    },
    {
      id: "claude",
      name: "Claude Opus/Sonnet",
      company: "Anthropic",
      logo: "claude.png",
      precision: 9,
      speed: 7,
      cost: 6,
      privacy: 6,
      coding: 9,
      research: 8,
      realtime: 5,
      note: "Excelente para redacción larga, análisis crítico y código.",
    },
    {
      id: "grok",
      name: "Grok 4",
      company: "xAI",
      logo: "grok.png",
      precision: 7,
      speed: 8,
      cost: 7,
      privacy: 4,
      coding: 7,
      research: 7,
      realtime: 9,
      note: "Destaca en señal en tiempo real y contexto social.",
    },
    {
      id: "local",
      name: "Locales (Llama/Qwen/DeepSeek)",
      company: "Open source",
      logo: "deepseek.png",
      precision: 7,
      speed: 6,
      cost: 9,
      privacy: 10,
      coding: 8,
      research: 6,
      realtime: 3,
      note: "Máximo control y privacidad; requiere operación técnica.",
    },
    {
      id: "ollama",
      name: "Ollama (local)",
      company: "Runtime local",
      logo: "ollama.png",
      precision: 7,
      speed: 7,
      cost: 9,
      privacy: 10,
      coding: 8,
      research: 5,
      realtime: 3,
      note: "Ideal si priorizas privacidad y ejecución local sin nube.",
    },
    {
      id: "kimi",
      name: "Kimi",
      company: "Moonshot AI",
      logo: "kimi.png",
      precision: 8,
      speed: 7,
      cost: 8,
      privacy: 5,
      coding: 7,
      research: 9,
      realtime: 5,
      note: "Fuerte en contexto largo y lectura/síntesis documental.",
    },
    {
      id: "perplexity",
      name: "Perplexity Sonar",
      company: "Perplexity",
      logo: "perplexity.png",
      precision: 8,
      speed: 8,
      cost: 7,
      privacy: 5,
      coding: 5,
      research: 9,
      realtime: 8,
      note: "Muy fuerte para investigación rápida con fuentes citadas.",
    },
  ];

  const baseWeights: Record<ComparatorTask, Record<string, number>> = {
    Docencia: { precision: 3, speed: 2, cost: 1, privacy: 1, coding: 1, research: 2, realtime: 0 },
    Investigación: { precision: 3, speed: 1, cost: 1, privacy: 1, coding: 1, research: 4, realtime: 1 },
    Programación: { precision: 2, speed: 2, cost: 1, privacy: 1, coding: 4, research: 1, realtime: 0 },
    "Guardia clínica": { precision: 4, speed: 3, cost: 1, privacy: 2, coding: 0, research: 1, realtime: 2 },
  };

  const priorityBoost: Record<ComparatorPriority, Record<string, number>> = {
    Precisión: { precision: 3 },
    Velocidad: { speed: 3, realtime: 1 },
    Costo: { cost: 3 },
    Privacidad: { privacy: 3 },
  };

  const contextBoost: Record<ComparatorContext, Record<string, number>> = {
    Hospital: { privacy: 2, precision: 1 },
    Clase: { speed: 1, cost: 1, research: 1 },
    Investigación: { research: 2, precision: 1 },
    Desarrollo: { coding: 2, speed: 1, cost: 1 },
  };

  const mergedWeights: Record<string, number> = {
    ...baseWeights[task],
    ...Object.fromEntries(
      Object.entries({ ...priorityBoost[priority], ...contextBoost[context] }).map(([key, value]) => [
        key,
        (baseWeights[task][key] ?? 0) + value,
      ]),
    ),
  };

  const scored = models
    .map((model) => {
      const score =
        model.precision * (mergedWeights.precision ?? 0) +
        model.speed * (mergedWeights.speed ?? 0) +
        model.cost * (mergedWeights.cost ?? 0) +
        model.privacy * (mergedWeights.privacy ?? 0) +
        model.coding * (mergedWeights.coding ?? 0) +
        model.research * (mergedWeights.research ?? 0) +
        model.realtime * (mergedWeights.realtime ?? 0);
      return { ...model, score };
    })
    .sort((a, b) => b.score - a.score);

  const topThree = scored.slice(0, 3);
  const maxScore = topThree[0]?.score ?? 1;
  const metricConfig: Array<{
    key: keyof Pick<ModelProfile, "precision" | "speed" | "privacy" | "cost">;
    label: string;
    icon: typeof BarChart3;
    color: string;
  }> = [
    { key: "precision", label: "Precisión", icon: BarChart3, color: "#2f6cd7" },
    { key: "speed", label: "Velocidad", icon: Clock3, color: "#0f9f74" },
    { key: "privacy", label: "Privacidad", icon: Lock, color: "#7c3aed" },
    { key: "cost", label: "Costo", icon: Coins, color: "#d97706" },
  ];

  return (
    <motion.div variants={item} className="rounded-2xl border border-[#dbe5f3] bg-white p-4 shadow-[0_6px_16px_rgba(15,23,42,0.06)]">
      <div className="flex items-center justify-between gap-3">
        <p className="text-[17px] font-extrabold" style={{ color: accent }}>
          Comparador interactivo de modelos
        </p>
        <span className="text-[12px] font-semibold text-[#5b7292]">PowerPoint no lo hace así en vivo</span>
      </div>

      <div className="mt-3 grid gap-2 md:grid-cols-3">
        <label className="text-[12px] font-semibold text-[#4d678a]">
          Tarea
          <select
            value={task}
            onChange={(event) => setComparatorSelection({ task: event.target.value as ComparatorTask })}
            className="mt-1 h-9 w-full rounded-lg border border-[#c9d9ee] bg-white px-2 text-sm text-[#12305f] outline-none focus:border-[#87aee5]"
          >
            {(["Docencia", "Investigación", "Programación", "Guardia clínica"] as ComparatorTask[]).map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        <label className="text-[12px] font-semibold text-[#4d678a]">
          Prioridad
          <select
            value={priority}
            onChange={(event) => setComparatorSelection({ priority: event.target.value as ComparatorPriority })}
            className="mt-1 h-9 w-full rounded-lg border border-[#c9d9ee] bg-white px-2 text-sm text-[#12305f] outline-none focus:border-[#87aee5]"
          >
            {(["Precisión", "Velocidad", "Costo", "Privacidad"] as ComparatorPriority[]).map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
        <label className="text-[12px] font-semibold text-[#4d678a]">
          Contexto
          <select
            value={context}
            onChange={(event) => setComparatorSelection({ context: event.target.value as ComparatorContext })}
            className="mt-1 h-9 w-full rounded-lg border border-[#c9d9ee] bg-white px-2 text-sm text-[#12305f] outline-none focus:border-[#87aee5]"
          >
            {(["Hospital", "Clase", "Investigación", "Desarrollo"] as ComparatorContext[]).map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-3 grid gap-2 md:grid-cols-3">
        {topThree.map((model, idx) => (
          <div
            key={model.id}
            className="rounded-xl border border-[#dbe5f3] bg-[linear-gradient(180deg,#f9fbff,#f4f8ff)] p-3 shadow-[0_4px_12px_rgba(15,23,42,0.05)]"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex min-w-0 items-center gap-2">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#2f6cd7] text-[12px] font-bold text-white">
                  {idx + 1}
                </span>
                <Image
                  src={`/assets/logos/${model.logo}`}
                  alt={model.name}
                  width={isWordmarkLogo(model.logo) ? 104 : 22}
                  height={22}
                  quality={100}
                  unoptimized
                  className={`${isWordmarkLogo(model.logo) ? "h-6 max-w-[104px]" : "h-[22px] w-[22px]"} w-auto object-contain`}
                />
                <div className="min-w-0">
                  <p className="line-clamp-1 text-sm font-extrabold text-[#0f284e]">{model.name}</p>
                  <p className="text-[12px] text-[#5b7292]">{model.company}</p>
                </div>
              </div>
              <span className="rounded-md bg-[#e8effc] px-2 py-0.5 text-[11px] font-bold text-[#2f6cd7]">
                {model.score}
              </span>
            </div>

            <div className="mt-2 h-2 rounded-full bg-[#dfe9f6]">
              <motion.div
                className="h-full rounded-full bg-[linear-gradient(90deg,#2f6cd7,#5ea7ff)]"
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(14, Math.round((model.score / maxScore) * 100))}%` }}
                transition={{ duration: 0.35, ease: "easeOut" }}
              />
            </div>

            <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1.5">
              {metricConfig.map((metric) => {
                const Icon = metric.icon;
                const value = model[metric.key];
                return (
                  <div key={`${model.id}-${metric.key}`} className="rounded-lg border border-[#d9e4f4] bg-white px-2 py-1.5">
                    <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-[#48658d]">
                      <span className="inline-flex items-center gap-1">
                        <Icon className="h-3.5 w-3.5" style={{ color: metric.color }} />
                        {metric.label}
                      </span>
                      <span>{value}/10</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#e6eefb]">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: metric.color }}
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.max(8, value * 10)}%` }}
                        transition={{ duration: 0.28, ease: "easeOut", delay: idx * 0.05 }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-2 text-[12px] leading-[1.35] text-[#43648b]">{model.note}</p>
          </div>
        ))}
      </div>

      <p className="mt-2 text-[12px] text-[#5b7292]">
        Recomendación en vivo basada en {task.toLowerCase()}, prioridad de {priority.toLowerCase()} y contexto de{" "}
        {context.toLowerCase()}.
      </p>
    </motion.div>
  );
}

type NeuralMode = "perceptron" | "ml" | "deep" | "generativa";

type NeuralPreset = {
  id: NeuralMode;
  label: string;
  short: string;
  layers: number[];
  layerLabels: string[];
  layerColors: string[];
  summary: string;
};

const NEURAL_PRESETS: NeuralPreset[] = [
  {
    id: "perceptron",
    label: "Perceptrón simple",
    short: "Clasificación lineal básica",
    layers: [3, 1],
    layerLabels: ["Entrada", "Salida"],
    layerColors: ["#2563eb", "#0f9f74"],
    summary: "Un solo paso de decisión. Útil para explicar el fundamento.",
  },
  {
    id: "ml",
    label: "Machine Learning",
    short: "Features + clasificador",
    layers: [4, 5, 3],
    layerLabels: ["Variables", "Filtros", "Clases"],
    layerColors: ["#2563eb", "#8b5cf6", "#0f9f74"],
    summary: "Capta relaciones no triviales sin mucha profundidad.",
  },
  {
    id: "deep",
    label: "Deep Learning",
    short: "Múltiples capas ocultas",
    layers: [5, 8, 8, 6, 4],
    layerLabels: ["Input", "Filtro 1", "Filtro 2", "Filtro 3", "Output"],
    layerColors: ["#2563eb", "#7c3aed", "#db2777", "#f59e0b", "#0f9f74"],
    summary: "Más profundidad, más capacidad de patrones complejos.",
  },
  {
    id: "generativa",
    label: "IA generativa (esquema)",
    short: "Codificador + decodificador",
    layers: [4, 7, 7, 7, 5],
    layerLabels: ["Prompt", "Encoder", "Latente", "Decoder", "Token"],
    layerColors: ["#2563eb", "#0ea5e9", "#7c3aed", "#db2777", "#0f9f74"],
    summary: "Predice la siguiente unidad de salida condicionada por contexto.",
  },
];

type NeuralLayerNode = {
  id: string;
  layerIndex: number;
  x: number;
  y: number;
};

type NeuralLayerEdge = {
  from: NeuralLayerNode;
  to: NeuralLayerNode;
  layerIndex: number;
};

function buildLayeredGraph(layers: number[]) {
  const width = 1080;
  const height = 420;
  const padX = 72;
  const padY = 58;
  const layerGap = layers.length > 1 ? (width - padX * 2) / (layers.length - 1) : 0;
  const nodes: NeuralLayerNode[][] = [];
  const edges: NeuralLayerEdge[] = [];

  layers.forEach((count, layerIndex) => {
    const layerNodes: NeuralLayerNode[] = [];
    const stepY = count > 1 ? (height - padY * 2) / (count - 1) : 0;
    for (let nodeIndex = 0; nodeIndex < count; nodeIndex += 1) {
      const y = count === 1 ? height / 2 : padY + nodeIndex * stepY;
      layerNodes.push({
        id: `L${layerIndex}N${nodeIndex}`,
        layerIndex,
        x: padX + layerIndex * layerGap,
        y,
      });
    }
    nodes.push(layerNodes);
  });

  for (let layerIndex = 0; layerIndex < nodes.length - 1; layerIndex += 1) {
    const current = nodes[layerIndex];
    const next = nodes[layerIndex + 1];
    current.forEach((fromNode, fromIdx) => {
      next.forEach((toNode, toIdx) => {
        const denseEnough = current.length * next.length <= 42;
        if (!denseEnough) {
          const near = Math.abs((fromIdx / Math.max(current.length - 1, 1)) - (toIdx / Math.max(next.length - 1, 1))) <= 0.42;
          if (!near) return;
        }
        edges.push({
          from: fromNode,
          to: toNode,
          layerIndex,
        });
      });
    });
  }

  return { width, height, nodes, edges };
}

function NeuralNetwork3DDemo({ accent, buildStep }: { accent: string; buildStep: number }) {
  const [mode, setMode] = useState<NeuralMode>("deep");
  const preset = NEURAL_PRESETS.find((item) => item.id === mode) ?? NEURAL_PRESETS[0];
  const graph = useMemo(() => buildLayeredGraph(preset.layers), [preset.layers]);
  const activeLayer = Math.min(buildStep, Math.max(preset.layers.length - 1, 0));

  return (
    <motion.div variants={item} className="flex h-full min-h-0 flex-col rounded-2xl border border-[#dbe5f3] bg-white p-3 shadow-[0_8px_20px_rgba(15,23,42,0.08)]">
      <div className="mb-1.5 flex flex-wrap items-center justify-between gap-1.5">
        <div>
          <p className="text-[19px] font-extrabold" style={{ color: accent }}>
            Laboratorio de arquitecturas neuronales
          </p>
          <p className="text-[13px] text-[#53759f]">{preset.short}</p>
        </div>
        <span className="rounded-md bg-[#edf4ff] px-2 py-1 text-[12px] font-semibold text-[#2f6cd7]">
          Capa activa: {preset.layerLabels[activeLayer] ?? "Output"}
        </span>
      </div>

      <div className="mb-2 flex flex-wrap gap-1.5">
        {NEURAL_PRESETS.map((candidate) => (
          <button
            key={candidate.id}
            type="button"
            onClick={() => setMode(candidate.id)}
            className={`rounded-lg border px-2.5 py-1 text-[12px] font-semibold transition ${
              candidate.id === mode
                ? "border-[#95b9ed] bg-[#eef5ff] text-[#1d4d89]"
                : "border-[#d6e2f2] bg-[#f8fbff] text-[#5d7698] hover:bg-[#eff5ff]"
            }`}
          >
            {candidate.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-hidden rounded-xl border border-[#dbe5f3] bg-[linear-gradient(180deg,#fbfdff,#f1f6ff)] p-2.5">
        <svg viewBox={`0 0 ${graph.width} ${graph.height}`} className="h-full w-full">
          {graph.nodes.map((layerNodes, layerIndex) => (
            <Fragment key={`layer-bg-${layerIndex}`}>
              <rect
                x={layerNodes[0].x - 42}
                y={18}
                width={84}
                height={graph.height - 36}
                rx={20}
                fill={preset.layerColors[layerIndex % preset.layerColors.length]}
                opacity={layerIndex <= activeLayer ? 0.12 : 0.05}
              />
              <text
                x={layerNodes[0].x}
                y={34}
                textAnchor="middle"
                fontSize="12"
                fontWeight="700"
                fill={preset.layerColors[layerIndex % preset.layerColors.length]}
              >
                {preset.layerLabels[layerIndex] ?? `Filtro ${layerIndex}`}
              </text>
            </Fragment>
          ))}

          {graph.edges.map((edge, idx) => {
            const color = preset.layerColors[edge.layerIndex % preset.layerColors.length];
            const active = edge.layerIndex <= activeLayer - 1;
            return (
              <line
                key={`edge-${idx}`}
                x1={edge.from.x}
                y1={edge.from.y}
                x2={edge.to.x}
                y2={edge.to.y}
                stroke={color}
                strokeOpacity={active ? 0.68 : 0.16}
                strokeWidth={active ? 1.8 : 0.8}
              />
            );
          })}

          {graph.nodes.flat().map((node) => {
            const color = preset.layerColors[node.layerIndex % preset.layerColors.length];
            const active = node.layerIndex <= activeLayer;
            return (
              <g key={node.id}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={active ? 8 : 6}
                  fill={active ? color : "#c7d7ec"}
                  stroke={active ? "#1f3a64" : "#9fb6d7"}
                  strokeWidth={active ? 1.4 : 0.7}
                />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="mt-1.5 grid gap-2 md:grid-cols-2">
        <div className="rounded-lg border border-[#dbe5f3] bg-[#f8fbff] px-3 py-2">
          <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#4b6e9b]">Lectura rápida</p>
          <p className="mt-1 text-[12px] leading-[1.32] text-[#2d4d74]">{preset.summary}</p>
        </div>
        <div className="rounded-lg border border-[#dbe5f3] bg-[#f8fbff] px-3 py-2">
          <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#4b6e9b]">Interacción</p>
          <p className="mt-1 text-[12px] leading-[1.32] text-[#2d4d74]">
            Flecha derecha recorre capas. Selecciona arquitectura para comparar perceptrón, ML, deep learning e IA generativa.
          </p>
        </div>
      </div>
    </motion.div>
  );
}

type FlowBlock = {
  id: string;
  title: string;
  detail: string;
  short: string;
  color: string;
};

const TRANSFORMER_FLOW: FlowBlock[] = [
  { id: "tokens", title: "Tokenización", detail: "Texto a unidades", short: "Input", color: "#2563eb" },
  { id: "embed", title: "Embeddings", detail: "Vector semántico", short: "Emb", color: "#0ea5e9" },
  { id: "attn", title: "Self-Attention", detail: "Peso por contexto", short: "Attn", color: "#7c3aed" },
  { id: "ffn", title: "Feed Forward", detail: "Transformación interna", short: "FFN", color: "#db2777" },
  { id: "res", title: "Residual + Norm", detail: "Estabilidad", short: "Norm", color: "#f59e0b" },
  { id: "head", title: "Proyección final", detail: "Próximo token", short: "Output", color: "#0f9f74" },
];

function shuffleList<T>(input: T[]) {
  const copy = [...input];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function TransformerDragDemo({ accent }: { accent: string }) {
  const canonicalIds = useMemo(() => TRANSFORMER_FLOW.map((block) => block.id), []);
  const [order, setOrder] = useState<string[]>(() => shuffleList(canonicalIds));
  const blockById = useMemo(
    () => Object.fromEntries(TRANSFORMER_FLOW.map((block) => [block.id, block])),
    [],
  );
  const nextById = useMemo(
    () => Object.fromEntries(canonicalIds.map((id, idx) => [id, canonicalIds[idx + 1] ?? null])),
    [canonicalIds],
  );

  const correctPositions = order.reduce((acc, id, idx) => acc + (id === canonicalIds[idx] ? 1 : 0), 0);
  const allCorrect = correctPositions === canonicalIds.length;
  const flowScore = Math.round((correctPositions / canonicalIds.length) * 100);

  return (
    <motion.div variants={item} className="flex h-full flex-col rounded-2xl border border-[#dbe5f3] bg-white p-4 shadow-[0_8px_20px_rgba(15,23,42,0.08)]">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[19px] font-extrabold" style={{ color: accent }}>
            Reto interactivo: ordena el flujo del Transformer
          </p>
          <p className="text-[13px] text-[#53759f]">Arrastra tarjetas y construye la cadena correcta de inferencia.</p>
        </div>
        <span className={`rounded-md px-2.5 py-1 text-[12px] font-semibold ${allCorrect ? "bg-[#ebf8f1] text-[#166534]" : "bg-[#f5f8ff] text-[#315a94]"}`}>
          Precisión del flujo: {flowScore}%
        </span>
      </div>

      <div className="mb-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setOrder(shuffleList(canonicalIds))}
          className="rounded-lg border border-[#bfd0e6] bg-[#f8fbff] px-3 py-1 text-[12px] font-semibold text-[#24476f] transition hover:bg-[#edf4ff]"
        >
          Mezclar
        </button>
        <button
          type="button"
          onClick={() => setOrder(canonicalIds)}
          className="rounded-lg border border-[#bfd0e6] bg-[#f8fbff] px-3 py-1 text-[12px] font-semibold text-[#24476f] transition hover:bg-[#edf4ff]"
        >
          Mostrar orden correcto
        </button>
      </div>

      <div className="mb-2 grid grid-cols-6 gap-2">
        {canonicalIds.map((id, idx) => {
          const block = blockById[id] as FlowBlock;
          return (
            <div key={`target-${id}`} className="rounded-lg border border-dashed border-[#cfe0f4] bg-[#f8fbff] px-2 py-1.5 text-center">
              <p className="text-[11px] font-bold text-[#5f7b9d]">Objetivo {idx + 1}</p>
              <p className="text-[12px] font-semibold" style={{ color: block.color }}>
                {block.short}
              </p>
            </div>
          );
        })}
      </div>

      <div className="min-h-0 flex-1 overflow-hidden rounded-xl border border-[#dbe5f3] bg-[linear-gradient(180deg,#fbfdff,#f2f7ff)] p-2.5">
        <Reorder.Group axis="x" values={order} onReorder={setOrder} className="flex h-full items-center gap-2 overflow-x-auto">
          {order.map((id, idx) => {
            const block = blockById[id] as FlowBlock;
            const isCorrectHere = canonicalIds[idx] === id;
            const next = order[idx + 1] ?? null;
            const linkOk = nextById[id] === next;
            return (
              <Fragment key={id}>
                <Reorder.Item
                  value={id}
                  whileDrag={{ scale: 1.03 }}
                  className={`h-[150px] w-[172px] shrink-0 cursor-grab rounded-xl border px-3 py-2 active:cursor-grabbing ${
                    isCorrectHere ? "border-[#8ec5aa] bg-[#f0fbf5]" : "border-[#cfe0f4] bg-white"
                  }`}
                  style={{ boxShadow: `inset 0 3px 0 0 ${block.color}` }}
                >
                  <div className="flex h-full flex-col">
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="rounded-full border border-[#d4e2f5] bg-[#f8fbff] px-2 py-0.5 text-[11px] font-bold text-[#476890]">
                        {idx + 1}
                      </span>
                      <span className="rounded-full px-1.5 py-0.5 text-[11px] font-bold text-white" style={{ background: block.color }}>
                        {block.short}
                      </span>
                    </div>
                    <p className="text-[14px] font-extrabold leading-tight text-[#12305f]">{block.title}</p>
                    <p className="mt-1 text-[12px] leading-[1.3] text-[#5b7292]">{block.detail}</p>
                    <div className="mt-auto flex justify-end">
                      <span className="rounded-full border border-[#bfd0e6] bg-white px-2 py-0.5 text-[11px] font-semibold text-[#53759f]">
                        arrástrame
                      </span>
                    </div>
                  </div>
                </Reorder.Item>
                {idx < order.length - 1 ? (
                  <div className={`h-[2px] w-5 shrink-0 rounded-full ${linkOk ? "bg-[#16a34a]" : "bg-[#94a8c7]"}`} />
                ) : null}
              </Fragment>
            );
          })}
        </Reorder.Group>
      </div>

      <p className="mt-2 text-[12px] text-[#5b7292]">
        Verde = transición correcta. En clase, esto permite explicar dependencias reales entre etapas en lugar de bullets estáticos.
      </p>
    </motion.div>
  );
}

function PromptQualityDemo({ accent }: { accent: string }) {
  const cards = [
    {
      title: "Prompt básico",
      text: "“Explícame ACV.”",
      tone: "#2563eb",
    },
    {
      title: "Prompt estructurado",
      text: "“Explícame ACV para residentes, en 8 puntos, con errores frecuentes.”",
      tone: "#2f6cd7",
    },
    {
      title: "Prompt con control de incertidumbre",
      text: "“Incluye límites de certeza, supuestos y qué debe verificarse.”",
      tone: "#7c3aed",
    },
  ];

  return (
    <motion.div variants={item} className="flex h-full min-h-0 flex-col gap-3">
      <motion.div variants={item} className="grid gap-3 md:grid-cols-3">
        {cards.map((card) => (
          <motion.div key={card.title} variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-4">
            <p className="text-[22px] font-extrabold leading-tight" style={{ color: card.tone }}>
              {card.title}
            </p>
            <p className="mt-2 text-[18px] leading-[1.34] text-[#1f3a64]">{card.text}</p>
          </motion.div>
        ))}
      </motion.div>

      <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-[linear-gradient(180deg,#ffffff,#f6f9ff)] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[18px] font-extrabold" style={{ color: accent }}>
            Prompt con contexto adecuado (ejemplo clínico)
          </p>
          <span className="rounded-full border border-[#d5e3f6] bg-[#f8fbff] px-2.5 py-1 text-[12px] font-semibold text-[#4f6d95]">
            Copiable y verificable
          </span>
        </div>

        <div className="mt-2 rounded-lg border border-[#d6e2f2] bg-[#0f284e] px-3 py-2.5 font-mono text-[13px] leading-[1.45] text-[#cfe6ff]">
          <p>
            <span style={{ color: "#7dd3fc" }}>Rol:</span> Eres neurólogo docente y metodólogo clínico.
          </p>
          <p>
            <span style={{ color: "#7dd3fc" }}>Contexto:</span> Clase para R1 sobre ACV isquémico agudo.
          </p>
          <p>
            <span style={{ color: "#7dd3fc" }}>Tarea:</span> Resume manejo inicial en urgencias.
          </p>
          <p>
            <span style={{ color: "#7dd3fc" }}>Salida esperada:</span> 1) algoritmo en 7 pasos 2) tabla “hacer/no hacer” 3) 3 errores frecuentes.
          </p>
          <p>
            <span style={{ color: "#7dd3fc" }}>Criterios:</span> lenguaje claro, referencias guía AHA/ESO recientes, señalar incertidumbres.
          </p>
          <p>
            <span style={{ color: "#7dd3fc" }}>Validación:</span> marca qué puntos requieren verificación externa antes de uso clínico.
          </p>
        </div>

        <p className="mt-2 text-[13px] text-[#55739a]">
          Diferencia clave: pasamos de una pregunta abierta a un brief con <strong style={{ color: accent }}>rol + contexto + formato + calidad</strong>.
        </p>
      </motion.div>
    </motion.div>
  );
}

type PromptArchMode = "local" | "api";

type PromptArchNode = {
  label: string;
  hint: string;
  icon: LucideIcon;
};

function PromptArchitectureLane({
  title,
  nodes,
  active,
  color,
}: {
  title: string;
  nodes: PromptArchNode[];
  active: boolean;
  color: string;
}) {
  return (
    <div
      className={`rounded-lg border p-2.5 transition ${
        active ? "border-[#9dc0ee] bg-[#eef5ff]" : "border-[#dbe5f3] bg-[#f8fbff]"
      }`}
      style={active ? { boxShadow: `inset 3px 0 0 0 ${color}` } : undefined}
    >
      <div className="mb-2 flex items-center justify-between">
        <p className="text-[13px] font-extrabold" style={{ color: active ? color : "#2c4b73" }}>
          {title}
        </p>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${active ? "bg-white text-[#1f3a64]" : "bg-[#f1f5fb] text-[#5a7598]"}`}>
          {active ? "Activo" : "Disponible"}
        </span>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {nodes.map((node, idx) => (
          <Fragment key={`${title}-${node.label}`}>
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: active ? 1 : 0.72, y: 0 }}
              transition={{ delay: idx * 0.05, duration: 0.2, ease: "easeOut" }}
              className="min-w-[118px] rounded-lg border border-[#d6e3f5] bg-white px-2 py-1.5"
            >
              <node.icon className="h-3.5 w-3.5" style={{ color }} />
              <p className="mt-0.5 text-[12px] font-bold leading-tight text-[#12305f]">{node.label}</p>
              <p className="text-[11px] leading-tight text-[#5f7b9d]">{node.hint}</p>
            </motion.div>

            {idx < nodes.length - 1 ? (
              <div className="relative h-1.5 w-9 shrink-0 rounded-full bg-[#d5e2f3]">
                {active ? (
                  <motion.span
                    className="absolute top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full"
                    style={{ background: color }}
                    initial={{ x: 0, opacity: 0.35 }}
                    animate={{ x: 24, opacity: [0.35, 1, 0.35] }}
                    transition={{ duration: 1.2, ease: "easeInOut", repeat: Infinity, delay: idx * 0.15 }}
                  />
                ) : null}
              </div>
            ) : null}
          </Fragment>
        ))}
      </div>
    </div>
  );
}

function MiniAgentArchitectDemo({ accent }: { accent: string }) {
  const [mode, setMode] = useState<PromptArchMode>("api");

  const localNodes: PromptArchNode[] = [
    { label: "Plantilla", hint: "prompt reusable", icon: FileText },
    { label: "Frontend", hint: "organiza tarea", icon: ClipboardList },
    { label: "Salida", hint: "borrador local", icon: CheckCircle2 },
  ];

  const apiNodes: PromptArchNode[] = [
    { label: "Plantilla", hint: "brief clínico", icon: FileText },
    { label: "Orquestador", hint: "roles/reglas", icon: Target },
    { label: "API LLM", hint: "inferencia", icon: Brain },
    { label: "Validador", hint: "límites/fuentes", icon: ShieldAlert },
    { label: "Salida", hint: "usable", icon: CheckCircle2 },
  ];

  const profile =
    mode === "local"
      ? {
          latency: 86,
          control: 92,
          quality: 62,
          note: "Rápido para prototipos locales, pero sin razonamiento externo real.",
        }
      : {
          latency: 64,
          control: 84,
          quality: 94,
          note: "Más robusto para tareas clínicas si defines criterios y validación.",
        };

  const metrics = [
    { key: "latency", label: "Velocidad", color: "#0f9f74" },
    { key: "control", label: "Control", color: accent },
    { key: "quality", label: "Calidad útil", color: "#7c3aed" },
  ] as const;

  return (
    <motion.div variants={item} className="mt-3 rounded-xl border border-[#dbe5f3] bg-white p-3 shadow-[0_5px_14px_rgba(15,23,42,0.06)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[16px] font-extrabold" style={{ color: accent }}>
          Demostración gráfica: de plantilla a ejecución
        </p>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setMode("local")}
            className={`rounded-md border px-2.5 py-1 text-[12px] font-semibold transition ${
              mode === "local" ? "border-[#95b9ed] bg-[#eef5ff] text-[#1d4d89]" : "border-[#d6e2f2] bg-white text-[#5d7698]"
            }`}
          >
            Modo local
          </button>
          <button
            type="button"
            onClick={() => setMode("api")}
            className={`rounded-md border px-2.5 py-1 text-[12px] font-semibold transition ${
              mode === "api" ? "border-[#95b9ed] bg-[#eef5ff] text-[#1d4d89]" : "border-[#d6e2f2] bg-white text-[#5d7698]"
            }`}
          >
            Modo con API
          </button>
        </div>
      </div>

      <div className="mt-2 grid gap-2 md:grid-cols-5">
        <div className="space-y-2 md:col-span-3">
          <PromptArchitectureLane title="Frontend sin modelo" nodes={localNodes} active={mode === "local"} color="#0f9f74" />
          <PromptArchitectureLane title="Pipeline con modelo real" nodes={apiNodes} active={mode === "api"} color={accent} />
        </div>

        <div className="rounded-lg border border-[#dbe5f3] bg-[#f8fbff] p-2.5 md:col-span-2">
          <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#4f6d95]">Lectura comparativa</p>
          <div className="mt-2 space-y-1.5">
            {metrics.map((metric) => {
              const value = profile[metric.key];
              return (
                <div key={metric.key}>
                  <div className="mb-0.5 flex items-center justify-between text-[12px] text-[#48658d]">
                    <span>{metric.label}</span>
                    <span>{value}%</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#dfebf8]">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: metric.color }}
                      initial={{ width: 0 }}
                      animate={{ width: `${value}%` }}
                      transition={{ duration: 0.35, ease: "easeOut" }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <p className="mt-2 text-[12px] leading-[1.33] text-[#4b678b]">{profile.note}</p>
        </div>
      </div>
    </motion.div>
  );
}

function CodePromptCard({
  title,
  content,
  tone = "simple",
}: {
  title: string;
  content?: string;
  tone?: "simple" | "pro";
}) {
  const isPro = tone === "pro";

  return (
    <motion.div
      variants={item}
      className={`overflow-hidden rounded-xl border p-0 ${
        isPro ? "border-[#345a94] bg-[#112443]" : "border-[#2e4a7f] bg-[#0f1f3a]"
      }`}
    >
        <div className="flex items-center justify-between border-b border-white/10 px-3 py-2">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#f87171]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#fbbf24]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#34d399]" />
        </div>
        <span className="font-mono text-[13px] uppercase tracking-[0.08em] text-[#93c5fd]">{title}</span>
      </div>
      <div className="px-3 py-2.5">
        <p className="mb-1 font-mono text-[13px] text-[#7dd3fc]">prompt://neurologia/{isPro ? "pro" : "simple"}</p>
        <p className="font-mono text-[15px] leading-[1.45] text-[#dbeafe] break-words">{content}</p>
      </div>
    </motion.div>
  );
}

function HeroSlide({ slide }: { slide: DeckSlide }) {
  return (
    <motion.section
      variants={container}
      initial={false}
      animate="show"
      className="relative h-full overflow-hidden rounded-[22px] border border-[#d2dbe8] shadow-[0_14px_34px_rgba(15,23,42,0.16)]"
    >
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#0b1f44,#1f3c78_55%,#243b69)]" />
      {slide.image ? (
        <Image src={`/${slide.image}`} alt={slide.title} fill className="object-cover opacity-50" priority />
      ) : null}
      <div className="absolute inset-0 bg-[linear-gradient(140deg,rgba(9,20,47,.92),rgba(14,28,58,.74),rgba(18,33,65,.58))]" />
      <div className="relative z-10 flex h-full flex-col justify-center px-8 md:px-12">
        <motion.p variants={item} className="inline-flex w-fit items-center gap-2 rounded-full border border-[#93c5fd] bg-[#dbeafe]/20 px-4 py-1.5 text-[14px] font-extrabold uppercase tracking-[0.09em] text-[#e2e8f0]">
          <span className="h-2 w-2 rounded-full bg-[#60a5fa]" />
          {slide.section}
        </motion.p>
        <motion.h1 variants={item} className="mt-5 max-w-5xl text-balance font-heading text-[clamp(3rem,5.6vw,5.2rem)] font-black leading-[1.04] tracking-[-0.02em] text-[#f8fafc]">
          {slide.title}
        </motion.h1>
        <motion.p variants={item} className="mt-3 max-w-4xl text-[clamp(1.65rem,2.45vw,2.35rem)] leading-[1.2] text-[#dbe7ff]">
          {renderEmphasisText(slide.subtitle, "#93c5fd")}
        </motion.p>
        {!!slide.chips?.length && (
          <motion.div variants={item} className="mt-4 flex flex-wrap gap-2">
            {slide.chips.map((chip) => (
              <span key={chip} className="rounded-full border border-white/25 bg-white/10 px-3.5 py-1.5 text-[17px] font-semibold text-[#e6edf9]">
                {chip}
              </span>
            ))}
          </motion.div>
        )}
        {slide.author ? (
          <motion.p variants={item} className="mt-5 text-[clamp(1.5rem,2.1vw,2.05rem)] font-bold text-[#e7efff]">
            {slide.author}
          </motion.p>
        ) : null}
      </div>
    </motion.section>
  );
}

function SplitSlide(props: DeckSlideRendererProps) {
  const { slide, buildStep } = props;
  if (slide.id === "s38" || slide.id === "s39") {
    return <WorkflowRealSlide {...props} />;
  }
  const t = THEMES[slide.theme];
  const inPromptingBlock = isPromptingBlockSlide(slide);
  const isPromptExampleSlide = slide.id === "s26" || slide.id === "s27";
  const revealRight = buildStep >= 1;
  const supportItems = slide.support?.slice(0, 2) ?? [];
  const normalizedTitle = normalizeTextForMatch(slide.title);
  const isIntroSlide = slide.id === "s02";
  const isLlmLanguageSlide = slide.id === "s08";
  const isFunctionMapSlide = slide.id === "s04m" || slide.id === "s04c";
  const isPromptArchitectSlide = slide.id === "s29";
  const isNonSequentialMapSlide = NON_SEQUENTIAL_MAP_IDS.has(slide.id);
  const compact = isDenseSlide(slide) || inPromptingBlock || isNonSequentialMapSlide;
  const isEpistemicSlide = normalizedTitle.includes("alucinacion y falsa seguridad");
  const [isIntroImageOpen, setIsIntroImageOpen] = useState(false);

  useEffect(() => {
    setIsIntroImageOpen(false);
  }, [slide.id]);

  useEffect(() => {
    if (!isIntroImageOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsIntroImageOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isIntroImageOpen]);
  const splitIsTight =
    isLlmLanguageSlide || isFunctionMapSlide || isNonSequentialMapSlide || isPromptArchitectSlide
      ? false
      : compact || inPromptingBlock || isEpistemicSlide || (revealRight && (slide.bullets?.length ?? 0) >= 4);
  const showSupport = supportItems.length > 0 && !splitIsTight && !isNonSequentialMapSlide;
  const showCompactSupport = supportItems.length > 0 && splitIsTight && !isNonSequentialMapSlide;
  const expandBulletPanel = !showSupport;
  const leftSpan = revealRight ? (splitIsTight ? "md:col-span-6" : "md:col-span-7") : "md:col-span-12";
  const rightSpan = splitIsTight ? "md:col-span-6" : "md:col-span-5";
  const supplement = SplitSupplement({ slide, accent: t.accent });
  const fallbackDiagram =
    supplement ??
    <MiniFlowDiagram bullets={slide.bullets} accent={t.accent} title={isIntroSlide ? "Esquema operativo de uso" : "Esquema operativo"} />;
  const slideBullets =
    slide.id === "s09"
      ? [
          "Plausible: suena correcto, pero puede no tener sustento verificable.",
          "Probable: integra contexto + evidencia + frecuencia esperada.",
          "Contingente: posible en teoría, casi nulo para decidir en clínica.",
          "Regla práctica: fluidez no basta; exige verificación externa.",
        ]
      : slide.bullets;
  const bulletLimit = slide.id === "s24" ? 6 : 4;
  const bullets = compactList(slideBullets, bulletLimit, compact ? 12 : revealRight ? 14 : 18);
  const compactSupportWordLimit = isLlmLanguageSlide ? 18 : isPromptExampleSlide ? 22 : 10;
  const regularSupportWordLimit = isLlmLanguageSlide ? 24 : isPromptExampleSlide ? 24 : 11;
  const panelWordLimit = isPromptExampleSlide ? (compact ? 24 : 28) : (compact ? 14 : 18);
  let promptBasicTitle = supportItems[0]?.title ?? "Prompt básico";
  let promptBasicText = supportItems[0]?.text ?? "";
  let promptStructuredTitle = supportItems[1]?.title ?? "Prompt estructurado";
  let promptStructuredText = supportItems[1]?.text ?? "";

  if (isPromptExampleSlide && slide.id === "s26") {
    const source = supportItems[1]?.text ?? "";
    const basicMatch = source.match(/Prompt b[aá]sico:\s*“([^”]+)”/i);
    const improvedMatch = source.match(/Mejorado:\s*“([^”]+)”/i);
    if (basicMatch?.[1]) {
      promptBasicTitle = "Prompt básico";
      promptBasicText = `“${basicMatch[1]}”`;
    }
    if (improvedMatch?.[1]) {
      promptStructuredTitle = "Prompt mejorado";
      promptStructuredText = `“${improvedMatch[1]}”`;
    }
  }

  if (isIntroSlide) {
    return (
      <>
        <SlideShell {...props}>
          <div className="flex h-full min-h-0 flex-col">
            <Title title={slide.title} subtitle={slide.subtitle} compact={compact} />
            <LogoStrip logos={slide.logos} />
            <motion.div variants={item} className="grid gap-3 md:grid-cols-12">
              <div className={`${revealRight ? "md:col-span-7" : "md:col-span-12"} rounded-2xl border border-[#dfe7f3] bg-white p-3 shadow-[0_6px_18px_rgba(15,23,42,0.07)]`}>
                <BulletList bullets={bullets} accent={t.accent} compact={compact} />
              </div>
              <StepReveal show={revealRight} className="md:col-span-5">
                <SidePanel title={slide.panelTitle} text={compactText(slide.panelText, 20)} theme={t} compact={compact} />
              </StepReveal>
            </motion.div>

            {!!supportItems.length && (
              <motion.div variants={item} className="mt-2 grid gap-2 md:grid-cols-2">
                {supportItems.map((s) => (
                  <motion.div
                    key={`${s.title}-${s.text}`}
                    variants={item}
                    className="rounded-xl border border-[#dce6f5] bg-white p-2.5 shadow-[0_4px_10px_rgba(15,23,42,0.05)]"
                    style={{ boxShadow: `inset 4px 0 0 0 ${t.accent}` }}
                  >
                    <p className="text-[20px] font-extrabold" style={{ color: t.accent }}>
                      {s.title}
                    </p>
                    <p className="mt-0.5 text-[18px] leading-[1.3] text-[#1f3a64]">
                      {renderEmphasisText(compactText(s.text, 14), t.accent)}
                    </p>
                  </motion.div>
                ))}
              </motion.div>
            )}

            <motion.div variants={item} className="mt-2">
              <button
                type="button"
                onClick={() => setIsIntroImageOpen(true)}
                className="group relative h-[220px] w-full overflow-hidden rounded-2xl border border-[#dbe5f3] bg-[#f7fbff] text-left shadow-[0_6px_16px_rgba(15,23,42,0.06)] transition hover:shadow-[0_10px_22px_rgba(15,23,42,0.12)]"
                title="Clic para ampliar imagen"
              >
                <Image
                  src="/assets/imagenes/abstracts.png"
                  alt="Resumen visual de abstracts en medicina"
                  fill
                  className="object-contain p-1.5"
                  priority
                  unoptimized
                />
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(9,23,48,0.02),rgba(9,23,48,0.26))]" />
                <div className="absolute right-3 top-3 rounded-full border border-white/50 bg-[#0f284e]/70 px-2.5 py-1 text-[12px] font-semibold text-[#dbeaff] backdrop-blur-[1px]">
                  Clic para ampliar
                </div>
                <div className="absolute bottom-2 left-3 right-3 rounded-lg border border-white/40 bg-[#0f284e]/72 px-3 py-2 backdrop-blur-[1px]">
                  <p className="text-[16px] font-semibold leading-[1.3] text-[#dbeaff]">
                    La discusión actual nace de evidencia en expansión: más abstracts, más velocidad, más necesidad de criterio clínico.
                  </p>
                </div>
              </button>
            </motion.div>
          </div>
        </SlideShell>

        {isIntroImageOpen ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsIntroImageOpen(false)}
            className="fixed inset-0 z-[120] bg-[#071328]/80 backdrop-blur-[2px]"
          >
            <div className="flex h-full w-full items-center justify-center p-6">
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.22, ease: "easeOut" }}
                onClick={(event) => event.stopPropagation()}
                className="relative w-full max-w-[1400px] rounded-2xl border border-[#c7d8ef] bg-white p-3 shadow-[0_20px_46px_rgba(2,8,23,0.45)]"
              >
                <button
                  type="button"
                  onClick={() => setIsIntroImageOpen(false)}
                  className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#d3e1f3] bg-[#f8fbff] text-[#244971] transition hover:bg-white"
                  title="Cerrar"
                >
                  <X className="h-5 w-5" />
                </button>
                <div className="relative h-[78vh] w-full overflow-hidden rounded-xl border border-[#d8e5f6] bg-[#f8fbff]">
                  <Image
                    src="/assets/imagenes/abstracts.png"
                    alt="Resumen visual de abstracts en medicina (ampliado)"
                    fill
                    className="object-contain p-2"
                    unoptimized
                  />
                </div>
              </motion.div>
            </div>
          </motion.div>
        ) : null}
      </>
    );
  }

  if (isPromptExampleSlide) {
    return (
      <SlideShell {...props}>
        <div className="flex h-full min-h-0 flex-col">
          <Title title={slide.title} subtitle={slide.subtitle} compact={compact} />
          <LogoStrip logos={slide.logos} />

          <motion.div variants={item} className="rounded-2xl border border-[#dfe7f3] bg-white p-3 shadow-[0_7px_18px_rgba(15,23,42,0.07)]">
            <p className="text-[14px] font-bold uppercase tracking-[0.08em]" style={{ color: t.accent }}>
              Ejemplo central: antes vs después
            </p>
            <div className={`mt-2.5 grid gap-2.5 ${revealRight ? "md:grid-cols-2" : "md:grid-cols-1"}`}>
              <motion.div
                variants={item}
                className="rounded-xl border border-[#fdba74] bg-[#fff7ed] p-3"
                style={{ boxShadow: "inset 0 3px 0 0 #d17a09" }}
              >
                <p className="text-[20px] font-extrabold text-[#b45309]">{promptBasicTitle}</p>
                <pre className="mt-1.5 whitespace-pre-wrap rounded-lg border border-[#fed7aa] bg-white/80 p-2.5 font-mono text-[16px] leading-[1.35] text-[#7c3f0a]">
{promptBasicText}
                </pre>
              </motion.div>

              <StepReveal show={revealRight}>
                <div
                  className="h-full rounded-xl border border-[#93c5fd] bg-[#eff6ff] p-3"
                  style={{ boxShadow: "inset 0 3px 0 0 #2f6cd7" }}
                >
                  <p className="text-[20px] font-extrabold text-[#1d4f90]">{promptStructuredTitle}</p>
                  <pre className="mt-1.5 whitespace-pre-wrap rounded-lg border border-[#bfdbfe] bg-white/85 p-2.5 font-mono text-[15px] leading-[1.34] text-[#19477f]">
{promptStructuredText}
                  </pre>
                </div>
              </StepReveal>
            </div>
          </motion.div>

          <motion.div variants={item} className="mt-2 grid gap-2.5 md:grid-cols-12">
            <div className={`${revealRight ? "md:col-span-7" : "md:col-span-12"} rounded-2xl border border-[#dfe7f3] bg-white p-3 shadow-[0_6px_18px_rgba(15,23,42,0.07)]`}>
              <BulletList bullets={bullets} accent={t.accent} compact={compact} />
            </div>
            <StepReveal show={revealRight} className="md:col-span-5">
              <SidePanel title={slide.panelTitle} text={compactText(slide.panelText, 30)} theme={t} compact={compact} />
            </StepReveal>
          </motion.div>
        </div>
      </SlideShell>
    );
  }

  if (isPromptArchitectSlide) {
    const architectNodes = [
      {
        title: "Necesidad vaga",
        detail: "Problema inicial sin formato operativo",
        tone: "#6b7280",
      },
      {
        title: "Brief estructurado",
        detail: "Objetivo + contexto + salida esperada",
        tone: "#d17a09",
      },
      {
        title: "Criterios y límites",
        detail: "Qué sí, qué no, y cómo validar",
        tone: "#2f6cd7",
      },
      {
        title: "Plantilla reusable",
        detail: "Consistencia entre usuarios y corridas",
        tone: "#0f9f74",
      },
    ];

    return (
      <SlideShell {...props}>
        <div className="flex h-full min-h-0 flex-col">
          <Title title={slide.title} subtitle={slide.subtitle} compact={compact} />
          <LogoStrip logos={slide.logos} />

          <motion.div variants={item} className="grid gap-3 md:grid-cols-12">
            <div className="rounded-2xl border border-[#dfe7f3] bg-white p-3 shadow-[0_6px_18px_rgba(15,23,42,0.07)] md:col-span-7">
              <BulletList bullets={bullets} accent={t.accent} compact={compact} />
            </div>
            <div className="md:col-span-5">
              <SidePanel title={slide.panelTitle} text={compactText(slide.panelText, 24)} theme={t} compact={compact} />
            </div>
          </motion.div>

          <motion.div variants={item} className="mt-2 rounded-2xl border border-[#dbe5f3] bg-white p-3.5 shadow-[0_6px_16px_rgba(15,23,42,0.06)]">
            <p className="text-[15px] font-bold uppercase tracking-[0.08em]" style={{ color: t.accent }}>
              Esquema operativo central
            </p>
            <div className="mt-2.5 grid gap-2.5 md:grid-cols-4">
              {architectNodes.map((node, idx) => (
                <motion.div
                  key={`${node.title}-${idx}`}
                  variants={item}
                  className="relative rounded-xl border border-[#dbe5f3] bg-[#f8fbff] px-3 py-2.5"
                  style={{ boxShadow: `inset 0 3px 0 0 ${node.tone}` }}
                >
                  <p className="text-[19px] font-extrabold leading-[1.15]" style={{ color: node.tone }}>
                    {node.title}
                  </p>
                  <p className="mt-1 text-[15px] leading-[1.25] text-[#35557d]">{node.detail}</p>
                  {idx < architectNodes.length - 1 ? (
                    <ArrowRight className="absolute -right-3 top-1/2 hidden h-5 w-5 -translate-y-1/2 text-[#87a5cf] md:block" />
                  ) : null}
                </motion.div>
              ))}
            </div>
            <div className="mt-2.5 h-1.5 rounded-full bg-[#dce8f8]">
              <motion.div
                className="h-full rounded-full"
                style={{ background: t.accent }}
                initial={{ width: "16%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 0.7, ease: "easeOut" }}
              />
            </div>
          </motion.div>

          {!!supportItems.length && (
            <motion.div variants={item} className="mt-2 grid gap-2 md:grid-cols-2">
              {supportItems.map((s) => (
                <motion.div
                  key={`${s.title}-${s.text}`}
                  variants={item}
                  className="rounded-xl border border-[#dce6f5] bg-white p-3 shadow-[0_4px_10px_rgba(15,23,42,0.05)]"
                  style={{ boxShadow: `inset 4px 0 0 0 ${t.accent}` }}
                >
                  <p className="text-[18px] font-extrabold" style={{ color: t.accent }}>
                    {s.title}
                  </p>
                  <p className="mt-1 text-[16px] leading-[1.24] text-[#2a4a72]">
                    {renderEmphasisText(compactText(s.text, 14), t.accent)}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </SlideShell>
    );
  }

  return (
    <SlideShell {...props}>
      <div className="flex h-full min-h-0 flex-col">
        <Title title={slide.title} subtitle={slide.subtitle} compact={compact} />
        <LogoStrip logos={slide.logos} />
        <motion.div
          variants={item}
          className={`grid min-h-0 ${isLlmLanguageSlide ? "" : "flex-1"} md:grid-cols-12 ${inPromptingBlock ? "gap-2.5" : "gap-3"}`}
        >
          <div className={`flex min-h-0 flex-col gap-2 ${leftSpan}`}>
            <div
              className={`min-h-0 overflow-hidden rounded-2xl border border-[#dfe7f3] bg-white p-3 shadow-[0_6px_18px_rgba(15,23,42,0.07)] ${
                expandBulletPanel ? "flex-1" : ""
              }`}
            >
              <div className="flex h-full min-h-0 flex-col">
                <div className="min-h-0 flex-1">
                  <BulletList bullets={bullets} accent={t.accent} compact={compact} />
                </div>
                {showCompactSupport ? (
                  <div className="mt-2 grid gap-2 md:grid-cols-2">
                    {supportItems.map((s) => (
                      <div
                        key={`compact-${s.title}-${s.text}`}
                        className="rounded-lg border border-[#dce6f5] bg-[#f8fbff] px-2.5 py-2"
                        style={{ boxShadow: `inset 3px 0 0 0 ${t.accent}` }}
                      >
                        <p className="text-[16px] font-bold leading-tight" style={{ color: t.accent }}>
                          {s.title}
                        </p>
                        <p className="mt-0.5 text-[15px] leading-[1.3] text-[#315379]">
                          {renderEmphasisText(compactText(s.text, compactSupportWordLimit), t.accent)}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
            {showSupport && (
              <div className="grid gap-2 md:grid-cols-2">
                {supportItems.map((s) => (
                  <motion.div
                    key={`${s.title}-${s.text}`}
                    variants={item}
                    className={`rounded-xl border border-[#dce6f5] bg-white shadow-[0_4px_10px_rgba(15,23,42,0.05)] ${inPromptingBlock ? "p-2" : "p-2.5"}`}
                    style={{ boxShadow: `inset 4px 0 0 0 ${t.accent}` }}
                  >
                    <p className={isLlmLanguageSlide ? "text-[19px] font-extrabold" : "text-[17px] font-extrabold"} style={{ color: t.accent }}>
                      {s.title}
                    </p>
                    <p
                      className={`mt-0.5 leading-[1.23] text-[#1f3a64] ${
                        isLlmLanguageSlide
                            ? "text-[17px]"
                          : inPromptingBlock
                            ? isPromptExampleSlide
                              ? "text-[15px]"
                              : "text-[14px]"
                            : "text-[16px]"
                       }`}
                     >
                      {renderEmphasisText(compactText(s.text, regularSupportWordLimit), t.accent)}
                    </p>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
          <StepReveal show={revealRight} className={`min-h-0 min-w-0 ${rightSpan}`}>
            <div className={`flex h-full min-h-0 flex-col ${inPromptingBlock ? "gap-1.5" : "gap-2"}`}>
              <SidePanel title={slide.panelTitle} text={compactText(slide.panelText, panelWordLimit)} theme={t} compact={compact} />
              {!isLlmLanguageSlide && !isFunctionMapSlide && !isNonSequentialMapSlide ? (
                <div className="min-h-0 flex-1">{fallbackDiagram}</div>
              ) : null}
              {slide.id === "s29" ? (
                <motion.div
                  variants={item}
                  className="mt-auto rounded-xl border border-[#dbe5f3] bg-white px-3 py-2.5 shadow-[0_4px_10px_rgba(15,23,42,0.05)]"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="relative h-10 w-10 overflow-hidden rounded-lg border border-[#d8e3f4] bg-[#f8fbff]">
                      <Image src="/assets/logos/gemini.png" alt="Gemini" fill className="object-contain p-1.5" />
                    </div>
                    <p className="text-[20px] font-extrabold text-[#1e4f9a]">Gemas</p>
                  </div>
                </motion.div>
              ) : null}
            </div>
          </StepReveal>
        </motion.div>
        {isLlmLanguageSlide || isFunctionMapSlide || isNonSequentialMapSlide ? (
          <StepReveal show={revealRight} className="mt-2 min-h-0 flex-1">
            <div className="h-full">{fallbackDiagram}</div>
          </StepReveal>
        ) : null}
      </div>
    </SlideShell>
  );
}

function WorkflowRealSlide(props: DeckSlideRendererProps) {
  const { slide, buildStep } = props;
  const t = THEMES[slide.theme];
  const revealRight = buildStep >= 1;
  const isPartOne = slide.id === "s38";
  const supportItems = slide.support?.slice(0, 2) ?? [];

  const stages = isPartOne
    ? [
        { n: "1", t: "Definir output", d: "Producto final concreto" },
        { n: "2", t: "Elegir herramienta", d: "Por función, no por moda" },
        { n: "3", t: "Cargar contexto", d: "Fuentes y límites" },
        { n: "4", t: "Formato útil", d: "Tabla/checklist accionable" },
      ]
    : [
        { n: "1", t: "Iterar", d: "Refinar precisión y aplicabilidad" },
        { n: "2", t: "Verificar", d: "Lógica + referencias + límites" },
        { n: "3", t: "Convertir", d: "De texto a herramienta" },
        { n: "4", t: "Entregar", d: "Solo si es usable y verificable" },
      ];

  const badInput = isPartOne
    ? "Necesito información sobre ACV."
    : "Aquí está la primera salida; dame algo mejor.";
  const goodInput = isPartOne
    ? "Construye tabla diferencial de ACV isquémico vs hemorrágico para R1 (8 filas, red flags, errores frecuentes y fuentes)."
    : "Refina la tabla de ACV: corrige sesgos, marca incertidumbre y entrega versión final con columnas verificables.";

  const progress = revealRight ? 100 : 62;

  return (
    <SlideShell {...props}>
      <div className="flex h-full min-h-0 flex-col">
        <Title title={slide.title} subtitle={slide.subtitle} compact />
        <motion.div variants={item} className="grid min-h-0 flex-1 gap-3 md:grid-cols-12">
          <div className={`${revealRight ? "md:col-span-7" : "md:col-span-12"} flex min-h-0 flex-col gap-2.5`}>
            <motion.div variants={item} className="rounded-2xl border border-[#dfe7f3] bg-white p-3 shadow-[0_6px_18px_rgba(15,23,42,0.07)]">
              <p className="text-[15px] font-bold uppercase tracking-[0.08em]" style={{ color: t.accent }}>
                Pipeline operativo
              </p>
              <div className="mt-2 grid gap-2 md:grid-cols-4">
                {stages.map((stage, idx) => (
                  <div
                    key={`${stage.n}-${stage.t}`}
                    className="rounded-xl border border-[#dbe6f5] bg-[#f8fbff] p-2.5"
                    style={{ boxShadow: `inset 0 3px 0 0 ${t.accent}` }}
                  >
                    <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-[#6482a8]">Paso {stage.n}</p>
                    <p className="mt-0.5 text-[18px] font-extrabold leading-tight text-[#0f284e]">{stage.t}</p>
                    <p className="mt-0.5 text-[16px] leading-[1.3] text-[#36587f]">{stage.d}</p>
                    {idx < stages.length - 1 ? <ArrowRight className="mt-1 h-4 w-4 text-[#84a4cf]" /> : null}
                  </div>
                ))}
              </div>
              <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-[#dce7f6]">
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: `linear-gradient(90deg, ${t.accent}, #2f6cd7)` }}
                  initial={{ width: "18%" }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                />
              </div>
            </motion.div>

            {!!supportItems.length && (
              <motion.div variants={item} className="grid gap-2 md:grid-cols-2">
                {supportItems.map((s) => (
                  <div key={`${s.title}-${s.text}`} className="rounded-xl border border-[#dce6f5] bg-white p-2.5" style={{ boxShadow: `inset 4px 0 0 0 ${t.accent}` }}>
                    <p className="text-[18px] font-extrabold" style={{ color: t.accent }}>
                      {s.title}
                    </p>
                    <p className="mt-0.5 text-[16px] leading-[1.3] text-[#1f3a64]">{renderEmphasisText(compactText(s.text, 16), t.accent)}</p>
                  </div>
                ))}
              </motion.div>
            )}
          </div>

          <StepReveal show={revealRight} className="min-h-0 min-w-0 md:col-span-5">
            <div className="flex h-full min-h-0 flex-col gap-2.5">
              <SidePanel title={slide.panelTitle} text={compactText(slide.panelText, 26)} theme={t} />
              <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-3">
                <p className="text-[15px] font-bold uppercase tracking-[0.08em]" style={{ color: t.accent }}>
                  Ejemplo real (antes vs después)
                </p>
                <div className="mt-2 space-y-2">
                  <CodePromptCard title="Input pobre" content={badInput} tone="simple" />
                  <CodePromptCard title="Input útil" content={goodInput} tone="pro" />
                </div>
              </motion.div>
              <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-[#f8fbff] p-3">
                <p className="text-[15px] font-bold uppercase tracking-[0.08em]" style={{ color: t.accent }}>
                  Qué cambia
                </p>
                <p className="mt-1.5 flex items-start gap-2 text-[17px] leading-[1.32] text-[#23466f]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2f6cd7]" />
                  <span>Pasas de texto decorativo a salida accionable, verificable y reutilizable.</span>
                </p>
              </motion.div>
            </div>
          </StepReveal>
        </motion.div>
      </div>
    </SlideShell>
  );
}

function TriadSlide(props: DeckSlideRendererProps) {
  const { slide } = props;
  const compact = isDenseSlide(slide);
  const isMedicineImpactSlide = slide.id === "s03";
  const showInsightPanel = Boolean(slide.insight) && !isMedicineImpactSlide;
  const items = (slide.items ?? []).slice(0, 3);
  const impactWeights = [38, 34, 28];
  const [expandedRefImage, setExpandedRefImage] = useState<{ src: string; label: string } | null>(null);

  useEffect(() => {
    setExpandedRefImage(null);
  }, [slide.id]);

  useEffect(() => {
    if (!expandedRefImage) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExpandedRefImage(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [expandedRefImage]);

  return (
    <>
      <SlideShell {...props}>
        <div className="flex h-full min-h-0 flex-col gap-3">
          <Title title={slide.title} subtitle={slide.subtitle} compact={compact} />
          <motion.div variants={item} className="grid gap-3 md:grid-cols-3">
            {items.map((it) => (
              <motion.div
                key={`${it.n}-${it.t}`}
                variants={item}
                className="rounded-2xl border border-[#dbe5f2] bg-white p-4 shadow-[0_5px_14px_rgba(15,23,42,0.05)]"
              >
                <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl text-2xl font-black text-white" style={{ background: it.c }}>
                  {it.n}
                </div>
                <h4 className="text-[30px] font-extrabold leading-tight text-[#0b1f44]">{it.t}</h4>
                <p className="mt-2 text-[22px] leading-[1.35] text-[#315379]">{renderEmphasisText(compactText(it.d, 16), "#2f6cd7")}</p>
              </motion.div>
            ))}
          </motion.div>
          <div className="grid gap-3 md:grid-cols-12">
            {showInsightPanel ? (
              <motion.div variants={item} className="rounded-xl border border-[#dbe5f2] bg-white p-4 md:col-span-5">
                <p className="text-[22px] font-extrabold text-[#2f6cd7]">Insight clínico</p>
                <p className="mt-1.5 text-[21px] leading-[1.32] text-[#2b4b75]">
                  {renderEmphasisText(compactText(slide.insight, 30), "#2f6cd7")}
                </p>
                <div className="mt-3 grid gap-2 md:grid-cols-1">
                  {items.map((it) => (
                    <div key={`tag-${it.n}`} className="rounded-lg border border-[#dbe6f5] bg-[#f8fbff] px-3 py-2">
                      <p className="text-[13px] font-bold uppercase tracking-[0.07em]" style={{ color: it.c }}>
                        Pilar {it.n}
                      </p>
                      <p className="text-[16px] font-semibold text-[#23466f]">{compactText(it.t, 5)}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            ) : null}

            {isMedicineImpactSlide ? (
              <motion.div variants={item} className={`${showInsightPanel ? "md:col-span-7" : "md:col-span-12"} rounded-xl border border-[#dbe5f2] bg-white p-4`}>
                <p className="text-[14px] font-bold uppercase tracking-[0.08em] text-[#2f6cd7]">Referencias visuales (clic para ampliar)</p>
                <div className="mt-2.5 grid gap-2.5 md:grid-cols-2">
                  {[
                    { src: "/assets/imagenes/new-england-1.png", label: "New England 1" },
                    { src: "/assets/imagenes/new-england-2.png", label: "New England 2" },
                  ].map((refImg) => (
                    <button
                      key={refImg.src}
                      type="button"
                      onClick={() => setExpandedRefImage(refImg)}
                      className="group rounded-lg border border-[#dbe5f3] bg-[#f8fbff] p-2 text-left transition hover:border-[#9cbbee] hover:shadow-[0_8px_18px_rgba(15,23,42,0.1)]"
                      aria-label={`Abrir ${refImg.label}`}
                    >
                      <div className="relative h-[180px] overflow-hidden rounded-md border border-[#d7e4f5] bg-white">
                        <Image
                          src={refImg.src}
                          alt={refImg.label}
                          fill
                          className="object-contain p-1"
                          unoptimized
                        />
                      </div>
                      <p className="mt-1.5 text-[14px] font-semibold text-[#2d507c] group-hover:text-[#1f3f69]">{refImg.label}</p>
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-[17px] leading-[1.32] text-[#3f6088]">Secciones de journal dedicadas exclusivamente a IA.</p>
              </motion.div>
            ) : (
              <motion.div variants={item} className={`${showInsightPanel ? "md:col-span-7" : "md:col-span-12"} rounded-xl border border-[#dbe5f2] bg-white p-4`}>
                <p className="text-[14px] font-bold uppercase tracking-[0.08em] text-[#2f6cd7]">Esquema de impacto</p>
                <div className="mt-2.5 flex items-center gap-2">
                  {items.map((it, idx) => (
                    <Fragment key={`impact-node-${it.n}-${idx}`}>
                      <div className="flex-1 rounded-lg border border-[#dde8f6] bg-[#f8fbff] px-3 py-2.5">
                        <p className="text-[13px] font-bold" style={{ color: it.c }}>
                          Pilar {it.n}
                        </p>
                        <p className="mt-0.5 text-[17px] font-semibold text-[#22456f]">{compactText(it.t, 4)}</p>
                      </div>
                      {idx < items.length - 1 ? <ArrowRight className="h-5 w-5 shrink-0 text-[#87a5cf]" /> : null}
                    </Fragment>
                  ))}
                </div>
                <div className="mt-3 space-y-2">
                  {items.map((it, idx) => (
                    <div key={`impact-bar-${it.n}-${idx}`} className="rounded-lg border border-[#dbe6f5] bg-[#f8fbff] px-2.5 py-2">
                      <div className="mb-1 flex items-center justify-between">
                        <p className="text-[14px] font-semibold text-[#2a4b74]">{compactText(it.t, 6)}</p>
                        <p className="text-[13px] font-bold" style={{ color: it.c }}>
                          {impactWeights[idx] ?? 0}%
                        </p>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-[#dce7f6]">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ background: it.c }}
                          initial={{ width: "8%" }}
                          animate={{ width: `${impactWeights[idx] ?? 0}%` }}
                          transition={{ duration: 0.65 + idx * 0.1, ease: "easeOut" }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </SlideShell>

      {expandedRefImage ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setExpandedRefImage(null)}
          className="fixed inset-0 z-[120] bg-[#071328]/80 backdrop-blur-[2px]"
        >
          <div className="flex h-full w-full items-center justify-center p-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              onClick={(event) => event.stopPropagation()}
              className="relative w-full max-w-[1400px] rounded-2xl border border-[#c7d8ef] bg-white p-3 shadow-[0_20px_46px_rgba(2,8,23,0.45)]"
            >
              <button
                type="button"
                onClick={() => setExpandedRefImage(null)}
                className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#d3e1f3] bg-[#f8fbff] text-[#244971] transition hover:bg-white"
                title="Cerrar"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="relative h-[78vh] w-full overflow-hidden rounded-xl border border-[#d8e5f6] bg-[#f8fbff]">
                <Image
                  src={expandedRefImage.src}
                  alt={`${expandedRefImage.label} (ampliado)`}
                  fill
                  className="object-contain p-2"
                  unoptimized
                />
              </div>
            </motion.div>
          </div>
        </motion.div>
      ) : null}
    </>
  );
}

function QuoteSlide(props: DeckSlideRendererProps) {
  const { slide } = props;
  const t = THEMES[slide.theme];
  const inPromptingBlock = isPromptingBlockSlide(slide);
  const compact = isDenseSlide(slide) || inPromptingBlock;
  return (
    <SlideShell {...props}>
      <div className="flex h-full min-h-0 items-center">
        <motion.div
          variants={item}
          className={`w-full rounded-2xl border border-[#dfe7f3] bg-white shadow-[0_6px_18px_rgba(15,23,42,0.07)] ${inPromptingBlock ? "p-8 md:p-9" : "p-10"}`}
        >
          <p className={`${inPromptingBlock ? "text-5xl" : "text-6xl"} leading-none`} style={{ color: t.accent }}>
            &ldquo;
          </p>
          <h2
            className={`mt-2 text-balance font-heading font-black leading-[1.08] tracking-[-0.02em] text-[#0b1f44] ${
              inPromptingBlock ? "text-[50px] md:text-[56px]" : compact ? "text-[56px]" : "text-[64px]"
            }`}
          >
            {slide.title}
          </h2>
          <p className={`${inPromptingBlock ? "mt-2.5 text-[30px]" : "mt-3 text-[34px]"} leading-[1.25] text-[#4f6d95]`}>
            {renderEmphasisText(compactText(slide.subtitle, inPromptingBlock ? 16 : 18), t.accent)}
          </p>
          {slide.caption ? (
            <p className={`${inPromptingBlock ? "mt-3 text-[21px]" : "mt-4 text-[24px]"} text-[#6e86aa]`}>
              {renderEmphasisText(compactText(slide.caption, inPromptingBlock ? 14 : 18), t.accent)}
            </p>
          ) : null}
        </motion.div>
      </div>
    </SlideShell>
  );
}

function WorkflowQualityChainSlide(props: DeckSlideRendererProps) {
  const { slide } = props;
  const t = THEMES[slide.theme];
  const steps = (slide.steps ?? []).slice(0, 6);
  const bottom = (slide.bottom ?? []).slice(0, 2);
  const stepTones = ["#2f6cd7", "#0f9f74", "#7c3aed", "#d17a09", "#db2777", "#0ea5e9"];
  const controlItems = [
    { label: "Objetivo", detail: "output clínico concreto", icon: Target, tone: "#2f6cd7" },
    { label: "Contexto", detail: "fuentes + límites explícitos", icon: BookOpen, tone: "#7c3aed" },
    { label: "Verificación", detail: "cruce externo obligatorio", icon: ShieldAlert, tone: "#0f9f74" },
  ];
  const rubricInputs = {
    objetivoDefinido: 94,
    contextoVerificable: 88,
    cruceExterno: 90,
    encajeFlujo: 82,
    salidaAccionable: 86,
  };
  const qualityMetrics = [
    {
      label: "Trazabilidad",
      tone: "#2f6cd7",
      parts: [
        { label: "Objetivo", value: rubricInputs.objetivoDefinido, weight: 0.45 },
        { label: "Contexto", value: rubricInputs.contextoVerificable, weight: 0.35 },
        { label: "Verificación", value: rubricInputs.cruceExterno, weight: 0.2 },
      ],
    },
    {
      label: "Seguridad",
      tone: "#0f9f74",
      parts: [
        { label: "Verificación", value: rubricInputs.cruceExterno, weight: 0.5 },
        { label: "Contexto", value: rubricInputs.contextoVerificable, weight: 0.3 },
        { label: "Objetivo", value: rubricInputs.objetivoDefinido, weight: 0.2 },
      ],
    },
    {
      label: "Aplicabilidad",
      tone: "#7c3aed",
      parts: [
        { label: "Flujo", value: rubricInputs.encajeFlujo, weight: 0.45 },
        { label: "Salida", value: rubricInputs.salidaAccionable, weight: 0.35 },
        { label: "Contexto", value: rubricInputs.contextoVerificable, weight: 0.2 },
      ],
    },
  ].map((metric) => ({
    ...metric,
    value: Math.round(metric.parts.reduce((acc, part) => acc + part.value * part.weight, 0)),
  }));

  return (
    <SlideShell {...props}>
      <div className="flex h-full min-h-0 flex-col">
        <Title title={slide.title} subtitle={slide.subtitle} compact />

        <motion.div variants={item} className="grid gap-3 md:grid-cols-12">
          <motion.div
            variants={item}
            className="relative rounded-2xl border border-[#dbe5f3] bg-white p-3 shadow-[0_8px_18px_rgba(15,23,42,0.06)] md:col-span-8"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-[17px] font-extrabold" style={{ color: t.accent }}>
                Pipeline operativo en 6 fases
              </p>
              <span className="rounded-full border border-[#d6e2f2] bg-[#f8fbff] px-2.5 py-1 text-[13px] font-semibold text-[#55739a]">
                Del brief al producto verificable
              </span>
            </div>

            <div className="rounded-xl border border-[#dbe5f3] bg-[#f8fbff] p-2.5">
              <div className="grid min-h-0 grid-cols-2 gap-2.5 md:grid-cols-3">
              {steps.map((step, idx) => {
                const tone = stepTones[idx % stepTones.length];
                return (
                  <motion.div
                    key={`${step.t}-${idx}`}
                    variants={item}
                    className="rounded-xl border border-[#dbe5f3] bg-[linear-gradient(180deg,#ffffff,#f7fbff)] p-3"
                    style={{ boxShadow: `inset 0 3px 0 0 ${tone}` }}
                  >
                    <div className="mb-1.5 flex items-center gap-2">
                      <span
                        className="flex h-7 w-7 items-center justify-center rounded-full border text-[14px] font-extrabold"
                        style={{ borderColor: `${tone}88`, background: `${tone}1A`, color: tone }}
                      >
                        {idx + 1}
                      </span>
                      <span className="text-[12px] font-bold uppercase tracking-[0.08em]" style={{ color: tone }}>
                        Fase {idx + 1}
                      </span>
                    </div>
                    <p className="text-[20px] font-extrabold leading-tight text-[#0f2b54]">{step.t}</p>
                    <p className="mt-1 text-[17px] leading-[1.24] text-[#57739a]">{renderEmphasisText(compactText(step.s, 7), tone)}</p>
                  </motion.div>
                );
              })}
              </div>
            </div>

            <div className="mt-2.5 grid gap-2 md:grid-cols-2">
              <div className="rounded-lg border border-[#dbe6f5] bg-[#f8fbff] px-2.5 py-2">
                  <p className="text-[14px] font-bold uppercase tracking-[0.08em]" style={{ color: t.accent }}>
                  Caso de entrada
                </p>
                  <p className="mt-0.5 text-[17px] leading-[1.3] text-[#2b4b74]">
                  “Debilidad aguda + disartria en guardia: necesito diferencial usable en 3 minutos.”
                </p>
              </div>
              <div className="rounded-lg border border-[#dbe6f5] bg-[#f8fbff] px-2.5 py-2">
                  <p className="text-[14px] font-bold uppercase tracking-[0.08em]" style={{ color: t.accent }}>
                  Salida esperada
                </p>
                  <p className="mt-0.5 text-[17px] leading-[1.3] text-[#2b4b74]">
                  Tabla priorizada + banderas rojas + límites de certeza + qué verificar en guía.
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div variants={item} className="flex min-h-0 flex-col gap-2.5 md:col-span-4">
            <motion.div
              variants={item}
              className="rounded-xl border border-[#dbe5f3] bg-[linear-gradient(180deg,#ffffff,#f7fbff)] p-3"
              style={{ boxShadow: `inset 3px 0 0 0 ${t.accent}` }}
            >
              <p className="text-[20px] font-extrabold" style={{ color: t.accent }}>
                Regla de oro
              </p>
              <p className="mt-1 text-[18px] leading-[1.28] text-[#214267]">
                <strong style={{ color: t.accent }}>Proceso &gt; modelo:</strong> definir tarea, cargar contexto y cerrar con verificación.
              </p>
            </motion.div>

            <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-3">
              <p className="text-[15px] font-extrabold uppercase tracking-[0.08em]" style={{ color: t.accent }}>
                Controles críticos
              </p>
              <div className="mt-2 space-y-2">
                {controlItems.map((control) => (
                  <div key={control.label} className="rounded-lg border border-[#dbe5f3] bg-[#f8fbff] p-2">
                    <div className="flex items-center gap-2">
                      <control.icon className="h-4 w-4" style={{ color: control.tone }} />
                      <p className="text-[17px] font-extrabold" style={{ color: control.tone }}>
                        {control.label}
                      </p>
                    </div>
                    <p className="mt-0.5 text-[16px] leading-[1.3] text-[#4f6d95]">{control.detail}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-[#f8fbff] p-2.5">
              <p className="text-[14px] font-extrabold text-[#2f6cd7]">Indicador de calidad operacional (rúbrica visible)</p>
              <p className="mt-0.5 text-[12px] leading-[1.25] text-[#5d789e]">Cálculo del caso ejemplo: Σ(peso × componente), escala 0-100.</p>
              <div className="mt-1.5 space-y-1.5">
                {qualityMetrics.map((metric) => (
                  <div key={metric.label} className="rounded-lg border border-[#dce7f6] bg-white px-2 py-1.5">
                    <div className="mb-0.5 flex items-center justify-between text-[13px] text-[#4f6d95]">
                      <span className="font-semibold">{metric.label}</span>
                      <span className="font-bold">{metric.value}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#dbe8f7]">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: metric.tone }}
                        initial={{ width: 0 }}
                        animate={{ width: `${metric.value}%` }}
                        transition={{ duration: 0.45, ease: "easeOut" }}
                      />
                    </div>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {metric.parts.map((part) => (
                        <span
                          key={`${metric.label}-${part.label}`}
                          className="rounded-full border border-[#dbe5f3] bg-[#f8fbff] px-1.5 py-0.5 text-[11px] font-medium text-[#5a769b]"
                        >
                          {part.label} {part.value} × {Math.round(part.weight * 100)}%
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </motion.div>

        {!!bottom.length && (
          <motion.div variants={item} className="mt-3 grid gap-3 md:grid-cols-2">
            {bottom.map((entry) => {
              const isPassCase = normalizeTextForMatch(entry.title).includes("si cumple");
              const Icon = isPassCase ? CheckCircle2 : Clock3;
              const tone = isPassCase ? "#0f9f74" : "#d17a09";
              return (
                <motion.div
                  key={entry.title}
                  variants={item}
                  className="rounded-xl border border-[#dbe5f3] bg-white p-3"
                  style={{ boxShadow: `inset 3px 0 0 0 ${tone}` }}
                >
                  <div className="flex items-center gap-2">
                    <Icon className="h-5 w-5" style={{ color: tone }} />
                    <p className="text-[19px] font-extrabold" style={{ color: tone }}>
                      {entry.title}
                    </p>
                  </div>
                  <p className="mt-1 text-[18px] leading-[1.28] text-[#2a4a72]">{renderEmphasisText(compactText(entry.text, 14), tone)}</p>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </SlideShell>
  );
}

function PipelineSlide(props: DeckSlideRendererProps) {
  const { slide, buildStep } = props;
  const t = THEMES[slide.theme];
  const compact = isDenseSlide(slide);
  const normalizedTitle = normalizeTextForMatch(slide.title);
  const isQualityWorkflowSlide = slide.id === "s40" || normalizedTitle.includes("cadena completa de calidad");
  const isRosenblattSlide = slide.id === "s08b";
  const isCnnPipelineSlide = slide.id === "s21";
  const steps = slide.steps ?? [];
  const hasSecondaryReveal = slide.id === "s31";
  const showSecondary = !hasSecondaryReveal || buildStep >= 1;

  if (isQualityWorkflowSlide) {
    return <WorkflowQualityChainSlide {...props} />;
  }
  if (slide.id === "s06") {
    return <LifecycleSliderSlide {...props} />;
  }
  if (slide.id === "s23") {
    const highlights = slide.bottom ?? [];
    const focusCards = highlights.slice(0, 2);
    const lesson = highlights[2];
    const summaryBullets = [
      "Las métricas offline miden capacidad del modelo, pero no garantizan adopción clínica.",
      "El impacto real aparece cuando integración, supervisión y fricción operativa están bien diseñadas.",
      "Existe una zona óptima de autonomía: ni manual total ni automatización ciega.",
    ];

    return (
      <SlideShell {...props}>
        <div className="flex h-full min-h-0 flex-col">
          <Title title={slide.title} subtitle={slide.subtitle} compact={false} />
          <div className="grid gap-2.5 md:grid-cols-[1fr_1fr]">
            <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-3">
              <BulletList bullets={summaryBullets} accent={t.accent} compact />
            </motion.div>
            <motion.div variants={item} className="grid gap-2">
              {(focusCards.length ? focusCards : [{ title: "Lección clave", text: "La integración clínica define el impacto real del modelo." }]).map((entry, idx) => (
                <motion.div
                  key={`${entry.title}-${idx}`}
                  variants={item}
                  className="rounded-xl border border-[#dbe5f3] bg-[#f8fbff] p-2.5"
                  style={{ boxShadow: `inset 3px 0 0 0 ${idx === 0 ? "#2f6cd7" : idx === 1 ? "#0f9f74" : "#7c3aed"}` }}
                >
                  <p className="text-[20px] font-extrabold text-[#2f6cd7]">{entry.title}</p>
                  <p className="mt-0.5 text-[17px] leading-[1.28] text-[#315379]">{renderEmphasisText(compactText(entry.text, 15), t.accent)}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
          <div className="mt-2 min-h-0 flex-1">
            <DeploymentValueCurveInteractive accent={t.accent} compact />
          </div>
          {lesson ? (
            <motion.div variants={item} className="mt-2 rounded-xl border border-[#dbe5f3] bg-[#f8fbff] px-3 py-2.5" style={{ boxShadow: "inset 3px 0 0 0 #7c3aed" }}>
              <p className="text-[18px] font-extrabold text-[#5b32c6]">{lesson.title}</p>
              <p className="mt-0.5 text-[16px] leading-[1.28] text-[#315379]">{renderEmphasisText(compactText(lesson.text, 18), t.accent)}</p>
            </motion.div>
          ) : null}
        </div>
      </SlideShell>
    );
  }

  return (
    <SlideShell {...props}>
      <div className="flex h-full min-h-0 flex-col">
        <Title title={slide.title} subtitle={slide.subtitle} compact={compact} />
        <LogoStrip logos={slide.logos} />
        <motion.div variants={item} className="flex min-h-0 gap-2 overflow-hidden">
          {steps.map((step, idx) => (
            <motion.div key={`${step.t}-${idx}`} variants={item} className="flex min-w-0 flex-1 items-center gap-2">
              <div className="min-h-[122px] flex-1 rounded-xl border border-[#dbe5f3] bg-white p-3 text-center">
                <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border" style={{ background: `${t.accent}1A`, borderColor: `${t.accent}66` }}>
                  <span className="text-[23px]">{step.icon}</span>
                </div>
                <p className="mt-1 text-[22px] font-extrabold leading-tight text-[#0b1f44]">{step.t}</p>
                <p className="mt-1 text-[18px] leading-tight text-[#53759f]">{renderEmphasisText(compactText(step.s, 7), t.accent)}</p>
              </div>
              {idx < steps.length - 1 ? <ArrowRight className="h-7 w-7 shrink-0 text-[#3b82f6]" /> : null}
            </motion.div>
          ))}
        </motion.div>
        <StepReveal show={showSecondary}>
          <div className="mt-3 space-y-3">
            {slide.id === "s31" ? <AgentFlowDiagram accent={t.accent} /> : null}
            {isRosenblattSlide ? (
              <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-3">
                <p className="text-[19px] font-extrabold text-[#1f3a64]">Perceptrón de Rosenblatt (1958)</p>
                <div className="mt-2 rounded-lg border border-[#d7e4f5] bg-[#f8fbff] p-2">
                  <div className="mx-auto w-full max-w-[980px]">
                    <div className="relative h-[240px] w-full overflow-hidden rounded-md border border-[#dbe5f3] bg-white">
                      <Image
                        src="/assets/imagenes/rosenblatt-perceptron.png"
                        alt="Esquema clásico del perceptrón de Frank Rosenblatt"
                        fill
                        className="object-contain p-1"
                        unoptimized
                      />
                    </div>
                  </div>
                </div>
                <p className="mt-2 text-[17px] leading-[1.32] text-[#315379]">
                  Es uno de los primeros modelos de aprendizaje supervisado: combina entradas ponderadas y decide con un umbral.
                </p>
                <p className="mt-0.5 text-[16px] leading-[1.3] text-[#56779f]">
                  Aunque simple, abrió la ruta conceptual hacia redes más profundas que hoy sustentan modelos generativos.
                </p>
                {!!slide.bottom?.length && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    {slide.bottom.map((b) => (
                      <span
                        key={b.title}
                        className="rounded-full border border-[#d5e3f6] bg-[#f7fbff] px-3 py-1 text-[14px] font-semibold text-[#3f6087]"
                      >
                        <strong className="text-[#2f6cd7]">{b.title}:</strong> {compactText(b.text, 8)}
                      </span>
                    ))}
                  </div>
                )}
              </motion.div>
            ) : (
              <>
                {!!slide.bottom?.length && (
                  <motion.div variants={item} className={`grid gap-3 ${slide.bottom.length > 2 ? "md:grid-cols-3" : "md:grid-cols-2"}`}>
                    {slide.bottom.map((b) => (
                      <motion.div key={b.title} variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-3">
                        <p className="text-[23px] font-extrabold text-[#2f6cd7]">{b.title}</p>
                        <p className="text-[18px] text-[#315379]">{renderEmphasisText(compactText(b.text, 12), "#2f6cd7")}</p>
                      </motion.div>
                    ))}
                  </motion.div>
                )}
                {isCnnPipelineSlide && (
                  <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-2.5">
                    <div className="relative h-[228px] w-full overflow-hidden rounded-lg border border-[#d7e4f5] bg-[#f8fbff]">
                      <Image
                        src="/assets/imagenes/cnn-diagrama.png"
                        alt="Diagrama de una red neuronal convolucional (CNN)"
                        fill
                        className="object-contain p-1.5"
                        unoptimized
                      />
                    </div>
                    <p className="mt-2 text-[16px] leading-[1.35] text-[#315379]">
                      Esquema de referencia: extracción de rasgos por convolución/pooling y clasificación final por capas densas.
                    </p>
                  </motion.div>
                )}
              </>
            )}
          </div>
        </StepReveal>
      </div>
    </SlideShell>
  );
}

function LifecycleSliderSlide(props: DeckSlideRendererProps) {
  const { slide } = props;
  const t = THEMES[slide.theme];
  const steps = slide.steps ?? [];
  const maxIdx = Math.max(steps.length - 1, 0);
  const [activeIdx, setActiveIdx] = useState(0);
  const currentStep = steps[activeIdx] ?? steps[0];
  const visibleBottomCount = Math.max(0, Math.min((slide.bottom ?? []).length, activeIdx - 1));

  return (
    <SlideShell {...props}>
      <div className="flex h-full min-h-0 flex-col">
        <Title title={slide.title} subtitle={slide.subtitle} compact={false} />

        <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-sm font-bold uppercase tracking-[0.08em]" style={{ color: t.accent }}>
              Slider de ciclo de vida
            </p>
            <span className="rounded-full border border-[#d5e3f6] bg-[#f7fbff] px-2.5 py-1 text-[12px] font-semibold text-[#3b5a82]">
              Etapa activa: {activeIdx + 1}/{steps.length}
            </span>
          </div>
          <div className="mt-2 flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={maxIdx}
              step={1}
              value={activeIdx}
              onChange={(event) => setActiveIdx(Number(event.target.value))}
              className="h-2 w-full cursor-pointer accent-[#2f6cd7]"
            />
          </div>
          <p className="mt-2 text-sm font-semibold text-[#274267]">
            {currentStep ? (
              <>
                {currentStep.t}: <span className="font-normal text-[#53759f]">{currentStep.s}</span>
              </>
            ) : (
              "Mueve el slider para revelar etapas."
            )}
          </p>
        </motion.div>

        <motion.div variants={item} className="mt-2 flex min-h-0 flex-1 flex-col gap-2.5">
          <div className="rounded-xl border border-[#dbe5f3] bg-[linear-gradient(180deg,#fbfdff,#f5f9ff)] p-3">
            <div className="flex flex-wrap items-stretch gap-2 md:flex-nowrap">
              {steps.map((step, idx) => {
                const isActive = idx <= activeIdx;
                return (
                  <Fragment key={`${step.t}-${idx}`}>
                    <motion.div
                      initial={false}
                      animate={{
                        opacity: isActive ? 1 : 0.36,
                        y: isActive ? 0 : 6,
                        scale: isActive ? 1 : 0.985,
                      }}
                      transition={{ duration: 0.24, ease: "easeOut" }}
                      className="min-w-[170px] flex-1 rounded-xl border border-[#dbe5f3] bg-white p-3"
                      style={{
                        boxShadow: isActive ? `inset 0 3px 0 0 ${t.accent}` : "none",
                      }}
                    >
                      <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border text-[20px]" style={{ background: `${t.accent}1A`, borderColor: `${t.accent}66` }}>
                        {step.icon}
                      </div>
                      <p className="mt-1.5 text-center text-[18px] font-extrabold leading-tight text-[#0b1f44]">{step.t}</p>
                      <p className="mt-0.5 text-center text-[15px] leading-[1.22] text-[#56779f]">{step.s}</p>
                    </motion.div>
                    {idx < steps.length - 1 ? (
                      <ArrowRight className={`mt-0 hidden h-6 w-6 shrink-0 self-center md:block ${idx < activeIdx ? "text-[#2f6cd7]" : "text-[#a8bddb]"}`} />
                    ) : null}
                  </Fragment>
                );
              })}
            </div>
          </div>

          {!!slide.bottom?.length && (
            <div className="grid gap-2.5 md:grid-cols-3">
              {slide.bottom.map((b, idx) => {
                const isVisible = idx < visibleBottomCount;
                return (
                  <motion.div
                    key={b.title}
                    initial={false}
                    animate={{
                      opacity: isVisible ? 1 : 0.28,
                      y: isVisible ? 0 : 8,
                    }}
                    transition={{ duration: 0.24, ease: "easeOut" }}
                    className="rounded-xl border border-[#dbe5f3] bg-white p-3"
                    style={{ boxShadow: isVisible ? `inset 0 3px 0 0 ${t.accent}` : "none" }}
                  >
                    <p className="text-[18px] font-extrabold text-[#2f6cd7]">{b.title}</p>
                    <p className="text-[15px] leading-[1.25] text-[#3a5b84]">{renderEmphasisText(b.text, t.accent)}</p>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
      </div>
    </SlideShell>
  );
}

function CardsSlide(props: DeckSlideRendererProps) {
  const { slide } = props;
  if (slide.id === "s20") {
    return <MedicalValueCardsSlide {...props} />;
  }
  const compact = isDenseSlide(slide);
  const isGlossaryCardsSlide = slide.id === "s05" || normalizeTextForMatch(slide.title).includes("glosario");
  const cards = slide.cards6?.length ? slide.cards6 : slide.cards ?? [];
  const isGlossaryOrRisk = slide.id === "s04b" || slide.id === "s41";
  const hasManyCards = cards.length >= 8;
  const gridClass = hasManyCards ? "md:grid-cols-4" : cards.length > 4 ? "md:grid-cols-3" : "md:grid-cols-2";
  const cardPaddingClass = hasManyCards ? "p-3" : "p-4";
  const iconWrapClass = hasManyCards ? "mb-1.5 h-9 w-9 text-[18px]" : "mb-2 h-11 w-11 text-[21px]";
  const cardTitleClass = hasManyCards ? "text-[20px]" : "text-[26px]";
  const cardBodyClass = hasManyCards ? "text-[18px] leading-[1.24]" : "text-[20px] leading-[1.3]";
  const bodyWordLimit = hasManyCards ? (isGlossaryOrRisk ? 20 : 15) : compact ? 16 : 20;
  return (
    <SlideShell {...props}>
      <div className="flex h-full min-h-0 flex-col">
        <Title title={slide.title} subtitle={slide.subtitle} compact={compact} />
        <LogoStrip logos={slide.logos} />
        <motion.div variants={item} className={`grid min-h-0 flex-1 auto-rows-fr gap-2.5 ${gridClass}`}>
          {cards.map((card, idx) => (
            <motion.div
              key={`${card.title}-${card.text}`}
              variants={item}
              initial={{ opacity: 0, y: 16, scale: 0.988 }}
              animate={{
                opacity: 1,
                y: 0,
                scale: 1,
                transition: { duration: 0.28, ease: "easeOut", delay: idx * 0.05 },
              }}
              whileHover={
                isGlossaryCardsSlide
                  ? {
                      y: -5,
                      scale: 1.012,
                      transition: { duration: 0.16, ease: "easeOut" },
                    }
                  : undefined
              }
              className={`relative overflow-hidden rounded-2xl border shadow-[0_6px_16px_rgba(15,23,42,0.06)] ${cardPaddingClass}`}
              style={{
                borderColor: `${card.color}55`,
                background: `linear-gradient(180deg, #ffffff 0%, ${card.color}12 100%)`,
              }}
            >
              <div className="absolute inset-x-0 top-0 h-1.5" style={{ background: `linear-gradient(90deg, ${card.color}, ${card.color}88)` }} />
              {isGlossaryCardsSlide ? (
                <motion.div
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 top-0 h-1.5 w-24"
                  style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.85), transparent)" }}
                  initial={{ x: "-120%" }}
                  animate={{ x: "620%" }}
                  transition={{ duration: 1.8, ease: "easeInOut", delay: 0.35 + idx * 0.12, repeat: Number.POSITIVE_INFINITY, repeatDelay: 3.1 }}
                />
              ) : null}
              <div
                className={`flex items-center justify-center rounded-xl border ${iconWrapClass}`}
                style={{ background: `${card.color}1A`, borderColor: `${card.color}88`, color: card.color }}
              >
                <motion.span
                  initial={{ scale: 0.9, rotate: -3, opacity: 0.8 }}
                  animate={{ scale: 1, rotate: 0, opacity: 1 }}
                  transition={{ duration: 0.28, ease: "easeOut", delay: idx * 0.06 + 0.03 }}
                >
                  {card.icon}
                </motion.span>
              </div>
              <h4 className={`font-extrabold leading-tight ${cardTitleClass}`} style={{ color: card.color }}>{card.title}</h4>
              <p className={`mt-1.5 text-[#34557f] ${cardBodyClass}`}>
                {renderEmphasisText(compactText(card.text, bodyWordLimit), card.color ?? "#2f6cd7")}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </SlideShell>
  );
}

function MedicalValueCardsSlide(props: DeckSlideRendererProps) {
  const { slide } = props;
  const cards = slide.cards6?.length ? slide.cards6 : slide.cards ?? [];

  const detailByTitle: Record<string, { example: string; output: string }> = {
    "sintesis guiada": {
      example: "Ejemplo: resumir un Continuum de epilepsia en 1 mapa de estudio para guardia.",
      output: "Salida: esquema de repaso + errores frecuentes + checklist de verificación.",
    },
    "comparar guias": {
      example: "Ejemplo: AHA vs ESO en ACV agudo y diferencias que sí cambian conducta.",
      output: "Salida: tabla de discrepancias accionables y nivel de certeza.",
    },
    entrenamiento: {
      example: "Ejemplo: 20 preguntas escalonadas (R1-R3) sobre cefalea secundaria.",
      output: "Salida: banco de preguntas con explicación corta por respuesta.",
    },
    "estructurar clase": {
      example: "Ejemplo: de apuntes sueltos a clase de 35 min sobre status epiléptico.",
      output: "Salida: guion docente por minutos + objetivos + diapositivas clave.",
    },
    "critica metodologica": {
      example: "Ejemplo: revisión rápida de paper (sesgo, validez externa, aplicabilidad).",
      output: "Salida: checklist metodológico para journal club en 1 página.",
    },
    neurologia: {
      example: "Ejemplo: diferencial de debilidad aguda con red flags y priorización inicial.",
      output: "Salida: algoritmo práctico de triaje y qué no pasar por alto.",
    },
  };

  return (
    <SlideShell {...props}>
      <div className="flex h-full min-h-0 flex-col">
        <Title title={slide.title} subtitle={slide.subtitle} compact />
        <motion.div variants={item} className="grid min-h-0 flex-1 auto-rows-fr gap-3 md:grid-cols-3">
          {cards.map((card) => {
            const key = normalizeTextForMatch(card.title);
            const details = detailByTitle[key];
            return (
              <motion.div
                key={`${card.title}-${card.text}`}
                variants={item}
                className="rounded-2xl border border-[#dbe5f3] bg-white p-3.5 shadow-[0_6px_16px_rgba(15,23,42,0.06)]"
              >
                <div
                  className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl border text-[19px]"
                  style={{ background: `${card.color}1A`, borderColor: `${card.color}88`, color: card.color }}
                >
                  {card.icon}
                </div>
                <h4 className="text-[26px] font-extrabold leading-tight text-[#0b1f44]">{card.title}</h4>
                <p className="mt-1.5 text-[19px] leading-[1.28] text-[#34557f]">
                  {renderEmphasisText(compactText(card.text, 12), card.color ?? "#2f6cd7")}
                </p>

                {details ? (
                  <div className="mt-2.5 space-y-1.5">
                    <div className="rounded-lg border border-[#dbe6f5] bg-[#f8fbff] px-2.5 py-2">
                      <p className="text-[12px] font-bold uppercase tracking-[0.08em]" style={{ color: card.color }}>
                        Ejemplo clínico
                      </p>
                      <p className="mt-0.5 text-[15px] leading-[1.28] text-[#264a72]">{renderEmphasisText(details.example, card.color ?? "#2f6cd7")}</p>
                    </div>
                    <div className="rounded-lg border border-[#dbe6f5] bg-[#f8fbff] px-2.5 py-2">
                      <p className="text-[12px] font-bold uppercase tracking-[0.08em]" style={{ color: card.color }}>
                        Salida útil
                      </p>
                      <p className="mt-0.5 text-[15px] leading-[1.28] text-[#264a72]">{renderEmphasisText(details.output, card.color ?? "#2f6cd7")}</p>
                    </div>
                  </div>
                ) : null}
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </SlideShell>
  );
}

function TableSlide(props: DeckSlideRendererProps) {
  const { slide, buildStep } = props;
  const t = THEMES[slide.theme];
  const inPromptingBlock = isPromptingBlockSlide(slide);
  const dense = (slide.rows?.length ?? 0) > 4 || isDenseSlide(slide) || inPromptingBlock;
  const revealRight = buildStep >= 1;
  if (slide.id === "s13") {
    return <FunctionalMatrixSlide {...props} />;
  }
  if (slide.id === "s28") {
    return <PromptArchitectureSlide {...props} />;
  }
  if (slide.id === "s32") {
    return <PromptFormatsSlide {...props} />;
  }
  return (
    <SlideShell {...props}>
      <div className="flex h-full min-h-0 flex-col">
        <Title title={slide.title} subtitle={slide.subtitle} compact={dense} />
        <LogoStrip logos={slide.logos} />
        <motion.div variants={item} className={`grid min-h-0 flex-1 md:grid-cols-5 ${inPromptingBlock ? "gap-2.5" : "gap-3"}`}>
          <motion.div
            variants={item}
            className={`overflow-x-auto rounded-xl border border-[#dbe5f3] bg-white ${revealRight ? "md:col-span-3" : "md:col-span-5"}`}
          >
            <table className="w-full min-w-[680px] border-separate border-spacing-0 text-left">
              <thead>
                <tr style={{ background: `linear-gradient(90deg, ${t.soft}, #f8fbff)` }}>
                  {(slide.headers ?? []).map((h) => (
                    <th
                      key={h}
                      className={`font-extrabold uppercase tracking-[0.04em] ${inPromptingBlock ? "px-2.5 py-2 text-[16px]" : dense ? "px-2 py-2 text-[17px]" : "px-3 py-2 text-[19px]"}`}
                      style={{ color: t.accent }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(slide.rows ?? []).map((r, idx) => (
                  <tr
                    key={`${r.join("-")}-${idx}`}
                    className={`transition-colors ${idx % 2 === 0 ? "bg-white hover:bg-[#f6faff]" : "bg-[#f8fbff] hover:bg-[#eff6ff]"}`}
                  >
                    {r.map((cell, cellIdx) => (
                      <td
                        key={`${cell}-${cellIdx}`}
                        className={`${
                          inPromptingBlock
                            ? "px-2.5 py-2 text-[17px] leading-[1.28]"
                            : dense
                              ? "px-2 py-2 text-[18px] leading-[1.3]"
                              : "px-3 py-2 text-[19px] leading-[1.34]"
                        } border-t border-[#e3ebf6] align-top text-[#1d3a63]`}
                        style={cellIdx === 0 ? { borderLeft: `3px solid ${t.accent}` } : undefined}
                      >
                        {renderEmphasisText(dense ? compactText(cell, 12) : cell, t.accent)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </motion.div>
          <StepReveal show={revealRight} className="min-w-0 md:col-span-2">
            <SidePanel title={slide.panelTitle} text={compactText(slide.panelText, 20)} theme={t} compact />
          </StepReveal>
        </motion.div>
      </div>
    </SlideShell>
  );
}

function PromptFormatsSlide(props: DeckSlideRendererProps) {
  const { slide, buildStep } = props;
  const t = THEMES[slide.theme];
  const revealRight = buildStep >= 1;
  const rows = (slide.rows ?? []).slice(0, 3);
  const [selectedFormat, setSelectedFormat] = useState<"markdown" | "xml" | "json">("markdown");

  const formatDetails: Record<
    "markdown" | "xml" | "json",
    { label: string; use: string; risk: string; example: string; color: string }
  > = {
    markdown: {
      label: "Markdown",
      use: "Pensar, explicar y editar en equipo: clases, handouts y guiones clínicos.",
      risk: "Si no defines estructura, la salida puede quedar bonita pero heterogénea.",
      color: "#2f6cd7",
      example: `# Objetivo
Explicar ACV isquémico para R1

## Salida
- 8 bullets accionables
- 3 errores frecuentes
- 4 banderas rojas`,
    },
    xml: {
      label: "XML",
      use: "Gobernar prompts largos por bloques: rol, fuentes, validación, restricciones.",
      risk: "Si se sobrediseña, puede volverse rígido y más lento de mantener.",
      color: "#0f9f74",
      example: `<task>
  <role>Neurologo docente</role>
  <context>Guardia R1</context>
  <output format="tabla" max_rows="8"/>
  <quality require_uncertainty="true"/>
</task>`,
    },
    json: {
      label: "JSON",
      use: "Integración con APIs, agentes y flujos automáticos con datos parseables.",
      risk: "Sin esquema claro, rompe pipelines o produce campos incompletos.",
      color: "#f59e0b",
      example: `{
  "role": "neurologo_docente",
  "task": "resumen_ACV",
  "output": {"format": "tabla", "max_rows": 8},
  "quality": {"uncertainty": true}
}`,
    },
  };

  const current = formatDetails[selectedFormat];

  return (
    <SlideShell {...props}>
      <div className="flex h-full min-h-0 flex-col">
        <Title title={slide.title} subtitle={slide.subtitle} compact />
        <div className="grid min-h-0 flex-1 gap-3 md:grid-cols-12">
          <motion.div variants={item} className="min-h-0 rounded-xl border border-[#dbe5f3] bg-white p-3.5 md:col-span-7">
            <p className="text-[14px] font-bold uppercase tracking-[0.08em]" style={{ color: t.accent }}>
              Comparativa operativa
            </p>
            <div className="mt-2 overflow-x-auto rounded-xl border border-[#dce7f5]">
              <table className="w-full min-w-[640px] border-separate border-spacing-0 text-left">
                <thead>
                  <tr style={{ background: `linear-gradient(90deg, ${t.soft}, #f8fbff)` }}>
                    <th className="px-3 py-2 text-[16px] font-extrabold uppercase tracking-[0.04em]" style={{ color: t.accent }}>
                      Formato
                    </th>
                    <th className="px-3 py-2 text-[16px] font-extrabold uppercase tracking-[0.04em]" style={{ color: t.accent }}>
                      Fortaleza
                    </th>
                    <th className="px-3 py-2 text-[16px] font-extrabold uppercase tracking-[0.04em]" style={{ color: t.accent }}>
                      Cuándo usarlo
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, idx) => (
                    <tr
                      key={`${row.join("-")}-${idx}`}
                      className={`transition-colors ${idx % 2 === 0 ? "bg-white hover:bg-[#f6faff]" : "bg-[#f8fbff] hover:bg-[#eff6ff]"}`}
                    >
                      <td className="border-t border-[#e2eaf6] px-3 py-2.5 text-[18px] font-extrabold align-top text-[#15345f]" style={{ borderLeft: `3px solid ${t.accent}` }}>{renderEmphasisText(row[0], t.accent)}</td>
                      <td className="border-t border-[#e2eaf6] px-3 py-2.5 text-[17px] leading-[1.3] align-top text-[#274a73]">{renderEmphasisText(row[1], t.accent)}</td>
                      <td className="border-t border-[#e2eaf6] px-3 py-2.5 text-[17px] leading-[1.3] align-top text-[#274a73]">{renderEmphasisText(row[2], t.accent)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-2.5 rounded-lg border border-[#dbe6f5] bg-[#f8fbff] px-3 py-2">
              <p className="text-[15px] font-semibold text-[#274a73]">
                Regla práctica: <span className="font-extrabold" style={{ color: t.accent }}>Markdown para pensar</span>,{" "}
                <span className="font-extrabold text-[#0f9f74]">XML para gobernar</span>,{" "}
                <span className="font-extrabold text-[#f59e0b]">JSON para ejecutar</span>.
              </p>
            </div>
          </motion.div>

          <StepReveal show={revealRight} className="min-h-0 md:col-span-5">
            <div className="flex h-full min-h-0 flex-col gap-2.5">
              <SidePanel title={slide.panelTitle} text={compactText(slide.panelText, 28)} theme={t} />

              <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-3">
                <p className="text-[14px] font-bold uppercase tracking-[0.08em]" style={{ color: t.accent }}>
                  Ejemplo rápido por formato
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {(Object.keys(formatDetails) as Array<"markdown" | "xml" | "json">).map((format) => (
                    <button
                      key={format}
                      type="button"
                      onClick={() => setSelectedFormat(format)}
                      className={`rounded-md border px-2.5 py-1 text-[12px] font-semibold transition ${
                        selectedFormat === format
                          ? "border-[#8db2ea] bg-[#eef5ff] text-[#1d4d89]"
                          : "border-[#d6e2f2] bg-[#f8fbff] text-[#5d7698] hover:bg-[#eff5ff]"
                      }`}
                    >
                      {formatDetails[format].label}
                    </button>
                  ))}
                </div>

                <div className="mt-2 space-y-2">
                  <div className="rounded-lg border border-[#dbe6f5] bg-[#f8fbff] px-2.5 py-2">
                    <p className="text-[13px] font-bold" style={{ color: current.color }}>
                      Lo usaría para
                    </p>
                    <p className="mt-0.5 text-[14px] leading-[1.3] text-[#284a72]">{current.use}</p>
                  </div>
                  <div className="rounded-lg border border-[#dbe6f5] bg-[#fffaf0] px-2.5 py-2">
                    <p className="text-[13px] font-bold text-[#a16207]">Riesgo si se usa mal</p>
                    <p className="mt-0.5 text-[14px] leading-[1.3] text-[#6b4d1f]">{current.risk}</p>
                  </div>
                  <pre className="max-h-[188px] overflow-auto rounded-lg border border-[#d8e4f4] bg-[#0f2746] p-2.5 font-mono text-[12px] leading-[1.34] text-[#9ad1ff]">
{current.example}
                  </pre>
                </div>
              </motion.div>
            </div>
          </StepReveal>
        </div>
      </div>
    </SlideShell>
  );
}

function PromptArchitectureSlide(props: DeckSlideRendererProps) {
  const { slide, buildStep } = props;
  const t = THEMES[slide.theme];
  const revealRight = buildStep >= 1;
  const rows = (slide.rows ?? []).slice(0, 4);
  const leftSpan = revealRight ? "md:col-span-7" : "md:col-span-12";

  const basicPrompt = "Explícame ACV hemorrágico.";
  const xmlPrompt = `<task>
  <role>Neurólogo docente</role>
  <context>Clase para R1 (guardia)</context>
  <objective>Checklist clínico operativo</objective>
  <output format="tabla">
    columnas: criterio, acción, errores, bandera_roja
    max_filas: 8
  </output>
  <quality>
    incluir_incertidumbre: true
    citar_fuente: AHA/ESO
  </quality>
</task>`;

  const gains = [
    "Menos variabilidad entre corridas.",
    "Más trazabilidad de decisiones.",
    "Salida más auditable y reutilizable.",
  ];

  return (
    <SlideShell {...props}>
      <div className="flex h-full min-h-0 flex-col">
        <Title title={slide.title} subtitle={slide.subtitle} compact />
        <div className="grid min-h-0 flex-1 gap-3 md:grid-cols-12">
          <motion.div variants={item} className={`min-h-0 rounded-xl border border-[#dbe5f3] bg-white p-3.5 ${leftSpan}`}>
            <p className="text-[14px] font-bold uppercase tracking-[0.08em]" style={{ color: t.accent }}>
              Qué mejora realmente
            </p>
            <div className="mt-2 overflow-x-auto rounded-xl border border-[#dce7f5]">
              <table className="w-full min-w-[640px] border-separate border-spacing-0 text-left">
                <thead>
                  <tr style={{ background: `linear-gradient(90deg, ${t.soft}, #f8fbff)` }}>
                    {(slide.headers ?? []).map((header) => (
                      <th key={header} className="px-3 py-2 text-[16px] font-extrabold uppercase tracking-[0.04em]" style={{ color: t.accent }}>
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, idx) => (
                    <tr
                      key={`${row.join("-")}-${idx}`}
                      className={`transition-colors ${idx % 2 === 0 ? "bg-white hover:bg-[#f6faff]" : "bg-[#f8fbff] hover:bg-[#eff6ff]"}`}
                    >
                      <td className="border-t border-[#e2eaf6] px-3 py-2 text-[18px] font-bold align-top text-[#15345f]" style={{ borderLeft: `3px solid ${t.accent}` }}>{renderEmphasisText(row[0], t.accent)}</td>
                      <td className="border-t border-[#e2eaf6] px-3 py-2 text-[18px] leading-[1.3] align-top text-[#274a73]">{renderEmphasisText(row[1], t.accent)}</td>
                      <td className="border-t border-[#e2eaf6] px-3 py-2 text-[18px] leading-[1.3] align-top text-[#274a73]">{renderEmphasisText(row[2], t.accent)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-2.5 grid gap-2.5 md:grid-cols-2">
              <div className="rounded-lg border border-[#dbe6f5] bg-[#f8fbff] px-3 py-2.5">
                <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-[#52739b]">Prompt básico</p>
                <p className="mt-1 text-[16px] leading-[1.3] text-[#23466f]">{renderEmphasisText(basicPrompt, t.accent)}</p>
              </div>
              <div className="rounded-lg border border-[#dbe6f5] bg-[#f8fbff] px-3 py-2.5">
                <p className="text-[13px] font-bold uppercase tracking-[0.08em] text-[#52739b]">Resultado típico</p>
                <p className="mt-1 text-[16px] leading-[1.3] text-[#23466f]">
                  Texto correcto en partes, pero variable, poco auditable y difícil de reutilizar.
                </p>
              </div>
            </div>
          </motion.div>

          <StepReveal show={revealRight} className="min-h-0 md:col-span-5">
            <div className="flex h-full min-h-0 flex-col gap-2.5">
              <SidePanel title={slide.panelTitle} text={compactText(slide.panelText, 28)} theme={t} />

              <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-3">
                <p className="text-[14px] font-bold uppercase tracking-[0.08em]" style={{ color: t.accent }}>
                  Ejemplo arquitectónico (XML)
                </p>
                <pre className="mt-2 overflow-x-auto rounded-lg border border-[#d8e4f4] bg-[#102744] p-2.5 font-mono text-[12px] leading-[1.35] text-[#a6d6ff]">
{xmlPrompt}
                </pre>
              </motion.div>

              <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-3">
                <p className="text-[14px] font-bold uppercase tracking-[0.08em]" style={{ color: t.accent }}>
                  Qué gana en práctica
                </p>
                <ul className="mt-1.5 space-y-1.5">
                  {gains.map((gain) => (
                    <li key={gain} className="flex items-start gap-2 text-[16px] leading-[1.28] text-[#23466f]">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2f6cd7]" />
                      <span>{renderEmphasisText(gain, t.accent)}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </div>
          </StepReveal>
        </div>
      </div>
    </SlideShell>
  );
}

function FunctionalMatrixSlide(props: DeckSlideRendererProps) {
  const { slide, buildStep } = props;
  const t = THEMES[slide.theme];
  const revealRight = buildStep >= 1;
  const rows = (slide.rows ?? []).map((row) => ({
    tool: row[0] ?? "",
    strong: row[1] ?? "",
    weak: row[2] ?? "",
    avoid: row[3] ?? "",
  }));

  const scoreWeights = {
    confiabilidad: 0.45,
    rapidez: 0.25,
    trazabilidad: 0.3,
  } as const;

  const scoreBreakdownByTool: Record<
    string,
    { confiabilidad: number; rapidez: number; trazabilidad: number }
  > = {
    ChatGPT: { confiabilidad: 89, rapidez: 90, trazabilidad: 85 },
    Gemini: { confiabilidad: 78, rapidez: 86, trazabilidad: 79 },
    Perplexity: { confiabilidad: 70, rapidez: 92, trazabilidad: 70 },
    NotebookLM: { confiabilidad: 82, rapidez: 70, trazabilidad: 80 },
  };

  const toolTone: Record<string, string> = {
    ChatGPT: "#2563eb",
    Gemini: "#0f9f74",
    Perplexity: "#f59e0b",
    NotebookLM: "#7c3aed",
  };

  const quickRules = [
    "Úsala para estructurar y acelerar, no para cerrar evidencia.",
    "Si falta trazabilidad primaria, no la uses como fuente final.",
    "La herramienta cambia según tarea, contexto y riesgo.",
  ];

  return (
    <SlideShell {...props}>
      <div className="flex h-full min-h-0 flex-col">
        <Title title={slide.title} subtitle={slide.subtitle} compact />
        <div className="grid min-h-0 flex-1 gap-3 md:grid-cols-12">
          <motion.div variants={item} className="min-h-0 rounded-xl border border-[#dbe5f3] bg-white p-3.5 md:col-span-8">
            <p className="text-[14px] font-bold uppercase tracking-[0.08em]" style={{ color: t.accent }}>
              Tabla comparativa por función
            </p>
            <div className="mt-2 min-h-0 overflow-x-auto rounded-xl border border-[#dce7f5]">
              <table className="w-full min-w-[760px] border-separate border-spacing-0 text-left">
                <thead>
                  <tr style={{ background: `linear-gradient(90deg, ${t.soft}, #f8fbff)` }}>
                    {(slide.headers ?? []).map((header) => (
                      <th
                        key={header}
                        className="px-3 py-2 text-[16px] font-extrabold uppercase tracking-[0.04em]"
                        style={{ color: t.accent }}
                      >
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row, idx) => (
                    <tr
                      key={`${row.tool}-${idx}`}
                      className={`transition-colors ${idx % 2 === 0 ? "bg-white hover:bg-[#f6faff]" : "bg-[#f8fbff] hover:bg-[#eff6ff]"}`}
                    >
                      <td className="border-t border-[#e2eaf6] px-3 py-2.5 text-[18px] font-extrabold align-top text-[#0f284e]">
                        <span className="inline-flex items-center gap-2">
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ background: toolTone[row.tool] ?? "#2f6cd7" }}
                          />
                          {row.tool}
                        </span>
                      </td>
                      <td className="border-t border-[#e2eaf6] px-3 py-2.5 text-[18px] leading-[1.28] align-top text-[#23466f]" style={{ borderLeft: `3px solid ${t.accent}` }}>{renderEmphasisText(compactText(row.strong, 8), t.accent)}</td>
                      <td className="border-t border-[#e2eaf6] px-3 py-2.5 text-[18px] leading-[1.28] align-top text-[#23466f]">{renderEmphasisText(compactText(row.weak, 8), t.accent)}</td>
                      <td className="border-t border-[#e2eaf6] px-3 py-2.5 text-[18px] leading-[1.28] align-top text-[#23466f]">{renderEmphasisText(compactText(row.avoid, 8), t.accent)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-2.5 grid gap-2 md:grid-cols-4">
              {rows.map((row) => {
                const breakdown = scoreBreakdownByTool[row.tool] ?? {
                  confiabilidad: 74,
                  rapidez: 74,
                  trazabilidad: 74,
                };
                const score = Math.round(
                  breakdown.confiabilidad * scoreWeights.confiabilidad +
                    breakdown.rapidez * scoreWeights.rapidez +
                    breakdown.trazabilidad * scoreWeights.trazabilidad,
                );
                const color = toolTone[row.tool] ?? "#2f6cd7";
                const tooltip = `${row.tool}: score heurístico ${score} = confiabilidad ${breakdown.confiabilidad}% (45%) + rapidez ${breakdown.rapidez}% (25%) + trazabilidad ${breakdown.trazabilidad}% (30%).`;
                return (
                  <div
                    key={`score-${row.tool}`}
                    title={tooltip}
                    className="rounded-lg border border-[#dbe6f5] bg-[#f8fbff] px-2.5 py-2"
                  >
                    <div className="mb-1 flex items-center justify-between">
                      <p className="text-[13px] font-bold text-[#23466f]">{row.tool}</p>
                      <span className="text-[13px] font-extrabold" style={{ color }}>
                        {score}
                      </span>
                    </div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[#dce7f6]">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: color }}
                        initial={{ width: "10%" }}
                        animate={{ width: `${score}%` }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                      />
                    </div>
                    <p className="mt-1 text-[11px] leading-[1.25] text-[#547095]">
                      Conf. {breakdown.confiabilidad}% · Rap. {breakdown.rapidez}% · Traz. {breakdown.trazabilidad}%
                    </p>
                  </div>
                );
              })}
            </div>
            <p className="mt-1.5 text-[12px] leading-[1.3] text-[#5b7698]">
              Score heurístico: 45% confiabilidad + 25% rapidez + 30% trazabilidad.
            </p>
          </motion.div>

          <StepReveal show={revealRight} className="min-h-0 md:col-span-4">
            <div className="flex h-full min-h-0 flex-col gap-2.5">
              <SidePanel title={slide.panelTitle} text={compactText(slide.panelText, 20)} theme={t} />
              <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-3">
                <p className="text-[14px] font-bold uppercase tracking-[0.08em]" style={{ color: t.accent }}>
                  Lectura rápida
                </p>
                <ul className="mt-1.5 space-y-1.5">
                  {quickRules.map((rule) => (
                    <li key={rule} className="flex items-start gap-2 text-[16px] leading-[1.28] text-[#254970]">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2f6cd7]" />
                      <span>{renderEmphasisText(rule, t.accent)}</span>
                    </li>
                  ))}
                </ul>
              </motion.div>
            </div>
          </StepReveal>
        </div>
      </div>
    </SlideShell>
  );
}

function UseCaseList({
  title,
  items,
  toneColor,
  compact = false,
}: {
  title: string;
  items?: string[];
  toneColor: string;
  compact?: boolean;
}) {
  return (
    <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-3">
      <p className="text-[22px] font-extrabold" style={{ color: toneColor }}>
        {title}
      </p>
      <ul className="mt-1 space-y-1">
        {(items ?? []).map((it) => (
          <li key={it} className={`leading-[1.27] text-[#1f3a64] ${compact ? "text-[18px]" : "text-[20px]"}`}>
            - {renderEmphasisText(it, toneColor)}
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

function UseCaseSlide(props: DeckSlideRendererProps) {
  const { slide, buildStep } = props;
  const t = THEMES[slide.theme];
  const compact = true;
  const revealRight = buildStep >= 1;
  const good = compactList(slide.good, 3, 11);
  const bad = compactList(slide.bad, 2, 11);
  const cases = compactList(slide.cases, 3, 12);
  const promptSimple = compactText(slide.promptSimple, 20);
  const promptPro = compactText(slide.promptPro, 28);
  const whenNot = compactText(slide.whenNot, 18);
  return (
    <SlideShell {...props}>
      <div className="flex h-full min-h-0 flex-col">
        <Title title={slide.title} subtitle={slide.subtitle} compact />
        <LogoStrip logos={slide.logos} />
        <motion.div variants={item} className="grid min-h-0 flex-1 gap-3 md:grid-cols-2 md:items-start">
          <div className={`space-y-2 ${revealRight ? "" : "md:col-span-2"}`}>
            <UseCaseList title="Sirve para" items={good} toneColor="#0f9f74" compact={compact} />
            <UseCaseList title="Límite" items={bad} toneColor="#d17a09" compact={compact} />
            <UseCaseList title="Casos prácticos" items={cases} toneColor={t.accent} compact={compact} />
          </div>
          <StepReveal show={revealRight} className="min-w-0">
            <div className="min-w-0 space-y-2">
              <CodePromptCard title="Prompt simple" content={promptSimple} tone="simple" />
              <CodePromptCard title="Prompt profesional" content={promptPro} tone="pro" />
              <motion.div variants={item} className="rounded-xl border border-[#fdba74] bg-[#fff7ed] p-3 text-[17px] leading-[1.35] text-[#7a3b06]">
                <p className="mb-1 font-extrabold">Cuándo no</p>
                <p className="break-words">{renderEmphasisText(whenNot, "#b45309")}</p>
              </motion.div>
            </div>
          </StepReveal>
        </motion.div>
      </div>
    </SlideShell>
  );
}

function DemoSlide(props: DeckSlideRendererProps) {
  const { slide, buildStep } = props;
  const t = THEMES[slide.theme];
  const compact = isDenseSlide(slide);
  const normalizedTitle = normalizeTextForMatch(slide.title);
  const normalizedSection = normalizeTextForMatch(slide.section);
  const hasTokenPrediction = slide.id === "s08p";
  const hasInteractiveTable = slide.id === "s36";
  const hasModelComparator = slide.id === "s04d2";
  const hasSuperPromptMaster = slide.id === "s30x";
  const hasPromptEvolution = normalizedTitle.includes("control epistemologico");
  const hasMiniAgentArchitect =
    (normalizedTitle.includes("mini agente") && normalizedTitle.includes("arquitect")) ||
    (normalizedSection.includes("demo 3") && normalizedTitle.includes("arquitect"));
  const showInteractiveTable = !hasInteractiveTable || buildStep >= 1;

  if (hasTokenPrediction) {
    return (
      <SlideShell {...props}>
        <div className="flex h-full min-h-0 flex-col">
          <Title title={slide.title} subtitle={slide.subtitle} compact={compact} />
          {!!slide.blocks?.length ? (
            <motion.div variants={item} className="mt-1.5 grid gap-2 md:grid-cols-3">
              {slide.blocks.slice(0, 3).map((block) => (
                <motion.div key={block.label} variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-3">
                  <p className="text-[18px] font-extrabold" style={{ color: t.accent }}>
                    {block.label}
                  </p>
                  <p className="mt-1 text-[15px] leading-[1.3] text-[#315379]">{renderEmphasisText(block.text, t.accent)}</p>
                </motion.div>
              ))}
            </motion.div>
          ) : null}
          <div className="mt-2 min-h-0 flex-1">
            <TokenPredictionDemo accent={t.accent} />
          </div>
        </div>
      </SlideShell>
    );
  }

  if (hasPromptEvolution) {
    return (
      <SlideShell {...props}>
        <div className="flex h-full min-h-0 flex-col">
          <Title title={slide.title} subtitle={slide.subtitle} compact={compact} />
          <div className="min-h-0 flex-1">
            <PromptQualityDemo accent={t.accent} />
          </div>
        </div>
      </SlideShell>
    );
  }

  if (hasSuperPromptMaster) {
    const markdownPrompt = `# Rol
Eres neurólogo docente senior. No inventas evidencia.

## Contexto
- Audiencia: residentes R1-R2
- Escenario: guardia nocturna
- Objetivo: diferenciar ACV isquémico vs hemorrágico en triaje

## Tarea
Construye una guía operativa breve y verificable.

## Salida esperada
1. Tabla (8 filas máx): criterio | acción | error frecuente | bandera roja
2. Checklist de 6 pasos para primeros 15 minutos
3. Sección "qué NO concluir con esta información"

## Restricciones
- Español clínico claro (sin jerga innecesaria)
- No recomendar conducta fuera de guía
- Si hay incertidumbre, declararla explícitamente`;

    const xmlPrompt = `<task>
  <role>Neurologo docente senior</role>
  <context audience="R1-R2" setting="guardia nocturna" objective="triaje ACV"/>
  <sources>
    <source priority="alta">AHA/ASA stroke guideline</source>
    <source priority="media">ESO guideline</source>
  </sources>
  <output format="markdown-table" max_rows="8">
    <columns>criterio,accion,error_frecuente,bandera_roja</columns>
    <checklist steps="6" horizon="15_min"/>
    <section id="no_concluir"/>
  </output>
  <quality>
    <require uncertainty="explicit"/>
    <require citations="source+year"/>
    <forbid hallucinated_facts="true"/>
  </quality>
</task>`;

    const qualityChecks = [
      "Rol y audiencia explícitos",
      "Formato de salida auditable",
      "Fuentes priorizadas",
      "Incertidumbre obligatoria",
      "Límites y prohibiciones definidos",
    ];

    return (
      <SlideShell {...props}>
        <div className="flex h-full min-h-0 flex-col">
          <Title title={slide.title} subtitle={slide.subtitle} compact />
          <div className="grid min-h-0 flex-1 gap-3 md:grid-cols-12">
            <motion.div variants={item} className="min-h-0 rounded-xl border border-[#dbe5f3] bg-white p-3 md:col-span-6">
              <p className="text-[14px] font-bold uppercase tracking-[0.08em]" style={{ color: t.accent }}>
                Prompt maestro en Markdown
              </p>
              <pre className="mt-2 h-[360px] overflow-auto rounded-lg border border-[#d8e4f4] bg-[#102744] p-3 font-mono text-[12px] leading-[1.35] text-[#a6d6ff]">
{markdownPrompt}
              </pre>
            </motion.div>

            <StepReveal show={buildStep >= 0} className="min-h-0 md:col-span-6">
              <div className="flex h-full min-h-0 flex-col gap-2.5">
                <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-3">
                  <p className="text-[14px] font-bold uppercase tracking-[0.08em]" style={{ color: t.accent }}>
                    Encapsulado XML para control
                  </p>
                  <pre className="mt-2 h-[244px] overflow-auto rounded-lg border border-[#d8e4f4] bg-[#0d2038] p-3 font-mono text-[12px] leading-[1.35] text-[#8fe3c5]">
{xmlPrompt}
                  </pre>
                </motion.div>

                <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-3">
                  <p className="text-[14px] font-bold uppercase tracking-[0.08em]" style={{ color: t.accent }}>
                    Checklist de calidad antes de ejecutar
                  </p>
                  <div className="mt-1.5 grid gap-1.5 md:grid-cols-2">
                    {qualityChecks.map((check) => (
                      <p key={check} className="flex items-start gap-2 text-[15px] leading-[1.28] text-[#24486f]">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2f6cd7]" />
                        <span>{check}</span>
                      </p>
                    ))}
                  </div>
                </motion.div>
              </div>
            </StepReveal>
          </div>
        </div>
      </SlideShell>
    );
  }

  return (
    <SlideShell {...props}>
      <div className="flex h-full min-h-0 flex-col">
        <Title title={slide.title} subtitle={slide.subtitle} compact={compact} />
        <LogoStrip logos={slide.logos} />
        <motion.div variants={item} className={`grid gap-3 ${slide.blocks && slide.blocks.length > 3 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
          {(slide.blocks ?? []).slice(0, 6).map((block) => (
            <motion.div key={block.label} variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-3.5">
              <p className="text-[24px] font-extrabold text-[#2f6cd7]">{block.label}</p>
              <p className="mt-1 text-[19px] leading-[1.34] text-[#315379]">{renderEmphasisText(compactText(block.text, 14), t.accent)}</p>
            </motion.div>
          ))}
        </motion.div>
        {hasInteractiveTable ? (
          <StepReveal show={showInteractiveTable}>
            <div className="mt-3">
              <MedicalTableDemo accent={t.accent} />
            </div>
          </StepReveal>
        ) : null}
        {hasModelComparator ? (
          <div className="mt-3">
            <ModelComparatorDemo accent={t.accent} />
          </div>
        ) : null}
        {hasMiniAgentArchitect ? (
          <div className="mt-3">
            <MiniAgentArchitectDemo accent={t.accent} />
          </div>
        ) : null}
      </div>
    </SlideShell>
  );
}

function FinalSlide({ slide }: { slide: DeckSlide }) {
  return (
    <motion.section
      variants={container}
      initial={false}
      animate="show"
      className="relative h-full overflow-hidden rounded-[22px] border border-[#d2dbe8] shadow-[0_14px_34px_rgba(15,23,42,0.16)]"
    >
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#0b1f44,#1f3c78_55%,#243b69)]" />
      {slide.image ? (
        <Image src={`/${slide.image}`} alt={slide.title} fill className="object-cover opacity-45" priority />
      ) : null}
      <div className="absolute inset-0 bg-[linear-gradient(140deg,rgba(9,20,47,.92),rgba(14,28,58,.74),rgba(18,33,65,.58))]" />
      <div className="relative z-10 flex h-full flex-col justify-center px-8 md:px-12">
        <motion.p variants={item} className="inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/12 px-3 py-1 text-[12px] font-extrabold uppercase tracking-[0.09em] text-[#e2e8f0]">
          <span className="h-2 w-2 rounded-full bg-[#e2e8f0]" />
          {slide.section}
        </motion.p>
        <motion.h2 variants={item} className="mt-5 max-w-5xl text-balance font-heading text-[48px] font-black leading-[1.06] tracking-[-0.02em] text-[#f8fafc]">
          {slide.title}
        </motion.h2>
        <motion.p variants={item} className="mt-3 max-w-4xl text-[24px] leading-[1.2] text-[#dbe7ff]">
          {renderEmphasisText(slide.subtitle, "#93c5fd")}
        </motion.p>
        {!!slide.chips?.length && (
          <motion.div variants={item} className="mt-5 flex flex-wrap gap-2">
            {slide.chips.map((chip) => (
              <span key={chip} className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-sm font-semibold text-[#e6edf9]">
                {chip}
              </span>
            ))}
          </motion.div>
        )}
        {slide.small ? (
          <motion.p variants={item} className="mt-3 text-[17px] text-[#e1eafa]">
            {renderEmphasisText(compactText(slide.small, 18), "#93c5fd")}
          </motion.p>
        ) : null}
        {!!slide.finalCards?.length && (
          <motion.div variants={item} className="mt-4 grid max-w-5xl gap-2 md:grid-cols-2">
            {slide.finalCards.map((card) => (
              <motion.div key={card.title} variants={item} className="rounded-xl border border-[#bfdbfe]/40 bg-[#0b1f44]/45 p-3">
                <p className="text-[17px] font-extrabold text-[#dbeafe]">{card.title}</p>
                <p className="mt-1 text-[14px] leading-[1.25] text-[#e2ebff]">{renderEmphasisText(compactText(card.text, 14), "#93c5fd")}</p>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </motion.section>
  );
}

function QuestionSlide(props: DeckSlideRendererProps) {
  const { slide } = props;
  return (
    <SlideShell {...props}>
      <motion.div variants={item} className="flex h-full min-h-0 items-center justify-center rounded-2xl border border-[#dbe5f3] bg-white p-8 text-center">
        <div>
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-[#2f6cd7] text-white">
            <MessageSquare className="h-10 w-10" />
          </div>
          <h2 className="font-heading text-[52px] font-black text-[#0b1f44]">{slide.title}</h2>
          <p className="mx-auto mt-3 max-w-3xl text-[24px] leading-[1.25] text-[#5c789f]">{renderEmphasisText(slide.subtitle, "#2f6cd7")}</p>
        </div>
      </motion.div>
    </SlideShell>
  );
}

export function DeckSlideRenderer(props: DeckSlideRendererProps) {
  const { slide } = props;

  if (slide.type === "hero") return <HeroSlide slide={slide} />;
  if (slide.type === "final") return <FinalSlide slide={slide} />;
  if (slide.type === "split") return <SplitSlide {...props} />;
  if (slide.type === "triad") return <TriadSlide {...props} />;
  if (slide.type === "quote") return <QuoteSlide {...props} />;
  if (slide.type === "pipeline") return <PipelineSlide {...props} />;
  if (slide.type === "cards") return <CardsSlide {...props} />;
  if (slide.type === "table") return <TableSlide {...props} />;
  if (slide.type === "usecase") return <UseCaseSlide {...props} />;
  if (slide.type === "demo") return <DemoSlide {...props} />;

  return <QuestionSlide {...props} />;
}

