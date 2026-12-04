"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface InteractiveGradientSurfaceProps {
  as?: "section" | "div";
  className?: string;
  children: React.ReactNode;
}

/**
 * Interactive deep-blue gradient surface with a light-blue radial spotlight
 * tracking `--mx` / `--my` on pointer move and scroll.
 */
export function InteractiveGradientSurface({
  as = "section",
  className,
  children,
}: InteractiveGradientSurfaceProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const lastPointer = React.useRef<{ clientX: number; clientY: number } | null>(
    null
  );

  const updateVars = React.useCallback((clientX: number, clientY: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const x = Math.min(100, Math.max(0, ((clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((clientY - rect.top) / rect.height) * 100));
    el.style.setProperty("--mx", `${x.toFixed(1)}%`);
    el.style.setProperty("--my", `${y.toFixed(1)}%`);
  }, []);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const onScroll = () => {
      if (lastPointer.current) {
        updateVars(lastPointer.current.clientX, lastPointer.current.clientY);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, [updateVars]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch") return;
    lastPointer.current = { clientX: e.clientX, clientY: e.clientY };
    updateVars(e.clientX, e.clientY);
  };

  const inner = (
    <>
      {/* Subtle 48px architectural grid masked smoothly at the edges */}
      <div
        aria-hidden="true"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255, 255, 255, 0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255, 255, 255, 0.035) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          maskImage: "radial-gradient(ellipse at center, black 40%, transparent 85%)",
          WebkitMaskImage:
            "radial-gradient(ellipse at center, black 40%, transparent 85%)",
        }}
        className="pointer-events-none absolute inset-0"
      />

      <div className="relative z-10">{children}</div>
    </>
  );

  const sharedStyle = {
    "--mx": "78%",
    "--my": "28%",
    background: [
      "radial-gradient(circle at var(--mx, 78%) var(--my, 28%), rgba(56, 189, 248, 0.24), transparent 46%)",
      "radial-gradient(circle at 12% 85%, rgba(0, 120, 212, 0.24), transparent 46%)",
      "linear-gradient(155deg, #061022 0%, #0b1c39 55%, #07142b 100%)",
    ].join(", "),
  } as React.CSSProperties;

  if (as === "div") {
    return (
      <div
        ref={containerRef}
        style={sharedStyle}
        onPointerMove={handlePointerMove}
        className={cn("relative overflow-hidden text-white", className)}
      >
        {inner}
      </div>
    );
  }

  return (
    <section
      ref={containerRef}
      style={sharedStyle}
      onPointerMove={handlePointerMove}
      className={cn("relative overflow-hidden text-white", className)}
    >
      {inner}
    </section>
  );
}
