import type { Metadata } from "next";
import { V2Nav } from "@/components/aws-v2/V2Nav";
import { ReaderShell } from "@/components/aws-v2/ReaderShell";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "DSA: the full course",
  description: "A full data structures and algorithms course in plain words: Big-O, arrays, hashing, trees, graphs, dynamic programming and the coding interview playbook, with every idea runnable in the Visual Lab.",
  path: "/dsa-course",
  keywords: ["DSA course", "data structures and algorithms", "LeetCode patterns", "coding interview", "dynamic programming"],
});

export default function DsaCourseLayout({ children }: { children: React.ReactNode }) {
  return (
    <ReaderShell>
      <V2Nav trackId="dsa-course" />
      <div className="min-w-0 flex-1">{children}</div>
    </ReaderShell>
  );
}
