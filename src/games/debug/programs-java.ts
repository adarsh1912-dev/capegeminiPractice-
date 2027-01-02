import type { RawProgram } from './programs';

const ints = (s: string) => s.trim().split(/\s+/).filter(Boolean).map(Number);

function fibFirst(n: number): string {
  const out: string[] = [];
  let a = 0;
  let b = 1;
  for (let i = 0; i < n; i++) {
    out.push(String(a));
    const c = a + b;
    a = b;
    b = c;
  }
  return out.join(' ');
}

/* 21. Kth largest element via min-heap — Capgemini debugging pattern: Advanced DSA */
const javaKthBuggy = `import java.util.*;

public class Main {
    static int findKthLargest(int[] nums, int k) {
        PriorityQueue<Integer> minHeap = new PriorityQueue<>();
        for (int num : nums) {
            minHeap.add(num);
        }
        return minHeap.peek();
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int k = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        System.out.println(findKthLargest(nums, k));
        sc.close();
    }
}`;

const javaKthFixed = `import java.util.*;

public class Main {
    static int findKthLargest(int[] nums, int k) {
        if (nums == null || k <= 0 || k > nums.length) return -1;
        PriorityQueue<Integer> minHeap = new PriorityQueue<>();
        for (int num : nums) {
            minHeap.add(num);
            if (minHeap.size() > k) minHeap.poll();
        }
        return minHeap.peek();
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int k = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        System.out.println(findKthLargest(nums, k));
        sc.close();
    }
}`;

function runKthBuggy(input: string): string {
  const v = ints(input);
  const n = v[0] ?? 0;
  const k = v[1] ?? 0;
  const nums = v.slice(2, 2 + n);
  void k;
  if (!nums.length) return '-1';
  // The buggy heap is never trimmed, so peek() returns the smallest of all values.
  return String(Math.min(...nums));
}

/* 22. Height of a binary tree — Capgemini debugging pattern: Trees */
const javaTreeBuggy = `import java.util.*;

public class Main {
    static class Node {
        int val; Node left, right;
        Node(int v) { val = v; }
    }
    static Node build(Queue<Integer> q) {
        if (q.isEmpty()) return null;
        Integer v = q.poll();
        if (v == -1) return null;
        Node node = new Node(v);
        node.left = build(q);
        node.right = build(q);
        return node;
    }
    static int height(Node root) {
        if (root == null) return 0;
        int leftHeight = height(root.left);
        int rightHeight = height(root.right);
        return leftHeight + rightHeight + 1;
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Queue<Integer> q = new ArrayDeque<>();
        while (sc.hasNextInt()) q.add(sc.nextInt());
        Node root = build(q);
        System.out.println(height(root));
        sc.close();
    }
}`;

const javaTreeFixed = `import java.util.*;

public class Main {
    static class Node {
        int val; Node left, right;
        Node(int v) { val = v; }
    }
    static Node build(Queue<Integer> q) {
        if (q.isEmpty()) return null;
        Integer v = q.poll();
        if (v == -1) return null;
        Node node = new Node(v);
        node.left = build(q);
        node.right = build(q);
        return node;
    }
    static int height(Node root) {
        if (root == null) return 0;
        int leftHeight = height(root.left);
        int rightHeight = height(root.right);
        return 1 + Math.max(leftHeight, rightHeight);
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Queue<Integer> q = new ArrayDeque<>();
        while (sc.hasNextInt()) q.add(sc.nextInt());
        Node root = build(q);
        System.out.println(height(root));
        sc.close();
    }
}`;

function runTreeBuggy(input: string): string {
  const v = ints(input);
  let i = 0;
  const build = (): { left: unknown; right: unknown } | null => {
    if (i >= v.length) return null;
    const val = v[i++];
    if (val === -1) return null;
    const node = { left: null as unknown, right: null as unknown };
    node.left = build();
    node.right = build();
    return node;
  };
  const root = build();
  const height = (node: { left: unknown; right: unknown } | null): number => {
    if (node === null) return 0;
    const l = height(node.left as { left: unknown; right: unknown } | null);
    const r = height(node.right as { left: unknown; right: unknown } | null);
    return l + r + 1;
  };
  return String(height(root));
}

