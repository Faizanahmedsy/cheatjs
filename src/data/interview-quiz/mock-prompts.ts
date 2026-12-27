import type { ArtName } from "@/lib/billu-art";
import type { Topic } from "./types";

/** Open questions for part 2 of a mock interview: answer aloud, then tick the points you covered. */
export interface OpenPrompt {
  id: string;
  q: string;
  /** What a good answer mentions. */
  points: readonly string[];
}

export interface MockTrack {
  id: string;
  title: string;
  blurb: string;
  icon: ArtName;
  topics: readonly Topic[];
  prompts: readonly OpenPrompt[];
}

export const MOCK_TRACKS: readonly MockTrack[] = [
  {
    id: "frontend",
    title: "Frontend engineer",
    blurb: "JavaScript, TypeScript, React, Next.js and web basics.",
    icon: "javascript",
    topics: ["js-core", "typescript", "react", "nextjs", "web"],
    prompts: [
      { id: "fe-slow-page", q: "A page you own feels slow. How do you find the cause and fix it?", points: ["Measured first (real user data, Lighthouse or the Performance panel)", "Split it: network, JavaScript or rendering", "Named fixes: code splitting, image sizes, caching, fewer re-renders", "Measured again after the change", "Said how you stop it coming back (budget or monitoring)"] },
      { id: "fe-rerender", q: "Why does a React component re-render, and how do you reduce needless re-renders?", points: ["State change, parent render or context change", "A re-render is not always a DOM update", "Moved state down or passed children", "memo, useMemo and useCallback, only after measuring", "Mentioned the React Profiler"] },
      { id: "fe-rendering", q: "Explain SSR, SSG, ISR and client rendering. When do you use each?", points: ["SSG: built once, for content that rarely changes", "ISR: static, refreshed after a time or on demand", "SSR: made per request, for personal or live data", "CSR: rendered in the browser, for private dashboards", "Mentioned SEO or first load speed as a reason"] },
      { id: "fe-autocomplete", q: "Design a search box with suggestions. Walk through the details.", points: ["Debounce the input", "Cancel or ignore old responses (race condition)", "Cache earlier results", "Loading, empty and error states", "Keyboard and screen reader support"] },
      { id: "fe-state", q: "How do you decide where state lives in a React app?", points: ["Local state first", "Lift it up only when siblings share it", "Server data in a query library, not in global state", "URL for filters and page numbers", "Global store only for truly global things"] },
      { id: "fe-auth", q: "Where do you store a login token in the browser, and why?", points: ["HttpOnly cookie so scripts cannot read it", "Secure and SameSite flags", "XSS risk of localStorage", "CSRF protection when using cookies", "Short life plus refresh"] },
      { id: "fe-event-loop", q: "Explain the event loop to a junior developer.", points: ["One call stack, one thing at a time", "Slow work is handed to the browser", "Microtasks (promises) run before the next task (timers)", "A long task blocks clicks and painting", "Gave a small output-order example"] },
      { id: "fe-hard-bug", q: "Tell me about the hardest bug you fixed.", points: ["Said the user impact", "Explained how you narrowed it down", "Named the real root cause", "Explained the fix and any trade-off", "Said what you changed to prevent it"] },
      { id: "fe-design-system", q: "How would you set up a shared component library for several teams?", points: ["Design tokens for colour, spacing and type", "Accessible base components", "Clear API and variants", "Documentation, for example Storybook", "Versioning and a way to release changes safely"] },
    ],
  },
  {
    id: "backend-design",
    title: "Backend and system design",
    blurb: "APIs, databases, system design and AWS.",
    icon: "system-design",
    topics: ["system-design", "backend", "databases", "aws"],
    prompts: [
      { id: "sd-shortener", q: "Design a URL shortener.", points: ["Asked about scale and features first", "Unique ID in base 62, or random code with a unique check", "Simple table: code, long URL, created date", "Cache for hot links, because it is read-heavy", "301 against 302, or click counting"] },
      { id: "sd-rate-limiter", q: "Design a rate limiter for a public API.", points: ["Chose a key: user, API key or IP", "Named an algorithm (token bucket or sliding window) and why", "Shared counter in Redis, updated atomically", "429 with Retry-After", "What happens when Redis is down"] },
      { id: "sd-upload", q: "Users must upload a 200 GB video. How do you design it?", points: ["Multipart upload in parts", "Presigned URLs, straight to object storage", "Retry and resume only failed parts", "Metadata and permission check in the backend", "Processing through a queue afterwards"] },
      { id: "sd-rbac", q: "Design roles and permissions for a multi-company SaaS app.", points: ["Users, roles, permissions and the join tables", "A role belongs to a user inside one company", "Checked on the server for every request", "Tenant ID in every query", "Audit log for changes"] },
      { id: "sd-chat", q: "Design a one-to-one chat app.", points: ["WebSocket for both directions", "Message saved before it is confirmed", "How servers find each other (pub/sub)", "Offline users: push and later sync", "Order and duplicates, using message IDs"] },
      { id: "sd-slow-db", q: "The database is at 95% CPU in the evening. What do you do?", points: ["Found the slow queries first", "EXPLAIN, then indexes or a better query", "Cache for hot reads", "Read replicas or moving reports away", "Sharding only as a last step"] },
      { id: "sd-payment", q: "How do you make sure a user is never charged twice?", points: ["Idempotency key from the client", "Unique constraint in the database", "Payment state stored: pending, paid, failed", "Webhook handled more than once safely", "Reconciliation with the provider"] },
      { id: "sd-aws-web", q: "Explain a simple, safe AWS setup for a web app.", points: ["CloudFront and a load balancer in front", "App servers in private subnets, two zones", "Auto Scaling and stateless servers", "RDS Multi-AZ in private subnets", "IAM roles and secrets outside the code"] },
      { id: "sd-notify", q: "Design a notification system for email, SMS and push.", points: ["Event goes to a queue, the caller does not wait", "One worker type per channel", "User preferences and quiet hours", "Retries and a dead-letter queue", "No duplicate messages"] },
      { id: "sd-release", q: "How do you ship a risky change safely?", points: ["Automated tests and a review", "Feature flag or canary", "Metrics to watch while it rolls out", "A quick way to roll back", "Database change that works with old and new code"] },
    ],
  },
  {
    id: "cs-core",
    title: "CS core round",
    blurb: "Operating systems, networks, databases and OOP.",
    icon: "cs-core",
    topics: ["os", "networks", "databases", "oop"],
    prompts: [
      { id: "cs-process-thread", q: "Explain the difference between a process and a thread. When do you use each?", points: ["Process: own address space", "Thread: shares heap, code and files", "Own stack and registers for each thread", "Trade-off: isolation against speed and easy sharing", "A real example, such as browser tabs or a web server"] },
      { id: "cs-url", q: "What happens when you type a URL and press Enter?", points: ["DNS: root, TLD, authoritative, and caches", "TCP handshake", "TLS: certificate and session key", "HTTP request, load balancer, app, cache or database", "The browser builds the DOM, layout and paint"] },
      { id: "cs-deadlock", q: "What is a deadlock, and how do you prevent it in code?", points: ["Gave an example, such as two bank transfers", "Named the four conditions", "One fixed order for all locks", "Short locks or a timeout", "Databases roll back one, so the app retries"] },
      { id: "cs-slow-query", q: "A query on a big table is slow. Walk me through your steps.", points: ["EXPLAIN or a query plan first", "Full scan, bad estimates or a big sort", "Right index, column order in a composite index", "Selected fewer rows or columns, cursor pagination", "Measured again, and named the cost for writes"] },
      { id: "cs-last-seat", q: "Two users book the last seat at the same moment. How do you make it safe?", points: ["Named the race condition", "Unique constraint or one atomic update", "SELECT FOR UPDATE or an optimistic version check", "Clear message for the user who was slower", "Payment: hold the seat for a short time"] },
      { id: "cs-virtual-memory", q: "Explain virtual memory and what happens on a page fault.", points: ["Each process has its own address space", "MMU and page table, cached in the TLB", "Page fault: trap, load the page, run again", "Replacement when memory is full, such as LRU or clock", "Thrashing when working sets do not fit"] },
      { id: "cs-tcp", q: "How does TCP make sure that data arrives, and arrives in order?", points: ["Sequence numbers", "Cumulative ACKs", "Timeout and fast retransmit", "Sliding window and flow control", "Congestion control protects the network"] },
      { id: "cs-parking-lot", q: "Design the classes for a parking lot.", points: ["Asked about vehicles, floors and price first", "Lot, floor, spot, ticket, each with one job", "Price behind an interface (Strategy)", "Main path from entry to exit works", "Two cars and one spot at the same time"] },
      { id: "cs-solid", q: "Pick two SOLID principles and show them in code you wrote.", points: ["Explained each in one sentence", "A real example, not only a definition", "What was bad before", "What became easier: tests or new features", "When it would be too much"] },
    ],
  },
  {
    id: "ai",
    title: "AI engineer",
    blurb: "Machine learning, LLMs, RAG, agents, plus data structures.",
    icon: "ai-ml",
    topics: ["ai-ml", "ai-ml", "dsa", "backend"],
    prompts: [
      { id: "ai-rag", q: "Design a chatbot that answers from 50,000 company documents.", points: ["Chunking and embeddings", "Hybrid search or a reranker", "Permissions applied during retrieval", "Citations, and \"I do not know\" as an answer", "Evaluation set for retrieval and answers"] },
      { id: "ai-overfit", q: "Your model is great in training and poor in production. How do you investigate?", points: ["Compared train and validation scores", "Checked for data leakage", "Checked drift or different live data", "Checked that features are computed the same way", "A plan: more data, regularization or retraining"] },
      { id: "ai-metric", q: "How do you choose a metric for a fraud model?", points: ["Accuracy misleads on rare classes", "Precision and recall explained", "Cost of each kind of mistake", "Threshold chosen from that cost", "Checked on real outcomes later"] },
      { id: "ai-transformer", q: "Explain how a transformer works to a software engineer.", points: ["Tokens become vectors", "Attention: each token looks at the others", "Query, key and value in plain words", "Position information", "Many layers, then the next token is predicted"] },
      { id: "ai-agent", q: "Design an AI agent that can send emails. How do you keep it safe?", points: ["Least permission for each tool", "Prompt injection from untrusted text", "Human approval before sending", "Limits on steps and cost", "Logs and tests"] },
      { id: "ai-ft-rag", q: "Prompting, RAG or fine-tuning: how do you decide?", points: ["Started with prompting", "RAG for private or changing facts", "Fine-tuning for style, format or a narrow task", "Cost and upkeep compared", "Measured on the same evaluation set"] },
      { id: "ai-latency", q: "Your LLM feature is slow and expensive. What do you try?", points: ["Streaming, so users see text early", "Shorter prompts and outputs", "Smaller model for easy cases", "Prompt or response caching", "Measured time to first token and cost per request"] },
      { id: "ai-hallucinate", q: "How do you reduce hallucination in production?", points: ["Grounding in retrieved text", "Citations users can check", "Allowed to say it does not know", "Checks in code for structured output", "Tracked with an evaluation set"] },
      { id: "ai-gradient", q: "Explain gradient descent and backpropagation in plain words.", points: ["Loss measures how wrong the model is", "Gradient shows which way is downhill", "Learning rate is the step size", "Backpropagation shares the blame, layer by layer", "Repeated over batches and epochs"] },
    ],
  },
];

