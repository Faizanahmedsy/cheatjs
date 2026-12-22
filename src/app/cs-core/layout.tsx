import type { Metadata } from "next";
import { V2Nav } from "@/components/aws-v2/V2Nav";
import { ReaderShell } from "@/components/aws-v2/ReaderShell";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({
  title: "CS Core: OS, networks, DBMS and OOP for interviews",
  description: "Operating systems, computer networks, DBMS, OOP and low-level design for product company interviews, in plain words, with worked examples, answers to say aloud and one-page revision sheets.",
  path: "/cs-core",
  keywords: ["CS fundamentals", "operating system interview questions", "computer networks interview", "DBMS interview questions", "OOP and SOLID", "low level design"],
});

export default function CsCoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <ReaderShell>
      <V2Nav trackId="cs-core" />
      <div className="min-w-0 flex-1">{children}</div>
    </ReaderShell>
  );
}
