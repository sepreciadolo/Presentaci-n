"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  Brain,
  Check,
  CheckCircle2,
  ClipboardList,
  FileText,
  MessageSquare,
  ShieldAlert,
  Target,
  Users,
} from "lucide-react";
import Image from "next/image";
import { Fragment, useState } from "react";
import type { ReactNode } from "react";

import { THEMES } from "@/components/presentation/deck/theme";
import type { DeckSlide } from "@/components/presentation/deck/types";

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
    <motion.div variants={item} className="mb-3 flex items-center justify-between">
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
      <div className="relative h-full p-5 md:p-8">
        <TopBar slide={slide} index={index} total={total} />
        {children}
      </div>
    </motion.section>
  );
}

function Title({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <>
      <motion.h2
        variants={item}
        className="text-balance font-heading text-[40px] font-black leading-[1.08] tracking-[-0.015em] text-[#0b1f44] md:text-[48px]"
      >
        {title}
      </motion.h2>
      {subtitle ? (
        <motion.p variants={item} className="mb-3 mt-1 text-[24px] leading-[1.2] text-[#5c789f] md:text-[30px]">
          {subtitle}
        </motion.p>
      ) : null}
    </>
  );
}

function BulletList({ bullets, accent }: { bullets?: string[]; accent: string }) {
  return (
    <motion.ul variants={container} className="space-y-2">
      {(bullets ?? []).map((b) => (
        <motion.li key={b} variants={item} className="flex items-start gap-3">
          <span
            className="mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-white"
            style={{ background: accent }}
          >
            <Check className="h-4 w-4" />
          </span>
          <p className="text-[21px] leading-[1.35] text-[#0f284e] md:text-[25px]">{b}</p>
        </motion.li>
      ))}
    </motion.ul>
  );
}

function SidePanel({
  title,
  text,
  theme,
}: {
  title?: string;
  text?: string;
  theme: (typeof THEMES)[keyof typeof THEMES];
}) {
  return (
    <motion.div
      variants={item}
      className="rounded-[14px] border p-4"
      style={{
        background: theme.panel,
        borderColor: theme.border,
        boxShadow: `inset 4px 0 0 0 ${theme.accent}`,
      }}
    >
      <h3 className="font-heading text-[28px] font-extrabold leading-tight" style={{ color: theme.accent }}>
        {title ?? "Clave"}
      </h3>
      <p className="mt-2 text-[22px] leading-[1.35] text-[#1f3a64]">{text}</p>
    </motion.div>
  );
}

function LogoStrip({ logos }: { logos?: DeckSlide["logos"] }) {
  if (!logos?.length) return null;

  return (
    <motion.div variants={item} className="mb-3 flex flex-wrap items-center gap-2">
      {logos.map((logo) => (
        <span
          key={`${logo.src}-${logo.label}`}
          className="inline-flex items-center gap-2 rounded-lg border border-[#d6e2f2] bg-white px-2.5 py-1"
        >
          <Image
            src={`/assets/logos/${logo.src}`}
            alt={logo.label}
            width={18}
            height={18}
            className="h-[18px] w-auto object-contain"
          />
          <span className="text-xs font-semibold text-[#375a84]">{logo.label}</span>
        </span>
      ))}
    </motion.div>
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
      <div className="mt-2 flex items-center gap-1 overflow-x-auto pb-1">
        {nodes.map((node, idx) => (
          <Fragment key={node.label}>
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.08, duration: 0.24 }}
              className="min-w-[132px] rounded-lg border border-[#dbe5f3] bg-[#f8fbff] p-2"
            >
              <node.icon className="h-4 w-4" style={{ color: accent }} />
              <p className="mt-1 text-xs font-extrabold text-[#0f284e]">{node.label}</p>
              <p className="text-[11px] text-[#5b7292]">{node.hint}</p>
            </motion.div>
            {idx < nodes.length - 1 ? <ArrowRight className="h-4 w-4 shrink-0 text-[#7a97bd]" /> : null}
          </Fragment>
        ))}
      </div>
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
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.06, duration: 0.2 }}
            className="rounded-lg border border-[#dbe5f3] bg-[#f8fbff] p-2 text-center text-xs font-semibold text-[#1f3a64]"
          >
            {stage}
          </motion.div>
        ))}
      </div>
      <motion.div
        className="mt-2 h-1.5 rounded-full bg-[#e1eaf7]"
        initial={{ opacity: 0.5 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25 }}
      >
        <motion.div
          className="h-full rounded-full"
          style={{ background: accent }}
          animate={{ width: ["8%", "30%", "52%", "74%", "100%"] }}
          transition={{ duration: 1.6, ease: "easeInOut", repeat: Infinity, repeatDelay: 0.4 }}
        />
      </motion.div>
    </motion.div>
  );
}

