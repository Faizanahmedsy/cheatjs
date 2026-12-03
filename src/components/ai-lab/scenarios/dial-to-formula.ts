import { beginnerTopic } from "./_beginner";

/*
 * Bridge topic (between "How ChatGPT works" and "How machines learn"):
 * the fruit dial becomes w and b, "how wrong" becomes loss, "which way" becomes the gradient,
 * "how big a turn" becomes the learning rate. One idea per step. All numbers computed here.
 */

// Five tiny houses: size (in 1000 sq ft) → price (in $1000s). Exactly price = 100·size + 50, so the right answer is w = 100, b = 50.
const HOUSES = [1, 1.5, 2, 2.5, 3].map((s) => ({ size: s, price: 100 * s + 50 }));
const r1 = (n: number) => Math.round(n * 10) / 10;
const pred = (w: number, b: number, s: number) => w * s + b;
const loss = (w: number, b: number) => r1(HOUSES.reduce((t, h) => t + (pred(w, b, h.size) - h.price) ** 2, 0) / HOUSES.length);
const B = 50; // fix b so the picture has one dial
const W0 = 60;
const misses = (w: number) => HOUSES.map((h) => [h.size * 1000, h.price, r1(pred(w, B, h.size)), r1(pred(w, B, h.size) - h.price), r1((pred(w, B, h.size) - h.price) ** 2)]);
const CURVE: [number, number][] = Array.from({ length: 21 }, (_, i) => {
  const w = 40 + i * 6;
  return [w, loss(w, B)];
});
// slope of the loss at w (with b fixed): d/dw mean((w s + b − p)²) = mean(2 (w s + b − p) s)
const slope = (w: number) => r1(HOUSES.reduce((t, h) => t + 2 * (pred(w, B, h.size) - h.price) * h.size, 0) / HOUSES.length);
const LR = 0.08;
const WALK: number[] = [W0];
for (let i = 0; i < 6; i++) WALK.push(r1(WALK[i] - LR * slope(WALK[i])));
const line = (w: number): [number, number][] => [
  [0.8, pred(w, B, 0.8)],
  [3.2, pred(w, B, 3.2)],
];

