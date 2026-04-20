"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  FileDown,
  GripVertical,
  Keyboard,
  LayoutDashboard,
  Maximize2,
  Minimize2,
  PanelLeftClose,
  PanelLeftOpen,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Trash2,
} from "lucide-react";
import { LevaPanel, button, folder, useControls, useCreateStore } from "leva";
import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { htmlDeckSlides } from "@/components/presentation/deck/html-deck-data";
import type { DeckSlide } from "@/components/presentation/deck/types";
import { DeckSlideRenderer } from "@/components/presentation/renderers/DeckSlideRenderer";
import {
  deriveLiveRecommendation,
  usePresentationStore,
  type ComparatorContext,
  type ComparatorPriority,
  type ComparatorTask,
} from "@/components/presentation/state/presentation-store";
import { DeckLegend, DeckSeparator } from "@/components/presentation/slide-registry";
import { Button } from "@/components/ui/button";

const BUILD_STEPS_BY_ID: Record<string, number> = {
  s31: 2,
  s36: 2,
};

const TEXT_LIST_KEYS = ["bullets", "good", "bad", "cases", "chips", "headers"] as const;
type TextListKey = (typeof TEXT_LIST_KEYS)[number];

const LIVE_SCENE_DEFAULTS = {
  zoom: 1,
  offsetX: 0,
  offsetY: 0,
  transitionDuration: 0.3,
  tiltX: 0,
  tiltY: 0,
  saturation: 1,
  contrast: 1,
  brightness: 1,
  slideHeight: 98,
  maxWidth: 1360,
};

const COMPARATOR_TASK_OPTIONS: ComparatorTask[] = ["Docencia", "Investigación", "Programación", "Guardia clínica"];
const COMPARATOR_PRIORITY_OPTIONS: ComparatorPriority[] = ["Precisión", "Velocidad", "Costo", "Privacidad"];
const COMPARATOR_CONTEXT_OPTIONS: ComparatorContext[] = ["Hospital", "Clase", "Investigación", "Desarrollo"];

function getBuildSteps(slide: DeckSlide) {
  if (slide.type === "usecase") return 2;
  if (slide.type === "split") return 2;
  if (slide.type === "table") return 2;
  return BUILD_STEPS_BY_ID[slide.id] ?? 1;
}

function reorderArray<T>(items: T[], from: number, to: number) {
  const result = [...items];
  const [moved] = result.splice(from, 1);
  result.splice(to, 0, moved);
  return result;
}

