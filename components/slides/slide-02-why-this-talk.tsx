"use client";

import { Gauge, ShieldCheck, Stethoscope } from "lucide-react";

import { ContentSlide } from "@/components/presentation/slide-variants";

export function Slide02WhyThisTalk() {
  return (
    <ContentSlide
      kicker="Contexto"
      title="¿Por qué esta charla?"
      subtitle="La IA ya está en la práctica médica, pero usarla bien no es automático."
      bullets={[
        "La IA ya se usa en medicina aunque no siempre se explicite.",
        "No es una moda: ya impacta decisiones académicas y clínicas.",
        "El problema no es usar IA; es usarla sin criterio.",
        "Necesitamos metodología, no solo entusiasmo.",
      ]}
      icon={Stethoscope}
      highlight="Práctica + pensamiento crítico"
    />
  );
}

export function Slide02QuickCards() {
  return (
    <ContentSlide
      kicker="Tono de la sesión"
      title="Tres ideas para empezar"
      bullets={[
        "Herramienta real para mejorar razonamiento.",
        "Ahorra tiempo en síntesis y estructuración.",
        "Siempre requiere validación clínica final.",
        "La responsabilidad sigue siendo humana.",
      ]}
      icon={Gauge}
      highlight="Fluidez no equivale a verdad"
    />
  );
}

export function Slide02Safety() {
  return (
    <ContentSlide
      kicker="Seguridad"
      title="Marco de uso responsable"
      bullets={[
        "Privacidad y datos sensibles primero.",
        "Verificar fuentes y recomendaciones.",
        "Evitar dependencia sin supervisión.",
        "Documentar decisiones cuando la IA participa.",
      ]}
      icon={ShieldCheck}
      highlight="Seguridad > velocidad"
    />
  );
}
