"use client";

import { GraduationCap, NotebookPen, Stethoscope, Wrench } from "lucide-react";

import { ContentSlide } from "@/components/presentation/slide-variants";

export function Slide03WhyMe() {
  return (
    <ContentSlide
      kicker="Credenciales aplicadas"
      title="¿Por qué yo?"
      subtitle="Experiencia real en entorno clínico y académico."
      bullets={[
        "Uso real de IA en tareas clínicas y académicas.",
        "Formación específica: curso de IA en salud.",
        "Estudio continuo de fundamentos técnicos.",
        "Construcción de prompts y flujos agentic útiles.",
      ]}
      icon={GraduationCap}
      highlight="Autoridad sin arrogancia"
    />
  );
}

export function Slide03Practice() {
  return (
    <ContentSlide
      kicker="Aplicación"
      title="En qué la estoy usando hoy"
      bullets={[
        "Síntesis de temas complejos de neurología.",
        "Organización de sesiones docentes.",
        "Borradores académicos con revisión humana.",
        "Diseño de estructuras de estudio.",
      ]}
      icon={Stethoscope}
    />
  );
}

export function Slide03Toolkit() {
  return (
    <ContentSlide
      kicker="Toolkit"
      title="Cómo lo implemento"
      bullets={[
        "Prompts por objetivo y audiencia.",
        "Formato de salida predeterminado.",
        "Criterios explícitos de calidad.",
        "Validación final con juicio clínico.",
      ]}
      icon={Wrench}
      highlight="Proceso reproducible"
    />
  );
}

export function Slide03Study() {
  return (
    <ContentSlide
      kicker="Aprendizaje continuo"
      title="Formación activa"
      bullets={[
        "Lectura crítica de modelos y limitaciones.",
        "Práctica iterativa con casos reales.",
        "Reflexión ética sobre adopción clínica.",
        "Difusión entre colegas residentes.",
      ]}
      icon={NotebookPen}
    />
  );
}
