export default {
'hashmap-internals': [
  ['m', 'What data structure holds the entries inside `java.util.HashMap`?', ['A red-black tree of all keys', 'A sorted array searched by binary search', 'A linked list of all entries', 'An array of buckets (`Node<K,V>[] table`), each a chain of nodes'], 3, 'The table is an array; each slot is a bucket holding a singly linked chain (or, in Java 8+, sometimes a tree).'],
  ['m', 'How does HashMap compute the bucket index from the spread hash?', ['hash % 10', 'hash / capacity', 'Math.abs(hash) % capacity', '(capacity - 1) & hash'], 3, 'With a power-of-two capacity, (n - 1) is a bit mask, so the AND keeps the low bits and is never negative.'],
  ['m', 'Why is the table length always a power of two?', ['So the index can be computed with a cheap bit mask instead of %', 'Because Java arrays must be powers of two', 'To make iteration sorted', 'To save memory'], 0, 'A power of two makes (n - 1) a mask of ones; it also enables the lo/hi split on resize.'],
  ['m', 'What does `HashMap.hash(key)` return for a non-null key?', ['key.hashCode()', 'key.hashCode() * 31', 'System.identityHashCode(key)', 'h ^ (h >>> 16) where h = key.hashCode()'], 3, 'The high 16 bits are XORed into the low 16 so they influence the masked index.'],
  ['m', 'Where does a `null` key live in a HashMap?', ['It is rejected with NullPointerException', 'In a separate nullEntry field in every version', 'In the last bucket', 'Bucket 0, because its hash is 0'], 3, 'hash(null) is 0, so the null key goes in bucket 0; only one null key can exist.'],
  ['m', 'Two different keys have the same bucket index. What is that called and what happens?', ['A collision; both nodes live in the same chain and equals tells them apart', 'An error; the second put throws', 'The second key overwrites the first', 'The map resizes immediately'], 0, 'Collisions are normal. The chain (or tree) holds both and lookups compare hash then equals.'],
  ['m', 'During `get`, which check does HashMap perform first on each node of the bucket?', ['equals', 'compareTo', 'node.hash == hash', 'toString comparison'], 2, 'Comparing the cached int hash is cheap and filters out most nodes before equals is called.'],
  ['m', 'What is the default initial capacity and load factor of `new HashMap<>()`?', ['10 and 0.5', '11 and 0.75', '32 and 1.0', '16 and 0.75'], 3, '16 buckets and 0.75, giving a threshold of 12. (Hashtable defaults to 11.)'],
  ['m', 'With the defaults, which insertion causes the first resize?', ['The 13th', 'The 16th', 'The 17th', 'The 12th'], 0, 'Resize happens when size exceeds the threshold 16 × 0.75 = 12, so the 13th entry.'],
  ['m', 'After a resize from 16 to 32, a node in bucket 5 can end up in which buckets?', ['Any bucket', 'Only 5', '5 or 21', '10 or 11'], 2, 'The new mask adds one bit: the node stays at i or moves to i + oldCap, decided by (hash & 16).'],
  ['m', 'In Java 8+, when is a bucket converted to a red-black tree?', ['When the map has more than 8 entries', 'When a chain reaches 8 nodes and the table has at least 64 buckets', 'When any collision happens', 'Only when keys implement Comparable'], 1, 'TREEIFY_THRESHOLD is 8; below MIN_TREEIFY_CAPACITY 64 the map resizes instead of treeifying.'],
  ['m', 'When does a tree bucket turn back into a linked list?', ['Never', 'At 6 nodes or fewer (UNTREEIFY_THRESHOLD)', 'At 7 nodes', 'When the map is cleared only'], 1, 'The gap between 8 and 6 prevents flapping between list and tree.'],
  ['m', 'What is the worst-case `get` cost in a Java 8+ HashMap whose colliding keys are Comparable?', ['O(1)', 'O(n)', 'O(log n)', 'O(n log n)'], 2, 'A treeified bucket is a red-black tree; Comparable keys let it search in O(log n).'],
  ['m', 'You override `equals` but not `hashCode` and use the class as a key. What typically happens?', ['Compile error', 'get with an equal key returns null, because the keys land in different buckets', 'Everything works, just slower', 'put throws IllegalStateException'], 1, 'Equal objects with different identity hash codes are searched in different buckets.'],
  ['m', 'What does `map.put(k, v)` return when k was already present with value 7?', ['7', 'v', 'null', 'true'], 0, 'put returns the previous value associated with the key.'],
  ['m', 'Which statement about HashMap iteration order is correct?', ['It is insertion order', 'It is sorted by key', 'It follows bucket order and may change after a resize; it is not a contract', 'It is random on every iteration'], 2, 'Iteration walks the table slots in order; use LinkedHashMap or TreeMap if order matters.'],
  ['m', 'Why did Java 7 HashMap sometimes loop forever under concurrent use?', ['Because of treeification', 'A concurrent resize with head insertion could create a cycle in a bucket chain', 'Because hashCode was called recursively', 'Because the load factor was 1.0'], 1, 'Java 7 reversed chains during transfer; two racing threads could link nodes to each other.'],
  ['m', 'You will load exactly 1000 entries. Which avoids every resize?', ['new HashMap<>(1000)', 'new HashMap<>()', 'new HashMap<>(1000, 1.5f) only', 'HashMap.newHashMap(1000) (Java 19+)'], 3, 'new HashMap<>(1000) gives 1024 buckets with threshold 768; newHashMap sizes for 1000 mappings.'],
  ['m', 'How does `Hashtable` differ from `HashMap`?', ['Hashtable is synchronized and rejects null keys and values', 'Hashtable allows null keys but HashMap does not', 'Hashtable is faster', 'They are identical'], 0, 'Hashtable locks every method and throws NullPointerException on null; it is legacy.'],
  ['m', 'How is `HashSet` implemented?', ['As a sorted array', 'As a HashMap whose keys are the elements and whose values are one dummy object', 'As a linked list', 'As a TreeMap'], 1, 'HashSet delegates to a HashMap<E, Object> with a shared PRESENT value.'],
  ['o', `Map<String, Integer> m = new HashMap<>();
System.out.println(m.put("a", 1) + " " + m.put("a", 2) + " " + m.get("a"));`, ['1 2 2', 'null 1 2', 'null null 2', '1 1 2'], 1, 'The first put returns null (no previous value), the second returns 1, and get gives 2.'],
  ['o', `System.out.println("Aa".hashCode() == "BB".hashCode());`, ['false', 'Compile error', 'true', 'Depends on the JVM'], 2, 'Both are 2112: 65*31+97 and 66*31+66. String.hashCode is specified, so this is the same everywhere.'],
  ['o', `Map<String, Integer> m = new HashMap<>();
m.put(null, 1);
m.put(null, 2);
System.out.println(m.size() + " " + m.get(null));`, ['1 2', '2 2', 'NullPointerException', '1 1'], 0, 'HashMap allows one null key; the second put replaces its value.'],
  ['o', `Map<String, String> m = new HashMap<>();
m.put("k", null);
System.out.println(m.get("k") + " " + m.containsKey("k") + " " + m.get("x"));`, ['null false null', 'NullPointerException', 'null true null', 'k true null'], 2, 'get cannot tell a null value from an absent key; containsKey can.'],
  ['o', `List<Integer> k = new ArrayList<>(List.of(1));
Map<List<Integer>, String> m = new HashMap<>();
m.put(k, "v");
k.add(2);
System.out.println(m.get(k) + " " + m.size());`, ['v 1', 'null 0', 'null 1', 'v 2'], 2, 'The node keeps the hash of [1]; the mutated key hashes elsewhere, but the entry still counts.'],
  ['o', `Map<Integer, String> m = new HashMap<>();
m.put(33, "c");
m.put(1, "a");
m.put(17, "b");
System.out.println(m.keySet());`, ['[1, 17, 33]', '[33, 17, 1]', '[17, 1, 33]', '[33, 1, 17]'], 3, 'All three keys hash to bucket 1 of 16; the chain keeps insertion order (tail insertion).'],
  ['o', `int h = 65536;
System.out.println((15 & h) + " " + (15 & (h ^ (h >>> 16))));`, ['0 1', '0 0', '1 1', '16 17'], 0, 'Without spreading, the low 4 bits of 65536 are 0; spreading folds bit 16 into bit 0.'],
  ['o', `Map<Integer, String> m = new HashMap<>();
m.put(2, "b");
m.put(1, "a");
m.put(3, "c");
System.out.println(m);`, ['{2=b, 1=a, 3=c}', '{1=a, 2=b, 3=c}', '{3=c, 2=b, 1=a}', 'Unpredictable'], 1, 'Integer.hashCode is the value itself, so small keys fall in buckets 1, 2, 3 and iterate in that order. Do not rely on it.'],
  ['o', `import java.util.*;

class Key {
    final int id;
    Key(int id) { this.id = id; }
    @Override public boolean equals(Object o) { return o instanceof Key k && k.id == id; }
}

public class Main {
    public static void main(String[] args) {
        Map<Key, String> m = new HashMap<>();
        m.put(new Key(1), "one");
        System.out.println(m.get(new Key(1)) + " " + new Key(1).equals(new Key(1)));
    }
}`, ['one true', 'null false', 'one false', 'null true'], 3, 'equals says true, but without hashCode the two keys have different identity hash codes, so get searches the wrong bucket.'],
  ['o', `import java.util.*;

record P(int x, int y) {}

public class Main {
    public static void main(String[] args) {
        Map<P, String> m = new HashMap<>();
        m.put(new P(1, 2), "a");
        System.out.println(m.get(new P(1, 2)) + " " + m.containsKey(new P(2, 1)));
    }
}`, ['a false', 'null false', 'a true', 'null true'], 0, 'Records generate equals and hashCode from their components, so they are safe keys.'],
  ['o', `import java.util.*;

class K {
    final int id;
    K(int id) { this.id = id; }
    @Override public int hashCode() { return 1; }
    @Override public boolean equals(Object o) { return o instanceof K k && k.id == id; }
}

public class Main {
    public static void main(String[] args) {
        Set<K> s = new HashSet<>(List.of(new K(1), new K(2), new K(3)));
        System.out.println(s.size() + " " + s.add(new K(1)) + " " + s.contains(new K(2)));
    }
}`, ['1 false true', '3 false true', '3 true true', '1 true false'], 1, 'A constant hashCode is legal: all three share one bucket, equals keeps them distinct. It is just slow.'],
  ['o', `Map<String, Integer> m = new HashMap<>();
for (String w : "to be or not to be".split(" ")) m.put(w, m.getOrDefault(w, 0) + 1);
System.out.println(m.get("to") + " " + m.get("be") + " " + m.get("xyz"));`, ['2 2 0', '1 1 null', '2 2 null', 'NullPointerException'], 2, 'getOrDefault supplies 0 for unseen words; get on an absent key returns null.'],
  ['t', 'Walk through what happens inside HashMap when you call put(key, value).', 'put computes hash = h ^ (h >>> 16) from key.hashCode() (0 for null), allocates the 16-slot table if this is the first put, and finds the bucket with (n - 1) & hash. An empty bucket gets a new Node(hash, key, value, null). Otherwise it walks the chain (or the red-black tree) comparing the stored hash and then == or equals; a match replaces the value and returns the old one.\nIf nothing matched, a new node is appended at the tail, modCount and size are incremented, and if the chain reached 8 nodes the bucket is treeified (or the table resized when smaller than 64). Finally, if size exceeds capacity × load factor, the table doubles and every chain is split into the nodes that stay at index i and those that move to i + oldCap.'],
  ['t', 'Why is the HashMap capacity always a power of two, and what does that buy?', 'With a power-of-two length n, the expression (n - 1) & hash equals hash mod n for non-negative values and also works for negative hashes, using one AND instead of a division. tableSizeFor rounds any requested capacity up to the next power of two for this reason.\nIt also makes resizing cheap: doubling adds exactly one bit to the mask, so each node either stays at its index or moves by oldCap, decided by testing hash & oldCap. Java 8 uses that to split each chain into lo and hi lists in one pass without recomputing hashes. The cost is that only the low bits pick the bucket, which is why HashMap spreads the hash with h ^ (h >>> 16).'],
  ['t', 'What is hash spreading in HashMap and why is it needed?', 'HashMap.hash(key) returns h ^ (h >>> 16), XORing the upper half of hashCode() into the lower half. The bucket index uses only the low bits of the hash (4 bits for 16 buckets), so hash codes that differ only in their high bits would otherwise all land in the same bucket.\nExamples are Float keys, whose bit patterns vary mostly in the high bits, or ids that are multiples of 65 536. Spreading makes every bit of the hash count at the cost of one shift and one XOR. Java 7 used a heavier multi-step mix; Java 8 chose the cheap version because treeified buckets now bound the damage of bad distributions.'],
  ['t', 'State the equals/hashCode contract and what breaks in a HashMap if a class violates it.', 'If a.equals(b) is true then a.hashCode() must equal b.hashCode(); hashCode must be consistent across calls while the fields used by equals do not change; unequal objects may share a hash code. equals itself must be reflexive, symmetric, transitive, consistent, and false for null.\nHashMap relies on the first rule: it searches only the bucket chosen by the hash and compares the cached hash before calling equals. A class that overrides equals but not hashCode inherits identity hash codes, so two equal keys usually go to different buckets: get returns null, containsKey is false, and a HashSet accepts duplicates. Records, String and boxed numbers implement both correctly; IDEs and Objects.hash help for hand-written classes.'],
  ['t', 'Why is the default load factor 0.75? What happens if you choose 0.5 or 1.0?', 'The load factor is the fraction of buckets that may be filled before the table doubles. At 0.75 with a reasonable hash, bucket sizes follow a Poisson distribution with a mean around 0.5: most buckets hold zero or one node and a chain of 8 has a probability around six in a hundred million, so lookups are effectively O(1) while the table stays fairly full.\nA lower factor such as 0.5 means shorter chains but twice the memory for the table and more frequent resizes. A higher factor such as 1.0 saves memory but lengthens chains and increases equals calls per lookup. 0.75 is the documented compromise; changing it is rarely worthwhile.'],
  ['t', 'Describe how a Java 8 HashMap resize works and why HashMap iteration order can change.', 'When size exceeds the threshold, resize allocates a table twice as large and doubles the threshold. For each old bucket it walks the chain once, testing (hash & oldCap): zero means the node keeps index i, non-zero means it moves to i + oldCap. It builds a lo list and a hi list that keep the original relative order and stores them in the new table; tree buckets are split the same way and may untreeify.\nIteration visits buckets from index 0 upwards and each chain in order, so moving nodes to new indexes changes the iteration order. The order also depends on hash codes and insertion history, so code must never rely on it; LinkedHashMap gives insertion order and TreeMap sorted order.'],
  ['t', 'Explain treeification in Java 8 HashMap, including the 8, 6 and 64 thresholds.', 'When a put makes a bucket’s chain reach 8 nodes (TREEIFY_THRESHOLD), HashMap converts the chain into a red-black tree of TreeNode objects, giving O(log n) lookups in that bucket. If the table has fewer than 64 buckets (MIN_TREEIFY_CAPACITY) it resizes instead, since a long chain in a small table usually means the table is just too small. A tree that shrinks to 6 nodes (UNTREEIFY_THRESHOLD) during a resize split goes back to a list; the gap avoids flapping.\nTree nodes are ordered by hash, then by compareTo when keys are mutually Comparable, then by a tie-break on class name and identity hash. The feature was added to defeat hash-flooding attacks where attackers sent many colliding String keys.'],
  ['t', 'Why is HashMap not thread-safe, and what should you use instead?', 'HashMap performs unsynchronized reads and writes of shared fields: two threads putting into the same empty bucket can both write and lose an entry, size can become wrong, and a reader can observe a partially built resize. In Java 7 a concurrent resize could even create a cycle in a chain so get looped forever. Java 8 removed the cycle but not the data races.\nFor shared mutable maps use ConcurrentHashMap, which has lock-free reads, CAS for empty buckets and per-bucket locking for writes, plus atomic compute and merge. Collections.synchronizedMap wraps every call in one lock and still needs manual locking while iterating. For read-only sharing, build the map then publish an unmodifiable copy such as Map.copyOf.'],
  ['t', 'Compare HashMap, Hashtable, LinkedHashMap and ConcurrentHashMap.', 'HashMap is unsynchronized, allows one null key and null values, has no ordering contract, and treeifies long buckets since Java 8. Hashtable is the Java 1.0 version: every method is synchronized on the table, null keys and values throw NullPointerException, it uses % with a default capacity of 11 and never treeifies. It is legacy.\nLinkedHashMap extends HashMap and links the entries in a doubly linked list, so iteration is in insertion order (or access order for LRU caches) at the cost of two extra references per entry. ConcurrentHashMap is the thread-safe choice: no null keys or values, concurrent reads without locks, fine-grained write locking, and atomic compound operations such as computeIfAbsent and merge.'],
  ['t', 'What is the difference between new HashMap<>(1000) and HashMap.newHashMap(1000)?', 'The constructor argument is an initial capacity, the number of buckets, not the number of mappings. new HashMap<>(1000) rounds up to 1024 buckets, whose threshold at load factor 0.75 is 768, so loading 1000 entries still triggers a resize to 2048 at the 769th entry.\nHashMap.newHashMap(int numMappings), added in Java 19 with LinkedHashMap.newLinkedHashMap and HashSet.newHashSet, computes the capacity needed so that numMappings entries fit under the threshold: about 1000 / 0.75 = 1334, rounded up to 2048. Before Java 19 the idiom was new HashMap<>((int) (n / 0.75f) + 1) or Guava’s Maps.newHashMapWithExpectedSize. Presizing matters when bulk-loading large maps.'],
  ['c', 'Bucket arithmetic', 'Write `class Buckets` with `static int index(Object key, int capacity)` using HashMap’s spread hash and mask (null → bucket 0), `static int threshold(int capacity)` returning capacity × 0.75 as an int, and `static int capacityFor(int entries)` returning the smallest power of two, at least 16, whose threshold is ≥ entries.', `class Buckets {
    static int index(Object key, int capacity) { return key == null ? 0 : key.hashCode() % capacity; }
    static int threshold(int capacity) { return capacity; }
    static int capacityFor(int entries) { return entries; }
}`, `checkEq(1, Buckets.index("apple", 16), "apple in 16");
checkEq(17, Buckets.index("apple", 32), "apple in 32");
checkEq(0, Buckets.index(null, 16), "null key");
checkEq(1, Buckets.index(65536, 16), "high bits are spread");
checkEq(12, Buckets.threshold(16), "threshold 16");
checkEq(48, Buckets.threshold(64), "threshold 64");
checkEq(16, Buckets.capacityFor(0), "minimum 16");
checkEq(16, Buckets.capacityFor(12), "12 fits in 16");
checkEq(32, Buckets.capacityFor(13), "13 needs 32");
checkEq(2048, Buckets.capacityFor(1000), "1000 needs 2048");`, `class Buckets {
    static int index(Object key, int capacity) {
        if (key == null) return 0;
        int h = key.hashCode();
        return (capacity - 1) & (h ^ (h >>> 16));
    }
    static int threshold(int capacity) { return (int) (capacity * 0.75f); }
    static int capacityFor(int entries) {
        int cap = 16;
        while (threshold(cap) < entries) cap <<= 1;
        return cap;
    }
}`],
  ['c', 'A safe map key', 'Fix `class Cell` (a grid position with `int row` and `int col`) so it works as a HashMap key and HashSet element: final fields, `equals` comparing both fields (false for null and other types), and a consistent `hashCode`.', `class Cell {
    int row, col;
    Cell(int row, int col) { this.row = row; this.col = col; }
    @Override public boolean equals(Object o) {
        return o instanceof Cell c && c.row == row && c.col == col;
    }
}`, `Map<Cell, String> m = new HashMap<>();
m.put(new Cell(1, 2), "x");
checkEq("x", m.get(new Cell(1, 2)), "lookup with an equal key");
check(new Cell(1, 2).hashCode() == new Cell(1, 2).hashCode(), "equal cells, equal hashCode");
check(!new Cell(1, 2).equals(new Cell(2, 1)), "order of fields matters");
check(!new Cell(1, 2).equals(null), "not equal to null");
Set<Cell> s = new HashSet<>(List.of(new Cell(0, 0), new Cell(0, 1), new Cell(0, 0)));
checkEq(2, s.size(), "duplicates collapse");`, `class Cell {
    final int row, col;
    Cell(int row, int col) { this.row = row; this.col = col; }
    @Override public boolean equals(Object o) {
        return o instanceof Cell c && c.row == row && c.col == col;
    }
    @Override public int hashCode() { return 31 * row + col; }
}`],
  ['c', 'A tiny chained hash map', 'Write `class MiniMap` storing `String` keys and `int` values with separate chaining: `void put(String k, int v)` (replace on equal key), `Integer get(String k)` (null when absent), `int size()`, and `int capacity()`. Start with 4 buckets and double when size exceeds 3/4 of the capacity. Use `(capacity - 1) & (h ^ (h >>> 16))` for the index.', `class MiniMap {
    void put(String k, int v) { }
    Integer get(String k) { return null; }
    int size() { return 0; }
    int capacity() { return 4; }
}`, `MiniMap m = new MiniMap();
checkEq(4, m.capacity(), "starts at 4");
m.put("a", 1);
m.put("a", 2);
checkEq(1, m.size(), "replace does not grow");
checkEq(2, m.get("a"), "replaced value");
checkEq(null, m.get("zz"), "absent");
m.put("Aa", 10);
m.put("BB", 20);
checkEq(10, m.get("Aa"), "collision 1");
checkEq(20, m.get("BB"), "collision 2");
for (int i = 0; i < 100; i++) m.put("k" + i, i);
checkEq(103, m.size(), "size after 100 more");
checkEq(77, m.get("k77"), "survives resizes");
check(m.capacity() >= 128 && Integer.bitCount(m.capacity()) == 1, "power-of-two growth");`, `class MiniMap {
    private static class Node {
        final String key; int value; Node next;
        Node(String key, int value, Node next) { this.key = key; this.value = value; this.next = next; }
    }
    private Node[] table = new Node[4];
    private int size;

    private static int index(String k, int cap) { int h = k.hashCode(); return (cap - 1) & (h ^ (h >>> 16)); }

    void put(String k, int v) {
        int i = index(k, table.length);
        for (Node n = table[i]; n != null; n = n.next) if (n.key.equals(k)) { n.value = v; return; }
        table[i] = new Node(k, v, table[i]);
        if (++size > table.length * 3 / 4) resize();
    }

    private void resize() {
        Node[] old = table;
        table = new Node[old.length * 2];
        for (Node head : old)
            for (Node n = head; n != null; n = n.next) {
                int i = index(n.key, table.length);
                table[i] = new Node(n.key, n.value, table[i]);
            }
    }

    Integer get(String k) {
        for (Node n = table[index(k, table.length)]; n != null; n = n.next) if (n.key.equals(k)) return n.value;
        return null;
    }
    int size() { return size; }
    int capacity() { return table.length; }
}`],
],
'hashset-linked-tree': [
  ['m', 'What does `HashSet` use internally to store its elements?', ['An array list', 'A TreeMap', 'A bit vector', 'A HashMap whose keys are the elements'], 3, 'HashSet wraps a HashMap<E, Object> with one shared dummy value.'],
  ['m', 'Which class backs `LinkedHashSet`?', ['LinkedList', 'TreeMap', 'LinkedHashMap', 'ArrayDeque'], 2, 'LinkedHashSet extends HashSet and creates a LinkedHashMap inside.'],
  ['m', 'Which class backs `TreeSet`?', ['TreeMap (a NavigableMap)', 'HashMap', 'PriorityQueue', 'ArrayList'], 0, 'TreeSet stores elements as keys of a TreeMap, a red-black tree.'],
  ['m', 'What is the cost of `contains` on a TreeSet of n elements?', ['O(1)', 'O(n)', 'O(n log n)', 'O(log n)'], 3, 'A balanced red-black tree search takes O(log n) comparisons.'],
  ['m', 'When are two `Set` objects equal according to `Set.equals`?', ['Same class and same order', 'Same hashCode only', 'Same identity', 'Same size and each contains all elements of the other'], 3, 'Set equality is by contents; class and iteration order do not matter.'],
  ['m', 'How is `Set.hashCode()` defined?', ['The sum of the elements’ hash codes', 'The hash of the first element', 'The identity hash code', '31 times the size'], 0, 'Summing makes the hash independent of iteration order, matching the equals definition.'],
  ['m', 'A `LinkedHashSet` contains [a, b, c]. You call `add("a")`. What is the order now?', ['[b, c, a]', '[a, a, b, c]', '[a, b, c]', 'It throws'], 2, 'Re-adding an existing element does not move it; insertion order keeps the first position.'],
  ['m', 'Java 21: a `LinkedHashSet` contains [a, b, c]. You call `addLast("a")`. What is the order?', ['[b, c, a]', '[a, b, c]', '[c, b, a]', 'It throws UnsupportedOperationException'], 0, 'SequencedSet.addLast relocates an existing element to the end.'],
  ['m', 'How does a `TreeSet` decide that two elements are duplicates?', ['equals returns true', 'hashCode is equal', 'compareTo or compare returns 0', 'They are the same object'], 2, 'Sorted sets rely on the ordering only and never call equals for that.'],
  ['m', 'Why does `new TreeSet<>(Comparator.comparing(Person::age))` lose people?', ['TreeSet has a size limit', 'comparing throws on ties', 'Two people with the same age compare as 0 and count as duplicates', 'It sorts in reverse'], 2, 'A comparator that ignores other fields makes different objects “equal” for the set.'],
  ['m', 'What does `new TreeSet<String>().add(null)` do?', ['Adds null at the start', 'Returns false', 'Throws NullPointerException', 'Adds null at the end'], 2, 'Natural ordering must call compareTo on the element, which fails for null.'],
  ['m', 'How can a TreeSet hold `null`?', ['It never can', 'Wrap it in Optional automatically', 'Call allowNulls()', 'Use a comparator such as Comparator.nullsFirst(Comparator.naturalOrder())'], 3, 'A null-aware comparator handles null explicitly.'],
  ['m', 'Which call computes the intersection of `a` and `b` without changing either?', ['a.retainAll(b)', 'a.removeAll(b)', 'a.addAll(b)', 'var r = new HashSet<>(a); r.retainAll(b);'], 3, 'retainAll mutates the receiver, so copy first.'],
  ['m', 'What does `a.containsAll(b)` test?', ['Whether b is a subset of a', 'Whether a and b are disjoint', 'Whether a equals b', 'Whether a is a subset of b'], 0, 'It returns true when every element of b is in a.'],
  ['m', 'What does `Set.of("x", "x")` do?', ['Returns [x]', 'Returns [x, x]', 'Throws NullPointerException', 'Throws IllegalArgumentException'], 3, 'Duplicate arguments to Set.of are treated as a programming error.'],
  ['m', 'What does `Set.copyOf(List.of("x", "x"))` return?', ['Throws IllegalArgumentException', 'An unmodifiable set [x]', 'A mutable HashSet', '[x, x]'], 1, 'copyOf silently drops duplicates from the source collection.'],
  ['m', 'What is true about the iteration order of `Set.of(...)`?', ['Insertion order', 'Sorted', 'Unspecified and randomised per JVM run', 'Always reverse order'], 2, 'A per-run salt changes the order so code cannot accidentally depend on it.'],
  ['m', 'Which set is best for a fixed group of enum constants?', ['EnumSet', 'HashSet', 'TreeSet', 'LinkedHashSet'], 0, 'EnumSet is a bit vector: smallest and fastest, iterating in declaration order.'],
  ['m', 'Which gives a thread-safe hash-based set?', ['new HashSet<>()', 'ConcurrentHashMap.newKeySet()', 'new LinkedHashSet<>()', 'Set.copyOf(list) then add'], 1, 'newKeySet returns a Set view backed by a ConcurrentHashMap.'],
  ['m', 'What does `Collections.unmodifiableSet(s)` return?', ['A deep copy', 'A read-only view that still reflects later changes to s', 'A sorted copy', 'A thread-safe set'], 1, 'It is a view; Set.copyOf makes an independent immutable copy.'],
  ['o', `List<String> in = List.of("pear", "apple", "fig", "apple");
System.out.println(new LinkedHashSet<>(in) + " " + new TreeSet<>(in));`, ['[pear, apple, fig] [apple, fig, pear]', '[apple, fig, pear] [pear, apple, fig]', '[pear, apple, fig, apple] [apple, fig, pear]', '[pear, apple, fig] [pear, fig, apple]'], 0, 'LinkedHashSet keeps first-seen order; TreeSet sorts.'],
  ['o', `Set<String> s = new HashSet<>();
System.out.println(s.add("a") + " " + s.add("a") + " " + s.size());`, ['true true 2', 'true false 1', 'false false 1', 'true false 2'], 1, 'The second add finds an equal element and returns false.'],
  ['o', `Set<Integer> h = new HashSet<>(List.of(3, 1, 2));
Set<Integer> t = new TreeSet<>(List.of(1, 2, 3));
System.out.println(h.equals(t) + " " + (h.hashCode() == t.hashCode()));`, ['false false', 'true false', 'false true', 'true true'], 3, 'Set equality ignores class and order; the hash code is the sum of element hashes.'],
  ['o', `import java.math.BigDecimal;
import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<BigDecimal> v = List.of(new BigDecimal("2.0"), new BigDecimal("2.00"));
        System.out.println(new HashSet<>(v).size() + " " + new TreeSet<>(v).size());
    }
}`, ['2 2', '1 1', '2 1', '1 2'], 2, 'equals compares scale (2 distinct in HashSet); compareTo ignores it (1 in TreeSet).'],
  ['o', `Set<String> s = new TreeSet<>(String.CASE_INSENSITIVE_ORDER);
s.addAll(List.of("b", "A", "a", "B"));
System.out.println(s);`, ['[A, a, B, b]', '[A, b]', '[a, b]', '[b, A]'], 1, 'The first of each case-insensitive pair wins: "b" then "A"; sorted order puts A first.'],
  ['o', `Set<Integer> a = new TreeSet<>(List.of(1, 2, 3));
Set<Integer> b = Set.of(2, 3, 4);
a.retainAll(b);
System.out.println(a);`, ['[1, 2, 3]', '[2, 3]', '[1]', '[2, 3, 4]'], 1, 'retainAll keeps only elements also in b, mutating a.'],
  ['o', `Set<Integer> a = new TreeSet<>(List.of(1, 2, 3));
Set<Integer> b = Set.of(2, 3, 4);
Set<Integer> x = new TreeSet<>(a);
x.addAll(b);
Set<Integer> y = new TreeSet<>(a);
y.retainAll(b);
x.removeAll(y);
System.out.println(x + " " + a);`, ['[1, 4] [1, 2, 3]', '[2, 3] [1, 2, 3]', '[1, 4] [1]', '[1, 2, 3, 4] [1, 2, 3]'], 0, 'Union minus intersection is the symmetric difference; working on copies leaves a intact.'],
  ['o', `Set<String> seen = new HashSet<>();
List<String> dup = new ArrayList<>();
for (String s : List.of("x", "y", "x", "z", "y", "x")) if (!seen.add(s)) dup.add(s);
System.out.println(dup);`, ['[x, y]', '[x, y, x]', '[x, x, y]', '[y, x]'], 1, 'Every repeat after the first sighting is recorded, so x appears twice.'],
  ['o', `try {
    Set<String> s = Set.of("a", "b");
    s.add("c");
    System.out.println("added");
} catch (UnsupportedOperationException e) {
    System.out.println("UOE");
}`, ['added', 'UOE', 'IllegalArgumentException', 'Compile error'], 1, 'Set.of returns an unmodifiable set; add throws UnsupportedOperationException.'],
  ['o', `Set<String> s = new HashSet<>();
s.add(null);
s.add(null);
System.out.println(s.size() + " " + s.contains(null));`, ['0 false', '2 true', 'NullPointerException', '1 true'], 3, 'HashSet allows a single null element.'],
  ['o', `LinkedHashSet<String> s = new LinkedHashSet<>(List.of("a", "b", "c"));
s.addFirst("c");
s.addLast("a");
System.out.println(s + " " + s.getFirst());`, ['[c, b, a] c', '[a, b, c] a', '[c, a, b] c', '[b, c, a] b'], 0, 'Java 21 addFirst/addLast relocate existing elements: c moves to the front, a to the back.'],
  ['o', `List<String> words = List.of("b", "a", "b", "c", "a");
List<String> rev = new ArrayList<>(words);
Collections.reverse(rev);
List<String> keepLast = new ArrayList<>(new LinkedHashSet<>(rev));
Collections.reverse(keepLast);
System.out.println(keepLast);`, ['[b, a, c]', '[c, a, b]', '[b, c, a]', '[a, b, c]'], 2, 'Reversing, de-duplicating and reversing back keeps the last occurrence of each word.'],
  ['t', 'How does HashSet guarantee that it never holds duplicates?', 'HashSet is a thin wrapper over a HashMap<E, Object>: the elements are the map’s keys and each value is one shared dummy object called PRESENT. add(e) is implemented as map.put(e, PRESENT) == null. The map computes the spread hash of e, finds its bucket and compares existing keys by cached hash and then equals.\nIf an equal key is found, put replaces the (identical) dummy value and returns it, so add returns false and the set is unchanged. Uniqueness is therefore exactly as reliable as the element’s equals and hashCode: a class overriding only equals lets duplicates in, and a mutated element can become unfindable.'],
  ['t', 'Compare HashSet, LinkedHashSet and TreeSet.', 'HashSet is backed by HashMap: O(1) average add, remove and contains, no defined order, one null allowed, uses equals and hashCode. LinkedHashSet is backed by LinkedHashMap: the same O(1) costs plus a doubly linked list through the entries, so iteration follows insertion order; it costs two extra references per element and became a SequencedSet in Java 21.\nTreeSet is backed by TreeMap, a red-black tree: O(log n) operations, sorted iteration by natural order or a comparator, navigation methods (floor, ceiling, headSet, subSet), no null with natural ordering, and equality decided by compare == 0. Choose by the question you ask: membership, arrival order, or sorted and range queries.'],
  ['t', 'What does “ordering consistent with equals” mean, and what goes wrong when it is not?', 'A comparator or compareTo is consistent with equals when compare(a, b) == 0 exactly when a.equals(b). TreeSet and TreeMap use only the ordering to decide whether an element or key already exists, so with an inconsistent ordering they treat unequal objects as duplicates or vice versa.\nBigDecimal is the classic case: 1.0 and 1.00 are not equal (different scale) but compare as 0, so a HashSet holds both and a TreeSet holds one. A comparator on a single field, such as age, silently drops every person who shares an age. The set then violates the general Set contract and may not equal a HashSet with the same elements. Add tie-breakers with thenComparing to make the order total.'],
  ['t', 'How do you compute union, intersection and difference of two sets in Java?', 'The bulk Collection methods are set algebra: addAll is union, retainAll is intersection, removeAll is difference and containsAll tests the subset relation. All of them mutate the receiver and return true if it changed, so the idiom copies first: Set<T> r = new HashSet<>(a); r.retainAll(b);. Use a TreeSet copy for a sorted result or a LinkedHashSet copy to keep order.\nPass a Set rather than a List as the argument, since these methods call contains on it repeatedly; with a list, retainAll becomes O(n × m). Symmetric difference is the union minus the intersection. Streams offer a non-mutating alternative such as a.stream().filter(b::contains).collect(Collectors.toSet()).'],
  ['t', 'What are the rules of Set.of and Set.copyOf, and how do they differ from Collections.unmodifiableSet?', 'Set.of (Java 9) creates a compact unmodifiable set: mutators throw UnsupportedOperationException, null elements throw NullPointerException, and duplicate arguments throw IllegalArgumentException. Set.copyOf (Java 10) creates an unmodifiable copy of a collection, dropping duplicates, and may return its argument if it already is such a set. Iteration order of both is unspecified and randomised per JVM run.\nCollections.unmodifiableSet(s) is a read-only view: you cannot modify through it, but changes made to s are visible through the view, and it accepts null if s does. Use Set.of for constants, Set.copyOf for defensive copies of inputs, and unmodifiableSet to expose an internal set read-only without copying.'],
  ['t', 'How would you remove duplicates from a list while keeping order, and how would you keep the last occurrence instead?', 'To keep the first occurrence of each element in order, pour the list into a LinkedHashSet and back: new ArrayList<>(new LinkedHashSet<>(list)), or list.stream().distinct().toList(). Both are O(n) with hashing, compared with O(n²) for nested loops or repeated list.contains calls.\nTo keep the last occurrence, reverse the list, de-duplicate with a LinkedHashSet, and reverse again; or, in Java 21, call addLast(x) on a LinkedHashSet for every element, which moves an already present element to the end. To de-duplicate by a key such as an email address, keep a Set of keys and filter with seen.add(key).'],
  ['t', 'Why does a TreeSet throw for null or for objects that are not Comparable?', 'With natural ordering, TreeSet must call compareTo on every element it inserts, comparing it with nodes on the path down the tree. null has no methods, so add(null) throws NullPointerException. An object whose class does not implement Comparable cannot be cast, so add throws ClassCastException; since Java 7 TreeMap.put even compares the first key with itself so the error happens immediately instead of on the second insert.\nThe fix is to supply a Comparator to the constructor: Comparator.nullsFirst(Comparator.naturalOrder()) for nulls, or Comparator.comparing(Person::name).thenComparing(Person::id) for a class without natural ordering. HashSet has neither restriction because it uses hashCode and equals, which every object has.'],
  ['t', 'When would you choose EnumSet, and how is it implemented?', 'Choose EnumSet whenever the elements are constants of one enum type: permission flags, days of the week, feature toggles, states. It is created only through factories such as EnumSet.of, noneOf, allOf, range and complementOf, iterates in declaration order, and rejects null.\nInternally it is a bit vector: RegularEnumSet stores up to 64 constants as bits of a single long, and JumboEnumSet uses a long array for larger enums. add, remove and contains are single bit operations on the constant’s ordinal, and bulk operations like addAll and retainAll are word-wide OR and AND. It is faster and much smaller than a HashSet of the same enums, and it replaces C-style int bit flags with type safety.'],
  ['t', 'Which Set implementations are safe for concurrent use, and when would you pick each?', 'ConcurrentHashMap.newKeySet() (or keySet(defaultValue)) returns a Set backed by a ConcurrentHashMap: scalable concurrent add, remove and contains with no order, the default choice for a shared membership set. ConcurrentSkipListSet is a concurrent sorted, navigable set based on a skip list, giving O(log n) operations and sorted, weakly consistent iteration.\nCopyOnWriteArraySet copies its whole array on every write, so reads and iteration never lock and never throw ConcurrentModificationException; it suits small sets that change rarely, such as listener registries. Collections.synchronizedSet wraps any set in one lock and requires manual synchronization while iterating, so it only fits low-contention code. Plain HashSet, LinkedHashSet and TreeSet are not thread-safe.'],
  ['t', 'What happens if you mutate an element while it is inside a HashSet or a TreeSet?', 'A HashSet stores each element in the bucket chosen by its hash code at insertion time and caches that hash in the node. If you change a field used by hashCode, the element stays in the old bucket: contains and remove compute the new hash, search another bucket and fail, yet iteration still returns the element and you can even add an equal copy, giving apparent duplicates.\nA TreeSet places the element by compareTo at insertion; changing a field used by the ordering breaks the search-tree invariant, so lookups take wrong turns and range views return wrong results. The rule is the same for both: elements must be immutable in the fields that define equality or ordering, or be removed, changed and re-added.'],
  ['c', 'Set algebra helpers', 'Write `class SetOps` with generic static methods `union`, `intersection`, `difference` and `symmetricDifference`, each taking two `java.util.Set<T>` and returning a **new** `java.util.TreeSet<T>` (T extends Comparable<T>), without modifying the arguments.', `class SetOps {
    static <T extends Comparable<T>> java.util.TreeSet<T> union(java.util.Set<T> a, java.util.Set<T> b) { a.addAll(b); return new java.util.TreeSet<>(a); }
    static <T extends Comparable<T>> java.util.TreeSet<T> intersection(java.util.Set<T> a, java.util.Set<T> b) { return new java.util.TreeSet<>(); }
    static <T extends Comparable<T>> java.util.TreeSet<T> difference(java.util.Set<T> a, java.util.Set<T> b) { return new java.util.TreeSet<>(); }
    static <T extends Comparable<T>> java.util.TreeSet<T> symmetricDifference(java.util.Set<T> a, java.util.Set<T> b) { return new java.util.TreeSet<>(); }
}`, `Set<Integer> a = new HashSet<>(List.of(1, 2, 3)), b = new HashSet<>(List.of(2, 3, 4));
checkEq("[1, 2, 3, 4]", SetOps.union(a, b).toString(), "union");
checkEq("[2, 3]", SetOps.intersection(a, b).toString(), "intersection");
checkEq("[1]", SetOps.difference(a, b).toString(), "difference");
checkEq("[1, 4]", SetOps.symmetricDifference(a, b).toString(), "symmetric difference");
checkEq(Set.of(1, 2, 3), a, "a unchanged");
checkEq(Set.of(2, 3, 4), b, "b unchanged");
checkEq("[]", SetOps.intersection(Set.of("x"), Set.of("y")).toString(), "disjoint");`, `import java.util.*;

class SetOps {
    static <T extends Comparable<T>> TreeSet<T> union(Set<T> a, Set<T> b) {
        TreeSet<T> r = new TreeSet<>(a); r.addAll(b); return r;
    }
    static <T extends Comparable<T>> TreeSet<T> intersection(Set<T> a, Set<T> b) {
        TreeSet<T> r = new TreeSet<>(a); r.retainAll(b); return r;
    }
    static <T extends Comparable<T>> TreeSet<T> difference(Set<T> a, Set<T> b) {
        TreeSet<T> r = new TreeSet<>(a); r.removeAll(b); return r;
    }
    static <T extends Comparable<T>> TreeSet<T> symmetricDifference(Set<T> a, Set<T> b) {
        TreeSet<T> r = union(a, b); r.removeAll(intersection(a, b)); return r;
    }
}`],
  ['c', 'Duplicates report', 'Write `class Dupes` with `static java.util.List<String> firstOccurrences(java.util.List<String> in)` (distinct, first-seen order), `static java.util.List<String> lastOccurrences(java.util.List<String> in)` (distinct, ordered by each word’s last position) and `static java.util.Set<String> repeated(java.util.List<String> in)` (words seen more than once, sorted).', `class Dupes {
    static java.util.List<String> firstOccurrences(java.util.List<String> in) { return new java.util.ArrayList<>(new java.util.HashSet<>(in)); }
    static java.util.List<String> lastOccurrences(java.util.List<String> in) { return firstOccurrences(in); }
    static java.util.Set<String> repeated(java.util.List<String> in) { return new java.util.TreeSet<>(); }
}`, `List<String> w = List.of("b", "a", "b", "c", "a", "d");
checkEq(List.of("b", "a", "c", "d"), Dupes.firstOccurrences(w), "first occurrences");
checkEq(List.of("b", "c", "a", "d"), Dupes.lastOccurrences(w), "last occurrences");
checkEq("[a, b]", Dupes.repeated(w).toString(), "repeated");
checkEq(List.of(), Dupes.firstOccurrences(List.of()), "empty");
checkEq("[]", Dupes.repeated(List.of("x", "y")).toString(), "no repeats");`, `import java.util.*;

class Dupes {
    static List<String> firstOccurrences(List<String> in) { return new ArrayList<>(new LinkedHashSet<>(in)); }
    static List<String> lastOccurrences(List<String> in) {
        LinkedHashSet<String> s = new LinkedHashSet<>();
        for (String x : in) { s.remove(x); s.add(x); }
        return new ArrayList<>(s);
    }
    static Set<String> repeated(List<String> in) {
        Set<String> seen = new HashSet<>(), rep = new TreeSet<>();
        for (String x : in) if (!seen.add(x)) rep.add(x);
        return rep;
    }
}`],
  ['c', 'A leaderboard without lost players', 'Write `record Player(String name, int score)` and `class Board` with `static java.util.TreeSet<Player> rank(java.util.List<Player> players)` that sorts by score descending, then name ascending, and never drops two different players with the same score. Also write `static String top(java.util.TreeSet<Player> board)` returning the first player’s name (null when empty).', `record Player(String name, int score) {}

class Board {
    static java.util.TreeSet<Player> rank(java.util.List<Player> players) {
        java.util.TreeSet<Player> t = new java.util.TreeSet<>(java.util.Comparator.comparingInt(Player::score).reversed());
        t.addAll(players);
        return t;
    }
    static String top(java.util.TreeSet<Player> board) { return board.first().name(); }
}`, `List<Player> ps = List.of(new Player("ann", 50), new Player("bob", 70), new Player("cat", 50), new Player("dan", 90));
TreeSet<Player> b = Board.rank(ps);
checkEq(4, b.size(), "no player lost on equal scores");
checkEq("dan", Board.top(b), "top player");
List<String> names = new ArrayList<>();
for (Player p : b) names.add(p.name());
checkEq(List.of("dan", "bob", "ann", "cat"), names, "score desc, then name");
checkEq(null, Board.top(new TreeSet<>(Comparator.comparing(Player::name))), "empty board");`, `import java.util.*;

record Player(String name, int score) {}

class Board {
    static TreeSet<Player> rank(List<Player> players) {
        TreeSet<Player> t = new TreeSet<>(Comparator.comparingInt(Player::score).reversed().thenComparing(Player::name));
        t.addAll(players);
        return t;
    }
    static String top(TreeSet<Player> board) { return board.isEmpty() ? null : board.first().name(); }
}`],
],
'linkedhashmap-lru': [
  ['m', 'What does `LinkedHashMap` add to `HashMap`?', ['A sorted tree of keys', 'Synchronization', 'A second hash table', 'A doubly linked list through the entries (before/after)'], 3, 'Each entry gains before and after pointers; head and tail mark the ends.'],
  ['m', 'What is the default iteration order of `new LinkedHashMap<>()`?', ['Insertion order', 'Access order', 'Sorted by key', 'Bucket order'], 0, 'accessOrder defaults to false, so keys iterate in first-insertion order.'],
  ['m', 'In an insertion-ordered LinkedHashMap, what does `put` on an existing key do to its position?', ['Moves it to the end', 'Moves it to the front', 'Nothing: the key keeps its position', 'Removes it'], 2, 'Only the value is replaced; remove + put is needed to move it.'],
  ['m', 'How do you create an access-ordered LinkedHashMap?', ['new LinkedHashMap<>(true)', 'LinkedHashMap.accessOrdered()', 'new LinkedHashMap<>().setOrder(ACCESS)', 'new LinkedHashMap<>(16, 0.75f, true)'], 3, 'The three-argument constructor takes initialCapacity, loadFactor and accessOrder.'],
  ['m', 'In access order, where is the least recently used entry?', ['At the tail', 'In bucket 0', 'At the head (eldest)', 'Nowhere in particular'], 2, 'Every access moves an entry to the tail, so the head is the LRU entry.'],
  ['m', 'Which call is NOT an access in an access-ordered LinkedHashMap?', ['containsKey', 'get', 'getOrDefault', 'merge'], 0, 'containsKey and iteration over the views do not change recency.'],
  ['m', 'When is `removeEldestEntry` called?', ['Before every get', 'Only from clear()', 'After a new mapping is inserted (put, putAll, computeIfAbsent …)', 'When the table resizes'], 2, 'afterNodeInsertion calls it with the head entry; replacements do not call it.'],
  ['m', 'What should `removeEldestEntry` return to evict the eldest entry?', ['false', 'The entry', 'null', 'true'], 3, 'Returning true makes the map remove the eldest (head) entry.'],
  ['m', 'Why does `for (K k : m.keySet()) m.get(k);` throw on an access-ordered map?', ['keySet is unmodifiable', 'get returns null', 'It does not throw', 'get is a structural modification that moves the entry and bumps modCount'], 3, 'Relinking the list counts as a modification, so the fail-fast iterator trips.'],
  ['m', 'Why is a ReadWriteLock with `get` under the read lock unsafe for an access-ordered LinkedHashMap?', ['Read locks are slow', 'get throws under a lock', 'It is safe', 'get modifies the linked list, so concurrent readers can corrupt it'], 3, 'Every read is a write in access order; it needs exclusive locking.'],
  ['m', 'Which policy does `LinkedHashMap` in insertion order plus `removeEldestEntry` implement?', ['LRU', 'LFU', 'FIFO', 'TTL'], 2, 'Without access order, the head is simply the oldest insertion.'],
  ['m', 'In a hand-written LRU cache, why does each node store its key?', ['For toString only', 'To compare nodes', 'Java requires it', 'So eviction can remove the node’s entry from the hash map'], 3, 'When the head node is evicted, the map entry must be removed by key.'],
  ['m', 'What are sentinel nodes in the from-scratch LRU list for?', ['To store the capacity', 'To lock the list', 'To count accesses', 'To avoid null checks when inserting or removing at the ends'], 3, 'Dummy head and tail nodes mean every real node always has a prev and next.'],
  ['m', 'What is the time complexity of get and put in a correct LRU cache?', ['O(1) both', 'O(log n) both', 'O(n) get, O(1) put', 'O(1) get, O(n) put'], 0, 'A hash lookup plus constant pointer changes.'],
  ['m', 'Java 21: which method returns the next LRU eviction candidate of an access-ordered LinkedHashMap?', ['firstEntry()', 'lastEntry()', 'peek()', 'eldest()'], 0, 'The head is the eldest entry; firstEntry returns it without removing.'],
  ['m', 'Which library is the usual production choice for a concurrent bounded cache in Java?', ['Caffeine', 'Hashtable', 'Vector', 'WeakHashMap'], 0, 'Caffeine offers W-TinyLFU eviction, expiry, async loading and lock-light reads.'],
  ['m', 'What is a drawback of `class LruCache extends LinkedHashMap`?', ['It is not O(1)', 'It cannot evict', 'It needs Java 21', 'It exposes the whole Map API to callers'], 3, 'Composition hides putAll, views and containsKey behind a narrow get/put API.'],
  ['m', 'What does `Collectors.toMap(k, v, merge, LinkedHashMap::new)` achieve?', ['A sorted map', 'A map that keeps the stream’s encounter order', 'A thread-safe map', 'An LRU cache'], 1, 'The default toMap returns a HashMap; the map factory chooses LinkedHashMap.'],
  ['m', 'Why does LRU do badly on a one-time scan of many cold keys?', ['It throws on scans', 'The scan evicts the hot entries because they become least recent', 'LRU ignores scans', 'It doubles capacity'], 1, 'Every scanned key becomes most recent and pushes hot keys out; frequency-aware policies resist this.'],
  ['m', 'How much extra memory does a LinkedHashMap entry need compared with a HashMap node?', ['None', 'Two references (before and after)', 'A whole extra node', 'A long timestamp'], 1, 'Two pointers per entry, about 8 bytes with compressed oops.'],
  ['o', `Map<String, Integer> m = new LinkedHashMap<>();
m.put("x", 1);
m.put("y", 2);
m.put("x", 3);
System.out.println(m);`, ['{y=2, x=3}', '{x=3, y=2}', '{x=1, y=2, x=3}', '{x=1, y=2}'], 1, 'Replacing a value keeps the key’s original position in insertion order.'],
  ['o', `Map<String, Integer> m = new LinkedHashMap<>(16, 0.75f, true);
m.put("a", 1);
m.put("b", 2);
m.put("c", 3);
m.get("a");
System.out.println(m.keySet());`, ['[a, b, c]', '[c, b, a]', '[b, c, a]', '[a, c, b]'], 2, 'get moves a to the tail in access order.'],
  ['o', `Map<String, Integer> m = new LinkedHashMap<>(16, 0.75f, true);
m.put("a", 1);
m.put("b", 2);
m.put("c", 3);
m.containsKey("a");
m.getOrDefault("b", 0);
System.out.println(m.keySet());`, ['[a, c, b]', '[b, c, a]', '[c, a, b]', '[a, b, c]'], 0, 'containsKey is not an access; getOrDefault is, so b moves to the tail.'],
  ['o', `import java.util.*;

class Lru<K, V> extends LinkedHashMap<K, V> {
    final int cap;
    Lru(int cap) { super(16, 0.75f, true); this.cap = cap; }
    @Override protected boolean removeEldestEntry(Map.Entry<K, V> e) { return size() > cap; }
}

public class Main {
    public static void main(String[] args) {
        Lru<Integer, String> c = new Lru<>(2);
        c.put(1, "a");
        c.put(2, "b");
        c.get(1);
        c.put(3, "c");
        System.out.println(c.keySet());
    }
}`, ['[2, 3]', '[1, 2]', '[1, 3]', '[3, 1]'], 2, 'get(1) made 2 the eldest, so inserting 3 evicts 2.'],
  ['o', `import java.util.*;

class Fifo<K, V> extends LinkedHashMap<K, V> {
    final int cap;
    Fifo(int cap) { this.cap = cap; }
    @Override protected boolean removeEldestEntry(Map.Entry<K, V> e) { return size() > cap; }
}

public class Main {
    public static void main(String[] args) {
        Fifo<Integer, String> c = new Fifo<>(2);
        c.put(1, "a");
        c.put(2, "b");
        c.get(1);
        c.put(3, "c");
        System.out.println(c.keySet());
    }
}`, ['[1, 3]', '[2, 3]', '[3, 2]', '[1, 2]'], 1, 'Without access order, get does not refresh 1, so the oldest insertion (1) is evicted.'],
  ['o', `Map<String, Integer> m = new LinkedHashMap<>(16, 0.75f, true);
m.put("a", 1);
m.put("b", 2);
try {
    for (String k : m.keySet()) m.get(k);
    System.out.println("ok");
} catch (ConcurrentModificationException e) {
    System.out.println("CME");
}`, ['ok', 'CME', 'NullPointerException', 'Compile error'], 1, 'In access order get relinks the list and bumps modCount, so the iterator fails.'],
  ['o', `Map<String, Integer> m = new LinkedHashMap<>(16, 0.75f, true);
m.put("a", 1);
m.put("b", 2);
int sum = 0;
for (Map.Entry<String, Integer> e : m.entrySet()) sum += e.getValue();
System.out.println(sum + " " + m.keySet());`, ['3 [b, a]', 'CME', '3 [a, b]', '0 [a, b]'], 2, 'Reading values through entrySet is not an access, so nothing moves.'],
  ['o', `LinkedHashMap<String, Integer> m = new LinkedHashMap<>();
m.put("a", 1);
m.put("b", 2);
m.put("c", 3);
System.out.println(m.firstEntry() + " " + m.pollLastEntry() + " " + m);`, ['a=1 c=3 {a=1, b=2}', 'c=3 a=1 {b=2, c=3}', 'a=1 c=3 {a=1, b=2, c=3}', 'a=1 a=1 {b=2, c=3}'], 0, 'Java 21 SequencedMap: firstEntry peeks, pollLastEntry removes the youngest.'],
  ['o', `LinkedHashMap<String, Integer> m = new LinkedHashMap<>();
m.put("a", 1);
m.put("b", 2);
m.put("c", 3);
m.putFirst("c", 30);
System.out.println(m);`, ['{a=1, b=2, c=30}', '{c=30, a=1, b=2}', '{c=30, b=2, a=1}', '{a=1, b=2, c=3, c=30}'], 1, 'putFirst (Java 21) relocates an existing key to the front and updates its value.'],
  ['o', `Map<String, Integer> m = new LinkedHashMap<>();
m.put("x", 1);
m.put("y", 2);
m.remove("x");
m.put("x", 1);
System.out.println(m.keySet());`, ['[x, y]', '[y]', '[y, x]', '[x]'], 2, 'Removing and re-inserting moves x to the end in insertion order.'],
  ['o', `Map<String, Integer> m = new LinkedHashMap<>(16, 0.75f, true);
m.put("a", 1);
m.put("b", 2);
m.put("c", 3);
m.put("a", 10);
m.merge("b", 5, Integer::sum);
System.out.println(m);`, ['{a=10, b=7, c=3}', '{c=3, a=10, b=7}', '{c=3, b=7, a=10}', '{b=7, a=10, c=3}'], 1, 'put on an existing key and merge are both accesses: a moves to the tail, then b.'],
  ['o', `Map<String, Integer> m = new LinkedHashMap<>();
for (String w : "the cat the hat a cat".split(" ")) m.merge(w, 1, Integer::sum);
System.out.println(m);`, ['{the=2, cat=2, hat=1, a=1}', '{a=1, cat=2, hat=1, the=2}', '{the=2, hat=1, cat=2, a=1}', '{cat=2, the=2, hat=1, a=1}'], 0, 'Insertion order keeps each word at its first appearance.'],
  ['t', 'How is LinkedHashMap implemented, and what does it cost compared with HashMap?', 'LinkedHashMap extends HashMap and uses its hash table unchanged for lookups. Its entry class extends HashMap.Node with two more references, before and after, and the map keeps head and tail fields, forming a doubly linked list through all entries. HashMap calls hook methods (afterNodeAccess, afterNodeInsertion, afterNodeRemoval) that LinkedHashMap overrides to maintain the list.\nThe cost is two references per entry (roughly 8 bytes with compressed oops) and a few pointer updates per operation; lookups remain O(1) on average. In return iteration follows a defined order and costs O(size) instead of O(capacity), and both ends of the order are reachable in O(1), which is what makes eviction policies cheap.'],
  ['t', 'Explain insertion order versus access order in LinkedHashMap.', 'In insertion order (the default) entries iterate in the order their keys were first put; replacing a value keeps the position and only remove followed by put moves a key to the end. It suits stable output, JSON objects and FIFO eviction.\nIn access order, enabled with new LinkedHashMap<>(capacity, loadFactor, true), each access moves the entry to the tail: get, getOrDefault, put, putIfAbsent, replace, compute, computeIfAbsent, computeIfPresent and merge. containsKey and iteration over the views are not accesses. The head is then the least recently used entry, which is the basis of an LRU cache, and get becomes a structural modification that increments modCount.'],
  ['t', 'Write and explain the shortest correct LRU cache in Java.', 'Subclass LinkedHashMap: class LruCache<K, V> extends LinkedHashMap<K, V> with a final int capacity, a constructor that calls super(16, 0.75f, true) to enable access order, and an override protected boolean removeEldestEntry(Map.Entry<K, V> eldest) { return size() > capacity; }.\nAccess order keeps the least recently used entry at the head. After every insertion of a new key, LinkedHashMap calls removeEldestEntry with that head; returning true removes it, so the map never holds more than capacity entries. get and put are O(1) on average. It is not thread-safe and exposes the entire Map API, so production code usually wraps it or uses Caffeine.'],
  ['t', 'Design an LRU cache with O(1) get and put without using LinkedHashMap.', 'Combine a HashMap<K, Node> with a doubly linked list of nodes ordered by recency. Each Node holds key, value, prev and next; two sentinel nodes, head and tail, bracket the list so insertion and removal never need null checks. The most recently used node sits just before tail, the least recently used just after head.\nget(k): look up the node; if absent return a miss; otherwise unlink it, insert it before tail and return its value. put(k, v): if present, update the value and move the node; otherwise create a node, insert it before tail and add it to the map, and if the size now exceeds the capacity, unlink head.next and remove its key from the map, which is why nodes store their keys. Every step is a hash operation plus constant pointer changes.'],
  ['t', 'Why must an access-ordered LinkedHashMap be fully locked even for reads, and what are the alternatives?', 'In access order, get moves the entry to the tail by rewriting the before and after pointers of up to four entries and the head or tail fields. A read is therefore a write. Two threads calling get concurrently can interleave those pointer updates and corrupt the list, losing entries or creating cycles, so a ReadWriteLock that lets readers share is broken; every operation needs the same exclusive lock.\nThe simple fix is Collections.synchronizedMap or synchronized methods on a wrapper, which serialises all access and suits low traffic. For real concurrency use Caffeine, which records reads in lock-free buffers and applies them in batches, uses W-TinyLFU for better hit rates, and adds expiry, refresh and statistics.'],
  ['t', 'Compare the FIFO, LRU, LFU and TTL eviction policies and how you would implement each in Java.', 'FIFO evicts the oldest insertion and ignores use: an insertion-ordered LinkedHashMap with removeEldestEntry. LRU evicts the least recently accessed entry: the same with accessOrder = true. Both are O(1). LRU adapts to recency but a single scan of cold keys can flush the hot set.\nLFU evicts the least frequently used: an O(1) design keeps a map from key to count and a map from count to a LinkedHashSet of keys, plus the current minimum count. It resists scans but keeps stale popular items. TTL expires entries by age, storing a timestamp and checking or sweeping. Caffeine combines size and time limits with W-TinyLFU, an LRU window plus a frequency sketch.'],
  ['t', 'What does removeEldestEntry receive, when is it called, and what else can it do besides return a boolean?', 'LinkedHashMap.afterNodeInsertion calls removeEldestEntry(Map.Entry<K, V> eldest) after each insertion of a new mapping, through put, putAll, putIfAbsent, computeIfAbsent, compute or merge; replacing an existing value does not call it. eldest is the head of the linked list: the oldest insertion in insertion order or the least recently used entry in access order.\nReturning true makes the map remove that entry. The method may also inspect it, for example evicting only if its value has expired, or log and notify a listener before returning true. It may modify the map itself, in which case it must return false. Because it runs once per insertion, a map that is far over its limit shrinks by one entry per insertion.'],
  ['t', 'Which Java 21 SequencedMap methods does LinkedHashMap gain, and how do they help a cache?', 'Since Java 21 LinkedHashMap implements SequencedMap: firstEntry and lastEntry return the eldest and youngest entries, pollFirstEntry and pollLastEntry remove and return them, putFirst and putLast insert or relocate a key to an end, reversed returns a reverse-ordered view, and sequencedKeySet, sequencedValues and sequencedEntrySet return sequenced views.\nIn an access-ordered cache, firstEntry is the next eviction candidate and pollFirstEntry evicts it by hand, which enables policies removeEldestEntry cannot express in one step, such as evicting until the total weight of the values is below a limit. The entries returned are immutable snapshots, so setValue on them throws UnsupportedOperationException.'],
  ['t', 'Should an LRU cache extend LinkedHashMap or wrap it? Discuss.', 'Extending is the shortest code: a constructor and one override. But the subclass is a Map, so callers can use putAll, the key and entry views, containsKey that does not refresh recency, or iterate in ways that throw ConcurrentModificationException. They come to depend on that surface, and the cache can no longer change its implementation without breaking them.\nWrapping keeps a private LinkedHashMap and exposes only the cache contract: get, put, maybe invalidate and size. The implementation can later become Caffeine or a hand-made structure, and the class can enforce invariants such as non-null values and add locking in one place. This is composition over inheritance; the subclass is fine for a script, the wrapper for an API.'],
  ['t', 'Where does LinkedHashMap insertion order matter in everyday Java code?', 'Any output that people or tests read benefits from stable order: building JSON objects, where Jackson deserialises objects into LinkedHashMap so field order survives; HTTP headers and query parameters; configuration dumps; and word or event counts reported in first-seen order. HashMap order depends on hash codes and capacity and can change after a resize or JDK upgrade, which makes such output flaky.\nIt also matters when collecting streams: Collectors.toMap and groupingBy return HashMap by default, and passing LinkedHashMap::new as the map factory keeps the encounter order of the stream. Finally, an insertion-ordered LinkedHashMap with removeEldestEntry is the simplest bounded FIFO buffer of recent events.'],
  ['c', 'LRU cache with LinkedHashMap', 'Write `class LruCache<K, V>` that **wraps** a `java.util.LinkedHashMap` (do not extend it) with a constructor `LruCache(int capacity)`, `V get(K key)` (null on a miss), `void put(K key, V value)`, `int size()`, and `java.util.List<K> keysOldestFirst()`.', `class LruCache<K, V> {
    private final java.util.Map<K, V> map = new java.util.LinkedHashMap<>();
    private final int capacity;
    LruCache(int capacity) { this.capacity = capacity; }
    V get(K key) { return map.get(key); }
    void put(K key, V value) { map.put(key, value); }
    int size() { return map.size(); }
    java.util.List<K> keysOldestFirst() { return new java.util.ArrayList<>(map.keySet()); }
}`, `LruCache<String, Integer> c = new LruCache<>(2);
c.put("a", 1);
c.put("b", 2);
checkEq(1, c.get("a"), "hit");
c.put("c", 3);
checkEq(null, c.get("b"), "b was least recently used and evicted");
checkEq(List.of("a", "c"), c.keysOldestFirst(), "order after eviction");
c.put("a", 10);
checkEq(List.of("c", "a"), c.keysOldestFirst(), "put refreshes recency");
checkEq(2, c.size(), "bounded");
checkEq(null, c.get("zzz"), "miss");`, `import java.util.*;

class LruCache<K, V> {
    private final int capacity;
    private final LinkedHashMap<K, V> map;
    LruCache(int capacity) {
        this.capacity = capacity;
        this.map = new LinkedHashMap<>(16, 0.75f, true) {
            @Override protected boolean removeEldestEntry(Map.Entry<K, V> eldest) { return size() > LruCache.this.capacity; }
        };
    }
    V get(K key) { return map.get(key); }
    void put(K key, V value) { map.put(key, value); }
    int size() { return map.size(); }
    List<K> keysOldestFirst() { return new ArrayList<>(map.keySet()); }
}`],
  ['c', 'LRU cache from scratch', 'Write `class Lru` with `Lru(int capacity)`, `int get(int key)` (returns -1 on a miss), `void put(int key, int value)` and `java.util.List<Integer> order()` (keys from least to most recently used), using a `java.util.HashMap` plus your own doubly linked list. Do not use LinkedHashMap.', `class Lru {
    private final java.util.Map<Integer, Integer> map = new java.util.HashMap<>();
    Lru(int capacity) { }
    int get(int key) { return map.getOrDefault(key, -1); }
    void put(int key, int value) { map.put(key, value); }
    java.util.List<Integer> order() { return new java.util.ArrayList<>(map.keySet()); }
}`, `Lru c = new Lru(2);
c.put(1, 1);
c.put(2, 2);
checkEq(1, c.get(1), "hit 1");
c.put(3, 3);
checkEq(-1, c.get(2), "2 evicted");
c.put(4, 4);
checkEq(-1, c.get(1), "1 evicted");
checkEq(3, c.get(3), "3 kept");
checkEq(4, c.get(4), "4 kept");
checkEq(List.of(3, 4), c.order(), "order LRU to MRU");
c.put(3, 33);
checkEq(List.of(4, 3), c.order(), "update moves to MRU");
checkEq(33, c.get(3), "updated value");`, `import java.util.*;

class Lru {
    private static final class Node {
        int key, value; Node prev, next;
        Node(int key, int value) { this.key = key; this.value = value; }
    }
    private final int capacity;
    private final Map<Integer, Node> map = new HashMap<>();
    private final Node head = new Node(0, 0), tail = new Node(0, 0);

    Lru(int capacity) { this.capacity = capacity; head.next = tail; tail.prev = head; }

    private void unlink(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }
    private void addLast(Node n) { n.prev = tail.prev; n.next = tail; tail.prev.next = n; tail.prev = n; }

    int get(int key) {
        Node n = map.get(key);
        if (n == null) return -1;
        unlink(n); addLast(n);
        return n.value;
    }

    void put(int key, int value) {
        Node n = map.get(key);
        if (n != null) { n.value = value; unlink(n); addLast(n); return; }
        n = new Node(key, value);
        map.put(key, n);
        addLast(n);
        if (map.size() > capacity) { Node lru = head.next; unlink(lru); map.remove(lru.key); }
    }

    List<Integer> order() {
        List<Integer> r = new ArrayList<>();
        for (Node n = head.next; n != tail; n = n.next) r.add(n.key);
        return r;
    }
}`],
  ['c', 'Recent-events buffer', 'Write `class RecentEvents` that keeps the last `n` distinct event names in arrival order (FIFO, not LRU): `RecentEvents(int n)`, `void record(String event)` (a repeat moves the event to the newest position), and `java.util.List<String> newestFirst()`.', `class RecentEvents {
    private final java.util.List<String> list = new java.util.ArrayList<>();
    RecentEvents(int n) { }
    void record(String event) { list.add(event); }
    java.util.List<String> newestFirst() { return list; }
}`, `RecentEvents r = new RecentEvents(3);
r.record("login");
r.record("view");
r.record("cart");
checkEq(List.of("cart", "view", "login"), r.newestFirst(), "newest first");
r.record("pay");
checkEq(List.of("pay", "cart", "view"), r.newestFirst(), "oldest dropped");
r.record("view");
checkEq(List.of("view", "pay", "cart"), r.newestFirst(), "repeat moves to newest");
checkEq(3, r.newestFirst().size(), "bounded");`, `import java.util.*;

class RecentEvents {
    private final int n;
    private final LinkedHashMap<String, Boolean> map = new LinkedHashMap<>() {
        @Override protected boolean removeEldestEntry(Map.Entry<String, Boolean> e) { return size() > n; }
    };
    RecentEvents(int n) { this.n = n; }
    void record(String event) { map.remove(event); map.put(event, Boolean.TRUE); }
    List<String> newestFirst() { return new ArrayList<>(map.sequencedKeySet().reversed()); }
}`],
],
'treemap-navigable': [
  ['m', 'Which data structure is `TreeMap` built on?', ['A hash table', 'A skip list', 'A B-tree', 'A red-black tree'], 3, 'TreeMap is a red-black self-balancing binary search tree.'],
  ['m', 'What is the maximum height of a red-black tree with n keys?', ['n', 'log₂ n exactly', 'sqrt(n)', '2·log₂(n + 1)'], 3, 'The red-black rules keep the longest path at most twice the shortest.'],
  ['m', 'What happens to an unbalanced BST when keys arrive in sorted order?', ['It becomes a linked list of height n', 'It stays balanced', 'It throws', 'It becomes a hash table'], 0, 'Each key becomes the right child of the previous one.'],
  ['m', 'Which is NOT a red-black tree rule?', ['The root is black', 'A red node has no red child', 'Every root-to-leaf path has the same number of black nodes', 'Every node has exactly two children with keys'], 3, 'Leaves are null; nodes may have zero, one or two real children.'],
  ['m', 'How does `TreeMap` decide that two keys are the same?', ['equals', 'hashCode', '==', 'compareTo/compare returns 0'], 3, 'Only the ordering is used; equals and hashCode are ignored.'],
  ['m', 'What does `floorKey(k)` return?', ['The greatest key ≤ k', 'The least key ≥ k', 'The greatest key < k', 'The least key > k'], 0, 'floor is ≤; lower is strictly <.'],
  ['m', 'What does `higherKey(k)` return when k is the largest key?', ['null', 'k', 'The first key', 'Throws NoSuchElementException'], 0, 'Navigation methods return null when no key qualifies.'],
  ['m', 'What is the difference between `ceilingKey(k)` and `higherKey(k)`?', ['None', 'higher may return k itself', 'ceiling returns a value, higher a key', 'ceiling may return k itself; higher is strictly greater'], 3, 'ceiling is ≥, higher is >.'],
  ['m', 'What does `headMap(50)` contain?', ['Keys < 50', 'Keys ≤ 50', 'Keys ≥ 50', 'The first 50 entries'], 0, 'headMap(to) excludes to by default.'],
  ['m', 'What does `tailMap(50)` contain?', ['Keys > 50', 'Keys < 50', 'The last 50 entries', 'Keys ≥ 50'], 3, 'tailMap(from) includes from by default.'],
  ['m', 'Which call returns keys in the closed range [10, 50]?', ['subMap(10, true, 50, true)', 'subMap(10, 50)', 'headMap(50).tailMap(10)', 'range(10, 50)'], 0, 'subMap(from, to) is half-open; the four-argument overload sets both ends inclusive.'],
  ['m', 'What does `tiers.headMap(50).put(70, "x")` do?', ['Adds 70 to tiers', 'Adds 70 to the view only', 'Silently ignores it', 'Throws IllegalArgumentException'], 3, 'Range views reject keys outside their range.'],
  ['m', 'What does `events.headMap(cutoff).clear()` do?', ['Nothing; views are copies', 'Removes every key before cutoff from events', 'Clears all of events', 'Throws UnsupportedOperationException'], 1, 'Views are backed by the map, so clearing the view deletes those entries.'],
  ['m', 'What does `firstKey()` do on an empty TreeMap?', ['Returns null', 'Throws NoSuchElementException', 'Returns 0', 'Returns an empty Optional'], 1, 'firstKey/lastKey throw; firstEntry/lastEntry return null.'],
  ['m', 'What happens when you call `setValue` on an entry returned by `floorEntry`?', ['The map is updated', 'UnsupportedOperationException: navigation entries are snapshots', 'Only the entry changes', 'Compile error'], 1, 'Entries from firstEntry, floorEntry, pollFirstEntry etc. are immutable.'],
  ['m', 'What does `TreeMap.put(null, 1)` do with natural ordering?', ['Stores null first', 'Stores null last', 'Throws NullPointerException', 'Ignores the call'], 2, 'compareTo cannot be called on null.'],
  ['m', 'Java 21: what does `treeMap.putFirst(k, v)` do?', ['Inserts at the front', 'Throws UnsupportedOperationException', 'Same as put', 'Moves the smallest key'], 1, 'A sorted map decides positions by its comparator, so putFirst/putLast are unsupported.'],
  ['m', 'Which map offers the NavigableMap API and is safe for concurrent use?', ['TreeMap', 'ConcurrentHashMap', 'ConcurrentSkipListMap', 'Hashtable'], 2, 'ConcurrentSkipListMap is a lock-free sorted map based on a skip list.'],
  ['m', 'In a consistent-hashing ring stored as a TreeMap, what do you do when `ceilingEntry(h)` returns null?', ['Throw', 'Use firstEntry() to wrap around', 'Use lastEntry()', 'Rehash the key'], 1, 'Past the last point, the ring wraps to the first point.'],
  ['m', 'What is the cost of `subMap(a, b).size()`?', ['O(1)', 'O(log n)', 'O(k), where k is the number of keys in the range', 'O(n log n)'], 2, 'A view does not cache its size; it counts the entries in the range.'],
  ['o', `TreeMap<Integer, String> t = new TreeMap<>(Map.of(0, "tiny", 10, "small", 50, "medium"));
System.out.println(t.floorEntry(37).getValue() + " " + t.ceilingKey(37) + " " + t.floorKey(50));`, ['small 50 50', 'medium 50 10', 'small 50 10', 'tiny 10 50'], 0, 'floor(37) = 10 (small), ceiling(37) = 50, floor(50) = 50 itself.'],
  ['o', `TreeMap<Integer, String> t = new TreeMap<>(Map.of(10, "a", 20, "b", 30, "c"));
System.out.println(t.lowerKey(20) + " " + t.higherKey(20) + " " + t.higherKey(30));`, ['20 20 null', '10 30 30', '10 30 null', 'null 30 null'], 2, 'lower and higher are strict; nothing is above 30.'],
  ['o', `TreeMap<Integer, String> t = new TreeMap<>(Map.of(10, "a", 20, "b", 30, "c", 40, "d"));
System.out.println(t.headMap(30).keySet() + " " + t.tailMap(30).keySet() + " " + t.subMap(20, 40).keySet());`, ['[10, 20] [30, 40] [20, 30]', '[10, 20, 30] [40] [20, 30, 40]', '[10, 20] [40] [20, 30]', '[10, 20, 30] [30, 40] [30]'], 0, 'head excludes 30, tail includes 30, subMap is [20, 40).'],
  ['o', `TreeMap<String, Integer> t = new TreeMap<>(Comparator.reverseOrder());
t.put("b", 2);
t.put("c", 3);
t.put("a", 1);
System.out.println(t + " " + t.firstKey());`, ['{a=1, b=2, c=3} a', '{c=3, b=2, a=1} c', '{b=2, c=3, a=1} b', '{c=3, b=2, a=1} a'], 1, 'The comparator reverses the order, so "first" is the largest string.'],
  ['o', `TreeMap<Integer, String> t = new TreeMap<>();
for (int i = 1; i <= 5; i++) t.put(i * 10, "v" + i);
t.headMap(30).clear();
System.out.println(t.keySet());`, ['[10, 20, 30, 40, 50]', '[40, 50]', '[30, 40, 50]', '[10, 20]'], 2, 'Clearing the live view deletes keys 10 and 20 from the base map.'],
  ['o', `TreeMap<Integer, String> t = new TreeMap<>(Map.of(1, "a", 5, "e"));
SortedMap<Integer, String> v = t.headMap(4);
t.put(2, "b");
t.put(7, "g");
System.out.println(v);`, ['{1=a}', '{1=a, 2=b, 7=g}', '{1=a, 2=b}', '{1=a, 5=e}'], 2, 'The view reflects later puts to the base map that fall inside its range.'],
  ['o', `TreeMap<Integer, String> t = new TreeMap<>(Map.of(1, "a", 5, "e"));
try {
    t.headMap(4).put(9, "z");
    System.out.println(t);
} catch (IllegalArgumentException e) {
    System.out.println("IAE");
}`, ['{1=a, 5=e, 9=z}', 'IAE', '{1=a, 9=z}', 'UnsupportedOperationException'], 1, 'Key 9 is outside the view’s range [.., 4).'],
  ['o', `TreeMap<Integer, String> t = new TreeMap<>(Map.of(3, "c", 1, "a", 2, "b"));
System.out.println(t.pollFirstEntry() + " " + t.pollLastEntry() + " " + t);`, ['1=a 3=c {2=b}', '3=c 1=a {2=b}', '1=a 2=b {3=c}', '1=a 3=c {1=a, 2=b, 3=c}'], 0, 'pollFirstEntry and pollLastEntry remove the smallest and largest entries.'],
  ['o', `TreeMap<Integer, String> t = new TreeMap<>(Map.of(1, "a", 2, "b", 3, "c"));
System.out.println(t.descendingMap() + " " + t.descendingKeySet().first());`, ['{1=a, 2=b, 3=c} 1', '{3=c, 2=b, 1=a} 1', '{3=c, 2=b, 1=a} 3', '{3=c, 2=b, 1=a} null'], 2, 'The descending view reverses the order, so its first key is 3.'],
  ['o', `TreeMap<Integer, String> ring = new TreeMap<>(Map.of(100, "A", 400, "B", 700, "C"));
StringBuilder sb = new StringBuilder();
for (int h : new int[] {100, 401, 800}) {
    Map.Entry<Integer, String> e = ring.ceilingEntry(h);
    sb.append((e != null ? e : ring.firstEntry()).getValue());
}
System.out.println(sb);`, ['ABC', 'BCA', 'ACA', 'ACC'], 2, '100 → A (ceiling is inclusive), 401 → C, 800 → none, so wrap to A.'],
  ['o', `TreeMap<String, Integer> t = new TreeMap<>(String.CASE_INSENSITIVE_ORDER);
t.put("Java", 1);
t.put("JAVA", 2);
t.put("java", 3);
System.out.println(t);`, ['{JAVA=2, Java=1, java=3}', '{java=3}', '{Java=1}', '{Java=3}'], 3, 'All three keys compare equal: the first key object stays, and the value is replaced by the last put.'],
  ['o', `TreeMap<Integer, Integer> cal = new TreeMap<>(Map.of(540, 600, 660, 720));
int s = 590, e = 650;
Map.Entry<Integer, Integer> p = cal.floorEntry(s), n = cal.ceilingEntry(s);
boolean ok = (p == null || p.getValue() <= s) && (n == null || n.getKey() >= e);
System.out.println(ok + " " + p.getKey() + " " + n.getKey());`, ['true 540 660', 'false 540 660', 'false 660 540', 'true 660 660'], 1, 'The previous booking 540–600 ends after 590, so the new one overlaps.'],
  ['t', 'Explain how TreeMap keeps its operations O(log n).', 'TreeMap is a red-black tree, a binary search tree whose nodes are coloured red or black under three rules: the root is black, a red node never has a red child, and every path from a node to its null leaves passes through the same number of black nodes. Those rules force the longest root-to-leaf path to be at most twice the shortest, so the height is at most 2·log₂(n + 1).\nWhen an insert or delete breaks a rule, the tree repairs it locally with recolourings and rotations: at most two rotations for an insert and three for a delete, plus O(log n) recolourings up the path. Because the height is logarithmic, get, put, remove, floor, ceiling and the other navigation calls all cost O(log n), even when keys arrive in sorted order, which would turn a plain BST into a linked list.'],
  ['t', 'Describe the NavigableMap navigation methods and give a use case for floorEntry.', 'floorKey(k) returns the greatest key ≤ k, ceilingKey(k) the least key ≥ k, lowerKey(k) the greatest key strictly below k, and higherKey(k) the least key strictly above k. Each has an Entry version returning the key-value pair, and all return null when no key qualifies. firstEntry, lastEntry, pollFirstEntry and pollLastEntry work on the ends, and descendingMap gives a reverse view.\nfloorEntry is the tool for bands keyed by their lower bound: shipping tiers, tax brackets, discount levels or prices valid from a date. Store 0 → tiny, 10 → small, 50 → medium, and floorEntry(37).getValue() returns small in O(log n) with no if-chain. Add a sentinel lower bound or check for null below the smallest key.'],
  ['t', 'What are range views in TreeMap, and what pitfalls do they have?', 'headMap(to) holds keys below to, tailMap(from) keys from from upwards, and subMap(from, to) the half-open range [from, to); NavigableMap overloads take inclusive flags. They are views created in O(1) and backed by the tree: changes to the base map inside the range show up in the view, and changes through the view, including clear(), modify the base map, so headMap(cutoff).clear() deletes old entries.\nPitfalls: putting a key outside the view’s range throws IllegalArgumentException; size() on a view counts its entries, O(k) per call; iterating a view while the base map is modified throws ConcurrentModificationException; and the half-open defaults cause off-by-one errors. Copy with new TreeMap<>(view) when you need an independent map.'],
  ['t', 'How would you detect overlapping bookings efficiently in Java?', 'Keep existing bookings in a TreeMap from start time to end time, with end-exclusive intervals so back-to-back bookings do not clash. A new interval [s, e) can only overlap its neighbours: the booking with the greatest start ≤ s (floorEntry(s)) overlaps if its end is greater than s, and the booking with the least start ≥ s (ceilingEntry(s)) overlaps if its start is less than e.\nIf neither neighbour overlaps, insert put(s, e). Each booking costs two O(log n) lookups and one O(log n) insert, instead of comparing against every existing booking. The same neighbour idea extends to finding the next free slot with higherEntry, merging intervals, and counting concurrent meetings with a sweep over a sorted map of +1 and −1 events.'],
  ['t', 'How would you implement a consistent-hashing ring in Java?', 'Use a TreeMap<Integer, String> from ring position to server name, putting several virtual points per server (for example the hash of "B#0" to "B#99") to even out the load. To place a key, compute its hash h and call ceilingEntry(h): the first point clockwise. If it returns null, the key hashed past the last point, so wrap around with firstEntry().\nAdding a server inserts its points, and only keys between each new point and its predecessor move to it, roughly 1/n of all keys, unlike hash % n where almost every key moves. Removing a server deletes its points and its keys fall to the next point. A ConcurrentSkipListMap gives the same API for lookups concurrent with membership changes.'],
  ['t', 'When would you choose TreeMap over HashMap, and when not?', 'Choose TreeMap when you need keys in sorted order, nearest-key queries such as floor and ceiling, range queries, or the smallest and largest keys with cheap removal. It is also useful when keys have a natural order but poor or expensive hash codes. Its operations are O(log n), about 20 comparisons for a million keys, with larger nodes and worse cache locality than a hash table.\nChoose HashMap when you only look up exact keys: it is O(1) on average and lighter. If you only need sorted output occasionally, keep a HashMap and copy into a TreeMap when printing. For data built once and queried often, a sorted array with Arrays.binarySearch is smaller still; for enum keys use EnumMap; for concurrent sorted access use ConcurrentSkipListMap.'],
  ['t', 'Why does a TreeMap built with a case-insensitive comparator behave unexpectedly?', 'A TreeMap uses its comparator, not equals, to decide whether a key is already present. With String.CASE_INSENSITIVE_ORDER, "Java", "JAVA" and "java" compare as 0, so they are the same key: the first key object inserted is kept, and later puts only replace the value. get("JAVA") finds the entry stored under "Java".\nThis can be exactly what you want, for example HTTP header names or case-insensitive lookups, but it means the map is not consistent with equals: it can be unequal to a HashMap with the same entries, and code expecting distinct keys loses data. The same applies to any comparator that ignores fields, such as comparing users by age. Add tie-breakers with thenComparing when distinct keys must stay distinct.'],
  ['t', 'What is a skip list, and why does ConcurrentSkipListMap use one instead of a red-black tree?', 'A skip list is a sorted linked list with extra levels of express links: each node is promoted to the next level with probability 1/2 (Java uses 1/4), so a search starts on the sparsest top level, moves right while the next key is smaller, then drops down a level. Searches, inserts and deletes take O(log n) expected time.\nIts advantage for concurrency is locality of change: inserting or removing a node touches only a few neighbouring links, which can be updated with compare-and-swap operations, while a red-black tree may rotate and recolour nodes up to the root, which is hard to do without locking. So ConcurrentSkipListMap offers lock-free sorted reads and writes, weakly consistent iterators, and the full NavigableMap API.'],
  ['t', 'How did Java 21’s SequencedMap change TreeMap and TreeSet?', 'SortedMap and SortedSet now extend SequencedMap and SequencedSet. TreeMap therefore offers reversed(), a live reverse-ordered view equivalent to descendingMap(), along with sequencedKeySet, sequencedValues and sequencedEntrySet; firstEntry, lastEntry and the poll methods already existed through NavigableMap. TreeSet gains getFirst, getLast, removeFirst, removeLast and reversed.\nThe methods that place an element at a chosen end, putFirst and putLast on TreeMap and addFirst and addLast on TreeSet, throw UnsupportedOperationException, because in a sorted collection the comparator alone decides positions. Code written against the SequencedMap interface must be prepared for that.'],
  ['t', 'How can a sorted array with binary search replace a TreeMap, and what are the trade-offs?', 'If the keys are fixed after construction, store them in a sorted array (and values in a parallel array). Arrays.binarySearch returns the index of a key, or -(insertionPoint) - 1 when absent; from the insertion point you get the ceiling (insertionPoint) and the floor (insertionPoint - 1) in O(log n). Ranges are index intervals found with two searches.\nThe array uses far less memory than tree nodes, has excellent cache locality and no object overhead, so lookups are usually faster than TreeMap in practice. The trade-off is updates: inserting or deleting shifts elements, O(n) per change. So use it for static or rarely changing data such as price bands or routing tables, and TreeMap when keys change often.'],
  ['c', 'Shipping tiers', 'Write `class Tiers` with a constructor `Tiers(java.util.Map<Integer, String> lowerBounds)` and `String tierFor(int kg)` that returns the name of the band whose lower bound is the greatest bound ≤ kg, or `"invalid"` if kg is below every bound. Also write `java.util.List<String> tiersBetween(int fromKg, int toKg)` listing the names of bands whose lower bound lies in [fromKg, toKg], in ascending order.', `class Tiers {
    private final java.util.Map<Integer, String> m;
    Tiers(java.util.Map<Integer, String> lowerBounds) { m = new java.util.HashMap<>(lowerBounds); }
    String tierFor(int kg) { return m.getOrDefault(kg, "invalid"); }
    java.util.List<String> tiersBetween(int fromKg, int toKg) { return new java.util.ArrayList<>(m.values()); }
}`, `Tiers t = new Tiers(Map.of(0, "tiny", 10, "small", 50, "medium", 200, "large"));
checkEq("tiny", t.tierFor(9), "9 kg");
checkEq("small", t.tierFor(10), "boundary is inclusive");
checkEq("small", t.tierFor(37), "37 kg");
checkEq("large", t.tierFor(5000), "above the top bound");
checkEq("invalid", t.tierFor(-1), "below every bound");
checkEq(List.of("small", "medium"), t.tiersBetween(10, 50), "closed range");
checkEq(List.of(), t.tiersBetween(60, 100), "no bound in range");`, `import java.util.*;

class Tiers {
    private final TreeMap<Integer, String> m;
    Tiers(Map<Integer, String> lowerBounds) { m = new TreeMap<>(lowerBounds); }
    String tierFor(int kg) {
        Map.Entry<Integer, String> e = m.floorEntry(kg);
        return e == null ? "invalid" : e.getValue();
    }
    List<String> tiersBetween(int fromKg, int toKg) {
        return new ArrayList<>(m.subMap(fromKg, true, toKg, true).values());
    }
}`],
  ['c', 'Meeting calendar', 'Write `class Bookings` with `boolean book(int start, int end)` that records the half-open interval [start, end) and returns true if it does not overlap any existing booking, or returns false and records nothing if it does. Also write `int count()`.', `class Bookings {
    private final java.util.List<int[]> list = new java.util.ArrayList<>();
    boolean book(int start, int end) { list.add(new int[] {start, end}); return true; }
    int count() { return list.size(); }
}`, `Bookings c = new Bookings();
check(c.book(10, 20), "first booking");
check(!c.book(15, 25), "overlaps the end of 10-20");
check(c.book(20, 30), "back-to-back is fine");
check(!c.book(5, 11), "overlaps the start of 10-20");
check(c.book(0, 10), "fits before");
check(!c.book(0, 100), "covers everything");
check(!c.book(12, 13), "inside an existing booking");
checkEq(3, c.count(), "three bookings");`, `import java.util.*;

class Bookings {
    private final TreeMap<Integer, Integer> cal = new TreeMap<>();
    boolean book(int start, int end) {
        Map.Entry<Integer, Integer> prev = cal.floorEntry(start), next = cal.ceilingEntry(start);
        if (prev != null && prev.getValue() > start) return false;
        if (next != null && next.getKey() < end) return false;
        cal.put(start, end);
        return true;
    }
    int count() { return cal.size(); }
}`],
  ['c', 'Consistent-hash ring', 'Write `class Ring` with `void addNode(String name, int... points)` placing the node at the given ring positions, `void removeNode(String name)`, and `String nodeFor(int hash)` returning the node at the first position ≥ hash, wrapping to the smallest position; return null when the ring is empty.', `class Ring {
    private final java.util.Map<Integer, String> m = new java.util.HashMap<>();
    void addNode(String name, int... points) { for (int p : points) m.put(p, name); }
    void removeNode(String name) { }
    String nodeFor(int hash) { return m.get(hash); }
}`, `Ring r = new Ring();
checkEq(null, r.nodeFor(5), "empty ring");
r.addNode("A", 100, 600);
r.addNode("B", 300);
checkEq("A", r.nodeFor(50), "before the first point");
checkEq("B", r.nodeFor(101), "next point clockwise");
checkEq("B", r.nodeFor(300), "exact point");
checkEq("A", r.nodeFor(700), "wraps around");
r.removeNode("B");
checkEq("A", r.nodeFor(200), "B gone, falls to A at 600");
r.removeNode("A");
checkEq(null, r.nodeFor(1), "empty again");`, `import java.util.*;

class Ring {
    private final TreeMap<Integer, String> ring = new TreeMap<>();
    void addNode(String name, int... points) { for (int p : points) ring.put(p, name); }
    void removeNode(String name) { ring.values().removeIf(name::equals); }
    String nodeFor(int hash) {
        if (ring.isEmpty()) return null;
        Map.Entry<Integer, String> e = ring.ceilingEntry(hash);
        return (e != null ? e : ring.firstEntry()).getValue();
    }
}`],
],
'special-maps': [
  ['m', 'What does `map.getOrDefault(k, d)` return when k is mapped to null in a HashMap?', ['d', 'Throws NullPointerException', 'Removes k', 'null'], 3, 'The default is returned only when the map contains no mapping for k.'],
  ['m', 'What does `putIfAbsent(k, v)` do when k is mapped to null?', ['Nothing', 'Throws', 'Removes k', 'Stores v (null counts as absent)'], 3, 'putIfAbsent treats a null value as absent and returns null.'],
  ['m', 'Why prefer `computeIfAbsent(k, x -> new ArrayList<>())` over `putIfAbsent(k, new ArrayList<>())`?', ['It is shorter', 'putIfAbsent does not compile', 'putIfAbsent allocates a new list on every call, even when k exists', 'computeIfAbsent sorts the list'], 2, 'The supplier in computeIfAbsent runs only when the key is absent.'],
  ['m', 'What does `computeIfAbsent` return?', ['void', 'A boolean', 'The previous value always', 'The current (existing or newly computed) value'], 3, 'Returning the value is what allows chaining .add(x) for multimaps.'],
  ['m', 'What happens when the mapping function of `computeIfAbsent` returns null?', ['null is stored', 'NullPointerException', 'Nothing is stored and null is returned', 'The key is removed from other maps'], 2, 'A null result means “no value”; the map is unchanged.'],
  ['m', 'What does `counts.merge(w, 1, Integer::sum)` do when w is present with value 4?', ['Stores 1', 'Stores 4', 'Throws', 'Stores 5'], 3, 'merge combines the old value and the given one with the function.'],
  ['m', 'What happens if the remapping function of `merge` returns null?', ['The entry is removed', 'null is stored', 'The old value is kept', 'NullPointerException'], 0, 'merge, compute and computeIfPresent delete the mapping on a null result.'],
  ['m', 'When is the function of `computeIfPresent` called?', ['Always', 'Only when the key is absent', 'Only when the key has a non-null value', 'Never on HashMap'], 2, 'It updates existing entries only.'],
  ['m', 'Which is the safe way to delete entries with value 0 while iterating?', ['for (k : map.keySet()) if (map.get(k) == 0) map.remove(k);', 'map.forEach((k, v) -> map.remove(k));', 'map.clear() then re-add', 'map.values().removeIf(v -> v == 0);'], 3, 'removeIf on a view removes through the iterator without CME.'],
  ['m', 'What does `map.replace(k, expected, next)` do?', ['Sets next only if k is currently mapped to expected', 'Always sets next', 'Removes k', 'Adds k if absent'], 0, 'It is a compare-and-set, atomic on ConcurrentHashMap.'],
  ['m', 'What does `HashMap.computeIfAbsent` do (Java 9+) if its function modifies the same map?', ['Works fine', 'Deadlocks', 'Throws ConcurrentModificationException', 'Silently drops the inner write'], 2, 'HashMap checks modCount after the function and throws CME.'],
  ['m', 'How many key-value pairs can `Map.of` take directly?', ['3', 'Unlimited', '255', '10'], 3, 'Map.of has overloads for up to 10 pairs; use Map.ofEntries beyond that.'],
  ['m', 'What does `Map.of("a", 1, "a", 2)` do?', ['Returns {a=2}', 'Returns {a=1}', 'Throws IllegalArgumentException', 'Throws NullPointerException'], 2, 'Duplicate keys in Map.of are rejected.'],
  ['m', 'How does `EnumMap` store its values?', ['In an array indexed by the key’s ordinal()', 'In a hash table', 'In a red-black tree', 'In a linked list'], 0, 'No hashing: one array slot per enum constant.'],
  ['m', 'In what order does an `EnumMap` iterate?', ['Insertion order', 'Alphabetical', 'Enum declaration order', 'Random'], 2, 'Iteration follows ordinal order, which is declaration order.'],
  ['m', 'How does `IdentityHashMap` compare keys?', ['equals', 'compareTo', '== and System.identityHashCode', 'toString'], 2, 'It deliberately ignores equals and hashCode.'],
  ['m', 'Which is a good use of `IdentityHashMap`?', ['Counting words', 'Caching database rows by id', 'Configuration', 'Tracking visited objects in a graph traversal or deep copy'], 3, 'It tracks object instances, even if two of them are equal.'],
  ['m', 'When does a `WeakHashMap` entry disappear?', ['After its key is no longer strongly reachable and the GC clears it', 'After a fixed time', 'When the map is full', 'Never'], 0, 'Keys are held weakly; stale entries are purged on later map operations.'],
  ['m', 'Why can `map.put(user, new Profile(user))` leak in a WeakHashMap?', ['Profile is too big', 'WeakHashMap never removes anything', 'The strongly held value references its key, so the key stays reachable', 'put copies the key'], 2, 'Values are strong references; a value pointing at its key pins it.'],
  ['m', 'What class does `java.util.Properties` extend?', ['HashMap<String, String>', 'TreeMap', 'AbstractMap only', 'Hashtable<Object, Object>'], 3, 'Properties is a Java 1.0 Hashtable subclass, hence synchronized and unordered.'],
  ['o', `Map<String, Integer> m = new TreeMap<>();
for (String w : "a b a c b a".split(" ")) m.merge(w, 1, Integer::sum);
System.out.println(m);`, ['{a=3, b=2, c=1}', '{a=1, b=1, c=1}', '{c=1, b=2, a=3}', '{a=6}'], 0, 'merge stores 1 for a new word and adds 1 for each repeat.'],
  ['o', `Map<Integer, List<String>> m = new TreeMap<>();
for (String w : List.of("hi", "yo", "hey", "a")) m.computeIfAbsent(w.length(), k -> new ArrayList<>()).add(w);
System.out.println(m);`, ['{2=[hi], 3=[hey], 1=[a]}', '{1=[a], 2=[hi, yo], 3=[hey]}', '{1=[a], 2=[yo], 3=[hey]}', '{2=[hi, yo], 3=[hey], 1=[a]}'], 1, 'Each length gets one list; TreeMap prints keys in order.'],
  ['o', `Map<String, Integer> m = new HashMap<>();
m.put("a", null);
System.out.println(m.getOrDefault("a", 7) + " " + m.getOrDefault("b", 7));`, ['7 7', 'null 7', 'null null', '7 null'], 1, 'a is present (mapped to null), so getOrDefault returns null for it.'],
  ['o', `Map<String, Integer> m = new HashMap<>();
m.put("a", null);
System.out.println(m.putIfAbsent("a", 1) + " " + m.putIfAbsent("a", 2) + " " + m.get("a"));`, ['null 1 1', 'null null 2', '1 1 1', 'null 1 2'], 0, 'The null value counts as absent, so 1 is stored; the second call returns the existing 1.'],
  ['o', `Map<String, Integer> m = new TreeMap<>(Map.of("pen", 2, "ink", 1));
m.computeIfPresent("ink", (k, n) -> n > 1 ? n - 1 : null);
m.computeIfPresent("pen", (k, n) -> n > 1 ? n - 1 : null);
m.computeIfPresent("cap", (k, n) -> 99);
System.out.println(m);`, ['{ink=0, pen=1}', '{pen=1}', '{cap=99, pen=1}', '{ink=null, pen=1}'], 1, 'ink reaches null and is removed; cap is absent, so its function never runs.'],
  ['o', `Map<String, Integer> m = new TreeMap<>(Map.of("a", 1));
System.out.println(m.merge("a", 5, (x, y) -> null) + " " + m.merge("b", 5, (x, y) -> null) + " " + m);`, ['null 5 {b=5}', '6 5 {a=6, b=5}', 'null null {}', 'null 5 {a=1, b=5}'], 0, 'For a the function returns null, removing it; b is absent, so 5 is stored without calling the function.'],
  ['o', `Map<String, Integer> m = new TreeMap<>(Map.of("a", 1, "b", 2));
m.replaceAll((k, v) -> v * 10);
System.out.println(m.replace("a", 1, 99) + " " + m.replace("b", 20, 99) + " " + m);`, ['true true {a=99, b=99}', 'false true {a=10, b=99}', 'false false {a=10, b=20}', 'true false {a=99, b=20}'], 1, 'After replaceAll a is 10, so replace(a, 1, …) fails; b is 20, so it succeeds.'],
  ['o', `import java.util.*;

enum Size { S, M, L, XL }

public class Main {
    public static void main(String[] args) {
        Map<Size, Integer> m = new EnumMap<>(Size.class);
        m.put(Size.XL, 1);
        m.put(Size.S, 4);
        m.put(Size.M, 2);
        System.out.println(m);
    }
}`, ['{XL=1, S=4, M=2}', '{S=4, M=2, XL=1}', '{M=2, S=4, XL=1}', '{S=4, M=2, L=null, XL=1}'], 1, 'EnumMap iterates in declaration order and only shows present keys.'],
  ['o', `String a = new String("k"), b = new String("k");
Map<String, Integer> h = new HashMap<>();
Map<String, Integer> id = new IdentityHashMap<>();
h.put(a, 1); h.put(b, 2);
id.put(a, 1); id.put(b, 2);
System.out.println(h.size() + " " + id.size() + " " + id.get("k"));`, ['1 2 null', '2 2 1', '1 1 2', '1 2 2'], 0, 'HashMap sees equal keys; IdentityHashMap sees two objects, and the literal "k" is a third object.'],
  ['o', `try {
    Map<String, Integer> m = Map.of("a", 1);
    m.merge("a", 1, Integer::sum);
    System.out.println(m);
} catch (UnsupportedOperationException e) {
    System.out.println("UOE");
}`, ['{a=2}', 'UOE', '{a=1}', 'IllegalArgumentException'], 1, 'Map.of maps are unmodifiable; merge is a mutator.'],
  ['o', `import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        Properties p = new Properties();
        p.load(new StringReader("a=1\\n# b=2\\nc: 3\\n"));
        System.out.println(p.getProperty("a") + " " + p.getProperty("b") + " " + p.getProperty("c") + " " + p.getProperty("d", "4"));
    }
}`, ['1 2 3 4', '1 null 3 4', '1 null null 4', '1 null 3 null'], 1, '# starts a comment line, : is a valid separator, and the default applies to a missing key.'],
  ['o', `Map<String, Integer> m = new TreeMap<>(Map.of("x", 0, "y", 3, "z", 0));
m.values().removeIf(v -> v == 0);
m.forEach((k, v) -> System.out.print(k + v + " "));
System.out.println(m.size());`, ['x0 y3 z0 3', 'y3 1', 'y3 3', '1'], 1, 'removeIf on the values view deletes those entries from the map.'],
  ['t', 'Explain merge, compute, computeIfAbsent and computeIfPresent and when to use each.', 'computeIfAbsent(k, f) returns the existing value or, if the key is absent or null, computes f(k), stores it unless null, and returns it: ideal for multimaps (computeIfAbsent(k, x -> new ArrayList<>()).add(v)) and lazy caches. computeIfPresent(k, f) updates an existing non-null value with f(k, old), removing the entry if f returns null: good for decrement-and-delete or refresh-or-expire.\ncompute(k, f) always calls f(k, old) with old possibly null and stores the result, deleting on null: the general form. merge(k, v, f) stores v if absent, otherwise f(old, v), deleting on null: the natural choice for counting (Integer::sum), summing and concatenating. All are single lookups, and on ConcurrentHashMap they are atomic.'],
  ['t', 'How do the Java 8 Map methods treat null values, and why does it matter?', 'getOrDefault returns the default only when there is no mapping, so a key explicitly mapped to null returns null. putIfAbsent, computeIfAbsent and merge treat a key mapped to null as absent and replace it. compute, computeIfPresent and merge remove the mapping when the function returns null, and computeIfAbsent stores nothing when its function returns null; merge rejects a null value argument.\nThis matters because null values make get ambiguous and interact badly with these methods: a map whose values may legitimately be null behaves inconsistently between getOrDefault and putIfAbsent. ConcurrentHashMap forbids null keys and values precisely to avoid such ambiguity. The usual advice is to not store null values; use Optional, a sentinel, or remove the key.'],
  ['t', 'Why must a computeIfAbsent mapping function not modify the same map?', 'computeIfAbsent finds the bucket, runs the function, then inserts the result into that bucket. If the function itself inserts into the same map, as in a recursive memoised Fibonacci, the inner insert can change the bucket or trigger a resize while the outer call holds stale references, corrupting the table. Since Java 9 HashMap detects the modCount change and throws ConcurrentModificationException.\nConcurrentHashMap holds a lock on the bin while the function runs; a recursive update to the same bin throws IllegalStateException("Recursive update"), and on Java 8 it could livelock or deadlock. The fix is to compute outside the map call: read with get, compute the value (recursively if needed), then put. Keep mapping functions short and free of side effects.'],
  ['t', 'What are the rules of Map.of, Map.ofEntries, Map.entry and Map.copyOf?', 'Map.of(k1, v1, …) accepts up to ten key-value pairs and returns an unmodifiable map; Map.ofEntries(Map.entry(k, v), …) accepts any number of entries. Both throw NullPointerException for null keys or values and IllegalArgumentException for duplicate keys, and mutators throw UnsupportedOperationException. Map.entry returns an immutable entry. Map.copyOf (Java 10) returns an unmodifiable copy and may return its argument if it is already unmodifiable.\nTheir iteration order is unspecified and randomised per JVM run, so never rely on it in output; wrap in a TreeMap or use LinkedHashMap. Unlike Collections.unmodifiableMap, which is a view that reflects later changes to the backing map, these are independent and truly immutable (though their values may themselves be mutable objects).'],
  ['t', 'How is EnumMap implemented and why is it faster than HashMap for enum keys?', 'EnumMap keeps the key type’s Class and an Object array with one slot per enum constant. put(k, v) stores v at index k.ordinal(), get reads that slot, and an internal sentinel distinguishes a stored null value from an empty slot. Iteration walks the array, so keys come out in declaration order. Null keys are rejected.\nThere is no hashCode call, no spreading, no collision chain and no Node allocation per entry, so operations are a bounds-free array access and the memory is one small array. It is also more readable as a domain table, such as EnumMap<Status, Long> counts or a state machine EnumMap<State, EnumMap<Event, State>>. Its sibling EnumSet does the same for sets with bits.'],
  ['t', 'What is IdentityHashMap, how is it implemented, and when would you use it?', 'IdentityHashMap is a Map that compares keys with == and hashes them with System.identityHashCode, intentionally violating the general Map contract based on equals. Internally it is a single flat array with keys at even indexes and values at the following odd indexes, resolving collisions by linear probing rather than chaining, so it allocates no node objects.\nUse it when object identity is what matters: tracking visited nodes in graph algorithms or object-graph walkers, mapping originals to copies during deep copy or serialization (two equal objects must still map to two copies), detecting cycles, and attaching metadata to particular instances in frameworks and debuggers. Collections.newSetFromMap(new IdentityHashMap<>()) gives an identity set.'],
  ['t', 'How does WeakHashMap work and what are its pitfalls?', 'WeakHashMap stores each key inside an entry that extends WeakReference and registers it with a ReferenceQueue. When no strong reference to the key remains, the garbage collector clears the reference and enqueues the entry; the next call to get, put, size or other methods drains the queue and removes those stale entries. Keys use equals and hashCode like HashMap.\nPitfalls: values are held strongly, so a value that references its key keeps the entry alive forever; keys that are always reachable (string literals, small cached Integers, enum constants) are never removed; removal timing depends on the GC, so size and iteration are non-deterministic; it is not thread-safe. It attaches data to objects whose lifetime you do not control; for caches use Caffeine with weakKeys or softValues and a size bound.'],
  ['t', 'Describe java.util.Properties and its limitations.', 'Properties stores string key-value pairs and reads and writes the .properties text format: load parses lines of key=value or key: value with # or ! comments and backslash continuations, getProperty(key, default) returns a String, setProperty stores one, and store writes the file. It supports a defaults Properties chain. System.getProperties holds JVM properties such as those passed with -D.\nIts limitations come from extending Hashtable<Object, Object>: you can put non-String values that getProperty ignores, every method is synchronized, iteration order is unspecified, and load(InputStream) uses ISO-8859-1 so non-ASCII characters need \\u escapes unless you load from a UTF-8 Reader. It remains common because Spring Boot, logging frameworks and resource bundles use the format.'],
  ['t', 'How would you build a multimap and a frequency table with the Map API?', 'A multimap maps each key to a collection: Map<K, List<V>> m = new HashMap<>(); m.computeIfAbsent(key, k -> new ArrayList<>()).add(value);. computeIfAbsent creates the list only for a new key and returns the existing or new list, so the add chains in one line; use a Set or TreeSet value for unique or sorted values, or a TreeMap outer map for sorted keys.\nA frequency table uses merge: for (String w : words) counts.merge(w, 1, Integer::sum);. To decrement and delete at zero, use counts.computeIfPresent(w, (k, n) -> n > 1 ? n - 1 : null). With streams the same results come from Collectors.groupingBy(f) and groupingBy(f, counting()), and on ConcurrentHashMap merge makes concurrent counting atomic.'],
  ['t', 'Which map would you choose for enum keys, identity semantics, GC-bound keys, constants and concurrency, and why?', 'For enum keys choose EnumMap: an array indexed by ordinal, compact and fast with declaration-order iteration. When keys must be compared by reference rather than equals, as in visited sets or deep copies, choose IdentityHashMap. When entries should disappear once their key object is otherwise unreachable, choose WeakHashMap, or Caffeine with weakKeys for a real cache.\nFor constant lookup tables choose Map.of or Map.ofEntries, which are immutable, compact and reject nulls and duplicates. For maps shared and updated by several threads choose ConcurrentHashMap and use merge, compute and putIfAbsent for atomic read-modify-write; use ConcurrentSkipListMap when the shared map must also be sorted. Everything else defaults to HashMap.'],
  ['c', 'Inventory with one-call updates', 'Write `class Inventory` with `void add(String sku, int qty)` (adds to the current count), `boolean take(String sku)` (decrements by one, removes the sku at zero, returns false if absent), `int count(String sku)` (0 if absent) and `java.util.Map<String, Integer> snapshot()` (sorted by sku). Use `merge`, `computeIfPresent` and `getOrDefault`.', `class Inventory {
    private final java.util.Map<String, Integer> m = new java.util.HashMap<>();
    void add(String sku, int qty) { m.put(sku, qty); }
    boolean take(String sku) { return m.remove(sku) != null; }
    int count(String sku) { return m.get(sku); }
    java.util.Map<String, Integer> snapshot() { return m; }
}`, `Inventory inv = new Inventory();
inv.add("pen", 2);
inv.add("pen", 1);
inv.add("ink", 1);
checkEq(3, inv.count("pen"), "adds accumulate");
check(inv.take("ink"), "take ink");
checkEq(0, inv.count("ink"), "ink gone");
check(!inv.take("ink"), "cannot take absent");
check(inv.take("pen"), "take pen");
checkEq(2, inv.count("pen"), "pen decremented");
inv.add("cap", 5);
checkEq("{cap=5, pen=2}", inv.snapshot().toString(), "sorted snapshot");`, `import java.util.*;

class Inventory {
    private final Map<String, Integer> m = new HashMap<>();
    void add(String sku, int qty) { m.merge(sku, qty, Integer::sum); }
    boolean take(String sku) {
        if (!m.containsKey(sku)) return false;
        m.computeIfPresent(sku, (k, n) -> n > 1 ? n - 1 : null);
        return true;
    }
    int count(String sku) { return m.getOrDefault(sku, 0); }
    Map<String, Integer> snapshot() { return new TreeMap<>(m); }
}`],
  ['c', 'Index words by first letter', 'Write `class WordIndex` with `static java.util.Map<Character, java.util.List<String>> index(java.util.List<String> words)` returning a map sorted by letter whose lists keep the input order, using `computeIfAbsent`. Ignore empty strings and lower-case the key letter.', `class WordIndex {
    static java.util.Map<Character, java.util.List<String>> index(java.util.List<String> words) {
        java.util.Map<Character, java.util.List<String>> m = new java.util.HashMap<>();
        for (String w : words) m.put(w.charAt(0), new java.util.ArrayList<>(java.util.List.of(w)));
        return m;
    }
}`, `Map<Character, List<String>> m = WordIndex.index(List.of("banana", "Apple", "avocado", "", "blueberry", "cherry"));
checkEq("{a=[Apple, avocado], b=[banana, blueberry], c=[cherry]}", m.toString(), "grouped and sorted");
checkEq("{}", WordIndex.index(List.of()).toString(), "empty input");
checkEq("{x=[x]}", WordIndex.index(List.of("", "x")).toString(), "empty strings ignored");`, `import java.util.*;

class WordIndex {
    static Map<Character, List<String>> index(List<String> words) {
        Map<Character, List<String>> m = new TreeMap<>();
        for (String w : words) {
            if (w.isEmpty()) continue;
            m.computeIfAbsent(Character.toLowerCase(w.charAt(0)), k -> new ArrayList<>()).add(w);
        }
        return m;
    }
}`],
  ['c', 'Hours per weekday', 'Write `enum Weekday { MON, TUE, WED, THU, FRI }` and `class Timesheet` with `void log(Weekday d, int hours)` (accumulates), `int total()` and `java.util.Map<Weekday, Integer> byDay()` returning an `EnumMap` in weekday order containing only logged days.', `enum Weekday { MON, TUE, WED, THU, FRI }

class Timesheet {
    private final java.util.Map<Weekday, Integer> m = new java.util.HashMap<>();
    void log(Weekday d, int hours) { m.put(d, hours); }
    int total() { return 0; }
    java.util.Map<Weekday, Integer> byDay() { return m; }
}`, `Timesheet t = new Timesheet();
t.log(Weekday.FRI, 4);
t.log(Weekday.MON, 8);
t.log(Weekday.FRI, 3);
checkEq(15, t.total(), "total");
checkEq("{MON=8, FRI=7}", t.byDay().toString(), "weekday order, accumulated");
check(t.byDay() instanceof EnumMap, "is an EnumMap");`, `import java.util.*;

enum Weekday { MON, TUE, WED, THU, FRI }

class Timesheet {
    private final EnumMap<Weekday, Integer> m = new EnumMap<>(Weekday.class);
    void log(Weekday d, int hours) { m.merge(d, hours, Integer::sum); }
    int total() {
        int sum = 0;
        for (int h : m.values()) sum += h;
        return sum;
    }
    Map<Weekday, Integer> byDay() { return m; }
}`],
],
'queues-deques': [
  ['m', 'Which `Queue` method returns null instead of throwing when the queue is empty?', ['remove()', 'element()', 'poll()', 'pop()'], 2, 'poll and peek return null; remove and element throw NoSuchElementException.'],
  ['m', 'What does `offer(e)` return when a bounded queue is full?', ['false', 'It throws IllegalStateException', 'It blocks', 'null'], 0, 'offer reports failure with false; add throws IllegalStateException.'],
  ['m', 'Why do ArrayDeque and PriorityQueue reject null elements?', ['To save memory', 'Because of generics', 'They accept null', 'Because null is the “empty” return value of poll and peek'], 3, 'Allowing null would make poll’s null result ambiguous.'],
  ['m', 'Which `Deque` method does `push(e)` correspond to?', ['addLast', 'offerLast', 'addFirst', 'add'], 2, 'Stack operations work at the head: push = addFirst, pop = removeFirst.'],
  ['m', 'Used as a FIFO queue, where does a Deque add and remove?', ['Adds at the head, removes at the head', 'Adds at the tail, removes at the tail', 'Adds at the head, removes at the tail', 'Adds at the tail, removes at the head'], 3, 'offer = offerLast, poll = pollFirst.'],
  ['m', 'What data structure is inside `ArrayDeque`?', ['A doubly linked list', 'A binary heap', 'A skip list', 'A circular array with head and tail indexes'], 3, 'Head and tail wrap around the array, so neither end needs shifting.'],
  ['m', 'Why is `ArrayDeque` preferred over `Stack`?', ['Stack is synchronized, extends Vector and exposes index operations that break LIFO', 'Stack cannot hold objects', 'ArrayDeque is thread-safe', 'Stack is O(n) per push'], 0, 'The Stack Javadoc itself recommends Deque implementations.'],
  ['m', 'Why is `ArrayDeque` usually faster than `LinkedList` as a queue?', ['It is synchronized', 'It sorts elements', 'LinkedList is O(n) at the ends', 'It stores references in one array instead of allocating a node per element'], 3, 'No node allocation and contiguous memory make it cache-friendly.'],
  ['m', 'Which data structure makes BFS find shortest paths in an unweighted graph?', ['A stack', 'A priority queue by name', 'A TreeSet', 'A FIFO queue'], 3, 'FIFO order processes nodes level by level, by distance.'],
  ['m', 'What is `PriorityQueue` implemented with?', ['A red-black tree', 'A sorted linked list', 'A binary heap in an array', 'A hash table'], 2, 'An array-based binary min-heap by natural order or comparator.'],
  ['m', 'In an array-based binary heap, what is the parent index of i?', ['i - 1', '2i + 1', 'i / 3', '(i - 1) / 2'], 3, 'Children of i are 2i+1 and 2i+2, so the parent is (i - 1) / 2.'],
  ['m', 'What is the cost of `PriorityQueue.poll()`?', ['O(1)', 'O(n)', 'O(n log n)', 'O(log n)'], 3, 'Move the last element to the root and sift down: at most log n swaps.'],
  ['m', 'What is the cost of `PriorityQueue.contains(o)` or `remove(o)`?', ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], 2, 'A heap is not a search tree; finding an arbitrary element is a linear scan.'],
  ['m', 'How long does `new PriorityQueue<>(collectionOfN)` take to build the heap?', ['O(n log n)', 'O(n²)', 'O(n)', 'O(log n)'], 2, 'Bottom-up heapify sifts down from the middle in linear total time.'],
  ['m', 'How do you create a max-heap of Integers?', ['new PriorityQueue<>(true)', 'new MaxPriorityQueue<>()', 'PriorityQueue.max()', 'new PriorityQueue<>(Comparator.reverseOrder())'], 3, 'Reversing the comparator puts the largest element at the root.'],
  ['m', 'In what order do equal-priority elements leave a PriorityQueue?', ['Insertion order (FIFO)', 'Reverse insertion order', 'No guaranteed order', 'Sorted by hashCode'], 2, 'Heaps are not stable; add a sequence number to the comparator for FIFO ties.'],
  ['m', 'You need the 10 largest values from a stream of 10 million. Which approach is best?', ['Sort everything', 'A min-heap capped at 10 elements', 'A max-heap of all elements', 'A LinkedList'], 1, 'O(n log k) time and O(k) memory; the root is the 10th largest.'],
  ['m', 'What happens if you change an element’s priority field while it is inside a PriorityQueue?', ['The queue re-sorts automatically', 'The heap property may break and poll can return the wrong element', 'It throws ConcurrentModificationException', 'Nothing; priorities are copied'], 1, 'Remove, update and re-offer instead, or use lazy deletion.'],
  ['m', 'What does `BitSet.cardinality()` return?', ['The highest set bit', 'The number of set bits', 'The allocated size in bits', 'The number of words'], 1, 'cardinality counts the bits that are set; length is highest set bit + 1.'],
  ['m', 'Which queue lets a producer thread block until there is space?', ['ArrayDeque', 'PriorityQueue', 'ArrayBlockingQueue with put()', 'LinkedList'], 2, 'BlockingQueue.put waits while the queue is full; take waits while empty.'],
  ['o', `Deque<Integer> d = new ArrayDeque<>();
d.push(1);
d.push(2);
d.push(3);
System.out.println(d + " " + d.pop() + " " + d.peek());`, ['[1, 2, 3] 3 2', '[3, 2, 1] 3 2', '[3, 2, 1] 1 2', '[1, 2, 3] 1 2'], 1, 'push adds at the head, so the deque prints top first; pop removes 3 and peek sees 2.'],
  ['o', `Stack<Integer> s = new Stack<>();
s.push(1);
s.push(2);
s.push(3);
System.out.println(s + " " + s.pop() + " " + s.get(0));`, ['[3, 2, 1] 3 3', '[1, 2, 3] 3 1', '[1, 2, 3] 1 1', '[3, 2, 1] 3 1'], 1, 'Stack is a Vector: it prints bottom first, and get(0) reads the bottom element.'],
  ['o', `Queue<String> q = new ArrayDeque<>();
q.offer("a");
q.offer("b");
q.offer("c");
System.out.println(q.poll() + q.peek() + q.size());`, ['ab2', 'cb2', 'ab3', 'ac2'], 0, 'FIFO: poll removes a, peek sees b, two remain.'],
  ['o', `Queue<Integer> q = new ArrayDeque<>();
System.out.println(q.poll() + " " + q.peek());
try {
    q.remove();
} catch (NoSuchElementException e) {
    System.out.println("NSEE");
}`, ['null null\nNSEE', 'NSEE', '0 0\nNSEE', 'null null'], 0, 'poll and peek return null on an empty queue; remove throws.'],
  ['o', `PriorityQueue<Integer> pq = new PriorityQueue<>();
for (int x : new int[] {5, 1, 4, 2}) pq.offer(x);
System.out.println(pq.peek() + " " + pq.poll() + " " + pq.poll() + " " + pq.size());`, ['1 1 2 2', '5 5 1 2', '1 1 4 2', '1 2 4 2'], 0, 'The root is always the smallest: peek 1, poll 1, poll 2, two left.'],
  ['o', `PriorityQueue<Integer> pq = new PriorityQueue<>();
pq.offer(3);
pq.offer(1);
pq.offer(2);
System.out.println(pq);`, ['[1, 2, 3]', '[3, 1, 2]', '[1, 3, 2]', '[2, 1, 3]'], 2, 'toString shows the heap array: 1 rose to the root, 2 stayed under it as the right child.'],
  ['o', `PriorityQueue<String> pq = new PriorityQueue<>(Comparator.comparing(String::length).reversed());
pq.addAll(List.of("kiwi", "fig", "banana"));
System.out.println(pq.poll() + " " + pq.poll());`, ['fig kiwi', 'banana kiwi', 'kiwi banana', 'banana fig'], 1, 'Reversed length comparator makes a max-heap by length.'],
  ['o', `PriorityQueue<Integer> top = new PriorityQueue<>();
for (int x : new int[] {4, 9, 1, 7, 3, 8}) {
    top.offer(x);
    if (top.size() > 2) top.poll();
}
System.out.println(top.peek() + " " + top.size());`, ['9 2', '8 2', '1 2', '7 2'], 1, 'A min-heap capped at 2 keeps the two largest (8, 9); its root is the 2nd largest.'],
  ['o', `Deque<Integer> d = new ArrayDeque<>(List.of(1, 2, 3));
d.offerFirst(0);
d.offerLast(4);
System.out.println(d.pollLast() + " " + d.pollFirst() + " " + d);`, ['4 0 [1, 2, 3]', '0 4 [1, 2, 3]', '4 0 [0, 1, 2, 3, 4]', '3 1 [0, 2, 4]'], 0, 'Both ends are O(1): add 0 at the head and 4 at the tail, then remove them.'],
  ['o', `BitSet b = new BitSet();
b.set(1);
b.set(4);
b.set(6);
b.clear(4);
System.out.println(b + " " + b.cardinality() + " " + b.length() + " " + b.nextSetBit(2));`, ['{1, 6} 2 7 6', '{1, 4, 6} 3 7 4', '{1, 6} 2 6 6', '{1, 6} 2 64 6'], 0, 'length is the highest set bit + 1 (7); nextSetBit(2) skips to 6.'],
  ['o', `BitSet a = new BitSet(), b = new BitSet();
a.set(0, 4);
b.set(2, 6);
BitSet x = (BitSet) a.clone();
x.and(b);
BitSet y = (BitSet) a.clone();
y.andNot(b);
System.out.println(x + " " + y);`, ['{2, 3} {0, 1}', '{0, 1, 2, 3, 4, 5} {0, 1}', '{2, 3, 4} {0, 1}', '{2, 3} {4, 5}'], 0, 'set(from, to) is half-open: a = {0..3}, b = {2..5}; and = {2, 3}, andNot = {0, 1}.'],
  ['o', `try {
    Deque<String> d = new ArrayDeque<>();
    d.offer(null);
    System.out.println("added");
} catch (NullPointerException e) {
    System.out.println("NPE");
}`, ['added', 'NPE', 'IllegalArgumentException', 'Compile error'], 1, 'ArrayDeque rejects null elements.'],
  ['t', 'Explain the two method families of Queue and when to use each.', 'Each Queue operation exists in two forms. Insert: add(e) throws IllegalStateException if a capacity-bounded queue is full, offer(e) returns false. Remove the head: remove() throws NoSuchElementException when empty, poll() returns null. Examine the head: element() throws, peek() returns null. Deque doubles all of them with First and Last variants, and BlockingQueue adds put and take, which wait.\nUse the returning family in processing loops and with bounded queues, where emptiness or fullness is an expected condition: while ((t = q.poll()) != null). Use the throwing family when an empty queue indicates a bug, so it fails fast. Because null signals emptiness, the main implementations reject null elements.'],
  ['t', 'How does ArrayDeque work internally and why is it the recommended stack and queue?', 'ArrayDeque keeps elements in an Object array with a head index (first element) and a tail index (next free slot). addLast writes at tail and advances it, addFirst decrements head and writes there, and both indexes wrap around the array, so elements can span the end and the beginning and nothing ever shifts. When full, it allocates a larger array (doubling while small, then growing by half) and copies the elements contiguously, giving amortised O(1) operations at both ends.\nIt beats Stack, which is a synchronized Vector subclass that exposes index operations breaking LIFO, and LinkedList, which allocates a node per element with poor locality. ArrayDeque rejects null and is not thread-safe.'],
  ['t', 'Describe how a binary heap is stored and how offer and poll work in PriorityQueue.', 'The heap is a complete binary tree stored level by level in an array: the root at index 0, the children of index i at 2i + 1 and 2i + 2, and the parent at (i - 1) / 2. The heap property says every parent is less than or equal to its children (by natural order or the comparator), so the minimum is always at index 0.\noffer appends the element at the next free index and sifts it up, swapping with its parent while it is smaller: at most log₂ n swaps. poll takes the root, moves the last element to index 0 and sifts it down, swapping with the smaller child while it is larger: also O(log n). peek reads index 0 in O(1). Building from a collection heapifies bottom-up in O(n).'],
  ['t', 'Why is iterating or printing a PriorityQueue not sorted, and how do you get sorted output?', 'A heap only guarantees that each parent is not greater than its children; siblings and cousins are in no particular order. Iteration and toString walk the internal array from index 0, so they show heap order: the smallest element first, then a partially ordered remainder. For example offering 3, 1, 2 prints [1, 3, 2].\nTo get sorted order, poll repeatedly, which removes the minimum each time in O(log n) and empties the queue; on a copy if the original must survive: new PriorityQueue<>(pq) then poll. Alternatively copy into a list and sort it, or use a TreeSet or TreeMap if you need sorted iteration and removal of arbitrary elements at the same time.'],
  ['t', 'How do you find the k largest elements of a large data set efficiently?', 'Keep a min-heap of at most k elements. For each value, offer it; if the size exceeds k, poll the smallest. After the scan the heap contains the k largest values and its root is the k-th largest. Each step costs O(log k), so the total is O(n log k) time and O(k) extra memory, and it works on a stream that does not fit in memory.\nSorting would cost O(n log n) time and need all values at once. For the k smallest use a max-heap of size k. If all data is in memory and only the k-th element is needed, quickselect gives O(n) average. Java streams can do it as sorted(reverseOrder()).limit(k), but that sorts everything.'],
  ['t', 'How do you update the priority of an element already inside a PriorityQueue?', 'You must not mutate the fields the comparator reads while the element is in the heap: the heap property is only restored when elements move, so the queue would silently return elements in the wrong order. The correct direct approach is remove(e), which is O(n) because it must search the array, then update the element and offer it again in O(log n).\nAlgorithms such as Dijkstra use lazy deletion instead: offer a new entry with the better priority and, when polling, skip entries whose priority no longer matches the current best known value. This keeps every operation O(log n) at the cost of extra entries. Another option is a TreeSet or TreeMap ordered by priority with a tie-breaker, which supports O(log n) removal of any element.'],
  ['t', 'Explain the monotonic deque technique for the sliding window maximum.', 'Scan the array keeping a deque of indexes whose values are strictly decreasing from head to tail. For each new index i, first poll from the tail every index whose value is less than or equal to a[i], since those elements can never be a window maximum while a[i] is in the window. Then add i at the tail. Then, if the head index has fallen out of the window (head ≤ i - k), poll it from the head.\nOnce i ≥ k - 1, the value at the head index is the maximum of the current window. Each index is added once and removed at most once, so the algorithm is O(n) overall instead of O(n·k). It needs cheap removal at both ends, which is exactly what ArrayDeque provides.'],
  ['t', 'What is a BitSet, how is it implemented, and when would you use it?', 'BitSet is a growable vector of bits indexed by non-negative ints, stored in a long array where bit i lives in word i / 64 at position i % 64. set, clear, get and flip are single bit operations; cardinality uses popcount; nextSetBit and nextClearBit scan a word at a time; and, or, xor and andNot combine two sets 64 bits per operation. toString prints the set indexes.\nUse it for dense sets of small integers: a sieve of Eratosthenes, flags for millions of ids, Bloom filter bit arrays, or visited markers in graph algorithms over numbered vertices. It uses one bit per possible value instead of tens of bytes per boxed Integer in a HashSet. It is mutable and not thread-safe; for enum constants use EnumSet.'],
  ['t', 'Compare ArrayDeque, PriorityQueue and the BlockingQueue implementations.', 'ArrayDeque is an unbounded circular array giving O(1) FIFO or LIFO at both ends; PriorityQueue is an unbounded binary heap that releases elements smallest-first with O(log n) offer and poll. Both are single-threaded, fail-fast and reject null.\nBlockingQueue implementations in java.util.concurrent are thread-safe and add blocking put and take plus timed offer and poll: ArrayBlockingQueue is a bounded array with one lock, LinkedBlockingQueue uses separate head and tail locks and is optionally bounded, PriorityBlockingQueue is a concurrent heap, DelayQueue releases elements after their delay, and SynchronousQueue hands each element directly to a consumer. Bounded blocking queues provide back-pressure in producer-consumer designs and underlie thread pools.'],
  ['t', 'How would you merge k sorted lists efficiently in Java?', 'Use a PriorityQueue holding one cursor per list, ordered by the cursor’s current value; a cursor can be a small record of the value, the list index and the position. Offer the first element of every non-empty list. Then repeatedly poll the smallest cursor, append its value to the output, and if its list has more elements, offer a cursor for the next one.\nThe heap never holds more than k entries, so each of the n total elements costs O(log k) to enter and leave: O(n log k) overall, versus O(n log n) for concatenating and sorting, or O(n·k) for scanning all heads each time. Add the list index as a comparator tie-breaker if a stable merge is required. External merge sort and log merging use the same pattern.'],
  ['c', 'Balanced brackets with a stack', 'Write `class Brackets` with `static boolean balanced(String s)` that returns true when every `(`, `[` and `{` is closed by the matching bracket in the right order; other characters are ignored. Use an `ArrayDeque` as the stack.', `class Brackets {
    static boolean balanced(String s) {
        int depth = 0;
        for (char c : s.toCharArray()) {
            if (c == '(' || c == '[' || c == '{') depth++;
            else if (c == ')' || c == ']' || c == '}') depth--;
        }
        return depth == 0;
    }
}`, `check(Brackets.balanced("f(a[1]) { return; }"), "code-like");
check(Brackets.balanced(""), "empty");
check(!Brackets.balanced("([)]"), "crossed");
check(!Brackets.balanced(")("), "closes first");
check(!Brackets.balanced("(("), "unclosed");
check(Brackets.balanced("{[()()]}"), "nested");`, `import java.util.*;

class Brackets {
    static boolean balanced(String s) {
        Deque<Character> stack = new ArrayDeque<>();
        for (char c : s.toCharArray()) {
            switch (c) {
                case '(' -> stack.push(')');
                case '[' -> stack.push(']');
                case '{' -> stack.push('}');
                case ')', ']', '}' -> { if (stack.isEmpty() || stack.pop() != c) return false; }
                default -> { }
            }
        }
        return stack.isEmpty();
    }
}`],
  ['c', 'Top-k frequent words', 'Write `class TopWords` with `static java.util.List<String> top(java.util.List<String> words, int k)` returning the k most frequent words, most frequent first, ties broken alphabetically. Count with a map and select with a `PriorityQueue` capped at k.', `class TopWords {
    static java.util.List<String> top(java.util.List<String> words, int k) {
        return new java.util.ArrayList<>(words.subList(0, Math.min(k, words.size())));
    }
}`, `List<String> w = List.of("b", "a", "c", "a", "b", "a", "d", "c", "e");
checkEq(List.of("a", "b", "c"), TopWords.top(w, 3), "top 3");
checkEq(List.of("a"), TopWords.top(w, 1), "top 1");
checkEq(List.of("a", "b", "c", "d", "e"), TopWords.top(w, 10), "k larger than distinct words");
checkEq(List.of(), TopWords.top(List.of(), 2), "empty");`, `import java.util.*;

class TopWords {
    static List<String> top(List<String> words, int k) {
        Map<String, Integer> counts = new HashMap<>();
        for (String w : words) counts.merge(w, 1, Integer::sum);
        Comparator<String> better = Comparator.<String>comparingInt(counts::get).reversed().thenComparing(Comparator.naturalOrder());
        PriorityQueue<String> heap = new PriorityQueue<>(better.reversed());   // worst on top
        for (String w : counts.keySet()) {
            heap.offer(w);
            if (heap.size() > k) heap.poll();
        }
        List<String> out = new ArrayList<>(heap);
        out.sort(better);
        return out;
    }
}`],
  ['c', 'Sliding window maximum', 'Write `class Windows` with `static int[] max(int[] a, int k)` returning the maximum of each window of size k (length `a.length - k + 1`), in O(n) using an `ArrayDeque` of indexes. Assume 1 ≤ k ≤ a.length.', `class Windows {
    static int[] max(int[] a, int k) {
        int[] out = new int[a.length - k + 1];
        for (int i = 0; i < out.length; i++) out[i] = a[i];
        return out;
    }
}`, `checkEq("[3, 3, 5, 5, 6, 7]", Arrays.toString(Windows.max(new int[] {1, 3, -1, -3, 5, 3, 6, 7}, 3)), "classic example");
checkEq("[4]", Arrays.toString(Windows.max(new int[] {4}, 1)), "single");
checkEq("[9, 8, 7]", Arrays.toString(Windows.max(new int[] {9, 8, 7, 6}, 2)), "decreasing");
checkEq("[2, 2, 2]", Arrays.toString(Windows.max(new int[] {2, 2, 2, 2}, 2)), "equal values");
checkEq("[5]", Arrays.toString(Windows.max(new int[] {1, 5, 2}, 3)), "whole array");`, `import java.util.*;

class Windows {
    static int[] max(int[] a, int k) {
        int[] out = new int[a.length - k + 1];
        Deque<Integer> dq = new ArrayDeque<>();
        for (int i = 0; i < a.length; i++) {
            while (!dq.isEmpty() && a[dq.peekLast()] <= a[i]) dq.pollLast();
            dq.offerLast(i);
            if (dq.peekFirst() <= i - k) dq.pollFirst();
            if (i >= k - 1) out[i - k + 1] = a[dq.peekFirst()];
        }
        return out;
    }
}`],
],
'sequenced-collections': [
  ['m', 'Which JEP and Java version introduced sequenced collections?', ['JEP 431, Java 21', 'JEP 269, Java 9', 'JEP 409, Java 17', 'JEP 444, Java 21'], 0, 'JEP 431 Sequenced Collections shipped in Java 21 (JEP 444 is virtual threads).'],
  ['m', 'Which method is abstract in `SequencedCollection` (the rest have defaults)?', ['getFirst()', 'addLast(e)', 'reversed()', 'removeFirst()'], 2, 'reversed() must be implemented; the other six are default methods.'],
  ['m', 'What does `getFirst()` throw on an empty list?', ['IndexOutOfBoundsException', 'NullPointerException', 'Nothing; it returns null', 'NoSuchElementException'], 3, 'All sequenced get/remove methods throw NoSuchElementException when empty.'],
  ['m', 'Which of these is NOT a `SequencedCollection`?', ['ArrayList', 'ArrayDeque', 'HashSet', 'TreeSet'], 2, 'HashSet has no encounter order, so it was not retrofitted.'],
  ['m', 'Is `PriorityQueue` a `SequencedCollection`?', ['Yes', 'Only since Java 25', 'Only with a comparator', 'No: its iteration order is not its removal order'], 3, 'A heap iterates in array order, so “first” and “last” would be misleading.'],
  ['m', 'Which interface does `TreeMap` reach `SequencedMap` through?', ['NavigableSet', 'Deque', 'It does not', 'SortedMap'], 3, 'SortedMap now extends SequencedMap.'],
  ['m', 'What does `list.reversed()` cost to create for a list of n elements?', ['O(n)', 'O(n log n)', 'O(1)', 'O(log n)'], 2, 'It is a view that mirrors indexes; nothing is copied.'],
  ['m', 'You call `list.reversed().set(0, x)`. Which element of `list` changes?', ['The first', 'None; it is a copy', 'It throws', 'The last'], 3, 'Index 0 of the reversed view is the last index of the original.'],
  ['m', 'How does `Collections.reverse(list)` differ from `list.reversed()`?', ['They are the same', 'reversed() mutates in place', 'Collections.reverse returns a view', 'Collections.reverse mutates the list in place in O(n); reversed() returns a view'], 3, 'One changes the data, the other changes how you look at it.'],
  ['m', 'What does `TreeSet.addFirst(e)` do?', ['Adds e at the front', 'Same as add', 'Returns false', 'Throws UnsupportedOperationException'], 3, 'A sorted set decides positions by its comparator.'],
  ['m', 'What does `LinkedHashSet.addFirst(e)` do when e is already present?', ['Throws', 'Adds a duplicate', 'Moves e to the front', 'Does nothing'], 2, 'For sets, addFirst/addLast relocate an existing element.'],
  ['m', 'What does `List.of(1, 2).addFirst(0)` do?', ['Returns [0, 1, 2]', 'Throws IllegalArgumentException', 'Returns false', 'Throws UnsupportedOperationException'], 3, 'Unmodifiable lists reject every mutator.'],
  ['m', 'Which call returns the keys of a LinkedHashMap as a type with `getFirst()` and `reversed()`?', ['sequencedKeySet()', 'keySet()', 'navigableKeySet()', 'keys()'], 0, 'keySet() is still statically typed as Set.'],
  ['m', 'What is `SequencedMap.pollFirstEntry()`?', ['Returns the first entry without removing it', 'Throws if empty', 'Returns the first key', 'Removes and returns the first entry, or null if empty'], 3, 'poll methods return null on empty; firstEntry only peeks.'],
  ['m', 'Which parameter type accepts ArrayList, ArrayDeque, LinkedHashSet and TreeSet, but not HashSet?', ['Collection<T>', 'List<T>', 'SequencedCollection<T>', 'Iterable<T>'], 2, 'SequencedCollection expresses “has an encounter order”.'],
  ['m', 'What is the cost of `ArrayList.removeFirst()`?', ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], 2, 'Every remaining element shifts one slot left; use ArrayDeque for queues.'],
  ['m', 'What is the cost of `get(i)` on a LinkedList of n elements?', ['O(1)', 'O(log n)', 'O(n)', 'O(i²)'], 2, 'It walks node by node from the nearer end.'],
  ['m', 'Which structure gives O(log n) get plus sorted iteration and range views?', ['HashMap', 'TreeMap', 'ArrayDeque', 'EnumMap'], 1, 'A red-black tree keeps keys sorted.'],
  ['m', 'Which wrapper returns a read-only view that keeps sequenced methods?', ['Collections.unmodifiableCollection', 'Collections.unmodifiableSequencedCollection', 'List.copyOf', 'Collections.synchronizedList'], 1, 'Java 21 added unmodifiableSequencedCollection, Set and Map.'],
  ['m', 'Which requirement points to `ArrayDeque`?', ['Look up users by id', 'Process jobs oldest first', 'Keep keys sorted', 'Count per enum constant'], 1, 'A FIFO queue needs O(1) at both ends.'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(1, 2, 3));
