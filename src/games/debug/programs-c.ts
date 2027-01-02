import type { RawProgram } from './programs';

const ints = (s: string) => s.trim().split(/\s+/).filter(Boolean).map(Number);

/* 1. 0/1 Knapsack — official Capgemini debugging demo */
const cKnapsackBuggy = `#include <stdio.h>

int KnapsackProblem(int* wt, int* val, int n, int W) {
    if (wt == NULL || val == NULL) return -1;
    int dp[105][105];
    for (int i = 0; i <= n; i++) {
        for (int w = 0; w <= W; w++) {
            if (i == 0 || w == 0)
                dp[i][w] = 0;
            else if (wt[i - 1] <= w)
                dp[i][w] = dp[i - 1][w - wt[i - 1]] + val[i - 1];
            else
                dp[i][w] = dp[i - 1][w - 1];
        }
    }
    return dp[n][W];
}

int main(void) {
    int n, W;
    if (scanf("%d %d", &n, &W) != 2) return 0;
    int wt[105] = {0}, val[105] = {0};
    for (int i = 0; i < n; i++) scanf("%d", &wt[i]);
    for (int i = 0; i < n; i++) scanf("%d", &val[i]);
    printf("%d", KnapsackProblem(wt, val, n, W));
    return 0;
}`;

const cKnapsackFixed = `#include <stdio.h>

int KnapsackProblem(int* wt, int* val, int n, int W) {
    if (wt == NULL || val == NULL) return -1;
    int dp[105][105];
    for (int i = 0; i <= n; i++) {
        for (int w = 0; w <= W; w++) {
            if (i == 0 || w == 0)
                dp[i][w] = 0;
            else if (wt[i - 1] <= w) {
                int skip = dp[i - 1][w];
                int take = dp[i - 1][w - wt[i - 1]] + val[i - 1];
                dp[i][w] = take > skip ? take : skip;
            } else
                dp[i][w] = dp[i - 1][w];
        }
    }
    return dp[n][W];
}

int main(void) {
    int n, W;
    if (scanf("%d %d", &n, &W) != 2) return 0;
    int wt[105] = {0}, val[105] = {0};
    for (int i = 0; i < n; i++) scanf("%d", &wt[i]);
    for (int i = 0; i < n; i++) scanf("%d", &val[i]);
    printf("%d", KnapsackProblem(wt, val, n, W));
    return 0;
}`;

function runKnapsackBuggy(input: string): string {
  const v = ints(input);
  const n = v[0] ?? 0, W = v[1] ?? 0;
  const wt = v.slice(2, 2 + n);
  const val = v.slice(2 + n, 2 + 2 * n);
  const dp: number[][] = Array.from({ length: n + 1 }, () => Array(W + 1).fill(0));
  for (let i = 0; i <= n; i++) {
    for (let w = 0; w <= W; w++) {
      if (i === 0 || w === 0) dp[i][w] = 0;
      else if (wt[i - 1] !== undefined && wt[i - 1] <= w) dp[i][w] = dp[i - 1][w - wt[i - 1]] + val[i - 1];
      else dp[i][w] = w >= 1 ? dp[i - 1][w - 1] : 0;
    }
  }
  return String(dp[n][W]);
}

/* 2. Missing number in 1..n — Capgemini OA 2022 / 2024 / 2025 */
const cMissingBuggy = `#include <stdio.h>

int main(void) {
    int m;
    if (scanf("%d", &m) != 1) return 0;
    int a[100005];
    for (int i = 0; i < m; i++) scanf("%d", &a[i]);

    int n = m;
    long long total = 1LL * n * (n + 1) / 2;
    long long sum = 0;
    for (int i = 0; i < m - 1; i++) {
        sum += a[i];
    }
    printf("%lld", total - sum);
    return 0;
}`;

const cMissingFixed = cMissingBuggy
  .replace('int n = m;', 'int n = m + 1;')
  .replace('i < m - 1', 'i < m');

function runMissingBuggy(input: string): string {
  const v = ints(input);
  const m = v[0] ?? 0;
  const a = v.slice(1, 1 + m);
  const n = m;
  const total = (n * (n + 1)) / 2;
  let sum = 0;
  for (let i = 0; i < m - 1; i++) sum += a[i] ?? 0;
  return String(total - sum);
}

