<callout icon="" color="blue_bg">
<b>In one line.</b> Bit tricks let you work directly with the 0s and 1s of a number (XOR cancels pairs, `n & (n - 1)` drops the lowest 1), and a small maths toolkit (GCD, primes, modulo, fast power) solves the number questions that interviews love.
</callout>

## The problem

"Every number in the list appears twice except one. Find that one, in O(n) time and O(1) space." A hash map works, but uses O(n) space. A single trick with bits solves it with one variable.

Bit questions look scary, but there are only a handful of tools, and they repeat.

## Binary in plain words

A number is stored as a row of bits, each worth a power of two, from the right: 1, 2, 4, 8, 16, and so on.

| Decimal | Binary | How |
| --- | --- | --- |
| 5 | 101 | 4 + 1 |
| 6 | 110 | 4 + 2 |
| 10 | 1010 | 8 + 2 |

In JavaScript: `(5).toString(2)` gives `"101"`, and `parseInt("101", 2)` gives `5`. Bitwise operators work on 32-bit signed integers.

## The operators

| Operator | Name | Rule | Example |
| --- | --- | --- | --- |
| `a & b` | AND | 1 only if both are 1 | `5 & 3` is `1` |
| `a \| b` | OR | 1 if either is 1 | `5 \| 3` is `7` |
| `a ^ b` | XOR | 1 if they differ | `5 ^ 3` is `6` |
| `~a` | NOT | flip every bit | `~5` is `-6` |
| `a << k` | Left shift | multiply by 2 to the k | `3 << 2` is `12` |
| `a >> k` | Right shift | divide by 2 to the k (rounds down) | `12 >> 2` is `3` |
| `a >>> k` | Unsigned right shift | shift in zeros | `-1 >>> 0` is `4294967295` |

Three XOR facts power half the questions:

- `a ^ a = 0` (a number cancels itself).
- `a ^ 0 = a`.
- XOR is order-independent (commutative and associative).

## Trick 1: XOR finds the single number (LeetCode 136)

XOR everything. Pairs cancel to 0, and the single number is left. See [single-number-xor](/deep-dive/single-number-xor).

```js
function singleNumber(numbers) {
  let result = 0;
  for (const value of numbers) result ^= value;
  return result;
}

console.log(singleNumber([4, 1, 2, 1, 2]));   // 4
```

O(n) time, O(1) space.

### Missing number (LeetCode 268)

Numbers 0 to n with one missing. XOR every index and every value together; everything cancels except the missing one.

```js
function missingNumber(numbers) {
  let result = numbers.length;                      // start with n, since indexes only reach n - 1
  for (let i = 0; i < numbers.length; i++) result ^= i ^ numbers[i];
  return result;
}

console.log(missingNumber([3, 0, 1]));   // 2
```

(The sum formula `n * (n + 1) / 2 - sum` also works.)

## Trick 2: check, set, clear a bit

```js
const isSet = (n, bit) => ((n >> bit) & 1) === 1;       // is bit number `bit` equal to 1?
const setBit = (n, bit) => n | (1 << bit);
const clearBit = (n, bit) => n & ~(1 << bit);
const toggleBit = (n, bit) => n ^ (1 << bit);

console.log(isSet(5, 0), isSet(5, 1));   // true false  (5 is 101)
console.log(setBit(5, 1));               // 7
```

The mask `1 << bit` is a number with only one 1, at the position you care about.

## Trick 3: `n & (n - 1)` drops the lowest 1 bit

Subtracting 1 flips the lowest 1 to 0 and all zeros after it to 1. AND-ing with the original clears that lowest 1.

```
n      = 1 0 1 1 0 0
n - 1  = 1 0 1 0 1 1
n&(n-1)= 1 0 1 0 0 0
```

Uses:

```js
// Power of two: exactly one bit set (LeetCode 231)
const isPowerOfTwo = (n) => n > 0 && (n & (n - 1)) === 0;

// Count the 1 bits (LeetCode 191): drop the lowest 1 until nothing is left
function hammingWeight(n) {
  let count = 0;
  while (n !== 0) {
    n &= n - 1;
    count++;
  }
  return count;
}

console.log(isPowerOfTwo(16), isPowerOfTwo(18));   // true false
console.log(hammingWeight(11));                    // 3  (1011)
```

