import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import "@/components/interview-quiz/quiz.css";
import { CodeSnippet } from "@/components/interview-quiz/CodeSnippet";
import { RichText } from "@/components/interview-quiz/RichText";
import { TOPIC_LESSON } from "@/data/interview-quiz/mock-prompts";
import { DIFFICULTIES, TOPICS, type Question } from "@/data/interview-quiz/types";
import { loadTopic } from "@/lib/interview-quiz/loader";
import { CrumbLeaf } from "@/components/MobileCrumbs";
import { JsonLd, lessonLd, pageMeta } from "@/lib/seo";

const LEVEL = { easy: "Easy", medium: "Medium", hard: "Hard" } as const;
const plain = (s: string) => s.replace(/[`*]/g, "");
const find = (id: string) => TOPICS.find((t) => t.id === id);
const nameOf = (label: string) => label.replace(/ \(.*\)/, "");

export const dynamicParams = false;

export function generateStaticParams() {
  return TOPICS.map((t) => ({ topic: t.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ topic: string }> }): Promise<Metadata> {
  const t = find((await params).topic);
  if (!t) return {};
  const list = await loadTopic(t.id);
  const name = nameOf(t.label);
  return pageMeta({
    title: `${list.length} ${name} interview questions and answers`,
    description: `${name} interview questions for freshers and 3 years of experience, with short answers, simple examples, code and what to say. For example: ${plain(list[0].question)}`,
    path: `/interview-questions/${t.id}`,
    keywords: [`${name} interview questions`, `${name} interview questions and answers`, `${name} questions for 3 years experience`],
  });
}

function Item({ q }: { q: Question }) {
  const e = q.explanation;
  return (
    <article id={q.id} className="iq-card scroll-mt-20">
      <h3 style={{ fontSize: "1.12rem", lineHeight: 1.4 }}><RichText text={q.question} /></h3>
      {q.questionCode && <CodeSnippet example={q.questionCode} />}
      <p style={{ marginTop: ".6rem", lineHeight: 1.6 }}><RichText text={e.shortAnswer} /></p>
      <details style={{ marginTop: ".5rem" }}>
        <summary style={{ cursor: "pointer", fontWeight: 600, minHeight: 32, color: "var(--iq-accent)" }}>Full explanation</summary>
        <div className="iq-expl" style={{ marginTop: ".6rem" }}>
          <p className="iq-simple"><RichText text={e.simple} /></p>
          <p style={{ lineHeight: 1.6 }}><RichText text={e.technical} /></p>
          {e.code && <CodeSnippet example={e.code} />}
          <div className="iq-say"><span className="iq-sublabel">Say it in the interview</span><p><RichText text={e.interviewLine} /></p></div>
          <p style={{ lineHeight: 1.6 }}><RichText text={e.trap} /></p>
        </div>
      </details>
    </article>
  );
}

export default async function TopicQuestionsPage({ params }: { params: Promise<{ topic: string }> }) {
  const t = find((await params).topic);
  if (!t) notFound();
  const list = await loadTopic(t.id);
  const name = nameOf(t.label);
  const lesson = TOPIC_LESSON[t.id];
  const path = `/interview-questions/${t.id}`;
  return (
    <main className="iq">
      <CrumbLeaf label={name} />
      <div className="iq-wrap">
        <header>
          <h1 className="iq-title">{name} interview questions and answers</h1>
          <div className="iq-actions" style={{ marginTop: "1rem" }}>
            <Link href={`/interview-quiz?topic=${t.id}`} className="iq-btn iq-btn-primary">Practise these {list.length} as a quiz</Link>
            {lesson && <Link href={lesson.href} className="iq-btn">{lesson.label}</Link>}
          </div>
        </header>
        {DIFFICULTIES.map((d) => {
          const some = list.filter((q) => q.difficulty === d);
          if (!some.length) return null;
          return (
            <section key={d} aria-labelledby={`h-${d}`} style={{ display: "grid", gap: ".8rem", marginTop: ".8rem", gridTemplateColumns: "minmax(0,1fr)" }}>
              <h2 id={`h-${d}`} style={{ fontSize: "1.25rem" }}>{LEVEL[d]}</h2>
              {some.map((q) => <Item key={q.id} q={q} />)}
            </section>
          );
        })}
        <nav aria-label="Other topics" className="iq-row" style={{ marginTop: "1rem" }}>
          {TOPICS.filter((x) => x.id !== t.id).map((x) => <Link key={x.id} href={`/interview-questions/${x.id}`} className="iq-chip">{nameOf(x.label)}</Link>)}
        </nav>
      </div>
      <JsonLd
        data={[
          ...lessonLd({ name: `${name} interview questions`, description: `${list.length} ${name} interview questions with answers.`, path, section: "Interview questions", sectionPath: "/interview-questions" }),
          { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: list.map((q) => ({ "@type": "Question", name: plain(q.question), acceptedAnswer: { "@type": "Answer", text: plain(`${q.explanation.shortAnswer} ${q.explanation.interviewLine}`) } })) },
        ]}
      />
    </main>
  );
}
