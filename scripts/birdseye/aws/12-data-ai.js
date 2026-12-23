BE.chapter({
  n: 12, title: "Data and AI on AWS", lines: ["Data", "and AI on AWS"],
  topics: [["streams", "data lake", "warehouse"], ["which tool", "ready AI", "Bedrock"]],
  example: "Running example: what 200 shops sold in one year",
  blurb: "Kinesis shards with real numbers, a data lake with S3, Glue and Athena, why Parquet and partitions save money, Redshift, the tools with one word each, eight ready AI services, and Bedrock against SageMaker.", lesson: "kinesis",
  covers: "Kinesis Data Streams and shards, Amazon Data Firehose, Managed Service for Apache Flink, MSK, data lake on S3, AWS Glue catalog and ETL, Athena cost, Parquet and partitions, Lake Formation, Redshift and column storage, EMR, Amazon Quick, Rekognition, Textract, Transcribe, Polly, Translate, Comprehend, Lex, Personalize, Amazon Bedrock and SageMaker AI",
  intro: "The last part of the exam sounds like a list of brand names. It is easier when you follow the data: it arrives, it is stored, somebody asks a question, and a model learns from it.",
  points: ["5,000 clicks per second: how many shards?", "One question for 1 TB or for 0.3 GB", "Rows for the shop, columns for the boss", "Eight AI services, one word each", "Rent a model or train your own"],
  scenes: [
    {
      name: "Streams", h2: "Kinesis: a belt that keeps what passed",
      simple: "In a queue the letter is gone when somebody takes it. On this belt it stays for a day, and three people can look at the same letter. If one of them sleeps, he winds the belt back.",
      tech: "**Kinesis Data Streams** has **shards**. One shard takes **1,000 records** or **1 MB** per second, whichever is reached first, and gives out 2 MB per second. 5,000 clicks of 0.5 KB: by count 5 shards, by size 2.5 MB, so 3. Take the bigger: **5**. The **partition key** chooses the shard, and only **inside** a shard the order is kept. Data stays **24 hours**, up to 365 days, and can be read again. On-demand mode counts the shards for you. **Data Firehose** needs no code: it collects and drops the data into S3, Redshift or OpenSearch. **Apache Flink** calculates while the data flows. **MSK** is Kafka, run by AWS.",
      say: "I size a stream by the larger of records per second over 1,000 and MB per second. Data Streams for custom, replayable, ordered consumers, Firehose for simple delivery to S3 or Redshift.",
      draw: k => `
        ${Array.from({ length: 5 }, (_, i) => k.box('s' + i, -250, -315 + i * 52, 340, 44, '', k.C.lblue, 22) + [0, 1, 2, 3].map(j => k.dot('d' + i + j, -220 + j * 62 + (i % 2) * 26, -293 + i * 52, [k.C.amber, k.C.green, k.C.terra, k.C.purple, k.C.blue][i], 11)).join('')).join('')}
        ${k.t('c', -365, -190, '5,000', 's44')}${k.t('c2', -365, -152, 'clicks a second', 's26 cd')}${k.t('sh', -80, -26, '5 shards', 's34 cg')}
        ${[['live screen', -315], ['fraud check', -225], ['copy to S3', -135]].map(([t, y], i) => k.arrow('a' + i, 100, -210, 192, y + 40, k.C.ink, 4, 14) + k.box('r' + i, 200, y, 260, 78, k.in(330, y + 50, t, 's31'), k.C.lgreen)).join('')}
        ${k.box('m0', -460, 5, 450, 96, k.in(-235, 45, '5,000 records: 5 shards', 's33') + k.in(-235, 83, 'by count', 's26 cd'), k.C.focus)}${k.box('m1', 10, 5, 450, 96, k.in(235, 45, '2.5 MB: 3 shards', 's33') + k.in(235, 83, 'by size', 's26 cd'), k.C.card)}
        ${[['Data Streams', 'read again, in order', 'lblue'], ['Firehose', 'no code, into S3', 'lgreen'], ['Flink', 'calculate on the way', 'lpurple']].map(([n, t, c], i) => k.box('k' + i, -460 + i * 310, 125, 296, 104, k.in(-312 + i * 310, 169, n, 's33') + k.in(-312 + i * 310, 209, t, 's27 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 302, 'the belt keeps a whole day', 's42 cg')}`,
      anim: a => { a.fin('c c2', 0.3); a.pop('s0 s1 s2 s3 s4', 0.8, 0.15); for (let i = 0; i < 5; i++) a.pop([0, 1, 2, 3].map(j => 'd' + i + j).join(' '), 1.6 + i * 0.15, 0.1); a.fin('sh', 2.8); for (let i = 0; i < 3; i++) { a.arr('a' + i, 3.6 + i * 0.6, 0.2); a.pop('r' + i, 3.8 + i * 0.6); } a.pop('m0', 6); a.pop('m1', 6.7); a.pop('k0', 7.8); a.pop('k1', 8.4); a.pop('k2', 9); a.fin('e', 10); }
    },
    {
      name: "Data lake", h2: "One question: 1 TB or 0.3 GB?",
      simple: "All papers of the year lie in one big hall. To find the sales of one day you could read every page. Or somebody sorts them by day, and puts each column into its own folder.",
      tech: "A **data lake** is just files in **S3**. The **Glue** crawler looks at them and writes a table into the **Data Catalog**. **Athena** then asks with normal **SQL**, no server, and you pay per **TB that is read**. So read less. **Partition** by day: the folder `day=2026-12-23` alone, 1 TB / 365 is about **2.8 GB**. **Parquet** stores columns: a question that needs 2 of 20 columns reads about a tenth, **0.28 GB**. Compression helps again. A **Glue ETL** job changes CSV to Parquet. Also avoid thousands of tiny files. **Lake Formation** decides who may see which table, column or row.",
      say: "S3 holds the data, Glue catalogs and converts it, Athena queries it with SQL and bills per TB scanned. Partitioning and Parquet cut the scanned data, and the cost, by orders of magnitude.",
      draw: k => `
        ${[['S3', 'the files', 'lgreen'], ['Glue', 'what is inside', 'lblue'], ['Athena', 'ask with SQL', 'focus']].map(([n, t, c], i) => k.box('b' + i, -460 + i * 320, -315, 280, 100, k.in(-320 + i * 320, -272, n, 's36') + k.in(-320 + i * 320, -234, t, 's27 cd'), k.C[c]) + (i < 2 ? k.arrow('a' + i, -174 + i * 320, -265, -146 + i * 320, -265, k.C.ink, 5, 14) : '')).join('')}
        ${[['read everything', 860, '1 TB', 'lterra', 'ct'], ['only one day', 40, '2.8 GB', 'lamber', ''], ['and only 2 columns', 14, '0.28 GB', 'lgreen', 'cg']].map(([n, w, v, c, t], i) => k.t('n' + i, -330, -163 + i * 98, n, 's28 cd') + k.box('g' + i, -460, -148 + i * 98, w, 50, '', k.C[c], Math.min(8, w / 3)) + k.t('v' + i, i === 0 ? -30 : -460 + w + 100, -112 + i * 98, v, 's36 ns ' + t)).join('')}
        ${k.code('c', -460, 135, ["SELECT sum(price) FROM sales", "WHERE day = '2026-12-23'"], 560, 28)}${k.t('p', 290, 170, 'partition by day', 's31')}${k.t('q', 290, 214, 'store as Parquet', 's31 cg')}
        ${k.t('e', 0, 312, 'you pay for what you read', 's42 cg')}`,
      anim: a => { a.pop('b0', 0.4); a.arr('a0', 0.9, 0.2); a.pop('b1', 1.1); a.arr('a1', 1.6, 0.2); a.pop('b2', 1.8); a.pop('c', 2.8); a.fin('n0', 4); a.pop('g0', 4.2); a.fin('v0', 4.6); a.fin('p', 5.6); a.fin('n1', 5.8); a.pop('g1', 6); a.fin('v1', 6.4); a.fin('q', 7.4); a.fin('n2', 7.6); a.pop('g2', 7.8); a.fin('v2', 8.2); a.fin('e', 9.4); }
    },
    {
      name: "Warehouse", h2: "Rows for the shop, columns for the boss",
      simple: "The seller needs one full bill: who, what, how much. The boss needs only the prices, but of a million bills. If all prices stand together in one line, the boss is done quickly.",
      tech: "The shop database (**OLTP**: Aurora, DynamoDB) writes and reads **single rows**, thousands per second. The boss asks for sums over years (**OLAP**). A big report on the shop database makes the shop slow, so it goes to a **warehouse**: **Redshift**. It stores **columns**, which are read alone and compress well, and it shares the work between many nodes. **Redshift Serverless** needs no cluster. **Spectrum** asks files in S3 directly. **Zero-ETL** brings the data from Aurora without a pipeline of your own. Athena or Redshift? A question **now and then** over files: Athena. **Many** people, complex joins, all day: Redshift.",
      say: "OLTP systems are row based for single records, warehouses are columnar for aggregates. I keep analytics off the production database: Athena for ad hoc queries on S3, Redshift for heavy, frequent BI.",
      draw: k => {
        const D = [['17', 'asha', '40'], ['18', 'meena', '95'], ['19', 'ravi', '20']];
        const cell = (id, x, y, t, c) => k.box(id, x, y, 104, 56, k.in(x + 52, y + 38, t, 's28'), k.C[c], 5);
        return `
        ${k.t('h0', -250, -282, 'the shop: one full row', 's32')}${D.map((r, i) => r.map((t, j) => cell('a' + i + j, -412 + j * 108, -250 + i * 62, t, i === 1 ? 'focus' : 'card')).join('')).join('')}
        ${k.t('h1', 250, -282, 'the boss: one column', 's32')}${D.map((r, i) => r.map((t, j) => cell('b' + i + j, 80 + j * 122, -250 + i * 62, t, j === 2 ? 'focus' : 'card')).join('')).join('')}
        ${k.t('r0', -250, -22, 'Aurora, DynamoDB', 's34 cg')}${k.t('r1', 250, -22, 'Redshift: 155', 's34 cg')}
        ${k.box('x', -460, 10, 920, 76, k.in(0, 59, 'a big report on the shop database makes the shop slow', 's32'), k.C.lterra, 14)}
        ${[['now and then', 'Athena over S3', 'lgreen'], ['all day, many people', 'Redshift', 'lpurple']].map(([q, s, c], i) => k.box('k' + i, -460 + i * 470, 110, 450, 112, k.in(-235 + i * 470, 156, s, 's35') + k.in(-235 + i * 470, 200, q, 's28 cd'), k.C[c])).join('')}
        ${k.t('e', 0, 300, 'do not ask the seller to count the year', 's38 cg')}`;
      },
      anim: a => { a.fin('h0', 0.3); for (let i = 0; i < 3; i++) a.pop(['a' + i + 0, 'a' + i + 1, 'a' + i + 2].join(' '), 0.7 + i * 0.3, 0.08); a.fin('r0', 2); a.fin('h1', 3); for (let i = 0; i < 3; i++) a.pop(['b' + i + 0, 'b' + i + 1, 'b' + i + 2].join(' '), 3.4 + i * 0.3, 0.08); a.bump('b02', 4.8); a.bump('b12', 5.1); a.bump('b22', 5.4); a.fin('r1', 5.9); a.pop('x', 7); a.pop('k0', 8); a.pop('k1', 8.7); a.fin('e', 9.7); }
    },
    {
      name: "Which tool", h2: "Eight data tools, one word each",
      simple: "In the exam the question describes a job, and the four answers are brand names. So learn the job, not the brand.",
      tech: "**Glue**: clean and change data, and the list of all tables. **Athena**: SQL on files. **EMR**: big **Spark** or Hadoop jobs with your own settings. **MSK**: **Kafka** without running it yourself. **Lake Formation**: **rights** on tables, columns and rows. **OpenSearch**: search in text and logs. **Amazon Quick** (before: QuickSight): **charts** for people without SQL. **DataSync**: move **files** from the office to S3 or EFS. Typical traps: \"existing Kafka code\" is MSK, not Kinesis. \"Existing Spark jobs with full control\" is EMR. \"No servers, only from time to time\" is Glue or Athena.",
      say: "Glue for ETL and the catalog, EMR for Spark with full control, MSK for Kafka, Lake Formation for fine-grained access, OpenSearch for search, Quick for dashboards.",
      draw: k => [['Glue', 'clean and list', 'lblue'], ['Athena', 'SQL on files', 'focus'], ['EMR', 'big Spark jobs', 'lterra'], ['MSK', 'Kafka', 'lpurple'], ['Lake Formation', 'who may see what', 'lgreen'], ['OpenSearch', 'search texts, logs', 'lamber'], ['Amazon Quick', 'charts for all', 'lgreen'], ['DataSync', 'bring files in', 'lblue']].map(([n, d, c], i) => { const x = -460 + (i % 2) * 470, y = -315 + (i >> 1) * 128; return k.box('s' + i, x, y, 450, 112, k.in(x + 225, y + 48, n, 's36') + k.in(x + 225, y + 90, d, 's29 cd'), k.C[c]); }).join('') + k.t('e', 0, 262, 'learn the job, not the brand', 's40 cg'),
      anim: a => { for (let i = 0; i < 8; i++) a.pop('s' + i, 0.4 + i * 0.95); a.fin('e', 8.8); }
    },
    {
      name: "Ready AI", h2: "AI that is already trained",
      simple: "You do not raise a cow to drink one cup of milk. For the common jobs there is a ready service: send it a picture, a sound or a text, and it answers.",
      tech: "**Rekognition**: what is on a **picture** or video, faces, forbidden content. **Textract**: reads **forms** and tables from a scan, not only letters. **Transcribe**: **speech to text**. **Polly**: **text to speech**. **Translate**: languages. **Comprehend**: mood, names and personal data in a **text**. **Lex**: a **chat bot** with steps, for voice too. **Personalize**: \"you may also like\". You call an API, pay per use, and need no data scientist. They fit together: a call center uses Transcribe for the text, Comprehend for the mood, and Translate for the boss in another country. If the question says \"**least effort**\", take a ready one.",
      say: "For standard tasks I use managed AI services by API: Transcribe for speech, Comprehend for sentiment, Textract for documents, Rekognition for images. No model to train or host.",
      draw: k => `
        ${[['Rekognition', 'pictures', 'lblue'], ['Textract', 'forms in a scan', 'lblue'], ['Transcribe', 'speech to text', 'lgreen'], ['Polly', 'text to speech', 'lgreen'], ['Comprehend', 'mood of a text', 'lamber'], ['Translate', 'languages', 'lamber'], ['Lex', 'chat bot', 'lpurple'], ['Personalize', 'you may also like', 'lpurple']].map(([n, d, c], i) => { const x = -460 + (i % 2) * 470, y = -315 + (i >> 1) * 104; return k.box('s' + i, x, y, 450, 92, k.in(x + 225, y + 41, n, 's34') + k.in(x + 225, y + 76, d, 's27 cd'), k.C[c]); }).join('')}
        ${k.sym('p', 'phone', -430, 190, 50, 80, '')}${[['Transcribe', -385], ['Comprehend', -115], ['angry', 180]].map(([t, x], i) => k.arrow('a' + i, x, 190, x + 40, 190, k.C.ink, 5, 14) + k.box('f' + i, x + 48, 155, i === 2 ? 225 : 212, 70, k.in(x + 48 + (i === 2 ? 112 : 106), 201, t, 's30' + (i === 2 ? ' ct' : '')), i === 2 ? k.C.lterra : k.C.card)).join('')}
        ${k.t('e', 0, 302, 'least effort? take the ready one', 's40 cg')}`,
      anim: a => { for (let i = 0; i < 8; i++) a.pop('s' + i, 0.4 + i * 0.7); a.pop('p', 6.6); for (let i = 0; i < 3; i++) { a.arr('a' + i, 7 + i * 0.6, 0.2); a.pop('f' + i, 7.2 + i * 0.6); } a.fin('e', 9.6); }
    },
    {
      name: "Bedrock", h2: "Bedrock or SageMaker: rent or train?",
      simple: "For a wedding you can hire a famous cook for one evening. You tell him your wishes and give him your recipes to read. Or you run a cooking school for years and train your own.",
      tech: "**Bedrock** gives you large models from several companies through **one API**, no servers, pay per token. **Knowledge Bases** let the model read your documents (**RAG**), **Guardrails** block forbidden topics and personal data, **AgentCore** runs agents with tools. Your prompts are not used to train the models. **SageMaker AI** is the workshop: prepare data, **train**, tune, host and watch **your own** model, for example a forecast from your sales. Order of steps: first a good **prompt**, then **RAG**, then **fine-tuning**, and only at the end your own model. Each step costs more money and time than the one before.",
      say: "Bedrock when a foundation model by API is enough, with Knowledge Bases for RAG and Guardrails for safety. SageMaker AI when I need to train and host my own model. I go prompt, RAG, fine-tune, custom.",
      draw: k => `
        ${k.box('b', -460, -315, 450, 250, k.in(-235, -268, 'Bedrock', 's40') + k.in(-235, -228, 'rent a model', 's29 cd'), k.C.lgreen)}${[['Knowledge Bases', 'your papers'], ['Guardrails', 'not allowed'], ['AgentCore', 'uses tools']].map(([n, d], i) => k.t('b' + i, -332, -180 + i * 44, n, 's26 ns') + k.t('c' + i, -105, -180 + i * 44, d, 's26 ns cd')).join('')}
        ${k.box('s', 10, -315, 450, 250, k.in(235, -268, 'SageMaker AI', 's40') + k.in(235, -228, 'train your own', 's29 cd'), k.C.lpurple)}${[['data', 80], ['train', 185], ['tune', 290], ['host', 395]].map(([t, x], i) => k.box('t' + i, x - 46, -185, 92, 66, k.in(x, -142, t, 's27'), k.C.card, 8)).join('')}
        ${[['prompt', 90, 'lgreen'], ['RAG', 140, 'lblue'], ['fine-tuning', 195, 'lamber'], ['own model', 250, 'lterra']].map(([n, h, c], i) => k.box('l' + i, -460 + i * 233, 220 - h, 221, h, k.in(-350 + i * 233, 220 - h + 52, n, 's33'), k.C[c])).join('')}
        ${k.t('q', -290, 20, 'try this first', 's30 cg')}${k.arrow('qa', -330, 36, -350, 116, k.C.green)}
        ${k.t('e', 0, 300, 'climb only as high as you must', 's42 cg')}`,
      anim: a => { a.pop('b', 0.4); for (let i = 0; i < 3; i++) a.fin('b' + i + ' c' + i, 0.9 + i * 0.6); a.pop('s', 3.2); a.pop('t0 t1 t2 t3', 3.7, 0.25); for (let i = 0; i < 4; i++) a.pop('l' + i, 5.6 + i * 0.7); a.fin('q', 8.6); a.arr('qa', 8.8, 0.3); a.fin('e', 9.8); }
    }
  ],
  qa: [
    ["5,000 records per second of 0.5 KB. How many shards?", "5. By count 5, by size 3, take the bigger."],
    ["Data Streams or Firehose for a simple copy into S3?", "Firehose. It needs no code."],
    ["How do you make Athena cheaper?", "Read less: partitions, Parquet, compression."],
    ["Existing Spark jobs with full control?", "EMR. Without servers and settings: Glue."],
    ["Speech of customers to a mood, with least effort?", "Transcribe, then Comprehend."]
  ]
});
