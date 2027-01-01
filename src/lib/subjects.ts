import { BASE_PATH } from "./base-path";

/**
 * The four "doors" of Billu Class and the pages behind each one.
 * Every page has a format: Visual (moving pictures), Text (reading) or Quiz
 * (you answer). The menus, the subject tabs and the home page all read from
 * here, so a new page only needs adding once.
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

/** What a page is made of. Every page of a subject is exactly one of these, and the menus are grouped by it. */
export type Format = "visual" | "text" | "quiz";

export const FORMAT_LABEL: Record<Format, string> = { visual: "Visual", text: "Text", quiz: "Quiz" };
export const FORMAT_ORDER: Format[] = ["visual", "text", "quiz"];

export interface SubjectTab {
  format: Format;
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
    label: "Quick Visuals",
    emoji: "",
    blurb: "Moving pictures for DSA, system design, AI and ML, JavaScript, React, operating systems, networks, DBMS, OOP and AWS. Simple first, then technical, then the interview line.",
    accent: "from-orange-400/20 border-orange-400/40 text-orange-200",
    tabs: [{ format: "visual", label: "All chapters", href: "/explainers" }],
    video: { label: "Billu on YouTube", href: BILLU.youtube },
  },
  {
    id: "dsa",
    label: "DSA",
    emoji: "",
    blurb: "A full course from Big-O to dynamic programming, plus 174 problems that run line by line.",
    accent: "from-emerald-400/20 border-emerald-400/40 text-emerald-200",
    tabs: [
      { format: "visual", label: "Quick Visuals", href: "/explainers/dsa" },
      { format: "visual", label: "In-Depth Visuals", href: "/deep-dive", match: ["/deep-dive/"] },
      { format: "visual", label: "Dry Run Visualizer", href: "/visualizer", match: ["/dsa-questions"] },
      { format: "text", label: "Course", href: "/dsa-course", match: ["/dsa-course/"] },
      { format: "quiz", label: "Quiz", href: "/interview-quiz?topic=dsa" },
      { format: "quiz", label: "Flashcards", href: "/flashcards?track=dsa" },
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
      { format: "visual", label: "Quick Visuals", href: "/explainers/ai-ml", match: ["/explainers/machine-learning", "/explainers/ai-engineering"] },
      { format: "visual", label: "In-Depth Visuals", href: "/ai-engineering/visual-lab" },
      { format: "text", label: "Notes", href: "/gen-ai", match: ["/gen-ai/"] },
      { format: "quiz", label: "Quiz", href: "/interview-quiz?topic=ai-ml" },
      { format: "quiz", label: "Flashcards", href: "/flashcards?track=gen-ai" },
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
      { format: "visual", label: "Quick Visuals", href: "/explainers/aws" },
      { format: "visual", label: "In-Depth Visuals", href: "/aws-lab", match: ["/aws-lab/"] },
      { format: "visual", label: "AWS Cloud City", href: "https://aws-saa-visual.vercel.app" },
      { format: "text", label: "SAA notes", href: "/aws-saa-v2", match: ["/aws-saa-v2/"] },
      { format: "quiz", label: "Practice papers", href: "/aws-saa-practice" },
      { format: "quiz", label: "Quiz", href: "/interview-quiz?topic=aws" },
      { format: "quiz", label: "Flashcards", href: "/flashcards?track=aws" },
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
      { format: "visual", label: "Quick Visuals", href: "/explainers/backend", match: ["/explainers/backend-basics", "/explainers/system-design-interviews"] },
      { format: "text", label: "Lessons", href: "/system-design", match: ["/system-design/"] },
      { format: "quiz", label: "Quiz", href: "/interview-quiz?topic=system-design" },
      { format: "quiz", label: "Flashcards", href: "/flashcards?track=system-design" },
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
      { format: "visual", label: "Quick Visuals", href: "/explainers/cs-core", match: ["/explainers/operating-systems", "/explainers/computer-networks", "/explainers/dbms-sql", "/explainers/oop-design", "/explainers/computer-architecture"] },
      { format: "text", label: "Lessons", href: "/cs-core", match: ["/cs-core/"] },
      { format: "quiz", label: "Quiz", href: "/interview-quiz?topic=cs-core" },
      { format: "text", label: "Revision sheets", href: "/cs-core/revision-os", match: ["/cs-core/revision-"] },
      { format: "quiz", label: "Flashcards", href: "/flashcards?track=cs-core" },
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
      { format: "visual", label: "Quick Visuals", href: "/explainers/javascript", match: ["/explainers/javascript-core", "/explainers/react-frontend"] },
      { format: "text", label: "Cheatsheets", href: "/javascript" },
      { format: "quiz", label: "Quiz", href: "/interview-quiz?topic=javascript" },
      { format: "quiz", label: "Flashcards", href: "/flashcards?track=javascript" },
    ],
    video: { label: "Billu on Instagram", href: BILLU.instagram },
  },
  {
    id: "quiz",
    label: "Quiz",
    emoji: "",
    blurb: "Pick a subject and practise interview questions, with a plain-words explanation for each.",
    accent: "from-rose-400/20 border-rose-400/40 text-rose-200",
    tabs: [
      { format: "quiz", label: "Quiz", href: "/interview-quiz", match: ["/interview-questions"] },
      { format: "quiz", label: "Quiz room", href: "/quiz-room" },
    ],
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

/** The pages of a subject by format, in the order of FORMAT_ORDER. A format with no page is left out. */
export function byFormat(subject: Subject): { format: Format; tabs: SubjectTab[] }[] {
  return FORMAT_ORDER.map((format) => ({ format, tabs: subject.tabs.filter((t) => t.format === format) })).filter((g) => g.tabs.length);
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
    const tab = subject.tabs.find((t) => t.label === "Revision sheets" && tabMatches(t, pathname)) ?? subject.tabs.find((t) => tabMatches(t, pathname));
    if (tab) return { subject, tab };
  }
  return null;
}
