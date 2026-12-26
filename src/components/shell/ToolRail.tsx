"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Art } from "@/components/ui/Art";
import { BILLU, findSubject } from "@/lib/subjects";
import { setReadingFocus } from "@/lib/reading-focus";
import { TOOL_SLOT, ToolButton } from "./RailTool";

/** The menu on the right: what you can do with the open page, then what is yours. */
export function ToolRail() {
  const pathname = usePathname();
  const video = findSubject(pathname)?.subject.video;
  // The DSA visualizer has a full screen player of its own.
  const ownFocus = pathname === "/visualizer";
  return (
    <aside data-chrome aria-label="Page tools" className="scroll-quiet fixed bottom-0 right-0 top-[var(--chrome-top)] z-50 hidden w-[var(--rail-r)] flex-col items-center overflow-y-auto overflow-x-hidden bg-[var(--shell)] px-1 pb-2 md:flex">
      <a href={video?.href ?? BILLU.youtube} target="_blank" rel="noopener noreferrer" title={video?.label ?? "Billu on YouTube"} aria-label={`${video?.label ?? "Billu on YouTube"} (opens in a new tab)`} className="rail-item rail-tool">
        <span className="rail-tile"><Art name="tv" size={26} /></span>
        Watch
      </a>
      <span aria-hidden="true" className="my-1.5 h-px w-7 shrink-0 bg-[var(--shell-line)]" />
      <div id={TOOL_SLOT} className="flex w-full flex-col" />
      {!ownFocus && <ToolButton art="focus" label="Focus" title="Focus: hide the menus (F)" onClick={() => setReadingFocus(true)} />}
      <div className="mt-auto flex w-full flex-col pt-2">
        <Link href="/study" title="My progress" aria-current={pathname === "/study" ? "page" : undefined} data-on={pathname === "/study"} className="rail-item rail-tool">
          <span className="rail-tile"><Art name="progress" size={24} /></span>
          Progress
        </Link>
        <ToolButton
          art="keys"
          label="Keys"
          title="Keyboard shortcuts"
          className="rail-keys"
          onClick={() => window.dispatchEvent(new KeyboardEvent("keydown", { key: "/", ctrlKey: true }))}
        />
      </div>
    </aside>
  );
}
