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
    slug: "how-ai-learns",
    title: "How AI learns: slope, then gradient descent",
    blurb: "The maths behind training, from a car's speed to a ball rolling down a valley, with every number shown.",
    series: "AI and ML",
    chapter: "Maths basics",
  },
];
