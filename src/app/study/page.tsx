import type { Metadata } from "next";
import { BackupBox } from "@/components/progress/BackupBox";
import { PracticeResults } from "@/components/progress/PracticeResults";
import { ProgressOverview } from "@/components/progress/ProgressOverview";
import { NextUp } from "@/components/progress/NextUp";
import { OfflineButton } from "@/components/study/OfflineButton";
import { SyncBox } from "@/components/progress/SyncBox";
import { FIREBASE } from "@/lib/sync/config";
import { saaC03 } from "@/data/exam-papers/saa-c03";
import { ALL_TRACKS, hrefFor } from "@/lib/aws-v2/pages";
import { VISUAL_PAGES } from "@/lib/visual-explainers";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = { ...pageMeta({ title: "My progress", description: "Everything you have done across Billu Class, plus bookmarks and flashcards.", path: "/study" }), robots: { index: false, follow: true } };

export default async function StudyPage() {
  const paper = await saaC03();
  const label = (group: string) => paper.groups.find((g) => g.id === group)?.label ?? "";
  const papers = paper.levels.map((l) => ({ id: l.id, label: l.label === label(l.group) ? l.label : `${label(l.group)}, ${l.label}` }));
  const lessons = ALL_TRACKS.flatMap((t) => t.pages.map((p) => hrefFor(p.slug, t)));
  return (
    <main className="mx-auto max-w-4xl px-4 py-8 text-slate-50">
      <h1 className="mb-1 font-headline text-3xl font-bold text-slate-100">My progress</h1>
      <p className="mb-6 text-slate-400">{FIREBASE ? "Saved in this browser. No account needed." : "Saved in this browser only, with no account."}</p>
      <SyncBox />
      <NextUp />
      <ProgressOverview />
      <PracticeResults papers={papers} />
      <BackupBox />
      <OfflineButton
        packs={[
          { id: "lessons", label: "Lessons and flashcards", urls: ["/", "/study", "/flashcards", ...lessons] },
          { id: "visuals", label: "Quick Visuals", urls: ["/", "/explainers", ...VISUAL_PAGES.map((v) => `/visual/${v}`)] },
        ]}
      />
    </main>
  );
}
