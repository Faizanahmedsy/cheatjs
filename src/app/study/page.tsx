import type { Metadata } from "next";
import { ProgressOverview } from "@/components/progress/ProgressOverview";
import { StudyDashboard } from "@/components/study/StudyDashboard";
import { OfflineButton } from "@/components/study/OfflineButton";
import { AWS_TRACK, GENAI_TRACK, hrefFor } from "@/lib/aws-v2/pages";

import { pageMeta } from "@/lib/seo";
export const metadata: Metadata = { ...pageMeta({ title: "My progress", description: "Everything you have done across Billu Class, plus bookmarks and flashcards.", path: "/study" }), robots: { index: false, follow: true } };

export default function StudyPage() {
  const urls = [AWS_TRACK, GENAI_TRACK].flatMap((t) => t.pages.map((p) => hrefFor(p.slug, t)));
  return (
    <main className="mx-auto max-w-4xl px-4 py-8 text-slate-50">
      <h1 className="mb-1 font-headline text-3xl font-bold text-slate-100">My progress</h1>
      <p className="mb-6 text-slate-400">Everything you have done across Billu Class, plus bookmarks and flashcards. Everything is saved in this browser only.</p>
      <ProgressOverview />
      <StudyDashboard tracks={[]} />
      <OfflineButton urls={["/", "/study", "/flashcards", ...urls]} />
    </main>
  );
}
