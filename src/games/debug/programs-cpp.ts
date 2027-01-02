import type { RawProgram } from './programs';

const ints = (s: string) => s.trim().split(/\s+/).filter(Boolean).map(Number);

/* 11. Alternating Odd/Even Sequence Counter — reported 28 Sept 2026 drive */
const cppParityBuggy = `#include <iostream>
#include <vector>
#include <cstdlib>
using namespace std;

int checkAlternatingSequence(int n, const vector<int>& arr) {
    if (n == 0) return 0;
    int expectedParity = 0;
    int count = 0;
    for (int i = 0; i < n; i++) {
        int currentParity = arr[i] % 2;
        if (currentParity == expectedParity) {
            count++;
            expectedParity = 1 - expectedParity;
        } else {
            expectedParity = (expectedParity == 1) ? 0 : 1;
        }
    }
    return count;
}

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<int> arr(n);
    for (int i = 0; i < n; i++) cin >> arr[i];
    cout << checkAlternatingSequence(n, arr) << endl;
    return 0;
}`;

const cppParityFixed = `#include <iostream>
#include <vector>
#include <cstdlib>
using namespace std;

int checkAlternatingSequence(int n, const vector<int>& arr) {
    if (n == 0) return 0;
    int expectedParity = 1;
    int count = 0;
    for (int i = 0; i < n; i++) {
        int currentParity = abs(arr[i]) % 2;
        if (currentParity == expectedParity) {
            count++;
            expectedParity = 1 - expectedParity;
        } else {
            break;
        }
    }
    return count;
}

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<int> arr(n);
    for (int i = 0; i < n; i++) cin >> arr[i];
    cout << checkAlternatingSequence(n, arr) << endl;
    return 0;
}`;

function runParityBuggy(input: string): string {
  const v = ints(input);
  const n = v[0] ?? 0;
  const arr = v.slice(1, 1 + n);
  if (n === 0) return '0';
  let expectedParity = 0;
  let count = 0;
  for (let i = 0; i < n; i++) {
    const currentParity = arr[i] % 2;
    if (currentParity === expectedParity) {
      count++;
      expectedParity = 1 - expectedParity;
    } else {
      expectedParity = expectedParity === 1 ? 0 : 1;
    }
  }
  return String(count);
}

/* 12. Longest +1 path in a matrix — Capgemini 2023 OA & June 2026 Senior Analyst */
const cppPlusOneBuggy = `#include <bits/stdc++.h>
using namespace std;

int dr[4] = {-1, 1, 0, 0};
int dc[4] = {0, 0, -1, -1};

int dfs(vector<vector<int>>& g, vector<vector<int>>& memo, int r, int c, int n) {
    if (memo[r][c] != -1) return memo[r][c];
    int best = 1;
    for (int d = 0; d < 4; d++) {
        int nr = r + dr[d], nc = c + dc[d];
        if (nr < 0 || nc < 0 || nr >= n || nc >= n) continue;
        if (g[nr][nc] == g[r][c] + 1) {
            best = dfs(g, memo, nr, nc, n);
        }
    }
    memo[r][c] = best;
    return best;
}

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<vector<int>> g(n, vector<int>(n));
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++) cin >> g[i][j];
    vector<vector<int>> memo(n, vector<int>(n, -1));
    int ans = 1;
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            ans = max(ans, dfs(g, memo, i, j, n));
    cout << ans << endl;
    return 0;
}`;

const cppPlusOneFixed = `#include <bits/stdc++.h>
using namespace std;

int dr[4] = {-1, 1, 0, 0};
int dc[4] = {0, 0, -1, 1};

int dfs(vector<vector<int>>& g, vector<vector<int>>& memo, int r, int c, int n) {
    if (memo[r][c] != -1) return memo[r][c];
    int best = 1;
    for (int d = 0; d < 4; d++) {
        int nr = r + dr[d], nc = c + dc[d];
        if (nr < 0 || nc < 0 || nr >= n || nc >= n) continue;
        if (g[nr][nc] == g[r][c] + 1) {
            best = max(best, 1 + dfs(g, memo, nr, nc, n));
        }
    }
    memo[r][c] = best;
    return best;
}

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<vector<int>> g(n, vector<int>(n));
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++) cin >> g[i][j];
    vector<vector<int>> memo(n, vector<int>(n, -1));
    int ans = 1;
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++)
            ans = max(ans, dfs(g, memo, i, j, n));
    cout << ans << endl;
    return 0;
}`;