/* 23. First non-repeating character — Capgemini common coding question */
const javaUniqueBuggy = `import java.util.*;

public class Main {
    static char firstUnique(String s) {
        Map<Character, Integer> freq = new HashMap<>();
        for (char c : s.toCharArray()) {
            freq.put(c, 1);
        }
        for (int i = s.length() - 1; i >= 0; i--) {
            char c = s.charAt(i);
            if (freq.get(c) == 1) return c;
        }
        return '_';
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.nextLine();
        System.out.println(firstUnique(s));
        sc.close();
    }
}`;

const javaUniqueFixed = `import java.util.*;

public class Main {
    static char firstUnique(String s) {
        Map<Character, Integer> freq = new HashMap<>();
        for (char c : s.toCharArray()) {
            freq.put(c, freq.getOrDefault(c, 0) + 1);
        }
        for (char c : s.toCharArray()) {
            if (freq.get(c) == 1) return c;
        }
        return '_';
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.nextLine();
        System.out.println(firstUnique(s));
        sc.close();
    }
}`;

function runUniqueBuggy(input: string): string {
  const s = input.replace(/\r?\n$/, '');
  if (s.length === 0) return '_';
  // Every character's count is overwritten with 1, and the loop scans from the end,
  // so the last character is always reported as the first unique one.
  return s[s.length - 1];
}

/* 24. Validate a BST — Capgemini debugging pattern: Trees */
const javaBstBuggy = `import java.util.*;

public class Main {
    static class Node {
        int val; Node left, right;
        Node(int v) { val = v; }
    }
    static Node build(Queue<Integer> q) {
        if (q.isEmpty()) return null;
        Integer v = q.poll();
        if (v == -1) return null;
        Node node = new Node(v);
        node.left = build(q);
        node.right = build(q);
        return node;
    }
    static boolean isBST(Node root, long min, long max) {
        if (root == null) return true;
        if (root.val < min || root.val > max) return false;
        return isBST(root.left, min, root.val) && isBST(root.right, root.val, max);
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Queue<Integer> q = new ArrayDeque<>();
        while (sc.hasNextInt()) q.add(sc.nextInt());
        Node root = build(q);
        System.out.println(isBST(root, Long.MIN_VALUE, Long.MAX_VALUE) ? "YES" : "NO");
        sc.close();
    }
}`;

const javaBstFixed = `import java.util.*;

public class Main {
    static class Node {
        int val; Node left, right;
        Node(int v) { val = v; }
    }
    static Node build(Queue<Integer> q) {
        if (q.isEmpty()) return null;
        Integer v = q.poll();
        if (v == -1) return null;
        Node node = new Node(v);
        node.left = build(q);
        node.right = build(q);
        return node;
    }
    static boolean isBST(Node root, long min, long max) {
        if (root == null) return true;
        if (root.val <= min || root.val >= max) return false;
        return isBST(root.left, min, root.val) && isBST(root.right, root.val, max);
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Queue<Integer> q = new ArrayDeque<>();
        while (sc.hasNextInt()) q.add(sc.nextInt());
        Node root = build(q);
        System.out.println(isBST(root, Long.MIN_VALUE, Long.MAX_VALUE) ? "YES" : "NO");
        sc.close();
    }
}`;

function runBstBuggy(input: string): string {
  const v = ints(input);
  let i = 0;
  const build = (): { val: number; left: unknown; right: unknown } | null => {
    if (i >= v.length) return null;
    const val = v[i++];
    if (val === -1) return null;
    const node = { val, left: null as unknown, right: null as unknown };
    node.left = build();
    node.right = build();
    return node;
  };
  const root = build();
  const isBST = (node: { val: number; left: unknown; right: unknown } | null, min: number, max: number): boolean => {
    if (node === null) return true;
    if (node.val < min || node.val > max) return false;
    return isBST(node.left as { val: number; left: unknown; right: unknown } | null, min, node.val)
      && isBST(node.right as { val: number; left: unknown; right: unknown } | null, node.val, max);
  };
  return isBST(root, -Infinity, Infinity) ? 'YES' : 'NO';
}

