import type { CodePack } from './extra-for-c';

export const EXTRA_FOR_JAVA: Record<string, { C: CodePack; 'C++': CodePack }> = {
  'java-kth-largest': {
    C: {
      buggyCode: `#include <stdio.h>

static int heap[200005];
static int sz = 0;

static void push(int x) {
    int i = sz++;
    heap[i] = x;
    while (i > 0) {
        int p = (i - 1) / 2;
        if (heap[p] <= heap[i]) break;
        int t = heap[p];
        heap[p] = heap[i];
        heap[i] = t;
        i = p;
    }
}

static int popMin(void) {
    int res = heap[0];
    sz--;
    if (sz > 0) {
        heap[0] = heap[sz];
        int i = 0;
        for (;;) {
            int l = 2 * i + 1, r = 2 * i + 2, m = i;
            if (l < sz && heap[l] < heap[m]) m = l;
            if (r < sz && heap[r] < heap[m]) m = r;
            if (m == i) break;
            int t = heap[i];
            heap[i] = heap[m];
            heap[m] = t;
            i = m;
        }
    }
    return res;
}

int findKthLargest(int nums[], int n, int k) {
    for (int i = 0; i < n; i++) push(nums[i]);
    return heap[0];
}

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    int nums[100005];
    for (int i = 0; i < n; i++) scanf("%d", &nums[i]);
    printf("%d", findKthLargest(nums, n, k));
    return 0;
}`,
      fixedCode: `#include <stdio.h>

static int heap[200005];
static int sz = 0;

static void push(int x) {
    int i = sz++;
    heap[i] = x;
    while (i > 0) {
        int p = (i - 1) / 2;
        if (heap[p] <= heap[i]) break;
        int t = heap[p];
        heap[p] = heap[i];
        heap[i] = t;
        i = p;
    }
}

static int popMin(void) {
    int res = heap[0];
    sz--;
    if (sz > 0) {
        heap[0] = heap[sz];
        int i = 0;
        for (;;) {
            int l = 2 * i + 1, r = 2 * i + 2, m = i;
            if (l < sz && heap[l] < heap[m]) m = l;
            if (r < sz && heap[r] < heap[m]) m = r;
            if (m == i) break;
            int t = heap[i];
            heap[i] = heap[m];
            heap[m] = t;
            i = m;
        }
    }
    return res;
}

int findKthLargest(int nums[], int n, int k) {
    if (k <= 0 || k > n) return -1;
    sz = 0;
    for (int i = 0; i < n; i++) {
        push(nums[i]);
        if (sz > k) popMin();
    }
    return heap[0];
}

int main(void) {
    int n, k;
    if (scanf("%d %d", &n, &k) != 2) return 0;
    int nums[100005];
    for (int i = 0; i < n; i++) scanf("%d", &nums[i]);
    printf("%d", findKthLargest(nums, n, k));
    return 0;
}`,
      faultyMarkers: ['int findKthLargest(int nums[], int n, int k) {', 'for (int i = 0; i < n; i++) push(nums[i]);'],
    },
    'C++': {
      buggyCode: `#include <bits/stdc++.h>
using namespace std;

int findKthLargest(vector<int>& nums, int k) {
    priority_queue<int, vector<int>, greater<int>> minHeap;
    for (int num : nums) {
        minHeap.push(num);
    }
    return minHeap.top();
}

int main() {
    int n, k;
    if (!(cin >> n >> k)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    cout << findKthLargest(nums, k) << endl;
    return 0;
}`,
      fixedCode: `#include <bits/stdc++.h>
using namespace std;

int findKthLargest(vector<int>& nums, int k) {
    if (k <= 0 || k > (int)nums.size()) return -1;
    priority_queue<int, vector<int>, greater<int>> minHeap;
    for (int num : nums) {
        minHeap.push(num);
        if ((int)minHeap.size() > k) minHeap.pop();
    }
    return minHeap.top();
}

int main() {
    int n, k;
    if (!(cin >> n >> k)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];
    cout << findKthLargest(nums, k) << endl;
    return 0;
}`,
      faultyMarkers: ['int findKthLargest(vector<int>& nums, int k) {', 'minHeap.push(num);'],
    },
  },

  'java-tree-height': {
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
    if (node == -1) return 0;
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
      faultyMarkers: ['return l + r + 1;'],
    },
    'C++': {
      buggyCode: `#include <bits/stdc++.h>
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
    return leftHeight + rightHeight + 1;
}

int main() {
    Node* root = build(cin);
    cout << height(root) << endl;
    return 0;
}`,
      fixedCode: `#include <bits/stdc++.h>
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
}`,
      faultyMarkers: ['return leftHeight + rightHeight + 1;'],
    },
  },

  'java-first-unique': {
    C: {
      buggyCode: `#include <stdio.h>
#include <string.h>

char firstUnique(char s[]) {
    int n = (int)strlen(s);
    int freq[256] = {0};
    for (int i = 0; i < n; i++) freq[(unsigned char)s[i]] = 1;
    for (int i = n - 1; i >= 0; i--) {
        if (freq[(unsigned char)s[i]] == 1) return s[i];
    }
    return '_';
}

int main(void) {
    char s[100005];
    if (scanf("%s", s) != 1) return 0;
    printf("%c", firstUnique(s));
    return 0;
}`,
      fixedCode: `#include <stdio.h>
#include <string.h>

char firstUnique(char s[]) {
    int n = (int)strlen(s);
    int freq[256] = {0};
    for (int i = 0; i < n; i++) freq[(unsigned char)s[i]]++;
    for (int i = 0; i < n; i++) {
        if (freq[(unsigned char)s[i]] == 1) return s[i];
    }
    return '_';
}

int main(void) {
    char s[100005];
    if (scanf("%s", s) != 1) return 0;
    printf("%c", firstUnique(s));
    return 0;
}`,
      faultyMarkers: ['freq[(unsigned char)s[i]] = 1;', 'for (int i = n - 1; i >= 0; i--)'],
    },
    'C++': {
      buggyCode: `#include <bits/stdc++.h>
using namespace std;

char firstUnique(const string& s) {
    int freq[256] = {0};
    for (char c : s) freq[(unsigned char)c] = 1;
    for (int i = (int)s.size() - 1; i >= 0; i--) {
        if (freq[(unsigned char)s[i]] == 1) return s[i];
    }
    return '_';
}

int main() {
    string s;
    if (!(cin >> s)) return 0;
    cout << firstUnique(s) << endl;
    return 0;
}`,
      fixedCode: `#include <bits/stdc++.h>
using namespace std;

char firstUnique(const string& s) {
    int freq[256] = {0};
    for (char c : s) freq[(unsigned char)c]++;
    for (int i = 0; i < (int)s.size(); i++) {
        if (freq[(unsigned char)s[i]] == 1) return s[i];
    }
    return '_';
}

int main() {
    string s;
    if (!(cin >> s)) return 0;
    cout << firstUnique(s) << endl;
    return 0;
}`,
      faultyMarkers: ['freq[(unsigned char)c] = 1;', 'for (int i = (int)s.size() - 1; i >= 0; i--)'],
    },
  },

  'java-validate-bst': {
    C: {
      buggyCode: `#include <stdio.h>
#include <limits.h>

int leftc[100005], rightc[100005], val[100005];
int nodes = 0;

int build(void) {
    int v;
    if (scanf("%d", &v) != 1) return -1;
    if (v == -1) return -1;
    int id = nodes++;
    val[id] = v;
    leftc[id] = build();
    rightc[id] = build();
    return id;
}

int isBST(int node, long long mn, long long mx) {
    if (node == -1) return 1;
    if (val[node] < mn || val[node] > mx) return 0;
    return isBST(leftc[node], mn, val[node]) && isBST(rightc[node], val[node], mx);
}

int main(void) {
    int root = build();
    printf("%s", isBST(root, LLONG_MIN, LLONG_MAX) ? "YES" : "NO");
    return 0;
}`,
      fixedCode: `#include <stdio.h>
#include <limits.h>

int leftc[100005], rightc[100005], val[100005];
int nodes = 0;

int build(void) {
    int v;
    if (scanf("%d", &v) != 1) return -1;
    if (v == -1) return -1;
    int id = nodes++;
    val[id] = v;
    leftc[id] = build();
    rightc[id] = build();
    return id;
}

int isBST(int node, long long mn, long long mx) {
    if (node == -1) return 1;
    if (val[node] <= mn || val[node] >= mx) return 0;
    return isBST(leftc[node], mn, val[node]) && isBST(rightc[node], val[node], mx);
}

int main(void) {
    int root = build();
    printf("%s", isBST(root, LLONG_MIN, LLONG_MAX) ? "YES" : "NO");
    return 0;
}`,
      faultyMarkers: ['if (val[node] < mn || val[node] > mx) return 0;'],
    },
    'C++': {
      buggyCode: `#include <bits/stdc++.h>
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

bool isBST(Node* root, long long minVal, long long maxVal) {
    if (root == NULL) return true;
    if (root->val < minVal || root->val > maxVal) return false;
    return isBST(root->left, minVal, root->val) && isBST(root->right, root->val, maxVal);
}

int main() {
    Node* root = build(cin);
    cout << (isBST(root, LLONG_MIN, LLONG_MAX) ? "YES" : "NO") << endl;
    return 0;
}`,
      fixedCode: `#include <bits/stdc++.h>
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

bool isBST(Node* root, long long minVal, long long maxVal) {
    if (root == NULL) return true;
    if (root->val <= minVal || root->val >= maxVal) return false;
    return isBST(root->left, minVal, root->val) && isBST(root->right, root->val, maxVal);
}

int main() {
    Node* root = build(cin);
    cout << (isBST(root, LLONG_MIN, LLONG_MAX) ? "YES" : "NO") << endl;
    return 0;
}`,
      faultyMarkers: ['if (root->val < minVal || root->val > maxVal) return false;'],
    },
  },

  'java-two-sum': {
    C: {
      buggyCode: `#include <stdio.h>

int main(void) {
    int n, target;
    if (scanf("%d %d", &n, &target) != 2) return 0;
    int nums[100005];
    for (int i = 0; i < n; i++) scanf("%d", &nums[i]);

    int seenVal[100005], seenIdx[100005], cnt = 0;
    int r1 = -1, r2 = -1;
    for (int i = 0; i < n; i++) {
        seenVal[cnt] = nums[i];
        seenIdx[cnt] = i;
        cnt++;
        for (int j = 0; j < cnt; j++) {
            if (seenVal[j] == target - nums[i]) {
                r1 = seenIdx[j];
                r2 = i;
                goto done;
            }
        }
    }
done:
    printf("%d %d", r1, r2);
    return 0;
}`,
      fixedCode: `#include <stdio.h>

int main(void) {
    int n, target;
    if (scanf("%d %d", &n, &target) != 2) return 0;
    int nums[100005];
    for (int i = 0; i < n; i++) scanf("%d", &nums[i]);

    int seenVal[100005], seenIdx[100005], cnt = 0;
    int r1 = -1, r2 = -1;
    for (int i = 0; i < n; i++) {
        for (int j = 0; j < cnt; j++) {
            if (seenVal[j] == target - nums[i]) {
                r1 = seenIdx[j];
                r2 = i;
                goto done;
            }
        }
        seenVal[cnt] = nums[i];
        seenIdx[cnt] = i;
        cnt++;
    }
done:
    printf("%d %d", r1, r2);
    return 0;
}`,
      faultyMarkers: ['seenVal[cnt] = nums[i];', 'seenIdx[cnt] = i;'],
    },
    'C++': {
      buggyCode: `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, target;
    if (!(cin >> n >> target)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];

    unordered_map<int, int> seen;
    for (int i = 0; i < n; i++) {
        seen[nums[i]] = i;
        auto it = seen.find(target - nums[i]);
        if (it != seen.end()) {
            cout << it->second << " " << i << endl;
            return 0;
        }
    }
    cout << "-1 -1" << endl;
    return 0;
}`,
      fixedCode: `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, target;
    if (!(cin >> n >> target)) return 0;
    vector<int> nums(n);
    for (int i = 0; i < n; i++) cin >> nums[i];

    unordered_map<int, int> seen;
    for (int i = 0; i < n; i++) {
        auto it = seen.find(target - nums[i]);
        if (it != seen.end()) {
            cout << it->second << " " << i << endl;
            return 0;
        }
        seen[nums[i]] = i;
    }
    cout << "-1 -1" << endl;
    return 0;
}`,
      faultyMarkers: ['seen[nums[i]] = i;'],
    },
  },

  'java-merge-sorted': {
    C: {
      buggyCode: `#include <stdio.h>

int main(void) {
    int n, m;
    if (scanf("%d", &n) != 1) return 0;
    int a[100005], b[100005], res[200010];
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    scanf("%d", &m);
    for (int i = 0; i < m; i++) scanf("%d", &b[i]);

    int i = 0, j = 0, k = 0;
    while (i < n && j < m) {
        if (a[i] <= b[j]) res[k++] = a[i++];
        else res[k++] = b[j++];
    }
    while (i < n - 1) res[k++] = a[i++];
    while (j < m - 1) res[k++] = b[j++];

    for (int x = 0; x < k; x++) {
        if (x) printf(" ");
        printf("%d", res[x]);
    }
    return 0;
}`,
      fixedCode: `#include <stdio.h>

int main(void) {
    int n, m;
    if (scanf("%d", &n) != 1) return 0;
    int a[100005], b[100005], res[200010];
    for (int i = 0; i < n; i++) scanf("%d", &a[i]);
    scanf("%d", &m);
    for (int i = 0; i < m; i++) scanf("%d", &b[i]);

    int i = 0, j = 0, k = 0;
    while (i < n && j < m) {
        if (a[i] <= b[j]) res[k++] = a[i++];
        else res[k++] = b[j++];
    }
    while (i < n) res[k++] = a[i++];
    while (j < m) res[k++] = b[j++];

    for (int x = 0; x < k; x++) {
        if (x) printf(" ");
        printf("%d", res[x]);
    }
    return 0;
}`,
      faultyMarkers: ['while (i < n - 1) res[k++] = a[i++];', 'while (j < m - 1) res[k++] = b[j++];'],
    },
    'C++': {
      buggyCode: `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    cin >> m;
    vector<int> b(m);
    for (int i = 0; i < m; i++) cin >> b[i];

    vector<int> res;
    int i = 0, j = 0;
    while (i < n && j < m) {
        if (a[i] <= b[j]) res.push_back(a[i++]);
        else res.push_back(b[j++]);
    }
    while (i < n - 1) res.push_back(a[i++]);
    while (j < m - 1) res.push_back(b[j++]);

    for (int x = 0; x < (int)res.size(); x++) {
        if (x) cout << " ";
        cout << res[x];
    }
    cout << endl;
    return 0;
}`,
      fixedCode: `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n, m;
    if (!(cin >> n)) return 0;
    vector<int> a(n);
    for (int i = 0; i < n; i++) cin >> a[i];
    cin >> m;
    vector<int> b(m);
    for (int i = 0; i < m; i++) cin >> b[i];

    vector<int> res;
    int i = 0, j = 0;
    while (i < n && j < m) {
        if (a[i] <= b[j]) res.push_back(a[i++]);
        else res.push_back(b[j++]);
    }
    while (i < n) res.push_back(a[i++]);
    while (j < m) res.push_back(b[j++]);

    for (int x = 0; x < (int)res.size(); x++) {
        if (x) cout << " ";
        cout << res[x];
    }
    cout << endl;
    return 0;
}`,
      faultyMarkers: ['i < n - 1', 'j < m - 1'],
    },
  },

  'java-transpose-matrix': {
    C: {
      buggyCode: `#include <stdio.h>

int main(void) {
    int r, c;
    if (scanf("%d %d", &r, &c) != 2) return 0;
    int a[105][105], t[105][105];
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++) scanf("%d", &a[i][j]);

    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++)
            t[j][i] = a[i][j];

    for (int i = 0; i < r; i++) {
        for (int j = 0; j < c; j++) {
            if (j > 0) printf(" ");
            printf("%d", t[j][i]);
        }
        printf("\\n");
    }
    return 0;
}`,
      fixedCode: `#include <stdio.h>

int main(void) {
    int r, c;
    if (scanf("%d %d", &r, &c) != 2) return 0;
    int a[105][105], t[105][105];
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++) scanf("%d", &a[i][j]);

    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++)
            t[j][i] = a[i][j];

    for (int i = 0; i < c; i++) {
        for (int j = 0; j < r; j++) {
            if (j > 0) printf(" ");
            printf("%d", t[i][j]);
        }
        printf("\\n");
    }
    return 0;
}`,
      faultyMarkers: ['for (int i = 0; i < r; i++) {', 'printf("%d", t[j][i]);'],
    },
    'C++': {
      buggyCode: `#include <bits/stdc++.h>
using namespace std;

int main() {
    int r, c;
    if (!(cin >> r >> c)) return 0;
    vector<vector<int>> a(r, vector<int>(c));
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++) cin >> a[i][j];

    vector<vector<int>> t(c, vector<int>(r));
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++)
            t[j][i] = a[i][j];

    for (int i = 0; i < r; i++) {
        for (int j = 0; j < c; j++) {
            if (j > 0) cout << " ";
            cout << t[j][i];
        }
        cout << endl;
    }
    return 0;
}`,
      fixedCode: `#include <bits/stdc++.h>
using namespace std;

int main() {
    int r, c;
    if (!(cin >> r >> c)) return 0;
    vector<vector<int>> a(r, vector<int>(c));
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++) cin >> a[i][j];

    vector<vector<int>> t(c, vector<int>(r));
    for (int i = 0; i < r; i++)
        for (int j = 0; j < c; j++)
            t[j][i] = a[i][j];

    for (int i = 0; i < c; i++) {
        for (int j = 0; j < r; j++) {
            if (j > 0) cout << " ";
            cout << t[i][j];
        }
        cout << endl;
    }
    return 0;
}`,
      faultyMarkers: ['for (int i = 0; i < r; i++) {', 'cout << t[j][i];'],
    },
  },

  'java-max-consecutive': {
    C: {
      buggyCode: `#include <stdio.h>
#include <string.h>

int main(void) {
    char s[100005];
    if (scanf("%s", s) != 1) return 0;
    int n = (int)strlen(s);
    char best = s[0];
    int bestCount = 0;
    int count = 1;
    for (int i = 0; i < n; i++) {
        if (i > 0 && s[i] == s[i - 1]) count++;
        else count = 0;
        if (count >= bestCount) {
            bestCount = count;
            best = s[i];
        }
    }
    printf("%c%d", best, bestCount);
    return 0;
}`,
      fixedCode: `#include <stdio.h>
#include <string.h>

int main(void) {
    char s[100005];
    if (scanf("%s", s) != 1) return 0;
    int n = (int)strlen(s);
    char best = s[0];
    int bestCount = 1;
    int count = 1;
    for (int i = 1; i < n; i++) {
        if (s[i] == s[i - 1]) count++;
        else count = 1;
        if (count > bestCount) {
            bestCount = count;
            best = s[i];
        }
    }
    printf("%c%d", best, bestCount);
    return 0;
}`,
      faultyMarkers: ['else count = 0;', 'if (count >= bestCount)'],
    },
    'C++': {
      buggyCode: `#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    if (!(cin >> s)) return 0;
    int n = (int)s.size();
    char best = s[0];
    int bestCount = 0;
    int count = 1;
    for (int i = 0; i < n; i++) {
        if (i > 0 && s[i] == s[i - 1]) count++;
        else count = 0;
        if (count >= bestCount) {
            bestCount = count;
            best = s[i];
        }
    }
    cout << best << bestCount << endl;
    return 0;
}`,
      fixedCode: `#include <bits/stdc++.h>
using namespace std;

int main() {
    string s;
    if (!(cin >> s)) return 0;
    int n = (int)s.size();
    char best = s[0];
    int bestCount = 1;
    int count = 1;
    for (int i = 1; i < n; i++) {
        if (s[i] == s[i - 1]) count++;
        else count = 1;
        if (count > bestCount) {
            bestCount = count;
            best = s[i];
        }
    }
    cout << best << bestCount << endl;
    return 0;
}`,
      faultyMarkers: ['else count = 0;', 'if (count >= bestCount)'],
    },
  },

  'java-prime-string': {
    C: {
      buggyCode: `#include <stdio.h>
#include <string.h>

int isPrime(int n) {
    if (n < 2) return 0;
    for (int i = 2; i * i < n; i++) {
        if (n % i == 0) return 0;
    }
    return 1;
}

int isPrimeString(const char* s) {
    int len = (int)strlen(s);
    if (len == 0) return 0;
    int sum = 0;
    for (int i = 0; i < len; i++) sum += (unsigned char)s[i];
    return isPrime(sum);
}

int main(void) {
    char s[10005];
    if (scanf("%s", s) != 1) return 0;
    printf("%s", isPrimeString(s) ? "YES" : "NO");
    return 0;
}`,
      fixedCode: `#include <stdio.h>
#include <string.h>

int isPrime(int n) {
    if (n < 2) return 0;
    for (int i = 2; i * i <= n; i++) {
        if (n % i == 0) return 0;
    }
    return 1;
}

int isPrimeString(const char* s) {
    int len = (int)strlen(s);
    if (len == 0) return 0;
    int sum = 0;
    for (int i = 0; i < len; i++) sum += (unsigned char)s[i];
    return isPrime(sum) && isPrime(len);
}

int main(void) {
    char s[10005];
    if (scanf("%s", s) != 1) return 0;
    printf("%s", isPrimeString(s) ? "YES" : "NO");
    return 0;
}`,
      faultyMarkers: ['i * i < n', 'return isPrime(sum);'],
    },
    'C++': {
      buggyCode: `#include <bits/stdc++.h>
using namespace std;

bool isPrime(int n) {
    if (n < 2) return false;
    for (int i = 2; i * i < n; i++) {
        if (n % i == 0) return false;
    }
    return true;
}

bool isPrimeString(const string& s) {
    if (s.empty()) return false;
    int sum = 0;
    for (int i = 0; i < (int)s.size(); i++) sum += (unsigned char)s[i];
    return isPrime(sum);
}

int main() {
    string s;
    if (!(cin >> s)) return 0;
    cout << (isPrimeString(s) ? "YES" : "NO") << endl;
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

bool isPrimeString(const string& s) {
    if (s.empty()) return false;
    int sum = 0;
    for (int i = 0; i < (int)s.size(); i++) sum += (unsigned char)s[i];
    return isPrime(sum) && isPrime((int)s.size());
}

int main() {
    string s;
    if (!(cin >> s)) return 0;
    cout << (isPrimeString(s) ? "YES" : "NO") << endl;
    return 0;
}`,
      faultyMarkers: ['i * i < n', 'return isPrime(sum);'],
    },
  },

  'java-fibonacci': {
    C: {
      buggyCode: `#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    int a = 1, b = 1;
    for (int i = 0; i < n; i++) {
        if (i > 0) printf(" ");
        printf("%d", a);
        int c = a + b;
        a = b;
        b = c;
    }
    return 0;
}`,
      fixedCode: `#include <stdio.h>

int main(void) {
    int n;
    if (scanf("%d", &n) != 1) return 0;
    long long a = 0, b = 1;
    for (int i = 0; i < n; i++) {
        if (i > 0) printf(" ");
        printf("%lld", a);
        long long c = a + b;
        a = b;
        b = c;
    }
    return 0;
}`,
      faultyMarkers: ['int a = 1, b = 1;', 'int c = a + b;'],
    },
    'C++': {
      buggyCode: `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    int a = 1, b = 1;
    for (int i = 0; i < n; i++) {
        if (i > 0) cout << " ";
        cout << a;
        int c = a + b;
        a = b;
        b = c;
    }
    cout << endl;
    return 0;
}`,
      fixedCode: `#include <bits/stdc++.h>
using namespace std;

int main() {
    int n;
    if (!(cin >> n)) return 0;
    long long a = 0, b = 1;
    for (int i = 0; i < n; i++) {
        if (i > 0) cout << " ";
        cout << a;
        long long c = a + b;
        a = b;
        b = c;
    }
    cout << endl;
    return 0;
}`,
      faultyMarkers: ['int a = 1, b = 1;', 'int c = a + b;'],
    },
  },
};
