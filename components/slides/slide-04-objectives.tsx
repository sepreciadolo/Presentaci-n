"use client";

import { Target } from "lucide-react";

import { ContentSlide } from "@/components/presentation/slide-variants";

export function Slide04Objectives() {
  return (
    <ContentSlide
      kicker="Objetivos"
      title="¿Qué vamos a lograr hoy?"
      subtitle="Cinco metas concretas para usar IA con criterio."
      bullets={[
        "Entender IA solo en el nivel necesario.",
        "Distinguir dónde realmente aporta valor.",
        "Aprender prompting estructurado.",
        "Usar contexto de forma intencional.",
        "Evitar errores frecuentes de adopción.",
      ]}
      icon={Target}
    />
  );
}
