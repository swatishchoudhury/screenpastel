"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type TocSection = {
  id: string;
  label: string;
};

const ACTIVE_OFFSET = 120;

export default function AboutToc({
  sections,
}: {
  sections: readonly TocSection[];
}) {
  const [activeId, setActiveId] = useState("");

  useEffect(() => {
    const elements = sections
      .map((section) => document.getElementById(section.id))
      .filter((element): element is HTMLElement => element !== null);

    if (elements.length === 0) {
      return;
    }

    const updateActiveSection = () => {
      let current = "";

      for (const element of elements) {
        if (element.getBoundingClientRect().top <= ACTIVE_OFFSET) {
          current = element.id;
        }
      }

      setActiveId((previous) => (previous === current ? previous : current));
    };

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);
    window.addEventListener("hashchange", updateActiveSection);

    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
      window.removeEventListener("hashchange", updateActiveSection);
    };
  }, [sections]);

  return (
    <nav
      aria-label="On this page"
      className="sticky top-20 border-l border-border/60 pl-4"
    >
      <p className="text-xs font-medium text-foreground">On this page</p>
      <ul className="mt-3 space-y-2.5">
        {sections.map((section) => {
          const isActive = section.id === activeId;

          return (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                aria-current={isActive ? "location" : undefined}
                onClick={() => setActiveId(section.id)}
                className={cn(
                  "relative block text-sm transition-colors focus-visible:text-foreground",
                  isActive
                    ? "font-medium text-foreground"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute -left-[17px] top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-foreground transition-opacity",
                    isActive ? "opacity-100" : "opacity-0",
                  )}
                />
                {section.label}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
