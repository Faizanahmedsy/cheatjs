"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Art } from "@/components/ui/Art";
import { FormatName, SUBJECT_ICON } from "@/components/ui/SubjectArt";
import { SUBJECTS, byFormat, findSubject, type Subject } from "@/lib/subjects";
import { cn } from "@/lib/utils";

const ALWAYS = ["explainers", "quiz"];
const TOP = SUBJECTS.filter((s) => ALWAYS.includes(s.id));
const TOPICS = SUBJECTS.filter((s) => !ALWAYS.includes(s.id));
/** The rail is narrow, so two names are shorter here. */
const SHORT: Record<string, string> = { "system-design": "Design" };

/** The menu on the left: Home, Visuals, Quiz, then one button per subject that opens its pages. */
export function SideRail() {
  const pathname = usePathname();
  const [track, setTrack] = useState<string | null>(null);
  useEffect(() => setTrack(new URLSearchParams(window.location.search).get("track")), [pathname]);
  const current = findSubject(pathname, track);

  const [open, setOpen] = useState<string | null>(null);
  const [place, setPlace] = useState({ top: 0, max: 0 });
  const rail = useRef<HTMLElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const byMouse = useRef(false);
  const wait = useRef<ReturnType<typeof setTimeout>>();

  const show = useCallback((id: string | null) => {
    clearTimeout(wait.current);
    if (id) {
      // The menu starts next to its button, and moves up when it would run off the bottom.
      const box = rail.current?.querySelector(`[data-subject="${id}"]`)?.getBoundingClientRect();
      const groups = byFormat(SUBJECTS.find((s) => s.id === id)!);
      const height = groups.reduce((sum, g) => sum + 32 + g.tabs.length * 40, 0) + (groups.length - 1) * 17 + 18;
      const room = window.innerHeight - 12;
      if (box) setPlace({ top: Math.max(60, Math.min(box.top - 4, room - height)), max: room - 60 });
    }
    setOpen(id);
  }, []);
  /** A short wait: the menu does not flash when the mouse passes by, nor close on the way over to it. */
  const later = (id: string | null) => {
    clearTimeout(wait.current);
    wait.current = setTimeout(() => {
      byMouse.current = !!id;
      show(id);
    }, id ? (open ? 60 : 140) : 240);
  };

  useEffect(() => () => clearTimeout(wait.current), []);
  useEffect(() => show(null), [pathname, show]);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!menu.current?.contains(t) && !rail.current?.contains(t)) show(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        rail.current?.querySelector<HTMLElement>(`[data-subject="${open}"]`)?.focus();
        show(null);
      }
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        const links = [...(menu.current?.querySelectorAll<HTMLElement>("a") ?? [])];
        if (!links.length) return;
        e.preventDefault();
        const i = links.indexOf(document.activeElement as HTMLElement);
        links[(i + (e.key === "ArrowDown" ? 1 : -1) + links.length) % links.length].focus();
      }
    };
    const close = () => show(null);
    window.addEventListener("pointerdown", away);
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("pointerdown", away);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", close);
    };
  }, [open, show]);

  const press = (id: string) => {
    // With a mouse the menu is already open when the click comes. That click must not close it again.
    if (open === id && !byMouse.current) return show(null);
    byMouse.current = false;
    show(id);
  };
  const subject = TOPICS.find((s) => s.id === open);

  return (
    <>
      <nav
        ref={rail}
        data-chrome
        aria-label="Main"
        onPointerLeave={(e) => e.pointerType === "mouse" && later(null)}
        className="scroll-quiet fixed bottom-0 left-0 top-[var(--chrome-top)] z-50 hidden w-[var(--rail-l)] flex-col items-center gap-0.5 overflow-y-auto overflow-x-hidden bg-[var(--shell)] px-1 pb-2 md:flex"
      >
        <Link href="/" className="rail-item" data-on={pathname === "/"} aria-current={pathname === "/" ? "page" : undefined}>
          <span className="rail-tile"><Art name="home" size={24} /></span>
          Home
        </Link>
        {TOP.map((s) => (
          <Link key={s.id} href={s.tabs[0].href} className="rail-item" data-on={current?.subject.id === s.id} aria-current={pathname === s.tabs[0].href ? "page" : undefined}>
            <span className="rail-tile"><Art name={SUBJECT_ICON[s.id]} size={24} /></span>
            {s.label}
          </Link>
        ))}
        <span aria-hidden="true" className="my-1 h-px w-9 shrink-0 bg-[var(--shell-line)]" />
        {TOPICS.map((s) => (
          <button
            key={s.id}
            type="button"
            data-subject={s.id}
            className="rail-item"
            data-on={current?.subject.id === s.id}
            aria-expanded={open === s.id}
            aria-controls={open === s.id ? "subject-menu" : undefined}
            onClick={() => press(s.id)}
            onPointerEnter={(e) => e.pointerType === "mouse" && later(s.id)}
          >
            <span className="rail-tile"><Art name={SUBJECT_ICON[s.id]} size={24} /></span>
            <span aria-hidden="true" className="rail-more" />
            {SHORT[s.id] ? <><span aria-hidden="true">{SHORT[s.id]}</span><span className="sr-only">{s.label}</span></> : s.label}
          </button>
        ))}
      </nav>
      {subject && (
        <div
          ref={menu}
          id="subject-menu"
          data-chrome
          style={{ top: place.top, maxHeight: place.max }}
          onPointerEnter={(e) => e.pointerType === "mouse" && clearTimeout(wait.current)}
          onPointerLeave={(e) => e.pointerType === "mouse" && later(null)}
          className="fx-side fixed left-[calc(var(--rail-l)-4px)] z-[55] hidden w-64 overflow-y-auto rounded-xl border border-slate-700 bg-slate-900 p-2 shadow-2xl shadow-black/40 md:block"
        >
          <Pages subject={subject} here={current?.tab.href} onPick={() => show(null)} />
        </div>
      )}
    </>
  );
}

/** The pages of one subject under three names: Visual, Text and Quiz. */
function Pages({ subject, here, onPick }: { subject: Subject; here?: string; onPick: () => void }) {
  return (
    <nav aria-label={subject.label} className="space-y-2">
      {byFormat(subject).map(({ format, tabs }, i) => (
        <div key={format} role="group" aria-labelledby={`menu-${format}`} className={cn(i > 0 && "border-t border-slate-700/70 pt-2")}>
          <p id={`menu-${format}`} className="flex h-8 items-center px-2">
            <FormatName format={format} className="text-[13px]" />
          </p>
          {tabs.map((tab) => (
            <Link
              key={tab.href}
              href={tab.href}
              onClick={onPick}
              aria-current={here === tab.href ? "page" : undefined}
              className={cn(
                "flex h-10 items-center rounded-[10px] pl-8 pr-2 text-[15px] font-medium text-slate-100 transition-colors hover:bg-slate-800 focus-visible:bg-slate-800 focus-visible:outline-none",
                here === tab.href && "bg-slate-800",
              )}
            >
              {tab.label}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}
