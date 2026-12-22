export default {
'trees-bst': [
  ['m', 'What is the best first sentence when solving a tree problem?', ['“I will use a stack”', '“For one subtree, my function returns …”', '“I convert the tree into an array”', '“I sort the nodes”'], 1, 'The return value decides the whole recursion; the rest follows from it.'],
  ['m', 'Which traversal visits a node after both of its children?', ['Preorder', 'Inorder', 'Level order', 'Postorder'], 3, 'Left, right, node. Needed when a node depends on its children’s results.'],
  ['m', 'Memory of a recursive traversal of a tree with n nodes and height h?', ['O(1)', 'O(n²)', 'O(h)', 'O(log h)'], 2, 'One stack frame for every node on the current path.'],
  ['m', 'Which height does a tree get if you insert 1, 2, 3, … n into a simple BST?', ['log₂ n', '√n', '2 log₂ n', 'n − 1'], 3, 'Every value goes to the right: the tree becomes a list.'],
  ['m', 'Why does level order read `int size = q.size()` before the inner loop?', ['`size()` is O(n) for ArrayDeque', 'The queue grows while children are added, so the row would have no end', 'To avoid null values', 'It saves memory'], 1, 'The number fixes how many nodes belong to the current row.'],
  ['m', 'Which traversal is best for the minimum depth of a tree?', ['Level order, stop at the first leaf', 'Postorder', 'Inorder', 'Preorder of the whole tree'], 0, 'Breadth-first search meets the nearest leaf first and need not look at the rest.'],
  ['m', 'In a BST, what must hold for the left subtree of node 10?', ['Its root is smaller than 10', 'It is smaller in size', 'All of its values are smaller than 10', 'It contains 9'], 2, 'The rule covers the complete subtree and not only the child.'],
  ['m', 'Why are `long` limits used in Validate BST?', ['Faster comparison', 'A node can hold Integer.MIN_VALUE or MAX_VALUE', 'The values are summed up', 'Java requires it for recursion'], 1, 'With int limits a legal node equal to the limit would be rejected.'],
  ['m', 'You delete a BST node with two children. Which value can replace it?', ['The smallest value of the right subtree', 'The root of the left subtree', 'Any leaf', 'The largest value of the right subtree'], 0, 'The inorder successor keeps the order; the largest value on the left would work as well.'],
  ['m', 'In Maximum Path Sum, why `Math.max(0, gain(child))`?', ['To avoid overflow', 'Because paths have positive length', 'To handle null', 'A subtree with a negative gain is better left out'], 3, 'Taking nothing from that side gives 0, which beats a loss.'],
  ['m', 'What goes wrong if `best` starts at 0 in Maximum Path Sum?', ['Trees with only negative values return 0', 'Nothing', 'The recursion does not end', 'The root is counted twice'], 0, 'The path needs at least one node, so the answer may be negative.'],
  ['m', 'LCA in a plain tree: both recursive calls return a node. What does it mean?', ['The tree has duplicates', 'p and q lie on different sides, so this node is the ancestor', 'Both are in the left subtree', 'Neither was found'], 1, 'Each side found one of them; they meet here.'],
  ['m', 'LCA in a BST costs …', ['O(n) time', 'O(n log n) time', 'O(h) time and O(1) memory', 'O(1) time'], 2, 'One loop goes down until the values part.'],
  ['m', 'Which pair of traversals does NOT always determine a binary tree with distinct values?', ['Preorder and inorder', 'Postorder and inorder', 'Level order and inorder', 'Preorder and postorder'], 3, 'With a single child you cannot tell whether it is left or right.'],
  ['m', 'What makes a single preorder sequence sufficient for rebuilding a tree?', ['Markers for null children', 'Sorted values', 'Unique values', 'An even number of nodes'], 0, 'With the markers the shape is written down as well.'],
  ['m', 'Which structure is behind `TreeMap`?', ['An AVL tree', 'A red-black tree', 'A B-tree', 'A skip list'], 1, 'ConcurrentSkipListMap is the skip list; databases use B-trees.'],
  ['m', 'What is the cost of `treeMap.headMap(x).size()`?', ['O(1)', 'O(log n)', 'O(n), because the view counts its entries', 'O(n log n)'], 2, 'The tree does not store subtree sizes.'],
  ['m', 'The naive balanced check calls `height` for each node. Its worst case?', ['O(n)', 'O(log n)', 'O(n³)', 'O(n²)'], 3, 'In a chain every node triggers a walk to the end.'],
  ['m', 'How do you get the k-th smallest value of a BST in O(h + k)?', ['Iterative inorder, stop at the k-th pop', 'Level order and sort', 'Search for the value k', 'Preorder with a counter'], 0, 'Values come in ascending order, and the loop can stop at any time.'],
  ['m', 'Which queue should level order use in Java?', ['`Stack`', '`PriorityQueue`', '`ArrayDeque`, adding only non-null children', '`Vector`'], 2, 'It is the fastest FIFO queue; it throws a NullPointerException for null.'],
  ['o', `class Node { int v; Node l, r; Node(int v, Node l, Node r) { this.v = v; this.l = l; this.r = r; } }
public class Main {
  static String walk(Node n) { return n == null ? "" : walk(n.l) + n.v + walk(n.r); }
  public static void main(String[] args) {
    Node t = new Node(2, new Node(1, null, null), new Node(4, new Node(3, null, null), null));
    System.out.println(walk(t));
  }
}`, ['2143', '1234', '1342', '1243'], 1, 'Inorder of a BST: 1, 2, 3, 4. The visit stands between the two calls.'],
  ['o', `class Node { int v; Node l, r; Node(int v, Node l, Node r) { this.v = v; this.l = l; this.r = r; } }
public class Main {
  static String walk(Node n) { return n == null ? "" : walk(n.l) + walk(n.r) + n.v; }
  public static void main(String[] args) {
    Node t = new Node(2, new Node(1, null, null), new Node(4, new Node(3, null, null), null));
    System.out.println(walk(t));
  }
}`, ['2143', '1234', '1342', '4321'], 2, 'Postorder: 1, then the subtree of 4 (3, 4), then the root 2.'],
  ['o', `class Node { int v; Node l, r; Node(int v, Node l, Node r) { this.v = v; this.l = l; this.r = r; } }
public class Main {
  static int f(Node n) { return n == null ? 0 : 1 + Math.max(f(n.l), f(n.r)); }
  public static void main(String[] args) {
    Node t = new Node(1, new Node(2, new Node(3, null, null), null), new Node(4, null, null));
    System.out.println(f(t) + " " + f(t.r) + " " + f(null));
  }
}`, ['2 0 0', '3 1 0', '4 1 0', '3 1 1'], 1, 'The function counts nodes on the longest path: 1, 2, 3.'],
  ['o', `class Node { int v; Node l, r; Node(int v, Node l, Node r) { this.v = v; this.l = l; this.r = r; } }
public class Main {
  static int f(Node n) { return n == null ? 0 : n.v + f(n.l) - f(n.r); }
  public static void main(String[] args) {
    Node t = new Node(5, new Node(3, null, null), new Node(4, null, new Node(1, null, null)));
    System.out.println(f(t));
  }
}`, ['13', '3', '4', '5'], 3, 'The right subtree gives 4 − 1 = 3, so 5 + 3 − 3 = 5.'],
  ['o', `java.util.TreeMap<Integer, String> m = new java.util.TreeMap<>(Map.of(10, "a", 20, "b", 30, "c"));
System.out.println(m.floorKey(25) + " " + m.ceilingKey(25) + " " + m.higherKey(30) + " " + m.lowerKey(10));`, ['20 30 null null', '30 20 30 10', '20 30 30 10', '25 25 null null'], 0, 'floor ≤ 25 is 20, ceiling ≥ 25 is 30; higher and lower are strict and find nothing.'],
  ['o', `Deque<Integer> q = new ArrayDeque<>(List.of(1, 2, 3, 4));
int n = 0;
for (int i = 0; i < q.size(); i++) { q.poll(); n++; }
System.out.println(n + " " + q);`, ['4 []', '3 [4]', '2 [3, 4]', '1 [2, 3, 4]'], 2, 'size() shrinks while i grows; they meet after two rounds. Fix the size before the loop.'],
  ['o', `class Node { int v; Node l, r; Node(int v) { this.v = v; } }
public class Main {
  static Node add(Node n, int x) {
    if (n == null) return new Node(x);
    if (x < n.v) n.l = add(n.l, x); else n.r = add(n.r, x);
    return n;
  }
  static String pre(Node n) { return n == null ? "" : n.v + " " + pre(n.l) + pre(n.r); }
  public static void main(String[] args) {
    Node t = null;
    for (int x : new int[]{4, 2, 6, 3, 1}) t = add(t, x);
    System.out.println(pre(t).trim());
  }
}`, ['4 2 6 3 1', '1 2 3 4 6', '4 2 3 1 6', '4 2 1 3 6'], 3, 'Preorder: root 4, left subtree 2 with children 1 and 3, then 6.'],
  ['o', `class Node { int v; Node l, r; Node(int v) { this.v = v; } }
public class Main {
  static void add(Node n, int x) { if (n == null) n = new Node(x); else if (x < n.v) add(n.l, x); else add(n.r, x); }
  static int size(Node n) { return n == null ? 0 : 1 + size(n.l) + size(n.r); }
  public static void main(String[] args) {
    Node t = new Node(5);
    add(t, 3); add(t, 8);
    System.out.println(size(t));
  }
}`, ['1', '3', '2', '0'], 0, 'Assigning to the parameter n changes only the local copy; the new nodes are lost. Return the subtree instead.'],
  ['o', `class Node { int v; Node l, r; Node(int v, Node l, Node r) { this.v = v; this.l = l; this.r = r; } }
public class Main {
  static boolean ok(Node n) {
    if (n == null) return true;
    if (n.l != null && n.l.v >= n.v) return false;
    if (n.r != null && n.r.v <= n.v) return false;
    return ok(n.l) && ok(n.r);
  }
  public static void main(String[] args) {
    Node t = new Node(5, new Node(3, null, null), new Node(8, new Node(4, null, null), new Node(9, null, null)));
    System.out.println(ok(t));
  }
}`, ['false', 'null', 'true', 'It throws an exception'], 2, 'The check only compares neighbours and misses that 4 lies to the right of 5: a wrong validation.'],
  ['o', `class Node { int v; Node l, r; Node(int v, Node l, Node r) { this.v = v; this.l = l; this.r = r; } }
public class Main {
  static int best = Integer.MIN_VALUE;
  static int gain(Node n) {
    if (n == null) return 0;
    int l = Math.max(0, gain(n.l)), r = Math.max(0, gain(n.r));
    best = Math.max(best, l + r + n.v);
    return n.v + Math.max(l, r);
  }
  public static void main(String[] args) {
    int top = gain(new Node(1, new Node(2, null, null), new Node(3, null, null)));
    System.out.println(top + " " + best);
  }
}`, ['6 6', '4 6', '4 4', '6 4'], 1, 'The root returns 1 + 3 for a straight path and records 2 + 1 + 3.'],
  ['o', `TreeSet<String> s = new TreeSet<>(Comparator.comparingInt(String::length));
s.add("tree"); s.add("node"); s.add("leaf"); s.add("bst");
System.out.println(s);`, ['[bst, leaf, node, tree]', '[tree, node, leaf, bst]', '[bst, leaf]', '[bst, tree]'], 3, 'The comparator says 0 for equal lengths, and a TreeSet treats that as “already there”.'],
  ['o', `Iterator<String> it = List.of("7 3 # # 9 # #".split(" ")).iterator();
int depth = 0, max = 0, open = 1;
int nodes = 0;
while (open > 0) { String t = it.next(); open--; if (!t.equals("#")) { nodes++; open += 2; } }
System.out.println(nodes + " " + it.hasNext());`, ['3 false', '7 false', '3 true', '4 false'], 0, 'Every node opens two places, every token fills one: three nodes, and the text is used up exactly.'],
  ['t', 'How do you approach a tree problem that you have never seen before?', 'I first ask what a function must return for a single subtree so that the parent can compute its own result. Then I write the base case for null, call the function for both children and combine the results, trusting that the calls are right. If the parent needs something else than the question asks for, as with the diameter or the maximum path sum, I return one value and record the other.\nThen I decide the direction: information from above is a parameter (validate BST with limits), information from below is a return value (height). If the question speaks of rows or of the nearest leaf, I use a queue. I test with null, one node and a chain, and I state O(n) time and O(h) memory.'],
  ['t', 'Explain why checking only the two children is not enough to validate a BST, and give two correct solutions.', 'The BST rule is about whole subtrees: everything on the left is smaller, everything on the right is larger. In 5 → (3, 8 → (4, 9)) every node is fine compared with its children, but 4 stands on the right side of 5. A search for 4 goes left at 5 and never finds it.\nSolution one passes an open interval down. The root may be anything, going left sets the upper limit to the node’s value, going right sets the lower limit. I use long or nullable limits, because int extremes are legal values. Solution two walks inorder and checks that every value is strictly greater than the previous one. Both take O(n) time and O(h) memory.'],
  ['t', 'Compare a hash table with a balanced search tree. When do you choose TreeMap over HashMap?', 'HashMap offers O(1) on average for get and put but no order. TreeMap is a red-black tree with O(log n) guaranteed and keeps the keys sorted by Comparable or a Comparator. I choose TreeMap when I need order: iterate sorted, find the next smaller or larger key with floorKey and ceilingKey, take ranges with subMap, or remove the smallest entry.\nExamples are a calendar that checks the neighbouring booking, price levels in an order book, or time-based versions of a value. The disadvantages: slower, more memory per entry, no null key with natural order, and compareTo must be consistent with equals, otherwise the map treats different keys as the same one.'],
  ['t', 'How does deletion from a BST work, and why does the inorder successor preserve the order?', 'I search for the value and return the changed subtree at each step, so the parent simply stores the result. A leaf returns null, a node with one child returns that child. With two children I take the smallest value of the right subtree, copy it into the node and delete it on the right, where it has no left child and therefore belongs to one of the simple cases.\nThe order is preserved because the successor is larger than everything on the left (it comes from the right) and smaller than everything else on the right (it is the minimum there). The largest value of the left subtree would work in the same way. The cost is O(h).'],
  ['t', 'What are rotations and why do red-black or AVL trees need them?', 'A plain BST depends on the order of insertion. Sorted input produces a chain with height n, and every operation becomes O(n). Self-balancing trees restore the shape after a change. A rotation turns an edge around: the right child becomes the parent of the node and hands over its left subtree. Three references change, the inorder sequence stays the same, and one side becomes shorter by a level.\nAVL trees keep the height difference at most 1 and are somewhat faster for reading. Red-black trees use colours and allow a height up to about 2 log₂ n, and need fewer rotations when writing; TreeMap and the tree bins of HashMap use them. I would explain the idea in an interview and not write the full implementation unless asked.'],
  ['t', 'When would you replace a recursive tree traversal with an iterative one?', 'First when the depth is not limited. The recursion needs a frame for each level, and with a degenerate tree of some ten thousand levels the default thread stack may overflow. An ArrayDeque lives on the heap and can hold millions of entries. Second when the traversal must be interruptible: a BST iterator with next() and hasNext(), or the k-th smallest value, stops after a few nodes.\nThe iterative inorder pushes the left spine, pops a node, and continues with its right child. Preorder is even simpler: pop, visit, push right, push left. Otherwise I stay with recursion, because it is shorter and easier to check, and for balanced trees the depth is only about 20 to 40.'],
  ['t', 'Explain the lowest common ancestor for a binary tree and mention its hidden assumption.', 'The function returns the current node if it is null, p or q. Otherwise it asks both sides. If both sides return something, p and q were found on different sides, so the current node is the lowest common ancestor. If only one side returns something, I pass that on: either it is the finished answer or it is the one node found so far. It costs O(n) time and O(h) memory.\nThe hidden assumption is that both nodes are in the tree. The search stops at p and does not look below it, so a missing q is not noticed and p is returned. If that is possible I count the found nodes or check the existence beforehand. With parent references the task becomes the intersection of two linked lists.'],
  ['t', 'How would you serialise a binary tree, and which details would you ask about?', 'I write preorder with a marker for null, for example 8 3 # # 10 # #, separated by a space or comma. Reading back takes the tokens one after the other: a marker gives null, a number gives a node whose left and right subtree are read recursively. Both directions are O(n), and the format is unique because the shape is contained in it.\nI would ask about the size and depth (recursion limit, then level order with a queue instead), the type of the values (text would need escaping or length prefixes), whether the tree is a BST (then preorder without markers is sufficient, since the values determine the sides), and whether the format has to be readable or compact. In a real service I would also think about a version number for the format.'],
  ['t', 'Where do you meet trees in a Java backend, apart from interview questions?', 'TreeMap and TreeSet for ordered data, and the tree bins in HashMap that protect against many collisions. Databases use B+ trees for their indexes: many keys per node, so the tree is only three or four levels high and each level costs one page access. JSON and XML documents are trees and are processed recursively, as are category hierarchies, comment threads and organisation charts, where the recursion depth and the N+1 queries matter.\nSpring uses trees as well: the environment and the bean context hierarchy, or the abstract syntax tree of a SpEL expression. The skills are the same: which information flows up, which flows down, and what happens with an unexpected depth, such as a cycle in data that should be a tree.'],
  ['t', 'Your recursive solution throws a StackOverflowError for a test case. What do you do?', 'I first check whether the recursion ends at all: is null handled, and does each call go to a smaller subtree? A cycle in the data also produces an endless recursion. If the recursion is right, the tree is simply deep, for example a chain of 100 000 nodes. Then the number of frames equals the height, and the default stack of the main thread is not sufficient.\nThe clean solution is an explicit stack in an ArrayDeque; for a postorder computation I process nodes in reverse preorder or mark visited ones. A quick alternative is a thread with a larger stack size via the Thread constructor or -Xss, which only moves the limit. If the tree is my own BST, I would ask why it is so deep and use a balanced one.'],
  ['c', 'Diameter and balance', 'Write `class TreeMath` with `static int diameter(Node n)`: the number of **edges** on the longest path between any two nodes (0 for an empty tree or one node), and `static boolean balanced(Node n)`: at every node the heights of both sides differ by at most 1. Both O(n). Use the nested `static class Node { int val; Node left, right; }` from the starter.', `class TreeMath {
    static class Node { int val; Node left, right; Node(int val, Node left, Node right) { this.val = val; this.left = left; this.right = right; } }
    static int height(Node n) { return n == null ? 0 : 1 + Math.max(height(n.left), height(n.right)); }
    static int diameter(Node n) { return n == null ? 0 : height(n.left) + height(n.right); }   // only through the root
    static boolean balanced(Node n) { return n == null || Math.abs(height(n.left) - height(n.right)) <= 1; }
}`, `var leaf = new TreeMath.Node(1, null, null);
checkEq(0, TreeMath.diameter(null), "empty");
checkEq(0, TreeMath.diameter(leaf), "one node");
var a = new TreeMath.Node(1, new TreeMath.Node(2, new TreeMath.Node(4, null, null), new TreeMath.Node(5, null, null)), new TreeMath.Node(3, null, null));
checkEq(3, TreeMath.diameter(a), "4-2-1-3");
TreeMath.Node l = null, r = null;
for (int i = 0; i < 5; i++) { l = new TreeMath.Node(i, l, null); r = new TreeMath.Node(i, null, r); }
var deep = new TreeMath.Node(9, new TreeMath.Node(8, l, r), null);
checkEq(10, TreeMath.diameter(deep), "longest path misses the root");
checkEq(true, TreeMath.balanced(a), "balanced");
checkEq(false, TreeMath.balanced(deep), "chain");
var hidden = new TreeMath.Node(0, new TreeMath.Node(1, new TreeMath.Node(2, new TreeMath.Node(3, null, null), null), null), new TreeMath.Node(1, null, new TreeMath.Node(2, null, new TreeMath.Node(3, null, null))));
checkEq(false, TreeMath.balanced(hidden), "equal heights at the root, unbalanced below");
checkEq(true, TreeMath.balanced(null), "empty tree is balanced");
TreeMath.Node chain = null;
for (int i = 0; i < 2000; i++) chain = new TreeMath.Node(i, chain, null);
checkEq(1999, TreeMath.diameter(chain), "chain of 2000");`, `class TreeMath {
    static class Node { int val; Node left, right; Node(int val, Node left, Node right) { this.val = val; this.left = left; this.right = right; } }
    static int diameter(Node n) {
        int[] best = {0};
        depth(n, best);
        return best[0];
    }
    private static int depth(Node n, int[] best) {
        if (n == null) return 0;
        int l = depth(n.left, best), r = depth(n.right, best);
        best[0] = Math.max(best[0], l + r);
        return 1 + Math.max(l, r);
    }
    static boolean balanced(Node n) { return check(n) >= 0; }
    private static int check(Node n) {
        if (n == null) return 0;
        int l = check(n.left);
        if (l < 0) return -1;
        int r = check(n.right);
        return r < 0 || Math.abs(l - r) > 1 ? -1 : 1 + Math.max(l, r);
    }
}`],
  ['c', 'A small BST', 'Write `class IntTree` with `void add(int x)` (duplicates are ignored), `boolean remove(int x)` (true if it was there), `java.util.List<Integer> sorted()` and `Integer kth(int k)`: the k-th smallest value, 1-based, or null if there is none. Build your own tree: do not use `TreeSet`.', `class IntTree {
    private static class Node { int val; Node left, right; Node(int val) { this.val = val; } }
    private Node root;
    void add(int x) {
        if (root == null) { root = new Node(x); return; }
        if (x < root.val) root.left = new Node(x); else root.right = new Node(x);
    }
    boolean remove(int x) { return false; }
    java.util.List<Integer> sorted() { return new java.util.ArrayList<>(); }
    Integer kth(int k) { return null; }
}`, `IntTree t = new IntTree();
checkEq(List.of(), t.sorted(), "empty");
checkEq(null, t.kth(1), "kth of empty");
for (int x : new int[]{8, 3, 10, 1, 6, 14, 6}) t.add(x);
checkEq(List.of(1, 3, 6, 8, 10, 14), t.sorted(), "sorted, no duplicates");
checkEq(1, t.kth(1), "smallest");
checkEq(8, t.kth(4), "fourth");
checkEq(null, t.kth(7), "too large");
checkEq(null, t.kth(0), "k = 0");
checkEq(true, t.remove(8), "remove the root with two children");
checkEq(false, t.remove(8), "already gone");
checkEq(true, t.remove(10), "one child");
checkEq(true, t.remove(1), "leaf");
checkEq(List.of(3, 6, 14), t.sorted(), "after removing");
TreeSet<Integer> want = new TreeSet<>();
Random r = new Random(7);
IntTree u = new IntTree();
for (int i = 0; i < 3000; i++) {
  int x = r.nextInt(300);
  if (r.nextInt(3) > 0) { u.add(x); want.add(x); } else checkEq(want.remove(x), u.remove(x), "remove " + x);
}
checkEq(new ArrayList<>(want), u.sorted(), "3000 random operations");`, `class IntTree {
    private static class Node { int val; Node left, right; Node(int val) { this.val = val; } }
    private Node root;
    private boolean removed;
    void add(int x) { root = add(root, x); }
    private Node add(Node n, int x) {
        if (n == null) return new Node(x);
        if (x < n.val) n.left = add(n.left, x);
        else if (x > n.val) n.right = add(n.right, x);
        return n;
    }
    boolean remove(int x) {
        removed = false;
        root = remove(root, x);
        return removed;
    }
    private Node remove(Node n, int x) {
        if (n == null) return null;
        if (x < n.val) n.left = remove(n.left, x);
        else if (x > n.val) n.right = remove(n.right, x);
        else {
            removed = true;
            if (n.left == null) return n.right;
            if (n.right == null) return n.left;
            Node s = n.right;
            while (s.left != null) s = s.left;
            n.val = s.val;
            n.right = remove(n.right, s.val);
        }
        return n;
    }
    java.util.List<Integer> sorted() {
        java.util.List<Integer> out = new java.util.ArrayList<>();
        walk(root, out);
        return out;
    }
    private void walk(Node n, java.util.List<Integer> out) {
        if (n == null) return;
        walk(n.left, out);
        out.add(n.val);
        walk(n.right, out);
    }
    Integer kth(int k) {
        java.util.Deque<Node> st = new java.util.ArrayDeque<>();
        Node cur = root;
        while (cur != null || !st.isEmpty()) {
            while (cur != null) { st.push(cur); cur = cur.left; }
            cur = st.pop();
            if (--k == 0) return cur.val;
            cur = cur.right;
        }
        return null;
    }
}`],
  ['c', 'Rebuild from traversals', 'Write `class Rebuild` with `static String postorder(int[] pre, int[] in)`: given preorder and inorder of a tree with **distinct** values, return its postorder as values separated by one space (empty string for the empty tree). Throw `IllegalArgumentException` if the arrays have different lengths. O(n).', `class Rebuild {
    static String postorder(int[] pre, int[] in) {
        StringBuilder sb = new StringBuilder();
        for (int i = pre.length - 1; i >= 0; i--) sb.append(pre[i]).append(' ');
        return sb.toString().trim();
    }
}`, `checkEq("", Rebuild.postorder(new int[0], new int[0]), "empty");
checkEq("1 6 3 14 10 8", Rebuild.postorder(new int[]{8, 3, 1, 6, 10, 14}, new int[]{1, 3, 6, 8, 10, 14}), "BST");
checkEq("9 15 7 20 3", Rebuild.postorder(new int[]{3, 9, 20, 15, 7}, new int[]{9, 3, 15, 20, 7}), "not a BST");
checkEq("3 2 1", Rebuild.postorder(new int[]{1, 2, 3}, new int[]{3, 2, 1}), "left chain");
checkEq("3 2 1", Rebuild.postorder(new int[]{1, 2, 3}, new int[]{1, 2, 3}), "right chain");
checkEq("-1", Rebuild.postorder(new int[]{-1}, new int[]{-1}), "one node");
try { Rebuild.postorder(new int[]{1}, new int[0]); check(false, "different lengths must be refused"); } catch (IllegalArgumentException e) { check(true, "refused"); }`, `class Rebuild {
    static String postorder(int[] pre, int[] in) {
        if (pre.length != in.length) throw new IllegalArgumentException("different lengths");
        java.util.Map<Integer, Integer> at = new java.util.HashMap<>();
        for (int i = 0; i < in.length; i++) at.put(in[i], i);
        StringBuilder sb = new StringBuilder();
        walk(pre, at, new int[]{0}, 0, in.length - 1, sb);
        return sb.toString().trim();
    }
    private static void walk(int[] pre, java.util.Map<Integer, Integer> at, int[] next, int lo, int hi, StringBuilder sb) {
        if (lo > hi) return;
        int root = pre[next[0]++], mid = at.get(root);
        walk(pre, at, next, lo, mid - 1, sb);
        walk(pre, at, next, mid + 1, hi, sb);
        sb.append(root).append(' ');
    }
}`],
],
'heaps-top-k': [
  ['m', 'What does a min-heap guarantee?', ['The array is sorted', 'The smallest element is at the root', 'The left child is smaller than the right', 'The largest element is last'], 1, 'Parents are ≤ children; siblings have no order.'],
  ['m', 'In the array form (0-based), where are the children of position 4?', ['8 and 9', '5 and 6', '2 and 3', '9 and 10'], 3, '2 · 4 + 1 and 2 · 4 + 2.'],
  ['m', 'Where is the parent of position 6 (0-based)?', ['2', '3', '5', '1'], 0, '(6 − 1) / 2 = 2 with integer division.'],
  ['m', 'What is the cost of `PriorityQueue.remove(Object)`?', ['O(1)', 'O(log n)', 'O(n log n)', 'O(n)'], 3, 'The element has to be found by a linear search first.'],
  ['m', 'Why is heapify O(n)?', ['It sorts only half', 'Most nodes are near the leaves and can sink only a few levels', 'It uses hashing', 'The JIT removes the loop'], 1, 'The sum over the levels stays below n.'],
  ['m', 'Which heap finds the k SMALLEST elements of a stream?', ['Min-heap of size k', 'Two min-heaps', 'Max-heap of size k', 'Min-heap with all n elements only'], 2, 'The largest of the k candidates must be on top for eviction.'],
  ['m', 'Time and memory of top-k with a heap of size k?', ['O(n log k) and O(k)', 'O(n log n) and O(n)', 'O(k log n) and O(k)', 'O(n) and O(1)'], 0, 'Each of the n values causes at most one change in a heap of k.'],
  ['m', 'After the top-k loop with a min-heap, what does `peek()` return?', ['The largest value', 'The median', 'The smallest value of the input', 'The k-th largest value'], 3, 'It is the weakest of the k best.'],
  ['m', 'Default order of `new PriorityQueue<Integer>()`?', ['Insertion order', 'Smallest first', 'Largest first', 'Random'], 1, 'Natural order: a min-heap.'],
  ['m', 'Which comparator is safe for a max-heap of any int values?', ['`(a, b) -> b - a`', '`(a, b) -> a - b`', '`Comparator.reverseOrder()`', '`(a, b) -> -(a - b)`'], 2, 'Subtraction overflows for distant values.'],
  ['m', 'You change the salary of an object that is inside a `PriorityQueue`. What happens?', ['The queue does not notice and may return the wrong order', 'The queue reorders itself', 'ConcurrentModificationException', 'The object is removed'], 0, 'The heap is only repaired on add and poll along a single path.'],
  ['m', 'Merging k sorted lists with N elements in total costs …', ['O(N k)', 'O(N log N)', 'O(k log N)', 'O(N log k)'], 3, 'Every element passes once through a heap with at most k entries.'],
  ['m', 'Running median: which heap holds the smaller half?', ['A min-heap', 'A max-heap', 'Either one', 'A sorted list'], 1, 'Its largest value, the neighbour of the middle, must be on top.'],
  ['m', 'Which order do equal elements have when polled from a `PriorityQueue`?', ['Insertion order', 'Reverse insertion order', 'No guaranteed order', 'By hash code'], 2, 'Add a sequence number to the comparator if you need FIFO for ties.'],
  ['m', 'When is Reorganize String impossible for length n?', ['One letter occurs more than (n + 1) / 2 times', 'n is odd', 'There are more than 13 letters', 'Two letters have the same count'], 0, 'Then there are not enough other letters to separate the copies.'],
  ['m', 'Top K Frequent in O(n): which idea?', ['Two heaps', 'Binary search', 'Buckets indexed by frequency', 'A trie'], 2, 'A frequency lies between 1 and n, so counts can serve as positions.'],
  ['m', 'Which class is a thread-safe priority queue?', ['`PriorityBlockingQueue`', '`PriorityQueue`', '`ArrayBlockingQueue`', '`ConcurrentLinkedQueue`'], 0, 'It is unbounded; take() waits while it is empty.'],
  ['m', 'What does quickselect offer compared with a heap for the k-th largest?', ['A guaranteed O(n)', 'It works on streams', 'Stable order', 'O(n) on average, but it changes the array'], 3, 'The worst case is O(n²) with bad pivots.'],
  ['m', 'What does `add(null)` do on a `PriorityQueue`?', ['Adds it at the end', 'Throws NullPointerException', 'Is ignored', 'Returns false'], 1, 'null cannot be compared, and poll() uses null for “empty”.'],
  ['m', 'Which structure beats a heap when you must also remove arbitrary elements quickly?', ['`ArrayList`', '`ArrayDeque`', '`TreeSet` / `TreeMap`', '`LinkedList`'], 2, 'O(log n) for any element, and both ends are available.'],
  ['o', `PriorityQueue<Integer> pq = new PriorityQueue<>();
for (int x : new int[]{5, 3, 4, 1, 2}) pq.add(x);
System.out.println(pq);`, ['[1, 2, 3, 4, 5]', '[1, 2, 4, 5, 3]', '[5, 3, 4, 1, 2]', '[1, 3, 4, 5, 2]'], 1, 'toString shows the heap array. 1 climbs to the root, then 2 climbs past 3.'],
  ['o', `PriorityQueue<Integer> pq = new PriorityQueue<>(Comparator.reverseOrder());
pq.addAll(List.of(3, 9, 4));
pq.poll();
pq.add(5);
System.out.println(pq.poll() + " " + pq.poll());`, ['3 4', '9 5', '5 4', '4 5'], 2, 'Max-heap: 9 is removed first; of 3, 4, 5 the largest two follow.'],
  ['o', `PriorityQueue<Integer> pq = new PriorityQueue<>();
for (int x : new int[]{7, 2, 9, 4, 8}) { pq.add(x); if (pq.size() > 3) pq.poll(); }
System.out.println(pq.peek());`, ['7', '2', '9', '4'], 0, 'The three largest are 7, 8, 9; the smallest of them is on top.'],
  ['o', `PriorityQueue<Integer> pq = new PriorityQueue<>((a, b) -> b - a);
pq.add(Integer.MIN_VALUE);
pq.add(1);
System.out.println(pq.peek());`, ['1', '0', '2147483647', '-2147483648'], 3, 'compare(1, MIN_VALUE) = MIN_VALUE − 1 overflows to a positive number, so 1 does not climb.'],
  ['o', `PriorityQueue<String> pq = new PriorityQueue<>(Comparator.comparingInt(String::length).thenComparing(Comparator.naturalOrder()));
pq.addAll(List.of("pear", "fig", "apple", "kiwi"));
System.out.println(pq.poll() + " " + pq.poll() + " " + pq.poll());`, ['apple fig kiwi', 'fig pear kiwi', 'fig kiwi pear', 'apple kiwi pear'], 2, 'Length first (3, 4, 4, 5), then alphabetical: kiwi before pear.'],
  ['o', `PriorityQueue<Integer> low = new PriorityQueue<>(Comparator.reverseOrder()), high = new PriorityQueue<>();
for (int x : new int[]{6, 1, 9, 3, 7}) {
  low.add(x); high.add(low.poll());
  if (high.size() > low.size()) low.add(high.poll());
}
System.out.println(low.peek() + " " + high.peek());`, ['6 7', '3 6', '7 9', '1 9'], 0, 'low holds 1, 3, 6 and high holds 7, 9: the median is 6.'],
  ['o', `int[] h = {1, 3, 2, 7, 4, 5};
boolean ok = true;
for (int i = 1; i < h.length; i++) ok &= h[(i - 1) / 2] <= h[i];
System.out.println(ok + " " + h[(5 - 1) / 2]);`, ['false 2', 'true 3', 'false 3', 'true 2'], 3, 'Every parent is ≤ its child; the parent of position 5 is position 2 with value 2.'],
  ['o', `record Job(String name, int prio) {}
public class Main {
  public static void main(String[] args) {
    java.util.PriorityQueue<Job> pq = new java.util.PriorityQueue<>(java.util.Comparator.comparingInt(Job::prio).reversed());
    pq.add(new Job("mail", 1)); pq.add(new Job("backup", 5)); pq.add(new Job("report", 3));
    System.out.println(pq.poll().name() + " " + pq.size());
  }
}`, ['mail 2', 'backup 2', 'report 2', 'backup 3'], 1, 'reversed() makes the highest priority come first; poll removes it.'],
  ['o', `class Task { int prio; Task(int p) { prio = p; } }
public class Main {
  public static void main(String[] args) {
    java.util.PriorityQueue<Task> pq = new java.util.PriorityQueue<>((a, b) -> Integer.compare(a.prio, b.prio));
    Task a = new Task(1), b = new Task(5), c = new Task(9);
    pq.add(a); pq.add(b); pq.add(c);
    c.prio = 0;
    System.out.println(pq.peek().prio);
  }
}`, ['0', '1', '9', '5'], 1, 'The heap does not notice the change; a is still at the root, although c is smaller now.'],
  ['o', `PriorityQueue<int[]> pq = new PriorityQueue<>((p, q) -> Integer.compare(p[0], q[0]));
int[][] lists = {{1, 5}, {2, 3}};
for (int i = 0; i < 2; i++) pq.add(new int[]{lists[i][0], i, 0});
StringBuilder sb = new StringBuilder();
while (!pq.isEmpty()) {
  int[] e = pq.poll();
  sb.append(e[0]);
  if (e[2] == 0) pq.add(new int[]{lists[e[1]][1], e[1], 1});
}
System.out.println(sb);`, ['1523', '1253', '1235', '1325'], 2, 'After each output the next element of the same list enters the heap.'],
  ['o', `PriorityQueue<Integer> pq = new PriorityQueue<>(List.of(4, 8, 6));
System.out.println(pq.poll() + " " + pq.peek() + " " + pq.poll() + " " + pq.size());`, ['4 6 6 1', '4 6 8 1', '8 6 6 1', '4 8 8 1'], 0, 'peek does not remove: 4, then twice 6; only 8 is left.'],
  ['o', `PriorityQueue<Double> pq = new PriorityQueue<>((a, b) -> (int) (a - b));
pq.add(0.9); pq.add(0.3); pq.add(0.6);
System.out.println(pq.poll());`, ['0.3', '0.6', '0', '0.9'], 3, '(int) of a difference below 1 is 0: all are “equal”, and the first one stays on top. Use Double.compare.'],
  ['t', 'Why do you use a min-heap to find the k largest elements?', 'I keep the k best elements seen so far, and with each new element the question is whether it beats the weakest of them. So the weakest must be quickly accessible, and that is the root of a min-heap. If the new element is larger than peek(), I poll the root and add the new one. At the end the heap holds the k largest, and its root is the k-th largest.\nWith a max-heap of size k the strongest would be on top, and I could not find the one to evict. A max-heap of all n elements also works, building in O(n) and k polls in O(k log n), but it needs all data in memory. The small heap costs O(n log k) time and O(k) memory and works on a stream.'],
  ['t', 'Explain how a binary heap is stored and how add and poll work.', 'It is a complete binary tree written level by level into an array. The children of i are at 2i + 1 and 2i + 2, the parent at (i − 1) / 2, so there are no node objects or references, and neighbours are close in memory. The order rule only says that a parent is not larger than its children.\nadd writes the element at the end and swaps it upwards while it is smaller than its parent. poll takes the root, puts the last element there and lets it sink by swapping with the smaller child. Both follow one path of length log₂ n. peek is O(1). Because siblings are not ordered, a search is O(n), and printing the array does not give a sorted sequence.'],
  ['t', 'Building a heap takes O(n), adding n elements takes O(n log n). How can that be?', 'When adding one after the other, elements climb. Half of all elements end at the bottom level, so in the worst case (each new element is the smallest) about n/2 of them climb log n levels: O(n log n). Heapify works the other way round: it starts at the last parent and lets nodes sink. The many nodes at the bottom sink 0 or 1 levels, and only the root can sink log n levels.\nThe sum n/4 · 1 + n/8 · 2 + n/16 · 3 + … converges to less than n. In Java, new PriorityQueue<>(collection) does this. It takes no comparator, so with my own order I add one by one, which on random data is nearly linear too, because a new element climbs only few levels on average.'],
  ['t', 'What can go wrong with comparators in a PriorityQueue?', 'First the subtraction: (a, b) -> b - a overflows for distant values, the sign is wrong, and the queue returns the wrong element without an exception. I use Integer.compare or Comparator.comparingInt. Similarly, casting a double difference to int makes close values equal; Double.compare is right.\nSecond the direction: natural order is a min-heap, and reversed() applies to the whole chain built so far, including thenComparing before it. Third, mutable keys: if a field used in the comparator changes while the element is inside, the heap is silently broken. Fourth, ties: the order of equal elements is not defined; if I need FIFO I add a sequence number as the second criterion.'],
  ['t', 'Design a component that returns the median of a stream of numbers at any time.', 'I use two heaps: a max-heap for the smaller half and a min-heap for the larger half. When adding, I put the number into the lower heap, move its maximum to the upper heap, and if the upper one is now larger, move its minimum back. This keeps two invariants: everything below is ≤ everything above, and the sizes differ by at most one. The median is the top of the larger heap or the mean of both tops. Adding is O(log n), reading is O(1), memory is O(n).\nFollow-ups: for values from 0 to 100, a counting array with 101 cells needs constant memory. For a sliding window I need removal, so two TreeMaps with counts or lazy deletion. For a very large stream an approximation such as a t-digest is sufficient. And for the mean I avoid int overflow.'],
  ['t', 'The interviewer asks “why not simply sort?”. What do you answer for the k-th largest element?', 'For a single question on data that is in memory, sorting is a good answer: Arrays.sort and one index access, O(n log n), and very fast in practice. I would mention it first. The heap of size k costs O(n log k) and O(k) memory; it wins if k is small, if the data arrives as a stream or if it does not fit into memory. Quickselect is O(n) on average and works in place, but it changes the array and has an O(n²) worst case, which a random pivot makes unlikely.\nSo I ask: how large are n and k, is it a one-off question, may I modify the array, does new data keep arriving? Then I choose. In production code I would take the simplest version that meets the requirement and measure before optimising.'],
  ['t', 'How would you find the 100 most frequent search terms of the day if the logs are spread over 50 servers?', 'If all terms fit into memory after counting, each server counts its terms and sends the counts, partitioned by the hash of the term, to a few reducers. It is important that each term is completely counted in one place. Each reducer keeps its top 100 with a min-heap, and a last step merges these lists into one top 100.\nSending only the local top 100 of each server would be wrong: a term can be in place 101 everywhere and still be globally first. If the exact number is not needed, a Count-Min Sketch with a heap of candidates needs constant memory, and sketches of different servers can be added. For a sliding window I keep one sketch or map per minute and combine them.'],
  ['t', 'How do schedulers use heaps, for example in the JDK?', 'A scheduler has to know which task is due next. ScheduledThreadPoolExecutor keeps its tasks in a DelayedWorkQueue, a binary heap ordered by due time, with a sequence number for ties. The worker looks at the top, waits until its time has come and takes it. Inserting costs O(log n). DelayQueue offers the same as a public class, Timer uses a heap as well.\nA detail of the JDK version: every task stores its index in the heap array, so that a cancelled task can be removed in O(log n) rather than O(n). By default cancelled tasks stay in the queue until they are due, unless setRemoveOnCancelPolicy(true) is set. For very many short timeouts, systems like Netty use a hashed timer wheel with O(1) instead.'],
  ['t', 'How do you handle changing priorities, for example in Dijkstra’s algorithm?', 'PriorityQueue has no operation “decrease key”. remove(Object) and a new add would work but cost O(n) for the search. The usual solution is lazy deletion: I simply add a new entry with the better priority and leave the old one inside. When polling I check whether the entry is outdated, for example because its distance is larger than the best one known, and skip it.\nThe heap then grows to the number of edges rather than nodes, so the cost is O(E log E), which equals O(E log V). If that is too much, an indexed heap keeps a map from element to position and can sift up directly. A TreeSet of (distance, node) pairs also allows removal in O(log n), as long as the comparator distinguishes nodes with equal distances.'],
  ['t', 'Explain external sorting: a 100 GB file, 4 GB of memory.', 'I read blocks that fit into memory, for example 2 GB, sort each one and write it as a sorted run: about 50 files. Then I merge all runs at once with a min-heap. The heap holds one entry per run: its current line and the index of the run. I poll the smallest, write it to the output and read the next line from the same run. The total cost is O(N log k) comparisons plus two complete passes over the disk.\nBuffers are what makes it fast: each run gets a read buffer of several megabytes so that the disk reads sequentially. If there were thousands of runs, I would merge in several rounds, because of open files and small buffers. Equal keys can keep their order if the run index is the second criterion. This is how databases sort large results and how the sort command works.'],
  ['c', 'K closest points', 'Write `class Points` with `static int[][] closest(int[][] points, int k)`: the k points `{x, y}` nearest to (0, 0), ordered by distance, then by x, then by y. 0 ≤ k ≤ length. Coordinates up to 10⁹ in size, so watch for overflow. Use a heap of at most k + 1 elements.', `class Points {
    static int[][] closest(int[][] points, int k) {
        int[][] copy = points.clone();
        java.util.Arrays.sort(copy, (a, b) -> (a[0] * a[0] + a[1] * a[1]) - (b[0] * b[0] + b[1] * b[1]));
        return java.util.Arrays.copyOf(copy, k);
    }
}`, `checkEq("[[-2, 2]]", Arrays.deepToString(Points.closest(new int[][]{{1, 3}, {-2, 2}}, 1)), "classic");
checkEq("[]", Arrays.deepToString(Points.closest(new int[][]{{1, 1}}, 0)), "k = 0");
checkEq("[[-1, 0], [0, -1], [0, 1], [1, 0]]", Arrays.deepToString(Points.closest(new int[][]{{1, 0}, {0, 1}, {-1, 0}, {5, 5}, {0, -1}}, 4)), "ties by x, then y");
checkEq("[[3, 4], [1000000000, 1000000000]]", Arrays.deepToString(Points.closest(new int[][]{{1_000_000_000, 1_000_000_000}, {3, 4}}, 2)), "large coordinates");
checkEq("[[50000, 0]]", Arrays.deepToString(Points.closest(new int[][]{{60000, 0}, {50000, 0}}, 1)), "beyond int");`, `class Points {
    private static long dist(int[] p) { return (long) p[0] * p[0] + (long) p[1] * p[1]; }
    static int[][] closest(int[][] points, int k) {
        java.util.Comparator<int[]> near = java.util.Comparator.<int[]>comparingLong(Points::dist)
                .thenComparingInt(p -> p[0]).thenComparingInt(p -> p[1]);
        java.util.PriorityQueue<int[]> pq = new java.util.PriorityQueue<>(near.reversed());
        for (int[] p : points) {
            pq.add(p);
            if (pq.size() > k) pq.poll();
        }
        int[][] out = new int[pq.size()][];
        for (int i = out.length - 1; i >= 0; i--) out[i] = pq.poll();
        return out;
    }
}`],
  ['c', 'Running median', 'Write `class RunningMedian` with `void add(int x)` in O(log n) and `double median()` in O(1). For an even count return the mean of the two middle values. `median()` on an empty object throws `IllegalStateException`. Extreme int values must work.', `class RunningMedian {
    private final java.util.List<Integer> all = new java.util.ArrayList<>();
    void add(int x) { all.add(x); }
    double median() { return all.get(all.size() / 2); }
}`, `RunningMedian m = new RunningMedian();
try { m.median(); check(false, "empty must throw"); } catch (IllegalStateException e) { check(true, "empty"); }
int[] in = {5, 2, 8, 1, 9};
double[] want = {5, 3.5, 5, 3.5, 5};
for (int i = 0; i < in.length; i++) { m.add(in[i]); checkEq(want[i], m.median(), "after " + in[i]); }
RunningMedian big = new RunningMedian();
big.add(Integer.MAX_VALUE); big.add(Integer.MAX_VALUE);
checkEq(2147483647.0, big.median(), "no overflow");
RunningMedian r = new RunningMedian();
List<Integer> sorted = new ArrayList<>();
Random rnd = new Random(3);
for (int i = 0; i < 1000; i++) {
  int x = rnd.nextInt(200) - 100;
  r.add(x); sorted.add(x); Collections.sort(sorted);
  int n = sorted.size();
  double w = n % 2 == 1 ? sorted.get(n / 2) : (sorted.get(n / 2 - 1) + sorted.get(n / 2)) / 2.0;
  checkEq(w, r.median() + 0.0, "random step " + i);
}
RunningMedian fast = new RunningMedian();
for (int i = 0; i < 300_000; i++) { fast.add(i); fast.median(); }
checkEq(149_999.5, fast.median(), "300 000 values");`, `class RunningMedian {
    private final java.util.PriorityQueue<Integer> low = new java.util.PriorityQueue<>(java.util.Comparator.reverseOrder());
    private final java.util.PriorityQueue<Integer> high = new java.util.PriorityQueue<>();
    void add(int x) {
        low.add(x);
        high.add(low.poll());
        if (high.size() > low.size()) low.add(high.poll());
    }
    double median() {
        if (low.isEmpty()) throw new IllegalStateException("no values");
        return low.size() > high.size() ? low.peek() : ((long) low.peek() + high.peek()) / 2.0;
    }
}`],
  ['c', 'Merge sorted lists', 'Write `class Merger` with `static java.util.List<Integer> merge(java.util.List<java.util.List<Integer>> lists)`: all elements of the ascending lists in one ascending list, O(N log k). Lists may be empty. Do not change the input (it may be immutable) and do not sort everything.', `class Merger {
    static java.util.List<Integer> merge(java.util.List<java.util.List<Integer>> lists) {
        java.util.List<Integer> out = new java.util.ArrayList<>();
        for (java.util.List<Integer> l : lists) out.addAll(l);
        return out;
    }
}`, `checkEq(List.of(), Merger.merge(List.of()), "no lists");
checkEq(List.of(), Merger.merge(List.of(List.of(), List.of())), "empty lists");
checkEq(List.of(1, 1, 2, 3, 4, 4, 5, 6), Merger.merge(List.of(List.of(1, 4, 5), List.of(1, 3, 4), List.of(2, 6))), "classic");
checkEq(List.of(Integer.MIN_VALUE, 0, Integer.MAX_VALUE), Merger.merge(List.of(List.of(Integer.MAX_VALUE), List.of(Integer.MIN_VALUE, 0))), "extreme values");
List<List<Integer>> many = new ArrayList<>();
List<Integer> want = new ArrayList<>();
for (int i = 0; i < 500; i++) { List<Integer> l = new ArrayList<>(); for (int j = 0; j < 100; j++) l.add(j * 500 + i); many.add(l); }
for (int i = 0; i < 50_000; i++) want.add(i);
checkEq(want, Merger.merge(many), "500 lists");`, `class Merger {
    private record Entry(int value, java.util.Iterator<Integer> rest) {}
    static java.util.List<Integer> merge(java.util.List<java.util.List<Integer>> lists) {
        java.util.PriorityQueue<Entry> pq = new java.util.PriorityQueue<>(java.util.Comparator.comparingInt(Entry::value));
        for (java.util.List<Integer> l : lists) {
            java.util.Iterator<Integer> it = l.iterator();
            if (it.hasNext()) pq.add(new Entry(it.next(), it));
        }
        java.util.List<Integer> out = new java.util.ArrayList<>();
        while (!pq.isEmpty()) {
            Entry e = pq.poll();
            out.add(e.value());
            if (e.rest().hasNext()) pq.add(new Entry(e.rest().next(), e.rest()));
        }
        return out;
    }
}`],
],
'tries': [
  ['m', 'What does a node of a trie stand for?', ['A complete word', 'A prefix', 'A hash code', 'A letter frequency'], 1, 'The path from the root to the node spells the prefix.'],
  ['m', 'What is the end flag for?', ['To mark that a word stops at this node', 'To mark leaves', 'To stop the recursion', 'To mark deleted nodes'], 0, 'A word can end at an inner node, such as “car” before “card”.'],
  ['m', 'Time to check a word of length L in a trie with n words?', ['O(log n)', 'O(n)', 'O(L)', 'O(n · L)'], 2, 'One step per character, independent of n.'],
  ['m', 'Which statement about exact lookup is honest?', ['A trie beats a HashSet, because hashing is O(n)', 'Both read all L characters, and the HashSet is usually faster in practice', 'A trie is O(1)', 'A HashSet needs O(log n)'], 1, 'The trie follows one reference per letter, often with cache misses.'],
  ['m', 'Which standard class can list all words with a prefix without a scan of everything?', ['`HashSet`', '`ArrayList`', '`LinkedHashSet`', '`TreeSet` with `subSet`'], 3, 'Words with a common prefix are neighbours in sorted order.'],
  ['m', 'Main disadvantage of `Node[26]` for children?', ['Slow access', 'Memory: most places are null', 'It cannot be cloned', 'It needs boxing'], 1, 'About 120 bytes per node, even with a single child.'],
  ['m', '`child[c - \'a\']` is called with the letter `É`. What happens?', ['The letter is ignored', 'null is returned', 'ArrayIndexOutOfBoundsException', 'It is treated as e'], 2, 'The code point lies outside of a to z: normalise the input or use a map.'],
  ['m', 'How do you count words with a given prefix in O(L)?', ['Keep a counter in every node that is raised on insert', 'Collect the subtree and count', 'Sort the words', 'Use the end flag'], 0, 'The counter says how many words pass through the node.'],
  ['m', 'When can a node be cut off during removal of a word?', ['Always', 'If it has the end flag', 'If it is not the root', 'If no other word passes through it'], 3, 'With a pass counter: as soon as it drops to 0.'],
  ['m', 'Worst case for a wildcard pattern with d dots?', ['O(d)', 'Up to 26ᵈ branches, limited by the size of the trie', 'O(L²)', 'O(log 26)'], 1, 'Every dot tries all children.'],
  ['m', 'Why does Word Search II use a trie rather than one search per word?', ['Common beginnings are searched once, and dead ends stop early', 'It needs no recursion', 'The board becomes smaller', 'It finds longer words'], 0, 'If the letter has no child, no word continues in this direction.'],
  ['m', 'Word Search II: why set `node.word = null` after a hit?', ['To save memory', 'To mark the cell', 'To avoid reporting the same word twice', 'To end the search'], 2, 'The word may be found again along another path.'],
  ['m', 'In a binary trie for maximum XOR, which child do you prefer?', ['The same bit', 'The one with more numbers', 'Always 1', 'The opposite bit'], 3, 'Different bits give a 1 in the XOR, and higher bits weigh most.'],
  ['m', 'Why is the greedy choice in maximum XOR correct?', ['The numbers are sorted', 'All bits have equal weight', 'A higher bit is worth more than all lower bits together', 'It tries both'], 2, '2ᵏ is larger than the sum of all smaller powers of two.'],
  ['m', 'What does a radix tree do differently?', ['It merges chains with a single child into one edge', 'It stores only numbers', 'It balances itself', 'It hashes the edges'], 0, 'Fewer nodes, less memory, same principle.'],
  ['m', 'IP routing with several matching networks: which one wins?', ['The first inserted', 'The longest matching prefix', 'The shortest prefix', 'The one with the lowest address'], 1, 'The most specific network: remember the last route on the way down.'],
  ['m', 'Autocomplete shall return the ten most popular words for short prefixes quickly. What helps most?', ['A deeper recursion', 'A HashMap for children', 'Sorting on each query', 'Storing the top ten in each node'], 3, 'Then the query costs only the walk to the node.'],
  ['m', 'Many threads read a trie, which is rebuilt each night. Which design is simple and safe?', ['synchronized on each method', 'A lock per node', 'Build a new trie and replace a `volatile` reference', 'Thread.sleep during the rebuild'], 2, 'Readers see either the old or the complete new trie, without locks.'],
  ['m', 'Word Break with a HashSet: which simple limit removes most of the useless work?', ['Only try lengths up to the longest word', 'Only try even lengths', 'Sort the dictionary', 'Start with the longest text'], 0, 'Longer substrings cannot be in the set.'],
  ['m', 'What does `startsWith("")` return on a trie implementation with `find`?', ['An exception', 'false', 'null', 'true, since the root is found'], 3, 'The empty prefix leads to the root; clarify the case with an empty trie.'],
  ['o', `TreeSet<String> s = new TreeSet<>(List.of("dog", "care", "car", "cat", "card"));
System.out.println(s.subSet("car", "cas"));`, ['[car, card, care]', '[car, card, care, cat]', '[card, care]', '[car]'], 0, 'subSet includes the lower and excludes the upper limit; all words with “car” lie in between.'],
  ['o', `import java.util.*;
class Node { Map<Character, Node> next = new TreeMap<>(); boolean end; }
public class Main {
  public static void main(String[] args) {
    Node root = new Node();
    for (String w : List.of("to", "tea", "ten", "to")) {
      Node n = root;
      for (char c : w.toCharArray()) n = n.next.computeIfAbsent(c, k -> new Node());
      n.end = true;
    }
    System.out.println(root.next.size() + " " + root.next.get('t').next.keySet());
  }
}`, ['3 [e, o]', '1 [e, o]', '1 [o, e]', '4 [o, e, e, o]'], 1, 'All words share t; below it there are e and o, sorted by the TreeMap.'],
  ['o', `class Node { Node[] c = new Node[26]; boolean end; }
public class Main {
  static int nodes = 0;
  static void add(Node n, String w) {
    for (char ch : w.toCharArray()) {
      if (n.c[ch - 'a'] == null) { n.c[ch - 'a'] = new Node(); nodes++; }
      n = n.c[ch - 'a'];
    }
    n.end = true;
  }
  public static void main(String[] args) {
    Node root = new Node();
    for (String w : new String[]{"car", "card", "care", "cat"}) add(root, w);
    System.out.println(nodes);
  }
}`, ['14', '4', '6', '7'], 2, 'c, a, r, d, e, t: shared beginnings are stored once.'],
  ['o', `class Node { Node[] c = new Node[26]; }
public class Main {
  public static void main(String[] args) {
    Node root = new Node(), n = root;
    for (char ch : "card".toCharArray()) n = n.c[ch - 'a'] = new Node();
    n = root;
    for (char ch : "car".toCharArray()) n = n.c[ch - 'a'];
    System.out.println(n != null);
  }
}`, ['false', 'null', 'A NullPointerException', 'true'], 3, 'The path car exists as a prefix of card. Without an end flag you cannot tell that it is no word.'],
  ['o', `System.out.println(('d' - 'a') + " " + (char) ('a' + 4) + " " + ('a' + 4));`, ['3 e e', '3 e 101', 'd e 101', '3 101 101'], 1, 'char arithmetic yields int: only the cast makes a letter of 101 again.'],
  ['o', `String s = "aab";
Set<String> dict = Set.of("a", "ab");
boolean[] ok = new boolean[s.length() + 1];
ok[0] = true;
for (int i = 1; i <= s.length(); i++)
  for (int j = 0; j < i; j++)
    if (ok[j] && dict.contains(s.substring(j, i))) ok[i] = true;
System.out.println(Arrays.toString(ok));`, ['[true, true, true, true]', '[true, true, false, true]', '[true, false, true, true]', '[true, true, true, false]'], 0, 'a | a | and a | ab: all lengths from 0 to 3 can be cut.'],
  ['o', `int x = 5, y = 25;
System.out.println(Integer.toBinaryString(x ^ y) + " " + (x ^ y));`, ['11101 29', '00001 1', '11100 28', '10100 20'], 2, '00101 ^ 11001 = 11100 = 28.'],
  ['o', `int v = 0;
for (String p : "10.1.0.0".split("[.]")) v = v << 8 | Integer.parseInt(p);
System.out.println((v >>> 24) + " " + (v >>> 16 & 255));`, ['10 0', '1 10', '0 10', '10 1'], 3, 'The first part ends up in the top 8 bits, the second in the next 8.'],
  ['o', `System.out.println("10.1.0.0".split(".").length);`, ['4', '1', '0', '3'], 2, 'split takes a regex: “.” matches every character, and trailing empty parts are dropped. Use "[.]".'],
  ['o', `class Node { Node[] c = new Node[26]; int pass; }
public class Main {
  public static void main(String[] args) {
    Node root = new Node();
    for (String w : new String[]{"bee", "bear", "bat", "be"}) {
      Node n = root;
      for (char ch : w.toCharArray()) { if (n.c[ch - 'a'] == null) n.c[ch - 'a'] = new Node(); n = n.c[ch - 'a']; n.pass++; }
    }
    Node b = root.c[1];
    System.out.println(b.pass + " " + b.c[4].pass);
  }
}`, ['4 3', '1 1', '4 2', '3 4'], 0, 'All four words pass b, and bee, bear and be pass be.'],
  ['o', `StringBuilder sb = new StringBuilder("ca");
for (char c : new char[]{'r', 't'}) {
  sb.append(c);
  System.out.print(sb + " ");
  sb.setLength(sb.length() - 1);
}
System.out.println(sb);`, ['car cart cart', 'car cat ca', 'car cat cat', 'car car ca'], 1, 'setLength takes the last letter back, so the next child starts from the same prefix.'],
  ['o', `List<String> w = new ArrayList<>(List.of("flower", "flow", "flight"));
Collections.sort(w);
String a = w.get(0), b = w.get(w.size() - 1);
int i = 0;
while (i < a.length() && i < b.length() && a.charAt(i) == b.charAt(i)) i++;
System.out.println(a.substring(0, i));`, ['flow', 'f', 'flight', 'fl'], 3, 'After sorting, only the first (flight) and last (flower) word need to be compared.'],
  ['t', 'What is a trie, and when do you prefer it to a hash set?', 'A trie is a tree in which each edge carries a character and each node stands for a prefix; a flag marks the nodes at which a word ends. Inserting and searching take one step per character, so O(L), independent of the number of words. Words with the same beginning share nodes.\nFor exact lookup I use a HashSet: it is also O(L) because of the hash, needs less memory and has fewer cache misses. I use the trie when the question is about prefixes and the search goes step by step: autocomplete, wildcards, finding many words on a board, longest prefix match. For a simple “all words with this prefix” with changing data, a TreeSet with subSet is often sufficient and needs no code of my own.'],
  ['t', 'How would you store the children of a trie node, and what does it cost?', 'For a fixed small alphabet an array: Node[26] gives the fastest access, but costs 16 bytes of header plus 26 · 4 bytes of references, about 120 bytes per node, mostly null. With a million nodes that is more than 100 MB. For arbitrary characters I take a Map<Character, Node>: only existing children need space, with boxing and slower access. A TreeMap provides alphabetical order.\nIf memory is decisive, I merge chains with one child into a radix tree, or I use a sorted array of all words with binary search if the data rarely changes. I also ask whether upper case, accents or emoji occur, since `c - ‘a’` fails outside of a to z, and whether normalising is permitted.'],
  ['t', 'Design the core of an autocomplete function with the ten most popular suggestions.', 'I separate reading and writing. For reading I have a trie whose nodes store the finished top ten list for their prefix. A query walks at most as many steps as letters were typed and returns the list: no search through the subtree. For short prefixes the results can be cached in addition, because they are asked for most often.\nSearch terms are written to a log and counted in batches or a stream. From the counts I build a new trie at intervals and publish it by swapping a volatile reference, so that readers need no locks. If one machine is not enough, I partition by prefix, taking into account that some letters are much more frequent. I would also mention filtering of undesired terms, a debounce in the client and language variants.'],
  ['t', 'Explain Word Search II: finding many words on a board.', 'All words go into a trie. From every cell I start a depth-first search that takes along the current trie node. If the letter of the cell has no child in the trie, I stop immediately, as no word begins like this. If the node carries a word, I record it and delete it from the node, so it is reported once. During the search the cell is marked, for example with #, and restored afterwards.\nWithout the trie I would search each word separately: words · cells · 3^L. With it, common beginnings are processed once and dead ends are cut early. The upper limit is cells · 4 · 3^(L−1), where L is the longest word. As a further improvement I remove trie leaves that have already been found.'],
  ['t', 'How do you remove a word from a trie correctly?', 'First I check that the word exists; otherwise counters would be damaged. With a pass counter per node I then walk along the word and decrease the counter of each node. As soon as one becomes 0, no other word uses this path, and I set the reference in its parent to null: the rest is released for the garbage collector. If I reach the end, I clear the end flag or lower the end counter.\nWithout counters I do it recursively: go to the end, clear the flag, and on the way back remove a child if it has neither children nor a flag. Special cases are a word that is a prefix of another (car with card: only clear the flag) and one that has another word as prefix (card with car: remove only d).'],
  ['t', 'How does a router find the way for an IP address, and what does a trie have to do with it?', 'The routing table contains networks such as 10.0.0.0/8 and 10.1.0.0/16, that is, bit prefixes of different lengths. Several can match one address, and the longest prefix wins, because it is the most specific. In a binary trie each network is a path with as many steps as its prefix length, and the end node carries the target.\nFor a lookup I follow the bits of the address from the top and remember the last target seen. If the path ends, that target is the answer; the default route 0.0.0.0/0 sits at the root. That is at most 32 steps for IPv4 and 128 for IPv6. Real implementations compress chains or read several bits per step, and hardware uses TCAM memory that compares all entries at once.'],
  ['t', 'Solve Word Break and discuss the complexity of different approaches.', 'The plain recursion tries each dictionary word at the beginning and continues with the rest. It repeats the same rests and is exponential for a text like aaaa…b. With memoisation or a boolean array it becomes polynomial: ok[i] is true if there is a j < i with ok[j] and the text from j to i in the dictionary. With a HashSet that is O(n²) substrings, each costing up to O(n).\nI limit the inner loop to the length of the longest word: O(n · Lmax) substrings. With a trie I walk from i to the right and stop when no word continues, without creating substrings: O(n · Lmax) character steps. If all sentences are required (Word Break II), I return lists, use memoisation per position and mention that the output itself can be exponential.'],
  ['t', 'How would you make a trie usable by many threads?', 'I first ask for the ratio of reading to writing. A dictionary is typically read a lot and changed rarely. Then I build a new trie in the background and publish it by writing one volatile reference. Readers fetch the reference once at the beginning and work with an unchanged structure: no locks, no half-finished states. The cost is twice the memory while rebuilding.\nIf changes have to be visible at once, a ReentrantReadWriteLock around the whole structure is the simple solution. With a ConcurrentHashMap as children and computeIfAbsent, insertions can run in parallel; the end flag must then be volatile. Removing nodes is the difficult part there, because another thread may just be extending the same path, so I would only clear the flag and clean up during a rebuild.'],
  ['t', 'Why can a trie be slower than its O(L) suggests?', 'Big O counts steps, but not their price. Every step follows a reference to another object that may lie anywhere on the heap. If it is not in the CPU cache, one access costs around 100 ns instead of 1 ns. A word of ten letters can thus cost a microsecond. A HashSet computes the hash over a contiguous byte array (a String caches it later) and then makes two or three accesses.\nIn addition, many small objects with arrays increase memory use and the work of the garbage collector. Countermeasures are a radix tree with fewer nodes, children in parallel int arrays instead of objects, or a sorted array with binary search. I would measure with JMH using realistic words before I replaced a HashSet or TreeSet.'],
  ['t', 'How do you find the two numbers with the maximum XOR in an array?', 'The direct solution compares all pairs: O(n²). With a binary trie it becomes O(31 · n). I insert each number from bit 30 down to bit 0. Then I search the best partner for each number: at each bit I prefer the child with the opposite bit, since that contributes a 1 to the result; if it does not exist I take the same one.\nGreedy is correct, because a 1 at a higher position is worth more than ones at all lower positions together. Non-negative ints need 31 bits, negative ones 32 with the unsigned interpretation. Instead of the trie there is also a solution with a HashSet of prefixes, which determines the answer bit by bit: for each bit it checks whether two prefixes exist whose XOR reaches the desired value.'],
  ['c', 'A counting trie', 'Write `class WordTrie` for words of `a`–`z` with `void insert(String w)`, `int count(String w)` (how often it was inserted), `int countPrefix(String p)` (inserted words that start with p, with repetitions) and `boolean erase(String w)`: removes one copy, false if there is none. All O(length).', `class WordTrie {
    private final java.util.Set<String> words = new java.util.HashSet<>();
    void insert(String w) { words.add(w); }
    int count(String w) { return words.contains(w) ? 1 : 0; }
    int countPrefix(String p) { int n = 0; for (String w : words) if (w.startsWith(p)) n++; return n; }
    boolean erase(String w) { return words.remove(w); }
}`, `WordTrie t = new WordTrie();
checkEq(0, t.countPrefix("a"), "empty");
checkEq(false, t.erase("a"), "nothing to erase");
for (String w : List.of("car", "card", "car", "care", "dog")) t.insert(w);
checkEq(2, t.count("car"), "twice");
checkEq(0, t.count("ca"), "only a prefix");
checkEq(4, t.countPrefix("car"), "car car card care");
checkEq(false, t.erase("ca"), "a prefix is no word");
checkEq(4, t.countPrefix("ca"), "failed erase must not change the counters");
checkEq(true, t.erase("car"), "one copy");
checkEq(1, t.count("car"), "one left");
checkEq(true, t.erase("car"), "second copy");
checkEq(1, t.count("card"), "card is still there");
checkEq(true, t.erase("card"), "card");
checkEq(1, t.countPrefix("car"), "care");
checkEq(0, t.countPrefix("card"), "path removed");
for (int i = 0; i < 200_000; i++) t.insert("zebra");
long sum = 0;
for (int i = 0; i < 200_000; i++) sum += t.countPrefix("ze");
checkEq(40_000_000_000L, sum, "counting must not walk the subtree");`, `class WordTrie {
    private static class Node { final Node[] child = new Node[26]; int pass, ends; }
    private final Node root = new Node();
    void insert(String w) {
        Node n = root;
        for (int i = 0; i < w.length(); i++) {
            int c = w.charAt(i) - 'a';
            if (n.child[c] == null) n.child[c] = new Node();
            n = n.child[c];
            n.pass++;
        }
        n.ends++;
    }
    private Node find(String p) {
        Node n = root;
        for (int i = 0; i < p.length() && n != null; i++) n = n.child[p.charAt(i) - 'a'];
        return n;
    }
    int count(String w) { Node n = find(w); return n == null ? 0 : n.ends; }
    int countPrefix(String p) { Node n = find(p); return n == null ? 0 : n.pass; }
    boolean erase(String w) {
        if (count(w) == 0) return false;
        Node n = root;
        for (int i = 0; i < w.length(); i++) {
            int c = w.charAt(i) - 'a';
            Node next = n.child[c];
            if (--next.pass == 0) { n.child[c] = null; return true; }
            n = next;
        }
        n.ends--;
        return true;
    }
}`],
  ['c', 'Search with wildcards', 'Write `class Dictionary` with `void add(String word)` and `boolean matches(String pattern)`. Words consist of `a`–`z`; in the pattern `.` stands for exactly one arbitrary letter.', `class Dictionary {
    private final java.util.Set<String> words = new java.util.HashSet<>();
    void add(String word) { words.add(word); }
    boolean matches(String pattern) { return words.contains(pattern); }
}`, `Dictionary d = new Dictionary();
checkEq(false, d.matches("a"), "empty dictionary");
for (String w : List.of("bad", "dad", "mad", "banana")) d.add(w);
checkEq(false, d.matches("pad"), "pad");
checkEq(true, d.matches("bad"), "bad");
checkEq(true, d.matches(".ad"), ".ad");
checkEq(true, d.matches("b.."), "b..");
checkEq(false, d.matches("ba"), "prefix only");
checkEq(false, d.matches(".."), "no word with two letters");
checkEq(true, d.matches("b.n.n."), "several dots");
checkEq(false, d.matches("b.n.n.."), "too long");
checkEq(true, d.matches("......"), "dots only");
checkEq(false, d.matches("....."), "five letters");
checkEq(false, d.matches("m.m"), "wrong end");`, `class Dictionary {
    private static class Node { final Node[] child = new Node[26]; boolean end; }
    private final Node root = new Node();
    void add(String word) {
        Node n = root;
        for (char c : word.toCharArray()) {
            if (n.child[c - 'a'] == null) n.child[c - 'a'] = new Node();
            n = n.child[c - 'a'];
        }
        n.end = true;
    }
    boolean matches(String pattern) { return match(root, pattern, 0); }
    private static boolean match(Node n, String p, int i) {
        if (n == null) return false;
        if (i == p.length()) return n.end;
        char c = p.charAt(i);
        if (c != '.') return match(n.child[c - 'a'], p, i + 1);
        for (Node ch : n.child) if (match(ch, p, i + 1)) return true;
        return false;
    }
}`],
  ['c', 'Longest prefix route', 'Write `class Router` with `void add(String prefix, String target)` and `String route(String number)`: the target of the **longest** registered prefix of `number`, or null. Prefixes consist of digits, and the empty prefix is a default route. Adding a prefix again replaces its target. A lookup must not depend on the number of prefixes.', `class Router {
    private final java.util.Map<String, String> routes = new java.util.LinkedHashMap<>();
    void add(String prefix, String target) { routes.put(prefix, target); }
    String route(String number) {
        for (var e : routes.entrySet()) if (number.startsWith(e.getKey())) return e.getValue();
        return null;
    }
}`, `Router r = new Router();
checkEq(null, r.route("49"), "no routes");
r.add("49", "Germany");
r.add("4930", "Berlin");
r.add("1", "USA");
checkEq("Berlin", r.route("49301234"), "longest wins");
checkEq("Germany", r.route("4989"), "shorter prefix");
checkEq("Germany", r.route("493"), "number ends before the longer prefix");
checkEq(null, r.route("33"), "nothing matches");
r.add("", "default");
checkEq("default", r.route("33"), "default route");
checkEq("default", r.route(""), "empty number");
checkEq("Berlin", r.route("4930"), "exact");
r.add("4930", "Berlin-2");
checkEq("Berlin-2", r.route("4930555"), "replaced");
for (int i = 0; i < 100_000; i++) r.add("7" + i, "t" + i);
int hits = 0;
for (int i = 0; i < 100_000; i++) if (r.route("7" + i).equals("t" + i)) hits++;
checkEq(100_000, hits, "100 000 prefixes");`, `class Router {
    private static class Node { final Node[] child = new Node[10]; String target; }
    private final Node root = new Node();
    void add(String prefix, String target) {
        Node n = root;
        for (char c : prefix.toCharArray()) {
            if (n.child[c - '0'] == null) n.child[c - '0'] = new Node();
            n = n.child[c - '0'];
        }
        n.target = target;
    }
    String route(String number) {
        Node n = root;
        String best = n.target;
        for (int i = 0; i < number.length(); i++) {
            n = n.child[number.charAt(i) - '0'];
            if (n == null) break;
            if (n.target != null) best = n.target;
        }
        return best;
    }
}`],
],
'graphs-bfs-dfs': [
  ['m', 'What is the first thing to state when solving a graph problem?', ['The time limit', 'What the nodes and what the edges are', 'That you use recursion', 'The number of colours'], 1, 'Most tasks do not mention a graph; finding it is half of the solution.'],
  ['m', 'Which walk finds the path with the fewest edges?', ['BFS', 'DFS', 'Both always', 'Neither without weights'], 0, 'BFS reaches nodes in order of their distance.'],
  ['m', 'Cost of BFS or DFS with an adjacency list?', ['O(V²)', 'O(V · E)', 'O(E log V)', 'O(V + E)'], 3, 'Each node is processed once, each edge is looked at once or twice.'],
  ['m', 'BFS marks nodes only when they are taken from the queue. Consequence?', ['Wrong distances', 'An endless loop in every graph', 'None', 'The same node can enter the queue many times'], 3, 'The result remains right, but time and memory can explode.'],
  ['m', 'Memory of a boolean matrix for 100 000 nodes?', ['About 10 GB', 'About 10 MB', 'About 100 KB', 'About 1 GB'], 0, '10⁵ · 10⁵ = 10¹⁰ booleans of one byte each.'],
  ['m', 'How do you count connected components?', ['Count the edges', 'V − 1', 'Count how often the outer loop must start a new search', 'Count the leaves'], 2, 'Each search covers precisely one component.'],
  ['m', 'Why can a recursive flood fill fail on a 1000 × 1000 grid?', ['The recursion can be up to a million calls deep', 'char arrays are immutable', 'It visits cells twice', 'It needs O(n²) time'], 0, 'StackOverflowError; use a queue or an explicit stack.'],
  ['m', 'Rotting Oranges: how do you start?', ['One BFS per rotten orange', 'DFS from the first fresh one', 'With all rotten oranges in the queue at distance 0', 'By sorting the cells'], 2, 'The waves spread at once, and the nearest source arrives first.'],
  ['m', 'Undirected graph, DFS meets a visited neighbour. When is it a cycle?', ['Always', 'If it is not the node we came from', 'If it is the parent', 'Never'], 1, 'The way back over the same edge is no cycle.'],
  ['m', 'Directed graph: which neighbour proves a cycle?', ['Any visited one', 'A black (finished) one', 'A white one', 'A grey one, still on the current path'], 3, 'An edge to a finished node only shows that two ways lead there.'],
  ['m', 'When is a connected graph with V nodes a tree?', ['If it has exactly V − 1 edges', 'If it has V edges', 'If every node has two neighbours', 'If it is bipartite'], 0, 'Fewer edges cannot connect it, one more closes a cycle.'],
  ['m', 'A graph is bipartite if and only if …', ['it has no cycle', 'it is connected', 'it has no cycle of odd length', 'V is even'], 2, 'Along an odd cycle the two colours do not work out.'],
  ['m', 'How do you find neighbours in Word Ladder efficiently for many short words?', ['Compare all pairs', 'Change each letter and look the result up in a HashSet', 'Sort the words', 'Use a matrix'], 1, '26 · L candidates per word instead of N comparisons.'],
  ['m', 'What does bidirectional BFS need?', ['Weights', 'A tree', 'A sorted input', 'A known target and edges that can be walked backwards'], 3, 'Then both fronts meet in the middle, at about half the depth.'],
  ['m', 'Clone Graph: when must the copy be put into the map?', ['Before visiting the neighbours', 'After all neighbours are cloned', 'At the end', 'Only for leaves'], 0, 'Otherwise a cycle leads into endless recursion.'],
  ['m', 'Labyrinth with keys: what belongs in the visited set?', ['Only the cell', 'Only the keys', 'Cell and the set of keys held', 'The path so far'], 2, 'The same cell with a new key opens new ways.'],
  ['m', 'Pacific Atlantic Water Flow: which direction is efficient?', ['From every cell to the oceans', 'From the oceans uphill, twice', 'From the highest cell down', 'Diagonally'], 1, 'Two searches in total rather than one per cell.'],
  ['m', 'An undirected edge a–b in an adjacency list means …', ['one entry, at a', 'one entry, at the smaller node', 'a third node', 'two entries: b at a, and a at b'], 3, 'Leaving one out turns it into a directed edge.'],
  ['m', 'Which queue class is recommended for BFS in Java?', ['`LinkedList`', '`ArrayDeque`', '`PriorityQueue`', '`Vector`'], 1, 'No node objects, good cache behaviour; it does not allow null.'],
  ['m', 'In a grid with R rows and C columns, what do V and E amount to?', ['V = R · C, E at most about 4 · V', 'V = R + C, E = R · C', 'V = R · C, E = V²', 'V = 4, E = R · C'], 0, 'Every cell has at most four neighbours, so the search is O(R · C).'],
  ['o', `int[][] adj = {{1, 2}, {3}, {3}, {}};
int[] dist = {0, -1, -1, -1};
Deque<Integer> q = new ArrayDeque<>(List.of(0));
while (!q.isEmpty()) {
  int v = q.poll();
  for (int w : adj[v]) if (dist[w] < 0) { dist[w] = dist[v] + 1; q.add(w); }
}
System.out.println(Arrays.toString(dist));`, ['[0, 1, 1, 2]', '[0, 1, 2, 3]', '[0, 1, 1, 3]', '[0, 1, 1, 1]'], 0, '3 is reached via 1 with two steps; the second way via 2 is ignored.'],
  ['o', `int[][] adj = {{1, 2}, {0, 3}, {0, 3}, {1, 2}};
boolean[] seen = new boolean[4];
Deque<Integer> q = new ArrayDeque<>(List.of(0));
int polls = 0;
while (!q.isEmpty()) {
  int v = q.poll(); polls++;
  seen[v] = true;
  for (int w : adj[v]) if (!seen[w]) q.add(w);
}
System.out.println(polls);`, ['4', '8', '5', '6'], 2, 'Node 3 is added by 1 and by 2 before it is marked: marking on removal causes duplicates.'],
  ['o', `static void dfs(int[][] adj, int v, boolean[] seen, StringBuilder sb) {
  seen[v] = true; sb.append(v);
  for (int w : adj[v]) if (!seen[w]) dfs(adj, w, seen, sb);
}
StringBuilder sb = new StringBuilder();
dfs(new int[][]{{1, 2}, {3}, {}, {2}}, 0, new boolean[4], sb);
System.out.println(sb);`, ['0123', '0132', '0213', '0312'], 1, 'Depth first: 0, 1, 3, 2. When 0 looks at 2, it is already visited.'],
  ['o', `static void dfs(int[][] adj, int v, boolean[] seen, StringBuilder sb) {
  seen[v] = true;
  for (int w : adj[v]) if (!seen[w]) dfs(adj, w, seen, sb);
  sb.append(v);
}
StringBuilder sb = new StringBuilder();
dfs(new int[][]{{1, 2}, {3}, {3}, {}}, 0, new boolean[4], sb);
System.out.println(sb);`, ['0132', '0123', '3210', '3120'], 3, 'Append on finishing: 3, 1, 2, 0. Reversed, this is a topological order.'],
  ['o', `char[][] g = {"101".toCharArray(), "010".toCharArray(), "101".toCharArray()};
int land = 0, sides = 0;
for (int r = 0; r < 3; r++) for (int c = 0; c < 3; c++) if (g[r][c] == '1') {
  land++;
  if (c < 2 && g[r][c + 1] == '1') sides++;
  if (r < 2 && g[r + 1][c] == '1') sides++;
}
System.out.println(land - sides);`, ['1', '5', '4', '9'], 1, 'Diagonal cells are not adjacent: five separate islands (here without cycles: nodes − edges).'],
  ['o', `int[][] adj = {{1}, {2}, {0}};
int[] state = new int[3];
int v = 0;
while (state[v] == 0) { state[v] = 1; v = adj[v][0]; }
System.out.println(v + " " + Arrays.toString(state));`, ['0 [1, 1, 1]', '2 [1, 1, 0]', '0 [2, 2, 2]', '1 [1, 1, 1]'], 0, 'The path 0 → 1 → 2 → 0 meets a grey node again: a cycle.'],
  ['o', `Map<String, List<String>> g = new TreeMap<>();
for (String e : List.of("a-b", "a-c", "b-c")) {
  String[] p = e.split("-");
  g.computeIfAbsent(p[0], k -> new ArrayList<>()).add(p[1]);
  g.computeIfAbsent(p[1], k -> new ArrayList<>()).add(p[0]);
}
System.out.println(g);`, ['{a=[b, c], b=[c]}', '{a=[b, c], b=[c], c=[]}', '{a=[b, c], b=[a, c], c=[a, b]}', '{b=[a], c=[a, b]}'], 2, 'Undirected: each edge is entered on both sides.'],
  ['o', `int[] color = {1, 0, 0};
int[][] adj = {{1, 2}, {0, 2}, {0, 1}};
boolean ok = true;
Deque<Integer> q = new ArrayDeque<>(List.of(0));
while (!q.isEmpty()) {
  int v = q.poll();
  for (int w : adj[v])
    if (color[w] == 0) { color[w] = -color[v]; q.add(w); }
    else if (color[w] == color[v]) ok = false;
}
System.out.println(ok + " " + Arrays.toString(color));`, ['true [1, -1, -1]', 'false [1, -1, 1]', 'true [1, -1, 1]', 'false [1, -1, -1]'], 3, 'A triangle is an odd cycle: 1 and 2 both get −1 and are connected.'],
  ['o', `int[][] d = {{1, 0}, {-1, 0}, {0, 1}, {0, -1}};
int n = 0, r = 0, c = 0, rows = 2, cols = 3;
for (int[] m : d) {
  int x = r + m[0], y = c + m[1];
  if (x >= 0 && y >= 0 && x < rows && y < cols) n++;
}
System.out.println(n);`, ['4', '1', '3', '2'], 3, 'A corner cell has two neighbours: below and to the right.'],
  ['o', `Deque<Integer> q = new ArrayDeque<>(List.of(0, 6));
int[] dist = new int[7];
Arrays.fill(dist, -1);
dist[0] = dist[6] = 0;
while (!q.isEmpty()) {
  int v = q.poll();
  for (int w : new int[]{v - 1, v + 1}) if (w >= 0 && w < 7 && dist[w] < 0) { dist[w] = dist[v] + 1; q.add(w); }
}
System.out.println(Arrays.toString(dist));`, ['[0, 1, 2, 3, 4, 5, 0]', '[0, 1, 2, 3, 2, 1, 0]', '[0, 1, 2, 3, 3, 1, 0]', '[0, 1, 2, 2, 2, 1, 0]'], 1, 'Two sources at both ends: each cell gets the distance to the nearer one.'],
  ['o', `Set<String> words = new HashSet<>(List.of("hot", "dot", "lot"));
int found = 0;
char[] cs = "hot".toCharArray();
for (char c = 'a'; c <= 'z'; c++) { cs[0] = c; if (words.remove(new String(cs))) found++; }
System.out.println(found + " " + words.size());`, ['2 1', '3 3', '3 0', '0 3'], 2, 'dot, hot itself and lot are all generated by changing the first letter, and removed.'],
  ['o', `int[][] m = {{1, 1, 0}, {1, 1, 0}, {0, 0, 1}};
boolean[] seen = new boolean[3];
int parts = 0;
for (int s = 0; s < 3; s++) if (!seen[s]) {
  parts++;
  Deque<Integer> st = new ArrayDeque<>(List.of(s));
  while (!st.isEmpty()) {
    int v = st.pop(); seen[v] = true;
    for (int w = 0; w < 3; w++) if (m[v][w] == 1 && !seen[w]) st.push(w);
  }
}
System.out.println(parts);`, ['1', '3', '2', '5'], 2, '0 and 1 are connected, 2 is alone: two provinces.'],
  ['t', 'Compare BFS and DFS: how they work, what they are good for, and what they cost.', 'Both visit each node once and look at each edge at most twice, so O(V + E) with an adjacency list. BFS uses a queue and processes nodes in the order of their distance from the start. It therefore finds the fewest steps in unweighted graphs. DFS uses the call stack or its own stack and follows a path to its end. It knows the current path, and that makes it suitable for cycles in directed graphs, topological orders, and enumerating paths.\nIn memory, BFS holds a whole front and DFS a whole path; which is larger depends on the shape. In Java the recursion depth is a practical limit: for large grids or long chains I use an explicit stack or BFS. For connectivity and flood fill both are equally right.'],
  ['t', 'How do you detect a cycle in an undirected and in a directed graph, and why do the methods differ?', 'In the undirected graph I run a DFS and pass the parent along. A visited neighbour that is not the parent means that there is a second way to it, thus a cycle. The parent has to be excluded, since every edge can be walked back. Alternatives are union-find (an edge within one set closes a cycle) or counting: a connected graph with V or more edges has a cycle.\nIn the directed graph a visited node only shows that two ways lead to it, as in a diamond. A cycle exists only if the neighbour is on the current path. So I use three states: new, in progress, finished. An edge to a node in progress is a cycle. Alternatively Kahn’s algorithm: if not all nodes can be removed with in-degree 0, a cycle remains.'],
  ['t', 'Explain the solution for Number of Islands, including its complexity and typical errors.', 'The land cells are nodes, shared sides are edges, and I look for the number of connected components. I go over all cells. If I find unvisited land, I raise the counter and visit the whole island with BFS or DFS while marking the cells. Each cell is marked once and has four neighbours, so the time is O(R · C). The memory is up to O(R · C) in the worst case for the recursion or the visited array, and smaller for the BFS queue.\nErrors: comparing with 1 instead of the character ’1’, marking cells only when they are taken from the queue, wrong border checks, and a recursion that is too deep on large grids. I would also ask whether I may change the input and whether diagonals count. As a follow-up with land that is added over time I would use union-find.'],
  ['t', 'Why does BFS find shortest paths, and when does it fail?', 'BFS takes nodes from a FIFO queue. All nodes at distance d are added before any at distance d + 1, because nodes at distance d + 1 are only added while processing those at distance d. So when a node is reached for the first time, it is on a shortest path; a shorter one would have found it earlier. I store the predecessor to output the path.\nIt fails with different edge weights: a path with three cheap edges may cost less than one expensive edge. Then I need Dijkstra with a priority queue, or for weights 0 and 1 a deque in which edges with weight 0 are added at the front. Splitting an edge with weight w into w unit edges is possible, but only sensible for small weights.'],
  ['t', 'What is multi-source BFS and where would you use it?', 'Instead of one start, all sources are put in the queue at the beginning with distance 0. The waves spread at the same time, and every node is reached first by its nearest source. You can imagine an artificial node connected with all sources by edges of length 0. The cost stays O(V + E), regardless of the number of sources, whereas a search per source would multiply it.\nExamples are rotting oranges, the distance of every cell to the nearest zero, the nearest warehouse for each customer in a road network with equal edges, or how a failure spreads through a system. It is often worth reversing the question: not “from each cell to the nearest exit” but “from all exits to the cells”.'],
  ['t', 'How do you represent a graph in Java, and what do you pay attention to for large ones?', 'By default a List<List<Integer>> as an adjacency list for nodes numbered from 0 to n − 1, or Map<String, List<String>> for names. Undirected edges are entered twice. A matrix is only useful for small dense graphs, since it needs V² memory. For grids and puzzles I compute the neighbours and store nothing.\nFor millions of edges boxed Integers are expensive: about 16 bytes per object plus a reference. Then I use int arrays in compressed form: one array with all neighbours one after another, and a second with the start position of each node. This is compact and cache-friendly, but not changeable. For even larger graphs, a graph database or a distributed computation comes into play, and I would first ask whether the whole graph has to be in memory at all.'],
  ['t', 'Word Ladder: how do you solve it, and how do you make it faster?', 'Words are nodes, and an edge connects words that differ in exactly one letter. I look for the fewest steps, so BFS. To find neighbours I replace each letter by a to z and look the result up in a HashSet; that is 26 · L candidates of length L per word, better than comparing with all N words if N is large. I remove a word from the set as soon as it is queued. In total O(N · 26 · L²).\nFaster with bidirectional BFS: one front from the start, one from the target, and I always expand the smaller one until they touch. With branching b and distance d that is roughly 2 · b^(d/2) instead of b^d nodes. If the target is not in the dictionary, I return 0 at once. If all shortest ladders are wanted, I store predecessors per level and build the paths by DFS.'],
  ['t', 'What does “state space search” mean? Give an example in which the position alone is not enough.', 'BFS works on any kind of state, as long as I can list its successors. The state must contain everything that influences the further possibilities. In a labyrinth with keys and doors the cell alone is not enough: coming back to the same cell with an additional key is progress and not a repetition. The state is therefore row, column and a bit mask of the keys, and the visited array has these three dimensions.\nBefore coding I estimate the number: 30 × 30 cells and 6 keys result in 900 · 64 = 57 600 states, no problem. Other examples: at most k walls removed (remaining number in the state), the water jug puzzle (contents of both jugs), sliding puzzle (whole board as a text). If the space gets too large, A* with a heuristic or bidirectional search helps.'],
  ['t', 'Where do graph searches appear in backend development?', 'The dependency injection container of Spring builds a graph of beans; a circular dependency is a cycle, found with the set of beans “currently in creation”, which is the grey state. Maven and Gradle order modules and tasks topologically. The garbage collector marks reachable objects with a graph search from the GC roots; what is not visited is garbage. Deadlock detection looks for a cycle in the graph of waiting threads.\nIn business applications: a hierarchy of departments with permissions inherited, bills of materials, recommendations over friends of friends, workflow validation. If the data is in SQL, a recursive CTE does the search there. It is important to handle cycles even if “they cannot occur”, because imported data tends to contain them.'],
  ['t', 'Your BFS on a large grid runs into a memory or time limit. What do you check?', 'First the marking: if cells are marked when removed from the queue, the same cell can be queued several times, and the queue grows strongly. Marking belongs at the point of adding. Second the visited set: a HashSet of texts such as "3,5" is many times slower than a boolean[][] or an int index r * cols + c. Third the queue: ArrayDeque instead of LinkedList, and an int index instead of a new int[2] per cell.\nThen the algorithm: is a search started for every cell although one multi-source search would do? Can I search from the target or from both sides? Does the state contain more than necessary? Finally I check whether I may stop as soon as the target is found. Only then would I think about a larger heap.'],
  ['c', 'Islands', 'Write `class Islands` with `static int count(char[][] g)` (number of islands of `1` cells connected by sides) and `static int largest(char[][] g)` (size of the largest one, 0 if none). Do not change `g`. It must work for a 1500 × 1500 grid full of land, so no deep recursion.', `class Islands {
    static int count(char[][] g) {
        int n = 0;
        for (char[] row : g) for (char c : row) if (c == '1') n++;
        return n;
    }
    static int largest(char[][] g) { return count(g) > 0 ? 1 : 0; }
}`, `char[][] g = {"11000".toCharArray(), "11000".toCharArray(), "00100".toCharArray(), "00011".toCharArray()};
checkEq(3, Islands.count(g), "three islands");
checkEq(4, Islands.largest(g), "largest");
checkEq("11000", new String(g[0]), "input unchanged");
checkEq(0, Islands.count(new char[0][0]), "empty grid");
checkEq(0, Islands.largest(new char[][]{{'0'}}), "only water");
checkEq(5, Islands.count(new char[][]{"101".toCharArray(), "010".toCharArray(), "101".toCharArray()}), "diagonals do not connect");
char[][] ring = {"111".toCharArray(), "101".toCharArray(), "111".toCharArray()};
checkEq(1, Islands.count(ring), "ring");
checkEq(8, Islands.largest(ring), "ring size");
char[][] big = new char[1500][1500];
for (char[] row : big) Arrays.fill(row, '1');
checkEq(1, Islands.count(big), "all land");
checkEq(2_250_000, Islands.largest(big), "all land, size");`, `class Islands {
    static int count(char[][] g) { return explore(g)[0]; }
    static int largest(char[][] g) { return explore(g)[1]; }
    private static int[] explore(char[][] g) {
        int rows = g.length, cols = rows == 0 ? 0 : g[0].length, count = 0, best = 0;
        boolean[] seen = new boolean[rows * cols];
        int[] dr = {1, -1, 0, 0}, dc = {0, 0, 1, -1};
        java.util.ArrayDeque<Integer> q = new java.util.ArrayDeque<>();
        for (int s = 0; s < rows * cols; s++) {
            if (seen[s] || g[s / cols][s % cols] != '1') continue;
            count++;
            int size = 0;
            seen[s] = true;
            q.add(s);
            while (!q.isEmpty()) {
                int v = q.poll();
                size++;
                for (int d = 0; d < 4; d++) {
                    int r = v / cols + dr[d], c = v % cols + dc[d];
                    if (r < 0 || c < 0 || r == rows || c == cols || g[r][c] != '1' || seen[r * cols + c]) continue;
                    seen[r * cols + c] = true;
                    q.add(r * cols + c);
                }
            }
            best = Math.max(best, size);
        }
        return new int[]{count, best};
    }
}`],
  ['c', 'Shortest path with nodes', 'Write `class Paths` with `static java.util.List<Integer> shortest(int n, int[][] edges, int from, int to)`: a shortest path (fewest edges) in an **undirected** graph with nodes 0 … n − 1 as a list from `from` to `to`; an empty list if there is none; `[from]` if both are equal. If there are several, any of them is fine.', `class Paths {
    static java.util.List<Integer> shortest(int n, int[][] edges, int from, int to) {
        for (int[] e : edges) if (e[0] == from && e[1] == to) return java.util.List.of(from, to);
        return java.util.List.of();
    }
}`, `int[][] e = {{0, 1}, {1, 2}, {2, 3}, {3, 4}, {0, 5}, {5, 4}};
checkEq(List.of(0, 5, 4), Paths.shortest(6, e, 0, 4), "the short way round");
checkEq(List.of(4, 5, 0), Paths.shortest(6, e, 4, 0), "undirected");
checkEq(List.of(2), Paths.shortest(6, e, 2, 2), "same node");
checkEq(List.of(), Paths.shortest(7, e, 0, 6), "not connected");
int n = 1000;
int[][] dense = new int[n * 100][];
Random r = new Random(1);
for (int i = 0; i < dense.length; i++) dense[i] = i < n - 1 ? new int[]{i, i + 1} : new int[]{r.nextInt(n), r.nextInt(n)};
List<Integer> p = Paths.shortest(n, dense, 0, 999);
check(p.size() >= 2 && p.size() <= 4, "short path in a dense graph, got " + p.size());
Set<List<Integer>> have = new HashSet<>();
for (int[] x : dense) { have.add(List.of(x[0], x[1])); have.add(List.of(x[1], x[0])); }
for (int i = 1; i < p.size(); i++) check(have.contains(List.of(p.get(i - 1), p.get(i))), "every step is an edge");`, `class Paths {
    static java.util.List<Integer> shortest(int n, int[][] edges, int from, int to) {
        java.util.List<java.util.List<Integer>> adj = new java.util.ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new java.util.ArrayList<>());
        for (int[] e : edges) { adj.get(e[0]).add(e[1]); adj.get(e[1]).add(e[0]); }
        int[] prev = new int[n];
        java.util.Arrays.fill(prev, -1);
        prev[from] = from;
        java.util.ArrayDeque<Integer> q = new java.util.ArrayDeque<>();
        q.add(from);
        while (!q.isEmpty() && prev[to] < 0) {
            int v = q.poll();
            for (int w : adj.get(v)) if (prev[w] < 0) { prev[w] = v; q.add(w); }
        }
        if (prev[to] < 0) return java.util.List.of();
        java.util.LinkedList<Integer> path = new java.util.LinkedList<>();
        for (int v = to; v != from; v = prev[v]) path.addFirst(v);
        path.addFirst(from);
        return path;
    }
}`],
  ['c', 'Cycle detector', 'Write `class Cycles` with `static boolean directed(int n, int[][] edges)` and `static boolean undirected(int n, int[][] edges)`: does the graph with nodes 0 … n − 1 contain a cycle? The graph may be disconnected; there are no parallel edges in the undirected case, but a self-loop `{v, v}` counts as a cycle in both.', `class Cycles {
    static boolean directed(int n, int[][] edges) { return undirected(n, edges); }
    static boolean undirected(int n, int[][] edges) { return edges.length >= n; }
}`, `int[][] diamond = {{0, 1}, {0, 2}, {1, 3}, {2, 3}};
checkEq(false, Cycles.directed(4, diamond), "diamond, directed");
checkEq(true, Cycles.undirected(4, diamond), "diamond, undirected");
checkEq(true, Cycles.directed(2, new int[][]{{0, 1}, {1, 0}}), "two directed edges");
checkEq(false, Cycles.undirected(2, new int[][]{{0, 1}}), "one edge is no cycle");
checkEq(true, Cycles.directed(6, new int[][]{{0, 1}, {3, 4}, {4, 5}, {5, 3}}), "cycle in the second part");
checkEq(true, Cycles.undirected(6, new int[][]{{0, 1}, {3, 4}, {4, 5}, {5, 3}}), "cycle although edges < nodes");
checkEq(true, Cycles.directed(1, new int[][]{{0, 0}}), "self-loop directed");
checkEq(true, Cycles.undirected(1, new int[][]{{0, 0}}), "self-loop undirected");
checkEq(false, Cycles.directed(3, new int[0][]), "no edges");
int n = 60;
int[][] ladder = new int[2 * (n - 2) + 1][];
int k = 0;
for (int i = 0; i + 2 < n; i++) { ladder[k++] = new int[]{i, i + 1}; ladder[k++] = new int[]{i, i + 2}; }
ladder[k] = new int[]{n - 2, n - 1};
checkEq(false, Cycles.directed(n, ladder), "many diamonds must not be exponential");`, `class Cycles {
    private static java.util.List<java.util.List<Integer>> build(int n, int[][] edges, boolean both) {
        java.util.List<java.util.List<Integer>> adj = new java.util.ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new java.util.ArrayList<>());
        for (int[] e : edges) { adj.get(e[0]).add(e[1]); if (both && e[0] != e[1]) adj.get(e[1]).add(e[0]); }
        return adj;
    }
    static boolean directed(int n, int[][] edges) {
        var adj = build(n, edges, false);
        int[] state = new int[n];
        for (int v = 0; v < n; v++) if (state[v] == 0 && dir(adj, v, state)) return true;
        return false;
    }
    private static boolean dir(java.util.List<java.util.List<Integer>> adj, int v, int[] state) {
        state[v] = 1;
        for (int w : adj.get(v)) if (state[w] == 1 || state[w] == 0 && dir(adj, w, state)) return true;
        state[v] = 2;
        return false;
    }
    static boolean undirected(int n, int[][] edges) {
        var adj = build(n, edges, true);
        boolean[] seen = new boolean[n];
        for (int v = 0; v < n; v++) if (!seen[v] && undir(adj, v, -1, seen)) return true;
        return false;
    }
    private static boolean undir(java.util.List<java.util.List<Integer>> adj, int v, int parent, boolean[] seen) {
        seen[v] = true;
        for (int w : adj.get(v)) if (w != parent && (seen[w] || undir(adj, w, v, seen))) return true;
        return false;
    }
}`],
],
'topo-sort-shortest-paths': [
  ['m', 'What does the in-degree of a node say in a dependency graph?', ['How many prerequisites are still open', 'How many tasks depend on it', 'Its distance from the start', 'Its priority'], 0, 'It counts the edges pointing to the node.'],
  ['m', 'When does a topological order exist?', ['If the directed graph has no cycle', 'Always', 'If the graph is connected', 'If there are no weights'], 0, 'On a cycle every node would have to stand before itself.'],
  ['m', 'Kahn’s algorithm ends with 7 of 10 nodes. What are the other three?', ['Unreachable nodes', 'Nodes on a cycle or behind one', 'Nodes with in-degree 0', 'Duplicates'], 1, 'Their in-degree never drops to 0.'],
  ['m', 'You need the lexicographically smallest topological order. What do you change in Kahn?', ['A stack instead of the queue', 'Sort the result', 'Sort the edges', 'A PriorityQueue instead of the queue'], 3, 'Among all ready nodes the smallest is always taken.'],
  ['m', 'DFS-based topological sort: when is a node added?', ['When it is reached', 'When it is finished, and at the front', 'When it is added to the queue', 'When its parent is finished'], 1, 'Then all of its successors are already in the list behind it.'],
  ['m', 'Course Schedule gives `[a, b]` with “b is a prerequisite of a”. Which edge do you add?', ['a → b', 'Both directions', 'b → a', 'None'], 2, 'The edge runs from “before” to “after”.'],
  ['m', 'What is “relaxing” an edge v → w with cost c?', ['Setting dist[w] to dist[v] + c if that is smaller', 'Deleting the edge', 'Halving the cost', 'Marking w as visited'], 0, 'It is the basic step of all shortest-path algorithms.'],
  ['m', 'Why does Dijkstra need non-negative weights?', ['A heap cannot store negative numbers', 'Otherwise it does not end', 'The sum would overflow', 'A finished node could still become cheaper later'], 3, 'Its proof relies on paths not getting shorter when extended.'],
  ['m', 'What is `if (d > dist[v]) continue;` for?', ['To detect cycles', 'To skip outdated heap entries', 'To stop at the target', 'To avoid negative values'], 1, 'PriorityQueue cannot decrease a key, so old entries stay inside.'],
  ['m', 'Cost of Dijkstra with a binary heap?', ['O(V + E)', 'O(V · E)', 'O(E log V)', 'O(V³)'], 2, 'Up to E entries, each costing a logarithm.'],
  ['m', 'How does Bellman–Ford detect a negative cycle?', ['An additional round after V − 1 still improves a distance', 'The heap never becomes empty', 'A distance is 0', 'The order is too short'], 0, 'Shortest paths without cycles have at most V − 1 edges.'],
  ['m', 'Can you fix negative weights by adding a constant to every edge?', ['Yes, always', 'Only with integers', 'Yes, if the graph is connected', 'No, paths with more edges are punished more'], 3, 'The order of the paths can change.'],
  ['m', 'Cheapest flight with at most k stops. Why is a copy of the array used per round?', ['For thread safety', 'So that one round adds only one flight', 'To save memory', 'To find the path'], 1, 'Otherwise improvements of the same round are chained.'],
  ['m', 'Which loop must be the outermost in Floyd–Warshall?', ['The start i', 'The target j', 'The intermediate node k', 'It does not matter'], 2, 'After step k all paths through nodes 0 … k are right.'],
  ['m', 'Edges cost 0 or 1. Which is the fastest suitable method?', ['0-1 BFS with a deque', 'Bellman–Ford', 'Floyd–Warshall', 'DFS'], 0, 'O(V + E): zero edges go to the front, one edges to the back.'],
  ['m', 'Path With Minimum Effort: what replaces `d + c` in Dijkstra?', ['`Math.min(d, c)`', '`d * c`', '`d - c`', '`Math.max(d, c)`'], 3, 'The cost of a path is its largest step.'],
  ['m', 'Shortest paths in a DAG with negative edges, fastest method?', ['Dijkstra', 'Relaxing in topological order, O(V + E)', 'Floyd–Warshall', 'Not possible'], 1, 'All incoming edges of a node are processed before it.'],
  ['m', 'You need only one target. When may Dijkstra stop?', ['When the target is added to the heap', 'When all neighbours of the start are done', 'When the target is taken from the heap', 'After V rounds'], 2, 'Only then is its distance final.'],
  ['m', 'What does A* add to Dijkstra?', ['An estimate of the remaining distance in the priority', 'Negative edges', 'A second heap', 'Random restarts'], 0, 'If the estimate is never too large, the result remains optimal.'],
  ['m', 'Tasks have durations and unlimited workers. What is the minimum total time?', ['The sum of all durations', 'The longest single task', 'The number of levels', 'The longest path through the DAG'], 3, 'The critical path cannot be parallelised.'],
  ['o', `int[][] edges = {{0, 1}, {0, 2}, {1, 3}, {2, 3}};
int[] in = new int[4];
for (int[] e : edges) in[e[1]]++;
System.out.println(Arrays.toString(in));`, ['[2, 1, 1, 0]', '[0, 1, 1, 2]', '[0, 1, 2, 3]', '[1, 1, 1, 1]'], 1, 'Two edges point to 3, one each to 1 and 2.'],
  ['o', `int[][] adj = {{2}, {2}, {3}, {}};
int[] in = {0, 0, 2, 1};
Deque<Integer> q = new ArrayDeque<>(List.of(0, 1));
List<Integer> order = new ArrayList<>();
while (!q.isEmpty()) {
  int v = q.poll(); order.add(v);
  for (int w : adj[v]) if (--in[w] == 0) q.add(w);
}
System.out.println(order);`, ['[0, 2, 1, 3]', '[0, 1, 3, 2]', '[0, 1, 2, 3]', '[1, 0, 2, 3]'], 2, '2 becomes ready only after both 0 and 1 are done.'],
  ['o', `int[][] adj = {{1}, {2}, {1, 3}, {}};
int[] in = {0, 2, 1, 1};
Deque<Integer> q = new ArrayDeque<>(List.of(0));
int done = 0;
while (!q.isEmpty()) { int v = q.poll(); done++; for (int w : adj[v]) if (--in[w] == 0) q.add(w); }
System.out.println(done);`, ['4', '2', '0', '1'], 3, 'Node 1 also waits for 2, which waits for 1. 3 is not on the cycle but stands behind it.'],
  ['o', `int dist = Integer.MAX_VALUE;
int via = dist + 5;
System.out.println(via < 100);`, ['true', 'false', 'ArithmeticException', '2147483652'], 0, 'The sum overflows to a negative number and looks like a shortcut.'],
  ['o', `int INF = 1_000_000;
int[] d = {0, INF, INF};
int[][] edges = {{1, 2, 3}, {0, 1, 4}};
for (int[] e : edges) if (d[e[0]] + e[2] < d[e[1]]) d[e[1]] = d[e[0]] + e[2];
System.out.println(Arrays.toString(d));`, ['[0, 4, 7]', '[0, 4, 1000000]', '[0, 4, 1000003]', '[0, 1000000, 7]'], 1, 'One round in an unfavourable order: 1 → 2 was tried before 1 was reached.'],
  ['o', `PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> Integer.compare(a[1], b[1]));
int[] dist = {0, 4, 1};
pq.add(new int[]{1, 4}); pq.add(new int[]{2, 1});
int[] e = pq.poll();
if (e[1] + 2 < dist[1]) { dist[1] = e[1] + 2; pq.add(new int[]{1, dist[1]}); }
System.out.println(dist[1] + " " + pq.size());`, ['4 1', '3 1', '3 2', '1 2'], 2, 'The better entry (1, 3) is added, the outdated (1, 4) stays in the heap.'],
  ['o', `Deque<Integer> order = new ArrayDeque<>();
for (int finished : new int[]{3, 1, 2, 0}) order.addFirst(finished);
System.out.println(order);`, ['[3, 1, 2, 0]', '[0, 1, 2, 3]', '[3, 2, 1, 0]', '[0, 2, 1, 3]'], 3, 'Adding at the front reverses the finishing order: a valid topological order.'],
  ['o', `int[] minutes = {4, 3, 6, 2};
int[][] edges = {{0, 1}, {0, 2}, {1, 3}, {2, 3}};
int[] finish = minutes.clone();
for (int[] e : edges) finish[e[1]] = Math.max(finish[e[1]], finish[e[0]] + minutes[e[1]]);
System.out.println(finish[3]);`, ['12', '15', '9', '8'], 0, '4 + 6 + 2 along the critical path; the edges are listed in topological order here.'],
  ['o', `int I = 1000;
int[][] d = {{0, 5, I}, {I, 0, 2}, {1, I, 0}};
for (int k = 0; k < 3; k++) for (int i = 0; i < 3; i++) for (int j = 0; j < 3; j++)
  d[i][j] = Math.min(d[i][j], d[i][k] + d[k][j]);
System.out.println(d[0][2] + " " + d[1][0]);`, ['1000 3', '7 1000', '7 3', '8 6'], 2, '0 → 1 → 2 costs 7, and 1 → 2 → 0 costs 3.'],
  ['o', `int[] dist = {0, 100, 500};
int[][] flights = {{0, 1, 100}, {1, 2, 100}, {0, 2, 500}};
int[] next = dist.clone();
for (int[] f : flights) next[f[1]] = Math.min(next[f[1]], dist[f[0]] + f[2]);
System.out.println(Arrays.toString(next));`, ['[0, 100, 500]', '[0, 200, 200]', '[0, 100, 700]', '[0, 100, 200]'], 3, 'Second round: with two flights, city 2 costs 200.'],
  ['o', `Deque<Integer> q = new ArrayDeque<>();
q.addLast(1); q.addFirst(0); q.addLast(1); q.addFirst(0);
System.out.println(q);`, ['[1, 0, 1, 0]', '[0, 0, 1, 1]', '[0, 1, 0, 1]', '[1, 1, 0, 0]'], 1, 'This is how 0-1 BFS keeps the deque sorted by distance.'],
  ['o', `String a = "wrt", b = "wrf";
int i = 0;
while (i < a.length() && i < b.length() && a.charAt(i) == b.charAt(i)) i++;
System.out.println(i < Math.min(a.length(), b.length()) ? a.charAt(i) + " before " + b.charAt(i) : "none");`, ['w before r', 'none', 't before f', 'r before t'], 2, 'Only the first different letter gives an edge in Alien Dictionary.'],
  ['t', 'Explain topological sorting and two ways to compute it.', 'A topological order lists the nodes of a directed graph in such a way that each edge runs from front to back: every prerequisite stands before what depends on it. It exists exactly if the graph has no cycle, and usually there are several.\nKahn: compute the in-degrees, put all nodes with 0 into a queue, take one after the other, and lower the in-degree of the successors; whoever reaches 0 is added. If fewer than n nodes come out, there is a cycle. DFS: visit each node, and add it to the front of the result when it is finished, that is, after all its successors; a node on the current path met again means a cycle. Both are O(V + E). I prefer Kahn for large graphs and parallel levels, and DFS if I only need the dependencies of one target.'],
  ['t', 'Describe Dijkstra’s algorithm and its implementation in Java.', 'I keep the best known distance per node, 0 for the start and infinity for the rest, and a min-heap of (node, distance). I repeatedly take the entry with the smallest distance. If it is larger than the stored distance, it is outdated and skipped. Otherwise I relax all outgoing edges: if the way through this node is shorter, I store the new distance and the predecessor and add an entry.\nThe first valid removal of a node is final, because all others in the heap are farther away and the weights are not negative. In Java I use a PriorityQueue with comparingLong; it has no decrease-key, hence the outdated entries. The cost is O(E log V) time and O(V + E) memory. For a single target I stop when it leaves the heap, and I use long to avoid overflow.'],
  ['t', 'Why does Dijkstra fail with negative weights, and what are the alternatives?', 'Dijkstra closes a node when it is the nearest open one, assuming that every other way is longer. With A → B 2, A → C 5 and C → B −4, B is closed with 2, although the way via C costs 1. An implementation without a closed set corrects some cases by adding the node again, but it can then need exponential time and never ends with a negative cycle.\nBellman–Ford relaxes all edges V − 1 times and is right as long as there is no negative cycle; an additional round detects one. It costs O(V · E). If the graph is acyclic, relaxing in topological order suffices, O(V + E). For all pairs there is Floyd–Warshall, or Johnson’s method, which shifts the weights with potentials so that Dijkstra works. Simply adding a constant is wrong, since it changes the comparison of paths with different numbers of edges.'],
  ['t', 'How does a build tool such as Maven or Gradle decide the order, and what happens with a cycle?', 'The modules or tasks are nodes, dependencies are edges from the prerequisite to the user. A topological order gives a valid sequence. If all prerequisites of several modules are complete, they can be built at the same time: with mvn -T or Gradle’s parallel mode, workers take whatever is ready, just like the queue in Kahn’s algorithm. The minimum duration is the critical path, so accelerating a module outside of it does not help.\nWith a cycle there is no order. The tool stops with an error and shows the path, for example A → B → A. The solution is a design question: extract the shared part into a third module or reverse a dependency with an interface. Selecting one module “and what it needs” corresponds to a DFS from that module over its dependencies.'],
  ['t', 'Cheapest Flights Within K Stops: why does plain Dijkstra give wrong answers?', 'Dijkstra keeps only the cheapest distance per city. A more expensive way with fewer flights is discarded, although perhaps only this one can still reach the target within the limit. The state is incomplete: it must be (city, number of flights). With that, Dijkstra works on an expanded graph, with a separate best price per city and number of flights.\nSimpler is Bellman–Ford with rounds: after i rounds the array holds the cheapest prices with at most i flights. I run k + 1 rounds and use a copy per round, so that a round does not chain several flights. The cost is O(k · E) with O(V) memory. As an alternative, a BFS level by level with prices does the same. I test with k = 0, an unreachable target, and a case in which the direct flight is more expensive than the detour.'],
  ['t', 'How would you find a currency arbitrage opportunity?', 'Currencies are nodes and exchange rates are edges. An arbitrage is a cycle whose product of rates is larger than 1. By taking the negative logarithm of each rate, the product becomes a sum, and a product above 1 becomes a sum below 0: a negative cycle. Bellman–Ford finds it: after V − 1 rounds, a further improvement proves a negative cycle. To output it, I walk back V steps via the predecessors and then follow them once around.\nIn reality there are further points: fees and the difference between buying and selling must be included in the rates, rounding errors of double call for a small tolerance, and rates change within milliseconds, so the result may be out of date before it can be used. All starting nodes can be covered by an artificial source with edges of cost 0.'],
  ['t', 'When do you use Floyd–Warshall instead of several Dijkstra runs?', 'If I need the distances between all pairs, the graph is small (up to about 500 nodes) and rather dense, or if negative edges occur. The code is three nested loops with the intermediate node outside, O(V³) time and O(V²) memory; 500 nodes mean 125 million simple steps, less than a second. It is easy to write without errors, and a negative diagonal value shows a negative cycle.\nFor sparse graphs V runs of Dijkstra cost O(V · E log V), which is much better: with 10 000 nodes and 50 000 edges the cubic method would be hopeless, and the matrix alone would need 400 MB as ints. If only a few starting nodes are of interest, I would run Dijkstra for these and cache the results. I must set infinity such that two of them can be added without overflow.'],
  ['t', 'Dijkstra also works with a maximum or a product. What condition must the cost function meet?', 'Extending a path must never make it better, and a better partial path must lead to a path at least as good. The sum with non-negative weights meets this, as does the maximum (minimum effort, swim in rising water). For the product of probabilities between 0 and 1 the direction reverses: extending never raises it, so I look for the largest and use a max-heap.\nThe condition is violated by negative sums or by an average cost per edge, where an additional cheap edge improves the average. Before using Dijkstra I therefore ask: can a longer path be better than its beginning? For minimax there are alternatives: a binary search on the answer with a BFS, or adding edges in ascending order to a union-find until both ends are connected.'],
  ['t', 'How do real route planners compute routes across a continent within milliseconds?', 'A road network has many millions of nodes, and plain Dijkstra would visit a large part of them for long distances. The first improvement is a goal direction: A* adds a lower bound for the remaining distance, for example the straight line divided by the highest speed. The second is searching from both ends. Both help by a constant factor.\nThe decisive one is preprocessing. Contraction hierarchies order the nodes by importance and insert shortcut edges that skip unimportant nodes; a query then only searches upwards from both sides and touches some hundred nodes. The price is hours or minutes of preparation and additional memory. Since traffic changes the weights, there are variants whose metric can be updated quickly. In a system design I would mention this and use an existing engine.'],
  ['t', 'Alien Dictionary: explain the solution and its special cases.', 'I receive words sorted according to an unknown alphabet and must find the order of the letters. I compare each word with the next one: the first position at which they differ gives an edge from the letter in the first word to the letter in the second. Later positions say nothing. Then I sort the letters topologically with Kahn’s algorithm. If not all letters come out, the order contradicts itself, and I return an empty text.\nSpecial cases: all letters that occur must be nodes, even those without edges. If a word is longer than the next one and begins with it, for example abc before ab, the input is invalid. The same edge may appear several times, so I use a set or count each occurrence consistently. And if several orders are possible, any one is right, unless the smallest is wanted.'],
  ['c', 'Build order', 'Write `class Build` with `static java.util.List<String> order(java.util.Map<String, java.util.Set<String>> needs)`: key = module, value = modules that must be built **before** it. Return a valid order; among ready modules always take the alphabetically first. Modules that only appear as a prerequisite belong to the result too. Throw `IllegalStateException` if there is a cycle.', `class Build {
    static java.util.List<String> order(java.util.Map<String, java.util.Set<String>> needs) {
        return new java.util.ArrayList<>(new java.util.TreeSet<>(needs.keySet()));
    }
}`, `checkEq(List.of(), Build.order(Map.of()), "nothing");
checkEq(List.of("core", "api", "db", "app"), Build.order(Map.of("app", Set.of("api", "db"), "api", Set.of("core"), "db", Set.of("core"))), "diamond");
checkEq(List.of("a", "b", "c"), Build.order(Map.of("c", Set.of(), "b", Set.of(), "a", Set.of())), "independent: alphabetical");
checkEq(List.of("b", "a", "c"), Build.order(Map.of("a", Set.of("b"), "c", Set.of())), "a becomes ready before c is taken");
try { Build.order(Map.of("a", Set.of("b"), "b", Set.of("a"), "c", Set.of())); check(false, "cycle must be reported"); } catch (IllegalStateException e) { check(true, "cycle"); }
try { Build.order(Map.of("a", Set.of("a"))); check(false, "self-dependency"); } catch (IllegalStateException e) { check(true, "self"); }
Map<String, Set<String>> chain = new HashMap<>();
for (int i = 1; i < 30_000; i++) chain.put("m" + i, Set.of("m" + (i - 1)));
List<String> o = Build.order(chain);
checkEq(30_000, o.size(), "long chain");
checkEq("m0", o.get(0), "first");
checkEq("m29999", o.get(29_999), "last");`, `class Build {
    static java.util.List<String> order(java.util.Map<String, java.util.Set<String>> needs) {
        java.util.Map<String, Integer> open = new java.util.HashMap<>();
        java.util.Map<String, java.util.List<String>> users = new java.util.HashMap<>();
        needs.forEach((module, before) -> {
            open.merge(module, before.size(), Integer::sum);
            for (String b : before) {
                open.merge(b, 0, Integer::sum);
                users.computeIfAbsent(b, k -> new java.util.ArrayList<>()).add(module);
            }
        });
        java.util.PriorityQueue<String> ready = new java.util.PriorityQueue<>();
        open.forEach((m, n) -> { if (n == 0) ready.add(m); });
        java.util.List<String> out = new java.util.ArrayList<>();
        while (!ready.isEmpty()) {
            String m = ready.poll();
            out.add(m);
            for (String u : users.getOrDefault(m, java.util.List.of())) if (open.merge(u, -1, Integer::sum) == 0) ready.add(u);
        }
        if (out.size() < open.size()) throw new IllegalStateException("cycle");
        return out;
    }
}`],
  ['c', 'Network delay', 'Write `class Network` with `static long delay(int n, int[][] edges, int start)`: edges `{from, to, millis}` with millis ≥ 0 up to 2·10⁹, nodes 0 … n − 1. A signal starts at `start`; return the time until **all** nodes have received it, or −1 if some never do. O(E log V).', `class Network {
    static long delay(int n, int[][] edges, int start) {
        int sum = 0;
        for (int[] e : edges) sum += e[2];
        return sum;
    }
}`, `checkEq(2L, Network.delay(4, new int[][]{{1, 0, 1}, {1, 2, 1}, {2, 3, 1}}, 1), "classic");
checkEq(-1L, Network.delay(3, new int[][]{{0, 1, 1}}, 0), "node 2 unreachable");
checkEq(0L, Network.delay(1, new int[0][], 0), "one node");
checkEq(3L, Network.delay(3, new int[][]{{0, 1, 4}, {0, 2, 1}, {2, 1, 2}}, 0), "detour is faster");
checkEq(6_000_000_000L, Network.delay(4, new int[][]{{0, 1, 2_000_000_000}, {1, 2, 2_000_000_000}, {2, 3, 2_000_000_000}}, 0), "beyond int");
checkEq(1L, Network.delay(2, new int[][]{{0, 1, 5}, {0, 1, 1}}, 0), "parallel edges");
int n = 20_000;
int[][] e = new int[4 * n][];
Random r = new Random(5);
for (int i = 0; i < e.length; i++) e[i] = i < n - 1 ? new int[]{i, i + 1, 1} : new int[]{r.nextInt(n), r.nextInt(n), 1_000_000};
checkEq(19_999L, Network.delay(n, e, 0), "20 000 nodes");`, `class Network {
    private record Entry(int node, long dist) {}
    static long delay(int n, int[][] edges, int start) {
        java.util.List<java.util.List<int[]>> adj = new java.util.ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new java.util.ArrayList<>());
        for (int[] e : edges) adj.get(e[0]).add(e);
        long[] dist = new long[n];
        java.util.Arrays.fill(dist, Long.MAX_VALUE);
        dist[start] = 0;
        java.util.PriorityQueue<Entry> pq = new java.util.PriorityQueue<>(java.util.Comparator.comparingLong(Entry::dist));
        pq.add(new Entry(start, 0));
        while (!pq.isEmpty()) {
            Entry x = pq.poll();
            if (x.dist() > dist[x.node()]) continue;
            for (int[] e : adj.get(x.node())) {
                long d = x.dist() + e[2];
                if (d < dist[e[1]]) { dist[e[1]] = d; pq.add(new Entry(e[1], d)); }
            }
        }
        long max = 0;
        for (long d : dist) max = Math.max(max, d);
        return max == Long.MAX_VALUE ? -1 : max;
    }
}`],
  ['c', 'Cheapest with k stops', 'Write `class Flights` with `static int cheapest(int n, int[][] flights, int from, int to, int stops)`: flights `{from, to, price}`; the lowest price with at most `stops` intermediate stops, or −1. Prices are positive and sums fit into an int.', `class Flights {
    static int cheapest(int n, int[][] flights, int from, int to, int stops) {
        int[] d = new int[n];
        java.util.Arrays.fill(d, 1_000_000_000);
        d[from] = 0;
        for (int i = 0; i <= stops; i++)
            for (int[] f : flights) d[f[1]] = Math.min(d[f[1]], d[f[0]] + f[2]);
        return d[to] >= 1_000_000_000 ? -1 : d[to];
    }
}`, `int[][] f = {{0, 1, 100}, {1, 2, 100}, {0, 2, 500}};
checkEq(500, Flights.cheapest(3, f, 0, 2, 0), "no stop: only the direct flight");
checkEq(200, Flights.cheapest(3, f, 0, 2, 1), "one stop");
checkEq(-1, Flights.cheapest(3, f, 2, 0, 5), "no way back");
checkEq(0, Flights.cheapest(3, f, 1, 1, 0), "already there");
int[][] g = {{0, 1, 1}, {1, 2, 1}, {2, 3, 1}, {0, 2, 5}, {3, 4, 1}};
checkEq(7, Flights.cheapest(5, g, 0, 4, 2), "expensive but short beginning");
checkEq(4, Flights.cheapest(5, g, 0, 4, 3), "three stops");
checkEq(-1, Flights.cheapest(5, g, 0, 4, 1), "too few stops");
int[][] loop = {{0, 1, 1}, {1, 0, 1}, {1, 2, 9}};
checkEq(10, Flights.cheapest(3, loop, 0, 2, 50), "a cycle must not matter");`, `class Flights {
    static int cheapest(int n, int[][] flights, int from, int to, int stops) {
        int inf = Integer.MAX_VALUE;
        int[] dist = new int[n];
        java.util.Arrays.fill(dist, inf);
        dist[from] = 0;
        for (int i = 0; i <= stops; i++) {
            int[] next = dist.clone();
            for (int[] f : flights)
                if (dist[f[0]] != inf) next[f[1]] = Math.min(next[f[1]], dist[f[0]] + f[2]);
            dist = next;
        }
        return dist[to] == inf ? -1 : dist[to];
    }
}`],
],
'union-find': [
  ['m', 'Which question does union-find answer quickly?', ['What is the shortest path from a to b?', 'Do a and b belong to the same group?', 'Which node is the largest?', 'In which order must tasks run?'], 1, 'Two elements are together if find returns the same root.'],
  ['m', 'What does `parent[x] == x` mean?', ['x is a leaf', 'x was deleted', 'x is a root', 'x has one child'], 2, 'The root represents the group and points to itself.'],
  ['m', 'How many groups are there after creating a union-find with n elements?', ['0', '1', 'n', 'n − 1'], 2, 'Every element starts as its own group.'],
  ['m', 'Union by size: what is attached to what?', ['The larger to the smaller', 'The newer to the older', 'The leaf to the root', 'The smaller root to the larger root'], 3, 'So the depth grows only when a group at least doubles.'],
  ['m', 'What does path compression do?', ['Shortens the way to the root for visited elements', 'Compresses the array', 'Removes elements', 'Sorts the parents'], 0, 'Later calls to find become short.'],
  ['m', 'Amortised cost per operation with both tricks?', ['O(log n)', 'O(n)', 'O(α(n)), practically constant', 'O(√n)'], 2, 'The inverse Ackermann function is at most 4 for all realistic n.'],
  ['m', 'What is wrong with `parent[a] = b` as a union?', ['It is too slow', 'a leaves its old group, and the others stay behind', 'It merges too much', 'Nothing'], 1, 'Roots have to be connected, not the elements themselves.'],
  ['m', 'Where is the valid size of the group of x stored?', ['`size[x]`', '`size[parent[x]]`', '`size[0]`', '`size[find(x)]`'], 3, 'Only the values at roots are kept up to date.'],
  ['m', 'You add edges to an undirected graph, and `union` returns false. What follows?', ['The edge closes a cycle', 'The graph is disconnected', 'The edge is directed', 'The nodes do not exist'], 0, 'There was already a path between both ends.'],
  ['m', 'Why can union-find not detect cycles in directed graphs?', ['It needs weights', 'It is too slow', 'It ignores directions: two paths to a node look like a cycle', 'It allows only trees'], 2, 'The diamond a→b, a→c, b→d, c→d has no directed cycle.'],
  ['m', 'What is the first step of Kruskal’s algorithm?', ['Choose a start node', 'Sort the edges by cost', 'Compute in-degrees', 'Build a matrix'], 1, 'Then each edge that joins two groups is taken.'],
  ['m', 'How many edges does a spanning tree of a connected graph with n nodes have?', ['n', 'n + 1', 'log₂ n', 'n − 1'], 3, 'One less leaves it disconnected, one more creates a cycle.'],
  ['m', 'What is the priority in Prim’s algorithm?', ['The cost of the edge leading out of the tree', 'The distance from the start', 'The number of neighbours', 'The index of the node'], 0, 'With the distance from the start it would be Dijkstra.'],
  ['m', 'Which algorithm suits 2000 points in the plane, where each pair may be connected?', ['Kruskal with a hash map', 'BFS', 'Prim with an array, O(n²)', 'Topological sort'], 2, 'All 2 million edges need neither be stored nor sorted.'],
  ['m', 'Connections are REMOVED over time, and all operations are known in advance. What helps?', ['Nothing', 'Process the operations backwards', 'Path compression', 'A larger array'], 1, 'Backwards, a removal becomes an addition.'],
  ['m', 'Equations `a==b` and `a!=c`: in which order do you process them?', ['As given', 'First all !=', 'Alphabetically', 'First all ==, then check all !='], 3, 'An inequality can be judged only when all equalities are known.'],
  ['m', 'Is a union-find object safe if several threads only call `find`?', ['No, path compression writes', 'Yes, it only reads', 'Yes, ints are atomic', 'Only with int[] volatile'], 0, 'Even find changes the parent array.'],
  ['m', 'A network has n computers and `groups` components. How many cables must be moved to connect all?', ['n − 1', 'groups', 'groups − 1, if there are at least n − 1 cables', 'n − groups'], 2, 'Each additional cable joins two components.'],
  ['m', 'Which statement about the minimum spanning tree is true?', ['It contains the shortest path between all pairs', 'It minimises the sum of all chosen edges', 'It is always unique', 'It needs a start node'], 1, 'A path inside the tree can be longer than the shortest one.'],
  ['m', 'Accounts Merge: how do you find accounts to unite?', ['Compare the names', 'Compare all pairs of accounts', 'Sort the accounts', 'A map from address to the first account containing it'], 3, 'If the address is already in the map, both accounts belong together.'],
  ['o', `static int find(int[] p, int x) { while (p[x] != x) x = p[x]; return x; }
int[] p = {0, 0, 1, 3, 3};
System.out.println(find(p, 2) + " " + find(p, 4));`, ['1 3', '0 3', '0 4', '2 4'], 1, '2 → 1 → 0 and 4 → 3.'],
  ['o', `static int find(int[] p, int x) { return p[x] == x ? x : (p[x] = find(p, p[x])); }
int[] p = {0, 0, 1, 2};
find(p, 3);
System.out.println(Arrays.toString(p));`, ['[0, 0, 1, 2]', '[0, 0, 0, 2]', '[0, 1, 2, 3]', '[0, 0, 0, 0]'], 3, 'Full path compression: everything on the way points to the root.'],
  ['o', `int[] p = {0, 0, 1, 2, 3};
int x = 4;
while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; }
System.out.println(Arrays.toString(p));`, ['[0, 0, 0, 2, 2]', '[0, 0, 0, 0, 0]', '[0, 0, 1, 2, 2]', '[0, 0, 1, 1, 0]'], 0, 'Path halving: p[4] = p[3] = 2, x becomes 2; then p[2] = p[1] = 0. Node 3 is skipped and keeps 2.'],
  ['o', `static int find(int[] p, int x) { while (p[x] != x) x = p[x]; return x; }
int[] p = {0, 1, 2, 3, 4};
int groups = 5;
for (int[] e : new int[][]{{0, 1}, {1, 2}, {0, 2}, {3, 4}}) {
  int a = find(p, e[0]), b = find(p, e[1]);
  if (a != b) { p[a] = b; groups--; }
}
System.out.println(groups);`, ['1', '2', '3', '4'], 1, 'Three successful unions; {0, 2} is already connected.'],
  ['o', `int[] p = {0, 0, 2};
p[1] = 2;
System.out.println(p[0] == p[1]);`, ['true', '0', '2', 'false'], 3, '1 was moved without its group: 0 is left behind. That is the missing find.'],
  ['o', `static int find(int[] p, int x) { while (p[x] != x) x = p[x]; return x; }
int[][] edges = {{0, 1, 4}, {0, 2, 2}, {1, 2, 1}, {2, 3, 5}};
Arrays.sort(edges, Comparator.comparingInt(e -> e[2]));
int[] p = {0, 1, 2, 3};
int sum = 0;
for (int[] e : edges) { int a = find(p, e[0]), b = find(p, e[1]); if (a != b) { p[a] = b; sum += e[2]; } }
System.out.println(sum);`, ['8', '12', '11', '7'], 0, 'Taken: 1, 2 and 5. The edge with 4 would close a cycle.'],
  ['o', `Map<String, Integer> owner = new HashMap<>();
System.out.println(owner.putIfAbsent("a@x", 0) + " " + owner.putIfAbsent("a@x", 7) + " " + owner.get("a@x"));`, ['0 7 7', '0 0 0', 'null 0 0', 'null 7 7'], 2, 'putIfAbsent returns the previous value: null the first time, then the first owner.'],
  ['o', `int[] size = {1, 1, 1, 1};
int[] p = {0, 1, 2, 3};
int[][] u = {{0, 1}, {2, 0}, {3, 0}};
for (int[] e : u) { int a = e[0], b = e[1]; if (size[a] < size[b]) { int t = a; a = b; b = t; } p[b] = a; size[a] += size[b]; }
System.out.println(Arrays.toString(p) + " " + size[0]);`, ['[0, 0, 0, 0] 4', '[2, 0, 3, 3] 2', '[0, 0, 2, 3] 2', '[3, 0, 0, 3] 4'], 0, 'The smaller group is attached to 0 each time, regardless of the argument order.'],
  ['o', `int rows = 3, cols = 4;
int cell = 2 * cols + 1;
System.out.println(cell + " " + cell / cols + " " + cell % cols);`, ['7 2 1', '9 1 2', '9 2 1', '11 2 3'], 2, 'Row 2, column 1 → index 9, and back with division and remainder.'],
  ['o', `Map<String, Integer> id = new LinkedHashMap<>();
for (String s : List.of("x", "y", "x", "z")) id.computeIfAbsent(s, k -> id.size());
System.out.println(id);`, ['{x=0, y=1, z=3}', 'ConcurrentModificationException', '{x=2, y=1, z=3}', '{x=0, y=1, z=2}'], 3, 'Reading size() inside is allowed; the numbers are consecutive.'],
  ['o', `int[] p = new int[4];
Arrays.setAll(p, i -> i);
p[3] = 2; p[2] = 1;
Map<Integer, List<Integer>> byRoot = new TreeMap<>();
for (int i = 0; i < 4; i++) { int r = i; while (p[r] != r) r = p[r]; byRoot.computeIfAbsent(r, k -> new ArrayList<>()).add(i); }
System.out.println(byRoot);`, ['{0=[0], 1=[1], 2=[2, 3]}', '{0=[0], 1=[1, 2, 3]}', '{1=[0, 1, 2, 3]}', '{0=[0], 2=[1, 2, 3]}'], 1, '3 → 2 → 1, so 1, 2 and 3 have root 1.'],
  ['o', `String[] eq = {"a==b", "b!=a"};
int[] p = {0, 1};
boolean ok = true;
for (String e : eq) if (e.charAt(1) == '=') p[e.charAt(0) - 'a'] = p[e.charAt(3) - 'a'];
for (String e : eq) if (e.charAt(1) == '!') ok &= p[e.charAt(0) - 'a'] != p[e.charAt(3) - 'a'];
System.out.println(ok);`, ['false', 'true', 'It does not compile', '1'], 0, 'a and b have the same root, so b!=a is a contradiction.'],
  ['t', 'Explain union-find with its operations and both optimisations.', 'Union-find manages a division of n elements into disjoint groups. Each group is a tree stored in a parent array, and the root is the representative. find(x) follows the parents to the root; union(a, b) finds both roots and attaches one to the other. Two elements are connected if they have the same root.\nWithout optimisation a tree can become a chain. Union by size (or rank) attaches the smaller tree to the larger; an element becomes deeper only if its group at least doubles, so the depth is at most log₂ n. Path compression makes the visited elements point closer to the root during find. Together the amortised cost is O(α(n)), which is below 5 for any realistic n. The memory is two int arrays.'],
  ['t', 'When do you choose union-find over BFS or DFS?', 'If connections arrive over time and questions come in between. A search would cost O(V + E) after each change, union-find a few array accesses. Also if I have an edge list and only want to know the number of components or whether there is a cycle: I need no adjacency list. And if edges are processed in sorted order, as in Kruskal or in minimax paths.\nFor a finished graph a search is equally fast and can do more: it finds paths, distances and orders, and handles directed edges. Union-find cannot remove edges, name the path between two elements, or see directions. If removals are known in advance, I process them backwards. I would mention these limits in an interview before choosing.'],
  ['t', 'Describe Kruskal’s algorithm and explain why it is correct.', 'I sort all edges by cost and go through them in ascending order. If the ends lie in different groups of a union-find, I take the edge and merge the groups, otherwise it would close a cycle and is skipped. After n − 1 accepted edges I am done; if there are fewer at the end, the graph is not connected. The cost is O(E log E) for sorting.\nCorrectness follows from an exchange argument: take the cheapest edge between one group and all others. If an optimal tree did not contain it, adding it would create a cycle with another edge that connects the group with the outside and is at least as expensive. Replacing that one gives a tree which is no more expensive and contains my edge. So every choice can be extended to an optimal tree.'],
  ['t', 'Compare Kruskal and Prim. What is the difference to Dijkstra?', 'Kruskal looks at edges globally: sorted, with union-find, O(E log E). It suits sparse graphs and edge lists, and gives a forest if the graph is disconnected. Prim grows a tree from one node and always takes the cheapest edge leading out. With a heap this is O(E log V), with a simple array O(V²), and the latter is best for dense graphs, such as points in a plane where every pair is possible.\nPrim’s code looks like Dijkstra’s, but the priority is different. Dijkstra uses the total distance from the start and builds a tree of shortest paths. Prim uses only the cost of the next edge and minimises the total sum. In a spanning tree, the way between two nodes can be much longer than the shortest path, so I must not use one for the other.'],
  ['t', 'How do you solve Accounts Merge, and what can go wrong in reality?', 'Every account is an element. A map stores for each address the first account in which it occurred. If an address occurs again, I merge the two accounts. Afterwards I group all addresses by the root of their account, sort them and put the name in front. With N addresses this costs O(N log N) because of the sorting.\nIn real systems this is called entity resolution. Merging is transitive: a shared address such as info@company connects many people, and with one bad link two big groups fuse. Union-find cannot undo that. So I would exclude generic addresses, store the reason for each link, normalise upper and lower case, limit the group size or have suspicious cases checked, and recompute the groups from the links instead of only storing the result.'],
  ['t', 'Number of Islands II: land is added step by step. Explain your solution and its complexity.', 'I number the cells with r · cols + c and use union-find over them, with a boolean for land and a counter for islands. For each added cell: if it is already land, I report the same number again. Otherwise I raise the counter, look at the four neighbours, and for every one that is land I call union; each successful union lowers the counter by one, since two islands become one.\nWith k additions this costs O(R · C) for initialisation plus O(k · α) for the operations, compared with O(k · R · C) if I ran a flood fill each time. If the map is huge and only few cells are land, I initialise lazily with a HashMap instead of arrays. The common mistakes are the duplicate cell and lowering the counter without checking the result of union.'],
  ['t', 'Can you make union-find thread-safe?', 'The simplest way is a lock around both operations. A read lock for find is not sufficient, since path compression writes. I could omit compression in a pure read method and rely on union by size, which still gives O(log n); then a ReentrantReadWriteLock makes sense.\nThere are also lock-free versions with an AtomicIntegerArray: find uses compareAndSet to move a parent to the grandparent, which is harmless if it fails. union links a root by CAS from “parent is itself” to the new root, and repeats if another thread was faster; a fixed order of the indices prevents cycles. The answer “not connected” can be out of date immediately in a concurrent environment, whereas “connected” stays true, because groups never split. I would first ask whether one thread with a queue is enough.'],
  ['t', 'Explain why union by size alone limits the depth to log₂ n.', 'I follow a single element and ask when its depth increases. This happens only if the root of its tree is attached to another root. With union by size the smaller tree is attached to the larger one. So the new tree is at least twice as large as the one in which the element was before. Its group starts with size 1 and can double at most log₂ n times until it contains all n elements, therefore its depth is at most log₂ n.\nThe same argument explains merging of lists or sets “small to large”: if the elements of the smaller collection are always moved into the larger one, each element moves at most log₂ n times, which gives O(n log n) in total. With path compression in addition, the average falls to practically constant.'],
  ['t', 'What is weighted union-find? Give an example.', 'Besides its parent, each element stores a relation to it, for example a ratio, a difference or a parity. find multiplies or adds the relations along the path and updates them when compressing, so that afterwards each element knows its relation to the root directly. union computes the relation between the two roots from the given relation of the elements.\nEvaluate Division: from a / b = 2 and b / c = 3 follows a / c = 6; two variables in the same group are comparable through their ratio to the root, otherwise the answer is −1. With parities (same or other side) one can check a graph for being bipartite while edges arrive: if both ends are in the same group with equal parity, there is an odd cycle. A graph with BFS per query does the same, but slower with many queries.'],
  ['t', 'A teammate’s union-find is correct but slow with a million elements. What do you check?', 'First whether union connects by size or rank and whether find shortens paths. If both are missing, sorted input creates a chain and each operation costs O(n). Second a recursive find: the first call on a long chain can cause a StackOverflowError, so I replace it with a loop and path halving.\nThird the representation: a Map<String, String> as parent needs hashing and several objects per element; assigning numbers once and then working with int[] is often ten times faster. Fourth the use: is the number of groups counted by a loop over all elements after each step, instead of with a counter? Are members of a group collected each time? Finally I measure whether the time is spent elsewhere, such as in sorting the edges, which dominates in Kruskal.'],
  ['c', 'Union-find with sizes', 'Write `class Groups` with a constructor `Groups(int n)`, `boolean join(int a, int b)` (true if two groups were merged), `boolean together(int a, int b)`, `int count()` (number of groups) and `int largest()` (size of the largest group; 0 for n = 0), the last two in O(1). It must be fast for a million elements in an unfavourable order.', `class Groups {
    private final int[] p;
    Groups(int n) { p = new int[n]; for (int i = 0; i < n; i++) p[i] = i; }
    boolean join(int a, int b) { if (p[a] == p[b]) return false; p[a] = p[b]; return true; }
    boolean together(int a, int b) { return p[a] == p[b]; }
    int count() { return (int) java.util.Arrays.stream(p).distinct().count(); }
    int largest() { return p.length == 0 ? 0 : 1; }
}`, `Groups g = new Groups(6);
checkEq(6, g.count(), "start");
checkEq(1, g.largest(), "single elements");
checkEq(true, g.join(0, 1), "0-1");
checkEq(true, g.join(2, 3), "2-3");
checkEq(true, g.join(1, 3), "joins two groups");
checkEq(false, g.join(0, 2), "already together");
checkEq(true, g.together(0, 2), "0 and 2");
checkEq(false, g.together(0, 5), "0 and 5");
checkEq(true, g.together(4, 4), "with itself");
checkEq(3, g.count(), "three groups");
checkEq(4, g.largest(), "group of four");
checkEq(0, new Groups(0).largest(), "empty");
int n = 1_000_000;
Groups big = new Groups(n);
for (int i = 1; i < n; i++) big.join(i - 1, i);
checkEq(1, big.count(), "chain: one group");
checkEq(n, big.largest(), "chain: size");
boolean ok = true;
for (int i = 0; i < n; i++) ok &= big.together(0, i);
check(ok, "all together");`, `class Groups {
    private final int[] parent, size;
    private int count, largest;
    Groups(int n) {
        parent = new int[n];
        size = new int[n];
        count = n;
        largest = n == 0 ? 0 : 1;
        for (int i = 0; i < n; i++) { parent[i] = i; size[i] = 1; }
    }
    private int find(int x) {
        while (parent[x] != x) { parent[x] = parent[parent[x]]; x = parent[x]; }
        return x;
    }
    boolean join(int a, int b) {
        a = find(a);
        b = find(b);
        if (a == b) return false;
        if (size[a] < size[b]) { int t = a; a = b; b = t; }
        parent[b] = a;
        size[a] += size[b];
        largest = Math.max(largest, size[a]);
        count--;
        return true;
    }
    boolean together(int a, int b) { return find(a) == find(b); }
    int count() { return count; }
    int largest() { return largest; }
}`],
  ['c', 'Cheapest network', 'Write `class Cables` with `static long cost(int n, int[][] edges)`: edges `{a, b, price}` (undirected, prices ≥ 0), nodes 0 … n − 1. Return the lowest total price that connects all nodes, or −1 if it is impossible. Do not change the order of `edges`.', `class Cables {
    static long cost(int n, int[][] edges) {
        java.util.Arrays.sort(edges, (a, b) -> a[2] - b[2]);
        long sum = 0;
        for (int i = 0; i < n - 1 && i < edges.length; i++) sum += edges[i][2];
        return sum;
    }
}`, `int[][] e = {{0, 1, 4}, {0, 2, 2}, {1, 2, 1}, {1, 3, 7}, {2, 3, 5}};
checkEq(8L, Cables.cost(4, e), "1 + 2 + 5");
checkEq("[0, 1, 4]", Arrays.toString(e[0]), "order unchanged");
checkEq(-1L, Cables.cost(5, e), "node 4 is not reachable");
checkEq(0L, Cables.cost(1, new int[0][]), "one node");
checkEq(-1L, Cables.cost(2, new int[0][]), "two nodes, no cable");
checkEq(6L, Cables.cost(4, new int[][]{{0, 1, 1}, {1, 2, 1}, {0, 2, 1}, {2, 3, 4}}), "a cheap cycle must be avoided");
checkEq(4_000_000_000L, Cables.cost(3, new int[][]{{0, 1, 2_000_000_000}, {1, 2, 2_000_000_000}}), "beyond int");
checkEq(3L, Cables.cost(2, new int[][]{{0, 1, 9}, {1, 0, 3}, {0, 0, 1}}), "parallel edges and a loop");`, `class Cables {
    static long cost(int n, int[][] edges) {
        int[][] sorted = edges.clone();
        java.util.Arrays.sort(sorted, java.util.Comparator.comparingInt(e -> e[2]));
        int[] p = new int[n];
        for (int i = 0; i < n; i++) p[i] = i;
        long sum = 0;
        int left = n - 1;
        for (int[] e : sorted) {
            int a = find(p, e[0]), b = find(p, e[1]);
            if (a == b) continue;
            p[a] = b;
            sum += e[2];
            left--;
        }
        return left == 0 ? sum : -1;
    }
    private static int find(int[] p, int x) {
        while (p[x] != x) { p[x] = p[p[x]]; x = p[x]; }
        return x;
    }
}`],
  ['c', 'Circles of friends', 'Write `class Friends` with `void connect(String a, String b)`, `boolean connected(String a, String b)` and `java.util.List<String> circle(String name)`: all members of the circle including `name`, sorted alphabetically. Unknown names are only connected with themselves; their circle is just them. Connections are transitive.', `class Friends {
    private final java.util.Map<String, java.util.Set<String>> direct = new java.util.HashMap<>();
    void connect(String a, String b) {
        direct.computeIfAbsent(a, k -> new java.util.TreeSet<>()).add(b);
        direct.computeIfAbsent(b, k -> new java.util.TreeSet<>()).add(a);
    }
    boolean connected(String a, String b) { return direct.getOrDefault(a, java.util.Set.of()).contains(b); }
    java.util.List<String> circle(String name) { return new java.util.ArrayList<>(direct.getOrDefault(name, java.util.Set.of())); }
}`, `Friends f = new Friends();
checkEq(true, f.connected("Asha", "Asha"), "with oneself");
checkEq(false, f.connected("Asha", "Ben"), "strangers");
checkEq(List.of("Zoe"), f.circle("Zoe"), "unknown name");
f.connect("Asha", "Ben");
f.connect("Chen", "Dana");
checkEq(false, f.connected("Asha", "Dana"), "two circles");
f.connect("Dana", "Ben");
checkEq(true, f.connected("Asha", "Chen"), "transitive");
checkEq(List.of("Asha", "Ben", "Chen", "Dana"), f.circle("Chen"), "sorted circle");
f.connect("Ben", "Asha");
checkEq(4, f.circle("Asha").size(), "same connection again");
for (int i = 1; i < 50_000; i++) f.connect("p" + (i - 1), "p" + i);
checkEq(true, f.connected("p0", "p49999"), "long chain");
checkEq(50_000, f.circle("p7").size(), "large circle");
checkEq(false, f.connected("p0", "Asha"), "still separate");`, `class Friends {
    private final java.util.Map<String, String> parent = new java.util.HashMap<>();
    private final java.util.Map<String, java.util.List<String>> members = new java.util.HashMap<>();
    private String find(String x) {
        String p = parent.getOrDefault(x, x);
        while (!p.equals(x)) {
            String g = parent.getOrDefault(p, p);
            parent.put(x, g);
            x = p;
            p = g;
        }
        return x;
    }
    void connect(String a, String b) {
        a = find(a);
        b = find(b);
        if (a.equals(b)) return;
        java.util.List<String> x = members.remove(a), y = members.remove(b);
        if (x == null) x = new java.util.ArrayList<>(java.util.List.of(a));
        if (y == null) y = new java.util.ArrayList<>(java.util.List.of(b));
        if (x.size() < y.size()) { String s = a; a = b; b = s; var l = x; x = y; y = l; }
        parent.put(b, a);
        x.addAll(y);
        members.put(a, x);
    }
    boolean connected(String a, String b) { return find(a).equals(find(b)); }
    java.util.List<String> circle(String name) {
        java.util.List<String> l = new java.util.ArrayList<>(members.getOrDefault(find(name), java.util.List.of(name)));
        java.util.Collections.sort(l);
        return l;
    }
}`],
],
'backtracking': [
  ['m', 'What are the three steps inside the loop of the template?', ['Sort, search, return', 'Choose, explore, undo', 'Push, poll, peek', 'Read, write, close'], 1, 'After the undo the next option starts from the same state.'],
  ['m', 'Why do you store `new ArrayList<>(path)` and not `path`?', ['path keeps changing, and all entries would be the same list', 'For better performance', 'path is immutable', 'To sort the result'], 0, 'At the end the shared list is empty.'],
  ['m', 'How many subsets does a set with n elements have?', ['n²', 'n!', '2ⁿ', '2n'], 2, 'Every element is either in or out.'],
  ['m', 'What is the parameter `start` for when generating subsets?', ['To speed up sorting', 'To count the results', 'To detect cycles', 'To consider only elements further right, so that no order is repeated'], 3, 'Otherwise [1, 2] and [2, 1] would both appear.'],
  ['m', 'Each number may be used any number of times. Which recursive call?', ['`go(0, …)`', '`go(i, …)`', '`go(i + 1, …)`', '`go(start, …)`'], 1, 'The same element remains available, earlier ones do not.'],
  ['m', 'Which condition skips duplicates in Subsets II after sorting?', ['`i > start && a[i] == a[i - 1]`', '`i > 0 && a[i] == a[i - 1]`', '`a[i] == a[start]`', '`used[i]`'], 0, 'Only equal siblings on the same level are skipped.'],
  ['m', 'What is lost if you write `i > 0` instead of `i > start` there?', ['Nothing', 'The empty subset', 'Subsets that contain the same value twice, such as [1, 1]', 'The largest element'], 2, 'The second 1 would be forbidden below the first one too.'],
  ['m', 'Permutations: how do you know which elements are still free?', ['By `start`', 'By sorting', 'By the depth', 'By a `boolean[] used`'], 3, 'The loop begins at 0 on every level.'],
  ['m', 'Up to which n is listing all permutations roughly practical?', ['About 10', 'About 25', 'About 100', 'About 1000'], 0, '10! = 3.6 million, 12! = 479 million.'],
  ['m', 'Generate Parentheses: when may you add a closing bracket?', ['Always', 'If open < n', 'If close < open', 'If the length is odd'], 2, 'Then no prefix ever contains more closing than opening brackets.'],
  ['m', 'What is the difference between Word Search and flood fill?', ['Word Search needs a queue', 'Word Search restores the cell after the attempt', 'Flood fill needs recursion', 'None'], 1, 'Another path may need the same cell.'],
  ['m', 'N-Queens: what is constant along a diagonal from top left to bottom right?', ['row + col', 'row · col', 'row', 'row − col'], 3, 'Both rise by one with each step, so the difference stays the same.'],
  ['m', 'In Sudoku, which empty cell should be filled next?', ['The one with the fewest candidates', 'The first one', 'The last one', 'A random one'], 0, 'A small branching factor at the top cuts the tree the most.'],
  ['m', 'Combination Sum with a sorted array: when may the loop `break`?', ['When a[i] is even', 'When path is empty', 'When a[i] is greater than the rest', 'Never'], 2, 'All further numbers are larger still.'],
  ['m', 'The task limit says n ≤ 20. What does this hint at?', ['O(n!)', 'O(2ⁿ)', 'O(n) only', 'O(nⁿ)'], 1, '2²⁰ is about a million.'],
  ['m', 'When does memoisation help a backtracking solution?', ['Always', 'If all solutions must be listed', 'If the array is sorted', 'If the result depends only on a small state that is reached repeatedly'], 3, 'If the previous path influences the future, results cannot be reused.'],
  ['m', 'How do you undo on a `StringBuilder` most robustly?', ['Remember the length and call `setLength(len)`', '`reverse()`', '`delete(0, 1)`', 'Create a new one'], 0, 'It works no matter how many characters were appended.'],
  ['m', '`List<Integer> path`: what does `path.remove(path.size() - 1)` do?', ['Removes the value size − 1', 'Does not compile', 'Removes the last element by index', 'Removes the first element'], 2, 'With an int argument, remove(int index) is chosen.'],
  ['m', 'How many combinations of 2 elements out of 5 are there?', ['20', '10', '25', '32'], 1, '5 · 4 / 2 = 10. With order it would be 20.'],
  ['m', 'Palindrome Partitioning: what does the loop run over?', ['All letters of the alphabet', 'All palindromes in the dictionary', 'All permutations', 'The possible ends of the next piece'], 3, 'From start each end is tried whose piece is a palindrome.'],
  ['o', `static void go(int[] a, int start, String s, StringBuilder out) {
  out.append(s).append(',');
  for (int i = start; i < a.length; i++) go(a, i + 1, s + a[i], out);
}
StringBuilder sb = new StringBuilder();
go(new int[]{1, 2, 3}, 0, "", sb);
System.out.println(sb);`, [',1,2,3,12,13,23,123,', ',1,12,123,13,2,23,3,', ',123,12,1,23,2,3,', ',1,12,13,123,2,23,3,'], 1, 'Depth first: below 1 everything is completed before 2 begins.'],
  ['o', `List<List<Integer>> out = new ArrayList<>();
List<Integer> path = new ArrayList<>();
for (int x = 1; x <= 3; x++) { path.add(x); out.add(path); path.remove(path.size() - 1); }
System.out.println(out);`, ['[[1], [2], [3]]', '[[3], [3], [3]]', '[]', '[[], [], []]'], 3, 'Three times the same list, which is empty at the end: the copy is missing.'],
  ['o', `static int n = 0;
static void go(int len, boolean[] used) {
  if (len == used.length) { n++; return; }
  for (int i = 0; i < used.length; i++) if (!used[i]) { used[i] = true; go(len + 1, used); used[i] = false; }
}
go(0, new boolean[5]);
System.out.println(n);`, ['25', '32', '120', '60'], 2, '5! = 120 orders.'],
  ['o', `static int n = 0;
static void go(int[] a, int start) {
  n++;
  for (int i = start; i < a.length; i++) { if (i > start && a[i] == a[i - 1]) continue; go(a, i + 1); }
}
go(new int[]{1, 1, 1, 2}, 0);
System.out.println(n);`, ['8', '16', '6', '10'], 0, 'The number of ones is 0 to 3, the 2 is in or out: 4 · 2 = 8.'],
  ['o', `static int count(int[] a, int start, int rest) {
  if (rest == 0) return 1;
  int n = 0;
  for (int i = start; i < a.length && a[i] <= rest; i++) n += count(a, i, rest - a[i]);
  return n;
}
System.out.println(count(new int[]{1, 2, 5}, 0, 5));`, ['9', '3', '5', '4'], 3, '11111, 1112, 122 and 5. With go(0) the order would count, and there would be 9.'],
  ['o', `static int count(int[] a, int rest) {
  if (rest == 0) return 1;
  int n = 0;
  for (int x : a) if (x <= rest) n += count(a, rest - x);
  return n;
}
System.out.println(count(new int[]{1, 2}, 4));`, ['3', '5', '4', '8'], 1, 'Here the order matters: 1111, 112, 121, 211, 22.'],
  ['o', `StringBuilder sb = new StringBuilder("ab");
int len = sb.length();
sb.append("123");
sb.setLength(len);
sb.append('c');
System.out.println(sb);`, ['ab123c', 'ab12c', 'abc', 'c'], 2, 'setLength cuts off everything that was appended at once.'],
  ['o', `List<Integer> path = new ArrayList<>(List.of(3, 1, 2));
path.remove(1);
path.remove(Integer.valueOf(3));
System.out.println(path);`, ['[2]', '[3, 2]', '[1]', 'IndexOutOfBoundsException'], 0, 'remove(1) removes by index (the 1), remove(Integer) by value.'],
  ['o', `static void go(int n, int open, int close, String s, List<String> out) {
  if (close == n) { out.add(s); return; }
  if (open < n) go(n, open + 1, close, s + "(", out);
  if (close < open) go(n, open, close + 1, s + ")", out);
}
List<String> out = new ArrayList<>();
go(2, 0, 0, "", out);
System.out.println(out);`, ['[()(), (())]', '[(()), ()(), )(()]', '[(())]', '[(()), ()()]'], 3, 'Opening is tried first, so the nested version comes first.'],
  ['o', `for (int mask = 0; mask < 1 << 2; mask++) {
  StringBuilder sb = new StringBuilder("[");
  for (int i = 0; i < 2; i++) if ((mask >> i & 1) == 1) sb.append("ab".charAt(i));
  System.out.print(sb.append("]"));
}
System.out.println();`, ['[a][b][ab]', '[][a][b][ab]', '[][b][a][ab]', '[ab][b][a][]'], 1, 'The bits of 0, 1, 2, 3 say who is in the subset.'],
  ['o', `char[] b = "abc".toCharArray();
char keep = b[1];
b[1] = '#';
String inside = new String(b);
b[1] = keep;
System.out.println(inside + " " + new String(b));`, ['abc abc', 'a#c a#c', 'a#c abc', '### abc'], 2, 'Mark, explore, restore: the state after the attempt is the original one.'],
  ['o', `int[] a = {1, 3, 2};
int i = a.length - 2;
while (i >= 0 && a[i] >= a[i + 1]) i--;
int j = a.length - 1;
while (a[j] <= a[i]) j--;
int t = a[i]; a[i] = a[j]; a[j] = t;
for (int l = i + 1, r = a.length - 1; l < r; l++, r--) { t = a[l]; a[l] = a[r]; a[r] = t; }
System.out.println(Arrays.toString(a));`, ['[2, 1, 3]', '[3, 1, 2]', '[2, 3, 1]', '[1, 2, 3]'], 0, 'Next Permutation: pivot 1, swap with 2, reverse the rest.'],
  ['t', 'Explain backtracking and its template.', 'Backtracking builds solutions step by step and explores a tree of decisions in depth-first order. The method checks whether the partial solution is complete, and then stores a copy. Otherwise it loops over the options: it skips invalid ones, makes the choice, calls itself and takes the choice back. The undo ensures that every option starts from the same state.\nI fill in four gaps for each task: the state (list, used flags, board), the end condition, the options (from start, from 0, letters of a digit), and the rule for invalid options. The worst case is exponential, so I state the size of the tree: 2ⁿ for subsets, n! for permutations. The practical strength lies in pruning, because a violated rule removes a complete subtree.'],
  ['t', 'How do the solutions for subsets, combinations and permutations differ?', 'All three use the same template; the difference lies in the loop and the condition for storing. For subsets the loop begins at start and the call continues with i + 1; every node of the tree is a result, so I store on entry. For combinations of length k I store only when the length k is reached, and I can stop if too few elements are left.\nFor permutations order matters: the loop begins at 0 on each level, and a used array marks the elements in the path; I store at length n. If an element may be reused, as in Combination Sum, I call with i rather than i + 1. The numbers of results are 2ⁿ, C(n, k) and n!, and each costs a copy of length up to n.'],
  ['t', 'How do you avoid duplicate results if the input contains equal elements?', 'I sort the input, so that equal elements stand next to each other. Within one loop, that is, for one position of the solution, the same value may be tried only once: if (i > start && a[i] == a[i − 1]) continue. The condition i > start matters: the first element on a level is always allowed, even if it equals the one chosen on the level above. So [1, 1, 2] is found, but [1, 2] only once.\nFor permutations the condition is i > 0 && a[i] == a[i − 1] && !used[i − 1]: equal elements may only be used from left to right. A set of lists would work as well, but first produces all duplicates, which may be exponentially many, and needs memory for them. If the input must not be changed, I sort a copy.'],
  ['t', 'What is pruning? Name different kinds with examples.', 'Pruning means recognising early that a partial solution cannot succeed, and not visiting its subtree. The first kind is constructive: only legal steps are allowed, as with Generate Parentheses, where a closing bracket is added only if one is open. The second is a bound: in Combination Sum I stop if the number exceeds the rest, and in combinations of k elements if too few are left.\nThe third is a good order: in Sudoku I take the cell with the fewest candidates; when dividing into equal sums I place large numbers first, because they fail early. The fourth is symmetry: equal elements, or in N-Queens only half of the columns in the first row, with mirrored solutions counted twice. The worst case often remains exponential, but in practice the number of visited nodes falls by orders of magnitude.'],
  ['t', 'Describe your solution for N-Queens.', 'I place one queen per row, so the row is the depth of the recursion, and the options are the columns. For the check I keep three sets: used columns, diagonals with row − col, and diagonals with row + col. All positions on a diagonal have the same value there, so the check is O(1) instead of a walk over the board. For arrays I shift row − col by n, since it can be negative. After the recursive call I remove the queen from all three sets.\nWith ints as bit sets passed as parameters, the undo is not even needed, because the caller keeps its old values. The number of partial boards is bounded by n!, in reality much smaller: about 2000 for n = 8 with 92 solutions. If just one solution is needed, I return a boolean and stop at the first success.'],
  ['t', 'When does a backtracking problem become a dynamic programming problem?', 'If I do not need the solutions themselves but only their number, the best value or whether one exists, and if the rest of the task depends only on a small state that occurs repeatedly. In coin change, the state is (index of the coin, remaining amount). Backtracking visits it over and over again; with a memo each state is computed once, and the cost falls from exponential to coins · amount.\nTwo conditions need checking. First, the future must not depend on how I reached the state: in Word Search the visited cells matter, so the position alone is not a sufficient key. Second, the number of states must be manageable. If all solutions are to be listed, the output itself is exponential, and memoisation can at most prevent dead ends, as in Word Break II.'],
  ['t', 'Estimate the runtime of Word Search and name improvements.', 'From every cell, R · C in total, a search begins. The first step has up to 4 directions, each further one up to 3, since the cell I came from is marked. With word length L that gives R · C · 4 · 3^(L−1) steps in the worst case, for example on a board full of the letter A. The memory is O(L) for the recursion, because I mark the cells on the board itself and restore them afterwards.\nImprovements: count the letters first, and return false immediately if the board has too few of one. If the last letter of the word occurs less frequently than the first, search the reversed word, so that fewer starts are necessary. Stop with || as soon as one direction succeeds. For many words on the same board I use a trie, so that common beginnings are searched only once.'],
  ['t', 'Which mistakes do you see most often in backtracking code?', 'First, storing the reference instead of a copy: the result then consists of many identical empty lists. Second, a missing or incomplete undo, for example when only the list but not the used flag is reset, or when a return stands before the undo. In board tasks the cell must be restored even after a success if the board is used later.\nThird, the wrong start: a loop from 0 for combinations creates permutations, start instead of i + 1 in the call uses elements repeatedly. Fourth, i > 0 instead of i > start when skipping duplicates. Fifth, path.remove(x) with an int, which removes by index. And sixth, no thought about the size: a solution with n! for n = 20 is correct and still unusable. I check these points on a small example with equal elements.'],
  ['t', 'Explain Next Permutation and why it needs no backtracking.', 'I look for the next larger arrangement in lexicographic order, in place. From the right I search the first position i with a[i] < a[i + 1]; everything to the right of it is descending, hence already the largest arrangement of these elements. If there is no such position, the array is the last permutation, and I reverse it to get the first one.\nOtherwise I look from the right for the first element larger than a[i], swap both, and reverse the part after i, which is still descending and thereby becomes the smallest arrangement. That is O(n) time and O(1) memory. Backtracking would generate up to n! arrangements to find one. The comparisons must be >= and <= so that equal elements are handled correctly. With repeated calls, one can iterate over all distinct permutations without recursion.'],
  ['t', 'How could you parallelise a backtracking search in Java?', 'The subtrees below the first one or two decisions are independent, so I can process each as a task, for example the 8 columns of the first queen. Every task needs its own state: its own path and own flags, because the shared list with choose and undo is not thread-safe. The results are combined at the end, with a sum for counting or by joining lists; a shared counter would be a LongAdder.\nThe subtrees differ in size, so a fixed division leaves threads idle. A ForkJoinPool with RecursiveTask balances this by work stealing: I fork down to a certain depth and compute sequentially below it, otherwise the overhead of the tasks dominates. If only one solution is wanted, the tasks check a volatile flag in order to stop early. The gain is at most the number of cores, so better pruning comes first.'],
  ['c', 'Combinations with a target sum', 'Write `class Sums` with `static java.util.List<java.util.List<Integer>> find(int[] a, int target)`: all different combinations of elements with this sum. Every **element** may be used once, `a` may contain equal values and is unsorted; values are ≥ 1. Each combination ascending, the results in lexicographic order. Do not change `a`.', `class Sums {
    static java.util.List<java.util.List<Integer>> find(int[] a, int target) {
        java.util.List<java.util.List<Integer>> out = new java.util.ArrayList<>();
        go(a, 0, target, new java.util.ArrayList<>(), out);
        return out;
    }
    private static void go(int[] a, int start, int rest, java.util.List<Integer> path, java.util.List<java.util.List<Integer>> out) {
        if (rest == 0) { out.add(path); return; }
        for (int i = start; i < a.length; i++) {
            path.add(a[i]);
            go(a, i + 1, rest - a[i], path, out);
            path.remove(path.size() - 1);
        }
    }
}`, `int[] a = {10, 1, 2, 7, 6, 1, 5};
checkEq(List.of(List.of(1, 1, 6), List.of(1, 2, 5), List.of(1, 7), List.of(2, 6)), Sums.find(a, 8), "classic");
checkEq("[10, 1, 2, 7, 6, 1, 5]", Arrays.toString(a), "input unchanged");
checkEq(List.of(List.of(1, 2, 2), List.of(5)), Sums.find(new int[]{2, 5, 2, 1, 2}, 5), "duplicates");
checkEq(List.of(), Sums.find(new int[]{3, 5}, 4), "impossible");
checkEq(List.of(), Sums.find(new int[0], 3), "empty");
int[] ones = new int[30];
Arrays.fill(ones, 1);
checkEq(List.of(Collections.nCopies(15, 1)), Sums.find(ones, 15), "30 equal values: skip siblings early");`, `class Sums {
    static java.util.List<java.util.List<Integer>> find(int[] a, int target) {
        int[] s = a.clone();
        java.util.Arrays.sort(s);
        java.util.List<java.util.List<Integer>> out = new java.util.ArrayList<>();
        go(s, 0, target, new java.util.ArrayList<>(), out);
        return out;
    }
    private static void go(int[] a, int start, int rest, java.util.List<Integer> path, java.util.List<java.util.List<Integer>> out) {
        if (rest == 0) { out.add(new java.util.ArrayList<>(path)); return; }
        for (int i = start; i < a.length && a[i] <= rest; i++) {
            if (i > start && a[i] == a[i - 1]) continue;
            path.add(a[i]);
            go(a, i + 1, rest - a[i], path, out);
            path.remove(path.size() - 1);
        }
    }
}`],
  ['c', 'Queens', 'Write `class Queens` with `static int count(int n)`: the number of ways to place n queens on an n × n board without any attacking another (n from 0 to 10; `count(0)` is 1), and `static int[] first(int n)`: the lexicographically first solution as an array “row → column”, or null if there is none.', `class Queens {
    static int count(int n) {
        int f = 1;
        for (int i = 2; i <= n; i++) f *= i;
        return f;
    }
    static int[] first(int n) {
        int[] a = new int[n];
        for (int i = 0; i < n; i++) a[i] = i;
        return a;
    }
}`, `int[] want = {1, 1, 0, 0, 2, 10, 4, 40, 92, 352, 724};
for (int n = 0; n < want.length; n++) checkEq(want[n], Queens.count(n), "n = " + n);
checkEq("[1, 3, 0, 2]", Arrays.toString(Queens.first(4)), "first for 4");
checkEq("[0, 4, 7, 5, 2, 6, 1, 3]", Arrays.toString(Queens.first(8)), "first for 8");
checkEq(null, Queens.first(3), "no solution for 3");
checkEq("[0]", Arrays.toString(Queens.first(1)), "one queen");`, `class Queens {
    static int count(int n) { return count(n, 0, 0, 0, 0); }
    private static int count(int n, int row, int cols, int d1, int d2) {
        if (row == n) return 1;
        int sum = 0;
        for (int c = 0; c < n; c++) {
            int a = 1 << c, b = 1 << (row - c + n), d = 1 << (row + c);
            if ((cols & a) == 0 && (d1 & b) == 0 && (d2 & d) == 0) sum += count(n, row + 1, cols | a, d1 | b, d2 | d);
        }
        return sum;
    }
    static int[] first(int n) {
        int[] at = new int[n];
        return place(n, 0, 0, 0, 0, at) ? at : null;
    }
    private static boolean place(int n, int row, int cols, int d1, int d2, int[] at) {
        if (row == n) return true;
        for (int c = 0; c < n; c++) {
            int a = 1 << c, b = 1 << (row - c + n), d = 1 << (row + c);
            if ((cols & a) != 0 || (d1 & b) != 0 || (d2 & d) != 0) continue;
            at[row] = c;
            if (place(n, row + 1, cols | a, d1 | b, d2 | d, at)) return true;
        }
        return false;
    }
}`],
  ['c', 'Word on a board', 'Write `class Board` with `static boolean contains(char[][] b, String word)`: can the word be formed by cells that are adjacent horizontally or vertically, using no cell twice? The board must be unchanged afterwards. The empty word is always contained.', `class Board {
    static boolean contains(char[][] b, String word) {
        StringBuilder all = new StringBuilder();
        for (char[] row : b) all.append(row);
        for (char c : word.toCharArray()) if (all.indexOf("" + c) < 0) return false;
        return true;
    }
}`, `char[][] b = {"ABCE".toCharArray(), "SFCS".toCharArray(), "ADEE".toCharArray()};
checkEq(true, Board.contains(b, "ABCCED"), "ABCCED");
checkEq(true, Board.contains(b, "SEE"), "SEE");
checkEq(false, Board.contains(b, "ABCB"), "no cell twice");
checkEq(true, Board.contains(b, ""), "empty word");
checkEq(false, Board.contains(b, "ABCESEEEFS"), "only three E can be reached");
checkEq("ABCE SFCS ADEE", new String(b[0]) + " " + new String(b[1]) + " " + new String(b[2]), "board unchanged");
checkEq(true, Board.contains(new char[][]{"CAA".toCharArray(), "AAA".toCharArray(), "BCD".toCharArray()}, "AAB"), "needs a restored cell");
checkEq(false, Board.contains(new char[][]{{'a', 'a'}}, "aaa"), "too few cells");
checkEq(true, Board.contains(new char[][]{{'x'}}, "x"), "one cell");
checkEq(false, Board.contains(new char[][]{{'a', 'b'}, {'c', 'd'}}, "ad"), "not diagonally");`, `class Board {
    static boolean contains(char[][] b, String word) {
        if (word.isEmpty()) return true;
        for (int r = 0; r < b.length; r++)
            for (int c = 0; c < b[r].length; c++)
                if (go(b, r, c, word, 0)) return true;
        return false;
    }
    private static boolean go(char[][] b, int r, int c, String w, int i) {
        if (i == w.length()) return true;
        if (r < 0 || c < 0 || r == b.length || c == b[r].length || b[r][c] != w.charAt(i)) return false;
        char keep = b[r][c];
        b[r][c] = 0;
        boolean found = go(b, r + 1, c, w, i + 1) || go(b, r - 1, c, w, i + 1)
                || go(b, r, c + 1, w, i + 1) || go(b, r, c - 1, w, i + 1);
        b[r][c] = keep;
        return found;
    }
}`],
],
'dynamic-programming': [
  ['m', 'Which two properties does a problem need for dynamic programming?', ['Sorted input and unique values', 'Overlapping subproblems and optimal substructure', 'A graph and weights', 'Recursion and loops'], 1, 'The same questions recur, and best solutions consist of best partial solutions.'],
  ['m', 'What should you write down first?', ['What `dp[i]` means, in one sentence', 'The loops', 'The size of the array', 'The output format'], 0, 'Transition and base case follow from the state.'],
  ['m', 'How do you compute the cost of a DP solution?', ['n · log n', '2 to the number of states', 'Number of states times work per state', 'Always O(n²)'], 2, 'Each state is computed exactly once.'],
  ['m', 'House Robber: which transition is right?', ['`dp[i-1] + a[i]`', '`max(dp[i-1], dp[i-2])`', '`dp[i-2] + a[i-1]`', '`max(dp[i-1], dp[i-2] + a[i])`'], 3, 'Leave the house, or take it and skip its neighbour.'],
  ['m', 'Coin Change: why fill with `amount + 1` and not with `Integer.MAX_VALUE`?', ['It is faster', 'MAX_VALUE + 1 overflows to a negative number', 'An int cannot store MAX_VALUE', 'To save memory'], 1, 'The negative value would win every minimum.'],
  ['m', 'Coins 1, 3, 4 and amount 6: why is “largest coin first” wrong?', ['It gives 3 coins, but 3 + 3 needs only 2', 'It never ends', 'It gives 7', 'It is right'], 0, '4 + 1 + 1 against 3 + 3.'],
  ['m', 'What does “pseudo-polynomial” mean for O(n · W)?', ['It is a guess', 'It is exponential in n', 'The cost depends on the numeric value of W, not on the length of the input', 'It is polynomial only on average'], 2, 'Each additional digit of W multiplies the cost by ten.'],
  ['m', 'LIS with “longest that ends at i”: where is the final answer?', ['In dp[0]', 'In dp[n − 1]', 'In the sum of all', 'In the maximum of all dp[i]'], 3, 'The best subsequence can end at any position.'],
  ['m', 'What does `tails` in the O(n log n) solution of LIS contain?', ['The longest increasing subsequence itself', 'For every length the smallest possible last value', 'All elements sorted', 'The predecessors'], 1, 'Its length is right, its content usually is no real subsequence.'],
  ['m', 'LCS: the last letters are equal. What is `dp[i][j]`?', ['`dp[i-1][j-1] + 1`', '`max(dp[i-1][j], dp[i][j-1]) + 1`', '`dp[i-1][j-1]`', '`0`'], 0, 'The common letter extends the solution of both shorter prefixes.'],
  ['m', 'Edit distance: what is `dp[i][0]`?', ['0', '1', 'i', '−1'], 2, 'i letters become the empty text by i deletions.'],
  ['m', 'Edit distance: which operation corresponds to the left neighbour `dp[i][j-1]`?', ['Delete from a', 'Replace', 'Nothing', 'Insert a letter of b'], 3, 'The first j − 1 letters were already produced, and the j-th is added.'],
  ['m', '0/1 knapsack with one array. In which direction does the capacity run?', ['Forwards', 'Backwards', 'It does not matter', 'Only even values'], 1, 'Forwards an item could be used several times.'],
  ['m', 'Coin Change II (number of combinations): which loop is outside?', ['The coins', 'The amounts', 'Either', 'Both in one loop'], 0, 'Otherwise 1 + 2 and 2 + 1 are counted separately.'],
  ['m', 'What is the danger of top-down with n = 100 000?', ['Wrong results', 'More states than in the table', 'StackOverflowError', 'It cannot use arrays'], 2, 'The recursion may go as deep as n.'],
  ['m', 'Why is a memo initialised with −1 rather than 0?', ['−1 is faster', 'Java requires it', 'For sorting', '0 can be a valid result and would be recomputed again and again'], 3, 'The marker must be a value that cannot be a result.'],
  ['m', 'How is Partition Equal Subset Sum reduced to a knapsack?', ['Sort and split in the middle', 'Can a subset reach sum / 2?', 'Take the largest first', 'Two heaps'], 1, 'Then the rest has the same sum automatically.'],
  ['m', 'What do you lose with the row trick (one row instead of a table)?', ['The ability to reconstruct the path', 'Correctness', 'Speed', 'The base case'], 0, 'The earlier rows that you would walk back through are overwritten.'],
  ['m', 'Maximum Product Subarray: what do you keep besides the largest product?', ['The sum', 'The length', 'The smallest product', 'The number of zeros'], 2, 'A negative factor turns the smallest into the largest.'],
  ['m', 'Which question indicates backtracking rather than DP?', ['How many ways are there?', 'What is the smallest cost?', 'Is it possible?', 'List all solutions'], 3, 'If all are to be listed, the output itself can be exponential.'],
  ['o', `int[] dp = new int[7];
dp[0] = dp[1] = 1;
for (int i = 2; i < 7; i++) dp[i] = dp[i - 1] + dp[i - 2];
System.out.println(dp[6]);`, ['8', '13', '21', '6'], 1, '1 1 2 3 5 8 13: the ways to climb six stairs.'],
  ['o', `int skip = 0, best = 0;
for (int x : new int[]{5, 1, 1, 5}) { int next = Math.max(best, skip + x); skip = best; best = next; }
System.out.println(best);`, ['6', '12', '10', '7'], 2, 'First and last house: 5 + 5. It is not simply “every second one”.'],
  ['o', `int[] dp = new int[7];
Arrays.fill(dp, 7);
dp[0] = 0;
for (int x = 1; x < 7; x++) for (int c : new int[]{1, 3, 4}) if (c <= x) dp[x] = Math.min(dp[x], dp[x - c] + 1);
System.out.println(dp[5] + " " + dp[6]);`, ['2 2', '2 3', '3 2', '1 2'], 0, '5 = 4 + 1 and 6 = 3 + 3.'],
  ['o', `int[] dp = new int[5];
Arrays.fill(dp, Integer.MAX_VALUE);
dp[0] = 0;
for (int x = 1; x < 5; x++) if (x >= 3) dp[x] = Math.min(dp[x], dp[x - 3] + 1);
System.out.println(dp[3] + " " + dp[4]);`, ['1 2147483647', '1 2', '1 -1', '1 -2147483648'], 3, 'dp[1] is MAX_VALUE, and + 1 overflows: the impossible amount gets the smallest value.'],
  ['o', `int[] a = {3, 1, 2, 4};
int[] dp = new int[4];
int best = 0;
for (int i = 0; i < 4; i++) {
  dp[i] = 1;
  for (int j = 0; j < i; j++) if (a[j] < a[i]) dp[i] = Math.max(dp[i], dp[j] + 1);
  best = Math.max(best, dp[i]);
}
System.out.println(Arrays.toString(dp) + " " + best);`, ['[1, 2, 3, 4] 4', '[1, 1, 2, 3] 3', '[1, 1, 1, 2] 2', '[1, 1, 2, 2] 2'], 1, '1, 2, 4 is the longest one; 3 has nothing smaller before it.'],
  ['o', `int[] tails = new int[5];
int len = 0;
for (int x : new int[]{4, 5, 6, 1, 2}) {
  int i = Arrays.binarySearch(tails, 0, len, x);
  if (i < 0) i = -i - 1;
  tails[i] = x;
  if (i == len) len++;
}
System.out.println(len + " " + Arrays.toString(Arrays.copyOf(tails, len)));`, ['3 [4, 5, 6]', '2 [1, 2]', '3 [1, 2, 6]', '5 [1, 2, 4, 5, 6]'], 2, 'The length 3 is right (4 5 6), but 1 2 6 is no subsequence of the input.'],
  ['o', `int[] dp = new int[5];
dp[0] = 1;
for (int c : new int[]{1, 2}) for (int x = c; x < 5; x++) dp[x] += dp[x - c];
System.out.println(dp[4]);`, ['3', '5', '2', '4'], 0, 'Coins outside: 1111, 112, 22. With the amounts outside it would be 5.'],
  ['o', `int[] dp = new int[7];
int w = 2, v = 3;
for (int c = w; c < 7; c++) dp[c] = Math.max(dp[c], dp[c - w] + v);
int forward = dp[6];
dp = new int[7];
for (int c = 6; c >= w; c--) dp[c] = Math.max(dp[c], dp[c - w] + v);
System.out.println(forward + " " + dp[6]);`, ['3 3', '9 9', '3 9', '9 3'], 3, 'Forwards the item is used three times, backwards only once.'],
  ['o', `String a = "ab", b = "ba";
int[][] dp = new int[3][3];
for (int i = 1; i < 3; i++) for (int j = 1; j < 3; j++)
  dp[i][j] = a.charAt(i - 1) == b.charAt(j - 1) ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
System.out.println(Arrays.deepToString(dp));`, ['[[0, 0, 0], [0, 1, 1], [0, 1, 2]]', '[[0, 0, 0], [0, 0, 1], [0, 1, 1]]', '[[0, 1, 2], [1, 1, 1], [2, 1, 2]]', '[[0, 0, 0], [0, 0, 1], [0, 1, 2]]'], 1, 'Only “a” or “b” is common: length 1.'],
  ['o', `int[] dp = {1, 1, 1};
for (int r = 1; r < 3; r++) for (int c = 1; c < 3; c++) dp[c] += dp[c - 1];
System.out.println(Arrays.toString(dp));`, ['[1, 2, 3]', '[1, 4, 9]', '[1, 3, 6]', '[3, 3, 3]'], 2, 'Third row of Unique Paths: 6 ways through a 3 × 3 grid.'],
  ['o', `boolean[] ok = new boolean[8];
ok[0] = true;
for (int x : new int[]{2, 5}) for (int s = 7; s >= x; s--) ok[s] |= ok[s - x];
StringBuilder sb = new StringBuilder();
for (int s = 0; s < 8; s++) if (ok[s]) sb.append(s);
System.out.println(sb);`, ['0257', '02457', '257', '024567'], 0, 'Subset sums of {2, 5}: 0, 2, 5 and 7. 4 would need the 2 twice.'],
  ['o', `int cur = 0, best = Integer.MIN_VALUE;
for (int x : new int[]{-2, 3, -1, 4, -9, 5}) { cur = Math.max(x, cur + x); best = Math.max(best, cur); }
System.out.println(best);`, ['5', '7', '12', '6'], 3, '3 − 1 + 4 = 6 is the best contiguous sum.'],
  ['t', 'What is dynamic programming, and when can it be applied?', 'Dynamic programming solves a problem by computing each subproblem once, storing the result and combining larger solutions from it. Two conditions are needed. Overlapping subproblems: the same question appears repeatedly in the recursion, otherwise storing does not help. Optimal substructure: the best solution is composed of best solutions of the subproblems, and the rest depends only on the state, not on the way to it.\nI recognise candidates by questions such as “how many ways”, “maximum/minimum” or “is it possible” on sequences, amounts or grids. The cost is the number of states times the work per state. If all solutions are to be listed, it is backtracking; if a local best choice is provably right, greedy is simpler.'],
  ['t', 'Walk through how you develop a DP solution in an interview.', 'I start with the state as a complete sentence, for example “dp[x] is the smallest number of coins for amount x”. Then I ask for the last decision: the last coin was one of the coins c, so dp[x] = 1 + min(dp[x − c]). Base case: dp[0] = 0, and an unreachable marker for the rest. Order: ascending amounts, since only smaller ones are needed. Answer: dp[amount], or −1 if the marker is still there.\nI state the cost, amount times coins, and check a small example by hand. If the order is unclear to me, I write the recursion with a memo first, which is easier to get right, and then turn it into a table. Finally I check whether only one row or a few variables are needed and offer this as an optimisation.'],
  ['t', 'Compare top-down with memoisation and bottom-up with a table.', 'Top-down is the recursion with a store: I look up first and compute otherwise. It follows the thought directly, needs no order, and computes only the states that are reached. Its disadvantages are the recursion depth, with the danger of a StackOverflowError for large n, and the overhead of calls. As memo I use an array with −1, not a HashMap with composed string keys.\nBottom-up fills a table in an order in which all inputs are already known. It is faster, has no depth limit, and often permits keeping only one row or two variables. In return I have to know the order, for intervals by length, and all states are computed. In an interview I begin with the version I can write without errors, usually the memo, and mention the other.'],
  ['t', 'Explain the 0/1 knapsack and why the inner loop runs backwards.', 'dp[i][w] is the greatest value with the first i items and capacity w. For each item I decide: leave it, dp[i − 1][w], or take it, dp[i − 1][w − weight] + value; the maximum counts. That is O(n · W) time. As only the previous row is needed, one array suffices.\nThen the direction matters. When I update dp[w], dp[w − weight] must still be the value of the previous row, without this item. If I go from large to small capacities, the smaller ones have not been updated yet: every item is used at most once. If I went forwards, dp[w − weight] would already contain the item, and it could be used repeatedly. That is exactly right for the unbounded knapsack and for coins. The runtime is pseudo-polynomial, so for huge W I would choose another state, for example the value.'],
  ['t', 'Longest Increasing Subsequence: explain both solutions.', 'In the O(n²) solution dp[i] is the length of the longest increasing subsequence that ends at i. For each i I look at all j < i with a[j] < a[i] and take the best plus 1. The answer is the maximum of all, not the last value. With a predecessor array I can output the sequence.\nThe O(n log n) solution keeps, for every length, the smallest last value with which such a subsequence can end. This array is sorted. For each x I find by binary search the first value ≥ x and replace it, or append x if all are smaller. A smaller end is always better, because more can follow. The length of the array is the answer; its content is in general not a subsequence of the input. For non-decreasing sequences I look for the first value > x. For the sequence itself I additionally store indices and predecessors.'],
  ['t', 'Describe the edit distance and where it is used.', 'dp[i][j] is the smallest number of insertions, deletions and replacements to turn the first i letters of a into the first j letters of b. If the last letters are equal, the value of dp[i − 1][j − 1] is taken over. Otherwise it is 1 plus the minimum of three: diagonal for replacing, above for deleting, left for inserting. The first row and column are 0, 1, 2, …, since only insertions or deletions are possible there. The cost is O(m · n) time, and memory O(n) with two rows.\nIt is used in spell checking, fuzzy search, comparing names when merging records, and in bioinformatics with weighted operations. For large dictionaries one does not compare with every word: a limit k restricts the computation to a diagonal strip, and an automaton or a trie shares the work among words with equal beginnings.'],
  ['t', 'Number of combinations versus number of sequences for an amount: what is the difference in the code?', 'Both use dp[x] as the number of ways for amount x and add dp[x − c]. With the coins in the outer loop, coin after coin is worked in: first all amounts using only coin 1, then those that additionally use coin 2. Every combination is thereby counted in exactly one order. This is Coin Change II.\nWith the amounts outside, for each amount every coin can be the last one. So 1 + 2 and 2 + 1 are counted separately. That is the number of ordered sequences, as in Combination Sum IV or Climbing Stairs with steps of 1 and 2. For amount 3 and coins 1, 2 the results are 2 and 3. I always check this with such a small example, because the wrong order compiles and returns plausible numbers. For the minimum number of coins the order makes no difference.'],
  ['t', 'How do you reconstruct the solution itself and not only its value?', 'There are two ways. Either I store for each state which decision led to the best value: for coins the last coin used, for LIS the predecessor index. Then I walk back from the answer to the base case and reverse the sequence. Or I keep the complete table and determine the decision again on the way back: in LCS I go diagonally if the letters are equal, otherwise to the larger neighbour.\nBoth need the full table or an additional array; the optimisation to one row removes this possibility. So I ask first whether only the value is required. For long texts, Hirschberg’s algorithm combines both: it finds the LCS itself in O(m · n) time with linear memory by dividing in the middle. If all optimal solutions are wanted, I run a backtracking over the finished table.'],
  ['t', 'The stock problems (with cooldown, with fee, at most k transactions) look different. What is the common approach?', 'I describe the situation at the end of a day by a few states: I own a share, or I do not own one, and possibly the number of transactions already used. For every day I compute the best balance in each state from the previous day. Own: keep it, or buy today, thus the balance without a share minus the price. Not own: stay so, or sell today, thus the balance with a share plus the price.\nA fee is subtracted when selling. The cooldown needs a third state, “sold today”, from which one cannot buy on the next day. For at most k transactions the states get the index of the transaction, 2k variables in total. The runtime is O(n) or O(n · k) with constant or small memory. It is a small state machine, and drawing it is the best explanation in the interview.'],
  ['t', 'Your DP returns a result that is off by a little. How do you find the mistake?', 'I print the table for a tiny example and compare it with values calculated by hand. Usually the cause is one of five. The state sentence is imprecise: “up to i” and “ends at i” were mixed, or the answer is read from the wrong cell. The base case is missing, for example dp[i][0] = i in the edit distance, because Java initialises with 0. The indices are shifted: dp[i] stands for the first i letters, so the letter is a[i − 1].\nFourth, the loop order: capacity forwards instead of backwards, or amounts outside instead of coins. Fifth, overflow with Integer.MAX_VALUE + 1, or a number of ways that exceeds int. In addition I write a brute force recursion and compare both on random small inputs; that finds even rare cases within seconds.'],
  ['c', 'Fewest coins, with the coins', 'Write `class Coins` with `static java.util.List<Integer> fewest(int[] coins, int amount)`: a list with the smallest possible number of coins (each usable any number of times) that adds up to `amount`, sorted ascending; if there are several solutions, any of them; `null` if it is impossible; an empty list for 0. Coins are ≥ 1.', `class Coins {
    static java.util.List<Integer> fewest(int[] coins, int amount) {
        int[] c = coins.clone();
        java.util.Arrays.sort(c);
        java.util.List<Integer> out = new java.util.ArrayList<>();
        for (int i = c.length - 1; i >= 0; i--) while (amount >= c[i]) { out.add(0, c[i]); amount -= c[i]; }
        return amount == 0 ? out : null;
    }
}`, `checkEq(List.of(3, 3), Coins.fewest(new int[]{1, 3, 4}, 6), "greedy would need three");
checkEq(List.of(), Coins.fewest(new int[]{5}, 0), "zero");
checkEq(null, Coins.fewest(new int[]{2}, 3), "impossible");
checkEq(List.of(5, 5), Coins.fewest(new int[]{5, 3}, 10), "no 1 available");
checkEq(List.of(7), Coins.fewest(new int[]{7, 2_000_000_000}, 7), "huge coin");
int[] coins = {186, 419, 83, 408};
List<Integer> big = Coins.fewest(coins, 6249);
checkEq(20, big.size(), "known hard case");
checkEq(6249, big.stream().mapToInt(x -> x).sum(), "sum is right");
List<Integer> sorted = new ArrayList<>(big);
Collections.sort(sorted);
checkEq(sorted, big, "ascending");
check(big.stream().allMatch(x -> Arrays.stream(coins).anyMatch(c -> c == x)), "only given coins");`, `class Coins {
    static java.util.List<Integer> fewest(int[] coins, int amount) {
        int[] dp = new int[amount + 1], last = new int[amount + 1];
        java.util.Arrays.fill(dp, amount + 1);
        dp[0] = 0;
        for (int x = 1; x <= amount; x++)
            for (int c : coins)
                if (c <= x && dp[x - c] + 1 < dp[x]) { dp[x] = dp[x - c] + 1; last[x] = c; }
        if (dp[amount] > amount) return null;
        java.util.List<Integer> out = new java.util.ArrayList<>();
        for (int x = amount; x > 0; x -= last[x]) out.add(last[x]);
        java.util.Collections.sort(out);
        return out;
    }
}`],
  ['c', 'Edit distance', 'Write `class Distance` with `static int edit(String a, String b)`: the smallest number of insertions, deletions and replacements of single characters that turn `a` into `b`. O(length · length) time; two texts of 3000 characters must work.', `class Distance {
    static int edit(String a, String b) {
        int d = Math.abs(a.length() - b.length());
        for (int i = 0; i < Math.min(a.length(), b.length()); i++) if (a.charAt(i) != b.charAt(i)) d++;
        return d;
    }
}`, `checkEq(3, Distance.edit("horse", "ros"), "horse → ros");
checkEq(5, Distance.edit("intention", "execution"), "intention → execution");
checkEq(0, Distance.edit("", ""), "both empty");
checkEq(4, Distance.edit("", "java"), "only insertions");
checkEq(4, Distance.edit("java", ""), "only deletions");
checkEq(2, Distance.edit("abcdef", "bcdefg"), "shifted by one");
checkEq(1, Distance.edit("spring", "sprint"), "one replacement");
checkEq(0, Distance.edit("same", "same"), "equal");
checkEq(2, Distance.edit("ab", "ba"), "swapping counts as two");
String x = "ab".repeat(1500), y = "ba".repeat(1500);
checkEq(2, Distance.edit(x, y), "3000 characters");`, `class Distance {
    static int edit(String a, String b) {
        int[] prev = new int[b.length() + 1];
        for (int j = 0; j <= b.length(); j++) prev[j] = j;
        for (int i = 1; i <= a.length(); i++) {
            int[] cur = new int[b.length() + 1];
            cur[0] = i;
            for (int j = 1; j <= b.length(); j++)
                cur[j] = a.charAt(i - 1) == b.charAt(j - 1) ? prev[j - 1]
                        : 1 + Math.min(prev[j - 1], Math.min(prev[j], cur[j - 1]));
            prev = cur;
        }
        return prev[b.length()];
    }
}`],
  ['c', 'Three DP classics', 'Write `class Classics` with `static int robCircle(int[] a)` (houses in a circle, no two neighbours; values ≥ 0), `static int lis(int[] a)` (length of the longest strictly increasing subsequence, O(n log n)) and `static long combinations(int[] coins, int amount)` (number of combinations, order irrelevant; all coins different).', `class Classics {
    static int robCircle(int[] a) {
        int skip = 0, best = 0;
        for (int x : a) { int n = Math.max(best, skip + x); skip = best; best = n; }
        return best;
    }
    static int lis(int[] a) {
        int run = 0, best = 0;
        for (int i = 0; i < a.length; i++) { run = i > 0 && a[i] > a[i - 1] ? run + 1 : 1; best = Math.max(best, run); }
        return best;
    }
    static long combinations(int[] coins, int amount) {
        long[] dp = new long[amount + 1];
        dp[0] = 1;
        for (int x = 1; x <= amount; x++) for (int c : coins) if (c <= x) dp[x] += dp[x - c];
        return dp[amount];
    }
}`, `checkEq(3, Classics.robCircle(new int[]{2, 3, 2}), "first and last are neighbours");
checkEq(4, Classics.robCircle(new int[]{1, 2, 3, 1}), "1 + 3");
checkEq(5, Classics.robCircle(new int[]{5}), "one house");
checkEq(0, Classics.robCircle(new int[0]), "no house");
checkEq(7, Classics.robCircle(new int[]{7, 4}), "two houses");
checkEq(4, Classics.lis(new int[]{10, 9, 2, 5, 3, 7, 101, 18}), "2 3 7 18");
checkEq(1, Classics.lis(new int[]{7, 7, 7}), "strictly");
checkEq(0, Classics.lis(new int[0]), "empty");
int[] a = new int[200_000];
for (int i = 0; i < a.length; i++) a[i] = i % 2 == 0 ? i : i - 2;
checkEq(100_000, Classics.lis(a), "200 000 values");
checkEq(2L, Classics.combinations(new int[]{1, 2}, 3), "1+1+1 and 1+2");
checkEq(541L, Classics.combinations(new int[]{1, 2, 5}, 100), "amount 100");
checkEq(1L, Classics.combinations(new int[]{3}, 0), "amount 0");
checkEq(0L, Classics.combinations(new int[]{3}, 4), "impossible");`, `class Classics {
    static int robCircle(int[] a) {
        if (a.length == 0) return 0;
        if (a.length == 1) return a[0];
        return Math.max(rob(a, 0, a.length - 1), rob(a, 1, a.length));
    }
    private static int rob(int[] a, int from, int to) {
        int skip = 0, best = 0;
        for (int i = from; i < to; i++) { int n = Math.max(best, skip + a[i]); skip = best; best = n; }
        return best;
    }
    static int lis(int[] a) {
        int[] tails = new int[a.length];
        int len = 0;
        for (int x : a) {
            int i = java.util.Arrays.binarySearch(tails, 0, len, x);
            if (i < 0) i = -i - 1;
            tails[i] = x;
            if (i == len) len++;
        }
        return len;
    }
    static long combinations(int[] coins, int amount) {
        long[] dp = new long[amount + 1];
        dp[0] = 1;
        for (int c : coins) for (int x = c; x <= amount; x++) dp[x] += dp[x - c];
        return dp[amount];
    }
}`],
],
'greedy-intervals': [
  ['m', 'What characterises a greedy algorithm?', ['It tries all possibilities', 'It takes the locally best choice and never revises it', 'It stores partial results', 'It always sorts'], 1, 'That is why the choice must be provably right.'],
  ['m', 'How does an exchange argument work?', ['Put the greedy choice into an optimal solution and show that it stays valid and no worse', 'Swap two elements in the array', 'Test many examples', 'Compare with DP'], 0, 'Then there is an optimal solution that starts with the greedy choice.'],
  ['m', 'Which meeting should you choose first to hold as many as possible in one room?', ['The shortest', 'The one that starts first', 'The one that ends first', 'The one with the fewest conflicts'], 2, 'It leaves the most time for the rest.'],
  ['m', 'Meetings have different profits now. What do you use?', ['The same greedy choice', 'Sort by profit', 'A stack', 'Dynamic programming'], 3, 'A long, profitable meeting can beat several short ones.'],
  ['m', 'Merge Intervals: what do you sort by?', ['Start', 'End', 'Length', 'Not at all'], 0, 'Then a new interval can only overlap with the last one of the result.'],
  ['m', 'Merging: why `max(last.end, end)`?', ['For safety against overflow', 'The new interval may lie completely inside the last one', 'Because the ends are sorted', 'To count overlaps'], 1, '[1, 10] and [2, 3] give [1, 10].'],
  ['m', 'Two closed intervals a and b overlap exactly if …', ['`a.start < b.start`', '`a.end == b.start`', '`a.start <= b.end && b.start <= a.end`', '`a.start >= b.end || b.start >= a.end`'], 2, 'Each one starts before the other ends.'],
  ['m', 'Meeting Rooms II with a heap: what does the heap contain?', ['Start times', 'Lengths', 'Room numbers', 'End times of occupied rooms'], 3, 'The top says which room becomes free first.'],
  ['m', 'What is the condition for reusing a room for the meeting [s, e)?', ['`heap.peek() >= s`', '`heap.peek() <= s`', '`heap.size() > 1`', '`heap.peek() == e`'], 1, 'The earliest end is not later than the new start.'],
  ['m', 'How do you quickly check a new booking against a growing calendar?', ['A TreeMap with floorEntry and ceilingKey', 'A sorted array with a loop', 'A HashMap', 'A PriorityQueue'], 0, 'Only the neighbours before and after can collide: O(log n).'],
  ['m', 'Jump Game: what has to be stored?', ['All reachable cells', 'The path', 'The furthest reachable index', 'The number of zeros'], 2, 'Everything up to it is reachable as well.'],
  ['m', 'Jump Game II: why does the loop end at n − 2?', ['To avoid an ArrayIndexOutOfBoundsException', 'The last cell is always 0', 'It saves time only', 'At the last cell no further jump must be counted'], 3, 'Otherwise a jump is counted if the end coincides with a level border.'],
  ['m', 'Gas Station: the tank becomes negative after station i. What next?', ['Start one station later', 'Start at i + 1', 'Return −1', 'Start at i'], 1, 'All starts in between would fail at the same place.'],
  ['m', 'Gas Station: when is there no solution at all?', ['If total gas is less than total cost', 'If a station has 0 gas', 'If the first station fails', 'If all costs are equal'], 0, 'Otherwise the last candidate always works.'],
  ['m', 'Candy: why two passes?', ['For sorting', 'To save memory', 'One for the left and one for the right neighbour', 'The first counts the children'], 2, 'The two-sided condition is split into two one-sided ones.'],
  ['m', 'Buy and Sell Stock II with any number of trades: the profit is …', ['maximum − minimum', 'last − first price', 'the longest rise', 'the sum of all positive daily differences'], 3, 'Each rise can be taken along as a sequence of daily steps.'],
  ['m', 'Which comparator is right for coordinates up to ±2³¹?', ['`(x, y) -> x[0] - y[0]`', '`Comparator.comparingInt(x -> x[0])`', '`(x, y) -> y[0] - x[0]`', '`(x, y) -> x[0] > y[0] ? 1 : 0`'], 1, 'Subtraction overflows, and the last one violates the contract.'],
  ['m', 'For the fractional knapsack greedy is right, for 0/1 not. Why?', ['Items cannot be divided, so unused gaps can remain', 'The weights are integers', '0/1 has more items', 'It is right for both'], 0, 'An item with a slightly worse ratio can fill the bag better.'],
  ['m', 'You are unsure whether a greedy idea is right. What is the best quick test?', ['Run it on the example', 'Ask for a hint', 'Compare it with brute force on small random inputs', 'Test with a very large input'], 2, 'A counterexample usually shows up within seconds.'],
  ['m', 'Two users book the same slot at the same moment. What protects against double booking?', ['Sorting the bookings', 'A check in Java before the INSERT', 'A TreeMap in each server', 'A constraint or lock in the database'], 3, 'Between the check and the insert another transaction can come in.'],
  ['o', `int[][] a = {{1, 10}, {2, 3}, {11, 12}};
List<int[]> out = new ArrayList<>();
for (int[] x : a)
  if (out.isEmpty() || out.get(out.size() - 1)[1] < x[0]) out.add(x);
  else out.get(out.size() - 1)[1] = x[1];
System.out.println(Arrays.deepToString(out.toArray()));`, ['[[1, 10], [11, 12]]', '[[1, 3], [11, 12]]', '[[1, 12]]', '[[1, 10], [2, 3], [11, 12]]'], 1, 'Without Math.max the nested interval shortens the large one: a typical mistake.'],
  ['o', `int[][] a = {{1, 3}, {2, 4}, {3, 5}, {5, 6}};
int kept = 0, end = Integer.MIN_VALUE;
for (int[] x : a) if (x[0] >= end) { kept++; end = x[1]; }
System.out.println(kept + " " + end);`, ['3 6', '2 5', '4 6', '2 6'], 0, 'The ends are already sorted: [1, 3], [3, 5] and [5, 6] stay.'],
  ['o', `PriorityQueue<Integer> ends = new PriorityQueue<>();
int max = 0;
for (int[] m : new int[][]{{1, 5}, {2, 3}, {3, 6}, {4, 7}}) {
  if (!ends.isEmpty() && ends.peek() <= m[0]) ends.poll();
  ends.add(m[1]);
  max = Math.max(max, ends.size());
}
System.out.println(max);`, ['2', '4', '3', '1'], 2, 'At time 4 three meetings run: [1,5], [3,6], [4,7]. [2,3] had made its room free.'],
  ['o', `int[] a = {3, 2, 1, 0, 4};
int reach = 0, i = 0;
for (; i < a.length && i <= reach; i++) reach = Math.max(reach, i + a[i]);
System.out.println(reach + " " + i);`, ['8 5', '3 3', '4 5', '3 4'], 3, 'Every way ends at index 3, whose value is 0; index 4 is never reached.'],
  ['o', `int[] a = {1, 1, 1, 1};
int jumps = 0, end = 0, far = 0;
for (int i = 0; i < a.length; i++) {
  far = Math.max(far, i + a[i]);
  if (i == end) { jumps++; end = far; }
}
System.out.println(jumps);`, ['3', '4', '2', '1'], 1, 'The loop runs one cell too far: 3 jumps suffice, the last one is counted wrongly. It should end at length − 1.'],
  ['o', `int[] d = {-2, 4, -3, 1};
int tank = 0, start = 0;
for (int i = 0; i < d.length; i++) { tank += d[i]; if (tank < 0) { start = i + 1; tank = 0; } }
System.out.println(start + " " + tank);`, ['1 2', '0 0', '3 1', '1 0'], 0, 'After the failure at 0 the start is 1: 4, 1, 2 remain non-negative.'],
  ['o', `int[] r = {1, 2, 3, 1};
int[] c = {1, 1, 1, 1};
for (int i = 1; i < 4; i++) if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;
for (int i = 2; i >= 0; i--) if (r[i] > r[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
System.out.println(Arrays.toString(c));`, ['[1, 2, 2, 1]', '[1, 1, 2, 1]', '[1, 2, 3, 1]', '[1, 2, 3, 4]'], 2, 'The second pass would need only 2 for the third child, but max keeps the 3.'],
  ['o', `int sum = 0;
int[] p = {1, 4, 2, 6, 6, 3};
for (int i = 1; i < p.length; i++) sum += Math.max(0, p[i] - p[i - 1]);
System.out.println(sum);`, ['5', '2', '9', '7'], 3, '3 for the rise from 1 to 4 and 4 from 2 to 6.'],
  ['o', `TreeMap<Integer, Integer> cal = new TreeMap<>(Map.of(10, 20, 30, 40));
System.out.println(cal.floorEntry(25) + " " + cal.ceilingKey(25) + " " + cal.floorEntry(5));`, ['10=20 30 null', '30=40 10 null', '20 30 0', '10=20 30 10=20'], 0, 'The booking before 25 ends at 20, the next starts at 30; nothing lies before 5.'],
  ['o', `int[] diff = new int[8];
for (int[] t : new int[][]{{2, 1, 5}, {3, 3, 7}}) { diff[t[1]] += t[0]; diff[t[2]] -= t[0]; }
int cur = 0, max = 0;
for (int d : diff) { cur += d; max = Math.max(max, cur); }
System.out.println(max + " " + cur);`, ['3 0', '5 5', '5 0', '2 0'], 2, 'Between stop 3 and 5 both groups are in the car: 2 + 3. In the end it is empty.'],
  ['o', `int[][] a = {{Integer.MIN_VALUE, 0}, {1, 2}};
Arrays.sort(a, (x, y) -> x[0] - y[0]);
System.out.println(a[0][0]);`, ['-2147483648', '1', '0', '2'], 1, 'The difference between 1 and MIN_VALUE overflows, so the order is wrong. Use comparingInt.'],
  ['o', `int[] a = {1, 5}, b = {4, 9};
int s = Math.max(a[0], b[0]), e = Math.min(a[1], b[1]);
System.out.println(s <= e ? "[" + s + ", " + e + "]" : "none");`, ['[1, 9]', 'none', '[5, 4]', '[4, 5]'], 3, 'Intersection: the later start and the earlier end.'],
  ['t', 'When is a greedy algorithm right, and how do you convince an interviewer?', 'It is right if there is always an optimal solution containing the local choice, and if the rest is a smaller problem of the same kind. I show it with an exchange argument: I take any optimal solution, replace its first choice with mine, and show that it stays valid and is no worse. For room planning, my meeting ends no later than the first one of the optimum, so nothing collides, and the number is equal.\nBefore that I look for a counterexample for a minute or two. If values, weights or limited capacities occur, distrust is appropriate, and I tend towards dynamic programming. In practice I also compare with a brute force on small random inputs. If I cannot find a reason, I say so and offer the DP version.'],
  ['t', 'Explain Merge Intervals with its details.', 'I sort the intervals by their start. Then I go through them and compare each only with the last interval of the result. If its start is not after the last end, they overlap, and I set the end to the maximum of both. Otherwise I append it. The maximum is required because an interval can lie completely inside the previous one. The cost is O(n log n) for sorting, the pass is O(n), and the result needs O(n) memory.\nComparing with the last one suffices, since all earlier results end before the last one starts. I would ask whether touching intervals belong together, whether the input may be changed, and whether it is sorted already. In Java I use Comparator.comparingInt instead of a subtraction, and I copy the arrays if I change their ends.'],
  ['t', 'How many meeting rooms are needed? Present several solutions.', 'With a heap: sort by start, and keep the end times of the occupied rooms in a min-heap. For each meeting I check whether the earliest end is at most the new start; if so, this room is reused, thus poll. Then I add the new end. The largest size of the heap is the answer, O(n log n). This version can also say which meeting takes place in which room.\nWith two arrays: sort starts and ends separately. If the next start is before the next end, one more room is needed, otherwise one was released. With events: +1 at a start, −1 at an end, sort by time and, for equal times, ends first; the maximum of the running sum is the answer. This one generalises to weights such as participants. For small integer times a difference array without sorting suffices.'],
  ['t', 'Sort by start or by end? Explain when each is right.', 'For merging I sort by start. Then overlapping intervals are neighbours, and every new one has to be compared only with the last result. If I sorted by end, a long interval that comes late could swallow several earlier results.\nFor choosing as many non-overlapping ones as possible I sort by end and take every one that starts after the last chosen end. The one that ends first leaves the most room, and this can be proved by exchange. Sorting by start and always taking the first is wrong here: [1, 100] would block everything. It works only with the extra rule of keeping the one with the smaller end when two overlap. For counting at the same time, both orders are needed separately. So: start to merge, end to select, both to count.'],
  ['t', 'Explain Jump Game I and II and why no dynamic programming is needed.', 'As DP: a cell is reachable if some earlier reachable cell can jump that far, O(n²). But if index r is reachable, everything before it is as well, since a shorter jump is always allowed. Therefore a single number suffices: the furthest reachable index. I go from left to right, stop if i lies beyond it, and otherwise update it with i + a[i].\nFor the smallest number of jumps I think in BFS levels: all cells up to end can be reached with the current number of jumps, and far is the furthest cell reachable from them. When i arrives at end, I must jump: count and set end to far. The loop runs only to the second last cell, otherwise an unnecessary jump might be counted at the end. Both are O(n) time and O(1) memory.'],
  ['t', 'Prove the solution of Gas Station.', 'First: if the sum of gas minus cost is negative, no complete round is possible from anywhere. If it is not negative, there is a start. I begin at a station s and add up the differences. Suppose the tank becomes negative for the first time after station i. For each station k between s and i, I arrived there with a tank ≥ 0. If I start at k with 0 instead, I have at most as much at every later point, so I fail at i as well at the latest. Hence all of them are excluded, and the next candidate is i + 1.\nThe last candidate reaches the end of the array without becoming negative. The part before it had a total deficit, but since the overall sum is ≥ 0, the surplus of the last part covers it. Each station is looked at once: O(n) time, O(1) memory.'],
  ['t', 'Design a calendar component that rejects overlapping bookings.', 'I use half-open intervals [start, end), so that a booking may begin exactly when another ends. In memory I keep a TreeMap from start to end. For a new booking only two neighbours are relevant: the entry with the greatest start ≤ the new start must end no later than the new start, and the next start must not lie before the new end. With floorEntry and ceilingKey this is O(log n), and then I insert.\nIn a service with several instances that is not enough, because checking and inserting must be atomic. I store the bookings in the database and check overlap with start < newEnd and end > newStart, protected by a lock on the room’s row, serialisable isolation, or in PostgreSQL an exclusion constraint on a range type. I store times as Instants and treat the time zone separately, and I make the request idempotent against double clicks.'],
  ['t', 'Name problems that look greedy but are not, with counterexamples.', 'Coin change with arbitrary coins: for 1, 3, 4 and amount 6, taking the largest first gives 4 + 1 + 1, while 3 + 3 needs two coins. The 0/1 knapsack by value per weight: capacity 10, an item with weight 6 and value 7, two with weight 5 and value 5 each; the ratio prefers the first, but the two others are worth 10. Meetings with profits: the one that ends first may be worth 1 and block one worth 100.\nThe longest increasing subsequence: starting with the smallest first element or always taking the next larger one fails for 1, 9, 2, 3. The travelling salesman with “always to the nearest city” can become much longer than the optimum. What they have in common is that a choice costs something that shows up only later. Then the state has to carry this information, and that is dynamic programming.'],
  ['t', 'What is a sweep line, and how do you handle equal points in time?', 'I turn intervals into events, one at the start and one at the end, sort them by time, and go through them while keeping a state, for example the number of active intervals. The maximum of the state is the largest number at the same time. With other states one obtains the skyline, the total covered length or the shared free time of several people.\nFor equal times the order depends on the meaning. With half-open intervals an end must be processed before a start, so that a room can be reused immediately: in the comparator −1 comes before +1. With closed intervals, touching counts as overlap, so the start comes first. For very many events with small integer times I replace sorting with a difference array. The cost is otherwise O(n log n) time and O(n) memory for the events.'],
  ['t', 'How do you compute the common free time of several employees?', 'I collect all busy intervals of all people in one list, sort it by start, and merge overlapping ones as in Merge Intervals. The gaps between the merged blocks are the times at which nobody is busy; I cut them to working hours and drop gaps that are shorter than the desired meeting. With N entries in total that is O(N log N).\nIf the entries of each person are already sorted, I can merge the k lists with a heap: O(N log k), and stop as soon as the first sufficient gap is found. In reality, different time zones and working hours must be converted to a common scale, thus Instant; working hours can be entered as additional busy blocks. For repeating appointments I first generate the individual occurrences within the search window. And between suggesting and booking the slot can disappear, so I check again when booking.'],
  ['c', 'Merge and gaps', 'Write `class Spans` with `static int[][] merge(int[][] a)`: merged intervals sorted by start; touching ones (`[1, 4]`, `[4, 5]`) belong together; and `static int[][] gaps(int[][] a, int from, int to)`: the free ranges inside `[from, to]` between the intervals (only those with length > 0). Neither the array nor its elements may be changed.', `class Spans {
    static int[][] merge(int[][] a) {
        java.util.Arrays.sort(a, (x, y) -> x[0] - y[0]);
        java.util.List<int[]> out = new java.util.ArrayList<>();
        for (int[] x : a) {
            if (out.isEmpty() || out.get(out.size() - 1)[1] < x[0]) out.add(x);
            else out.get(out.size() - 1)[1] = x[1];
        }
        return out.toArray(new int[0][]);
    }
    static int[][] gaps(int[][] a, int from, int to) { return new int[0][]; }
}`, `int[][] a = {{8, 10}, {1, 3}, {2, 6}, {15, 18}};
checkEq("[[1, 6], [8, 10], [15, 18]]", Arrays.deepToString(Spans.merge(a)), "merge");
checkEq("[[8, 10], [1, 3], [2, 6], [15, 18]]", Arrays.deepToString(a), "input unchanged");
checkEq("[[1, 5]]", Arrays.deepToString(Spans.merge(new int[][]{{1, 4}, {4, 5}})), "touching");
checkEq("[[1, 10]]", Arrays.deepToString(Spans.merge(new int[][]{{1, 10}, {2, 3}, {4, 5}})), "nested");
checkEq("[]", Arrays.deepToString(Spans.merge(new int[0][])), "empty");
checkEq("[[-2147483648, 0], [5, 2147483647]]", Arrays.deepToString(Spans.merge(new int[][]{{5, Integer.MAX_VALUE}, {Integer.MIN_VALUE, 0}})), "extreme values");
checkEq("[[0, 1], [6, 8], [10, 15], [18, 20]]", Arrays.deepToString(Spans.gaps(a, 0, 20)), "gaps");
checkEq("[[6, 8]]", Arrays.deepToString(Spans.gaps(a, 2, 9)), "window inside");
checkEq("[[3, 7]]", Arrays.deepToString(Spans.gaps(new int[0][], 3, 7)), "everything free");
checkEq("[]", Arrays.deepToString(Spans.gaps(new int[][]{{0, 9}}, 3, 7)), "nothing free");`, `class Spans {
    static int[][] merge(int[][] a) {
        int[][] s = a.clone();
        java.util.Arrays.sort(s, java.util.Comparator.comparingInt(x -> x[0]));
        java.util.List<int[]> out = new java.util.ArrayList<>();
        for (int[] x : s) {
            int[] last = out.isEmpty() ? null : out.get(out.size() - 1);
            if (last == null || last[1] < x[0]) out.add(x.clone());
            else last[1] = Math.max(last[1], x[1]);
        }
        return out.toArray(new int[0][]);
    }
    static int[][] gaps(int[][] a, int from, int to) {
        java.util.List<int[]> out = new java.util.ArrayList<>();
        int free = from;
        for (int[] x : merge(a)) {
            if (x[0] >= to) break;
            if (x[0] > free) out.add(new int[]{free, x[0]});
            free = Math.max(free, x[1]);
        }
        if (free < to) out.add(new int[]{free, to});
        return out.toArray(new int[0][]);
    }
}`],
  ['c', 'Rooms and assignments', 'Write `class Rooms` with `static int needed(int[][] meetings)` for half-open meetings `[start, end)` and `static int[] assign(int[][] meetings)`: a room number from 0 for each meeting **in the order of the input**, without collisions and with exactly `needed` different rooms. O(n log n); do not change the input.', `class Rooms {
    static int needed(int[][] meetings) { return meetings.length; }
    static int[] assign(int[][] meetings) { return new int[meetings.length]; }
}`, `int[][] m = {{0, 30}, {5, 10}, {15, 20}};
checkEq(2, Rooms.needed(m), "two rooms");
checkEq(1, Rooms.needed(new int[][]{{7, 10}, {2, 4}}), "one after another");
checkEq(1, Rooms.needed(new int[][]{{1, 5}, {5, 9}}), "touching is fine");
checkEq(0, Rooms.needed(new int[0][]), "none");
checkEq(3, Rooms.needed(new int[][]{{1, 4}, {1, 4}, {1, 4}}), "all at once");
Random r = new Random(11);
for (int round = 0; round < 200; round++) {
  int[][] a = new int[12][];
  for (int i = 0; i < a.length; i++) { int s = r.nextInt(30); a[i] = new int[]{s, s + 1 + r.nextInt(8)}; }
  String before = Arrays.deepToString(a);
  int[] room = Rooms.assign(a);
  checkEq(before, Arrays.deepToString(a), "input unchanged");
  int max = 0;
  for (int t = 0; t < 40; t++) { int now = 0; for (int[] x : a) if (x[0] <= t && t < x[1]) now++; max = Math.max(max, now); }
  checkEq(max, Rooms.needed(a), "needed " + before);
  checkEq((long) max, Arrays.stream(room).distinct().count(), "number of rooms used");
  for (int i = 0; i < a.length; i++) for (int j = 0; j < i; j++)
    check(room[i] != room[j] || a[i][1] <= a[j][0] || a[j][1] <= a[i][0], "collision in " + before);
}`, `class Rooms {
    static int needed(int[][] meetings) { return java.util.Arrays.stream(assign(meetings)).max().orElse(-1) + 1; }
    static int[] assign(int[][] meetings) {
        Integer[] order = new Integer[meetings.length];
        for (int i = 0; i < order.length; i++) order[i] = i;
        java.util.Arrays.sort(order, java.util.Comparator.comparingInt(i -> meetings[i][0]));
        java.util.PriorityQueue<int[]> busy = new java.util.PriorityQueue<>(java.util.Comparator.comparingInt(x -> x[0]));
        int[] room = new int[meetings.length];
        int rooms = 0;
        for (int i : order) {
            if (!busy.isEmpty() && busy.peek()[0] <= meetings[i][0]) room[i] = busy.poll()[1];
            else room[i] = rooms++;
            busy.add(new int[]{meetings[i][1], room[i]});
        }
        return room;
    }
}`],
  ['c', 'Three passes', 'Write `class Pass` with `static int jumps(int[] a)` (smallest number of jumps from index 0 to the last one, −1 if unreachable), `static int station(int[] gas, int[] cost)` (start index for a complete round or −1; the solution is unique if it exists) and `static int candy(int[] r)` (smallest total number of candies). All O(n).', `class Pass {
    static int jumps(int[] a) {
        int i = 0, n = 0;
        while (i < a.length - 1) { if (a[i] == 0) return -1; i += a[i]; n++; }
        return n;
    }
    static int station(int[] gas, int[] cost) {
        for (int i = 0; i < gas.length; i++) if (gas[i] >= cost[i]) return i;
        return -1;
    }
    static int candy(int[] r) {
        int sum = r.length;
        for (int i = 1; i < r.length; i++) if (r[i] != r[i - 1]) sum++;
        return sum;
    }
}`, `checkEq(2, Pass.jumps(new int[]{2, 3, 1, 1, 4}), "do not always jump as far as possible");
checkEq(-1, Pass.jumps(new int[]{3, 2, 1, 0, 4}), "stuck");
checkEq(0, Pass.jumps(new int[]{0}), "already there");
checkEq(1, Pass.jumps(new int[]{5, 0, 0}), "far enough");
checkEq(-1, Pass.jumps(new int[]{0, 1}), "no first step");
checkEq(3, Pass.jumps(new int[]{1, 1, 1, 1}), "single steps");
checkEq(3, Pass.station(new int[]{1, 2, 3, 4, 5}, new int[]{3, 4, 5, 1, 2}), "start 3");
checkEq(-1, Pass.station(new int[]{2, 3, 4}, new int[]{3, 4, 3}), "not enough");
checkEq(4, Pass.station(new int[]{5, 1, 2, 3, 4}, new int[]{4, 4, 1, 5, 1}), "wraps around");
checkEq(5, Pass.candy(new int[]{1, 0, 2}), "2 1 2");
checkEq(4, Pass.candy(new int[]{1, 2, 2}), "equal ratings may differ");
checkEq(10, Pass.candy(new int[]{4, 3, 2, 1}), "descending");
checkEq(9, Pass.candy(new int[]{1, 3, 4, 2, 1}), "peak needs the maximum of both sides");
checkEq(0, Pass.candy(new int[0]), "nobody");`, `class Pass {
    static int jumps(int[] a) {
        int jumps = 0, end = 0, far = 0;
        for (int i = 0; i < a.length - 1; i++) {
            far = Math.max(far, i + a[i]);
            if (i == end) {
                if (far == i) return -1;
                jumps++;
                end = far;
            }
        }
        return jumps;
    }
    static int station(int[] gas, int[] cost) {
        long total = 0, tank = 0;
        int start = 0;
        for (int i = 0; i < gas.length; i++) {
            total += gas[i] - cost[i];
            tank += gas[i] - cost[i];
            if (tank < 0) { start = i + 1; tank = 0; }
        }
        return total < 0 ? -1 : start;
    }
    static int candy(int[] r) {
        int[] c = new int[r.length];
        java.util.Arrays.fill(c, 1);
        for (int i = 1; i < r.length; i++) if (r[i] > r[i - 1]) c[i] = c[i - 1] + 1;
        for (int i = r.length - 2; i >= 0; i--) if (r[i] > r[i + 1]) c[i] = Math.max(c[i], c[i + 1] + 1);
        return java.util.Arrays.stream(c).sum();
    }
}`],
],
'applied-structures': [
  ['m', 'What is the usual way to get several different O(1) operations?', ['One very clever class', 'A combination of two structures that refer to each other', 'Sorting on each access', 'More threads'], 1, 'One finds, the other one keeps an order or positions.'],
  ['m', 'Why must the list in an LRU cache be doubly linked?', ['To remove a node from the middle in O(1)', 'To iterate backwards', 'Because of the garbage collector', 'To store two values'], 0, 'Unlinking needs the predecessor without a search.'],
  ['m', 'Why does the LRU node contain the key?', ['For debugging', 'To compare nodes', 'To find the map entry when evicting the last node', 'To sort the list'], 2, 'The eviction starts from the list and must also clean the map.'],
  ['m', 'What are sentinel nodes good for?', ['They store the capacity', 'They speed up hashing', 'They mark deleted entries', 'They remove null checks at both ends of the list'], 3, 'Every real node always has a predecessor and a successor.'],
  ['m', 'What does `accessOrder = true` do in LinkedHashMap?', ['`get` moves the entry to the end', 'It sorts by key', 'It makes the map thread-safe', 'It forbids null'], 0, 'The first entry is then the least recently used one.'],
  ['m', 'Is a read lock enough for `get` on a LinkedHashMap in access order?', ['Yes, get only reads', 'No, get changes the linked list', 'Yes, with volatile', 'Only for small maps'], 1, 'Two parallel gets can corrupt the links.'],
  ['m', 'LFU Cache: a completely new key is inserted. What is `min` afterwards?', ['Unchanged', '0', '1', 'min + 1'], 2, 'The new key has been used once.'],
  ['m', 'Which JDK class fits as a bucket in LFU, with removal of any key and of the oldest one in O(1)?', ['`ArrayList`', '`TreeSet`', '`PriorityQueue`', '`LinkedHashSet`'], 3, 'Hash access plus insertion order.'],
  ['m', 'Insert Delete GetRandom: how is an element in the middle of the list deleted?', ['`list.remove(i)`', 'Overwrite it with the last element and remove the end', 'Set it to null', 'Rebuild the list'], 1, 'Afterwards the index of the moved element is updated.'],
  ['m', 'A ring buffer stores only head and tail. What is the problem?', ['Full and empty look the same', 'It cannot grow', 'Reading is O(n)', 'Overflow of int after 100 elements'], 0, 'In both cases head equals tail; use a counter or a free cell.'],
  ['m', 'Which JDK class is NOT based on a ring buffer?', ['`ArrayDeque`', '`ArrayBlockingQueue`', '`LinkedBlockingQueue`', 'None, all are'], 2, 'It uses linked nodes.'],
  ['m', 'Why does a hit counter for five minutes need only 300 cells?', ['Hits are sampled', 'Only 300 users are allowed', 'The JVM limits arrays', 'It stores a counter per second and reuses old cells'], 3, 'The accuracy is one second, regardless of the number of hits.'],
  ['m', 'Weakness of a fixed window rate limiter?', ['It needs much memory', 'Up to twice the limit can pass around the border', 'It blocks everybody', 'It needs sorted input'], 1, 'n at the end of a window and n at the start of the next.'],
  ['m', 'Which rate limiter is exact but stores a timestamp per request?', ['Sliding log', 'Fixed window', 'Sliding counter', 'Token bucket'], 0, 'Up to n timestamps per user are kept.'],
  ['m', 'From 4 to 5 servers with `hash % n`: roughly how many keys move?', ['20 %', '25 %', '80 %', '0 %'], 2, 'A key stays only if both remainders are equal: 4 of 20 cases.'],
  ['m', 'What are virtual nodes for in consistent hashing?', ['Encryption', 'Replication of data', 'Faster hashing', 'An even distribution of the keys'], 3, 'With one point per server the arcs would differ widely.'],
  ['m', 'Which TreeMap call finds the version valid at time t?', ['`ceilingEntry(t)`', '`floorEntry(t)`', '`higherEntry(t)`', '`firstEntry()`'], 1, 'The last version with a time ≤ t; null if there is none.'],
  ['m', 'ConcurrentHashMap plus ConcurrentLinkedDeque as an LRU cache: what is wrong?', ['The two steps together are not atomic', 'Nothing, both are thread-safe', 'The deque cannot be iterated', 'The map has no size'], 0, 'Another thread can change one structure between the steps.'],
  ['m', 'Which first improvement makes a locked cache faster under contention?', ['volatile fields', 'More sentinels', 'Segments by key hash, each with its own lock', 'A larger capacity'], 2, 'Threads then rarely meet at the same lock; eviction becomes approximately LRU.'],
  ['m', 'How should a rate limiter obtain the time so that it can be tested?', ['`System.currentTimeMillis()` inside', '`Thread.sleep` in the tests', 'From a static variable', 'Through a parameter or an injected Clock'], 3, 'Then a test can move the time forward without waiting.'],
  ['o', `Map<Integer, String> m = new LinkedHashMap<>(16, 0.75f, true);
m.put(1, "a"); m.put(2, "b"); m.put(3, "c");
m.get(1);
m.put(2, "B");
System.out.println(m.keySet());`, ['[3, 1, 2]', '[1, 2, 3]', '[2, 1, 3]', '[3, 2, 1]'], 0, 'In access order both get and put move the entry to the end.'],
  ['o', `Map<Integer, String> m = new LinkedHashMap<>();
m.put(1, "a"); m.put(2, "b"); m.put(3, "c");
m.get(1);
m.put(2, "B");
System.out.println(m.keySet());`, ['[3, 1, 2]', '[1, 2, 3]', '[1, 3, 2]', '[3, 2, 1]'], 1, 'Without accessOrder the insertion order counts, and updating does not change it.'],
  ['o', `char[] d = new char[3];
int head = 0, size = 0;
for (char c : "abc".toCharArray()) d[(head + size++) % 3] = c;
head = (head + 1) % 3; size--;
d[(head + size++) % 3] = 'd';
System.out.println(new String(d) + " " + d[head]);`, ['abd b', 'bcd b', 'dbc b', 'dbc d'], 2, 'After reading a, its cell is reused for d; the oldest is now b.'],
  ['o', `List<Integer> list = new ArrayList<>(List.of(5, 6, 7, 8));
int i = 1, last = list.remove(list.size() - 1);
list.set(i, last);
System.out.println(list);`, ['[5, 7, 8]', '[5, 6, 7]', '[8, 6, 7]', '[5, 8, 7]'], 3, 'Swap-remove of index 1: the last element fills the gap.'],
  ['o', `Deque<Integer> log = new ArrayDeque<>();
int allowed = 0;
for (int t : new int[]{1, 2, 3, 11, 12}) {
  while (!log.isEmpty() && log.peek() <= t - 10) log.poll();
  if (log.size() < 2) { log.add(t); allowed++; }
}
System.out.println(allowed + " " + log);`, ['4 [11, 12]', '5 [3, 11, 12]', '3 [2, 11]', '2 [1, 2]'], 0, '3 is refused; at 11 the entry 1 has expired, at 12 the entry 2.'],
  ['o', `int limit = 3, count = 0, allowed = 0;
long window = -1;
for (long t : new long[]{8, 9, 9, 9, 10, 11, 12, 13}) {
  if (t / 10 != window) { window = t / 10; count = 0; }
  if (count < limit) { count++; allowed++; }
}
System.out.println(allowed);`, ['3', '4', '6', '8'], 2, 'Three before the border and three after: six within five seconds, twice the limit.'],
  ['o', `java.util.TreeMap<Integer, String> ring = new java.util.TreeMap<>(Map.of(100, "A", 200, "B", 300, "C"));
StringBuilder sb = new StringBuilder();
for (int h : new int[]{150, 200, 301}) {
  var e = ring.ceilingEntry(h);
  sb.append((e != null ? e : ring.firstEntry()).getValue());
}
System.out.println(sb);`, ['ABC', 'BCA', 'BBC', 'BBA'], 3, '150 → 200, 200 hits exactly, and 301 wraps around to the first server.'],
  ['o', `int same = 0;
for (int h = 0; h < 20; h++) if (h % 4 == h % 5) same++;
System.out.println(same + " of 20");`, ['16 of 20', '4 of 20', '5 of 20', '0 of 20'], 1, 'Only 0, 1, 2, 3 stay: 80 % of the keys move from 4 to 5 servers.'],
  ['o', `LinkedHashSet<Integer> bucket = new LinkedHashSet<>(List.of(4, 2, 9));
bucket.remove(4);
bucket.add(4);
System.out.println(bucket.iterator().next() + " " + bucket);`, ['2 [2, 9, 4]', '4 [4, 2, 9]', '2 [2, 4, 9]', '9 [9, 2, 4]'], 0, 'Removing and adding again puts 4 at the end: the first one is the oldest.'],
  ['o', `int[] time = new int[3], hits = new int[3];
for (int t : new int[]{1, 1, 2, 4}) {
  int i = t % 3;
  if (time[i] != t) { time[i] = t; hits[i] = 0; }
  hits[i]++;
}
System.out.println(Arrays.toString(time) + " " + Arrays.toString(hits));`, ['[0, 1, 2] [0, 3, 1]', '[4, 1, 2] [1, 2, 1]', '[0, 4, 2] [0, 1, 1]', '[0, 4, 2] [0, 3, 1]'], 2, 'Second 4 uses the cell of second 1 again and resets it.'],
  ['o', `Map<Integer, Integer> m = new LinkedHashMap<>(16, 0.75f, true) {
  protected boolean removeEldestEntry(Map.Entry<Integer, Integer> e) { return size() > 2; }
};
m.put(1, 1); m.put(2, 2); m.get(1); m.put(3, 3);
System.out.println(m);`, ['{2=2, 3=3}', '{1=1, 2=2, 3=3}', '{3=3, 1=1}', '{1=1, 3=3}'], 3, 'get(1) made 2 the oldest one, so 2 is evicted.'],
  ['o', `int cap = 8;
long seq = 21;
System.out.println((seq & (cap - 1)) + " " + seq % cap + " " + (-3 & (cap - 1)) + " " + -3 % cap);`, ['5 5 5 5', '5 5 5 -3', '5 5 -3 -3', '4 5 3 3'], 1, 'For a power of two the mask equals the remainder, and it is never negative.'],
  ['t', 'Explain how you implement an LRU cache with O(1) operations.', 'I combine a HashMap with a doubly linked list. The map leads from the key to the node, the list keeps the nodes in order of use, the most recent in front. get looks up the node, unlinks it, puts it at the front, and returns the value. put updates an existing node in the same way; for a new key I check the capacity, and if it is reached, I remove the last node from the list and its key from the map, then insert at the front.\nImportant details: the list is doubly linked, so that unlinking needs no search; the node stores the key, because eviction starts from the list; two sentinel nodes avoid special cases. In Java, LinkedHashMap with accessOrder = true and removeEldestEntry does the same. I would mention this first and test with capacity 1 and with updating an existing key.'],
  ['t', 'How does an LFU cache reach O(1), and when is LFU a bad idea?', 'I keep three maps: values, the number of uses per key, and for each number a LinkedHashSet of the keys, ordered by last use. In addition I store the smallest number in use, min. On access the key moves from set c to set c + 1. If set c becomes empty and c was min, min becomes c + 1, because this key itself is there. A new key always sets min to 1. For eviction I take the first key from the set of min: fewest uses, and the oldest among them.\nLFU keeps what was popular long ago, even if nobody needs it any more, and new entries are evicted quickly, before they can collect uses. Practical caches therefore let the counters age, or combine both ideas, as W-TinyLFU in Caffeine does: a small window for new entries and a compact frequency sketch.'],
  ['t', 'Compare four rate limiting algorithms.', 'A fixed window counts per user and time slot: one number, very simple, but around the border twice the limit can get through. A sliding log stores the timestamp of each request and removes old ones: exact, but the memory grows with the limit. A sliding counter combines the current and the previous window, weighted by the share still covered: two numbers and a good approximation.\nThe token bucket fills with a constant rate up to a maximum, and each request takes a token: bursts up to the size of the bucket are allowed while the average stays limited. It needs the fill level and the time of the last update. For public APIs I usually choose the token bucket or the sliding counter. With several servers the state belongs in Redis, and the check plus update must be atomic, for example with a Lua script.'],
  ['t', 'How do you make an LRU cache thread-safe?', 'Map and list must change together, so a common lock around get and put is the simple and correct solution. Even get needs it exclusively, since it changes the order; a read lock would allow two threads to change the links at the same time. Two concurrent collections do not help either, since the invariant between them can be broken between two calls.\nIf the lock turns out to be a bottleneck in measurement, I split the cache by the hash of the key into, say, 16 segments, each with its own lock and capacity. The eviction is then only approximately LRU. Better still is Caffeine: it reads from a ConcurrentHashMap, writes accesses into lossy ring buffers, and applies them in batches to the order. I would also think about the cache stampede: computeIfAbsent or a LoadingCache loads a missing value only once.'],
  ['t', 'What is a ring buffer, and where is it used?', 'A queue of fixed size in an array. The read index and the number of elements determine where to write, (head + size) % capacity, and both move around in a circle. All operations are O(1), nothing is shifted and no objects are created, so the garbage collector has nothing to do, and the cache behaviour is good. To distinguish full from empty I keep a counter, leave a cell free, or let the indices increase without limit.\nIt is used in ArrayDeque and ArrayBlockingQueue, in network cards and audio drivers, in the LMAX Disruptor for passing messages between threads with very low latency, and in flight recorders such as JFR, where the oldest entries are overwritten. The behaviour when full must be defined: refuse, wait (backpressure) or overwrite. A capacity that is a power of two allows a bit mask instead of the remainder.'],
  ['t', 'Explain consistent hashing and its implementation in Java.', 'With hash % n almost all keys are reassigned when the number of servers changes; a distributed cache would be practically empty afterwards. In consistent hashing the hash values form a ring. Each server gets several points on it, and a key belongs to the first server point clockwise. If a server is added, it takes over only the part before its points, about 1/(n + 1) of the keys; if one fails, its keys go to the successors.\nIn Java I use a TreeMap from hash to server: ceilingEntry(hash(key)), and if it is null, firstEntry(). A lookup costs O(log(points)). 100 to 200 virtual points per server even out the distribution, and more points allow weights for stronger machines. The hash must mix well, so not String.hashCode alone, and must be the same on all clients. For parallel use I exchange an immutable map through a volatile reference.'],
  ['t', 'Design “Insert Delete GetRandom” and discuss a variant with duplicates.', 'For a uniform random choice I need an array without gaps, thus an ArrayList. For finding in O(1) I need a map from value to index. Inserting appends to the list and stores the index. Deleting takes the last element, writes it into the gap, updates its index and removes the end; this way nothing is shifted. When the last element itself is deleted, I must take care not to put it back into the map.\nWith duplicates, the map stores a set of indices for each value, best a LinkedHashSet or HashSet with an iterator to get any one. Deleting takes one index, moves the last element into it, and changes the set of the moved value: remove the old index, add the new one, and mind the case that both values are equal. GetRandom then automatically returns values in proportion to their frequency.'],
  ['t', 'A hit counter must handle millions of events per second. How do you design it?', 'A list of timestamps is exact, but memory and time grow with the traffic. Instead I count per second: a ring with 300 cells for five minutes, each with the second it belongs to and a counter. If the cell belongs to an older second, it is reset. The query adds up all cells that are recent. Memory is constant, and the accuracy is one second.\nFor many threads I use an AtomicLongArray or one LongAdder per cell; the reset at the change of second is the delicate point, solved with compareAndSet on the time or with a small lock. With several servers each one counts locally and reports its counters every few seconds to a central place, where they are added. That is how metrics systems work: they trade accuracy and freshness for constant cost. For different periods one keeps coarser cells for older times.'],
  ['t', 'How do you test a self-written cache?', 'First with small capacities, by hand: capacity 1, updating an existing key without eviction, reading a missing key, the same key twice, and the order after a get. These cases find most errors, such as a map entry that remains after eviction. Then I compare with a simple reference, for LRU a LinkedHashMap in access order: thousands of random operations with a fixed seed, and after each one both must return the same.\nI also check the invariant: the number of nodes equals the size of the map, and every node is found under its key. For expiry I inject a Clock instead of sleeping. For thread safety I let several threads work on few keys, check the invariant at the end, and use tools such as jcstress for critical parts. A memory test shows whether evicted entries can really be collected.'],
  ['t', 'You need the smallest, the largest and any element to be deletable quickly, for example in an order book. Which structures?', 'A heap offers only one end, and deleting any element costs O(n). A TreeMap provides firstEntry, lastEntry and remove(key) in O(log n) each. In an order book I keep two TreeMaps from price to a queue of orders: the buy side in descending order, the sell side in ascending order. The best price is firstEntry, and within a price the first order in the queue is served, thus time priority.\nCancelling an order by its id needs an additional HashMap from the id to the order or, better, to its node in a doubly linked list of the price level: then removal is O(1), and an empty level is deleted from the TreeMap. The invariant is that every order exists in exactly one level and in the map. In very fast systems, prices are integers in ticks, and an array replaces the tree. Prices are never stored as double.'],
  ['c', 'LRU cache with expiry', 'Write `class Cache` with constructor `Cache(int capacity, long ttl)`, `void put(String key, String value, long now)` and `String get(String key, long now)`. An entry is valid while `now - written < ttl`; a `get` counts as use for LRU, but does **not** extend the validity. Expired entries return null and are removed. If the cache is full, the least recently used entry is evicted, but expired ones do not count: remove those first. `int size()` is the number of stored entries.', `class Cache {
    private final java.util.Map<String, String> map = new java.util.HashMap<>();
    Cache(int capacity, long ttl) { }
    void put(String key, String value, long now) { map.put(key, value); }
    String get(String key, long now) { return map.get(key); }
    int size() { return map.size(); }
}`, `Cache c = new Cache(2, 100);
checkEq(null, c.get("a", 0), "empty");
c.put("a", "1", 0);
c.put("b", "2", 10);
checkEq("1", c.get("a", 20), "a is used");
c.put("c", "3", 30);
checkEq(null, c.get("b", 30), "b was least recently used");
checkEq("1", c.get("a", 99), "still valid");
checkEq(null, c.get("a", 100), "expired: get must not extend");
checkEq(1, c.size(), "expired entry removed");
c.put("c", "33", 110);
checkEq("33", c.get("c", 200), "an update renews the time");
checkEq(1, c.size(), "an update is no new entry");
Cache d = new Cache(2, 10);
d.put("x", "1", 0);
d.put("y", "2", 8);
d.get("x", 9);
d.put("z", "3", 12);
checkEq("2", d.get("y", 12), "expired x goes first, although it was used last");
checkEq("3", d.get("z", 12), "z");
checkEq(2, d.size(), "capacity kept");
Cache one = new Cache(1, 1000);
for (int i = 0; i < 1000; i++) one.put("k" + i, "v" + i, i);
checkEq(1, one.size(), "capacity 1");
checkEq("v999", one.get("k999", 999), "the last one");`, `class Cache {
    private record Entry(String value, long written) {}
    private final int capacity;
    private final long ttl;
    private final java.util.LinkedHashMap<String, Entry> map = new java.util.LinkedHashMap<>(16, 0.75f, true);
    Cache(int capacity, long ttl) { this.capacity = capacity; this.ttl = ttl; }
    void put(String key, String value, long now) {
        if (!map.containsKey(key) && map.size() >= capacity) {
            map.values().removeIf(e -> now - e.written() >= ttl);
            if (map.size() >= capacity) {
                var it = map.keySet().iterator();
                it.next();
                it.remove();
            }
        }
        map.put(key, new Entry(value, now));
    }
    String get(String key, long now) {
        Entry e = map.get(key);
        if (e == null) return null;
        if (now - e.written() >= ttl) { map.remove(key); return null; }
        return e.value();
    }
    int size() { return map.size(); }
}`],
  ['c', 'Ring buffer', 'Write `class Ring<T>` with `Ring(int capacity)`, `T add(T x)`: append; if it is full, **overwrite the oldest** and return it, otherwise null; `T poll()`: remove the oldest or null; `int size()` and `java.util.List<T> toList()`: from the oldest to the newest. Array-based, add and poll in O(1); removed elements must not be kept alive (set the cell to null).', `class Ring<T> {
    private final Object[] data;
    private int head, tail;
    Ring(int capacity) { data = new Object[capacity]; }
    T add(T x) { data[tail] = x; tail = (tail + 1) % data.length; return null; }
    @SuppressWarnings("unchecked")
    T poll() { if (head == tail) return null; T x = (T) data[head]; head = (head + 1) % data.length; return x; }
    int size() { return Math.floorMod(tail - head, data.length); }
    java.util.List<T> toList() { return new java.util.ArrayList<>(); }
}`, `Ring<String> r = new Ring<>(3);
checkEq(null, r.poll(), "empty");
checkEq(null, r.add("a"), "a"); r.add("b"); r.add("c");
checkEq(3, r.size(), "full, not empty");
checkEq(List.of("a", "b", "c"), r.toList(), "order");
checkEq("a", r.add("d"), "the oldest is overwritten and returned");
checkEq(List.of("b", "c", "d"), r.toList(), "after overwriting");
checkEq("b", r.poll(), "poll");
checkEq(2, r.size(), "size");
r.poll(); r.poll();
checkEq(null, r.poll(), "empty again");
checkEq(List.of(), r.toList(), "empty list");
Ring<Integer> one = new Ring<>(1);
one.add(1);
checkEq(1, one.add(2), "capacity 1");
checkEq(2, one.poll(), "last value");
Ring<Integer> x = new Ring<>(7);
Deque<Integer> want = new ArrayDeque<>();
Random rnd = new Random(2);
for (int i = 0; i < 5000; i++) {
  if (rnd.nextInt(3) > 0) { Integer old = want.size() == 7 ? want.poll() : null; want.add(i); checkEq(old, x.add(i), "add " + i); }
  else checkEq(want.poll(), x.poll(), "poll " + i);
  checkEq(want.size(), x.size(), "size " + i);
}
checkEq(new ArrayList<>(want), x.toList(), "5000 random operations");`, `class Ring<T> {
    private final Object[] data;
    private int head, size;
    Ring(int capacity) { data = new Object[capacity]; }
    @SuppressWarnings("unchecked")
    private T at(int i) { return (T) data[(head + i) % data.length]; }
    T add(T x) {
        T old = size == data.length ? poll() : null;
        data[(head + size) % data.length] = x;
        size++;
        return old;
    }
    T poll() {
        if (size == 0) return null;
        T x = at(0);
        data[head] = null;
        head = (head + 1) % data.length;
        size--;
        return x;
    }
    int size() { return size; }
    java.util.List<T> toList() {
        java.util.List<T> out = new java.util.ArrayList<>();
        for (int i = 0; i < size; i++) out.add(at(i));
        return out;
    }
}`],
  ['c', 'Sliding window limiter', 'Write `class Limiter` with `Limiter(int limit, long windowMillis)` and `boolean allow(String user, long now)`: true if the user has made fewer than `limit` **allowed** requests within the last `windowMillis` (a request at time t counts for t ≤ now < t + window). `now` never decreases. Refused requests do not count. `int users()`: the number of users with stored data; a user whose data has expired must no longer be stored after `cleanup(long now)`.', `class Limiter {
    private final int limit; private final long window;
    private final java.util.Map<String, Integer> count = new java.util.HashMap<>();
    private long current = -1;
    Limiter(int limit, long windowMillis) { this.limit = limit; this.window = windowMillis; }
    boolean allow(String user, long now) {
        if (now / window != current) { current = now / window; count.clear(); }
        return count.merge(user, 1, Integer::sum) <= limit;
    }
    int users() { return count.size(); }
    void cleanup(long now) { }
}`, `Limiter l = new Limiter(2, 1000);
checkEq(true, l.allow("ana", 900), "first");
checkEq(true, l.allow("ana", 950), "second");
checkEq(false, l.allow("ana", 1000), "third within a second, across the border");
checkEq(true, l.allow("ben", 1000), "other user");
checkEq(false, l.allow("ana", 1899), "the first one still counts");
checkEq(true, l.allow("ana", 1900), "the first one has expired");
checkEq(false, l.allow("ana", 1949), "950 and 1900 count");
checkEq(true, l.allow("ana", 1950), "refused requests do not count");
checkEq(2, l.users(), "two users");
l.cleanup(2500);
checkEq(1, l.users(), "ben has expired");
l.cleanup(5000);
checkEq(0, l.users(), "nobody left");
Limiter b = new Limiter(100, 1000);
int ok = 0;
for (int i = 0; i < 100_000; i++) if (b.allow("x", i / 10)) ok++;
checkEq(1000, ok, "100 per second for 10 seconds");
checkEq(false, new Limiter(0, 10).allow("x", 0), "limit 0");`, `class Limiter {
    private final int limit;
    private final long window;
    private final java.util.Map<String, java.util.ArrayDeque<Long>> log = new java.util.HashMap<>();
    Limiter(int limit, long windowMillis) { this.limit = limit; this.window = windowMillis; }
    private boolean expire(java.util.ArrayDeque<Long> q, long now) {
        while (!q.isEmpty() && now - q.peek() >= window) q.poll();
        return q.isEmpty();
    }
    boolean allow(String user, long now) {
        java.util.ArrayDeque<Long> q = log.computeIfAbsent(user, k -> new java.util.ArrayDeque<>());
        expire(q, now);
        if (q.size() >= limit) return false;
        q.add(now);
        return true;
    }
    int users() { return log.size(); }
    void cleanup(long now) { log.values().removeIf(q -> expire(q, now)); }
}`],
],
};
