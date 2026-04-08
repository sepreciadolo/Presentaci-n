"use client";

import { motion } from "framer-motion";
import { ArrowRight, Bot, FileText, Inbox } from "lucide-react";

import { SlideLayout } from "@/components/presentation/SlideLayout";
import { containerMotion, itemMotion } from "@/components/presentation/slide-motion";

export function Slide07WhatIsLlm() {
  return (
    <SlideLayout
      kicker="LLM"
      title="¿Qué es un LLM?"
      subtitle="Predice texto probable; no piensa como médico."
      highlight="No es un oráculo"
    >
      <motion.div
        variants={containerMotion}
        initial="hidden"
        animate="show"
        className="grid gap-5 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-center"
      >
        <motion.div variants={itemMotion} className="rounded-xl border border-white/10 bg-white/5 p-5">
          <Inbox className="h-5 w-5 text-[var(--color-accent)]" />
          <p className="mt-2 text-sm uppercase tracking-[0.15em] text-slate-400">Input</p>
          <p className="mt-1 text-lg text-[var(--color-light)]">Contexto clínico + objetivo</p>
        </motion.div>

        <ArrowRight className="mx-auto h-5 w-5 text-[var(--color-accent)]" />

        <motion.div variants={itemMotion} className="rounded-xl border border-white/10 bg-white/5 p-5">
          <Bot className="h-5 w-5 text-[var(--color-accent)]" />
          <p className="mt-2 text-sm uppercase tracking-[0.15em] text-slate-400">Modelo</p>
          <p className="mt-1 text-lg text-[var(--color-light)]">Patrones estadísticos de lenguaje</p>
        </motion.div>

        <ArrowRight className="mx-auto h-5 w-5 text-[var(--color-accent)]" />

        <motion.div variants={itemMotion} className="rounded-xl border border-white/10 bg-white/5 p-5">
          <FileText className="h-5 w-5 text-[var(--color-accent)]" />
          <p className="mt-2 text-sm uppercase tracking-[0.15em] text-slate-400">Output</p>
          <p className="mt-1 text-lg text-[var(--color-light)]">Respuesta plausible a validar</p>
        </motion.div>
      </motion.div>
    </SlideLayout>
  );
}