/** Where to study a topic when it comes out weak. */
export const TOPIC_LESSON: Partial<Record<Topic, { label: string; href: string }>> = {
  "system-design": { label: "System Design lessons", href: "/system-design" },
  backend: { label: "Backend Quick Visuals", href: "/explainers/backend" },
  databases: { label: "DBMS and SQL Quick Visuals", href: "/explainers/dbms-sql" },
  "ai-ml": { label: "AI & ML Quick Visuals", href: "/explainers/ai-ml" },
  dsa: { label: "DSA Quick Visuals", href: "/explainers/dsa" },
  aws: { label: "AWS Quick Visuals", href: "/explainers/aws" },
  os: { label: "Operating Systems Quick Visuals", href: "/explainers/operating-systems" },
  networks: { label: "Computer Networks Quick Visuals", href: "/explainers/computer-networks" },
  oop: { label: "OOP Quick Visuals", href: "/explainers/oop-design" },
  "js-core": { label: "JavaScript Quick Visuals", href: "/explainers/javascript-core" },
  typescript: { label: "JavaScript Quick Visuals", href: "/explainers/javascript-core" },
  react: { label: "React Quick Visuals", href: "/explainers/react-frontend" },
  nextjs: { label: "React and Next.js Quick Visuals", href: "/explainers/react-frontend" },
  web: { label: "Frontend Quick Visuals", href: "/explainers/react-frontend" },
};