function readTextList(slide: DeckSlide, key: TextListKey): string[] {
  const value = (slide as Record<string, unknown>)[key];
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

export default function Home() {
  const levaStore = useCreateStore();
  const searchParams = useSearchParams();
  const isPrintMode = searchParams?.get("print") === "1";
  const isAutoPrint = searchParams?.get("autoprint") === "1";
  const [deckSlides, setDeckSlides] = useState<DeckSlide[]>(htmlDeckSlides);
  const [index, setIndex] = useState(0);
  const [buildStep, setBuildStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const [isEditMode, setIsEditMode] = useState(false);
  const [isLevaEnabled, setIsLevaEnabled] = useState(false);
  const [isLevaCollapsed, setIsLevaCollapsed] = useState(false);
  const [levaPosition, setLevaPosition] = useState({ x: 20, y: 108 });
  const [isPanelCollapsed, setIsPanelCollapsed] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [editorError, setEditorError] = useState<string | null>(null);
  const [editorStatus, setEditorStatus] = useState<string | null>(null);
  const [dashboardFilter, setDashboardFilter] = useState("");

  const [dragSlideIndex, setDragSlideIndex] = useState<number | null>(null);
  const [dragTextKey, setDragTextKey] = useState<TextListKey | null>(null);
  const [dragTextIndex, setDragTextIndex] = useState<number | null>(null);

  const isDashboardOpen = usePresentationStore((state) => state.dashboardOpen);
  const toggleDashboard = usePresentationStore((state) => state.toggleDashboard);
  const setDashboardOpen = usePresentationStore((state) => state.setDashboardOpen);
  const visitedDeckIds = usePresentationStore((state) => state.visitedDeckIds);
  const markVisited = usePresentationStore((state) => state.markVisited);
  const comparatorSelection = usePresentationStore((state) => state.comparator);
  const setComparatorSelection = usePresentationStore((state) => state.setComparatorSelection);

  const initialSerializedDeck = useMemo(() => JSON.stringify(htmlDeckSlides), []);
  const lastSavedSerializedRef = useRef(initialSerializedDeck);

  const total = deckSlides.length;
  const current = deckSlides[index] ?? deckSlides[0];
  const currentBuildSteps = current ? getBuildSteps(current) : 1;
  const progress = useMemo(() => (total ? ((index + 1) / total) * 100 : 0), [index, total]);
  const serializedDeck = useMemo(() => JSON.stringify(deckSlides), [deckSlides]);
  const isEditingActive = isEditMode || isLevaEnabled;
  const visitedSet = useMemo(() => new Set(visitedDeckIds), [visitedDeckIds]);
  const sectionGroups = useMemo(() => {
    const map = new Map<string, Array<{ slide: DeckSlide; slideIndex: number }>>();
    deckSlides.forEach((slide, slideIndex) => {
      const section = slide.section || "General";
      const currentSection = map.get(section) ?? [];
      currentSection.push({ slide, slideIndex });
      map.set(section, currentSection);
    });
    return Array.from(map.entries()).map(([section, slides]) => ({ section, slides }));
  }, [deckSlides]);
  const filteredSectionGroups = useMemo(() => {
    const query = dashboardFilter.trim().toLowerCase();
    if (!query) return sectionGroups;
    return sectionGroups
      .map((group) => ({
        ...group,
        slides: group.slides.filter(({ slide }) => {
          const haystack = `${slide.title} ${slide.subtitle ?? ""} ${slide.section}`.toLowerCase();
          return haystack.includes(query);
        }),
      }))
      .filter((group) => group.slides.length > 0);
  }, [dashboardFilter, sectionGroups]);
  const liveRecommendation = useMemo(() => deriveLiveRecommendation(comparatorSelection), [comparatorSelection]);

  const loadSlidesFromApi = useCallback(async () => {
    try {
      const response = await fetch("/api/slides", { method: "GET" });
      if (!response.ok) return;
      const payload = (await response.json()) as { slides?: DeckSlide[] };
      if (Array.isArray(payload.slides) && payload.slides.length > 0) {
        setDeckSlides(payload.slides);
        const loadedSerialized = JSON.stringify(payload.slides);
        lastSavedSerializedRef.current = loadedSerialized;
        setHasUnsavedChanges(false);
      }
    } catch {
      // fallback: keep local imported slides
    }
  }, []);

  useEffect(() => {
    void loadSlidesFromApi();
  }, [loadSlidesFromApi]);

  useEffect(() => {
    if (index > total - 1) {
      setIndex(Math.max(total - 1, 0));
      setBuildStep(0);
    }
  }, [index, total]);

  useEffect(() => {
    if (!current?.id) return;
    markVisited(current.id);
  }, [current?.id, markVisited]);

  useEffect(() => {
    if (!isPrintMode || !isAutoPrint) return;
    const timer = window.setTimeout(() => {
      window.print();
    }, 500);
    const handleAfterPrint = () => {
      if (isAutoPrint) {
        window.close();
      }
    };
    window.addEventListener("afterprint", handleAfterPrint);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("afterprint", handleAfterPrint);
    };
  }, [isAutoPrint, isPrintMode]);

  useEffect(() => {
    setHasUnsavedChanges(serializedDeck !== lastSavedSerializedRef.current);
  }, [serializedDeck]);

  const updateCurrentSlide = useCallback(
    (updater: (slide: DeckSlide) => DeckSlide) => {
      setDeckSlides((prev) => prev.map((slide, slideIndex) => (slideIndex === index ? updater(slide) : slide)));
    },
    [index],
  );

  const setCurrentTextField = useCallback(
    (field: "title" | "subtitle" | "section" | "panelTitle" | "panelText", value: string) => {
      updateCurrentSlide((slide) => {
        const previous = (slide[field] ?? "") as string;
        if (previous === value) return slide;
        return {
          ...slide,
          [field]: value,
        };
      });
    },
    [updateCurrentSlide],
  );

  const setTextList = useCallback(
    (key: TextListKey, list: string[]) => {
      updateCurrentSlide((slide) => {
        const currentList = readTextList(slide, key);
        const isSame =
          currentList.length === list.length && currentList.every((entry, entryIndex) => entry === list[entryIndex]);
        if (isSame) return slide;
        return {
          ...slide,
          [key]: list,
        };
      });
    },
    [updateCurrentSlide],
  );

  const quickBullets = useMemo(() => (current ? readTextList(current, "bullets").slice(0, 3) : []), [current]);
  const quickCases = useMemo(() => (current ? readTextList(current, "cases").slice(0, 2) : []), [current]);

  const [sceneControls, setSceneControls] = useControls(
    "Escena en vivo",
    () => ({
      zoom: {
        value: LIVE_SCENE_DEFAULTS.zoom,
        min: 0.86,
        max: 1.18,
        step: 0.01,
        label: "Zoom",
      },
      offsetX: {
        value: LIVE_SCENE_DEFAULTS.offsetX,
        min: -220,
        max: 220,
        step: 1,
        label: "X",
      },
      offsetY: {
        value: LIVE_SCENE_DEFAULTS.offsetY,
        min: -170,
        max: 170,
        step: 1,
        label: "Y",
      },
      tiltX: {
        value: LIVE_SCENE_DEFAULTS.tiltX,
        min: -8,
        max: 8,
        step: 0.1,
        label: "Tilt X",
      },
      tiltY: {
        value: LIVE_SCENE_DEFAULTS.tiltY,
        min: -8,
        max: 8,
        step: 0.1,
        label: "Tilt Y",
      },
      slideHeight: {
        value: LIVE_SCENE_DEFAULTS.slideHeight,
        min: 82,
        max: 99,
        step: 0.5,
        label: "Alto slide %",
      },
      maxWidth: {
        value: LIVE_SCENE_DEFAULTS.maxWidth,
        min: 980,
        max: 1640,
        step: 10,
        label: "Ancho escenario",
      },
      saturation: {
        value: LIVE_SCENE_DEFAULTS.saturation,
        min: 0.7,
        max: 1.5,
        step: 0.01,
        label: "Saturación",
      },
      contrast: {
        value: LIVE_SCENE_DEFAULTS.contrast,
        min: 0.8,
        max: 1.35,
        step: 0.01,
        label: "Contraste",
      },
      brightness: {
        value: LIVE_SCENE_DEFAULTS.brightness,
        min: 0.8,
        max: 1.22,
        step: 0.01,
        label: "Brillo",
      },
      transitionDuration: {
        value: LIVE_SCENE_DEFAULTS.transitionDuration,
        min: 0.16,
        max: 0.95,
        step: 0.01,
        label: "Transición",
      },
    }),
    { store: levaStore },
  );
  const effectiveScene = isLevaEnabled ? sceneControls : LIVE_SCENE_DEFAULTS;

  const resetLiveScene = useCallback(() => {
    setSceneControls({
      zoom: LIVE_SCENE_DEFAULTS.zoom,
      offsetX: LIVE_SCENE_DEFAULTS.offsetX,
      offsetY: LIVE_SCENE_DEFAULTS.offsetY,
      tiltX: LIVE_SCENE_DEFAULTS.tiltX,
      tiltY: LIVE_SCENE_DEFAULTS.tiltY,
      slideHeight: LIVE_SCENE_DEFAULTS.slideHeight,
      maxWidth: LIVE_SCENE_DEFAULTS.maxWidth,
      saturation: LIVE_SCENE_DEFAULTS.saturation,
      contrast: LIVE_SCENE_DEFAULTS.contrast,
      brightness: LIVE_SCENE_DEFAULTS.brightness,
      transitionDuration: LIVE_SCENE_DEFAULTS.transitionDuration,
    });
    setLevaPosition({ x: 20, y: 108 });
    setIsLevaCollapsed(false);
    setEditorStatus("Escena restablecida.");
    setTimeout(() => setEditorStatus(null), 1800);
  }, [setSceneControls]);

  useControls(
    "Atajos escena",
    () => ({
      Restablecer: button(() => resetLiveScene()),
    }),
    { store: levaStore },
    [resetLiveScene],
  );

  useControls(
    "Edición rápida",
    () => ({
      sección: {
        value: current?.section ?? "",
        label: "Sección",
        onChange: (value: string) => {
          if (!isLevaEnabled || !current) return;
          setCurrentTextField("section", value);
        },
      },
      título: {
        value: current?.title ?? "",
        label: "Título",
        onChange: (value: string) => {
          if (!isLevaEnabled || !current) return;
          setCurrentTextField("title", value);
        },
      },
      subtítulo: {
        value: current?.subtitle ?? "",
        label: "Subtítulo",
        onChange: (value: string) => {
          if (!isLevaEnabled || !current) return;
          setCurrentTextField("subtitle", value);
        },
      },
      ...(current?.panelTitle !== undefined || current?.panelText !== undefined
        ? {
            panel: folder(
              {
                "Panel título": {
                  value: current?.panelTitle ?? "",
                  onChange: (value: string) => {
                    if (!isLevaEnabled || !current) return;
                    setCurrentTextField("panelTitle", value);
                  },
                },
                "Panel texto": {
                  value: current?.panelText ?? "",
                  onChange: (value: string) => {
                    if (!isLevaEnabled || !current) return;
                    setCurrentTextField("panelText", value);
                  },
                },
              },
              { collapsed: true },
            ),
          }
        : {}),
      ...(quickBullets.length
        ? {
            bullets: folder(
              Object.fromEntries(
                quickBullets.map((value, idx) => [
                  `Bullet ${idx + 1}`,
                  {
                    value,
                    onChange: (nextValue: string) => {
                      if (!isLevaEnabled || !current) return;
                      const list = readTextList(current, "bullets");
                      if (!list.length) return;
                      const next = [...list];
                      next[idx] = nextValue;
                      setTextList("bullets", next);
                    },
                  },
                ]),
              ),
              { collapsed: true },
            ),
          }
        : {}),
      ...(quickCases.length
        ? {
            casos: folder(
              Object.fromEntries(
                quickCases.map((value, idx) => [
                  `Caso ${idx + 1}`,
                  {
                    value,
                    onChange: (nextValue: string) => {
                      if (!isLevaEnabled || !current) return;
                      const list = readTextList(current, "cases");
                      if (!list.length) return;
                      const next = [...list];
                      next[idx] = nextValue;
                      setTextList("cases", next);
                    },
                  },
                ]),
              ),
              { collapsed: true },
            ),
          }
        : {}),
    }),
    { store: levaStore },
    [
      current?.id,
      current?.section,
      current?.title,
      current?.subtitle,
      current?.panelTitle,
      current?.panelText,
      JSON.stringify(quickBullets),
      JSON.stringify(quickCases),
      isLevaEnabled,
    ],
  );

  const goNext = useCallback(() => {
    if (!current) return;

    const maxSteps = getBuildSteps(current);
    if (buildStep < maxSteps - 1) {
      setBuildStep((prev) => Math.min(prev + 1, maxSteps - 1));
      return;
    }

    if (index < total - 1) {
      setDirection(1);
      setIndex(index + 1);
      setBuildStep(0);
    }
  }, [buildStep, current, index, total]);

  const goPrev = useCallback(() => {
    if (!current) return;

    if (buildStep > 0) {
      setBuildStep((prev) => Math.max(prev - 1, 0));
      return;
    }

    if (index > 0) {
      const previousIndex = index - 1;
      const previousBuildSteps = getBuildSteps(deckSlides[previousIndex]);
      setDirection(-1);
      setIndex(previousIndex);
      setBuildStep(Math.max(previousBuildSteps - 1, 0));
    }
  }, [buildStep, current, deckSlides, index]);

  const jumpToSlide = useCallback(
    (targetIndex: number) => {
      if (targetIndex < 0 || targetIndex >= total) return;
      if (targetIndex === index) return;
      setDirection(targetIndex > index ? 1 : -1);
      setIndex(targetIndex);
      setBuildStep(0);
    },
    [index, total],
  );

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // no-op
    }
  }, []);

  const handleExportPdf = useCallback(() => {
    if (typeof window === "undefined") return;
    const url = new URL(window.location.href);
    url.searchParams.set("print", "1");
    url.searchParams.set("autoprint", "1");
    window.open(url.toString(), "_blank", "noopener,noreferrer");
  }, []);

  const saveDeck = useCallback(
    async (options?: { silent?: boolean; reason?: "manual" | "auto" }) => {
      if (isSaving) return;
      if (!hasUnsavedChanges && options?.reason !== "manual") return;

      if (!options?.silent) {
        setEditorError(null);
        setEditorStatus(null);
      }
      setIsSaving(true);

      try {
        const response = await fetch("/api/slides", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ slides: deckSlides }),
        });

        const payload = (await response.json()) as { error?: string };
        if (!response.ok) {
          throw new Error(payload.error ?? "No se pudo guardar el deck.");
        }

        const now = new Date();
        lastSavedSerializedRef.current = JSON.stringify(deckSlides);
        setHasUnsavedChanges(false);
        setLastSavedAt(now.toLocaleTimeString());

        if (options?.reason === "auto") {
          setEditorStatus("Autoguardado en archivo.");
        } else {
          setEditorStatus("Cambios guardados en archivo.");
        }
        setTimeout(() => setEditorStatus(null), 2200);
      } catch (error) {
        const message = error instanceof Error ? error.message : "Error desconocido al guardar";
        setEditorError(message);
      } finally {
        setIsSaving(false);
      }
    },
    [deckSlides, hasUnsavedChanges, isSaving],
  );

  const resetDeckFromFile = useCallback(async () => {
    await loadSlidesFromApi();
    setEditorError(null);
    setEditorStatus("Deck recargado desde archivo.");
    setTimeout(() => setEditorStatus(null), 2200);
  }, [loadSlidesFromApi]);

  const handleSlideDrop = useCallback(
    (targetIndex: number) => {
      if (dragSlideIndex === null || dragSlideIndex === targetIndex) return;

      setDeckSlides((prev) => reorderArray(prev, dragSlideIndex, targetIndex));
      setIndex(targetIndex);
      setBuildStep(0);
      setDragSlideIndex(null);
    },
    [dragSlideIndex],
  );

  const handleTextDrop = useCallback(
    (key: TextListKey, targetIndex: number) => {
      if (!current) return;
      if (dragTextKey !== key || dragTextIndex === null || dragTextIndex === targetIndex) return;

      const list = readTextList(current, key);
      if (!list.length) return;

      const reordered = reorderArray(list, dragTextIndex, targetIndex);
      setTextList(key, reordered);
      setDragTextIndex(null);
      setDragTextKey(null);
    },
    [current, dragTextIndex, dragTextKey, setTextList],
  );

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTypingTarget = Boolean(
        target && (target.tagName === "TEXTAREA" || target.tagName === "INPUT" || target.isContentEditable),
      );

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s" && isEditingActive) {
        event.preventDefault();
        void saveDeck({ reason: "manual" });
        return;
      }

      if (event.key === "Escape" && (isEditMode || isLevaEnabled)) {
        setIsEditMode(false);
        setIsLevaEnabled(false);
        return;
      }

      if (isTypingTarget) return;

      if (["ArrowRight", "ArrowDown", " ", "PageDown"].includes(event.key)) {
        event.preventDefault();
        goNext();
      }
      if (["ArrowLeft", "ArrowUp", "Backspace", "PageUp"].includes(event.key)) {
        event.preventDefault();
        goPrev();
      }
      if (event.key.toLowerCase() === "f") {
        event.preventDefault();
        void toggleFullscreen();
      }
      if (event.key.toLowerCase() === "e") {
        event.preventDefault();
        setIsEditMode((prev) => !prev);
      }
      if (event.key.toLowerCase() === "l") {
        event.preventDefault();
        setIsLevaEnabled((prev) => {
          const next = !prev;
          if (next) setIsLevaCollapsed(false);
          return next;
        });
      }
      if (event.key.toLowerCase() === "d") {
        event.preventDefault();
        toggleDashboard();
      }
      if (event.key.toLowerCase() === "r") {
        event.preventDefault();
        resetLiveScene();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    goNext,
    goPrev,
    isEditMode,
    isEditingActive,
    isLevaEnabled,
    resetLiveScene,
    saveDeck,
    toggleDashboard,
    toggleFullscreen,
  ]);

  useEffect(() => {
    if (!isEditingActive) return;
    if (!hasUnsavedChanges) return;

    const timeoutId = window.setTimeout(() => {
      void saveDeck({ silent: true, reason: "auto" });
    }, 1100);

    return () => window.clearTimeout(timeoutId);
  }, [deckSlides, hasUnsavedChanges, isEditingActive, saveDeck]);

  useEffect(() => {
    const onVisibilityChange = () => {
      if (document.visibilityState === "hidden" && hasUnsavedChanges) {
        void saveDeck({ silent: true, reason: "auto" });
      }
    };

    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, [hasUnsavedChanges, saveDeck]);

  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!hasUnsavedChanges) return;
      event.preventDefault();
      event.returnValue = "";
    };

    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [hasUnsavedChanges]);

  useEffect(() => {
    const onFullscreenChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFullscreenChange);
    onFullscreenChange();
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  if (!current) {
    return <div className="p-6 text-[#12305f]">No hay diapositivas para mostrar.</div>;
  }

  const availableTextLists = TEXT_LIST_KEYS.filter((key) => readTextList(current, key).length > 0);
  const fullscreenScaleBoost = isFullscreen ? 1 : 1;
  const fullscreenHeightBoost = isFullscreen ? 1 : 1;
  const sceneScale = effectiveScene.zoom * fullscreenScaleBoost;
  const sceneOffsetX = isFullscreen ? 0 : effectiveScene.offsetX;
  const sceneOffsetY = isFullscreen ? 0 : effectiveScene.offsetY;
  const sceneTiltX = isFullscreen ? 0 : effectiveScene.tiltX;
  const sceneTiltY = isFullscreen ? 0 : effectiveScene.tiltY;
  const sceneHeight = isFullscreen ? 100 : Math.min(100, effectiveScene.slideHeight * fullscreenHeightBoost);
  const sceneMaxWidth = isFullscreen ? "100%" : `${effectiveScene.maxWidth}px`;
  const fullscreenFrameStyle = isFullscreen
    ? {
        width: "min(calc((100vh - 66px) * 16 / 9), calc(100vw - 20px))",
        height: "min(calc(100vh - 66px), calc((100vw - 20px) * 9 / 16))",
      }
    : null;

  if (isPrintMode) {
    return (
      <div className="print-mode min-h-screen bg-white text-[#0b1f44]">
        <main className="mx-auto w-full max-w-[1280px] px-4 py-6">
          {deckSlides.map((slide, slideIndex) => {
            const maxSteps = Math.max(getBuildSteps(slide) - 1, 0);
            return (
              <section key={slide.id} className="print-page mb-6">
                <div className="aspect-[16/9] w-full overflow-hidden rounded-[28px] border border-[#ccd7e7] bg-white shadow-[0_12px_30px_rgba(15,23,42,0.12)]">
                  <DeckSlideRenderer slide={slide} index={slideIndex} total={deckSlides.length} buildStep={maxSteps} />
                </div>
              </section>
            );
          })}
        </main>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#e9edf3] text-[#0b1f44]">
      <header className={`pointer-events-none absolute inset-x-0 top-0 z-30 ${isFullscreen ? "px-2 pt-1.5 md:px-3" : "px-4 pt-3 md:px-8"}`}>
        <div
          className={`pointer-events-auto mx-auto flex w-full items-center justify-between border border-[#ccd7e7] bg-[rgba(248,250,252,0.94)] px-3 shadow-[0_6px_16px_rgba(15,23,42,0.08)] ${
            isFullscreen ? "max-w-full rounded-lg py-1.5" : "max-w-[1280px] rounded-xl py-2"
          }`}
        >
          {!isFullscreen ? <DeckLegend /> : <span className="text-xs font-semibold text-[#5f7b9d]">{current.section}</span>}
          <div className="ml-auto flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => toggleDashboard()}
              className="border-[#b6c6de] bg-white text-[#102a56] hover:bg-[#eef4ff]"
              title={isDashboardOpen ? "Ocultar dashboard (D)" : "Mostrar dashboard (D)"}
            >
              {isDashboardOpen ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
            </Button>
            <Button
              variant={isEditMode ? "default" : "outline"}
              size="sm"
              onClick={() => setIsEditMode((prev) => !prev)}
              className={
                isEditMode
                  ? "bg-[#2f6cd7] text-white hover:bg-[#2559b5]"
                  : "border-[#b6c6de] bg-white text-[#102a56] hover:bg-[#eef4ff]"
              }
              title="Modo edición (E)"
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant={isLevaEnabled ? "default" : "outline"}
              size="sm"
              onClick={() =>
                setIsLevaEnabled((prev) => {
                  const next = !prev;
                  if (next) setIsLevaCollapsed(false);
                  return next;
                })
              }
              className={
                isLevaEnabled
                  ? "bg-[#1f8f5f] text-white hover:bg-[#18724c]"
                  : "border-[#b6c6de] bg-white text-[#102a56] hover:bg-[#eef4ff]"
              }
              title="Panel Leva (L)"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={resetLiveScene}
              className="border-[#b6c6de] bg-white text-[#102a56] hover:bg-[#eef4ff]"
              title="Restablecer escena (R)"
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportPdf}
              className="border-[#b6c6de] bg-white text-[#102a56] hover:bg-[#eef4ff]"
              title="Exportar PDF"
            >
              <FileDown className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => void toggleFullscreen()}
              className="border-[#b6c6de] bg-white text-[#102a56] hover:bg-[#eef4ff]"
              title={isFullscreen ? "Salir de pantalla completa (F)" : "Pantalla completa (F)"}
            >
              {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={goPrev}
              disabled={index === 0 && buildStep === 0}
              className="border-[#b6c6de] bg-white text-[#102a56] hover:bg-[#eef4ff]"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <p className="min-w-24 text-center text-sm font-semibold text-[#6a84a9]">
              Slide {index + 1}/{total}
            </p>
            {isEditingActive ? (
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  hasUnsavedChanges ? "bg-[#fff4e5] text-[#a05a00]" : "bg-[#edf9f0] text-[#18613a]"
                }`}
              >
                {hasUnsavedChanges ? "Sin guardar" : "Guardado"}
              </span>
            ) : null}
            {isLevaEnabled ? (
              <span className="rounded-full bg-[#e8f3ee] px-2 py-0.5 text-[11px] font-semibold text-[#146c43]">
                Leva activo
              </span>
            ) : null}
            <Button
              variant="outline"
              size="sm"
              onClick={goNext}
              disabled={index === total - 1 && buildStep >= currentBuildSteps - 1}
              className="border-[#b6c6de] bg-white text-[#102a56] hover:bg-[#eef4ff]"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {isDashboardOpen && !isFullscreen ? (
        <aside
          className={`fixed left-3 z-40 w-[300px] rounded-xl border border-[#bfd0e6] bg-[rgba(248,250,252,0.985)] p-3 shadow-[0_8px_24px_rgba(15,23,42,0.12)] ${
            isFullscreen ? "top-12 h-[calc(100vh-60px)]" : "top-20 h-[calc(100vh-118px)]"
          }`}
        >
          <div className="mb-2 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="flex items-center gap-1 text-sm font-bold text-[#12305f]">
                <LayoutDashboard className="h-4 w-4 text-[#2f6cd7]" />
                Dashboard clínico
              </p>
              <p className="text-[11px] text-[#5a7598]">
                Navegación no lineal · {visitedSet.size}/{total} vistas
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setDashboardOpen(false)}
              className="h-7 border-[#b6c6de] bg-white px-2 text-[#102a56] hover:bg-[#eef4ff]"
              title="Colapsar dashboard"
            >
              <PanelLeftClose className="h-4 w-4" />
            </Button>
          </div>

          <div className="mb-2 rounded-lg border border-[#d7e3f2] bg-white p-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.07em] text-[#4b6e9b]">Estado compartido</p>
            <div className="mt-2 grid gap-1.5">
              <label className="text-[11px] font-semibold text-[#59779c]">
                Tarea
                <select
                  value={comparatorSelection.task}
                  onChange={(event) => setComparatorSelection({ task: event.target.value as ComparatorTask })}
                  className="mt-1 h-8 w-full rounded-md border border-[#c9d9ee] bg-white px-2 text-xs text-[#12305f] outline-none focus:border-[#87aee5]"
                >
                  {COMPARATOR_TASK_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-[11px] font-semibold text-[#59779c]">
                Prioridad
                <select
                  value={comparatorSelection.priority}
                  onChange={(event) => setComparatorSelection({ priority: event.target.value as ComparatorPriority })}
                  className="mt-1 h-8 w-full rounded-md border border-[#c9d9ee] bg-white px-2 text-xs text-[#12305f] outline-none focus:border-[#87aee5]"
                >
                  {COMPARATOR_PRIORITY_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-[11px] font-semibold text-[#59779c]">
                Contexto
                <select
                  value={comparatorSelection.context}
                  onChange={(event) => setComparatorSelection({ context: event.target.value as ComparatorContext })}
                  className="mt-1 h-8 w-full rounded-md border border-[#c9d9ee] bg-white px-2 text-xs text-[#12305f] outline-none focus:border-[#87aee5]"
                >
                  {COMPARATOR_CONTEXT_OPTIONS.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="mt-2 rounded-md border border-[#dce7f5] bg-[#f8fbff] px-2 py-1.5">
              <p className="text-[11px] font-bold text-[#2f6cd7]">Recomendación viva: {liveRecommendation.model}</p>
              <p className="text-[10px] text-[#52739c]">{liveRecommendation.action}</p>
            </div>
          </div>

          <div className="mb-2 rounded-lg border border-[#d7e3f2] bg-white p-2">
            <label className="text-[11px] font-bold uppercase tracking-[0.07em] text-[#4b6e9b]">
              Buscar diapositiva
              <input
                value={dashboardFilter}
                onChange={(event) => setDashboardFilter(event.target.value)}
                placeholder="Título, sección…"
                className="mt-1 h-8 w-full rounded-md border border-[#c9d9ee] px-2 text-xs text-[#12305f] outline-none focus:border-[#87aee5]"
              />
            </label>
          </div>

          <div className="h-[calc(100%-18.8rem)] space-y-2 overflow-y-auto pr-1">
            {filteredSectionGroups.map((group) => (
              <section key={group.section} className="rounded-lg border border-[#d7e3f2] bg-white p-2">
                <p className="mb-1.5 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.07em] text-[#4b6e9b]">
                  <span>{group.section}</span>
                  <span className="rounded-full bg-[#eef4ff] px-2 py-0.5 text-[10px] text-[#2f6cd7]">{group.slides.length}</span>
                </p>
                <div className="space-y-1">
                  {group.slides.map(({ slide, slideIndex }) => {
                    const isCurrent = slideIndex === index;
                    const wasVisited = visitedSet.has(slide.id);
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => jumpToSlide(slideIndex)}
                        className={`w-full rounded-md border px-2 py-1.5 text-left text-xs transition ${
                          isCurrent
                            ? "border-[#8db2ea] bg-[#eef5ff] text-[#143664]"
                            : "border-[#d9e5f5] bg-[#fafcff] text-[#43648b] hover:bg-[#f2f7ff]"
                        }`}
                      >
                        <span className="flex items-start gap-1.5">
                          <span
                            className={`mt-1 inline-flex h-1.5 w-1.5 shrink-0 rounded-full ${
                              wasVisited ? "bg-[#0f9f74]" : "bg-[#c2d1e6]"
                            }`}
                          />
                          <span className="min-w-0">
                            <span className="block line-clamp-1 font-semibold">
                              {slideIndex + 1}. {slide.title}
                            </span>
                            <span className="line-clamp-1 text-[10px] text-[#6682a7]">{slide.subtitle ?? slide.section}</span>
                          </span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </section>
            ))}

            {filteredSectionGroups.length === 0 ? (
              <p className="rounded-md border border-[#d9e5f5] bg-white px-2 py-2 text-xs text-[#5f7b9d]">
                No hay diapositivas con ese filtro.
              </p>
            ) : null}
          </div>
        </aside>
      ) : !isFullscreen ? (
        <div className={`fixed left-3 z-40 ${isFullscreen ? "top-14" : "top-24"}`}>
          <Button
            variant="default"
            size="sm"
            onClick={() => setDashboardOpen(true)}
            className="bg-[#2f6cd7] text-white hover:bg-[#2559b5]"
            title="Abrir dashboard (D)"
          >
            <PanelLeftOpen className="h-4 w-4" />
          </Button>
        </div>
      ) : null}

      <main
        className={`relative z-10 h-screen ${
          isFullscreen ? "px-1 pb-1 pt-11 md:px-1.5 md:pt-11 md:pb-1.5" : "px-4 pb-20 pt-16 md:px-8 md:pb-24 md:pt-20"
        } ${
          isDashboardOpen && !isFullscreen ? "md:pl-[320px]" : ""
        } ${
          isEditMode && !isPanelCollapsed && !isFullscreen ? "md:pr-[436px]" : ""
        }`}
      >
        <div
          className="mx-auto flex h-full w-full items-center justify-center"
          style={{
            maxWidth: sceneMaxWidth,
            transform: `perspective(1800px) translate(${sceneOffsetX}px, ${sceneOffsetY}px) scale(${sceneScale}) rotateX(${sceneTiltX}deg) rotateY(${sceneTiltY}deg)`,
            transformOrigin: "center center",
            transition: "transform 120ms ease-out",
          }}
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              className="w-full"
              style={{
                ...(fullscreenFrameStyle ?? { height: `${sceneHeight}%` }),
                filter: `saturate(${effectiveScene.saturation}) contrast(${effectiveScene.contrast}) brightness(${effectiveScene.brightness})`,
              }}
              initial={{ opacity: 0, x: direction > 0 ? 34 : -34, y: 8, scale: 0.995 }}
              animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: direction > 0 ? -34 : 34, y: -8, scale: 0.995 }}
              transition={{ duration: effectiveScene.transitionDuration, ease: "easeOut" }}
            >
              <DeckSlideRenderer slide={current} index={index} total={total} buildStep={buildStep} />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {isEditMode && isPanelCollapsed && !isFullscreen ? (
        <div className="fixed right-4 top-1/2 z-40 -translate-y-1/2">
          <Button
            variant="default"
            size="sm"
            onClick={() => setIsPanelCollapsed(false)}
            className="bg-[#2f6cd7] text-white hover:bg-[#2559b5]"
            title="Abrir panel de edición"
          >
            <ChevronsLeft className="h-4 w-4" />
          </Button>
        </div>
      ) : null}

      {isEditMode && !isPanelCollapsed && !isFullscreen ? (
        <aside className="fixed right-4 top-20 z-40 h-[calc(100vh-160px)] w-[408px] rounded-xl border border-[#bfd0e6] bg-[rgba(248,250,252,0.985)] p-3 shadow-[0_8px_24px_rgba(15,23,42,0.12)]">
          <div className="mb-2 flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-bold text-[#12305f]">Editor visual</p>
              <p className="text-xs text-[#5a7598]">
                {current.id} · slide {index + 1}/{total}
              </p>
              <p className="text-[11px] text-[#6a84a9]">
                {hasUnsavedChanges ? "Cambios pendientes..." : `Persistido${lastSavedAt ? ` (${lastSavedAt})` : ""}`}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="sm"
                onClick={() => void resetDeckFromFile()}
                className="border-[#b6c6de] bg-white text-[#102a56] hover:bg-[#eef4ff]"
                title="Recargar desde archivo"
              >
                <RotateCcwFallback />
              </Button>
              <Button
                variant="default"
                size="sm"
                onClick={() => void saveDeck({ reason: "manual" })}
                disabled={isSaving}
                className="bg-[#2f6cd7] text-white hover:bg-[#2559b5]"
                title="Guardar cambios (Ctrl/Cmd+S)"
              >
                <Save className="h-3.5 w-3.5" />
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsPanelCollapsed(true)}
                className="border-[#b6c6de] bg-white text-[#102a56] hover:bg-[#eef4ff]"
                title="Colapsar panel"
              >
                <ChevronsRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {editorError ? <div className="mb-2 rounded-md border border-[#f3b0b0] bg-[#fff1f1] px-2 py-1 text-xs text-[#9f1c1c]">{editorError}</div> : null}
          {editorStatus ? <div className="mb-2 rounded-md border border-[#9fd1af] bg-[#edf9f0] px-2 py-1 text-xs text-[#18613a]">{editorStatus}</div> : null}

          <div className="h-[calc(100%-78px)] space-y-3 overflow-y-auto pr-1">
            <section className="rounded-lg border border-[#d5e2f3] bg-white p-2">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.07em] text-[#59779c]">Orden de diapositivas</p>
              <div className="max-h-44 space-y-1 overflow-y-auto">
                {deckSlides.map((slide, slideIndex) => (
                  <div
                    key={slide.id}
                    draggable
                    onDragStart={() => setDragSlideIndex(slideIndex)}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={() => handleSlideDrop(slideIndex)}
                    onClick={() => {
                      setIndex(slideIndex);
                      setBuildStep(0);
                    }}
                    className={`flex cursor-pointer items-center gap-2 rounded-md border px-2 py-1.5 text-xs ${
                      slideIndex === index
                        ? "border-[#8db2ea] bg-[#eef5ff] text-[#143664]"
                        : "border-[#d9e5f5] bg-[#fafcff] text-[#43648b] hover:bg-[#f2f7ff]"
                    }`}
                  >
                    <GripVertical className="h-3.5 w-3.5 shrink-0 text-[#7d9dc6]" />
                    <span className="font-semibold">{slideIndex + 1}.</span>
                    <span className="line-clamp-1">{slide.title}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-lg border border-[#d5e2f3] bg-white p-2">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.07em] text-[#59779c]">Texto principal</p>
              <label className="mb-1 block text-[11px] font-semibold text-[#5f7b9d]">Título</label>
              <textarea
                value={current.title}
                onChange={(event) => setCurrentTextField("title", event.target.value)}
                className="mb-2 h-14 w-full rounded-md border border-[#c7d8ee] p-2 text-xs text-[#12305f] outline-none focus:border-[#87aee5]"
              />

              <label className="mb-1 block text-[11px] font-semibold text-[#5f7b9d]">Subtítulo</label>
              <textarea
                value={current.subtitle ?? ""}
                onChange={(event) => setCurrentTextField("subtitle", event.target.value)}
                className="mb-2 h-12 w-full rounded-md border border-[#c7d8ee] p-2 text-xs text-[#12305f] outline-none focus:border-[#87aee5]"
              />

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#5f7b9d]">Sección</label>
                  <input
                    value={current.section}
                    onChange={(event) => setCurrentTextField("section", event.target.value)}
                    className="w-full rounded-md border border-[#c7d8ee] p-2 text-xs text-[#12305f] outline-none focus:border-[#87aee5]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-[#5f7b9d]">ID</label>
                  <input
                    value={current.id}
                    readOnly
                    className="w-full cursor-not-allowed rounded-md border border-[#d8e4f3] bg-[#f5f8fc] p-2 text-xs text-[#5f7b9d]"
                  />
                </div>
              </div>

              {current.panelTitle !== undefined || current.panelText !== undefined ? (
                <>
                  <label className="mb-1 mt-2 block text-[11px] font-semibold text-[#5f7b9d]">Panel título</label>
                  <input
                    value={current.panelTitle ?? ""}
                    onChange={(event) => setCurrentTextField("panelTitle", event.target.value)}
                    className="w-full rounded-md border border-[#c7d8ee] p-2 text-xs text-[#12305f] outline-none focus:border-[#87aee5]"
                  />

                  <label className="mb-1 mt-2 block text-[11px] font-semibold text-[#5f7b9d]">Panel texto</label>
                  <textarea
                    value={current.panelText ?? ""}
                    onChange={(event) => setCurrentTextField("panelText", event.target.value)}
                    className="h-16 w-full rounded-md border border-[#c7d8ee] p-2 text-xs text-[#12305f] outline-none focus:border-[#87aee5]"
                  />
                </>
              ) : null}
            </section>

            <section className="rounded-lg border border-[#d5e2f3] bg-white p-2">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.07em] text-[#59779c]">Listas de texto (drag & drop)</p>
              {availableTextLists.length === 0 ? (
                <p className="text-xs text-[#5f7b9d]">Esta diapositiva no tiene listas de texto editables rápidas.</p>
              ) : (
                <div className="space-y-2">
                  {availableTextLists.map((key) => {
                    const list = readTextList(current, key);
                    return (
                      <div key={key} className="rounded-md border border-[#dde8f6] bg-[#fbfdff] p-2">
                        <div className="mb-1 flex items-center justify-between">
                          <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#4b6e9b]">{key}</p>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setTextList(key, [...list, "Nuevo texto"])}
                            className="h-6 border-[#b6c6de] bg-white px-2 text-[#224671] hover:bg-[#eef4ff]"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                        <div className="space-y-1">
                          {list.map((item, listIndex) => (
                            <div
                              key={`${key}-${listIndex}`}
                              draggable
                              onDragStart={() => {
                                setDragTextKey(key);
                                setDragTextIndex(listIndex);
                              }}
                              onDragOver={(event) => event.preventDefault()}
                              onDrop={() => handleTextDrop(key, listIndex)}
                              className="flex items-center gap-1 rounded-md border border-[#d5e2f3] bg-white p-1"
                            >
                              <GripVertical className="h-3.5 w-3.5 shrink-0 text-[#7d9dc6]" />
                              <input
                                value={item}
                                onChange={(event) => {
                                  const next = [...list];
                                  next[listIndex] = event.target.value;
                                  setTextList(key, next);
                                }}
                                className="h-7 flex-1 rounded border border-[#c7d8ee] px-2 text-xs text-[#12305f] outline-none focus:border-[#87aee5]"
                              />
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => {
                                  const next = list.filter((_, idx) => idx !== listIndex);
                                  setTextList(key, next);
                                }}
                                className="h-7 border-[#e0b2b2] bg-white px-2 text-[#9b3a3a] hover:bg-[#fff2f2]"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </aside>
      ) : null}

      <LevaPanel
        store={levaStore}
        hidden={!isLevaEnabled}
        neverHide
        oneLineLabels={false}
        hideCopyButton
        collapsed={{ collapsed: isLevaCollapsed, onChange: setIsLevaCollapsed }}
        titleBar={{
          title: "Leva · Control en vivo",
          drag: true,
          filter: true,
          position: levaPosition,
          onDragEnd: (position) =>
            setLevaPosition((prev) => ({
              x: position.x ?? prev.x,
              y: position.y ?? prev.y,
            })),
        }}
        theme={{
          sizes: {
            rootWidth: "360px",
            controlWidth: "145px",
          },
          colors: {
            elevation1: "#ffffff",
            elevation2: "#f4f8ff",
            elevation3: "#e8f0fb",
            accent1: "#2f6cd7",
            accent2: "#1e4f9a",
            accent3: "#a7c2ee",
            highlight1: "#eff5ff",
            highlight2: "#2f6cd7",
            highlight3: "#0f2d59",
            vivid1: "#102a56",
          },
          radii: {
            xs: "5px",
            sm: "8px",
            lg: "13px",
          },
          fonts: {
            mono: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, Liberation Mono, Courier New, monospace",
            sans: "ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Helvetica Neue, Arial, Noto Sans, sans-serif",
          },
        }}
      />

      {!isFullscreen ? (
        <footer className="absolute inset-x-0 bottom-0 z-30 px-4 pb-3 md:px-8">
          <div className="mx-auto w-full max-w-[1280px] rounded-xl border border-[#ccd7e7] bg-[rgba(248,250,252,0.95)] px-4 py-2">
            <DeckSeparator />
            <div className="mt-2 flex items-center justify-between text-xs text-[#6a84a9]">
              <div className="flex items-center gap-2">
                <Keyboard className="h-3.5 w-3.5 text-[#2f6cd7]" />
                <span>Teclas: ←/→, ↑/↓, PageUp/PageDown, Espacio, F, E, L, D, R, Ctrl/Cmd+S</span>
              </div>
              <span className="line-clamp-1 text-[#4e6a8f]">{current.title}</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#d9e3f1]">
              <motion.div
                className="h-full rounded-full bg-[#2f6cd7]"
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.25, ease: "easeOut" }}
              />
            </div>
          </div>
        </footer>
      ) : null}
    </div>
  );
}

function RotateCcwFallback() {
  return <span className="text-[11px] font-bold">↺</span>;
}

