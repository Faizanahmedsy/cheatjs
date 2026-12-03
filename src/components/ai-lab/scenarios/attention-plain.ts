import { beginnerTopic } from "./_beginner";

/* Bridge topic before "Transformers & attention": attention as a highlighter, no matrices. Shares are a real softmax of the scores shown. */

const SENT = ["The", "cat", "sat", "because", "it", "was", "tired"];
// How relevant each word is to understanding "it" (hand-picked scores, then softmax).
const SCORES = [0.2, 3.0, 0.8, 0.3, 0.5, 0.4, 1.2];
const ex = SCORES.map((s) => Math.exp(s));
const tot = ex.reduce((a, b) => a + b, 0);
const SHARE = ex.map((e) => Math.round((e / tot) * 100));
const top = SHARE.indexOf(Math.max(...SHARE));

const scenario = beginnerTopic({
  id: "attention-plain",
  title: "Attention in plain words",
  tagline: "Each word decides which other words to look at. No maths yet.",
  imagine:
    "Read: “The cat sat because it was tired.” Who is “it”? You knew instantly: the cat. Your eyes jumped back to “cat” without thinking. Attention is a computer doing that jump: every word looks around the sentence and decides which other words help explain it.",
  recap: [
    "A word's meaning depends on its **neighbours**: “bank” by a river is not “bank” with money.",
    "**Attention** = each word gives every other word a **score** for how useful it is, turns the scores into **shares that add to 100%**, and mixes in their meanings by those shares.",
    "Every word does this **at the same time**, and several **heads** look for different things. Topic after this shows the real numbers.",
  ],
  plain:
    "Attention is how a transformer lets each word look at the other words in the sentence and pull in the ones that matter. It is a smart highlighter: for every word, it highlights the most useful other words and blends their meaning in.",
  definition:
    "{{attention|Self-attention}} computes, for each token, relevance scores against every token, normalises them with {{softmax}} into weights that sum to 1, and outputs a weighted mix of the tokens' representations. Multiple heads run this in parallel with different learned notions of relevance. It is the core of the {{transformer}}.",
  analogy: "A highlighter that, for each word, marks the other words that explain it.",
  facts: [
    ["Problem", "word meaning depends on the other words"],
    ["Score", "how useful another word is right now"],
    ["Share", "scores turned into percentages that add to 100"],
    ["Mix", "blend other words' meanings by their shares"],
    ["Heads", "several highlighters looking for different things"],
  ],
  whereUsed: "Every transformer: ChatGPT, Claude, Gemini, translators, and image models that read text prompts.",
  steps: [
    {
      id: "context",
      title: "Words need their neighbours",
      simple: "The same word can mean different things. Only the nearby words tell you which.",
      easy: "Take the word **bank**. “I sat on the river **bank**” and “I paid money at the **bank**” use the same word for two different things. You only know which one from the **other words around it**. So to understand any word, a computer must look at its neighbours. That need is what this whole topic solves.",
      explain: "Contextual meaning: a token's representation must depend on the surrounding tokens.",
      stage: {
        kind: "cards",
        zones: [
          { id: "a", label: "Sentence 1", icon: "doc", tone: "blue", cards: [{ id: "a1", title: "river … bank", sub: "bank = edge of a river", tone: "blue" }] },
          { id: "b", label: "Sentence 2", icon: "doc", tone: "amber", cards: [{ id: "b1", title: "money … bank", sub: "bank = place for money", tone: "amber" }] },
        ],
        note: "Same word, meaning decided by neighbours",
      },
    },
    {
      id: "who-is-it",
      title: "Who is “it”?",
      simple: "To understand “it”, you look back and find “cat”.",
      easy: "In “The cat sat because **it** was tired”, the word **it** means nothing alone. You looked back and found **cat**. Older AI read words one at a time and often forgot earlier words by the time it reached “it”. **Attention** lets “it” **look directly at every word** in the sentence, near or far.",
      explain: "Attention gives direct access between any pair of positions, unlike step-by-step RNN memory.",
      stage: { kind: "tokens", mode: "next", tokens: SENT.map((t, i) => (i === 0 ? t : ` ${t}`)), note: "“it” looks back to find what it means" },
    },
    {
      id: "score",
      title: "Step 1: give every word a score",
      simple: "“it” gives every word a score: how useful is that word for understanding me?",
      easy: "For the word **it**, the AI gives **every word in the sentence a score**: how useful is this word for understanding “it”? **cat** gets a high score, **tired** a medium one (cats get tired), and small words like “The” and “because” get low scores. In a real model these scores are learned, not hand-written.",
      explain: "Relevance scores (in a transformer: query·key dot products). Values here are illustrative.",
      stage: { kind: "viz", viz: { kind: "bars", title: "Scores from the point of view of “it”", items: SENT.map((w, i) => ({ label: w, value: SCORES[i], tone: i === 1 ? ("green" as const) : ("slate" as const) })), format: "fixed1" } },
    },
    {
      id: "share",
      title: "Step 2: turn scores into shares",
      simple: "Turn the scores into percentages that add up to 100%. High score = big share.",
      easy: `Scores are awkward to compare, so we turn them into **shares that add up to 100%**. Bigger score, bigger share. Now “it” gives **${SHARE[top]}%** of its attention to **${SENT[top]}**, and only small slices to the rest. This step has a name you'll meet in the next topic: **softmax**.`,
      explain: "Softmax over the scores yields attention weights summing to 1.",
      stage: { kind: "viz", viz: { kind: "stack", title: "Where “it” puts its attention (%)", segments: SENT.map((w, i) => ({ label: `${w}: ${SHARE[i]}%`, value: SHARE[i], tone: i === top ? ("green" as const) : i === 6 ? ("amber" as const) : ("slate" as const) })) } },
    },
    {
      id: "mix",
      title: "Step 3: mix in the meanings",
      simple: "“it” takes a blend of the other words' meanings, mostly from “cat”.",
      easy: `Finally, “it” **updates its own meaning by blending in the other words**, using those shares as the recipe: about ${SHARE[top]}% “cat”, a bit of “tired”, a pinch of the rest. After this, the AI's idea of “it” **carries the meaning of the cat**. That is attention done for one word.`,
      explain: "Output = Σ (attention weight × value vector). The token's new representation is context-aware.",
      stage: {
        kind: "cards",
        zones: [
          { id: "a", label: "Before", icon: "box", tone: "slate", cards: [{ id: "a1", title: "“it”", sub: "means: something?", tone: "slate" }] },
          { id: "b", label: "Blend", icon: "scissors", tone: "violet", cards: [{ id: "b1", title: `${SHARE[top]}% cat + ${SHARE[6]}% tired + …`, tone: "violet" }] },
          { id: "c", label: "After", icon: "check", tone: "green", cards: [{ id: "c1", title: "“it”", sub: "means: the tired cat", tone: "green" }] },
        ],
      },
    },
    {
      id: "all-at-once",
      title: "Every word does it, all at once",
      simple: "Not just “it”: every word looks at every other word, all at the same time.",
      easy: "We showed only “it”, but **every word** does the same thing: “tired” looks at “cat”, “sat” looks at “cat”, and so on. And they all do it **at the same time**, not one after another. That is why **transformers** (the models built on attention, topic 17) are fast on GPUs, and why they can handle long text.",
      explain: "Self-attention over all positions in parallel: an n×n table of weights.",
      stage: { kind: "viz", viz: { kind: "table", title: "Who each word mostly looks at (simplified)", columns: ["word", "looks most at", "because"], rows: [["it", "cat", "finds what “it” means"], ["tired", "cat", "who is tired?"], ["sat", "cat", "who sat?"], ["because", "sat, tired", "links the reason"]] } },
    },
    {
      id: "heads",
      title: "Several highlighters at once (heads)",
      simple: "A model uses many highlighters, each looking for a different kind of link.",
      easy: "One highlighter can't catch everything. So the model runs **several in parallel**, called **heads**. One head might link words to **who they refer to**, another to **grammar** (which word is the verb), another to **nearby words**. Their results are combined. Now you are ready for the next topic, which shows the actual numbers behind each step.",
      explain: "Multi-head attention: several learned relevance functions in parallel, concatenated and projected.",
      stage: {
        kind: "cards",
        zones: [
          { id: "h1", label: "Head 1", icon: "search", tone: "blue", cards: [{ id: "a", title: "who does “it” mean?", tone: "blue" }] },
          { id: "h2", label: "Head 2", icon: "search", tone: "amber", cards: [{ id: "b", title: "which word is the verb?", tone: "amber" }] },
          { id: "h3", label: "Head 3", icon: "search", tone: "green", cards: [{ id: "c", title: "what's right next to me?", tone: "green" }] },
        ],
      },
    },
  ],
  interview: [
    {
      id: "ap-1",
      level: "fresher",
      q: "What is attention, in simple terms?",
      answer: "A mechanism that lets each token look at every other token, score how relevant each one is, turn those scores into weights with softmax, and build a new representation as a weighted mix. It gives each word a context-aware meaning.",
      lookFor: "Score, normalise, weighted mix; context.",
      wrong: "“It makes the model pay attention to the user.”",
    },
    {
      id: "ap-2",
      level: "fresher",
      q: "Why did attention beat older sequence models?",
      answer: "It connects any two positions directly, so long-range links are not lost, and all positions are processed in parallel, which suits GPUs. RNNs passed information step by step and were slow and forgetful over long text.",
      lookFor: "Direct long-range access and parallelism.",
      wrong: "“It uses less memory.” (it actually grows with length squared)",
    },
  ],
  quiz: [
    {
      id: "ap-q1",
      q: "Why must a word look at its neighbours?",
      options: ["To count letters", "Its meaning depends on them", "To save memory", "To spell-check"],
      correct: 1,
      explain: "“bank” by a river vs at a bank: neighbours decide the meaning.",
    },
    {
      id: "ap-q2",
      q: "After turning scores into shares, the shares add up to…",
      options: ["0", "1 (100%)", "The number of words", "Any number"],
      correct: 1,
      explain: "Softmax turns scores into shares that sum to 100%.",
    },
    {
      id: "ap-q3",
      q: "In “The cat sat because it was tired”, “it” mostly attends to…",
      options: ["The", "because", "cat", "was"],
      correct: 2,
      explain: "“it” refers to the cat.",
    },
    {
      id: "ap-q4",
      q: "What are attention heads?",
      options: ["Several highlighters looking for different links", "The first words of a sentence", "GPU chips", "Training examples"],
      correct: 0,
      explain: "Each head learns its own idea of what is relevant.",
    },
  ],
});

export default scenario;
