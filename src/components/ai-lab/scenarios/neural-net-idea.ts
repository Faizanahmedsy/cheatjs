import { beginnerTopic } from "./_beginner";

/*
 * Topic 7 (Start here): neural networks, ONE new idea per step.
 * input → weight → one vote → add up → bias → threshold → soft score → neuron → layer → network → learning.
 * Every number on screen is computed below from the umbrella example.
 */

const CLUES = [
  { label: "cloudy", value: 1 },
  { label: "forecast says rain", value: 1 },
  { label: "windy", value: 0 },
];
const W = [0.5, 0.9, 0.1]; // how much each clue is trusted
const BIAS = -0.8; // "I don't like carrying an umbrella"
const r2 = (n: number) => Math.round(n * 100) / 100;
const VOTES = CLUES.map((c, i) => r2(c.value * W[i]));
const VOTE_SUM = r2(VOTES.reduce((a, b) => a + b, 0));
const TOTAL = r2(VOTE_SUM + BIAS);
const SCORE = r2(1 / (1 + Math.exp(-TOTAL)));
const soft = (z: number) => r2(1 / (1 + Math.exp(-z)));

const scenario = beginnerTopic({
  id: "neural-net-idea",
  title: "Neural networks: the big idea",
  tagline: "Build one neuron slowly, one idea at a time, then stack many.",
  imagine:
    "Every morning you decide whether to carry an umbrella. You glance at the sky, check the forecast, feel the wind, and decide. You trust some clues more than others. A neuron does exactly that tiny job. We will build one together, one small idea per step, and then join many of them into a network.",
  recap: [
    "**Input** = a clue turned into a number. **Weight** = how much you trust that clue. Input × weight = that clue's **vote**.",
    "Add the votes, add the **bias** (your built-in mood), squash it into a **0 to 1 score**. That whole thing is **one neuron**.",
    "Neurons side by side = a **layer**. Layers in a row = a **network**. **Learning** = moving the weights after mistakes.",
  ],
  plain:
    "A neural network is built from one very simple part, the neuron, copied thousands of times. A neuron takes some clues, trusts each one a different amount, adds up what they say and gives a score. This topic builds one neuron slowly, then shows how many of them make a network.",
  definition:
    "An artificial {{neuron}} multiplies each input by a {{weight}}, adds them, adds a {{bias}}, then applies an {{activation|activation function}} to get its output. Neurons in parallel form a {{layer}}; stacked layers form a {{neural-network|neural network}}. {{training|Training}} adjusts the weights and biases to reduce mistakes.",
  analogy: "Deciding whether to carry an umbrella by weighing a few clues.",
  facts: [
    ["Input", "a clue as a number (yes = 1, no = 0)"],
    ["Weight", "how much a clue is trusted"],
    ["Bias", "a built-in lean before any clue"],
    ["Neuron", "weigh, add, squash into a score"],
    ["Network", "many neurons in layers"],
  ],
  whereUsed: "Every modern AI, from face unlock to ChatGPT, is built from huge numbers of these simple neurons.",
  steps: [
    {
      id: "decision",
      title: "A decision you make every day",
      simple: "You look at a few clues and decide: umbrella or no umbrella.",
      easy: "No numbers yet. Before leaving home you check a few things: **is the sky cloudy?** **Does the forecast say rain?** **Is it windy?** Then you decide: take the umbrella or not. That is all the tiny decision-maker we are about to build does: look at clues, decide. Let's turn this habit into something a computer can do, one piece at a time.",
      explain: "A neuron maps several inputs to one decision. We will build it piece by piece.",
      stage: {
        kind: "cards",
        zones: [
          {
            id: "c",
            label: "Clues you check",
            icon: "search",
            tone: "blue",
            cards: [
              { id: "c1", title: "Sky looks cloudy", tone: "blue" },
              { id: "c2", title: "Forecast says rain", tone: "blue" },
              { id: "c3", title: "It is windy", tone: "blue" },
            ],
          },
          { id: "d", label: "You decide", icon: "person", tone: "green", cards: [{ id: "d1", title: "Take the umbrella?", sub: "yes or no", tone: "green" }] },
        ],
      },
    },
    {
      id: "input",
      title: "New word: input",
      simple: "An input is one clue written as a number. Yes = 1, no = 0.",
      easy: "A computer can't read “cloudy”. So we write each clue as a number: **yes = 1, no = 0**. Today the sky **is cloudy (1)**, the forecast **does say rain (1)**, and it is **not windy (0)**. Each of these numbers is called an **input**. That's the only new word in this step.",
      explain: "Inputs (x₁, x₂, x₃) are the numeric features fed to the neuron.",
      stage: {
        kind: "viz",
        viz: {
          kind: "table",
          title: "Today's clues as inputs",
          columns: ["clue", "today?", "input"],
          rows: [
            ["cloudy", "yes", 1],
            ["forecast says rain", "yes", 1],
            ["windy", "no", 0],
          ],
        },
      },
      analogy: "Ticking boxes on a form: ticked = 1, empty = 0.",
    },
    {
      id: "weight",
      title: "New word: weight",
      simple: "A weight says how much you trust a clue. Big weight = this clue matters a lot.",
      easy: `You don't trust every clue equally. The **forecast** is very reliable, so you trust it a lot (**${W[1]}**). A cloudy sky is a decent hint (**${W[0]}**). Wind barely tells you about rain (**${W[2]}**). This trust number is called a **weight**. Think of it as a volume knob for each clue: turned up, the clue shouts; turned down, it whispers.`,
      explain: "Each input has its own weight wᵢ. Larger |w| means that input influences the decision more.",
      stage: {
        kind: "viz",
        viz: {
          kind: "bars",
          title: "How much you trust each clue (the weights)",
          items: CLUES.map((c, i) => ({ label: c.label, value: W[i], tone: i === 1 ? "green" : i === 0 ? "cyan" : "slate" })),
          max: 1,
          format: "fixed1",
          caption: "Longer bar = more trust.",
        },
      },
      analogy: "A volume knob on each clue.",
    },
    {
      id: "vote",
      title: "Input × weight = one vote",
      simple: "Multiply a clue's input by its weight. That gives the clue's vote.",
      easy: `Now combine the two. Take the **forecast**: input **1**, weight **${W[1]}**. Multiply: 1 × ${W[1]} = **${VOTES[1]}**. That is the forecast's **vote** for “take the umbrella”. Do the same for each clue. Notice wind: input 0 × weight ${W[2]} = **0**. A clue that isn't happening gets no vote, however much you trust it.`,
      explain: "Each input contributes xᵢ · wᵢ.",
      stage: {
        kind: "viz",
        viz: {
          kind: "table",
          title: "Each clue's vote",
          columns: ["clue", "input", "×", "weight", "=", "vote"],
          rows: CLUES.map((c, i) => [c.label, c.value, "×", W[i], "=", VOTES[i]]),
          highlightRow: 1,
        },
      },
    },
    {
      id: "add",
      title: "Add up the votes",
      simple: "Add all the votes together to get one number.",
      easy: `Now add the votes: ${VOTES.join(" + ")} = **${VOTE_SUM}**. One number now sums up everything the clues are saying. Bigger number = the clues lean more strongly towards “take the umbrella”.`,
      explain: `Weighted sum Σ xᵢwᵢ = ${VOTE_SUM}.`,
      stage: { kind: "neuron", inputs: CLUES, weights: W, bias: 0, activation: "sigmoid", phase: "sum", outputLabel: "umbrella?" },
    },
    {
      id: "bias",
      title: "New word: bias",
      simple: "Bias is your built-in mood before any clue, added to the total.",
      easy: `Some people **hate carrying umbrellas**, so they need extra convincing. That built-in lean is the **bias**. Ours is **${BIAS}** (a negative number pushes towards “no”). Add it: ${VOTE_SUM} + (${BIAS}) = **${TOTAL}**. Someone who loves umbrellas would have a positive bias instead.`,
      explain: `z = Σ xᵢwᵢ + b = ${VOTE_SUM} + (${BIAS}) = ${TOTAL}.`,
      stage: { kind: "neuron", inputs: CLUES, weights: W, bias: BIAS, activation: "sigmoid", phase: "sum", outputLabel: "umbrella?" },
      analogy: "Your mood before you even look outside.",
    },
    {
      id: "threshold",
      title: "Above the line means yes",
      simple: "If the total is above zero, say yes. Below zero, say no.",
      easy: `The simplest way to decide: **above 0 = yes, take it; below 0 = no.** Our total is **${TOTAL}**, which is above 0, so: take the umbrella. Look at a few other mornings below. Same rule, different clues, different answers.`,
      explain: "A step (threshold) function: output 1 if z > 0 else 0. Early neurons (perceptrons) worked like this.",
      stage: {
        kind: "viz",
        viz: {
          kind: "table",
          title: "Different mornings, same rule",
          columns: ["morning", "cloudy", "forecast", "windy", "total", "decision"],
          rows: [
            ["today", 1, 1, 0, TOTAL, TOTAL > 0 ? "take it" : "leave it"],
            ["clear day", 0, 0, 1, r2(W[2] + BIAS), W[2] + BIAS > 0 ? "take it" : "leave it"],
            ["only cloudy", 1, 0, 0, r2(W[0] + BIAS), W[0] + BIAS > 0 ? "take it" : "leave it"],
            ["storm", 1, 1, 1, r2(W[0] + W[1] + W[2] + BIAS), "take it"],
          ],
          highlightRow: 0,
        },
      },
    },
    {
      id: "soft",
      title: "New word: activation (a soft score)",
      simple: "Instead of a hard yes or no, squash the total into a score from 0 to 1.",
      easy: `A hard yes/no throws away information: a total of 0.01 and 5 both just say “yes”. So we **squash the total into a score between 0 and 1** instead. A big negative total gives nearly 0, zero gives 0.5, a big positive gives nearly 1. This squashing step is called the **activation** (this S-shaped one is named **sigmoid**). Today's ${TOTAL} becomes **${SCORE}**: a fairly confident yes.`,
      explain: `Sigmoid σ(z) = 1/(1+e^−z). σ(${TOTAL}) = ${SCORE}. Smooth activations also let training nudge weights gradually.`,
      stage: {
        kind: "viz",
        viz: {
          kind: "table",
          title: "Total in → soft score out",
          columns: ["total", "score (0 to 1)", "means"],
          rows: [
            [-3, soft(-3), "almost certainly no"],
            [-1, soft(-1), "probably no"],
            [0, soft(0), "can't decide"],
            [TOTAL, SCORE, "today: fairly sure yes"],
            [3, soft(3), "almost certainly yes"],
          ],
          highlightRow: 3,
        },
      },
    },
    {
      id: "neuron",
      title: "Put it together: that's one neuron",
      simple: "Clues in, weigh them, add, add bias, squash. That whole machine is one neuron.",
      easy: `Everything so far is one machine called a **neuron**: inputs come in, each is multiplied by its weight, the votes are added with the bias, and the activation squashes it into a score. Inputs ${CLUES.map((c) => c.value).join(", ")} became the score **${SCORE}**. Watch it run in one go.`,
      explain: "A neuron: y = σ(Σ wᵢxᵢ + b).",
      stage: { kind: "neuron", inputs: CLUES, weights: W, bias: BIAS, activation: "sigmoid", phase: "activate", outputLabel: "umbrella?" },
    },
    {
      id: "layer",
      title: "New word: layer",
      simple: "Put several neurons side by side, each looking at the same clues for a different question.",
      easy: "One neuron answers one small question. Put **several neurons side by side**, all looking at the same clues, but each with **its own weights**, so each answers a different question: one checks “will it rain?”, another “will it be hot?”, another “is it a storm?”. A row of neurons like this is a **layer**.",
      explain: "A layer computes many neurons in parallel over the same inputs, each with its own weight vector.",
      stage: { kind: "viz", viz: { kind: "nn", title: "3 clues feeding one layer of 3 neurons", layers: [3, 3], layerNames: ["clues", "one layer"], flow: "forward", caption: "Every line has its own weight." } },
    },
    {
      id: "network",
      title: "New word: network (layers in a row)",
      simple: "The answers of one layer become the clues for the next layer.",
      easy: "Now chain layers. The **scores from the first layer become the inputs to the next layer**, which combines them into bigger ideas, and so on until the last neuron gives the final answer. Layers in a row = a **neural network**. Many layers = **deep** learning. In a photo network, early layers spot edges, middle layers spot eyes and ears, and the last layer says “cat”.",
      explain: "Feed-forward network: input layer → hidden layers → output. Depth composes simple features into complex ones.",
      stage: { kind: "viz", viz: { kind: "nn", title: "A small neural network", layers: [3, 4, 4, 1], layerNames: ["clues", "layer 1", "layer 2", "answer"], flow: "forward", caption: "Each layer's scores feed the next." } },
    },
    {
      id: "learning",
      title: "Learning = moving the weights",
      simple: "When the network is wrong, every weight gets nudged a little, like the dial in topic 4.",
      easy: "Who picks the weights? Nobody, at first: they start random. Then the same loop from topic 4 runs: **guess, check, adjust, repeat**. If the network said “no umbrella” and it rained, clues that should have pushed harder get **more weight**, misleading clues get **less**. After thousands of rounds the weights settle at good values. A big model is just this, with billions of weights.",
      explain: "Training adjusts all weights and biases via backpropagation + gradient descent to reduce the loss. The bridge topic after ChatGPT shows the numbers.",
      stage: {
        kind: "viz",
        viz: {
          kind: "bars",
          title: "Illustration: weights before and after learning",
          items: [
            { label: "cloudy (before)", value: 0.5, tone: "slate" },
            { label: "cloudy (after)", value: 0.3, tone: "cyan" },
            { label: "forecast (before)", value: 0.9, tone: "slate" },
            { label: "forecast (after)", value: 1.6, tone: "green" },
            { label: "windy (before)", value: 0.1, tone: "slate" },
            { label: "windy (after)", value: 0.0, tone: "rose" },
          ],
          max: 2,
          format: "fixed1",
          caption: "Made-up values: the forecast earned more trust, wind none.",
        },
      },
    },
  ],
  interview: [
    {
      id: "nn-1",
      level: "fresher",
      q: "What is a neural network, in simple terms?",
      answer: "A model made of many simple units called neurons arranged in layers. Each neuron multiplies its inputs by weights, adds them with a bias, and applies an activation function. Training adjusts the weights so the output gets closer to the correct answers.",
      lookFor: "Weighted sum, bias, activation, layers, learning by adjusting weights.",
      wrong: "“It copies the human brain exactly.”",
    },
    {
      id: "nn-2",
      level: "fresher",
      q: "What is the difference between a weight and a bias?",
      answer: "A weight scales one particular input, so it sets how much that input matters. The bias is a single number added after the weighted sum, independent of any input, which shifts how easily the neuron fires.",
      lookFor: "Per-input scaling vs constant offset.",
      wrong: "“They are the same thing.”",
    },
  ],
  quiz: [
    {
      id: "nn-q1",
      q: "An input is…",
      options: ["How much a clue is trusted", "A clue written as a number", "The final answer", "A layer"],
      correct: 1,
      explain: "Inputs are the clues as numbers, like cloudy = 1.",
    },
    {
      id: "nn-q2",
      q: "What does a weight tell a neuron?",
      options: ["The size of the dataset", "How much a clue matters", "How many layers exist", "The final score"],
      correct: 1,
      explain: "A bigger weight means that clue pushes the decision more.",
    },
    {
      id: "nn-q3",
      q: `Input 1, weight ${W[1]}. What is the vote?`,
      options: ["0", "1", String(VOTES[1]), "1.9"],
      correct: 2,
      explain: `1 × ${W[1]} = ${VOTES[1]}.`,
    },
    {
      id: "nn-q4",
      q: "A layer is…",
      options: ["One neuron", "Several neurons side by side", "The training data", "The bias"],
      correct: 1,
      explain: "Neurons side by side make a layer; layers in a row make a network.",
    },
  ],
});

export default scenario;
