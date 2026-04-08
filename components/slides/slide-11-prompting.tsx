"use client";

import { MessageSquareText } from "lucide-react";

import { ContentSlide } from "@/components/presentation/slide-variants";

export function Slide11Prompting() {
  return (
    <ContentSlide
      kicker="Prompting"
      title="Prompting no es preguntar bonito"
      subtitle="Prompting es diseñar tareas."
      bullets={[
        "Define rol: quién debe responder.",
        "Define tarea: qué debe producir.",
        "Define formato: cómo entregar.",
        "Define criterios: cómo evaluar calidad.",
        "Define restricciones: qué evitar.",
      ]}
      icon={MessageSquareText}
      highlight="Diseño > pregunta"
    />
  );
}
