import Link from "next/link";
import type { Metadata } from "next";

const sectionCards = [
  {
    id: "section-alpha",
    eyebrow: "Alpha",
    title: "Top-of-document baseline",
    body: "Use this section to verify the page starts at rest, the header begins in the top state, and ordinary anchor jumps do not rely on private Lenis classes.",
  },
  {
    id: "section-beta",
    eyebrow: "Beta",
    title: "Forward anchor target",
    body: "This section exists far enough down the page to require a meaningful scroll and to give back-forward navigation a deterministic hash target.",
  },
  {
    id: "section-gamma",
    eyebrow: "Gamma",
    title: "Deep-link landing target",
    body: "Direct visits to this hash should settle below the sticky header using the shared scroll offset contract in both Lenis and reduced-motion modes.",
  },
  {
    id: "section-delta",
    eyebrow: "Delta",
    title: "Late-document target",
    body: "Use this section to verify later hash jumps, stale pending-hash cleanup, and scroll restoration behavior after additional interaction.",
  },
] as const;

const nestedPanelRows = Array.from({ length: 18 }, (_, index) => ({
  title: `Nested row ${index + 1}`,
  body: "This scrollable panel should consume wheel input locally when Lenis is active, while the page itself remains pinned until the pointer leaves the panel.",
}));

export const metadata: Metadata = {
  robots: {
    follow: false,
    index: false,
  },
  title: "QA Scroll Harness",
};

function FillerParagraphs() {
  return (
    <div className="text-muted-foreground grid gap-4 text-base leading-7">
      <p>
        The harness uses ordinary anchor links, a scrollable nested surface, and
        fixed section ids so end-to-end tests can assert observable behavior
        instead of implementation details.
      </p>
      <p>
        It intentionally lives inside the marketing shell so the fixed header,
        reading progress bar, view transitions, and route manager all
        participate in the same runtime path as production pages.
      </p>
      <p>
        The content is verbose on purpose. It gives the browser enough document
        height for meaningful scroll deltas without coupling tests to live
        marketing copy.
      </p>
    </div>
  );
}

export default function QaScrollHarnessPage() {
  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="bg-background text-foreground min-h-screen pt-28"
    >
      <section className="border-border border-b pb-16">
        <div className="mx-auto flex max-w-5xl flex-col gap-8 px-6">
          <div className="max-w-3xl">
            <p className="text-primary/70 font-mono text-[0.72rem] tracking-[0.28em] uppercase">
              Internal QA Route
            </p>
            <h1 className="font-heading mt-4 text-[clamp(3rem,6vw,5rem)] leading-[0.94] font-semibold tracking-[-0.07em] text-balance">
              Scroll QA harness
            </h1>
            <p className="text-muted-foreground mt-6 max-w-2xl text-lg leading-8">
              Deterministic sections for anchor jumps, nested scrolling, route
              transitions, reduced-motion fallback, and scroll-aware shell
              behavior.
            </p>
          </div>

          <div className="surface-panel rounded-[2rem] p-6 sm:p-7">
            <p className="text-primary/70 font-mono text-[0.68rem] tracking-[0.22em] uppercase">
              Harness controls
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a
                href="#section-beta"
                className="bg-primary text-primary-foreground inline-flex rounded-full px-4 py-2 text-sm font-medium"
              >
                Jump to beta
              </a>
              <a
                href="#section-gamma"
                className="border-border bg-card inline-flex rounded-full border px-4 py-2 text-sm font-medium"
              >
                Jump to gamma
              </a>
              <a
                href="#section-delta"
                className="border-border bg-card inline-flex rounded-full border px-4 py-2 text-sm font-medium"
              >
                Jump to delta
              </a>
              <a
                href="#nested-scroll"
                className="border-border bg-card inline-flex rounded-full border px-4 py-2 text-sm font-medium"
              >
                Jump to nested scroll panel
              </a>
              <a
                href="#missing-target"
                className="border-border bg-card inline-flex rounded-full border px-4 py-2 text-sm font-medium"
              >
                Broken anchor
              </a>
              <Link
                href="/faq"
                className="border-border bg-card inline-flex rounded-full border px-4 py-2 text-sm font-medium"
              >
                Leave harness
              </Link>
            </div>
          </div>

          <FillerParagraphs />
        </div>
      </section>

      <div className="mx-auto flex max-w-5xl flex-col gap-10 px-6 py-14">
        {sectionCards.map((section) => (
          <section
            key={section.id}
            id={section.id}
            className="surface-panel rounded-[2rem] p-7 sm:p-9"
          >
            <p className="text-primary/70 font-mono text-[0.68rem] tracking-[0.22em] uppercase">
              {section.eyebrow}
            </p>
            <h2 className="font-heading mt-4 text-[clamp(2rem,4vw,3rem)] leading-[1.02] font-semibold tracking-[-0.06em]">
              {section.title}
            </h2>
            <div className="mt-6 grid gap-4 text-base leading-7">
              <p className="text-muted-foreground">{section.body}</p>
              <p className="text-muted-foreground">
                The surrounding copy keeps the page tall enough for meaningful
                scroll assertions across Chromium, Firefox, and WebKit without
                depending on snapshot-only verification.
              </p>
              <p className="text-muted-foreground">
                Tests can safely assert the section&rsquo;s geometry relative to
                the shared sticky-header offset instead of relying on hard-coded
                viewport coordinates.
              </p>
            </div>
          </section>
        ))}

        <section
          id="nested-scroll"
          className="surface-panel rounded-[2rem] p-7 sm:p-9"
        >
          <p className="text-primary/70 font-mono text-[0.68rem] tracking-[0.22em] uppercase">
            Nested Scroll
          </p>
          <h2 className="font-heading mt-4 text-[clamp(2rem,4vw,3rem)] leading-[1.02] font-semibold tracking-[-0.06em]">
            Scrollable surface inside the page
          </h2>
          <p className="text-muted-foreground mt-6 max-w-3xl text-base leading-7">
            This panel is intentionally scrollable and marked with
            <code className="bg-secondary ml-1 rounded px-1.5 py-0.5 text-sm">
              data-lenis-prevent
            </code>
            so tests can verify that wheel input is consumed here first.
          </p>

          <div
            aria-label="Nested scroll panel"
            data-lenis-prevent=""
            className="border-border bg-card mt-6 max-h-80 overflow-y-auto rounded-[1.6rem] border p-4"
          >
            <div className="grid gap-3">
              {nestedPanelRows.map((row) => (
                <article
                  key={row.title}
                  className="border-border bg-background/82 rounded-[1.35rem] border p-4"
                >
                  <h3 className="font-heading text-lg font-semibold tracking-[-0.04em]">
                    {row.title}
                  </h3>
                  <p className="text-muted-foreground mt-2 text-sm leading-7">
                    {row.body}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
