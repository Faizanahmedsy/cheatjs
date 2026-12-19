/** Fully visual, scroll-driven explainers: static pages in public/visual/<slug>/index.html. */
export interface VisualExplainer {
  slug: string;
  title: string;
  blurb: string;
  series: "Backend & System Design" | "AI and ML";
  chapter: string;
  minutes?: number;
}

export const VISUAL_EXPLAINERS: VisualExplainer[] = [
  {
    slug: "backend-1-request",
    title: "How a request travels",
    blurb: "Type a URL and follow one request through DNS, TCP, TLS and HTTP, then REST vs GraphQL vs gRPC and WebSockets.",
    series: "Backend & System Design",
    chapter: "Chapter 1 of 12",
  },
  {
    slug: "backend-2-8#chapter-2",
    title: "Inside a backend app",
    blurb: "Routing, middleware, layers, validation, stateless servers, status codes, idempotency and pagination.",
    series: "Backend & System Design",
    chapter: "Chapter 2 of 12",
  },
  {
    slug: "backend-2-8#chapter-3",
    title: "Authentication and authorization",
    blurb: "Password hashing, sessions, JWT, OAuth2 and OIDC, RBAC, CORS, CSRF and XSS.",
    series: "Backend & System Design",
    chapter: "Chapter 3 of 12",
  },
  {
    slug: "backend-2-8#chapter-4",
    title: "Relational databases and SQL",
    blurb: "Keys, joins, normalization, ACID, isolation levels, indexes and B-trees, query plans.",
    series: "Backend & System Design",
    chapter: "Chapter 4 of 12",
  },
  {
    slug: "backend-2-8#chapter-5",
    title: "NoSQL and choosing a database",
    blurb: "Document, key-value, wide-column and graph stores, CAP, N+1, SQL vs NoSQL.",
    series: "Backend & System Design",
    chapter: "Chapter 5 of 12",
  },
  {
    slug: "backend-2-8#chapter-6",
    title: "Scaling data",
    blurb: "Replication, failover, sharding, consistent hashing and backups.",
    series: "Backend & System Design",
    chapter: "Chapter 6 of 12",
  },
  {
    slug: "backend-2-8#chapter-7",
    title: "Caching",
    blurb: "Cache layers, Redis, write strategies, eviction, invalidation and cache stampede.",
    series: "Backend & System Design",
    chapter: "Chapter 7 of 12",
  },
  {
    slug: "backend-2-8#chapter-8",
    title: "Queues and async work",
    blurb: "Background jobs, queues vs pub/sub, Kafka, retries, dead-letter queues and the outbox pattern.",
    series: "Backend & System Design",
    chapter: "Chapter 8 of 12",
  },
  {
    slug: "backend-9-12#chapter-9",
    title: "Scaling the service",
    blurb: "Load balancers, API gateway, rate limiting, monolith vs microservices and autoscaling.",
    series: "Backend & System Design",
    chapter: "Chapter 9 of 12",
  },
  {
    slug: "backend-9-12#chapter-10",
    title: "Files, streaming and search",
    blurb: "Object storage, presigned and multipart uploads, CDN, video streaming, full-text search and feed fan-out.",
    series: "Backend & System Design",
    chapter: "Chapter 10 of 12",
  },
  {
    slug: "backend-9-12#chapter-11",
    title: "Reliability and shipping",
    blurb: "Logs, metrics and traces, retries, circuit breaker, Docker, Kubernetes basics, CI/CD, canary deploys.",
    series: "Backend & System Design",
    chapter: "Chapter 11 of 12",
  },
  {
    slug: "backend-9-12#chapter-12",
    title: "The system design interview",
    blurb: "The 7-step method, back-of-envelope numbers and four designs: URL shortener, rate limiter, chat app, news feed.",
    series: "Backend & System Design",
    chapter: "Chapter 12 of 12",
  },
  {
    slug: "aiml-a-foundations",
    title: "AI and ML Bird's Eye, Part A: Foundations",
    blurb: "What ML is, how everything becomes numbers, slope and gradient, and the probability you need. Billu's chai stall story.",
    series: "AI and ML",
    chapter: "Chapters 1 to 4 of 22",
  },
  {
    slug: "aiml-b-classic",
    title: "AI and ML Bird's Eye, Part B: Classic machine learning",
    blurb: "Loss and gradient descent, linear and logistic regression, the classic models, data work, evaluation and overfitting.",
    series: "AI and ML",
    chapter: "Chapters 5 to 10 of 22",
  },
  {
    slug: "aiml-c-deep",
    title: "AI and ML Bird's Eye, Part C: Deep learning",
    blurb: "Neuron to network, backpropagation, PyTorch end to end, CNNs and sequences.",
    series: "AI and ML",
    chapter: "Chapters 11 to 15 of 22",
  },
  {
    slug: "aiml-d-language",
    title: "AI and ML Bird's Eye, Part D: Language models",
    blurb: "Text to numbers, the transformer, how LLMs are trained, how they generate, and LLMs in products with RAG and agents.",
    series: "AI and ML",
    chapter: "Chapters 16 to 20 of 22",
  },
  {
    slug: "aiml-e-shipping",
    title: "AI and ML Bird's Eye, Part E: Shipping and interviews",
    blurb: "MLOps: serving, monitoring and drift, then the interview capstone with the full map and rapid-fire questions.",
    series: "AI and ML",
    chapter: "Chapters 21 and 22 of 22",
  },
  {
    slug: "how-ai-learns",
    title: "How AI learns: slope, then gradient descent",
    blurb: "The maths behind training, from a car's speed to a ball rolling down a valley, with every number shown.",
    series: "AI and ML",
    chapter: "Maths basics",
  },
];

/** One page per series: /explainers/<slug>. */
export const EXPLAINER_SERIES = [
  {
    slug: "ai-ml",
    series: "AI and ML" as const,
    title: "AI and ML: Bird's Eye",
    intro: "From zero to LLMs in 22 chapters, one story: Billu's chai stall. No word is used before it is explained.",
    start: "aiml-a-foundations",
    chapters: 22,
  },
  {
    slug: "backend",
    series: "Backend & System Design" as const,
    title: "Backend and System Design: Bird's Eye",
    intro: "12 chapters from a request leaving the browser to scaling, caching and deploys, with a line to say in the interview.",
    start: "backend-1-request",
    chapters: 12,
  },
];

/** Which series key and chapter numbers a card covers, read from its "Chapters 5 to 10 of 22" text. */
export function explainerRange(v: VisualExplainer): { series: "aiml" | "backend"; from: number; to: number } | null {
  const m = /Chapters?\s+(\d+)(?:\s+(?:to|and)\s+(\d+))?/.exec(v.chapter);
  if (!m) return null;
  const from = Number(m[1]);
  return { series: v.series === "AI and ML" ? "aiml" : "backend", from, to: m[2] ? Number(m[2]) : from };
}
