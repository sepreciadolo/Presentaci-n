"use client";

import { Sparkles } from "lucide-react";

import { ContentSlide } from "@/components/presentation/slide-variants";

export function Slide08WhySeemsIntelligent() {
  return (
    <ContentSlide
      kicker="Percepción"
      title="¿Por qué parece inteligente?"
      subtitle="Hay señales que engañan nuestra intuición."
      bullets={[
        "Fluidez al escribir y explicar.",
        "Coherencia estructural en la respuesta.",
        "Velocidad para producir contenido.",
        "Formato limpio y convincente.",
      ]}
      icon={Sparkles}
      highlight="Inteligencia aparente ≠ razonamiento clínico"
    />
  );
}