function SplitSupplement({ slide, accent }: { slide: DeckSlide; accent: string }) {
  if (slide.id === "s08") return <LlmFlowDiagram accent={accent} />;
  if (slide.id === "s30") return <ContextEngineeringDiagram accent={accent} />;
  return null;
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
        <motion.h1 variants={item} className="mt-6 max-w-5xl text-balance font-heading text-[56px] font-black leading-[1.05] tracking-[-0.02em] text-[#f8fafc]">
          {slide.title}
        </motion.h1>
        <motion.p variants={item} className="mt-4 max-w-4xl text-[31px] leading-[1.2] text-[#dbe7ff]">
          {slide.subtitle}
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
  const revealRight = buildStep >= 1;
  const supplement = <SplitSupplement slide={slide} accent={t.accent} />;
  return (
    <SlideShell {...props}>
      <Title title={slide.title} subtitle={slide.subtitle} />
      <LogoStrip logos={slide.logos} />
      <motion.div variants={item} className="grid gap-4 md:grid-cols-7">
        <div className={`space-y-3 ${revealRight ? "md:col-span-4" : "md:col-span-7"}`}>
          <div className="rounded-2xl border border-[#dfe7f3] bg-white p-4 shadow-[0_6px_18px_rgba(15,23,42,0.07)]">
            <BulletList bullets={slide.bullets} accent={t.accent} />
          </div>
          {!!slide.support?.length && (
            <div className="grid gap-2 md:grid-cols-2">
              {slide.support.map((s) => (
                <motion.div
                  key={`${s.title}-${s.text}`}
                  variants={item}
                  className="rounded-xl border border-[#dce6f5] bg-white p-3 shadow-[0_4px_10px_rgba(15,23,42,0.05)]"
                  style={{ boxShadow: `inset 4px 0 0 0 ${t.accent}` }}
                >
                  <p className="text-[18px] font-extrabold" style={{ color: t.accent }}>
                    {s.title}
                  </p>
                  <p className="mt-1 text-[16px] leading-[1.3] text-[#1f3a64]">{s.text}</p>
                </motion.div>
              ))}
            </div>
          )}
        </div>
        <StepReveal show={revealRight} className="min-w-0 md:col-span-3">
          <div className="space-y-3">
            <SidePanel title={slide.panelTitle} text={slide.panelText} theme={t} />
            {supplement}
          </div>
        </StepReveal>
      </motion.div>
    </SlideShell>
  );
}

function TriadSlide(props: DeckSlideRendererProps) {
  const { slide } = props;
  return (
    <SlideShell {...props}>
      <Title title={slide.title} subtitle={slide.subtitle} />
      <motion.div variants={item} className="grid gap-3 md:grid-cols-3">
        {(slide.items ?? []).map((it) => (
          <motion.div key={`${it.n}-${it.t}`} variants={item} className="rounded-2xl border border-[#dbe5f2] bg-white p-4">
            <div className="mb-2 flex h-11 w-11 items-center justify-center rounded-xl text-2xl font-black text-white" style={{ background: it.c }}>
              {it.n}
            </div>
            <h4 className="text-[31px] font-extrabold leading-tight text-[#0b1f44]">{it.t}</h4>
            <p className="mt-2 text-[22px] leading-[1.35] text-[#315379]">{it.d}</p>
          </motion.div>
        ))}
      </motion.div>
      {slide.insight ? (
        <motion.div variants={item} className="mt-3 rounded-xl border border-[#dbe5f2] bg-white p-4 text-[22px] leading-[1.35] text-[#2b4b75]">
          <span className="font-extrabold text-[#2f6cd7]">Insight: </span>
          {slide.insight}
        </motion.div>
      ) : null}
    </SlideShell>
  );
}

