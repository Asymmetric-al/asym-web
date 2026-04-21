"use client";

import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";

type TocItem = {
  id: string;
  label: string;
};

export function TermsTableOfContents({ items }: { items: readonly TocItem[] }) {
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-20% 0px -35% 0px" }
    );

    items.forEach((item) => {
      const element = document.getElementById(item.id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, [items]);

  return (
    <nav className="space-y-1">
      {items.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          data-no-route-transition
          className={cn(
            "group flex items-center justify-between border-l-[2px] py-2 pr-4 transition-[border-color,background-color,color,padding,transform,opacity] duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
            activeId === item.id
              ? "border-primary text-foreground bg-secondary/50 pl-4"
              : "text-muted-foreground hover:text-foreground hover:border-border border-transparent pl-4"
          )}
        >
          <span className="truncate font-mono text-[10px] tracking-widest uppercase">
            {item.label}
          </span>
          <ChevronRight
            size={12}
            className={cn(
              "transition-[opacity,transform,color] duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
              activeId === item.id
                ? "text-primary translate-x-0 opacity-100"
                : "text-muted-foreground/40 -translate-x-1 opacity-0"
            )}
          />
        </a>
      ))}
    </nav>
  );
}
