import type { QuizOption, Role } from "./types";

/** Builds the 4 options with their stable ids a, b, c, d (in this authoring order). */
export function opts(a: string, b: string, c: string, d: string): readonly [QuizOption, QuizOption, QuizOption, QuizOption] {
  return [
    { id: "a", text: a },
    { id: "b", text: b },
    { id: "c", text: c },
    { id: "d", text: d },
  ];
}

/** Role sets, so a question can say who it is for in one word. */
export const ALL: readonly Role[] = ["fresher-service", "3yr-service", "3yr-product"];
export const FRESHER: readonly Role[] = ["fresher-service"];
export const FRESHER_3S: readonly Role[] = ["fresher-service", "3yr-service"];
export const SERVICE3: readonly Role[] = ["3yr-service"];
export const SERVICE3_PRODUCT: readonly Role[] = ["3yr-service", "3yr-product"];
export const PRODUCT: readonly Role[] = ["3yr-product"];

import type { CodeExample, Difficulty, OptionId, Question, Topic } from "./types";

/** Flat authoring shape. Shorter than the full Question object, converted by `topicQ`. */
export interface Spec {
  id: string;
  /** Subtopic label. */
  sub: string;
  roles: readonly Role[];
  d: Difficulty;
  /** Question text. */
  q: string;
  /** Optional code shown under the question. */
  qc?: CodeExample;
  /** The four options in authoring order (ids a, b, c, d). The app shuffles them on every showing. */
  o: readonly [string, string, string, string];
  /** Correct option id. */
  ok: OptionId;
  hint: string;
  /** Section 1. */
  short: string;
  /** Section 2a: layman analogy. */
  simple: string;
  /** Section 2b: technical detail. */
  tech: string;
  /** Section 3: one reason for each WRONG option, in a, b, c, d order with the correct one skipped. */
  why: readonly [string, string, string];
  /** Section 4: optional tiny example. */
  code?: CodeExample;
  /** Section 5. */
  say: string;
  /** Section 6. */
  trap: string;
  /** Space separated tags. */
  tags: string;
}

export function topicQ(topic: Topic) {
  return (s: Spec): Question => {
    const ids: readonly OptionId[] = ["a", "b", "c", "d"];
    const wrongIds = ids.filter((i) => i !== s.ok);
    const wrongReasons: Partial<Record<OptionId, string>> = {};
    wrongIds.forEach((id, i) => {
      wrongReasons[id] = s.why[i];
    });
    return {
      id: s.id,
      topic,
      subtopic: s.sub,
      roles: s.roles,
      difficulty: s.d,
      question: s.q,
      ...(s.qc ? { questionCode: s.qc } : {}),
      options: opts(...s.o),
      correctOptionId: s.ok,
      hint: s.hint,
      explanation: { shortAnswer: s.short, simple: s.simple, technical: s.tech, wrongReasons, ...(s.code ? { code: s.code } : {}), interviewLine: s.say, trap: s.trap },
      tags: s.tags.split(/\s+/).filter(Boolean),
    };
  };
}

/** Positional version of `topicQ` for long lists: same fields, less repetition. The topic is added to the id. */
export function listQ(topic: Topic) {
  const make = topicQ(topic);
  return (
    id: string, sub: string, roles: readonly Role[], d: Difficulty, q: string,
    o: readonly [string, string, string, string], ok: OptionId, hint: string,
    short: string, simple: string, tech: string, why: readonly [string, string, string],
    say: string, trap: string, tags: string, code?: CodeExample, qc?: CodeExample,
  ): Question => make({ id: `${topic}-${id}-001`, sub, roles, d, q, o, ok, hint, short, simple, tech, why, say, trap, tags, ...(code ? { code } : {}), ...(qc ? { qc } : {}) });
}
