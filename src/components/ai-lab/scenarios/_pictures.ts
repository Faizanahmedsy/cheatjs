import { pic, type Pictures } from "./_pic";

/**
 * Picture overrides: topic id -> step id -> picture. A step listed here shows the picture
 * instead of its table or cards. Node: "id|emoji|label|small|tone|tag" (id* glows). Link: "a>b|label".
 */
export const PICTURES: Pictures = {
  "what-is-ai": {
    rules: pic("p|👩‍💻|A person;r|📜|Rules she wrote|if win-word then spam|a;m|📧|New email|b;o|🚫|Spam!|r", "p>r|writes;r>o|checks;m>o", "A normal program only follows the rules a person wrote."),
    "learn-rules": pic("e|📚|1000 examples|spam and not spam|b;ai*|🤖|The AI|looks for patterns|v;r|🧩|Rules it found|on its own|g;n|📧|New email|a", "e>ai|study;ai>r|finds;r>n|checks", "AI finds the rules itself from examples."),
    why: pic("h|✍️|Hand-made rules|too many to write|r|slow;a*|🤖|AI from examples|learns them|g|easy", "", "Some jobs have too many rules to write by hand."),
    circles: pic("ai|🌍|AI|machines acting smart|b;ml|📈|Machine learning|learns from data|c;dl|🧠|Deep learning|big neural nets|v;gen*|✨|Generative AI|makes new things|g", "ai>ml;ml>dl;dl>gen", "Each one lives inside the one before."),
    limits: pic("g|✅|Good at|patterns, speed, scale|g;b|⚠️|Bad at|new situations, truth|r;h|🧑|You|check the important stuff|a", "g>h;b>h", "AI is a strong helper, not a boss."),
    everyday: pic("p|📱|Phone|face unlock, keyboard|b;m|🎬|Videos|what to watch next|v;n|🗺️|Maps|fastest route|g;c|💬|Chatbots|answers you|a", "", "You already use AI every day."),
  },
  "data-fuel": {
    what: pic("t|📝|Text|emails, chats|b;i|🖼️|Pictures|photos|c;s|🔊|Sound|voice|a;n|🔢|Numbers|sales, prices|g", "", "Anything you can record can be data."),
    row: pic("h|🏠|One house|one row|b;f|📐|Size, rooms, area|clues|c;p*|💰|Price|the answer|g", "h>f|has;f>p|and its", "One example is one row of clues plus one answer."),
    "features-label": pic("f|🔍|Features|the clues|c;ai*|🤖|The AI|learns the link|v;l|🏷️|Label|the answer|g", "f>ai|input;l>ai|answer key"),
    split: pic("a|📦|All data|100 rows|b;tr*|📘|Training 80|the AI learns here|g;te|🔒|Test 20|hidden until the end|r", "a>tr|80%;a>te|20%", "Never let the AI see the test before the exam."),
  },
  "numbers-everywhere": {
    why: pic("x|🖼️|Picture|b;w|💬|Words|c;n*|🔢|Numbers|only this works|g;ai|🤖|AI|v", "x>n;w>n;n>ai", "Computers only understand numbers."),
    colour: pic("c|🎨|A colour|orange|a;r|🔴|Red 255|r;g|🟢|Green 140|g;b|🔵|Blue 0|b", "c>r;c>g;c>b", "Every colour is 3 numbers: red, green, blue."),
    all: pic("p|🖼️|Pixels|numbers for brightness|b;t|💬|Words|an ID per word|c;s|🔊|Sound|numbers per moment|a;e*|🔢|Everything|a list of numbers|g", "p>e;t>e;s>e", "Same trick for everything."),
  },
  "how-ai-learns": {
    mistakes: pic("g|🎯|Guess|b;c*|❌|Check|which were wrong|r;a|🎛️|Adjust dials|a", "g>c;c>a;a>g|repeat", "Wrong guesses tell the AI how to change."),
    use: pic("l|🏋️|Training done|dials locked|g;n|🆕|New input|b;ai*|🤖|Trained AI|v;o|✅|Answer|g", "l>ai;n>ai;ai>o", "Now it only answers, it no longer learns."),
  },
  "kinds-of-ai": {
    "three-ways": pic("s*|🏷️|Supervised|answer key|b;u|🧩|Unsupervised|find groups|c;r|🎮|Reinforcement|rewards|a", "", "Three ways a machine can learn."),
    supervised: pic("e|🐱|Photos with names|cat, dog|b;ai*|🤖|AI|v;n|🆕|New photo|a;o|🐶|It says dog|g", "e>ai|learn;n>ai;ai>o"),
    "two-jobs": pic("c*|🏷️|Classify|pick a box|b|spam?;r*|📈|Regress|predict a number|g|price?", "", "Either choose a label or predict a number."),
    reinforcement: pic("ag*|🤖|Agent|tries moves|v;en|🎮|Game|b;rw|⭐|Reward|good or bad|a", "ag>en|acts;en>rw|scores;rw>ag|learns", "Learn by trying and getting rewards."),
    generative: pic("p|⌨️|Your prompt|b;ai*|🤖|Generative AI|v;t|✍️|Text|g;i|🎨|Images|a", "p>ai;ai>t;ai>i", "It creates something new."),
    roadmap: pic("a|🌱|Start here|basics|g;b|🧠|Neural nets|b;c|🔤|Transformers|v;d*|🚀|LLMs and RAG|a", "a>b;b>c;c>d", "Your path through this lab."),
  },
  "neural-net-idea": {
    decision: pic("w|🌦️|Weather|b;f|👥|Friends|c;d*|🎬|Go to movie?|decide|a;y|✅|Yes|g", "w>d;f>d;d>y", "You weigh clues to decide. A neuron does the same."),
    input: pic("i1|🌦️|Input|a number|b;n*|⚙️|Neuron|v", "i1>n", "An input is just a number going in."),
    vote: pic("i|🔢|Input 3|b;w|🎚️|Weight 2|how much it matters|a;v*|🗳️|Vote 6|g", "i>v|x;w>v", "Input times weight is one vote."),
    threshold: pic("s|🗳️|Total votes|b;t*|📏|Line at 5|a;y|✅|Above: yes|g;n|❌|Below: no|r", "s>t;t>y;t>n"),
    soft: pic("s|🗳️|Total score|b;a*|🎚️|Activation|soft squeeze|v;o|📊|0 to 1|g", "s>a;a>o", "A soft score instead of a hard yes or no."),
  },
  "how-chatgpt-works": {
    reading: pic("w|🌐|Web|b;bk|📚|Books|c;cd|💻|Code|a;m*|🤖|The model|learns patterns|v", "w>m;bk>m;cd>m", "It read a huge amount of text."),
    taught: pic("m|🤖|Raw model|predicts text|v;h*|🧑‍🏫|Human feedback|rates answers|a;c|💬|Helpful chatbot|g", "m>h|taught;h>c", "People teach it to be helpful and safe."),
    "use-well": pic("c|🧭|Clear question|b;ctx|📎|Give context|c;chk*|🔍|Check the answer|a;ok|✅|Good result|g", "c>ctx;ctx>chk;chk>ok"),
  },
  "dial-to-formula": {
    task: pic("s|📐|House size|b;m*|🧮|Guess price|v;p|💰|Price|g", "s>m;m>p", "Guess a price from size."),
    b: pic("a|🎚️|Dial a|slope|b;b*|🎚️|Dial b|starting point|a;p|📈|Line moves|g", "a>p;b>p", "A second dial lifts the whole line."),
    miss: pic("g|🎯|Guess|b;r|💰|Real price|g;e*|📏|Miss gap|error|r", "g>e;r>e", "Bigger gap means a worse guess."),
    gradient: pic("e|⛰️|Error hill|r;s*|🧭|Slope|which way is down|a;d|⬇️|Turn dial downhill|g", "e>s;s>d", "Gradient tells which way is downhill."),
  },
  "classic-ml": {
    ensembles: pic("t1|🌳|Tree 1|b;t2|🌳|Tree 2|c;t3|🌳|Tree 3|a;v*|🗳️|Vote|many beat one|g", "t1>v;t2>v;t3>v"),
    features: pic("r|🗂️|Raw data|b;f*|🛠️|Good features|biggest win|g;m|🤖|Model|v;re|⚖️|Regularise|keeps it simple|a", "r>f;f>m;re>m"),
  },
  "model-metrics": {
    matrix: pic("tp|✅|True positive|caught|g;fp|🚨|False positive|false alarm|a;fn|😬|False negative|missed|r;tn|👍|True negative|rightly ignored|b", "", "Every prediction lands in one of four boxes.", 2),
    regression: pic("p|🎯|Predicted|b;a|💰|Actual|g;e*|📏|Average miss|MAE, RMSE|a", "p>e;a>e", "For numbers, measure the size of the miss."),
  },
  "training-deep-nets": {
    norm: pic("w|🌊|Wild numbers|r;n*|🧼|Normalise|squash to a range|c;s|🙂|Steady layer|g", "w>n;n>s"),
    regularise: pic("n|🧠|Network|v;d*|🎲|Drop random neurons|a;g|💪|Learns the idea|not the answers|g", "n>d;d>g"),
    speed: pic("a|🐢|Slow training|r;m*|⚡|Mixed precision|smaller numbers|a;f|🚀|Faster|g", "a>m;m>f"),
  },
  "attention-plain": {
    context: pic("w|🏦|bank|word|b;l|🌊|river|neighbour|c;m*|💬|Meaning: riverside|g", "w>m;l>m|context", "A word needs its neighbours to be understood."),
    share: pic("s|🔢|Scores|b;sm*|🥧|Softmax|turn into shares|a;r|📊|Shares add to 100%|g", "s>sm;sm>r"),
    mix: pic("v1|🏦|bank 70%|b;v2|🌊|river 30%|c;o*|🍹|Mixed meaning|g", "v1>o;v2>o"),
    "all-at-once": pic("a|🔤|Word 1|b;b|🔤|Word 2|c;c|🔤|Word 3|a;d*|⚡|All at the same time|g", "a>d;b>d;c>d"),
    heads: pic("h1|🖍️|Head 1|grammar|b;h2|🖍️|Head 2|meaning|c;h3|🖍️|Head 3|position|a;j*|🧩|Combine|v", "h1>j;h2>j;h3>j"),
  },
  architectures: {
    pool: pic("i|🖼️|Image|b;p*|🔽|Pool|shrink, keep the best|a;f|🔺|Feature pyramid|g", "i>p;p>f"),
    "why-tf": pic("r|🐌|Old: one word at a time|r;t*|⚡|Transformer: all words at once|g", "r>t|replaced by"),
    "three-shapes": pic("e|📖|Encoder|understands|b;d|✍️|Decoder|writes|g;ed*|🔁|Both|translate|v", "e>ed;d>ed"),
  },
  transformers: { why: pic("a|🐌|Reading in order|r;b*|⚡|Read every word at once|g", "a>b|replaced by") },
  "llm-building": {
    reasoning: pic("q|❓|Question|b;t*|🤔|Think first|hidden steps|a;a|✅|Better answer|g", "q>t;t>a"),
    moe: pic("r*|🚦|Router|picks 2 experts|a;e1|🧑‍🔬|Expert 1|b;e2|🧑‍🏫|Expert 2|c;e3|🧑‍🎨|Expert 3 asleep|s", "r>e1;r>e2", "Big brain, small bill: only some experts work."),
  },
  "llm-inference": {
    run: pic("c|☁️|Cloud API|easy|b;l*|💻|Your machine|private|g;e|📱|On a phone|tiny|a", ""),
    optimise: pic("q|🗜️|Quantise|smaller numbers|a;k*|🗃️|Cache|reuse work|c;b|📦|Batch|many users at once|g", ""),
  },
  prompting: {
    fewshot: pic("e|📋|2 examples|b;p*|✍️|Your prompt|a;o|✅|Same style answer|g", "e>p;p>o", "Show, do not just tell."),
    schema: pic("p|✍️|Prompt|b;s*|🧱|JSON shape|forced|a;o|✅|Valid JSON|g", "p>s;s>o"),
  },
  embeddings: {
    "keyword-wins": pic("q|🔑|Exact word: error 404|a;k*|🔎|Keyword search|wins|g", "q>k"),
    "meaning-wins": pic("q|💭|Different words, same idea|b;m*|🧭|Meaning search|wins|g", "q>m"),
    chunking: pic("d|📄|Long document|b;c*|✂️|Cut in pieces|c;p|🧩|Small chunks|g", "d>c;c>p"),
    search: pic("q|❓|Question|b;e*|🔢|Turn into numbers|v;s|🏆|Closest chunks|g", "q>e;e>s|compare"),
  },
  rag: {
    problem: pic("u|🙋|You|b;m*|🤖|The model|never read your PDF|r;a|🤷|Guesses|r", "u>m|asks;m>a"),
    load: pic("p|📄|Your PDF|b;l*|📥|Load|keep page numbers|c;t|📃|Text with pages|g", "p>l;l>t"),
    chunk: pic("t|📃|Text|b;s*|✂️|Cut|small cards|a;c|🗂️|Cards|g", "t>s;s>c"),
    embed: pic("c|🗂️|Cards|b;e*|🔢|Make numbers|v;s|🏛️|Shelf (vector DB)|g", "c>e;e>s|store"),
    ask: pic("q|❓|Question|b;e*|🔢|Make numbers|v", "q>e", "The question becomes numbers too."),
    retrieve: pic("q|🔢|Question numbers|b;l*|🧑‍💼|Librarian|compares|a;t|🏆|Best 3 cards|g", "q>l;l>t"),
    augment: pic("c|🗂️|3 cards|g;q|❓|Question|b;pr*|📝|One prompt|a", "c>pr;q>pr"),
    generate: pic("pr|📝|Prompt|b;m*|🤖|Model|v;a|💬|Answer [1] [2]|with citations|g", "pr>m;m>a"),
    "not-found": pic("q|❓|Question|b;l*|🧑‍💼|Librarian|finds nothing|a;a|🙅|I do not know|honest|g", "q>l;l>a"),
  },
  "advanced-rag": {
    rewrite: pic("q|😕|Messy question|r;r*|🪄|Rewrite|clear and full|a;g|😀|Good search|g", "q>r;r>g"),
    hyde: pic("q|❓|Question|b;h*|🎭|Fake answer|search with it|a;s|🔎|Better matches|g", "q>h;h>s"),
    hybrid: pic("k|🔑|Keyword search|b;m|🧭|Meaning search|c;j*|🤝|Two lists|g", "k>j;m>j"),
    filter: pic("a|🗄️|All pages|b;f*|🧹|Drop stale pages|a;g|📗|Fresh only|g", "a>f;f>g"),
    fuse: pic("l1|📋|List 1|b;l2|📋|List 2|c;f*|🧮|RRF merge|a;o|🏆|One list|g", "l1>f;l2>f;f>o"),
    rerank: pic("c|📋|20 candidates|b;r*|🧐|Careful reader|a;t|🏆|Best 5|g", "c>r;r>t"),
    assemble: pic("c|🗂️|Best chunks|b;a*|🧰|Pack tidy|short context|a;p|📝|Prompt|g", "c>a;a>p"),
    generate: pic("p|📝|Prompt|b;m*|🤖|Model|v;c|✔️|Check each claim|a;a|💬|Cited answer|g", "p>m;m>c;c>a"),
  },
  "fine-tuning": {
    why: pic("b|🤖|Base model|plain voice|b;f*|🎨|Fine-tuned|your style|g", "b>f|trained on examples"),
    choose: pic("p|✍️|Prompt|try first|b;r|📚|RAG|add facts|c;f*|🎓|Fine-tune|change behaviour|v", "p>r|not enough;r>f|not enough"),
    data: pic("e|📋|Good examples|few and clean|g;m*|🤖|Model|v", "e>m"),
    qlora: pic("b|🧊|Frozen base|4 bit|c;l*|🧩|Small adapter|trains|a;m|🤖|Tuned model|g", "b>m;l>m"),
    dpo: pic("a|👍|This answer|g;b|👎|Not that one|r;m*|🤖|Model|v", "a>m|prefer;b>m|avoid"),
    ship: pic("t|🧪|Test|b;s*|📦|Serve base + adapter|a;u|🚀|Live|g", "t>s;s>u"),
  },
  "agents-mcp": {
    schema: pic("m|🤖|Model|describes the call|v;t*|🧰|Tool|your code runs it|a", "m>t|asks;t>m|result", "The model only asks. Your code runs the tool."),
    observe: pic("t|🧰|Tool result|a;m*|🤖|Model reads|v;n|🔁|Next move|g", "t>m;m>n"),
    stop: pic("m|🤖|Model|v;a*|✅|Final answer|g;s|🛑|Loop stops|r", "m>a;a>s"),
    workflow: pic("w*|🛤️|Workflow|fixed path|b;a*|🧭|Agent|chooses path|v", "", "A workflow follows a fixed path. An agent picks its own."),
    mcp: pic("a|🤖|AI app|b;p*|🔌|MCP plug|one standard|a;t|🧰|Your tools|g", "a>p;p>t"),
  },
  "evals-guardrails": {
    vibes: pic("t|😎|It looked fine|r;m*|📊|Measure it|g", "t>m|replace with"),
    golden: pic("g*|🏅|Golden set|questions with right answers|a;m|🤖|Model|v;s|📊|Score|g", "g>m;m>s"),
    input: pic("u|🙋|User input|b;g*|🛡️|Guardrail|check|a;m|🤖|Model|v", "u>g;g>m"),
    ci: pic("c|🧾|Change|b;g*|🚧|Eval gate|a;l|🚀|Live + watch|g", "c>g;g>l"),
  },
  mlops: {
    gap: pic("n|📓|Notebook|10 percent|b;p*|🏭|Production|90 percent|a", "n>p"),
    features: pic("t|🏋️|Training|b;f*|🏪|Shared features|same code|g;s|🌐|Serving|c", "f>t;f>s"),
    registry: pic("m|🤖|Model v3|b;r*|📚|Registry|versions|a;d|🚀|Deploy|g", "m>r;r>d"),
    serve: pic("o|⚡|Online|fast|b;b*|📦|Batch|bulk|c;l|⏱️|Latency budget|a", ""),
    psi: pic("i*|📥|Watch inputs|a;d|📉|Drift found early|r;m|🔁|Retrain|g", "i>d;d>m"),
  },
  "ml-system-design": {
    metrics: pic("b|💼|Business goal|b;m*|📏|Metrics|a;o|🎯|Offline + online|g", "b>m;m>o"),
    data: pic("d|🗂️|Data|b;l*|🏷️|Labels|a;f|🛠️|Features|g", "d>l;l>f"),
    serving: pic("r|🙋|Request|b;m*|🤖|Model|v;a|⏱️|Under 100 ms|g", "r>m;m>a"),
    evaluate: pic("o|🧪|Offline test|b;ab*|⚖️|A/B test|a;l|🚀|Launch|g", "o>ab;ab>l"),
    risks: pic("c|🥶|Cold start|b;f*|🔁|Feedback loop|a;fa|⚖️|Fairness|r", ""),
  },
};
