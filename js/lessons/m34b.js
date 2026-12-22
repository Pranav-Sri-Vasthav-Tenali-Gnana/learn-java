import { lesson } from '../mk.js';
export default {
'trees-bst': lesson({
  min: 32,
  learn: ['Walk a tree in preorder, inorder, postorder and level order, recursively and with a stack or queue', 'Write tree recursions by deciding what each node returns to its parent', 'Validate, search, insert into and delete from a binary search tree', 'Find the lowest common ancestor in a plain tree and in a BST', 'Solve “path” questions where the returned value differs from the answer', 'Rebuild a tree from two traversals and serialise it'],
  met: ['Nodes n', 'Height h', 'Cost'],
  boxes: [['node', 'Node', 'graph', 'val, left, right'], ['rec', 'Recursion', 'route', 'ask both children'], ['ret', 'Return value', 'key', 'what the parent needs'], ['ans', 'Answer', 'check', 'returned or recorded']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TREE  8 → (3 → (1, 6), 10 → (–, 14))', c: ['pre: 8 3 1 6 10 14', 'in: 1 3 6 8 10 14', 'post: 1 6 3 14 10 8', 'level: 8 | 3 10 | 1 6 14'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'A tree question is a recursion question in disguise',
      p: ['Maximum depth, balanced or not, same tree, lowest common ancestor, maximum path sum: about every second interview loop contains one of these. They look different, but the code is nearly always the same ten lines. A binary tree is either `null`, or a node with a value and two smaller trees. A function on trees follows that definition: it handles `null`, asks both children and combines the two answers.',
        'So the work is not in the walking. It is in one decision: **what must a node return so that its parent can do its job?** Once that sentence is written down, the code follows. This lesson trains the sentence, then adds the binary search tree, where the order of the values lets you skip half of the tree at each step.'],
      c: ['key', 'Say aloud what the function returns for one subtree before you write a line.'], on: ['node'], note: 'record of the idea:  f(null) = base   ·   f(node) = combine(node.val, f(node.left), f(node.right))', m: ['n', 'h', '?'] },
    { tag: 'THEORY', n: 'Vocabulary', h: 'Height, depth, and why “balanced” matters',
      p: ['The **depth** of a node counts the edges from the root down to it, the **height** of a tree counts the longest way from the root to a leaf. LeetCode counts nodes instead of edges for “maximum depth”, so ask or check the example. A complete tree with n nodes has a height of about log₂ n. A tree in which every node has a single child is a linked list with height n − 1.',
        'Every recursive walk needs O(h) stack frames. For a million nodes that is about 20 frames in a balanced tree and a million in a degenerate one, which ends in a `StackOverflowError` with the default stack size. This is why the memory answer for tree questions is **O(h)**, followed by the sentence “that is O(log n) if balanced and O(n) in the worst case”.'],
      c: ['tip', 'Time O(n), memory O(h): the standard answer for a full traversal.'], on: ['node'], dim: ['ans'], o: { mem: { l: 'SHAPE DECIDES THE HEIGHT, n = 1 000 000', c: ['balanced: h ≈ 20', 'random BST: h ≈ 50', 'sorted inserts: h = 999 999'], hl: [2] } }, note: 'static int depth(Node n) { return n == null ? 0 : 1 + Math.max(depth(n.left), depth(n.right)); }', m: ['10⁶', '20 … 10⁶', 'O(h) memory'] },
    { tag: 'CONCEPT', n: 'Three orders', h: 'Preorder, inorder, postorder: one line moves',
      p: ['The three depth-first orders differ only in the place of the visit. **Preorder** visits the node before its children, **inorder** between them, **postorder** after both. For the example tree: 8 3 1 6 10 14, then 1 3 6 8 10 14, then 1 6 3 14 10 8. The walk around the tree is identical, and only the moment of printing changes.',
        'Choose the order by the direction in which information flows. Preorder when a node passes something **down** to its children (a path so far, permitted limits) or when you copy a tree. Postorder when a node needs the results of its children (height, size, deletion). Inorder is the special one for binary search trees, because there it delivers the values in ascending order.'],
      table: [['Order', 'Visit', 'Typical use'], ['Preorder', 'node, left, right', 'copy, serialise, path from the root'], ['Inorder', 'left, node, right', 'sorted output of a BST, k-th smallest'], ['Postorder', 'left, right, node', 'height, sums, deleting'], ['Level order', 'row by row, with a queue', 'shortest depth, right side view']],
      c: ['key', 'Down with parameters: preorder. Up with return values: postorder.'], on: ['node', 'rec'], o: { mem: { hl: [1] } }, note: 'static void in(Node n) { if (n == null) return; in(n.left); visit(n); in(n.right); }', m: ['6', '2', 'O(n)'] },
    { tag: 'CONCEPT', n: 'With a stack', h: 'Inorder without recursion',
      p: ['“Now without recursion” is a common second question. You keep the stack yourself in an `ArrayDeque`: walk left as far as possible and push every node, then pop one, visit it, and continue with its right child. The loop runs while there is a current node **or** something on the stack. Each node is pushed once and popped once, so it stays O(n) with O(h) memory.',
        'The iterative form has two real advantages. It cannot overflow the thread stack, and it can **pause**: stop after the k-th pop and you have the k-th smallest value of a BST in O(h + k) without visiting the rest. An iterator over a BST (LeetCode 173) is precisely this loop, cut open: `next()` pops one node and pushes the left spine of its right child.'],
      c: ['tip', 'A recursion cannot stop in the middle and continue later. A loop with its own stack can.'], on: ['rec'], o: { mem: { l: 'STACK WHILE WALKING', c: ['push 8, 3, 1', 'pop 1', 'pop 3 → push 6', 'pop 6', 'pop 8 → push 10', '…'], hl: [1, 3] } }, note: 'while (cur != null || !st.isEmpty()) { while (cur != null) { st.push(cur); cur = cur.left; } cur = st.pop(); visit(cur); cur = cur.right; }', m: ['6', '2', 'O(h + k)'] },
    { tag: 'CONCEPT', n: 'Level order', h: 'Row by row with a queue, and the size trick',
      p: ['Breadth-first search uses a FIFO queue: take a node, add its children. To know where a row ends, read `int size = q.size()` **before** the inner loop and take exactly that many nodes. Afterwards the queue holds just the next row. Reading `q.size()` in the loop condition is the classic mistake, since the size changes while you add children.',
        'With this frame many questions become one line: the right side view is the last node of each row, the zigzag order reverses every second row, the average of a level is a sum divided by size. The **minimum** depth is also best answered here, because you can stop at the first leaf, while depth-first search would have to look at everything. `ArrayDeque` refuses `null`, so check children before adding them.'],
      c: ['warn', '`for (int i = 0; i < q.size(); i++)` with `q.poll()` inside is wrong: fix the size first.'], on: ['node', 'rec'], o: { mem: { l: 'QUEUE AT THE START OF EACH ROUND', c: ['[8]', '[3, 10]', '[1, 6, 14]', '[ ]'], hl: [1] } }, note: 'while (!q.isEmpty()) { int size = q.size(); for (int i = 0; i < size; i++) { Node n = q.poll(); … } }', m: ['6', '2', 'O(width)'] },
    { tag: 'SOLUTION', n: 'Return up', h: 'Balanced tree: return the height, signal the failure',
      p: ['“Is the tree balanced?” asks whether the two subtree heights of every node differ by at most 1. The naive version calls `height` for each node again and costs O(n · h): O(n²) for a chain. The better version computes the height once, in postorder, and uses the same return value to report a problem: −1 means “somewhere below, it is already unbalanced”.',
        'This trick appears everywhere. A node must tell its parent two things, a height and a yes/no, and you have three ways to do it: a special value such as −1, a small `record Info(int height, boolean ok)`, or a field that records the answer on the side. The record is the most readable one, and in an interview readability is worth more than saving an object.'],
      c: ['key', 'Two pieces of information per subtree: return a record, or a value that cannot occur otherwise.'], on: ['rec', 'ret'], o: { mem: { l: 'HEIGHT OR −1', c: ['leaf → 1', 'null → 0', '|l − r| ≤ 1 → max + 1', 'otherwise → −1', 'child −1 → −1'], hl: [3, 4] } }, note: 'int l = h(n.left); if (l < 0) return -1; int r = h(n.right); return r < 0 || Math.abs(l - r) > 1 ? -1 : 1 + Math.max(l, r);', m: ['n', 'h', 'O(n) not O(n²)'] },
    { tag: 'CASE', n: 'Path sum', h: 'Binary Tree Maximum Path Sum: returned value ≠ answer',
      p: ['The path may start and end anywhere, and it may bend once at its highest node. A node’s parent, however, can only continue a **straight** path. So there are two numbers. The node returns `val + max(left, right)`, the best path that runs down on one side. It records `left + val + right`, the best path that bends here. The answer is the maximum of all records.',
        'Negative subtrees are cut off with `Math.max(0, gain(child))`: taking nothing is better than taking a loss. The start value of the record must be `Integer.MIN_VALUE` rather than 0, otherwise a tree with only negative values returns 0, although the path must contain at least one node. The diameter of a tree is the same program with 1 instead of the value.'],
      c: ['key', 'Return what the parent can extend, record what is best at this node.'], on: ['ret', 'ans'], o: { mem: { l: 'TREE  −10 → (9, 20 → (15, 7))', c: ['9 returns 9', '15 returns 15', '7 returns 7', '20 returns 35, records 42', '−10 returns 25, records 34'], hl: [3] } }, note: 'int l = Math.max(0, gain(n.left)), r = Math.max(0, gain(n.right)); best = Math.max(best, l + n.val + r); return n.val + Math.max(l, r);', m: ['5', '3', '42'] },
    { tag: 'THEORY', n: 'BST rule', h: 'A binary search tree: the rule covers whole subtrees',
      p: ['In a BST **all** values in the left subtree are smaller than the node, and all in the right subtree are larger. Searching compares once per level and discards one side: O(h). The wrong mental model is “left child < node < right child”. The tree 5 → (3, 8 → (4, 9)) passes that local test, yet 4 stands to the right of 5 and will never be found.',
        'The correct validation passes limits down: each node must lie strictly between `lo` and `hi`, and going left makes the node’s value the new upper limit. Use `long` limits or nullable ones, because a node may contain `Integer.MIN_VALUE`. The alternative is an inorder walk that checks whether each value is greater than the previous one. Both are O(n).'],
      c: ['warn', 'Comparing a node with its two children only is the most common wrong answer.'], bad: ['node'], on: ['rec'], o: { mem: { l: 'LIMITS PASSED DOWN', c: ['5 in (−∞, ∞) ✓', '3 in (−∞, 5) ✓', '8 in (5, ∞) ✓', '4 in (5, 8) ✗'], hl: [3] } }, note: 'ok(n, lo, hi):  n == null || lo < n.val && n.val < hi && ok(n.left, lo, n.val) && ok(n.right, n.val, hi)', m: ['5', '2', 'O(n)'] },
    { tag: 'SOLUTION', n: 'Insert, delete', h: 'Changing a BST: return the new subtree',
      p: ['Insertion runs down like a search and attaches a new leaf. The elegant form returns the root of the changed subtree and lets the caller store it: `n.left = insert(n.left, x)`. The empty tree then needs no special case. Deletion uses the same shape with three situations: no child (return `null`), one child (return that child), two children.',
        'With two children you copy the smallest value of the right subtree, the **inorder successor**, into the node, and then delete that value from the right subtree, where it has at most one child. The order stays intact, since nothing lies between a node and its successor. All operations are O(h). Inserting sorted data makes h = n, which is why real libraries keep the tree balanced.'],
      c: ['tip', '`n.left = delete(n.left, x)` saves you from tracking the parent.'], on: ['node', 'ret'], o: { mem: { l: 'DELETE 8 FROM  8 → (3 → (1, 6), 10 → (–, 14))', c: ['successor of 8 = 10', 'root value becomes 10', 'delete 10 on the right → 14', '10 → (3 → (1, 6), 14)'], hl: [3] } }, note: 'static Node insert(Node n, int x) { if (n == null) return new Node(x); if (x < n.val) n.left = insert(n.left, x); else if (x > n.val) n.right = insert(n.right, x); return n; }', m: ['6', '2', 'O(h)'] },
    { tag: 'BRIDGE', n: 'In the JDK', h: 'TreeMap is a red-black tree, so you rarely write one',
      p: ['`TreeMap` and `TreeSet` are red-black trees: after every change, recolouring and rotations keep the height below about 2 · log₂(n + 1). `get`, `put`, `remove`, `floorKey`, `ceilingKey` are therefore O(log n) even for sorted input. `HashMap` turns a crowded bucket into such a tree as well, from 8 entries on if the table has at least 64 slots.',
        'In an interview you may use `TreeMap` whenever a question needs “the next larger” or “the smallest at least x” in changing data. What it does not offer is a rank: “how many keys are smaller than x” takes O(n) with `headMap(x).size()`, because the view counts its entries. For that you would write a tree with subtree sizes, or use a Fenwick tree.'],
      c: ['warn', '`treeMap.headMap(x).size()` looks harmless and is O(n).'], on: ['ans'], note: 'TreeMap<Integer, String> m → m.floorKey(x)  ·  m.ceilingKey(x)  ·  m.pollFirstEntry()', m: ['n', '≤ 2 log₂ n', 'O(log n)'] },
    { tag: 'CASE', n: 'Ancestor', h: 'Lowest common ancestor, plain tree and BST',
      p: ['In a plain tree the function returns “the LCA if it lies in here, otherwise p or q if one of them is in here, otherwise null”. If the current node is p or q, return it. Ask both sides. If both return something, p and q lie on different sides and the current node is the answer. Otherwise pass on the side that is not null. It takes O(n) time and three lines.',
        'In a BST you do not need to search at all. If both values are smaller, go left; if both are larger, go right; the first node where they part is the answer. That is O(h) with a loop and O(1) memory. Mention the assumption behind the short version: both nodes really are in the tree. If one is missing, the plain version returns the other one, which is wrong.'],
      c: ['key', 'BST: the first node with a value between p and q is the ancestor.'], on: ['rec', 'ret', 'ans'], o: { mem: { l: 'LCA IN  8 → (3 → (1, 6), 10 → (–, 14))', c: ['1, 6 → 3', '1, 14 → 8', '3, 6 → 3 (a node is its own ancestor)', '10, 14 → 10'], hl: [2] } }, note: 'if (n == null || n == p || n == q) return n; Node l = lca(n.left), r = lca(n.right); return l != null && r != null ? n : l != null ? l : r;', m: ['6', '2', 'O(n) | O(h)'] },
    { tag: 'CASE', n: 'Rebuild', h: 'From traversals back to the tree',
      p: ['Preorder tells you the root (its first element), and inorder tells you what is left and right of it. Find the root’s position in the inorder array, and the number of elements on its left is the size of the left subtree. A `HashMap` from value to inorder index avoids searching each time and brings the cost from O(n²) to O(n). It only works with distinct values.',
        'One traversal alone is not enough, and preorder with postorder is ambiguous when a node has a single child. A **serialisation** solves this differently: write preorder and include a marker for `null`, for example `8 3 1 # # 6 # # 10 # 14 # #`. Then a single sequence is unique, and reading it back is a recursion that consumes one token per call.'],
      c: ['tip', 'With null markers one preorder is sufficient. Without them you need inorder plus one more.'], on: ['rec', 'ans'], o: { mem: { l: 'pre = 8 3 1 6 10 14   ·   in = 1 3 6 8 10 14', c: ['root 8 at in[3]', 'left: 3 elements', 'right: 2 elements', 'next root 3'], hl: [0, 1] } }, note: 'read(): t = next token; if (t is "#") return null; Node n = new Node(t); n.left = read(); n.right = read(); return n;', m: ['6', '2', 'O(n)'] },
    { tag: 'INTERVIEW', n: 'Problem set', h: 'The problem list for trees',
      p: ['Work from top to bottom: the first block trains the return value, the second one the two-value trick, the third the BST. Test every solution with the empty tree, one node, a chain to the left, and a chain to the right. ★ marks your revision list; the roadmap also asks for all three traversals by heart, recursive and iterative.',
        'If you are stuck, assume that the recursive calls already return the right result for both children and only write the combination. Do not trace the recursion in your head through several levels. If the combination needs something the children do not return, then the return value is wrong, and not the code.'],
      table: [['Problem', 'What a node returns or records'], ['104 Max Depth, 110 Balanced', 'height, −1 as alarm'], ['100 Same Tree, 101 Symmetric', 'pairwise yes/no'], ['226 Invert', 'the changed subtree'], ['102 Level Order, 199 Right Side View', 'queue with fixed size'], ['543 Diameter', 'returns height, records l + r'], ['124 Maximum Path Sum ★', 'returns straight path, records the bend'], ['236 LCA, 235 LCA in a BST', 'found node or null'], ['98 Validate BST', 'limits passed down'], ['230 K-th Smallest, 173 Iterator', 'inorder with a stack'], ['450 Delete Node', 'the changed subtree'], ['105 Build from Pre/Inorder', 'index map'], ['297 Serialise', 'preorder with null markers']],
      c: ['tip', 'Trust the recursion: only write how two correct answers become one.'], on: ['ret'], note: 'test: null  ·  one node  ·  left chain  ·  right chain  ·  equal values', m: ['–', '–', '15 problems'] },
    { tag: 'RECAP', n: 'Rules', h: 'Trees on one page',
      p: ['Decide the return value, handle null, ask both children, combine. If the parent needs something different from what is asked, return one and record the other.',
        'In a BST the order replaces searching: limits go down, values come out sorted in inorder, and each step throws away one side. In production code this tree is called `TreeMap`.'],
      table: [['Situation', 'Tool'], ['Child needs information from above', 'parameter, preorder'], ['Parent needs information from below', 'return value, postorder'], ['Rows, minimum depth', 'queue, size fixed first'], ['Sorted, k-th smallest', 'inorder with a stack'], ['Path with a bend', 'return one side, record both'], ['BST valid?', 'limits lo, hi for the whole subtree'], ['Memory', 'O(h): log n … n']],
      c: ['key', 'What does one node return to its parent? Everything else is typing.'], on: ['node', 'rec', 'ret', 'ans'], note: 'null → base case   ·   left, right → trust   ·   combine → return or record', m: ['n', 'h', 'O(n) | O(h)'] },
  ],
  code: { title: 'JAVA', name: 'Walks.java', note: 'All four orders, the iterative inorder and the right side view.', src: `import java.util.*;

public class Walks {
    static class Node {
        int val; Node left, right;
        Node(int val) { this.val = val; }
        Node(int val, Node left, Node right) { this.val = val; this.left = left; this.right = right; }
    }
    static void pre(Node n, List<Integer> out)  { if (n == null) return; out.add(n.val); pre(n.left, out); pre(n.right, out); }
    static void in(Node n, List<Integer> out)   { if (n == null) return; in(n.left, out); out.add(n.val); in(n.right, out); }
    static void post(Node n, List<Integer> out) { if (n == null) return; post(n.left, out); post(n.right, out); out.add(n.val); }

    static List<Integer> inWithStack(Node root) {
        List<Integer> out = new ArrayList<>();
        Deque<Node> st = new ArrayDeque<>();
        Node cur = root;
        while (cur != null || !st.isEmpty()) {
            while (cur != null) { st.push(cur); cur = cur.left; }
            cur = st.pop();
            out.add(cur.val);
            cur = cur.right;
        }
        return out;
    }
    static List<List<Integer>> levels(Node root) {
        List<List<Integer>> rows = new ArrayList<>();
        Deque<Node> q = new ArrayDeque<>();
        if (root != null) q.add(root);
        while (!q.isEmpty()) {
            int size = q.size();                       // fixed before children are added
            List<Integer> row = new ArrayList<>();
            for (int i = 0; i < size; i++) {
                Node n = q.poll();
                row.add(n.val);
                if (n.left != null) q.add(n.left);
                if (n.right != null) q.add(n.right);
            }
            rows.add(row);
        }
        return rows;
    }
    public static void main(String[] args) {
        Node root = new Node(8, new Node(3, new Node(1), new Node(6)), new Node(10, null, new Node(14)));
        List<Integer> a = new ArrayList<>(), b = new ArrayList<>(), c = new ArrayList<>();
        pre(root, a); in(root, b); post(root, c);
        System.out.println("pre    " + a);
        System.out.println("in     " + b);
        System.out.println("post   " + c);
        System.out.println("stack  " + inWithStack(root));
        System.out.println("levels " + levels(root));
        List<Integer> right = new ArrayList<>();
        for (List<Integer> row : levels(root)) right.add(row.get(row.size() - 1));
        System.out.println("right side view " + right);
    }
}
`, out: `pre    [8, 3, 1, 6, 10, 14]
in     [1, 3, 6, 8, 10, 14]
post   [1, 6, 3, 14, 10, 8]
stack  [1, 3, 6, 8, 10, 14]
levels [[8], [3, 10], [1, 6, 14]]
right side view [8, 10, 14]` },
  codes: [{ title: 'JAVA', name: 'ReturnOrRecord.java', note: 'Height with alarm, diameter, maximum path sum, lowest common ancestor.', src: `public class ReturnOrRecord {
    static class Node {
        int val; Node left, right;
        Node(int val, Node left, Node right) { this.val = val; this.left = left; this.right = right; }
    }
    static Node n(int v, Node l, Node r) { return new Node(v, l, r); }
    static Node n(int v) { return new Node(v, null, null); }

    /** Height in nodes, or -1 if a subtree is unbalanced. */
    static int height(Node n) {
        if (n == null) return 0;
        int l = height(n.left);
        if (l < 0) return -1;
        int r = height(n.right);
        return r < 0 || Math.abs(l - r) > 1 ? -1 : 1 + Math.max(l, r);
    }
    static int best;
    static int maxPathSum(Node root) { best = Integer.MIN_VALUE; gain(root); return best; }
    static int gain(Node n) {
        if (n == null) return 0;
        int l = Math.max(0, gain(n.left)), r = Math.max(0, gain(n.right));
        best = Math.max(best, l + n.val + r);            // record: the path bends here
        return n.val + Math.max(l, r);                   // return: the parent can only extend one side
    }
    static Node lca(Node n, Node p, Node q) {
        if (n == null || n == p || n == q) return n;
        Node l = lca(n.left, p, q), r = lca(n.right, p, q);
        return l != null && r != null ? n : l != null ? l : r;
    }
    public static void main(String[] args) {
        Node six = n(6), one = n(1), three = n(3, one, six), fourteen = n(14);
        Node root = n(8, three, n(10, null, fourteen));
        System.out.println("height " + height(root) + ", chain " + height(n(1, n(2, n(3), null), null)));
        System.out.println("path sum " + maxPathSum(n(-10, n(9), n(20, n(15), n(7)))) + ", all negative " + maxPathSum(n(-3, n(-5), null)));
        System.out.println("lca(1, 6) = " + lca(root, one, six).val);
        System.out.println("lca(1, 14) = " + lca(root, one, fourteen).val);
        System.out.println("lca(3, 6) = " + lca(root, three, six).val);
    }
}
`, out: `height 3, chain -1
path sum 42, all negative -3
lca(1, 6) = 3
lca(1, 14) = 8
lca(3, 6) = 3` },
  { title: 'JAVA', name: 'Bst.java', note: 'Insert, search, delete, validate, serialise and rebuild.', src: `import java.util.*;

public class Bst {
    static class Node { int val; Node left, right; Node(int val) { this.val = val; } }

    static Node insert(Node n, int x) {
        if (n == null) return new Node(x);
        if (x < n.val) n.left = insert(n.left, x);
        else if (x > n.val) n.right = insert(n.right, x);
        return n;
    }
    static Node delete(Node n, int x) {
        if (n == null) return null;
        if (x < n.val) n.left = delete(n.left, x);
        else if (x > n.val) n.right = delete(n.right, x);
        else {
            if (n.left == null) return n.right;
            if (n.right == null) return n.left;
            Node s = n.right;
            while (s.left != null) s = s.left;           // inorder successor
            n.val = s.val;
            n.right = delete(n.right, s.val);
        }
        return n;
    }
    static boolean valid(Node n, long lo, long hi) {
        return n == null || lo < n.val && n.val < hi && valid(n.left, lo, n.val) && valid(n.right, n.val, hi);
    }
    static String write(Node n) { return n == null ? "#" : n.val + " " + write(n.left) + " " + write(n.right); }
    static Node read(Iterator<String> it) {
        String t = it.next();
        if (t.equals("#")) return null;
        Node n = new Node(Integer.parseInt(t));
        n.left = read(it);
        n.right = read(it);
        return n;
    }
    public static void main(String[] args) {
        Node root = null;
        for (int x : new int[]{8, 3, 10, 1, 6, 14}) root = insert(root, x);
        System.out.println(write(root));
        root = delete(root, 8);
        System.out.println("without 8: " + write(root));
        System.out.println("valid: " + valid(root, Long.MIN_VALUE, Long.MAX_VALUE));
        Node broken = read(List.of("5 3 # # 8 4 # # 9 # #".split(" ")).iterator());
        System.out.println("4 to the right of 5 valid: " + valid(broken, Long.MIN_VALUE, Long.MAX_VALUE));
        System.out.println("round trip: " + write(read(List.of(write(root).split(" ")).iterator())).equals(write(root)));
        TreeMap<Integer, String> map = new TreeMap<>(Map.of(8, "a", 3, "b", 10, "c"));
        System.out.println("floor 9 = " + map.floorKey(9) + ", ceiling 9 = " + map.ceilingKey(9));
    }
}
`, out: `8 3 1 # # 6 # # 10 # 14 # #
without 8: 10 3 1 # # 6 # # 14 # #
valid: true
4 to the right of 5 valid: false
round trip: true
floor 9 = 8, ceiling 9 = 10` }],
  quiz: [['Which traversal of a BST returns the values sorted?', ['Preorder', 'Inorder', 'Level order'], 1, 'Left subtree, node, right subtree is exactly the order of the values.'], ['What does a node return in Maximum Path Sum?', ['The best path that bends at it', 'The best straight path that the parent can extend', 'The sum of its subtree'], 1, 'The bent path is only recorded.'], ['How much memory does a recursive traversal need?', ['O(1)', 'O(h)', 'O(n log n)'], 1, 'One frame per level of the current path.']],
  cheat: ['Tree recursion: null → base, ask both children, combine.', 'Preorder passes down, postorder returns up, inorder sorts a BST.', 'Level order: `int size = q.size()` before the inner loop.', 'Path questions: return one side, record both sides.', 'Validate a BST with limits (long), not with the two children.', 'Delete with two children: copy the inorder successor, delete it on the right.', 'LCA: both sides non-null → this node. BST: first node between p and q.', 'O(n) time, O(h) memory; `TreeMap` = red-black tree, O(log n) guaranteed.'],
}),
'heaps-top-k': lesson({
  min: 30,
  learn: ['Read a binary heap as an array and compute parent and child positions', 'Explain why add and poll are O(log n) and heapify is O(n)', 'Use `PriorityQueue` with safe comparators', 'Solve top-k with a heap of size k, and say why a min-heap finds the largest', 'Merge k sorted lists and keep a running median with two heaps', 'Choose between heap, sorting, quickselect and buckets'],
  met: ['n', 'k', 'Cost'],
  boxes: [['in', 'Stream of values', 'layers', 'n elements'], ['heap', 'Heap', 'graph', 'array, best on top'], ['evict', 'Evict', 'filter', 'poll the worst of k'], ['out', 'Top k', 'check', 'what remains']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'MIN-HEAP AS ARRAY', c: ['[0] 1', '[1] 2', '[2] 5', '[3] 4', '[4] 3'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“The k largest, the k nearest, the next one due”',
      p: ['Ten best-paid employees out of a million, the five most frequent words, the closest drivers, the next job to run. All of these need only the **extreme** elements and never the complete order. Sorting works and costs O(n log n), but it answers more than was asked, and it needs all the data at once. A stream that never ends cannot be sorted.',
        'A heap keeps exactly one promise: the best element is on top. It pays O(log n) per change for that and says nothing about the rest. With this small promise you solve top-k in O(n log k) with memory for only k elements. In Java the heap is called `PriorityQueue`, and nearly every mistake with it is a mistake in the comparator.'],
      c: ['key', 'Need the extremes, not the order? Think heap.'], on: ['in', 'heap'], note: 'n = 1 000 000, k = 10:  sort ≈ n · 20 comparisons   ·   heap of 10 ≈ n · 1, plus a few log k', m: ['10⁶', '10', '?'] },
    { tag: 'THEORY', n: 'The structure', h: 'A complete tree that lives in an array',
      p: ['A binary min-heap has two rules. The shape: all levels are full, and the last one is filled from the left. The order: every parent is less than or equal to its children. Because the shape has no gaps, no node objects are needed. The tree is stored level by level in an array, and positions replace references: the children of i are `2i + 1` and `2i + 2`, the parent is `(i - 1) / 2`.',
        'Siblings have no order among themselves. The second smallest element is one of the two children of the root, but the third smallest can be on the second or third level. So the array of a heap is **not sorted**, and iterating over a `PriorityQueue` or printing it does not show a sorted sequence. Only repeated `poll()` does.'],
      c: ['warn', 'Printing a `PriorityQueue` shows the array of the heap, not the order of removal.'], on: ['heap'], o: { mem: { hl: [0] } }, note: 'parent(i) = (i - 1) / 2   ·   left(i) = 2i + 1   ·   right(i) = 2i + 2', m: ['5', '–', 'top O(1)'] },
    { tag: 'CONCEPT', n: 'Sift up, down', h: 'add climbs, poll sinks',
      p: ['`add(x)` puts x at the end of the array and swaps it with its parent as long as it is smaller: **sift up**. `poll()` takes the root, moves the last element to the top and swaps it with the smaller of its two children until the order is right again: **sift down**. The tree has about log₂ n levels, so both are O(log n). `peek()` only reads position 0 and is O(1).',
        'Taking the *smaller* child when sinking is essential. If you swapped with the larger one, it would become the parent of a smaller sibling and break the rule. On random data an `add` is cheaper than the limit suggests: half of all elements are leaves, and a new value rises only a small constant number of levels on average.'],
      c: ['key', 'Both repairs follow a single path from top to bottom: log₂ n steps.'], on: ['heap', 'evict'], o: { mem: { l: 'poll() ON [1, 2, 5, 4, 3]', c: ['take 1', '3 to the top: [3, 2, 5, 4]', 'swap with 2: [2, 3, 5, 4]', '3 < 4: done'], hl: [2] } }, note: 'while (left(i) < n) { int c = smaller child; if (h[i] <= h[c]) break; swap(i, c); i = c; }', m: ['5', '–', 'O(log n)'] },
    { tag: 'THEORY', n: 'Heapify', h: 'Building a heap from n values is O(n)',
      p: ['Adding n values one by one costs O(n log n) in the worst case. If all values are known, start at the last parent and sift down every node, moving backwards to the root. This looks like n · log n as well, but most nodes are near the bottom: half of them are leaves and move 0 levels, a quarter moves at most 1, an eighth at most 2. The sum n/4 · 1 + n/8 · 2 + n/16 · 3 + … stays below n.',
        'In Java `new PriorityQueue<>(collection)` does this in O(n). `addAll` does **not**: it calls `add` for each element. The constructor with a collection has a catch, since it accepts no comparator and uses the natural order (or the order of a given `SortedSet` or `PriorityQueue`). With your own comparator you build the queue empty and add the elements.'],
      c: ['tip', '“Heapify is O(n), because most nodes are close to the bottom” is the sentence they want to hear.'], on: ['in', 'heap'], o: { mem: { l: 'LEVELS A NODE CAN SINK', c: ['n/2 nodes: 0', 'n/4: 1', 'n/8: 2', 'n/16: 3', 'root: log n'], hl: [0] } }, note: 'for (int i = n / 2 - 1; i >= 0; i--) siftDown(i);', m: ['n', '–', 'O(n)'] },
    { tag: 'CONCEPT', n: 'PriorityQueue', h: 'The Java class and its limits',
      p: ['`PriorityQueue` is a min-heap by natural order: `poll()` returns the **smallest** element. For a max-heap pass `Comparator.reverseOrder()`, or `Comparator.comparingInt(Employee::salary).reversed()` for objects. `null` is not allowed, equal elements come out in no guaranteed order, and the class is not thread-safe; `PriorityBlockingQueue` is.',
        'Two methods are more expensive than they look. `contains(x)` and `remove(x)` search the array linearly: O(n). And the queue does not notice when an element **changes** while it is inside. If you modify the priority of an object, the heap is silently wrong. Remove it, change it and add it again, or add a new entry and skip outdated ones when polling (“lazy deletion”).'],
      c: ['warn', 'Never change a field used by the comparator while the object is in the queue.'], on: ['heap'], table: [['Method', 'Cost'], ['`add`, `offer`, `poll`', 'O(log n)'], ['`peek`', 'O(1)'], ['`contains`, `remove(Object)`', 'O(n)'], ['`new PriorityQueue<>(list)`', 'O(n)'], ['iterator, `toString`', 'array order, not sorted']], note: 'var maxHeap = new PriorityQueue<Integer>(Comparator.reverseOrder());', m: ['n', '–', 'O(log n)'] },
    { tag: 'PROBLEM', n: 'Comparator trap', h: '`(a, b) -> b - a` works until it does not',
      p: ['Many solutions, including those in revision notes, write a max-heap as `(a, b) -> b - a`. For small values that is right. For large ones the subtraction overflows: with a = −2 000 000 000 and b = 2 000 000 000 the result of `b - a` is 4 000 000 000, which as an `int` is −294 967 296. The sign is wrong, and the smaller value is treated as the larger one. No exception is thrown.',
        'Use `Integer.compare(b, a)`, `Comparator.reverseOrder()` or `Comparator.comparingInt(…)`. They compare without subtracting, and they read better. The same error lurks with `double` differences cast to `int`: `(int) (a.dist - b.dist)` makes 0.3 and 0.9 equal. Interviewers like to ask exactly this, because the code passes all the small examples.'],
      c: ['warn', 'A comparator that subtracts is an overflow waiting for large inputs.'], bad: ['heap'], o: { mem: { l: 'compare(−2 000 000 000, 2 000 000 000) FOR A MAX-HEAP', c: ['b − a = 4 000 000 000', 'as int: −294 967 296', 'sign wrong ✗', 'Integer.compare(b, a) = 1 ✓'], hl: [1, 2] } }, note: '(a, b) -> b - a ✗    Integer.compare(b, a) ✓    Comparator.comparingInt(Employee::salary).reversed() ✓', m: ['2', '–', 'wrong order'] },
    { tag: 'SOLUTION', n: 'Top k', h: 'The k largest need a MIN-heap of size k',
      p: ['Keep the k best values seen so far. The only one that can be replaced is the **weakest** of them, so this one must be on top: a min-heap for the k largest. For each value: add it, and if the size exceeds k, poll. What is left at the end are the k largest, and the top of the heap is the k-th largest. The cost is O(n log k) time and O(k) memory.',
        'The first idea is usually a max-heap with all n values and k polls. That works as well: O(n) to build plus O(k log n), but it needs O(n) memory and all the data in advance. The small heap processes a stream. It becomes faster still if you compare first: only when x is greater than `peek()` does it enter. On random data that happens rarely, and most elements cost one comparison.'],
      c: ['key', 'k largest → min-heap; k smallest → max-heap. The candidate for eviction is on top.'], on: ['in', 'heap', 'evict', 'out'], o: { mem: { l: 'k = 2, VALUES 1 4 5 3 2', c: ['[1]', '[1, 4]', '5: evict 1 → [4, 5]', '3: evict 3 → [4, 5]', '2: evict 2 → [4, 5]'], hl: [4] } }, note: 'for (int x : a) { pq.add(x); if (pq.size() > k) pq.poll(); }   // pq.peek() = k-th largest', m: ['5', '2', 'O(n log k)'] },
    { tag: 'CASE', n: 'Frequent', h: 'Top K Frequent: map first, then heap or buckets',
      p: ['Count with a `HashMap`, then apply top-k to the map entries, ordered by the count. With m distinct values this is O(n + m log k). If ties have an order (“alphabetically for equal frequency”), the comparator for the heap must be the reverse of the output order, because the weakest is on top: smaller count first, and for equal counts the *later* word first.',
        'There is an O(n) solution without a heap. A frequency is at most n, so put each value into the bucket with its frequency and read the buckets from the back until k values are collected. This is counting sort applied to the counts. For K Closest Points use the squared distance and leave out the square root: the order is the same, and it stays an integer.'],
      c: ['tip', 'Frequencies lie between 1 and n: buckets make it O(n).'], on: ['heap', 'out'], o: { mem: { l: 'COUNTS → BUCKETS', c: ['a:3', 'b:1', 'c:2', 'bucket 3: a', 'bucket 2: c', 'bucket 1: b'], hl: [3, 4] } }, note: 'heap order for “top words”:  comparing(count).thenComparing(word, reverseOrder())', m: ['n', '2', 'O(n)'] },
    { tag: 'CASE', n: 'Merge k', h: 'Merge k sorted lists: one candidate per list',
      p: ['The next output is always the smallest of the k current heads. Put the k heads into a min-heap, poll one, append it, and add its successor from the same list. Each of the N elements enters and leaves once, and the heap never holds more than k: O(N log k). Comparing all heads each time would be O(N · k), and putting everything together and sorting would ignore that the lists are sorted.',
        'Remember where an element comes from: a list node knows its `next`, for arrays you store `{value, list, index}`. The pattern reaches far beyond interviews. External sorting merges sorted files that do not fit into memory in this way, LSM databases merge their segments, and log viewers merge the output of several servers by time. The k-th smallest in a sorted matrix is the same pattern with rows as lists.'],
      c: ['key', 'The heap holds the front of each list: k entries, never N.'], on: ['in', 'heap', 'out'], o: { mem: { l: 'LISTS 1→4→5, 1→3→4, 2→6', c: ['heap 1 1 2', 'out 1, add 4', 'out 1, add 3', 'out 2, add 6', 'out 3, add 4', '…'], hl: [0] } }, note: 'Node n = pq.poll(); tail = tail.next = n; if (n.next != null) pq.add(n.next);', m: ['8', '3', 'O(N log k)'] },
    { tag: 'CASE', n: 'Median', h: 'A running median with two heaps',
      p: ['The median of a growing stream needs the middle, not an extreme. Split the values: a **max-heap** holds the smaller half, a **min-heap** the larger half. The two tops are the neighbours of the middle. With an odd count the larger heap’s top is the median, otherwise it is the mean of both tops. Adding costs O(log n), asking O(1).',
        'The safe way to add avoids case distinctions: put x into the lower heap, move its largest to the upper heap, and if the upper heap has become larger, move its smallest back. After that every value in the lower heap is ≤ every value in the upper one, and the sizes differ by at most 1. Compute the mean as `lo / 2.0 + hi / 2.0` or with `long`, since the sum of two ints can overflow.'],
      c: ['key', 'Two heaps back to back: the tops meet in the middle.'], on: ['heap', 'evict'], o: { mem: { l: 'ADD 5, 2, 8, 1', c: ['low max-heap: 2 1', 'high min-heap: 5 8', 'median (2 + 5) / 2 = 3.5'], hl: [2] } }, note: 'low.add(x); high.add(low.poll()); if (high.size() > low.size()) low.add(high.poll());', m: ['4', '–', 'O(log n)'] },
    { tag: 'CASE', n: 'Scheduling', h: 'Task Scheduler, Reorganize String: always the most frequent next',
      p: ['Reorganize String asks for an order in which no two equal letters are adjacent. The greedy rule: always place the letter with the most copies left, except the one just used. A max-heap supplies it. Poll the best letter, append it, and hold it back for one round before returning it to the heap. It is impossible exactly if one letter appears more than `(n + 1) / 2` times.',
        'Task Scheduler generalises this to a pause of n rounds: the held-back tasks wait in a queue with the time at which they may return. Real schedulers look the same. `ScheduledThreadPoolExecutor` and `DelayQueue` keep their tasks in a heap ordered by the due time, so the thread only ever has to look at the top and sleep until then.'],
      c: ['tip', 'Heap for “what is best now”, queue for “who has to wait”.'], on: ['heap', 'out'], o: { mem: { l: 'aaabbc', c: ['a (2 left)', 'b (1 left)', 'a (1 left)', 'b (0 left)', 'a', 'c'], hl: [0, 2, 4] } }, note: 'cur = pq.poll(); sb.append(cur); if (held != null) pq.add(held); held = cur.count > 0 ? cur : null;', m: ['6', '3 letters', 'O(n log 26)'] },
    { tag: 'TRADE-OFF', n: 'Which tool', h: 'Heap, sort, quickselect or buckets?',
      p: ['If everything is in memory and you need it only once, sorting is often the best answer in practice: one line, O(n log n), fast in reality. Quickselect finds the k-th element in O(n) on average, but it changes the array, has an O(n²) worst case and needs all the data. The heap wins with streams, with small k, and when data keeps arriving.',
        'A `TreeMap` or `TreeSet` can do what a heap can, plus removal of any element in O(log n) and access to both ends. That makes it the right choice for a sliding-window median or an order book, at the price of more memory. Say the comparison aloud, then choose: interviewers ask “why not just sort?” in order to hear exactly this reasoning.'],
      table: [['Tool', 'Time', 'Memory', 'Good if'], ['Sort', 'O(n log n)', 'O(1) – O(n)', 'once, data in memory'], ['Heap of size k', 'O(n log k)', 'O(k)', 'stream, small k'], ['Quickselect', 'O(n) average', 'O(1)', 'array may be changed'], ['Buckets', 'O(n)', 'O(n)', 'small value range'], ['TreeMap', 'O(n log n)', 'O(n)', 'remove any element, both ends']],
      c: ['tip', 'State two options with their costs before you choose one.'], on: ['heap'], note: '“k-th largest”: sort → heap of size k → quickselect: that is the expected progression', m: ['n', 'k', 'depends'] },
    { tag: 'INTERVIEW', n: 'Problem set', h: 'The problem list for heaps',
      p: ['Before coding, answer three questions: what is an entry, what does the comparator say, who is on top? Then test k = 1, k = n, equal values, and negative numbers. ★ marks your revision list. Your roadmap also names the employee example: top salaries with a comparator on objects, and that both variants (n and k elements in the heap) should be explained with their costs.',
        'Typical follow-ups: “the data does not fit into memory” (heap of size k over a stream, or merging sorted files), “k is nearly n” (then find the n − k smallest or simply sort), “several machines” (each one sends its own top k, and a last heap merges them).'],
      table: [['Problem', 'Heap'], ['215 K-th Largest ★, 703 in a Stream', 'min-heap of size k'], ['973 K Closest Points', 'max-heap by squared distance'], ['347 / 692 Top K Frequent', 'min-heap by count, or buckets'], ['23 Merge k Sorted Lists ★', 'min-heap with the k heads'], ['378 K-th in Sorted Matrix', 'one entry per row'], ['295 Median of a Stream', 'max-heap and min-heap'], ['1046 Last Stone Weight', 'max-heap'], ['767 Reorganize String ★', 'max-heap by count, hold one back'], ['621 Task Scheduler', 'max-heap and waiting queue'], ['355 Design Twitter', 'merge the last tweets of k people'], ['253 Meeting Rooms II', 'min-heap of end times']],
      c: ['key', 'Entry, comparator, who is on top: answer these before typing.'], on: ['heap', 'evict'], note: 'record Entry(int value, int list, int index) {}', m: ['–', '–', '13 problems'] },
    { tag: 'RECAP', n: 'Rules', h: 'Heaps on one page',
      p: ['A heap promises the best element and nothing else. That is why it is cheap: O(1) to look, O(log n) to change, O(n) to build.',
        'Top-k turns the direction around: whoever is to be evicted has to be on top. Merging keeps one candidate per source, the median uses two heaps back to back.'],
      table: [['Task', 'Heap'], ['k largest', 'min-heap, size k'], ['k smallest / closest', 'max-heap, size k'], ['k sorted sources', 'min-heap with one entry per source'], ['Median', 'max-heap (low) + min-heap (high)'], ['Next due', 'min-heap by time'], ['Priority changes', 'new entry, skip outdated ones'], ['Comparator', '`Integer.compare`, never subtraction']],
      c: ['key', 'Who may be thrown out next? Put that one on top.'], on: ['in', 'heap', 'evict', 'out'], note: 'add → if (size > k) poll → peek = k-th', m: ['n', 'k', 'O(n log k)'] },
  ],
  code: { title: 'JAVA', name: 'MinHeap.java', note: 'A heap by hand: add, poll and heapify, next to PriorityQueue.', src: `import java.util.*;

public class MinHeap {
    private int[] h = new int[4];
    private int n;

    MinHeap() { }
    MinHeap(int[] values) {                               // heapify: O(n)
        h = values.clone();
        n = h.length;
        for (int i = n / 2 - 1; i >= 0; i--) down(i);
    }
    void add(int x) {
        if (n == h.length) h = Arrays.copyOf(h, Math.max(4, 2 * n));
        h[n] = x;
        up(n++);
    }
    int poll() {
        if (n == 0) throw new NoSuchElementException("empty heap");
        int top = h[0];
        h[0] = h[--n];
        down(0);
        return top;
    }
    private void up(int i) {
        while (i > 0 && h[i] < h[(i - 1) / 2]) { swap(i, (i - 1) / 2); i = (i - 1) / 2; }
    }
    private void down(int i) {
        while (2 * i + 1 < n) {
            int c = 2 * i + 1;
            if (c + 1 < n && h[c + 1] < h[c]) c++;        // the smaller child
            if (h[i] <= h[c]) return;
            swap(i, c);
            i = c;
        }
    }
    private void swap(int i, int j) { int t = h[i]; h[i] = h[j]; h[j] = t; }
    @Override public String toString() { return Arrays.toString(Arrays.copyOf(h, n)); }

    public static void main(String[] args) {
        MinHeap a = new MinHeap();
        for (int x : new int[]{5, 3, 4, 1, 2}) { a.add(x); System.out.println("add " + x + " -> " + a); }
        System.out.println("poll " + a.poll() + " -> " + a);
        MinHeap b = new MinHeap(new int[]{5, 3, 4, 1, 2});
        System.out.println("heapify -> " + b);
        PriorityQueue<Integer> pq = new PriorityQueue<>(List.of(5, 3, 4, 1, 2));
        System.out.println("PriorityQueue prints " + pq);
        StringBuilder sb = new StringBuilder("polls ");
        while (!pq.isEmpty()) sb.append(pq.poll()).append(' ');
        System.out.println(sb.toString().trim());
    }
}
`, out: `add 5 -> [5]
add 3 -> [3, 5]
add 4 -> [3, 5, 4]
add 1 -> [1, 3, 4, 5]
add 2 -> [1, 2, 4, 5, 3]
poll 1 -> [2, 3, 4, 5]
heapify -> [1, 2, 4, 3, 5]
PriorityQueue prints [1, 2, 4, 3, 5]
polls 1 2 3 4 5` },
  codes: [{ title: 'JAVA', name: 'TopK.java', note: 'Top-k with a small heap, objects, frequent words, and the overflow in a comparator.', src: `import java.util.*;

public class TopK {
    record Employee(String name, int salary) {}

    static List<Integer> largest(int[] a, int k) {
        PriorityQueue<Integer> pq = new PriorityQueue<>();          // min-heap: the weakest is on top
        for (int x : a) {
            if (pq.size() < k) pq.add(x);
            else if (x > pq.peek()) { pq.poll(); pq.add(x); }
        }
        List<Integer> out = new ArrayList<>(pq);
        out.sort(Comparator.reverseOrder());
        return out;
    }
    static List<String> frequent(String text, int k) {
        Map<String, Integer> count = new HashMap<>();
        for (String w : text.split(" ")) count.merge(w, 1, Integer::sum);
        // weakest on top: fewer occurrences, and for equal counts the later word
        PriorityQueue<String> pq = new PriorityQueue<>(
                Comparator.<String>comparingInt(count::get).thenComparing(Comparator.reverseOrder()));
        for (String w : count.keySet()) { pq.add(w); if (pq.size() > k) pq.poll(); }
        LinkedList<String> out = new LinkedList<>();
        while (!pq.isEmpty()) out.addFirst(pq.poll());
        return out;
    }
    public static void main(String[] args) {
        System.out.println(largest(new int[]{1, 4, 5, 3, 2}, 2));
        PriorityQueue<Employee> top = new PriorityQueue<>(Comparator.comparingInt(Employee::salary));
        for (Employee e : List.of(new Employee("Asha", 90), new Employee("Ben", 70), new Employee("Chen", 120), new Employee("Dana", 80))) {
            top.add(e);
            if (top.size() > 2) System.out.println("evicted " + top.poll());
        }
        System.out.println("2nd highest " + top.peek());
        System.out.println(frequent("the cat and the dog and a bird", 3));

        int a = -2_000_000_000, b = 2_000_000_000;
        System.out.println("b - a = " + (b - a) + ", Integer.compare(b, a) = " + Integer.compare(b, a));
        PriorityQueue<Integer> wrong = new PriorityQueue<>((x, y) -> y - x);
        wrong.add(a); wrong.add(b);
        System.out.println("largest by subtraction: " + wrong.peek());
    }
}
`, out: `[5, 4]
evicted Employee[name=Ben, salary=70]
evicted Employee[name=Dana, salary=80]
2nd highest Employee[name=Asha, salary=90]
[and, the, a]
b - a = -294967296, Integer.compare(b, a) = 1
largest by subtraction: -2000000000` },
  { title: 'JAVA', name: 'MergeAndMedian.java', note: 'Merge k sorted arrays, a running median, and Reorganize String.', src: `import java.util.*;

public class MergeAndMedian {
    record Entry(int value, int list, int index) {}

    static List<Integer> merge(int[][] lists) {
        PriorityQueue<Entry> pq = new PriorityQueue<>(Comparator.comparingInt(Entry::value));
        for (int i = 0; i < lists.length; i++) if (lists[i].length > 0) pq.add(new Entry(lists[i][0], i, 0));
        List<Integer> out = new ArrayList<>();
        while (!pq.isEmpty()) {
            Entry e = pq.poll();
            out.add(e.value());
            int next = e.index() + 1;
            if (next < lists[e.list()].length) pq.add(new Entry(lists[e.list()][next], e.list(), next));
        }
        return out;
    }
    static class Median {
        private final PriorityQueue<Integer> low = new PriorityQueue<>(Comparator.reverseOrder());
        private final PriorityQueue<Integer> high = new PriorityQueue<>();
        void add(int x) {
            low.add(x);
            high.add(low.poll());
            if (high.size() > low.size()) low.add(high.poll());
        }
        double get() { return low.size() > high.size() ? low.peek() : low.peek() / 2.0 + high.peek() / 2.0; }
    }
    static String reorganize(String s) {
        int[] count = new int[26];
        for (char c : s.toCharArray()) count[c - 'a']++;
        PriorityQueue<Integer> pq = new PriorityQueue<>((x, y) -> count[x] != count[y] ? Integer.compare(count[y], count[x]) : Integer.compare(x, y));
        for (int c = 0; c < 26; c++) if (count[c] > 0) pq.add(c);
        StringBuilder sb = new StringBuilder();
        int held = -1;
        while (!pq.isEmpty()) {
            int c = pq.poll();
            sb.append((char) ('a' + c));
            count[c]--;                                       // c is outside the heap: safe to change
            if (held >= 0 && count[held] > 0) pq.add(held);
            held = c;
        }
        return sb.length() == s.length() ? sb.toString() : "";
    }
    public static void main(String[] args) {
        System.out.println(merge(new int[][]{{1, 4, 5}, {1, 3, 4}, {}, {2, 6}}));
        Median m = new Median();
        for (int x : new int[]{5, 2, 8, 1}) { m.add(x); System.out.println("add " + x + ", median " + m.get()); }
        System.out.println(reorganize("aaabbc") + " | " + reorganize("aaab") + " |");
    }
}
`, out: `[1, 1, 2, 3, 4, 4, 5, 6]
add 5, median 5.0
add 2, median 3.5
add 8, median 5.0
add 1, median 3.5
ababac |  |` }],
  quiz: [['You want the 10 largest of a million values. Which heap?', ['A max-heap of size 10', 'A min-heap of size 10', 'A min-heap with all values'], 1, 'The weakest of the ten must be on top, since it is evicted next.'], ['What does building a heap from n known values cost?', ['O(n)', 'O(n log n)', 'O(log n)'], 0, 'Most nodes are near the bottom and hardly sink.'], ['What is wrong with `(a, b) -> b - a`?', ['It sorts ascending', 'It can overflow', 'It does not compile'], 1, 'The sign flips for distant values.']],
  cheat: ['Array: children `2i + 1`, `2i + 2`, parent `(i - 1) / 2`.', '`add`, `poll` O(log n), `peek` O(1), `remove(x)`, `contains` O(n), build O(n).', 'k largest: min-heap, `add`, `if (size > k) poll`, `peek()` = k-th.', 'Comparator: `Integer.compare(b, a)` or `reverseOrder()`, never `b - a`.', 'Merge k lists: one entry per list, O(N log k).', 'Median: max-heap low, min-heap high, sizes differ by ≤ 1.', 'Never change a priority inside the queue: add a new entry, skip the old one.', 'Printing a PriorityQueue is not sorted.'],
}),
'tries': lesson({
  min: 26,
  learn: ['Build a trie with insert, search and startsWith', 'Compare it honestly with HashSet and TreeSet', 'Choose between child arrays and child maps', 'Add counts, words and top lists to the nodes', 'Solve wildcard search, word search on a board and word break', 'Use a binary trie for maximum XOR and longest prefix routing'],
  met: ['Words', 'Key length L', 'Cost'],
  boxes: [['word', 'Word', 'doc', 'characters'], ['path', 'Path', 'route', 'one node per letter'], ['end', 'End flag', 'flag', 'a word stops here'], ['sub', 'Subtree', 'graph', 'all words with the prefix']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TRIE FOR car, card, care, dog', c: ['root → c, d', 'c → a → r*', 'r → d*, e*', 'd → o → g*'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Which words start with “car”?',
      p: ['A `HashSet<String>` answers “is *card* in the dictionary?” as fast as anything can. Ask it for all words that begin with *car*, and it has to look at every entry, because hashing destroys the relationship between similar keys. Autocomplete, spell checking, phone number prefixes and IP routing all ask the second kind of question.',
        'A **trie** (from re*trie*val, usually pronounced “try”) stores words by their letters. Each edge is a character, each node stands for a prefix, and words with a common beginning share the path. Finding a prefix means walking as many steps as it has letters, no matter whether the dictionary has a hundred or a million words. Everything below that node matches.'],
      c: ['key', 'A trie answers prefix questions in O(L), independent of the number of words.'], on: ['word', 'path'], note: 'HashSet: exact match   ·   TreeSet: ranges   ·   trie: prefixes, letter by letter', m: ['4', '3 – 4', 'O(L)'] },
    { tag: 'CONCEPT', n: 'Insert, search', h: 'Three methods with the same loop',
      p: ['All operations walk from the root, one character at a time. `insert` creates missing children and sets the **end flag** in the last node. `search` walks and fails if a child is missing; at the end it returns the flag. `startsWith` walks in the same way, and it is sufficient to arrive: it returns true without asking for the flag.',
        'The flag is what beginners forget. After inserting only *card*, the path c-a-r exists, but *car* is not a word. Without the flag `search("car")` would say yes. Write one private method `find(String)` that returns the node or null; both queries then become a single line, and the difference between them is visible: `n != null && n.end` against `n != null`.'],
      c: ['warn', 'A path is a prefix. Only the end flag makes it a word.'], on: ['word', 'path', 'end'], o: { mem: { hl: [1] } }, note: 'search(w): n = find(w); return n != null && n.end;     startsWith(p): return find(p) != null;', m: ['4', '4', 'O(L)'] },
    { tag: 'TRADE-OFF', n: 'Array or map', h: 'How a node stores its children',
      p: ['For lowercase letters a `Node[26]` is the classic. Access is one subtraction and one array read. But each node costs about 120 bytes for the array alone (16 bytes header plus 26 references of 4 bytes, with compressed references), even if it has one child. A million nodes thus need well over 100 MB. In a real dictionary most of these places are null.',
        'A `HashMap<Character, Node>` stores only what exists and accepts any alphabet, but it boxes characters and is slower. Good middle ways: a `TreeMap` if you need the children in alphabetical order, or a small sorted array. In an interview ask for the alphabet first: “only a to z” permits the array, “any Unicode text” calls for the map, together with the question whether to iterate over `char` or code points.'],
      table: [['Children', 'Access', 'Memory', 'Alphabet'], ['`Node[26]`', 'fastest', 'high, mostly null', 'fixed and small'], ['`HashMap<Character, Node>`', 'O(1), boxing', 'per child about 50 bytes', 'any'], ['`TreeMap<Character, Node>`', 'O(log children)', 'similar', 'any, sorted output']],
      c: ['tip', 'Ask for the alphabet before choosing the node type.'], on: ['path'], note: 'int i = c - \'a\';   // throws ArrayIndexOutOfBounds for “A”, “é” or “-”: normalise or validate first', m: ['10⁶ nodes', '26', '≈ 120 MB'] },
    { tag: 'THEORY', n: 'Versus a set', h: 'An honest comparison with HashSet and TreeSet',
      p: ['It is often claimed that a trie is faster than a hash set because it needs “only O(L)”. A hash lookup is O(L) as well, since the hash code reads each character (a `String` caches it afterwards) and `equals` compares them. For exact lookup the HashSet wins in practice: a trie follows a reference per letter, and each one can miss the CPU cache.',
        'For prefixes a `TreeSet` is a serious rival. `set.subSet("car", "cas")` returns all words that begin with *car* in O(log n) string comparisons, without any code of your own. The trie wins when the search goes **step by step**: autocomplete with every key pressed, wildcards, or a board on which you extend a word letter by letter and want to stop as soon as no word is possible any more.'],
      c: ['key', 'A trie pays off when you walk letter by letter and want to stop early.'], on: ['sub'], dim: ['end'], note: 'new TreeSet<>(words).subSet("car", "car" + Character.MAX_VALUE)  → car, card, care', m: ['n', 'L', 'all O(L)'] },
    { tag: 'CONCEPT', n: 'Counting', h: 'Nodes that know more: counts and deletion',
      p: ['Store in each node how many words pass through it: `pass++` on the way when inserting. Then “how many words start with this prefix?” is answered by reading one number, without visiting the subtree. Store how often the word itself was inserted in `ends` rather than a boolean, and the trie becomes a multiset.',
        'The counters also make deletion simple. Check first that the word exists, then walk again and decrease `pass`. If it becomes 0, cut the reference to this child: the whole rest of the path was used by this word alone. Without counters you need a recursion that removes nodes on the way back if they have no children and no end flag. LeetCode 1804 asks for exactly this version.'],
      c: ['tip', 'A counter per node replaces a walk through the subtree.'], on: ['path', 'sub'], o: { mem: { l: 'pass / ends AFTER car, card, care, dog', c: ['c 3/0', 'a 3/0', 'r 3/1', 'd 1/1', 'e 1/1', 'd-o-g 1/1'], hl: [2] } }, note: 'remove: if (count(word) == 0) return; … if (--next.pass == 0) { cur.child[i] = null; return; }', m: ['4', '3', 'O(L)'] },
    { tag: 'CASE', n: 'Autocomplete', h: 'Suggestions while typing',
      p: ['Step one walks to the node of the prefix. Step two collects words below it by depth-first search, in alphabetical order if the children are visited in order. Stop after ten results. The weak point is a short prefix: below *a* there may be 100 000 words, and if you want the ten most **popular** ones, stopping early no longer helps.',
        'The solution is precomputation. Each node keeps the list of its best k words, updated when inserting or rebuilt every night. A query then costs O(L) and returns the finished list. The price is memory and slow updates. That is the design of large autocomplete services, which additionally cut the trie into shards by prefix and cache the answers for short prefixes.'],
      c: ['key', 'Reading is frequent and writing is rare: store the answer in the node.'], on: ['path', 'sub'], hub: [['sys', 'design-autocomplete']], o: { mem: { l: 'TOP 2 PER NODE (word:searches)', c: ['c → care:90, car:70', 'ca → care:90, car:70', 'card → card:20'], hl: [0] } }, note: 'query("ca") → walk 2 nodes → return node.top', m: ['10⁶', '2', 'O(L)'] },
    { tag: 'CASE', n: 'Wildcards', h: 'Add and Search Word: “.” means any letter',
      p: ['For a normal letter there is one way to go; for a dot, all children must be tried. That makes the search a recursion `match(node, word, i)`. At the end of the word it returns the end flag. For a dot it returns true as soon as one child succeeds. Without dots the cost stays O(L), with d dots it is up to 26ᵈ · L, limited by the number of nodes in the trie.',
        'A naive alternative groups the words by length and compares each one with the pattern. For a pattern consisting of dots only, that is even as good as the trie. The advantage of the trie lies in patterns whose letters come first, such as `ca.`, since the search space shrinks before the first branching. Mention both, together with the worst case.'],
      c: ['tip', 'Branch only at the wildcard; a letter always leaves a single way.'], on: ['path'], o: { mem: { l: 'match("c.r")', c: ['c → one child', '. → try a', 'r → end flag? yes', 'true'], hl: [1] } }, note: 'if (c == \'.\') { for (Node ch : n.child) if (ch != null && match(ch, w, i + 1)) return true; return false; }', m: ['4', '3', 'O(26ᵈ · L)'] },
    { tag: 'CASE', n: 'Word Search II', h: 'Many words on a board: let the trie steer',
      p: ['Given a board of letters and a list of words, find all words that can be formed by adjacent cells. Searching each word separately repeats the same beginnings again and again. Instead put all words into a trie and start one depth-first search per cell, with the trie node as companion. If the current letter has no child in the trie, stop: no word starts like this.',
        'Details that decide about speed: store the complete word in the end node, so you need not assemble it. After a hit set it to null, which prevents duplicates. Mark a visited cell with `#` and restore it when returning. And remove leaves of the trie that have nothing left to find. The time is limited by cells · 4 · 3^(L−1), but the trie cuts most of that away.'],
      c: ['key', 'The trie is a pruning tool here: no matching prefix, no deeper search.'], on: ['word', 'path', 'end'], o: { mem: { l: 'BOARD  o a / e t,  WORDS oat, ate, eta', c: ['o → a → t ✓ oat', 'a → t → e ✓ ate', 'e → t → a ✓ eta', 'o → e ✗ stop'], hl: [3] } }, note: 'Node next = n.child[b[r][c] - \'a\']; if (next == null) return; if (next.word != null) { out.add(next.word); next.word = null; }', m: ['3', '3', '4 · 3^(L−1) per cell'] },
    { tag: 'CASE', n: 'Word Break', h: 'Can the text be cut into dictionary words?',
      p: ['`leetcode` = `leet` + `code`. The core is dynamic programming: `ok[i]` says that the rest from position i can be cut. For each i try all words that begin there. With a `HashSet` you take a substring for each end j and look it up, which costs O(n²) substrings of up to n characters each. With a trie you walk from i to the right and stop as soon as no word continues.',
        'The result is the same, but the trie reads each start position at most as far as the longest word: O(n · Lmax) without creating substrings. With a set you achieve nearly the same by limiting j to the length of the longest word. That is the pragmatic answer in an interview; the trie is the follow-up. The recursion without memory is exponential for `aaaa…ab`.'],
      c: ['tip', 'Set with a maximum word length first, trie as an improvement.'], on: ['word', 'path', 'end'], o: { mem: { l: 'ok[] FROM THE BACK, “leetcode”', c: ['ok[8] = true', 'ok[4]: “code” ✓', 'ok[0]: “leet” → ok[4] ✓'], hl: [1, 2] } }, note: 'for (int j = i; j < n && (node = node.child[…]) != null; j++) if (node.end && ok[j + 1]) { ok[i] = true; break; }', m: ['2', '4', 'O(n · Lmax)'] },
    { tag: 'CASE', n: 'Binary trie', h: 'Maximum XOR: numbers as words of 31 bits',
      p: ['A trie works for any sequence, bits included. To find two numbers with the largest XOR, insert all numbers from the highest bit to the lowest. For each number walk down and always prefer the **opposite** bit: that puts a 1 in the result at the most valuable place possible. If the opposite child is missing, take the other one. This gives O(31 · n) instead of O(n²).',
        'Being greedy is right here, because one higher bit is worth more than all lower bits together: 2ᵏ > 2ᵏ⁻¹ + … + 1. The same structure finds routes in an IP router: networks are bit strings of different lengths, and the **longest** matching prefix wins. So you walk down the address and remember the last node that carried a route.'],
      c: ['key', 'From the highest bit downwards, always try the opposite.'], on: ['path'], o: { mem: { l: 'MAX XOR IN 3, 10, 5, 25, 2, 8', c: ['5 = 00101', '25 = 11001', 'XOR = 11100', '= 28'], hl: [2, 3] } }, note: 'for (int b = 30; b >= 0; b--) { int bit = x >>> b & 1; if (n.child[bit ^ 1] != null) { best |= 1 << b; n = n.child[bit ^ 1]; } else n = n.child[bit]; }', m: ['6', '31 bits', '28'] },
    { tag: 'TRADE-OFF', n: 'Compact tries', h: 'What production systems use',
      p: ['A simple trie wastes memory on long chains with a single child. A **radix tree** (Patricia trie) merges such a chain into one edge with a text: `card`, `care` become `car` → `d`, `e`. Linux uses radix structures for routing tables, and Redis for its streams. HTTP routers in many frameworks sort path patterns in such a tree.',
        'Lucene, the library behind Elasticsearch, goes further and shares endings as well as beginnings: a finite state transducer keeps the index of all terms in a few bytes per word. Spring matches URL patterns with `PathPattern`, which compares segment by segment. In your own code, a sorted array with binary search on the prefix is often the most compact and fastest solution if the data rarely changes.'],
      c: ['tip', 'Data that rarely changes: sorted array plus lower bound instead of a pointer trie.'], on: ['path', 'sub'], o: { mem: { l: 'RADIX TREE', c: ['root → “car”*', '“car” → “d”*, “e”*', 'root → “dog”*'], hl: [0] } }, note: '8 nodes in a plain trie → 4 edges in a radix tree', m: ['4', '–', 'O(L), less memory'] },
    { tag: 'INTERVIEW', n: 'Problem set', h: 'The problem list for tries',
      p: ['Write the class with `insert` and `find` by heart; it takes 15 lines, and nearly all of these tasks start with it. Check: the empty word, a word that is a prefix of another one, the same word twice, characters outside a to z. ★ marks your revision list.',
        'Expected questions afterwards: “how much memory?” (nodes · 26 references), “and with Unicode?” (map), “and thread-safe?” (build a new trie and publish it through a `volatile` reference, since reading is much more frequent than writing), “and too large for one machine?” (partition by prefix).'],
      table: [['Problem', 'Idea'], ['208 Implement Trie', 'path and end flag'], ['1804 Implement Trie II', 'pass and end counters'], ['211 Add and Search Word', 'branch at “.”'], ['212 Word Search II', 'trie steers the search on the board'], ['139 Word Break ★', 'DP and trie or set'], ['648 Replace Words', 'stop at the first end flag'], ['14 Longest Common Prefix', 'as long as there is one child and no end'], ['1268 Search Suggestions', 'top 3 per node, or sort and binary search'], ['421 Maximum XOR', 'binary trie'], ['677 Map Sum Pairs', 'sum per node'], ['642 Autocomplete System', 'node with top list']],
      c: ['tip', 'Copy-on-write: build the new trie, then swap one volatile reference.'], on: ['word', 'end'], note: 'private volatile Node root;   // readers never lock', m: ['–', '–', '11 problems'] },
    { tag: 'RECAP', n: 'Rules', h: 'Tries on one page',
      p: ['One node per prefix, one flag per word. The cost depends on the length of the key and not on the number of keys, and what you attach to the nodes (counter, word, top list) decides which questions are free.',
        'For exact lookup take a `HashSet`, for simple prefix ranges a `TreeSet`. Choose a trie when a search proceeds letter by letter and should stop early.'],
      table: [['Need', 'Structure'], ['Exact word', '`HashSet`'], ['All words in a range or with a prefix, sorted', '`TreeSet.subSet`'], ['Step-by-step search, wildcards, boards', 'trie'], ['Number of words with a prefix', 'trie with `pass`'], ['Popular suggestions', 'trie with top list per node'], ['Maximum XOR, longest IP prefix', 'binary trie'], ['Little memory', 'radix tree or sorted array']],
      c: ['key', 'Prefix = node, word = flag, answer = what the node stores.'], on: ['word', 'path', 'end', 'sub'], note: 'insert · find · end flag → everything else is a variation', m: ['any', 'L', 'O(L)'] },
  ],
  code: { title: 'JAVA', name: 'Trie.java', note: 'Insert, search, prefix, count and removal, compared with TreeSet.', src: `import java.util.*;

public class Trie {
    private static class Node { final Node[] child = new Node[26]; int pass, ends; }
    private final Node root = new Node();

    void insert(String w) {
        Node n = root;
        for (char c : w.toCharArray()) {
            int i = c - 'a';
            if (n.child[i] == null) n.child[i] = new Node();
            n = n.child[i];
            n.pass++;
        }
        n.ends++;
    }
    private Node find(String p) {
        Node n = root;
        for (int i = 0; i < p.length() && n != null; i++) n = n.child[p.charAt(i) - 'a'];
        return n;
    }
    boolean search(String w) { Node n = find(w); return n != null && n.ends > 0; }
    int count(String prefix) { Node n = find(prefix); return n == null ? 0 : n.pass; }

    boolean remove(String w) {
        if (!search(w)) return false;                     // first make sure that it exists
        Node n = root;
        for (char c : w.toCharArray()) {
            Node next = n.child[c - 'a'];
            if (--next.pass == 0) { n.child[c - 'a'] = null; return true; }   // the rest belonged to w alone
            n = next;
        }
        n.ends--;
        return true;
    }
    List<String> complete(String prefix, int limit) {
        List<String> out = new ArrayList<>();
        Node n = find(prefix);
        if (n != null) collect(n, new StringBuilder(prefix), limit, out);
        return out;
    }
    private void collect(Node n, StringBuilder sb, int limit, List<String> out) {
        if (out.size() == limit) return;
        if (n.ends > 0) out.add(sb.toString());
        for (int i = 0; i < 26; i++) if (n.child[i] != null) {
            sb.append((char) ('a' + i));
            collect(n.child[i], sb, limit, out);
            sb.setLength(sb.length() - 1);
        }
    }
    public static void main(String[] args) {
        Trie t = new Trie();
        for (String w : List.of("car", "card", "care", "dog")) t.insert(w);
        System.out.println("search ca " + t.search("ca") + ", car " + t.search("car"));
        System.out.println("words with ca: " + t.count("ca") + ", with x: " + t.count("x"));
        System.out.println(t.complete("car", 10) + " " + t.complete("", 2));
        System.out.println("remove card " + t.remove("card") + ", again " + t.remove("card"));
        System.out.println(t.complete("ca", 10));
        TreeSet<String> set = new TreeSet<>(List.of("car", "card", "care", "dog"));
        System.out.println("TreeSet " + set.subSet("car", "car" + Character.MAX_VALUE));
    }
}
`, out: `search ca false, car true
words with ca: 3, with x: 0
[car, card, care] [car, card]
remove card true, again false
[car, care]
TreeSet [car, card, care]` },
  codes: [{ title: 'JAVA', name: 'Guided.java', noviz: true, note: 'Wildcard search, words on a board, word break: the trie steers the search.', src: `import java.util.*;

public class Guided {
    static class Node { Node[] child = new Node[26]; String word; }

    static Node build(String... words) {
        Node root = new Node();
        for (String w : words) {
            Node n = root;
            for (char c : w.toCharArray()) {
                if (n.child[c - 'a'] == null) n.child[c - 'a'] = new Node();
                n = n.child[c - 'a'];
            }
            n.word = w;
        }
        return root;
    }
    static boolean match(Node n, String p, int i) {
        if (n == null) return false;
        if (i == p.length()) return n.word != null;
        if (p.charAt(i) != '.') return match(n.child[p.charAt(i) - 'a'], p, i + 1);
        for (Node c : n.child) if (match(c, p, i + 1)) return true;
        return false;
    }
    static List<String> onBoard(char[][] b, String... words) {
        Node root = build(words);
        List<String> out = new ArrayList<>();
        for (int r = 0; r < b.length; r++) for (int c = 0; c < b[0].length; c++) go(b, r, c, root, out);
        return out;
    }
    static void go(char[][] b, int r, int c, Node n, List<String> out) {
        if (r < 0 || c < 0 || r == b.length || c == b[0].length || b[r][c] == '#') return;
        char ch = b[r][c];
        Node next = n.child[ch - 'a'];
        if (next == null) return;                              // no word starts like this
        if (next.word != null) { out.add(next.word); next.word = null; }
        b[r][c] = '#';
        go(b, r + 1, c, next, out); go(b, r - 1, c, next, out);
        go(b, r, c + 1, next, out); go(b, r, c - 1, next, out);
        b[r][c] = ch;
    }
    static boolean wordBreak(String s, String... words) {
        Node root = build(words);
        boolean[] ok = new boolean[s.length() + 1];
        ok[s.length()] = true;
        for (int i = s.length() - 1; i >= 0; i--) {
            Node n = root;
            for (int j = i; j < s.length() && (n = n.child[s.charAt(j) - 'a']) != null; j++)
                if (n.word != null && ok[j + 1]) { ok[i] = true; break; }
        }
        return ok[0];
    }
    public static void main(String[] args) {
        Node t = build("car", "cat", "dog");
        System.out.println(match(t, "c.r", 0) + " " + match(t, "..g", 0) + " " + match(t, "c.", 0));
        char[][] board = {"oaan".toCharArray(), "etae".toCharArray(), "ihkr".toCharArray(), "iflv".toCharArray()};
        System.out.println(onBoard(board, "oath", "pea", "eat", "rain"));
        System.out.println(wordBreak("leetcode", "leet", "code") + " " + wordBreak("catsandog", "cats", "dog", "sand", "and", "cat"));
    }
}
`, out: `true true false
[oath, eat]
true false` },
  { title: 'JAVA', name: 'BitTrie.java', noviz: true, note: 'Maximum XOR and longest prefix routing with a trie of bits.', src: `import java.util.*;

public class BitTrie {
    static class Node { final Node[] child = new Node[2]; String route; }

    static int maxXor(int[] a) {
        Node root = new Node();
        int best = 0;
        for (int x : a) {
            Node n = root;
            for (int b = 30; b >= 0; b--) {
                int bit = x >>> b & 1;
                if (n.child[bit] == null) n.child[bit] = new Node();
                n = n.child[bit];
            }
            int xor = 0;
            n = root;
            for (int b = 30; b >= 0; b--) {
                int bit = x >>> b & 1;
                if (n.child[bit ^ 1] != null) { xor |= 1 << b; n = n.child[bit ^ 1]; }   // the opposite bit
                else n = n.child[bit];
            }
            best = Math.max(best, xor);
        }
        return best;
    }
    static int ip(String s) {
        int v = 0;
        for (String part : s.split("[.]")) v = v << 8 | Integer.parseInt(part);
        return v;
    }
    static void addRoute(Node root, String cidr, String target) {
        String[] p = cidr.split("/");
        int v = ip(p[0]), len = Integer.parseInt(p[1]);
        Node n = root;
        for (int i = 0; i < len; i++) {
            int bit = v >>> (31 - i) & 1;
            if (n.child[bit] == null) n.child[bit] = new Node();
            n = n.child[bit];
        }
        n.route = target;
    }
    static String lookup(Node root, String address) {
        int v = ip(address);
        Node n = root;
        String best = n.route;
        for (int i = 0; i < 32 && (n = n.child[v >>> (31 - i) & 1]) != null; i++) if (n.route != null) best = n.route;
        return best;
    }
    public static void main(String[] args) {
        System.out.println("max xor " + maxXor(new int[]{3, 10, 5, 25, 2, 8}));
        Node routes = new Node();
        addRoute(routes, "0.0.0.0/0", "internet");
        addRoute(routes, "10.0.0.0/8", "vpc");
        addRoute(routes, "10.1.0.0/16", "peering");
        for (String a : List.of("10.1.2.3", "10.9.9.9", "8.8.8.8")) System.out.println(a + " -> " + lookup(routes, a));
    }
}
`, out: `max xor 28
10.1.2.3 -> peering
10.9.9.9 -> vpc
8.8.8.8 -> internet` }],
  quiz: [['You inserted only “card”. What does `search("car")` return without an end flag?', ['false', 'true, which is wrong', 'An exception'], 1, 'The path exists, but it is only a prefix.'], ['What does a prefix search in a trie depend on?', ['The number of words', 'The length of the prefix', 'The number of letters in the alphabet'], 1, 'One step per letter.'], ['Exact lookup only. Which structure?', ['Trie', 'HashSet', 'Binary trie'], 1, 'Same O(L), less memory and fewer cache misses.']],
  cheat: ['Node: children + end flag; path = prefix, flag = word.', '`search`: node found and flag set. `startsWith`: node found.', '`Node[26]`: fast, ≈ 120 bytes per node; map for any alphabet.', 'Counter `pass` per node → number of words with a prefix in O(L).', 'Wildcard: branch at “.” only; board: stop if the child is missing.', 'Autocomplete: store the top k in the node.', 'Prefix range without a trie: `treeSet.subSet(p, p + Character.MAX_VALUE)`.', 'Binary trie: opposite bit first → maximum XOR; last route seen → longest prefix.'],
}),
'graphs-bfs-dfs': lesson({
  min: 32,
  learn: ['Recognise graphs in grids, words, dependencies and friendships', 'Choose between adjacency list, matrix and implicit neighbours', 'Write BFS and DFS without visiting a node twice', 'Find shortest paths in unweighted graphs, also from several sources', 'Count components and detect cycles in directed and undirected graphs', 'Check whether a graph is bipartite'],
  met: ['Nodes V', 'Edges E', 'Cost'],
  boxes: [['graph', 'Graph', 'graph', 'neighbours of a node'], ['front', 'Frontier', 'layers', 'queue or stack'], ['seen', 'Visited', 'check', 'each node once'], ['ans', 'Answer', 'flag', 'distance, count, cycle']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ADJACENCY LIST', c: ['0: 1 2', '1: 0 3', '2: 0 3', '3: 1 2 4', '4: 3'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The word “graph” hardly ever appears in the task',
      p: ['Count the islands on a map. Change *hit* into *cog*, one letter at a time. Can all courses be completed? How long until every orange is rotten? None of these mentions a graph, but each has **things** and **relations** between them: cells and neighbours, words and one-letter changes, courses and prerequisites. Finding nodes and edges is half of the solution.',
        'The second half is one of two walks. **Breadth-first search** spreads evenly and finds shortest paths, **depth-first search** follows one way to its end and is suited to connectivity, cycles and orders. Both visit each node once and look at each edge once or twice, so they cost O(V + E). The rest of the lesson is about choosing correctly and about the visited set.'],
      c: ['key', 'First say what a node is and what an edge is. Then choose BFS or DFS.'], on: ['graph'], note: 'islands: node = land cell, edge = shared side   ·   word ladder: node = word, edge = one letter differs', m: ['V', 'E', 'O(V + E)'] },
    { tag: 'THEORY', n: 'Representation', h: 'Adjacency list, matrix, or no storage at all',
      p: ['Interview input is usually an edge list such as `int[][] edges`. Turn it into an **adjacency list**: `List<List<Integer>>` with one list per node. Undirected edges are entered in both directions, directed ones only once; forgetting the second entry is a frequent error. The memory is O(V + E). If the nodes are texts, use `Map<String, List<String>>` with `computeIfAbsent`.',
        'A matrix `boolean[V][V]` answers “is there an edge from a to b?” in O(1), but needs O(V²) memory, and visiting all neighbours costs O(V) each time. It suits small dense graphs. In a grid or a puzzle the graph is **implicit**: you compute the neighbours, for example with four direction pairs, and store nothing. Do not build a list for that.'],
      table: [['Form', 'Memory', 'Neighbours of v', 'Is a–b an edge?'], ['Adjacency list', 'O(V + E)', 'O(degree)', 'O(degree)'], ['Matrix', 'O(V²)', 'O(V)', 'O(1)'], ['Implicit (grid, words)', 'O(1)', 'computed', 'computed']],
      c: ['tip', '10⁵ nodes as a boolean matrix would need 10 GB. Use the list.'], on: ['graph'], note: 'for (int[] e : edges) { adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]); }   // undirected', m: ['5', '5', 'O(V + E)'] },
    { tag: 'CONCEPT', n: 'BFS', h: 'Breadth-first: a queue, and mark when adding',
      p: ['Put the start into an `ArrayDeque`, mark it, and then repeat: take a node, add each unmarked neighbour and mark it **at the moment of adding**. Those who mark only when taking a node out allow it to enter the queue several times, once for each neighbour that sees it. The result is still correct, but in dense graphs and grids the queue grows enormously, and the time limit is exceeded.',
        'BFS processes the nodes in the order of their distance: first all with distance 1, then all with distance 2. So the first visit of a node has already found a shortest path, measured in edges. Store the distance in an `int[] dist` filled with −1; the array then serves as the visited set too. For the path itself store the predecessor and walk back from the target.'],
      c: ['warn', 'Mark on adding, not on removing. That is the most frequent BFS mistake.'], on: ['front', 'seen'], o: { mem: { l: 'BFS FROM 0: dist', c: ['0: 0', '1: 1', '2: 1', '3: 2', '4: 3'], hl: [4] } }, note: 'for (int w : adj.get(v)) if (dist[w] < 0) { dist[w] = dist[v] + 1; q.add(w); }', m: ['5', '5', 'O(V + E)'] },
    { tag: 'CONCEPT', n: 'DFS', h: 'Depth-first: recursion, and the limits of the stack',
      p: ['`dfs(v)`: mark v, then call `dfs(w)` for each unmarked neighbour. Five lines, and every node reachable from v is found. When the call for v returns, everything reachable from there has been processed. This “finished” moment is what topological sorting and cycle detection use.',
        'The recursion is as deep as the longest path walked. In a grid of 1000 × 1000 cells consisting only of land it can reach a million frames and end in a `StackOverflowError`. Java’s default stack is sufficient for roughly 10 000 to 20 000 simple frames. For large inputs use an explicit stack or simply BFS: for “what is connected?” both give the same answer.'],
      c: ['tip', 'Large grid? Use BFS or an explicit stack, and say why.'], on: ['front', 'seen'], bad: [], o: { mem: { l: 'DFS FROM 0', c: ['0 → 1', '1 → 3', '3 → 2', '2 done', '3 → 4', 'all done'], hl: [3] } }, note: 'static void dfs(int v) { seen[v] = true; for (int w : adj.get(v)) if (!seen[w]) dfs(w); }', m: ['5', '5', 'depth ≤ V'] },
    { tag: 'CASE', n: 'Islands', h: 'Number of Islands: count how often you must start anew',
      p: ['Walk over all cells. When you meet land that is not yet visited, a new island begins: raise the counter and sink the whole island with a search. The number of starts is the number of **connected components**. The same frame solves “number of provinces”, “max area of island” (return the size) and “surrounded regions” (start at the border).',
        'Neighbours come from a direction array, `int[][] D = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}}`, and the check of the borders belongs in one place. Marking by overwriting `\'1\'` with `\'0\'` saves memory but changes the input. Ask whether that is allowed, or use a `boolean[][]`. The cost is O(rows · cols), since every cell is sunk once.'],
      c: ['key', 'Components = number of times the outer loop has to start a new search.'], on: ['graph', 'seen', 'ans'], o: { mem: { l: 'GRID  11000 / 11000 / 00100 / 00011', c: ['start (0,0): sinks 4', 'start (2,2): sinks 1', 'start (3,3): sinks 2', '3 islands'], hl: [3] } }, note: 'for each cell: if (g[r][c] == \'1\') { count++; sink(g, r, c); }', m: ['20', '≤ 4V', 'O(R · C)'] },
    { tag: 'CASE', n: 'Many sources', h: 'Rotting Oranges: start with all sources at once',
      p: ['Several rotten oranges infect their neighbours every minute. How long until all are rotten? Running one BFS per orange and taking minima costs far too much. Put **all** sources into the queue at the beginning with distance 0. The waves then spread at the same time, and each cell is reached first by the nearest source. The number of levels is the answer.',
        'Imagine an additional node connected with every source; then it is an ordinary BFS from one start. “01 Matrix”, “Walls and Gates” and “As Far from Land as Possible” are the same task. Also reverse the direction if it saves work: instead of searching the nearest exit from each cell, search from the exits to all cells once.'],
      c: ['key', 'Several starting points: all into the queue with distance 0.'], on: ['front', 'ans'], o: { mem: { l: 'GRID  2 1 1 / 1 1 0 / 0 1 1', c: ['minute 0: 1 rotten', '1: +2', '2: +2', '3: +1', '4: +1 → done'], hl: [4] } }, note: 'for each rotten cell: q.add(cell);   then level by level: minutes++', m: ['7', '–', '4 minutes'] },
    { tag: 'CASE', n: 'Word Ladder', h: 'Shortest transformation: an implicit graph of words',
      p: ['From *hit* to *cog* with one changed letter per step, and each intermediate word must be in the dictionary. Nodes are words, edges connect words that differ in one letter. Shortest path without weights means BFS. The question is how to find the neighbours. Comparing all pairs costs O(N² · L). Changing each of the L letters into 25 others and looking it up in a `HashSet` costs only O(26 · L²) per word.',
        'Remove a word from the set when it enters the queue: the set then doubles as the visited marker. **Bidirectional BFS** makes it faster: search from both ends and always expand the smaller front. With a branching factor b and distance d this visits about 2 · b^(d/2) instead of b^d nodes. It requires that the target is known and that edges can be walked backwards.'],
      c: ['tip', 'Generate neighbours and look them up; do not compare all pairs.'], on: ['graph', 'front', 'seen'], o: { mem: { l: 'LEVELS', c: ['hit', 'hot', 'dot lot', 'dog log', 'cog → 5 words'], hl: [4] } }, note: 'for (int i = 0; i < L; i++) for (char c = \'a\'; c <= \'z\'; c++) { cs[i] = c; if (words.remove(new String(cs))) q.add(…); }', m: ['6', '–', 'O(N · 26 · L²)'] },
    { tag: 'CONCEPT', n: 'Undirected cycle', h: 'Cycle in an undirected graph: ignore the parent',
      p: ['In an undirected graph each edge can be walked back, so “I meet a visited neighbour” alone is no cycle: it may be the node you came from. Pass the parent along. If you find a visited neighbour that is **not** the parent, there is a second way to it, thus a cycle. With parallel edges you need the number of the edge rather than the parent.',
        'A graph is a **tree** if it is connected and has no cycle. It is quicker to count: a connected graph with exactly V − 1 edges is a tree. So for “Graph Valid Tree” check `edges.length == n - 1` first, and then whether a search from 0 reaches all nodes. Union-find, the topic after next, solves the same question without building a graph.'],
      c: ['key', 'Visited and not my parent → cycle.'], on: ['seen', 'ans'], o: { mem: { l: 'DFS  0 → 1 → 3 → 2', c: ['at 2: neighbour 3 = parent, ignore', 'at 2: neighbour 0 visited', '0 ≠ parent → cycle'], hl: [2] } }, note: 'boolean cycle(int v, int parent) { seen[v] = true; for (int w : adj.get(v)) if (w != parent && (seen[w] || cycle(w, v))) return true; return false; }', m: ['5', '5', 'O(V + E)'] },
    { tag: 'CONCEPT', n: 'Directed cycle', h: 'Cycle in a directed graph: three colours',
      p: ['With directed edges “visited” is not enough. If a → b, a → c and b → c, then c is visited twice without any cycle. What matters is whether the neighbour is still **on the current path**. Give each node one of three states: white (new), grey (its call is running), black (finished). An edge to a grey node closes a cycle, an edge to a black node is harmless.',
        'The parent trick from the undirected case is wrong here: a → b and b → a is a real cycle of length two. Black nodes must not be examined again, otherwise the runtime becomes exponential in graphs with many diamonds. This DFS is the solution for Course Schedule. The alternative with in-degrees (Kahn) follows in the next lesson.'],
      c: ['warn', 'Directed graphs need “on the current path”, not just “visited”.'], on: ['seen'], bad: ['ans'], o: { mem: { l: 'a → b, a → c, b → c, c → d, d → b', c: ['a grey', 'b grey', 'c grey', 'd grey', 'd → b: grey ✗ cycle'], hl: [4] } }, note: 'state[v] = 1; for (int w : adj.get(v)) if (state[w] == 1 || state[w] == 0 && cyclic(w)) return true; state[v] = 2; return false;', m: ['4', '5', 'O(V + E)'] },
    { tag: 'CASE', n: 'Bipartite', h: 'Two colours: can everyone be split into two groups?',
      p: ['A graph is bipartite if its nodes can be coloured with two colours so that no edge connects equal ones. Colour the start 0, its neighbours 1, their neighbours 0, and so on, with BFS or DFS. If a neighbour already has the same colour as you, it is impossible. This happens exactly if there is a cycle of **odd** length.',
        'The graph can consist of several parts, so begin a new search at every uncoloured node. Forgetting this is the typical error here and passes the small examples. Applications: “Possible Bipartition” (people who dislike each other in two teams), assigning workers to tasks, checking whether a conflict graph can be handled with two time slots.'],
      c: ['tip', 'Do not forget the outer loop: the graph may be disconnected.'], on: ['seen', 'ans'], o: { mem: { l: 'COLOURS FOR 0–1, 0–2, 1–3, 2–3, 3–4', c: ['0: A', '1: B', '2: B', '3: A', '4: B', 'no conflict ✓'], hl: [5] } }, note: 'if (color[w] == 0) { color[w] = -color[v]; q.add(w); } else if (color[w] == color[v]) return false;', m: ['5', '5', 'O(V + E)'] },
    { tag: 'CASE', n: 'Clone, state', h: 'Clone Graph, and when a node is more than a place',
      p: ['Cloning needs a `HashMap<Node, Node>` from original to copy. Create the copy and enter it in the map **before** visiting the neighbours, otherwise a cycle leads into endless recursion. The map is the visited set and the result at once. The same pattern copies object graphs in general, for example entities with references in both directions.',
        'Sometimes a position does not describe the situation completely. In a labyrinth with keys, the way back over the same cell is useful if you hold a new key in the meantime. The node is then `(row, col, keys)`, and the visited set must contain all of it. Encode the keys as a bit mask, and for “at most k obstacles removed” use the number removed. The number of states multiplies, so estimate it before coding.'],
      c: ['key', 'A state contains everything that influences the further possibilities.'], on: ['graph', 'seen'], o: { mem: { l: 'STATE SPACE 30 × 30, 6 KEYS', c: ['positions: 900', 'key sets: 2⁶ = 64', 'states: 57 600'], hl: [2] } }, note: 'boolean[][][] seen = new boolean[rows][cols][1 << 6];', m: ['57 600', '≤ 4V', 'fast'] },
    { tag: 'TRADE-OFF', n: 'BFS or DFS', h: 'Which walk for which question?',
      p: ['Shortest path without weights: BFS, always. DFS finds *a* path, but not the shortest. For connectivity, components and flood fill both are equally good. For cycles in directed graphs, for topological orders and for “all paths” DFS is the natural choice, because it knows the current path. With weights neither is enough, and you need Dijkstra.',
        'The memory differs with the shape. BFS stores a whole front, which can be as wide as the graph; DFS stores the current path, which can be as long as the graph. In a tree with many children and small depth DFS is more economical, in a long chain BFS. In practice at JVM scale the stack depth decides more often than the amount of memory.'],
      table: [['Question', 'Walk'], ['Fewest steps', 'BFS'], ['Nearest of several sources', 'multi-source BFS'], ['Components, flood fill', 'either'], ['Cycle in a directed graph, order', 'DFS (or Kahn)'], ['All paths', 'DFS with undo'], ['Weighted edges', 'Dijkstra']],
      c: ['warn', 'DFS does not find the shortest path, even if it does so in the example.'], on: ['front'], note: 'DFS on a square 0–1–2–3–0: reaches 3 with 3 steps instead of 1', m: ['–', '–', 'O(V + E)'] },
    { tag: 'INTERVIEW', n: 'Problem set', h: 'The problem list for graphs',
      p: ['Begin each solution with one sentence: “nodes are …, edges are …, I need … therefore BFS/DFS”. Then test: empty input, one node, start equals target, a disconnected graph, a cycle, a self-loop. ★ marks your revision list; the roadmap also names cycle detection in both kinds of graph and bipartite graphs explicitly.',
        'The usual reasons for a wrong result: undirected edge entered once, marked too late, outer loop missing, and rows confused with columns. For the time limit it is nearly always marking too late or comparing all pairs in order to find neighbours.'],
      table: [['Problem', 'Idea'], ['200 Number of Islands ★, 695 Max Area', 'flood fill per start'], ['733 Flood Fill, 130 Surrounded Regions', 'start at the border'], ['994 Rotting Oranges, 542 01 Matrix', 'multi-source BFS'], ['127 Word Ladder ★', 'BFS over words'], ['133 Clone Graph', 'map original → copy'], ['417 Pacific Atlantic', 'search backwards from both oceans'], ['547 Number of Provinces', 'components in a matrix'], ['261 Graph Valid Tree', 'V − 1 edges and connected'], ['207 Course Schedule ★', 'three colours'], ['785 Is Graph Bipartite, 886', 'two colours'], ['1091 Shortest Path in Binary Matrix', 'BFS with 8 directions'], ['864 Shortest Path with Keys', 'state with bit mask']],
      c: ['key', 'Nodes, edges, question, walk: four words before the first line of code.'], on: ['graph', 'ans'], note: 'test: empty · one node · start = target · two components · cycle · self-loop', m: ['–', '–', '15 problems'] },
    { tag: 'RECAP', n: 'Rules', h: 'Graph searches on one page',
      p: ['Every graph search is the same loop: take something from the frontier, look at the neighbours, add what is new. A queue makes it BFS, a stack makes it DFS, and a priority queue will make it Dijkstra.',
        'Correctness depends on the visited set: when you mark, what a state consists of, and whether “visited” suffices or you must know what is on the current path.'],
      table: [['Rule', 'Reason'], ['Mark when adding', 'otherwise duplicates in the queue'], ['Outer loop over all nodes', 'graph may be disconnected'], ['Undirected: two entries', 'edges work in both directions'], ['Undirected cycle: not the parent', 'the way back is no cycle'], ['Directed cycle: grey', 'only the current path counts'], ['All sources at distance 0', 'nearest source wins'], ['Deep graphs: no recursion', 'StackOverflowError']],
      c: ['key', 'Frontier + visited set. The data structure of the frontier decides what you find.'], on: ['graph', 'front', 'seen', 'ans'], note: 'queue → fewest steps   ·   stack → paths, cycles   ·   priority queue → cheapest', m: ['V', 'E', 'O(V + E)'] },
  ],
  code: { title: 'JAVA', name: 'Walk.java', note: 'BFS with distances and path, DFS, components, and both cycle checks.', src: `import java.util.*;

public class Walk {
    static List<List<Integer>> graph(int n, boolean directed, int[]... edges) {
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) {
            adj.get(e[0]).add(e[1]);
            if (!directed) adj.get(e[1]).add(e[0]);
        }
        return adj;
    }
    static List<Integer> shortestPath(List<List<Integer>> adj, int from, int to) {
        int[] prev = new int[adj.size()];
        Arrays.fill(prev, -1);
        prev[from] = from;                                  // prev is also the visited set
        Deque<Integer> q = new ArrayDeque<>(List.of(from));
        while (!q.isEmpty() && prev[to] < 0) {
            int v = q.poll();
            for (int w : adj.get(v)) if (prev[w] < 0) { prev[w] = v; q.add(w); }
        }
        if (prev[to] < 0) return List.of();
        LinkedList<Integer> path = new LinkedList<>();
        for (int v = to; v != from; v = prev[v]) path.addFirst(v);
        path.addFirst(from);
        return path;
    }
    static void dfs(List<List<Integer>> adj, int v, boolean[] seen, List<Integer> order) {
        seen[v] = true;
        order.add(v);
        for (int w : adj.get(v)) if (!seen[w]) dfs(adj, w, seen, order);
    }
    static int components(List<List<Integer>> adj) {
        boolean[] seen = new boolean[adj.size()];
        int count = 0;
        for (int v = 0; v < adj.size(); v++) if (!seen[v]) { count++; dfs(adj, v, seen, new ArrayList<>()); }
        return count;
    }
    static boolean undirectedCycle(List<List<Integer>> adj, int v, int parent, boolean[] seen) {
        seen[v] = true;
        for (int w : adj.get(v)) if (w != parent && (seen[w] || undirectedCycle(adj, w, v, seen))) return true;
        return false;
    }
    static boolean directedCycle(List<List<Integer>> adj, int v, int[] state) {
        state[v] = 1;                                       // grey: on the current path
        for (int w : adj.get(v)) if (state[w] == 1 || state[w] == 0 && directedCycle(adj, w, state)) return true;
        state[v] = 2;                                       // black: finished
        return false;
    }
    public static void main(String[] args) {
        var g = graph(7, false, new int[]{0, 1}, new int[]{0, 2}, new int[]{1, 3}, new int[]{2, 3}, new int[]{3, 4}, new int[]{5, 6});
        System.out.println("path 0-4 " + shortestPath(g, 0, 4) + ", path 0-6 " + shortestPath(g, 0, 6));
        List<Integer> order = new ArrayList<>();
        dfs(g, 0, new boolean[7], order);
        System.out.println("dfs " + order + ", components " + components(g));
        System.out.println("cycle from 0: " + undirectedCycle(g, 0, -1, new boolean[7]) + ", from 5: " + undirectedCycle(g, 5, -1, new boolean[7]));
        var diamond = graph(4, true, new int[]{0, 1}, new int[]{0, 2}, new int[]{1, 3}, new int[]{2, 3});
        var loop = graph(3, true, new int[]{0, 1}, new int[]{1, 2}, new int[]{2, 0});
        System.out.println("diamond " + directedCycle(diamond, 0, new int[4]) + ", loop " + directedCycle(loop, 0, new int[3]));
    }
}
`, out: `path 0-4 [0, 1, 3, 4], path 0-6 []
dfs [0, 1, 3, 2, 4], components 2
cycle from 0: true, from 5: false
diamond false, loop true` },
  codes: [{ title: 'JAVA', name: 'Grids.java', noviz: true, note: 'Islands, and rotting oranges with several sources.', src: `import java.util.*;

public class Grids {
    static final int[][] D = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};

    static int islands(String... rows) {
        char[][] g = Arrays.stream(rows).map(String::toCharArray).toArray(char[][]::new);
        int count = 0;
        for (int r = 0; r < g.length; r++) for (int c = 0; c < g[0].length; c++) {
            if (g[r][c] != '1') continue;
            count++;
            Deque<int[]> q = new ArrayDeque<>();
            q.add(new int[]{r, c});
            g[r][c] = '0';                                  // mark when adding
            while (!q.isEmpty()) {
                int[] p = q.poll();
                for (int[] d : D) {
                    int x = p[0] + d[0], y = p[1] + d[1];
                    if (x < 0 || y < 0 || x == g.length || y == g[0].length || g[x][y] != '1') continue;
                    g[x][y] = '0';
                    q.add(new int[]{x, y});
                }
            }
        }
        return count;
    }
    static int minutes(int[][] g) {
        Deque<int[]> q = new ArrayDeque<>();
        int fresh = 0, minutes = 0;
        for (int r = 0; r < g.length; r++) for (int c = 0; c < g[0].length; c++) {
            if (g[r][c] == 2) q.add(new int[]{r, c});       // all sources at once
            if (g[r][c] == 1) fresh++;
        }
        while (fresh > 0 && !q.isEmpty()) {
            minutes++;
            for (int size = q.size(); size > 0; size--) {
                int[] p = q.poll();
                for (int[] d : D) {
                    int x = p[0] + d[0], y = p[1] + d[1];
                    if (x < 0 || y < 0 || x == g.length || y == g[0].length || g[x][y] != 1) continue;
                    g[x][y] = 2;
                    fresh--;
                    q.add(new int[]{x, y});
                }
            }
        }
        return fresh == 0 ? minutes : -1;
    }
    public static void main(String[] args) {
        System.out.println("islands " + islands("11000", "11000", "00100", "00011"));
        System.out.println("minutes " + minutes(new int[][]{{2, 1, 1}, {1, 1, 0}, {0, 1, 1}}));
        System.out.println("unreachable " + minutes(new int[][]{{2, 1, 1}, {0, 1, 1}, {1, 0, 1}}));
        System.out.println("nothing fresh " + minutes(new int[][]{{0, 2}}));
    }
}
`, out: `islands 3
minutes 4
unreachable -1
nothing fresh 0` },
  { title: 'JAVA', name: 'Ladder.java', noviz: true, note: 'Word Ladder from one side and from both, and the two-colour check.', src: `import java.util.*;

public class Ladder {
    static int visited;

    static int oneSided(String from, String to, List<String> list) {
        Set<String> words = new HashSet<>(list);
        if (!words.contains(to)) return 0;
        Deque<String> q = new ArrayDeque<>(List.of(from));
        words.remove(from);
        for (int steps = 1; !q.isEmpty(); steps++)
            for (int size = q.size(); size > 0; size--) {
                String w = q.poll();
                if (w.equals(to)) return steps;
                for (String next : neighbours(w)) if (words.remove(next)) q.add(next);     // remove = mark
            }
        return 0;
    }
    static int bothSides(String from, String to, List<String> list) {
        Set<String> words = new HashSet<>(list), a = new HashSet<>(Set.of(from)), b = new HashSet<>(Set.of(to));
        if (!words.contains(to)) return 0;
        words.remove(from); words.remove(to);
        for (int steps = 2; !a.isEmpty(); steps++) {
            if (a.size() > b.size()) { Set<String> t = a; a = b; b = t; }                  // expand the smaller front
            Set<String> next = new HashSet<>();
            for (String w : a) for (String n : neighbours(w)) {
                if (b.contains(n)) return steps;
                if (words.remove(n)) next.add(n);
            }
            a = next;
        }
        return 0;
    }
    static List<String> neighbours(String w) {
        List<String> out = new ArrayList<>();
        char[] cs = w.toCharArray();
        for (int i = 0; i < cs.length; i++) {
            char old = cs[i];
            for (char c = 'a'; c <= 'z'; c++) if (c != old) { cs[i] = c; out.add(new String(cs)); }
            cs[i] = old;
        }
        return out;
    }
    static boolean bipartite(int[][] adj) {
        int[] color = new int[adj.length];                  // 0 = none, 1 and -1
        for (int s = 0; s < adj.length; s++) {
            if (color[s] != 0) continue;
            color[s] = 1;
            Deque<Integer> q = new ArrayDeque<>(List.of(s));
            while (!q.isEmpty()) {
                int v = q.poll();
                for (int w : adj[v]) {
                    if (color[w] == color[v]) return false;
                    if (color[w] == 0) { color[w] = -color[v]; q.add(w); }
                }
            }
        }
        return true;
    }
    public static void main(String[] args) {
        List<String> words = List.of("hot", "dot", "dog", "lot", "log", "cog");
        System.out.println(oneSided("hit", "cog", words) + " " + bothSides("hit", "cog", words));
        System.out.println(oneSided("hit", "cog", List.of("hot", "dot")) + " " + bothSides("hit", "xyz", List.of("xyz")));
        System.out.println("square " + bipartite(new int[][]{{1, 3}, {0, 2}, {1, 3}, {0, 2}}));
        System.out.println("triangle in the second part " + bipartite(new int[][]{{}, {2, 3}, {1, 3}, {1, 2}}));
    }
}
`, out: `5 5
0 0
square true
triangle in the second part false` }],
  quiz: [['Fewest steps in an unweighted graph?', ['DFS', 'BFS', 'Either'], 1, 'BFS visits nodes in the order of their distance.'], ['When do you mark a node as visited in BFS?', ['When it is added to the queue', 'When it is taken out', 'At the end'], 0, 'Otherwise it enters the queue several times.'], ['Directed graph: an edge leads to a finished (black) node. Cycle?', ['Yes', 'No', 'Only if it is the parent'], 1, 'Only a grey node is on the current path.']],
  cheat: ['Say first: nodes = …, edges = …, question → walk.', 'BFS: queue, mark when adding, `dist` array = visited.', 'DFS: recursion ≤ about 10⁴ deep; otherwise `ArrayDeque`.', 'Components: number of starts in the outer loop.', 'Several sources: all into the queue at distance 0.', 'Cycle, undirected: visited and not the parent. Directed: grey node.', 'Bipartite: two colours, no odd cycle, mind disconnected parts.', 'All of it O(V + E); a grid has V = R · C, E ≤ 4V.'],
}),
'topo-sort-shortest-paths': lesson({
  min: 32,
  learn: ['Order tasks with dependencies using Kahn’s algorithm and using DFS', 'Recognise a cycle from an incomplete order', 'Write Dijkstra with a `PriorityQueue` and skip outdated entries', 'Explain why Dijkstra fails with negative edges, and use Bellman–Ford then', 'Choose between BFS, 0-1 BFS, Dijkstra, Bellman–Ford and Floyd–Warshall', 'Solve “at most k stops” and “smallest maximum effort” variants'],
  met: ['Nodes V', 'Edges E', 'Cost'],
  boxes: [['deps', 'Edges', 'graph', 'before → after, weights'], ['ready', 'Ready', 'layers', 'queue or heap'], ['relax', 'Update', 'gear', 'in-degree or distance'], ['out', 'Result', 'check', 'order, distances']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'IN-DEGREES', c: ['shirt 0', 'tie 1', 'trousers 0', 'shoes 1', 'jacket 2'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What comes first, and what is the cheapest way?',
      p: ['Maven must build module A before B because B uses A. A student needs *Algorithms* before *Machine Learning*. A database must create the table before the foreign key pointing to it. In all of these an edge means “must come before”, and an order is wanted that violates no edge. That is **topological sorting**.',
        'The second group puts numbers on the edges: minutes, kilometres, prices, failure probabilities. The question is the cheapest way from one node to another. Both groups share a pattern: keep a set of nodes that are **ready**, take one, and update its neighbours. For the order, ready means that no prerequisite is missing. For the shortest path, ready means that no cheaper way can appear any more.'],
      c: ['key', 'Edge = “before” → topological sort. Edge = “costs” → shortest path.'], on: ['deps'], note: 'build order · course plan · spreadsheet cells   |   route · network delay · cheapest flight', m: ['V', 'E', '?'] },
    { tag: 'CONCEPT', n: 'Kahn', h: 'Kahn’s algorithm: whoever waits for nothing may go',
      p: ['Count for each node how many edges point to it, its **in-degree**. All nodes with in-degree 0 go into a queue. Take one, append it to the result, and lower the in-degree of each successor, as though the edge had been deleted. Whoever drops to 0 is added to the queue. Each node and each edge is processed once: O(V + E).',
        'The order is not unique. If several nodes are ready at the same time, any one of them may come next. If the smallest or alphabetically first order is required, take a `PriorityQueue` instead of the queue, which costs O((V + E) log V). If you process level by level, you obtain the number of rounds when everything independent runs in parallel, for example the minimum number of semesters.'],
      c: ['key', 'In-degree 0 means: all prerequisites are done.'], on: ['ready', 'relax'], o: { mem: { hl: [0, 2] } }, note: 'while (!q.isEmpty()) { int v = q.poll(); order.add(v); for (int w : adj.get(v)) if (--in[w] == 0) q.add(w); }', m: ['5', '4', 'O(V + E)'] },
    { tag: 'PROBLEM', n: 'Cycle', h: 'If something is missing, there is a cycle',
      p: ['If A waits for B and B for A, neither ever reaches in-degree 0. The queue becomes empty although nodes are left. So the test is simple: `order.size() < n` means that there is a cycle and no valid order exists. An order exists exactly when the directed graph has no cycle; such a graph is called a **DAG**, directed acyclic graph.',
        'That is the solution for Course Schedule I (only the test) and II (the order). The nodes left over are those on a cycle **or behind one**, so they are not necessarily the culprits. If you have to name the cycle itself in an error message, as Maven does, search it with the grey/black DFS and output the path between the two visits of the same node.'],
      c: ['warn', 'Leftover nodes are on a cycle or depend on one.'], bad: ['ready'], on: ['out'], o: { mem: { l: 'a → b, b → c, c → b, c → d', c: ['a: 0 → output', 'b: 1 left', 'c: 1 left', 'd: 1 left', 'size 1 < 4 ✗'], hl: [4] } }, note: 'return order.size() == n ? order : List.of();   // cycle', m: ['4', '4', 'O(V + E)'] },
    { tag: 'CONCEPT', n: 'With DFS', h: 'Topological order from DFS: reverse finishing order',
      p: ['In a DFS a node is finished only when all nodes reachable from it are finished. So append each node when it is **finished**, and reverse the list at the end: every node then stands before its successors. In Java put it at the front of a `LinkedList` or `ArrayDeque`, which saves the reversal. The three colours detect a cycle on the way.',
        'Your roadmap names this version, and both are worth knowing. Kahn is iterative, needs no recursion depth, and gives levels for parallel work. DFS is shorter if you have a DFS anyway, and it can be restricted to what is needed for *one* target: “which modules must be built for this one?”, as with `mvn -pl app -am`.'],
      c: ['tip', 'Add when finishing, not when arriving: the preorder is no topological order.'], on: ['relax', 'out'], o: { mem: { l: 'shirt → tie → jacket, trousers → shoes, trousers → jacket', c: ['finish jacket', 'tie', 'shirt', 'shoes', 'trousers', 'reversed: trousers shoes shirt tie jacket'], hl: [5] } }, note: 'void dfs(v) { state[v] = 1; for (w) if (state[w] == 1) cycle; else if (state[w] == 0) dfs(w); state[v] = 2; order.addFirst(v); }', m: ['5', '4', 'O(V + E)'] },
    { tag: 'CASE', n: 'Alien, parallel', h: 'Hidden edges and critical paths',
      p: ['In Alien Dictionary the edges are not given. You compare neighbouring words in the sorted list; the first differing letter gives one edge, everything after it says nothing. A trap: if a longer word stands before its own prefix (*abc* before *ab*), the input is invalid. Collect all letters as nodes, including those without edges, and then sort topologically.',
        'If each task has a duration and unlimited workers are available, the total time is the **longest** path in the DAG: `finish[v] = duration[v] + max(finish of the predecessors)`. Computed in topological order it is O(V + E). In general graphs the longest path is hard, but without cycles it is easy. This critical path tells you which tasks delay the whole build.'],
      c: ['key', 'Dynamic programming on a DAG: process in topological order, and all inputs are ready.'], on: ['deps', 'relax', 'out'], o: { mem: { l: 'BUILD MINUTES: core 4 → api 3 → app 2, core → db 6 → app', c: ['core 4', 'api 7', 'db 10', 'app 12'], hl: [0, 2, 3] } }, note: 'for (int v : order) for (int w : adj.get(v)) finish[w] = Math.max(finish[w], finish[v] + duration[w]);', m: ['4', '4', '12 minutes'] },
    { tag: 'THEORY', n: 'Relaxation', h: 'The one step in every shortest-path algorithm',
      p: ['Keep the best known distance from the start for every node: 0 for the start, infinity for the rest. For an edge v → w with weight c ask: is the way via v shorter than what I know? If `dist[v] + c < dist[w]`, store the better value. This is called **relaxing** the edge. All algorithms relax edges; they differ only in the order and in how often.',
        'Two traps in Java. `Integer.MAX_VALUE` as infinity overflows with the first addition and becomes negative, which looks like a fantastic shortcut. Use `long`, or skip nodes that are not reached yet. And store the predecessor when you improve a distance, if the path itself is wanted: `prev[w] = v`.'],
      c: ['warn', '`Integer.MAX_VALUE + 5` is negative. Use `long` or test for infinity first.'], on: ['relax'], bad: ['deps'], o: { mem: { l: 'EDGE v → w WITH 5, dist[v] = 7', c: ['dist[w] = 20', '7 + 5 = 12 < 20', 'dist[w] = 12, prev[w] = v'], hl: [2] } }, note: 'if (dist[v] + c < dist[w]) { dist[w] = dist[v] + c; prev[w] = v; }', m: ['V', 'E', 'per edge O(1)'] },
    { tag: 'SOLUTION', n: 'Dijkstra', h: 'Dijkstra: always continue with the nearest open node',
      p: ['Put the start into a min-heap ordered by distance. Take the nearest entry, relax its edges, and add every improved neighbour. The first time a node leaves the heap, its distance is final: every other way would have to go through a node that is already farther away, and edges cannot make it shorter again, since **weights are not negative**.',
        '`PriorityQueue` cannot lower a priority. So you add a second entry and leave the old one inside. When taking it out, check whether it is outdated: `if (d > dist[v]) continue;`. Without this line the result is right, but the edges of a node are processed several times, which can become very slow. The cost is O(E log V), the heap holds up to E entries.'],
      c: ['key', 'BFS with a priority queue; skip outdated entries.'], on: ['ready', 'relax', 'out'], o: { mem: { l: 'A→B 4, A→C 1, C→B 2, B→D 5', c: ['A 0', 'C 1', 'B 3 (not 4)', 'old (B, 4) skipped', 'D 8'], hl: [2, 3] } }, note: 'long d = e.dist(); int v = e.node(); if (d > dist[v]) continue; for (int[] x : adj.get(v)) if (d + x[1] < dist[x[0]]) pq.add(new E(x[0], dist[x[0]] = d + x[1]));', m: ['4', '4', 'O(E log V)'] },
    { tag: 'PROBLEM', n: 'Negative edges', h: 'Why Dijkstra fails, and what Bellman–Ford does',
      p: ['A → B costs 2, A → C costs 5, C → B costs −4. Dijkstra finishes B with 2, although the way via C costs 1. The assumption “it can only get longer” is broken. Adding a constant to all edges does not help, since it punishes ways with many edges more. Negative weights occur as discounts, energy recovery, or logarithms of exchange rates.',
        '**Bellman–Ford** simply relaxes all edges V − 1 times: O(V · E). A shortest path has at most V − 1 edges, so after round i all paths with up to i edges are right. If a further round still improves something, there is a **negative cycle**, and no shortest path exists, because each lap makes it cheaper. This is how arbitrage between currencies is found.'],
      c: ['warn', 'One negative edge: no Dijkstra. Negative cycle: no answer at all.'], bad: ['ready'], on: ['relax'], o: { mem: { l: 'A→B 2, A→C 5, C→B −4', c: ['Dijkstra (B closed): 2 ✗', 'round 1: B 2, C 5, B 1', 'round 2: no change', 'B = 1 ✓'], hl: [0, 3] } }, note: 'for (int i = 1; i < n; i++) for (int[] e : edges) relax(e);     // once more: improvement → negative cycle', m: ['3', '3', 'O(V · E)'] },
    { tag: 'CASE', n: 'k stops', h: 'Cheapest Flights Within K Stops: the state grows',
      p: ['Now the cheapest way may use at most k + 1 flights. Plain Dijkstra keeps only the cheapest price per city and throws away a more expensive way with fewer flights, which is perhaps the only allowed one. The state must be (city, flights used), as with the keys in the labyrinth.',
        'Bellman–Ford fits naturally: after i rounds you know the cheapest prices with at most i flights. Run k + 1 rounds and compute each round from a **copy** of the previous array, otherwise one round uses several flights in a row. That is O(k · E) and only ten lines. Naming the limit on the number of edges as a hint for Bellman–Ford is a good sign in an interview.'],
      c: ['key', 'Limit on the number of edges → rounds of Bellman–Ford with a copied array.'], on: ['relax', 'out'], o: { mem: { l: '0→1 100, 1→2 100, 0→2 500', c: ['round 1: [0, 100, 500]', 'round 2: [0, 100, 200]', 'k = 0 → 500', 'k = 1 → 200'], hl: [2, 3] } }, note: 'for (int i = 0; i <= k; i++) { int[] next = dist.clone(); for (int[] f : flights) if (dist[f[0]] < INF) next[f[1]] = Math.min(next[f[1]], dist[f[0]] + f[2]); dist = next; }', m: ['3', '3', 'O(k · E)'] },
    { tag: 'CASE', n: 'Minimax', h: 'Path With Minimum Effort: another way of adding up',
      p: ['A hiker wants a route on which the **largest** single height difference is as small as possible. The cost of a path is thus the maximum of its edges and not the sum. Dijkstra still works, with `Math.max(d, c)` instead of `d + c`. What it needs is that a path never becomes better when it gets longer, and a maximum satisfies this as well as a sum of non-negative values does.',
        'The most reliable connection multiplies probabilities and wants the largest product: a max-heap, and since each factor is ≤ 1, a longer path never gets better. Alternatives for minimax are binary search on the answer with a BFS, or adding edges in ascending order to a union-find until start and target are connected. Mentioning all three shows that you understand the structure.'],
      c: ['tip', 'Dijkstra works for any cost that cannot improve by extending the path.'], on: ['relax'], table: [['Task', 'Cost of a path', 'Heap'], ['Network Delay Time', 'sum', 'min'], ['Minimum Effort, Swim in Water', 'maximum', 'min'], ['Path with Max Probability', 'product ≤ 1', 'max'], ['Fewest steps', 'count', 'plain queue']], note: 'int nd = Math.max(d, Math.abs(h[x][y] - h[r][c]));', m: ['R · C', '≤ 4V', 'O(E log V)'] },
    { tag: 'CONCEPT', n: '0-1, all pairs', h: 'Two special cases: 0-1 BFS and Floyd–Warshall',
      p: ['If edges cost only 0 or 1, for instance “moving is free, removing a wall costs 1”, you do not need a heap. Use an `ArrayDeque`: neighbours over a 0-edge go to the **front**, over a 1-edge to the back. The deque stays sorted by distance, and the runtime falls to O(V + E). As with Dijkstra, a node can be entered twice; the first removal counts.',
        '**Floyd–Warshall** calculates the distances between all pairs with three nested loops, O(V³) time and O(V²) memory. The loop over the intermediate node k must be the **outermost**: after step k all paths are right that use only nodes 0 to k in between. It tolerates negative edges, is good up to about 500 nodes, and a negative value on the diagonal reveals a negative cycle.'],
      c: ['warn', 'Floyd–Warshall: k outside. The order i, j, k outside-in gives wrong results.'], on: ['ready', 'relax'], note: 'for (k) for (i) for (j) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);', m: ['500', '–', '1.25 · 10⁸'] },
    { tag: 'TRADE-OFF', n: 'Which one', h: 'Choose by the weights and by the question',
      p: ['Ask three questions in this order. Are there weights at all? Without them it is BFS. Can they be negative? Then Bellman–Ford, or, if the graph has no cycles, relaxing in topological order in O(V + E). Do you need one start or all pairs? For all pairs in a small graph take Floyd–Warshall, otherwise run Dijkstra once per start.',
        'If only **one target** is of interest, stop Dijkstra when the target leaves the heap. With coordinates, **A\\*** adds an estimate of the remaining distance to the priority; if the estimate never exceeds the truth, the result stays optimal, and far fewer nodes are visited. Navigation systems additionally prepare shortcuts, since a continent has many millions of nodes.'],
      table: [['Situation', 'Algorithm', 'Cost'], ['No weights', 'BFS', 'O(V + E)'], ['Weights 0 and 1', '0-1 BFS with a deque', 'O(V + E)'], ['Weights ≥ 0', 'Dijkstra', 'O(E log V)'], ['Negative weights', 'Bellman–Ford', 'O(V · E)'], ['DAG, any weights', 'topological order', 'O(V + E)'], ['All pairs, small V', 'Floyd–Warshall', 'O(V³)'], ['At most k edges', 'k rounds of Bellman–Ford', 'O(k · E)']],
      c: ['key', 'Weights? Negative? One start or all? Three answers, one algorithm.'], on: ['deps'], hub: [['sys', 'design-maps']], note: 'one target: if (v == target) return d;   // when it leaves the heap, not when it is added', m: ['–', '–', 'depends'] },
    { tag: 'INTERVIEW', n: 'Problem set', h: 'The problem list for orders and paths',
      p: ['For orders: which direction does the edge have? In Course Schedule `[a, b]` means that b comes **before** a, so the edge runs from b to a. Getting this wrong yields the reversed order and passes the test “is there a cycle?”, but not the second task. For paths: check unreachable nodes, start equals target, parallel edges. ★ marks your revision list, and your roadmap also names Dijkstra and topological sorting with DFS.',
        'Common follow-ups: “output the path as well” (predecessors), “prices change constantly” (compute anew, cache with a short lifetime), “how does Maven do it?” (topological order of the reactor, and an error with the cycle’s path).'],
      table: [['Problem', 'Idea'], ['207 Course Schedule ★', 'is the order complete?'], ['210 Course Schedule II ★', 'Kahn or DFS'], ['1136 Parallel Courses', 'levels'], ['2050 Parallel Courses III', 'longest path in the DAG'], ['269 Alien Dictionary', 'edges from neighbouring words'], ['310 Minimum Height Trees', 'peel off the leaves'], ['743 Network Delay Time', 'Dijkstra'], ['787 Cheapest Flights, K Stops', 'Bellman–Ford rounds'], ['1631 Minimum Effort, 778 Swim', 'Dijkstra with max'], ['1514 Max Probability', 'max-heap'], ['1368 Minimum Cost Valid Path', '0-1 BFS'], ['1334 City with Fewest Neighbours', 'Floyd–Warshall']],
      c: ['warn', 'Write down one example for the direction of the edge before you build the graph.'], on: ['deps', 'out'], note: '[1, 0] = “to take 1 you need 0”  →  edge 0 → 1, in[1]++', m: ['–', '–', '14 problems'] },
    { tag: 'RECAP', n: 'Rules', h: 'Orders and shortest paths on one page',
      p: ['Both families take a node that is final and update what depends on it. For orders, final means in-degree 0; for Dijkstra, it means the smallest distance in the heap.',
        'Know the condition under which each algorithm is right: Kahn needs a graph without cycles, Dijkstra needs costs that cannot shrink, Bellman–Ford needs only that no negative cycle exists.'],
      table: [['', 'Kahn', 'Dijkstra', 'Bellman–Ford'], ['Ready structure', 'queue', 'min-heap', 'none'], ['Update', '`--in[w]`', 'relax', 'relax all edges'], ['Condition', 'no cycle', 'weights ≥ 0', 'no negative cycle'], ['Reports', 'cycle: order too short', '–', 'negative cycle: round V improves'], ['Cost', 'O(V + E)', 'O(E log V)', 'O(V · E)']],
      c: ['key', 'Take what is final, update the neighbours, repeat.'], on: ['deps', 'ready', 'relax', 'out'], note: 'queue → order   ·   heap → cheapest   ·   rounds → negative weights, limited edges', m: ['V', 'E', 'O(E log V)'] },
  ],
  code: { title: 'JAVA', name: 'Orders.java', note: 'Kahn, DFS order, parallel levels, critical path, cycle.', src: `import java.util.*;

public class Orders {
    /** Edges {before, after}. Empty list if there is a cycle. */
    static List<String> kahn(Collection<String> nodes, String[][] edges) {
        Map<String, List<String>> next = new TreeMap<>();
        Map<String, Integer> in = new TreeMap<>();
        for (String v : nodes) { next.put(v, new ArrayList<>()); in.put(v, 0); }
        for (String[] e : edges) { next.get(e[0]).add(e[1]); in.merge(e[1], 1, Integer::sum); }
        Deque<String> q = new ArrayDeque<>();
        in.forEach((v, d) -> { if (d == 0) q.add(v); });
        List<String> order = new ArrayList<>();
        while (!q.isEmpty()) {
            String v = q.poll();
            order.add(v);
            for (String w : next.get(v)) if (in.merge(w, -1, Integer::sum) == 0) q.add(w);
        }
        return order.size() == nodes.size() ? order : List.of();
    }
    static boolean dfs(int v, List<List<Integer>> adj, int[] state, Deque<Integer> order) {
        state[v] = 1;
        for (int w : adj.get(v)) if (state[w] == 1 || state[w] == 0 && !dfs(w, adj, state, order)) return false;
        state[v] = 2;
        order.addFirst(v);                                   // finished: in front of all successors
        return true;
    }
    static int criticalPath(int[] minutes, int[][] edges, List<Integer> order) {
        int[] finish = minutes.clone();
        for (int v : order) for (int[] e : edges) if (e[0] == v) finish[e[1]] = Math.max(finish[e[1]], finish[v] + minutes[e[1]]);
        return Arrays.stream(finish).max().getAsInt();
    }
    public static void main(String[] args) {
        List<String> clothes = List.of("shirt", "tie", "trousers", "shoes", "jacket");
        String[][] before = {{"shirt", "tie"}, {"tie", "jacket"}, {"trousers", "shoes"}, {"trousers", "jacket"}};
        System.out.println("kahn  " + kahn(clothes, before));
        System.out.println("cycle " + kahn(List.of("a", "b", "c"), new String[][]{{"a", "b"}, {"b", "c"}, {"c", "b"}}));

        int[][] edges = {{0, 1}, {0, 2}, {1, 3}, {2, 3}};      // core -> api, db -> app
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < 4; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) adj.get(e[0]).add(e[1]);
        Deque<Integer> order = new ArrayDeque<>();
        System.out.println("dfs   " + dfs(0, adj, new int[4], order) + " " + order);
        System.out.println("critical path " + criticalPath(new int[]{4, 3, 6, 2}, edges, List.copyOf(order)) + " minutes, one after the other 15");
    }
}
`, out: `kahn  [shirt, trousers, tie, shoes, jacket]
cycle []
dfs   true [0, 2, 1, 3]
critical path 12 minutes, one after the other 15` },
  codes: [{ title: 'JAVA', name: 'Dijkstra.java', note: 'Distances and path, outdated entries, and the failure with a negative edge.', src: `import java.util.*;

public class Dijkstra {
    record Edge(int to, int cost) {}
    record Entry(int node, long dist) {}
    static final long INF = Long.MAX_VALUE;

    static List<List<Edge>> graph(int n, int[]... edges) {
        List<List<Edge>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) adj.get(e[0]).add(new Edge(e[1], e[2]));
        return adj;
    }
    static int skipped;

    static long[] dijkstra(List<List<Edge>> adj, int start, int[] prev) {
        long[] dist = new long[adj.size()];
        Arrays.fill(dist, INF);
        Arrays.fill(prev, -1);
        dist[start] = 0;
        skipped = 0;
        PriorityQueue<Entry> pq = new PriorityQueue<>(Comparator.comparingLong(Entry::dist));
        pq.add(new Entry(start, 0));
        while (!pq.isEmpty()) {
            Entry e = pq.poll();
            if (e.dist() > dist[e.node()]) { skipped++; continue; }      // outdated
            for (Edge x : adj.get(e.node())) {
                long d = e.dist() + x.cost();
                if (d < dist[x.to()]) { dist[x.to()] = d; prev[x.to()] = e.node(); pq.add(new Entry(x.to(), d)); }
            }
        }
        return dist;
    }
    static long[] bellmanFord(int n, int start, int[]... edges) {
        long[] dist = new long[n];
        Arrays.fill(dist, INF);
        dist[start] = 0;
        for (int round = 1; round <= n; round++) {
            boolean changed = false;
            for (int[] e : edges) if (dist[e[0]] != INF && dist[e[0]] + e[2] < dist[e[1]]) { dist[e[1]] = dist[e[0]] + e[2]; changed = true; }
            if (!changed) return dist;
        }
        return null;                                          // round n still improves: negative cycle
    }
    public static void main(String[] args) {
        int[] prev = new int[5];
        long[] d = dijkstra(graph(5, new int[]{0, 1, 4}, new int[]{0, 2, 1}, new int[]{2, 1, 2}, new int[]{1, 3, 5}), 0, prev);
        StringBuilder path = new StringBuilder("3");
        for (int v = prev[3]; v >= 0; v = prev[v]) path.insert(0, v + " -> ");
        System.out.println("0 to 3: " + d[3] + " via " + path + ", skipped " + skipped + ", node 4 reachable " + (d[4] != INF));
        System.out.println("discount: " + Arrays.toString(bellmanFord(3, 0, new int[]{0, 1, 2}, new int[]{0, 2, 5}, new int[]{2, 1, -4})));
        System.out.println("negative cycle: " + Arrays.toString(bellmanFord(3, 0, new int[]{0, 1, 1}, new int[]{1, 2, -3}, new int[]{2, 1, 2})));
        System.out.println("Integer.MAX_VALUE + 5 = " + (Integer.MAX_VALUE + 5));
    }
}
`, out: `0 to 3: 8 via 0 -> 2 -> 1 -> 3, skipped 1, node 4 reachable false
discount: [0, 1, 5]
negative cycle: null
Integer.MAX_VALUE + 5 = -2147483644` },
  { title: 'JAVA', name: 'Variants.java', noviz: true, note: 'At most k stops, minimum effort, 0-1 BFS, and Floyd–Warshall.', src: `import java.util.*;

public class Variants {
    static final int INF = 1_000_000_000;

    static int flights(int n, int[][] flights, int from, int to, int stops) {
        int[] dist = new int[n];
        Arrays.fill(dist, INF);
        dist[from] = 0;
        for (int i = 0; i <= stops; i++) {
            int[] next = dist.clone();                        // one more flight per round, not several
            for (int[] f : flights) if (dist[f[0]] < INF) next[f[1]] = Math.min(next[f[1]], dist[f[0]] + f[2]);
            dist = next;
        }
        return dist[to] == INF ? -1 : dist[to];
    }
    static int minimumEffort(int[][] h) {
        int rows = h.length, cols = h[0].length;
        int[][] best = new int[rows][cols];
        for (int[] row : best) Arrays.fill(row, INF);
        PriorityQueue<int[]> pq = new PriorityQueue<>(Comparator.comparingInt(e -> e[0]));
        pq.add(new int[]{best[0][0] = 0, 0, 0});
        int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
        while (!pq.isEmpty()) {
            int[] e = pq.poll();
            int r = e[1], c = e[2];
            if (r == rows - 1 && c == cols - 1) return e[0];
            if (e[0] > best[r][c]) continue;
            for (int k = 0; k < 4; k++) {
                int x = r + dr[k], y = c + dc[k];
                if (x < 0 || y < 0 || x == rows || y == cols) continue;
                int effort = Math.max(e[0], Math.abs(h[x][y] - h[r][c]));       // max instead of sum
                if (effort < best[x][y]) pq.add(new int[]{best[x][y] = effort, x, y});
            }
        }
        return -1;
    }
    static int wallsToRemove(String... g) {
        int rows = g.length, cols = g[0].length();
        int[] dist = new int[rows * cols];
        Arrays.fill(dist, INF);
        dist[0] = 0;
        Deque<Integer> q = new ArrayDeque<>(List.of(0));
        int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
        while (!q.isEmpty()) {
            int v = q.pollFirst();
            for (int k = 0; k < 4; k++) {
                int r = v / cols + dr[k], c = v % cols + dc[k];
                if (r < 0 || c < 0 || r == rows || c == cols) continue;
                int cost = g[r].charAt(c) == '#' ? 1 : 0, w = r * cols + c;
                if (dist[v] + cost >= dist[w]) continue;
                dist[w] = dist[v] + cost;
                if (cost == 0) q.addFirst(w); else q.addLast(w);
            }
        }
        return dist[rows * cols - 1];
    }
    public static void main(String[] args) {
        int[][] f = {{0, 1, 100}, {1, 2, 100}, {0, 2, 500}};
        System.out.println("0 stops " + flights(3, f, 0, 2, 0) + ", 1 stop " + flights(3, f, 0, 2, 1) + ", back " + flights(3, f, 2, 0, 5));
        System.out.println("effort " + minimumEffort(new int[][]{{1, 2, 2}, {3, 8, 2}, {5, 3, 5}}));
        System.out.println("walls " + wallsToRemove(".#.", ".#.", "##."));
        int[][] d = {{0, 3, INF}, {INF, 0, 1}, {2, INF, 0}};
        for (int k = 0; k < 3; k++) for (int i = 0; i < 3; i++) for (int j = 0; j < 3; j++) d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
        System.out.println("all pairs " + Arrays.deepToString(d));
    }
}
`, out: `0 stops 500, 1 stop 200, back -1
effort 2
walls 1
all pairs [[0, 3, 4], [3, 0, 1], [2, 5, 0]]` }],
  quiz: [['Kahn’s algorithm returns fewer nodes than the graph has. Why?', ['The graph is disconnected', 'There is a cycle', 'The queue was too small'], 1, 'Nodes on a cycle or behind it never reach in-degree 0.'], ['Which condition does Dijkstra need?', ['A connected graph', 'No cycles', 'No negative weights'], 2, 'A closed node must not become cheaper later.'], ['Cheapest path with at most k edges: which approach?', ['BFS', 'k rounds of Bellman–Ford', 'Dijkstra without changes'], 1, 'After i rounds all paths with up to i edges are right.']],
  cheat: ['Kahn: in-degrees, queue with zeros, `if (--in[w] == 0) q.add(w)`; O(V + E).', 'Order shorter than n → cycle.', 'DFS order: add on finishing, reverse.', 'Dijkstra: min-heap, `if (d > dist[v]) continue;`, weights ≥ 0, O(E log V).', 'Infinity: `long`, or test before adding.', 'Bellman–Ford: V − 1 rounds, one more improvement = negative cycle.', '0-1 BFS: deque, 0-edges to the front. Floyd–Warshall: k outermost.', 'Limit on edges → rounds with a copied array; minimax → `Math.max` in Dijkstra.'],
}),
'union-find': lesson({
  min: 26,
  learn: ['Keep groups that only ever merge in a single `int[]`', 'Write `find` with path compression and `union` by size', 'Explain the nearly constant cost', 'Use the return value of `union` to detect cycles', 'Build a minimum spanning tree with Kruskal, and compare it with Prim', 'Map accounts, cells and strings to indices'],
  met: ['Elements', 'Groups', 'Cost'],
  boxes: [['el', 'Element', 'user', 'index 0 … n − 1'], ['find', 'find(x)', 'search', 'who represents x?'], ['union', 'union(a, b)', 'graph', 'join two groups'], ['ans', 'Answer', 'check', 'same? how many?']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'parent[]', c: ['0 → 0', '1 → 0', '2 → 0', '3 → 3', '4 → 3'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Are these two connected, while connections keep arriving?',
      p: ['Friend requests arrive one after another, and after each one you want to know how many circles of friends exist. Cables are laid between computers. Land appears in the sea, cell by cell, and the number of islands is to be reported each time. A graph search answers each question in O(V + E), but it has to start again after every change.',
        'The structure for growing groups is called **union-find** or disjoint set union (DSU). It has two operations. `find(x)` returns a representative for the group of x, and `union(a, b)` merges two groups. Two elements belong together if they have the same representative. With two small tricks both are practically constant, and the whole class fits in fifteen lines.'],
      c: ['key', 'Groups that only merge and never split: union-find.'], on: ['el', 'ans'], note: 'connected(a, b)  ⇔  find(a) == find(b)', m: ['n', '?', '≈ O(1)'] },
    { tag: 'CONCEPT', n: 'Parent array', h: 'A forest in one int array',
      p: ['Each group is a tree, and each element knows only its parent: `parent[x]`. The root points to itself and is the representative. At the beginning everyone is their own root, `parent[i] = i`, so there are n groups. `find` follows the parents until it reaches a root. `union` finds both roots and attaches one of them to the other.',
        'It is important to connect the **roots**. A frequent mistake is `parent[a] = b`: this tears a away from its old group, and everything else in it stays behind. And notice that the tree has nothing to do with the original edges. It only says “same group”, not “directly connected” and not how to get from one to the other.'],
      c: ['warn', 'Attach root to root: `parent[find(a)] = find(b)`, never `parent[a] = b`.'], on: ['find', 'union'], o: { mem: { hl: [0, 3] } }, note: 'int find(int x) { while (parent[x] != x) x = parent[x]; return x; }', m: ['5', '2', 'O(depth)'] },
    { tag: 'THEORY', n: 'Two tricks', h: 'Path compression and union by size',
      p: ['Without care the trees can become chains, and `find` costs O(n). Trick one, **union by size**: attach the smaller tree to the larger. An element gets one level deeper only if its group at least doubles, which happens at most log₂ n times. So the depth is at most log₂ n.',
        'Trick two, **path compression**: after a `find`, let the visited elements point directly at the root, or at least at their grandparent. The next call is short. With both tricks together, m operations cost O(m · α(n)), where α is the inverse Ackermann function: it is at most 4 for any n that could ever occur. Say “amortised nearly constant”, and mention that one trick alone already gives O(log n) amortised.'],
      c: ['key', 'Small to large, and shorten every path you walk.'], on: ['find', 'union'], o: { mem: { l: 'find(4) WITH FULL COMPRESSION', c: ['before: 4 → 3 → 2 → 1 → 0', 'after: 4 → 0', '3 → 0', '2 → 0', '1 → 0'], hl: [1, 2, 3, 4] } }, note: 'while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }   // path halving', m: ['5', '1', 'α(n) ≤ 4'] },
    { tag: 'CODE', n: 'The class', h: 'Fifteen lines you should know by heart',
      p: ['Let `union` return a **boolean**: true if two groups were really merged, false if both elements were already together. This return value is the answer in half of all tasks. Keep a counter `groups` that starts at n and drops with every successful union, and a `size` array, which you need for union by size anyway and which answers “how large is the largest group?”.',
        'Writing `find` recursively is shorter (`parent[x] = find(parent[x])`), but without union by size it can be thousands of calls deep the first time. The loop with halving has no such limit. The class is not thread-safe, since even `find` writes. For the size of a group always ask the root: `size[find(x)]`, because the values of other elements are outdated.'],
      c: ['tip', '`boolean union` and a group counter: two lines that save you a lot later.'], on: ['find', 'union', 'ans'], note: 'boolean union(int a, int b) { a = find(a); b = find(b); if (a == b) return false; if (size[a] < size[b]) { swap } parent[b] = a; size[a] += size[b]; groups--; return true; }', m: ['n', 'n − unions', 'α(n)'] },
    { tag: 'CASE', n: 'Redundant edge', h: 'If union returns false, the edge closes a cycle',
      p: ['A tree with n nodes received one additional edge. Which one can be removed? Insert the edges in order. The first one whose two ends are already connected closes the cycle, and that is the answer. No adjacency list, no DFS, just a loop with `if (!uf.union(a, b)) return edge;`.',
        '“Graph Valid Tree” is the same question in reverse: exactly n − 1 edges, and each union succeeds. And “Number of Connected Components” is simply `uf.groups` at the end. This only holds for **undirected** graphs. In a directed graph two ways to the same node are no cycle, and union-find does not see the direction.'],
      c: ['warn', 'Union-find detects cycles in undirected graphs only.'], on: ['union', 'ans'], o: { mem: { l: 'EDGES 0–1, 0–2, 1–2, 2–3', c: ['0–1 true', '0–2 true', '1–2 FALSE → redundant', '2–3 true'], hl: [2] } }, note: 'for (int[] e : edges) if (!uf.union(e[0], e[1])) return e;', m: ['4', '1', 'O(E · α)'] },
    { tag: 'CASE', n: 'Islands online', h: 'Number of Islands II: land appears one cell at a time',
      p: ['For a fixed map a flood fill is simpler. If land is added and the number of islands is wanted after each step, union-find is the right tool. Number the cells with `r * cols + c`. A new cell raises the counter by one, and each successful union with a neighbouring land cell lowers it by one. Every step costs four `find`s instead of a search across the map.',
        'Watch for a cell that is added twice: ignore it, or the counter becomes wrong. The reverse order is a well-known trick: if connections are **removed** over time and all operations are known in advance, process them backwards. Then removing becomes adding, and union-find works after all. “Bricks Falling When Hit” is solved this way.'],
      c: ['key', 'Only merging is possible. If things are removed, read the film backwards.'], on: ['el', 'union', 'ans'], o: { mem: { l: 'ADD (0,0) (0,2) (0,1)', c: ['(0,0): 1 island', '(0,2): 2 islands', '(0,1): +1 −1 −1 = 1'], hl: [2] } }, note: 'groups++; for (int[] d : D) if (inside && land[next]) uf.union(cell, next);', m: ['R · C', '1', 'O(k · α)'] },
    { tag: 'CASE', n: 'Accounts Merge', h: 'Elements that are not numbers',
      p: ['Each account has a name and a list of e-mail addresses. Two accounts belong to the same person if they share an address. Use the **index of the account** as the element, and a `Map<String, Integer>` from address to the first account that contained it. If an address appears again, merge the two accounts. At the end, collect the addresses by root.',
        'The general recipe: number the things with `map.computeIfAbsent(key, k -> map.size())`, or use `Map<String, String> parent` directly. In real systems this is called entity resolution, and it has a danger that is worth mentioning: merging is transitive. One shared office address connects a thousand people, and union-find has no way of undoing a wrong merge.'],
      c: ['tip', 'A map from attribute to the first owner turns shared attributes into unions.'], on: ['el', 'union'], o: { mem: { l: 'OWNER MAP', c: ['a@x → account 0', 'b@x → account 0', 'account 2 has b@x → union(0, 2)', 'account 1 stays alone'], hl: [2] } }, note: 'Integer first = owner.putIfAbsent(mail, i); if (first != null) uf.union(first, i);', m: ['3', '2', 'O(N log N) with sorting'] },
    { tag: 'CASE', n: 'Equations', h: 'First connect, then check',
      p: ['`a==b`, `b!=c`, `c==a`: can all be satisfied? Equality is transitive, so all `==` form groups. Process **all** equations first and only afterwards the inequalities: if both sides of a `!=` have the same root, there is a contradiction. If you mixed them in the given order, you would check an inequality before knowing all equalities.',
        'With weights the idea goes further. In “Evaluate Division” (`a / b = 2`, `b / c = 3`, `a / c = ?`) each element stores its ratio to the parent, and `find` multiplies along the path while compressing it. The same trick with a parity bit instead of a ratio checks bipartite graphs while edges are still being added.'],
      c: ['key', 'Build all groups first, then check the exclusions.'], on: ['union', 'ans'], o: { mem: { l: 'a==b, c==a, THEN b!=c', c: ['{a, b}', '{a, b, c}', 'find(b) == find(c)', 'contradiction ✗'], hl: [3] } }, note: 'pass 1: == → union     pass 2: != → if (find(x) == find(y)) return false;', m: ['3', '1', 'O(n · α)'] },
    { tag: 'SOLUTION', n: 'Kruskal', h: 'Minimum spanning tree: cheap edges first',
      p: ['All sites are to be connected with as little cable as possible. The answer is a tree with n − 1 edges and the smallest sum, the **minimum spanning tree**. Kruskal: sort the edges by cost and take each one that connects two different groups. That is precisely `if (uf.union(a, b)) total += cost;`. Stop after n − 1 accepted edges.',
        'Why does the greedy rule work? Look at the cheapest edge between a group and the rest. If a spanning tree does not contain it, add it: this creates a cycle, which has another edge between the group and the rest, and that one is at least as expensive. Exchange them, and the tree is no worse. The cost is O(E log E) for sorting; the unions hardly count.'],
      c: ['key', 'Sort, then take every edge that does not close a cycle.'], on: ['union', 'ans'], o: { mem: { l: 'EDGES BY COST', c: ['B–C 1 ✓', 'A–C 2 ✓', 'A–B 4 ✗ cycle', 'C–D 5 ✓', 'B–D 7 ✗', 'total 8'], hl: [0, 1, 3] } }, note: 'Arrays.sort(edges, comparingInt(e -> e[2])); for (int[] e : edges) if (uf.union(e[0], e[1])) total += e[2];', m: ['4', '1', 'O(E log E)'] },
    { tag: 'TRADE-OFF', n: 'Prim', h: 'Prim grows one tree and looks like Dijkstra',
      p: ['Prim starts at any node and always takes the cheapest edge that leads out of the tree built so far. With a heap the code is almost Dijkstra: but the priority is only the cost of the **edge**, not the distance from the start. For dense graphs, such as “connect all points” with n²/2 possible edges, the version with an array and without a heap is best: O(n²) time, O(n) memory.',
        'Do not confuse the two goals. The minimum spanning tree minimises the **sum of all** edges, a shortest-path tree minimises the distance from **one** start. The way between two nodes within the spanning tree can be much longer than the shortest one. But the spanning tree has another property: it minimises the largest edge on the way between each pair.'],
      table: [['', 'Kruskal', 'Prim'], ['Needs', 'edge list, sorted', 'neighbours of a node'], ['Structure', 'union-find', 'heap or array'], ['Cost', 'O(E log E)', 'O(E log V) or O(V²)'], ['Good for', 'sparse graphs, edges given', 'dense graphs, points'], ['Disconnected graph', 'gives a forest', 'only one component']],
      c: ['warn', 'Dijkstra: priority = distance from the start. Prim: priority = the edge alone.'], on: ['ans'], note: 'pq.add(new int[]{w, cost(v, w)});     // Prim, not dist[v] + cost', m: ['V', 'E', 'O(V²) dense'] },
    { tag: 'TRADE-OFF', n: 'Or search?', h: 'Union-find against BFS and DFS',
      p: ['For a finished graph BFS and DFS count components just as well, and they can do more: distances, paths, directions, orders. Union-find is better if edges arrive in a stream, if you have an edge list and want to avoid building a graph, or if the edges are processed in a sorted order, as in Kruskal or minimax paths.',
        'What union-find cannot do: remove edges, name a path between two elements, handle directions, or list the members of a group without going over all elements. If you need the members, keep lists as well and always move the smaller one into the larger; the cost is O(n log n) in total, by the same doubling argument as with union by size.'],
      table: [['Question', 'Tool'], ['Same group? Edges arrive over time', 'union-find'], ['Number of components, graph finished', 'either'], ['Path, distance', 'BFS'], ['Cycle, undirected', 'either'], ['Cycle, directed', 'DFS / Kahn'], ['Edges are removed', 'backwards, or search again']],
      c: ['tip', 'Growing data: union-find. Finished data: a search is just as good.'], on: ['find'], note: 'list of members: Map<Integer, List<Integer>> byRoot; for (i) byRoot.computeIfAbsent(find(i), k -> new ArrayList<>()).add(i);', m: ['–', '–', 'α(n) | O(V + E)'] },
    { tag: 'INTERVIEW', n: 'Problem set', h: 'The problem list for union-find',
      p: ['Ask first: what are the elements, and when do two of them belong together? Then think about the index. Test: no unions at all, the same pair twice, everything in one group, an element with itself. Your roadmap names union-find and “MST: Prim’s or Kruskal’s” explicitly.',
        'Be prepared for: “what does it cost?” (amortised nearly constant, with the reason for both tricks), “can you remove an edge?” (no, or backwards), “is it thread-safe?” (no, `find` writes as well), “how many groups are there right now?” (counter).'],
      table: [['Problem', 'Elements and unions'], ['323 Connected Components', 'nodes, edges'], ['684 Redundant Connection', 'first union that fails'], ['261 Graph Valid Tree', 'n − 1 edges, none fails'], ['547 Provinces', 'cities, matrix'], ['721 Accounts Merge', 'accounts via shared address'], ['990 Equality Equations', '26 letters, == first'], ['305 Number of Islands II', 'cells, counter'], ['128 Longest Consecutive ★', 'numbers, x and x + 1'], ['1584 Connect All Points', 'Prim O(n²) or Kruskal'], ['1319 Make Network Connected', 'groups − 1 cables, if enough edges'], ['1631 Minimum Effort', 'edges sorted, until connected'], ['399 Evaluate Division', 'weighted union-find']],
      c: ['key', 'Element, index, reason for a union: then the class does the rest.'], on: ['el', 'union'], note: 'cables needed = groups − 1,   possible only if edges ≥ n − 1', m: ['–', '–', '12 problems'] },
    { tag: 'RECAP', n: 'Rules', h: 'Union-find on one page',
      p: ['An array of parents, two operations, two tricks. The structure forgets the edges and remembers only who belongs together, and that is why it is so fast.',
        'Watch the limits: undirected, only merging, no paths. Within them it replaces a repeated graph search with a handful of array accesses.'],
      table: [['Rule', 'Reason'], ['Connect roots', 'otherwise groups are torn apart'], ['Smaller to larger', 'depth ≤ log₂ n'], ['Shorten paths in `find`', 'amortised α(n)'], ['`union` returns boolean', 'false = cycle'], ['Counter for groups', 'answers at any time'], ['`size[find(x)]`', 'only roots have valid sizes'], ['Kruskal', 'sorted edges + union']],
      c: ['key', 'Same root = same group. union false = already connected.'], on: ['el', 'find', 'union', 'ans'], note: 'parent[] + size[] + groups', m: ['n', 'n − unions', 'α(n)'] },
  ],
  code: { title: 'JAVA', name: 'UnionFind.java', note: 'The class, the redundant edge, components, and what goes wrong with parent[a] = b.', src: `import java.util.*;

public class UnionFind {
    private final int[] parent, size;
    private int groups;

    UnionFind(int n) {
        parent = new int[n];
        size = new int[n];
        groups = n;
        for (int i = 0; i < n; i++) { parent[i] = i; size[i] = 1; }
    }
    int find(int x) {
        while (parent[x] != x) {
            parent[x] = parent[parent[x]];                  // path halving
            x = parent[x];
        }
        return x;
    }
    boolean union(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return false;                           // already together: a cycle
        if (size[a] < size[b]) { int t = a; a = b; b = t; }
        parent[b] = a;
        size[a] += size[b];
        groups--;
        return true;
    }
    int size(int x) { return size[find(x)]; }

    public static void main(String[] args) {
        UnionFind uf = new UnionFind(6);
        int[][] edges = {{0, 1}, {0, 2}, {1, 2}, {3, 4}, {2, 0}};
        for (int[] e : edges) System.out.println(Arrays.toString(e) + " merged " + uf.union(e[0], e[1]) + ", groups " + uf.groups);
        System.out.println("1 and 2 together " + (uf.find(1) == uf.find(2)) + ", 0 and 4 " + (uf.find(0) == uf.find(4)));
        System.out.println("size of 2's group " + uf.size(2) + ", parent " + Arrays.toString(uf.parent));

        int[] wrong = {0, 0, 2, 3};                         // 0 and 1 are a group
        wrong[1] = 2;                                       // "union(1, 2)" without find
        System.out.println("after the wrong union, 0 and 1 together: " + (wrong[0] == wrong[1]));
    }
}
`, out: `[0, 1] merged true, groups 5
[0, 2] merged true, groups 4
[1, 2] merged false, groups 4
[3, 4] merged true, groups 3
[2, 0] merged false, groups 3
1 and 2 together true, 0 and 4 false
size of 2's group 3, parent [0, 0, 0, 3, 3, 5]
after the wrong union, 0 and 1 together: false` },
  codes: [{ title: 'JAVA', name: 'Mst.java', note: 'Kruskal with union-find, and Prim for points on a plane.', src: `import java.util.*;

public class Mst {
    static int find(int[] p, int x) { while (p[x] != x) x = p[x] = p[p[x]]; return x; }

    static int kruskal(int n, int[][] edges, List<String> log) {
        int[][] sorted = edges.clone();
        Arrays.sort(sorted, Comparator.comparingInt(e -> e[2]));
        int[] parent = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;
        int total = 0, taken = 0;
        for (int[] e : sorted) {
            int a = find(parent, e[0]), b = find(parent, e[1]);
            String name = "" + (char) ('A' + e[0]) + (char) ('A' + e[1]) + e[2];
            if (a == b) { log.add(name + " cycle"); continue; }
            parent[a] = b;
            total += e[2];
            log.add(name + " taken");
            if (++taken == n - 1) break;
        }
        return taken == n - 1 ? total : -1;                  // -1: not connected
    }
    static int connectPoints(int[][] p) {                    // Prim without a heap: O(n * n)
        int n = p.length, total = 0;
        int[] cost = new int[n];
        Arrays.fill(cost, Integer.MAX_VALUE);
        cost[0] = 0;
        boolean[] in = new boolean[n];
        for (int round = 0; round < n; round++) {
            int v = -1;
            for (int i = 0; i < n; i++) if (!in[i] && (v < 0 || cost[i] < cost[v])) v = i;
            in[v] = true;
            total += cost[v];
            for (int w = 0; w < n; w++) if (!in[w])
                cost[w] = Math.min(cost[w], Math.abs(p[v][0] - p[w][0]) + Math.abs(p[v][1] - p[w][1]));
        }
        return total;
    }
    public static void main(String[] args) {
        int[][] edges = {{0, 1, 4}, {0, 2, 2}, {1, 2, 1}, {1, 3, 7}, {2, 3, 5}};
        List<String> log = new ArrayList<>();
        System.out.println("total " + kruskal(4, edges, log) + " " + log);
        System.out.println("not connected " + kruskal(5, edges, new ArrayList<>()));
        System.out.println("points " + connectPoints(new int[][]{{0, 0}, {2, 2}, {3, 10}, {5, 2}, {7, 0}}));
    }
}
`, out: `total 8 [BC1 taken, AC2 taken, AB4 cycle, CD5 taken]
not connected -1
points 20` },
  { title: 'JAVA', name: 'Mapping.java', noviz: true, note: 'Accounts Merge, equations, and islands that grow.', src: `import java.util.*;

public class Mapping {
    static int find(int[] p, int x) { while (p[x] != x) x = p[x] = p[p[x]]; return x; }
    static int[] singles(int n) { int[] p = new int[n]; Arrays.setAll(p, i -> i); return p; }

    static List<List<String>> merge(List<List<String>> accounts) {
        int[] p = singles(accounts.size());
        Map<String, Integer> owner = new HashMap<>();
        for (int i = 0; i < accounts.size(); i++)
            for (String mail : accounts.get(i).subList(1, accounts.get(i).size())) {
                Integer first = owner.putIfAbsent(mail, i);
                if (first != null) p[find(p, i)] = find(p, first);
            }
        Map<Integer, TreeSet<String>> byRoot = new TreeMap<>();
        owner.forEach((mail, i) -> byRoot.computeIfAbsent(find(p, i), k -> new TreeSet<>()).add(mail));
        List<List<String>> out = new ArrayList<>();
        byRoot.forEach((root, mails) -> {
            List<String> line = new ArrayList<>(List.of(accounts.get(root).get(0)));
            line.addAll(mails);
            out.add(line);
        });
        return out;
    }
    static boolean possible(String... equations) {
        int[] p = singles(26);
        for (String e : equations) if (e.charAt(1) == '=') p[find(p, e.charAt(0) - 'a')] = find(p, e.charAt(3) - 'a');
        for (String e : equations) if (e.charAt(1) == '!' && find(p, e.charAt(0) - 'a') == find(p, e.charAt(3) - 'a')) return false;
        return true;
    }
    static List<Integer> islands(int rows, int cols, int[]... added) {
        int[] p = singles(rows * cols);
        boolean[] land = new boolean[rows * cols];
        int count = 0;
        List<Integer> out = new ArrayList<>();
        for (int[] a : added) {
            int cell = a[0] * cols + a[1];
            if (!land[cell]) {
                land[cell] = true;
                count++;
                for (int[] d : new int[][]{{1, 0}, {-1, 0}, {0, 1}, {0, -1}}) {
                    int r = a[0] + d[0], c = a[1] + d[1];
                    if (r < 0 || c < 0 || r == rows || c == cols || !land[r * cols + c]) continue;
                    int x = find(p, cell), y = find(p, r * cols + c);
                    if (x != y) { p[x] = y; count--; }
                }
            }
            out.add(count);
        }
        return out;
    }
    public static void main(String[] args) {
        System.out.println(merge(List.of(List.of("Asha", "a@x", "b@x"), List.of("Asha", "c@x"), List.of("Asha", "b@x", "d@x"))));
        System.out.println(possible("a==b", "b!=c", "c==a") + " " + possible("a==b", "b!=c", "d==c"));
        System.out.println(islands(1, 4, new int[]{0, 0}, new int[]{0, 2}, new int[]{0, 1}, new int[]{0, 1}, new int[]{0, 3}));
    }
}
`, out: `[[Asha, a@x, b@x, d@x], [Asha, c@x]]
false true
[1, 2, 1, 1, 1]` }],
  quiz: [['`union(a, b)` returns false. What does it mean in an undirected graph?', ['a does not exist', 'The edge closes a cycle', 'The graph is directed'], 1, 'Both ends were already in the same group.'], ['Which two tricks make union-find nearly constant?', ['Sorting and hashing', 'Path compression and union by size', 'Caching and locking'], 1, 'Together O(α(n)) amortised.'], ['What can union-find NOT do?', ['Count groups', 'Remove a connection', 'Say whether two elements belong together'], 1, 'Groups only merge.']],
  cheat: ['`parent[i] = i` at the start, root = representative.', '`find`: `while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; }`', '`union`: connect roots, smaller to larger, return boolean, `groups--`.', 'Cost: O(α(n)) amortised, α ≤ 4.', '`union` false → cycle (undirected).', 'Kruskal: sort edges, take if `union` is true; O(E log E).', 'Prim: priority = edge cost, not distance; O(V²) for dense graphs.', 'Removing edges: process backwards.'],
}),
'backtracking': lesson({
  min: 28,
  learn: ['Write the choose – explore – undo template with a single for loop', 'Tell subsets, combinations and permutations apart by the start index', 'Avoid duplicates by sorting and skipping', 'Prune early, and estimate the size of the search tree', 'Solve N-Queens, Sudoku, Word Search and Palindrome Partitioning', 'Decide when to switch to dynamic programming'],
  met: ['Choices', 'Depth', 'Leaves'],
  boxes: [['state', 'Partial solution', 'layers', 'path so far'], ['choose', 'Choose', 'route', 'one of the options'], ['explore', 'Explore', 'graph', 'recursive call'], ['undo', 'Undo', 'cut', 'take it back']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'path WHILE SEARCHING THE SUBSETS OF [1, 2, 3]', c: ['[]', '[1]', '[1, 2]', '[1, 2, 3]', '[1, 3]', '[2]', '…'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“All possible …” means: build, try, take back',
      p: ['All subsets, all orders, all ways of placing eight queens, all sums that give 7. There is no clever formula; you have to go through the possibilities. The question is how to do that systematically, without missing one and without producing one twice. **Backtracking** builds a solution step by step. At every step it tries each option, goes deeper, and afterwards takes the option back, so that the next one starts from the same state.',
        'It is a depth-first search on a tree that nobody ever stores: the nodes are partial solutions, the edges are decisions. The difference to trying everything blindly lies in stopping early. As soon as a partial solution violates a rule, its whole subtree is skipped. The interview expects the template by heart, a correct undo, and a sentence about the size of the tree.'],
      c: ['key', 'Choose, explore, undo. The state after the loop is the same as before.'], on: ['state'], note: 'subsets 2ⁿ   ·   permutations n!   ·   combinations C(n, k)', m: ['?', '?', '2ⁿ … n!'] },
    { tag: 'CONCEPT', n: 'Template', h: 'One for loop, one recursive call, one undo',
      p: ['The blueprint: a method receives the state. If the solution is complete, store a **copy** and return. Otherwise loop over the options: skip the invalid ones, make the choice, call yourself, undo the choice. Every task in this lesson fills in four gaps: what is the state, when is it complete, what are the options, what makes one invalid?',
        'The copy is essential. `result.add(path)` stores a reference to the one list that keeps changing, and at the end the result contains n empty lists. Write `result.add(new ArrayList<>(path))`. For undoing use `path.removeLast()` (Java 21) or `path.remove(path.size() - 1)`. Careful with `List<Integer>`: `remove(int)` removes by index, not by value.'],
      c: ['warn', '`result.add(path)` without a copy: all entries are the same list, empty at the end.'], on: ['state', 'choose', 'explore', 'undo'], o: { mem: { hl: [2] } }, note: 'for (int i = start; i < n; i++) { path.add(a[i]); go(i + 1); path.removeLast(); }', m: ['n', 'n', '2ⁿ'] },
    { tag: 'CASE', n: 'Subsets', h: 'Subsets: every node of the tree is an answer',
      p: ['With the loop version, the choice at each level is: which element comes **next**? The parameter `start` ensures that only elements further to the right are considered, so `[1, 2]` appears and `[2, 1]` does not. Since every partial solution is itself a subset, you store it at the beginning of each call, without a condition. For n elements there are 2ⁿ results, each copied in O(n).',
        'The second way of thinking is a binary decision for each element: take it or leave it. The answers are then the leaves. And the third is a loop over all numbers from 0 to 2ⁿ − 1, whose bits say who is in. All three are correct; your roadmap recommends the version with the loop, and it is the one that transfers best to the other tasks.'],
      c: ['key', '`start` turns orders into selections: only look to the right.'], on: ['state', 'choose'], o: { mem: { l: 'ORDER OF THE RESULTS', c: ['[]', '[1]', '[1,2]', '[1,2,3]', '[1,3]', '[2]', '[2,3]', '[3]'], hl: [] } }, note: 'void go(int start) { out.add(new ArrayList<>(path)); for (int i = start; …) { add; go(i + 1); remove; } }', m: ['3', '3', '8'] },
    { tag: 'CASE', n: 'Combination Sum', h: 'i or i + 1: may an element be used again?',
      p: ['Which combinations of `[2, 3, 6, 7]` give 7, if each number may be used any number of times? The state is the list and the remaining sum. Calling `go(i, rest - a[i])` permits the same number again, `go(i + 1, …)` only later ones. This one character is the whole difference between Combination Sum I and II.',
        'Sort first, and you can stop the loop with `break` as soon as `a[i] > rest`, because all further numbers are larger still. That is pruning at no cost. It relies on positive numbers. With a 0 in the input the version with reuse would never end, so check the constraints. The depth is at most target / smallest number.'],
      c: ['key', '`i` = again allowed, `i + 1` = each element once, `0` = order matters.'], on: ['choose', 'explore'], o: { mem: { l: 'TARGET 7 FROM 2 3 6 7', c: ['2 2 2 → rest 1 ✗ break', '2 2 3 ✓', '2 3 → rest 2 ✗', '3 3 → rest 1 ✗', '7 ✓'], hl: [1, 4] } }, note: 'for (int i = start; i < a.length && a[i] <= rest; i++) { path.add(a[i]); go(i, rest - a[i]); path.removeLast(); }', m: ['4', '≤ 3', '2 results'] },
    { tag: 'PROBLEM', n: 'Duplicates', h: 'Equal elements: sort, then skip on the same level',
      p: ['With `[1, 1, 2]` the simple version returns `[1, 2]` twice, once with each 1. Putting everything into a `HashSet<List<Integer>>` gives the right result but does all the work twice first. Better: sort, and inside the loop skip a value that was **already tried at this level**: `if (i > start && a[i] == a[i - 1]) continue;`.',
        'The condition `i > start` is the point. Within one loop, that is, for the same position in the solution, the same value must not be tried twice. Deeper down, the second 1 may follow the first: `[1, 1]` is a legitimate subset. With `i > 0` instead of `i > start` you would lose exactly these solutions. Draw the first two levels of the tree if you are unsure.'],
      c: ['warn', '`i > start`, not `i > 0`: skip siblings, not children.'], bad: ['choose'], on: ['undo'], o: { mem: { l: 'SUBSETS OF 1 1 2', c: ['level 0: 1', 'level 0: second 1 → skip', 'below 1: second 1 → allowed', '[] [1] [1,1] [1,1,2] [1,2] [2]'], hl: [1, 2] } }, note: 'Arrays.sort(a); … if (i > start && a[i] == a[i - 1]) continue;', m: ['3', '3', '6 not 8'] },
    { tag: 'CASE', n: 'Permutations', h: 'Permutations: every position may take any unused element',
      p: ['Now the order counts, so the loop starts at 0 each time, and a `boolean[] used` says who is already in the path. A solution is complete at length n. There are n! of them: 5 040 for n = 7, 3.6 million for n = 10, and 479 million for n = 12, where it stops being practical. LeetCode limits of n ≤ 8 are the signal.',
        'With duplicates, sort again and skip with `if (i > 0 && a[i] == a[i - 1] && !used[i - 1]) continue;`. That means: among equal elements the first must always be used before the second. The version that swaps elements in the array needs no `used`, but it does not deliver the results in sorted order. Next Permutation, on your list, is something else: an O(n) step on the array without recursion.'],
      c: ['key', 'Order matters → loop from 0 with `used`. Order does not matter → loop from `start`.'], on: ['choose', 'undo'], o: { mem: { l: 'PERMUTATIONS OF 1 2 3', c: ['1 2 3', '1 3 2', '2 1 3', '2 3 1', '3 1 2', '3 2 1'], hl: [] } }, note: 'for (int i = 0; i < n; i++) { if (used[i]) continue; used[i] = true; path.add(a[i]); go(); path.removeLast(); used[i] = false; }', m: ['3', '3', '6 = 3!'] },
    { tag: 'CASE', n: 'Letters, brackets', h: 'Different options at every level',
      p: ['Letter Combinations of a Phone Number: the level is the digit, the options are its letters. For “23” these are 3 · 3 = 9 results, in general up to 4ⁿ. There is no `start` and no `used`, since each level has its own options. The state is a `StringBuilder`, and undoing is `sb.setLength(len)`: that is robust, even if several characters were appended.',
        'Generate Parentheses shows how rules replace checking. Instead of building all 2²ⁿ strings and testing them, only permit legal steps: an opening bracket while `open < n`, a closing one while `close < open`. Then every leaf is a solution, and nothing is thrown away. For n = 3 there are 5 results, the Catalan number, instead of 64 candidates.'],
      c: ['tip', 'The best pruning is a rule that never permits an invalid step.'], on: ['choose', 'explore'], o: { mem: { l: 'n = 3', c: ['((()))', '(()())', '(())()', '()(())', '()()()'], hl: [] } }, note: 'if (open < n) go(s + "(", open + 1, close); if (close < open) go(s + ")", open, close + 1);', m: ['2', '6', '5 of 64'] },
    { tag: 'CASE', n: 'Strings', h: 'Palindrome Partitioning: choose the next cut',
      p: ['Split `aab` so that each part is a palindrome. The choice at each level is the end of the next part: from `start` try every end, and only go on if `s[start..end]` is a palindrome. When `start` reaches the end of the text, the list of parts is complete. Between n letters there are n − 1 possible cuts, so there are up to 2ⁿ⁻¹ partitions.',
        'This “where does the next piece end?” frame returns in Restore IP Addresses (at most 3 digits, no leading zero, exactly 4 parts) and in Word Break II (the piece must be a word). If the same rest is checked again and again, prepare the palindrome table in O(n²), or memorise results by `start`. That is the bridge to dynamic programming.'],
      c: ['key', 'Cutting tasks: the loop runs over the end of the next piece.'], on: ['state', 'choose'], o: { mem: { l: 'aab', c: ['a | a | b ✓', 'aa | b ✓', 'aab ✗ no palindrome'], hl: [0, 1] } }, note: 'for (int end = start + 1; end <= n; end++) if (isPalindrome(s, start, end)) { parts.add(s.substring(start, end)); go(end); parts.removeLast(); }', m: ['n − 1 cuts', 'n', '≤ 2ⁿ⁻¹'] },
    { tag: 'CASE', n: 'Board', h: 'Word Search: the board itself is the state',
      p: ['Is there a path of adjacent cells that spells the word? From every cell start a search: if the letter matches, mark the cell, for example with `#`, try the four neighbours with the next letter, and then **restore the letter**. Without the restoration, a failed attempt would destroy cells that another path needs. That is the difference to flood fill, where marked cells stay marked.',
        'The cost is up to R · C · 4 · 3^(L−1), since you never go straight back. Two cheap checks help a lot in practice: count whether the board contains all letters often enough, and search the word backwards if its last letter is rarer than the first. Return `true` at once when found, using `||` between the four calls, so that the remaining branches are not visited.'],
      c: ['warn', 'Flood fill marks for good. Backtracking has to restore the cell.'], on: ['state', 'explore', 'undo'], o: { mem: { l: 'ABCCED ON  ABCE / SFCS / ADEE', c: ['A→B→C', '→C (below)', '→E below', '→D ✓'], hl: [3] } }, note: 'char c = b[r][col]; b[r][col] = \'#\'; boolean ok = go(r + 1, …) || go(r - 1, …) || go(…) || go(…); b[r][col] = c; return ok;', m: ['4', '6', '4 · 3^(L−1)'] },
    { tag: 'CASE', n: 'N-Queens', h: 'N-Queens: check in O(1) instead of searching the board',
      p: ['Place n queens so that none attacks another. One queen per row is obvious, so the level is the row and the options are the columns. The point is checking quickly: a column is taken, a diagonal is recognised by `row - col`, the other one by `row + col`. Three `boolean` arrays, or three ints as bit sets, answer the check in a single step.',
        'For n = 8 there are 8⁸ = 16.7 million ways to put one queen in each row, 40 320 with different columns, and pruning visits only about 2 000 partial boards to find the 92 solutions. Sudoku works in the same way: rows, columns and boxes as bit masks, and always choose the empty cell with the **fewest** candidates next. That order changes the runtime more than any micro-optimisation.'],
      c: ['key', '`row - col` and `row + col` are constant along the diagonals.'], on: ['choose', 'undo'], o: { mem: { l: 'PARTIAL SOLUTIONS FOR n = 8', c: ['8⁸ = 16 777 216', '8! = 40 320', 'visited: 2 057', 'solutions: 92'], hl: [2, 3] } }, note: 'if (col[c] || d1[r - c + n] || d2[r + c]) continue;', m: ['8', '8', '92'] },
    { tag: 'THEORY', n: 'Pruning', h: 'Estimate the tree, then cut it',
      p: ['Rule of thumb for the cost: number of leaves · work per leaf, or branching^depth. Subsets O(n · 2ⁿ), permutations O(n · n!), k of n O(k · C(n, k)). Read the limits backwards: n ≤ 20 suggests 2ⁿ, n ≤ 10 suggests n!. If n is 1000, it is not a backtracking task, but dynamic programming or greedy.',
        'Pruning has four sources. **Rules**: only take legal steps. **Bounds**: even the best rest cannot reach the target any more, for example when fewer than k elements are left. **Order**: sort, and try the option with the fewest possibilities first. **Symmetry**: equal elements or mirrored boards only once. The worst case usually stays exponential, but the real runtime can shrink by a factor of a thousand.'],
      table: [['Task', 'Leaves', 'Feasible up to'], ['Subsets', '2ⁿ', 'n ≈ 20–25'], ['Permutations', 'n!', 'n ≈ 10–11'], ['k of n', 'C(n, k)', 'depends on k'], ['Partitions of a text', '2ⁿ⁻¹', 'n ≈ 20'], ['Grid path', '4 · 3^(L−1)', 'L ≈ 15']],
      c: ['tip', 'State the size of the tree before you write code: the interviewer waits for it.'], on: ['choose'], note: 'for (int i = start; i <= n - (k - path.size()); i++)    // enough elements left?', m: ['b', 'd', 'bᵈ'] },
    { tag: 'BRIDGE', n: 'To DP', h: 'All solutions or just the number?',
      p: ['If **all** solutions are wanted, backtracking is unavoidable, since the output itself is that large. If only the number, the best value or yes/no is asked, look at the state: do you arrive at the same (position, rest) in different ways, and does the future depend only on that? Then store the result per state. The exponential tree collapses to the number of different states.',
        'Example: how many ways are there to reach 100 with coins 1, 2, 5? Backtracking lists each one. With memoisation on (coin index, rest) there are 3 · 101 states. The path so far must not influence the result; if it does, as with Word Search and its visited cells, memoisation does not work. This is where the next lesson begins.'],
      c: ['key', 'List all: backtracking. Count or optimise with repeated states: dynamic programming.'], on: ['state', 'explore'], o: { mem: { l: 'COIN SUM 100 WITH 1, 2, 5', c: ['541 combinations', '303 states with memory', 'same number'], hl: [1] } }, note: 'long ways(int i, int rest) { … memo[i][rest] … }', m: ['3', '≤ 100', '303 states'] },
    { tag: 'INTERVIEW', n: 'Problem set', h: 'The problem list for backtracking',
      p: ['Fill the four gaps aloud (state, complete, options, invalid), then write the template. Check at the end: is there a copy when storing, is there an undo for every choice, does the loop begin at the right place? Test with the empty input, one element, and equal elements. ★ marks your revision list.',
        'If the results are right but too many, `start` or the skipping of duplicates is missing. If they are empty lists, the copy is missing. If solutions are missing, then `i > 0` stands where `i > start` belongs, or the undo comes after a `return`.'],
      table: [['Problem', 'Options and special feature'], ['78 Subsets ★, 90 Subsets II', '`start`; skip equal siblings'], ['77 Combinations', 'bound: enough left?'], ['39 / 40 Combination Sum', '`i` or `i + 1`; `break` after sorting'], ['46 / 47 Permutations', '`used`; duplicates'], ['17 Letter Combinations ★', 'letters of the digit'], ['22 Generate Parentheses', 'only legal steps'], ['131 Palindrome Partitioning', 'end of the next piece'], ['93 Restore IP Addresses', 'four pieces, at most 3 digits'], ['79 Word Search', 'restore the cell'], ['51 N-Queens, 37 Sudoku', 'O(1) check with sets'], ['31 Next Permutation ★', 'no backtracking: pivot, swap, reverse']],
      c: ['tip', 'Wrong output tells you which gap is wrong: too many, empty, or missing.'], on: ['choose', 'undo'], note: 'state?  complete?  options?  invalid?', m: ['–', '–', '15 problems'] },
    { tag: 'RECAP', n: 'Rules', h: 'Backtracking on one page',
      p: ['One method, one loop: choose, explore, undo. The start index decides whether order matters, the argument of the recursive call decides whether elements can be reused, and sorting with skipping removes duplicates.',
        'Before coding, name the size of the tree. Afterwards ask whether all solutions are needed; if not, there is often a dynamic program behind it.'],
      table: [['Situation', 'In the template'], ['Selection (order irrelevant)', 'loop from `start`, call with `i + 1`'], ['Reuse allowed', 'call with `i`'], ['Order matters', 'loop from 0, `used[]`'], ['Equal elements', 'sort, `i > start && a[i] == a[i - 1]` → continue'], ['Store a result', '`new ArrayList<>(path)`'], ['Board', 'mark, four calls, restore'], ['Only a number or best value', 'memoise the state']],
      c: ['key', 'After the recursive call everything must be as it was before.'], on: ['state', 'choose', 'explore', 'undo'], note: 'if (complete) { store copy; return; } for (option) { if (invalid) continue; choose; go; undo; }', m: ['b', 'd', 'bᵈ'] },
  ],
  code: { title: 'JAVA', name: 'Template.java', note: 'Subsets, duplicates, combination sum and permutations from the same template.', src: `import java.util.*;

public class Template {
    static List<List<Integer>> subsets(int[] a) {
        int[] s = a.clone();
        Arrays.sort(s);
        List<List<Integer>> out = new ArrayList<>();
        subsets(s, 0, new ArrayList<>(), out);
        return out;
    }
    private static void subsets(int[] a, int start, List<Integer> path, List<List<Integer>> out) {
        out.add(new ArrayList<>(path));                          // a copy
        for (int i = start; i < a.length; i++) {
            if (i > start && a[i] == a[i - 1]) continue;         // equal sibling
            path.add(a[i]);
            subsets(a, i + 1, path, out);
            path.remove(path.size() - 1);
        }
    }
    static void sums(int[] a, int start, int rest, List<Integer> path, List<List<Integer>> out) {
        if (rest == 0) { out.add(new ArrayList<>(path)); return; }
        for (int i = start; i < a.length && a[i] <= rest; i++) { // a is sorted: stop early
            path.add(a[i]);
            sums(a, i, rest - a[i], path, out);                  // i, not i + 1: may be used again
            path.remove(path.size() - 1);
        }
    }
    static void permutations(int[] a, boolean[] used, List<Integer> path, List<List<Integer>> out) {
        if (path.size() == a.length) { out.add(new ArrayList<>(path)); return; }
        for (int i = 0; i < a.length; i++) {
            if (used[i] || i > 0 && a[i] == a[i - 1] && !used[i - 1]) continue;
            used[i] = true;
            path.add(a[i]);
            permutations(a, used, path, out);
            path.remove(path.size() - 1);
            used[i] = false;
        }
    }
    public static void main(String[] args) {
        System.out.println(subsets(new int[]{1, 2, 3}));
        System.out.println(subsets(new int[]{1, 2, 1}));
        List<List<Integer>> sums = new ArrayList<>(), perms = new ArrayList<>(), dup = new ArrayList<>();
        sums(new int[]{2, 3, 6, 7}, 0, 7, new ArrayList<>(), sums);
        System.out.println(sums);
        permutations(new int[]{1, 2, 3}, new boolean[3], new ArrayList<>(), perms);
        System.out.println(perms);
        permutations(new int[]{1, 1, 2}, new boolean[3], new ArrayList<>(), dup);
        System.out.println(dup);
    }
}
`, out: `[[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]]
[[], [1], [1, 1], [1, 1, 2], [1, 2], [2]]
[[2, 2, 3], [7]]
[[1, 2, 3], [1, 3, 2], [2, 1, 3], [2, 3, 1], [3, 1, 2], [3, 2, 1]]
[[1, 1, 2], [1, 2, 1], [2, 1, 1]]` },
  codes: [{ title: 'JAVA', name: 'Strings.java', note: 'Letter combinations, parentheses, palindrome partitioning, IP addresses.', src: `import java.util.*;

public class Strings {
    static final String[] KEYS = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};

    static void letters(String digits, StringBuilder sb, List<String> out) {
        if (sb.length() == digits.length()) { if (!digits.isEmpty()) out.add(sb.toString()); return; }
        for (char c : KEYS[digits.charAt(sb.length()) - '0'].toCharArray()) {
            sb.append(c);
            letters(digits, sb, out);
            sb.setLength(sb.length() - 1);
        }
    }
    static void brackets(int n, int open, int close, StringBuilder sb, List<String> out) {
        if (close == n) { out.add(sb.toString()); return; }
        if (open < n) { sb.append('('); brackets(n, open + 1, close, sb, out); sb.setLength(sb.length() - 1); }
        if (close < open) { sb.append(')'); brackets(n, open, close + 1, sb, out); sb.setLength(sb.length() - 1); }
    }
    static void palindromes(String s, int start, List<String> parts, List<String> out) {
        if (start == s.length()) { out.add(String.join("|", parts)); return; }
        for (int end = start + 1; end <= s.length(); end++) {
            String piece = s.substring(start, end);
            if (!new StringBuilder(piece).reverse().toString().equals(piece)) continue;
            parts.add(piece);
            palindromes(s, end, parts, out);
            parts.remove(parts.size() - 1);
        }
    }
    static void addresses(String s, int start, List<String> parts, List<String> out) {
        if (parts.size() == 4) { if (start == s.length()) out.add(String.join(".", parts)); return; }
        for (int len = 1; len <= 3 && start + len <= s.length(); len++) {
            String piece = s.substring(start, start + len);
            if (len > 1 && piece.charAt(0) == '0' || Integer.parseInt(piece) > 255) break;
            parts.add(piece);
            addresses(s, start + len, parts, out);
            parts.remove(parts.size() - 1);
        }
    }
    public static void main(String[] args) {
        List<String> a = new ArrayList<>(), b = new ArrayList<>(), c = new ArrayList<>(), d = new ArrayList<>();
        letters("23", new StringBuilder(), a);
        brackets(3, 0, 0, new StringBuilder(), b);
        palindromes("aab", 0, new ArrayList<>(), c);
        addresses("101023", 0, new ArrayList<>(), d);
        System.out.println(a);
        System.out.println(b);
        System.out.println(c);
        System.out.println(d);
    }
}
`, out: `[ad, ae, af, bd, be, bf, cd, ce, cf]
[((())), (()()), (())(), ()(()), ()()()]
[a|a|b, aa|b]
[1.0.10.23, 1.0.102.3, 10.1.0.23, 10.10.2.3, 101.0.2.3]` },
  { title: 'JAVA', name: 'Boards.java', noviz: true, note: 'N-Queens with bit sets, the size of the search tree, and Word Search.', src: `import java.util.*;

public class Boards {
    static int visited, solutions;
    static String first;

    static void queens(int n, int row, int cols, int d1, int d2, int[] at) {
        visited++;
        if (row == n) {
            solutions++;
            if (first == null) first = Arrays.toString(at);
            return;
        }
        for (int c = 0; c < n; c++) {
            int col = 1 << c, a = 1 << (row - c + n), b = 1 << (row + c);
            if ((cols & col) != 0 || (d1 & a) != 0 || (d2 & b) != 0) continue;
            at[row] = c;                                         // overwritten later: no undo needed
            queens(n, row + 1, cols | col, d1 | a, d2 | b, at);  // new values: the caller's sets stay unchanged
        }
    }
    static boolean exists(char[][] b, String w) {
        for (int r = 0; r < b.length; r++) for (int c = 0; c < b[0].length; c++) if (go(b, r, c, w, 0)) return true;
        return false;
    }
    static boolean go(char[][] b, int r, int c, String w, int i) {
        if (i == w.length()) return true;
        if (r < 0 || c < 0 || r == b.length || c == b[0].length || b[r][c] != w.charAt(i)) return false;
        char keep = b[r][c];
        b[r][c] = '#';
        boolean found = go(b, r + 1, c, w, i + 1) || go(b, r - 1, c, w, i + 1) || go(b, r, c + 1, w, i + 1) || go(b, r, c - 1, w, i + 1);
        b[r][c] = keep;                                          // restore, also after success
        return found;
    }
    public static void main(String[] args) {
        for (int n : new int[]{4, 6, 8}) {
            visited = solutions = 0;
            first = null;
            queens(n, 0, 0, 0, 0, new int[n]);
            System.out.println("n = " + n + ": " + solutions + " solutions, " + visited + " partial boards, first " + first);
        }
        char[][] board = {"ABCE".toCharArray(), "SFCS".toCharArray(), "ADEE".toCharArray()};
        System.out.println(exists(board, "ABCCED") + " " + exists(board, "SEE") + " " + exists(board, "ABCB") + " " + new String(board[0]));
    }
}
`, out: `n = 4: 2 solutions, 17 partial boards, first [1, 3, 0, 2]
n = 6: 4 solutions, 153 partial boards, first [1, 3, 5, 0, 2, 4]
n = 8: 92 solutions, 2057 partial boards, first [0, 4, 7, 5, 2, 6, 1, 3]
true true false ABCE` }],
  quiz: [['`result.add(path)` without a copy. What does the result contain at the end?', ['The right lists', 'The same empty list many times', 'An exception'], 1, 'All entries refer to one list, which is emptied by the undo steps.'], ['Order does not matter, each element once. Which recursive call?', ['`go(i + 1)`', '`go(0)`', '`go(i)`'], 0, 'Only elements to the right remain available.'], ['Why `i > start` when skipping equal elements?', ['To skip equal siblings, but allow equal children', 'To save a comparison', 'Because the array starts at 1'], 0, 'With i > 0 a solution such as [1, 1] would be lost.']],
  cheat: ['Template: complete → store a copy; loop: invalid → continue, choose, go, undo.', 'Selection: loop from `start`, `go(i + 1)`; reuse: `go(i)`; order: loop from 0 + `used`.', 'Duplicates: sort, `if (i > start && a[i] == a[i - 1]) continue;`', '`StringBuilder`: undo with `setLength(len)`.', 'Board: mark, four calls with `||`, restore.', 'N-Queens: sets for `col`, `row - col`, `row + col`.', 'Size: subsets 2ⁿ, permutations n!, combinations C(n, k).', 'Only count or optimum with repeated states → memoise.'],
}),
'dynamic-programming': lesson({
  min: 38,
  learn: ['Recognise the two properties that make dynamic programming possible', 'Go from recursion to memo to table to two variables', 'Define a state in one sentence and derive the transition', 'Solve the 1-D classics: stairs, robber, coins, longest increasing subsequence', 'Solve grid, LCS, edit distance and knapsack in two dimensions', 'Choose the loop order that matches “once” or “any number of times”'],
  met: ['States', 'Work each', 'Total'],
  boxes: [['state', 'State', 'key', 'what does dp[i] mean?'], ['trans', 'Transition', 'route', 'from smaller states'], ['base', 'Base case', 'flag', 'known at once'], ['order', 'Order', 'layers', 'inputs first']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'HOUSE ROBBER  2 7 9 3 1', c: ['dp: 2', '7', '11', '11', '12'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“How many ways, the largest, the fewest, is it possible?”',
      p: ['These four kinds of question on sequences, amounts or grids are the signal. Trying everything is exponential, and a greedy choice is wrong, because a decision now influences what is possible later. **Dynamic programming** (DP) computes each subproblem once, stores the result, and builds the larger answers from the smaller ones.',
        'It has the reputation of being the hardest interview topic. The reason is that people try to see the finished table at once. Go in a fixed order instead: write the recursion, notice the repeated calls, add a memo, and only then turn it into a table if needed. The first step is ordinary thinking, and the others are mechanical.'],
      c: ['key', 'DP = recursion that remembers its answers.'], on: ['state'], note: 'count ways · maximum/minimum · possible yes/no  →  think DP', m: ['?', '?', '?'] },
    { tag: 'THEORY', n: 'Two properties', h: 'When does it work?',
      p: ['**Overlapping subproblems**: the same smaller question appears repeatedly. `fib(30)` needs 2.7 million calls, although there are only 31 different questions. If the subproblems do not repeat, as in merge sort, there is nothing to store. **Optimal substructure**: the best solution consists of best solutions of the parts. If the best route to C runs through B, then its first part is a best route to B.',
        'The second property can fail. For the *longest* simple path in a graph the parts influence each other through the visited nodes. A quick test: does the rest of the task depend **only** on the state and not on how you got there? If the history matters, put it into the state (as a mask or a counter) or DP is not possible.'],
      c: ['key', 'Same questions again, and the future depends only on the state.'], on: ['state', 'trans'], o: { mem: { l: 'CALLS OF fib(n) WITHOUT A MEMO', c: ['fib(10): 177', 'fib(20): 21 891', 'fib(30): 2 692 537', 'different: n + 1'], hl: [2, 3] } }, note: 'cost = number of different states · work per state', m: ['n + 1', 'O(1)', 'O(n)'] },
    { tag: 'CONCEPT', n: 'Four stages', h: 'Climbing Stairs in four versions',
      p: ['You take 1 or 2 steps at a time. How many ways are there to step n? The last step came from n − 1 or n − 2, so `f(n) = f(n - 1) + f(n - 2)`. As a plain recursion this is exponential. With a `long[] memo` it becomes O(n): look it up first, compute otherwise, store. That is **top-down**.',
        '**Bottom-up** turns the direction around: fill `dp[0], dp[1], …` in a loop, so that all inputs are ready when they are needed. No recursion, no risk of a stack overflow. And since each value only needs the two before it, two variables are sufficient: O(1) memory. In an interview you may stop at the second stage and offer the others as improvements.'],
      c: ['tip', 'Recursion → memo → table → fewer variables. Explain each step, and you cannot get lost.'], on: ['state', 'trans', 'base', 'order'], o: { mem: { l: 'WAYS TO STEP n', c: ['0: 1', '1: 1', '2: 2', '3: 3', '4: 5', '5: 8'], hl: [3, 4, 5] } }, note: 'int a = 1, b = 1; for (int i = 2; i <= n; i++) { int c = a + b; a = b; b = c; } return b;', m: ['n', 'O(1)', 'O(n), O(1) memory'] },
    { tag: 'CONCEPT', n: 'The sentence', h: 'House Robber: define the state in one sentence',
      p: ['You may not rob two neighbouring houses. First the sentence: “`dp[i]` is the most I can take from the first i houses.” Then the last decision: I either leave house i, and it stays at `dp[i - 1]`, or I take it, and then only `dp[i - 2]` is added. The maximum of the two is the transition. For 2 7 9 3 1 this gives 2, 7, 11, 11, 12.',
        'Most errors come from a vague sentence. “dp[i] = best *up to* i” and “dp[i] = best that *ends at* i” are different states with different transitions, and with the second one the answer is not the last cell but the maximum of all. Write the sentence as a comment above the array. For houses in a circle solve two cases: without the first, and without the last house.'],
      c: ['key', 'First the sentence, then the last decision, then the formula.'], on: ['state', 'trans'], o: { mem: { hl: [2, 4] } }, note: 'dp[i] = Math.max(dp[i - 1], dp[i - 2] + a[i])', m: ['5', 'O(1)', '12'] },
    { tag: 'CASE', n: 'Coin Change', h: 'Fewest coins: try every last coin',
      p: ['“`dp[x]` is the smallest number of coins for amount x.” The last coin was one of the coins c, before that the amount was x − c, so `dp[x] = 1 + min(dp[x - c])` over all coins. `dp[0] = 0`. Impossible amounts need a marker: fill with `amount + 1`, which is larger than any real answer and, unlike `Integer.MAX_VALUE`, does not overflow with + 1.',
        'Why not simply take the largest coin first? With coins 1, 3, 4 and amount 6 the greedy way gives 4 + 1 + 1, three coins, and 3 + 3 needs only two. For euro or rupee denominations greedy happens to work. The cost is O(amount · coins). That is **pseudo-polynomial**: it depends on the value of the number rather than on the length of the input, and an amount of 10⁹ is out of reach.'],
      c: ['warn', '`Integer.MAX_VALUE + 1` is negative and wins every minimum. Use `amount + 1`.'], on: ['trans', 'base'], o: { mem: { l: 'COINS 1 3 4, dp[0 … 6]', c: ['0', '1', '2', '1', '1', '2', '2'], hl: [6] } }, note: 'for (int x = 1; x <= amount; x++) for (int c : coins) if (c <= x) dp[x] = Math.min(dp[x], dp[x - c] + 1);', m: ['7', '3 coins', 'O(amount · k)'] },
    { tag: 'CASE', n: 'LIS', h: 'Longest Increasing Subsequence: “ends at i”',
      p: ['Here the state must say what the last element is, otherwise you do not know whether the next one fits. “`dp[i]` is the length of the longest increasing subsequence that **ends** at i.” It is 1 plus the best `dp[j]` of all j < i with `a[j] < a[i]`. The result is the maximum over all i. That is O(n²) and good enough up to a few thousand.',
        'The O(n log n) version keeps `tails[k]`, the smallest possible last value of a subsequence with length k + 1. For each x find by binary search the first tail ≥ x and replace it; if there is none, append x, and the length has grown. `tails` is always sorted, but it is **not** itself the subsequence, only its length is right. For “not decreasing” search for the first tail > x.'],
      c: ['warn', '`tails` has the right length, but usually it is not a real subsequence.'], on: ['state', 'trans'], o: { mem: { l: 'tails FOR 10 9 2 5 3 7 101 18', c: ['[10]', '[9]', '[2]', '[2, 5]', '[2, 3]', '[2, 3, 7]', '[2, 3, 7, 101]', '[2, 3, 7, 18]'], hl: [7] } }, note: 'int i = Arrays.binarySearch(tails, 0, len, x); if (i < 0) i = -i - 1; tails[i] = x; if (i == len) len++;', m: ['8', 'log n', 'length 4'] },
    { tag: 'CASE', n: 'Word Break', h: 'Yes/no and Kadane: small states, same method',
      p: ['Word Break: “`ok[i]`: the first i letters can be cut into words.” True if there is a j < i with `ok[j]` and the piece from j to i in the dictionary. The base case is `ok[0] = true`, the empty text. Decode Ways counts instead of deciding: one digit is valid from 1 to 9, two from 10 to 26, and `dp[i]` adds up what is possible. A `0` that stands alone makes everything 0.',
        'Kadane’s algorithm for Maximum Subarray is also DP: “the best sum that **ends** at i” is `max(a[i], best + a[i])`. Since only the previous value is needed, no array remains, and that is why it does not look like DP. For Maximum Product Subarray keep the smallest value as well, since a negative factor turns the smallest into the largest.'],
      c: ['key', 'Count: add. Decide: or. Optimise: min/max. The structure is the same.'], on: ['state', 'trans', 'base'], o: { mem: { l: 'DECODE WAYS “226”', c: ['dp[0] = 1', '2 → 1', '22 → 2', '226 → 3'], hl: [3] } }, note: 'BZ · VF · BBF   →   3 ways', m: ['4', 'O(1)', '3'] },
    { tag: 'CONCEPT', n: 'Grids', h: 'Two dimensions: paths through a grid',
      p: ['Unique Paths: from top left to bottom right, only right or down. “`dp[r][c]` is the number of ways to this cell”, thus the sum of the cell above and the cell to the left. With obstacles the cell becomes 0; with costs (Minimum Path Sum) you take the minimum plus the own cost. The borders are the base case and need care.',
        'Every row only needs the row above. So a single `int[] dp` of width C suffices: `dp[c] += dp[c - 1]`. Before the assignment `dp[c]` still contains the value from above, and `dp[c - 1]` already the new one from the left. This **row trick** reduces the memory from O(R · C) to O(C). Reconstructing the path is then no longer possible, so ask before you optimise.'],
      c: ['tip', 'Extra row and column of base values avoid special cases at the border.'], on: ['trans', 'order'], o: { mem: { l: '3 × 4 GRID, ONE ROW', c: ['row 0: 1 1 1 1', 'row 1: 1 2 3 4', 'row 2: 1 3 6 10'], hl: [2] } }, note: 'for (int r = 1; r < R; r++) for (int c = 1; c < C; c++) dp[c] += dp[c - 1];', m: ['12', 'O(1)', '10 paths'] },
    { tag: 'CASE', n: 'LCS', h: 'Two texts: longest common subsequence',
      p: ['Two sequences lead to two indices. “`dp[i][j]` is the length of the longest common subsequence of the first i letters of a and the first j letters of b.” If the last letters are equal, they belong together: `dp[i-1][j-1] + 1`. Otherwise at least one of them is not used: `max(dp[i-1][j], dp[i][j-1])`. Row 0 and column 0 are 0, because the empty text has nothing in common.',
        'To output the subsequence itself, walk back from the bottom right corner: diagonally for equal letters, otherwise towards the larger neighbour. `git diff` is based on this idea: what is not in the common subsequence was deleted or inserted. Longest Palindromic Subsequence is LCS of the text and its reverse. “Substring” instead of “subsequence” means contiguous: then a mismatch sets the cell to 0.'],
      c: ['key', 'Equal letters: diagonal + 1. Different: the better of left and top.'], on: ['state', 'trans'], o: { mem: { l: 'ROWS FOR a = abcde, b = ace', c: ['a: 1 1 1', 'b: 1 1 1', 'c: 1 2 2', 'd: 1 2 2', 'e: 1 2 3'], hl: [4] } }, note: 'dp[i][j] = a[i-1] == b[j-1] ? dp[i-1][j-1] + 1 : Math.max(dp[i-1][j], dp[i][j-1]);', m: ['m · n', 'O(1)', '3 “ace”'] },
    { tag: 'CASE', n: 'Edit distance', h: 'Insert, delete, replace: three neighbours',
      p: ['How many changes turn *horse* into *ros*? “`dp[i][j]` is the smallest number of operations from the first i letters to the first j letters.” Equal last letters cost nothing: diagonal. Otherwise 1 plus the smallest of three neighbours: diagonal = replace, above = delete from a, left = insert. Base case: from i letters to the empty text takes i deletions, thus `dp[i][0] = i`, `dp[0][j] = j`.',
        'Forgetting these base cases is the most common error, since Java fills arrays with 0. The **Levenshtein distance** is used in spell checkers, in fuzzy search (Elasticsearch’s `fuzziness`), and to compare names in data cleaning. If only a small limit k is of interest, it suffices to compute a diagonal strip of width 2k + 1.'],
      c: ['warn', 'Row 0 and column 0 are not 0 here but 0, 1, 2, 3 …'], on: ['trans', 'base'], o: { mem: { l: 'horse → ros', c: ['horse → rorse (replace)', 'rorse → rose (delete)', 'rose → ros (delete)', '= 3'], hl: [3] } }, note: 'dp[i][j] = equal ? dp[i-1][j-1] : 1 + min(dp[i-1][j-1], dp[i-1][j], dp[i][j-1]);', m: ['5 · 3', 'O(1)', '3'] },
    { tag: 'CASE', n: 'Knapsack', h: 'Take it or leave it: 0/1 knapsack',
      p: ['Each item has a weight and a value, the bag holds W. “`dp[i][w]` is the largest value using the first i items and capacity w.” Leave the item: `dp[i-1][w]`. Take it: `dp[i-1][w - weight] + value`. The larger one wins. The cost is O(n · W), again pseudo-polynomial. In general the problem is NP-complete.',
        'With one array the direction of the inner loop decides. **From right to left** each item is used at most once, because `dp[w - weight]` still holds the value without this item. **From left to right** it already contains the item, which may thus be used any number of times: that is the coin problem. Partition Equal Subset Sum is a knapsack in disguise: can a subset reach half of the sum?'],
      c: ['key', 'Capacity backwards: once. Capacity forwards: any number of times.'], on: ['trans', 'order'], o: { mem: { l: 'WEIGHTS 1 3 4 5, VALUES 1 4 5 7, W = 7', c: ['1 + 5 → 8', '3 + 4 → 9 ✓', 'forwards: 1 + 3 + 3 → 9', 'greedy by value: 5 + 1 → 8'], hl: [1] } }, note: 'for (int i = 0; i < n; i++) for (int w = W; w >= weight[i]; w--) dp[w] = Math.max(dp[w], dp[w - weight[i]] + value[i]);', m: ['n · W', 'O(1)', 'O(n · W)'] },
    { tag: 'PROBLEM', n: 'Loop order', h: 'Combinations or permutations? The outer loop decides',
      p: ['Coin Change II asks for the number of **combinations** for an amount: 1 + 2 and 2 + 1 are the same. Put the coins outside and the amounts inside. Then all uses of coin 1 come before those of coin 2, and each combination is counted in just one order. With the amounts outside you count **ordered** sequences, which is what Combination Sum IV and Climbing Stairs want.',
        'For amount 3 with coins 1 and 2 this gives 2 or 3. The code differs only in the exchange of two lines, compiles in both cases and looks reasonable, so this error is hard to find in an interview. Say which one is meant and check it with this tiny example. For minimum and yes/no questions the order of the loops does not matter.'],
      c: ['warn', 'Items outside = combinations. Amounts outside = ordered sequences.'], bad: ['order'], o: { mem: { l: 'AMOUNT 3, COINS 1 AND 2', c: ['coins outside: 1+1+1, 1+2 → 2', 'amounts outside: 1+1+1, 1+2, 2+1 → 3'], hl: [0] } }, note: 'for (int c : coins) for (int x = c; x <= amount; x++) dp[x] += dp[x - c];     // combinations', m: ['4', '2', '2 or 3'] },
    { tag: 'TRADE-OFF', n: 'Memo or table', h: 'Top-down or bottom-up?',
      p: ['The memo version follows the thought directly, computes only the states that are really needed, and is easier when the order is unclear, as with intervals or masks. Its price: recursion depth and call overhead. With n = 100 000 it leads to a `StackOverflowError`. A `HashMap<String, Integer>` as memo is another trap: building keys costs more than the computation. Use `int[][]` filled with −1.',
        'The table version is faster, has no depth limit, and permits saving memory with the row trick. It demands that you know the order. For intervals (`dp[l][r]`, such as Longest Palindromic Substring) go by increasing length or let l run backwards. In an interview: memo first, since it is more reliable, and then the table if there is time or if the follow-up asks for memory.'],
      table: [['', 'Memo (top-down)', 'Table (bottom-up)'], ['Order', 'automatic', 'you must know it'], ['Computes', 'only needed states', 'all states'], ['Risk', 'StackOverflowError', 'wrong loop order'], ['Memory', 'all states', 'often only one row'], ['Good for', 'complex states', 'large n, speed']],
      c: ['tip', '−1 as “not computed yet”: 0 can be a valid result.'], on: ['order'], note: 'if (memo[i][j] != -1) return memo[i][j];', m: ['S', 'T', 'S · T'] },
    { tag: 'INTERVIEW', n: 'Problem set', h: 'The problem list for dynamic programming',
      p: ['Say five things in this order: state (one sentence), transition (the last decision), base case, order, answer (last cell or maximum?). Then name the cost: states times work. ★ marks your revision list; your roadmap recommends the 1-D and 2-D tasks and leaving out the hard ones at the beginning.',
        'If you do not find the state, ask: which information would I need if someone else continued here? Position, remaining amount, last element, “do I own a share?”: these four cover most tasks. Check small examples by hand, because a DP that is off by one gives plausible numbers.'],
      table: [['Problem', 'State'], ['70 Stairs, 746 Min Cost', 'step i'], ['198 House Robber ★, 213 II', 'first i houses; circle = two runs'], ['322 Coin Change ★, 518 II', 'amount x'], ['300 LIS ★', 'ends at i, or tails'], ['139 Word Break ★, 91 Decode Ways', 'first i letters'], ['53 Maximum Subarray ★, 152 Product', 'ends at i'], ['5 Longest Palindromic Substring ★', 'interval, or expand from the centre'], ['62 / 63 Unique Paths, 64 Min Sum', 'cell'], ['1143 LCS, 72 Edit Distance ★', 'prefixes i, j'], ['416 Partition, 494 Target Sum', 'reachable sum'], ['309 / 714 Stocks', 'day, own a share or not'], ['312 Burst Balloons', 'interval, last balloon']],
      c: ['key', 'State, transition, base, order, answer: say all five before coding.'], on: ['state', 'trans', 'base', 'order'], note: '// dp[i] = … (one complete sentence)', m: ['–', '–', '18 problems'] },
    { tag: 'RECAP', n: 'Rules', h: 'Dynamic programming on one page',
      p: ['Start with the recursion, find the state, remember the results. A table and saving memory are later stages of the same thought and not a separate art.',
        'The cost is always the number of states times the work per state. That lets you judge a solution before writing it: 10⁴ states with 10⁴ steps each are the limit of what runs in about a second.'],
      table: [['Pattern', 'Transition'], ['Take or leave', '`max(dp[i-1], dp[i-2] + a[i])`'], ['Last coin', '`min(dp[x - c]) + 1`'], ['Ends at i', '`max over j < i`; answer = maximum'], ['Grid', 'top and left'], ['Two texts', 'diagonal, top, left'], ['Knapsack once', 'capacity backwards'], ['Knapsack repeatedly', 'capacity forwards'], ['Combinations', 'items outside']],
      c: ['key', 'One sentence for dp[i], one question: what was the last decision?'], on: ['state', 'trans', 'base', 'order'], note: 'recursion → memo → table → one row → two variables', m: ['S', 'T', 'S · T'] },
  ],
  code: { title: 'JAVA', name: 'OneDimension.java', noviz: true, note: 'Four stages of climbing stairs, robber, coins, LIS, decode ways.', src: `import java.util.*;

public class OneDimension {
    static long calls;
    static long plain(int n) { calls++; return n < 2 ? 1 : plain(n - 1) + plain(n - 2); }
    static long memo(int n, long[] m) { calls++; return n < 2 ? 1 : m[n] != 0 ? m[n] : (m[n] = memo(n - 1, m) + memo(n - 2, m)); }
    static long twoVariables(int n) {
        long a = 1, b = 1;
        for (int i = 2; i <= n; i++) { long c = a + b; a = b; b = c; }
        return b;
    }
    /** best = most from the houses so far; skip = most without the last one. */
    static int rob(int[] a) {
        int skip = 0, best = 0;
        for (int x : a) { int next = Math.max(best, skip + x); skip = best; best = next; }
        return best;
    }
    /** dp[x] = fewest coins for amount x. */
    static int fewestCoins(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, amount + 1);                       // larger than any answer, no overflow
        dp[0] = 0;
        for (int x = 1; x <= amount; x++) for (int c : coins) if (c <= x) dp[x] = Math.min(dp[x], dp[x - c] + 1);
        return dp[amount] > amount ? -1 : dp[amount];
    }
    /** tails[k] = smallest last value of an increasing subsequence of length k + 1. */
    static int lis(int[] a) {
        int[] tails = new int[a.length];
        int len = 0;
        for (int x : a) {
            int i = Arrays.binarySearch(tails, 0, len, x);
            if (i < 0) i = -i - 1;
            tails[i] = x;
            if (i == len) len++;
        }
        return len;
    }
    /** dp[i] = number of ways to read the first i digits as letters. */
    static int decode(String s) {
        int[] dp = new int[s.length() + 1];
        dp[0] = 1;
        for (int i = 1; i <= s.length(); i++) {
            if (s.charAt(i - 1) != '0') dp[i] += dp[i - 1];
            if (i > 1) { int two = Integer.parseInt(s.substring(i - 2, i)); if (two >= 10 && two <= 26) dp[i] += dp[i - 2]; }
        }
        return dp[s.length()];
    }
    public static void main(String[] args) {
        calls = 0; long a = plain(25); long c1 = calls;
        calls = 0; long b = memo(25, new long[26]); long c2 = calls;
        System.out.println("stairs(25) = " + a + " = " + b + " = " + twoVariables(25) + ", calls " + c1 + " and " + c2);
        System.out.println("rob " + rob(new int[]{2, 7, 9, 3, 1}) + " " + rob(new int[]{2, 1, 1, 2}) + " " + rob(new int[0]));
        System.out.println("coins " + fewestCoins(new int[]{1, 3, 4}, 6) + " " + fewestCoins(new int[]{2}, 3) + " " + fewestCoins(new int[]{1}, 0));
        System.out.println("lis " + lis(new int[]{10, 9, 2, 5, 3, 7, 101, 18}) + " " + lis(new int[]{7, 7, 7}));
        System.out.println("decode " + decode("226") + " " + decode("06") + " " + decode("10"));
    }
}
`, out: `stairs(25) = 121393 = 121393 = 121393, calls 242785 and 49
rob 12 4 0
coins 2 -1 0
lis 4 1
decode 3 0 1` },
  codes: [{ title: 'JAVA', name: 'TwoDimensions.java', noviz: true, note: 'Paths with one row, LCS with reconstruction, edit distance.', src: `import java.util.*;

public class TwoDimensions {
    static int paths(int rows, int cols) {
        int[] dp = new int[cols];
        Arrays.fill(dp, 1);
        for (int r = 1; r < rows; r++) for (int c = 1; c < cols; c++) dp[c] += dp[c - 1];   // above + left
        return dp[cols - 1];
    }
    static String lcs(String a, String b) {
        int[][] dp = new int[a.length() + 1][b.length() + 1];
        for (int i = 1; i <= a.length(); i++) for (int j = 1; j <= b.length(); j++)
            dp[i][j] = a.charAt(i - 1) == b.charAt(j - 1) ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
        StringBuilder sb = new StringBuilder();
        for (int i = a.length(), j = b.length(); i > 0 && j > 0; ) {
            if (a.charAt(i - 1) == b.charAt(j - 1)) { sb.append(a.charAt(i - 1)); i--; j--; }
            else if (dp[i - 1][j] >= dp[i][j - 1]) i--;
            else j--;
        }
        return sb.reverse().toString();
    }
    static int edit(String a, String b) {
        int[] prev = new int[b.length() + 1];
        for (int j = 0; j <= b.length(); j++) prev[j] = j;                  // empty -> j letters: j insertions
        for (int i = 1; i <= a.length(); i++) {
            int[] cur = new int[b.length() + 1];
            cur[0] = i;                                                     // i letters -> empty: i deletions
            for (int j = 1; j <= b.length(); j++)
                cur[j] = a.charAt(i - 1) == b.charAt(j - 1) ? prev[j - 1]
                        : 1 + Math.min(prev[j - 1], Math.min(prev[j], cur[j - 1]));
            prev = cur;
        }
        return prev[b.length()];
    }
    public static void main(String[] args) {
        System.out.println("paths " + paths(3, 4) + " " + paths(1, 9));
        System.out.println("lcs " + lcs("abcde", "ace") + ", palindromic subsequence " + lcs("bbbab", new StringBuilder("bbbab").reverse().toString()));
        System.out.println("edit " + edit("horse", "ros") + " " + edit("", "abc") + " " + edit("intention", "execution"));
    }
}
`, out: `paths 10 1
lcs ace, palindromic subsequence bbbb
edit 3 3 5` },
  { title: 'JAVA', name: 'Knapsack.java', noviz: true, note: 'Once or repeatedly, combinations or sequences: only the loops differ.', src: `import java.util.*;

public class Knapsack {
    static int once(int[] weight, int[] value, int cap) {
        int[] dp = new int[cap + 1];
        for (int i = 0; i < weight.length; i++)
            for (int w = cap; w >= weight[i]; w--) dp[w] = Math.max(dp[w], dp[w - weight[i]] + value[i]);
        return dp[cap];
    }
    static int repeatedly(int[] weight, int[] value, int cap) {
        int[] dp = new int[cap + 1];
        for (int i = 0; i < weight.length; i++)
            for (int w = weight[i]; w <= cap; w++) dp[w] = Math.max(dp[w], dp[w - weight[i]] + value[i]);
        return dp[cap];
    }
    static int combinations(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        dp[0] = 1;
        for (int c : coins) for (int x = c; x <= amount; x++) dp[x] += dp[x - c];
        return dp[amount];
    }
    static int sequences(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        dp[0] = 1;
        for (int x = 1; x <= amount; x++) for (int c : coins) if (c <= x) dp[x] += dp[x - c];
        return dp[amount];
    }
    static boolean halves(int[] a) {
        int sum = Arrays.stream(a).sum();
        if (sum % 2 != 0) return false;
        boolean[] ok = new boolean[sum / 2 + 1];
        ok[0] = true;
        for (int x : a) for (int s = sum / 2; s >= x; s--) ok[s] |= ok[s - x];
        return ok[sum / 2];
    }
    public static void main(String[] args) {
        int[] w = {1, 3, 4, 5}, v = {1, 4, 5, 7};
        System.out.println("capacity 7: once " + once(w, v, 7) + ", repeatedly " + repeatedly(w, v, 7));
        System.out.println("capacity 10: once " + once(w, v, 10) + ", repeatedly " + repeatedly(w, v, 10));
        System.out.println("amount 3: combinations " + combinations(new int[]{1, 2}, 3) + ", sequences " + sequences(new int[]{1, 2}, 3));
        System.out.println("amount 100: combinations " + combinations(new int[]{1, 2, 5}, 100));
        System.out.println("halves " + halves(new int[]{1, 5, 11, 5}) + " " + halves(new int[]{1, 2, 3, 5}));
    }
}
`, out: `capacity 7: once 9, repeatedly 9
capacity 10: once 13, repeatedly 14
amount 3: combinations 2, sequences 3
amount 100: combinations 541
halves true false` }],
  quiz: [['Which question comes first in dynamic programming?', ['How large is the array?', 'What does dp[i] mean in one sentence?', 'Which loop is outside?'], 1, 'The transition and the base case follow from the state.'], ['0/1 knapsack with one array: why does the capacity run backwards?', ['It is faster', 'So that every item is used at most once', 'To avoid negative indices'], 1, 'dp[w − weight] then still holds the value without this item.'], ['LIS with dp[i] = “ends at i”. Where is the answer?', ['dp[n − 1]', 'The maximum of all dp[i]', 'dp[0]'], 1, 'The best subsequence can end anywhere.']],
  cheat: ['Five things: state sentence, transition, base case, order, where the answer is.', 'Cost = states · work per state.', 'Robber: `max(dp[i-1], dp[i-2] + a[i])`. Coins: fill with `amount + 1`.', 'LIS: O(n²) “ends at i”, O(n log n) with tails + binary search.', 'LCS: equal → diagonal + 1, otherwise max(top, left).', 'Edit distance: base row and column 0, 1, 2 …; 1 + min of three.', 'Knapsack: backwards = once, forwards = repeatedly.', 'Items outside = combinations, amounts outside = sequences.'],
}),
'greedy-intervals': lesson({
  min: 28,
  learn: ['Say when a locally best choice is globally right, and prove it by exchange', 'Recognise when greedy fails and dynamic programming is needed', 'Merge, insert and count overlapping intervals', 'Choose the right sort key: start, end or both', 'Count rooms with a heap, with two sorted arrays and with events', 'Solve Jump Game, Gas Station, Candy and the stock problem'],
  met: ['n', 'Sort key', 'Cost'],
  boxes: [['sort', 'Sort', 'filter', 'by start or end'], ['pick', 'Local choice', 'check', 'best right now'], ['keep', 'Small state', 'key', 'last end, reach, tank'], ['proof', 'Proof', 'scale', 'exchange argument']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'INTERVALS SORTED BY START', c: ['[1, 3]', '[2, 6]', '[8, 10]', '[9, 12]', '[15, 18]'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Take the best now and never look back',
      p: ['A greedy algorithm makes the choice that looks best at the moment and never revises it. The code is short, usually sorting plus one loop, and it is fast. The difficulty lies elsewhere: the choice must be **provably** right. “It works for the examples” is no proof, as the coins 1, 3, 4 with the amount 6 showed in the previous lesson.',
        'Interval tasks are the most frequent form in interviews, because they look like real work: merging calendar entries, counting meeting rooms, finding free time. There, everything depends on what you sort by. This lesson first covers how to recognise and justify a greedy choice, then the interval patterns, and finally the jump and distribution tasks on your list.'],
      c: ['key', 'Greedy is quick to write. The interview is about why it is right.'], on: ['pick'], note: 'sort → one pass → small state     O(n log n)', m: ['n', '?', 'O(n log n)'] },
    { tag: 'THEORY', n: 'Exchange', h: 'The exchange argument in three sentences',
      p: ['Take any optimal solution. If it does not contain my greedy choice, replace one of its elements with my choice, and show that the solution remains valid and becomes no worse. Then there is an optimal solution that begins with my choice, and the same reasoning applies to the rest. That is the whole proof for most greedy algorithms.',
        'Example: as many meetings as possible in one room. Greedy choice: the meeting that **ends first**. In any optimal plan, exchange its first meeting for mine. Mine ends no later, so nothing after it collides, and the number is the same. The shortest meeting or the one that starts first does not permit this exchange, and for both there are counterexamples.'],
      c: ['tip', '“Swap my choice into the optimum; it stays valid and is no worse.”'], on: ['pick', 'proof'], o: { mem: { l: 'COUNTEREXAMPLES', c: ['starts first: [1, 9] blocks [2, 3] [4, 5]', 'shortest: [4, 6] blocks [1, 5] [5, 9]', 'ends first: right ✓'], hl: [2] } }, note: 'optimal = {x, …}   →   {mine, …}   because end(mine) ≤ end(x)', m: ['n', 'end', 'O(n log n)'] },
    { tag: 'TRADE-OFF', n: 'Greedy or DP', h: 'How to tell the two apart',
      p: ['Look for a small counterexample for two minutes. If there is one, you need dynamic programming. The typical sign of DP: a choice that is worse now can be better later, as with weights, limited capacity or values per item. As soon as meetings have a **profit**, “ends first” is no longer right, and Weighted Job Scheduling is DP with binary search.',
        'The fractional knapsack is greedy (take the best value per kilogram, and cut the last item), the 0/1 knapsack is not. It is the indivisibility that destroys the argument. If you are unsure in an interview, say that you would begin with DP, since it is certainly right, and then check whether a greedy choice can be proved. Writing a brute force for small inputs and comparing is the practical test.'],
      table: [['Task', 'Greedy?', 'Reason'], ['Most meetings in one room', 'yes', 'ends first, exchange'], ['Meetings with profit', 'no → DP', 'a long one may pay more'], ['Fractional knapsack', 'yes', 'divisible'], ['0/1 knapsack', 'no → DP', 'gaps remain'], ['Coins 1, 5, 10', 'yes', 'special values'], ['Coins 1, 3, 4', 'no → DP', '6 = 3 + 3']],
      c: ['warn', 'Two minutes of looking for a counterexample save a wrong solution.'], on: ['proof'], note: 'weights, values or capacities involved? Then distrust greedy.', m: ['–', '–', '–'] },
    { tag: 'CASE', n: 'Merge', h: 'Merge Intervals: sort by start, compare with the last one',
      p: ['Sort by start. Then each new interval can only overlap with the **last** one in the result, since all earlier ones ended before it began. If its start is ≤ the last end, extend: `last.end = max(last.end, end)`. Otherwise add it as a new one. The `max` is important, because the new interval may lie completely inside: `[1, 10]` and `[2, 3]` give `[1, 10]`, not `[1, 3]`.',
        'Clarify what touching means: do `[1, 4]` and `[4, 5]` belong together? On LeetCode yes, thus `<=`. For a hotel booking the day of departure is free again, so `<`. And do not change the arrays of the caller: `last[1] = …` writes into the input if you put the original arrays into the result. The cost is O(n log n) for sorting, and the pass is linear.'],
      c: ['key', 'Sorted by start, only the last result interval matters.'], on: ['sort', 'keep'], o: { mem: { l: 'MERGING', c: ['[1, 3] + [2, 6] → [1, 6]', '[8, 10] + [9, 12] → [8, 12]', '[15, 18]'], hl: [0, 1] } }, note: 'if (out.isEmpty() || out.getLast()[1] < s) out.add(new int[]{s, e}); else out.getLast()[1] = Math.max(out.getLast()[1], e);', m: ['5', 'start', '3 left'] },
    { tag: 'CASE', n: 'Insert', h: 'Insert Interval: before, overlapping, after',
      p: ['If the list is already sorted and free of overlaps, you do not need to sort again: O(n). Three phases: copy everything that ends before the new one begins; merge everything that overlaps into the new one (`min` of the starts, `max` of the ends); copy the rest. Three `while` loops with the same index are clearer than one loop with many conditions.',
        'Two intervals overlap exactly if `a.start <= b.end && b.start <= a.end`. This formula is worth remembering, because the attempt to list all the cases (left, right, inside, around) regularly forgets one. In SQL it is the condition for double bookings as well. For the intersection take the maximum of the starts and the minimum of the ends; it exists if the start ≤ end.'],
      c: ['key', 'Overlap: each starts before the other one ends.'], on: ['pick', 'keep'], o: { mem: { l: 'INSERT [4, 8] INTO [1, 2] [3, 5] [6, 7] [8, 10] [12, 16]', c: ['copy [1, 2]', 'merge → [3, 10]', 'copy [12, 16]'], hl: [1] } }, note: 'boolean overlap = a[0] <= b[1] && b[0] <= a[1];   int[] cut = {max(a[0], b[0]), min(a[1], b[1])};', m: ['5', 'sorted', 'O(n)'] },
    { tag: 'CASE', n: 'Remove few', h: 'Non-overlapping Intervals: keep as many as possible',
      p: ['How many intervals must be removed so that no two overlap? Turn the question around: how many can **stay** at most? That is the room planning again, thus sort by **end**, take an interval if its start is ≥ the last end, and count. The answer is n minus this number. “Minimum Number of Arrows” is the same task: one arrow at each end bursts everything that is still open there.',
        'If you sort by start instead, it also works, but only with an additional rule: in case of an overlap keep the one with the smaller end. Both are accepted. What is wrong is to sort by start and always keep the first. So remember: **start for merging, end for selecting**.'],
      c: ['key', 'Merge: sort by start. Select: sort by end.'], on: ['sort', 'pick'], o: { mem: { l: 'SORTED BY END', c: ['[1, 2] ✓', '[2, 3] ✓', '[1, 3] ✗', '[3, 4] ✓', 'remove 1'], hl: [0, 1, 3] } }, note: 'Arrays.sort(a, Comparator.comparingInt(x -> x[1])); int end = MIN; for (int[] x : a) if (x[0] >= end) { kept++; end = x[1]; }', m: ['4', 'end', '1 removed'] },
    { tag: 'CASE', n: 'Rooms', h: 'Meeting Rooms II: how many at the same time?',
      p: ['Sort by start and keep a min-heap with the end times of the occupied rooms. If the earliest end is ≤ the new start, this room is free again: poll it. In either case add the new end. The largest size of the heap is the number of rooms. The heap answers the only question that counts: which room becomes free first?',
        'The second solution is shorter: sort all starts and all ends **separately**. Walk through the starts, and whenever the current start is before the next end, a room more is needed; otherwise advance the end pointer. The third one uses events: +1 at each start, −1 at each end, sorted by time; the running sum is the occupancy. For equal times the end must come first if touching is allowed.'],
      c: ['tip', 'The heap additionally tells you WHICH room is free. The two arrays only count.'], on: ['sort', 'keep'], o: { mem: { l: '[0, 30] [5, 10] [15, 20]', c: ['0: heap {30}', '5: heap {10, 30} → 2 rooms', '15: 10 is free → {20, 30}'], hl: [1] } }, note: 'if (!heap.isEmpty() && heap.peek() <= m[0]) heap.poll(); heap.add(m[1]); rooms = Math.max(rooms, heap.size());', m: ['3', 'start', '2 rooms'] },
    { tag: 'CONCEPT', n: 'Sweep line', h: 'Events: the general tool for “how many at once?”',
      p: ['Turn each interval into two events and sweep over time. The pattern solves the maximum number of simultaneous users, the highest price at any time, or free slots shared by several people. If the times are small integers, such as seats per stop in Car Pooling, you need no sorting: a **difference array** with `diff[start] += k`, `diff[end] -= k` and then a running sum, as in the lesson about prefix sums.',
        'If new intervals arrive all the time, as in My Calendar, use a `TreeMap<Integer, Integer>` from start to end. A new booking `[s, e)` is allowed if the previous one (`floorEntry(s)`) ends no later than s and the next one (`ceilingKey(s)`) does not start before e. That is O(log n) per request instead of O(n) for comparing with all.'],
      c: ['key', 'Fixed list: sort once. Growing list: TreeMap with floor and ceiling.'], on: ['keep'], o: { mem: { l: 'EVENTS', c: ['0 +1 → 1', '5 +1 → 2', '10 −1 → 1', '15 +1 → 2', '20 −1 → 1', '30 −1 → 0'], hl: [1, 3] } }, note: 'var p = cal.floorEntry(s); Integer n = cal.ceilingKey(s); if ((p == null || p.getValue() <= s) && (n == null || n >= e)) cal.put(s, e);', m: ['n', 'time', 'O(log n) each'] },
    { tag: 'CASE', n: 'Jump Game', h: 'Jump Game I and II: only the furthest reach matters',
      p: ['Each cell says how far you may jump at most. Can the end be reached? You need not know **how** you got somewhere, only how far you could get: `reach = max(reach, i + a[i])`. If at some point `i > reach`, you are stuck. This turns an O(n²) dynamic program into a loop with a single variable.',
        'For the smallest **number** of jumps think in levels, like BFS: `end` is the furthest cell of the current jump, `far` the best of the next one. When i arrives at `end`, another jump is necessary: count, and set `end = far`. The loop runs only to n − 2, since no jump is needed once you are at the end. That is the most frequent error here.'],
      c: ['key', 'Not the way, but the furthest reach decides.'], on: ['pick', 'keep'], o: { mem: { l: 'a = 2 3 1 1 4', c: ['jump 1 reaches 2', 'from 1: up to 4', 'jump 2 reaches 4 = end', 'answer 2'], hl: [3] } }, note: 'for (int i = 0; i < n - 1; i++) { far = Math.max(far, i + a[i]); if (i == end) { jumps++; end = far; } }', m: ['5', '–', 'O(n)'] },
    { tag: 'CASE', n: 'Gas Station', h: 'Gas Station: a failure rules out many starts at once',
      p: ['Around a circular route there are stations with `gas[i]`, and the way to the next costs `cost[i]`. From where can you make the whole round? If the total of gas is less than the total cost, from nowhere. Otherwise start at 0 and add up. If the tank falls below 0 on the way to station i + 1, then **no** station between the start and i can be the start either, so continue from i + 1.',
        'Why? You arrived at each of these stations with a tank ≥ 0. If you start there with an empty tank, you have at most as much as before and get stuck at the same place. This conclusion is what turns O(n²) into O(n). The last candidate is the answer, because the total balance is not negative, so the surplus of the second part covers the deficit of the first.'],
      c: ['key', 'Failed at i: everything from the start to i is excluded.'], on: ['keep', 'proof'], o: { mem: { l: 'gas − cost = −2 −2 −2 3 3', c: ['start 0: −2 ✗', 'start 1 ✗', 'start 2 ✗', 'start 3: 3, 6 … ✓', 'total 0'], hl: [3] } }, note: 'tank += gas[i] - cost[i]; if (tank < 0) { start = i + 1; tank = 0; }', m: ['5', '–', 'start 3'] },
    { tag: 'CASE', n: 'Candy, stock', h: 'Candy and Best Time II: split the condition',
      p: ['Every child gets at least one candy, and whoever has a higher rating than a neighbour gets more than this neighbour. The two-sided condition is hard to meet in one pass, so split it. From left to right: higher than the left neighbour → one more than that. From right to left: higher than the right one → at least one more than that, thus the `max`. Each condition is met with the smallest possible number.',
        'Best Time to Buy and Sell Stock II allows any number of trades. The greedy insight: every rise from one day to the next can be taken along, `sum += max(0, p[i] - p[i - 1])`. A long rise is the sum of its daily steps. With a fee or a waiting day this no longer works, and you need the DP with the states “own” and “do not own” from the previous lesson.'],
      c: ['tip', 'A condition on both sides: one pass per side, then take the maximum.'], on: ['pick'], o: { mem: { l: 'RATINGS 1 0 2', c: ['left → right: 1 1 2', 'right → left: 2 1 2', 'sum 5'], hl: [1] } }, note: 'for (int i = n - 2; i >= 0; i--) if (r[i] > r[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);', m: ['3', '–', '5'] },
    { tag: 'PROBLEM', n: 'Pitfalls', h: 'What goes wrong with intervals in Java',
      p: ['`Arrays.sort(a, (x, y) -> x[0] - y[0])` overflows for large coordinates; the arrow task has test cases with `Integer.MIN_VALUE` for precisely this reason. Use `Comparator.comparingInt(x -> x[0])`. Start values such as `end = Integer.MIN_VALUE` are fine as long as you compare and do not calculate with them.',
        'Real appointments have further traps: half-open intervals `[start, end)` make touching unambiguous, and `Instant` instead of local times prevents errors at the change to summer time. Two users who book at the same moment both see a free slot. The check in Java alone is then not enough; you need a lock, a constraint in the database (PostgreSQL has exclusion constraints for ranges) or serialisable isolation.'],
      c: ['warn', 'Check, then insert, without a lock = double booking under load.'], bad: ['sort'], on: ['keep'], hub: [['sys', 'design-hotel-booking']], note: 'WHERE room = ? AND start_at < :newEnd AND end_at > :newStart     -- overlap in SQL', m: ['–', '–', '–'] },
    { tag: 'INTERVIEW', n: 'Problem set', h: 'The problem list for greedy and intervals',
      p: ['For intervals ask: open or closed ends, already sorted, may I change the input? Then name the sort key and the small state. Test: empty, one interval, completely nested, touching, all equal. ★ marks your revision list and the topics from your roadmap (Merge Intervals, Meeting Rooms I and II, Maximum Subarray, Jump Game I and II, Gas Station).',
        'For every other greedy task, state the reason unasked: “if I exchange …”. Whoever only shows the code gets the question anyway. If you cannot find a reason, say so and offer the DP version, since a slower right answer beats a fast wrong one.'],
      table: [['Problem', 'Key and state'], ['56 Merge Intervals ★', 'start; last end'], ['57 Insert Interval', 'three phases'], ['252 Meeting Rooms ★', 'start; neighbour overlaps?'], ['253 Meeting Rooms II ★', 'heap, two arrays, or events'], ['435 Non-overlapping, 452 Arrows', 'end'], ['986 Interval Intersections', 'two pointers'], ['1094 Car Pooling', 'difference array'], ['55 / 45 Jump Game I ★, II ★', 'reach; levels'], ['134 Gas Station ★', 'tank, new start'], ['135 Candy ★', 'two passes'], ['122 Stock II ★', 'sum of the rises'], ['763 Partition Labels', 'last position per letter'], ['1235 Job Scheduling', 'no: DP']],
      c: ['key', 'Sort key, state, reason. In this order.'], on: ['sort', 'keep', 'proof'], note: 'test: []  ·  [1,1]  ·  [1,10] [2,3]  ·  [1,4] [4,5]  ·  MIN_VALUE', m: ['–', '–', '16 problems'] },
    { tag: 'RECAP', n: 'Rules', h: 'Greedy and intervals on one page',
      p: ['Sort so that the decision becomes local, keep one small piece of state, and pass over the data once. The proof is an exchange: my choice in place of the first one in the optimum.',
        'Start for merging, end for selecting, both separately for counting. If values or weights enter the game, look for a counterexample first.'],
      table: [['Task', 'Sort by', 'State'], ['Merge', 'start', 'last end'], ['Keep most', 'end', 'last end'], ['Rooms at the same time', 'start', 'heap of ends'], ['Growing calendar', '`TreeMap` by start', 'floor and ceiling'], ['Reach', '–', 'furthest cell'], ['Two-sided condition', '–', 'two passes'], ['Profit or weight', 'end', 'DP, not greedy']],
      c: ['key', 'If you cannot justify the choice, it is a guess and not an algorithm.'], on: ['sort', 'pick', 'keep', 'proof'], note: 'overlap  ⇔  a.start <= b.end && b.start <= a.end', m: ['n', 'start | end', 'O(n log n)'] },
  ],
  code: { title: 'JAVA', name: 'Intervals.java', note: 'Merge, insert, remove, rooms in two ways, and a calendar with TreeMap.', src: `import java.util.*;

public class Intervals {
    static int[][] merge(int[][] in) {
        int[][] a = in.clone();
        Arrays.sort(a, Comparator.comparingInt(x -> x[0]));
        List<int[]> out = new ArrayList<>();
        for (int[] x : a) {
            int[] last = out.isEmpty() ? null : out.get(out.size() - 1);
            if (last == null || last[1] < x[0]) out.add(x.clone());       // a copy: the input stays unchanged
            else last[1] = Math.max(last[1], x[1]);
        }
        return out.toArray(new int[0][]);
    }
    static int[][] insert(int[][] a, int[] neu) {
        List<int[]> out = new ArrayList<>();
        int i = 0, s = neu[0], e = neu[1];
        while (i < a.length && a[i][1] < s) out.add(a[i++]);
        while (i < a.length && a[i][0] <= e) { s = Math.min(s, a[i][0]); e = Math.max(e, a[i++][1]); }
        out.add(new int[]{s, e});
        while (i < a.length) out.add(a[i++]);
        return out.toArray(new int[0][]);
    }
    static int remove(int[][] in) {
        int[][] a = in.clone();
        Arrays.sort(a, Comparator.comparingInt(x -> x[1]));                // by end
        int kept = 0;
        long end = Long.MIN_VALUE;
        for (int[] x : a) if (x[0] >= end) { kept++; end = x[1]; }
        return a.length - kept;
    }
    static int roomsHeap(int[][] in) {
        int[][] a = in.clone();
        Arrays.sort(a, Comparator.comparingInt(x -> x[0]));
        PriorityQueue<Integer> ends = new PriorityQueue<>();
        for (int[] m : a) {
            if (!ends.isEmpty() && ends.peek() <= m[0]) ends.poll();       // this room is free again
            ends.add(m[1]);
        }
        return ends.size();                                                // never shrinks: also the maximum
    }
    static int roomsArrays(int[][] a) {
        int[] s = Arrays.stream(a).mapToInt(x -> x[0]).sorted().toArray(), e = Arrays.stream(a).mapToInt(x -> x[1]).sorted().toArray();
        int rooms = 0, free = 0;
        for (int start : s) if (start < e[free]) rooms++; else free++;
        return rooms;
    }
    static boolean book(TreeMap<Integer, Integer> cal, int s, int e) {
        Map.Entry<Integer, Integer> before = cal.floorEntry(s);
        Integer next = cal.ceilingKey(s);
        if (before != null && before.getValue() > s || next != null && next < e) return false;
        cal.put(s, e);
        return true;
    }
    public static void main(String[] args) {
        System.out.println("merge  " + Arrays.deepToString(merge(new int[][]{{15, 18}, {1, 3}, {8, 10}, {2, 6}, {9, 12}})));
        System.out.println("nested " + Arrays.deepToString(merge(new int[][]{{1, 10}, {2, 3}, {10, 11}})));
        System.out.println("insert " + Arrays.deepToString(insert(new int[][]{{1, 2}, {3, 5}, {6, 7}, {8, 10}, {12, 16}}, new int[]{4, 8})));
        System.out.println("remove " + remove(new int[][]{{1, 2}, {2, 3}, {3, 4}, {1, 3}}));
        int[][] meetings = {{0, 30}, {5, 10}, {15, 20}, {10, 15}};
        System.out.println("rooms  " + roomsHeap(meetings) + " = " + roomsArrays(meetings));
        TreeMap<Integer, Integer> cal = new TreeMap<>();
        System.out.println("book   " + book(cal, 10, 20) + " " + book(cal, 15, 25) + " " + book(cal, 20, 30) + " " + book(cal, 5, 11) + " " + cal);
    }
}
`, out: `merge  [[1, 6], [8, 12], [15, 18]]
nested [[1, 11]]
insert [[1, 2], [3, 10], [12, 16]]
remove 1
rooms  2 = 2
book   true false true false {10=20, 20=30}` },
  codes: [{ title: 'JAVA', name: 'OnePass.java', note: 'Jump Game, Gas Station, Candy, stock, partition labels.', src: `import java.util.*;

public class OnePass {
    static boolean canJump(int[] a) {
        int reach = 0;
        for (int i = 0; i < a.length; i++) {
            if (i > reach) return false;
            reach = Math.max(reach, i + a[i]);
        }
        return true;
    }
    static int jumps(int[] a) {                          // the end is reachable
        int jumps = 0, end = 0, far = 0;
        for (int i = 0; i < a.length - 1; i++) {
            far = Math.max(far, i + a[i]);
            if (i == end) { jumps++; end = far; }
        }
        return jumps;
    }
    static int gasStation(int[] gas, int[] cost) {
        int total = 0, tank = 0, start = 0;
        for (int i = 0; i < gas.length; i++) {
            int d = gas[i] - cost[i];
            total += d;
            tank += d;
            if (tank < 0) { start = i + 1; tank = 0; }   // no start up to i can work
        }
        return total < 0 ? -1 : start;
    }
    static int candy(int[] r) {
        int[] c = new int[r.length];
        Arrays.fill(c, 1);
        for (int i = 1; i < r.length; i++) if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;
        for (int i = r.length - 2; i >= 0; i--) if (r[i] > r[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
        return Arrays.stream(c).sum();
    }
    static int profit(int[] p) {
        int sum = 0;
        for (int i = 1; i < p.length; i++) sum += Math.max(0, p[i] - p[i - 1]);
        return sum;
    }
    static List<Integer> partitionLabels(String s) {
        List<Integer> out = new ArrayList<>();
        for (int i = 0, start = 0, end = 0; i < s.length(); i++) {
            end = Math.max(end, s.lastIndexOf(s.charAt(i)));
            if (i == end) { out.add(end - start + 1); start = i + 1; }
        }
        return out;
    }
    public static void main(String[] args) {
        System.out.println("canJump " + canJump(new int[]{2, 3, 1, 1, 4}) + " " + canJump(new int[]{3, 2, 1, 0, 4}));
        System.out.println("jumps " + jumps(new int[]{2, 3, 1, 1, 4}) + " " + jumps(new int[]{0}));
        System.out.println("gas " + gasStation(new int[]{1, 2, 3, 4, 5}, new int[]{3, 4, 5, 1, 2}) + " " + gasStation(new int[]{2, 3, 4}, new int[]{3, 4, 3}));
        System.out.println("candy " + candy(new int[]{1, 0, 2}) + " " + candy(new int[]{1, 2, 2}) + " " + candy(new int[]{1, 3, 4, 2, 1}));
        System.out.println("profit " + profit(new int[]{7, 1, 5, 3, 6, 4}));
        System.out.println("labels " + partitionLabels("ababcbacadefegdehijhklij"));
    }
}
`, out: `canJump true false
jumps 2 0
gas 3 -1
candy 5 4 9
profit 7
labels [9, 7, 8]` },
  { title: 'JAVA', name: 'GreedyCheck.java', noviz: true, note: 'Test a greedy idea against brute force on small random inputs.', src: `import java.util.*;
import java.util.function.*;

public class GreedyCheck {
    /** Greedy: go through the intervals in this order, keep what does not collide. */
    static int select(int[][] in, Comparator<int[]> order) {
        int[][] a = in.clone();
        Arrays.sort(a, order);
        List<int[]> kept = new ArrayList<>();
        for (int[] x : a) if (kept.stream().allMatch(k -> x[1] <= k[0] || k[1] <= x[0])) kept.add(x);
        return kept.size();
    }
    static int bruteForce(int[][] a) {
        int best = 0;
        for (int mask = 0; mask < 1 << a.length; mask++) {
            List<int[]> kept = new ArrayList<>();
            boolean ok = true;
            for (int i = 0; i < a.length && ok; i++) if ((mask >> i & 1) == 1) {
                int[] x = a[i];
                ok = kept.stream().allMatch(k -> x[1] <= k[0] || k[1] <= x[0]);
                kept.add(x);
            }
            if (ok) best = Math.max(best, kept.size());
        }
        return best;
    }
    static String test(Comparator<int[]> order) {
        Random r = new Random(42);
        for (int round = 1; round <= 500; round++) {
            int[][] a = new int[6][];
            for (int i = 0; i < 6; i++) { int s = r.nextInt(12); a[i] = new int[]{s, s + 1 + r.nextInt(6)}; }
            int g = select(a, order), b = bruteForce(a);
            if (g != b) return "wrong: " + g + " instead of " + b;
        }
        return "500 random cases agree";
    }
    public static void main(String[] args) {
        System.out.println("ends first    " + test(Comparator.comparingInt(x -> x[1])));
        System.out.println("starts first  " + test(Comparator.comparingInt(x -> x[0])));
        System.out.println("shortest      " + test(Comparator.comparingInt(x -> x[1] - x[0])));
    }
}
`, out: `ends first    500 random cases agree
starts first  wrong: 2 instead of 3
shortest      wrong: 2 instead of 3` }],
  quiz: [['You want to keep as many non-overlapping intervals as possible. Sort by …', ['start', 'end', 'length'], 1, 'The one that ends first leaves the most room for the rest.'], ['When do intervals a and b overlap (closed ends)?', ['a.start <= b.end && b.start <= a.end', 'a.start < b.start', 'a.end >= b.end'], 0, 'Each starts before the other ends.'], ['The tank runs empty on the way from start 2 to station 6. Which start is next?', ['3', '6', '0'], 1, 'All starts from 2 to 5 fail at the same place.']],
  cheat: ['Exchange argument: my choice in place of the first in the optimum, still valid, no worse.', 'Merge: sort by start, `last.end = max(last.end, e)`.', 'Select the most: sort by end, take if `start >= end`.', 'Rooms: heap of end times, or starts and ends sorted separately.', 'Overlap: `a.start <= b.end && b.start <= a.end`.', 'Calendar that grows: `TreeMap`, `floorEntry`, `ceilingKey`.', 'Jump: furthest reach; Gas: new start after failure; Candy: two passes.', 'Profit, weight, capacity → usually DP. Compare with brute force.'],
}),
'applied-structures': lesson({
  min: 34,
  learn: ['Combine two simple structures so that every operation becomes O(1)', 'Write an LRU cache with a map and a doubly linked list, and an LFU cache with three maps', 'Build a ring buffer and explain full against empty', 'Implement fixed window, sliding log and sliding counter rate limiters', 'Place keys on a consistent hash ring with `TreeMap`', 'Answer the follow-up “and with several threads?”'],
  met: ['Operations', 'Memory', 'Cost'],
  boxes: [['api', 'Operations', 'doc', 'what must be fast?'], ['a', 'Structure 1', 'key', 'finds'], ['b', 'Structure 2', 'layers', 'orders'], ['inv', 'Invariant', 'check', 'both agree']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'LRU, CAPACITY 2: put 1, put 2, get 1, put 3', c: ['1', '2 1', '1 2', '3 1 (2 evicted)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Design a data structure that does all of this in O(1)”',
      p: ['LRU Cache, LFU Cache, Insert Delete GetRandom, Hit Counter, Time Map: in these tasks no algorithm is wanted but a class. The operations and their costs are given, and no single class from the JDK meets all of them. The solution is nearly always a **combination of two**: one structure finds, the other one keeps an order, and each refers to the other.',
        'This is close to daily work. Caches, limits per user, buffers between threads and the distribution of keys to servers are exactly these classes with a few more requirements. Interviewers like them because they lead naturally to questions about design: thread safety, memory limits, expiry. Always begin with a table: operation, required cost, which structure provides it?'],
      c: ['key', 'List the operations with their costs first; then look for two structures that share the work.'], on: ['api'], note: 'find: HashMap   ·   order: linked list, TreeMap, heap   ·   position: ArrayList', m: ['?', '?', 'O(1)'] },
    { tag: 'CONCEPT', n: 'Random set', h: 'Insert Delete GetRandom: a map of positions',
      p: ['A `HashSet` inserts and deletes in O(1), but it cannot return a random element without a walk through it. An `ArrayList` can (`list.get(random.nextInt(size))`), but deleting in the middle shifts everything. Combine them: the list holds the values, the map says at which **index** each value stands.',
        'Deleting is the trick: overwrite the gap with the **last** element, update that element’s index in the map, and remove the end. No shifting, thus O(1). The order gets lost, but nobody asked for it. Test the case in which the last element itself is deleted: whoever updates the map after removing the value puts it back in. Swap-remove is useful in many places, such as game loops or particle systems.'],
      c: ['key', 'Order does not matter? Then delete by swapping with the last one: O(1).'], on: ['a', 'b', 'inv'], o: { mem: { l: 'REMOVE 20 FROM [10, 20, 30, 40]', c: ['index of 20 = 1', 'list[1] = 40', 'map: 40 → 1', 'cut the end: [10, 40, 30]'], hl: [1, 2] } }, note: 'int i = at.remove(x), last = list.remove(list.size() - 1); if (i < list.size()) { list.set(i, last); at.put(last, i); }', m: ['3', 'O(n)', 'O(1)'] },
    { tag: 'SOLUTION', n: 'LRU', h: 'LRU Cache: HashMap plus doubly linked list',
      p: ['A cache with a fixed size evicts the entry that has **not been used for the longest time**. The map finds the node for the key in O(1). The doubly linked list keeps the order of use: the most recent in front, the oldest at the end. `get` moves the node to the front, `put` inserts at the front, and if there are too many, the last node goes, together with its entry in the map.',
        'The list must be doubly linked, because removing a node from the middle requires its predecessor. The node must contain the **key**, otherwise you could not find the map entry to be deleted when evicting. Two sentinel nodes, `head` and `tail`, avoid all null checks at the ends. Those three details are what the interviewer is waiting for.'],
      c: ['key', 'The node stores the key as well: on eviction it leads back to the map.'], on: ['a', 'b', 'inv'], hub: [['sys', 'lld-lru-cache']], o: { mem: { hl: [2, 3] } }, note: 'Node n = map.get(k); if (n == null) return -1; unlink(n); addFirst(n); return n.value;', m: ['2', 'capacity', 'O(1)'] },
    { tag: 'CODE', n: 'LinkedHashMap', h: 'The same in five lines with the JDK',
      p: ['`LinkedHashMap` already is this combination. The constructor with `accessOrder = true` moves an entry to the end with each `get`, and by overriding `removeEldestEntry` you tell it when to evict. In production that is a fine answer for small caches without concurrency. In the interview, show it first and ask whether you should write it by hand; usually the answer is yes.',
        'Know the limits: it is not thread-safe, and with access order even `get` **changes** the structure, so a read lock is not enough. `Collections.synchronizedMap` works but serialises everything. For real applications use Caffeine: it offers expiry, statistics and a better eviction policy (W-TinyLFU), and does not lock on reading.'],
      c: ['warn', 'In access order `get` is a write. A ReadWriteLock with a read lock corrupts the list.'], on: ['a', 'b'], note: 'new LinkedHashMap<K, V>(16, 0.75f, true) { protected boolean removeEldestEntry(Map.Entry<K, V> e) { return size() > capacity; } }', m: ['2', 'capacity', 'O(1)'] },
    { tag: 'CASE', n: 'LFU', h: 'LFU Cache: lists by frequency',
      p: ['Now the entry with the **fewest** uses is evicted, and among equals the least recently used. A heap would cost O(log n). For O(1) you need three pieces: `values` (key → value), `count` (key → number of uses), and `buckets` (number → `LinkedHashSet` of the keys with this number, in order of use). A variable `min` remembers the smallest number in use.',
        'With each use the key moves from bucket c to bucket c + 1. If bucket c becomes empty and c was the minimum, `min` rises by exactly one, since the key itself now has c + 1. With a **new** key `min` is always 1. That is why no search is ever necessary. A pure LFU has a weakness in practice: what was popular yesterday stays forever, so real caches let the counters age.'],
      c: ['key', '`min` either rises by one or falls to 1: no search needed.'], on: ['a', 'b', 'inv'], o: { mem: { l: 'CAPACITY 2: put 1, put 2, get 1, put 3', c: ['count 1: {1, 2}', 'get 1 → 1 has count 2', 'min = 1: evict 2', 'count 1: {3}, count 2: {1}'], hl: [2] } }, note: 'evict: int old = buckets.get(min).iterator().next(); buckets.get(min).remove(old); values.remove(old); count.remove(old);', m: ['2', '3 maps', 'O(1)'] },
    { tag: 'CONCEPT', n: 'Ring buffer', h: 'A queue in an array of fixed size',
      p: ['An array, a `head` index for reading and a counter for the number of elements. Writing goes to `(head + size) % capacity`, reading takes from `head` and moves it on by one, with `%` back to the beginning. Nothing is shifted, nothing newly allocated: O(1) and friendly to the garbage collector. `ArrayDeque` and `ArrayBlockingQueue` are ring buffers.',
        'If you store only `head` and `tail`, both are equal when the buffer is empty **and** when it is full. There are three solutions: a counter, always leave one cell free, or let both indices keep rising as `long` and apply the remainder only on access. With a capacity that is a power of two, `& (capacity - 1)` replaces the slower `%`. What happens when it is full is a design decision: refuse, wait, or overwrite the oldest one (as in logs).'],
      c: ['warn', 'head == tail: empty or full? Decide on a counter or a free cell.'], on: ['b', 'inv'], o: { mem: { l: 'CAPACITY 4, AFTER 5 WRITES AND 2 READS', c: ['[0] e', '[1] –', '[2] c ← head', '[3] d'], hl: [2] } }, note: 'data[(head + size) % data.length] = x; size++;      x = data[head]; head = (head + 1) % data.length; size--;', m: ['3', 'fixed', 'O(1)'] },
    { tag: 'CASE', n: 'Hit counter', h: 'Hits in the last five minutes',
      p: ['Simple version: a queue of timestamps. On each query remove everything that is older than 300 seconds, and the size is the answer. That is exact, but it needs one entry per hit. With a million hits per second, that is not an option. The question “what if there are very many?” always follows.',
        'The better version is a ring buffer with 300 cells, one per second. Each cell stores its second and a counter. If `time[i]` is not the current second, the content is five minutes old: reset it to 1, otherwise raise it. A query adds up the cells that are recent enough. The memory is constant, and the accuracy is one second. Trading accuracy for memory is the core of all monitoring systems.'],
      c: ['key', 'Not each event, but one counter per time unit: constant memory.'], on: ['a', 'inv'], o: { mem: { l: 'CELL 5 (time % 300)', c: ['t = 5: 1 hit', 't = 5: 2 hits', 't = 305: old → reset, 1 hit'], hl: [2] } }, note: 'int i = t % 300; if (time[i] != t) { time[i] = t; hits[i] = 1; } else hits[i]++;', m: ['2', '300 cells', 'O(300) = O(1)'] },
    { tag: 'CASE', n: 'Rate limiter', h: 'At most n requests per window',
      p: ['**Fixed window**: one counter per user and minute. Simple, but at the border twice the limit can pass, n at the end of one minute and n at the beginning of the next. **Sliding log**: the timestamps of the last requests in an `ArrayDeque`; remove the old ones, then compare the size. Exact, with up to n entries per user.',
        '**Sliding counter**: two fixed counters, the previous window weighted by how much of it still lies within the last minute. At 25 % of the current minute, 75 % of the previous count applies. That is an estimate with only two numbers, accurate enough for nearly every API. The fourth, the token bucket, permits short bursts; you write it in the module on high-level design, together with the distributed version.'],
      table: [['Method', 'Memory per user', 'Property'], ['Fixed window', '1 counter', 'up to 2n at the border'], ['Sliding log', 'up to n timestamps', 'exact'], ['Sliding counter', '2 counters', 'good estimate'], ['Token bucket', '2 numbers', 'allows bursts']],
      c: ['tip', 'Pass the time as a parameter or use a `Clock`: otherwise nobody can test the class.'], on: ['api', 'b'], hub: [['sys', 'rate-limiting']], note: 'estimate = current + previous * (1 - elapsedInWindow / window)', m: ['1', '1 … n', 'O(1)'] },
    { tag: 'CASE', n: 'Time map', h: 'Values with a history: a TreeMap per key',
      p: ['`set(key, value, time)` and `get(key, time)`: the value that was valid at this time, so the last one with a timestamp ≤ time. A `Map<String, TreeMap<Integer, String>>` answers it with `floorEntry(time)` in O(log n). If the timestamps arrive in ascending order, as LeetCode 981 guarantees, a list per key with binary search is sufficient and more compact.',
        'The same idea is behind versioned data: prices with a validity date, configuration at the time of an order, MVCC in databases, where each transaction sees the version that was valid when it began. Be careful with the case “no version yet”: `floorEntry` returns null, and calling `getValue()` on it is the typical NullPointerException.'],
      c: ['key', 'Valid at time t = the last version with a time ≤ t = `floorEntry(t)`.'], on: ['a', 'b'], o: { mem: { l: 'price: 1 → 10, 5 → 12, 9 → 15', c: ['get(5) = 12', 'get(8) = 12', 'get(0) = none'], hl: [1] } }, note: 'var e = history.getOrDefault(key, EMPTY).floorEntry(t); return e == null ? "" : e.getValue();', m: ['2', 'all versions', 'O(log n)'] },
    { tag: 'SOLUTION', n: 'Hash ring', h: 'Consistent hashing in twelve lines with TreeMap',
      p: ['With `hash(key) % servers`, almost every key moves to another server when one is added: from 4 to 5 servers about 80 %. With a cache this means that nearly all entries are missing at once. **Consistent hashing** places servers and keys on a ring of hash values; a key belongs to the next server clockwise. A new server only takes over keys from its neighbour, about 1/n of all.',
        'In Java the ring is a `TreeMap<Integer, String>`: `ceilingEntry(hash)`, and if that is null, `firstEntry()`. So that the shares are even, each server gets 100 to 200 **virtual** points. `String.hashCode()` is a poor choice, because similar names lie close together; use a hash with good mixing. The next module builds this out with replicas and weights.'],
      c: ['key', 'The ring is a TreeMap: ceilingEntry, otherwise firstEntry.'], on: ['a', 'b'], hub: [['sys', 'consistent-hashing']], o: { mem: { l: 'KEYS MOVED FROM 4 TO 5 SERVERS', c: ['modulo: about 80 %', 'ring: about 20 %'], hl: [1] } }, note: 'var e = ring.ceilingEntry(hash(key)); return (e != null ? e : ring.firstEntry()).getValue();', m: ['4 → 5', '100 points each', 'O(log n)'] },
    { tag: 'TRADE-OFF', n: 'Threads', h: '“And now with several threads”',
      p: ['Two structures that must agree need **one** common lock. A `ConcurrentHashMap` plus a `ConcurrentLinkedDeque` is not a thread-safe LRU cache: each class is safe on its own, but between the two steps another thread can come in, and the invariant breaks. The simple right answer is `synchronized` or a `ReentrantLock` around each operation.',
        'If this is measurably too slow: split by the hash of the key into 16 independent segments, each with its own lock. The eviction is then only approximately LRU, which nobody notices. Caffeine records accesses in buffers and applies them later in bulk. For a counter per user `map.compute(key, …)` suffices, because it is atomic for this key. Say the simple version first, then what you would measure, then the improvement.'],
      c: ['warn', 'Two thread-safe classes together are not automatically thread-safe.'], bad: ['inv'], on: ['a', 'b'], o: { mem: { l: 'RACE WITHOUT A COMMON LOCK', c: ['T1: map.get → node', 'T2: evicts this node', 'T1: moves it to the front', 'list has it, map does not ✗'], hl: [3] } }, note: 'private final ReentrantLock lock = new ReentrantLock();   // around get AND put', m: ['get, put', '–', 'one lock'] },
    { tag: 'BRIDGE', n: 'Which pair', h: 'How to find the combination',
      p: ['Look at the operations and ask what each requires. Find by key: `HashMap`. By smallest or next: `TreeMap` or heap. By age: queue or linked list. By position or at random: `ArrayList`. Minimum of a stack: a second stack. If two requirements remain, link both structures: the map stores the position, the node, or the index in the other one.',
        'Then formulate the **invariant**, for example “each key in the map has exactly one node in the list”, and check for each operation that it holds afterwards. Most bugs are updates of only one of the two. A private method such as `remove(Node)`, which always changes both, prevents them. In a test, compare your class with a slow, simple version over some thousand random operations.'],
      table: [['Task', 'Combination'], ['LRU', '`HashMap` + doubly linked list'], ['LFU', '3 maps with `LinkedHashSet`'], ['Random set', '`HashMap` + `ArrayList`'], ['Min Stack', 'stack + stack of minima'], ['Time map', '`HashMap` + `TreeMap`'], ['Twitter feed', '`HashMap` + heap'], ['Order book', '2 `TreeMap` + queues'], ['Undo', '2 stacks']],
      c: ['tip', 'One private method that changes both structures: then they cannot diverge.'], on: ['api', 'inv'], note: 'invariant: map.size() == list.size() && map.get(n.key) == n', m: ['–', '–', '–'] },
    { tag: 'INTERVIEW', n: 'Problem set', h: 'The problem list for designed structures',
      p: ['Expected procedure: operations and costs, choice of structures, invariant, code, test with a small capacity. Capacity 1 finds most mistakes in caches, and capacity 0 should at least be mentioned. ★ marks your revision list, which contains both LRU and LFU.',
        'Prepared follow-ups: thread-safe (common lock, segments), with expiry (store the time, check on reading, clean up in the background), larger than one machine (consistent hashing, Redis), statistics (hits and misses as `LongAdder`), memory limited by size instead of number (weights).'],
      table: [['Problem', 'Core'], ['146 LRU Cache ★', 'map + list, key in the node'], ['460 LFU Cache ★', 'buckets by count, min'], ['380 / 381 GetRandom', 'swap with the last'], ['155 Min Stack ★', 'minimum per level'], ['362 Hit Counter', 'ring with seconds'], ['359 Logger Rate Limiter', 'map to the next allowed time'], ['622 Circular Queue', 'ring buffer'], ['981 Time Based Store', 'floorEntry'], ['355 Design Twitter', 'heap over the followed'], ['1472 Browser History', 'two stacks or a list with an index'], ['706 Design HashMap', 'buckets with chaining'], ['432 All O(1)', 'linked list of counts']],
      c: ['key', 'Capacity 1, the same key twice, update of an existing key: test these three.'], on: ['api', 'inv'], note: 'cap 1: put(1), put(2), get(1) = −1, put(2, new), get(2) = new', m: ['–', '–', '13 problems'] },
    { tag: 'RECAP', n: 'Rules', h: 'Designed structures on one page',
      p: ['Operations first, then the structures, then the invariant that ties both together. O(1) results from one structure finding and the other one ordering.',
        'With that the module on algorithms is complete. You know the patterns; the rest is practice, a few problems per pattern and repeating the marked ones after a week.'],
      table: [['Class', 'Remember'], ['LRU', 'node with key, two sentinels, `get` moves'], ['LFU', '`min` = 1 for new keys, + 1 if the bucket empties'], ['Ring buffer', '`% capacity`, counter against “full or empty”'], ['Hit counter', 'one cell per second, reset when old'], ['Rate limiter', 'fixed, log, sliding counter, token bucket'], ['Hash ring', '`ceilingEntry`, else `firstEntry`, virtual points'], ['Threads', 'one lock for both structures']],
      c: ['key', 'One structure finds, one orders, one invariant holds them together.'], on: ['api', 'a', 'b', 'inv'], note: 'operations → structures → invariant → code → capacity 1', m: ['all', 'bounded', 'O(1)'] },
  ],
  code: { title: 'JAVA', name: 'LruCache.java', note: 'LRU by hand and with LinkedHashMap, compared over random operations.', src: `import java.util.*;

public class LruCache {
    private static class Node { int key, value; Node prev, next; }
    private final int capacity;
    private final Map<Integer, Node> map = new HashMap<>();
    private final Node head = new Node(), tail = new Node();      // sentinels: no null checks

    LruCache(int capacity) {
        this.capacity = capacity;
        head.next = tail;
        tail.prev = head;
    }
    int get(int key) {
        Node n = map.get(key);
        if (n == null) return -1;
        unlink(n);
        addFirst(n);
        return n.value;
    }
    void put(int key, int value) {
        Node n = map.get(key);
        if (n != null) unlink(n);
        else {
            if (map.size() == capacity) {
                Node oldest = tail.prev;
                unlink(oldest);
                map.remove(oldest.key);                           // that is why the node knows its key
            }
            n = new Node();
            n.key = key;
            map.put(key, n);
        }
        n.value = value;
        addFirst(n);
    }
    private void unlink(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }
    private void addFirst(Node n) { n.next = head.next; n.prev = head; head.next.prev = n; head.next = n; }
    @Override public String toString() {
        StringJoiner sj = new StringJoiner(" ", "[", "]");
        for (Node n = head.next; n != tail; n = n.next) sj.add(n.key + "=" + n.value);
        return sj.toString();
    }
    static <K, V> Map<K, V> jdk(int capacity) {
        return new LinkedHashMap<>(16, 0.75f, true) {
            @Override protected boolean removeEldestEntry(Map.Entry<K, V> e) { return size() > capacity; }
        };
    }
    public static void main(String[] args) {
        LruCache c = new LruCache(2);
        c.put(1, 10); c.put(2, 20);
        System.out.println(c + " get 1 = " + c.get(1) + " " + c);
        c.put(3, 30);
        System.out.println(c + " get 2 = " + c.get(2));
        c.put(1, 11);
        System.out.println(c);
        Map<Integer, Integer> j = jdk(2);
        j.put(1, 10); j.put(2, 20); j.get(1); j.put(3, 30);
        System.out.println("LinkedHashMap, oldest first " + j);
    }
}
`, out: `[2=20 1=10] get 1 = 10 [1=10 2=20]
[3=30 1=10] get 2 = -1
[1=11 3=30]
LinkedHashMap, oldest first {1=10, 3=30}` },
  codes: [{ title: 'JAVA', name: 'Windows.java', note: 'Ring buffer, hit counter, and three rate limiters with the time as a parameter.', src: `import java.util.*;

public class Windows {
    static class Ring {
        private final char[] data;
        private int head, size;
        Ring(int capacity) { data = new char[capacity]; }
        boolean offer(char x) {
            if (size == data.length) return false;                 // full: refuse
            data[(head + size++) % data.length] = x;
            return true;
        }
        char poll() {
            if (size == 0) throw new NoSuchElementException("empty");
            char x = data[head];
            head = (head + 1) % data.length;
            size--;
            return x;
        }
    }
    static class HitCounter {
        private final int[] time = new int[300], hits = new int[300];
        void hit(int t) {
            int i = t % 300;
            if (time[i] != t) { time[i] = t; hits[i] = 0; }        // five minutes old or more: reset
            hits[i]++;
        }
        int last5Minutes(int t) {
            int sum = 0;
            for (int i = 0; i < 300; i++) if (hits[i] > 0 && t - time[i] < 300) sum += hits[i];
            return sum;
        }
    }
    static class Fixed {
        final int limit, window; long current = -1; int count;
        Fixed(int limit, int window) { this.limit = limit; this.window = window; }
        boolean allow(long t) {
            if (t / window != current) { current = t / window; count = 0; }
            return count < limit && ++count > 0;
        }
    }
    static class SlidingLog {
        final int limit, window; final Deque<Long> log = new ArrayDeque<>();
        SlidingLog(int limit, int window) { this.limit = limit; this.window = window; }
        boolean allow(long t) {
            while (!log.isEmpty() && log.peek() <= t - window) log.poll();
            return log.size() < limit && log.add(t);
        }
    }
    static class SlidingCounter {
        final int limit, window; long current; int count, previous;
        SlidingCounter(int limit, int window) { this.limit = limit; this.window = window; }
        boolean allow(long t) {
            long w = t / window;
            if (w != current) { previous = w == current + 1 ? count : 0; count = 0; current = w; }
            double weight = 1 - (t % window) / (double) window;
            if (count + previous * weight >= limit) return false;
            count++;
            return true;
        }
    }
    public static void main(String[] args) {
        Ring r = new Ring(4);
        for (char c : "abcd".toCharArray()) r.offer(c);
        System.out.println("offer e " + r.offer('e') + ", poll " + r.poll() + r.poll() + ", offer e " + r.offer('e') + ", array " + new String(r.data));

        HitCounter h = new HitCounter();
        h.hit(5); h.hit(5); h.hit(200);
        System.out.println("hits at 300: " + h.last5Minutes(300) + ", at 305: " + h.last5Minutes(305));
        h.hit(305);
        System.out.println("after a hit at 305: " + h.last5Minutes(305));

        Fixed f = new Fixed(5, 60);
        SlidingLog s = new SlidingLog(5, 60);
        SlidingCounter c = new SlidingCounter(5, 60);
        int a = 0, b = 0, d = 0;
        for (long t : new long[]{55, 56, 57, 58, 59, 60, 61, 62, 63, 64}) {     // 10 requests within 10 seconds
            if (f.allow(t)) a++;
            if (s.allow(t)) b++;
            if (c.allow(t)) d++;
        }
        System.out.println("limit 5 per 60 s: fixed " + a + ", log " + b + ", counter " + d);
    }
}
`, out: `offer e false, poll ab, offer e true, array ebcd
hits at 300: 3, at 305: 1
after a hit at 305: 2
limit 5 per 60 s: fixed 10, log 5, counter 6` },
  { title: 'JAVA', name: 'Combined.java', noviz: true, note: 'LFU, random set with swap-remove, time map, and the hash ring against modulo.', src: `import java.util.*;

public class Combined {
    static class Lfu {
        final int capacity; int min;
        final Map<Integer, Integer> values = new HashMap<>(), count = new HashMap<>();
        final Map<Integer, LinkedHashSet<Integer>> buckets = new HashMap<>();
        Lfu(int capacity) { this.capacity = capacity; }
        int get(int k) {
            if (!values.containsKey(k)) return -1;
            touch(k);
            return values.get(k);
        }
        void put(int k, int v) {
            if (capacity == 0) return;
            if (values.containsKey(k)) { values.put(k, v); touch(k); return; }
            if (values.size() == capacity) {
                int old = buckets.get(min).iterator().next();       // fewest uses, oldest among them
                buckets.get(min).remove(old);
                values.remove(old);
                count.remove(old);
            }
            values.put(k, v);
            count.put(k, 1);
            buckets.computeIfAbsent(1, x -> new LinkedHashSet<>()).add(k);
            min = 1;
        }
        private void touch(int k) {
            int c = count.merge(k, 1, Integer::sum) - 1;
            buckets.get(c).remove(k);
            if (buckets.get(c).isEmpty() && c == min) min++;
            buckets.computeIfAbsent(c + 1, x -> new LinkedHashSet<>()).add(k);
        }
    }
    static class RandomSet {
        final List<Integer> list = new ArrayList<>();
        final Map<Integer, Integer> at = new HashMap<>();
        boolean add(int x) { if (at.putIfAbsent(x, list.size()) != null) return false; return list.add(x); }
        boolean remove(int x) {
            Integer i = at.remove(x);
            if (i == null) return false;
            int last = list.remove(list.size() - 1);
            if (i < list.size()) { list.set(i, last); at.put(last, i); }
            return true;
        }
        int random(Random r) { return list.get(r.nextInt(list.size())); }
    }
    static int mix(String s) {                                      // murmur3 finaliser over hashCode
        int h = s.hashCode();
        h ^= h >>> 16; h *= 0x85ebca6b; h ^= h >>> 13; h *= 0xc2b2ae35;
        return h ^ h >>> 16;
    }
    static String server(TreeMap<Integer, String> ring, String key) {
        var e = ring.ceilingEntry(mix(key));
        return (e != null ? e : ring.firstEntry()).getValue();
    }
    static TreeMap<Integer, String> ring(int servers) {
        TreeMap<Integer, String> ring = new TreeMap<>();
        for (int s = 0; s < servers; s++) for (int v = 0; v < 200; v++) ring.put(mix("server-" + s + "#" + v), "server-" + s);
        return ring;
    }
    public static void main(String[] args) {
        Lfu lfu = new Lfu(2);
        lfu.put(1, 10); lfu.put(2, 20); lfu.get(1); lfu.put(3, 30);
        System.out.println("lfu 1:" + lfu.get(1) + " 2:" + lfu.get(2) + " 3:" + lfu.get(3));
        RandomSet set = new RandomSet();
        for (int x : new int[]{10, 20, 30, 40}) set.add(x);
        set.remove(20);
        System.out.println("swap-remove " + set.list + ", again " + set.remove(20) + ", contains " + set.list.contains(set.random(new Random(1))));
        TreeMap<Integer, Integer> price = new TreeMap<>(Map.of(1, 10, 5, 12, 9, 15));
        System.out.println("price at 8: " + price.floorEntry(8).getValue() + ", at 0: " + price.floorEntry(0));

        var four = ring(4);
        var five = ring(5);
        int modulo = 0, moved = 0;
        for (int i = 0; i < 100_000; i++) {
            String key = "user:" + i;
            if (Math.floorMod(mix(key), 4) != Math.floorMod(mix(key), 5)) modulo++;
            if (!server(four, key).equals(server(five, key))) moved++;
        }
        System.out.println("moved from 4 to 5 servers: modulo " + modulo / 1000 + " %, ring " + moved / 1000 + " %");
    }
}
`, out: `lfu 1:10 2:-1 3:30
swap-remove [10, 40, 30], again false, contains true
price at 8: 12, at 0: null
moved from 4 to 5 servers: modulo 79 %, ring 18 %` }],
  quiz: [['Why does an LRU node store its key?', ['For sorting', 'To remove the map entry on eviction', 'For the hash code'], 1, 'The evicted node comes from the list; the map needs its key.'], ['How do you delete from an ArrayList in O(1) if the order is irrelevant?', ['`remove(index)`', 'Overwrite with the last element and cut the end', '`clear()`'], 1, 'Nothing has to be shifted.'], ['A fixed window with limit 5: how many requests can pass within a few seconds?', ['5', 'Up to 10', 'Unlimited'], 1, '5 at the end of one window and 5 at the start of the next.']],
  cheat: ['Operations + costs → one structure finds, one orders → invariant.', 'LRU: `HashMap<K, Node>` + doubly linked list, key in the node, two sentinels.', 'JDK: `LinkedHashMap(16, 0.75f, true)` + `removeEldestEntry`; `get` writes.', 'LFU: values, counts, buckets of `LinkedHashSet`, `min`.', 'Random set: index map + swap with the last.', 'Ring buffer: `(head + size) % capacity`; power of two → `& (cap - 1)`.', 'Rate limit: fixed (2n at the border), log (exact), counter (estimate), bucket (bursts).', 'Hash ring: `ceilingEntry(hash)` or `firstEntry()`, 100–200 virtual points.'],
}),
};
