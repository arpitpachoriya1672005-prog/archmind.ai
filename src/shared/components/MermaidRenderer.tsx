"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import mermaid from "mermaid";

interface MermaidRendererProps {
    markup: string;
}

const MERMAID_CONFIG = {
    startOnLoad: false,
    theme: "dark" as const,
    securityLevel: "loose" as const,
    fontFamily: "Inter, sans-serif",
};

export function MermaidRenderer({ markup }: MermaidRendererProps) {
    const wrapperRef = useRef<HTMLDivElement>(null);
    const [rendered, setRendered] = useState("");

    const processDiagram = useCallback(async () => {
        if (typeof window === "undefined" || !markup) return;

        mermaid.initialize(MERMAID_CONFIG);

        try {
            const uid = `diagram-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`;
            const { svg } = await mermaid.render(uid, markup);
            setRendered(svg);
        } catch (renderError) {
            console.error("Diagram rendering failed:", renderError);
            setRendered(
                `<div class="text-destructive p-4">Unable to render this diagram. Double-check the syntax.</div>`
            );
        }
    }, [markup]);

    useEffect(() => {
        processDiagram();
    }, [processDiagram]);

    return (
        <div
            ref={wrapperRef}
            className="w-full overflow-x-auto p-4 flex justify-center mermaid-bg rounded-lg mt-4 cursor-crosshair min-h-[300px]"
            dangerouslySetInnerHTML={{ __html: rendered }}
        />
    );
}
