"use client";

import { motion } from "framer-motion";

import { SlideLayout } from "@/components/presentation/SlideLayout";
import { itemMotion } from "@/components/presentation/slide-motion";

export function Slide06WhatIsAi() {
  return (
    <SlideLayout
      kicker="Fundamentos"
      title="¿Qué es IA?"
      subtitle="IA ⊃ Machine Learning ⊃ Deep Learning ⊃ IA generativa"
    >
      <motion.div variants={itemMotion} className="relative mx-auto h-72 w-full max-w-3xl">
        <div className="absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/25 bg-[#112041]/65" />
        <div className="absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/30 bg-[#173056]/70" />
        <div className="absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/30 bg-[#1e4272]/70" />
        <div className="absolute left-1/2 top-1/2 h-24 w-24 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--color-accent)]/45 bg-[var(--color-accent)]/20" />
        <p className="absolute left-1/2 top-[7%] -translate-x-1/2 text-xs uppercase tracking-[0.16em] text-slate-300 md:text-sm">IA</p>
        <p className="absolute left-1/2 top-[22%] -translate-x-1/2 text-xs uppercase tracking-[0.16em] text-slate-300 md:text-sm">Machine Learning</p>
        <p className="absolute left-1/2 top-[37%] -translate-x-1/2 text-xs uppercase tracking-[0.16em] text-slate-200 md:text-sm">Deep Learning</p>
        <p className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-center text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-accent)] md:text-sm">
          IA generativa
        </p>
      </motion.div>
    </SlideLayout>
  );
}
