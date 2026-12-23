import { BASE_PATH } from "./base-path";

/**
 * The four "doors" of Billu Class and the pages behind each one.
 * Every subject follows the same steps: See (Visuals), Learn (visual or
 * text), Practice and Revise. The navbar, the subject tabs and the home page
 * all read from here, so a new page only needs adding once.
 */

export const BILLU = {
  name: "Ustad Billu",
  site: "https://ustadbillu.in",
  youtube: "https://www.youtube.com/@ustadbillu.youtube",
  instagram: "https://www.instagram.com/ustad.billu__",
  dsaPlaylist: "https://www.youtube.com/playlist?list=PLclWkBD-dMwM",
  mascot: `${BASE_PATH}/billu.webp`,
  /** Same mascot with a transparent background, for floating on any page. */
  mascotCut: `${BASE_PATH}/billu-cut.webp`,
} as const;

export const SITE_NAME = "Billu Class";

/** The four steps every subject follows: see the big picture, learn it, practise it, revise it. */
export type TabKind = "see" | "learn" | "practice" | "revise";

export const STEP_LABEL: Record<TabKind, string> = { see: "See", learn: "Learn", practice: "Practice", revise: "Revise" };
export const STEP_ORDER: TabKind[] = ["see", "learn", "practice", "revise"];

export interface SubjectTab {
  kind: TabKind;
  label: string;
  href: string;
  /** Extra path prefixes that count as this tab (article pages, etc). */
  match?: string[];
}

export interface Subject {
  id: string;
  label: string;
  emoji: string;
  blurb: string;
  /** Tailwind classes for the door card accent. */
  accent: string;
  tabs: SubjectTab[];
  /** Where Billu teaches this subject on video. */
  video: { label: string; href: string };
}

