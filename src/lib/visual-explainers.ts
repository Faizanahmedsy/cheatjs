/** Fully visual, scroll-driven explainers: static pages in public/visual/<slug>/index.html. */
export interface VisualExplainer {
  slug: string;
  title: string;
  blurb: string;
  series: "Backend & System Design" | "AI and ML";
  chapter: string;
  minutes: number;
}

export const VISUAL_EXPLAINERS: VisualExplainer[] = [
  {
    slug: "backend-1-request",
    title: "How a request travels",
    blurb: "Type a URL and follow one request through DNS, TCP, TLS and HTTP, then REST vs GraphQL vs gRPC and WebSockets.",
    series: "Backend & System Design",
    chapter: "Chapter 1 of 12",
    minutes: 15,
  },
  {
    slug: "how-ai-learns",
    title: "How AI learns: slope, then gradient descent",
    blurb: "The maths behind training, from a car's speed to a ball rolling down a valley, with every number shown.",
    series: "AI and ML",
    chapter: "Maths basics",
    minutes: 10,
  },
];
