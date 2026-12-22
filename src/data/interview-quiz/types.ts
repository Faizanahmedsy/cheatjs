/** Shared types for the Interview Quiz question bank. Data only, no UI. */

export const ROLE_IDS = ["fresher-service", "3yr-service", "3yr-product"] as const;
export type Role = (typeof ROLE_IDS)[number];

export const TOPIC_IDS = [
  "js-core",
  "typescript",
  "react",
  "nextjs",
  "backend",
  "databases",
  "system-design",
  "web",
  "ai-ml",
  "dsa",
  "aws",
  "os",
  "networks",
  "oop",
] as const;
export type Topic = (typeof TOPIC_IDS)[number];

export const DIFFICULTIES = ["easy", "medium", "hard"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

export type OptionId = "a" | "b" | "c" | "d";
export const OPTION_IDS: readonly OptionId[] = ["a", "b", "c", "d"];

export interface QuizOption {
  /** Stable id. The position on screen is shuffled every time, the id never changes. */
  id: OptionId;
  /** Plain text. `inline code` and **bold** are rendered. */
  text: string;
}

export interface CodeExample {
  language: "js" | "ts" | "tsx" | "sql" | "json" | "bash" | "http" | "text";
  code: string;
  /** One line shown above the snippet, for example "Output order". */
  caption?: string;
}

export interface Explanation {
  /** Section 1: the answer in one line. */
  shortAnswer: string;
  /** Section 2a: everyday analogy, layman words. */
  simple: string;
  /** Section 2b: the technical detail. */
  technical: string;
  /** Section 3: one line per WRONG option id. */
  wrongReasons: Partial<Record<OptionId, string>>;
  /** Section 4: tiny code or diagram, optional. */
  code?: CodeExample;
  /** Section 5: 2 to 3 sentences he can say aloud. */
  interviewLine: string;
  /** Section 6: common trap or the follow-up question. */
  trap: string;
}

export interface Question {
  /** Stable forever, for example "js-core-event-loop-001". Never reuse or renumber. */
  id: string;
  topic: Topic;
  subtopic: string;
  roles: readonly Role[];
  difficulty: Difficulty;
  question: string;
  /** Optional code shown under the question, for "what does this output" style questions. */
  questionCode?: CodeExample;
  /** Exactly 4, with ids a, b, c, d. */
  options: readonly [QuizOption, QuizOption, QuizOption, QuizOption];
  correctOptionId: OptionId;
  hint: string;
  explanation: Explanation;
  tags: readonly string[];
}

export interface TopicMeta {
  id: Topic;
  label: string;
  short: string;
}

export interface RoleMeta {
  id: Role;
  label: string;
  short: string;
}

export const TOPICS: readonly TopicMeta[] = [
  { id: "js-core", label: "JavaScript core", short: "JS" },
  { id: "typescript", label: "TypeScript", short: "TS" },
  { id: "react", label: "React", short: "React" },
  { id: "nextjs", label: "Next.js", short: "Next" },
  { id: "backend", label: "Backend and APIs", short: "Backend" },
  { id: "databases", label: "Databases", short: "DB" },
  { id: "system-design", label: "System design", short: "Design" },
  { id: "web", label: "Web fundamentals (HTTP, browser, security, performance)", short: "Web" },
  { id: "ai-ml", label: "AI and ML", short: "AI & ML" },
  { id: "dsa", label: "DSA", short: "DSA" },
  { id: "aws", label: "AWS", short: "AWS" },
  { id: "os", label: "Operating systems", short: "OS" },
  { id: "networks", label: "Computer networks", short: "Networks" },
  { id: "oop", label: "OOP and design", short: "OOP" },
];

export const ROLES: readonly RoleMeta[] = [
  { id: "fresher-service", label: "Fresher, service-based company", short: "Fresher" },
  { id: "3yr-service", label: "3 years, service-based company", short: "3 yr service" },
  { id: "3yr-product", label: "3 years, product-based company", short: "3 yr product" },
];
