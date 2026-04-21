"use client";

import { useReducedMotion } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { ChevronRight } from "lucide-react";
import { useEffect, useState, type MouseEvent } from "react";

type TocItem = {
  id: string;
  label: string;
};

export function TermsTableOfContents({
  items,
}: {
  items: readonly TocItem[];
}) {
  const [activeId, setActiveId] = useState("");
  const prefersReducedMotion = useReducedMotion();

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

  const handleClick = (event: MouseEvent<HTMLAnchorElement>, id: string) => {
    event.preventDefault();
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    }
  };

  return (
    <nav className="space-y-1">
      {items.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          data-no-route-transition
          onClick={(event) => handleClick(event, item.id)}
          className={cn(
            "group flex items-center justify-between border-l-[2px] py-2 pr-4 transition-[border-color,background-color,color,padding,transform,opacity] duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
            activeId === item.id
              ? "border-primary text-foreground pl-4 bg-secondary/50"
              : "border-transparent text-muted-foreground hover:text-foreground hover:border-border pl-4"
          )}
        >
          <span className="font-mono text-[10px] uppercase tracking-widest truncate">{item.label}</span>
          <ChevronRight
            size={12}
            className={cn(
              "transition-[opacity,transform,color] duration-[180ms] ease-[cubic-bezier(0.22,1,0.36,1)]",
              activeId === item.id
                ? "translate-x-0 opacity-100 text-primary"
                : "-translate-x-1 opacity-0 text-muted-foreground/40"
            )}
          />
        </a>
      ))}
    </nav>
  );
}
