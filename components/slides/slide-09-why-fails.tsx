"use client";

import { AlertTriangle } from "lucide-react";

import { ContentSlide } from "@/components/presentation/slide-variants";

export function Slide09WhyFails() {
  return (
    <ContentSlide
      kicker="Limitaciones"
      title="¿Por qué falla?"
      subtitle="Puede sonar seguro sin ser correcto."
      bullets={[
        "Confabulación: inventa detalles plausibles.",
        "Superficialidad en temas complejos.",
        "Exceso de confianza en el tono.",
        "Errores convincentes si falta contexto.",
      ]}
      icon={AlertTriangle}
      highlight="Fluidez no es veracidad"
    />
  );
}
