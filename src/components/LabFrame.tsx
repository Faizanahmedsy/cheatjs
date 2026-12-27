"use client";

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { FocusButton } from "@/components/LabParts";
import { LabSidebar, TopicSwitch, type SideGroup } from "@/components/LabSidebar";
import { useTopicList } from "@/lib/topic-list";
import { RailTool } from "@/components/shell/RailTool";
import { useReadingFocus } from "@/lib/reading-focus";
import { cn } from "@/lib/utils";
export type FrameLesson = { slug: string; title: string; group: string };

/**
 * The frame of the DSA and AWS In-Depth Visuals: the same shape as the AI & ML one.
 * Top bar (list toggle, title, actions), the shared left sidebar, and a main area that scrolls by itself.
 * The open lesson unfolds into its steps in the sidebar.
 */

type Side = { slug: string | null; steps: { id: string; title: string }[]; index: number; go: (i: number) => void };
type Api = { setSide: (s: Side) => void; actionsEl: HTMLElement | null };
const Ctx = createContext<Api | null>(null);
export const useLessonFrame = () => useContext(Ctx);

export function LessonFrame({ lessons, base, children }: { lessons: FrameLesson[]; base: string; children: ReactNode }) {
  const pathname = usePathname();
  const active = lessons.find((l) => pathname.endsWith(`${base}/${l.slug}`));
  const activeNo = active ? lessons.indexOf(active) + 1 : 0;
  const [side, setSide] = useState<Side>({ slug: null, steps: [], index: 0, go: () => {} });
  const [actionsEl, setActionsEl] = useState<HTMLElement | null>(null);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [listOpen, toggleList] = useTopicList();
  const focus = useReadingFocus();

  useEffect(() => {
    const read = () => setTheme(document.documentElement.dataset.mode === "light" ? "light" : "dark");
    read();
    const watch = new MutationObserver(read);
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-mode"] });
    return () => watch.disconnect();
  }, []);

  const groups = useMemo<SideGroup[]>(() => {
    const out: SideGroup[] = [];
    lessons.forEach((l, i) => {
      let g = out.find((x) => x.id === l.group);
      if (!g) out.push((g = { id: l.group, label: l.group, items: [] }));
      g.items.push({
        id: l.slug,
        num: String(i + 1).padStart(2, "0"),
        title: l.title,
        href: `${base}/${l.slug}`,
        steps: l.slug === side.slug && l.slug === active?.slug ? side.steps : undefined,
      });
    });
    return out;
  }, [lessons, base, side, active?.slug]);

  const api = useMemo<Api>(() => ({ setSide, actionsEl }), [actionsEl]);

  // The page to choose a topic is a plain page.
  if (!active) return <Ctx.Provider value={api}>{children}</Ctx.Provider>;

  return (
    <Ctx.Provider value={api}>
      <div data-theme={theme} className="ai-lab reader-root flex min-h-[var(--page-h)] flex-col bg-lab-bg font-body text-lab-text lg:h-[var(--page-h)] lg:min-h-0">
        {!focus && <RailTool order={1} art="topics" label="Topics" title={listOpen ? "Hide the topic list" : "Show the topic list"} on={listOpen} onClick={toggleList} className="hidden lg:block" />}
        <header className="flex items-center gap-2 border-b border-lab-border bg-lab-panel px-3 py-2">
          <TopicSwitch label={`Topic ${activeNo}`} title={active.title} open={listOpen} onToggle={toggleList} plain={focus} />
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <span ref={setActionsEl} className="flex items-center gap-2" />
            <FocusButton />
          </div>
        </header>
        <div className={cn("grid min-h-0 flex-1 grid-cols-1 lg:grid-rows-[minmax(0,1fr)]", listOpen && !focus ? "lg:grid-cols-[250px_minmax(0,1fr)]" : "lg:grid-cols-[minmax(0,1fr)]")}>
          <LabSidebar
            className={cn(focus ? "hidden" : !listOpen && "lg:hidden")}
            groups={groups}
            activeId={active?.slug ?? null}
            stepIndex={side.index}
            onStep={side.go}
            titleHref={base}
          />
          <div className="min-h-0 min-w-0 lg:overflow-y-auto">{children}</div>
        </div>
      </div>
    </Ctx.Provider>
  );
}