System.out.println(l.getFirst() + " " + l.getLast() + " " + l.reversed());`, ['1 3 [3, 2, 1]', '3 1 [3, 2, 1]', '1 3 [1, 2, 3]', '1 3 [2, 1]'], 0, 'getFirst/getLast read the ends; reversed() shows a reversed view.'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(1, 2, 3));
List<Integer> r = l.reversed();
r.add(9);
System.out.println(l + " " + r);`, ['[1, 2, 3, 9] [9, 3, 2, 1]', '[9, 1, 2, 3] [3, 2, 1, 9]', '[1, 2, 3] [3, 2, 1, 9]', 'UnsupportedOperationException'], 1, 'Appending to the reversed view inserts at the front of the original.'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(1, 2, 3));
List<Integer> r = l.reversed();
l.add(4);
System.out.println(r + " " + r.getFirst());`, ['[3, 2, 1] 3', '[4, 3, 2, 1] 4', '[1, 2, 3, 4] 1', '[4, 3, 2, 1] 1'], 1, 'The view is live: the new last element is its first.'],
  ['o', `LinkedHashSet<String> s = new LinkedHashSet<>(List.of("a", "b", "c"));
s.addFirst("c");
s.addLast("a");
System.out.println(s + " " + s.reversed());`, ['[c, b, a] [a, b, c]', '[a, b, c] [c, b, a]', '[c, a, b] [b, a, c]', '[b, c, a] [a, c, b]'], 0, 'c moves to the front, a to the back; reversed shows the opposite order.'],
  ['o', `TreeSet<Integer> t = new TreeSet<>(List.of(5, 1, 3));
