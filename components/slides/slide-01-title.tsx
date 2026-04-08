"use client";

import { BrainCircuit } from "lucide-react";

import { TitleSlide } from "@/components/presentation/slide-variants";

export function Slide01Title() {
  return (
    <TitleSlide
      kicker="Inteligencia Artificial + Neurología"
      title="Inteligencia artificial en neurología y formación médica"
      subtitle="De la teoría al prompt útil"
      highlight="Sesión práctica, crítica y aplicable"
      visual={
        <div className="relative h-56 overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br from-[var(--color-secondary)]/80 via-[var(--color-primary)] to-[#02050f]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_30%,rgba(91,192,190,0.25),transparent_45%),radial-gradient(circle_at_75%_35%,rgba(91,192,190,0.18),transparent_40%)]" />
          <div className="absolute inset-0 [background-size:26px_26px] [background-image:radial-gradient(circle,rgba(255,255,255,0.16)_1px,transparent_1.5px)]" />
          <div className="absolute inset-x-10 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-[var(--color-accent)]/75 to-transparent" />
          <div className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[var(--color-accent)]/40 bg-[var(--color-accent)]/15 text-[var(--color-accent)]">
            <BrainCircuit className="h-7 w-7" />
          </div>
        </div>
      }
    />
  );
}
