import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import "@/components/interview-quiz/quiz.css";
import { CodeSnippet } from "@/components/interview-quiz/CodeSnippet";
import { RichText } from "@/components/interview-quiz/RichText";
import { CrumbLeaf } from "@/components/MobileCrumbs";
import { ALL_PROBLEMS, problemsInGroup } from "@/lib/visualizer/catalog";
import { JsonLd, lessonLd, pageMeta } from "@/lib/seo";

export const dynamicParams = false;

export function generateStaticParams() {
  return ALL_PROBLEMS.map((p) => ({ id: p.id }));
}

const find = (id: string) => ALL_PROBLEMS.find((p) => p.id === id);
const groupName = (g: string) => g.replace("Pre-DSA · ", "");

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const p = find((await params).id);
  if (!p) return {};
  return pageMeta({
    title: `${p.title}: simple solution, step by step`,
    description: `${p.statement.replace(/`/g, "")} The idea in plain words, JavaScript code, ${p.complexity.time} time, and a visual that runs it line by line.`.slice(0, 300),
    path: `/dsa-questions/${p.id}`,
    keywords: [`${p.title} solution`, `${p.title} explained`, `${p.title} JavaScript`, groupName(p.group)],
  });
}

export default async function DsaQuestionPage({ params }: { params: Promise<{ id: string }> }) {
  const p = find((await params).id);
  if (!p) notFound();
  const group = problemsInGroup(p.group);
  const at = group.findIndex((x) => x.id === p.id);
  const near = [group[at - 1], group[at + 1]];
  return (
    <main className="iq">
      <CrumbLeaf label={p.title} />
      <article className="iq-wrap">
        <header>
          <h1 className="iq-title">{p.title}</h1>
          <p className="iq-sub">{groupName(p.group)} · {p.difficulty}</p>
          <p style={{ marginTop: ".9rem", fontSize: "1.05rem", lineHeight: 1.6 }}><RichText text={p.statement} /></p>
          <pre className="iq-code" style={{ marginTop: ".8rem", whiteSpace: "pre-wrap" }}>{p.example}</pre>
          <div className="iq-actions" style={{ marginTop: "1rem" }}>
            <Link href={`/visualizer?problem=${p.id}`} className="iq-btn iq-btn-primary">Run it line by line</Link>
            <Link href="/dsa-questions" className="iq-btn">All DSA questions</Link>
          </div>
        </header>
        <section className="iq-card">
          <h2 style={{ fontSize: "1.2rem" }}>The idea</h2>
          <p style={{ marginTop: ".5rem", lineHeight: 1.65 }}><RichText text={p.approach} /></p>
          <ul style={{ margin: ".8rem 0 0", paddingLeft: "1.2rem", display: "grid", gap: ".35rem", lineHeight: 1.55, listStyle: "disc" }}>
            {p.watch.map((w) => <li key={w}><RichText text={w} /></li>)}
          </ul>
        </section>
        <section className="iq-card">
          <h2 style={{ fontSize: "1.2rem" }}>Code</h2>
          <CodeSnippet example={{ language: "js", code: p.code }} />
          <dl style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: ".3rem 1rem", margin: "1rem 0 0", lineHeight: 1.55 }}>
            <dt style={{ fontWeight: 600 }}>Time</dt><dd style={{ margin: 0 }}><RichText text={p.complexity.time} /></dd>
            <dt style={{ fontWeight: 600 }}>Space</dt><dd style={{ margin: 0 }}><RichText text={p.complexity.space} /></dd>
          </dl>
        </section>
        <nav aria-label="More questions" className="iq-actions">
          {near.map((x) => x && <Link key={x.id} href={`/dsa-questions/${x.id}`} className="iq-btn">{x === near[0] ? `← ${x.title}` : `${x.title} →`}</Link>)}
        </nav>
      </article>
      <JsonLd data={lessonLd({ name: p.title, description: p.statement.replace(/`/g, ""), path: `/dsa-questions/${p.id}`, section: "DSA questions", sectionPath: "/dsa-questions" })} />
    </main>
  );
}
