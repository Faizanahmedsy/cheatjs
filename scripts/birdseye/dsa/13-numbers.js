BE.chapter({
  n: 13, title: "Bits, numbers and chance", lines: ["Bits, numbers", "and chance"],
  topics: [["subsets with bits", "count the ones", "GCD"], ["primes", "fast power", "fair shuffle"]],
  example: "Running example: party guests, tiles and a deck of cards",
  blurb: "All subsets with a counter, counting ones, the greatest common divisor, primes with a sieve, fast powers with modulo, and a fair shuffle.", lesson: "bits-and-math",
  covers: "bitmask subsets, counting set bits, Brian Kernighan's trick, single number with XOR, greatest common divisor with Euclid, least common multiple, sieve of Eratosthenes, primality test, fast exponentiation, modular arithmetic and 1e9+7, Fisher-Yates shuffle, reservoir sampling",
  intro: "Not every question is about arrays and trees. Some are about numbers, and there one small idea replaces a loop of a billion steps.",
  points: ["All groups of friends, with a counter", "A rule that is 2,300 years old", "All primes up to a million in a blink", "3 to the power of a billion in 30 steps", "Why the simple shuffle is unfair"],
  scenes: [
    {
      name: "All subsets", h2: "All subsets with a counter",
      simple: "Three friends, each comes or does not come. That is 000, 001, 010 and so on up to 111. Just count from 0 to 7, and each number is one party.",
      tech: "`n` things have **2ⁿ** subsets. The number `mask` from 0 to 2ⁿ - 1 says who is in: bit `i` is on. Test with `mask & (1 << i)`. O(n · 2ⁿ). It works up to about **n = 20** (a million masks). Backtracking gives the same result and is easier to change, for example when the numbers repeat. **Bitmask DP** uses the mask as the state: \"which cities have I visited?\" The travelling salesman with `dp[mask][last]` needs O(n² · 2ⁿ) instead of n!. See `n <= 20` in the question? That is a hint for bitmasks.",
      say: "Each subset maps to an n-bit number, so I iterate masks from zero to two to the n minus one. It is feasible up to about twenty elements, and the mask can also be a DP state.",
      draw: k => `
        ${['Asha', 'Ravi', 'Sana'].map((n, i) => k.sym('u' + i, 'user', -390 + i * 140, -265, 62, 74, n, 's28')).join('')}
        ${Array.from({ length: 8 }, (_, m) => { const x = 40 + (m % 2) * 215, y = -315 + (m >> 1) * 78; return k.box('m' + m, x, y, 205, 66, k.in(x + 50, y + 44, m.toString(2).padStart(3, '0'), 's30 m ca') + k.in(x + 140, y + 43, ['nobody', 'S', 'R', 'R S', 'A', 'A S', 'A R', 'A R S'][m], m ? 's28' : 's24 cd'), k.C.lblue, 10); }).join('')}
        ${k.t('t', -250, -110, '3 friends: 8 parties', 's34')}${k.t('t2', -250, -60, 'n friends: 2 to the n', 's30 cd')}
        ${k.code('c', -460, 20, ['for (let mask = 0; mask < 1 << n; mask++)', '  if (mask & (1 << i))   // friend i is in'], 800, 29)}
        ${k.box('h', -460, 155, 920, 84, k.in(0, 209, 'n is at most 20? think of bitmasks', 's34'), k.C.focus)}${k.t('e', 0, 305, 'counting is choosing', 's40 cg')}`,
      anim: a => { a.pop('u0 u1 u2', 0.4, 0.12); for (let m = 0; m < 8; m++) a.pop('m' + m, 1.4 + m * 0.5); a.fin('t', 5.8); a.fin('t2', 6.4); a.pop('c', 7.2); a.hl('c', 1, 8, 29); a.pop('h', 8.8); a.fin('e', 9.7); }
    },
    {
      name: "Count the ones", h2: "Counting ones, and the lonely number",
      simple: "Take one lamp out at a time and count how often you must do it. You do not look at the dark ones at all.",
      tech: "`x & (x - 1)` removes the **lowest one**. Repeat until zero: as many steps as there are ones (**Kernighan**). For all numbers up to n: `ones[i] = ones[i >> 1] + (i & 1)`: O(n) DP. **XOR**: `a ^ a = 0` and `a ^ 0 = a`, so XOR over an array where each number comes twice leaves the **lonely** one: O(n), O(1) memory. Missing number from 0 to n: XOR all numbers and all indexes. If all others come **three** times: count each bit and take modulo 3. In JavaScript bit operators work with **32-bit** signed integers, so big numbers need `BigInt`.",
      say: "x AND x minus one clears the lowest set bit, so the loop runs once per one. XOR cancels pairs, which finds the single number in O(n) time and constant space.",
      draw: k => `
        ${[['1 0 1 1 0 0', '44'], ['1 0 1 0 0 0', '40'], ['1 0 0 0 0 0', '32'], ['0 0 0 0 0 0', '0']].map(([b, n], i) => k.box('r' + i, -460, -315 + i * 84, 420, 70, k.in(-290, -269 + i * 84, b, 's34 m') + k.in(-90, -269 + i * 84, n, 's28 m cd'), i === 3 ? k.C.lgreen : k.C.lblue, 10)).join('')}
        ${[0, 1, 2].map(i => k.t('a' + i, 100, -228 + i * 84, 'x & (x - 1)', 's30 m ca') + k.pill('n' + i, 290, -238 + i * 84, i + 1, k.C.focus, 30)).join('')}${k.t('z', 390, -60, '3 ones', 's32 cg')}
        ${k.cells('c', [5, 9, 5, 2, 9], -460, 50, 92, { h: 80, fs: 38, gap: 8, fill: k.C.lamber })}${k.t('x', 205, 100, '5 ^ 9 ^ 5 ^ 2 ^ 9', 's30 m')}${k.t('x2', 412, 102, '= 2', 's40 m cg')}
        ${k.t('t', 0, 190, 'pairs disappear, the lonely one stays', 's32')}
        ${k.t('q', 0, 240, 'JavaScript: bit operators know only 32 bits', 's28 ct')}${k.t('e', 0, 310, 'as many steps as there are ones', 's38 cg')}`,
      anim: a => { a.pop('r0', 0.4); for (let i = 0; i < 3; i++) { a.fin('a' + i, 1.2 + i * 1.3); a.pop('r' + (i + 1), 1.6 + i * 1.3); a.pop('n' + i, 1.8 + i * 1.3); } a.fin('z', 5.2); a.pop('c_0 c_1 c_2 c_3 c_4', 6, 0.1); a.fin('x', 6.8); a.dim('c_0 c_2', 7.4, 0.25); a.dim('c_1 c_4', 7.8, 0.25); a.fill('c_3', 8, 'lgreen'); a.fin('x2', 8); a.fin('t', 8.6); a.fin('q', 9.2); a.fin('e', 9.9); }
    },
    {
      name: "GCD", h2: "The biggest common divisor",
      simple: "A floor of 48 by 18 must be filled with the biggest square tiles. Put in two squares of 18. A strip of 12 is left. Then squares of 12, a strip of 6. Two squares of 6 fit exactly. The answer is 6.",
      tech: "**Euclid**: `gcd(a, b) = gcd(b, a % b)` until `b` is 0. It needs only about **O(log)** steps, because the numbers shrink quickly. **LCM**: `a / gcd(a, b) * b`. Divide **first**, or the product can overflow. For many numbers do it in a chain. Uses: shorten a fraction, turn an array by k places in cycles, the water jugs puzzle (can I measure 4 litres with 3 and 5? yes, if the gcd divides it), points on the same line (divide dx and dy by their gcd and use it as the key of a map).",
      say: "Euclid's algorithm replaces a pair by b and a mod b until b is zero, which takes logarithmic steps. For the LCM I divide by the GCD before multiplying to avoid overflow.",
      draw: k => `
        ${k.box('f', -460, -315, 624, 234, '', k.C.card, 4)}${[0, 1].map(i => k.box('a' + i, -460 + i * 234, -315, 234, 234, k.in(-343 + i * 234, -185, 18, 's48 m'), k.C.lblue, 4)).join('')}${k.box('b0', 8, -315, 156, 156, k.in(86, -222, 12, 's40 m'), k.C.lamber, 4)}${[0, 1].map(i => k.box('c' + i, 8 + i * 78, -159, 78, 78, k.in(47 + i * 78, -108, 6, 's34 m'), k.C.lgreen, 4)).join('')}
        ${k.t('w', -148, -40, '48', 's30 m cd')}${k.t('h', 190, -190, '18', 's30 m cd')}
        ${['48 % 18 = 12', '18 % 12 = 6', '12 % 6 = 0'].map((s, i) => k.t('s' + i, 350, -270 + i * 62, s, 's32 m')).join('')}${k.pill('r', 350, -75, 'gcd = 6', k.C.focus, 34, true)}
        ${k.code('q', -460, 0, ['const gcd = (a, b) => b ? gcd(b, a % b) : a', 'const lcm = (a, b) => a / gcd(a, b) * b'], 800, 30)}
        ${[['fractions', '18/48 = 3/8'], ['jugs', '3 l and 5 l: 4 l?'], ['same line', 'dx, dy / gcd']].map(([n, d], i) => k.box('k' + i, -460 + i * 310, 145, 296, 96, k.in(-312 + i * 310, 188, n, 's32') + k.in(-312 + i * 310, 226, d, 's25 m cd'), k.C.lpurple)).join('')}
        ${k.t('e', 0, 305, 'the rest does the work', 's38 cg')}`,
      anim: a => { a.pop('f', 0.4); a.fin('w h', 0.6); a.pop('a0', 1.2); a.pop('a1', 1.7); a.fin('s0', 2.2); a.pop('b0', 3); a.fin('s1', 3.5); a.pop('c0', 4.3); a.pop('c1', 4.7); a.fin('s2', 5.1); a.pop('r', 5.8); a.pop('q', 6.8); a.pop('k0', 7.9); a.pop('k1', 8.3); a.pop('k2', 8.7); a.fin('e', 9.6); }
    },
    {
      name: "Primes", h2: "Primes: cross out the rest",
      simple: "Write all numbers on a wall. Circle 2, cross out all its multiples. The next number that is not crossed out is 3: circle it, cross out its multiples. Go on. What stays is prime.",
      tech: "**Sieve of Eratosthenes**: an array of booleans up to `n`. For each prime `p` with `p · p <= n`, cross out `p·p, p·p + p, ...`. Start at **p·p**, because smaller multiples are gone already. O(n log log n), nearly linear: ten million in less than a second. **One** number: test divisors only up to **√n**, because one of two factors is always at most the root. For very big numbers (cryptography) people use the **Miller-Rabin** test, which is right with a tiny chance of error. All primes above 3 look like 6k ± 1.",
      say: "For many primes I use the sieve, starting at p squared, O(n log log n). For a single number I try divisors up to the square root.",
      draw: k => {
        const prime = n => n > 1 && ![2, 3, 5].some(p => n !== p && n % p === 0);
        return Array.from({ length: 29 }, (_, i) => { const n = i + 2, x = -455 + (i % 10) * 74, y = -310 + ((i / 10) | 0) * 74; return k.box('n' + n, x, y, 66, 64, k.in(x + 33, y + 43, n, 's28 m'), k.C.card, 8); }).join('') +
          k.seq('s', 380, -240, ['2, 4, 6 ...', '3, 9, 15 ...', '5, 25'], 's30 m') + k.t('st', 380, -190, 'crossed out', 's27 cd') + k.t('sq', 380, -115, 'start at p x p', 's28 cg') +
          k.box('a', -460, -60, 450, 120, k.in(-235, -10, 'all up to n: sieve', 's32') + k.in(-235, 36, 'n log log n', 's28 m cd'), k.C.lgreen) + k.box('b', 10, -60, 450, 120, k.in(235, -10, 'one number', 's32') + k.in(235, 36, 'divisors up to the root', 's28 cd'), k.C.lblue) +
          k.code('c', -460, 90, ['for (let p = 2; p * p <= n; p++)', '  if (isPrime[p])', '    for (let m = p * p; m <= n; m += p) isPrime[m] = false'], 920, 25) + k.t('e', 0, 305, 'do not search primes, cross out the others', 's38 cg');
      },
      anim: a => { a.pop(Array.from({ length: 29 }, (_, i) => 'n' + (i + 2)).join(' '), 0.4, 0.02); a.fin('st', 1.4); [2, 3, 5].forEach((p, i) => { const t = 1.6 + i * 1.6; a.seq('s', i, t); a.fill('n' + p, t, 'lgreen'); a.bump('n' + p, t); const M = []; for (let m = p * p; m <= 30; m += p) M.push('n' + m); a.dim(M.join(' '), t + 0.5, 0.18); }); a.fin('sq', 5.6); a.fill('n7 n11 n13 n17 n19 n23 n29', 6.2, 'lgreen'); a.pop('a', 7); a.pop('b', 7.5); a.pop('c', 8.2); a.fin('e', 9.6); }
    },
    {
      name: "Fast power", h2: "A big power in few steps",
      simple: "To get 3 to the power of 16 you do not multiply 15 times. 3, 9, 81, 6561, and once more: every step doubles the power. Four steps, not fifteen.",
      tech: "**Fast exponentiation**: `x^n = (x²)^(n/2)`, and if `n` is odd, multiply by `x` once. **O(log n)**: a billion needs about 30 steps. With **modulo** take the rest after each multiplication: `(a · b) % m = ((a % m) · (b % m)) % m`. This is how RSA works. \"Return the answer modulo **1e9 + 7**\": a prime that fits into 32 bits. In JavaScript two such numbers multiplied are bigger than 2⁵³, so use `BigInt`. Division needs the **inverse**: `a^(m-2)`, if `m` is prime. The same trick with a matrix gives Fibonacci in O(log n).",
      say: "I square the base and halve the exponent, multiplying the result when the exponent is odd, so O(log n). I reduce modulo m after every step, with BigInt in JavaScript to avoid precision loss.",
      draw: k => `
        ${[['3¹', '3'], ['3²', '9'], ['3⁴', '81'], ['3⁸', '6561'], ['3¹⁶', '43046721']].map(([p, v], i) => k.box('p' + i, -460 + i * 188, -300, 164, 130, k.in(-378 + i * 188, -245, p, 's42') + k.in(-378 + i * 188, -195, v, i > 3 ? 's27 m cd' : 's32 m cd'), k.C.lblue, 14) + (i ? k.arrow('a' + i, -294 + (i - 1) * 188, -235, -276 + (i - 1) * 188, -235, k.C.ink, 4, 12) + k.t('q' + i, -284 + (i - 1) * 188, -315, 'x itself', 's20 ca') : '')).join('')}
        ${k.t('o', 0, -115, 'odd power? 3¹³ = 3⁸ x 3⁴ x 3¹   (13 = 1101)', 's34')}
        ${k.code('c', -460, -75, ['while (n > 0n) {', '  if (n & 1n) result = result * x % m', '  x = x * x % m', '  n >>= 1n', '}'], 630, 26)}
        ${k.box('s', 190, -75, 270, 110, k.in(325, -27, 'one billion', 's30') + k.in(325, 17, '30 steps', 's34 cg'), k.C.lgreen)}${k.box('m', 190, 50, 270, 130, k.in(325, 98, '1e9 + 7', 's34 m') + k.in(325, 145, 'a prime', 's28 cd'), k.C.lamber)}
        ${k.t('t', 0, 230, 'take the rest after every step, not at the end', 's32')}${k.t('e', 0, 300, 'square it, and half of the work is gone', 's38 cg')}`,
      anim: a => { a.pop('p0', 0.4); for (let i = 1; i < 5; i++) { a.arr('a' + i, 1 + i * 0.6, 0.2); a.pop('p' + i, 1.2 + i * 0.6); } a.fin('o', 4.6); a.flash('p0 p2 p3', 5, 'green', 3); a.pop('c', 6.2); a.hl('c', 1, 7, 26); a.hl('c', 2, 7.5, 26); a.hl('c', 3, 8, 26); a.pop('s', 7.2); a.pop('m', 8.2); a.fin('t', 9); a.fin('e', 9.8); }
    },
    {
      name: "Fair chance", h2: "A fair shuffle, and one from a stream",
      simple: "Put all cards into a hat, draw one, put it down, draw the next from the rest. Everybody sees that this is fair. Swapping random cards a few times is not.",
      tech: "**Fisher-Yates**: from the end to the start, swap `a[i]` with `a[j]`, where `j` is random from **0 to i**. O(n), and each of the n! orders is equally likely. The usual mistake: `j` from 0 to n - 1 each time. That gives nⁿ ways, which cannot be divided evenly by n!. `arr.sort(() => Math.random() - 0.5)` is unfair too. **Reservoir sampling**: pick one item from a stream of **unknown** length. Keep item number `i` with the chance **1 / i**. In the end each one has the chance 1/n, with only one item in memory. For secrets use `crypto.getRandomValues`.",
      say: "Fisher-Yates swaps each position with a random index from zero to i, which gives every permutation the same probability. For a stream of unknown size I use reservoir sampling: replace with probability one over i.",
      draw: k => `
        ${k.cells('c', ['A', 'B', 'C', 'D', 'E'], -440, -290, 110, { h: 96, fs: 44, gap: 10 })}${k.ptr('i', 95, -180, 'i', false, k.C.green)}${k.ptr('j', -265, -180, 'j', false)}
        ${k.t('n', 330, -230, 'j: from 0 to i', 's32 m')}
        ${k.box('g', -460, -95, 450, 100, k.in(-235, -50, 'swap with 0 to i', 's32') + k.in(-235, -10, 'every order: the same chance', 's26 cg'), k.C.lgreen)}${k.box('b', 10, -95, 450, 100, k.in(235, -50, 'sort(() => random - 0.5)', 's27 m') + k.in(235, -10, 'some orders come more often', 's26 ct'), k.C.lterra)}
        ${k.t('s', -455, 65, 'a stream', 's30 st cd')}${[1, 2, 3, 4, 5].map((n, i) => k.node('r' + i, -220 + i * 135, 60, n, 34, k.C.lblue, 32) + k.t('p' + i, -220 + i * 135, 130, ['1/1', '1/2', '1/3', '1/4', '1/5'][i], 's28 m cd')).join('')}
        ${k.box('k', -330, 160, 660, 80, k.in(0, 211, 'keep number i with the chance 1 / i', 's34'), k.C.lpurple, 14)}
        ${k.t('e', 0, 305, 'you never need to know how long it is', 's38 cg')}`,
      anim: a => { a.pop('c_0 c_1 c_2 c_3 c_4', 0.4, 0.08); a.fin('i', 1.2); a.fin('n', 1.4); a.fin('j', 1.8); a.hop('c_4', 2.4, -360, 0, 60, 0.7); a.hop('c_1', 2.4, 360, 0, 60, 0.7); a.fill('c_1', 3.2, 'lgreen'); a.mv('i', 3.8, -120, 0, 0.4); a.mv('j', 3.8, 120, 0, 0.4); a.hop('c_3', 4.4, -120, 0, 50, 0.6); a.hop('c_2', 4.4, 120, 0, 50, 0.6); a.fill('c_2', 5.1, 'lgreen'); a.pop('g', 5.8); a.pop('b', 6.4); a.fin('s', 7.2); a.pop('r0 r1 r2 r3 r4', 7.4, 0.15); a.fin('p0 p1 p2 p3 p4', 8.2); a.pop('k', 8.8); a.fin('e', 9.8); }
    }
  ],
  qa: [
    ["What does n <= 20 in a question hint at?", "A bitmask over all subsets: about a million."],
    ["How many steps does x & (x - 1) need to reach zero?", "As many as there are ones in x."],
    ["Up to which divisor do you test one number for prime?", "Up to its square root."],
    ["Why do you start crossing out at p times p?", "Smaller multiples have a smaller prime factor and are gone already."],
    ["What is the bug in most home-made shuffles?", "The random index must come from 0 to i, not from the whole array."]
  ]
});
