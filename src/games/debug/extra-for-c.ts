export interface CodePack {
  buggyCode: string;
  fixedCode: string;
  faultyMarkers: string[];
}

export const EXTRA_FOR_C: Record<string, { 'C++': CodePack; Java: CodePack }> = {
  'c-knapsack': {
    'C++': {
      buggyCode: `#include <bits/stdc++.h>
using namespace std;

int KnapsackProblem(vector<int>& wt, vector<int>& val, int n, int W) {
    if (n < 0) return -1;
    int dp[105][105];
    for (int i = 0; i <= n; i++) {
        for (int w = 0; w <= W; w++) {
            if (i == 0 || w == 0)
                dp[i][w] = 0;
            else if (wt[i - 1] <= w) dp[i][w] = dp[i - 1][w - wt[i - 1]] + val[i - 1];
            else dp[i][w] = dp[i - 1][w - 1];
        }
    }
    return dp[n][W];
}

int main() {
    int n, W;
    if (!(cin >> n >> W)) return 0;
    vector<int> wt(n), val(n);
    for (int i = 0; i < n; i++) cin >> wt[i];
    for (int i = 0; i < n; i++) cin >> val[i];
    cout << KnapsackProblem(wt, val, n, W) << endl;
    return 0;
}`,
      fixedCode: `#include <bits/stdc++.h>
using namespace std;

int KnapsackProblem(vector<int>& wt, vector<int>& val, int n, int W) {
    if (n < 0) return -1;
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

int main() {
    int n, W;
    if (!(cin >> n >> W)) return 0;
    vector<int> wt(n), val(n);
    for (int i = 0; i < n; i++) cin >> wt[i];
    for (int i = 0; i < n; i++) cin >> val[i];
    cout << KnapsackProblem(wt, val, n, W) << endl;
    return 0;
}`,
      faultyMarkers: [
        'else if (wt[i - 1] <= w) dp[i][w] = dp[i - 1][w - wt[i - 1]] + val[i - 1];',
        'else dp[i][w] = dp[i - 1][w - 1];',
      ],
    },
    Java: {
      buggyCode: `import java.util.*;

public class Main {
    static int KnapsackProblem(int[] wt, int[] val, int n, int W) {
        if (wt == null || val == null) return -1;
        int[][] dp = new int[n + 1][W + 1];
        for (int i = 0; i <= n; i++) {
            for (int w = 0; w <= W; w++) {
                if (i == 0 || w == 0) dp[i][w] = 0;
                else if (wt[i - 1] <= w) dp[i][w] = dp[i - 1][w - wt[i - 1]] + val[i - 1];
                else dp[i][w] = dp[i - 1][w - 1];
            }
        }
        return dp[n][W];
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt(), W = sc.nextInt();
        int[] wt = new int[n], val = new int[n];
        for (int i = 0; i < n; i++) wt[i] = sc.nextInt();
        for (int i = 0; i < n; i++) val[i] = sc.nextInt();
        System.out.println(KnapsackProblem(wt, val, n, W));
        sc.close();
    }
}`,
      fixedCode: `import java.util.*;

public class Main {
    static int KnapsackProblem(int[] wt, int[] val, int n, int W) {
        if (wt == null || val == null) return -1;
        int[][] dp = new int[n + 1][W + 1];
        for (int i = 0; i <= n; i++) {
            for (int w = 0; w <= W; w++) {
                if (i == 0 || w == 0) dp[i][w] = 0;
                else if (wt[i - 1] <= w) {
                    int skip = dp[i - 1][w];
                    int take = dp[i - 1][w - wt[i - 1]] + val[i - 1];
                    dp[i][w] = Math.max(skip, take);
                } else dp[i][w] = dp[i - 1][w];
            }
        }
        return dp[n][W];
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        if (!sc.hasNextInt()) return;
        int n = sc.nextInt(), W = sc.nextInt();
        int[] wt = new int[n], val = new int[n];
        for (int i = 0; i < n; i++) wt[i] = sc.nextInt();
        for (int i = 0; i < n; i++) val[i] = sc.nextInt();
        System.out.println(KnapsackProblem(wt, val, n, W));
        sc.close();
    }
}`,
      faultyMarkers: [
        'else if (wt[i - 1] <= w) dp[i][w] = dp[i - 1][w - wt[i - 1]] + val[i - 1];',
        'else dp[i][w] = dp[i - 1][w - 1];',
      ],
    },
  },

  'c-missing-number': {
    'C++': {
      buggyCode: `#include <bits/stdc++.h>
using namespace std;

int main() {
    int m;
    if (!(cin >> m)) return 0;
    vector<int> a(m);
    for (int i = 0; i < m; i++) cin >> a[i];

    int n = m;
    long long total = 1LL * n * (n + 1) / 2;
    long long sum = 0;
    for (int i = 0; i < m - 1; i++) sum += a[i];
    cout << total - sum << endl;
    return 0;
}`,
      fixedCode: `#include <bits/stdc++.h>
using namespace std;

int main() {
    int m;
    if (!(cin >> m)) return 0;
    vector<int> a(m);
    for (int i = 0; i < m; i++) cin >> a[i];

    int n = m + 1;
    long long total = 1LL * n * (n + 1) / 2;
    long long sum = 0;
    for (int i = 0; i < m; i++) sum += a[i];
    cout << total - sum << endl;
    return 0;
}`,
      faultyMarkers: ['int n = m;', 'i < m - 1'],
    },
    Java: {
      buggyCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int m = sc.nextInt();
        int[] a = new int[m];
        for (int i = 0; i < m; i++) a[i] = sc.nextInt();

        int n = m;
        long total = (long) n * (n + 1) / 2;
        long sum = 0;
        for (int i = 0; i < m - 1; i++) sum += a[i];
        System.out.println(total - sum);
        sc.close();
    }
}`,
      fixedCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int m = sc.nextInt();
        int[] a = new int[m];
        for (int i = 0; i < m; i++) a[i] = sc.nextInt();

        int n = m + 1;
        long total = (long) n * (n + 1) / 2;
        long sum = 0;
        for (int i = 0; i < m; i++) sum += a[i];
        System.out.println(total - sum);
        sc.close();
    }
}`,
      faultyMarkers: ['int n = m;', 'i < m - 1'],
    },
  },

  'c-move-hash': {
    'C++': {
      buggyCode: `#include <bits/stdc++.h>
using namespace std;

string moveHash(string str, int n) {
    string temp = "";
    int hashes = 0;
    for (int i = 1; i < n; i++) if (str[i] == '#') hashes++;
    for (int i = 0; i < hashes; i++) temp += '#';
    for (int i = 1; i < n; i++) {
        if (str[i] != '#') temp += str[i];
    }
    return temp;
}

int main() {
    string s;
    if (!(cin >> s)) return 0;
    cout << moveHash(s, (int)s.size()) << endl;
    return 0;
}`,
      fixedCode: `#include <bits/stdc++.h>
using namespace std;

string moveHash(string str, int n) {
    string temp = "";
    int hashes = 0;
    for (int i = 0; i < n; i++) if (str[i] == '#') hashes++;
    for (int i = 0; i < hashes; i++) temp += '#';
    for (int i = 0; i < n; i++) {
        if (str[i] != '#') temp += str[i];
    }
    return temp;
}

int main() {
    string s;
    if (!(cin >> s)) return 0;
    cout << moveHash(s, (int)s.size()) << endl;
    return 0;
}`,
      faultyMarkers: ["if (str[i] == '#') hashes++;", "if (str[i] != '#') temp += str[i];"],
    },
    Java: {
      buggyCode: `import java.util.*;

public class Main {
    static String moveHash(String str, int n) {
        StringBuilder temp = new StringBuilder();
        int hashes = 0;
        for (int i = 1; i < n; i++) if (str.charAt(i) == '#') hashes++;
        for (int i = 0; i < hashes; i++) temp.append('#');
        for (int i = 1; i < n; i++) {
            if (str.charAt(i) != '#') temp.append(str.charAt(i));
        }
        return temp.toString();
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.next();
        System.out.println(moveHash(s, s.length()));
        sc.close();
    }
}`,
      fixedCode: `import java.util.*;

public class Main {
    static String moveHash(String str, int n) {
        StringBuilder temp = new StringBuilder();
        int hashes = 0;
        for (int i = 0; i < n; i++) if (str.charAt(i) == '#') hashes++;
        for (int i = 0; i < hashes; i++) temp.append('#');
        for (int i = 0; i < n; i++) {
            if (str.charAt(i) != '#') temp.append(str.charAt(i));
        }
        return temp.toString();
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.next();
        System.out.println(moveHash(s, s.length()));
        sc.close();
    }
}`,
      faultyMarkers: ["if (str.charAt(i) == '#') hashes++;", "if (str.charAt(i) != '#') temp.append(str.charAt(i));"],
    },
  },

  'c-string-compression': {
    'C++': {
      buggyCode: `#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    if (!(cin >> s)) return 0;
    int n = (int)s.size();
    int i = 0;
    while (i < n - 1) {
        int count = 1;
        while (i + 1 < n && s[i] == s[i + 1]) { count++; i++; }
        cout << s[i];
        if (count > 0) cout << count;
        i++;
    }
    cout << endl;
    return 0;
}`,
      fixedCode: `#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    if (!(cin >> s)) return 0;
    int n = (int)s.size();
    int i = 0;
    while (i < n) {
        int count = 1;
        while (i + 1 < n && s[i] == s[i + 1]) { count++; i++; }
        cout << s[i];
        if (count > 1) cout << count;
        i++;
    }
    cout << endl;
    return 0;
}`,
      faultyMarkers: ['while (i < n - 1)', 'if (count > 0)'],
    },
    Java: {
      buggyCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.next();
        int n = s.length();
        int i = 0;
        StringBuilder out = new StringBuilder();
        while (i < n - 1) {
            int count = 1;
            while (i + 1 < n && s.charAt(i) == s.charAt(i + 1)) { count++; i++; }
            out.append(s.charAt(i));
            if (count > 0) out.append(count);
            i++;
        }
        System.out.println(out);
        sc.close();
    }
}`,
      fixedCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.next();
        int n = s.length();
        int i = 0;
        StringBuilder out = new StringBuilder();
        while (i < n) {
            int count = 1;
            while (i + 1 < n && s.charAt(i) == s.charAt(i + 1)) { count++; i++; }
            out.append(s.charAt(i));
            if (count > 1) out.append(count);
            i++;
        }
        System.out.println(out);
        sc.close();
    }
}`,
      faultyMarkers: ['while (i < n - 1)', 'if (count > 0)'],
    },
  },

  'c-spiral-matrix': {
    'C++': {
      buggyCode: `#include <bits/stdc++.h>
using namespace std;

int main() {
    int R, C;
    if (!(cin >> R >> C)) return 0;
    vector<vector<int>> a(R, vector<int>(C));
    for (int i = 0; i < R; i++)
        for (int j = 0; j < C; j++) cin >> a[i][j];

    int top = 0, bottom = R - 1, left = 0, right = C - 1;
    int first = 1;
    while (top <= bottom && left <= right) {
        for (int j = left; j < right; j++) { if (!first) cout << " "; first = 0; cout << a[top][j]; }
        top++;
        for (int i = top; i <= bottom; i++) { if (!first) cout << " "; first = 0; cout << a[i][right]; }
        right--;
        if (top <= bottom) {
            for (int j = right; j > left; j--) { if (!first) cout << " "; first = 0; cout << a[bottom][j]; }
            bottom--;
        }
        if (left <= right) {
            for (int i = bottom; i >= top; i--) { if (!first) cout << " "; first = 0; cout << a[i][left]; }
            left++;
        }
    }
    cout << endl;
    return 0;
}`,
      fixedCode: `#include <bits/stdc++.h>
using namespace std;

int main() {
    int R, C;
    if (!(cin >> R >> C)) return 0;
    vector<vector<int>> a(R, vector<int>(C));
    for (int i = 0; i < R; i++)
        for (int j = 0; j < C; j++) cin >> a[i][j];

    int top = 0, bottom = R - 1, left = 0, right = C - 1;
    int first = 1;
    while (top <= bottom && left <= right) {
        for (int j = left; j <= right; j++) { if (!first) cout << " "; first = 0; cout << a[top][j]; }
        top++;
        for (int i = top; i <= bottom; i++) { if (!first) cout << " "; first = 0; cout << a[i][right]; }
        right--;
        if (top <= bottom) {
            for (int j = right; j >= left; j--) { if (!first) cout << " "; first = 0; cout << a[bottom][j]; }
            bottom--;
        }
        if (left <= right) {
            for (int i = bottom; i >= top; i--) { if (!first) cout << " "; first = 0; cout << a[i][left]; }
            left++;
        }
    }
    cout << endl;
    return 0;
}`,
      faultyMarkers: ['for (int j = left; j < right; j++)', 'for (int j = right; j > left; j--)'],
    },
    Java: {
      buggyCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int R = sc.nextInt(), C = sc.nextInt();
        int[][] a = new int[R][C];
        for (int i = 0; i < R; i++)
            for (int j = 0; j < C; j++) a[i][j] = sc.nextInt();

        int top = 0, bottom = R - 1, left = 0, right = C - 1;
        boolean first = true;
        StringBuilder out = new StringBuilder();
        while (top <= bottom && left <= right) {
            for (int j = left; j < right; j++) { if (!first) out.append(' '); first = false; out.append(a[top][j]); }
            top++;
            for (int i = top; i <= bottom; i++) { if (!first) out.append(' '); first = false; out.append(a[i][right]); }
            right--;
            if (top <= bottom) {
                for (int j = right; j > left; j--) { if (!first) out.append(' '); first = false; out.append(a[bottom][j]); }
                bottom--;
            }
            if (left <= right) {
                for (int i = bottom; i >= top; i--) { if (!first) out.append(' '); first = false; out.append(a[i][left]); }
                left++;
            }
        }
        System.out.println(out);
        sc.close();
    }
}`,
      fixedCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int R = sc.nextInt(), C = sc.nextInt();
        int[][] a = new int[R][C];
        for (int i = 0; i < R; i++)
            for (int j = 0; j < C; j++) a[i][j] = sc.nextInt();

        int top = 0, bottom = R - 1, left = 0, right = C - 1;
        boolean first = true;
        StringBuilder out = new StringBuilder();
        while (top <= bottom && left <= right) {
            for (int j = left; j <= right; j++) { if (!first) out.append(' '); first = false; out.append(a[top][j]); }
            top++;
            for (int i = top; i <= bottom; i++) { if (!first) out.append(' '); first = false; out.append(a[i][right]); }
            right--;
            if (top <= bottom) {
                for (int j = right; j >= left; j--) { if (!first) out.append(' '); first = false; out.append(a[bottom][j]); }
                bottom--;
            }
            if (left <= right) {
                for (int i = bottom; i >= top; i--) { if (!first) out.append(' '); first = false; out.append(a[i][left]); }
                left++;
            }
        }
        System.out.println(out);
        sc.close();
    }
}`,
      faultyMarkers: ['for (int j = left; j < right; j++)', 'for (int j = right; j > left; j--)'],
    },
  },

  'c-frequency-count': {
    'C++': {
      buggyCode: `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    vector<int> seen(100005, 0);
    int p = 0;
    for (int i = 0; i < n; i++) {
        int dup = 0;
        for (int k = 0; k <= p; k++) {
            if (seen[k] == a[i]) { dup = 1; break; }
        }
        if (dup) continue;
        int count = 0;
        for (int j = 0; j < n - 1; j++) if (a[j] == a[i]) count++;
        seen[p++] = a[i];
        cout << a[i] << " occurs " << count << " times" << endl;
    }
    return 0;
}`,
      fixedCode: `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    vector<int> seen(100005, 0);
    int p = 0;
    for (int i = 0; i < n; i++) {
        int dup = 0;
        for (int k = 0; k < p; k++) {
            if (seen[k] == a[i]) { dup = 1; break; }
        }
        if (dup) continue;
        int count = 0;
        for (int j = 0; j < n; j++) if (a[j] == a[i]) count++;
        seen[p++] = a[i];
        cout << a[i] << " occurs " << count << " times" << endl;
    }
    return 0;
}`,
      faultyMarkers: ['k <= p', 'j < n - 1'],
    },
    Java: {
      buggyCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int[] seen = new int[100005];
        int p = 0;
        for (int i = 0; i < n; i++) {
            boolean dup = false;
            for (int k = 0; k <= p; k++) {
                if (seen[k] == a[i]) { dup = true; break; }
            }
            if (dup) continue;
            int count = 0;
            for (int j = 0; j < n - 1; j++) if (a[j] == a[i]) count++;
            seen[p++] = a[i];
            System.out.println(a[i] + " occurs " + count + " times");
        }
        sc.close();
    }
}`,
      fixedCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int[] seen = new int[100005];
        int p = 0;
        for (int i = 0; i < n; i++) {
            boolean dup = false;
            for (int k = 0; k < p; k++) {
                if (seen[k] == a[i]) { dup = true; break; }
            }
            if (dup) continue;
            int count = 0;
            for (int j = 0; j < n; j++) if (a[j] == a[i]) count++;
            seen[p++] = a[i];
            System.out.println(a[i] + " occurs " + count + " times");
        }
        sc.close();
    }
}`,
      faultyMarkers: ['k <= p', 'j < n - 1'],
    },
  },

  'c-palindrome-string': {
    'C++': {
      buggyCode: `#include <bits/stdc++.h>
using namespace std;

bool isPalindrome(const string& s) {
    int n = (int)s.size();
    int i = 0, j = n - 1;
    while (i < j - 1) {
        if (s[i] != s[j]) return false;
        i++;
        j--;
    }
    return true;
}

int main() {
    string s;
    if (!(cin >> s)) return 0;
    cout << (isPalindrome(s) ? "YES" : "NO") << endl;
    return 0;
}`,
      fixedCode: `#include <bits/stdc++.h>
using namespace std;

bool isPalindrome(const string& s) {
    int n = (int)s.size();
    int i = 0, j = n - 1;
    while (i < j) {
        if (tolower((unsigned char)s[i]) != tolower((unsigned char)s[j])) return false;
        i++;
        j--;
    }
    return true;
}

int main() {
    string s;
    if (!(cin >> s)) return 0;
    cout << (isPalindrome(s) ? "YES" : "NO") << endl;
    return 0;
}`,
      faultyMarkers: ['while (i < j - 1)', 'if (s[i] != s[j]) return false;'],
    },
    Java: {
      buggyCode: `import java.util.*;

public class Main {
    static boolean isPalindrome(String s) {
        int i = 0, j = s.length() - 1;
        while (i < j - 1) {
            if (s.charAt(i) != s.charAt(j)) return false;
            i++;
            j--;
        }
        return true;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.next();
        System.out.println(isPalindrome(s) ? "YES" : "NO");
        sc.close();
    }
}`,
      fixedCode: `import java.util.*;

public class Main {
    static boolean isPalindrome(String s) {
        int i = 0, j = s.length() - 1;
        while (i < j) {
            if (Character.toLowerCase(s.charAt(i)) != Character.toLowerCase(s.charAt(j))) return false;
            i++;
            j--;
        }
        return true;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.next();
        System.out.println(isPalindrome(s) ? "YES" : "NO");
        sc.close();
    }
}`,
      faultyMarkers: ['while (i < j - 1)', 'if (s.charAt(i) != s.charAt(j)) return false;'],
    },
  },

  'c-second-largest': {
    'C++': {
      buggyCode: `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    int largest = 0, second = 0;
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        if (x > largest) {
            second = largest;
            largest = x;
        } else if (x > second) {
            second = x;
        }
    }
    cout << second << endl;
    return 0;
}`,
      fixedCode: `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    int largest = -2000000000, second = -2000000000;
    for (int i = 0; i < n; i++) {
        int x;
        cin >> x;
        if (x > largest) {
            second = largest;
            largest = x;
        } else if (x > second && x < largest) {
            second = x;
        }
    }
    cout << second << endl;
    return 0;
}`,
      faultyMarkers: ['int largest = 0, second = 0;', 'else if (x > second) {'],
    },
    Java: {
      buggyCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int largest = 0, second = 0;
        for (int i = 0; i < n; i++) {
            int x = sc.nextInt();
            if (x > largest) {
                second = largest;
                largest = x;
            } else if (x > second) {
                second = x;
            }
        }
        System.out.println(second);
        sc.close();
    }
}`,
      fixedCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int largest = -2000000000, second = -2000000000;
        for (int i = 0; i < n; i++) {
            int x = sc.nextInt();
            if (x > largest) {
                second = largest;
                largest = x;
            } else if (x > second && x < largest) {
                second = x;
            }
        }
        System.out.println(second);
        sc.close();
    }
}`,
      faultyMarkers: ['int largest = 0, second = 0;', 'else if (x > second) {'],
    },
  },

  'c-move-zeroes': {
    'C++': {
      buggyCode: `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    int pos = 0;
    for (int i = 0; i < n; i++) {
        if (a[i] > 0) a[pos++] = a[i];
    }
    for (int i = pos; i < n - pos; i++) a[i] = 0;
    for (int i = 0; i < n; i++) {
        if (i) cout << " ";
        cout << a[i];
    }
    cout << endl;
    return 0;
}`,
      fixedCode: `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    int pos = 0;
    for (int i = 0; i < n; i++) {
        if (a[i] != 0) a[pos++] = a[i];
    }
    for (int i = pos; i < n; i++) a[i] = 0;
    for (int i = 0; i < n; i++) {
        if (i) cout << " ";
        cout << a[i];
    }
    cout << endl;
    return 0;
}`,
      faultyMarkers: ['if (a[i] > 0)', 'i < n - pos'],
    },
    Java: {
      buggyCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int pos = 0;
        for (int i = 0; i < n; i++) {
            if (a[i] > 0) a[pos++] = a[i];
        }
        for (int i = pos; i < n - pos; i++) a[i] = 0;
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < n; i++) {
            if (i > 0) out.append(' ');
            out.append(a[i]);
        }
        System.out.println(out);
        sc.close();
    }
}`,
      fixedCode: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = sc.nextInt();
        int pos = 0;
        for (int i = 0; i < n; i++) {
            if (a[i] != 0) a[pos++] = a[i];
        }
        for (int i = pos; i < n; i++) a[i] = 0;
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < n; i++) {
            if (i > 0) out.append(' ');
            out.append(a[i]);
        }
        System.out.println(out);
        sc.close();
    }
}`,
      faultyMarkers: ['if (a[i] > 0)', 'i < n - pos'],
    },
  },

  'c-prime-check': {
    'C++': {
      buggyCode: `#include <bits/stdc++.h>
using namespace std;

bool isPrime(int n) {
    if (n == 1) return false;
    for (int i = 2; i * i < n; i++) {
        if (n % i == 0) return false;
    }
    return true;
}

int main() {
    int n;
    if (!(cin >> n)) return 0;
    cout << (isPrime(n) ? "Prime" : "Not Prime") << endl;
    return 0;
}`,
      fixedCode: `#include <bits/stdc++.h>
using namespace std;

bool isPrime(int n) {
    if (n < 2) return false;
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) return false;
    }
    return true;
}

int main() {
    int n;
    if (!(cin >> n)) return 0;
    cout << (isPrime(n) ? "Prime" : "Not Prime") << endl;
    return 0;
}`,
      faultyMarkers: ['if (n == 1) return false;', 'i * i < n'],
    },
    Java: {
      buggyCode: `import java.util.*;

public class Main {
    static boolean isPrime(int n) {
        if (n == 1) return false;
        for (int i = 2; i * i < n; i++) {
            if (n % i == 0) return false;
        }
        return true;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        System.out.println(isPrime(n) ? "Prime" : "Not Prime");
        sc.close();
    }
}`,
      fixedCode: `import java.util.*;

public class Main {
    static boolean isPrime(int n) {
        if (n < 2) return false;
        for (int i = 2; i * i <= n; i++) {
            if (n % i == 0) return false;
        }
        return true;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = sc.nextInt();
        System.out.println(isPrime(n) ? "Prime" : "Not Prime");
        sc.close();
    }
}`,
      faultyMarkers: ['if (n == 1) return false;', 'i * i < n'],
    },
  },
};
