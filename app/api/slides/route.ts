import { promises as fs } from "node:fs";
import path from "node:path";

import { NextResponse } from "next/server";

type DeckSlideRecord = Record<string, unknown>;

export const runtime = "nodejs";

const DECK_FILE_PATH = path.join(process.cwd(), "components", "presentation", "deck", "html-deck-data.ts");

function extractSlidesFromTs(content: string): DeckSlideRecord[] {
  const match = content.match(/export const htmlDeckSlides: DeckSlide\[\] = ([\s\S]*?);\s*$/);
  if (!match) {
    throw new Error("No se pudo leer htmlDeckSlides desde html-deck-data.ts");
  }

  return JSON.parse(match[1]) as DeckSlideRecord[];
}

function serializeSlidesTs(slides: DeckSlideRecord[]): string {
  return `import type { DeckSlide } from "./types";\n\nexport const htmlDeckSlides: DeckSlide[] = ${JSON.stringify(slides, null, 4)};\n`;
}

export async function GET() {
  try {
    const raw = await fs.readFile(DECK_FILE_PATH, "utf8");
    const slides = extractSlidesFromTs(raw);
    return NextResponse.json({ slides });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error desconocido";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { id?: string; slide?: DeckSlideRecord };
    const id = body?.id;
    const slide = body?.slide;

    if (!id || typeof id !== "string") {
      return NextResponse.json({ error: "Falta id de la diapositiva." }, { status: 400 });
    }
    if (!slide || typeof slide !== "object") {
      return NextResponse.json({ error: "Falta contenido de la diapositiva." }, { status: 400 });
    }

    const raw = await fs.readFile(DECK_FILE_PATH, "utf8");
    const slides = extractSlidesFromTs(raw);
    const targetIndex = slides.findIndex((item) => item.id === id);

    if (targetIndex < 0) {
      return NextResponse.json({ error: `No existe una diapositiva con id "${id}".` }, { status: 404 });
    }

    const normalized: DeckSlideRecord = {
      ...slide,
      id,
    };

    slides[targetIndex] = normalized;
    await fs.writeFile(DECK_FILE_PATH, serializeSlidesTs(slides), "utf8");

    return NextResponse.json({ ok: true, id });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error desconocido";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = (await request.json()) as { slides?: DeckSlideRecord[] };
    const slides = body?.slides;

    if (!Array.isArray(slides) || slides.length === 0) {
      return NextResponse.json({ error: "Debes enviar un arreglo de diapositivas." }, { status: 400 });
    }

    const hasInvalidId = slides.some((slide) => !slide || typeof slide !== "object" || typeof slide.id !== "string");
    if (hasInvalidId) {
      return NextResponse.json({ error: "Cada diapositiva debe tener un id válido." }, { status: 400 });
    }

    await fs.writeFile(DECK_FILE_PATH, serializeSlidesTs(slides), "utf8");
    return NextResponse.json({ ok: true, count: slides.length });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Error desconocido";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