function runPlusOneBuggy(input: string): string {
  const v = ints(input);
  const n = v[0] ?? 0;
  const g: number[][] = [];
  let p = 1;
  for (let i = 0; i < n; i++) { g.push(v.slice(p, p + n)); p += n; }
  const dr = [-1, 1, 0, 0];
  const dc = [0, 0, -1, -1];
  const memo: number[][] = Array.from({ length: n }, () => Array(n).fill(-1));
  const dfs = (r: number, c: number): number => {
    if (memo[r][c] !== -1) return memo[r][c];
    let best = 1;
    for (let d = 0; d < 4; d++) {
      const nr = r + dr[d], nc = c + dc[d];
      if (nr < 0 || nc < 0 || nr >= n || nc >= n) continue;
      if (g[nr][nc] === g[r][c] + 1) {
        best = dfs(nr, nc);
      }
    }
    memo[r][c] = best;
    return best;
  };
  let ans = 1;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) ans = Math.max(ans, dfs(i, j));
  return String(n === 0 ? 0 : ans);
}

/* 13. Elements removed from A→B and B→C — Capgemini June 2026 Senior Analyst */
const cppRemovedBuggy = `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    long long sa = 0, sb = 0, sc = 0, x;
    for (int i = 0; i < n; i++) { cin >> x; sa += x; }
    for (int i = 0; i < n - 1; i++) { cin >> x; sb += x; }
    for (int i = 0; i < n - 2; i++) { cin >> x; sc += x; }

    int first = (int)(sa - sb);
    long long second = sa - sc;

    cout << first << " " << second << endl;
    return 0;
}`;

const cppRemovedFixed = cppRemovedBuggy
  .replace('int first = (int)(sa - sb);', 'long long first = sa - sb;')
  .replace('long long second = sa - sc;', 'long long second = sb - sc;');

function runRemovedBuggy(input: string): string {
  const v = ints(input);
  const n = v[0] ?? 0;
  let p = 1;
  let sa = 0, sb = 0, sc = 0;
  for (let i = 0; i < n; i++) sa += v[p++] ?? 0;
  for (let i = 0; i < n - 1; i++) sb += v[p++] ?? 0;
  for (let i = 0; i < n - 2; i++) sc += v[p++] ?? 0;
  const first = (sa - sb) | 0;
  const second = sa - sc;
  return `${first} ${second}`;
}

/* 14. Wolves and Warrior — Capgemini OA Oct 2025 */
const cppWolvesBuggy = `#include <bits/stdc++.h>
using namespace std;

long long minAttacks(vector<long long> groups) {
    long long total = 0;
    for (long long g : groups) total += g;
    long long budget = total / 2;
    sort(groups.begin(), groups.end());
    long long saved = 0;
    for (long long g : groups) {
        if (budget <= 0) break;
        long long use = min(g, budget);
        saved += use;
        budget -= use;
    }
    return total - saved;
}

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<long long> groups(n);
    for (int i = 0; i < n; i++) cin >> groups[i];
    cout << minAttacks(groups) << endl;
    return 0;
}`;

const cppWolvesFixed = `#include <bits/stdc++.h>
using namespace std;

long long minAttacks(vector<long long> groups) {
    long long total = 0;
    for (long long g : groups) total += g;
    long long budget = total / 2;
    sort(groups.rbegin(), groups.rend());
    long long saved = 0;
    for (long long g : groups) {
        if (budget <= 0) break;
        long long use = min(g, budget);
        saved += use - 1;
        budget -= use;
    }
    return total - saved;
}

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<long long> groups(n);
    for (int i = 0; i < n; i++) cin >> groups[i];
    cout << minAttacks(groups) << endl;
    return 0;
}`;

function runWolvesBuggy(input: string): string {
  const v = ints(input);
  const n = v[0] ?? 0;
  const groups = v.slice(1, 1 + n);
  const total = groups.reduce((a, b) => a + b, 0);
  let budget = Math.floor(total / 2);
  groups.sort((a, b) => a - b);
  let saved = 0;
  for (const g of groups) {
    if (budget <= 0) break;
    const use = Math.min(g, budget);
    saved += use;
    budget -= use;
  }
  return String(total - saved);
}

/* 15. Move special characters to the end — Capgemini Jan 2024 Differential Analyst */
const cppSpecialBuggy = `#include <bits/stdc++.h>
using namespace std;

string moveSpecial(string s) {
    string keep = "", special = "";
    for (char ch : s) {
        if (isalpha((unsigned char)ch)) {
            keep += ch;
        } else {
            special = ch + special;
        }
    }
    return keep + special;
}

int main() {
    string s;
    getline(cin, s);
    cout << moveSpecial(s) << endl;
    return 0;
}`;

const cppSpecialFixed = `#include <bits/stdc++.h>
using namespace std;

string moveSpecial(string s) {
    string keep = "", special = "";
    for (char ch : s) {
        if (isalnum((unsigned char)ch)) {
            keep += ch;
        } else {
            special += ch;
        }
    }
    return keep + special;
}

int main() {
    string s;
    getline(cin, s);
    cout << moveSpecial(s) << endl;
    return 0;
}`;

