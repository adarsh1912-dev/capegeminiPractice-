import type { DebugProgram, Lang, LangVariant } from './programs';

type Kind = 'one' | 'two' | 'array' | 'arrayKey' | 'string' | 'string2' | 'matrix';
type OutputMode = 'num' | 'yesno' | 'arrayout' | 'stringout';

interface ExtraSpec {
  id: string;
  title: string;
  topic: string;
  difficulty: 'Easy' | 'Medium';
  problem: string;
  notes: string[];
  constraints: string[];
  kind: Kind;
  output: OutputMode;
  fixed: string;
  buggy: string;
  inputs: string[];
  ref: (input: string) => string;
  buggyRef: (input: string) => string;
  hint: string;
  explanation: string;
}

const nums = (s: string) => (s.match(/-?\d+/g) ?? []).map(Number);
const arrayInput = (s: string) => {
  const v = nums(s);
  const n = v[0] ?? 0;
  return { n, a: v.slice(1, 1 + n) };
};
const arrayKeyInput = (s: string) => {
  const v = nums(s);
  const n = v[0] ?? 0;
  return { n, a: v.slice(1, 1 + n), x: v[1 + n] ?? 0 };
};
const lineOf = (s: string, idx = 0) => (s.split('\n')[idx] ?? '').replace(/\r$/, '');
const yes = (b: boolean) => (b ? 'YES' : 'NO');

function readSnippet(lang: Lang, kind: Kind): string {
  if (lang === 'Java') {
    switch (kind) {
      case 'one': return 'long n = sc.nextLong();';
      case 'two': return 'long a = sc.nextLong(), b = sc.nextLong();';
      case 'array': return 'int n = sc.nextInt();\n        long[] a = new long[100005];\n        for (int i = 0; i < n; i++) a[i] = sc.nextLong();';
      case 'arrayKey': return 'int n = sc.nextInt();\n        long[] a = new long[100005];\n        for (int i = 0; i < n; i++) a[i] = sc.nextLong();\n        long x = sc.nextLong();';
      case 'string': return 'String line = sc.hasNextLine() ? sc.nextLine() : "";\n        char[] s = line.toCharArray();\n        int len = s.length;';
      case 'string2': return 'String line1 = sc.hasNextLine() ? sc.nextLine() : "";\n        String line2 = sc.hasNextLine() ? sc.nextLine() : "";\n        char[] s = line1.toCharArray();\n        char[] t = line2.toCharArray();\n        int len1 = s.length;\n        int len2 = t.length;\n        int[] cnt = new int[26];';
      case 'matrix': return 'int n = sc.nextInt();\n        long[][] a = new long[105][105];\n        for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) a[i][j] = sc.nextLong();';
    }
  }
  if (lang === 'C++') {
    switch (kind) {
      case 'one': return 'long n;\n    if (!(cin >> n)) return 0;';
      case 'two': return 'long a, b;\n    if (!(cin >> a >> b)) return 0;';
      case 'array': return 'int n;\n    if (!(cin >> n)) return 0;\n    long a[100005];\n    for (int i = 0; i < n; i++) cin >> a[i];';
      case 'arrayKey': return 'int n;\n    if (!(cin >> n)) return 0;\n    long a[100005];\n    for (int i = 0; i < n; i++) cin >> a[i];\n    long x;\n    cin >> x;';
      case 'string': return 'char s[100005];\n    if (!cin.getline(s, 100005)) return 0;\n    int len = (int)strlen(s);';
      case 'string2': return 'char s[100005], t[100005];\n    if (!cin.getline(s, 100005)) return 0;\n    if (!cin.getline(t, 100005)) t[0] = \'\\0\';\n    int len1 = (int)strlen(s);\n    int len2 = (int)strlen(t);\n    int cnt[26];';
      case 'matrix': return 'int n;\n    if (!(cin >> n)) return 0;\n    long a[105][105];\n    for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) cin >> a[i][j];';
    }
  }
  switch (kind) {
    case 'one': return 'long n;\n    if (scanf("%ld", &n) != 1) return 0;';
    case 'two': return 'long a, b;\n    if (scanf("%ld %ld", &a, &b) != 2) return 0;';
    case 'array': return 'int n;\n    if (scanf("%d", &n) != 1) return 0;\n    long a[100005];\n    for (int i = 0; i < n; i++) scanf("%ld", &a[i]);';
    case 'arrayKey': return 'int n;\n    if (scanf("%d", &n) != 1) return 0;\n    long a[100005];\n    for (int i = 0; i < n; i++) scanf("%ld", &a[i]);\n    long x;\n    if (scanf("%ld", &x) != 1) return 0;';
    case 'string': return 'char s[100005];\n    if (!fgets(s, sizeof(s), stdin)) return 0;\n    int len = (int)strlen(s);\n    if (len > 0 && s[len - 1] == \'\\n\') { s[--len] = \'\\0\'; }';
    case 'string2': return 'char s[100005], t[100005];\n    if (!fgets(s, sizeof(s), stdin)) return 0;\n    if (!fgets(t, sizeof(t), stdin)) t[0] = \'\\0\';\n    int len1 = (int)strlen(s);\n    if (len1 > 0 && s[len1 - 1] == \'\\n\') { s[--len1] = \'\\0\'; }\n    int len2 = (int)strlen(t);\n    if (len2 > 0 && t[len2 - 1] == \'\\n\') { t[--len2] = \'\\0\'; }\n    int cnt[26];';
    case 'matrix': return 'int n;\n    if (scanf("%d", &n) != 1) return 0;\n    long a[105][105];\n    for (int i = 0; i < n; i++) for (int j = 0; j < n; j++) scanf("%ld", &a[i][j]);';
  }
}

function outputSnippet(lang: Lang, mode: OutputMode): string {
  if (lang === 'Java') {
    if (mode === 'num') return 'System.out.print(ans);';
    if (mode === 'yesno') return 'System.out.print(ans != 0 ? "YES" : "NO");';
    if (mode === 'arrayout') return 'for (int i = 0; i < outLen; i++) { if (i > 0) System.out.print(" "); System.out.print(out[i]); }';
    return 'for (int i = 0; i < outLen; i++) System.out.print(out[i]);';
  }
  if (lang === 'C++') {
    if (mode === 'num') return 'cout << ans;';
    if (mode === 'yesno') return 'cout << (ans != 0 ? "YES" : "NO");';
    if (mode === 'arrayout') return 'for (int i = 0; i < outLen; i++) { if (i > 0) cout << \' \'; cout << out[i]; }';
    return 'for (int i = 0; i < outLen; i++) cout << out[i];';
  }
  if (mode === 'num') return 'printf("%ld", ans);';
  if (mode === 'yesno') return 'printf("%s", ans != 0 ? "YES" : "NO");';
  if (mode === 'arrayout') return 'for (int i = 0; i < outLen; i++) { if (i > 0) printf(" "); printf("%ld", out[i]); }';
  return 'for (int i = 0; i < outLen; i++) putchar(out[i]);';
}

function outDecl(lang: Lang, mode: OutputMode): string {
  if (mode === 'arrayout') {
    if (lang === 'Java') return 'long[] out = new long[100005];\n        int outLen = 0;';
    return 'long out[100005];\n    int outLen = 0;';
  }
  if (mode === 'stringout') {
    if (lang === 'Java') return 'char[] out = new char[100005];\n        int outLen = 0;';
    return 'char out[100005];\n    int outLen = 0;';
  }
  return '';
}

function buildSource(lang: Lang, spec: ExtraSpec, body: string): string {
  const read = readSnippet(lang, spec.kind);
  const decl = outDecl(lang, spec.output);
  const print = outputSnippet(lang, spec.output);
  if (lang === 'Java') {
    return `import java.util.*;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner sc = new Scanner(System.in);\n        ${read}\n        ${decl}\n        ${body}\n        ${print}\n    }\n}`;
  }
  if (lang === 'C++') {
    return `#include <iostream>\n#include <cstring>\nusing namespace std;\n\nint main() {\n    ${read}\n    ${decl}\n    ${body}\n    ${print}\n    return 0;\n}`;
  }
  return `#include <stdio.h>\n#include <string.h>\n\nint main(void) {\n    ${read}\n    ${decl}\n    ${body}\n    ${print}\n    return 0;\n}`;
}

function makeVariant(id: string, lang: Lang, spec: ExtraSpec): LangVariant {
  const fixedCode = buildSource(lang, spec, spec.fixed);
  const buggyCode = buildSource(lang, spec, spec.buggy);
  const bl = buggyCode.split('\n');
  const fl = fixedCode.split('\n');
  if (bl.length !== fl.length) {
    throw new Error(`Debug question ${id} (${lang}): buggy/fixed line counts differ`);
  }
  const faultyLines: number[] = [];
  for (let i = 0; i < bl.length; i++) if (bl[i] !== fl[i]) faultyLines.push(i + 1);
  if (faultyLines.length === 0) throw new Error(`Debug question ${id} (${lang}): no faulty line found`);
  return { buggyCode, fixedCode, faultyLines };
}

