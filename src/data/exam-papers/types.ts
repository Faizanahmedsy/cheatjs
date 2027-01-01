/** Exam practice papers (AWS SAA-C03 first). Data only, no UI. */

/** One id per paper. The browser keeps saved progress under this id, so never rename a published one. */
export type Level = "easy" | "medium" | "hard" | "mock2" | "mock3" | "exam1" | "exam2" | "exam3" | "exam4" | "exam5" | "exam6" | "course";
/** The levels a visitor sees. One level holds one or more papers. */
export type Group = "easy" | "medium" | "hard" | "exam" | "course";
export type Domain = 1 | 2 | 3 | 4;

export interface PaperOption {
  /** Stable id a, b, c ... The app shuffles the order on screen, the id never changes. */
  id: string;
  text: string;
}

export interface PaperQuestion {
  /** Stable forever, for example "saa-h-012". Never reuse or renumber. */
  id: string;
  level: Level;
  /** Official exam guide domain, 1 to 4. */
  domain: Domain;
  /** Official task statement, for example "1.2". */
  task: string;
  /** Short topic label shown on the question, for example "VPC endpoints". */
  topic: string;
  question: string;
  /** A policy, route table or setting shown in a monospace block under the question. */
  code?: string;
  /** Course based only: the course section the question comes from. */
  section?: string;
  /** Course based only: the slide pages the question and its answer come from. */
  pages?: readonly number[];
  /** 4 options for a single answer, 5 or more when more than one answer is right (like the real exam). */
  options: readonly PaperOption[];
  /** One id for a single answer, two or more for "choose two" questions. */
  correct: readonly string[];
  /** Phrases of `question` that decide the answer, picked by hand. Without them the site finds common exam phrases itself. */
  clues?: readonly string[];
  explanation: {
    /** The answer in one or two lines. */
    answer: string;
    /** Everyday picture, plain words. */
    simple: string;
    /** The proper AWS detail. */
    detail: string;
    /** One line for EVERY option id: why it is right, or why it is wrong. */
    options: Readonly<Record<string, string>>;
    /** Exam tip: the keyword or trap to remember. */
    tip: string;
  };
}

export interface PaperGroup {
  id: Group;
  label: string;
  blurb: string;
}

export interface PaperLevel {
  id: Level;
  /** The level this paper belongs to. */
  group: Group;
  /** Name on screen, for example "Paper 2". When a level has only one paper it is the name of the level. */
  label: string;
  /** Number of questions, counted from the data. */
  count: number;
  /** Minutes for the optional exam timer. */
  minutes: number;
  /** A full-length paper (65 questions, official domain mix). */
  full?: boolean;
}

/** One course section as the page lists it: no questions, only its name and how many questions it has. */
export interface CourseSectionInfo {
  id: string;
  /** Place in the course, from 1. */
  n: number;
  title: string;
  count: number;
}

/** Everything the page needs before a paper is opened. The questions are not in here: each paper is its own download. */
export interface Paper {
  id: string;
  title: string;
  short: string;
  code: string;
  domains: readonly { id: Domain; label: string; weight: number }[];
  groups: readonly PaperGroup[];
  levels: readonly PaperLevel[];
  /**
   * Course based level, kept apart from `groups` and `levels` because a quiz is made from the sections a visitor picks,
   * not from one fixed paper. Only sections that have questions are listed. Missing when no section has any.
   */
  course?: { group: PaperGroup; sections: readonly CourseSectionInfo[] };
}

/** Downloads the questions of one paper. */
export type PaperFile = () => Promise<{ default: readonly PaperQuestion[] }>;

/** Flat authoring shape, turned into a PaperQuestion by `paperQ`. */
export interface Spec {
  id: string;
  d: Domain;
  t: string;
  topic: string;
  q: string;
  /** Optional policy, route table or setting, shown under the question. */
  code?: string;
  /** Course based only: slide pages of the course PDF this question is drawn from. */
  p?: readonly number[];
  o: readonly string[];
  /** Right option ids, for example "b" or "bd". Ids follow the order of `o`: a, b, c ... */
  ok: string;
  answer: string;
  simple: string;
  detail: string;
  /** One reason per option, in the same order as `o`. */
  why: readonly string[];
  tip: string;
}

const IDS = "abcdefgh";

export function paperQ(level: Level, prefix: string, section?: string) {
  return (s: Spec): PaperQuestion => {
    const options = s.o.map((text, i) => ({ id: IDS[i], text }));
    const reasons: Record<string, string> = {};
    s.why.forEach((w, i) => (reasons[IDS[i]] = w));
    return {
      id: `${prefix}-${s.id}`,
      level,
      domain: s.d,
      task: s.t,
      topic: s.topic,
      question: s.q,
      ...(s.code ? { code: s.code } : {}),
      ...(section ? { section, pages: s.p ?? [] } : {}),
      options,
      correct: s.ok.split(""),
      explanation: { answer: s.answer, simple: s.simple, detail: s.detail, options: reasons, tip: s.tip },
    };
  };
}