function runSpecialBuggy(input: string): string {
  const s = input.replace(/\r?\n$/, '');
  let keep = '';
  let special = '';
  for (const ch of s) {
    if (/^[A-Za-z]$/.test(ch)) keep += ch;
    else special = ch + special;
  }
  return keep + special;
}

/* 16. Height of a binary tree — Capgemini debugging topic: Trees */
const cppTreeBuggy = `#include <bits/stdc++.h>
using namespace std;

struct Node {
    int val;
    Node* left;
    Node* right;
    Node(int v) : val(v), left(NULL), right(NULL) {}
};

Node* build(istream& in) {
    int v;
    if (!(in >> v)) return NULL;
    if (v == -1) return NULL;
    Node* node = new Node(v);
    node->left = build(in);
    node->right = build(in);
    return node;
}

int height(Node* root) {
    if (root == NULL) return 1;
    int leftHeight = height(root->left);
    int rightHeight = height(root->right);
    return leftHeight + rightHeight + 1;
}

int main() {
    Node* root = build(cin);
    cout << height(root) << endl;
    return 0;
}`;

const cppTreeFixed = `#include <bits/stdc++.h>
using namespace std;

struct Node {
    int val;
    Node* left;
    Node* right;
    Node(int v) : val(v), left(NULL), right(NULL) {}
};

Node* build(istream& in) {
    int v;
    if (!(in >> v)) return NULL;
    if (v == -1) return NULL;
    Node* node = new Node(v);
    node->left = build(in);
    node->right = build(in);
    return node;
}

int height(Node* root) {
    if (root == NULL) return 0;
    int leftHeight = height(root->left);
    int rightHeight = height(root->right);
    return 1 + max(leftHeight, rightHeight);
}

int main() {
    Node* root = build(cin);
    cout << height(root) << endl;
    return 0;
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
    if (node === null) return 1;
    const l = height(node.left as { left: unknown; right: unknown } | null);
    const r = height(node.right as { left: unknown; right: unknown } | null);
    return l + r + 1;
  };
  return String(height(root));
}

/* 17. Detect a cycle in a directed graph — Capgemini debugging topic: Graphs */
const cppCycleBuggy = `#include <bits/stdc++.h>
using namespace std;

bool dfs(int u, vector<vector<int>>& adj, vector<int>& visited) {
    visited[u] = 1;
    for (int v : adj[u]) {
        if (visited[v]) return true;
        if (dfs(v, adj, visited)) return true;
    }
    return false;
}

int main() {
    int V, E;
    if (!(cin >> V >> E)) return 0;
    vector<vector<int>> adj(V);
    for (int i = 0; i < E; i++) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
    }
    vector<int> visited(V, 0);
    bool cycle = false;
    for (int i = 0; i < V && !cycle; i++) {
        if (!visited[i] && dfs(i, adj, visited)) cycle = true;
    }
    cout << (cycle ? "YES" : "NO") << endl;
    return 0;
}`;

const cppCycleFixed = `#include <bits/stdc++.h>
using namespace std;

bool dfs(int u, vector<vector<int>>& adj, vector<int>& visited, vector<int>& inStack) {
    visited[u] = 1;
    inStack[u] = 1;
    for (int v : adj[u]) {
        if (!visited[v]) {
            if (dfs(v, adj, visited, inStack)) return true;
        } else if (inStack[v]) {
            return true;
        }
    }
    inStack[u] = 0;
    return false;
}

int main() {
    int V, E;
    if (!(cin >> V >> E)) return 0;
    vector<vector<int>> adj(V);
    for (int i = 0; i < E; i++) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
    }
    vector<int> visited(V, 0), inStack(V, 0);
    bool cycle = false;
    for (int i = 0; i < V && !cycle; i++) {
        if (!visited[i] && dfs(i, adj, visited, inStack)) cycle = true;
    }
    cout << (cycle ? "YES" : "NO") << endl;
    return 0;
}`;

function runCycleBuggy(input: string): string {
  const v = ints(input);
  const V = v[0] ?? 0, E = v[1] ?? 0;
  const adj: number[][] = Array.from({ length: V }, () => []);
  let p = 2;
  for (let i = 0; i < E; i++) {
    const u = v[p++] ?? 0, w = v[p++] ?? 0;
    if (adj[u]) adj[u].push(w);
  }
  const visited = new Array(V).fill(0);
  const dfs = (u: number): boolean => {
    visited[u] = 1;
    for (const w of adj[u]) {
      if (visited[w]) return true;
      if (dfs(w)) return true;
    }
    return false;
  };
  let cycle = false;
  for (let i = 0; i < V && !cycle; i++) {
    if (!visited[i] && dfs(i)) cycle = true;
  }
  return cycle ? 'YES' : 'NO';
}

/* 18. BFS shortest path in an unweighted graph — Capgemini debugging topic: Graphs */
const cppBfsBuggy = `#include <bits/stdc++.h>
using namespace std;

