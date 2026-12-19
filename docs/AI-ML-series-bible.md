SERIES BIBLE: "AI and ML: Bird's Eye" (22 chapters). Read all of it and follow it in every chapter.

GOAL
A person with only a little technical knowledge finishes all 22 chapters and has the end-to-end
picture a 3-year ML engineer has: how models are made, trained, checked and shipped, with every
term an interviewer may say explained in plain words. The reader is not good at maths and does
not want to be. Maths is shown as pictures and moving numbers, never as a wall of symbols.

THE 6 RULES (most important)
1. NO WORD BEFORE ITS MEANING. A technical word may appear only in the chapter where the word
   list below introduces it, or later. The first time it appears it gets a "New word" card:
   the word, a one-line plain definition, and a tiny picture. If you need a word early, explain
   it on the spot in plain words and do not use the term.
2. TAP ANY WORD. Every technical term in text is a "term chip" (dotted underline). Tapping it
   opens a small popover: plain definition + "First explained in chapter N". Keep all terms in
   one JS object window.__TERMS = { "gradient": { def: "...", ch: 3 }, ... } inside the file,
   with the definitions from this bible's word lists.
3. THE MAP IS ALWAYS ON SCREEN. A thin pipeline strip under the header, on every scene:
   Data -> Numbers -> Model -> Prediction -> Loss -> Gradient -> Update -> Evaluate -> Ship
   The parts this chapter is about light up (amber); the current scene's part pulses. On phones
   it may shrink to small dots with the current label.
4. ONE STORY. Every chapter continues Billu's chai stall (see THE STORY). Each new idea exists
   because the previous one hit a limit. Say that limit out loud.
5. BRIDGES. Each chapter starts with a "Where we are" scene (what we already know, what problem
   we now have, which map parts light up) and ends with a "What this unlocks" scene (which
   chapter uses this next, and how).
6. MATHS WITHOUT FEAR. Order is always: picture, then real numbers moving, then (optional) the
   formula in an expandable "Show the formula" card where every symbol is decoded in words,
   e.g. "w (the weight: how strongly temperature pushes the cups)". The reader can skip every
   formula and still follow the story.

LOOK AND ENGINE (same as the backend series)
Billu's Warm Paper look, GSAP + ScrollTrigger (MorphSVG, DrawSVG, MotionPath), master timeline
scrubbed by scroll, window.BilluVisual = { tl, scenes, setProgress, goTo, play, pause },
?mode=record&ratio=9x16|16x9, Play/speed control, scene counter, chapter menu, Billu cat
(white, faceless, peeks in now and then, never covers text). Leave the top 56px empty on every
screen size (the website adds its own bar there). Self-contained single HTML file per batch.
Layout: text card and visual stage side by side, alternating left, right, and sometimes a big
centre scene. Phones (under 768px): map strip, then visual (about 45% of the height), then text
card that scrolls on its own. Nothing overlaps, nothing is cut off. Things move with reason:
values travel from cause to effect, shapes morph, nothing sits still like a slide.

EVERY SCENE'S TEXT CARD
- "Simple": 1-2 sentences, an everyday Indian analogy.
- "Technical": 3-6 sentences, proper terms (as chips).
- "Say it in the interview": 1-2 lines to repeat word for word.
- "New words" (only if the scene introduces any).
Chapter end: a recap scene that redraws the whole chapter in one picture, a cheat card
(8-10 lines), and 5 interview questions with short model answers in expandable cards.

CODE
When code is shown it is Python with PyTorch or scikit-learn, short (max 12 lines per card),
syntax highlighted with bright colours, fitting a phone. The line being explained is highlighted
and linked to the visual beside it. Show the real output. Code must be correct and runnable.

NUMBERS
Every number on screen must be calculated exactly, not guessed. Use the shared data below so
numbers stay the same across chapters.

THE STORY AND SHARED DATA
Billu runs a chai stall and keeps adding smart features.
- Chai sales data (chapters 1-10). Temperature in C and cups sold that day:
  (12,152) (16,138) (20,121) (24,104) (28,90) (32,73) (36,58) (40,41)
  Model: cups = w * temperature + b. Start training from w = 0, b = 0 unless a chapter says otherwise.
