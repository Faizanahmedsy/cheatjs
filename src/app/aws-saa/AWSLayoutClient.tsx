"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { awsGroups } from "@/lib/aws-saa";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { CrumbLeaf } from "@/components/MobileCrumbs";
import { Menu } from "lucide-react";
import { useState, useCallback } from "react";

export default function AWSLayoutClient({
  children,
}: {
  children: React.ReactNode;
}) {
  const searchParams = useSearchParams();
  const currentTopic = searchParams.get("topic") || "ec2";
  const [isOpen, setIsOpen] = useState(false);
  const currentLabel = awsGroups.flatMap((g) => g.topics).find((t) => t.id === currentTopic)?.label;
  const openTopics = useCallback(() => setIsOpen(true), []);

  const SidebarContent = () => (
    <ScrollArea className="h-full p-4">
      <nav className="flex flex-col gap-2">
        {awsGroups.map((group) => (
          <div key={group.name} className="mb-4">
            <p className="px-3 text-xs font-medium text-slate-400 uppercase tracking-wider mb-2">
              {group.name}
            </p>
            {group.topics.map((link) => {
              const Icon = link.icon;
              const isActive = currentTopic === link.id;
              return (
                <Link
                  key={link.id}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-slate-800 text-cyan-300"
                      : "text-slate-400 hover:bg-slate-800/50 hover:text-slate-200"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </div>
        ))}
      </nav>
    </ScrollArea>
  );

  return (
    <div className="chrome-h flex h-[calc(100dvh-var(--chrome-top)-var(--chrome-bottom)-var(--mbar))]">
      {currentLabel && <CrumbLeaf label={currentLabel} onOpen={openTopics} />}
      {/* Mobile Sidebar Toggle */}
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button
            data-chrome
            variant="outline"
            size="icon"
            className="lg:hidden fixed bottom-[calc(1rem+var(--mbar)+var(--chrome-bottom))] right-[calc(var(--rail-r)+1rem)] z-40 h-12 w-12 rounded-full shadow-lg bg-slate-800 border-slate-700 hover:bg-slate-700"
          >
            <Menu className="h-6 w-6" />
            <span className="sr-only">Toggle sidebar</span>
          </Button>
        </SheetTrigger>
        <SheetContent
          side="left"
          className="w-64 p-0 bg-slate-900/95 border-slate-700/50"
        >
          <SidebarContent />
        </SheetContent>
      </Sheet>

      {/* Desktop Sidebar */}
      <aside data-chrome className="hidden lg:block w-64 flex-shrink-0 border-r border-slate-700/50 bg-slate-900/80">
        <SidebarContent />
      </aside>

      {/* Main Content */}
      <ScrollArea className="min-w-0 flex-1 bg-slate-900 [&_[data-radix-scroll-area-viewport]>div]:!block">
        <main>{children}</main>
      </ScrollArea>
    </div>
  );
}
