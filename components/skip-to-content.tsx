import type { ReactNode } from "react";

export function SkipToContent(): ReactNode {
  return (
    <a
      href="#main-content"
      data-scroll-focus-target
      className="skip-to-content"
    >
      Skip to main content
    </a>
  );
}
