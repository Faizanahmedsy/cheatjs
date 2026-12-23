"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { ArrowDown01Icon, Clock01Icon, GridViewIcon, Home01Icon, InstagramIcon, Search01Icon, SmartPhone01Icon, YoutubeIcon } from "hugeicons-react";
import { Icon3D, SUBJECT_ICON } from "@/components/ui/Icon3D";
import { ARCHIVED, BILLU, SITE_NAME, SUBJECTS, findSubject } from "@/lib/subjects";
import { SearchDialog } from "./SearchDialog";
import { SubjectsMenu } from "./SubjectsMenu";
import { MobileBar } from "./MobileBar";
import { ModeToggle } from "./ModeToggle";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

// The PDF maker is large, so it is loaded only when somebody opens it.
const PDFDownloadModal = dynamic(() => import("./PDFDownloadModal").then((m) => m.PDFDownloadModal), { ssr: false });

const archivedLinks = ARCHIVED;
const SIDE_IDS = ["explainers", "quiz"];
const explainersSubject = SUBJECTS.find((x) => x.id === "explainers");
const quizSubject = SUBJECTS.find((x) => x.id === "quiz");

export function Navbar() {
  const pathname = usePathname();
  const [track, setTrack] = useState<string | null>(null);
  useEffect(() => setTrack(new URLSearchParams(window.location.search).get("track")), [pathname]);
  const current = findSubject(pathname, track);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [mega, setMega] = useState(false);
  const megaRef = useRef<HTMLDivElement>(null);
  const openedAt = useRef(0);
  const openMega = () => { if (!mega) openedAt.current = Date.now(); setMega(true); };
  // A short wait, so the menu does not flash open when the mouse only passes by, nor close on the way down to it
  const wait = useRef<ReturnType<typeof setTimeout>>();
  const hover = (over: boolean) => { clearTimeout(wait.current); wait.current = setTimeout(over ? openMega : () => setMega(false), over ? 120 : 220); };
  useEffect(() => () => clearTimeout(wait.current), []);
  const topicSubject = current && !SIDE_IDS.includes(current.subject.id) ? current.subject : null;
  useEffect(() => { clearTimeout(wait.current); setMega(false); }, [pathname]);
  useEffect(() => {
    if (!mega) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMega(false);
    const onDown = (e: PointerEvent) => { if (megaRef.current && !megaRef.current.contains(e.target as Node)) setMega(false); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("pointerdown", onDown); };
  }, [mega]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((v) => !v);
      } else if (e.key === "/" && !e.ctrlKey && !e.metaKey && !/^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement)?.tagName) && !(e.target as HTMLElement)?.isContentEditable) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (href: string) => pathname === href;
  return (
    <>
      <header data-chrome className="sticky top-0 z-50 w-full border-b border-slate-800 bg-background/80 backdrop-blur-sm px-4 sm:px-6 lg:px-8">
        <div className="flex h-14 items-center justify-between gap-4">
          <div className="flex items-center gap-4 lg:gap-6">
            <Link href="/" className="flex items-center gap-2">
              <Image src={BILLU.mascot} alt="" width={24} height={24} className="h-7 w-7 rounded-full bg-[#fdf3dc] object-contain p-0.5" priority />
              <span className="text-[15px] font-semibold text-slate-100 whitespace-nowrap">{SITE_NAME}</span>
            </Link>
            <nav className="hidden md:flex items-center gap-1 text-sm whitespace-nowrap" aria-label="Main">
              <div ref={megaRef} className="relative" onPointerEnter={(e) => e.pointerType === "mouse" && hover(true)} onPointerLeave={(e) => e.pointerType === "mouse" && hover(false)}>
                <button
                  type="button"
                  aria-expanded={mega}
                  aria-haspopup="true"
                  onClick={() => { clearTimeout(wait.current); if (mega && Date.now() - openedAt.current > 350) setMega(false); else openMega(); }}
                  className={cn("flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-medium transition-colors", mega || topicSubject ? "border-slate-600 bg-slate-800 text-slate-50" : "border-slate-700/70 text-slate-300 hover:bg-slate-800/70 hover:text-slate-50")}
                >
                  <GridViewIcon size={16} />
                  {topicSubject ? topicSubject.label : "Subjects"}
                  <ArrowDown01Icon size={14} className={cn("transition-transform", mega && "rotate-180")} />
                </button>
                {mega && (
                  // The header is the frame for this layer (backdrop-blur), so its height is set here and not with bottom-0
                  <div className="fixed inset-x-0 top-14 z-50 h-[calc(100dvh-3.5rem)] bg-black/60" onClick={(e) => e.target === e.currentTarget && setMega(false)}>
                    <div className="fx-in max-h-full overflow-y-auto border-b border-slate-800 bg-slate-900 px-4 pb-6 pt-3 shadow-2xl sm:px-6 lg:px-8">
                      <SubjectsMenu here={current?.tab.href} onPick={() => setMega(false)} />
                    </div>
                  </div>
                )}
              </div>
              {[explainersSubject, quizSubject].map((subject) => {
                if (!subject) return null;
                const active = current?.subject.id === subject.id;
                return (
                  <Link
                    key={subject.id}
                    href={subject.tabs[0].href}
                    className={cn("flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-medium transition-colors", active ? "border-slate-600 bg-slate-800 text-slate-50" : "border-slate-700/70 text-slate-300 hover:bg-slate-800/70 hover:text-slate-50")}
                  >
                    <Icon3D name={SUBJECT_ICON[subject.id]} size={20} />
                    {subject.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => setSearchOpen(true)}
              aria-label="Search (Ctrl+K)"
              className="hidden items-center justify-between gap-3 rounded-full bg-slate-800/70 px-4 py-2 text-sm text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-200 md:flex lg:min-w-[240px]"
            >
              <span className="flex items-center gap-2"><Search01Icon size={16} /> Search</span>
              <kbd className="hidden whitespace-nowrap text-[10px] text-slate-600 xl:inline">Ctrl K</kbd>
            </button>
            <span className="hidden md:inline"><ModeToggle /></span>
            <DropdownMenu>
              <DropdownMenuTrigger className="hidden rounded-full px-3.5 py-1.5 text-sm text-slate-400 hover:bg-slate-800 hover:text-slate-100 focus-visible:outline-none md:block">
                <span className="flex items-center gap-1">More <ArrowDown01Icon size={14} /></span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56 rounded-2xl border-slate-800 bg-slate-900 p-1.5 text-slate-200 shadow-2xl">
                <DropdownMenuItem asChild className="cursor-pointer focus:bg-slate-800">
                  <Link href="/study" className={cn("gap-2", isActive("/study") && "text-cyan-300")}><Clock01Icon size={16} /> My progress</Link>
                </DropdownMenuItem>
                {pathname === "/javascript" && (
                  <DropdownMenuItem onSelect={() => setIsModalOpen(true)} className="cursor-pointer focus:bg-slate-800">
                    Download PDF
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem asChild data-install className="cursor-pointer focus:bg-slate-800">
                  <Link href="/app" className="gap-2"><SmartPhone01Icon size={16} /> Android app</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="cursor-pointer focus:bg-slate-800">
                  <a href={BILLU.site} className="gap-2"><Home01Icon size={16} /> Ustad Billu home</a>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="cursor-pointer focus:bg-slate-800">
                  <a href={BILLU.youtube} target="_blank" rel="noopener noreferrer" className="gap-2"><YoutubeIcon size={16} className="text-[#ff3b30]" /> YouTube channel</a>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="cursor-pointer focus:bg-slate-800">
                  <a href={BILLU.instagram} target="_blank" rel="noopener noreferrer" className="gap-2"><InstagramIcon size={16} className="text-[#e1306c]" /> Instagram</a>
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-slate-800" />
                <DropdownMenuLabel className="text-[11px] font-normal text-slate-500">Old versions</DropdownMenuLabel>
                {archivedLinks.map(({ href, label }) => (
                  <DropdownMenuItem key={href} asChild className="cursor-pointer text-slate-400 focus:bg-slate-800">
                    <Link href={href}>{label}</Link>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <MobileBar
        current={current?.subject ?? null}
        onSearch={() => setSearchOpen(true)}
        onPdf={pathname === "/javascript" ? () => setIsModalOpen(true) : undefined}
      />

      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
      {/* PDF Download Modal */}
      {isModalOpen && <PDFDownloadModal isOpen onClose={() => setIsModalOpen(false)} />}
    </>
  );
}
