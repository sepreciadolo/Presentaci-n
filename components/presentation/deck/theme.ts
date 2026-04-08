import type { ThemeKey } from "./types";

export type ThemeTokens = {
  accent: string;
  soft: string;
  border: string;
  panel: string;
  gradient: string;
};

export const THEMES: Record<ThemeKey, ThemeTokens> = {
  "theme-open": {
    accent: "#2f6cd7",
    soft: "#dbeafe",
    border: "#93c5fd",
    panel: "#eff6ff",
    gradient: "linear-gradient(135deg,#eef4ff,#f8fafc,#eef3ff)",
  },
  "theme-base": {
    accent: "#2f6cd7",
    soft: "#dbeafe",
    border: "#9ec3ff",
    panel: "#eff6ff",
    gradient: "linear-gradient(135deg,#f1f6ff,#f8fafc,#eef4ff)",
  },
  "theme-tools": {
    accent: "#5b5bd6",
    soft: "#ecebff",
    border: "#c4c2ff",
    panel: "#f5f4ff",
    gradient: "linear-gradient(135deg,#f6f4ff,#f8fafc,#f1f0ff)",
  },
  "theme-med": {
    accent: "#0f9f74",
    soft: "#dbf8ee",
    border: "#9be9cd",
    panel: "#ecfdf6",
    gradient: "linear-gradient(135deg,#effcf6,#f8fafc,#eafaf2)",
  },
  "theme-prompt": {
    accent: "#d17a09",
    soft: "#fff3d7",
    border: "#f3cc8a",
    panel: "#fff9eb",
    gradient: "linear-gradient(135deg,#fffaf0,#f8fafc,#fff8e8)",
  },
  "theme-arch": {
    accent: "#cf3f8d",
    soft: "#fee8f5",
    border: "#f6b9dc",
    panel: "#fdf2f8",
    gradient: "linear-gradient(135deg,#fef6fb,#f8fafc,#fdf0f8)",
  },
  "theme-risk": {
    accent: "#cd3b3b",
    soft: "#ffe7e7",
    border: "#f4b7b7",
    panel: "#fff2f2",
    gradient: "linear-gradient(135deg,#fff6f6,#f8fafc,#fff0f0)",
  },
  "theme-close": {
    accent: "#1e335f",
    soft: "#e8eef8",
    border: "#bdcde3",
    panel: "#f2f6fb",
    gradient: "linear-gradient(135deg,#f5f8fd,#f8fafc,#f1f5fb)",
  },
};
