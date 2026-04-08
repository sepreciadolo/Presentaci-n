"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { containerMotion, itemMotion } from "./slide-motion";

type SlideLayoutProps = {
  title: string;
  subtitle?: string;
  kicker?: string;
  highlight?: string;
  centered?: boolean;
  children: ReactNode;
};

export function SlideLayout({
  title,
  subtitle,
  kicker,
  highlight,
  centered = false,
  children,
}: SlideLayoutProps) {
  return (
    <motion.section
      variants={containerMotion}
      initial="hidden"
      animate="show"
      className="flex h-screen w-full items-center px-5 pb-36 pt-24 md:px-12 md:pb-40"
    >
      <div className={cn("mx-auto w-full max-w-6xl space-y-6", centered && "text-center")}>
        <motion.div variants={itemMotion} className="space-y-3">
          {kicker ? (
            <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-accent)] md:text-sm">{kicker}</p>
          ) : null}
          <h2 className="text-balance font-heading text-3xl leading-tight text-[var(--color-light)] md:text-5xl">
            {title}
          </h2>
          {subtitle ? <p className="max-w-4xl text-lg text-slate-300 md:text-xl">{subtitle}</p> : null}
          {highlight ? (
            <p className="text-base font-semibold text-[var(--color-accent)] md:text-lg">{highlight}</p>
          ) : null}
        </motion.div>

        {children}
      </div>
    </motion.section>
  );
}
