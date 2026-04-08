"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type ComparatorTask = "Docencia" | "Investigación" | "Programación" | "Guardia clínica";
export type ComparatorPriority = "Precisión" | "Velocidad" | "Costo" | "Privacidad";
export type ComparatorContext = "Hospital" | "Clase" | "Investigación" | "Desarrollo";

export type ComparatorSelection = {
  task: ComparatorTask;
  priority: ComparatorPriority;
  context: ComparatorContext;
};

type PresentationState = {
  dashboardOpen: boolean;
  visitedDeckIds: string[];
  comparator: ComparatorSelection;
  setDashboardOpen: (open: boolean) => void;
  toggleDashboard: () => void;
  markVisited: (deckId: string) => void;
  setComparatorSelection: (partial: Partial<ComparatorSelection>) => void;
};

const defaultComparator: ComparatorSelection = {
  task: "Docencia",
  priority: "Precisión",
  context: "Hospital",
};

export const usePresentationStore = create<PresentationState>()(
  persist(
    (set) => ({
      dashboardOpen: true,
      visitedDeckIds: [],
      comparator: defaultComparator,
      setDashboardOpen: (open) => set({ dashboardOpen: open }),
      toggleDashboard: () => set((state) => ({ dashboardOpen: !state.dashboardOpen })),
      markVisited: (deckId) =>
        set((state) => {
          if (!deckId || state.visitedDeckIds.includes(deckId)) return state;
          const next = [...state.visitedDeckIds, deckId];
          return {
            visitedDeckIds: next.slice(-400),
          };
        }),
      setComparatorSelection: (partial) =>
        set((state) => ({
          comparator: {
            ...state.comparator,
            ...partial,
          },
        })),
    }),
    {
      name: "presentation-live-state-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        dashboardOpen: state.dashboardOpen,
        visitedDeckIds: state.visitedDeckIds,
        comparator: state.comparator,
      }),
    },
  ),
);

export function deriveLiveRecommendation(selection: ComparatorSelection) {
  const { task, priority, context } = selection;

  if (priority === "Privacidad") {
    return {
      model: "Modelos locales (Llama/Qwen/DeepSeek)",
      action: "Ideal para datos sensibles y control institucional.",
      warning: "Exige operación técnica y validación clínica externa.",
    };
  }

  if (task === "Guardia clínica") {
    return {
      model: "GPT 5.2 o Gemini + verificación estricta",
      action: "Útil para estructurar razonamiento rápido bajo presión.",
      warning: "No usar como criterio final sin corroborar guía/paper.",
    };
  }

  if (task === "Programación" || context === "Desarrollo") {
    return {
      model: "Claude / GPT",
      action: "Mejor balance para codificar herramientas clínicas.",
      warning: "Definir tests y límites antes de ejecutar resultados.",
    };
  }

  if (task === "Investigación" || context === "Investigación") {
    return {
      model: "Perplexity + GPT/Claude",
      action: "Rinde mejor para síntesis con fuentes y contraste.",
      warning: "Evitar sobreconfiar en un solo resumen automatizado.",
    };
  }

  return {
    model: "GPT o Gemini",
    action: "Muy útiles para docencia, estructura y producción inicial.",
    warning: "Convertir fluidez en utilidad requiere contexto y revisión.",
  };
}
