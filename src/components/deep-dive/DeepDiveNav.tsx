"use client";

import { usePathname } from "next/navigation";
import { useMemo } from "react";
import { LabSidebar, type SideGroup } from "@/components/LabSidebar";
import { LESSONS as DD } from "@/lib/deep-dive/lessons";
import type { Lesson } from "@/lib/deep-dive/types";

/** Left sidebar for the lesson labs (DSA Deep Dive, AWS Lab): the shared Visual Lab sidebar. */
export function LessonNav({ lessons, base }: { lessons: Lesson[]; base: string }) {
  const pathname = usePathname();
  const active = lessons.find((l) => pathname.endsWith(`${base}/${l.slug}`));
  const groups = useMemo<SideGroup[]>(() => {
    const out: SideGroup[] = [];
    lessons.forEach((l, i) => {
      let g = out.find((x) => x.id === l.group);
      if (!g) out.push((g = { id: l.group, label: l.group, items: [] }));
      g.items.push({ id: l.slug, num: String(i + 1).padStart(2, "0"), title: l.title, href: `${base}/${l.slug}` });
    });
    return out;
  }, [lessons, base]);
  return <LabSidebar className="lg:sticky lg:top-14 lg:h-[calc(100vh-3.5rem)] lg:w-64 lg:shrink-0" groups={groups} activeId={active?.slug ?? null} titleHref={base} />;
}

export function DeepDiveNav() {
  return <LessonNav lessons={DD} base="/deep-dive" />;
}
