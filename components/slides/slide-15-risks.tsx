"use client";

import { ShieldAlert } from "lucide-react";

import { ContentSlide } from "@/components/presentation/slide-variants";

export function Slide15Risks() {
  return (
    <ContentSlide
      kicker="Riesgos"
      title="Riesgos en medicina"
      subtitle="La adopción debe ir con gobernanza."
      bullets={[
        "Confabulación y errores plausibles.",
        "Privacidad y manejo de datos sensibles.",
        "Dependencia excesiva del modelo.",
        "Implicaciones éticas y legales.",
        "Falsa sensación de seguridad clínica.",
      ]}
      icon={ShieldAlert}
    />
  );
}
