"use client";

import { siteFeatures } from "@/lib/config";
import { useReducedMotion } from "@/lib/motion";
import {
  clearPendingHashScroll,
  getHashTarget,
  getScrollOffsetPx,
  readPendingHashScroll,
  scrollToHash,
  type HashHistoryMode,
} from "@/lib/scroll";
import type { LenisOptions } from "lenis";
import { ReactLenis, useLenis } from "lenis/react";
import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";

const LENIS_OPTIONS = {
  autoRaf: true,
  duration: 0.88,
  easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
  wheelMultiplier: 0.9,
  stopInertiaOnNavigate: true,
} satisfies LenisOptions;

function SmoothScrollEffects() {
  const lenis = useLenis();
  const pathname = usePathname();

  useEffect(() => {
    if (!lenis || pathname == null) return;

    const search = window.location.search;
    const currentPath = search ? `${pathname}?${search}` : pathname;
    const pendingHashScroll = readPendingHashScroll();
    const matchingPendingHash =
      pendingHashScroll?.path === currentPath ? pendingHashScroll.hash : null;

    if (pendingHashScroll && matchingPendingHash == null) {
      clearPendingHashScroll();
    }

    const targetHash = matchingPendingHash ?? window.location.hash;

    if (!targetHash) return;

    const historyMode: HashHistoryMode =
      matchingPendingHash != null ? "replace" : "none";

    if (historyMode === "replace") {
      clearPendingHashScroll();
    }

    const rafId = requestAnimationFrame(() => {
      scrollToHash(lenis, targetHash, { historyMode });
    });

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [lenis, pathname]);

  useEffect(() => {
    if (!lenis) return;

    let hashScrollRafId = 0;

    const scheduleHashScroll = () => {
      if (!window.location.hash) return;

      if (hashScrollRafId) {
        cancelAnimationFrame(hashScrollRafId);
      }

      hashScrollRafId = requestAnimationFrame(() => {
        hashScrollRafId = 0;
        scrollToHash(lenis, window.location.hash);
      });
    };

    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a[data-scroll-focus-target][href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const currentUrl = new URL(window.location.href);
      const targetUrl = new URL(anchor.href, currentUrl);

      if (targetUrl.origin !== currentUrl.origin) return;
      if (
        targetUrl.pathname !== currentUrl.pathname ||
        targetUrl.search !== currentUrl.search
      ) {
        return;
      }
      if (!targetUrl.hash || targetUrl.hash === "#") return;
      if (!getHashTarget(targetUrl.hash)) return;

      event.preventDefault();
      event.stopPropagation();
      scrollToHash(lenis, targetUrl.hash, {
        focus: true,
        historyMode: "push",
      });
    };

    document.addEventListener("click", handleClick);
    window.addEventListener("hashchange", scheduleHashScroll);

    return () => {
      if (hashScrollRafId) {
        cancelAnimationFrame(hashScrollRafId);
      }
      document.removeEventListener("click", handleClick);
      window.removeEventListener("hashchange", scheduleHashScroll);
    };
  }, [lenis]);

  return null;
}

export function SmoothScroll({ children }: { children: ReactNode }): ReactNode {
  const prefersReducedMotion = useReducedMotion();
  const anchorOffset = typeof window === "undefined" ? 0 : -getScrollOffsetPx();

  if (!siteFeatures.smoothScroll || prefersReducedMotion) {
    return <>{children}</>;
  }

  return (
    <ReactLenis
      root
      options={{
        ...LENIS_OPTIONS,
        anchors: {
          offset: anchorOffset,
        },
      }}
    >
      <SmoothScrollEffects />
      {children}
    </ReactLenis>
  );
}