### Counting bits for 0 to n (LeetCode 338)

The count for `i` equals the count for `i >> 1` (drop the last bit) plus the last bit. A tiny DP:

```js
function countBits(n) {
  const bits = new Array(n + 1).fill(0);
  for (let i = 1; i <= n; i++) bits[i] = bits[i >> 1] + (i & 1);
  return bits;
}

console.log(countBits(5));   // [0, 1, 1, 2, 1, 2]
```

## Trick 4: add two numbers without `+` (LeetCode 371)

XOR gives the sum without carries. AND shifted left gives the carries. Repeat until no carry remains.

```js
function getSum(a, b) {
  while (b !== 0) {
    const carry = (a & b) << 1;
    a = a ^ b;
    b = carry;
  }
  return a;
}

console.log(getSum(5, 7));   // 12
```

## Trick 5: reverse bits (LeetCode 190)

```js
function reverseBits(n) {
  let result = 0;
  for (let i = 0; i < 32; i++) {
    result = (result << 1) | (n & 1);     // push the lowest bit of n onto result
    n >>>= 1;
  }
  return result >>> 0;                     // treat as unsigned
}
```

## Subsets with bitmasks

With n up to about 20, every subset is a number from 0 to 2^n - 1, where bit i says whether item i is included.

```js
function allSubsets(items) {
  const n = items.length;
  const results = [];
  for (let mask = 0; mask < (1 << n); mask++) {
    const subset = [];
    for (let i = 0; i < n; i++) {
      if ((mask >> i) & 1) subset.push(items[i]);
    }
    results.push(subset);
  }
  return results;
}

console.log(allSubsets([1, 2, 3]).length);   // 8
```

## The maths toolkit

### GCD and LCM

The greatest common divisor, by Euclid's method: `gcd(a, b) = gcd(b, a % b)`.

```js
function gcd(a, b) {
  while (b !== 0) {
    [a, b] = [b, a % b];
  }
  return a;
}
const lcm = (a, b) => (a / gcd(a, b)) * b;

console.log(gcd(12, 18), lcm(4, 6));   // 6 12
```

O(log of the smaller number).

### Primes with the Sieve of Eratosthenes (LeetCode 204)

Count the primes below n. Start with all numbers marked prime. For each prime p, cross out its multiples starting at p times p.

```js
function countPrimes(n) {
  if (n < 3) return 0;
  const isPrime = new Array(n).fill(true);
  isPrime[0] = isPrime[1] = false;
  for (let p = 2; p * p < n; p++) {
    if (!isPrime[p]) continue;
    for (let multiple = p * p; multiple < n; multiple += p) isPrime[multiple] = false;
  }
  return isPrime.filter(Boolean).length;
}

console.log(countPrimes(10));   // 4  (2, 3, 5, 7)
```

O(n log log n), almost linear. To test a single number, try divisors up to its square root.

### Modular arithmetic

Many answers say "return the result modulo 1,000,000,007" because the real number is enormous. Rules:

- `(a + b) % m = ((a % m) + (b % m)) % m`
- `(a * b) % m = ((a % m) * (b % m)) % m`
- Subtraction: add `m` before taking the remainder, `((a - b) % m + m) % m`.

In JavaScript, the product of two numbers near 10^9 exceeds 9 quadrillion and loses precision. Use `BigInt` for the multiplication:

```js
const MOD = 1000000007n;
const mulMod = (a, b) => Number((BigInt(a) * BigInt(b)) % MOD);

console.log(mulMod(999999999, 999999999));   // 64  (999999999 is 8 less than the modulus, and 8 times 8 is 64)
```

### Fast power (LeetCode 50)

Compute x to the power n in O(log n) by squaring.

```js
function myPow(x, n) {
  if (n < 0) return 1 / myPow(x, -n);
  let result = 1;
  while (n > 0) {
    if (n & 1) result *= x;          // this bit of n is set: multiply in the current square
    x *= x;                          // square for the next bit
    n = Math.floor(n / 2);
  }
  return result;
}

console.log(myPow(2, 10));   // 1024
```

### Other quick facts

- `Number.isInteger`, `Math.sqrt`, `Math.floor`, `Math.trunc` (rounds toward zero; `Math.floor(-2.5)` is -3).
- Digit work: `n % 10` is the last digit, `Math.floor(n / 10)` drops it. Happy Number (202), Palindrome Number (9) and Reverse Integer (7) use this.
- Checking overflow in languages with 32-bit integers matters in Java; in JavaScript, watch the 2 to the 53 limit.