/* 25. Two Sum — Capgemini common arrays question */
const javaTwoSumBuggy = `import java.util.*;

public class Main {
    static int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            seen.put(nums[i], i);
            Integer j = seen.get(target - nums[i]);
            if (j != null) return new int[]{j, i};
        }
        return new int[]{-1, -1};
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int target = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        int[] res = twoSum(nums, target);
        System.out.println(res[0] + " " + res[1]);
        sc.close();
    }
}`;

const javaTwoSumFixed = `import java.util.*;

public class Main {
    static int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> seen = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            Integer j = seen.get(target - nums[i]);
            if (j != null) return new int[]{j, i};
            seen.put(nums[i], i);
        }
        return new int[]{-1, -1};
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int target = sc.nextInt();
        int[] nums = new int[n];
        for (int i = 0; i < n; i++) nums[i] = sc.nextInt();
        int[] res = twoSum(nums, target);
        System.out.println(res[0] + " " + res[1]);
        sc.close();
    }
}`;

function runTwoSumBuggy(input: string): string {
  const v = ints(input);
  const n = v[0] ?? 0;
  const target = v[1] ?? 0;
  const nums = v.slice(2, 2 + n);
  const seen = new Map<number, number>();
  for (let i = 0; i < n; i++) {
    seen.set(nums[i], i);
    const j = seen.get(target - nums[i]);
    if (j !== undefined) return `${j} ${i}`;
  }
  return '-1 -1';
}

/* 26. Merge two sorted arrays — Capgemini 2026 interview (reported) */
const javaMergeBuggy = `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int m = sc.nextInt();
        int[] b = new int[m];
        for (int i = 0; i < m; i++) b[i] = sc.nextInt();

        int[] res = new int[n + m];
        int i = 0, j = 0, k = 0;
        while (i < n && j < m) {
            if (a[i] <= b[j]) res[k++] = a[i++];
            else res[k++] = b[j++];
        }
        while (i < n - 1) res[k++] = a[i++];
        while (j < m - 1) res[k++] = b[j++];

        for (int x = 0; x < k; x++) {
            if (x > 0) System.out.print(" ");
            System.out.print(res[x]);
        }
        System.out.println();
        sc.close();
    }
}`;

const javaMergeFixed = javaMergeBuggy
  .replace('while (i < n - 1) res[k++] = a[i++];', 'while (i < n) res[k++] = a[i++];')
  .replace('while (j < m - 1) res[k++] = b[j++];', 'while (j < m) res[k++] = b[j++];');

function runMergeBuggy(input: string): string {
  const v = ints(input);
  let p = 0;
  const n = v[p++] ?? 0;
  const a = v.slice(p, p + n).concat(Array(n).fill(0)).slice(0, n);
  p += n;
  const m = v[p++] ?? 0;
  const b = v.slice(p, p + m).concat(Array(m).fill(0)).slice(0, m);
  const res: number[] = [];
  let i = 0, j = 0;
  while (i < n && j < m) {
    if (a[i] <= b[j]) res.push(a[i++]);
    else res.push(b[j++]);
  }
  while (i < n - 1) res.push(a[i++]);
  while (j < m - 1) res.push(b[j++]);
  return res.join(' ');
}

/* 27. Transpose a matrix — Capgemini matrix practice question */
const javaTransposeBuggy = `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int r = sc.nextInt();
        int c = sc.nextInt();
        int[][] a = new int[r][c];
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++) a[i][j] = sc.nextInt();

        int[][] t = new int[r][c];
        for (int i = 0; i < r; i++)
            for (int j = 0; j < c; j++)
                t[j][i] = a[i][j];

        for (int i = 0; i < c; i++) {
            for (int j = 0; j < r; j++) {
                if (j > 0) System.out.print(" ");
                System.out.print(t[i][j]);
            }
            System.out.println();
        }
        sc.close();
    }
}`;

const javaTransposeFixed = javaTransposeBuggy.replace('int[][] t = new int[r][c];', 'int[][] t = new int[c][r];');

function runTransposeBuggy(input: string): string {
  const v = ints(input);
  const r = v[0] ?? 0, c = v[1] ?? 0;
  if (r !== c) return '';
  const a: number[][] = [];
  let p = 2;
  for (let i = 0; i < r; i++) { a.push(v.slice(p, p + c)); p += c; }
  const t: number[][] = Array.from({ length: c }, () => Array(r).fill(0));
  for (let i = 0; i < r; i++) for (let j = 0; j < c; j++) t[j][i] = a[i][j];
  return t.map((row) => row.join(' ')).join('\n');
}

