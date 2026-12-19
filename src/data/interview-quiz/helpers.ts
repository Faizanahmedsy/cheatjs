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
