"use client";

import { motion } from "framer-motion";
import { ArrowDownUp, Filter, Table2 } from "lucide-react";
import { useMemo, useState } from "react";

import { SlideLayout } from "@/components/presentation/SlideLayout";
import { itemMotion } from "@/components/presentation/slide-motion";
import { Button } from "@/components/ui/button";

type CaseRow = {
  patient: string;
  diagnosis: string;
  urgency: "Alta" | "Media" | "Baja";
  confidence: number;
};

const CASES: CaseRow[] = [
  { patient: "Caso A", diagnosis: "EVC isquémico", urgency: "Alta", confidence: 91 },
  { patient: "Caso B", diagnosis: "Cefalea tensional", urgency: "Baja", confidence: 67 },
  { patient: "Caso C", diagnosis: "Crisis focal", urgency: "Media", confidence: 79 },
  { patient: "Caso D", diagnosis: "Neuritis óptica", urgency: "Media", confidence: 74 },
];

const urgencyWeight = { Alta: 3, Media: 2, Baja: 1 };

export function Slide17MedicalTableDemo() {
  const [onlyHighUrgency, setOnlyHighUrgency] = useState(false);
  const [sortByConfidence, setSortByConfidence] = useState(true);

  const rows = useMemo(() => {
    const filtered = onlyHighUrgency ? CASES.filter((item) => item.urgency === "Alta") : CASES;
    const sorted = [...filtered].sort((a, b) =>
      sortByConfidence
        ? b.confidence - a.confidence
        : urgencyWeight[b.urgency] - urgencyWeight[a.urgency]
    );
    return sorted;
  }, [onlyHighUrgency, sortByConfidence]);

  return (
    <SlideLayout
      kicker="Bonus interactivo"
      title="Demo: tabla médica interactiva"
      subtitle="Ejemplo simple de UI React con estado para priorizar casos."
    >
      <motion.div variants={itemMotion} className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setOnlyHighUrgency((prev) => !prev)}
            className="border-white/20 bg-white/5 text-slate-100 hover:bg-white/10"
          >
            <Filter className="h-4 w-4" />
            {onlyHighUrgency ? "Mostrar todos" : "Solo urgencia alta"}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSortByConfidence((prev) => !prev)}
            className="border-white/20 bg-white/5 text-slate-100 hover:bg-white/10"
          >
            <ArrowDownUp className="h-4 w-4" />
            {sortByConfidence ? "Ordenar por urgencia" : "Ordenar por confianza"}
          </Button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/15 bg-black/20">
          <table className="w-full text-left text-sm text-slate-200 md:text-base">
            <thead className="bg-white/10 text-xs uppercase tracking-[0.14em] text-slate-300 md:text-sm">
              <tr>
                <th className="px-4 py-3">Paciente</th>
                <th className="px-4 py-3">Diagnóstico sugerido</th>
                <th className="px-4 py-3">Urgencia</th>
                <th className="px-4 py-3">Confianza</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.patient} className="border-t border-white/10">
                  <td className="px-4 py-3 font-semibold text-[var(--color-light)]">{row.patient}</td>
                  <td className="px-4 py-3">{row.diagnosis}</td>
                  <td className="px-4 py-3">
                    <span className="rounded-full border border-white/15 bg-white/10 px-2 py-1 text-xs md:text-sm">
                      {row.urgency}
                    </span>
                  </td>
                  <td className="px-4 py-3">{row.confidence}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="flex items-center gap-2 text-sm text-slate-400">
          <Table2 className="h-4 w-4 text-[var(--color-accent)]" />
          Este demo muestra filtrado y ordenamiento de datos clínicos en tiempo real.
        </p>
      </motion.div>
    </SlideLayout>
  );
}
