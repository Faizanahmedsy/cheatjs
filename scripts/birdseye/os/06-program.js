BE.chapter({
  n: 6, title: "How a program runs", lines: ["How a", "program runs"],
  topics: [["compile", "link", "load"], ["stack and heap", "memory bugs", "garbage collector"]],
  example: "Running example: a recipe book and a cook",
  blurb: "Compiler and interpreter, linking, the memory of a program, stack and heap, memory bugs and garbage collection.", lesson: "memory-management",
  covers: "preprocessor, compiler, assembler, linker and loader, interpreter and JIT, static and dynamic linking, text, data, heap and stack segments, stack overflow, memory leak, dangling pointer, buffer overflow, reference counting, mark and sweep, generational garbage collection",
  intro: "You write text, and the CPU understands only numbers. Between them there is a chain of tools. Knowing this chain explains many error messages and a lot of interview questions.",
  points: ["Four tools from text to program", "Compiler, interpreter and JIT", "Why a program needs other files", "Where variables live", "Leaks, and who cleans up"],
  scenes: [
    {
      name: "Build", h2: "From text to a program: four tools",
      simple: "You write a recipe in Hindi. One person fixes the short forms, one translates it, one writes it in the kitchen's code, and the last one collects all pages into one book.",
      tech: "For C the chain is: the **preprocessor** handles `#include` and `#define`. The **compiler** checks the code and turns it into **assembly**. The **assembler** makes an **object file** `.o` with machine code, but with holes for things from other files. The **linker** joins object files and libraries, fills the holes and writes the **executable**. So a spelling mistake is a **compile error**, but \"undefined reference to foo\" is a **linker error**: the code for `foo` was not found.",
      say: "Preprocess, compile, assemble, link. The compiler works on one file at a time, and the linker joins the object files and resolves the symbols between them.",
      draw: k => `
        ${['main.c', 'assembly', 'main.o', 'program'].map((s, i) => k.box('f' + i, -460 + i * 245, -230, 185, 120, k.in(-367 + i * 245, -158, s, 's34'), [k.C.lblue, k.C.lamber, k.C.lpurple, k.C.lgreen][i])).join('')}
        ${[0, 1, 2].map(i => k.arrow('a' + i, -268 + i * 245, -170, -222 + i * 245, -170, k.C.ink, 6)).join('')}
        ${['preprocess', 'compile', 'assemble', 'link'].map((s, i) => k.t('n' + i, [-367, -245, 0, 245][i], [-255, -65, -65, -65][i], s, 's30 cd')).join('')}
        ${k.t('q', 122, -260, 'has holes', 's28 ct')}
        ${k.box('l1', 20, 5, 200, 80, k.in(120, 55, 'utils.o', 's32'), k.C.lpurple)}${k.box('l2', 20, 105, 200, 80, k.in(120, 155, 'library', 's32'), k.C.lpurple)}
        ${k.path('p1', 'M225,45 C300,40 330,0 350,-95', k.C.green, 7)}${k.path('p2', 'M225,145 C330,140 372,40 372,-95', k.C.green, 7)}
        ${k.pill('e1', -270, 45, 'typing mistake: compiler', k.C.lterra, 29)}${k.pill('e2', -270, 145, 'missing function: linker', k.C.lterra, 29)}
        ${k.t('e', 0, 275, 'the linker fills the holes', 's38 cg')}`,
      anim: a => { a.pop('f0', 0.4); a.fin('n0', 0.9); a.arr('a0', 1.6, 0.4); a.fin('n1', 1.7); a.pop('f1', 2.1); a.arr('a1', 2.9, 0.4); a.fin('n2', 3); a.pop('f2', 3.4); a.fin('q', 3.9); a.pop('l1 l2', 4.8, 0.2); a.arr('a2', 5.7, 0.4); a.fin('n3', 5.8); a.draw('p1 p2', 6, 0.7); a.pop('f3', 6.7); a.pop('e1', 7.6); a.pop('e2', 8.4); a.fin('e', 9.3); }
    },
    {
      name: "Compile or not", h2: "Compiler, interpreter and JIT",
      simple: "A compiler translates the whole book first, and then you read fast. An interpreter stands next to you and translates each line, every time. A JIT writes down the lines you read often.",
      tech: "A **compiler** makes machine code **before** the program runs: C, C++, Go, Rust. It starts fast and runs fast, but you need a build for each kind of machine. An **interpreter** runs the code step by step, which is slower but easy to move, like the standard Python. Python first makes **bytecode**. A **JIT** (just in time) compiler starts by interpreting, finds the **hot** code, and compiles only that part while the program runs. Java and JavaScript engines such as **V8** do this.",
      say: "Compiled code is translated ahead of time, interpreted code is executed step by step. A JIT mixes both: it interprets first and compiles the hot paths at run time.",
      draw: k => [['compiler', 'C, Go, Rust', 'lblue'], ['interpreter', 'Python', 'lterra'], ['JIT', 'Java, JavaScript', 'lgreen']].map(([n, d, c], i) => {
        const y = -270 + i * 170;
        return k.t('n' + i, -455, y + 45, n, 's36 st') + k.t('d' + i, -455, y + 88, d, 's26 st cd') + [0, 1, 2, 3, 4, 5].map(j => `<g id="s${k.i}_b${i}_${j}" class="pp" opacity="0"><rect class="bx" x="${[[-190, 60, 90, 120, 150, 180], [-190, -88, 14, 116, 218, 320], [-190, -88, 14, 116, 166, 216]][i][j]}" y="${y + 10}" width="${[[235, 26, 26, 26, 26, 26], [94, 94, 94, 94, 94, 94], [94, 94, 94, 42, 42, 42]][i][j]}" height="70" rx="10" fill="${k.C[c]}" stroke="${k.C.ink}" stroke-width="4"/></g>`).join('');
      }).join('') + k.t('l0', -72, -315 + 115, '', 's26') + k.t('t0', -72, -165, 'translate all', 's26 cd') + k.t('t1', 140, -165, 'run', 's26 cd') + k.t('t2', 90, 10, 'every line is translated again', 's26 cd') + k.t('t3', 190, 178, 'hot code is compiled', 's26 cg') + k.t('e', 0, 280, 'JIT: slow at the start, fast after a while', 's36 cg'),
      anim: a => { a.fin('n0 d0', 0.4); a.pop('b0_0', 0.9); a.fin('t0', 1.2); a.pop('b0_1 b0_2 b0_3 b0_4 b0_5', 1.8, 0.08); a.fin('t1', 2.2); a.fin('n1 d1', 3.2); a.pop('b1_0 b1_1 b1_2 b1_3 b1_4 b1_5', 3.6, 0.25); a.fin('t2', 5.2); a.fin('n2 d2', 6.2); a.pop('b2_0 b2_1 b2_2', 6.6, 0.25); a.pop('b2_3 b2_4 b2_5', 7.6, 0.08); a.fill('b2_3 b2_4 b2_5', 7.9, 'green'); a.fin('t3', 8.1); a.fin('e', 9); }
    },
    {
      name: "Linking", h2: "Static or dynamic linking",
      simple: "Your recipe needs a sauce. You can copy the sauce recipe into your own book. Or you write \"see the sauce book on the shelf\", and all cooks share that one book.",
      tech: "**Static** linking copies the library code into the program. The file is bigger, but it needs nothing else, and an update of the library means a new build. **Dynamic** linking keeps the code in a shared file, `.so` on Linux or `.dll` on Windows. The **loader** connects it when the program starts. Many programs share one copy in memory, and a security fix helps all of them at once. The risk is a missing or wrong version, called **dependency hell**. Containers solve part of this by packing the libraries too.",
      say: "Static linking copies the library into the binary. Dynamic linking loads a shared library at run time, which saves memory and makes updates easy, but the right version must be there.",
      draw: k => `
        ${k.t('h1', -240, -300, 'static', 's38')}${k.t('h2', 240, -300, 'dynamic', 's38')}
        ${[0, 1].map(i => k.box('s' + i, -450 + i * 220, -260, 200, 210, k.in(-350 + i * 220, -210, 'app ' + 'AB'[i], 's32'), k.C.lblue) + k.pill('c' + i, -350 + i * 220, -115, 'sauce', k.C.focus, 30)).join('')}
        ${[0, 1].map(i => k.box('d' + i, 50 + i * 210, -260, 180, 90, k.in(140 + i * 210, -203, 'app ' + 'CD'[i], 's32'), k.C.lblue)).join('')}
        ${k.box('l', 125, -110, 230, 80, k.in(240, -60, 'sauce.so', 's34'), k.C.focus)}${k.arrow('a0', 150, -162, 200, -118, k.C.ink, 6)}${k.arrow('a1', 340, -162, 285, -118, k.C.ink, 6)}
        ${['big file', 'needs nothing else'].map((s, i) => k.t('p' + i, -240, 15 + i * 45, s, 's30 ' + ['ct', 'cg'][i])).join('')}${['one copy for all', 'wrong version? it breaks'].map((s, i) => k.t('q' + i, 240, 15 + i * 45, s, 's30 ' + ['cg', 'ct'][i])).join('')}
        ${k.pill('f', 0, 150, 'a bug in the sauce', k.C.lterra, 32)}${k.t('f1', -240, 225, 'build every app again', 's30')}${k.t('f2', 240, 225, 'change one file', 's30')}
        ${k.t('e', 0, 310, 'most systems use shared libraries', 's34 cg')}`,
      anim: a => { a.fin('h1', 0.4); a.pop('s0 s1', 0.7, 0.2); a.pop('c0 c1', 1.5, 0.2); a.fin('p0', 2.4); a.fin('p1', 2.9); a.fin('h2', 3.8); a.pop('d0 d1', 4.1, 0.2); a.pop('l', 4.9); a.arr('a0 a1', 5.3, 0.4); a.fin('q0', 6); a.fin('q1', 6.5); a.pop('f', 7.4); a.flash('c0 c1 l', 7.6, 'terra', 3); a.fin('f1', 8.4); a.fin('f2', 9); a.fin('e', 9.8); }
    },
    {
      name: "In memory", h2: "What a program looks like in memory",
      simple: "The cook gets a table. The recipe lies on one end and cannot be changed. Plates pile up on the other end. In the middle is free space, used when something big arrives.",
      tech: "The **loader** builds the address space. **Text**: the code, read only. **Data**: global variables, and **BSS** for those that start at zero. **Heap**: memory you ask for with `malloc` or `new`. It usually grows up, and it lives until it is freed. **Stack**: one **frame** per function call with its local variables and the return address. It grows down and is cleaned when the function returns. Endless recursion fills it: **stack overflow**. The stack is faster because it only moves a pointer.",
      say: "Code, globals, heap and stack. The stack holds call frames and cleans itself. The heap holds objects that live longer, and someone has to free them.",
      draw: k => `
        ${[['stack', 'lblue', -310, 130], ['heap', 'lgreen', 40, 100], ['data', 'lamber', 150, 65], ['code', 'lpurple', 225, 65]].map(([n, c, y, h], i) => k.box('m' + i, -170, y, 340, h, k.in(0, y + h / 2 + 12, n, 's34'), k.C[c], 8)).join('')}
        ${k.t('fr', 0, -60, 'free space', 's30 cd')}
        ${k.arrow('g1', -120, -170, -120, -105, k.C.blue, 8)}${k.arrow('g2', 120, 30, 120, -35, k.C.green, 8)}
        ${k.t('t0', -330, -260, 'function calls', 's28')}${k.t('t0b', -330, -222, 'cleans itself', 's28 cg')}${k.t('t1', -330, 80, 'new Order()', 's28 m')}${k.t('t1b', -330, 118, 'you must free it', 's28 ct')}${k.t('t2', -330, 192, 'globals', 's28')}${k.t('t3', -330, 267, 'read only', 's28')}
        ${['main()', 'cook()', 'cut()'].map((s, i) => k.pill('f' + i, 330, -280 + i * 62, s, k.C.lblue, 28, true)).join('')}
        ${k.pill('o', 330, 60, 'too many calls:', k.C.lterra, 28)}${k.t('o2', 330, 125, 'stack overflow', 's32 ct')}
        `,
      anim: a => { a.pop('m3', 0.4); a.fin('t3', 0.7); a.pop('m2', 1.2); a.fin('t2', 1.5); a.pop('m1', 2.2); a.fin('t1', 2.5); a.fin('t1b', 2.8); a.arr('g2', 3.2, 0.5); a.pop('m0', 4); a.fin('t0', 4.3); a.arr('g1', 4.7, 0.5); a.fin('fr', 5); a.pop('f0', 5.6); a.pop('f1', 6.1); a.pop('f2', 6.6); a.out('f2', 7.3); a.out('f1', 7.7); a.fin('t0b', 8); a.pop('f1 f2', 8.6, 0.1); a.pop('o', 9); a.fin('o2', 9.4); a.shake('m0', 9.5); }
    },
    {
      name: "Memory bugs", h2: "Four famous memory bugs",
      simple: "You rent a locker and lose the key: nobody can use it. You give a locker back but still open it. You give it back twice. Or your bag is too big and pushes into the next locker.",
      tech: "**Memory leak**: memory that is never freed, so the program grows until it dies. **Dangling pointer** or **use after free**: you use memory that is already given back. **Double free**: you free the same memory twice. **Buffer overflow**: you write past the end of an array and damage what lies next to it. On the stack this can overwrite the **return address**, a classic attack. Tools such as **Valgrind** and **AddressSanitizer** find them. **Rust** stops most of them when it compiles.",
      say: "Leak, use after free, double free and buffer overflow. I find them with AddressSanitizer or Valgrind, and languages with garbage collection or ownership avoid most of them.",
      draw: k => [['leak', 'the key is lost', 'lamber'], ['use after free', 'locker is not yours now', 'lterra'], ['double free', 'given back twice', 'lpurple'], ['buffer overflow', 'too big, breaks the next', 'lblue']].map(([n, d, c], i) => {
        const x = -450 + (i % 2) * 460, y = -300 + (i >> 1) * 265;
        return k.box('b' + i, x, y, 440, 245, k.in(x + 220, y + 48, n, 's34') + k.in(x + 220, y + 222, d, 's26 cd'), k.C[c]) + k.cells('c' + i, i === 3 ? ['A', 'B', 'C', 'C'] : ['', 'mine', ''], i === 3 ? x + 60 : x + 70, y + 85, i === 3 ? 80 : 100, { h: 80, fs: 26, fill: k.C.card });
      }).join('') + k.t('e', 0, 290, 'a garbage collector or Rust avoids most of these', 's34 cg') + k.sym('k0', 'key', -85, -180, 90, 45, ''),
      anim: a => { a.pop('b0', 0.4); a.pop('c0_*', 0.7, 0.08); a.pop('k0', 1.2); a.mv('k0', 1.8, 60, 60, 0.5); a.out('k0', 2.1); a.fill('c0_1', 2.4, 'depth'); a.pop('b1', 3.1); a.pop('c1_*', 3.4, 0.08); a.fill('c1_1', 4, 'lgreen'); a.flash('c1_1', 4.2, 'terra', 3); a.pop('b2', 5.2); a.pop('c2_*', 5.5, 0.08); a.bump('c2_1', 6.1, 1.2); a.bump('c2_1', 6.6, 1.2); a.pop('b3', 7.4); a.pop('c3_*', 7.7, 0.08); a.fill('c3_3', 8.4, 'terra'); a.shake('c3_3', 8.4); a.fin('e', 9.4); }
    },
    {
      name: "Garbage collector", h2: "Garbage collection: who cleans up?",
      simple: "A cleaner walks through the hotel. He follows the corridors from the main door and marks each room that can be reached. Rooms with no way in are empty, so he clears them.",
      tech: "**Reference counting** keeps a number on each object. At zero it is freed at once. It fails when two objects point at each other: a **cycle**. **Mark and sweep** starts from the **roots** (stack, globals), marks everything it can reach, and frees the rest, so cycles are no problem. Most objects die young, so **generational** collectors clean the young area often and the old area rarely. The price is a **pause**, and modern collectors do much of the work at the same time as the program. You can still leak: a list that keeps growing is reachable.",
      say: "Mark and sweep frees everything not reachable from the roots, so cycles are fine. Generational GC cleans young objects often. You still leak if you keep references you do not need.",
      draw: k => {
        const P = { a: [-190, -190], b: [-20, -250], c: [-20, -110], d: [160, -110], x: [230, -270], y: [390, -270] };
        return k.pill('r', -370, -190, 'roots', k.C.focus, 34) + k.arrow('r0', -305, -190, -240, -190) + k.arrow('ab', -150, -208, -64, -238) + k.arrow('ac', -152, -170, -62, -126) + k.arrow('cd', 25, -110, 114, -110) + k.arrow('xy', 272, -282, 348, -282, k.C.ink, 5, 16) + k.arrow('yx', 348, -256, 272, -256, k.C.ink, 5, 16) + Object.keys(P).map(n => k.node('n' + n, P[n][0], P[n][1], n.toUpperCase(), 42, k.C.card, 34)).join('') +
          k.t('cy', 310, -190, 'nobody can reach them', 's28 ct') + k.t('m1', 0, -20, '1. mark what you can reach', 's34 cg') + k.t('m2', 0, 30, '2. sweep the rest', 's34 ct') +
          k.box('yg', -430, 80, 400, 130, k.in(-230, 130, 'young objects', 's34') + k.in(-230, 178, 'cleaned often, very quick', 's27 cd'), k.C.lgreen) + k.box('og', 30, 80, 400, 130, k.in(230, 130, 'old objects', 's34') + k.in(230, 178, 'cleaned rarely', 's27 cd'), k.C.lblue) + k.arrow('mv', -24, 145, 24, 145, k.C.ink, 6, 18) + k.t('e', 0, 290, 'counting alone fails here: X and Y keep each other alive', 's30');
      },
      anim: a => { a.pop('r', 0.4); a.arr('r0', 0.8, 0.3); a.pop('na nb nc nd', 1, 0.12); a.arr('ab ac cd', 1.6, 0.3); a.pop('nx ny', 2.6, 0.1); a.arr('xy yx', 3, 0.3); a.fin('m1', 3.9); a.fill('na', 4.1, 'lgreen'); a.fill('nb nc', 4.6, 'lgreen'); a.fill('nd', 5.1, 'lgreen'); a.fin('cy', 5.6); a.fin('m2', 6.2); a.dim('nx ny xy yx', 6.6, 0.25); a.fin('e', 7.4); a.pop('yg', 8.4); a.arr('mv', 9, 0.3); a.pop('og', 9.2); }
    }
  ],
  qa: [
    ["\"Undefined reference\": which tool says this?", "The linker. The code compiled, but the function was not found in any object file or library."],
    ["Is Java compiled or interpreted?", "Both. javac makes bytecode, and the JVM interprets it and compiles hot code with a JIT."],
    ["Stack or heap for a local number?", "The stack. It is cleaned when the function returns."],
    ["Can a program with garbage collection leak memory?", "Yes. If something still points at an object, for example a cache that only grows, it is never freed."],
    ["Why does reference counting need help?", "Two objects that point at each other never reach zero, so a cycle is never freed."]
  ]
});
