import type { Paper } from "../types";
import easy from "./easy";
import medium from "./medium";
import hardA from "./hard-1";
import hardB from "./hard-2";

/** Facts below come from the official SAA-C03 exam guide (version 1.1) and the AWS certification page. */
export const SAA_C03: Paper = {
  id: "saa-c03",
  title: "AWS Solutions Architect Associate practice paper",
  short: "AWS SAA-C03",
  code: "SAA-C03",
  domains: [
    { id: 1, label: "Design secure architectures", weight: 30 },
    { id: 2, label: "Design resilient architectures", weight: 26 },
    { id: 3, label: "Design high-performing architectures", weight: 24 },
    { id: 4, label: "Design cost-optimized architectures", weight: 20 },
  ],
  levels: [
    { id: "easy", label: "Easy", blurb: "One idea per question. Learn the core services.", minutes: 30 },
    { id: "medium", label: "Medium", blurb: "Short scenarios with close options.", minutes: 50 },
    { id: "hard", label: "Hard", blurb: "Real exam level. Long scenarios, close options and choose-two questions.", minutes: 130 },
  ],
  questions: [...easy, ...medium, ...hardA, ...hardB],
};