- Fake reviews data (chapters 6-10): each review has 3 features: length in words, number of "!",
  has a link (0/1); label fake (1) or real (0). Use these 10 reviews:
  (8,4,1,1) (45,0,0,0) (12,3,1,1) (60,1,0,0) (6,5,0,1) (38,0,0,0) (10,2,1,1) (52,1,0,0) (9,3,0,1) (41,0,1,0)
- Cup photos (chapters 11-14): tiny 6x6 grey images, 0 = white, 1 = dark; "cup" vs "not cup".
- Billu Bot (chapters 15-20): a chatbot for the stall. Menu: cutting chai 15, masala chai 20,
  ginger chai 20, bun maska 30, Maggi 50. Opening hours 7 am to 11 pm, closed Fridays 1-2 pm.
- Shipping (chapter 21): Billu Bot goes live for 2,000 customers a day.

THE 22 CHAPTERS AND THEIR NEW WORDS
(Introduce exactly these words in each chapter, in this order where it makes sense.)

PART A: FOUNDATIONS
1. What ML is. Rules vs learning from examples: Billu guesses tomorrow's cups.
   New words: artificial intelligence, machine learning, deep learning, data, dataset, example,
   feature, label, model, parameter, weight, bias (the number b), prediction, training,
   inference, supervised learning, unsupervised learning, reinforcement learning, regression,
   classification.
2. Everything becomes numbers. How a table, a photo and a sentence turn into numbers.
   New words: scalar, vector, matrix, tensor, dimension, shape, element, dot product,
   matrix multiplication, pixel, one-hot encoding, batch (a stack of examples).
3. Slope and gradient. Uses the chai line. (Reuse the idea of the "How AI learns" artifact.)
   New words: function, input, output, slope, rate of change, derivative, minimum, maximum,
   partial derivative, gradient, chain rule.
4. Probability you need. Billu's chance of rain, chance a review is fake.
   New words: probability, random variable, distribution, mean, variance, standard deviation,
   normal distribution, conditional probability, Bayes' rule, likelihood, logarithm,
   softmax, entropy, cross-entropy, KL divergence.

PART B: CLASSIC MACHINE LEARNING
5. Loss and gradient descent. Train the chai line from w=0, b=0 step by step with real numbers.
   New words: error, loss, loss function, mean squared error (MSE), loss landscape, gradient
   descent, learning rate, step, iteration, epoch, mini-batch, stochastic gradient descent (SGD),
   convergence, local minimum, global minimum, momentum, Adam, optimizer.
6. Linear and logistic regression end to end. Chai (regression) then fake reviews (classification).
   New words: linear regression, line of best fit, logistic regression, sigmoid, logit,
   probability threshold, decision boundary, binary cross-entropy (log loss), multi-class,
   scikit-learn, fit, predict.
7. The classic models. Same fake-review data through each model.
   New words: decision tree, split, Gini impurity, leaf, random forest, ensemble, bagging,
   boosting, gradient boosting, XGBoost, k-nearest neighbours (k-NN), distance, support vector
   machine (SVM), margin, kernel, Naive Bayes, clustering, k-means, centroid,
   dimensionality reduction, PCA.
8. Data work. Billu's messy notebook becomes a clean dataset.
   New words: data cleaning, missing value, imputation, outlier, categorical feature, label
   encoding, normalization, standardization, feature engineering, feature scaling,
   training set, validation set, test set, data leakage, class imbalance, oversampling,
   undersampling, cross-validation, k-fold.
9. Evaluation. Is the fake-review detector any good?
   New words: baseline, accuracy, confusion matrix, true positive, false positive,
   true negative, false negative, precision, recall, F1 score, threshold tuning, ROC curve,
   AUC, precision-recall curve, mean absolute error (MAE), RMSE, R-squared.
10. Overfitting. A model that memorises Billu's 8 days.
   New words: generalization, underfitting, overfitting, bias-variance tradeoff, model capacity,
   regularization, L1 (lasso), L2 (ridge), weight decay, early stopping, learning curve,
   hyperparameter, grid search, random search.

PART C: DEEP LEARNING
11. Neuron to network. Cup photos need curves, a line is not enough.
   New words: neuron, perceptron, activation function, ReLU, tanh, GELU, non-linearity, layer,
   input layer, hidden layer, output layer, neural network, fully connected (dense) layer,
   forward pass, logits (output scores), deep network, universal approximation.
