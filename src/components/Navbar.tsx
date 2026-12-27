"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { ArrowDown01Icon, Search01Icon } from "hugeicons-react";
import { Art } from "@/components/ui/Art";
import { ARCHIVED, BILLU, SITE_NAME, findSubject } from "@/lib/subjects";
import { SearchDialog } from "./SearchDialog";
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

export function Navbar() {
  const pathname = usePathname();
  const [track, setTrack] = useState<string | null>(null);
  useEffect(() => setTrack(new URLSearchParams(window.location.search).get("track")), [pathname]);
  const current = findSubject(pathname, track);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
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
      <header data-chrome className="sticky top-0 z-50 w-full border-b border-slate-800 bg-background/80 px-4 backdrop-blur-sm sm:px-6 md:fixed md:inset-x-0 md:border-0 md:bg-[var(--shell)] md:px-4 md:backdrop-blur-none">
        <div className="flex h-14 items-center justify-between md:h-[var(--chrome-top)] gap-4">
          <div className="flex items-center gap-4 lg:gap-6">
            {/* Where you are: Billu Class is a part of Ustad Billu. */}
            <nav aria-label="Site" className="flex items-center gap-2 whitespace-nowrap text-[15px]">
              <a href={BILLU.site} className="flex items-center gap-2 font-medium text-slate-400 transition-colors hover:text-slate-100">
                <Image src={BILLU.mascot} alt="" width={24} height={24} className="h-7 w-7 rounded-full bg-[#fdf3dc] object-contain p-0.5" priority />
                Ustad Billu
              </a>
              <span aria-hidden="true" className="text-slate-600">/</span>
              <Link href="/" className="font-semibold text-slate-100">{SITE_NAME}</Link>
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
                  <Link href="/study" className={cn("gap-2", isActive("/study") && "text-cyan-300")}><Art name="progress" size={18} /> My progress</Link>
                </DropdownMenuItem>
                {pathname === "/javascript" && (
                  <DropdownMenuItem onSelect={() => setIsModalOpen(true)} className="cursor-pointer focus:bg-slate-800">
                    <Art name="cheatsheets" size={18} className="mr-2" /> Download PDF
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem asChild data-install className="cursor-pointer focus:bg-slate-800">
                  <Link href="/app" className="gap-2"><Art name="phone" size={18} /> Android app</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="cursor-pointer focus:bg-slate-800">
                  <a href={BILLU.youtube} target="_blank" rel="noopener noreferrer" className="gap-2"><Art name="tv" size={18} /> YouTube channel</a>
                </DropdownMenuItem>
                <DropdownMenuItem asChild className="cursor-pointer focus:bg-slate-800">
                  <a href={BILLU.instagram} target="_blank" rel="noopener noreferrer" className="gap-2"><Art name="camera" size={18} /> Instagram</a>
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