/* 28. Maximum consecutive character — Capgemini 2026 coding list (Tech6Sense) */
const javaMaxConsecBuggy = `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.nextLine().trim();
        char best = s.charAt(0);
        int bestCount = 0;
        int count = 1;
        for (int i = 0; i < s.length(); i++) {
            if (i > 0 && s.charAt(i) == s.charAt(i - 1)) count++;
            else count = 0;
            if (count >= bestCount) {
                bestCount = count;
                best = s.charAt(i);
            }
        }
        System.out.println(best + "" + bestCount);
        sc.close();
    }
}`;

const javaMaxConsecFixed = `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.nextLine().trim();
        char best = s.charAt(0);
        int bestCount = 1;
        int count = 1;
        for (int i = 1; i < s.length(); i++) {
            if (s.charAt(i) == s.charAt(i - 1)) count++;
            else count = 1;
            if (count > bestCount) {
                bestCount = count;
                best = s.charAt(i);
            }
        }
        System.out.println(best + "" + bestCount);
        sc.close();
    }
}`;

function runMaxConsecBuggy(input: string): string {
  const s = input.trim();
  let best = s[0];
  let bestCount = 0;
  let count = 1;
  for (let i = 0; i < s.length; i++) {
    if (i > 0 && s[i] === s[i - 1]) count++;
    else count = 0;
    if (count >= bestCount) {
      bestCount = count;
      best = s[i];
    }
  }
  return best + String(bestCount);
}

/* 29. Prime String Check — Capgemini 2026 coding list (Tech6Sense Batch 1) */
const javaPrimeStringBuggy = `import java.util.*;

public class Main {
    static boolean isPrime(int n) {
        if (n < 2) return false;
        for (int i = 2; i * i < n; i++) {
            if (n % i == 0) return false;
        }
        return true;
    }
    static boolean isPrimeString(String s) {
        if (s.isEmpty()) return false;
        int sum = 0;
        for (int i = 0; i < s.length(); i++) sum += (int) s.charAt(i);
        return isPrime(sum);
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.nextLine().trim();
        System.out.println(isPrimeString(s) ? "YES" : "NO");
        sc.close();
    }
}`;

const javaPrimeStringFixed = `import java.util.*;

public class Main {
    static boolean isPrime(int n) {
        if (n < 2) return false;
        for (int i = 2; i * i <= n; i++) {
            if (n % i == 0) return false;
        }
        return true;
    }
    static boolean isPrimeString(String s) {
        if (s.isEmpty()) return false;
        int sum = 0;
        for (int i = 0; i < s.length(); i++) sum += (int) s.charAt(i);
        return isPrime(sum) && isPrime(s.length());
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.nextLine().trim();
        System.out.println(isPrimeString(s) ? "YES" : "NO");
        sc.close();
    }
}`;

function runPrimeStringBuggy(input: string): string {
  const s = input.trim();
  const isPrime = (n: number): boolean => {
    if (n < 2) return false;
    for (let i = 2; i * i < n; i++) if (n % i === 0) return false;
    return true;
  };
  if (!s.length) return 'NO';
  let sum = 0;
  for (let i = 0; i < s.length; i++) sum += s.charCodeAt(i);
  return isPrime(sum) ? 'YES' : 'NO';
}

/* 30. Fibonacci series — Capgemini OA Oct 2025 / interview basic logic */
const javaFibBuggy = `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int a = 1, b = 1;
        for (int i = 0; i < n; i++) {
            if (i > 0) System.out.print(" ");
            System.out.print(a);
            int c = a + b;
            a = b;
            b = c;
        }
        System.out.println();
        sc.close();
    }
}`;

const javaFibFixed = `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        long a = 0, b = 1;
        for (int i = 0; i < n; i++) {
            if (i > 0) System.out.print(" ");
            System.out.print(a);
            long c = a + b;
            a = b;
            b = c;
        }
        System.out.println();
        sc.close();
    }
}`;

function runFibBuggy(input: string): string {
  const n = ints(input)[0] ?? 0;
  const out: string[] = [];
  let a = 1, b = 1;
  for (let i = 0; i < n; i++) {
    out.push(String(a));
    const c = (a + b) | 0;
    a = b;
    b = c;
  }
  return out.join(' ');
}