int shortestPath(int n, vector<vector<int>>& adj, int src, int dst) {
    vector<int> dist(n, -1);
    queue<int> q;
    dist[src] = 0;
    q.push(src);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : adj[u]) {
            if (dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q.push(v);
            } else { dist[v] = dist[u] + 1; }
        }
    }
    return dist[dst];
}

int main() {
    int n, m;
    if (!(cin >> n >> m)) return 0;
    vector<vector<int>> adj(n);
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    int src, dst;
    cin >> src >> dst;
    cout << shortestPath(n, adj, src, dst) << endl;
    return 0;
}`;

const cppBfsFixed = `#include <bits/stdc++.h>
using namespace std;

int shortestPath(int n, vector<vector<int>>& adj, int src, int dst) {
    vector<int> dist(n, -1);
    queue<int> q;
    dist[src] = 0;
    q.push(src);
    while (!q.empty()) {
        int u = q.front();
        q.pop();
        for (int v : adj[u]) {
            if (dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q.push(v);
            }
        }
    }
    return dist[dst];
}

int main() {
    int n, m;
    if (!(cin >> n >> m)) return 0;
    vector<vector<int>> adj(n);
    for (int i = 0; i < m; i++) {
        int u, v;
        cin >> u >> v;
        adj[u].push_back(v);
        adj[v].push_back(u);
    }
    int src, dst;
    cin >> src >> dst;
    cout << shortestPath(n, adj, src, dst) << endl;
    return 0;
}`;

function runBfsBuggy(input: string): string {
  const v = ints(input);
  const n = v[0] ?? 0, m = v[1] ?? 0;
  const adj: number[][] = Array.from({ length: n }, () => []);
  let p = 2;
  for (let i = 0; i < m; i++) {
    const u = v[p++] ?? 0, w = v[p++] ?? 0;
    if (adj[u]) adj[u].push(w);
    if (adj[w]) adj[w].push(u);
  }
  const src = v[p++] ?? 0;
  const dst = v[p++] ?? 0;
  const dist = new Array(n).fill(-1);
  const q: number[] = [src];
  dist[src] = 0;
  let head = 0;
  while (head < q.length) {
    const u = q[head++];
    for (const w of adj[u]) {
      if (dist[w] === -1) {
        dist[w] = dist[u] + 1;
        q.push(w);
      } else {
        dist[w] = dist[u] + 1;
      }
    }
  }
  return String(dist[dst] ?? -1);
}

/* 19. Sliding window maximum — Capgemini debugging topic: Advanced DSA */
const cppWindowBuggy = `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, k;
    if (!(cin >> n >> k)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];

    deque<int> dq;
    vector<int> out;
    for (int i = 0; i < n; i++) {
        while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back();
        dq.push_back(i);
        if (i >= k - 1) out.push_back(a[dq.front()]);
    }
    for (int i = 0; i < (int)out.size(); i++) {
        if (i) cout << " ";
        cout << out[i];
    }
    cout << endl;
    return 0;
}`;

const cppWindowFixed = `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, k;
    if (!(cin >> n >> k)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];

    deque<int> dq;
    vector<int> out;
    for (int i = 0; i < n; i++) {
        while (!dq.empty() && dq.front() <= i - k) dq.pop_front();
        while (!dq.empty() && a[dq.back()] <= a[i]) dq.pop_back();
        dq.push_back(i);
        if (i >= k - 1) out.push_back(a[dq.front()]);
    }
    for (int i = 0; i < (int)out.size(); i++) {
        if (i) cout << " ";
        cout << out[i];
    }
    cout << endl;
    return 0;
}`;

function runWindowBuggy(input: string): string {
  const v = ints(input);
  const n = v[0] ?? 0, k = v[1] ?? 0;
  const a = v.slice(2, 2 + n);
  const dq: number[] = [];
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    while (dq.length && a[dq[dq.length - 1]] <= a[i]) dq.pop();
    dq.push(i);
    if (i >= k - 1) out.push(a[dq[0]]);
  }
  return out.join(' ');
}

/* 20. Longest balanced binary substring — Capgemini 2026 coding list (Tech6Sense) */
const cppBalancedBuggy = `#include <bits/stdc++.h>
using namespace std;

int longestBalanced(string s) {
    unordered_map<int, int> first;
    first[0] = 0;
    int bal = 0, best = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        bal += (s[i] == '1') ? 1 : -1;
        if (first.find(bal) != first.end()) {
            best = max(best, i - first[bal]);
        }
        first[bal] = i;
    }
    return best;
}

