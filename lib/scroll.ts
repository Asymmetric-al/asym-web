import type Lenis from "lenis";

export const PENDING_HASH_SCROLL_KEY = "asym.pending-hash-scroll";
export const HEADER_SCROLLED_THRESHOLD = 18;

export type HashHistoryMode = "none" | "push" | "replace";

export type PendingHashScroll = {
  hash: string;
  path: string;
};

export function readPendingHashScroll(): PendingHashScroll | null {
  try {
    const value = window.sessionStorage.getItem(PENDING_HASH_SCROLL_KEY);
    if (!value) return null;

    const parsed = JSON.parse(value) as Partial<PendingHashScroll>;
    if (typeof parsed.hash !== "string" || typeof parsed.path !== "string") {
      return null;
    }

    return {
      hash: parsed.hash,
      path: parsed.path,
    };
  } catch {
    return null;
  }
}

export function clearPendingHashScroll(): void {
  try {
    window.sessionStorage.removeItem(PENDING_HASH_SCROLL_KEY);
  } catch {
    // Ignore storage errors and fall back to default browser behavior.
  }
}

export function getHashTarget(hash: string): HTMLElement | null {
  if (!hash || hash === "#") return null;

  const targetId = decodeURIComponent(hash.slice(1));
  if (!targetId) return null;

  const target = document.querySelector(`#${CSS.escape(targetId)}`);
  return target instanceof HTMLElement ? target : null;
}

export function getScrollOffsetPx(): number {
  const scrollPaddingTop = window.getComputedStyle(
    document.documentElement
  ).scrollPaddingTop;
  const parsed = Number.parseFloat(scrollPaddingTop);

  return Number.isFinite(parsed) ? parsed : 0;
}

export function getDocumentScrollTop(): number {
  return Math.max(
    window.scrollY,
    document.documentElement.scrollTop,
    document.body.scrollTop
  );
}

export function getDocumentScrollRatio(): number {
  const root = document.documentElement;
  const max = root.scrollHeight - root.clientHeight;
  const scrollTop = getDocumentScrollTop();

  if (max <= 0) return 1;
  return Math.min(1, Math.max(0, scrollTop / max));
}

export function focusTarget(target: HTMLElement): void {
  const existingTabIndex = target.getAttribute("tabindex");

  if (existingTabIndex == null) {
    target.setAttribute("tabindex", "-1");
    target.addEventListener(
      "blur",
      () => {
        target.removeAttribute("tabindex");
      },
      { once: true }
    );
  }

  target.focus({ preventScroll: true });
}

export function scrollToHash(
  lenis: Lenis,
  hash: string,
  {
    focus = false,
    historyMode = "none",
  }: {
    focus?: boolean;
    historyMode?: HashHistoryMode;
  } = {}
): boolean {
  const target = getHashTarget(hash);
  if (!target) return false;

  if (window.location.hash !== hash) {
    if (historyMode === "push") {
      window.history.pushState(null, "", hash);
    }

    if (historyMode === "replace") {
      window.history.replaceState(null, "", hash);
    }
  }

  lenis.resize();
  lenis.scrollTo(target, {
    offset: -getScrollOffsetPx(),
    onComplete: () => {
      if (focus) {
        focusTarget(target);
      }
    },
  });

  return true;
}
