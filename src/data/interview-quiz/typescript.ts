import type { Question } from "./types";
import { ALL, FRESHER_3S, SERVICE3_PRODUCT, opts } from "./helpers";

const questions: readonly Question[] = [
  {
    id: "typescript-unknown-any-001",
    topic: "typescript",
    subtopic: "unknown vs any",
    roles: ALL,
    difficulty: "easy",
    question: "What is the main difference between `any` and `unknown` in TypeScript?",
    options: opts(
      "`any` turns off type checking for that value, while `unknown` accepts any value but forces you to narrow it before you use it.",
      "`unknown` is the same as `any`, just a newer name.",
      "`any` can only hold objects and `unknown` can only hold primitives.",
      "`unknown` is checked at runtime by TypeScript, `any` is not.",
    ),
    correctOptionId: "a",
    hint: "Which one lets you call `value.foo()` without any check?",
    explanation: {
      shortAnswer: "`any` switches the type checker off. `unknown` is the safe version: you must prove what it is before using it.",
      simple:
        "`any` is a door with no lock and no guard: anything goes in and anything can be done. `unknown` is a sealed parcel: you can receive it, but you must open it and check what is inside before you use it.",
      technical:
        "A value of type `any` allows every operation and silently spreads: assigning it to other variables removes their safety too. A value of type `unknown` can be assigned only to `unknown` or `any`, and you must narrow it with `typeof`, `instanceof`, `in`, a type guard or a schema validator (Zod) before property access. Use `unknown` for data you do not control, such as `JSON.parse`, `catch (e)` with `useUnknownInCatchVariables` (part of `strict`), and API responses. TypeScript does not check anything at runtime, since types are erased.",
      wrongReasons: {
        b: "They are opposites in safety: `any` disables checks, `unknown` enforces them.",
        c: "Neither is limited to objects or primitives. Both can hold any value.",
        d: "TypeScript types are erased at compile time and nothing is checked at runtime for either.",
      },
      code: {
        language: "ts",
        code: `function parse(json: string): unknown {
  return JSON.parse(json);
}
const data = parse('{"name":"Billu"}');
// data.name;                     // error: 'data' is of type 'unknown'
if (typeof data === "object" && data !== null && "name" in data) {
  console.log(data.name);         // ok after narrowing
}`,
      },
      interviewLine:
        "any turns the compiler off for that value and the lack of safety spreads. unknown also accepts anything, but I must narrow it with typeof, in or a validator like Zod before I use it. So I prefer unknown for data I do not control, like API responses.",
      trap: "Follow-up: \"Does a type check protect me from a bad API response at runtime?\" No, types are erased. You need runtime validation, for example with Zod.",
    },
    tags: ["any", "unknown", "type-safety"],
  },
  {
    id: "typescript-generics-001",
    topic: "typescript",
    subtopic: "Utility types",
    roles: SERVICE3_PRODUCT,
    difficulty: "medium",
    question: "Given `type User = { id: number; name: string; email: string }`, which type describes an object where all fields are optional, for example for a PATCH request body?",
    options: opts("`Required<User>`", "`Readonly<User>`", "`Partial<User>`", "`Pick<User, 'id'>`"),
    correctOptionId: "c",
    hint: "One of these makes every property optional, with a `?`.",
    explanation: {
      shortAnswer: "`Partial<User>` makes every property optional.",
      simple:
        "A form with three boxes where each box may be left empty: you can send only the name, or only the email, or all three. `Partial` adds \"optional\" to every box.",
      technical:
        "`Partial<T>` is a mapped type: `{ [K in keyof T]?: T[K] }`. For updates you often want `Partial<Omit<User, 'id'>>` so the id cannot be changed. Note that `Partial` is shallow, so nested objects stay required. With `exactOptionalPropertyTypes` enabled, `undefined` is not accepted unless you write it into the type.",
      wrongReasons: {
        a: "`Required<User>` does the opposite: it removes `?` and makes every property required.",
        b: "`Readonly<User>` only prevents reassigning properties, it does not make them optional.",
        d: "`Pick<User, 'id'>` keeps only the `id` field and drops the rest.",
      },
      code: {
        language: "ts",
        code: `type User = { id: number; name: string; email: string };
type UserPatch = Partial<Omit<User, "id">>;
//   { name?: string; email?: string }

function patchUser(id: number, body: UserPatch) {}
patchUser(1, { email: "a@b.com" }); // ok`,
      },
      interviewLine:
        "Partial of T maps over every key and adds a question mark, so each property becomes optional. For a PATCH body I usually combine it with Omit to remove the id. It is shallow, so nested objects are not made optional.",
      trap: "Follow-up: \"How would you build Partial yourself?\" With a mapped type: `type MyPartial<T> = { [K in keyof T]?: T[K] }`.",
    },
    tags: ["utility-types", "mapped-types"],
  },
];

export default questions;