export const JAVA_QUESTIONS: RawProgram[] = [
  {
    id: 'java-kth-largest',
    title: 'Kth Largest Element (Min-Heap)',
    lang: 'Java',
    topic: 'Heaps · PriorityQueue',
    askedIn: 'Capgemini debugging pattern · Advanced DSA',
    difficulty: 'Medium',
    problem:
      'Given an integer array and an integer k, return the kth largest element in the array. If k is less than 1 or greater than the number of elements, return -1.',
    signature: 'findKthLargest(nums, k)\n\nstdin:\nn k\nnums[0..n-1]',
    notes: ['Return -1 if k <= 0 or k > nums.length.', 'Duplicates count as separate elements.', 'A min-heap of size k keeps the kth largest at its root.'],
    constraints: ['1 ≤ n ≤ 100000', '-10^9 ≤ nums[i] ≤ 10^9'],
    sampleInput: '6 2\n3 2 1 5 6 4',
    sampleOutput: '5',
    buggyCode: javaKthBuggy,
    fixedCode: javaKthFixed,
    run: runKthBuggy,
    tests: [
      { input: '6 2\n3 2 1 5 6 4', expected: '5' },
      { input: '6 1\n3 2 1 5 6 4', expected: '6' },
      { input: '6 6\n3 2 1 5 6 4', expected: '1' },
      { input: '4 2\n3 3 1 2', expected: '3' },
      { input: '6 0\n3 2 1 5 6 4', expected: '-1' },
      { input: '6 7\n3 2 1 5 6 4', expected: '-1' },
    ],
    faultyMarkers: ['static int findKthLargest(int[] nums, int k) {', 'minHeap.add(num);'],
    hint: 'The heap must never grow past k, and invalid k values need an early return.',
    explanation:
      'Two bugs: the heap grows to n elements so peek() returns the smallest element instead of the kth largest — after adding each value, poll when minHeap.size() > k. Also there is no guard for invalid k; add if (nums == null || k <= 0 || k > nums.length) return -1; at the start.',
  },
  {
    id: 'java-tree-height',
    title: 'Height of a Binary Tree',
    lang: 'Java',
    topic: 'Trees · Recursion',
    askedIn: 'Capgemini debugging pattern · Trees (Java)',
    difficulty: 'Easy',
    problem:
      'The input is a preorder listing of a binary tree with -1 marking a NULL child. Print the height of the tree (number of nodes on the longest root-to-leaf path). An empty tree has height 0.',
    signature: 'height(root)\n\nstdin:\npreorder values with -1 for NULL',
    notes: ['Empty tree has height 0.', 'A single node has height 1.', 'Height follows the longest branch, not both branches added together.'],
    constraints: ['0 ≤ nodes ≤ 100000', '-10^9 ≤ val ≤ 10^9'],
    sampleInput: '1 2 4 8 -1 -1 -1 -1 3 -1 -1',
    sampleOutput: '4',
    buggyCode: javaTreeBuggy,
    fixedCode: javaTreeFixed,
    run: runTreeBuggy,
    tests: [
      { input: '1 2 4 8 -1 -1 -1 -1 3 -1 -1', expected: '4' },
      { input: '1 -1 -1', expected: '1' },
      { input: '-1', expected: '0' },
      { input: '1 2 -1 -1 3 -1 -1', expected: '2' },
    ],
    faultyMarkers: ['return leftHeight + rightHeight + 1;'],
    hint: 'Should the two child heights be added, or should you take the larger one?',
    explanation:
      'The recursive return adds both subtree heights, which counts nodes across two separate branches. Height is 1 + Math.max(leftHeight, rightHeight).',
  },
  {
    id: 'java-first-unique',
    title: 'First Non-Repeating Character',
    lang: 'Java',
    topic: 'Maps · Strings',
    askedIn: 'Capgemini common coding question (AI-assisted coding list)',
    difficulty: 'Easy',
    problem: 'Read a string and print its first character that occurs exactly once, or _ if none exists.',
    signature: 'firstUnique(s)\n\nstdin:\ns',
    notes: ['Return the first unique character in string order.', 'Return _ if every character repeats.'],
    constraints: ['1 ≤ |s| ≤ 100000', 's contains lowercase English letters.'],
    sampleInput: 'stress',
    sampleOutput: 't',
    buggyCode: javaUniqueBuggy,
    fixedCode: javaUniqueFixed,
    run: runUniqueBuggy,
    tests: [
      { input: 'stress', expected: 't' },
      { input: 'aabb', expected: '_' },
      { input: 'leetcode', expected: 'l' },
      { input: 'aabbcdd', expected: 'c' },
      { input: 'z', expected: 'z' },
    ],
    faultyMarkers: ['freq.put(c, 1);', 'for (int i = s.length() - 1; i >= 0; i--)'],
    hint: 'Is every occurrence counted? And does the second loop scan in the right direction?',
    explanation:
      'Two bugs: freq.put(c, 1) overwrites the count on every occurrence instead of incrementing it (use getOrDefault(c, 0) + 1), and the second loop walks the string backwards, returning the last candidate instead of the first. Iterate forward over s.toCharArray().',
  },
  {
    id: 'java-validate-bst',
    title: 'Validate a Binary Search Tree',
    lang: 'Java',
    topic: 'Trees · BST bounds',
    askedIn: 'Capgemini debugging pattern · Trees',
    difficulty: 'Medium',
    problem:
      'The input is a preorder listing of a binary tree with -1 marking NULL children. Print YES if it is a valid strict binary search tree (left subtree values strictly smaller, right subtree strictly larger; duplicates are not allowed), otherwise NO.',
    signature: 'isBST(root)\n\nstdin:\npreorder values with -1 for NULL',
    notes: ['Duplicate values make the tree invalid.', 'An empty tree is a valid BST.', 'Each node must respect bounds from all ancestors, not just its parent.'],
    constraints: ['0 ≤ nodes ≤ 100000', '-10^9 ≤ val ≤ 10^9'],
    sampleInput: '2 1 -1 -1 3 -1 -1',
    sampleOutput: 'YES',
    buggyCode: javaBstBuggy,
    fixedCode: javaBstFixed,
    run: runBstBuggy,
    tests: [
      { input: '2 1 -1 -1 3 -1 -1', expected: 'YES' },
      { input: '2 1 -1 -1 2 -1 -1', expected: 'NO' },
      { input: '5 -1 -1', expected: 'YES' },
      { input: '-1', expected: 'YES' },
      { input: '5 1 -1 -1 7 4 -1 -1 8 -1 -1', expected: 'NO' },
    ],
    faultyMarkers: ['if (root.val < min || root.val > max) return false;'],
    hint: 'Should a value equal to an ancestor bound be accepted or rejected in a strict BST?',
    explanation:
      'The bounds check uses < and >, so a duplicate equal to a bound slips through. A strict BST requires root.val > min and root.val < max; reject with if (root.val <= min || root.val >= max) return false.',
  },
  {
    id: 'java-two-sum',
    title: 'Two Sum',
    lang: 'Java',
    topic: 'Hash map · Arrays',
    askedIn: 'Capgemini AI-assisted coding practice list',
    difficulty: 'Easy',
    problem:
      'Given an array of integers and a target, return the indices of the two numbers that add up to the target. Exactly one valid pair exists. Print the two indices in increasing order, space-separated.',
    signature: 'twoSum(nums, target)\n\nstdin:\nn target\nnums[0..n-1]',
    notes: ['Do not use the same index twice.', 'Exactly one solution exists.'],
    constraints: ['2 ≤ n ≤ 100000', '-10^9 ≤ nums[i], target ≤ 10^9'],
    sampleInput: '4 9\n2 7 11 15',
    sampleOutput: '0 1',
    buggyCode: javaTwoSumBuggy,
    fixedCode: javaTwoSumFixed,
    run: runTwoSumBuggy,
    tests: [
      { input: '4 9\n2 7 11 15', expected: '0 1' },
      { input: '3 6\n3 2 4', expected: '1 2' },
      { input: '2 6\n3 3', expected: '0 1' },
      { input: '5 -8\n-1 -2 -3 -4 -5', expected: '2 4' },
    ],
    faultyMarkers: ['seen.put(nums[i], i);'],
    hint: 'Look up the complement before inserting the current number into the map.',
    explanation:
      'Putting nums[i] into the map before looking up target - nums[i] lets an element pair with itself: when 2 * nums[i] == target, seen.get(target - nums[i]) returns the index just inserted. Look up the complement first, then store the current index.',
  },
  {
    id: 'java-merge-sorted',
    title: 'Merge Two Sorted Arrays',
    lang: 'Java',
    topic: 'Two pointers',
    askedIn: 'Capgemini 2026 interview (reported)',
    difficulty: 'Easy',
    problem:
      'Read two sorted arrays and print their merged sorted order, space-separated. Either array may be empty.',
    signature: 'stdin:\nn\na[0..n-1]\nm\nb[0..m-1]',
    notes: ['Both input arrays are already sorted ascending.', 'Either or both arrays may be empty.', 'Keep duplicates.'],
    constraints: ['0 ≤ n, m ≤ 100000', '-10^9 ≤ a[i], b[i] ≤ 10^9'],
    sampleInput: '3\n1 3 5\n3\n2 4 6',
    sampleOutput: '1 2 3 4 5 6',
    buggyCode: javaMergeBuggy,
    fixedCode: javaMergeFixed,
    run: runMergeBuggy,
    tests: [
      { input: '3\n1 3 5\n3\n2 4 6', expected: '1 2 3 4 5 6' },
      { input: '0\n3\n1 2 3', expected: '1 2 3' },
      { input: '3\n1 2 3\n0', expected: '1 2 3' },
      { input: '3\n1 2 2\n2\n2 3', expected: '1 2 2 2 3' },
      { input: '1\n5\n3\n1 2 3', expected: '1 2 3 5' },
    ],
    faultyMarkers: ['while (i < n - 1) res[k++] = a[i++];', 'while (j < m - 1) res[k++] = b[j++];'],
    hint: 'Both tail-copy loops stop before the final element of the remaining array.',
    explanation:
      'After the main merge loop, one array still has elements left. The tail loops use i < n - 1 and j < m - 1, so the last leftover element is always dropped. They must be i < n and j < m.',
  },
  {
    id: 'java-transpose-matrix',
    title: 'Transpose a Matrix',
    lang: 'Java',
    topic: '2D arrays · Matrix',
    askedIn: 'Capgemini coding list · Matrix practice',
    difficulty: 'Easy',
    problem:
      'Read a matrix of r rows and c columns and print its transpose (c rows, r columns).',
    signature: 'stdin:\nr c\na[0][0] ... a[0][c-1]\n...',
    notes: ['Rows are space-separated; print each row on its own line.', 'Rectangular matrices must work, not only square ones.'],
    constraints: ['1 ≤ r, c ≤ 100', '-10^9 ≤ a[i][j] ≤ 10^9'],
    sampleInput: '2 3\n1 2 3\n4 5 6',
    sampleOutput: '1 4\n2 5\n3 6',
    buggyCode: javaTransposeBuggy,
    fixedCode: javaTransposeFixed,
    run: runTransposeBuggy,
    tests: [
      { input: '2 3\n1 2 3\n4 5 6', expected: '1 4\n2 5\n3 6' },
      { input: '2 2\n1 2\n3 4', expected: '1 3\n2 4' },
      { input: '1 4\n1 2 3 4', expected: '1\n2\n3\n4' },
      { input: '4 1\n1 2 3 4', expected: '1 2 3 4' },
    ],
    faultyMarkers: ['int[][] t = new int[r][c];'],
    hint: 'A transposed r × c matrix has c rows and r columns. Check the dimensions used for storage and output.',
    explanation:
      'The transpose must have c rows and r columns. In Java, allocating new int[r][c] and writing t[j][i] throws ArrayIndexOutOfBoundsException on rectangular input; in C/C++ the output loops still use r rows × c columns and print the wrong shape. Square matrices hide the bug.',
  },
  {
    id: 'java-max-consecutive',
    title: 'Maximum Consecutive Character',
    lang: 'Java',
    topic: 'Strings · Runs',
    askedIn: 'Capgemini 2026 coding list (Tech6Sense Batch 1)',
    difficulty: 'Easy',
    problem:
      'A string contains only lowercase letters. Find the first character that repeats consecutively the maximum number of times and print that character immediately followed by its count (for example c4).',
    signature: 'stdin:\ns',
    notes: ['If several characters tie for the longest run, choose the one that appears first.', 'Print no space between the character and the count.'],
    constraints: ['1 ≤ |s| ≤ 100000', 's contains lowercase English letters.'],
    sampleInput: 'aabbbccccdd',
    sampleOutput: 'c4',
    buggyCode: javaMaxConsecBuggy,
    fixedCode: javaMaxConsecFixed,
    run: runMaxConsecBuggy,
    tests: [
      { input: 'aabbbccccdd', expected: 'c4' },
      { input: 'aaabbc', expected: 'a3' },
      { input: 'abcd', expected: 'a1' },
      { input: 'aaabbb', expected: 'a3' },
      { input: 'zzzz', expected: 'z4' },
    ],
    faultyMarkers: ['else count = 0;', 'if (count >= bestCount)'],
    hint: 'What should a new run count start at, and should a tie replace the character found first?',
    explanation:
      'Starting a new run with count = 0 undercounts every run after the first. Use count = 1. Also count >= bestCount replaces the best on ties, keeping the last tied character; use strict > to keep the first.',
  },
  {
    id: 'java-prime-string',
    title: 'Prime String Check',
    lang: 'Java',
    topic: 'Math · Strings',
    askedIn: 'Capgemini 2026 coding list (Tech6Sense Batch 1)',
    difficulty: 'Easy',
    problem:
      'A string is called a "prime string" if its length is prime AND the sum of the ASCII values of its characters is prime. Print YES if it is a prime string, otherwise NO.',
    signature: 'isPrimeString(s)\n\nstdin:\ns',
    notes: ['Both the length and the ASCII sum must be prime.', '0 and 1 are not prime.', 'Check the square-root bound carefully for perfect squares.'],
    constraints: ['1 ≤ |s| ≤ 10000', 's contains lowercase English letters.'],
    sampleInput: 'ad',
    sampleOutput: 'YES',
    buggyCode: javaPrimeStringBuggy,
    fixedCode: javaPrimeStringFixed,
    run: runPrimeStringBuggy,
    tests: [
      { input: 'ad', expected: 'YES' },
      { input: 'aaab', expected: 'NO' },
      { input: 'wzx', expected: 'NO' },
      { input: 'abc', expected: 'NO' },
      { input: 'z', expected: 'NO' },
    ],
    faultyMarkers: ['i * i < n', 'return isPrime(sum);'],
    hint: 'You must test two numbers, and the prime loop must test the exact square root.',
    explanation:
      'isPrimeString only checks the ASCII sum — it also needs isPrime(s.length()). Inside isPrime, the loop condition i * i < n never tests i = sqrt(n), so perfect-square sums like 361 (19²) are wrongly called prime; use i * i <= n.',
  },
  {
    id: 'java-fibonacci',
    title: 'Fibonacci Series',
    lang: 'Java',
    topic: 'Loops · Numbers',
    askedIn: 'Capgemini OA Oct 2025 / interview basic logic',
    difficulty: 'Easy',
    problem:
      'Read n and print the first n Fibonacci numbers starting from 0 and 1, space-separated: 0 1 1 2 3 5 …',
    signature: 'stdin:\nn',
    notes: ['The series starts with 0, then 1.', 'n may be as large as 50, so use 64-bit integers.'],
    constraints: ['1 ≤ n ≤ 50'],
    sampleInput: '6',
    sampleOutput: '0 1 1 2 3 5',
    buggyCode: javaFibBuggy,
    fixedCode: javaFibFixed,
    run: runFibBuggy,
    tests: [
      { input: '6', expected: fibFirst(6) },
      { input: '1', expected: fibFirst(1) },
      { input: '2', expected: fibFirst(2) },
      { input: '10', expected: fibFirst(10) },
      { input: '48', expected: fibFirst(48) },
    ],
    faultyMarkers: ['int a = 1, b = 1;', 'int c = a + b;'],
    hint: 'Check the two starting values and the integer type used as terms grow.',
    explanation:
      'The series must start with 0, 1, not 1, 1. Also int overflows past Fibonacci(46) (2,971,215,073 > 2^31 - 1); use long for a, b and the next term.',
  },
];
