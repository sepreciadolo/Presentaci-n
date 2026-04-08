"use client";

import { Brain, Lightbulb, Microscope, ShieldCheck, Sparkles, Workflow } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

import { htmlDeckSlides } from "./deck/html-deck-data";
import { DeckSlideRenderer } from "./renderers/DeckSlideRenderer";
import type { SlideDefinition } from "./slide-types";

const BUILD_STEPS_BY_ID: Record<string, number> = {
  s31: 2,
  s36: 2,
  s08b: 6,
};

function getBuildSteps(slide: (typeof htmlDeckSlides)[number]) {
  const { type, id } = slide;

  if (type === "usecase") return 2;
  if (type === "split") return 2;
  if (type === "table") return 2;
  return BUILD_STEPS_BY_ID[id] ?? 1;
}

export const slides: SlideDefinition[] = htmlDeckSlides.map((slide, index, arr) => ({
  id: index + 1,
  deckId: slide.id,
  title: slide.title,
  notes: slide.section,
  buildSteps: getBuildSteps(slide),
  rawSlide: slide,
  Component: function SlideComponent({ buildStep }) {
    return <DeckSlideRenderer slide={slide} index={index} total={arr.length} buildStep={buildStep} />;
  },
}));

export function DeckLegend() {
  const chips = [
    { label: "Neurología", icon: Brain },
    { label: "IA clínica", icon: Microscope },
    { label: "Prompting", icon: Workflow },
    { label: "Pensamiento crítico", icon: Lightbulb },
    { label: "Seguridad", icon: ShieldCheck },
    { label: "Aplicación real", icon: Sparkles },
  ];

  return (
    <div className="hidden flex-wrap gap-2 lg:flex">
      {chips.map((chip) => (
        <Badge key={chip.label} variant="outline" className="border-[#bfd0e6] bg-white text-[#274267]">
          <chip.icon className="mr-1.5 h-3.5 w-3.5 text-[#2f6cd7]" />
          {chip.label}
        </Badge>
      ))}
    </div>
  );
}

export function DeckSeparator() {
  return <Separator className="bg-[#cdd9ea]" />;
}