int main() {
    string s;
    if (!(cin >> s)) return 0;
    cout << longestBalanced(s) << endl;
    return 0;
}`;

const cppBalancedFixed = `#include <bits/stdc++.h>
using namespace std;

int longestBalanced(string s) {
    unordered_map<int, int> first;
    first[0] = -1;
    int bal = 0, best = 0;
    for (int i = 0; i < (int)s.size(); i++) {
        bal += (s[i] == '1') ? 1 : -1;
        if (first.find(bal) != first.end()) {
            best = max(best, i - first[bal]);
        } else {
            first[bal] = i;
        }
    }
    return best;
}

int main() {
    string s;
    if (!(cin >> s)) return 0;
    cout << longestBalanced(s) << endl;
    return 0;
}`;

function runBalancedBuggy(input: string): string {
  const s = input.trim();
  const first = new Map<number, number>();
  first.set(0, 0);
  let bal = 0;
  let best = 0;
  for (let i = 0; i < s.length; i++) {
    bal += s[i] === '1' ? 1 : -1;
    if (first.has(bal)) best = Math.max(best, i - first.get(bal)!);
    first.set(bal, i);
  }
  return String(best);
}

export const CPP_QUESTIONS: RawProgram[] = [
  {
    id: 'cpp-alternating-parity',
    title: 'Alternating Odd/Even Sequence Counter',
    lang: 'C++',
    topic: 'Arrays · Modular arithmetic',
    askedIn: 'Capgemini debugging assessment · 28 Sept 2026 (reported)',
    difficulty: 'Easy',
    problem:
      'Read N integers and count the length of the longest prefix that strictly follows Odd → Even → Odd → Even… Negative numbers must be handled correctly. Stop counting at the first element that breaks the pattern.',
    signature: 'checkAlternatingSequence(n, arr)\n\nstdin:\nn\narr[0..n-1]',
    notes: [
      'The sequence must start with an ODD number.',
      'Negative numbers are allowed; handle the sign correctly.',
      'Count only the valid prefix — the first mismatch ends the sequence.',
    ],
    constraints: ['0 ≤ n ≤ 100000', '-10^9 ≤ arr[i] ≤ 10^9'],
    sampleInput: '5\n1 2 3 4 5',
    sampleOutput: '5',
    buggyCode: cppParityBuggy,
    fixedCode: cppParityFixed,
    run: runParityBuggy,
    tests: [
      { input: '5\n1 2 3 4 5', expected: '5' },
      { input: '4\n-3 2 -5 4', expected: '4' },
      { input: '3\n2 1 4', expected: '0' },
      { input: '4\n1 2 4 5', expected: '2' },
      { input: '6\n7 -2 3 -8 9 -10', expected: '6' },
      { input: '4\n1 -2 -3 4', expected: '4' },
      { input: '0', expected: '0' },
    ],
    faultyMarkers: ['int expectedParity = 0;', 'int currentParity = arr[i] % 2;', '(expectedParity == 1)'],
    hint: 'Check the starting parity, how negative numbers behave with %, and what should happen after a mismatch.',
    explanation:
      'Three bugs: expectedParity must start at 1 (Odd), the parity of a negative number needs abs(arr[i]) % 2 because -3 % 2 is -1 in C++, and a mismatch must break out of the loop instead of toggling the expected parity and continuing.',
  },
  {
    id: 'cpp-matrix-plus-one',
    title: 'Longest +1 Path in a Matrix',
    lang: 'C++',
    topic: 'Matrix · Memoised DFS',
    askedIn: 'Capgemini OA 2023 & June 2026 Senior Analyst (repeated)',
    difficulty: 'Medium',
    problem:
      'Given an n × n matrix, find the number of cells in the longest path that starts at any cell and moves up, down, left or right, where every step lands on a value exactly 1 greater than the current cell.',
    signature: 'longestPlusOne(grid, n)\n\nstdin:\nn\ngrid[0..n-1][0..n-1]',
    notes: ['Every step must increase the value by exactly 1.', 'A single cell counts as a path of length 1.', 'Diagonal moves are not allowed.'],
    constraints: ['1 ≤ n ≤ 50', '-10^9 ≤ grid[i][j] ≤ 10^9'],
    sampleInput: '3\n1 2 9\n5 3 8\n4 6 7',
    sampleOutput: '4',
    buggyCode: cppPlusOneBuggy,
    fixedCode: cppPlusOneFixed,
    run: runPlusOneBuggy,
    tests: [
      { input: '3\n1 2 9\n5 3 8\n4 6 7', expected: '4' },
      { input: '1\n5', expected: '1' },
      { input: '2\n1 1\n1 1', expected: '1' },
      { input: '2\n1 2\n2 3', expected: '3' },
      { input: '2\n-1 0\n2 1', expected: '4' },
    ],
    faultyMarkers: ['int dc[4] = {0, 0, -1, -1};', 'best = dfs(g, memo, nr, nc, n);'],
    hint: 'Check all four directions, and whether the returned path length adds the current cell.',
    explanation:
      'The direction arrays only move up, down and left (right is duplicated as left), so paths needing a right move are missed. Also the recursive result overwrites best instead of taking max(best, 1 + dfs(...)), dropping both the current cell and any longer alternative.',
  },
  {
    id: 'cpp-removed-elements',
    title: 'Elements Removed From A and B',
    lang: 'C++',
    topic: 'Arrays · Sums',
    askedIn: 'Capgemini June 2026 Senior Analyst (reported)',
    difficulty: 'Easy',
    problem:
      'Three arrays of distinct integers are given: a has n elements, b is a with one element removed, and c is b with one more element removed. Print the two removed elements in order.',
    signature: 'stdin:\nn\na[0..n-1]\nb[0..n-2]\nc[0..n-3]',
    notes: ['Values can be negative or large — use 64-bit sums.', 'The removed elements are a\\b and b\\c, in that order.'],
    constraints: ['2 ≤ n ≤ 100000', '-10^10 ≤ value ≤ 10^10'],
    sampleInput: '5\n10 20 30 40 50\n10 30 40 50\n10 30 50',
    sampleOutput: '20 40',
    buggyCode: cppRemovedBuggy,
    fixedCode: cppRemovedFixed,
    run: runRemovedBuggy,
    tests: [
      { input: '5\n10 20 30 40 50\n10 30 40 50\n10 30 50', expected: '20 40' },
      { input: '4\n-5 0 7 3\n0 7 3\n0 7', expected: '-5 3' },
      { input: '2\n10 20\n10', expected: '20 10' },
      { input: '3\n4500000000 10 20\n10 20\n10', expected: '4500000000 20' },
      { input: '3\n5 1 9\n5 9\n5', expected: '1 9' },
    ],
    faultyMarkers: ['int first = (int)(sa - sb);', 'long long second = sa - sc;'],
    hint: 'Check the types used for the two removed values, and which two sums each value is computed from.',
    explanation:
      'The first removed element is cast to int, which truncates values outside 32-bit range — both results should be long long. The second element must come from sum(b) - sum(c), not sum(a) - sum(c).',
  },
  {
    id: 'cpp-wolves-warrior',
    title: 'Wolves and Warrior',
    lang: 'C++',
    topic: 'Greedy · Sorting',
    askedIn: 'Capgemini OA Oct 2025 (reported)',
    difficulty: 'Medium',
    problem:
      'Your power starts at 0. A normal attack kills one wolf from any group and increases power by 1. An ultimate attack kills all remaining wolves in one group if power is at least that remaining count, then resets power to 0. Given group sizes, find the minimum total number of attacks to kill all wolves.',
    signature: 'minAttacks(groups)\n\nstdin:\nn\ngroups[0..n-1]',
    notes: ['Ultimate attacks can kill at most half of all wolves in total.', 'Each ultimate attack still counts as one attack.', 'Greedily target the largest groups first.'],
    constraints: ['1 ≤ n ≤ 100000', '1 ≤ groups[i] ≤ 10^9'],
    sampleInput: '4\n1 1 3 1',
    sampleOutput: '4',
    buggyCode: cppWolvesBuggy,
    fixedCode: cppWolvesFixed,
    run: runWolvesBuggy,
    tests: [
      { input: '4\n1 1 3 1', expected: '4' },
      { input: '1\n3', expected: '3' },
      { input: '2\n3 3', expected: '4' },
      { input: '1\n1', expected: '1' },
      { input: '2\n2 2', expected: '3' },
      { input: '4\n5 1 1 1', expected: '5' },
    ],
    faultyMarkers: ['sort(groups.begin(), groups.end());', 'saved += use;'],
    hint: 'Which groups should use the ultimate first, and how many attacks does an ultimate actually save?',
    explanation:
      'Sorting ascending wastes the ultimate budget on the smallest groups; sort descending. Also an ultimate that kills use wolves replaces use normal attacks with one attack, so it saves use - 1 attacks, not use.',
  },
  {
    id: 'cpp-special-chars',
    title: 'Move Special Characters to the End',
    lang: 'C++',
    topic: 'Strings',
    askedIn: 'Capgemini Jan 2024 Differential Analyst drive (reported)',
    difficulty: 'Easy',
    problem:
      'Read one line of text and move every special character to the end, keeping the relative order of letters/digits first and special characters after them. A character is special if it is not an English letter or digit (spaces count as special).',
    signature: 'moveSpecial(s)\n\nstdin:\nline of text',
    notes: ['Letters and digits keep their original order at the front.', 'Special characters keep their original order at the end.'],
    constraints: ['0 ≤ |s| ≤ 10000', 'ASCII printable characters.'],
    sampleInput: 'a@b#c1!',
    sampleOutput: 'abc1@#!',
    buggyCode: cppSpecialBuggy,
    fixedCode: cppSpecialFixed,
    run: runSpecialBuggy,
    tests: [
      { input: 'a@b#c1!', expected: 'abc1@#!' },
      { input: '123$abc', expected: '123abc$' },
      { input: 'hello', expected: 'hello' },
      { input: '@#$', expected: '@#$' },
      { input: 'a b!', expected: 'ab !' },
      { input: 'a1b2', expected: 'a1b2' },
    ],
    faultyMarkers: ['isalpha((unsigned char)ch)', 'special = ch + special;'],
    hint: 'Should digits be treated as special? And does prepending preserve the order of specials?',
    explanation:
      'isalpha only accepts letters, so digits get pushed to the end — use isalnum so letters and digits both stay in front. Prepending each special (ch + special) reverses their order; append with special += ch instead.',
  },
  {
    id: 'cpp-tree-height',
    title: 'Height of a Binary Tree',
    lang: 'C++',
    topic: 'Trees · Recursion',
    askedIn: 'Capgemini debugging assessment pattern · Trees section',
    difficulty: 'Easy',
    problem:
      'The input is a preorder listing of a binary tree where -1 marks a NULL child. Print the height of the tree, measured as the number of nodes on the longest root-to-leaf path. An empty tree has height 0.',
    signature: 'height(root)\n\nstdin:\npreorder values with -1 for NULL',
    notes: ['Empty tree (root == NULL) has height 0.', 'Height is the longest branch, not the sum of both branches.'],
    constraints: ['0 ≤ nodes ≤ 100000', '-10^9 ≤ val ≤ 10^9'],
    sampleInput: '1 2 4 8 -1 -1 -1 -1 3 -1 -1',
    sampleOutput: '4',
    buggyCode: cppTreeBuggy,
    fixedCode: cppTreeFixed,
    run: runTreeBuggy,
    tests: [
      { input: '1 2 4 8 -1 -1 -1 -1 3 -1 -1', expected: '4' },
      { input: '1 -1 -1', expected: '1' },
      { input: '-1', expected: '0' },
      { input: '1 2 -1 -1 3 -1 -1', expected: '2' },
    ],
    faultyMarkers: ['if (root == NULL) return 1;', 'return leftHeight + rightHeight + 1;'],
    hint: 'What is the height of an empty tree, and do you combine child heights with sum or max?',
    explanation:
      'An empty tree has height 0, not 1. Height is 1 + max(leftHeight, rightHeight), not the sum of both subtree heights — the sum counts nodes across both branches and inflates every answer.',
  },
  {
    id: 'cpp-directed-cycle',
    title: 'Detect a Cycle in a Directed Graph',
    lang: 'C++',
    topic: 'Graphs · DFS',
    askedIn: 'Capgemini debugging assessment pattern · Graphs section',
    difficulty: 'Medium',
    problem: 'Given a directed graph with V vertices and E edges, print YES if it contains a directed cycle, otherwise NO.',
    signature: 'hasCycle(V, adj)\n\nstdin:\nV E\nu v (repeated E times)',
    notes: ['A vertex visited via another branch is not a cycle.', 'A self-loop counts as a cycle.'],
    constraints: ['1 ≤ V ≤ 100000', '0 ≤ E ≤ 200000'],
    sampleInput: '3 3\n0 1\n1 2\n2 0',
    sampleOutput: 'YES',
    buggyCode: cppCycleBuggy,
    fixedCode: cppCycleFixed,
    run: runCycleBuggy,
    tests: [
      { input: '3 3\n0 1\n1 2\n2 0', expected: 'YES' },
      { input: '4 4\n0 1\n0 2\n1 3\n2 3', expected: 'NO' },
      { input: '2 0', expected: 'NO' },
      { input: '1 1\n0 0', expected: 'YES' },
      { input: '4 3\n0 1\n1 2\n2 3', expected: 'NO' },
    ],
    faultyMarkers: ['if (visited[v]) return true;'],
    hint: 'In a directed graph, "already visited" is not the same as "on the current DFS path".',
    explanation:
      'The DFS treats any already-visited neighbour as a cycle, so a diamond DAG (0→1, 0→2, 1→3, 2→3) is falsely reported as cyclic. Track a separate inStack array for the current recursion path: report a cycle only when the neighbour is visited AND still in the current stack.',
  },
  {
    id: 'cpp-bfs-shortest',
    title: 'BFS Shortest Path (Unweighted Graph)',
    lang: 'C++',
    topic: 'Graphs · BFS',
    askedIn: 'Capgemini debugging assessment pattern · Graphs section',
    difficulty: 'Easy',
    problem:
      'Given an unweighted undirected graph, a source and a destination, print the minimum number of edges from source to destination, or -1 if unreachable.',
    signature: 'shortestPath(n, adj, src, dst)\n\nstdin:\nn m\nu v (m edges)\nsrc dst',
    notes: ['Return 0 when src == dst.', 'Return -1 when no path exists.'],
    constraints: ['1 ≤ n ≤ 100000', '0 ≤ m ≤ 200000'],
    sampleInput: '3 3\n0 1\n1 2\n0 2\n0 2',
    sampleOutput: '1',
    buggyCode: cppBfsBuggy,
    fixedCode: cppBfsFixed,
    run: runBfsBuggy,
    tests: [
      { input: '3 3\n0 1\n1 2\n0 2\n0 2', expected: '1' },
      { input: '4 3\n0 1\n1 2\n2 3\n0 3', expected: '3' },
      { input: '3 1\n0 1\n0 2', expected: '-1' },
      { input: '3 3\n0 1\n1 2\n0 2\n0 0', expected: '0' },
      { input: '2 1\n0 1\n0 0', expected: '0' },
    ],
    faultyMarkers: ['} else { dist[v] = dist[u] + 1; }'],
    hint: 'Once a node has a shortest distance, should a later edge be allowed to overwrite it?',
    explanation:
      'The else branch overwrites dist[v] every time an already-discovered neighbour is seen from a later node, so shorter distances (and even dist[src] = 0) can be replaced by longer ones. Set dist[v] only the first time it is discovered (when dist[v] == -1).',
  },
  {
    id: 'cpp-sliding-window-max',
    title: 'Sliding Window Maximum',
    lang: 'C++',
    topic: 'Deque · Sliding window',
    askedIn: 'Capgemini debugging assessment pattern · Advanced DSA',
    difficulty: 'Medium',
    problem:
      'Given an array of n integers and a window size k, print the maximum of every contiguous window of size k, in order.',
    signature: 'stdin:\nn k\na[0..n-1]',
    notes: ['Print values separated by spaces.', 'The window slides one position at a time.'],
    constraints: ['1 ≤ k ≤ n ≤ 100000', '-10^9 ≤ a[i] ≤ 10^9'],
    sampleInput: '8 3\n1 3 -1 -3 5 3 6 7',
    sampleOutput: '3 3 5 5 6 7',
    buggyCode: cppWindowBuggy,
    fixedCode: cppWindowFixed,
    run: runWindowBuggy,
    tests: [
      { input: '8 3\n1 3 -1 -3 5 3 6 7', expected: '3 3 5 5 6 7' },
      { input: '4 3\n5 1 2 3', expected: '5 3' },
      { input: '3 1\n9 8 7', expected: '9 8 7' },
      { input: '3 3\n1 2 3', expected: '3' },
      { input: '5 2\n4 2 12 11 -5', expected: '4 12 12 11' },
    ],
    faultyMarkers: ['if (i >= k - 1) out.push_back(a[dq.front()]);'],
    hint: 'Before reading the front of the deque, are all indices still inside the current window?',
    explanation:
      'The monotonic deque keeps values decreasing, but indices that have slid out of the window are never removed from the front. Before recording a window maximum, pop front indices with dq.front() <= i - k.',
  },
  {
    id: 'cpp-balanced-binary',
    title: 'Longest Balanced Binary Substring',
    lang: 'C++',
    topic: 'Strings · Prefix sums',
    askedIn: 'Capgemini 2026 coding list (Tech6Sense Batch 1)',
    difficulty: 'Medium',
    problem:
      'Given a binary string, find the length of the longest substring that contains an equal number of 0s and 1s.',
    signature: 'longestBalanced(s)\n\nstdin:\ns',
    notes: ['Return 0 if no non-empty balanced substring exists.', 'Treat 1 as +1 and 0 as -1 while scanning.'],
    constraints: ['1 ≤ |s| ≤ 100000', 's contains only 0 and 1.'],
    sampleInput: '0101',
    sampleOutput: '4',
    buggyCode: cppBalancedBuggy,
    fixedCode: cppBalancedFixed,
    run: runBalancedBuggy,
    tests: [
      { input: '0101', expected: '4' },
      { input: '0011', expected: '4' },
      { input: '111', expected: '0' },
      { input: '0', expected: '0' },
      { input: '1100', expected: '4' },
      { input: '0110', expected: '4' },
    ],
    faultyMarkers: ['first[0] = 0;', 'first[bal] = i;'],
    hint: 'What index does the empty prefix have, and should a balance that repeats keep its earliest position?',
    explanation:
      'The empty prefix before index 0 should be stored as first[0] = -1, otherwise substrings starting at index 0 lose one character. Also first[bal] must only be written the first time a balance occurs; overwriting it destroys the earliest position and produces short lengths.',
  },
];