System.out.println(t.getFirst() + " " + t.getLast() + " " + t.reversed() + " " + t.removeFirst() + " " + t);`, ['5 3 [3, 1, 5] 5 [1, 3]', '1 5 [5, 3, 1] 1 [3, 5]', '1 5 [1, 3, 5] 1 [3, 5]', '1 5 [5, 3, 1] 5 [1, 3]'], 1, 'For a TreeSet first/last follow the sort order; removeFirst removes 1.'],
  ['o', `try {
    new TreeSet<>(List.of(2, 3)).addFirst(1);
    System.out.println("added");
} catch (UnsupportedOperationException e) {
    System.out.println("UOE");
}`, ['added', 'UOE', 'IllegalArgumentException', 'NoSuchElementException'], 1, 'Sorted sets reject positional inserts, even if 1 would sort first anyway.'],
  ['o', `try {
    List<String> l = new ArrayList<>();
    System.out.println(l.getFirst());
} catch (NoSuchElementException e) {
    System.out.println("NSEE");
} catch (IndexOutOfBoundsException e) {
    System.out.println("IOOBE");
}`, ['null', 'IOOBE', 'NSEE', 'Compile error'], 2, 'getFirst throws NoSuchElementException; get(0) would throw IndexOutOfBoundsException.'],
  ['o', `LinkedHashMap<String, Integer> m = new LinkedHashMap<>();
