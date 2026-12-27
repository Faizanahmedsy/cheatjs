"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { FormatName } from "@/components/ui/SubjectArt";
import { byFormat, findSubject } from "@/lib/subjects";

/**
 * On top of every subject page: all its pages in one row, under the three
 * names Visual, Text and Quiz, so it is clear what kind of page each one is.
 */
export function SubjectBar() {
  const pathname = usePathname();
  const [track, setTrack] = useState<string | null>(null);
  useEffect(() => setTrack(new URLSearchParams(window.location.search).get("track")), [pathname]);
  const current = findSubject(pathname, track);
  const row = useRef<HTMLDivElement>(null);
  const here = current?.tab.href;
  // The row can be wider than a phone: bring the open page into it, without moving the page itself.
  useEffect(() => {
    const box = row.current;
    const on = box?.querySelector<HTMLElement>("[aria-current]");
    if (box && on) box.scrollLeft = on.offsetLeft + on.offsetWidth / 2 - box.clientWidth / 2;
  }, [here]);
  if (!current) return null;
  const { subject } = current;
  // Visuals and Quiz cover every subject, so there is nothing to move between.
  if (subject.id === "explainers" || subject.id === "quiz") return null;

  return (
    <div data-chrome className="border-b border-slate-800 px-3 sm:px-4 lg:px-6 2xl:px-16">
      <div ref={row} className="container relative mx-auto flex h-12 items-center gap-3 overflow-x-auto">
        {byFormat(subject).map(({ format, tabs }, i) => (
          <nav key={format} aria-labelledby={`bar-${format}`} className={cn("flex shrink-0 items-center gap-1", i > 0 && "border-l border-slate-700 pl-3")}>
            <span id={`bar-${format}`} className="mr-1 flex">
              <FormatName format={format} className="text-[13px]" />
            </span>
            {tabs.map((t) => (
              <Link
                key={t.href}
                href={t.href}
                aria-current={t.href === here ? "page" : undefined}
                className={cn(
                  "shrink-0 rounded-full px-2.5 py-1.5 text-[13px] transition-colors sm:px-3",
                  t.href === here ? "bg-slate-800 font-semibold text-slate-50" : "text-slate-300 hover:bg-slate-800/60 hover:text-slate-50",
                )}
              >
                {t.label}
              </Link>
            ))}
          </nav>
        ))}
      </div>
    </div>
  );
}
