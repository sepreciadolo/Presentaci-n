"use client";

import { Crosshair } from "lucide-react";

import { ContentSlide } from "@/components/presentation/slide-variants";

export function Slide10Context() {
  return (
    <ContentSlide
      kicker="Clave"
      title="La clave: contexto"
      subtitle="Sin contexto: genérico. Con contexto: útil."
      bullets={[
        "Define el objetivo clínico específico.",
        "Define el nivel de profundidad necesario.",
        "Define la audiencia (R1, staff, paciente).",
        "Define formato de salida esperado.",
      ]}
      icon={Crosshair}
      highlight="Contexto cambia todo"
    />
  );
}
