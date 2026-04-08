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
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import type {
  ForceGraphMethods,
  LinkObject as ForceLinkObject,
  NodeObject as ForceNodeObject,
} from "react-force-graph-2d";
import ReactFlow, { Background, type Edge, MarkerType, type Node } from "reactflow";
import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import type { ComponentType, ReactNode } from "react";
import "reactflow/dist/style.css";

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
      initial="hidden"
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
        className="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.09em]"
        style={{ background: t.soft, borderColor: t.border, color: t.accent }}
      >
        <span className="h-2 w-2 rounded-full" style={{ background: t.accent }} />
        {slide.section}
      </div>
      <p className="text-sm font-semibold text-[#6a84a9]">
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
      initial="hidden"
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
        className={`font-heading font-extrabold leading-tight ${compact ? "text-[20px]" : "text-[22px]"}`}
        style={{ color: theme.accent }}
      >
        {title ?? "Clave"}
      </h3>
      <p className={`mt-1.5 leading-[1.3] text-[#1f3a64] ${compact ? "text-[18px]" : "text-[20px]"}`}>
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
            {!wordmark ? <span className="text-[12px] font-semibold leading-none text-[#375a84]">{logo.label}</span> : null}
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
    text: "Paciente con cefalea persistente y signo focal. La respuesta inicial prudente es",
  },
  {
    id: "v3",
    label: "Iteración 3",
    text: "Paciente con cefalea súbita y focalidad neurológica. La respuesta inmediata específica es",
  },
];