const scenario = beginnerTopic({
  id: "dial-to-formula",
  title: "From the dial to the formula",
  tagline: "The same guess-check-adjust loop, now with its real names: w, b, loss, gradient.",
  imagine:
    "Remember the fruit helper turning one dial? The next topic writes that same idea with letters and numbers: w, b, loss, gradient. They look scary, but each is just a new name for something you already understand. This short bridge introduces them one at a time.",
  recap: [
    "**w** (weight) and **b** (bias) are just two dials. The prediction is **w × size + b**.",
    "**Loss** is one number for how wrong the dials are: square each miss, then take the average.",
    "The **gradient** says which way to turn each dial to lower the loss; the **learning rate** says how big a turn. Repeat until the loss stops falling.",
  ],
  plain:
    "This bridge translates the picture idea of learning into the words and symbols used everywhere else. Nothing new happens; you just learn the real names: weight w, bias b, loss, gradient, learning rate.",
  definition:
    "A linear model predicts ŷ = w·x + b. The {{loss}} (here mean squared error) measures error over the data. The {{gradient}} is the slope of the loss with respect to each {{parameter}}, and {{gradient-descent|gradient descent}} updates w ← w − η · ∂L/∂w, where η is the {{learning-rate|learning rate}}.",
  analogy: "The fruit dial again, but now the dial has a name (w) and the “wrong!” has a number (loss).",
  facts: [
    ["w", "weight: how much the clue (size) counts"],
    ["b", "bias: a starting amount added to every guess"],
    ["Loss", "average squared miss: lower is better"],
    ["Gradient", "which way is downhill for each dial"],
    ["Learning rate", "how big a step to take"],
  ],
  whereUsed: "This exact loop, with billions of dials instead of two, trains every neural network including ChatGPT.",
  steps: [
    {
      id: "task",
      title: "A simple job: guess a house price",
      simple: "We have 5 houses with their size and price. We want a rule that guesses price from size.",
      easy: "Five houses, each with a **size** (the clue) and a **price** (the answer). Bigger houses cost more. We want a rule that, given any size, guesses the price. This is the same as the fruit helper, but the answer is now a number instead of apple or banana.",
      explain: "Supervised regression with one feature.",
      stage: {
        kind: "viz",
        viz: {
          kind: "table",
          title: "Our 5 houses",
          columns: ["size (sq ft)", "price ($1000s)"],
          rows: HOUSES.map((h) => [h.size * 1000, h.price]),
        },
      },
    },
    {
      id: "w",
      title: "The dial gets a name: w",
      simple: "Our rule is: price = w × size. The dial w says how much each bit of size is worth.",
      easy: `The simplest rule: **price = w × size**. The letter **w** is a dial, exactly like the fruit dial. Turn it up and every guess goes up. It is called the **weight**, the same word as the trust knob in topic 7: it says how much the clue counts. We start with w = **${W0}**, a guess.`,
      explain: "w is the weight (slope).",
      stage: { kind: "viz", viz: { kind: "plot", title: `Guess line with w = ${W0}`, series: [{ label: "our guesses", points: line(W0), tone: "rose" }], markers: HOUSES.map((h) => ({ x: h.size, y: h.price, tone: "blue" as const })), x: [0.8, 3.2], y: [80, 420], xLabel: "size (1000 sq ft)", yLabel: "price ($1000s)", caption: "Blue dots = real prices. Red line = our guesses." } },
    },
    {
      id: "b",
      title: "A second dial: b",
      simple: "Add a starting amount b to every guess: price = w × size + b.",
      easy: `Even a tiny house costs something: land, paperwork. So we add a **starting amount** to every guess: **price = w × size + b**. The letter **b** is the **bias**, the same idea as the built-in mood in topic 7: a push that is there before any clue. For now we fix b = **${B}** so only w moves, which keeps the pictures simple.`,
      explain: "b is the bias (intercept). We hold it fixed to show a one-dial picture.",
      stage: {
        kind: "cards",
        zones: [
          { id: "a", label: "w (weight)", icon: "box", tone: "amber", cards: [{ id: "a1", title: `starts at ${W0}`, sub: "worth per 1000 sq ft", tone: "amber" }] },
          { id: "b", label: "b (bias)", icon: "box", tone: "violet", cards: [{ id: "b1", title: `fixed at ${B}`, sub: "starting amount", tone: "violet" }] },
          { id: "c", label: "Guess", icon: "answer", tone: "green", cards: [{ id: "c1", title: "w × size + b", tone: "green" }] },
        ],
      },
    },
    {
      id: "miss",
      title: "How wrong is each guess?",
      simple: "For each house, the miss is guess minus real price.",
      easy: `With w = ${W0} every guess is too low. For each house, subtract: **guess − real price = miss**. A negative miss means we guessed too low. Next we combine all the misses into one number.`,
      explain: "Residuals ŷ − y.",
      stage: { kind: "viz", viz: { kind: "table", title: `Misses with w = ${W0}, b = ${B}`, columns: ["size", "real", "guess", "miss", "miss²"], rows: misses(W0) } },
    },
    {
      id: "loss",
      title: "New word: loss",
      simple: "Square every miss, then average. That one number is the loss.",
      easy: `We want **one number for how wrong we are**. Square each miss (so negatives don't cancel positives, and big misses count extra), then take the average. That number is the **loss**. With w = ${W0} the loss is **${loss(W0, B)}**. With the perfect w = 100 it would be **${loss(100, B)}**. Lower loss = better dials.`,
      explain: `Mean squared error. L(${W0}) = ${loss(W0, B)}, L(100) = ${loss(100, B)}.`,
      stage: {
        kind: "viz",
        viz: {
          kind: "bars",
          title: "Loss for a few dial settings",
          items: [60, 80, 100, 120, 140].map((w) => ({ label: `w = ${w}`, value: loss(w, B), tone: w === 100 ? ("green" as const) : ("amber" as const) })),
          format: "int",
          caption: "w = 100 gives zero loss: every guess is exact.",
        },
      },
    },
    {
      id: "valley",
      title: "The loss makes a valley",
      simple: "Try every w and plot the loss. You get a valley; the bottom is the best w.",
      easy: "Now imagine trying **every** value of w and plotting its loss. You get a **valley**. Too small w: high loss on the left. Too big: high loss on the right. The **bottom of the valley is the best dial setting**. Learning means finding that bottom.",
      explain: "The loss surface L(w) is a parabola for this model; the minimum is the best fit.",
      stage: { kind: "viz", viz: { kind: "plot", title: "Loss for every w", series: [{ label: "loss", points: CURVE, tone: "amber" }], x: [40, 160], y: [0, Math.max(...CURVE.map((p) => p[1]))], xLabel: "w", yLabel: "loss", caption: "Bottom of the valley at w = 100." } },
    },
    {
      id: "gradient",
      title: "New word: gradient (which way is downhill)",
      simple: "The gradient is the slope under your feet. It tells you which way to step to go down.",
      easy: `Imagine standing on that valley in thick fog. You can't see the bottom, but you **can feel the slope under your feet**. That slope is the **gradient**. At w = ${W0} the slope is **${slope(W0)}**: negative means the ground goes down to the right, so **increase w**. At w = 140 the slope is **${slope(140)}**: positive, so decrease w. At the bottom the slope is **${slope(100)}**: flat, you're done.`,
      explain: `∂L/∂w at w=${W0}: ${slope(W0)}; at 140: ${slope(140)}; at 100: ${slope(100)}. Step opposite to the gradient.`,
      stage: { kind: "viz", viz: { kind: "table", title: "Slope under your feet", columns: ["where you stand (w)", "slope (gradient)", "so step"], rows: [[W0, slope(W0), "right (increase w)"], [140, slope(140), "left (decrease w)"], [100, slope(100), "stop: bottom"]] } },
      analogy: "Walking down a hill in fog by feeling the slope.",
    },
    {
      id: "lr",
      title: "New words: learning rate, then repeat",
      simple: "Step a little against the slope. The learning rate sets the step size. Repeat.",
      easy: `Each step: **new w = old w − learning rate × slope**. The **learning rate** (here ${LR}) is how big the step is. Too big and you jump over the valley; too small and it takes forever. Starting at ${W0}, the steps go: **${WALK.join(" → ")}**, closing in on 100. That is **gradient descent**, and it is exactly what the next topic does with real numbers.`,
      explain: `w ← w − η · ∂L/∂w with η = ${LR}: ${WALK.join(", ")}.`,
      stage: {
        kind: "viz",
        viz: {
          kind: "bars",
          title: "w after each step (target 100)",
          items: WALK.map((w, i) => ({ label: i === 0 ? "start" : `step ${i}`, value: w, tone: i === WALK.length - 1 ? ("green" as const) : ("cyan" as const) })),
          max: 120,
          format: "fixed1",
        },
      },
      interviewTip: "Gradient descent in one line: step opposite to the gradient, scaled by the learning rate.",
    },
  ],
  interview: [
    {
      id: "df-i1",
      level: "fresher",
      q: "What is a loss function?",
      answer: "A single number measuring how far the model's predictions are from the true answers over the data, such as mean squared error. Training adjusts parameters to make it smaller.",
      lookFor: "One number, lower is better, used to guide training.",
      wrong: "“The accuracy.”",
    },
    {
      id: "df-i2",
      level: "fresher",
      q: "Explain gradient descent simply.",
      answer: "Compute the gradient, the slope of the loss with respect to each parameter, then move each parameter a small step in the opposite direction, scaled by the learning rate. Repeat until the loss stops decreasing.",
      lookFor: "Opposite to gradient, learning rate, iterate.",
      wrong: "“Move in the direction of the gradient.”",
    },
  ],
  quiz: [
    {
      id: "df-q1",
      q: "In price = w × size + b, which letter is the starting amount added to every guess?",
      options: ["w", "b", "size", "price"],
      correct: 1,
      explain: "b, the bias.",
    },
    {
      id: "df-q2",
      q: "Lower loss means…",
      options: ["Worse guesses", "Better guesses", "Bigger house", "Faster training"],
      correct: 1,
      explain: "Loss measures how wrong you are, so lower is better.",
    },
    {
      id: "df-q3",
      q: "The slope (gradient) is negative. You should…",
      options: ["Increase w", "Decrease w", "Stop", "Reset to zero"],
      correct: 0,
      explain: "Negative slope means downhill is to the right: increase w.",
    },
    {
      id: "df-q4",
      q: "A learning rate that is too big will…",
      options: ["Always be faster and better", "Jump over the valley bottom", "Make the loss zero", "Freeze w"],
      correct: 1,
      explain: "Big steps overshoot the bottom and can bounce or blow up.",
    },
  ],
});

export default scenario;
