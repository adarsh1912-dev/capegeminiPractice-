import type { CodePack } from './extra-for-c';

export const EXTRA_FOR_CPP: Record<string, { C: CodePack; Java: CodePack }> = {
  'cpp-alternating-parity': {
    C: {
      buggyCode: `#include <stdio.h>
#include <stdlib.h>

int checkAlternatingSequence(int n, const int arr[]) {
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

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int arr[100005];
    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);
    printf("%d", checkAlternatingSequence(n, arr));
    return 0;
}`,
      fixedCode: `#include <stdio.h>
#include <stdlib.h>

int checkAlternatingSequence(int n, const int arr[]) {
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

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int arr[100005];
    for (int i = 0; i < n; i++) scanf("%d", &arr[i]);
    printf("%d", checkAlternatingSequence(n, arr));
    return 0;
}`,
      faultyMarkers: ['int expectedParity = 0;', 'int currentParity = arr[i] % 2;', '(expectedParity == 1)'],
    },
    Java: {
      buggyCode: `import java.util.*;

public class Main {
    static int checkAlternatingSequence(int n, int[] arr) {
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

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] arr = new int[n];
        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();
        System.out.println(checkAlternatingSequence(n, arr));
        sc.close();
    }
}`,
      fixedCode: `import java.util.*;

public class Main {
    static int checkAlternatingSequence(int n, int[] arr) {
        if (n == 0) return 0;
        int expectedParity = 1;
        int count = 0;
        for (int i = 0; i < n; i++) {
            int currentParity = Math.abs(arr[i]) % 2;
            if (currentParity == expectedParity) {
                count++;
                expectedParity = 1 - expectedParity;
            } else {
                break;
            }
        }
        return count;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt();
        int[] arr = new int[n];
        for (int i = 0; i < n; i++) arr[i] = sc.nextInt();
        System.out.println(checkAlternatingSequence(n, arr));
        sc.close();
    }
}`,
      faultyMarkers: ['int expectedParity = 0;', 'int currentParity = arr[i] % 2;', '(expectedParity == 1)'],
    },
  },

  'cpp-matrix-plus-one': {
    C: {
      buggyCode: `#include <stdio.h>

int dr[4] = {-1, 1, 0, 0};
int dc[4] = {0, 0, -1, -1};
int g[55][55], memo[55][55];

int dfs(int r, int c, int n) {
    if (memo[r][c] != -1) return memo[r][c];
    int best = 1;
    for (int d = 0; d < 4; d++) {
        int nr = r + dr[d], nc = c + dc[d];
        if (nr < 0 || nc < 0 || nr >= n || nc >= n) continue;
        if (g[nr][nc] == g[r][c] + 1) best = dfs(nr, nc, n);
    }
    memo[r][c] = best;
    return best;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++) {
            scanf("%d", &g[i][j]);
            memo[i][j] = -1;
        }
    int ans = 1;
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++) {
            int v = dfs(i, j, n);
            if (v > ans) ans = v;
        }
    printf("%d", ans);
    return 0;
}`,
      fixedCode: `#include <stdio.h>

int dr[4] = {-1, 1, 0, 0};
int dc[4] = {0, 0, -1, 1};
int g[55][55], memo[55][55];

int dfs(int r, int c, int n) {
    if (memo[r][c] != -1) return memo[r][c];
    int best = 1;
    for (int d = 0; d < 4; d++) {
        int nr = r + dr[d], nc = c + dc[d];
        if (nr < 0 || nc < 0 || nr >= n || nc >= n) continue;
        if (g[nr][nc] == g[r][c] + 1) {
            int cand = 1 + dfs(nr, nc, n);
            if (cand > best) best = cand;
        }
    }
    memo[r][c] = best;
    return best;
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++) {
            scanf("%d", &g[i][j]);
            memo[i][j] = -1;
        }
    int ans = 1;
    for (int i = 0; i < n; i++)
        for (int j = 0; j < n; j++) {
            int v = dfs(i, j, n);
            if (v > ans) ans = v;
        }
    printf("%d", ans);
    return 0;
}`,
      faultyMarkers: ['int dc[4] = {0, 0, -1, -1};', 'best = dfs(nr, nc, n);'],
    },
    Java: {
      buggyCode: `import java.util.*;

public class Main {
    static int[] dr = {-1, 1, 0, 0};
    static int[] dc = {0, 0, -1, -1};
    static int[][] g, memo;
    static int n;

    static int dfs(int r, int c) {
        if (memo[r][c] != -1) return memo[r][c];
        int best = 1;
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr < 0 || nc < 0 || nr >= n || nc >= n) continue;
            if (g[nr][nc] == g[r][c] + 1) best = dfs(nr, nc);
        }
        memo[r][c] = best;
        return best;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        n = sc.nextInt();
        g = new int[n][n];
        memo = new int[n][n];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) {
                g[i][j] = sc.nextInt();
                memo[i][j] = -1;
            }
        int ans = 1;
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                ans = Math.max(ans, dfs(i, j));
        System.out.println(ans);
        sc.close();
    }
}`,
      fixedCode: `import java.util.*;

public class Main {
    static int[] dr = {-1, 1, 0, 0};
    static int[] dc = {0, 0, -1, 1};
    static int[][] g, memo;
    static int n;

    static int dfs(int r, int c) {
        if (memo[r][c] != -1) return memo[r][c];
        int best = 1;
        for (int d = 0; d < 4; d++) {
            int nr = r + dr[d], nc = c + dc[d];
            if (nr < 0 || nc < 0 || nr >= n || nc >= n) continue;
            if (g[nr][nc] == g[r][c] + 1) best = Math.max(best, 1 + dfs(nr, nc));
        }
        memo[r][c] = best;
        return best;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        n = sc.nextInt();
        g = new int[n][n];
        memo = new int[n][n];
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++) {
                g[i][j] = sc.nextInt();
                memo[i][j] = -1;
            }
        int ans = 1;
        for (int i = 0; i < n; i++)
            for (int j = 0; j < n; j++)
                ans = Math.max(ans, dfs(i, j));
        System.out.println(ans);
        sc.close();
    }
}`,
      faultyMarkers: ['int[] dc = {0, 0, -1, -1};', 'best = dfs(nr, nc);'],
    },
  },

  'cpp-removed-elements': {
    C: {
      buggyCode: `#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long sa = 0, sb = 0, sc = 0, x;
    for (int i = 0; i < n; i++) { scanf("%lld", &x); sa += x; }
    for (int i = 0; i < n - 1; i++) { scanf("%lld", &x); sb += x; }
    for (int i = 0; i < n - 2; i++) { scanf("%lld", &x); sc += x; }

    int first = (int)(sa - sb);
    long long second = sa - sc;

    printf("%d %lld", first, second);
    return 0;
}`,
      fixedCode: `#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long sa = 0, sb = 0, sc = 0, x;
    for (int i = 0; i < n; i++) { scanf("%lld", &x); sa += x; }
    for (int i = 0; i < n - 1; i++) { scanf("%lld", &x); sb += x; }
    for (int i = 0; i < n - 2; i++) { scanf("%lld", &x); sc += x; }

    long long first = sa - sb;
    long long second = sb - sc;

    printf("%lld %lld", first, second);
    return 0;
}`,
      faultyMarkers: ['int first = (int)(sa - sb);', 'long long second = sa - sc;'],
    },
    Java: {
      buggyCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        long sa = 0, sb = 0, sc = 0;
        for (int i = 0; i < n; i++) sa += scanner.nextLong();
        for (int i = 0; i < n - 1; i++) sb += scanner.nextLong();
        for (int i = 0; i < n - 2; i++) sc += scanner.nextLong();

        int first = (int)(sa - sb);
        long second = sa - sc;

        System.out.println(first + " " + second);
        scanner.close();
    }
}`,
      fixedCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner scanner = new Scanner(System.in);
        int n = scanner.nextInt();
        long sa = 0, sb = 0, sc = 0;
        for (int i = 0; i < n; i++) sa += scanner.nextLong();
        for (int i = 0; i < n - 1; i++) sb += scanner.nextLong();
        for (int i = 0; i < n - 2; i++) sc += scanner.nextLong();

        long first = sa - sb;
        long second = sb - sc;

        System.out.println(first + " " + second);
        scanner.close();
    }
}`,
      faultyMarkers: ['int first = (int)(sa - sb);', 'long second = sa - sc;'],
    },
  },

  'cpp-wolves-warrior': {
    C: {
      buggyCode: `#include <stdio.h>
#include <stdlib.h>

static int cmpAsc(const void* a, const void* b) {
    long long x = *(const long long*)a, y = *(const long long*)b;
    return (x > y) - (x < y);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long groups[100005];
    long long total = 0;
    for (int i = 0; i < n; i++) {
        scanf("%lld", &groups[i]);
        total += groups[i];
    }
    long long budget = total / 2;
    qsort(groups, n, sizeof(long long), cmpAsc);
    long long saved = 0;
    for (int i = 0; i < n; i++) {
        if (budget <= 0) break;
        long long g = groups[i];
        long long use = g < budget ? g : budget;
        saved += use;
        budget -= use;
    }
    printf("%lld", total - saved);
    return 0;
}`,
      fixedCode: `#include <stdio.h>
#include <stdlib.h>

static int cmpDesc(const void* a, const void* b) {
    long long x = *(const long long*)a, y = *(const long long*)b;
    return (x < y) - (x > y);
}

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long groups[100005];
    long long total = 0;
    for (int i = 0; i < n; i++) {
        scanf("%lld", &groups[i]);
        total += groups[i];
    }
    long long budget = total / 2;
    qsort(groups, n, sizeof(long long), cmpDesc);
    long long saved = 0;
    for (int i = 0; i < n; i++) {
        if (budget <= 0) break;
        long long g = groups[i];
        long long use = g < budget ? g : budget;
        saved += use - 1;
        budget -= use;
    }
    printf("%lld", total - saved);
    return 0;
}`,
      faultyMarkers: ['qsort(groups, n, sizeof(long long), cmpAsc);', 'saved += use;'],
    },
    Java: {
      buggyCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        Long[] groups = new Long[n];
        long total = 0;
        for (int i = 0; i < n; i++) {
            groups[i] = sc.nextLong();
            total += groups[i];
        }
        long budget = total / 2;
        Arrays.sort(groups);
        long saved = 0;
        for (int i = 0; i < n; i++) {
            if (budget <= 0) break;
            long g = groups[i];
            long use = Math.min(g, budget);
            saved += use;
            budget -= use;
        }
        System.out.println(total - saved);
        sc.close();
    }
}`,
      fixedCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        Long[] groups = new Long[n];
        long total = 0;
        for (int i = 0; i < n; i++) {
            groups[i] = sc.nextLong();
            total += groups[i];
        }
        long budget = total / 2;
        Arrays.sort(groups, Collections.reverseOrder());
        long saved = 0;
        for (int i = 0; i < n; i++) {
            if (budget <= 0) break;
            long g = groups[i];
            long use = Math.min(g, budget);
            saved += use - 1;
            budget -= use;
        }
        System.out.println(total - saved);
        sc.close();
    }
}`,
      faultyMarkers: ['Arrays.sort(groups);', 'saved += use;'],
    },
  },

  'cpp-special-chars': {
    C: {
      buggyCode: `#include <stdio.h>
#include <string.h>
#include <ctype.h>

int main(void) {
    char s[10005], keep[10005], special[10005];
    if (!fgets(s, sizeof(s), stdin)) return 0;
    int n = (int)strlen(s);
    while (n > 0 && (s[n - 1] == '\\n' || s[n - 1] == '\\r')) s[--n] = '\\0';
    int kp = 0, sp = 0;
    for (int i = 0; i < n; i++) {
        if (isalpha((unsigned char)s[i])) {
            keep[kp++] = s[i];
        } else {
            for (int j = sp; j > 0; j--) special[j] = special[j - 1];
            special[0] = s[i];
            sp++;
        }
    }
    keep[kp] = '\\0';
    special[sp] = '\\0';
    printf("%s%s", keep, special);
    return 0;
}`,
      fixedCode: `#include <stdio.h>
#include <string.h>
#include <ctype.h>

int main(void) {
    char s[10005], keep[10005], special[10005];
    if (!fgets(s, sizeof(s), stdin)) return 0;
    int n = (int)strlen(s);
    while (n > 0 && (s[n - 1] == '\\n' || s[n - 1] == '\\r')) s[--n] = '\\0';
    int kp = 0, sp = 0;
    for (int i = 0; i < n; i++) {
        if (isalnum((unsigned char)s[i])) {
            keep[kp++] = s[i];
        } else {
            special[sp++] = s[i];
        }
    }
    keep[kp] = '\\0';
    special[sp] = '\\0';
    printf("%s%s", keep, special);
    return 0;
}`,
      faultyMarkers: ['isalpha((unsigned char)s[i])', 'for (int j = sp; j > 0; j--)'],
    },
    Java: {
      buggyCode: `import java.util.*;

public class Main {
    static String moveSpecial(String s) {
        StringBuilder keep = new StringBuilder();
        StringBuilder special = new StringBuilder();
        for (char ch : s.toCharArray()) {
            if (Character.isLetter(ch)) {
                keep.append(ch);
            } else {
                special.insert(0, ch);
            }
        }
        return keep.toString() + special.toString();
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.nextLine();
        System.out.println(moveSpecial(s));
        sc.close();
    }
}`,
      fixedCode: `import java.util.*;

public class Main {
    static String moveSpecial(String s) {
        StringBuilder keep = new StringBuilder();
        StringBuilder special = new StringBuilder();
        for (char ch : s.toCharArray()) {
            if (Character.isLetterOrDigit(ch)) {
                keep.append(ch);
            } else {
                special.append(ch);
            }
        }
        return keep.toString() + special.toString();
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.nextLine();
        System.out.println(moveSpecial(s));
        sc.close();
    }
}`,
      faultyMarkers: ['Character.isLetter(ch)', 'special.insert(0, ch);'],
    },
  },

  'cpp-tree-height': {
    C: {
      buggyCode: `#include <stdio.h>

int leftc[100005], rightc[100005];
int nodes = 0;

int build(void) {
    int v;
    if (scanf("%d", &v) != 1) return -1;
    if (v == -1) return -1;
    int id = nodes++;
    int l = build();
    int r = build();
    leftc[id] = l;
    rightc[id] = r;
    return id;
}

int height(int node) {
    if (node == -1) return 1;
    int l = height(leftc[node]);
    int r = height(rightc[node]);
    return l + r + 1;
}

int main(void) {
    int root = build();
    printf("%d", height(root));
    return 0;
}`,
      fixedCode: `#include <stdio.h>

int leftc[100005], rightc[100005];
int nodes = 0;

int build(void) {
    int v;
    if (scanf("%d", &v) != 1) return -1;
    if (v == -1) return -1;
    int id = nodes++;
    int l = build();
    int r = build();
    leftc[id] = l;
    rightc[id] = r;
    return id;
}

int height(int node) {
    if (node == -1) return 0;
    int l = height(leftc[node]);
    int r = height(rightc[node]);
    int m = l > r ? l : r;
    return 1 + m;
}

int main(void) {
    int root = build();
    printf("%d", height(root));
    return 0;
}`,
      faultyMarkers: ['if (node == -1) return 1;', 'return l + r + 1;'],
    },
    Java: {
      buggyCode: `import java.util.*;

public class Main {
    static class Node {
        Node left, right;
    }
    static Node build(Queue<Integer> q) {
        if (q.isEmpty()) return null;
        Integer v = q.poll();
        if (v == -1) return null;
        Node node = new Node();
        node.left = build(q);
        node.right = build(q);
        return node;
    }
    static int height(Node node) {
        if (node == null) return 1;
        int l = height(node.left);
        int r = height(node.right);
        return l + r + 1;
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Queue<Integer> q = new ArrayDeque<>();
        while (sc.hasNextInt()) q.add(sc.nextInt());
        System.out.println(height(build(q)));
        sc.close();
    }
}`,
      fixedCode: `import java.util.*;

public class Main {
    static class Node {
        Node left, right;
    }
    static Node build(Queue<Integer> q) {
        if (q.isEmpty()) return null;
        Integer v = q.poll();
        if (v == -1) return null;
        Node node = new Node();
        node.left = build(q);
        node.right = build(q);
        return node;
    }
    static int height(Node node) {
        if (node == null) return 0;
        int l = height(node.left);
        int r = height(node.right);
        return 1 + Math.max(l, r);
    }
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        Queue<Integer> q = new ArrayDeque<>();
        while (sc.hasNextInt()) q.add(sc.nextInt());
        System.out.println(height(build(q)));
        sc.close();
    }
}`,
      faultyMarkers: ['if (node == null) return 1;', 'return l + r + 1;'],
    },
  },

  'cpp-directed-cycle': {
    C: {
      buggyCode: `#include <stdio.h>

int head[100005], to[200005], nxt[200005], ec = 0;
int visited[100005];

void addEdge(int u, int v) {
    to[ec] = v;
    nxt[ec] = head[u];
    head[u] = ec++;
}

int dfs(int u) {
    visited[u] = 1;
    for (int e = head[u]; e != -1; e = nxt[e]) {
        int v = to[e];
        if (visited[v]) return 1;
        if (dfs(v)) return 1;
    }
    return 0;
}

int main(void) {
    int V, E;
    if (scanf("%d %d", &V, &E) != 2) return 0;
    for (int i = 0; i < V; i++) {
        head[i] = -1;
        visited[i] = 0;
    }
    for (int i = 0; i < E; i++) {
        int u, v;
        scanf("%d %d", &u, &v);
        addEdge(u, v);
    }
    int cycle = 0;
    for (int i = 0; i < V && !cycle; i++) {
        if (!visited[i] && dfs(i)) cycle = 1;
    }
    printf("%s", cycle ? "YES" : "NO");
    return 0;
}`,
      fixedCode: `#include <stdio.h>

int head[100005], to[200005], nxt[200005], ec = 0;
int visited[100005], inStack[100005];

void addEdge(int u, int v) {
    to[ec] = v;
    nxt[ec] = head[u];
    head[u] = ec++;
}

int dfs(int u) {
    visited[u] = 1;
    inStack[u] = 1;
    for (int e = head[u]; e != -1; e = nxt[e]) {
        int v = to[e];
        if (!visited[v]) {
            if (dfs(v)) return 1;
        } else if (inStack[v]) {
            return 1;
        }
    }
    inStack[u] = 0;
    return 0;
}

int main(void) {
    int V, E;
    if (scanf("%d %d", &V, &E) != 2) return 0;
    for (int i = 0; i < V; i++) {
        head[i] = -1;
        visited[i] = 0;
        inStack[i] = 0;
    }
    for (int i = 0; i < E; i++) {
        int u, v;
        scanf("%d %d", &u, &v);
        addEdge(u, v);
    }
    int cycle = 0;
    for (int i = 0; i < V && !cycle; i++) {
        if (!visited[i] && dfs(i)) cycle = 1;
    }
    printf("%s", cycle ? "YES" : "NO");
    return 0;
}`,
      faultyMarkers: ['if (visited[v]) return 1;'],
    },
    Java: {
      buggyCode: `import java.util.*;

public class Main {
    static List<Integer>[] adj;
    static boolean[] visited;

    static boolean dfs(int u) {
        visited[u] = true;
        for (int v : adj[u]) {
            if (visited[v]) return true;
            if (dfs(v)) return true;
        }
        return false;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int V = sc.nextInt(), E = sc.nextInt();
        adj = new List[V];
        for (int i = 0; i < V; i++) adj[i] = new ArrayList<>();
        for (int i = 0; i < E; i++) adj[sc.nextInt()].add(sc.nextInt());
        visited = new boolean[V];
        boolean cycle = false;
        for (int i = 0; i < V && !cycle; i++) {
            if (!visited[i] && dfs(i)) cycle = true;
        }
        System.out.println(cycle ? "YES" : "NO");
        sc.close();
    }
}`,
      fixedCode: `import java.util.*;

public class Main {
    static List<Integer>[] adj;
    static boolean[] visited, inStack;

    static boolean dfs(int u) {
        visited[u] = true;
        inStack[u] = true;
        for (int v : adj[u]) {
            if (!visited[v]) {
                if (dfs(v)) return true;
            } else if (inStack[v]) {
                return true;
            }
        }
        inStack[u] = false;
        return false;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int V = sc.nextInt(), E = sc.nextInt();
        adj = new List[V];
        for (int i = 0; i < V; i++) adj[i] = new ArrayList<>();
        for (int i = 0; i < E; i++) adj[sc.nextInt()].add(sc.nextInt());
        visited = new boolean[V];
        inStack = new boolean[V];
        boolean cycle = false;
        for (int i = 0; i < V && !cycle; i++) {
            if (!visited[i] && dfs(i)) cycle = true;
        }
        System.out.println(cycle ? "YES" : "NO");
        sc.close();
    }
}`,
      faultyMarkers: ['if (visited[v]) return true;'],
    },
  },

  'cpp-bfs-shortest': {
    C: {
      buggyCode: `#include <stdio.h>

int head[100005], to[200005], nxt[200005], ec = 0;
int dist[100005], q[100005];

void addEdge(int u, int v) {
    to[ec] = v;
    nxt[ec] = head[u];
    head[u] = ec++;
}

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    for (int i = 0; i < n; i++) { head[i] = -1; dist[i] = -1; }
    for (int i = 0; i < m; i++) {
        int u, v;
        scanf("%d %d", &u, &v);
        addEdge(u, v);
        addEdge(v, u);
    }
    int src, dst;
    scanf("%d %d", &src, &dst);
    int qh = 0, qt = 0;
    dist[src] = 0;
    q[qt++] = src;
    while (qh < qt) {
        int u = q[qh++];
        for (int e = head[u]; e != -1; e = nxt[e]) {
            int v = to[e];
            if (dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q[qt++] = v;
            } else { dist[v] = dist[u] + 1; }
        }
    }
    printf("%d", dist[dst]);
    return 0;
}`,
      fixedCode: `#include <stdio.h>

int head[100005], to[200005], nxt[200005], ec = 0;
int dist[100005], q[100005];

void addEdge(int u, int v) {
    to[ec] = v;
    nxt[ec] = head[u];
    head[u] = ec++;
}

int main(void) {
    int n, m;
    if (scanf("%d %d", &n, &m) != 2) return 0;
    for (int i = 0; i < n; i++) { head[i] = -1; dist[i] = -1; }
    for (int i = 0; i < m; i++) {
        int u, v;
        scanf("%d %d", &u, &v);
        addEdge(u, v);
        addEdge(v, u);
    }
    int src, dst;
    scanf("%d %d", &src, &dst);
    int qh = 0, qt = 0;
    dist[src] = 0;
    q[qt++] = src;
    while (qh < qt) {
        int u = q[qh++];
        for (int e = head[u]; e != -1; e = nxt[e]) {
            int v = to[e];
            if (dist[v] == -1) {
                dist[v] = dist[u] + 1;
                q[qt++] = v;
            }
        }
    }
    printf("%d", dist[dst]);
    return 0;
}`,
      faultyMarkers: ['} else { dist[v] = dist[u] + 1; }'],
    },
    Java: {
      buggyCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), m = sc.nextInt();
        List<Integer>[] adj = new List[n];
        for (int i = 0; i < n; i++) adj[i] = new ArrayList<>();
        for (int i = 0; i < m; i++) {
            int u = sc.nextInt(), v = sc.nextInt();
            adj[u].add(v);
            adj[v].add(u);
        }
        int src = sc.nextInt(), dst = sc.nextInt();
        int[] dist = new int[n];
        Arrays.fill(dist, -1);
        int[] q = new int[n + m + 5];
        int qh = 0, qt = 0;
        dist[src] = 0;
        q[qt++] = src;
        while (qh < qt) {
            int u = q[qh++];
            for (int v : adj[u]) {
                if (dist[v] == -1) {
                    dist[v] = dist[u] + 1;
                    q[qt++] = v;
                } else { dist[v] = dist[u] + 1; }
            }
        }
        System.out.println(dist[dst]);
        sc.close();
    }
}`,
      fixedCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), m = sc.nextInt();
        List<Integer>[] adj = new List[n];
        for (int i = 0; i < n; i++) adj[i] = new ArrayList<>();
        for (int i = 0; i < m; i++) {
            int u = sc.nextInt(), v = sc.nextInt();
            adj[u].add(v);
            adj[v].add(u);
        }
        int src = sc.nextInt(), dst = sc.nextInt();
        int[] dist = new int[n];
        Arrays.fill(dist, -1);
        int[] q = new int[n + m + 5];
        int qh = 0, qt = 0;
        dist[src] = 0;
        q[qt++] = src;
        while (qh < qt) {
            int u = q[qh++];
            for (int v : adj[u]) {
                if (dist[v] == -1) {
                    dist[v] = dist[u] + 1;
                    q[qt++] = v;
                }
            }
        }
        System.out.println(dist[dst]);
        sc.close();
    }
}`,
      faultyMarkers: ['} else { dist[v] = dist[u] + 1; }'],
    },
  },

  'cpp-sliding-window-max': {
    C: {
      buggyCode: `#include <stdio.h>

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    int a[100005];
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    int dq[100005], head = 0, tail = 0;
    int out[100005], oc = 0;
    for (int i = 0; i < n; i++) {
        while (tail > head && a[dq[tail - 1]] <= a[i]) tail--;
        dq[tail++] = i;
        if (i >= k - 1) out[oc++] = a[dq[head]];
    }
    for (int i = 0; i < oc; i++) {
        if (i) printf(" ");
        printf("%d", out[i]);
    }
    return 0;
}`,
      fixedCode: `#include <stdio.h>

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    int a[100005];
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    int dq[100005], head = 0, tail = 0;
    int out[100005], oc = 0;
    for (int i = 0; i < n; i++) {
        while (tail > head && dq[head] <= i - k) head++;
        while (tail > head && a[dq[tail - 1]] <= a[i]) tail--;
        dq[tail++] = i;
        if (i >= k - 1) out[oc++] = a[dq[head]];
    }
    for (int i = 0; i < oc; i++) {
        if (i) printf(" ");
        printf("%d", out[i]);
    }
    return 0;
}`,
      faultyMarkers: ['if (i >= k - 1) out[oc++] = a[dq[head]];'],
    },
    Java: {
      buggyCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), k = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        Deque<Integer> dq = new ArrayDeque<>();
        List<Integer> out = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            while (!dq.isEmpty() && a[dq.peekLast()] <= a[i]) dq.pollLast();
            dq.offerLast(i);
            if (i >= k - 1) out.add(a[dq.peekFirst()]);
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < out.size(); i++) {
            if (i > 0) sb.append(' ');
            sb.append(out.get(i));
        }
        System.out.println(sb);
        sc.close();
    }
}`,
      fixedCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt(), k = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        Deque<Integer> dq = new ArrayDeque<>();
        List<Integer> out = new ArrayList<>();
        for (int i = 0; i < n; i++) {
            if (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();
            while (!dq.isEmpty() && a[dq.peekLast()] <= a[i]) dq.pollLast();
            dq.offerLast(i);
            if (i >= k - 1) out.add(a[dq.peekFirst()]);
        }
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < out.size(); i++) {
            if (i > 0) sb.append(' ');
            sb.append(out.get(i));
        }
        System.out.println(sb);
        sc.close();
    }
}`,
      faultyMarkers: ['if (i >= k - 1) out.add(a[dq.peekFirst()]);'],
    },
  },

  'cpp-balanced-binary': {
    C: {
      buggyCode: `#include <stdio.h>
#include <string.h>

static int first[200010];

int main(void) {
    char s[100005];
    if (scanf("%s", s) != 1) return 0;
    int n = (int)strlen(s);
    for (int i = 0; i < 200010; i++) first[i] = -2;
    int off = n + 2;
    first[off] = 0;
    int bal = 0, best = 0;
    for (int i = 0; i < n; i++) {
        bal += (s[i] == '1') ? 1 : -1;
        if (first[bal + off] != -2) {
            int len = i - first[bal + off];
            if (len > best) best = len;
        }
        first[bal + off] = i;
    }
    printf("%d", best);
    return 0;
}`,
      fixedCode: `#include <stdio.h>
#include <string.h>

static int first[200010];

int main(void) {
    char s[100005];
    if (scanf("%s", s) != 1) return 0;
    int n = (int)strlen(s);
    for (int i = 0; i < 200010; i++) first[i] = -2;
    int off = n + 2;
    first[off] = -1;
    int bal = 0, best = 0;
    for (int i = 0; i < n; i++) {
        bal += (s[i] == '1') ? 1 : -1;
        if (first[bal + off] != -2) {
            int len = i - first[bal + off];
            if (len > best) best = len;
        } else {
            first[bal + off] = i;
        }
    }
    printf("%d", best);
    return 0;
}`,
      faultyMarkers: ['first[off] = 0;', 'first[bal + off] = i;'],
    },
    Java: {
      buggyCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.next();
        Map<Integer, Integer> first = new HashMap<>();
        first.put(0, 0);
        int bal = 0, best = 0;
        for (int i = 0; i < s.length(); i++) {
            bal += (s.charAt(i) == '1') ? 1 : -1;
            if (first.containsKey(bal)) {
                best = Math.max(best, i - first.get(bal));
            }
            first.put(bal, i);
        }
        System.out.println(best);
        sc.close();
    }
}`,
      fixedCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.next();
        Map<Integer, Integer> first = new HashMap<>();
        first.put(0, -1);
        int bal = 0, best = 0;
        for (int i = 0; i < s.length(); i++) {
            bal += (s.charAt(i) == '1') ? 1 : -1;
            if (first.containsKey(bal)) {
                best = Math.max(best, i - first.get(bal));
            } else {
                first.put(bal, i);
            }
        }
        System.out.println(best);
        sc.close();
    }
}`,
      faultyMarkers: ['first.put(0, 0);', 'first.put(bal, i);'],
    },
  },
};