const WORD_VECTOR_MAP: Record<string, Partial<PredictionVector>> = {
  cefalea: { urgencia: 0.32, especificidad: 0.24 },
  intensa: { urgencia: 0.68 },
  persistente: { evidencia: 0.33, seguridad: 0.22 },
  subita: { urgencia: 0.84 },
  deficit: { urgencia: 0.58, especificidad: 0.52 },
  signo: { evidencia: 0.28 },
  focal: { especificidad: 0.64 },
  focalidad: { especificidad: 0.74 },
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
    bias: 0.06,
    color: "#d97706",
    vector: { urgencia: 0.93, seguridad: 0.51, evidencia: 0.29, especificidad: 0.42 },
  },
  {
    token: "verificar",
    bias: 0.04,
    color: "#2563eb",
    vector: { urgencia: 0.32, seguridad: 0.64, evidencia: 0.96, especificidad: 0.56 },
  },
  {
    token: "priorizar",
    bias: 0.03,
    color: "#7c3aed",
    vector: { urgencia: 0.74, seguridad: 0.48, evidencia: 0.45, especificidad: 0.81 },
  },
  {
    token: "monitorizar",
    bias: 0.02,
    color: "#0f9f74",
    vector: { urgencia: 0.41, seguridad: 0.82, evidencia: 0.62, especificidad: 0.38 },
  },
];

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
    const logits = PREDICTION_CANDIDATE_TOKENS.map((candidate) => dotPredictionVector(embedding.vector, candidate.vector) + candidate.bias);
    const probabilities = softmax(logits);

    return PREDICTION_CANDIDATE_TOKENS.map((candidate, idx) => ({
      ...candidate,
      probability: probabilities[idx],
      logit: logits[idx],
    })).sort((a, b) => b.probability - a.probability);
  }, [embedding.vector]);

  return (
    <div className="mt-2 rounded-xl border border-[#dbe5f3] bg-[#f8fbff] p-2.5">
      <p className="text-[11px] font-bold uppercase tracking-[0.08em]" style={{ color: accent }}>
        Simulación de predicción de token
      </p>
      <div className="mt-1.5 flex flex-wrap gap-1">
        {PREDICTION_PROMPT_VARIANTS.map((variant) => (
          <button
            key={variant.id}
            type="button"
            onClick={() => setVariantId(variant.id)}
            className={`rounded-md border px-2 py-1 text-[10px] font-semibold transition ${
              variant.id === selectedVariant.id
                ? "border-[#95b9ed] bg-white text-[#19477f]"
                : "border-[#cfddef] bg-[#f2f7ff] text-[#5a7598] hover:bg-[#eaf2ff]"
            }`}
          >
            {variant.label}
          </button>
        ))}
      </div>

      <div className="mt-2 rounded-lg border border-[#d5e3f6] bg-[#0f284e] px-2 py-1.5 font-mono text-[11px] leading-[1.35] text-[#8ec5ff]">
        prompt&gt; {selectedVariant.text}
      </div>

      <div className="mt-2 grid gap-2 md:grid-cols-2">
        <div className="rounded-lg border border-[#dbe5f3] bg-white p-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#56739a]">Pesos del vector del prompt</p>
          <div className="mt-1.5 space-y-1.5">
            {PREDICTION_VECTOR_KEYS.map((entry) => {
              const value = embedding.vector[entry.key];
              return (
                <div key={entry.key}>
                  <div className="mb-0.5 flex items-center justify-between text-[10px] text-[#4f6d95]">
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
              <span key={token.token} className="rounded-full border border-[#d7e3f4] bg-[#f8fbff] px-1.5 py-0.5 text-[10px] text-[#47658b]">
                {token.token}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-lg border border-[#dbe5f3] bg-white p-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#56739a]">Probabilidad de siguiente palabra</p>
          <div className="mt-1.5 space-y-1.5">
            {rankedCandidates.map((candidate) => (
              <div key={candidate.token}>
                <div className="mb-0.5 flex items-center justify-between text-[10px]">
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
          <p className="mt-1.5 text-[10px] text-[#5a7598]">
            El modelo elige el token con mayor probabilidad condicional, no con “entendimiento humano”.
          </p>
        </div>
      </div>
    </div>
  );
}

function LlmFlowDiagram({ accent }: { accent: string }) {
  const nodes = [
    { label: "Input clínico", hint: "motivo + objetivo", icon: FileText },
    { label: "Contexto", hint: "guía / paper", icon: BookOpen },
    { label: "Modelo", hint: "predicción textual", icon: Brain },
    { label: "Output", hint: "borrador verificable", icon: CheckCircle2 },
  ];

  return (
    <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-3">
      <p className="text-sm font-bold uppercase tracking-[0.08em]" style={{ color: accent }}>
        Esquema dinámico
      </p>
      <div className="mt-2 grid gap-2 md:grid-cols-4">
        {nodes.map((node, idx) => (
          <Fragment key={`${node.label}-${idx}`}>
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08, duration: 0.24 }}
              className="rounded-lg border border-[#dbe5f3] bg-[#f8fbff] p-2"
            >
              <node.icon className="h-4 w-4" style={{ color: accent }} />
              <p className="mt-1 text-[13px] font-extrabold text-[#0f284e]">{node.label}</p>
              <p className="text-[12px] text-[#5b7292]">{node.hint}</p>
            </motion.div>
          </Fragment>
        ))}
      </div>
      <TokenPredictionDemo accent={accent} />
      <p className="mt-2 text-[12px] text-[#5b7292]">Fluidez no es veracidad: el control está en el contexto + verificación.</p>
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
            <span className="text-[12px] font-semibold text-[#1f3a64]">{layer.label}</span>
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
      <p className="text-sm font-bold uppercase tracking-[0.08em]" style={{ color: accent }}>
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
            className="rounded-lg border p-2 text-center text-xs font-semibold text-[#1f3a64]"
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
      <p className="text-xs font-bold uppercase tracking-[0.08em]" style={{ color: accent }}>
        Estado global del dashboard
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <span className="rounded-full border border-[#d5e3f6] bg-[#f7fbff] px-2.5 py-1 text-[11px] font-semibold text-[#32547c]">
          Tarea: {selection.task}
        </span>
        <span className="rounded-full border border-[#d5e3f6] bg-[#f7fbff] px-2.5 py-1 text-[11px] font-semibold text-[#32547c]">
          Prioridad: {selection.priority}
        </span>
        <span className="rounded-full border border-[#d5e3f6] bg-[#f7fbff] px-2.5 py-1 text-[11px] font-semibold text-[#32547c]">
          Contexto: {selection.context}
        </span>
      </div>
      <div className="mt-2 rounded-lg border border-[#dce7f5] bg-[#f8fbff] px-2.5 py-2">
        <p className="text-[13px] font-extrabold" style={{ color: accent }}>
          Recomendación viva: {recommendation.model}
        </p>
        <p className="mt-1 text-[12px] leading-[1.3] text-[#395b83]">{recommendation.action}</p>
        <p className="mt-1 text-[12px] leading-[1.3] text-[#6d6080]">{recommendation.warning}</p>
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
  bar: number;
}> = [
  {
    id: "plausible",
    label: "Plausible",
    explanation: "Suena coherente con el lenguaje, pero no garantiza evidencia.",
    freqHint: "Puede aparecer con mucha fluidez.",
    bar: 82,
  },
  {
    id: "probable",
    label: "Probable",
    explanation: "Tiene respaldo en contexto, datos y frecuencia esperada.",
    freqHint: "Es lo que guía decisiones clínicas.",
    bar: 57,
  },
  {
    id: "contingente",
    label: "Contingente",
    explanation: "Es físicamente posible, pero prácticamente no ocurre.",
    freqHint: "Ejemplo: vaso roto que se recompone solo.",
    bar: 3,
  },
];

function EpistemicProbabilityDemo({ accent }: { accent: string }) {
  const [mode, setMode] = useState<EpistemicMode>("plausible");
  const selected = EPISTEMIC_MODE_CONFIG.find((entry) => entry.id === mode) ?? EPISTEMIC_MODE_CONFIG[0];

  return (
    <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-3">
      <p className="text-xs font-bold uppercase tracking-[0.08em]" style={{ color: accent }}>
        ¿Sirve decir “no alucines”?
      </p>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {EPISTEMIC_MODE_CONFIG.map((entry) => (
          <button
            key={entry.id}
            type="button"
            onClick={() => setMode(entry.id)}
            className={`rounded-md border px-2 py-1 text-[10px] font-semibold transition ${
              entry.id === mode
                ? "border-[#93b8eb] bg-[#eef5ff] text-[#1d4d89]"
                : "border-[#d6e2f2] bg-[#f8fbff] text-[#5d7698] hover:bg-[#eff5ff]"
            }`}
          >
            {entry.label}
          </button>
        ))}
      </div>

      <div className="mt-2 rounded-lg border border-[#d9e5f4] bg-[#f8fbff] p-2">
        <div className="flex items-center justify-between text-[11px]">
          <p className="font-extrabold text-[#1f3a64]">{selected.label}</p>
          <span className="font-semibold text-[#5b7292]">{selected.freqHint}</span>
        </div>
        <p className="mt-1 text-[11px] leading-[1.35] text-[#46648a]">{selected.explanation}</p>
        <div className="mt-1.5 h-1.5 rounded-full bg-[#e2ebf8]">
          <motion.div
            className="h-full rounded-full"
            style={{ background: accent }}
            initial={{ width: 0 }}
            animate={{ width: `${selected.bar}%` }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          />
        </div>
      </div>

      <div className="mt-2 rounded-lg border border-[#d6e2f2] bg-[#0f284e] px-2.5 py-2 font-mono text-[10px] leading-[1.35] text-[#9ad1ff]">
        Ejemplo contingente: P(vaso roto se recompone solo) ≈ 10^(-10^100)
        <br />
        Es posible en física estadística, pero no operativamente útil.
      </div>

      <p className="mt-2 text-[11px] leading-[1.35] text-[#5b7292]">
        Aplicación a esta exposición: con IA clínica no basta lo plausible. Necesitamos salidas probables, verificables
        y con trazabilidad de evidencia.
      </p>
    </motion.div>
  );
}

function SplitSupplement({ slide, accent }: { slide: DeckSlide; accent: string }) {
  const normalizedTitle = normalizeTextForMatch(slide.title);

  if (slide.id === "s08" || normalizedTitle.includes("modelo de lenguaje")) return <LlmFlowDiagram accent={accent} />;
  if (slide.id === "s30" || normalizedTitle.includes("ingenieria de contexto")) return <ContextEngineeringDiagram accent={accent} />;
  if (slide.id === "s35" || slide.id === "s09" || normalizedTitle.includes("alucinacion y falsa seguridad")) {
    return <EpistemicProbabilityDemo accent={accent} />;
  }
  if (slide.id === "s10" || slide.id === "s30b" || slide.id === "s41") return <LiveRecommendationPanel accent={accent} />;
  return null;
}

function MiniFlowDiagram({ bullets, accent }: { bullets?: string[]; accent: string }) {
  const labels = useMemo(() => {
    const raw = (bullets ?? []).slice(0, 3).map((entry) => compactText(entry, 8));
    if (!raw.length) return [] as string[];
    return raw.length >= 2 ? raw : [raw[0], "Resultado verificable"];
  }, [bullets]);

  const flowNodes = useMemo<Node[]>(
    () =>
      labels.map((label, idx) => ({
        id: `n-${idx}`,
        position: { x: idx * 248, y: idx % 2 === 0 ? 56 : 142 },
        style: {
          width: 216,
          borderRadius: 14,
          border: `1px solid ${idx === 0 ? "#9dc0ee" : "#cfe0f4"}`,
          background: idx === labels.length - 1 ? "#eef5ff" : "#ffffff",
          boxShadow: "0 2px 8px rgba(15,23,42,0.05)",
          fontSize: "14px",
          fontWeight: 700,
          color: "#1f3a64",
          padding: "10px 12px",
          lineHeight: 1.25,
        },
        data: { label },
      })),
    [labels],
  );

  const flowEdges = useMemo<Edge[]>(
    () =>
      labels.slice(0, -1).map((_, idx) => ({
        id: `e-${idx}`,
        source: `n-${idx}`,
        target: `n-${idx + 1}`,
        animated: true,
        markerEnd: { type: MarkerType.ArrowClosed, color: accent },
        style: { stroke: accent, strokeWidth: 2.1 },
      })),
    [accent, labels],
  );

  if (!labels.length) return null;

  return (
    <motion.div variants={item} className="flex min-h-0 flex-1 flex-col rounded-xl border border-[#dbe5f3] bg-white p-3">
      <p className="text-xs font-bold uppercase tracking-[0.08em]" style={{ color: accent }}>
        Esquema operativo
      </p>
      <div className="mt-2 min-h-0 flex-1 overflow-hidden rounded-lg border border-[#dbe5f3] bg-[linear-gradient(180deg,#fbfdff,#f3f8ff)]">
        <ReactFlow
          nodes={flowNodes}
          edges={flowEdges}
          fitView
          nodesDraggable={false}
          nodesConnectable={false}
          elementsSelectable={false}
          zoomOnScroll={false}
          panOnDrag={false}
          zoomOnPinch={false}
          zoomOnDoubleClick={false}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#dde8f7" gap={22} size={1.1} />
        </ReactFlow>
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
        <span className="rounded-full border border-[#d2e0f4] bg-[#f8fbff] px-2 py-1 text-[11px] font-semibold text-[#5b7292]">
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
          <p className="text-xs font-bold uppercase tracking-[0.08em]" style={{ color: accent }}>
            Progreso narrativo
          </p>
          <span className="text-xs font-semibold text-[#5b7292]">{Math.round(progress)}%</span>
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
                <p className={`text-[10px] font-bold ${isActive ? "text-[#1e4f9a]" : "text-[#6f87a7]"}`}>{stage.neuro}</p>
                <p className={`mt-0.5 text-[10px] ${isActive ? "text-[#274267]" : "text-[#7c95b4]"}`}>{stage.ai}</p>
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
        <span className="rounded-full border border-[#d2e0f4] bg-[#f8fbff] px-2 py-1 text-[11px] font-semibold text-[#5b7292]">
          react-force-graph · layout dinámico
        </span>
      </div>

      <div className="mt-2 grid gap-2 md:grid-cols-3">
        <label className="text-xs font-semibold text-[#4d678a]">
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
        <label className="text-xs font-semibold text-[#4d678a]">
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
        <label className="text-xs font-semibold text-[#4d678a]">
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
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#4b6e9b]">Salida dominante</p>
          <p className="mt-1 text-[14px] font-extrabold text-[#0f284e]">
            {activationResult.strongestOutput} ({activationResult.strongestScore}%)
          </p>
        </div>
        <div className="rounded-lg border border-[#dbe5f3] bg-[#f8fbff] p-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#4b6e9b]">Nodos activos</p>
          <p className="mt-1 text-[14px] font-extrabold text-[#0f284e]">{activationResult.activeNodes}</p>
        </div>
        <div className="rounded-lg border border-[#dbe5f3] bg-[#f8fbff] p-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#4b6e9b]">Conexiones activas</p>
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
        <span className="text-xs font-semibold text-[#5b7292]">React recalcula en tiempo real</span>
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
              <span className="ml-2 text-xs">{isActive ? "Sí" : "No"}</span>
            </button>
          );
        })}
      </div>

      <div className={`mt-3 rounded-lg border px-3 py-2 text-sm font-semibold ${priority.tone}`}>
        Resultado dinámico: {priority.label} ({positiveCount}/4 flags)
      </div>
      <p className="mt-2 text-xs text-[#5b7292]">Ventaja frente a slide estática: la priorización cambia al modificar inputs.</p>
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
        <span className="text-xs font-semibold text-[#5b7292]">PowerPoint no lo hace así en vivo</span>
      </div>

      <div className="mt-3 grid gap-2 md:grid-cols-3">
        <label className="text-xs font-semibold text-[#4d678a]">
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
        <label className="text-xs font-semibold text-[#4d678a]">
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
        <label className="text-xs font-semibold text-[#4d678a]">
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
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#2f6cd7] text-xs font-bold text-white">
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
                  <p className="text-[11px] text-[#5b7292]">{model.company}</p>
                </div>
              </div>
              <span className="rounded-md bg-[#e8effc] px-2 py-0.5 text-[10px] font-bold text-[#2f6cd7]">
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
                    <div className="mb-1 flex items-center justify-between text-[10px] font-semibold text-[#48658d]">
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

      <p className="mt-2 text-xs text-[#5b7292]">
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
        <span className="rounded-md bg-[#edf4ff] px-2 py-1 text-[11px] font-semibold text-[#2f6cd7]">
          Capa activa: {preset.layerLabels[activeLayer] ?? "Output"}
        </span>
      </div>

      <div className="mb-2 flex flex-wrap gap-1.5">
        {NEURAL_PRESETS.map((candidate) => (
          <button
            key={candidate.id}
            type="button"
            onClick={() => setMode(candidate.id)}
            className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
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
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#4b6e9b]">Lectura rápida</p>
          <p className="mt-1 text-[12px] leading-[1.32] text-[#2d4d74]">{preset.summary}</p>
        </div>
        <div className="rounded-lg border border-[#dbe5f3] bg-[#f8fbff] px-3 py-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#4b6e9b]">Interacción</p>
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
        <span className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${allCorrect ? "bg-[#ebf8f1] text-[#166534]" : "bg-[#f5f8ff] text-[#315a94]"}`}>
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
              <p className="text-[10px] font-bold text-[#5f7b9d]">Objetivo {idx + 1}</p>
              <p className="text-[11px] font-semibold" style={{ color: block.color }}>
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
                      <span className="rounded-full border border-[#d4e2f5] bg-[#f8fbff] px-2 py-0.5 text-[10px] font-bold text-[#476890]">
                        {idx + 1}
                      </span>
                      <span className="rounded-full px-1.5 py-0.5 text-[9px] font-bold text-white" style={{ background: block.color }}>
                        {block.short}
                      </span>
                    </div>
                    <p className="text-[14px] font-extrabold leading-tight text-[#12305f]">{block.title}</p>
                    <p className="mt-1 text-[12px] leading-[1.3] text-[#5b7292]">{block.detail}</p>
                    <div className="mt-auto flex justify-end">
                      <span className="rounded-full border border-[#bfd0e6] bg-white px-2 py-0.5 text-[10px] font-semibold text-[#53759f]">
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
          <span className="rounded-full border border-[#d5e3f6] bg-[#f8fbff] px-2.5 py-1 text-[11px] font-semibold text-[#4f6d95]">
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
        <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${active ? "bg-white text-[#1f3a64]" : "bg-[#f1f5fb] text-[#5a7598]"}`}>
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
              <p className="text-[10px] leading-tight text-[#5f7b9d]">{node.hint}</p>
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
            className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition ${
              mode === "local" ? "border-[#95b9ed] bg-[#eef5ff] text-[#1d4d89]" : "border-[#d6e2f2] bg-white text-[#5d7698]"
            }`}
          >
            Modo local
          </button>
          <button
            type="button"
            onClick={() => setMode("api")}
            className={`rounded-md border px-2.5 py-1 text-[11px] font-semibold transition ${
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
                  <div className="mb-0.5 flex items-center justify-between text-[11px] text-[#48658d]">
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
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[#93c5fd]">{title}</span>
      </div>
      <div className="px-3 py-2.5">
        <p className="mb-1 font-mono text-[11px] text-[#7dd3fc]">prompt://neurologia/{isPro ? "pro" : "simple"}</p>
        <p className="font-mono text-[13px] leading-[1.45] text-[#dbeafe] break-words">{content}</p>
      </div>
    </motion.div>
  );
}

function HeroSlide({ slide }: { slide: DeckSlide }) {
  return (
    <motion.section
      variants={container}
      initial="hidden"
      animate="show"
      className="relative h-full overflow-hidden rounded-[22px] border border-[#d2dbe8] shadow-[0_14px_34px_rgba(15,23,42,0.16)]"
    >
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#0b1f44,#1f3c78_55%,#243b69)]" />
      {slide.image ? (
        <Image src={`/${slide.image}`} alt={slide.title} fill className="object-cover opacity-50" priority />
      ) : null}
      <div className="absolute inset-0 bg-[linear-gradient(140deg,rgba(9,20,47,.92),rgba(14,28,58,.74),rgba(18,33,65,.58))]" />
      <div className="relative z-10 flex h-full flex-col justify-center px-8 md:px-12">
        <motion.p variants={item} className="inline-flex w-fit items-center gap-2 rounded-full border border-[#93c5fd] bg-[#dbeafe]/20 px-3 py-1 text-xs font-extrabold uppercase tracking-[0.09em] text-[#e2e8f0]">
          <span className="h-2 w-2 rounded-full bg-[#60a5fa]" />
          {slide.section}
        </motion.p>
        <motion.h1 variants={item} className="mt-5 max-w-5xl text-balance font-heading text-[48px] font-black leading-[1.06] tracking-[-0.02em] text-[#f8fafc]">
          {slide.title}
        </motion.h1>
        <motion.p variants={item} className="mt-3 max-w-4xl text-[25px] leading-[1.2] text-[#dbe7ff]">
          {renderEmphasisText(slide.subtitle, "#93c5fd")}
        </motion.p>
        {!!slide.chips?.length && (
          <motion.div variants={item} className="mt-4 flex flex-wrap gap-2">
            {slide.chips.map((chip) => (
              <span key={chip} className="rounded-full border border-white/25 bg-white/10 px-3 py-1 text-sm font-semibold text-[#e6edf9]">
                {chip}
              </span>
            ))}
          </motion.div>
        )}
        {slide.author ? (
          <motion.p variants={item} className="mt-4 text-[22px] font-bold text-[#e7efff]">
            {slide.author}
          </motion.p>
        ) : null}
      </div>
    </motion.section>
  );
}

function SplitSlide(props: DeckSlideRendererProps) {
  const { slide, buildStep } = props;
  const t = THEMES[slide.theme];
  const compact = isDenseSlide(slide);
  const revealRight = buildStep >= 1;
  const supportItems = slide.support?.slice(0, 2) ?? [];
  const normalizedTitle = normalizeTextForMatch(slide.title);
  const isEpistemicSlide = normalizedTitle.includes("alucinacion y falsa seguridad");
  const splitIsTight = compact || isEpistemicSlide || (revealRight && (slide.bullets?.length ?? 0) >= 4);
  const showSupport = supportItems.length > 0 && !splitIsTight;
  const showCompactSupport = supportItems.length > 0 && splitIsTight;
  const expandBulletPanel = !showSupport;
  const leftSpan = revealRight ? (splitIsTight ? "md:col-span-6" : "md:col-span-7") : "md:col-span-12";
  const rightSpan = splitIsTight ? "md:col-span-6" : "md:col-span-5";
  const supplement = SplitSupplement({ slide, accent: t.accent });
  const fallbackDiagram = supplement ?? <MiniFlowDiagram bullets={slide.bullets} accent={t.accent} />;
  const bullets = compactList(slide.bullets, 4, compact ? 12 : revealRight ? 14 : 18);
  return (
    <SlideShell {...props}>
      <div className="flex h-full min-h-0 flex-col">
        <Title title={slide.title} subtitle={slide.subtitle} compact={compact} />
        <LogoStrip logos={slide.logos} />
        <motion.div variants={item} className="grid min-h-0 flex-1 gap-3 md:grid-cols-12">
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
                        <p className="text-[14px] font-bold leading-tight" style={{ color: t.accent }}>
                          {s.title}
                        </p>
                        <p className="mt-0.5 text-[12px] leading-[1.25] text-[#315379]">
                          {renderEmphasisText(compactText(s.text, 10), t.accent)}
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
                    className="rounded-xl border border-[#dce6f5] bg-white p-2.5 shadow-[0_4px_10px_rgba(15,23,42,0.05)]"
                    style={{ boxShadow: `inset 4px 0 0 0 ${t.accent}` }}
                  >
                    <p className="text-[16px] font-extrabold" style={{ color: t.accent }}>
                      {s.title}
                    </p>
                    <p className="mt-0.5 text-[13px] leading-[1.2] text-[#1f3a64]">{renderEmphasisText(compactText(s.text, 11), t.accent)}</p>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
          <StepReveal show={revealRight} className={`min-h-0 min-w-0 ${rightSpan}`}>
            <div className="flex h-full min-h-0 flex-col gap-2">
              <SidePanel title={slide.panelTitle} text={compactText(slide.panelText, compact ? 14 : 18)} theme={t} compact={compact} />
              <div className="min-h-0 flex-1">{fallbackDiagram}</div>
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
  return (
    <SlideShell {...props}>
      <Title title={slide.title} subtitle={slide.subtitle} compact={compact} />
      <div className="flex h-full min-h-0 flex-col gap-3">
        <motion.div variants={item} className="grid gap-3 md:grid-cols-3 md:items-start">
          {(slide.items ?? []).map((it) => (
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
        <div className="grid flex-1 gap-3 md:grid-cols-7">
          {slide.insight ? (
            <motion.div variants={item} className="rounded-xl border border-[#dbe5f2] bg-white p-4 text-[19px] leading-[1.35] text-[#2b4b75] md:col-span-3">
              <span className="font-extrabold text-[#2f6cd7]">Insight: </span>
              {renderEmphasisText(compactText(slide.insight, 26), "#2f6cd7")}
            </motion.div>
          ) : null}
          <motion.div variants={item} className={`${slide.insight ? "md:col-span-4" : "md:col-span-7"} rounded-xl border border-[#dbe5f2] bg-white p-4`}>
            <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#2f6cd7]">Esquema de impacto</p>
            <div className="mt-3 grid gap-2 md:grid-cols-3">
              {(slide.items ?? []).map((it, idx) => (
                <div key={`impact-${it.n}-${idx}`} className="rounded-lg border border-[#dde8f6] bg-[#f8fbff] px-3 py-2">
                  <p className="text-[12px] font-bold" style={{ color: it.c }}>
                    Pilar {it.n}
                  </p>
                  <p className="mt-1 text-[13px] font-semibold text-[#22456f]">{compactText(it.t, 4)}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-[#dce7f6]">
              <motion.div
                className="h-full rounded-full bg-[linear-gradient(90deg,#2f6cd7,#0f9f74,#f59e0b)]"
                initial={{ width: "8%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 1.2, ease: "easeOut" }}
              />
            </div>
          </motion.div>
        </div>
      </div>
    </SlideShell>
  );
}

function QuoteSlide(props: DeckSlideRendererProps) {
  const { slide } = props;
  const t = THEMES[slide.theme];
  const compact = isDenseSlide(slide);
  return (
    <SlideShell {...props}>
      <div className="flex h-full min-h-0 items-center">
        <motion.div variants={item} className="w-full rounded-2xl border border-[#dfe7f3] bg-white p-10 shadow-[0_6px_18px_rgba(15,23,42,0.07)]">
          <p className="text-6xl leading-none" style={{ color: t.accent }}>
            &ldquo;
          </p>
          <h2 className={`mt-2 text-balance font-heading font-black leading-[1.08] tracking-[-0.02em] text-[#0b1f44] ${compact ? "text-[56px]" : "text-[64px]"}`}>
            {slide.title}
          </h2>
          <p className="mt-3 text-[34px] leading-[1.25] text-[#4f6d95]">{renderEmphasisText(compactText(slide.subtitle, 18), t.accent)}</p>
          {slide.caption ? <p className="mt-4 text-[24px] text-[#6e86aa]">{renderEmphasisText(compactText(slide.caption, 18), t.accent)}</p> : null}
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
  const qualityMetrics = [
    { label: "Trazabilidad", value: 92, tone: "#2f6cd7" },
    { label: "Seguridad", value: 88, tone: "#0f9f74" },
    { label: "Aplicabilidad", value: 84, tone: "#7c3aed" },
  ];

  return (
    <SlideShell {...props}>
      <div className="flex h-full min-h-0 flex-col">
        <Title title={slide.title} subtitle={slide.subtitle} compact />

        <motion.div variants={item} className="grid min-h-0 flex-1 gap-3 md:grid-cols-12">
          <motion.div
            variants={item}
            className="relative min-h-0 rounded-2xl border border-[#dbe5f3] bg-white p-3 shadow-[0_8px_18px_rgba(15,23,42,0.06)] md:col-span-8"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-[16px] font-extrabold" style={{ color: t.accent }}>
                Pipeline operativo en 6 fases
              </p>
              <span className="rounded-full border border-[#d6e2f2] bg-[#f8fbff] px-2.5 py-1 text-[11px] font-semibold text-[#55739a]">
                Del brief al producto verificable
              </span>
            </div>

            <div className="pointer-events-none absolute left-8 right-8 top-[72px] hidden h-[2px] rounded-full bg-[#dbe6f6] md:block" />
            <motion.div
              className="pointer-events-none absolute left-8 top-[72px] hidden h-[2px] rounded-full md:block"
              style={{ background: `linear-gradient(90deg, ${t.accent}, #7aaaf0)` }}
              initial={{ width: 0, opacity: 0.7 }}
              animate={{ width: "calc(100% - 64px)", opacity: 1 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            />

            <div className="grid min-h-0 grid-cols-2 gap-2.5 md:grid-cols-3">
              {steps.map((step, idx) => {
                const tone = stepTones[idx % stepTones.length];
                return (
                  <motion.div
                    key={`${step.t}-${idx}`}
                    variants={item}
                    className="rounded-xl border border-[#dbe5f3] bg-[linear-gradient(180deg,#ffffff,#f7fbff)] p-2.5"
                    style={{ boxShadow: `inset 0 3px 0 0 ${tone}` }}
                  >
                    <div className="mb-1.5 flex items-center justify-between">
                      <span
                        className="flex h-7 w-7 items-center justify-center rounded-full border text-[15px] font-extrabold"
                        style={{ borderColor: `${tone}88`, background: `${tone}1A`, color: tone }}
                      >
                        {idx + 1}
                      </span>
                      <ArrowRight className="h-4 w-4 text-[#88a3c9]" />
                    </div>
                    <p className="text-[17px] font-extrabold leading-tight text-[#0f2b54]">{step.t}</p>
                    <p className="mt-1 text-[15px] leading-[1.24] text-[#57739a]">{renderEmphasisText(compactText(step.s, 6), tone)}</p>
                  </motion.div>
                );
              })}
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
              <p className="text-[14px] font-extrabold uppercase tracking-[0.08em]" style={{ color: t.accent }}>
                Controles críticos
              </p>
              <div className="mt-2 space-y-2">
                {controlItems.map((control) => (
                  <div key={control.label} className="rounded-lg border border-[#dbe5f3] bg-[#f8fbff] p-2">
                    <div className="flex items-center gap-2">
                      <control.icon className="h-4 w-4" style={{ color: control.tone }} />
                      <p className="text-[15px] font-extrabold" style={{ color: control.tone }}>
                        {control.label}
                      </p>
                    </div>
                    <p className="mt-0.5 text-[14px] leading-[1.25] text-[#4f6d95]">{control.detail}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-[#f8fbff] p-2.5">
              <p className="text-[13px] font-extrabold text-[#2f6cd7]">Indicador de calidad operacional</p>
              <div className="mt-1.5 space-y-1.5">
                {qualityMetrics.map((metric) => (
                  <div key={metric.label}>
                    <div className="mb-0.5 flex items-center justify-between text-[12px] text-[#4f6d95]">
                      <span>{metric.label}</span>
                      <span>{metric.value}%</span>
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
  const steps = slide.steps ?? [];
  const hasSecondaryReveal = slide.id === "s31";
  const showSecondary = !hasSecondaryReveal || buildStep >= 1;

  if (isQualityWorkflowSlide) {
    return <WorkflowQualityChainSlide {...props} />;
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
          </div>
        </StepReveal>
      </div>
    </SlideShell>
  );
}

function CardsSlide(props: DeckSlideRendererProps) {
  const { slide } = props;
  const compact = isDenseSlide(slide);
  const cards = slide.cards6?.length ? slide.cards6 : slide.cards ?? [];
  const gridClass = cards.length > 4 ? "md:grid-cols-3" : "md:grid-cols-2";
  return (
    <SlideShell {...props}>
      <div className="flex h-full min-h-0 flex-col">
        <Title title={slide.title} subtitle={slide.subtitle} compact={compact} />
        <LogoStrip logos={slide.logos} />
        <motion.div variants={item} className={`grid min-h-0 flex-1 auto-rows-fr gap-3 ${gridClass}`}>
          {cards.map((card) => (
            <motion.div key={`${card.title}-${card.text}`} variants={item} className="rounded-2xl border border-[#dbe5f3] bg-white p-4 shadow-[0_6px_16px_rgba(15,23,42,0.06)]">
              <div
                className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl border text-[21px]"
                style={{ background: `${card.color}1A`, borderColor: `${card.color}88`, color: card.color }}
              >
                {card.icon}
              </div>
              <h4 className="text-[26px] font-extrabold leading-tight text-[#0b1f44]">{card.title}</h4>
              <p className="mt-2 text-[20px] leading-[1.3] text-[#34557f]">{renderEmphasisText(compactText(card.text, compact ? 16 : 20), card.color ?? "#2f6cd7")}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </SlideShell>
  );
}

function TableSlide(props: DeckSlideRendererProps) {
  const { slide, buildStep } = props;
  const t = THEMES[slide.theme];
  const dense = (slide.rows?.length ?? 0) > 4 || isDenseSlide(slide);
  const revealRight = buildStep >= 1;
  return (
    <SlideShell {...props}>
      <div className="flex h-full min-h-0 flex-col">
        <Title title={slide.title} subtitle={slide.subtitle} compact={dense} />
        <LogoStrip logos={slide.logos} />
        <motion.div variants={item} className="grid min-h-0 flex-1 gap-3 md:grid-cols-5">
          <motion.div
            variants={item}
            className={`overflow-hidden rounded-xl border border-[#dbe5f3] bg-white ${revealRight ? "md:col-span-3" : "md:col-span-5"}`}
          >
            <table className="w-full border-collapse text-left">
              <thead>
                <tr style={{ background: t.soft }}>
                  {(slide.headers ?? []).map((h) => (
                    <th key={h} className={`font-extrabold ${dense ? "px-2 py-2 text-[18px]" : "px-3 py-2 text-[20px]"}`} style={{ color: t.accent }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(slide.rows ?? []).map((r, idx) => (
                  <tr key={`${r.join("-")}-${idx}`} className="border-t border-[#e3ebf6]">
                    {r.map((cell, cellIdx) => (
                      <td key={`${cell}-${cellIdx}`} className={`${dense ? "px-2 py-2 text-[18px] leading-[1.3]" : "px-3 py-2 text-[19px] leading-[1.34]"} text-[#1d3a63]`}>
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
          <div className="space-y-2 min-w-0">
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
  const hasInteractiveTable = slide.id === "s36";
  const hasModelComparator = slide.id === "s04d2";
  const hasNeural3D = slide.id === "s08b";
  const hasTransformerDrag = slide.id === "s08c";
  const hasScrollytellingIntro = slide.id === "s01b";
  const hasActivationGraph = slide.id === "s08d";
  const hasPromptEvolution = normalizedTitle.includes("control epistemologico");
  const hasMiniAgentArchitect =
    (normalizedTitle.includes("mini agente") && normalizedTitle.includes("arquitect")) ||
    (normalizedSection.includes("demo 3") && normalizedTitle.includes("arquitect"));
  const showInteractiveTable = !hasInteractiveTable || buildStep >= 1;

  if (hasNeural3D) {
    return (
      <SlideShell {...props}>
        <div className="flex h-full min-h-0 flex-col">
          <Title title={slide.title} subtitle={slide.subtitle} compact={compact} />
          <div className="min-h-0 flex-1">
            <NeuralNetwork3DDemo accent={t.accent} buildStep={buildStep} />
          </div>
        </div>
      </SlideShell>
    );
  }

  if (hasTransformerDrag) {
    return (
      <SlideShell {...props}>
        <div className="flex h-full min-h-0 flex-col">
          <Title title={slide.title} subtitle={slide.subtitle} compact={compact} />
          <div className="min-h-0 flex-1">
            <TransformerDragDemo accent={t.accent} />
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
        {hasScrollytellingIntro ? (
          <div className="mt-2 min-h-0 flex-1">
            <VisualScrollytellingDemo accent={t.accent} />
          </div>
        ) : null}
        {hasActivationGraph ? (
          <div className="mt-2 min-h-0 flex-1">
            <ActivationGraphDemo accent={t.accent} />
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
      initial="hidden"
      animate="show"
      className="relative h-full overflow-hidden rounded-[22px] border border-[#d2dbe8] shadow-[0_14px_34px_rgba(15,23,42,0.16)]"
    >
      <div className="absolute inset-0 bg-[linear-gradient(135deg,#0b1f44,#1f3c78_55%,#243b69)]" />
      {slide.image ? (
        <Image src={`/${slide.image}`} alt={slide.title} fill className="object-cover opacity-45" priority />
      ) : null}
      <div className="absolute inset-0 bg-[linear-gradient(140deg,rgba(9,20,47,.92),rgba(14,28,58,.74),rgba(18,33,65,.58))]" />
      <div className="relative z-10 flex h-full flex-col justify-center px-8 md:px-12">
        <motion.p variants={item} className="inline-flex w-fit items-center gap-2 rounded-full border border-white/25 bg-white/12 px-3 py-1 text-xs font-extrabold uppercase tracking-[0.09em] text-[#e2e8f0]">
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