function signatureFor(kind: Kind): string {
  if (kind === 'one') return 'stdin:\nn';
  if (kind === 'two') return 'stdin:\na b';
  if (kind === 'array') return 'stdin:\nn\na[0..n-1]';
  if (kind === 'arrayKey') return 'stdin:\nn\na[0..n-1]\nx';
  if (kind === 'string') return 'stdin:\ns';
  if (kind === 'string2') return 'stdin:\ns1\ns2';
  return 'stdin:\nn\na[0..n-1][0..n-1]';
}

const SPECS: ExtraSpec[] = [
  {
    id: 'extra-sum-natural', title: 'Sum of First N Natural Numbers', topic: 'Math · Loops', difficulty: 'Easy',
    problem: 'Read n and print the sum of the first n natural numbers, 1 + 2 + ... + n.',
    notes: ['Use a 64-bit accumulator.', 'n may be large.'], constraints: ['0 ≤ n ≤ 10^9'],
    kind: 'one', output: 'num',
    fixed: 'long ans = 0;\n    for (int i = 1; i <= n; i++) ans += i;',
    buggy: 'long ans = 0;\n    for (int i = 1; i < n; i++) ans += i;',
    inputs: ['5', '1', '10', '100'],
    ref: (s) => { const n = nums(s)[0] ?? 0; return String(n * (n + 1) / 2); },
    buggyRef: (s) => { const n = nums(s)[0] ?? 0; let ans = 0; for (let i = 1; i < n; i++) ans += i; return String(ans); },
    hint: 'The loop must include n itself.', explanation: 'The loop stops before n, so the last term is missing. Use i <= n.',
  },
  {
    id: 'extra-sum-even', title: 'Sum of Even Numbers up to N', topic: 'Loops · Math', difficulty: 'Easy',
    problem: 'Read n and print the sum of all even positive integers less than or equal to n.',
    notes: ['Include n when n is even.'], constraints: ['0 ≤ n ≤ 10^9'],
    kind: 'one', output: 'num',
    fixed: 'long ans = 0;\n    for (int i = 2; i <= n; i += 2) ans += i;',
    buggy: 'long ans = 0;\n    for (int i = 2; i < n; i += 2) ans += i;',
    inputs: ['5', '6', '10', '1'],
    ref: (s) => { const n = nums(s)[0] ?? 0; let a = 0; for (let i = 2; i <= n; i += 2) a += i; return String(a); },
    buggyRef: (s) => { const n = nums(s)[0] ?? 0; let a = 0; for (let i = 2; i < n; i += 2) a += i; return String(a); },
    hint: 'Check whether an even n is included.', explanation: 'The loop condition i < n skips n when n is even. Use i <= n.',
  },
  {
    id: 'extra-sum-odd', title: 'Sum of Odd Numbers up to N', topic: 'Loops · Math', difficulty: 'Easy',
    problem: 'Read n and print the sum of all odd positive integers less than or equal to n.',
    notes: ['Include n when n is odd.'], constraints: ['0 ≤ n ≤ 10^9'],
    kind: 'one', output: 'num',
    fixed: 'long ans = 0;\n    for (int i = 1; i <= n; i += 2) ans += i;',
    buggy: 'long ans = 0;\n    for (int i = 1; i < n; i += 2) ans += i;',
    inputs: ['5', '4', '9', '0'],
    ref: (s) => { const n = nums(s)[0] ?? 0; let a = 0; for (let i = 1; i <= n; i += 2) a += i; return String(a); },
    buggyRef: (s) => { const n = nums(s)[0] ?? 0; let a = 0; for (let i = 1; i < n; i += 2) a += i; return String(a); },
    hint: 'Odd n must be included in the sum.', explanation: 'The loop ignores i = n when n is odd. Use i <= n.',
  },
  {
    id: 'extra-sum-squares', title: 'Sum of Squares 1 to N', topic: 'Math · Loops', difficulty: 'Easy',
    problem: 'Read n and print 1^2 + 2^2 + ... + n^2.',
    notes: ['Avoid int overflow for large n.'], constraints: ['0 ≤ n ≤ 10^6'],
    kind: 'one', output: 'num',
    fixed: 'long ans = 0;\n    for (int i = 1; i <= n; i++) ans += (long)i * i;',
    buggy: 'long ans = 0;\n    for (int i = 1; i <= n; i++) ans += i;',
    inputs: ['3', '5', '1', '10'],
    ref: (s) => { const n = nums(s)[0] ?? 0; let a = 0; for (let i = 1; i <= n; i++) a += i * i; return String(a); },
    buggyRef: (s) => { const n = nums(s)[0] ?? 0; let a = 0; for (let i = 1; i <= n; i++) a += i; return String(a); },
    hint: 'Each term should be squared before adding.', explanation: 'The loop adds i instead of i * i. Multiply i by itself before adding.',
  },
  {
    id: 'extra-factorial', title: 'Factorial of N', topic: 'Math · Loops', difficulty: 'Easy',
    problem: 'Read n and print n! (the product of all integers from 1 to n).',
    notes: ['0! = 1.', 'Use 64-bit arithmetic.'], constraints: ['0 ≤ n ≤ 20'],
    kind: 'one', output: 'num',
    fixed: 'long ans = 1;\n    for (int i = 2; i <= n; i++) ans *= i;',
    buggy: 'long ans = 0;\n    for (int i = 2; i <= n; i++) ans *= i;',
    inputs: ['1', '5', '10', '0'],
    ref: (s) => { const n = nums(s)[0] ?? 0; let a = 1; for (let i = 2; i <= n; i++) a *= i; return String(a); },
    buggyRef: (s) => { const n = nums(s)[0] ?? 0; let a = 0; for (let i = 2; i <= n; i++) a *= i; return String(a); },
    hint: 'What should the product start at?', explanation: 'A product must start at 1, not 0 — multiplying by 0 keeps the result 0 forever.',
  },
  {
    id: 'extra-digital-root', title: 'Digital Root of N', topic: 'Math · Loops', difficulty: 'Easy',
    problem: 'Read a non-negative integer n and repeatedly add its digits until one digit remains. Print that single digit.',
    notes: ['A single-digit number is already its digital root.'], constraints: ['0 ≤ n ≤ 10^9'],
    kind: 'one', output: 'num',
    fixed: 'long ans = n;\n    while (ans >= 10) {\n        long s = 0;\n        while (ans > 0) { s += ans % 10; ans /= 10; }\n        ans = s;\n    }',
    buggy: 'long ans = n;\n    if (ans >= 10) {\n        long s = 0;\n        while (ans > 0) { s += ans % 10; ans /= 10; }\n        ans = s;\n    }',
    inputs: ['99', '1234', '5', '0'],
    ref: (s) => { let n = nums(s)[0] ?? 0; while (n >= 10) { let x = 0; while (n > 0) { x += n % 10; n = Math.floor(n / 10); } n = x; } return String(n); },
    buggyRef: (s) => { let n = nums(s)[0] ?? 0; if (n >= 10) { let x = 0; while (n > 0) { x += n % 10; n = Math.floor(n / 10); } n = x; } return String(n); },
    hint: 'One pass of digit summing may still leave a two-digit number.', explanation: 'Using if instead of while performs only one digit-sum pass; 99 becomes 18 instead of 9. Repeat until the value is below 10.',
  },
  {
    id: 'extra-reverse-number', title: 'Reverse an Integer', topic: 'Math · Loops', difficulty: 'Easy',
    problem: 'Read a positive integer n and print its digits in reverse order.',
    notes: ['Leading zeroes disappear naturally when reversed.'], constraints: ['1 ≤ n ≤ 10^9'],
    kind: 'one', output: 'num',
    fixed: 'long ans = 0;\n    while (n > 0) { ans = ans * 10 + n % 10; n /= 10; }',
    buggy: 'long ans = 0;\n    while (n > 0) { ans = ans + n % 10; n /= 10; }',
    inputs: ['123', '456', '120', '7'],
    ref: (s) => String(Number(String(nums(s)[0] ?? 0).split('').reverse().join(''))),
    buggyRef: (s) => { let n = nums(s)[0] ?? 0; let a = 0; while (n > 0) { a += n % 10; n = Math.floor(n / 10); } return String(a); },
    hint: 'Each new digit must shift existing digits left by a factor of 10.', explanation: 'Without multiplying ans by 10, the loop just sums the digits. Use ans = ans * 10 + n % 10.',
  },
  {
    id: 'extra-sum-digits', title: 'Sum of Digits', topic: 'Math · Loops', difficulty: 'Easy',
    problem: 'Read a non-negative integer n and print the sum of its digits.',
    notes: ['n = 0 has digit sum 0.'], constraints: ['0 ≤ n ≤ 10^9'],
    kind: 'one', output: 'num',
    fixed: 'long ans = 0;\n    while (n > 0) { ans += n % 10; n /= 10; }',
    buggy: 'long ans = 0;\n    if (n > 0) { ans += n % 10; n /= 10; }',
    inputs: ['123', '9999', '5', '1000'],
    ref: (s) => { const n = nums(s)[0] ?? 0; return String(String(n).split('').reduce((a, c) => a + Number(c), 0)); },
    buggyRef: (s) => { const n = nums(s)[0] ?? 0; return String(n > 0 ? n % 10 : 0); },
    hint: 'Every digit must be processed, not just the first one.', explanation: 'Using if processes only one digit. Use while so the loop continues until n becomes 0.',
  },
  {
    id: 'extra-count-digits', title: 'Count Digits in N', topic: 'Math · Loops', difficulty: 'Easy',
    problem: 'Read a non-negative integer n and print how many digits it has. Zero has one digit.',
    notes: ['Handle n = 0 separately.'], constraints: ['0 ≤ n ≤ 10^9'],
    kind: 'one', output: 'num',
    fixed: 'long ans = 0;\n    if (n == 0) ans = 1;\n    while (n > 0) { ans++; n /= 10; }',
    buggy: 'long ans = 0;\n    if (n == 0) ans = 0;\n    while (n > 0) { ans++; n /= 10; }',
    inputs: ['12345', '0', '7', '100'],
    ref: (s) => String(String(nums(s)[0] ?? 0).length),
    buggyRef: (s) => { const n = nums(s)[0] ?? 0; return String(n === 0 ? 0 : String(n).length); },
    hint: 'What is the digit count of zero?', explanation: 'Zero has one digit, but the special case sets ans to 0. Set ans = 1 when n == 0.',
  },
  {
    id: 'extra-palindrome-number', title: 'Palindrome Number', topic: 'Math · Loops', difficulty: 'Easy',
    problem: 'Read a non-negative integer n and print YES if its decimal representation is a palindrome, otherwise NO.',
    notes: ['Single-digit numbers are palindromes.', '0 is a palindrome.'], constraints: ['0 ≤ n ≤ 10^9'],
    kind: 'one', output: 'yesno',
    fixed: 'long t = n, rev = 0;\n    while (t > 0) { rev = rev * 10 + t % 10; t /= 10; }\n    long ans = (rev == n) ? 1 : 0;',
    buggy: 'long t = n, rev = 0;\n    while (t > 0) { rev = rev * 10 + t % 10; t /= 10; }\n    long ans = (rev != n) ? 1 : 0;',
    inputs: ['121', '123', '0', '5'],
    ref: (s) => { const n = nums(s)[0] ?? 0; return yes(String(n) === String(n).split('').reverse().join('')); },
    buggyRef: (s) => { const n = nums(s)[0] ?? 0; return yes(String(n) !== String(n).split('').reverse().join('')); },
    hint: 'A palindrome reverses to the same number.', explanation: 'The comparison is inverted: it prints YES when the reversed number differs. Compare rev == n.',
  },
  {
    id: 'extra-count-primes', title: 'Count Primes up to N', topic: 'Math · Primality', difficulty: 'Medium',
    problem: 'Read n and print how many prime numbers are in the range 2..n inclusive.',
    notes: ['1 is not prime.'], constraints: ['0 ≤ n ≤ 10000'],
    kind: 'one', output: 'num',
    fixed: 'long ans = 0;\n    for (int i = 2; i <= n; i++) {\n        int p = 1;\n        for (int j = 2; j * j <= i; j++) if (i % j == 0) { p = 0; break; }\n        if (p != 0) ans++;\n    }',
    buggy: 'long ans = 0;\n    for (int i = 2; i <= n; i++) {\n        int p = 1;\n        for (int j = 2; j * j < i; j++) if (i % j == 0) { p = 0; break; }\n        if (p != 0) ans++;\n    }',
    inputs: ['10', '2', '1', '20'],
    ref: (s) => { const n = nums(s)[0] ?? 0; let c = 0; for (let i = 2; i <= n; i++) { let p = true; for (let j = 2; j * j <= i; j++) if (i % j === 0) { p = false; break; } if (p) c++; } return String(c); },
    buggyRef: (s) => { const n = nums(s)[0] ?? 0; let c = 0; for (let i = 2; i <= n; i++) { let p = true; for (let j = 2; j * j < i; j++) if (i % j === 0) { p = false; break; } if (p) c++; } return String(c); },
    hint: 'A perfect square has a divisor equal to its square root.', explanation: 'The inner loop uses j * j < i, so perfect squares like 4, 9 and 25 are counted as prime. Use j * j <= i.',
  },
  {
    id: 'extra-armstrong', title: 'Armstrong Number (3-Digit Rule)', topic: 'Math · Loops', difficulty: 'Easy',
    problem: 'Read n (0..999) and print YES if n equals the sum of the cubes of its digits, otherwise NO.',
    notes: ['Single-digit numbers satisfy the cube rule.'], constraints: ['0 ≤ n ≤ 999'],
    kind: 'one', output: 'yesno',
    fixed: 'long t = n, s = 0;\n    while (t > 0) { long d = t % 10; s += d * d * d; t /= 10; }\n    long ans = (s == n) ? 1 : 0;',
    buggy: 'long t = n, s = 0;\n    while (t > 0) { long d = t % 10; s += d * d; t /= 10; }\n    long ans = (s == n) ? 1 : 0;',
    inputs: ['153', '370', '123', '1'],
    ref: (s) => { const n = nums(s)[0] ?? 0; let t = n, sum = 0; while (t > 0) { const d = t % 10; sum += d * d * d; t = Math.floor(t / 10); } return yes(sum === n); },
    buggyRef: (s) => { const n = nums(s)[0] ?? 0; let t = n, sum = 0; while (t > 0) { const d = t % 10; sum += d * d; t = Math.floor(t / 10); } return yes(sum === n); },
    hint: 'Armstrong numbers use the cube of each digit.', explanation: 'The loop adds d * d (square) instead of d * d * d (cube).',
  },
  {
    id: 'extra-perfect-number', title: 'Perfect Number', topic: 'Math · Divisors', difficulty: 'Easy',
    problem: 'Read n and print YES if the sum of its proper divisors equals n, otherwise NO.',
    notes: ['Proper divisors are positive divisors smaller than n.'], constraints: ['1 ≤ n ≤ 10000'],
    kind: 'one', output: 'yesno',
    fixed: 'long s = 0;\n    for (int i = 1; i < n; i++) if (n % i == 0) s += i;\n    long ans = (s == n) ? 1 : 0;',
    buggy: 'long s = 0;\n    for (int i = 1; i <= n; i++) if (n % i == 0) s += i;\n    long ans = (s == n) ? 1 : 0;',
    inputs: ['6', '28', '12', '1'],
    ref: (s) => { const n = nums(s)[0] ?? 0; let sum = 0; for (let i = 1; i < n; i++) if (n % i === 0) sum += i; return yes(sum === n); },
    buggyRef: (s) => { const n = nums(s)[0] ?? 0; let sum = 0; for (let i = 1; i <= n; i++) if (n % i === 0) sum += i; return yes(sum === n); },
    hint: 'Do not include n itself as a proper divisor.', explanation: 'The loop includes i = n, adding n to the divisor sum. Proper divisors stop at n - 1.',
  },
  {
    id: 'extra-leap-year', title: 'Leap Year Check', topic: 'Conditionals', difficulty: 'Easy',
    problem: 'Read a year and print YES if it is a leap year, otherwise NO.',
    notes: ['Divisible by 400, or divisible by 4 but not by 100.'], constraints: ['1 ≤ year ≤ 9999'],
    kind: 'one', output: 'yesno',
    fixed: 'long ans = ((n % 400 == 0) || (n % 4 == 0 && n % 100 != 0)) ? 1 : 0;',
    buggy: 'long ans = (n % 4 == 0) ? 1 : 0;',
    inputs: ['2024', '1900', '2000', '2023'],
    ref: (s) => { const n = nums(s)[0] ?? 0; return yes(n % 400 === 0 || (n % 4 === 0 && n % 100 !== 0)); },
    buggyRef: (s) => { const n = nums(s)[0] ?? 0; return yes(n % 4 === 0); },
    hint: 'Century years like 1900 are divisible by 4 but not leap years.', explanation: 'Checking only divisibility by 4 wrongly accepts century years not divisible by 400. Include the full leap-year rule.',
  },
  {
    id: 'extra-power-two', title: 'Power of Two', topic: 'Bit Manipulation', difficulty: 'Easy',
    problem: 'Read a non-negative integer n and print YES if it is a positive power of two, otherwise NO.',
    notes: ['0 is not a power of two.', '1 is 2^0.'], constraints: ['0 ≤ n ≤ 10^9'],
    kind: 'one', output: 'yesno',
    fixed: 'long ans = (n > 0 && (n & (n - 1)) == 0) ? 1 : 0;',
    buggy: 'long ans = ((n & (n - 1)) == 0) ? 1 : 0;',
    inputs: ['16', '18', '1', '0'],
    ref: (s) => { const n = nums(s)[0] ?? 0; return yes(n > 0 && (n & (n - 1)) === 0); },
    buggyRef: (s) => { const n = nums(s)[0] ?? 0; return yes((n & (n - 1)) === 0); },
    hint: 'What happens to the bit trick when n is zero?', explanation: 'For n = 0, n & (n - 1) is also 0, so the condition must explicitly require n > 0.',
  },
  {
    id: 'extra-count-setbits', title: 'Count Set Bits', topic: 'Bit Manipulation', difficulty: 'Easy',
    problem: 'Read a non-negative integer n and print the number of 1-bits in its binary representation.',
    notes: ['n = 0 has zero set bits.'], constraints: ['0 ≤ n ≤ 10^9'],
    kind: 'one', output: 'num',
    fixed: 'long ans = 0;\n    while (n > 0) {\n        if (n % 2 == 1) ans++;\n        n /= 2;\n    }',
    buggy: 'long ans = 0;\n    while (n > 0) {\n        if (n % 2 == 0) ans++;\n        n /= 2;\n    }',
    inputs: ['7', '10', '0', '15'],
    ref: (s) => { const n = nums(s)[0] ?? 0; let c = 0; let t = n; while (t > 0) { c += t & 1; t = Math.floor(t / 2); } return String(c); },
    buggyRef: (s) => { const n = nums(s)[0] ?? 0; let c = 0; let t = n; while (t > 0) { if (t % 2 === 0) c++; t = Math.floor(t / 2); } return String(c); },
    hint: 'Count odd remainders, not even ones.', explanation: 'The condition counts zero bits instead of one bits. Test n % 2 == 1.',
  },
  {
    id: 'extra-sum-multiples-three', title: 'Sum of Multiples of 3 up to N', topic: 'Loops · Math', difficulty: 'Easy',
    problem: 'Read n and print the sum of all positive multiples of 3 that are less than or equal to n.',
    notes: ['Include n if it is a multiple of 3.'], constraints: ['0 ≤ n ≤ 10^9'],
    kind: 'one', output: 'num',
    fixed: 'long ans = 0;\n    for (int i = 3; i <= n; i += 3) ans += i;',
    buggy: 'long ans = 0;\n    for (int i = 3; i < n; i += 3) ans += i;',
    inputs: ['10', '6', '3', '1'],
    ref: (s) => { const n = nums(s)[0] ?? 0; let a = 0; for (let i = 3; i <= n; i += 3) a += i; return String(a); },
    buggyRef: (s) => { const n = nums(s)[0] ?? 0; let a = 0; for (let i = 3; i < n; i += 3) a += i; return String(a); },
    hint: 'Should n be included when it is divisible by 3?', explanation: 'The loop uses i < n, skipping n when it is a multiple of 3. Use i <= n.',
  },
  {
    id: 'extra-climbing-stairs', title: 'Climbing Stairs', topic: 'DP · Recurrence', difficulty: 'Easy',
    problem: 'You can climb 1 or 2 steps at a time. Read n and print how many distinct ways there are to reach step n.',
    notes: ['ways(0) = 1 and ways(1) = 1.'], constraints: ['0 ≤ n ≤ 50'],
    kind: 'one', output: 'num',
    fixed: 'long a = 1, b = 1;\n    for (int i = 2; i <= n; i++) { long c = a + b; a = b; b = c; }\n    long ans = (n == 0) ? 1 : b;',
    buggy: 'long a = 1, b = 1;\n    for (int i = 1; i <= n; i++) { long c = a + b; a = b; b = c; }\n    long ans = (n == 0) ? 1 : b;',
    inputs: ['0', '1', '2', '5'],
    ref: (s) => { const n = nums(s)[0] ?? 0; let a = 1, b = 1; for (let i = 2; i <= n; i++) { const c = a + b; a = b; b = c; } return String(n === 0 ? 1 : b); },
    buggyRef: (s) => { const n = nums(s)[0] ?? 0; let a = 1, b = 1; for (let i = 1; i <= n; i++) { const c = a + b; a = b; b = c; } return String(n === 0 ? 1 : b); },
    hint: 'ways(1) is already 1 before the recurrence starts.', explanation: 'Starting the loop at i = 1 advances the Fibonacci recurrence one step too far. Start at i = 2.',
  },
  {
    id: 'extra-gcd', title: 'GCD of Two Numbers', topic: 'Math · Number Theory', difficulty: 'Easy',
    problem: 'Read two integers a and b and print their greatest common divisor.',
    notes: ['Use the Euclidean algorithm.'], constraints: ['1 ≤ a, b ≤ 10^9'],
    kind: 'two', output: 'num',
    fixed: 'long x = a, y = b;\n    while (y != 0) { long t = x % y; x = y; y = t; }\n    long ans = x;',
    buggy: 'long x = a, y = b;\n    while (y > 1) { long t = x % y; x = y; y = t; }\n    long ans = x;',
    inputs: ['12 18', '7 5', '100 25', '9 6'],
    ref: (s) => { let [a, b] = nums(s); while (b) { [a, b] = [b, a % b]; } return String(a); },
    buggyRef: (s) => { let [a, b] = nums(s); while (b > 1) { const t = a % b; a = b; b = t; } return String(a); },
    hint: 'The Euclidean loop must continue until the remainder is zero.', explanation: 'Stopping when y == 1 leaves the wrong value for coprime inputs. Continue while y != 0.',
  },
  {
    id: 'extra-lcm', title: 'LCM of Two Numbers', topic: 'Math · Number Theory', difficulty: 'Easy',
    problem: 'Read two positive integers a and b and print their least common multiple.',
    notes: ['LCM(a, b) = (a / gcd(a, b)) * b.'], constraints: ['1 ≤ a, b ≤ 10^6'],
    kind: 'two', output: 'num',
    fixed: 'long x = a, y = b;\n    while (y != 0) { long t = x % y; x = y; y = t; }\n    long ans = (a / x) * b;',
    buggy: 'long x = a, y = b;\n    while (y != 0) { long t = x % y; x = y; y = t; }\n    long ans = a * b;',
    inputs: ['4 6', '5 7', '6 8', '9 3'],
    ref: (s) => { let [a, b] = nums(s); const p = a, q = b; while (b) { [a, b] = [b, a % b]; } return String((p / a) * q); },
    buggyRef: (s) => { const [a, b] = nums(s); return String(a * b); },
    hint: 'Multiplying a and b alone only gives the LCM when they are coprime.', explanation: 'The result must divide out the GCD: use (a / gcd) * b, not a * b.',
  },
  {
    id: 'extra-max-two', title: 'Maximum of Two Numbers', topic: 'Conditionals', difficulty: 'Easy',
    problem: 'Read two integers a and b and print the larger one.',
    notes: ['If equal, print that value.'], constraints: ['-10^9 ≤ a, b ≤ 10^9'],
    kind: 'two', output: 'num',
    fixed: 'long ans = (a > b) ? a : b;',
    buggy: 'long ans = (a < b) ? a : b;',
    inputs: ['5 9', '-2 -7', '3 3', '10 -4'],
    ref: (s) => { const [a, b] = nums(s); return String(Math.max(a, b)); },
    buggyRef: (s) => { const [a, b] = nums(s); return String(Math.min(a, b)); },
    hint: 'Which comparison returns the larger value?', explanation: 'The condition a < b returns the smaller number. Use a > b.',
  },
  {
    id: 'extra-array-sum', title: 'Sum of Array Elements', topic: 'Arrays', difficulty: 'Easy',
    problem: 'Read n and an array of n integers. Print their sum.',
    notes: ['Use 64-bit arithmetic.'], constraints: ['1 ≤ n ≤ 100000'],
    kind: 'array', output: 'num',
    fixed: 'long ans = 0;\n    for (int i = 0; i < n; i++) ans += a[i];',
    buggy: 'long ans = 0;\n    for (int i = 0; i < n - 1; i++) ans += a[i];',
    inputs: ['5\n1 2 3 4 5', '3\n10 -2 5', '1\n7', '4\n0 0 0 9'],
    ref: (s) => String(arrayInput(s).a.reduce((x, y) => x + y, 0)),
    buggyRef: (s) => { const { n, a } = arrayInput(s); let x = 0; for (let i = 0; i < n - 1; i++) x += a[i]; return String(x); },
    hint: 'The last element is skipped.', explanation: 'The loop runs while i < n - 1, missing the last element. Use i < n.',
  },
  {
    id: 'extra-array-average', title: 'Floor Average of an Array', topic: 'Arrays · Math', difficulty: 'Easy',
    problem: 'Read n and an array of n integers. Print the integer (floor) average of the elements.',
    notes: ['Integer division floors toward zero for positive values.', 'n is at least 1.'], constraints: ['1 ≤ n ≤ 100000'],
    kind: 'array', output: 'num',
    fixed: 'long s = 0;\n    for (int i = 0; i < n; i++) s += a[i];\n    long ans = s / n;',
    buggy: 'long s = 0;\n    for (int i = 0; i < n; i++) s += a[i];\n    long ans = s / (n + 1);',
    inputs: ['4\n2 4 6 8', '3\n1 2 4', '1\n9', '5\n-5 -4 -3 -2 -1'],
    ref: (s) => { const { n, a } = arrayInput(s); return String(Math.trunc(a.reduce((x, y) => x + y, 0) / n)); },
    buggyRef: (s) => { const { n, a } = arrayInput(s); return String(Math.trunc(a.reduce((x, y) => x + y, 0) / (n + 1))); },
    hint: 'Average divides by the number of elements.', explanation: 'The code divides by n + 1 instead of n. Divide the sum by n.',
  },
  {
    id: 'extra-array-max', title: 'Maximum Element in an Array', topic: 'Arrays', difficulty: 'Easy',
    problem: 'Read n and an array of n integers. Print the largest element.',
    notes: ['Elements may be negative.'], constraints: ['1 ≤ n ≤ 100000'],
    kind: 'array', output: 'num',
    fixed: 'long ans = a[0];\n    for (int i = 1; i < n; i++) if (a[i] > ans) ans = a[i];',
    buggy: 'long ans = 0;\n    for (int i = 1; i < n; i++) if (a[i] > ans) ans = a[i];',
    inputs: ['5\n3 9 2 7 1', '3\n-5 -2 -9', '1\n-4', '4\n0 -1 0 -2'],
    ref: (s) => String(Math.max(...arrayInput(s).a)),
    buggyRef: (s) => { const { a } = arrayInput(s); let ans = 0; for (let i = 1; i < a.length; i++) if (a[i] > ans) ans = a[i]; return String(ans); },
    hint: 'What happens when all values are negative?', explanation: 'Initializing ans to 0 gives wrong results for all-negative arrays. Start with a[0].',
  },
  {
    id: 'extra-array-min', title: 'Minimum Element in an Array', topic: 'Arrays', difficulty: 'Easy',
    problem: 'Read n and an array of n integers. Print the smallest element.',
    notes: ['Elements may be positive or negative.'], constraints: ['1 ≤ n ≤ 100000'],
    kind: 'array', output: 'num',
    fixed: 'long ans = a[0];\n    for (int i = 1; i < n; i++) if (a[i] < ans) ans = a[i];',
    buggy: 'long ans = 0;\n    for (int i = 1; i < n; i++) if (a[i] < ans) ans = a[i];',
    inputs: ['4\n5 2 8 1', '3\n-2 -7 -4', '1\n6', '3\n3 4 5'],
    ref: (s) => String(Math.min(...arrayInput(s).a)),
    buggyRef: (s) => { const { a } = arrayInput(s); let ans = 0; for (let i = 1; i < a.length; i++) if (a[i] < ans) ans = a[i]; return String(ans); },
    hint: 'Starting at 0 fails for all-positive arrays.', explanation: 'Initialize ans from a[0] instead of 0.',
  },
  {
    id: 'extra-unique-xor', title: 'Find the Unique Element', topic: 'Arrays · Bit Manipulation', difficulty: 'Medium',
    problem: 'Every element in the array appears twice except one element that appears once. Read n and the array, then print the unique element.',
    notes: ['XOR cancels equal pairs.'], constraints: ['1 ≤ n ≤ 100000', 'n is odd'],
    kind: 'array', output: 'num',
    fixed: 'long ans = 0;\n    for (int i = 0; i < n; i++) ans ^= a[i];',
    buggy: 'long ans = 0;\n    for (int i = 0; i < n; i++) ans += a[i];',
    inputs: ['3\n2 2 1', '5\n4 1 2 1 2', '1\n7', '5\n-1 3 -1 5 3'],
    ref: (s) => { const { a } = arrayInput(s); return String(a.reduce((x, y) => x ^ y, 0)); },
    buggyRef: (s) => { const { a } = arrayInput(s); return String(a.reduce((x, y) => x + y, 0)); },
    hint: 'Pairs should cancel out to zero.', explanation: 'The bug sums the elements instead of XORing them. Use ans ^= a[i].',
  },
  {
    id: 'extra-count-even', title: 'Count Even Numbers', topic: 'Arrays', difficulty: 'Easy',
    problem: 'Read n and an array of n integers. Print how many elements are even.',
    notes: ['0 is even.'], constraints: ['1 ≤ n ≤ 100000'],
    kind: 'array', output: 'num',
    fixed: 'long ans = 0;\n    for (int i = 0; i < n; i++) if (a[i] % 2 == 0) ans++;',
    buggy: 'long ans = 0;\n    for (int i = 0; i < n; i++) if (a[i] % 2 != 0) ans++;',
    inputs: ['5\n1 2 3 4 6', '4\n0 1 -2 5', '3\n7 9 11', '1\n8'],
    ref: (s) => String(arrayInput(s).a.filter((x) => x % 2 === 0).length),
    buggyRef: (s) => String(arrayInput(s).a.filter((x) => x % 2 !== 0).length),
    hint: 'Check the remainder modulo 2.', explanation: 'The condition counts odd elements. Even elements have a[i] % 2 == 0.',
  },
  {
    id: 'extra-count-odd', title: 'Count Odd Numbers', topic: 'Arrays', difficulty: 'Easy',
    problem: 'Read n and an array of n integers. Print how many elements are odd.',
    notes: ['Negative odd numbers count too.'], constraints: ['1 ≤ n ≤ 100000'],
    kind: 'array', output: 'num',
    fixed: 'long ans = 0;\n    for (int i = 0; i < n; i++) if (a[i] % 2 != 0) ans++;',
    buggy: 'long ans = 0;\n    for (int i = 0; i < n - 1; i++) if (a[i] % 2 != 0) ans++;',
    inputs: ['5\n1 2 3 4 5', '4\n-1 -2 0 7', '3\n2 4 6', '3\n1 2 3'],
    ref: (s) => String(arrayInput(s).a.filter((x) => x % 2 !== 0).length),
    buggyRef: (s) => { const { n, a } = arrayInput(s); let x = 0; for (let i = 0; i < n - 1; i++) if (a[i] % 2 !== 0) x++; return String(x); },
    hint: 'Does the loop inspect the final element?', explanation: 'The loop stops at n - 1, skipping the last element when it is odd. Use i < n.',
  },
  {
    id: 'extra-reverse-array', title: 'Print Array in Reverse', topic: 'Arrays', difficulty: 'Easy',
    problem: 'Read n and an array of n integers. Print the elements in reverse order, separated by spaces.',
    notes: ['Print no trailing spaces required.'], constraints: ['1 ≤ n ≤ 100000'],
    kind: 'array', output: 'arrayout',
    fixed: 'for (int i = n - 1; i >= 0; i--) out[outLen++] = a[i];',
    buggy: 'for (int i = n - 1; i > 0; i--) out[outLen++] = a[i];',
    inputs: ['5\n1 2 3 4 5', '3\n7 8 9', '1\n4', '4\n-1 0 2 3'],
    ref: (s) => [...arrayInput(s).a].reverse().join(' '),
    buggyRef: (s) => { const { a } = arrayInput(s); const out: number[] = []; for (let i = a.length - 1; i > 0; i--) out.push(a[i]); return out.join(' '); },
    hint: 'The first array element must appear last in the output.', explanation: 'The loop stops at i = 1, omitting a[0]. Use i >= 0.',
  },
  {
    id: 'extra-rotate-left', title: 'Rotate Array Left by One', topic: 'Arrays', difficulty: 'Easy',
    problem: 'Read n and an array of n integers. Print the array after rotating it one position to the left.',
    notes: ['The first element moves to the end.'], constraints: ['1 ≤ n ≤ 100000'],
    kind: 'array', output: 'arrayout',
    fixed: 'for (int i = 1; i < n; i++) out[outLen++] = a[i];\n    out[outLen++] = a[0];',
    buggy: 'for (int i = 1; i < n; i++) out[outLen++] = a[i];\n    out[outLen++] = a[n - 1];',
    inputs: ['4\n1 2 3 4', '3\n5 6 7', '1\n9', '5\n-1 0 1 2 3'],
    ref: (s) => { const { a } = arrayInput(s); return a.length > 1 ? [...a.slice(1), a[0]].join(' ') : String(a[0]); },
    buggyRef: (s) => { const { n, a } = arrayInput(s); const out: number[] = []; for (let i = 1; i < n; i++) out.push(a[i]); out.push(a[n - 1]); return out.join(' '); },
    hint: 'Which element should wrap around to the end?', explanation: 'The wrap-around appends the last element instead of the first. Append a[0].',
  },
  {
    id: 'extra-count-positives', title: 'Count Positive Numbers', topic: 'Arrays', difficulty: 'Easy',
    problem: 'Read n and an array of n integers. Print how many elements are strictly greater than zero.',
    notes: ['Zero is not positive.'], constraints: ['1 ≤ n ≤ 100000'],
    kind: 'array', output: 'num',
    fixed: 'long ans = 0;\n    for (int i = 0; i < n; i++) if (a[i] > 0) ans++;',
    buggy: 'long ans = 0;\n    for (int i = 0; i < n; i++) if (a[i] >= 0) ans++;',
    inputs: ['4\n0 1 -2 3', '3\n-1 -2 -3', '3\n1 2 3', '5\n0 0 0 0 0'],
    ref: (s) => String(arrayInput(s).a.filter((x) => x > 0).length),
    buggyRef: (s) => String(arrayInput(s).a.filter((x) => x >= 0).length),
    hint: 'Is zero positive?', explanation: 'The condition >= 0 counts zero as positive. Use > 0.',
  },
  {
    id: 'extra-count-negatives', title: 'Count Negative Numbers', topic: 'Arrays', difficulty: 'Easy',
    problem: 'Read n and an array of n integers. Print how many elements are strictly less than zero.',
    notes: ['Zero is not negative.'], constraints: ['1 ≤ n ≤ 100000'],
    kind: 'array', output: 'num',
    fixed: 'long ans = 0;\n    for (int i = 0; i < n; i++) if (a[i] < 0) ans++;',
    buggy: 'long ans = 0;\n    for (int i = 0; i < n; i++) if (a[i] <= 0) ans++;',
    inputs: ['4\n0 -1 2 -3', '3\n1 2 3', '3\n-1 -2 -3', '2\n0 0'],
    ref: (s) => String(arrayInput(s).a.filter((x) => x < 0).length),
    buggyRef: (s) => String(arrayInput(s).a.filter((x) => x <= 0).length),
    hint: 'Zero must not be counted.', explanation: 'The condition <= 0 counts zero. Use strict < 0.',
  },
  {
    id: 'extra-product-array', title: 'Product of Array Elements', topic: 'Arrays', difficulty: 'Easy',
    problem: 'Read n and an array of n integers. Print the product of all elements.',
    notes: ['Use 64-bit arithmetic.'], constraints: ['1 ≤ n ≤ 20', '-10 ≤ a[i] ≤ 10'],
    kind: 'array', output: 'num',
    fixed: 'long ans = 1;\n    for (int i = 0; i < n; i++) ans *= a[i];',
    buggy: 'long ans = 0;\n    for (int i = 0; i < n; i++) ans *= a[i];',
    inputs: ['4\n1 2 3 4', '3\n2 -3 5', '1\n7', '3\n0 5 2'],
    ref: (s) => String(arrayInput(s).a.reduce((x, y) => x * y, 1)),
    buggyRef: (s) => String(arrayInput(s).a.reduce((x, y) => x * y, 0)),
    hint: 'A product starts at 1.', explanation: 'Starting ans at 0 makes the product 0. Initialize ans = 1.',
  },
  {
    id: 'extra-check-sorted', title: 'Check Non-Decreasing Array', topic: 'Arrays', difficulty: 'Easy',
    problem: 'Read n and an array of n integers. Print YES if the array is sorted in non-decreasing order, otherwise NO.',
    notes: ['Equal adjacent elements are allowed.'], constraints: ['1 ≤ n ≤ 100000'],
    kind: 'array', output: 'yesno',
    fixed: 'long ans = 1;\n    for (int i = 0; i + 1 < n; i++) if (a[i] > a[i + 1]) ans = 0;',
    buggy: 'long ans = 1;\n    for (int i = 0; i + 2 < n; i++) if (a[i] > a[i + 1]) ans = 0;',
    inputs: ['5\n1 2 3 5 4', '4\n1 2 2 3', '1\n7', '4\n3 2 1 0'],
    ref: (s) => yes(arrayInput(s).a.every((x, i, arr) => i === 0 || arr[i - 1] <= x)),
    buggyRef: (s) => { const { n, a } = arrayInput(s); let ok = true; for (let i = 0; i + 2 < n; i++) if (a[i] > a[i + 1]) ok = false; return yes(ok); },
    hint: 'The loop must compare every adjacent pair, including the last two.', explanation: 'The condition i + 2 < n stops one comparison early. Use i + 1 < n.',
  },
  {
    id: 'extra-sum-positive', title: 'Sum of Positive Array Elements', topic: 'Arrays', difficulty: 'Easy',
    problem: 'Read n and an array of n integers. Print the sum of only the positive elements.',
    notes: ['Ignore zero and negative elements.'], constraints: ['1 ≤ n ≤ 100000'],
    kind: 'array', output: 'num',
    fixed: 'long ans = 0;\n    for (int i = 0; i < n; i++) if (a[i] > 0) ans += a[i];',
    buggy: 'long ans = 0;\n    for (int i = 0; i < n; i++) ans += a[i];',
    inputs: ['4\n1 -2 3 -4', '3\n5 6 7', '3\n-1 -2 -3', '2\n0 8'],
    ref: (s) => String(arrayInput(s).a.filter((x) => x > 0).reduce((x, y) => x + y, 0)),
    buggyRef: (s) => String(arrayInput(s).a.reduce((x, y) => x + y, 0)),
    hint: 'Negative elements should not reduce the sum.', explanation: 'The buggy code adds every element. Add only when a[i] > 0.',
  },
  {
    id: 'extra-linear-search', title: 'Linear Search', topic: 'Searching · Arrays', difficulty: 'Easy',
    problem: 'Read n, an array of n integers, and a target x. Print the first index where x occurs, or -1 if absent. Use 0-based indexing.',
    notes: ['Return -1 if x is not found.'], constraints: ['1 ≤ n ≤ 100000'],
    kind: 'arrayKey', output: 'num',
    fixed: 'long ans = -1;\n    for (int i = 0; i < n; i++) if (a[i] == x) { ans = i; break; }',
    buggy: 'long ans = -1;\n    for (int i = 0; i < n - 1; i++) if (a[i] == x) { ans = i; break; }',
    inputs: ['4\n1 2 3 4\n4', '4\n1 2 3 4\n9', '5\n5 1 2 1 3\n1', '1\n7\n7'],
    ref: (s) => { const { a, x } = arrayKeyInput(s); return String(a.indexOf(x)); },
    buggyRef: (s) => { const { n, a, x } = arrayKeyInput(s); let ans = -1; for (let i = 0; i < n - 1; i++) if (a[i] === x) { ans = i; break; } return String(ans); },
    hint: 'The target might be the very last element.', explanation: 'The loop stops at n - 1, so a match at the last index is missed. Use i < n.',
  },
  {
    id: 'extra-count-divisible-k', title: 'Count Multiples of K', topic: 'Arrays · Math', difficulty: 'Easy',
    problem: 'Read n, an array of n integers, and a positive integer k. Print how many array elements are divisible by k.',
    notes: ['k is at least 1.'], constraints: ['1 ≤ n ≤ 100000', '1 ≤ k ≤ 1000'],
    kind: 'arrayKey', output: 'num',
    fixed: 'long ans = 0;\n    for (int i = 0; i < n; i++) if (a[i] % x == 0) ans++;',
    buggy: 'long ans = 0;\n    for (int i = 0; i < n; i++) if (a[i] % x != 0) ans++;',
    inputs: ['5\n3 4 9 10 12\n3', '4\n1 2 3 4\n1', '4\n2 4 6 8\n2', '3\n5 7 9\n4'],
    ref: (s) => { const { a, x } = arrayKeyInput(s); return String(a.filter((v) => v % x === 0).length); },
    buggyRef: (s) => { const { a, x } = arrayKeyInput(s); return String(a.filter((v) => v % x !== 0).length); },
    hint: 'Check whether the remainder is zero.', explanation: 'The condition counts non-multiples. A number is divisible by k when a[i] % k == 0.',
  },
  {
    id: 'extra-count-greater-x', title: 'Count Elements Greater Than X', topic: 'Arrays', difficulty: 'Easy',
    problem: 'Read n, an array of n integers, and an integer x. Print how many elements are strictly greater than x.',
    notes: ['Elements equal to x are not counted.'], constraints: ['1 ≤ n ≤ 100000'],
    kind: 'arrayKey', output: 'num',
    fixed: 'long ans = 0;\n    for (int i = 0; i < n; i++) if (a[i] > x) ans++;',
    buggy: 'long ans = 0;\n    for (int i = 0; i < n; i++) if (a[i] >= x) ans++;',
    inputs: ['5\n2 3 4 5 6\n4', '4\n1 2 3 4\n5', '3\n7 7 7\n7', '4\n-3 -1 0 2\n-1'],
    ref: (s) => { const { a, x } = arrayKeyInput(s); return String(a.filter((v) => v > x).length); },
    buggyRef: (s) => { const { a, x } = arrayKeyInput(s); return String(a.filter((v) => v >= x).length); },
    hint: 'Should values equal to x be counted?', explanation: 'The buggy condition >= includes equal values. Use strict >.',
  },
  {
    id: 'extra-binary-search', title: 'Binary Search', topic: 'Searching', difficulty: 'Medium',
    problem: 'Read n, a sorted array of n integers, and a target x. Print the index of x or -1 if absent. Use 0-based indexing.',
    notes: ['The array is sorted ascending.', 'Return -1 when absent.'], constraints: ['1 ≤ n ≤ 100000'],
    kind: 'arrayKey', output: 'num',
    fixed: 'long ans = -1;\n    int lo = 0, hi = n - 1;\n    while (lo <= hi) {\n        int mid = lo + (hi - lo) / 2;\n        if (a[mid] == x) { ans = mid; break; }\n        if (a[mid] < x) lo = mid + 1; else hi = mid - 1;\n    }',
    buggy: 'long ans = -1;\n    int lo = 0, hi = n - 1;\n    while (lo < hi) {\n        int mid = lo + (hi - lo) / 2;\n        if (a[mid] == x) { ans = mid; break; }\n        if (a[mid] < x) lo = mid + 1; else hi = mid - 1;\n    }',
    inputs: ['4\n1 3 5 7\n7', '4\n1 3 5 7\n1', '5\n2 4 6 8 10\n6', '4\n1 3 5 7\n4'],
    ref: (s) => { const { a, x } = arrayKeyInput(s); return String(a.indexOf(x)); },
    buggyRef: (s) => { const { n, a, x } = arrayKeyInput(s); let ans = -1; let lo = 0, hi = n - 1; while (lo < hi) { const mid = lo + Math.floor((hi - lo) / 2); if (a[mid] === x) { ans = mid; break; } if (a[mid] < x) lo = mid + 1; else hi = mid - 1; } return String(ans); },
    hint: 'When one element remains, lo == hi and the loop must still check it.', explanation: 'Using lo < hi exits before checking a one-element range, missing endpoints and single-element arrays. Use lo <= hi.',
  },
  {
    id: 'extra-count-vowels', title: 'Count Vowels in a String', topic: 'Strings', difficulty: 'Easy',
    problem: 'Read a line of text and print the number of vowels (a, e, i, o, u in either case).',
    notes: ['Consonants, digits and punctuation do not count.'], constraints: ['0 ≤ |s| ≤ 10000'],
    kind: 'string', output: 'num',
    fixed: 'long ans = 0;\n    for (int i = 0; i < len; i++) if (s[i] == \'a\' || s[i] == \'e\' || s[i] == \'i\' || s[i] == \'o\' || s[i] == \'u\' || s[i] == \'A\' || s[i] == \'E\' || s[i] == \'I\' || s[i] == \'O\' || s[i] == \'U\') ans++;',
    buggy: 'long ans = 0;\n    for (int i = 0; i < len; i++) if (s[i] == \'a\' || s[i] == \'e\' || s[i] == \'i\' || s[i] == \'o\' || s[i] == \'u\') ans++;',
    inputs: ['Hello World', 'AEIOU hello', 'xyz', 'Programming'],
    ref: (s) => String((lineOf(s).match(/[aeiouAEIOU]/g) ?? []).length),
    buggyRef: (s) => String((lineOf(s).match(/[aeiou]/g) ?? []).length),
    hint: 'Uppercase vowels count too.', explanation: 'The buggy condition only checks lowercase vowels. Add checks for A, E, I, O and U.',
  },
  {
    id: 'extra-count-consonants', title: 'Count Consonants in a String', topic: 'Strings', difficulty: 'Easy',
    problem: 'Read a line of text and print the number of English letters that are not vowels (case-insensitive).',
    notes: ['Spaces, digits and punctuation are not consonants.'], constraints: ['0 ≤ |s| ≤ 10000'],
    kind: 'string', output: 'num',
    fixed: 'long ans = 0;\n    for (int i = 0; i < len; i++) {\n        int letter = 0;\n        if ((s[i] >= \'a\' && s[i] <= \'z\') || (s[i] >= \'A\' && s[i] <= \'Z\')) letter = 1;\n        int vowel = 0;\n        if (s[i] == \'a\' || s[i] == \'e\' || s[i] == \'i\' || s[i] == \'o\' || s[i] == \'u\' || s[i] == \'A\' || s[i] == \'E\' || s[i] == \'I\' || s[i] == \'O\' || s[i] == \'U\') vowel = 1;\n        if (letter == 1 && vowel == 0) ans++;\n    }',
    buggy: 'long ans = 0;\n    for (int i = 0; i < len; i++) {\n        int letter = 0;\n        if ((s[i] >= \'a\' && s[i] <= \'z\') || (s[i] >= \'A\' && s[i] <= \'Z\')) letter = 1;\n        int vowel = 0;\n        if (s[i] == \'a\' || s[i] == \'e\' || s[i] == \'i\' || s[i] == \'o\' || s[i] == \'u\' || s[i] == \'A\' || s[i] == \'E\' || s[i] == \'I\' || s[i] == \'O\' || s[i] == \'U\') vowel = 1;\n        if (letter == 1) ans++;\n    }',
    inputs: ['Hello World', 'aeiou', 'xyz', 'Java 101'],
    ref: (s) => String((lineOf(s).match(/[b-df-hj-np-tv-zB-DF-HJ-NP-TV-Z]/g) ?? []).length),
    buggyRef: (s) => String((lineOf(s).match(/[a-zA-Z]/g) ?? []).length),
    hint: 'Vowels are letters too, so they must be excluded.', explanation: 'The condition checks letter only, counting vowels as consonants. Require letter && !vowel.',
  },
  {
    id: 'extra-count-words', title: 'Count Words in a Sentence', topic: 'Strings', difficulty: 'Easy',
    problem: 'Read a non-empty line of words separated by single spaces and print the number of words.',
    notes: ['Words are separated by exactly one space.', 'The line is non-empty.'], constraints: ['1 ≤ |s| ≤ 10000'],
    kind: 'string', output: 'num',
    fixed: 'long ans = 1;\n    for (int i = 0; i < len; i++) if (s[i] == \' \') ans++;',
    buggy: 'long ans = 0;\n    for (int i = 0; i < len; i++) if (s[i] == \' \') ans++;',
    inputs: ['hello world', 'one', 'a b c d', 'practice makes perfect'],
    ref: (s) => String(lineOf(s).split(' ').length),
    buggyRef: (s) => String((lineOf(s).match(/ /g) ?? []).length),
    hint: 'A sentence with zero spaces still has one word.', explanation: 'Counting only spaces misses the first word. Start ans at 1, then add one per space.',
  },
  {
    id: 'extra-count-uppercase', title: 'Count Uppercase Letters', topic: 'Strings', difficulty: 'Easy',
    problem: 'Read a line of text and print the number of uppercase English letters.',
    notes: ['Only A-Z count.'], constraints: ['0 ≤ |s| ≤ 10000'],
    kind: 'string', output: 'num',
    fixed: 'long ans = 0;\n    for (int i = 0; i < len; i++) if (s[i] >= \'A\' && s[i] <= \'Z\') ans++;',
    buggy: 'long ans = 0;\n    for (int i = 0; i < len; i++) if (s[i] >= \'a\' && s[i] <= \'z\') ans++;',
    inputs: ['Hello World', 'ABC def', 'all lowercase', '123 XYZ'],
    ref: (s) => String((lineOf(s).match(/[A-Z]/g) ?? []).length),
    buggyRef: (s) => String((lineOf(s).match(/[a-z]/g) ?? []).length),
    hint: 'Uppercase ASCII letters lie between A and Z.', explanation: 'The condition checks lowercase letters. Use s[i] >= \'A\' && s[i] <= \'Z\'.',
  },
  {
    id: 'extra-count-digits-string', title: 'Count Digits in a String', topic: 'Strings', difficulty: 'Easy',
    problem: 'Read a line of text and print the number of digit characters (0-9).',
    notes: ['Digits inside words count.'], constraints: ['0 ≤ |s| ≤ 10000'],
    kind: 'string', output: 'num',
    fixed: 'long ans = 0;\n    for (int i = 0; i < len; i++) if (s[i] >= \'0\' && s[i] <= \'9\') ans++;',
    buggy: 'long ans = 0;\n    for (int i = 0; i < len; i++) if (s[i] >= \'0\' && s[i] < \'9\') ans++;',
    inputs: ['abc1239', 'no digits', '9', 'a1b2c3'],
    ref: (s) => String((lineOf(s).match(/[0-9]/g) ?? []).length),
    buggyRef: (s) => String((lineOf(s).match(/[0-8]/g) ?? []).length),
    hint: 'The digit 9 must be included.', explanation: 'Using < \'9\' excludes the digit 9. Use <= \'9\'.',
  },
  {
    id: 'extra-count-spaces', title: 'Count Spaces in a String', topic: 'Strings', difficulty: 'Easy',
    problem: 'Read a line of text and print the number of space characters.',
    notes: ['Only the space character counts.'], constraints: ['0 ≤ |s| ≤ 10000'],
    kind: 'string', output: 'num',
    fixed: 'long ans = 0;\n    for (int i = 0; i < len; i++) if (s[i] == \' \') ans++;',
    buggy: 'long ans = 0;\n    for (int i = 0; i < len; i++) if (s[i] != \' \') ans++;',
    inputs: ['a b c', 'nospaces', '  ', 'one two  three'],
    ref: (s) => String((lineOf(s).match(/ /g) ?? []).length),
    buggyRef: (s) => String([...lineOf(s)].filter((c) => c !== ' ').length),
    hint: 'Count spaces, not non-spaces.', explanation: 'The condition != counts every non-space character. Use == \' \'.',
  },
  {
    id: 'extra-anagram', title: 'Check Anagram', topic: 'Strings · Frequency', difficulty: 'Medium',
    problem: 'Read two lowercase strings on separate lines and print YES if they are anagrams of each other, otherwise NO.',
    notes: ['Anagrams have the same characters with the same frequencies.', 'Both strings contain only a-z.'], constraints: ['1 ≤ |s1|, |s2| ≤ 10000'],
    kind: 'string2', output: 'yesno',
    fixed: 'long ans = 0;\n    if (len1 == len2) {\n        for (int i = 0; i < 26; i++) cnt[i] = 0;\n        for (int i = 0; i < len1; i++) cnt[s[i] - \'a\']++;\n        for (int i = 0; i < len2; i++) cnt[t[i] - \'a\']--;\n        ans = 1;\n        for (int i = 0; i < 26; i++) if (cnt[i] != 0) ans = 0;\n    }',
    buggy: 'long ans = 0;\n    if (len1 <= len2) {\n        for (int i = 0; i < 26; i++) cnt[i] = 0;\n        for (int i = 0; i < len1; i++) cnt[s[i] - \'a\']++;\n        for (int i = 0; i < len2; i++) cnt[t[i] - \'a\']--;\n        ans = 1;\n        for (int i = 0; i < 26; i++) if (cnt[i] > 0) ans = 0;\n    }',
    inputs: ['listen\nsilent', 'hello\nbello', 'ab\nabc', 'aab\nabb'],
    ref: (s) => { const [a, b] = s.split('\n'); const norm = (x: string) => [...x.trim()].sort().join(''); return yes(norm(a) === norm(b)); },
    buggyRef: (s) => { const [a, b] = s.split('\n'); const x = (a ?? '').trim(), y = (b ?? '').trim(); if (x.length > y.length) return yes(false); const cnt = Array(26).fill(0); for (const c of x) cnt[c.charCodeAt(0) - 97]++; for (const c of y) cnt[c.charCodeAt(0) - 97]--; return yes(cnt.every((v) => v <= 0)); },
    hint: 'Strings of different lengths can never be anagrams, and every count must cancel.', explanation: 'Two bugs: the length check accepts equal or shorter first strings, and checking cnt > 0 ignores negative counts. Require len1 == len2 and every cnt[i] == 0.',
  },
  {
    id: 'extra-reverse-string', title: 'Reverse a String', topic: 'Strings', difficulty: 'Easy',
    problem: 'Read a line of text and print it reversed.',
    notes: ['Preserve spaces and case.'], constraints: ['0 ≤ |s| ≤ 10000'],
    kind: 'string', output: 'stringout',
    fixed: 'for (int i = len - 1; i >= 0; i--) out[outLen++] = s[i];',
    buggy: 'for (int i = len - 1; i > 0; i--) out[outLen++] = s[i];',
    inputs: ['abcd', 'hello world', 'a', 'Java 101'],
    ref: (s) => [...lineOf(s)].reverse().join(''),
    buggyRef: (s) => [...lineOf(s)].slice(1).reverse().join(''),
    hint: 'The first character belongs at the end of the output.', explanation: 'The loop stops at i = 1, omitting s[0]. Use i >= 0.',
  },
  {
    id: 'extra-remove-spaces', title: 'Remove Spaces from a String', topic: 'Strings', difficulty: 'Easy',
    problem: 'Read a line of text and print it with all space characters removed.',
    notes: ['Other characters keep their order.'], constraints: ['0 ≤ |s| ≤ 10000'],
    kind: 'string', output: 'stringout',
    fixed: 'for (int i = 0; i < len; i++) if (s[i] != \' \') out[outLen++] = s[i];',
    buggy: 'for (int i = 0; i < len; i++) if (s[i] == \' \') out[outLen++] = s[i];',
    inputs: ['a b c', 'hello world', 'nospaces', '  x  y '],
    ref: (s) => lineOf(s).replace(/ /g, ''),
    buggyRef: (s) => (lineOf(s).match(/ /g) ?? []).join(''),
    hint: 'Keep characters that are not spaces.', explanation: 'The buggy condition keeps only spaces instead of skipping them. Use s[i] != \' \'.',
  },
  {
    id: 'extra-bubble-sort', title: 'Bubble Sort Ascending', topic: 'Sorting', difficulty: 'Medium',
    problem: 'Read n and an array of n integers. Print the array sorted in non-decreasing order, space-separated.',
    notes: ['Keep duplicate values.'], constraints: ['1 ≤ n ≤ 1000', '-10^9 ≤ a[i] ≤ 10^9'],
    kind: 'array', output: 'arrayout',
    fixed: 'for (int i = 0; i < n; i++) out[outLen++] = a[i];\n    for (int i = 0; i < n - 1; i++)\n        for (int j = 0; j < n - i - 1; j++)\n            if (out[j] > out[j + 1]) { long t = out[j]; out[j] = out[j + 1]; out[j + 1] = t; }',
    buggy: 'for (int i = 0; i < n; i++) out[outLen++] = a[i];\n    for (int i = 0; i < n - 1; i++)\n        for (int j = 0; j < n - i - 1; j++)\n            if (out[j] < out[j + 1]) { long t = out[j]; out[j] = out[j + 1]; out[j + 1] = t; }',
    inputs: ['5\n3 1 4 1 5', '3\n3 2 1', '4\n-1 0 -1 2', '1\n7'],
    ref: (s) => [...arrayInput(s).a].sort((x, y) => x - y).join(' '),
    buggyRef: (s) => [...arrayInput(s).a].sort((x, y) => y - x).join(' '),
    hint: 'Adjacent elements should swap when left is larger than right.', explanation: 'The swap condition uses <, which sorts in descending order. Use out[j] > out[j + 1] for ascending order.',
  },
  {
    id: 'extra-matrix-diagonal', title: 'Sum of Main Diagonal', topic: 'Matrix', difficulty: 'Easy',
    problem: 'Read n and an n × n matrix. Print the sum of the elements on the main diagonal (row index equals column index).',
    notes: ['Use 64-bit arithmetic for the sum.'], constraints: ['1 ≤ n ≤ 100', '-10^6 ≤ a[i][j] ≤ 10^6'],
    kind: 'matrix', output: 'num',
    fixed: 'long ans = 0;\n    for (int i = 0; i < n; i++) ans += a[i][i];',
    buggy: 'long ans = 0;\n    for (int i = 0; i < n - 1; i++) ans += a[i][i];',
    inputs: ['2\n1 2\n3 4', '3\n1 2 3\n4 5 6\n7 8 9', '1\n7', '3\n-1 0 0\n0 2 0\n0 0 3'],
    ref: (s) => { const v = nums(s); const n = v[0]; let sum = 0; for (let i = 0; i < n; i++) sum += v[1 + i * n + i]; return String(sum); },
    buggyRef: (s) => { const v = nums(s); const n = v[0]; let sum = 0; for (let i = 0; i < n - 1; i++) sum += v[1 + i * n + i]; return String(sum); },
    hint: 'The bottom-right diagonal cell must be included.', explanation: 'The loop stops at n - 1, omitting a[n-1][n-1]. Use i < n.',
  },
];

export const EXTRA_QUESTIONS: DebugProgram[] = SPECS.map((spec, i) => {
  const variants: Record<Lang, LangVariant> = {
    C: makeVariant(spec.id, 'C', spec),
    'C++': makeVariant(spec.id, 'C++', spec),
    Java: makeVariant(spec.id, 'Java', spec),
  };
  const tests = spec.inputs.map((input) => ({ input, expected: spec.ref(input) }));
  return {
    id: spec.id,
    number: 31 + i,
    title: spec.title,
    lang: (['C', 'C++', 'Java'] as Lang[])[i % 3],
    topic: spec.topic,
    askedIn: `Capgemini debugging pattern · ${spec.topic}`,
    difficulty: spec.difficulty,
    problem: spec.problem,
    signature: signatureFor(spec.kind),
    notes: spec.notes,
    constraints: spec.constraints,
    sampleInput: tests[0].input,
    sampleOutput: tests[0].expected,
    variants,
    run: spec.buggyRef,
    tests,
    hint: spec.hint,
    explanation: spec.explanation,
  };
});
