"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";
import { Circle } from "lucide-react";
import type { ReactNode } from "react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { SlideLayout } from "./SlideLayout";
import { containerMotion, itemMotion } from "./slide-motion";

type BaseProps = {
  title: string;
  subtitle?: string;
  kicker?: string;
  highlight?: string;
};

type TitleSlideProps = BaseProps & {
  visual?: ReactNode;
};

type ContentSlideProps = BaseProps & {
  bullets: string[];
  icon?: LucideIcon;
};

type HighlightSlideProps = BaseProps & {
  statement: string;
  support?: string;
};

export function TitleSlide({ title, subtitle, kicker, highlight, visual }: TitleSlideProps) {
  return (
    <SlideLayout title={title} subtitle={subtitle} kicker={kicker} highlight={highlight} centered>
      {visual ? (
        <motion.div variants={itemMotion} className="mx-auto w-full max-w-4xl">
          {visual}
        </motion.div>
      ) : null}
    </SlideLayout>
  );
}

export function ContentSlide({ title, subtitle, kicker, highlight, bullets, icon: Icon }: ContentSlideProps) {
  return (
    <SlideLayout title={title} subtitle={subtitle} kicker={kicker} highlight={highlight}>
      <motion.ul variants={containerMotion} initial="hidden" animate="show" className="grid gap-3 md:grid-cols-2">
        {bullets.slice(0, 6).map((bullet) => (
          <motion.li key={bullet} variants={itemMotion}>
            <Card className="border-white/10 bg-white/5 py-0">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base text-[var(--color-light)]">
                  {Icon ? <Icon className="h-4 w-4 text-[var(--color-accent)]" /> : <Circle className="h-3 w-3 text-[var(--color-accent)] fill-[var(--color-accent)]" />}
                  Punto clave
                </CardTitle>
              </CardHeader>
              <CardContent className="pb-4 text-slate-300">{bullet}</CardContent>
            </Card>
          </motion.li>
        ))}
      </motion.ul>
    </SlideLayout>
  );
}

export function HighlightSlide({
  title,
  subtitle,
  kicker,
  highlight,
  statement,
  support,
}: HighlightSlideProps) {
  return (
    <SlideLayout title={title} subtitle={subtitle} kicker={kicker} highlight={highlight} centered>
      <motion.div
        variants={itemMotion}
        className="rounded-2xl border border-[var(--color-accent)]/30 bg-[var(--color-accent)]/10 px-6 py-8"
      >
        <p className="text-balance font-heading text-2xl text-[var(--color-light)] md:text-4xl">{statement}</p>
        {support ? <p className="mt-4 text-base text-slate-300 md:text-lg">{support}</p> : null}
      </motion.div>
    </SlideLayout>
  );
}
