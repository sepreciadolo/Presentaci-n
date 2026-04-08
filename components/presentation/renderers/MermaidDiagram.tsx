"use client";

import { useEffect, useId, useState } from "react";

type MermaidDiagramProps = {
  code: string;
};

export function MermaidDiagram({ code }: MermaidDiagramProps) {
  const [svg, setSvg] = useState<string>("");
  const [failed, setFailed] = useState(false);
  const localId = useId().replace(/:/g, "_");

  useEffect(() => {
    let mounted = true;

    async function render() {
      try {
        const mermaidModule = await import("mermaid");
        const mermaid = mermaidModule.default;
        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "loose",
          theme: "base",
          themeVariables: {
            primaryColor: "#dbeafe",
            primaryBorderColor: "#2563eb",
            primaryTextColor: "#0f172a",
            lineColor: "#3b82f6",
            secondaryColor: "#d1fae5",
            tertiaryColor: "#fef3c7",
            fontFamily: "Manrope",
          },
        });
        const result = await mermaid.render(`md_${localId}`, code);
        if (mounted) {
          setSvg(result.svg);
          setFailed(false);
        }
      } catch {
        if (mounted) {
          setSvg("");
          setFailed(true);
        }
      }
    }

    render();

    return () => {
      mounted = false;
    };
  }, [code, localId]);

  if (failed) {
    return (
      <div className="flex h-full min-h-72 items-center justify-center rounded-xl border border-white/15 bg-black/20 text-slate-300">
        Diagrama no disponible
      </div>
    );
  }

  return (
    <div
      className="h-full min-h-72 w-full overflow-hidden rounded-xl border border-white/15 bg-white p-3"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
