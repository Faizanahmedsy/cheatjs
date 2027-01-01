import secure from "./1-secure";
import resilient from "./2-resilient";
import performing from "./3-performing";
import cost from "./4-cost";
import clues from "./clues";

/** Exam level, paper 4: the four exam domains in order, 65 questions. */
export default [...secure, ...resilient, ...performing, ...cost].map((q) => ({ ...q, clues: clues[q.id]?.split("|") }));
