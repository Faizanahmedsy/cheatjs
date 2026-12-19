import type { Question } from "./types";
import { ALL, PRODUCT, SERVICE3_PRODUCT, opts } from "./helpers";

const questions: readonly Question[] = [
  {
    id: "nextjs-rsc-001",
    topic: "nextjs",
    subtopic: "Server and Client Components",
    roles: ALL,
    difficulty: "easy",
    question: "In the Next.js App Router, which statement about Server Components is true?",
    options: opts(
      "They can use `useState` and `onClick` handlers directly.",
      "They run in the browser first and are then hydrated on the server.",
      "They are the default in the `app` directory, run on the server, and their own code is not sent to the browser as JavaScript.",
      "They can only be used for static pages that never change.",
    ),
    correctOptionId: "c",
    hint: "What do you have to write at the top of a file to opt in to browser interactivity?",
    explanation: {
      shortAnswer: "In the App Router every component is a Server Component by default; you add `\"use client\"` only when you need state, effects or browser APIs.",
      simple:
        "A Server Component is like a chef who cooks in the kitchen and sends only the finished plate to your table. You get the food (HTML), not the recipe and the pots (JavaScript). A Client Component is a do-it-yourself grill at the table: more fun, but you have to carry the equipment.",
      technical:
        "Server Components render on the server (at build or request time) and stream an RSC payload plus HTML. Their code and heavy dependencies stay on the server, so the client bundle is smaller, and they can read databases or secrets directly with `async/await`. They cannot use state, effects, event handlers or browser-only APIs. A file with `\"use client\"` marks a client boundary; that component and the modules it imports are included in the client bundle and hydrated. Server Components can render Client Components, and can pass them serialisable props or children.",
      wrongReasons: {
        a: "State and event handlers need the browser. Add `\"use client\"` for those.",
        b: "Reversed. Server Components never run in the browser or hydrate. Client Components are the ones that hydrate.",
        d: "Server Components can be rendered per request too (dynamic rendering), not only statically.",
      },
      code: {
        language: "tsx",
        caption: "Server component with a tiny client island",
        code: `// app/page.tsx  (server by default)
import LikeButton from "./like-button";

export default async function Page() {
  const post = await db.post.findFirst(); // runs on the server
  return (
    <article>
      <h1>{post.title}</h1>
      <LikeButton />
    </article>
  );
}

// app/like-button.tsx
"use client";
import { useState } from "react";
export default function LikeButton() {
  const [n, setN] = useState(0);
  return <button onClick={() => setN(n + 1)}>{n}</button>;
}`,
      },
      interviewLine:
        "In the App Router components are Server Components by default. They render on the server, can talk to the database directly, and ship no JavaScript for themselves. I add use client only for the small parts that need state or browser APIs, so the bundle stays small.",
      trap: "Follow-up: \"Can a Client Component import a Server Component?\" Not directly. You can pass a Server Component to it as `children` or a prop from a parent Server Component.",
    },
    tags: ["rsc", "app-router", "use-client"],
  },
  {
    id: "nextjs-caching-001",
    topic: "nextjs",
    subtopic: "Caching in Next.js 15",
    roles: PRODUCT,
    difficulty: "hard",
    question: "In Next.js 15 (App Router), what is the default caching behaviour of a `fetch()` call inside a Server Component?",
    options: opts(
      "It is cached forever, like in Next.js 13 and 14.",
      "It is not cached by default (`cache: 'no-store'` behaviour); you opt in with `cache: 'force-cache'` or `next: { revalidate }`.",
      "It is cached for exactly 60 seconds in memory.",
      "It is cached only in the browser, never on the server.",
    ),
    correctOptionId: "b",
    hint: "Next.js 15 reversed a default that surprised many people in versions 13 and 14.",
    explanation: {
      shortAnswer: "In Next.js 15, `fetch` requests are not cached by default. You opt in per request.",
      simple:
        "Older Next.js was like a shopkeeper who kept every answer in his notebook and forgot to refresh it, so customers saw old prices. Next.js 15 changed the shopkeeper to ask the supplier each time unless you say: \"keep this answer for an hour.\"",
      technical:
        "In Next.js 13 and 14, `fetch` defaulted to `force-cache`, so data stayed in the Data Cache until revalidated, which confused many teams. Next.js 15 changed the default so `fetch` is uncached unless you set `cache: 'force-cache'` or `next: { revalidate: seconds }`, or use `export const fetchCache`/route segment config. GET Route Handlers and the client Router Cache defaults also changed to uncached/zero stale time for page segments. Request memoization still dedupes identical `fetch` calls within a single render pass.",
      wrongReasons: {
        a: "That was the default in 13 and 14, and Next.js 15 changed it.",
        c: "There is no built-in 60 second default. You choose the revalidate time yourself.",
        d: "The Data Cache is a server-side cache. The browser has its own HTTP and router caches, but the question is about the server `fetch`.",
      },
      code: {
        language: "ts",
        caption: "Opt in to caching",
        code: `// Cached for 1 hour, then revalidated in the background
await fetch(url, { next: { revalidate: 3600 } });

// Cached until manually revalidated
await fetch(url, { cache: "force-cache" });

// Default in Next.js 15: fetched on every request
await fetch(url);`,
      },
      interviewLine:
        "In Next.js 15 fetch is uncached by default, which reversed the 13 and 14 behaviour. If I want caching I opt in with force-cache or a revalidate time. Identical fetch calls in the same render are still deduplicated by request memoization.",
      trap: "Follow-up: \"What are the four caching layers?\" Request memoization, Data Cache, Full Route Cache and the client Router Cache. Know that defaults changed between versions 14 and 15, and say which version you mean.",
    },
    tags: ["caching", "fetch", "version-15"],
  },
];

export default questions;
