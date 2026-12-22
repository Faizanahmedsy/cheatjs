/* Per-chapter data for the top-bar buttons (detailed lesson link and the ChatGPT prompt). */
window.BILLU_CHAPTERS = {
  dsa: {
    series: "DSA: Bird's Eye",
    lessonBase: "/class/dsa-course/",
    list: [
      {"n": 1, "title": "Big O: how fast is your code?", "lesson": "big-o", "topics": "counting steps, O(1), O(n), O(log n), O(n log n), O(n^2), dropping constants, space complexity", "example": "finding one student in a school register"},
      {"n": 2, "title": "Arrays: boxes in a row", "lesson": "arrays-strings", "topics": "arrays in memory, insert and delete cost, dynamic arrays and amortized cost, two pointers, sliding window, prefix sums", "example": "seats in a cinema row"},
      {"n": 3, "title": "Linked lists, stacks and queues", "lesson": "linked-lists", "topics": "singly linked lists, insert, reverse, Floyd's cycle detection, stack and valid brackets, queue", "example": "a treasure hunt, a pile of plates and a ticket line"},
      {"n": 4, "title": "Hash maps: find it at once", "lesson": "hashing", "topics": "hash function, buckets, collisions, load factor and rehashing, two sum, frequency maps, group anagrams", "example": "a coat check that gives a number"},
      {"n": 5, "title": "Trees and heaps", "lesson": "binary-trees", "topics": "binary trees, BST, preorder, inorder, postorder, level order, balanced trees and B-trees, heaps and top k", "example": "folders on a computer and a hospital queue"},
      {"n": 6, "title": "Graphs: things and connections", "lesson": "graph-basics", "topics": "adjacency list, BFS, DFS, topological sort with Kahn's algorithm, Dijkstra, union find, choosing the algorithm", "example": "a small city with six places"},
      {"n": 7, "title": "Searching and sorting", "lesson": "sorting", "topics": "binary search, binary search on the answer, bubble sort, merge sort, quick sort and quickselect, stability", "example": "exam marks on paper cards"},
      {"n": 8, "title": "Recursion, backtracking and DP", "lesson": "dp-intro", "topics": "recursion and the call stack, backtracking, memoization, bottom-up DP, house robber, greedy and counterexamples, choosing a pattern", "example": "climbing stairs and paying with coins"}
    ]
  },
  aws: {
    series: "AWS: Bird's Eye",
    lessonBase: "/class/aws-lab/",
    list: [
      {"n": 1, "title": "The AWS world and who may enter", "lesson": "iam", "topics": "regions, Availability Zones, edge locations, shared responsibility, IAM users, groups, roles, policy evaluation", "example": "Billu opens an online shop on AWS"},
      {"n": 2, "title": "Networking: your private town", "lesson": "vpc", "topics": "VPC, subnets, internet gateway, NAT gateway, security groups and network ACLs, Route 53 routing, CloudFront with a private bucket", "example": "the streets and gates around Billu's shop"},
      {"n": 3, "title": "Compute: where your code runs", "lesson": "ec2", "topics": "EC2, ALB and NLB, Auto Scaling, Lambda, ECS, Fargate and EKS, On-Demand, Savings Plans and Spot", "example": "Billu's shop on a normal day and on sale day"},
      {"n": 4, "title": "Storage and databases", "lesson": "s3", "topics": "S3 and storage classes, presigned URLs and multipart upload, EBS, EFS, RDS Multi-AZ and read replicas, DynamoDB keys, ElastiCache", "example": "photos, orders and carts in Billu's shop"},
      {"n": 5, "title": "Messages: services that do not wait", "lesson": "messaging", "topics": "SQS, visibility timeout and idempotency, dead-letter queues, SNS fan-out, EventBridge, Kinesis, Step Functions and sagas", "example": "one order, many jobs"},
      {"n": 6, "title": "Ship it, watch it, put it together", "lesson": "cloudwatch", "topics": "CodePipeline, CodeBuild, CodeDeploy, blue/green and canary, CloudWatch, CloudTrail, Secrets Manager, cost control, three-tier architecture", "example": "a new version of Billu's shop on a Friday"}
    ]
  },
  cs: {
    series: "CS Core: Bird's Eye",
    lessonBase: "/class/cs-core/",
    list: [
      {"n": 1, "title": "Processes and threads", "lesson": "processes-and-threads", "topics": "process and thread, PCB, process states, context switch, system calls, IPC, zombie and orphan", "example": "a restaurant kitchen"},
      {"n": 2, "title": "CPU scheduling", "lesson": "cpu-scheduling", "topics": "FCFS and the convoy effect, SJF, SRTF, round robin and quantum, priority, aging, priority inversion, MLFQ, CFS and EEVDF", "example": "one counter at a bank"},
      {"n": 3, "title": "Locks and deadlocks", "lesson": "synchronization", "topics": "race condition, critical section, mutex, semaphore, producer-consumer, deadlock conditions, lock ordering, Banker's algorithm", "example": "one bank account, two phones"},
      {"n": 4, "title": "Memory", "lesson": "memory-management", "topics": "virtual memory, paging, page table, TLB, page fault, FIFO, LRU and clock replacement, Belady's anomaly, thrashing", "example": "books, a desk and a library"},
      {"n": 5, "title": "Networks: layers and addresses", "lesson": "network-layers", "topics": "OSI and TCP/IP, encapsulation, IP and MAC, ARP, subnets, switch and router, NAT, DHCP, DNS", "example": "sending a parcel"},
      {"n": 6, "title": "Networks: TCP and the web", "lesson": "tcp-and-udp", "topics": "TCP and UDP, three-way handshake, retransmission, flow and congestion control, TLS, HTTP/1.1, HTTP/2, HTTP/3", "example": "a phone call and a postcard"},
      {"n": 7, "title": "DBMS: how databases work inside", "lesson": "transactions", "topics": "normal forms, B+ trees, join algorithms, ACID, write-ahead log, isolation levels, locks and MVCC", "example": "a school with students and courses"},
      {"n": 8, "title": "OOP and good design", "lesson": "oop-basics", "topics": "class and object, four pillars, overloading and overriding, interface and abstract class, composition, SOLID, design patterns", "example": "a payment system for Billu's shop"}
    ]
  },
  backend: {
    series: "Backend and System Design",
    lessonBase: "/class/system-design/",
    list: [
      { n: 1, title: "How a request travels", lesson: "module-1",
        topics: "client and server, DNS lookup, IP and ports, TCP vs UDP, HTTP request and response, status codes, HTTPS and the TLS handshake, REST vs GraphQL vs gRPC, polling vs WebSockets vs SSE",
        example: "opening ustadbillu.in in a browser" },
      { n: 2, title: "Inside a backend app", lesson: "module-2",
        topics: "routing, the middleware chain, controller-service-repository layers, validation, stateless servers, config and secrets, API design, status codes, idempotency, pagination, versioning",
        example: "a POST /orders request entering a backend app" },
      { n: 3, title: "Authentication and authorization", lesson: "module-8",
        topics: "password hashing and salt, sessions and cookies, JWT and refresh tokens, OAuth2 and OIDC, SSO, RBAC vs ABAC, CORS, CSRF, XSS, API keys",
        example: "a user logging in to the Billu shop" },
      { n: 4, title: "Relational databases and SQL", lesson: "module-3",
        topics: "tables and keys, SELECT and GROUP BY, INNER/LEFT/RIGHT/FULL joins, normalization 1NF to 3NF, transactions and ACID, isolation levels, indexes and B-trees, query plans, deadlocks",
        example: "the Billu shop's customers, orders and products tables" },
      { n: 5, title: "NoSQL and choosing a database", lesson: "module-3", anchor: "nosql-other-shapes-of-data",
        topics: "document, key-value, wide-column and graph databases, CAP theorem, eventual consistency, SQL vs NoSQL, ORMs and the N+1 problem, connection pooling, search and vector databases",
        example: "choosing storage for the Billu shop's data" },
      { n: 6, title: "Scaling data", lesson: "module-4",
        topics: "why one database breaks, replication and replica lag, failover, partitioning and sharding, consistent hashing, backups and point-in-time recovery",
        example: "the Billu shop's database growing past one machine" },
      { n: 7, title: "Caching", lesson: "module-5",
        topics: "cache layers (browser, CDN, app, database), Redis, cache-aside, read-through, write-through, write-back, eviction (LRU, LFU, TTL), invalidation, cache stampede, hit ratio",
        example: "speeding up the Billu shop's product page" },
      { n: 8, title: "Queues and async work", lesson: "module-6",
        topics: "background jobs, message queues vs pub/sub, Kafka (topics, partitions, consumer groups, offsets), delivery guarantees, retries and backoff, dead-letter queues, idempotent consumers, the outbox pattern, backpressure",
        example: "sending an order confirmation after checkout" },
      { n: 9, title: "Scaling the service", lesson: "module-4",
        topics: "vertical vs horizontal scaling, stateless servers, load balancers (L4 vs L7, algorithms), health checks, API gateway, rate limiting (token bucket, sliding window), monolith vs microservices, service discovery, autoscaling",
        example: "the Billu shop getting 100 times more traffic" },
      { n: 10, title: "Files, streaming and search", lesson: "module-7",
        topics: "object storage, presigned URLs, multipart and resumable uploads (the 200 GB problem), CDN for files, video streaming and HLS, full-text search and inverted indexes, autocomplete, fan-out on write vs read",
        example: "uploading and playing a 200 GB video" },
      { n: 11, title: "Reliability and shipping", lesson: "module-10",
        topics: "logs, metrics and traces, health checks, timeouts, retries with jitter, circuit breaker, SLA/SLO/error budget, Docker, Kubernetes basics, CI/CD, blue-green and canary deploys, feature flags, incident basics",
        example: "shipping a new version of the Billu shop safely" },
      { n: 12, title: "The system design interview", lesson: "module-13",
        topics: "the 7-step method, back-of-envelope estimation, and four designs: URL shortener, rate limiter, chat app, news feed, with tradeoffs",
        example: "designing a URL shortener in 45 minutes" }
    ]
  },
  aiml: {
    series: "AI and ML: Bird's Eye",
    list: [
      { n: 1, title: "What machine learning is", topics: "rules versus learning, feature and label, model, training, supervised learning, classification versus regression, where deep learning sits", example: "Billu's chai stall guessing tomorrow's cups from temperature" },
      { n: 2, title: "Everything becomes numbers", topics: "scalars, vectors, matrices, tensors, dot product, how photos, categories and sentences become numbers", example: "chai stall data as lists and grids" },
      { n: 3, title: "Slope and gradient", topics: "function, slope, derivative, partial derivative, gradient, chain rule, checking it in code", example: "how the chai guess changes when one knob is turned" },
      { n: 4, title: "The probability you need", topics: "chances from 0 to 1, average, spread and the bell curve, conditional probability and Bayes, likelihood and logs, softmax, entropy and surprise", example: "rainy days, Billu's last 100 orders and 10 reviews (5 fake, 5 real)" },
      { n: 5, title: "Loss and gradient descent", topics: "error, loss and mean squared error, loss landscape, gradient descent, learning rate, epoch, mini-batch and SGD, local and global minimum, momentum and Adam", example: "training the chai line from w=0, b=0 step by step with real numbers" },
      { n: 6, title: "Linear and logistic regression", topics: "linear regression, line of best fit, logistic regression, sigmoid, decision boundary, probability threshold, log loss, multi-class, scikit-learn fit and predict", example: "chai cups (regression) and fake reviews (classification)" },
      { n: 7, title: "The classic models", topics: "decision tree, Gini impurity, random forest, bagging and boosting, XGBoost, k-nearest neighbours, SVM, Naive Bayes, k-means clustering, PCA", example: "the same fake-review data through each model" },
      { n: 8, title: "Data work", topics: "cleaning, missing values and imputation, outliers, encoding, normalization and standardization, feature engineering, train, validation and test sets, data leakage, class imbalance, cross-validation", example: "Billu's messy notebook becomes a clean dataset" },
      { n: 9, title: "Evaluation", topics: "baseline, accuracy, confusion matrix, precision, recall, F1, threshold tuning, ROC and AUC, MAE, RMSE, R-squared", example: "is the fake-review detector any good?" },
      { n: 10, title: "Overfitting", topics: "generalization, underfitting and overfitting, bias-variance tradeoff, regularization (L1, L2), weight decay, early stopping, learning curves, hyperparameters, grid and random search", example: "a model that memorises Billu's 8 days" },
      { n: 11, title: "Neuron to network", topics: "neuron and perceptron, activation functions (ReLU, tanh, GELU), layers, forward pass, logits, deep networks, universal approximation", example: "cup photos need curves, a line is not enough" },
      { n: 12, title: "Backpropagation", topics: "computational graph, backward pass, vanishing and exploding gradients, weight initialization, dropout, batch and layer normalization, residual connections, gradient clipping", example: "how every weight learns its share of the blame" },
      { n: 13, title: "PyTorch end to end", topics: "tensors, autograd, nn.Module, Dataset and DataLoader, the training loop, optimizer.step and zero_grad, train and eval modes, no_grad, GPU and CUDA, checkpoints", example: "training the cup detector in about 30 lines, line by line" },
      { n: 14, title: "CNNs: seeing a cup in a photo", topics: "convolution, filters and feature maps, stride and padding, pooling, channels, receptive field, data augmentation, transfer learning, fine-tuning, ResNet", example: "finding a cup in a photo" },
      { n: 15, title: "Sequences: reading in order", topics: "sequences and time steps, RNN and hidden state, LSTM and gates, long-range dependency, encoder and decoder, the bottleneck problem", example: "Billu Bot must read a whole sentence in order" },
      { n: 16, title: "Text to numbers", topics: "tokens and tokenizers, vocabulary, byte-pair encoding, token IDs, embeddings and the embedding table, embedding space, cosine similarity, word2vec", example: "\"Ek masala chai\" becomes numbers" },
      { n: 17, title: "The transformer", topics: "attention and self-attention, query, key and value, attention weights, scaled dot-product, multi-head attention, positional encoding, transformer block, encoder-only and decoder-only, causal mask", example: "a 4-token sentence with real numbers" },
      { n: 18, title: "Training LLMs", topics: "next-token prediction, pretraining, perplexity, scaling laws, distributed training, base model, supervised fine-tuning, RLHF and DPO, alignment, LoRA, quantization, distillation", example: "from the whole internet to a helpful bot" },
      { n: 19, title: "Generation", topics: "autoregressive generation, logits to probabilities, greedy decoding, temperature, top-k and top-p, beam search, stop token, context window, KV cache, latency, hallucination", example: "how Billu Bot picks its next word" },
      { n: 20, title: "LLMs in products", topics: "prompts and system prompts, few-shot, chain-of-thought, RAG, chunking and vector databases, reranking, agents, tool calling, structured output, LLM evaluation, guardrails, prompt injection", example: "Billu Bot answers from the real menu and takes orders" },
      { n: 21, title: "MLOps: shipping Billu Bot", topics: "model serving, batch and real-time inference, latency budget, model registry, experiment tracking, monitoring, data and concept drift, retraining, A/B and shadow tests, feature store, fairness, explainability", example: "Billu Bot goes live for 2,000 customers a day" },
      { n: 22, title: "Interview capstone", topics: "the full map of all 22 chapters, walking through training a model end to end, 30 rapid-fire interview questions, full glossary", example: "the whole chai stall story on one map" }
    ]
  },
  ai: {
    series: "AI and ML",
    list: [
      { n: 1, title: "How AI learns: slope, then gradient descent",
        topics: "slope and derivative, loss function, gradient, gradient descent, learning rate (too small, just right, too big), why training works",
        example: "a ball rolling down a valley, the loss going down step by step" }
    ]
  }
};
