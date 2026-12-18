import type { Metadata } from "next";
import { V2Nav } from "@/components/aws-v2/V2Nav";
import { ReaderShell } from "@/components/aws-v2/ReaderShell";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "Backend and System Design",
  description: "Backend and system design from first principles for frontend developers: servers, databases, caching, queues, deploys and interview answers, in plain words.",
  path: "/system-design",
  keywords: ["system design", "backend basics", "system design interview", "frontend to full stack"],
});

export default function SystemDesignLayout({ children }: { children: React.ReactNode }) {
  return (
    <ReaderShell>
      <V2Nav trackId="system-design" />
      <div className="min-w-0 flex-1">{children}</div>
    </ReaderShell>
  );
}
