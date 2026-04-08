"use client";

import { Workflow } from "lucide-react";

import { ContentSlide } from "@/components/presentation/slide-variants";

export function Slide14Agentification() {
  return (
    <ContentSlide
      kicker="Agentic coding"
      title="Agentificación de tareas"
      subtitle="Pasar de una respuesta única a un flujo controlado."
      bullets={[
        "Dividir tareas complejas en subtareas.",
        "Definir secuencia y dependencias.",
        "Asignar roles de ejecución y revisión.",
        "Estandarizar outputs por paso.",
        "Validar cada etapa antes de avanzar.",
      ]}
      icon={Workflow}
    />
  );
}
