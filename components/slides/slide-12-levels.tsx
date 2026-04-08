"use client";

import { Layers3 } from "lucide-react";

import { ContentSlide } from "@/components/presentation/slide-variants";

export function Slide12Levels() {
  return (
    <ContentSlide
      kicker="Framework"
      title="Tres niveles de prompting"
      subtitle="Evolución progresiva del uso básico al avanzado."
      bullets={[
        "Nivel 1: objetivo, contexto, audiencia, formato.",
        "Nivel 2: rol, tarea, criterios, restricciones.",
        "Nivel 3: arquitectura, inputs, outputs, validación.",
      ]}
      icon={Layers3}
    />
  );
}
