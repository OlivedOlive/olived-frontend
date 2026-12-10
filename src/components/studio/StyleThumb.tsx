"use client";

import { useEffect, useRef, useState } from "react";
import { applyStyle, type LabelStyle } from "@/lib/studio/label-styles";
import { fitTextToDesign, prepare, renderLabel, type LabelSize, type Layout } from "@/lib/studio/layout";
import type { DesignContent } from "@/lib/studio/types";

/**
 * A style shown on the client's own label, drawn as it would print: for motifs too detailed for a sketch.
 * It is drawn once it scrolls into view.
 */
export function StyleThumb({ style, layout, content, size, photo }: { style: LabelStyle; layout: Layout; content: DesignContent; size: LabelSize; photo?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setVisible(true);
        observer.disconnect();
      }
    }, { rootMargin: "120px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = canvas.current;
    if (!visible || !element) return;
    let current = true;
    const styled = fitTextToDesign(applyStyle(layout, style, size, photo), content, size);
    void prepare(styled).then((loaded) => {
      if (!current) return;
      const shown = element.getBoundingClientRect().width || 120;
      const pxPerMm = Math.min(6, (shown * (window.devicePixelRatio || 1)) / size.width);
      renderLabel(element, content, styled, size, pxPerMm, loaded);
    });
    return () => { current = false; };
  }, [visible, style, layout, content, size, photo]);

  return <canvas ref={canvas} className="le-style-thumb" aria-hidden="true" />;
}
