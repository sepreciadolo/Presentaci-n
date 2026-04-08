import type { ComponentType } from "react";
import type { DeckSlide } from "./deck/types";

export type SlideComponentProps = {
  buildStep: number;
};

export type SlideDefinition = {
  id: number;
  deckId: string;
  title: string;
  notes?: string;
  buildSteps: number;
  rawSlide: DeckSlide;
  Component: ComponentType<SlideComponentProps>;
};
