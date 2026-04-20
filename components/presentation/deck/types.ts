export type ThemeKey =
  | "theme-open"
  | "theme-base"
  | "theme-tools"
  | "theme-med"
  | "theme-prompt"
  | "theme-arch"
  | "theme-risk"
  | "theme-close";

export type SlideType =
  | "hero"
  | "split"
  | "triad"
  | "quote"
  | "pipeline"
  | "cards"
  | "chart"
  | "table"
  | "usecase"
  | "mermaid"
  | "demo"
  | "final"
  | "question";

export type DeckSlideItem = {
  n?: string;
  c?: string;
  color?: string;
  t?: string;
  d?: string;
  icon?: string;
  s?: string;
  title?: string;
  text?: string;
  label?: string;
};

export type DeckLogoItem = {
  src: string;
  label: string;
};

export type DeckSlide = {
  id: string;
  type: SlideType;
  theme: ThemeKey;
  section: string;
  title: string;
  subtitle?: string;
  notes?: string;
  chips?: string[];
  author?: string;
  image?: string;
  small?: string;
  caption?: string;
  bullets?: string[];
  panelTitle?: string;
  panelText?: string;
  chartKind?: "overfit" | "value" | "maturity";
  diagram?: string;
  headers?: string[];
  rows?: string[][];
  cards?: DeckSlideItem[];
  cards6?: DeckSlideItem[];
  support?: DeckSlideItem[];
  items?: DeckSlideItem[];
  insight?: string;
  steps?: DeckSlideItem[];
  bottom?: DeckSlideItem[];
  good?: string[];
  bad?: string[];
  cases?: string[];
  promptSimple?: string;
  promptPro?: string;
  whenNot?: string;
  blocks?: DeckSlideItem[];
  finalCards?: DeckSlideItem[];
  logos?: DeckLogoItem[];
  mapItems?: DeckSlideItem[];
};
