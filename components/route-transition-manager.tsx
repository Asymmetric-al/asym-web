"use client";

import { clearPendingHashScroll, PENDING_HASH_SCROLL_KEY } from "@/lib/scroll";
import { useReducedMotion } from "@/lib/motion";
import { useRouter } from "next/navigation";
import { startTransition, useEffect } from "react";

type TransitionDocument = Document & {
  startViewTransition?: (callback: () => void) => {
    finished?: Promise<unknown>;
  };
};

function isModifiedClick(event: MouseEvent): boolean {
  return event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
}

export function RouteTransitionManager() {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        isModifiedClick(event)
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#")) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;
      if (anchor.dataset.noRouteTransition !== undefined) return;

      const url = new URL(anchor.href, window.location.href);
      const currentUrl = new URL(window.location.href);

      if (url.origin !== currentUrl.origin) return;
      if (url.protocol !== "http:" && url.protocol !== "https:") return;
      if (
        url.pathname.startsWith("/admin") ||
        currentUrl.pathname.startsWith("/admin")
      ) {
        return;
      }

      if (
        url.pathname === currentUrl.pathname &&
        url.search === currentUrl.search
      ) {
        return;
      }

      event.preventDefault();

      const shouldPreserveHashScroll =
        Boolean(url.hash) && !prefersReducedMotion;

      if (shouldPreserveHashScroll) {
        event.stopPropagation();
      }

      const navigate = () => {
        startTransition(() => {
          clearPendingHashScroll();

          if (shouldPreserveHashScroll) {
            try {
              window.sessionStorage.setItem(
                PENDING_HASH_SCROLL_KEY,
                JSON.stringify({
                  hash: url.hash,
                  path: `${url.pathname}${url.search}`,
                })
              );
            } catch {
              // Ignore storage errors and fall back to the default route behavior.
            }
          }

          router.push(
            shouldPreserveHashScroll
              ? `${url.pathname}${url.search}`
              : `${url.pathname}${url.search}${url.hash}`,
            {
              scroll: !shouldPreserveHashScroll,
            }
          );
        });
      };

      const transitionDocument = document as TransitionDocument;

      if (
        prefersReducedMotion ||
        typeof transitionDocument.startViewTransition !== "function"
      ) {
        navigate();
        return;
      }

      document.documentElement.dataset.routeTransition = "active";
      const transition = transitionDocument.startViewTransition(() => {
        navigate();
      });

      transition.finished?.finally(() => {
        delete document.documentElement.dataset.routeTransition;
      });
    };

    document.addEventListener("click", handleClick);

    return () => {
      document.removeEventListener("click", handleClick);
    };
  }, [prefersReducedMotion, router]);

  return null;
}
