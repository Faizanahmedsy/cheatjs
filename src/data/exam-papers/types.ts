/** Exam practice papers (AWS SAA-C03 first). Data only, no UI. */

export type Level = "easy" | "medium" | "hard" | "mock2" | "mock3";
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
  /** 4 options for a single answer, 5 or more when more than one answer is right (like the real exam). */
  options: readonly PaperOption[];
  /** One id for a single answer, two or more for "choose two" questions. */
  correct: readonly string[];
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

export interface PaperLevel {
  id: Level;
  label: string;
  blurb: string;
  /** Minutes for the optional exam timer. */
  minutes: number;
  /** A full-length paper at real exam level (65 questions, official domain mix). */
  full?: boolean;
}

export interface Paper {
  id: string;
  title: string;
  short: string;
  code: string;
  domains: readonly { id: Domain; label: string; weight: number }[];
  levels: readonly PaperLevel[];
  questions: readonly PaperQuestion[];
}

/** Flat authoring shape, turned into a PaperQuestion by `paperQ`. */
export interface Spec {
  id: string;
  d: Domain;
  t: string;
  topic: string;
  q: string;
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

export function paperQ(level: Level, prefix: string) {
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
      options,
      correct: s.ok.split(""),
      explanation: { answer: s.answer, simple: s.simple, detail: s.detail, options: reasons, tip: s.tip },
    };
  };
}