/* 3. Move all # to the front — Capgemini OA Sept 2022 */
const cMoveHashBuggy = `#include <stdio.h>

char* moveHash(char str[], int n) {
    char temp[1000];
    int hashes = 0;
    for (int i = 1; i < n; i++) if (str[i] == '#') hashes++;
    int k = 0;
    for (int i = 0; i < hashes; i++) temp[k++] = '#';
    for (int i = 1; i < n; i++) {
        if (str[i] != '#') temp[k++] = str[i];
    }
    temp[k] = '\\0';
    for (int i = 0; i <= k; i++) str[i] = temp[i];
    return str;
}

int main(void) {
    char s[1000];
    if (scanf("%s", s) != 1) return 0;
    int n = 0;
    while (s[n] != '\\0') n++;
    printf("%s", moveHash(s, n));
    return 0;
}`;

const cMoveHashFixed = cMoveHashBuggy
  .replace('for (int i = 1; i < n; i++) if (str[i] == \'#\') hashes++;', 'for (int i = 0; i < n; i++) if (str[i] == \'#\') hashes++;')
  .replace('for (int i = 1; i < n; i++) {\n        if (str[i] != \'#\')', 'for (int i = 0; i < n; i++) {\n        if (str[i] != \'#\')');

function runMoveHashBuggy(input: string): string {
  const s = input.trim();
  const n = s.length;
  let hashes = 0;
  for (let i = 1; i < n; i++) if (s[i] === '#') hashes++;
  let temp = '';
  for (let i = 0; i < hashes; i++) temp += '#';
  for (let i = 1; i < n; i++) if (s[i] !== '#') temp += s[i];
  return temp;
}

/* 4. String compression (run-length) — Capgemini coding list */
const cCompressBuggy = `#include <stdio.h>
#include <string.h>

int main(void) {
    char s[100005];
    if (scanf("%s", s) != 1) return 0;
    int n = (int)strlen(s);
    int i = 0;
    while (i < n - 1) {
        int count = 1;
        while (i + 1 < n && s[i] == s[i + 1]) {
            count++;
            i++;
        }
        printf("%c", s[i]);
        if (count > 0) printf("%d", count);
        i++;
    }
    return 0;
}`;

const cCompressFixed = `#include <stdio.h>
#include <string.h>

int main(void) {
    char s[100005];
    if (scanf("%s", s) != 1) return 0;
    int n = (int)strlen(s);
    int i = 0;
    while (i < n) {
        int count = 1;
        while (i + 1 < n && s[i] == s[i + 1]) {
            count++;
            i++;
        }
        printf("%c", s[i]);
        if (count > 1) printf("%d", count);
        i++;
    }
    return 0;
}`;

function runCompressBuggy(input: string): string {
  const s = input.trim();
  const n = s.length;
  let i = 0;
  let out = '';
  while (i < n - 1) {
    let count = 1;
    while (i + 1 < n && s[i] === s[i + 1]) { count++; i++; }
    out += s[i] + String(count);
    i++;
  }
  return out;
}

/* 5. Spiral matrix traversal — Capgemini coding list (PrepInsta / LetsCode) */
const cSpiralBuggy = `#include <stdio.h>

int main(void) {
    int R, C;
    if (scanf("%d %d", &R, &C) != 2) return 0;
    int a[100][100];
    for (int i = 0; i < R; i++)
        for (int j = 0; j < C; j++) scanf("%d", &a[i][j]);

    int top = 0, bottom = R - 1, left = 0, right = C - 1;
    int first = 1;
    while (top <= bottom && left <= right) {
        for (int j = left; j < right; j++) {
            if (!first) printf(" ");
            first = 0;
            printf("%d", a[top][j]);
        }
        top++;
        for (int i = top; i <= bottom; i++) {
            if (!first) printf(" ");
            first = 0;
            printf("%d", a[i][right]);
        }
        right--;
        if (top <= bottom) {
            for (int j = right; j > left; j--) {
                if (!first) printf(" ");
                first = 0;
                printf("%d", a[bottom][j]);
            }
            bottom--;
        }
        if (left <= right) {
            for (int i = bottom; i >= top; i--) {
                if (!first) printf(" ");
                first = 0;
                printf("%d", a[i][left]);
            }
            left++;
        }
    }
    return 0;
}`;

