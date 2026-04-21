"use client";

import { getDocumentScrollRatio } from "@/lib/scroll";
import { siteDurations, useReducedMotion } from "@/lib/motion";
import { useLenis } from "lenis/react";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";

const LONG_READ_PATHS = new Set([
  "/manifesto",
  "/platform",
  "/specs",
  "/missions",
  "/join",
  "/give",
  "/qa/scroll",
]);

export function ReadingProgress(): ReactNode {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();
  const [ratio, setRatio] = useState(0);

  const enabled =
    pathname != null && LONG_READ_PATHS.has(pathname) && !prefersReducedMotion;

  const lenis = useLenis(
    (instance) => {
      if (!enabled) return;
      setRatio(instance.limit <= 0 ? 1 : instance.progress);
    },
    [enabled, pathname]
  );
  const updateRatio = useCallback(() => {
    if (!enabled) return;
    setRatio(
      lenis ? (lenis.limit <= 0 ? 1 : lenis.progress) : getDocumentScrollRatio()
    );
  }, [enabled, lenis]);

  useEffect(() => {
    if (!enabled) {
      const resetRaf = requestAnimationFrame(() => setRatio(0));
      return () => cancelAnimationFrame(resetRaf);
    }

    const initRaf = requestAnimationFrame(() => {
      updateRatio();
    });

    return () => {
      cancelAnimationFrame(initRaf);
    };
  }, [enabled, pathname, updateRatio]);

  if (!enabled) return null;

  return (
    <div
      aria-hidden
      data-scroll-progress={ratio.toFixed(4)}
      data-testid="reading-progress"
      className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-0.5 bg-transparent"
    >
      <div
        className="bg-primary/50 h-full origin-left"
        style={{
          transform: `scaleX(${ratio})`,
          transition: `transform ${siteDurations.press}s cubic-bezier(0.22, 1, 0.36, 1)`,
        }}
      />
    </div>
  );
}
