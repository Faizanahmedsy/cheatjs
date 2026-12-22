import type { Question, Topic } from "@/data/interview-quiz/types";

/** One dynamic import per topic, so only the topics the user switched on are downloaded. */
const LOADERS: Record<Topic, () => Promise<{ default: readonly Question[] }>> = {
  "js-core": () => import("@/data/interview-quiz/js-core"),
  typescript: () => import("@/data/interview-quiz/typescript"),
  react: () => import("@/data/interview-quiz/react"),
  nextjs: () => import("@/data/interview-quiz/nextjs"),
  backend: () => import("@/data/interview-quiz/backend"),
  databases: () => import("@/data/interview-quiz/databases"),
  "system-design": () => import("@/data/interview-quiz/system-design"),
  web: () => import("@/data/interview-quiz/web"),
  "ai-ml": () => import("@/data/interview-quiz/ai-ml"),
  dsa: () => import("@/data/interview-quiz/dsa"),
  aws: () => import("@/data/interview-quiz/aws"),
  os: () => import("@/data/interview-quiz/os"),
  networks: () => import("@/data/interview-quiz/networks"),
  oop: () => import("@/data/interview-quiz/oop"),
};

const cache = new Map<Topic, readonly Question[]>();

export async function loadTopic(topic: Topic): Promise<readonly Question[]> {
  const hit = cache.get(topic);
  if (hit) return hit;
  const mod = await LOADERS[topic]();
  cache.set(topic, mod.default);
  return mod.default;
}

export async function loadTopics(topics: readonly Topic[]): Promise<Question[]> {
  const lists = await Promise.all(topics.map(loadTopic));
  return lists.flat();
}