<details>
<summary>Same in Java: single number and count bits</summary>

```java
public int singleNumber(int[] numbers) {
    int result = 0;
    for (int value : numbers) result ^= value;
    return result;
}

public int hammingWeight(int n) {
    int count = 0;
    while (n != 0) {
        n &= n - 1;
        count++;
    }
    return count;
}
```
</details>

## Dry run: singleNumber([4, 1, 2, 1, 2])

| Value | result before | result after (XOR) |
| --- | --- | --- |
| 4 | 0 | 4 |
| 1 | 4 | 5 |
| 2 | 5 | 7 |
| 1 | 7 | 6 |
| 2 | 6 | 4 |

The pairs cancelled; 4 remains.

## How to spot it

- "Appears twice except one", "find the missing/duplicate" with O(1) space.
- "Power of two", "number of 1 bits", "without using `+`".
- Subsets of at most 20 items.
- Primes, divisors, GCD, "modulo 10 to the 9 plus 7", "power".

## Variations

- <b>Single Number II</b> (137): count bits modulo 3.
- <b>Single Number III</b> (260): XOR everything, split by one differing bit.
- <b>Maximum XOR of two numbers</b> (421): binary trie.
- <b>Gray code</b> (89): `i ^ (i >> 1)`.

## Mistakes people make

- Forgetting that `>>` keeps the sign and `>>>` does not.
- Using bitwise operators on numbers beyond 32 bits (silently wrong).
- Operator precedence: `a & b === c` means `a & (b === c)`. Use parentheses.
- Using `Math.pow` or `**` for exact big integers.
- Forgetting `n > 0` before the power of two check.

## Complexity

- XOR and bit tricks: O(n) time over the input, O(1) space.
- Counting set bits with `n & (n - 1)`: O(number of 1 bits).
- GCD: O(log n). Sieve: O(n log log n). Fast power: O(log n).

## Practice ladder

| LeetCode | Problem | Level | Trains |
| --- | --- | --- | --- |
| 136 | Single Number | Easy | XOR cancels |
| 191 | Number of 1 Bits | Easy | `n & (n - 1)` |
| 338 | Counting Bits | Easy | `bits[i >> 1] + (i & 1)` |
| 268 | Missing Number | Easy | XOR with indexes |
| 190 | Reverse Bits | Easy | Push the lowest bit |
| 371 | Sum of Two Integers | Medium | XOR and carry |
| 204 | Count Primes | Medium | Sieve |
| 50 | Pow(x, n) | Medium | Fast power |

## Explain it back

<details>
<summary>1. Why does XOR solve "all numbers appear twice except one"?</summary>

A number XORed with itself is 0, and XOR does not care about order, so all pairs cancel and the single number remains.
</details>

<details>
<summary>2. What does `n & (n - 1)` do?</summary>

It clears the lowest set bit of n. It is used to count bits and to test for a power of two.
</details>

<details>
<summary>3. How can you add two numbers without `+`?</summary>

XOR gives the sum without carries, AND shifted left gives the carries. Repeat with the two results until the carry is 0.
</details>

<details>
<summary>4. Why does the sieve start crossing out at p times p?</summary>

Smaller multiples of p, like 2p or 3p, were already crossed out by the smaller primes 2 and 3.
</details>

<details>
<summary>5. Why use BigInt for modular multiplication in JavaScript?</summary>

Products of two large numbers can exceed 2 to the 53, where JavaScript numbers lose precision. BigInt keeps the result exact.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| XOR | 1 where bits differ; a ^ a = 0 |
| AND | 1 where both are 1 |
| Shift left | Multiply by a power of 2 |
| Mask | A number with the bits you care about |
| `n & (n - 1)` | Drop the lowest 1 bit |
| `n & 1` | Last bit (odd or even) |
| GCD | `gcd(a, b) = gcd(b, a % b)` |
| Sieve | Cross out multiples of each prime |
| Modulo | Keep numbers small, use BigInt for products |
| Fast power | Square and halve the exponent |

Next: <b>Advanced structures</b>: segment trees, LRU cache and friends, at "know it exists" depth.