function QuoteSlide(props: DeckSlideRendererProps) {
  const { slide } = props;
  const t = THEMES[slide.theme];
  return (
    <SlideShell {...props}>
      <motion.div variants={item} className="rounded-2xl border border-[#dfe7f3] bg-white p-8 shadow-[0_6px_18px_rgba(15,23,42,0.07)] md:p-10">
        <p className="text-6xl leading-none" style={{ color: t.accent }}>
          &ldquo;
        </p>
        <h2 className="mt-2 text-balance font-heading text-[60px] font-black leading-[1.08] tracking-[-0.02em] text-[#0b1f44]">
          {slide.title}
        </h2>
        <p className="mt-3 text-[30px] leading-[1.3] text-[#4f6d95]">{slide.subtitle}</p>
        {slide.caption ? <p className="mt-4 text-[20px] text-[#6e86aa]">{slide.caption}</p> : null}
      </motion.div>
    </SlideShell>
  );
}

function PipelineSlide(props: DeckSlideRendererProps) {
  const { slide, buildStep } = props;
  const t = THEMES[slide.theme];
  const steps = slide.steps ?? [];
  const hasSecondaryReveal = slide.id === "s31";
  const showSecondary = !hasSecondaryReveal || buildStep >= 1;
  return (
    <SlideShell {...props}>
      <Title title={slide.title} subtitle={slide.subtitle} />
      <LogoStrip logos={slide.logos} />
      <motion.div variants={item} className="flex gap-2 overflow-hidden">
        {steps.map((step, idx) => (
          <motion.div key={`${step.t}-${idx}`} variants={item} className="flex min-w-0 flex-1 items-center gap-2">
            <div className="min-h-[108px] flex-1 rounded-xl border border-[#dbe5f3] bg-white p-3 text-center">
              <div className="text-3xl">{step.icon}</div>
              <p className="mt-1 text-[23px] font-extrabold leading-tight text-[#0b1f44]">{step.t}</p>
              <p className="mt-1 text-[17px] leading-tight text-[#53759f]">{step.s}</p>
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
                  <p className="text-[20px] font-extrabold text-[#2f6cd7]">{b.title}</p>
                  <p className="text-[18px] text-[#315379]">{b.text}</p>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </StepReveal>
    </SlideShell>
  );
}

function CardsSlide(props: DeckSlideRendererProps) {
  const { slide } = props;
  const cards = slide.cards6?.length ? slide.cards6 : slide.cards ?? [];
  const gridClass = cards.length > 4 ? "md:grid-cols-3" : "md:grid-cols-2";
  return (
    <SlideShell {...props}>
      <Title title={slide.title} subtitle={slide.subtitle} />
      <LogoStrip logos={slide.logos} />
      <motion.div variants={item} className={`grid gap-3 ${gridClass}`}>
        {cards.map((card) => (
          <motion.div key={`${card.title}-${card.text}`} variants={item} className="rounded-2xl border border-[#dbe5f3] bg-white p-4 shadow-[0_6px_16px_rgba(15,23,42,0.06)]">
            <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl text-xl" style={{ background: card.color, color: "#fff" }}>
              {card.icon}
            </div>
            <h4 className="text-[30px] font-extrabold leading-tight text-[#0b1f44]">{card.title}</h4>
            <p className="mt-1 text-[21px] leading-[1.33] text-[#34557f]">{card.text}</p>
          </motion.div>
        ))}
      </motion.div>
    </SlideShell>
  );
}

function TableSlide(props: DeckSlideRendererProps) {
  const { slide, buildStep } = props;
  const t = THEMES[slide.theme];
  const dense = (slide.rows?.length ?? 0) > 4;
  const revealRight = buildStep >= 1;
  return (
    <SlideShell {...props}>
      <Title title={slide.title} subtitle={slide.subtitle} />
      <LogoStrip logos={slide.logos} />
      <motion.div variants={item} className="grid gap-3 md:grid-cols-5">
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
                    <td key={`${cell}-${cellIdx}`} className={`${dense ? "px-2 py-2 text-[17px] leading-[1.25]" : "px-3 py-2 text-[19px] leading-[1.34]"} text-[#1d3a63]`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </motion.div>
        <StepReveal show={revealRight} className="min-w-0 md:col-span-2">
          <SidePanel title={slide.panelTitle} text={slide.panelText} theme={t} />
        </StepReveal>
      </motion.div>
    </SlideShell>
  );
}

function UseCaseList({
  title,
  items,
  toneColor,
}: {
  title: string;
  items?: string[];
  toneColor: string;
}) {
  return (
    <motion.div variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-3">
      <p className="text-[18px] font-extrabold" style={{ color: toneColor }}>
        {title}
      </p>
      <ul className="mt-1 space-y-1">
        {(items ?? []).map((it) => (
          <li key={it} className="text-[17px] leading-[1.25] text-[#1f3a64]">
            - {it}
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

function UseCaseSlide(props: DeckSlideRendererProps) {
  const { slide, buildStep } = props;
  const t = THEMES[slide.theme];
  const revealRight = buildStep >= 1;
  return (
    <SlideShell {...props}>
      <Title title={slide.title} subtitle={slide.subtitle} />
      <LogoStrip logos={slide.logos} />
      <div className="flex h-[calc(100%-8.2rem)] flex-col">
        <motion.div variants={item} className="grid gap-3 md:grid-cols-2 md:items-start">
          <div className={`space-y-2 ${revealRight ? "" : "md:col-span-2"}`}>
            <UseCaseList title="Sirve para" items={slide.good} toneColor="#0f9f74" />
            <UseCaseList title="Límite" items={slide.bad} toneColor="#d17a09" />
            <UseCaseList title="Casos prácticos" items={slide.cases} toneColor={t.accent} />
          </div>
        <StepReveal show={revealRight} className="min-w-0">
          <div className="space-y-2 min-w-0">
            <CodePromptCard title="Prompt simple" content={slide.promptSimple} tone="simple" />
            <CodePromptCard title="Prompt profesional" content={slide.promptPro} tone="pro" />
            <motion.div variants={item} className="rounded-xl border border-[#fdba74] bg-[#fff7ed] p-3 text-[16px] leading-[1.35] text-[#7a3b06]">
              <p className="mb-1 font-extrabold">Cuándo no</p>
              <p className="break-words">{slide.whenNot}</p>
            </motion.div>
            </div>
          </StepReveal>
        </motion.div>

        <motion.div
          variants={item}
          className="mt-3 rounded-xl border border-[#dbe5f3] bg-white px-3 py-2 text-[13px] text-[#4b6486]"
        >
          Ventaja de esta versión React: revelado por pasos + bloques reutilizables + posibilidad de interacción clínica en vivo.
        </motion.div>
      </div>
    </SlideShell>
  );
}

function DemoSlide(props: DeckSlideRendererProps) {
  const { slide, buildStep } = props;
  const t = THEMES[slide.theme];
  const hasInteractiveTable = slide.id === "s36";
  const showInteractiveTable = !hasInteractiveTable || buildStep >= 1;
  return (
    <SlideShell {...props}>
      <Title title={slide.title} subtitle={slide.subtitle} />
      <LogoStrip logos={slide.logos} />
      <motion.div variants={item} className={`grid gap-3 ${slide.blocks && slide.blocks.length > 3 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
        {(slide.blocks ?? []).map((block) => (
          <motion.div key={block.label} variants={item} className="rounded-xl border border-[#dbe5f3] bg-white p-4">
            <p className="text-[21px] font-extrabold text-[#2f6cd7]">{block.label}</p>
            <p className="mt-1 text-[20px] leading-[1.34] text-[#315379]">{block.text}</p>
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
        <motion.h2 variants={item} className="mt-6 max-w-5xl text-balance font-heading text-[56px] font-black leading-[1.05] tracking-[-0.02em] text-[#f8fafc]">
          {slide.title}
        </motion.h2>
        <motion.p variants={item} className="mt-4 max-w-4xl text-[30px] leading-[1.2] text-[#dbe7ff]">
          {slide.subtitle}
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
        {slide.small ? <motion.p variants={item} className="mt-4 text-[20px] text-[#e1eafa]">{slide.small}</motion.p> : null}
        {!!slide.finalCards?.length && (
          <motion.div variants={item} className="mt-4 grid max-w-5xl gap-2 md:grid-cols-2">
            {slide.finalCards.map((card) => (
              <motion.div key={card.title} variants={item} className="rounded-xl border border-[#bfdbfe]/40 bg-[#0b1f44]/45 p-3">
                <p className="text-[19px] font-extrabold text-[#dbeafe]">{card.title}</p>
                <p className="mt-1 text-[16px] leading-[1.25] text-[#e2ebff]">{card.text}</p>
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
      <motion.div variants={item} className="flex h-[calc(100%-2.2rem)] items-center justify-center rounded-2xl border border-[#dbe5f3] bg-white p-8 text-center">
        <div>
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-[#2f6cd7] text-white">
            <MessageSquare className="h-10 w-10" />
          </div>
          <h2 className="font-heading text-[64px] font-black text-[#0b1f44]">{slide.title}</h2>
          <p className="mx-auto mt-3 max-w-3xl text-[30px] leading-[1.25] text-[#5c789f]">{slide.subtitle}</p>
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
