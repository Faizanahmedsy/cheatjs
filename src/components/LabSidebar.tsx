"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Check, ChevronDown, ChevronRight, Menu, Search, X } from "lucide-react";
import { RailTool } from "@/components/shell/RailTool";
import { cn } from "@/lib/utils";

/**
 * The one left sidebar for every Visual Lab (DSA, Gen AI, AWS).
 * Same look, same behaviour: a small title, a search box, collapsible groups,
 * numbered topics, and the open topic can unfold into its steps.
 */

export type SideStep = { id: string; title: string };
export type SideItem = { id: string; num?: string; short?: string; title: string; href?: string; done?: boolean; steps?: SideStep[] };
export type SideGroup = { id: string; label: string; items: SideItem[] };

type Props = {
  title?: string;
  titleHref?: string;
  searchLabel?: string;
  groups: SideGroup[];
  activeId: string | null;
  stepIndex?: number;
  loadingSteps?: boolean;
  onPick?: (id: string) => void;
  onStep?: (i: number) => void;
  /** Phones: a bottom-left button with a slide-in list, or a strip of chips. */
  mobile?: "drawer" | "strip";
  footer?: ReactNode;
  className?: string;
};

function Body({ title = "Topics", titleHref, searchLabel = "Find a topic", groups, activeId, stepIndex = 0, loadingSteps, onPick, onStep, footer, after }: Props & { after?: () => void }) {
  const total = groups.reduce((n, g) => n + g.items.length, 0);
  const activeGroup = groups.find((g) => g.items.some((i) => i.id === activeId))?.id;
  const [open, setOpen] = useState<Set<string>>(() => new Set(groups.length <= 2 ? groups.map((g) => g.id) : activeGroup ? [activeGroup] : groups.slice(0, 1).map((g) => g.id)));
  const [query, setQuery] = useState("");

  // Opening a topic in another group (next chapter, search jump) opens that group too.
  useEffect(() => {
    if (activeGroup) setOpen((s) => (s.has(activeGroup) ? s : new Set(s).add(activeGroup)));
  }, [activeGroup]);

  const q = query.trim().toLowerCase();
  const shown = useMemo(
    () => (q ? groups.map((g) => ({ ...g, items: g.items.filter((i) => i.title.toLowerCase().includes(q) || (i.num ?? "").toLowerCase() === q) })).filter((g) => g.items.length) : groups),
    [groups, q],
  );
  const toggle = (id: string) =>
    setOpen((s) => {
      const n = new Set(s);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const heading = (
    <div className="flex items-baseline justify-between px-4 pb-1 pt-3">
      {titleHref ? (
        <Link href={titleHref} onClick={after} className="text-[11px] font-semibold text-lab-muted hover:text-lab-text">
          {title}
        </Link>
      ) : (
        <p className="text-[11px] font-semibold text-lab-muted">{title}</p>
      )}
      <span className="text-[11px] tabular-nums text-lab-muted">{total}</span>
    </div>
  );

  return (
    <nav aria-label={title} className="pb-4">
      {heading}
      {total > 12 && (
        <label className="mx-3 mb-1 mt-1 flex items-center gap-2 rounded-full border border-lab-border px-3 py-1.5 text-[12px] text-lab-muted focus-within:border-lab-accent">
          <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={searchLabel}
            aria-label={searchLabel}
            className="min-w-0 flex-1 bg-transparent text-lab-text outline-none placeholder:text-lab-muted"
          />
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </label>
      )}
      {shown.length === 0 && <p className="px-4 py-3 text-[12px] text-lab-muted">Nothing matches.</p>}
      {shown.map((g) => {
        const isOpen = q ? true : open.has(g.id);
        return (
          <div key={g.id} className="px-2">
            <button
              type="button"
              onClick={() => toggle(g.id)}
              aria-expanded={isOpen}
              className={cn("flex w-full items-center gap-1.5 rounded-full px-2 pb-1 pt-3 text-left text-[11px] font-semibold hover:text-lab-text", g.id === activeGroup ? "text-lab-accent" : "text-lab-muted")}
            >
              {isOpen ? <ChevronDown className="h-3 w-3 shrink-0" /> : <ChevronRight className="h-3 w-3 shrink-0" />}
              <span className="min-w-0 flex-1">{g.label}</span>
              <span className="tabular-nums opacity-70">{g.items.length}</span>
            </button>
            {isOpen &&
              g.items.map((item) => {
                const active = item.id === activeId;
                const cls = cn(
                  "flex w-full items-start gap-2 rounded-full px-3 py-1.5 text-left text-[12.5px] leading-snug transition-colors",
                  active ? "bg-lab-raised font-medium text-lab-text" : "text-lab-muted hover:bg-lab-raised hover:text-lab-text",
                );
                const inner = (
                  <>
                    {item.num && <span className={cn("w-7 shrink-0 tabular-nums", active && "text-lab-accent")}>{item.num}</span>}
                    <span className="min-w-0 flex-1">{item.title}</span>
                    {item.done && <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-lab-accent" aria-label="done" />}
                  </>
                );
                return (
                  <div key={item.id}>
                    {item.href ? (
                      <Link href={item.href} onClick={after} aria-current={active ? "page" : undefined} className={cls}>
                        {inner}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        aria-current={active ? "page" : undefined}
                        onClick={() => {
                          onPick?.(item.id);
                          after?.();
                        }}
                        className={cls}
                      >
                        {inner}
                      </button>
                    )}
                    {active && onStep && (
                      <ol className="mb-2 ml-[26px] mt-1 border-l border-lab-border">
                        {loadingSteps && <li className="px-3 py-1 text-[11px] text-lab-muted">loading…</li>}
                        {item.steps?.map((st, i) => {
                          const current = i === stepIndex;
                          const done = i < stepIndex;
                          return (
                            <li key={st.id}>
                              <button
                                type="button"
                                onClick={() => onStep(i)}
                                aria-current={current ? "step" : undefined}
                                className={cn(
                                  "-ml-px flex w-full items-start gap-2 border-l-2 py-1 pl-3 pr-2 text-left text-[11px] leading-snug",
                                  current ? "border-lab-accent text-lab-text" : "border-transparent text-lab-muted hover:text-lab-text",
                                )}
                              >
                                <span className={cn("w-4 shrink-0 tabular-nums", current && "text-lab-accent")}>{done ? <Check className="mt-0.5 h-3 w-3" /> : i + 1}</span>
                                <span>{st.title}</span>
                              </button>
                            </li>
                          );
                        })}
                      </ol>
                    )}
                  </div>
                );
              })}
          </div>
        );
      })}
      {footer}
    </nav>
  );
}

/** Desktop rail. On phones: a chip strip (Gen AI) or a slide-in drawer (the long lists). */
export function LabSidebar(props: Props) {
  const { className, mobile = "drawer", groups, activeId, onPick } = props;
  const [drawer, setDrawer] = useState(false);
  const flat = groups.flatMap((g) => g.items);
  return (
    <>
      <aside data-chrome className={cn("lab-side min-h-0 border-lab-border bg-lab-panel text-lab-text", mobile === "strip" ? "border-b lg:border-b-0 lg:border-r lg:overflow-y-auto" : "hidden border-r lg:block lg:overflow-y-auto", className)}>
        {mobile === "strip" && (
          <div className="flex gap-1.5 overflow-x-auto px-3 py-2 lg:hidden">
            {flat.map((i) => (
              <button
                key={i.id}
                type="button"
                onClick={() => onPick?.(i.id)}
                className={cn("shrink-0 rounded-full border px-2.5 py-1.5 text-[11px]", i.id === activeId ? "border-lab-accent bg-lab-raised text-lab-accent" : "border-lab-border text-lab-muted")}
              >
                {i.num} {i.short ?? i.title}
              </button>
            ))}
          </div>
        )}
        <div className={mobile === "strip" ? "hidden lg:block" : undefined}>
          <Body {...props} />
        </div>
      </aside>
      {mobile === "drawer" && (
        <>
          <RailTool order={1} art="topics" label="Topics" title="Show the list of topics" on={drawer} onClick={() => setDrawer((v) => !v)} className="lg:hidden" />
          <button
            data-chrome
            type="button"
            onClick={() => setDrawer(true)}
            className="fixed bottom-[calc(1rem+var(--mbar,0px))] left-4 z-40 flex md:hidden items-center gap-2 rounded-full bg-cyan-500 px-4 py-2.5 text-sm font-medium text-white shadow-lg lg:hidden"
          >
            <Menu className="h-4 w-4" /> Topics
          </button>
          {drawer && (
            <div className="fixed inset-0 z-[56] lg:hidden" onClick={() => setDrawer(false)}>
              <div className="absolute inset-0 bg-black/60" />
              <div className="lab-side absolute inset-y-0 left-0 w-80 max-w-[88vw] overflow-y-auto bg-lab-panel text-lab-text shadow-2xl" onClick={(e) => e.stopPropagation()}>
                <Body {...props} after={() => setDrawer(false)} />
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
