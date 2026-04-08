"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Keyboard, Maximize2, Minimize2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";

import { DeckLegend, DeckSeparator, slides } from "@/components/presentation/slide-registry";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [index, setIndex] = useState(0);
  const [buildStep, setBuildStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const total = slides.length;
  const current = slides[index];
  const CurrentSlide = current.Component;
  const currentBuildSteps = current.buildSteps ?? 1;
  const progress = useMemo(() => ((index + 1) / total) * 100, [index, total]);

  const goNext = useCallback(() => {
    const maxSteps = slides[index]?.buildSteps ?? 1;
    if (buildStep < maxSteps - 1) {
      setBuildStep((prev) => Math.min(prev + 1, maxSteps - 1));
      return;
    }

    if (index < total - 1) {
      setDirection(1);
      setIndex(index + 1);
      setBuildStep(0);
    }
  }, [buildStep, index, total]);

  const goPrev = useCallback(() => {
    if (buildStep > 0) {
      setBuildStep((prev) => Math.max(prev - 1, 0));
      return;
    }

    if (index > 0) {
      const previousIndex = index - 1;
      const previousBuildSteps = slides[previousIndex]?.buildSteps ?? 1;
      setDirection(-1);
      setIndex(previousIndex);
      setBuildStep(Math.max(previousBuildSteps - 1, 0));
    }
  }, [buildStep, index]);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // no-op: some environments may block fullscreen APIs
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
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
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goNext, goPrev, toggleFullscreen]);

  useEffect(() => {
    const onFullscreenChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onFullscreenChange);
    onFullscreenChange();
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#e9edf3] text-[#0b1f44]">
      <header className="pointer-events-none absolute inset-x-0 top-0 z-30 px-4 pt-3 md:px-8">
        <div className="pointer-events-auto mx-auto flex w-full max-w-[1280px] items-center justify-between rounded-xl border border-[#ccd7e7] bg-[rgba(248,250,252,0.94)] px-3 py-2 shadow-[0_6px_16px_rgba(15,23,42,0.08)]">
          <DeckLegend />
          <div className="ml-auto flex items-center gap-2">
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
              {currentBuildSteps > 1 ? ` · Paso ${buildStep + 1}/${currentBuildSteps}` : ""}
            </p>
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

      <main className="relative z-10 h-screen px-4 pb-20 pt-16 md:px-8 md:pb-24 md:pt-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            className="mx-auto h-full max-w-[1280px]"
            initial={{ opacity: 0, x: direction > 0 ? 34 : -34, y: 8, scale: 0.995 }}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: direction > 0 ? -34 : 34, y: -8, scale: 0.995 }}
            transition={{ duration: 0.3, ease: "easeOut" }}
          >
            <CurrentSlide buildStep={buildStep} />
          </motion.div>
        </AnimatePresence>
      </main>

      <footer className="absolute inset-x-0 bottom-0 z-30 px-4 pb-3 md:px-8">
        <div className="mx-auto w-full max-w-[1280px] rounded-xl border border-[#ccd7e7] bg-[rgba(248,250,252,0.95)] px-4 py-2">
          <DeckSeparator />
          <div className="mt-2 flex items-center justify-between text-xs text-[#6a84a9]">
            <div className="flex items-center gap-2">
              <Keyboard className="h-3.5 w-3.5 text-[#2f6cd7]" />
              <span>Teclas: ←/→, ↑/↓, PageUp/PageDown, Espacio, F</span>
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
    </div>
  );
}