const cSpiralFixed = cSpiralBuggy
  .replace('for (int j = left; j < right; j++)', 'for (int j = left; j <= right; j++)')
  .replace('for (int j = right; j > left; j--)', 'for (int j = right; j >= left; j--)');

function runSpiralBuggy(input: string): string {
  const v = ints(input);
  const R = v[0] ?? 0, C = v[1] ?? 0;
  const a: number[][] = [];
  let p = 2;
  for (let i = 0; i < R; i++) { a.push(v.slice(p, p + C)); p += C; }
  let top = 0, bottom = R - 1, left = 0, right = C - 1;
  const out: number[] = [];
  while (top <= bottom && left <= right) {
    for (let j = left; j < right; j++) out.push(a[top][j]);
    top++;
    for (let i = top; i <= bottom; i++) out.push(a[i][right]);
    right--;
    if (top <= bottom) {
      for (let j = right; j > left; j--) out.push(a[bottom][j]);
      bottom--;
    }
    if (left <= right) {
      for (let i = bottom; i >= top; i--) out.push(a[i][left]);
      left++;
    }
  }
  return out.join(' ');
}

/* 6. Frequency of each integer in first-appearance order — Capgemini coding list */
const cFrequencyBuggy = `#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int a[100005];
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);

    int seen[100005] = {0};
    int p = 0;
    for (int i = 0; i < n; i++) {
        int dup = 0;
        for (int k = 0; k <= p; k++) {
            if (seen[k] == a[i]) {
                dup = 1;
                break;
            }
        }
        if (dup) continue;
        int count = 0;
        for (int j = 0; j < n - 1; j++) {
            if (a[j] == a[i]) count++;
        }
        seen[p++] = a[i];
        printf("%d occurs %d times\\n", a[i], count);
    }
    return 0;
}`;

const cFrequencyFixed = cFrequencyBuggy
  .replace('k <= p', 'k < p')
  .replace('j < n - 1', 'j < n');

function runFrequencyBuggy(input: string): string {
  const v = ints(input);
  const n = v[0] ?? 0;
  const a = v.slice(1, 1 + n);
  const seen = new Array(100005).fill(0);
  let p = 0;
  const lines: string[] = [];
  for (let i = 0; i < n; i++) {
    let dup = false;
    for (let k = 0; k <= p; k++) {
      if (seen[k] === a[i]) { dup = true; break; }
    }
    if (dup) continue;
    let count = 0;
    for (let j = 0; j < n - 1; j++) if (a[j] === a[i]) count++;
    seen[p++] = a[i];
    lines.push(`${a[i]} occurs ${count} times`);
  }
  return lines.join('\n');
}

/* 7. Palindrome string (case-insensitive) — Capgemini coding list */
const cPalindromeBuggy = `#include <stdio.h>
#include <string.h>

int isPalindrome(char s[]) {
    int n = (int)strlen(s);
    int i = 0, j = n - 1;
    while (i < j - 1) {
        if (s[i] != s[j]) return 0;
        i++;
        j--;
    }
    return 1;
}

int main(void) {
    char s[100005];
    if (scanf("%s", s) != 1) return 0;
    printf("%s", isPalindrome(s) ? "YES" : "NO");
    return 0;
}`;

const cPalindromeFixed = `#include <stdio.h>
#include <string.h>
#include <ctype.h>

int isPalindrome(char s[]) {
    int n = (int)strlen(s);
    int i = 0, j = n - 1;
    while (i < j) {
        if (tolower((unsigned char)s[i]) != tolower((unsigned char)s[j])) return 0;
        i++;
        j--;
    }
    return 1;
}

int main(void) {
    char s[100005];
    if (scanf("%s", s) != 1) return 0;
    printf("%s", isPalindrome(s) ? "YES" : "NO");
    return 0;
}`;

function runPalindromeBuggy(input: string): string {
  const s = input.trim();
  const n = s.length;
  let i = 0, j = n - 1;
  while (i < j - 1) {
    if (s[i] !== s[j]) return 'NO';
    i++;
    j--;
  }
  return 'YES';
}

