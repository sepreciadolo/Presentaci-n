import type { ComponentType } from "react";

export type SlideComponentProps = {
  buildStep: number;
};

export type SlideDefinition = {
  id: number;
  title: string;
  notes?: string;
  buildSteps: number;
  Component: ComponentType<SlideComponentProps>;
};
