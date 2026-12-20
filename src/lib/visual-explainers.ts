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
    slug: "aiml-a-foundations#chapter-1",
    title: "What machine learning is",
    blurb: "Rules versus learning, feature and label, model, training, supervised learning, classification versus regression, where deep learning sits.",
    series: "AI and ML",
    chapter: "Chapter 1 of 22",
  },
  {
    slug: "aiml-a-foundations#chapter-2",
    title: "Everything becomes numbers",
    blurb: "Scalars, vectors, matrices, tensors, dot product, how photos, categories and sentences become numbers.",
    series: "AI and ML",
    chapter: "Chapter 2 of 22",
  },
  {
    slug: "aiml-a-foundations#chapter-3",
    title: "Slope and gradient",
    blurb: "Function, slope, derivative, partial derivative, gradient, chain rule, checking it in code.",
    series: "AI and ML",
    chapter: "Chapter 3 of 22",
  },
  {
    slug: "aiml-a-foundations#chapter-4",
    title: "The probability you need",
    blurb: "Chances from 0 to 1, average, spread and the bell curve, conditional probability and Bayes, likelihood and logs, softmax, entropy and surprise.",
    series: "AI and ML",
    chapter: "Chapter 4 of 22",
  },
  {
    slug: "aiml-b-classic#chapter-5",
    title: "Loss and gradient descent",
    blurb: "Error, loss and mean squared error, loss landscape, gradient descent, learning rate, epoch, mini-batch and SGD, local and global minimum, momentum and Adam.",
    series: "AI and ML",
    chapter: "Chapter 5 of 22",
  },
  {
    slug: "aiml-b-classic#chapter-6",
    title: "Linear and logistic regression",
    blurb: "Linear regression, line of best fit, logistic regression, sigmoid, decision boundary, probability threshold, log loss, multi-class, scikit-learn fit and predict.",
    series: "AI and ML",
    chapter: "Chapter 6 of 22",
  },
  {
    slug: "aiml-b-classic#chapter-7",
    title: "The classic models",
    blurb: "Decision tree, Gini impurity, random forest, bagging and boosting, XGBoost, k-nearest neighbours, SVM, Naive Bayes, k-means clustering, PCA.",
    series: "AI and ML",
    chapter: "Chapter 7 of 22",
  },
  {
    slug: "aiml-b-classic#chapter-8",
    title: "Data work",
    blurb: "Cleaning, missing values and imputation, outliers, encoding, normalization and standardization, feature engineering, train, validation and test sets, data leakage, class imbalance, cross-validation.",
    series: "AI and ML",
    chapter: "Chapter 8 of 22",
  },
  {
    slug: "aiml-b-classic#chapter-9",
    title: "Evaluation",
    blurb: "Baseline, accuracy, confusion matrix, precision, recall, F1, threshold tuning, ROC and AUC, MAE, RMSE, R-squared.",
    series: "AI and ML",
    chapter: "Chapter 9 of 22",
  },
  {
    slug: "aiml-b-classic#chapter-10",
    title: "Overfitting",
    blurb: "Generalization, underfitting and overfitting, bias-variance tradeoff, regularization (L1, L2), weight decay, early stopping, learning curves, hyperparameters, grid and random search.",
    series: "AI and ML",
    chapter: "Chapter 10 of 22",
  },
  {
    slug: "aiml-c-deep#chapter-11",
    title: "Neuron to network",
    blurb: "Neuron and perceptron, activation functions (ReLU, tanh, GELU), layers, forward pass, logits, deep networks, universal approximation.",
    series: "AI and ML",
    chapter: "Chapter 11 of 22",
  },
  {
    slug: "aiml-c-deep#chapter-12",
    title: "Backpropagation",
    blurb: "Computational graph, backward pass, vanishing and exploding gradients, weight initialization, dropout, batch and layer normalization, residual connections, gradient clipping.",
    series: "AI and ML",
    chapter: "Chapter 12 of 22",
  },
  {
    slug: "aiml-c-deep#chapter-13",
    title: "PyTorch end to end",
    blurb: "Tensors, autograd, nn.Module, Dataset and DataLoader, the training loop, optimizer.step and zero_grad, train and eval modes, no_grad, GPU and CUDA, checkpoints.",
    series: "AI and ML",
    chapter: "Chapter 13 of 22",
  },
  {
    slug: "aiml-c-deep#chapter-14",
    title: "CNNs: seeing a cup in a photo",
    blurb: "Convolution, filters and feature maps, stride and padding, pooling, channels, receptive field, data augmentation, transfer learning, fine-tuning, ResNet.",
    series: "AI and ML",
    chapter: "Chapter 14 of 22",
  },
  {
    slug: "aiml-c-deep#chapter-15",
    title: "Sequences: reading in order",
    blurb: "Sequences and time steps, RNN and hidden state, LSTM and gates, long-range dependency, encoder and decoder, the bottleneck problem.",
    series: "AI and ML",
    chapter: "Chapter 15 of 22",
  },
  {
    slug: "aiml-d-language#chapter-16",
    title: "Text to numbers",
    blurb: "Tokens and tokenizers, vocabulary, byte-pair encoding, token IDs, embeddings and the embedding table, embedding space, cosine similarity, word2vec.",
    series: "AI and ML",
    chapter: "Chapter 16 of 22",
  },
  {
    slug: "aiml-d-language#chapter-17",
    title: "The transformer",
    blurb: "Attention and self-attention, query, key and value, attention weights, scaled dot-product, multi-head attention, positional encoding, transformer block, encoder-only and decoder-only, causal mask.",
    series: "AI and ML",
    chapter: "Chapter 17 of 22",
  },
  {
    slug: "aiml-d-language#chapter-18",
    title: "Training LLMs",
    blurb: "Next-token prediction, pretraining, perplexity, scaling laws, distributed training, base model, supervised fine-tuning, RLHF and DPO, alignment, LoRA, quantization, distillation.",
    series: "AI and ML",
    chapter: "Chapter 18 of 22",
  },
  {
    slug: "aiml-d-language#chapter-19",
    title: "Generation",
    blurb: "Autoregressive generation, logits to probabilities, greedy decoding, temperature, top-k and top-p, beam search, stop token, context window, KV cache, latency, hallucination.",
    series: "AI and ML",
    chapter: "Chapter 19 of 22",
  },
  {
    slug: "aiml-d-language#chapter-20",
    title: "LLMs in products",
    blurb: "Prompts and system prompts, few-shot, chain-of-thought, RAG, chunking and vector databases, reranking, agents, tool calling, structured output, LLM evaluation, guardrails, prompt injection.",
    series: "AI and ML",
    chapter: "Chapter 20 of 22",
  },
  {
    slug: "aiml-e-shipping#chapter-21",
    title: "MLOps: shipping Billu Bot",
    blurb: "Model serving, batch and real-time inference, latency budget, model registry, experiment tracking, monitoring, data and concept drift, retraining, A/B and shadow tests, feature store, fairness, explainability.",
    series: "AI and ML",
    chapter: "Chapter 21 of 22",
  },
  {
    slug: "aiml-e-shipping#chapter-22",
    title: "Interview capstone",
    blurb: "The full map of all 22 chapters, walking through training a model end to end, 30 rapid-fire interview questions, full glossary.",
    series: "AI and ML",
    chapter: "Chapter 22 of 22",
  },
  {
    slug: "how-ai-learns",
    title: "Slope and gradient descent, from scratch",
    blurb: "The maths behind training, from a car's speed to a ball rolling down a valley, with every number shown.",
    series: "AI and ML",
    chapter: "Bonus chapter · Maths",
  },
];

/** One page per series: /explainers/<slug>. */
export const EXPLAINER_SERIES = [
  {
    slug: "ai-ml",
    series: "AI and ML" as const,
    title: "AI and ML: Bird's Eye",
    intro: "From zero to LLMs in 22 chapters, one story: Billu's chai stall. No word is used before it is explained.",
    start: "aiml-a-foundations#chapter-1",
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