/* 8. Second largest distinct element — Capgemini coding list */
const cSecondLargestBuggy = `#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int largest = 0, second = 0;
    for (int i = 0; i < n; i++) {
        int x;
        scanf("%d", &x);
        if (x > largest) {
            second = largest;
            largest = x;
        } else if (x > second) {
            second = x;
        }
    }
    printf("%d", second);
    return 0;
}`;

const cSecondLargestFixed = cSecondLargestBuggy
  .replace('int largest = 0, second = 0;', 'int largest = -2000000000, second = -2000000000;')
  .replace('else if (x > second) {', 'else if (x > second && x < largest) {');

function runSecondLargestBuggy(input: string): string {
  const v = ints(input);
  const n = v[0] ?? 0;
  const a = v.slice(1, 1 + n);
  let largest = 0, second = 0;
  for (let i = 0; i < n; i++) {
    const x = a[i] ?? 0;
    if (x > largest) { second = largest; largest = x; }
    else if (x > second) second = x;
  }
  return String(second);
}

/* 9. Move zeroes to the end — Capgemini OA Oct 2022 */
const cMoveZeroesBuggy = `#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int a[100005];
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);

    int pos = 0;
    for (int i = 0; i < n; i++) {
        if (a[i] > 0) {
            a[pos++] = a[i];
        }
    }
    for (int i = pos; i < n - pos; i++) {
        a[i] = 0;
    }
    for (int i = 0; i < n; i++) {
        if (i) printf(" ");
        printf("%d", a[i]);
    }
    return 0;
}`;

const cMoveZeroesFixed = cMoveZeroesBuggy
  .replace('if (a[i] > 0)', 'if (a[i] != 0)')
  .replace('i < n - pos', 'i < n');

function runMoveZeroesBuggy(input: string): string {
  const v = ints(input);
  const n = v[0] ?? 0;
  const a = v.slice(1, 1 + n);
  let pos = 0;
  for (let i = 0; i < n; i++) {
    if (a[i] > 0) a[pos++] = a[i];
  }
  for (let i = pos; i < n - pos; i++) a[i] = 0;
  return a.slice(0, n).join(' ');
}

/* 10. Prime check — Capgemini (interview / assessment, 2019–2025) */
const cPrimeBuggy = `#include <stdio.h>

int isPrime(int n) {
    if (n == 1) return 0;
    for (int i = 2; i * i < n; i++) {
        if (n % i == 0) return 0;
    }
    return 1;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    printf("%s", isPrime(n) ? "Prime" : "Not Prime");
    return 0;
}`;

const cPrimeFixed = cPrimeBuggy
  .replace('if (n == 1) return 0;', 'if (n < 2) return 0;')
  .replace('i * i < n', 'i * i <= n');

function runPrimeBuggy(input: string): string {
  const n = ints(input)[0] ?? 0;
  if (n === 1) return 'Not Prime';
  for (let i = 2; i * i < n; i++) if (n % i === 0) return 'Not Prime';
  return 'Prime';
}