12. Backpropagation. How every weight learns its share of the blame.
   New words: computational graph, backpropagation, backward pass, gradient flow, vanishing
   gradient, exploding gradient, weight initialization, dropout, batch normalization, layer
   normalization, residual (skip) connection, gradient clipping.
13. PyTorch end to end. Train the cup detector in about 30 lines, line by line.
   New words: PyTorch, torch.tensor, autograd, requires_grad, .backward(), nn.Module, nn.Linear,
   Dataset, DataLoader, loss.backward(), optimizer.step(), optimizer.zero_grad(), training loop,
   model.train(), model.eval(), torch.no_grad(), GPU, CUDA, device, checkpoint, state_dict.
14. CNNs. Seeing a cup in a photo.
   New words: convolution, filter (kernel), feature map, stride, padding, pooling, max pooling,
   channel, convolutional neural network (CNN), receptive field, data augmentation,
   transfer learning, pretrained model, fine-tuning (first meaning), ResNet.
15. Sequences. Billu Bot must read a whole sentence in order.
   New words: sequence, time step, recurrent neural network (RNN), hidden state, LSTM, gate,
   long-range dependency, sequence-to-sequence, encoder, decoder, the bottleneck problem
   (why we need attention).

PART D: LANGUAGE MODELS
16. Text to numbers. "Ek masala chai" becomes numbers.
   New words: token, tokenizer, tokenization, vocabulary, byte-pair encoding (BPE), token ID,
   embedding, embedding table, embedding space, semantic similarity, cosine similarity,
   word2vec.
17. The transformer. Attention, piece by piece, with a 4-token sentence and real numbers.
   New words: attention, self-attention, query, key, value, attention score, attention weights,
   scaled dot-product attention, multi-head attention, positional encoding, feed-forward layer,
   transformer block, encoder-only (BERT), decoder-only (GPT), causal mask, parameters count.
18. Training LLMs. From the whole internet to a helpful bot.
   New words: large language model (LLM), language modelling, next-token prediction,
   pretraining, corpus, perplexity, scaling laws, compute, FLOPs, mixed precision, distributed
   training, data parallelism, base model, fine-tuning (LLM meaning), supervised fine-tuning
   (SFT), instruction tuning, RLHF, reward model, PPO, DPO, alignment, LoRA, adapter, PEFT,
   quantization, distillation.
19. Generation. How Billu Bot picks its next word.
   New words: autoregressive generation, logits (LLM meaning), probability distribution over
   tokens, greedy decoding, temperature, sampling, top-k, top-p (nucleus), beam search, stop
   token, context window, KV cache, latency, throughput, hallucination.
20. LLMs in products. Billu Bot answers from the real menu and can take orders.
   New words: prompt, system prompt, zero-shot, few-shot, chain-of-thought, retrieval-augmented
   generation (RAG), chunking, vector database, retrieval, top-k retrieval, reranking,
   grounding, agent, tool calling, function calling, structured output, LLM evaluation,
   LLM-as-judge, guardrails, prompt injection.

PART E: SHIPPING AND INTERVIEWS
21. MLOps. Billu Bot goes live for 2,000 customers a day.
   New words: model serving, API endpoint, batch inference, real-time inference, latency
   budget, model registry, experiment tracking, versioning, monitoring, data drift, concept
   drift, retraining, A/B test, shadow deployment, feature store, fairness, bias (ethics
   meaning), explainability.
22. Interview capstone. The full map redrawn with all 22 chapters on it; "walk me through
   training a model, end to end" answered step by step on the map; 30 rapid-fire interview
   questions with short answers; and a full glossary scene listing every term with its
   one-line definition and chapter. No new words.

WORDS THAT MEAN TWO THINGS (always say which meaning)
bias (the number b vs unfairness), logits (model scores), fine-tuning (vision vs LLM),
kernel (convolution filter vs SVM kernel), parameter vs hyperparameter, batch (stack of examples).

QUALITY CHECKS BEFORE YOU FINISH
- Search the text for every term in later chapters' word lists: none may appear before its chapter.
- Every number recalculated.
- Every code card would run.
- Test at 1280x800 and 390x780: no overlaps, nothing cut off.
- 12-16 scenes per chapter.