m.put("a", 1);
m.put("b", 2);
m.putFirst("b", 20);
System.out.println(m + " " + m.lastEntry() + " " + m.reversed());`, ['{b=20, a=1} a=1 {a=1, b=20}', '{a=1, b=20} b=20 {b=20, a=1}', '{b=20, a=1, b=2} a=1 {a=1, b=20}', '{b=20, a=1} b=20 {a=1, b=20}'], 0, 'putFirst relocates b to the front with its new value; a is now last.'],
  ['o', `Deque<Integer> d = new ArrayDeque<>(List.of(1, 2, 3));
SequencedCollection<Integer> s = d;
System.out.println(s.reversed() + " " + s.removeLast() + " " + d);`, ['[3, 2, 1] 3 [1, 2]', '[1, 2, 3] 3 [1, 2]', '[3, 2, 1] 1 [2, 3]', '[3, 2] 3 [1, 2]'], 0, 'A Deque is a SequencedCollection; removeLast removes 3 from the deque itself.'],
  ['o', `LinkedHashMap<String, Integer> m = new LinkedHashMap<>();
m.put("x", 1);
m.put("y", 2);
m.put("z", 3);
System.out.println(m.pollFirstEntry() + " " + m.sequencedKeySet().getLast() + " " + m.size());`, ['x=1 z 2', 'z=3 y 2', 'x=1 y 3', 'x=1 z 3'], 0, 'pollFirstEntry removes x; the last key is z and two entries remain.'],
  ['o', `List<String> log = new ArrayList<>(List.of("open", "edit", "save"));