export const C_QUESTIONS: RawProgram[] = [
  {
    id: 'c-knapsack',
    title: '0/1 Knapsack',
    lang: 'C',
    topic: '2D DP',
    askedIn: 'Capgemini debugging demo (official sample)',
    difficulty: 'Medium',
    problem:
      'Given weights wt[] and values val[] of n items and a knapsack capacity W, return the maximum total value that fits with total weight at most W.',
    signature: 'KnapsackProblem(wt, val, n, W)\n\nstdin:\nn W\nwt[0..n-1]\nval[0..n-1]',
    notes: [
      'Return -1 if wt or val is NULL.',
      'Each item can be taken at most once (0/1 knapsack).',
      'The answer must consider both taking and skipping each item.',
    ],
    constraints: ['1 ≤ n ≤ 100', '0 ≤ W ≤ 100', '0 ≤ wt[i], val[i] ≤ 1000'],
    sampleInput: '3 4\n1 3 4\n15 20 30',
    sampleOutput: '35',
    buggyCode: cKnapsackBuggy,
    fixedCode: cKnapsackFixed,
    run: runKnapsackBuggy,
    tests: [
      { input: '3 4\n1 3 4\n15 20 30', expected: '35' },
      { input: '1 5\n6\n10', expected: '0' },
      { input: '3 50\n10 20 30\n60 100 120', expected: '220' },
      { input: '2 0\n5 5\n10 20', expected: '0' },
      { input: '2 10\n5 5\n10 20', expected: '30' },
      { input: '3 6\n1 2 3\n10 15 40', expected: '65' },
    ],
    faultyMarkers: ['+ val[i - 1];', 'dp[i - 1][w - 1]'],
    hint: 'The include branch always replaces the best value instead of choosing the better of take vs skip, and the exclude branch shifts the weight by one.',
    explanation:
      'Two bugs in the DP transition: dp[i][w] must be max(skip, take) where skip = dp[i-1][w] and take = dp[i-1][w-wt[i-1]] + val[i-1]. The buggy code drops the max (so taking always overwrites a better skip) and uses dp[i-1][w-1] in the else branch instead of dp[i-1][w].',
  },
  {
    id: 'c-missing-number',
    title: 'Missing Number in 1..n',
    lang: 'C',
    topic: 'Arrays · Math',
    askedIn: 'Capgemini OA 2022, 2024, Oct 2025',
    difficulty: 'Easy',
    problem:
      'You are given m distinct integers taken from the range 1 to n where n = m + 1. Exactly one number is missing. Print the missing number.',
    signature: 'stdin:\nm\na[0..m-1]',
    notes: [
      'n is one more than the length of the array, so an empty array means n = 1 and the answer is 1.',
      'The numbers can appear in any order.',
      'Use the sum formula (or XOR) in O(n).',
    ],
    constraints: ['0 ≤ m ≤ 100000', '1 ≤ a[i] ≤ m + 1'],
    sampleInput: '3\n3 1 4',
    sampleOutput: '2',
    buggyCode: cMissingBuggy,
    fixedCode: cMissingFixed,
    run: runMissingBuggy,
    tests: [
      { input: '3\n3 1 4', expected: '2' },
      { input: '3\n4 1 2', expected: '3' },
      { input: '3\n1 2 3', expected: '4' },
      { input: '0', expected: '1' },
      { input: '1\n2', expected: '1' },
      { input: '5\n6 5 3 2 1', expected: '4' },
    ],
    faultyMarkers: ['int n = m;', 'i < m - 1'],
    hint: 'Check which n the formula uses, and which elements the summing loop actually adds.',
    explanation:
      'n must be m + 1 (the range is 1..n and only n - 1 = m numbers are present). The second bug is the loop bound i < m - 1, which skips the last array element when summing; it should be i < m.',
  },
  {
    id: 'c-move-hash',
    title: 'Move All # to the Front',
    lang: 'C',
    topic: 'Strings',
    askedIn: 'Capgemini OA Sept 2022 (moveHash)',
    difficulty: 'Easy',
    problem:
      'Given a string of length n, move every \'#\' character to the front of the string while keeping the relative order of all other characters.',
    signature: 'moveHash(str, n)\n\nstdin:\ns',
    notes: ['Return the modified string with the same length.', 'Other characters must stay in their original order.'],
    constraints: ['1 ≤ n ≤ 1000', 'The string contains letters and # only.'],
    sampleInput: 'Move#Hash#to#Front',
    sampleOutput: '###MoveHashtoFront',
    buggyCode: cMoveHashBuggy,
    fixedCode: cMoveHashFixed,
    run: runMoveHashBuggy,
    tests: [
      { input: 'Move#Hash#to#Front', expected: '###MoveHashtoFront' },
      { input: '#abc', expected: '#abc' },
      { input: 'abc', expected: 'abc' },
      { input: '####', expected: '####' },
      { input: 'a#b', expected: '#ab' },
      { input: 'Ab#Cd#', expected: '##AbCd' },
    ],
    faultyMarkers: ["if (str[i] == '#') hashes++;", "if (str[i] != '#') temp[k++] = str[i];"],
    hint: 'Both passes start from index 1 instead of index 0.',
    explanation:
      'Both loops begin at i = 1, so the character at index 0 is never counted as a # and never copied to the result. Starting both loops at i = 0 fixes the hash count and the preserved characters.',
  },
  {
    id: 'c-string-compression',
    title: 'String Compression (Run-Length)',
    lang: 'C',
    topic: 'Strings',
    askedIn: 'Capgemini coding list (PrepInsta / Tech6Sense 2026)',
    difficulty: 'Easy',
    problem:
      'Compress a string by replacing each maximal run of the same character with the character followed by the run length. If a character appears only once, print just the character (no 1).',
    signature: 'stdin:\ns',
    notes: ['Runs of length 1 are written without a digit.', 'Runs of length > 1 are written with their count.'],
    constraints: ['1 ≤ |s| ≤ 100000', 's contains lowercase letters.'],
    sampleInput: 'aabbbbeeeeffggg',
    sampleOutput: 'a2b4e4f2g3',
    buggyCode: cCompressBuggy,
    fixedCode: cCompressFixed,
    run: runCompressBuggy,
    tests: [
      { input: 'aabbbbeeeeffggg', expected: 'a2b4e4f2g3' },
      { input: 'abbccccc', expected: 'ab2c5' },
      { input: 'abc', expected: 'abc' },
      { input: 'a', expected: 'a' },
      { input: 'zz', expected: 'z2' },
      { input: 'bbbbddddrrrrrtttttyyyyyyy', expected: 'b4d4r5t5y7' },
    ],
    faultyMarkers: ['while (i < n - 1)', 'if (count > 0)'],
    hint: 'Watch the outer loop bound, and what happens for a character that occurs exactly once.',
    explanation:
      'The loop condition while (i < n - 1) skips a trailing single character (and an input of length 1 prints nothing). The count condition if (count > 0) always prints the count, including 1 for single characters; it should be count > 1. The outer loop should run while (i < n).',
  },
  {
    id: 'c-spiral-matrix',
    title: 'Spiral Matrix Traversal',
    lang: 'C',
    topic: 'Matrix',
    askedIn: 'Capgemini coding list (previous rounds)',
    difficulty: 'Medium',
    problem:
      'Read a matrix of R rows and C columns and print its elements in clockwise spiral order starting from the top-left corner.',
    signature: 'stdin:\nR C\na[0][0] ... a[0][C-1]\n...',
    notes: ['Print all R × C values separated by single spaces.', 'Rows and columns may be non-square, including 1 × C and R × 1.'],
    constraints: ['1 ≤ R, C ≤ 100', '-10^9 ≤ a[i][j] ≤ 10^9'],
    sampleInput: '3 3\n1 2 3\n4 5 6\n7 8 9',
    sampleOutput: '1 2 3 6 9 8 7 4 5',
    buggyCode: cSpiralBuggy,
    fixedCode: cSpiralFixed,
    run: runSpiralBuggy,
    tests: [
      { input: '3 3\n1 2 3\n4 5 6\n7 8 9', expected: '1 2 3 6 9 8 7 4 5' },
      {
        input: '5 4\n1 2 3 4\n5 6 7 8\n9 10 11 12\n13 14 15 16\n17 18 19 20',
        expected: '1 2 3 4 8 12 16 20 19 18 17 13 9 5 6 7 11 15 14 10',
      },
      { input: '1 4\n1 2 3 4', expected: '1 2 3 4' },
      { input: '4 1\n1 2 3 4', expected: '1 2 3 4' },
      { input: '2 2\n1 2\n3 4', expected: '1 2 4 3' },
    ],
    faultyMarkers: ['for (int j = left; j < right; j++)', 'for (int j = right; j > left; j--)'],
    hint: 'The top-row and bottom-row loops stop one cell short of the boundary.',
    explanation:
      'The top row must include the rightmost column (j <= right) and the bottom row must include the leftmost column (j >= left). With strict < / >, every layer loses its corner cells.',
  },
  {
    id: 'c-frequency-count',
    title: 'Count Occurrences of Each Integer',
    lang: 'C',
    topic: 'Arrays · Hashing',
    askedIn: 'Capgemini coding list (PrepInsta)',
    difficulty: 'Easy',
    problem:
      'Read n integers. For each distinct integer, in the order it first appears, print "<value> occurs <count> times".',
    signature: 'stdin:\nn\na[0..n-1]',
    notes: ['Print each distinct number once, ordered by first appearance.', 'Values may include 0 and negative numbers.'],
    constraints: ['1 ≤ n ≤ 100000', '-10^9 ≤ a[i] ≤ 10^9'],
    sampleInput: '10\n1 2 3 3 4 1 4 5 1 2',
    sampleOutput: '1 occurs 3 times\n2 occurs 2 times\n3 occurs 2 times\n4 occurs 2 times\n5 occurs 1 times',
    buggyCode: cFrequencyBuggy,
    fixedCode: cFrequencyFixed,
    run: runFrequencyBuggy,
    tests: [
      {
        input: '10\n1 2 3 3 4 1 4 5 1 2',
        expected: '1 occurs 3 times\n2 occurs 2 times\n3 occurs 2 times\n4 occurs 2 times\n5 occurs 1 times',
      },
      { input: '5\n0 1 0 2 1', expected: '0 occurs 2 times\n1 occurs 2 times\n2 occurs 1 times' },
      { input: '1\n7', expected: '7 occurs 1 times' },
      { input: '4\n5 5 5 5', expected: '5 occurs 4 times' },
      { input: '3\n3 2 1', expected: '3 occurs 1 times\n2 occurs 1 times\n1 occurs 1 times' },
    ],
    faultyMarkers: ['k <= p', 'j < n - 1'],
    hint: 'One loop reads one slot past the seen list; another never looks at the final array element.',
    explanation:
      'The duplicate check runs for (k = 0; k <= p; k++), which reads seen[p] — always 0 on the first occurrence, so a value of 0 is wrongly treated as already seen. It must be k < p. The counting loop stops at j < n - 1 and skips the last element; it must be j < n.',
  },
  {
    id: 'c-palindrome-string',
    title: 'Palindrome String (Case-Insensitive)',
    lang: 'C',
    topic: 'Strings · Two pointers',
    askedIn: 'Capgemini coding list / interview basic logic',
    difficulty: 'Easy',
    problem:
      'Read a word and print YES if it reads the same forwards and backwards, ignoring letter case, otherwise NO.',
    signature: 'stdin:\ns',
    notes: ['Comparison is case-insensitive (Level → YES).', 'Single-character words are palindromes.'],
    constraints: ['1 ≤ |s| ≤ 100000', 'Alphanumeric characters only.'],
    sampleInput: 'level',
    sampleOutput: 'YES',
    buggyCode: cPalindromeBuggy,
    fixedCode: cPalindromeFixed,
    run: runPalindromeBuggy,
    tests: [
      { input: 'level', expected: 'YES' },
      { input: 'Level', expected: 'YES' },
      { input: 'hello', expected: 'NO' },
      { input: 'abca', expected: 'NO' },
      { input: 'ab', expected: 'NO' },
      { input: 'a', expected: 'YES' },
      { input: '12321', expected: 'YES' },
    ],
    faultyMarkers: ['while (i < j - 1)', 'if (s[i] != s[j]) return 0;'],
    hint: 'The two pointers stop one comparison too early, and the comparison is case-sensitive.',
    explanation:
      'while (i < j - 1) skips the innermost pair, so two- and four-character strings can wrongly pass or fail. Use while (i < j). Also compare tolower(s[i]) with tolower(s[j]) so case does not matter.',
  },
  {
    id: 'c-second-largest',
    title: 'Second Largest Element',
    lang: 'C',
    topic: 'Arrays · Initialisation',
    askedIn: 'Capgemini coding list (arrays)',
    difficulty: 'Easy',
    problem:
      'Read n integers and print the second largest distinct value. The array can contain negative values and duplicates of the maximum.',
    signature: 'stdin:\nn\na[0..n-1]',
    notes: ['Values can be negative.', 'Duplicates of the maximum do not count as the second largest.'],
    constraints: ['2 ≤ n ≤ 100000', '-10^9 ≤ a[i] ≤ 10^9', 'At least two distinct values exist.'],
    sampleInput: '5\n10 4 7 10 3',
    sampleOutput: '7',
    buggyCode: cSecondLargestBuggy,
    fixedCode: cSecondLargestFixed,
    run: runSecondLargestBuggy,
    tests: [
      { input: '5\n10 4 7 10 3', expected: '7' },
      { input: '4\n-5 -1 -9 -3', expected: '-3' },
      { input: '3\n100 100 99', expected: '99' },
      { input: '4\n5 5 4 4', expected: '4' },
      { input: '3\n1 2 3', expected: '2' },
    ],
    faultyMarkers: ['int largest = 0, second = 0;', 'else if (x > second) {'],
    hint: 'Think about all-negative input, and about a second copy of the maximum.',
    explanation:
      'Initialising largest and second to 0 fails when every value is negative. Also the second branch must require x < largest; without it, a duplicate maximum becomes the second largest. Use a very small sentinel (e.g. -2000000000) and check x > second && x < largest.',
  },
  {
    id: 'c-move-zeroes',
    title: 'Move Zeroes to the End',
    lang: 'C',
    topic: 'Arrays · Two pointers',
    askedIn: 'Capgemini OA Oct 2022 (relative of moveHash)',
    difficulty: 'Easy',
    problem:
      'Read n integers and move all zeroes to the end of the array while keeping the relative order of all non-zero elements. Print the result space-separated.',
    signature: 'stdin:\nn\na[0..n-1]',
    notes: ['Non-zero values include negative numbers.', 'The output must preserve the order of all non-zero elements.'],
    constraints: ['1 ≤ n ≤ 100000', '-10^9 ≤ a[i] ≤ 10^9'],
    sampleInput: '5\n0 1 0 3 12',
    sampleOutput: '1 3 12 0 0',
    buggyCode: cMoveZeroesBuggy,
    fixedCode: cMoveZeroesFixed,
    run: runMoveZeroesBuggy,
    tests: [
      { input: '5\n0 1 0 3 12', expected: '1 3 12 0 0' },
      { input: '3\n0 0 1', expected: '1 0 0' },
      { input: '5\n-1 0 -2 0 3', expected: '-1 -2 3 0 0' },
      { input: '3\n1 2 3', expected: '1 2 3' },
      { input: '1\n0', expected: '0' },
    ],
    faultyMarkers: ['if (a[i] > 0)', 'i < n - pos'],
    hint: 'The copy condition throws away one sign of numbers, and the zero-fill loop stops too early.',
    explanation:
      'The filter should keep every non-zero element (a[i] != 0); a[i] > 0 silently drops negative values. The zero-fill loop must run from pos to n - 1; i < n - pos leaves stale values in the tail whenever more than half the elements are non-zero.',
  },
  {
    id: 'c-prime-check',
    title: 'Prime Number Check',
    lang: 'C',
    topic: 'Math · Loops',
    askedIn: 'Capgemini assessment / interviews (2019–2025)',
    difficulty: 'Easy',
    problem: 'Read an integer n and print "Prime" if n is prime, otherwise "Not Prime".',
    signature: 'isPrime(n)\n\nstdin:\nn',
    notes: ['0 and 1 are not prime.', 'A number is prime if it has no divisor other than 1 and itself.'],
    constraints: ['-10^9 ≤ n ≤ 10^9'],
    sampleInput: '17',
    sampleOutput: 'Prime',
    buggyCode: cPrimeBuggy,
    fixedCode: cPrimeFixed,
    run: runPrimeBuggy,
    tests: [
      { input: '17', expected: 'Prime' },
      { input: '4', expected: 'Not Prime' },
      { input: '9', expected: 'Not Prime' },
      { input: '25', expected: 'Not Prime' },
      { input: '0', expected: 'Not Prime' },
      { input: '1', expected: 'Not Prime' },
      { input: '2', expected: 'Prime' },
    ],
    faultyMarkers: ['if (n == 1) return 0;', 'i * i < n'],
    hint: 'Check the guard for small numbers and whether a perfect square is ever tested.',
    explanation:
      'The guard only rejects 1, so 0 is reported prime; it should reject every n < 2. The loop uses i * i < n, which stops before testing i = sqrt(n), so perfect squares like 4, 9 and 25 are wrongly prime. Use i * i <= n.',
  },
];