export const SUBJECTS: Subject[] = [
  {
    id: "explainers",
    label: "Visuals",
    emoji: "",
    blurb: "Moving pictures for DSA, system design, AI and ML, JavaScript, React, operating systems, networks, DBMS, OOP and AWS. Simple first, then technical, then the interview line.",
    accent: "from-orange-400/20 border-orange-400/40 text-orange-200",
    tabs: [{ kind: "see", label: "All chapters", href: "/explainers" }],
    video: { label: "Billu on YouTube", href: BILLU.youtube },
  },
  {
    id: "dsa",
    label: "DSA",
    emoji: "",
    blurb: "A full course from Big-O to dynamic programming, plus 174 problems that run line by line.",
    accent: "from-emerald-400/20 border-emerald-400/40 text-emerald-200",
    tabs: [
      { kind: "see", label: "Visuals", href: "/explainers/dsa" },
      { kind: "practice", label: "Problems", href: "/visualizer", match: ["/dsa-questions"] },
      { kind: "learn", label: "Course", href: "/dsa-course", match: ["/dsa-course/"] },
      { kind: "learn", label: "Deep Dive", href: "/deep-dive", match: ["/deep-dive/"] },
      { kind: "practice", label: "Quiz", href: "/interview-quiz?topic=dsa" },
      { kind: "revise", label: "Flashcards", href: "/flashcards?track=dsa" },
    ],
    video: { label: "LeetCode Ki Soch on YouTube", href: BILLU.dsaPlaylist },
  },
  {
    id: "gen-ai",
    label: "AI & ML",
    emoji: "",
    blurb: "How AI and machine learning work, from data to LLMs, RAG and agents, in plain words and pictures.",
    accent: "from-violet-400/20 border-violet-400/40 text-violet-200",
    tabs: [
      { kind: "see", label: "Visuals", href: "/explainers/ai-ml", match: ["/explainers/machine-learning", "/explainers/ai-engineering"] },
      { kind: "learn", label: "Visual Lab", href: "/ai-engineering/visual-lab" },
      { kind: "learn", label: "Notes", href: "/gen-ai", match: ["/gen-ai/"] },
      { kind: "practice", label: "Quiz", href: "/interview-quiz?topic=ai-ml" },
      { kind: "revise", label: "Flashcards", href: "/flashcards?track=gen-ai" },
    ],
    video: { label: "Billu on YouTube", href: BILLU.youtube },
  },
  {
    id: "aws",
    label: "AWS",
    emoji: "",
    blurb: "SAA exam notes plus 49 services you can break and watch recover.",
    accent: "from-amber-400/20 border-amber-400/40 text-amber-200",
    tabs: [
      { kind: "see", label: "Visuals", href: "/explainers/aws" },
      { kind: "learn", label: "Visual Lab", href: "/aws-lab", match: ["/aws-lab/"] },
      { kind: "learn", label: "SAA notes", href: "/aws-saa-v2", match: ["/aws-saa-v2/"] },
      { kind: "practice", label: "Practice papers", href: "/aws-saa-practice" },
      { kind: "practice", label: "Quiz", href: "/interview-quiz?topic=aws" },
      { kind: "revise", label: "Flashcards", href: "/flashcards?track=aws" },
    ],
    video: { label: "Billu on YouTube", href: BILLU.youtube },
  },
  {
    id: "system-design",
    label: "System Design",
    emoji: "",
    blurb: "Backend from first principles: servers, databases, scaling, deploys, interview answers.",
    accent: "from-rose-400/20 border-rose-400/40 text-rose-200",
    tabs: [
      { kind: "see", label: "Visuals", href: "/explainers/backend", match: ["/explainers/backend-basics", "/explainers/system-design-interviews"] },
      { kind: "learn", label: "Lessons", href: "/system-design", match: ["/system-design/"] },
      { kind: "practice", label: "Quiz", href: "/interview-quiz?topic=system-design" },
      { kind: "revise", label: "Flashcards", href: "/flashcards?track=system-design" },
    ],
    video: { label: "Billu on YouTube", href: BILLU.youtube },
  },
  {
    id: "cs-core",
    label: "CS Core",
    emoji: "",
    blurb: "Operating systems, networks, DBMS and OOP: the theory product companies ask, with answers to say aloud.",
    accent: "from-teal-400/20 border-teal-400/40 text-teal-200",
    tabs: [
      { kind: "see", label: "Visuals", href: "/explainers/cs-core", match: ["/explainers/operating-systems", "/explainers/computer-networks", "/explainers/dbms-sql", "/explainers/oop-design", "/explainers/computer-architecture"] },
      { kind: "learn", label: "Lessons", href: "/cs-core", match: ["/cs-core/"] },
      { kind: "practice", label: "Quiz", href: "/interview-quiz?topic=cs-core" },
      { kind: "revise", label: "Revision sheets", href: "/cs-core/revision-os", match: ["/cs-core/revision-"] },
      { kind: "revise", label: "Flashcards", href: "/flashcards?track=cs-core" },
    ],
    video: { label: "Billu on YouTube", href: BILLU.youtube },
  },
  {
    id: "javascript",
    label: "JavaScript",
    emoji: "",
    blurb: "JavaScript, React and Next.js: what happens inside, cheatsheets and interview questions.",
    accent: "from-cyan-400/20 border-cyan-400/40 text-cyan-200",
    tabs: [
      { kind: "see", label: "Visuals", href: "/explainers/javascript", match: ["/explainers/javascript-core", "/explainers/react-frontend"] },
      { kind: "learn", label: "Cheatsheets", href: "/javascript" },
      { kind: "practice", label: "Quiz", href: "/interview-quiz?topic=javascript" },
      { kind: "revise", label: "Flashcards", href: "/flashcards?track=javascript" },
    ],
    video: { label: "Billu on Instagram", href: BILLU.instagram },
  },
  {
    id: "quiz",
    label: "Quiz",
    emoji: "",
    blurb: "Pick a subject and practise interview questions, with a plain-words explanation for each.",
    accent: "from-rose-400/20 border-rose-400/40 text-rose-200",
    tabs: [{ kind: "practice", label: "Quiz", href: "/interview-quiz", match: ["/interview-questions"] }],
    video: { label: "Billu on YouTube", href: BILLU.youtube },
  },
];

export const ARCHIVED = [
  { href: "/dsa", label: "DSA notes (old)" },
  { href: "/features", label: "JS Features (old)" },
  { href: "/ai-engineering", label: "AI Engineering (old)" },
  { href: "/aws-saa", label: "AWS SAA (old)" },
];

function tabMatches(tab: SubjectTab, pathname: string): boolean {
  const base = tab.href.split("?")[0];
  return pathname === base || (tab.match ?? []).some((prefix) => pathname.startsWith(prefix));
}

/** The subject and tab a path belongs to (flashcards follow ?track=). */
export function findSubject(pathname: string, track?: string | null): { subject: Subject; tab: SubjectTab } | null {
  if (pathname === "/flashcards") {
    for (const subject of SUBJECTS) {
      const tab = subject.tabs.find((t) => track && t.href === `/flashcards?track=${track}`);
      if (tab) return { subject, tab };
    }
    return null;
  }
  // Every subject links to the same quiz page, so it belongs to the Quiz door.
  if (pathname === "/interview-quiz") {
    const subject = SUBJECTS.find((s) => s.id === "quiz");
    if (subject) return { subject, tab: subject.tabs[0] };
  }
  for (const subject of SUBJECTS) {
    // An exact or longer match wins, so a revision sheet is not counted as a lesson.
    const tab = subject.tabs.find((t) => t.kind === "revise" && tabMatches(t, pathname)) ?? subject.tabs.find((t) => tabMatches(t, pathname));
    if (tab) return { subject, tab };
  }
  return null;
}