StringBuilder sb = new StringBuilder();
for (String s : log.reversed()) sb.append(s.charAt(0));
System.out.println(sb + " " + log);`, ['oes [save, edit, open]', 'seo [open, edit, save]', 'seo [save, edit, open]', 'oes [open, edit, save]'], 1, 'Iterating the reversed view visits newest first and leaves the list unchanged.'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(1, 2, 3));
Collections.reverse(l);
List<Integer> v = l.reversed();
System.out.println(l + " " + v);`, ['[3, 2, 1] [1, 2, 3]', '[1, 2, 3] [3, 2, 1]', '[3, 2, 1] [3, 2, 1]', '[1, 2, 3] [1, 2, 3]'], 0, 'Collections.reverse changes the list; reversed() of the changed list flips it back in the view.'],
  ['t', 'What problem did sequenced collections solve and what did Java 21 add?', 'Many collections had a well-defined encounter order (List, Deque, LinkedHashSet, SortedSet, LinkedHashMap, SortedMap) but no shared type expressed it. Getting the first or last element or iterating in reverse used different, sometimes missing, methods per class, and methods that needed an ordered collection had to accept List (too narrow) or Collection (too wide, including HashSet).\nJEP 431 in Java 21 added SequencedCollection with getFirst, getLast, addFirst, addLast, removeFirst, removeLast and reversed; SequencedSet, whose reversed returns a set; and SequencedMap with firstEntry, lastEntry, pollFirstEntry, pollLastEntry, putFirst, putLast, reversed and sequenced views. The interfaces were inserted into the existing hierarchy so existing classes gained the methods, and Collections gained unmodifiableSequenced wrappers.'],
  ['t', 'Which collections implement the sequenced interfaces and which do not, and why?', 'List and Deque extend SequencedCollection, so ArrayList, LinkedList, ArrayDeque, CopyOnWriteArrayList and the immutable List.of lists are sequenced. LinkedHashSet implements SequencedSet and SortedSet extends it, covering TreeSet and ConcurrentSkipListSet. LinkedHashMap implements SequencedMap and SortedMap extends it, covering TreeMap and ConcurrentSkipListMap.\nHashSet and HashMap are excluded because their iteration order is an artefact of hashing, not a defined order. PriorityQueue is excluded because its iteration order (heap array) differs from its removal order, so “first” would be misleading. EnumSet and EnumMap iterate in declaration order but were not retrofitted. Plain Collection stays unordered by design.'],
  ['t', 'Explain why reversed() returns a view and what that implies.', 'reversed() returns an object that maps every operation onto the original collection with mirrored positions: index i of a reversed list is index size - 1 - i of the original, iteration runs backwards, and first and last swap. Creating it costs O(1) and uses no memory proportional to the size, which makes for (x : list.reversed()) the cheapest way to iterate backwards.\nBecause it is a view, it is live: later changes to the original are visible through it, and writes through it modify the original. Setting index 0 of the reversed view changes the original’s last element, and adding to the end of the reversed view inserts at the original’s front. If you need an independent reversed copy, copy it with new ArrayList<>(list.reversed()); Collections.reverse instead reverses the original in place in O(n).'],
  ['t', 'When do the new sequenced methods throw, and what exceptions should callers expect?', 'getFirst, getLast, removeFirst and removeLast throw NoSuchElementException when the collection is empty. That changes behaviour for code migrating from list.get(0), which throws IndexOutOfBoundsException, and differs from peekFirst and pollFirst, which return null. Choose the throwing methods where emptiness is a bug and the peek/poll family where it is expected.\naddFirst, addLast, putFirst and putLast throw UnsupportedOperationException on unmodifiable collections and on sorted ones such as TreeSet and TreeMap, because there the comparator decides positions. The default implementations in SequencedCollection also throw for classes that do not override them. On LinkedHashSet and LinkedHashMap these methods relocate an existing element or key instead of duplicating it.'],
  ['t', 'How would you design a method that needs “an ordered collection” before and after Java 21?', 'Before Java 21 you had to choose between List<T>, which excluded ordered non-list collections such as ArrayDeque, LinkedHashSet and TreeSet, and Collection<T>, which accepted HashSet and gave no way to read the last element except by iterating. Some APIs added overloads for each type or documented an ordering requirement that the compiler could not check.\nSince Java 21 the parameter can be SequencedCollection<T> (or SequencedSet, SequencedMap). The compiler then accepts every collection with an encounter order and rejects unordered ones, and the method can call getFirst, getLast or reversed directly with O(1) implementations where available. Return types can likewise promise a stable order without exposing the concrete class, and Collections.unmodifiableSequencedCollection hands out read-only access while keeping the methods.'],
  ['t', 'Compare the costs of ArrayList, LinkedList and ArrayDeque for typical operations.', 'ArrayList is a growable array: get and set by index O(1), add at the end amortised O(1), add or remove at the front or middle O(n) because elements shift, contains O(n), compact memory and excellent locality. LinkedList is doubly linked: O(1) at both ends and at an iterator position, but get(i) is O(n) and each element costs a node of about 24 bytes plus scattered memory.\nArrayDeque is a circular array: amortised O(1) add and remove at both ends with no index access and compact memory. So ArrayList is the default list, ArrayDeque the default queue and stack, and LinkedList is rarely the best choice. In sequenced terms, getLast is O(1) on all three, but removeFirst is O(n) on ArrayList and O(1) on the other two.'],
  ['t', 'Compare the costs of HashMap, TreeMap, LinkedHashMap, EnumMap and PriorityQueue.', 'HashMap gives O(1) average get, put and remove, with O(log n) worst case per bucket since Java 8, no order, and about 32 to 48 bytes per entry. LinkedHashMap has the same costs plus two references per entry for insertion or access order. TreeMap gives O(log n) for all operations including floor, ceiling and first, with sorted iteration and O(1) range views, at about 40 to 48 bytes per entry.\nEnumMap is an array indexed by ordinal: O(1) operations and the smallest footprint, for enum keys only. PriorityQueue is a heap: O(log n) offer and poll, O(1) peek, but O(n) contains and remove of an arbitrary element, and unsorted iteration. ConcurrentHashMap and ConcurrentSkipListMap provide the hash and sorted costs safely across threads.'],
  ['t', 'Walk through choosing a collection for: a job queue, unique tags in order, a leaderboard and a bounded recent-items cache.', 'A job queue processed oldest first needs O(1) insertion at one end and removal at the other: ArrayDeque with offer and poll, or a BlockingQueue if producers and consumers are different threads; if jobs have deadlines, a PriorityQueue ordered by deadline with a sequence-number tie-breaker. Unique tags shown in the order added need uniqueness plus insertion order: LinkedHashSet.\nA leaderboard needs sorted order, top-n and rank queries: a TreeSet or TreeMap ordered by score descending then name, so equal scores do not collapse; a ConcurrentSkipListMap if it is updated concurrently. A bounded recent-items cache needs O(1) lookup plus recency eviction: LinkedHashMap with accessOrder = true and removeEldestEntry, or Caffeine in production.'],
  ['t', 'Why might upgrading to Java 21 break existing code because of sequenced collections?', 'Adding methods to widely implemented interfaces can conflict with existing code. A class that implements List and already declares getFirst, getLast or reversed with an incompatible return type no longer compiles, and one with the same signature but different semantics silently overrides the new default. Classes implementing both List and Deque, like LinkedList, must override reversed with a covariant return type, which the JDK did; third-party collections had to do the same.\nBehaviour can also shift for callers: switching from get(0) to getFirst changes the exception type on empty lists, and code that reflects over methods or generates proxies sees new methods. Kotlin users saw resolution changes because Kotlin had its own extension functions with these names. These issues are rare but are why JEP 431 lists source compatibility risks.'],
  ['t', 'What did Java 21 change for LinkedHashMap specifically, and how does it help?', 'LinkedHashMap now implements SequencedMap. firstEntry and lastEntry return the eldest and youngest entries as immutable snapshots, pollFirstEntry and pollLastEntry remove and return them, putFirst and putLast insert a key at an end or relocate an existing key there with its new value, and reversed returns a reverse-ordered map view. sequencedKeySet, sequencedValues and sequencedEntrySet return views that themselves have getFirst, getLast and reversed.\nThis removes iterator boilerplate: peeking at the eldest entry of an LRU cache is firstEntry, evicting it manually is pollFirstEntry, which enables weight-based limits, and moving a key to the front no longer requires rebuilding the map. LinkedHashMap.newLinkedHashMap(n) from Java 19 complements this by presizing for n entries.'],
  ['c', 'Ordered helpers', 'Write `class Ends` with generic static methods `static <T> T secondToLast(java.util.SequencedCollection<T> c)` (null if fewer than 2 elements) and `static <T> java.util.List<T> lastN(java.util.SequencedCollection<T> c, int n)` returning the last n elements in their original order (all of them if fewer). Use `reversed()`.', `class Ends {
    static <T> T secondToLast(java.util.SequencedCollection<T> c) { return c.getLast(); }
    static <T> java.util.List<T> lastN(java.util.SequencedCollection<T> c, int n) { return new java.util.ArrayList<>(c); }
}`, `checkEq(2, Ends.secondToLast(new ArrayList<>(List.of(1, 2, 3))), "list");
checkEq("b", Ends.secondToLast(new TreeSet<>(List.of("c", "a", "b"))), "sorted set");
checkEq(null, Ends.secondToLast(new ArrayDeque<>(List.of(1))), "too short");
checkEq(List.of(3, 4), Ends.lastN(new ArrayDeque<>(List.of(1, 2, 3, 4)), 2), "last two in order");
checkEq(List.of("x"), Ends.lastN(new LinkedHashSet<>(List.of("x")), 5), "fewer than n");
checkEq(List.of(), Ends.lastN(new ArrayList<Integer>(), 3), "empty");`, `import java.util.*;

class Ends {
    static <T> T secondToLast(SequencedCollection<T> c) {
        Iterator<T> it = c.reversed().iterator();
        if (!it.hasNext()) return null;
        it.next();
        return it.hasNext() ? it.next() : null;
    }
    static <T> List<T> lastN(SequencedCollection<T> c, int n) {
        List<T> out = new ArrayList<>();
        for (T x : c.reversed()) {
            if (out.size() == n) break;
            out.add(x);
        }
        return out.reversed();
    }
}`],
  ['c', 'Browser history', 'Write `class History` with `void visit(String url)` (a repeat visit moves the url to the newest position), `String current()` (newest, null if none), `java.util.List<String> newestFirst()` and `String back()` that removes the newest url and returns the new current one (null if none remain). Use a `LinkedHashSet` and its sequenced methods.', `class History {
    private final java.util.List<String> urls = new java.util.ArrayList<>();
    void visit(String url) { urls.add(url); }
    String current() { return urls.isEmpty() ? null : urls.get(0); }
    java.util.List<String> newestFirst() { return urls; }
    String back() { return null; }
}`, `History h = new History();
checkEq(null, h.current(), "empty");
h.visit("a");
h.visit("b");
h.visit("c");
h.visit("a");
checkEq("a", h.current(), "repeat moves to newest");
checkEq(List.of("a", "c", "b"), h.newestFirst(), "newest first, no duplicates");
checkEq("c", h.back(), "back to c");
checkEq(List.of("c", "b"), h.newestFirst(), "a removed");
h.back();
checkEq(null, h.back(), "nothing left");`, `import java.util.*;

class History {
    private final LinkedHashSet<String> urls = new LinkedHashSet<>();
    void visit(String url) { urls.addLast(url); }
    String current() { return urls.isEmpty() ? null : urls.getLast(); }
    List<String> newestFirst() { return new ArrayList<>(urls.reversed()); }
    String back() {
        if (!urls.isEmpty()) urls.removeLast();
        return current();
    }
}`],
  ['c', 'Pick the collection', 'Write `class Picker` with `static String pick(String need)` that maps a requirement keyword to the best JDK class name: "fifo" → "ArrayDeque", "lifo" → "ArrayDeque", "unique-ordered" → "LinkedHashSet", "sorted-keys" → "TreeMap", "smallest-first" → "PriorityQueue", "enum-keys" → "EnumMap", "lru" → "LinkedHashMap", "index" → "ArrayList", anything else → "HashMap". Use a `Map` built with `Map.ofEntries`.', `class Picker {
    static String pick(String need) { return "HashMap"; }
}`, `checkEq("ArrayDeque", Picker.pick("fifo"), "fifo");
checkEq("ArrayDeque", Picker.pick("lifo"), "lifo");
checkEq("LinkedHashSet", Picker.pick("unique-ordered"), "unique ordered");
checkEq("TreeMap", Picker.pick("sorted-keys"), "sorted keys");
checkEq("PriorityQueue", Picker.pick("smallest-first"), "heap");
checkEq("EnumMap", Picker.pick("enum-keys"), "enum keys");
checkEq("LinkedHashMap", Picker.pick("lru"), "lru");
checkEq("ArrayList", Picker.pick("index"), "index");
checkEq("HashMap", Picker.pick("lookup"), "default");`, `import java.util.*;

class Picker {
    private static final Map<String, String> CHOICES = Map.ofEntries(
            Map.entry("fifo", "ArrayDeque"), Map.entry("lifo", "ArrayDeque"),
            Map.entry("unique-ordered", "LinkedHashSet"), Map.entry("sorted-keys", "TreeMap"),
            Map.entry("smallest-first", "PriorityQueue"), Map.entry("enum-keys", "EnumMap"),
            Map.entry("lru", "LinkedHashMap"), Map.entry("index", "ArrayList"));
    static String pick(String need) { return CHOICES.getOrDefault(need, "HashMap"); }
}`],
],
};
