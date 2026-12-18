import { lesson } from '../mk.js';
export default {
'hashmap-internals': lesson({
  min: 25,
  learn: ['Describe the `Node<K,V>[] table`, the bucket index `(n - 1) & hash` and why the capacity is a power of two', 'Explain hash spreading `h ^ (h >>> 16)` and what a collision is', 'Walk through `put` and `get`, including how `equals` and `hashCode` decide a match', 'Explain load factor 0.75, the threshold and how a resize splits each bucket in two', 'State the Java 8 treeify rules: 8 to treeify, 6 to untreeify, table of at least 64', 'Avoid the classic bugs: mutable keys, missing presizing, sharing a HashMap between threads'],
  met: ['Capacity', 'Size', 'Bucket cost'],
  boxes: [['key', 'key.hashCode()', 'key', '32-bit int'], ['spread', 'hash = h ^ (h >>> 16)', 'cut', 'mix high bits down'], ['table', 'Node[] table', 'grid', 'index = (n - 1) & hash'], ['bucket', 'Bucket', 'layers', 'list → red-black tree']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'INSIDE THE MAP', c: ['table.length = 16 (power of two)', 'size = 0   threshold = 12', 'bucket[i]: Node(hash, key, value, next)', 'TREEIFY 8 · UNTREEIFY 6 · MIN_TREEIFY_CAPACITY 64'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How does `map.get(key)` find one value among a million without searching?',
      p: ['A `HashMap<String, User>` with a million entries answers `get("alice")` in roughly the same time as a map with ten. A list would compare the key against every element; a sorted array would need about 20 comparisons. The hash map does a small, fixed amount of work: compute a number from the key, use it to jump straight to one slot of an array, and compare against the one or two entries that live there.',
        'That trick is the most asked collections question in Java interviews: “explain how HashMap works”. A good answer names the array of buckets, the hash spreading, the index formula, collisions, the load factor and resizing, and the Java 8 change that turns long buckets into red-black trees. This lesson builds each piece, then shows the bugs that come from not knowing them.'],
      c: ['key', 'A hash map trades memory and a good hashCode for O(1) average lookups.'], on: ['key', 'table'], note: 'Map<String, User> users = new HashMap<>();   users.get("alice");   // one bucket, not a million comparisons', m: ['16', '0', 'O(1)'] },
    { tag: 'THEORY', n: 'Buckets', h: 'Theory: an array of buckets, each a chain of `Node` objects',
      p: ['Inside `java.util.HashMap` the data lives in a field `transient Node<K,V>[] table`. Each `Node` holds four fields: the cached `hash`, the `key`, the `value` and `next`, a pointer to the next node in the same bucket. A slot of the array is a **bucket**: `null` when empty, otherwise the head of a short singly linked list of nodes whose keys landed on the same index.',
        'The index of a key is `(table.length - 1) & hash`. Because the table length is always a power of two (16, 32, 64 …), `length - 1` is a mask of ones (`0b1111` for 16), and the AND keeps the low bits of the hash: a cheap replacement for `hash % length` that never goes negative. The table is allocated lazily: `new HashMap<>()` creates no array until the first `put`, which allocates 16 slots.'],
      c: ['tip', 'Power-of-two capacity turns the modulo into a single AND: index = (n - 1) & hash.'], on: ['table', 'bucket'], f: [['table', 'bucket', 'good', 'table[i] → Node → Node']], o: { mem: { c: ['table.length = 16 → mask 0b1111', 'index("apple") = hash & 15', 'bucket[i]: Node(hash, key, value, next)'], hl: [1] } }, note: 'static class Node<K,V> { final int hash; final K key; V value; Node<K,V> next; }', m: ['16', '0', 'O(1)'] },
    { tag: 'CONCEPT', n: 'Spreading', h: 'Hash spreading: `h ^ (h >>> 16)` lets the high bits matter',
      p: ['The mask keeps only the low bits: with 16 buckets, only 4 bits of the 32-bit `hashCode()` choose the bucket. Keys whose hash codes differ only in the high bits (think `Float` values, or ids multiplied by 65 536) would all collide. So `HashMap.hash(key)` first computes `h = key.hashCode()` and returns `h ^ (h >>> 16)`: the top 16 bits are XORed into the bottom 16, so every bit of the original hash influences the index.',
        'This is one XOR and one shift, much cheaper than the multi-step mixing Java 7 used. A `null` key gets hash 0 and always lives in bucket 0, which is why `HashMap` allows exactly one `null` key. The spread hash is stored in each `Node`, so it is never recomputed during lookups or resizes: `String` also caches its own `hashCode`, so string keys pay for hashing once.'],
      c: ['key', 'HashMap.hash(k) = k == null ? 0 : (h = k.hashCode()) ^ (h >>> 16).'], on: ['key', 'spread'], f: [['key', 'spread', 'good', 'XOR high half into low half']], o: { mem: { c: ['h          = 0x0001_0000 (65 536)', 'h >>> 16   = 0x0000_0001', 'hash       = 0x0001_0001 → bucket 1, not 0'], hl: [2] } }, note: 'static final int hash(Object key) { int h; return (key == null) ? 0 : (h = key.hashCode()) ^ (h >>> 16); }', m: ['16', '0', 'O(1)'] },
    { tag: 'CONCEPT', n: 'put', h: '`put(k, v)`: find the bucket, then append or replace',
      p: ['`put` computes the spread hash and the index. If the table is still `null` it is created (16 slots). If the bucket is empty, a new `Node` goes in the slot and `put` returns `null`. Otherwise it walks the chain: a node whose stored hash equals the new hash **and** whose key is `==` or `equals` the new key is a match, so the value is replaced and the **old value is returned**. If no node matches, a new node is appended at the tail.',
        'After an insertion (not a replacement) `size` grows by one and `modCount` increments, which is what fail-fast iterators watch. If the new `size` exceeds the threshold, the table is resized. Because `put` returns the previous value, `if (map.put(k, v) != null)` detects an overwrite in one call, but it cannot tell “absent” from “present with value `null`”: that needs `containsKey`.'],
      c: ['tip', 'put returns the old value (or null): a cheap way to notice an overwrite.'], on: ['spread', 'table', 'bucket'], f: [['spread', 'table', 'good', 'index'], ['table', 'bucket', 'good', 'walk chain, match or append']], o: { mem: { c: ['put("apple", 1) → bucket 1 empty → new Node, returns null', 'put("apple", 2) → match → value replaced, returns 1', 'size 1, modCount 1 (a replace does not count)'], hl: [1] } }, note: 'Integer old = map.put("apple", 2);   // 1: the previous value', m: ['16', '1', 'O(1)'] },
    { tag: 'CONCEPT', n: 'get & equals', h: '`get(k)`: same index, then `hash ==` and `equals` pick the node', hub: [['py', 'copying-equality']],
      p: ['`get` repeats the index computation and walks the bucket. For each node it first compares the stored `int` hash (cheap) and only then the key: `node.hash == hash && (node.key == key || key.equals(node.key))`. The hash check filters out almost every non-matching node without calling `equals`, which may be expensive for long strings or records with many fields.',
        'This is why the **equals/hashCode contract** matters: equal objects must return equal hash codes. If you override `equals` but not `hashCode`, two equal keys get different identity hash codes, land in different buckets, and `get` returns `null` for a key you just put in. The reverse is fine: unequal keys may share a hash code; that is merely a collision. Records, `String`, `Integer` and `List` implementations all honour the contract.'],
      c: ['warn', 'Override equals without hashCode and equal keys land in different buckets: get returns null.'], on: ['table', 'bucket'], bad: ['key'], o: { mem: { c: ['match = node.hash == hash && (node.key == key || key.equals(node.key))', 'equals without hashCode → different buckets', 'get(new Point(1, 2)) → null'], hl: [0] } }, note: 'record Point(int x, int y) {}   // equals AND hashCode generated: safe as a key', m: ['16', '1', 'O(1)'] },
    { tag: 'PROBLEM', n: 'Collisions', h: 'Collisions: `"Aa"` and `"BB"` share a hash code',
      p: ['`String.hashCode()` is `s[0]*31^(n-1) + … + s[n-1]`. For `"Aa"` that is 65·31 + 97 = 2112, and for `"BB"` it is 66·31 + 66 = 2112 too. Concatenations multiply the effect: `"AaAa"`, `"AaBB"`, `"BBAa"` and `"BBBB"` all collide, and with 16 such blocks you get 65 536 distinct strings with one hash code. Even with different hash codes, two keys collide on the **index** whenever their low bits match, which with 16 buckets is common.',
        'A collision is not a bug: the chain absorbs it and `equals` tells the keys apart. It becomes a problem when many keys share a bucket. A class whose `hashCode()` returns a constant turns every `get` into a linear scan of one long list: correct results, O(n) cost. Attackers exploited this in 2011 (“hash flooding”) by posting thousands of colliding parameter names to web servers.'],
      c: ['warn', 'A constant or weak hashCode keeps HashMap correct but makes it as slow as a list.'], bad: ['bucket'], on: ['table'], o: { mem: { c: ['"Aa".hashCode() = 2112', '"BB".hashCode() = 2112', 'same bucket → chain of 2, equals decides'], hl: [0, 1] } }, note: '"Aa".hashCode() == "BB".hashCode()   // true: 65*31+97 == 66*31+66', m: ['16', '2', 'O(n) chain'] },
    { tag: 'THEORY', n: 'Load factor', h: 'Theory: load factor 0.75 and the resize threshold',
      p: ['The **load factor** is how full the table may get before it grows: `threshold = capacity × loadFactor`. With the defaults, 16 × 0.75 = 12, so the 13th insertion triggers a resize to 32 buckets (threshold 24), then 64 (48), and so on. You can pass another factor to the constructor, but 0.75 is the documented sweet spot between memory and chain length.',
        'Why 0.75? With well-spread hashes, the number of nodes in a bucket follows a Poisson distribution with mean about 0.5 at that load. The `HashMap` source lists the odds: 61 % of buckets are empty, 30 % hold one node, 8 % hold two, and the probability of 8 nodes in one bucket is about 0.00000006. A higher factor saves memory but lengthens chains; a lower one wastes slots and resizes more often.'],
      c: ['key', 'Default capacity 16 × load factor 0.75 = threshold 12: the 13th entry doubles the table.'], on: ['table'], o: { mem: { c: ['capacity 16 × 0.75 = threshold 12', 'size 13 > 12 → resize to 32 (threshold 24)', 'P(8 in one bucket) ≈ 0.00000006'], hl: [1] } }, note: 'new HashMap<>(16, 0.75f)   // the defaults, written out', table: [['Capacity', 'Threshold (0.75)', 'Resize after entry'], ['16', '12', '13th'], ['32', '24', '25th'], ['64', '48', '49th'], ['128', '96', '97th']], m: ['16→32', '13', 'O(1)'] },
    { tag: 'CONCEPT', n: 'Resize', h: 'Resize: double the table and split every bucket into “lo” and “hi”',
      p: ['A resize allocates an array twice as large and moves every node. Because the capacity doubled, the mask gains one bit, so each node either keeps its index `i` or moves to `i + oldCap`, depending on a single bit: `(hash & oldCap) == 0`. Java 8 walks each old chain once, builds a “lo” list and a “hi” list **keeping the original order**, and drops them into slots `i` and `i + oldCap`. No hash codes are recomputed.',
        'A resize costs O(n), but it happens at sizes 12, 24, 48 … so the cost amortises to O(1) per `put`, like `ArrayList` growth. It still matters for latency: one unlucky `put` on a 10-million-entry map copies 10 million references. It also explains why **iteration order changes** as a map grows: the order of `HashMap` iteration is bucket order, and buckets just moved.'],
      c: ['tip', 'After a resize each node stays at i or moves to i + oldCap, decided by one bit of its hash.'], on: ['table', 'bucket'], f: [['table', 'bucket', 'good', 'split lo (i) / hi (i + 16)']], o: { mem: { c: ['old cap 16: keys 1, 17, 33 all in bucket 1', 'hash & 16 == 0 → stay at 1 (1, 33)', 'hash & 16 != 0 → move to 17 (17)'], hl: [1, 2] } }, note: 'if ((e.hash & oldCap) == 0) loTail = e; else hiTail = e;   // newTab[j] = lo, newTab[j + oldCap] = hi', m: ['32', '13', 'O(n) once'] },
    { tag: 'VERSION', n: 'Treeify', h: 'Java 8: long buckets become red-black trees', v: 'Java 8',
      p: ['Since Java 8, when one bucket’s chain reaches **8 nodes** (`TREEIFY_THRESHOLD`) during a `put`, the chain is converted into a red-black tree of `TreeNode`s, so lookups in that bucket cost O(log n) instead of O(n). There is a guard: if the whole table is smaller than **64** (`MIN_TREEIFY_CAPACITY`), the map resizes instead, because a small table with a long chain is usually just too small. When a resize or removals shrink a tree to **6** nodes (`UNTREEIFY_THRESHOLD`), it turns back into a list.',
        'Tree nodes are ordered by hash first; for equal hashes the map uses `compareTo` if the keys implement `Comparable` and are the same class, and otherwise a tie-break by class name and `System.identityHashCode`. So colliding `String` keys get true O(log n) lookups, which defeated hash flooding. A tree node is about twice the size of a plain node, so treeification is a defence, not the normal case.'],
      c: ['key', 'Treeify at 8 (if table ≥ 64, else resize), untreeify at 6; Comparable keys get the full benefit.'], on: ['bucket'], o: { mem: { c: ['chain length 8 + table ≥ 64 → TreeNode red-black tree', 'table < 64 → resize instead', 'tree shrinks to 6 → back to a list'], hl: [0] } }, note: 'static final int TREEIFY_THRESHOLD = 8, UNTREEIFY_THRESHOLD = 6, MIN_TREEIFY_CAPACITY = 64;', m: ['≥ 64', '8+', 'O(log n)'] },
    { tag: 'PROBLEM', n: 'Mutable keys', h: 'Mutating a key after `put` strands its entry',
      p: ['The node stores the hash computed **at insertion time**. If you use a mutable object as a key, say an `ArrayList` or a class with a setter, and change a field that feeds `hashCode`, the node stays in the old bucket with the old hash. A later `get(key)` computes the new hash, looks in another bucket, and returns `null`; `containsKey` is `false`; yet `size()` still counts it and iteration still shows it.',
        'Even searching with a fresh object equal to the **old** state fails: the hash matches, but `equals` compares against the mutated key. The entry is effectively leaked until you clear the map. The rule: keys must be immutable, or at least the fields used by `equals`/`hashCode` must never change while the object is in a hash-based collection. `String`, boxed numbers, enums and records of immutable fields are ideal keys.'],
      c: ['warn', 'Never change a key’s hashCode while it sits in a HashMap or HashSet.'], bad: ['key', 'bucket'], o: { mem: { c: ['put([1], "v") → stored hash of [1]', 'key.add(2) → key is now [1, 2]', 'get(key) → null   size() → 1'], hl: [2] } }, note: 'List<Integer> k = new ArrayList<>(List.of(1)); map.put(k, "v"); k.add(2); map.get(k);   // null', m: ['16', '1', 'lost'] },
    { tag: 'CASE', n: 'Presizing', h: 'Presize when you know the count: `HashMap.newHashMap(n)` (Java 19)', v: 'Java 19',
      p: ['Loading 1 000 000 entries into `new HashMap<>()` resizes 17 times (16 → 32 → … → 2 097 152), copying entries each time. Passing a capacity avoids that, but the constructor argument is the **table size**, not the number of entries: `new HashMap<>(1000)` rounds up to 1024 buckets with threshold 768, so it still resizes before 1000 entries. The old idiom was `new HashMap<>((int) (n / 0.75f) + 1)`.',
        'Java 19 added `HashMap.newHashMap(int numMappings)`, plus `newLinkedHashMap` and `HashSet.newHashSet`, which do that arithmetic for you. Guava’s `Maps.newHashMapWithExpectedSize` does the same on older versions. Presizing matters for bulk loads, caches warmed at start-up and maps built inside hot loops; for a map of 20 entries it is noise.'],
      c: ['tip', 'new HashMap<>(n) sizes buckets, not entries; HashMap.newHashMap(n) sizes for n entries.'], on: ['table'], o: { mem: { c: ['new HashMap<>(1000) → 1024 buckets, threshold 768', 'HashMap.newHashMap(1000) → 2048 buckets, threshold 1536', 'no resize while loading 1000'], hl: [1] } }, note: 'Map<Long, Order> byId = HashMap.newHashMap(orders.size());   // Java 19+', m: ['2048', '1000', '0 resizes'] },
    { tag: 'PROBLEM', n: 'Threads', h: 'One `HashMap`, two threads: lost updates and (in Java 7) infinite loops',
      p: ['`HashMap` has no synchronization. Two threads calling `put` at once can both read the same empty bucket and both write, losing one entry; `size` can drift from the real count; a reader can see a half-built resize. In Java 7, a resize reversed each chain (head insertion), and two threads resizing concurrently could link two nodes to each other, so the next `get` spun forever at 100 % CPU: a famous production outage pattern.',
        'Java 8’s tail insertion and lo/hi split removed the cycle, but the map is still not thread-safe: data races remain. For shared maps use `ConcurrentHashMap` (lock-free reads, per-bucket locking for writes, covered in M23), or `Collections.synchronizedMap` for low traffic. Never “fix” a race by catching `ConcurrentModificationException`; that exception is only a best-effort detector.'],
      c: ['warn', 'A HashMap shared between threads needs ConcurrentHashMap, not luck.'], bad: ['table', 'bucket'], o: { mem: { c: ['T1 and T2 read bucket 5 = null', 'both write their Node → one is lost', 'Java 7 resize race → cyclic chain → get() loops forever'], hl: [2] } }, note: 'Map<String, Integer> shared = new ConcurrentHashMap<>();   // not new HashMap<>()', m: ['16', '?', 'race'] },
    { tag: 'CONCEPT', n: 'Odds & ends', h: 'Null keys, iteration order, and how `Hashtable` differs',
      p: ['`HashMap` allows one `null` key (bucket 0) and any number of `null` values, so `get(k) == null` is ambiguous: use `containsKey` or `getOrDefault`. Iteration walks the table from slot 0 upwards and each chain from head to tail, so the order depends on hash codes, capacity and insertion history. It is deterministic for a given program run, but it is **not** a contract and changes when the map resizes or the JDK changes.',
        '`Hashtable` (Java 1.0) is the synchronized predecessor: every method locks the whole table, `null` keys and values throw `NullPointerException`, its default capacity is 11 with index `(hash & 0x7FFFFFFF) % length`, and it never treeifies. `LinkedHashMap` extends `HashMap` and threads a doubly linked list through the nodes when you need a predictable order (lesson 3). `HashSet` is a `HashMap` whose values are one shared dummy object.'],
      c: ['tip', 'Need an order? Use LinkedHashMap (insertion) or TreeMap (sorted); never rely on HashMap order.'], on: ['table'], dim: ['key'], o: { mem: { c: ['map.put(null, "x") → bucket 0 (allowed once)', 'Hashtable.put(null, …) → NullPointerException', 'HashSet = HashMap<E, PRESENT>'], hl: [0, 1] } }, note: 'Map<String, Integer> m = new HashMap<>(); m.put(null, 1);   // ok; new Hashtable<>().put(null, 1) → NPE', m: ['16', '1', 'O(1)'] },
    { tag: 'INTERVIEW', n: 'The answer', h: 'Interview: “How does HashMap work?” in 60 seconds',
      p: ['“A HashMap is an array of buckets, `Node<K,V>[] table`, whose length is a power of two. To put a key, it takes `hashCode()`, spreads it with `h ^ (h >>> 16)`, and uses `(n - 1) & hash` as the index. An empty bucket gets a new node; otherwise it walks the chain comparing the stored hash and then `equals`: a match replaces the value, no match appends a node at the tail. `get` does the same walk and returns the value or `null`.”',
        '“When size exceeds capacity × 0.75 (12 for the default 16) the table doubles, and each chain splits into the nodes that stay at `i` and those that move to `i + oldCap`. Since Java 8, a chain of 8 in a table of at least 64 becomes a red-black tree, so the worst case is O(log n), not O(n). Keys must be immutable with consistent `equals` and `hashCode`, and the class is not thread-safe: use `ConcurrentHashMap` for that.”'],
      c: ['key', 'Name the five pieces: table, spread hash, index mask, chain/tree, load-factor resize.'], on: ['key', 'spread', 'table', 'bucket'], f: [['key', 'spread', 'good', 'hashCode'], ['spread', 'table', 'good', '(n - 1) & hash'], ['table', 'bucket', 'good', 'equals']], note: 'hashCode → spread → index → bucket chain/tree → equals → value', m: ['16', 'n', 'O(1) avg'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: HashMap by the numbers',
      p: ['Every `HashMap` operation is the same three moves: hash the key (with spreading), mask it into a power-of-two table, and search one bucket with a cheap hash comparison followed by `equals`. Collisions are normal and handled by chains; long chains become trees in Java 8+. The table doubles when it passes 75 % load, which keeps chains short and amortises the copy cost.',
        'The bugs all come from breaking the assumptions: an `equals` without a matching `hashCode`, a key mutated after insertion, a constant `hashCode`, a map shared across threads, or code that depends on iteration order. Presize big maps with `HashMap.newHashMap(n)`, use records or strings as keys, and reach for `LinkedHashMap`, `TreeMap` or `ConcurrentHashMap` when you need order, sorting or threads.'],
      c: ['key', 'Good keys: immutable, consistent equals/hashCode, well-spread hash codes.'], on: ['key', 'spread', 'table', 'bucket'], note: 'capacity 16 · load factor 0.75 · threshold 12 · treeify 8 / 6 / 64', m: ['2^k', 'n', 'O(1) avg'],
      table: [['Item', 'Value'], ['Default capacity', '16 (allocated on first put)'], ['Load factor / threshold', '0.75 / capacity × 0.75'], ['Index', '(n - 1) & (h ^ (h >>> 16))'], ['Match', 'same hash && (== or equals)'], ['Resize', 'double; nodes stay at i or move to i + oldCap'], ['Treeify', 'chain ≥ 8 and table ≥ 64 (else resize); back to list at 6'], ['null', 'one null key (bucket 0), null values allowed'], ['Threads', 'not safe → ConcurrentHashMap']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;

public class Main {
    // The same spreading and index formula as java.util.HashMap.
    static int spread(Object key) {
        int h;
        return key == null ? 0 : (h = key.hashCode()) ^ (h >>> 16);
    }

    static int index(Object key, int capacity) {
        return (capacity - 1) & spread(key);
    }

    public static void main(String[] args) {
        for (String k : List.of("apple", "banana", "cherry", "Aa", "BB")) {
            System.out.println(k + " hashCode=" + k.hashCode()
                    + " bucket(16)=" + index(k, 16) + " bucket(32)=" + index(k, 32));
        }

        // Keys 1, 17, 33 share bucket 1 in a 16-slot table.
        Map<Integer, String> m = new HashMap<>();
        m.put(33, "c");
        m.put(1, "a");
        m.put(17, "b");
        System.out.println("16 buckets: " + m + "  idx " + index(1, 16) + "," + index(17, 16) + "," + index(33, 16));
        for (int i = 100; i < 110; i++) m.put(i, "x");   // 13 entries > threshold 12 -> resize to 32
        m.keySet().removeIf(k -> k >= 100);
        System.out.println("32 buckets: " + m + "  idx " + index(1, 32) + "," + index(17, 32) + "," + index(33, 32));

        System.out.println("put returns old: " + m.put(1, "A") + ", get(1)=" + m.get(1));

        // A mutated key strands its entry.
        List<Integer> key = new ArrayList<>(List.of(1));
        Map<List<Integer>, String> byList = new HashMap<>();
        byList.put(key, "v");
        key.add(2);
        System.out.println("mutated key: get=" + byList.get(key) + " size=" + byList.size()
                + " containsKey([1])=" + byList.containsKey(List.of(1)));
    }
}`, out: `apple hashCode=93029210 bucket(16)=1 bucket(32)=17
banana hashCode=-1396355227 bucket(16)=0 bucket(32)=0
cherry hashCode=-1361513063 bucket(16)=1 bucket(32)=1
Aa hashCode=2112 bucket(16)=0 bucket(32)=0
BB hashCode=2112 bucket(16)=0 bucket(32)=0
16 buckets: {33=c, 1=a, 17=b}  idx 1,1,1
32 buckets: {33=c, 1=a, 17=b}  idx 1,17,1
put returns old: a, get(1)=A
mutated key: get=null size=1 containsKey([1])=false` },
  quiz: [
    ['What is the default threshold of `new HashMap<>()` after its first put?', ['16', '12', '8'], 1, '16 buckets × 0.75 load factor = 12; the 13th entry resizes the table.'],
    ['When does a Java 8+ HashMap bucket become a red-black tree?', ['At 8 nodes, if the table has at least 64 buckets', 'At 2 nodes', 'Never; only TreeMap uses trees'], 0, 'TREEIFY_THRESHOLD 8 with MIN_TREEIFY_CAPACITY 64; smaller tables resize instead.'],
    ['A key’s hashCode changes after it was put. What does `get(key)` return?', ['The value', 'null, usually: the lookup searches another bucket', 'It throws ConcurrentModificationException'], 1, 'The node keeps the old hash and bucket; the new hash points elsewhere.'],
  ],
  cheat: ['table = Node<K,V>[]; length power of two (16 default, lazy); index = (n - 1) & hash.', 'hash = h ^ (h >>> 16); null key → hash 0, bucket 0 (one allowed).', 'Match: node.hash == hash && (key == k || key.equals(k)); equals ⇒ same hashCode, always.', 'Load factor 0.75: resize when size > capacity × 0.75 (12, 24, 48 …), doubling; nodes stay at i or move to i + oldCap.', 'Java 8: chain ≥ 8 and table ≥ 64 → red-black tree (O(log n)); back to list at 6.', 'put returns the old value; get returns null for absent or null value (use containsKey).', 'Keys immutable; presize with HashMap.newHashMap(n) (19); threads → ConcurrentHashMap.', 'Iteration order = bucket order: not a contract, changes on resize.'],
}),
'hashset-linked-tree': lesson({
  min: 22,
  learn: ['Explain how `HashSet` enforces uniqueness with an internal `HashMap` and a dummy value', 'Choose between `HashSet`, `LinkedHashSet` and `TreeSet` by order, cost and null rules', 'Spot the “compareTo inconsistent with equals” trap (`BigDecimal`, case-insensitive comparators)', 'Write union, intersection, difference and subset checks without corrupting the inputs', 'Use the immutable factories `Set.of` and `Set.copyOf` and know their rules', 'Pick specialised sets: `EnumSet`, `ConcurrentHashMap.newKeySet`, `CopyOnWriteArraySet`'],
  met: ['Elements', 'Order', 'add cost'],
  boxes: [['hash', 'HashSet', 'grid', 'HashMap inside'], ['linked', 'LinkedHashSet', 'route', '+ insertion links'], ['tree', 'TreeSet', 'graph', 'TreeMap inside, sorted'], ['ops', 'Set algebra', 'filter', 'union · ∩ · difference']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'SAME INPUT, THREE SETS', c: ['input  [pear, apple, fig, apple, kiwi]', 'HashSet        → bucket order', 'LinkedHashSet  → [pear, apple, fig, kiwi]', 'TreeSet        → [apple, fig, kiwi, pear]'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Three sets, one input: which one do you want?',
      p: ['Feed `[pear, apple, fig, apple, kiwi]` into the three general-purpose sets and you get three different results. All drop the second `apple`; they differ in what order they hand the survivors back, what each `add` costs, whether `null` is allowed and, surprisingly, what “duplicate” even means. Picking `HashSet` everywhere works until a report needs a stable order or a `TreeSet` silently merges two values you thought were different.',
        'This lesson opens up the three classes, all of which are thin wrappers over the maps from this module: `HashSet` over `HashMap`, `LinkedHashSet` over `LinkedHashMap`, `TreeSet` over `TreeMap`. Then it covers set algebra, de-duplication idioms, the immutable factory methods, and the specialised sets for enums and threads.'],
      c: ['key', 'Every general-purpose Set is a Map whose keys are the elements.'], on: ['hash', 'linked', 'tree'], o: { mem: { hl: [0] } }, note: 'Set<String> a = new HashSet<>(in), b = new LinkedHashSet<>(in), c = new TreeSet<>(in);', m: ['4', '?', '?'] },
    { tag: 'THEORY', n: 'Set contract', h: 'Theory: what `Set` promises, and how two sets compare',
      p: ['`Set<E>` adds no new methods to `Collection`; it tightens the contracts. `add(e)` returns `false` and changes nothing when an equal element is present. `equals(Object o)` is true when `o` is any `Set` of the same size containing every element, so a `HashSet` equals a `TreeSet` with the same contents. `hashCode()` is defined as the **sum** of the elements’ hash codes, which makes it independent of order.',
        'What counts as “equal” is up to the implementation: hash sets use `hashCode` plus `equals`; sorted sets use `compareTo` or the comparator. The Javadoc also warns that behaviour is undefined if an element is mutated in a way that affects equality while it is in the set. The `Set` interface is all that most methods should accept or return; the class is an implementation detail.'],
      c: ['tip', 'Sets compare by contents, not by class or order: new HashSet<>(x).equals(new TreeSet<>(x)) is true.'], on: ['hash', 'tree'], o: { mem: { c: ['set.add("fig") → true', 'set.add("fig") → false (unchanged)', 'Set.equals: same size + containsAll', 'Set.hashCode = sum of element hashCodes'], hl: [1] } }, note: 'boolean isNew = seen.add(word);   // false means “already seen”', m: ['4', '—', '—'] },
    { tag: 'CONCEPT', n: 'HashSet', h: '`HashSet`: a `HashMap` whose values are one shared dummy',
      p: ['The JDK source is short: `HashSet` holds a `private transient HashMap<E, Object> map` and a `static final Object PRESENT = new Object()`. `add(e)` is `map.put(e, PRESENT) == null`, `contains(e)` is `map.containsKey(e)`, `remove(e)` is `map.remove(e) == PRESENT`. Everything from the previous lesson applies: buckets, spreading, load factor 0.75, treeified buckets, and the rule that elements need consistent `equals` and `hashCode`.',
        'So `add`, `remove` and `contains` are O(1) on average, iteration order is bucket order (stable for one run but not a contract), and one `null` element is allowed. Memory is the cost: each element costs a `HashMap.Node` (about 32 bytes) plus its share of the table. Since Java 19, `HashSet.newHashSet(n)` presizes for `n` elements, like `HashMap.newHashMap`.'],
      c: ['key', 'HashSet.add(e) is literally map.put(e, PRESENT) == null.'], on: ['hash'], o: { mem: { c: ['HashSet → HashMap<E, Object> map', 'add(e) = map.put(e, PRESENT) == null', 'contains(e) = map.containsKey(e)'], hl: [1] } }, note: 'private static final Object PRESENT = new Object();   // the one value shared by every key', m: ['4', 'bucket', 'O(1) avg'] },
    { tag: 'CONCEPT', n: 'LinkedHashSet', h: '`LinkedHashSet`: hash speed plus insertion order',
      p: ['`LinkedHashSet` extends `HashSet` and uses a `LinkedHashMap` inside. Every entry carries two more references, `before` and `after`, which thread a doubly linked list through the entries in insertion order. Iteration follows that list, so it is predictable and proportional to the size, not the capacity. Re-adding an existing element does **not** move it: the set keeps the first insertion position.',
        'Java 21 made it a `SequencedSet`: `getFirst()`, `getLast()`, `removeFirst()`, `reversed()`, and `addFirst(e)` / `addLast(e)`, which **do** move an existing element to that end. It costs roughly one extra pair of references per element over `HashSet`, which is why it is the go-to choice when output order matters: de-duplicating a list, printing results, building JSON with stable keys.'],
      c: ['tip', 'new LinkedHashSet<>(list) de-duplicates while keeping first-seen order.'], on: ['linked'], f: [['hash', 'linked', 'good', 'extends']], o: { mem: { c: ['entries linked: pear ⇄ apple ⇄ fig ⇄ kiwi', 'add("apple") again → stays 2nd', 'addFirst("kiwi") (21) → [kiwi, pear, apple, fig]'], hl: [1, 2] } }, note: 'Set<String> ordered = new LinkedHashSet<>(List.of("pear", "apple", "fig", "apple"));   // [pear, apple, fig]', m: ['4', 'insertion', 'O(1) avg'], v: 'Java 21: SequencedSet' },
    { tag: 'CONCEPT', n: 'TreeSet', h: '`TreeSet`: sorted, navigable, O(log n)',
      p: ['`TreeSet` wraps a `TreeMap`, a red-black tree (lesson 4). Elements are kept sorted by their natural ordering (`Comparable`) or by a `Comparator` given to the constructor: `new TreeSet<>(Comparator.reverseOrder())`. `add`, `remove` and `contains` cost O(log n): about 20 comparisons for a million elements, which is slower than hashing but still fast.',
        'In return you get sorted iteration and navigation: `first()`, `last()`, `floor(x)` (greatest ≤ x), `ceiling(x)` (least ≥ x), `higher`, `lower`, `pollFirst()`, and live range views `headSet`, `tailSet`, `subSet`. Use it for leaderboards, time-ordered events, or any “what is the next value after x?” question. Lesson 4 goes deep on the navigation API.'],
      c: ['key', 'TreeSet: sorted iteration and range queries for O(log n) per operation.'], on: ['tree'], o: { mem: { c: ['TreeSet → TreeMap<E, Object> (red-black tree)', '[apple, fig, kiwi, pear]', 'ceiling("b") = fig   floor("b") = apple'], hl: [2] } }, note: 'TreeSet<Integer> t = new TreeSet<>(List.of(10, 20, 30)); t.ceiling(15);   // 20', m: ['4', 'sorted', 'O(log n)'] },
    { tag: 'PROBLEM', n: 'Equal ≠ same', h: 'When `compareTo` disagrees with `equals`, sets disagree with each other',
      p: ['A sorted set treats two elements as duplicates when `compare` returns 0, without ever calling `equals`. `new BigDecimal("1.0")` and `new BigDecimal("1.00")` are not `equals` (scale differs) but `compareTo` returns 0. Put both in a `HashSet` and you have 2 elements; put them in a `TreeSet` and you have 1. A `TreeSet` built with `String.CASE_INSENSITIVE_ORDER` keeps `"Apple"` and drops `"apple"`.',
        'The Javadoc calls an ordering “consistent with equals” when `compare(a, b) == 0` exactly when `a.equals(b)`. Inconsistent orderings are legal, and sometimes exactly what you want (case-insensitive de-duplication), but then the set violates the general `Set` contract: a `TreeSet` and a `HashSet` with the “same” elements are not equal. Comparators that compare only one field (`comparing(Person::age)`) silently drop everyone with the same age.'],
      c: ['warn', 'A TreeSet sorted by age keeps only one person per age: compare == 0 means duplicate.'], bad: ['tree'], on: ['hash'], o: { mem: { c: ['HashSet {1.0, 1.00} → size 2 (equals)', 'TreeSet {1.0, 1.00} → size 1 (compareTo)', 'TreeSet(comparing(age)) → one person per age'], hl: [0, 1] } }, note: 'new TreeSet<>(Comparator.comparing(Person::age)).addAll(people);   // drops equal ages!', m: ['1 vs 2', 'sorted', 'O(log n)'] },
    { tag: 'PROBLEM', n: 'null & types', h: '`null` and non-comparable elements in a `TreeSet`',
      p: ['`HashSet` and `LinkedHashSet` accept one `null`. A `TreeSet` with natural ordering throws `NullPointerException` on `add(null)`, because it must call `compareTo` on it. A comparator can allow it explicitly: `new TreeSet<>(Comparator.nullsFirst(Comparator.naturalOrder()))`.',
        'Elements must also be comparable to each other. Adding an object whose class does not implement `Comparable` throws `ClassCastException`, and since Java 7 that happens even for the **first** element, because `TreeMap.put` compares the key with itself as a type check. Mixing types (`Integer` and `String` in a raw `TreeSet`) fails on the second add. These are run-time failures; generics only catch them when the element type is declared.'],
      c: ['warn', 'TreeSet with natural order: add(null) → NullPointerException; non-Comparable element → ClassCastException.'], bad: ['tree'], o: { mem: { c: ['new HashSet<>().add(null) → true', 'new TreeSet<String>().add(null) → NPE', 'new TreeSet<Object>().add(new Object()) → ClassCastException'], hl: [1, 2] } }, note: 'Set<String> s = new TreeSet<>(Comparator.nullsFirst(Comparator.naturalOrder())); s.add(null);   // ok', m: ['0', 'sorted', 'throws'] },
    { tag: 'CONCEPT', n: 'Set algebra', h: 'Union, intersection, difference: copy first, then mutate',
      p: ['The bulk `Collection` methods are set algebra: `a.addAll(b)` is union, `a.retainAll(b)` intersection, `a.removeAll(b)` difference, and `a.containsAll(b)` tests “b ⊆ a”. Each returns `true` if `a` changed. They all **mutate `a`**, so the idiom is to copy first: `Set<String> both = new HashSet<>(a); both.retainAll(b);`. Symmetric difference is a union minus an intersection.',
        'Costs depend on the argument: `a.removeAll(b)` calls `b.contains` or `a.contains` depending on sizes, so pass a set, not a list, as `b`. `retainAll` always asks `b.contains` for each element of `a`; with a `List` argument that is O(n·m). For read-only views without copying, streams work too: `a.stream().filter(b::contains).collect(toSet())`. Choose `TreeSet` copies when the result should be sorted.'],
      c: ['tip', 'Copy, then mutate: new TreeSet<>(a).retainAll(b) leaves a and b intact.'], on: ['ops'], f: [['hash', 'ops', 'good', 'copy'], ['ops', 'tree', 'good', 'sorted result']], o: { mem: { c: ['a = [1, 2, 3]   b = [2, 3, 4]', 'union [1, 2, 3, 4]   ∩ [2, 3]   a − b [1]', 'symmetric difference [1, 4]'], hl: [1] } }, note: 'Set<Integer> union = new TreeSet<>(a); union.addAll(b);', m: ['4', 'sorted', 'O(n)'] },
    { tag: 'CASE', n: 'De-duplication', h: 'De-duplicating: keep first, keep last, or report repeats',
      p: ['Keep the first occurrence in order: `new ArrayList<>(new LinkedHashSet<>(list))`, or `list.stream().distinct().toList()`, which uses a `LinkedHashSet`-like tracker internally. Report repeats while scanning: `if (!seen.add(x)) duplicates.add(x);` turns the boolean from `add` into the test. Both are O(n) with hashing, compared with O(n²) for the nested-loop version beginners write.',
        'Keep the **last** occurrence instead: walk the list in reverse into a `LinkedHashSet` and reverse again, or (Java 21) call `set.addLast(x)` for every element, which moves an existing element to the end. De-duplicate by a key rather than the whole object with a `Set` of keys: `seenEmails.add(user.email())` as the filter. Sorting and de-duplicating at once is just `new TreeSet<>(list)`.'],
      c: ['key', 'seen.add(x) returns false for a repeat: the cheapest duplicate detector there is.'], on: ['linked', 'ops'], o: { mem: { c: ['[b, a, b, c, a]', 'keep first → [b, a, c]', 'keep last  → [b, c, a]   repeats → [b, a]'], hl: [1, 2] } }, note: 'List<String> unique = list.stream().distinct().toList();   // first occurrence, in order', m: ['3', 'insertion', 'O(n)'] },
    { tag: 'VERSION', n: 'Set.of', h: '`Set.of` and `Set.copyOf`: immutable, no nulls, no duplicates, no fixed order', v: 'Java 9 / 10',
      p: ['`Set.of(e1, e2, …)` (Java 9) returns a compact unmodifiable set: every mutator throws `UnsupportedOperationException`, `null` throws `NullPointerException`, and **duplicate arguments throw `IllegalArgumentException`**, because a literal with a duplicate is assumed to be a bug. `Set.copyOf(collection)` (Java 10) makes an unmodifiable copy, silently dropping duplicates, and returns the argument itself if it is already such a set.',
        'Their iteration order is deliberately unspecified and **randomised per JVM run** with a salt, so code that accidentally relied on order fails in testing rather than in production. Never print a `Set.of` in output that must be stable; copy into a `TreeSet` first. `Collections.unmodifiableSet(s)` is different: a read-only **view** that still reflects later changes to `s`.'],
      c: ['warn', 'Set.of("a", "a") throws IllegalArgumentException; Set.copyOf(list) just drops the duplicate.'], on: ['hash'], bad: ['ops'], o: { mem: { c: ['Set.of("a", "a") → IllegalArgumentException', 'Set.of("a", null) → NullPointerException', 'Set.copyOf(List.of("a", "a")) → [a]', 'iteration order: random per JVM run'], hl: [0, 3] } }, note: 'static final Set<String> ADMIN_ROLES = Set.of("ADMIN", "OWNER");   // constant, immutable', m: ['2', 'random', 'O(1)'] },
    { tag: 'CONCEPT', n: 'Special sets', h: '`EnumSet` and sets that are safe across threads',
      p: ['`EnumSet` stores enum constants as bits: up to 64 constants fit in one `long` (`RegularEnumSet`), larger enums use a `long[]` (`JumboEnumSet`). `contains` and `add` are single bit operations, iteration follows declaration order, and factories read well: `EnumSet.of(MON, FRI)`, `EnumSet.range(MON, FRI)`, `EnumSet.complementOf(weekend)`, `EnumSet.allOf(Day.class)`. It is the fastest and smallest set there is; prefer it whenever the elements are an enum.',
        'For threads: `ConcurrentHashMap.newKeySet()` gives a concurrent hash set; `ConcurrentSkipListSet` a concurrent sorted set; `CopyOnWriteArraySet` copies its array on every write and suits small, read-mostly sets such as listener lists. `Collections.newSetFromMap(map)` turns any map into a set, for example a `WeakHashMap` for a set that does not keep its elements alive.'],
      c: ['tip', 'Enum elements? EnumSet. Many threads? ConcurrentHashMap.newKeySet().'], on: ['hash', 'tree'], dim: ['linked'], o: { mem: { c: ['EnumSet.of(MON, WED) → bits 0b101', 'EnumSet.complementOf(weekend) → MON..FRI', 'ConcurrentHashMap.newKeySet() → thread-safe'], hl: [0] } }, note: 'Set<Day> workdays = EnumSet.range(Day.MON, Day.FRI);', m: ['5', 'declaration', 'O(1)'] },
    { tag: 'TRADE-OFF', n: 'Choosing', h: 'Trade-off: speed, order and memory side by side',
      p: ['`HashSet` is the default: fastest general-purpose set, no order. `LinkedHashSet` costs two extra references per element (about 8–16 bytes with compressed pointers) and buys insertion order and a fast `getFirst`. `TreeSet` costs a tree node per element (parent, left, right, colour) and O(log n) operations, and buys sorting, ranges and navigation. For hot paths on primitive values, libraries such as Eclipse Collections or fastutil avoid boxing altogether.',
        'Decide by the question you will ask the set. “Have I seen this?” → `HashSet`. “What were they, in the order they came?” → `LinkedHashSet`. “What is the smallest / the next after x / everything between a and b?” → `TreeSet`. Is the element an enum? → `EnumSet`. Is it a constant? → `Set.of`. Shared by threads? → a concurrent set.'],
      c: ['key', 'Ask: membership only, arrival order, or sorted queries? That picks Hash, LinkedHash or Tree.'], on: ['hash', 'linked', 'tree'], note: 'membership → HashSet   ·   arrival order → LinkedHashSet   ·   sorted / ranges → TreeSet', m: ['n', 'varies', 'O(1)/O(log n)'],
      table: [['Set', 'Order', 'add/contains', 'null', 'Backed by'], ['HashSet', 'none (bucket)', 'O(1) avg', 'one', 'HashMap'], ['LinkedHashSet', 'insertion', 'O(1) avg', 'one', 'LinkedHashMap'], ['TreeSet', 'sorted', 'O(log n)', 'no (natural order)', 'TreeMap'], ['EnumSet', 'declaration', 'O(1) bit op', 'no', 'long / long[]'], ['Set.of', 'random per run', 'O(1)', 'no', 'compact array']] },
    { tag: 'INTERVIEW', n: 'The answer', h: 'Interview: “How does a HashSet guarantee uniqueness?”',
      p: ['“A `HashSet` is backed by a `HashMap` where the elements are the keys and every value is one shared dummy object. `add(e)` calls `map.put(e, PRESENT)`; the map hashes `e`, finds its bucket, and compares with existing keys by hash and then `equals`. If an equal key is already there, `put` returns the old value, so `add` returns `false` and nothing is added. So uniqueness is exactly as good as the element’s `equals` and `hashCode`.”',
        'Follow-ups to expect: “What if I override only `equals`?” (duplicates get in), “What if I mutate an element?” (it can no longer be found or removed), “How is `TreeSet` different?” (it uses `compareTo`, sorted, O(log n), no `null`), and “How do you keep insertion order?” (`LinkedHashSet`). Mention the `BigDecimal` example to show you know sorted sets ignore `equals`.'],
      c: ['key', 'HashSet uniqueness = HashMap key uniqueness = hashCode + equals.'], on: ['hash'], f: [['hash', 'tree', 'bad', 'compareTo, not equals']], note: 'add(e) → map.put(e, PRESENT) == null → true only if no equal key existed', m: ['n', '—', 'O(1)'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: three sets, three backing maps',
      p: ['`HashSet`, `LinkedHashSet` and `TreeSet` are wrappers over `HashMap`, `LinkedHashMap` and `TreeMap`, so everything you know about those maps transfers: hashing rules and O(1) average for the first two, red-black trees and O(log n) for the third. Equality is `equals`/`hashCode` for hash sets and `compare == 0` for tree sets, which can disagree.',
        'Copy before set algebra, use `seen.add(x)` to detect repeats, use `Set.of` for constants (no nulls, no duplicate literals, random order), `EnumSet` for enums and concurrent sets for threads. When output order matters, `LinkedHashSet` or `TreeSet`, never a plain `HashSet`.'],
      c: ['key', 'Pick by question: seen-before (Hash), arrival order (LinkedHash), sorted/range (Tree), enum (EnumSet).'], on: ['hash', 'linked', 'tree', 'ops'], note: 'HashSet → HashMap · LinkedHashSet → LinkedHashMap · TreeSet → TreeMap', m: ['n', 'per class', 'O(1)/O(log n)'],
      table: [['Task', 'Code'], ['Unique, any order', 'new HashSet<>(list)'], ['Unique, first-seen order', 'new LinkedHashSet<>(list)'], ['Unique, sorted', 'new TreeSet<>(list)'], ['Intersection (no mutation)', 'var r = new HashSet<>(a); r.retainAll(b);'], ['Is b a subset of a?', 'a.containsAll(b)'], ['Detect repeats', 'if (!seen.add(x)) …'], ['Constant set', 'Set.of(...) (no null, no duplicates)']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.math.BigDecimal;
import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<String> in = List.of("pear", "apple", "fig", "apple", "kiwi");
        Set<String> hash = new HashSet<>(in);
        Set<String> linked = new LinkedHashSet<>(in);
        Set<String> tree = new TreeSet<>(in);
        System.out.println("HashSet       " + hash);
        System.out.println("LinkedHashSet " + linked);
        System.out.println("TreeSet       " + tree);
        System.out.println("all equal? " + (hash.equals(linked) && linked.equals(tree)));
        System.out.println("add apple again: " + linked.add("apple") + " " + linked);

        // Set algebra on copies
        Set<Integer> a = Set.of(1, 2, 3), b = Set.of(2, 3, 4);
        Set<Integer> union = new TreeSet<>(a); union.addAll(b);
        Set<Integer> both = new TreeSet<>(a); both.retainAll(b);
        Set<Integer> onlyA = new TreeSet<>(a); onlyA.removeAll(b);
        System.out.println("union " + union + " intersection " + both + " a-b " + onlyA);

        // compareTo vs equals
        List<BigDecimal> money = List.of(new BigDecimal("1.0"), new BigDecimal("1.00"));
        System.out.println("BigDecimal HashSet " + new HashSet<>(money).size()
                + ", TreeSet " + new TreeSet<>(money).size());
        Set<String> ci = new TreeSet<>(String.CASE_INSENSITIVE_ORDER);
        ci.addAll(List.of("Apple", "apple", "APPLE", "Banana"));
        System.out.println("case-insensitive " + ci);

        // Detect repeats
        Set<String> seen = new HashSet<>();
        List<String> repeats = new ArrayList<>();
        for (String s : List.of("b", "a", "b", "c", "a")) if (!seen.add(s)) repeats.add(s);
        System.out.println("repeats " + repeats);

        try {
            Set.of("x", "x");
        } catch (IllegalArgumentException e) {
            System.out.println("Set.of duplicate -> IllegalArgumentException");
        }
        try {
            new TreeSet<String>().add(null);
        } catch (NullPointerException e) {
            System.out.println("TreeSet.add(null) -> NullPointerException");
        }
    }
}`, out: `HashSet       [apple, pear, kiwi, fig]
LinkedHashSet [pear, apple, fig, kiwi]
TreeSet       [apple, fig, kiwi, pear]
all equal? true
add apple again: false [pear, apple, fig, kiwi]
union [1, 2, 3, 4] intersection [2, 3] a-b [1]
BigDecimal HashSet 2, TreeSet 1
case-insensitive [Apple, Banana]
repeats [b, a]
Set.of duplicate -> IllegalArgumentException
TreeSet.add(null) -> NullPointerException` },
  quiz: [
    ['What does `HashSet.add` return when an equal element is already present?', ['true', 'false', 'It throws'], 1, 'add returns false and leaves the set unchanged.'],
    ['`new BigDecimal("1.0")` and `new BigDecimal("1.00")` go into a TreeSet. What is its size?', ['1', '2', 'It throws'], 0, 'compareTo returns 0, so the TreeSet sees a duplicate even though equals is false.'],
    ['Which set keeps first-seen order?', ['HashSet', 'TreeSet', 'LinkedHashSet'], 2, 'LinkedHashSet links entries in insertion order.'],
  ],
  cheat: ['HashSet = HashMap<E, PRESENT>: O(1) avg, no order, one null.', 'LinkedHashSet = LinkedHashMap: insertion order; re-add keeps position; addFirst/addLast (21) move.', 'TreeSet = TreeMap: sorted, O(log n), first/last/floor/ceiling/subSet; no null with natural order.', 'Sorted sets use compare == 0 as “duplicate” (BigDecimal 1.0 vs 1.00, comparing(age)).', 'Algebra mutates: copy, then addAll (∪), retainAll (∩), removeAll (−); containsAll = subset.', 'if (!seen.add(x)) → repeat. new LinkedHashSet<>(list) → dedupe keeping order.', 'Set.of: immutable, no null, duplicate literal → IllegalArgumentException, random order per run. Set.copyOf drops duplicates.', 'EnumSet for enums; ConcurrentHashMap.newKeySet(), CopyOnWriteArraySet, ConcurrentSkipListSet for threads.'],
}),
'linkedhashmap-lru': lesson({
  min: 22,
  learn: ['Explain how `LinkedHashMap` threads a doubly linked list through `HashMap` entries', 'Switch between insertion order and access order, and know which calls count as an access', 'Override `removeEldestEntry` to build a bounded LRU cache in a few lines', 'Build an O(1) LRU cache from scratch with a hash map and a doubly linked list (the interview version)', 'Explain why an access-ordered map needs locking even for reads, and when to reach for Caffeine', 'Use the Java 21 `SequencedMap` methods: `firstEntry`, `pollFirstEntry`, `putFirst`, `reversed`'],
  met: ['Capacity', 'Entries', 'get cost'],
  boxes: [['hash', 'HashMap part', 'grid', 'O(1) lookup'], ['list', 'Doubly linked list', 'route', 'head ⇄ … ⇄ tail'], ['order', 'accessOrder', 'clock', 'false: insertion · true: access'], ['evict', 'removeEldestEntry', 'cut', 'evict head when full']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'LRU CACHE, CAPACITY 3', c: ['head (eldest) → a ⇄ b ⇄ c ← tail (youngest)', 'get(a)  → b ⇄ c ⇄ a', 'put(d)  → c ⇄ a ⇄ d   (b evicted)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Keep the 1000 most recently used items, in O(1)',
      p: ['A service resolves product ids to product records, and the database round trip costs 5 ms. Most traffic hits a small set of hot products, so a cache of the last 1000 used records would absorb most lookups. When the cache is full, the entry to throw away is the **least recently used** one: the product nobody has asked about for the longest time. That policy is LRU, and “design an LRU cache” is one of the most common interview coding questions.',
        'You need two things at once: O(1) lookup by key (a hash map) and O(1) “move to most recent” and “remove least recent” (a linked list). Java ships exactly that combination as `LinkedHashMap`, with a hook for eviction. This lesson builds the cache with it, then from scratch, and covers order rules, threads and the Java 21 additions.'],
      c: ['key', 'LRU = hash map for lookup + linked list for recency; LinkedHashMap is both.'], on: ['hash', 'list'], o: { mem: { hl: [0] } }, note: 'Map<Long, Product> cache = new LruCache<>(1000);   // evicts the least recently used', m: ['1000', '0', 'O(1)'] },
    { tag: 'THEORY', n: 'Structure', h: 'Theory: a `HashMap` whose entries also form a doubly linked list',
      p: ['`LinkedHashMap<K,V>` extends `HashMap<K,V>`. Its entry class `LinkedHashMap.Entry` extends `HashMap.Node` with two extra fields, `before` and `after`, and the map keeps `head` (the eldest entry) and `tail` (the youngest). The hash table still does lookups exactly as in lesson 1; the list only defines iteration order and gives O(1) access to both ends.',
        'HashMap has hook methods, `afterNodeAccess`, `afterNodeInsertion` and `afterNodeRemoval`, that do nothing in `HashMap` and are overridden in `LinkedHashMap` to maintain the list. Iteration walks from `head` along `after`, so it costs O(size) instead of O(capacity) and never visits empty buckets. The price is two references per entry, about 8 bytes with compressed oops.'],
      c: ['tip', 'Lookups use the hash table; order and eviction use the linked list.'], on: ['hash', 'list'], f: [['hash', 'list', 'good', 'each Node also has before/after']], o: { mem: { c: ['Entry extends HashMap.Node { Entry before, after; }', 'head = eldest   tail = youngest', 'iteration: head → after → … → tail'], hl: [0] } }, note: 'static class Entry<K,V> extends HashMap.Node<K,V> { Entry<K,V> before, after; }', m: ['16', '3', 'O(1)'] },
    { tag: 'CONCEPT', n: 'Insertion order', h: 'Insertion order: the default, and re-putting does not move a key',
      p: ['`new LinkedHashMap<>()` iterates in the order keys were **first** inserted. `put` on an existing key replaces the value in place: the key keeps its position. To move a key to the end you remove it and put it again. This is the order Jackson and most JSON libraries use when they deserialise an object into a `Map`, which is why JSON round trips keep field order.',
        'Insertion order makes output stable and readable: reports, configuration dumps, HTTP headers, word counts in first-seen order. `Collectors.toMap` returns a `HashMap` by default; pass `LinkedHashMap::new` as the map factory when the order of the stream should survive. `LinkedHashMap.newLinkedHashMap(n)` (Java 19) presizes for `n` entries.'],
      c: ['key', 'put(existing key) keeps its slot; remove + put moves it to the end.'], on: ['list'], o: { mem: { c: ['put(x, 1), put(y, 2) → {x=1, y=2}', 'put(x, 3) → {x=3, y=2} (x stays first)', 'remove(x); put(x, 3) → {y=2, x=3}'], hl: [1] } }, note: 'Map<String, Integer> m = new LinkedHashMap<>(); m.put("x", 1); m.put("y", 2); m.put("x", 3);   // {x=3, y=2}', m: ['16', '2', 'O(1)'] },
    { tag: 'CONCEPT', n: 'Access order', h: 'Access order: every read moves the key to the tail',
      p: ['The three-argument constructor `new LinkedHashMap<>(16, 0.75f, true)` switches on **access order**. Now each access moves the entry to the tail, so the head is always the least recently used entry. Accesses are `get`, `getOrDefault`, `put` (new or existing key), `putIfAbsent`, `replace`, `compute`, `computeIfAbsent`, `computeIfPresent` and `merge`.',
        'Some calls are **not** accesses: `containsKey`, `containsValue`, iterating `keySet()`, `values()` or `entrySet()`, and reading through the collection views. A frequent bug is a cache that checks `containsKey` and then reads with an iterator, never refreshing recency. Java 21’s `putFirst` and `putLast` also work on access-ordered maps and place the entry explicitly.'],
      c: ['warn', 'containsKey does not count as an access; get and put do.'], on: ['list', 'order'], f: [['order', 'list', 'good', 'move accessed entry to tail']], o: { mem: { c: ['{a, b, c}  containsKey(a) → {a, b, c}', 'get(a) → {b, c, a}', 'getOrDefault(b, 0) → {c, a, b}'], hl: [1] } }, note: 'new LinkedHashMap<>(16, 0.75f, true)   // initialCapacity, loadFactor, accessOrder', m: ['16', '3', 'O(1)'] },
    { tag: 'PROBLEM', n: 'Read = write', h: 'In access order, `get` is a structural modification',
      p: ['Because `get` relinks the list, it increments `modCount` in an access-ordered map. Code that iterates the keys and calls `get` for each one, `for (K k : m.keySet()) use(m.get(k));`, throws `ConcurrentModificationException` on the second iteration. Iterate `entrySet()` instead: reading `e.getValue()` is not an access.',
        'The same fact has a bigger consequence for threads: in an access-ordered map **every read is a write**. A `ReentrantReadWriteLock` with `get` under the read lock is broken, since two readers relink the list at the same time and can corrupt it. Either every operation takes an exclusive lock, or you use a cache designed for concurrency (step 10).'],
      c: ['warn', 'Access-ordered map: loop over entrySet, never keySet + get; and never call get under a read lock.'], bad: ['list', 'order'], o: { mem: { c: ['for (k : keySet()) get(k) → ConcurrentModificationException', 'for (e : entrySet()) e.getValue() → fine', 'get() under a read lock → corrupted list'], hl: [0] } }, note: 'for (Map.Entry<K, V> e : cache.entrySet()) use(e.getValue());   // not keySet() + get()', m: ['16', '3', 'modCount++'] },
    { tag: 'CONCEPT', n: 'Eviction hook', h: '`removeEldestEntry`: the one-method eviction policy',
      p: ['After every insertion of a **new** key (`put`, `putAll`, `computeIfAbsent`, `merge` …) `LinkedHashMap` calls the protected method `removeEldestEntry(Map.Entry<K,V> eldest)` with the head entry. The default returns `false`. Override it to return `true` and the map removes that eldest entry for you. Combined with access order, the head is the least recently used entry, so the override is a complete LRU policy.',
        'The method may also inspect the entry, for example to evict only expired values, or remove entries itself and return `false`. It is called once per insertion, so a map that is already over capacity (say after a constructor `putAll`) shrinks by one per new insertion, not all at once. It is not called for replacements, which do not change the size.'],
      c: ['key', 'removeEldestEntry returns true → the head (eldest) entry is removed after the insert.'], on: ['evict', 'list'], f: [['list', 'evict', 'bad', 'head entry passed in']], o: { mem: { c: ['put(d) → afterNodeInsertion → removeEldestEntry(head)', 'size() > capacity → true', 'head (LRU) removed'], hl: [1] } }, note: 'protected boolean removeEldestEntry(Map.Entry<K, V> eldest) { return size() > capacity; }', m: ['3', '4→3', 'O(1)'] },
    { tag: 'SOLUTION', n: 'LRU in 8 lines', h: 'An LRU cache: access order plus `removeEldestEntry`', hub: [['py', 'build-lru-cache']],
      p: ['The whole cache: `class LruCache<K, V> extends LinkedHashMap<K, V>` with a `final int capacity` field, a constructor calling `super(16, 0.75f, true)`, and `removeEldestEntry` returning `size() > capacity`. Each `get` and `put` refreshes recency; inserting the (capacity + 1)th key evicts the head. Every operation is O(1) on average.',
        'With capacity 3: put a, b, c → [a, b, c]; `get(a)` → [b, c, a]; put d → [c, a, d] with `b` evicted, because `b` was the least recently used. This version is perfectly good for single-threaded code such as memoising a recursive function or caching parsed templates in a CLI tool. The JDK Javadoc for `removeEldestEntry` shows this very example.'],
      c: ['tip', 'super(16, 0.75f, true) + removeEldestEntry(size() > capacity) = LRU cache.'], on: ['hash', 'list', 'order', 'evict'], f: [['order', 'list', 'good', 'get → tail'], ['list', 'evict', 'bad', 'overflow → drop head']], o: { mem: { hl: [0, 1, 2] } }, note: 'class LruCache<K, V> extends LinkedHashMap<K, V> { … super(16, 0.75f, true); … size() > capacity }', m: ['3', '3', 'O(1)'] },
    { tag: 'TRADE-OFF', n: 'Extend or wrap', h: 'Trade-off: extending `LinkedHashMap` leaks the whole `Map` API',
      p: ['`LruCache extends LinkedHashMap` is short, but every caller now sees `putAll`, `entrySet().remove`, `keySet()`, `containsKey` (which does not refresh recency) and the rest of `Map`, and can depend on them. It also ties your public type to a JDK class you may want to swap for Caffeine later. This is the classic “favour composition over inheritance” argument from M08.',
        'The composed version keeps a private `LinkedHashMap` field and exposes only `V get(K)`, `void put(K, V)`, `int size()`, and maybe `Optional<V> find(K)`. It is ten lines longer and changes nothing at run time, but the cache’s contract is now yours. In interviews, show the inheritance one-liner first, then mention the wrapper as the production shape.'],
      c: ['tip', 'Production caches wrap the map and expose get/put only; the subclass is the quick version.'], on: ['hash', 'list'], dim: ['evict'], o: { mem: { c: ['extends: callers see 25+ Map methods', 'wraps: callers see get, put, size', 'swap to Caffeine later: no caller changes'], hl: [1] } }, note: 'final class Cache<K, V> { private final LinkedHashMap<K, V> map = …; V get(K k) {…} void put(K k, V v) {…} }', m: ['3', '3', 'O(1)'] },
    { tag: 'CASE', n: 'From scratch', h: 'The interview version: hash map + hand-made doubly linked list',
      p: ['Interviewers often forbid `LinkedHashMap`. The standard design: a `HashMap<K, Node>` for lookup and a doubly linked list of `Node(key, value, prev, next)` with two **sentinel** nodes, `head` and `tail`, so insertions and removals never special-case an empty list. `get(k)`: look up the node, unlink it, relink it before `tail`, return its value. `put(k, v)`: update and move if present; otherwise create a node, add it before `tail`, and if over capacity unlink `head.next` and remove its key from the map.',
        'Each node stores its key precisely so that eviction can remove it from the map. All operations are O(1): one hash lookup plus a constant number of pointer changes. Typical bugs: forgetting to update the map on eviction, not moving the node on `get`, and off-by-one capacity checks. The code tab below includes this version with a tiny trace.'],
      c: ['key', 'Sentinel head and tail remove every null check; the node keeps its key for eviction.'], on: ['hash', 'list'], f: [['hash', 'list', 'good', 'map.get(k) → node → unlink, add before tail']], o: { mem: { c: ['head ⇄ [a] ⇄ [b] ⇄ [c] ⇄ tail', 'get(a): unlink a, insert before tail', 'evict: node = head.next; unlink; map.remove(node.key)'], hl: [1, 2] } }, note: 'void addBeforeTail(Node n) { n.prev = tail.prev; n.next = tail; tail.prev.next = n; tail.prev = n; }', m: ['3', '3', 'O(1)'] },
    { tag: 'PROBLEM', n: 'Threads', h: 'Concurrent LRU: lock everything, or use Caffeine',
      p: ['`Collections.synchronizedMap(new LruCache<>(1000))` makes each call atomic with one lock, which is correct (every read is a write) but serialises all traffic. Compound actions such as “get, and if absent load and put” still need an explicit `synchronized (cache)` block or the loader runs twice. For a small, low-traffic cache that is fine.',
        'For real concurrency, use **Caffeine** (`com.github.ben-manes.caffeine`), the de-facto Java cache and Spring Boot’s default cache provider. It records accesses in lock-free ring buffers and replays them in batches, and uses the W-TinyLFU policy, which beats pure LRU hit rates by also weighing frequency. It adds size and time-based expiry, refresh-after-write, async loading and statistics: `Caffeine.newBuilder().maximumSize(10_000).expireAfterWrite(Duration.ofMinutes(5)).build()`.'],
      c: ['warn', 'ReadWriteLock + access-ordered LinkedHashMap is a bug: get mutates. Use one lock or Caffeine.'], bad: ['list'], on: ['hash'], o: { mem: { c: ['synchronizedMap(lru) → correct, one lock', 'readLock + get → list corruption', 'Caffeine: W-TinyLFU, expiry, async, stats'], hl: [1] } }, note: 'LoadingCache<Long, Product> c = Caffeine.newBuilder().maximumSize(10_000).build(repo::find);', m: ['10 000', 'n', 'O(1)'] },
    { tag: 'VERSION', n: 'SequencedMap', h: 'Java 21: `LinkedHashMap` is a `SequencedMap`', v: 'Java 21',
      p: ['JEP 431 made `LinkedHashMap` implement `SequencedMap`: `firstEntry()` and `lastEntry()` peek at the ends, `pollFirstEntry()` and `pollLastEntry()` remove and return them, `putFirst(k, v)` and `putLast(k, v)` insert or **relocate** a key to an end, and `reversed()` returns a reverse-ordered view. `sequencedKeySet()`, `sequencedValues()` and `sequencedEntrySet()` return views with `getFirst`/`reversed` of their own.',
        'For an LRU cache, `firstEntry()` is the next eviction candidate and `pollFirstEntry()` evicts it manually, which helps when evicting by total weight rather than count: `while (weight > max) weight -= cost(cache.pollFirstEntry().getValue());`. The entries returned by `firstEntry`/`pollFirstEntry` are immutable snapshots: `setValue` throws.'],
      c: ['tip', 'pollFirstEntry() evicts the LRU entry by hand; handy for weight-based limits.'], on: ['list'], o: { mem: { c: ['firstEntry() → eldest   lastEntry() → youngest', 'pollFirstEntry() → remove eldest', 'putFirst(k, v) / putLast(k, v) → relocate'], hl: [0, 1] } }, note: 'Map.Entry<Long, Product> next = cache.firstEntry();   // Java 21: the LRU candidate', m: ['3', '3', 'O(1)'] },
    { tag: 'BRIDGE', n: 'Other policies', h: 'LRU is one policy: LFU, FIFO and TTL in a sentence each', hub: [['sys', 'eviction-policies'], ['sys', 'lld-lru-cache']],
      p: ['**FIFO** evicts the oldest insertion regardless of use: a `LinkedHashMap` in insertion order plus `removeEldestEntry`. **LRU** evicts the least recently used: access order. **LFU** evicts the least frequently used: needs a count per key and buckets of keys per count (O(1) with a map of linked sets). **TTL** evicts entries older than a time limit, usually combined with a size bound.',
        'LRU suffers from scans: one pass over a million cold keys flushes the hot set. LFU suffers from stale popularity: yesterday’s hot key never leaves. Caffeine’s W-TinyLFU combines a small LRU window with a frequency sketch to get the best of both. The system design course covers the policies and a thread-safe LLD design in depth; the Java side is the data structures above.'],
      c: ['key', 'FIFO = insertion order, LRU = access order, LFU = counts, TTL = timestamps.'], on: ['evict'], dim: ['hash'], note: 'FIFO: new LinkedHashMap<>() + removeEldestEntry   ·   LRU: accessOrder = true', m: ['n', 'n', 'O(1)'] },
    { tag: 'INTERVIEW', n: 'The answer', h: 'Interview: “Design an LRU cache with O(1) get and put”',
      p: ['Start with requirements: fixed capacity, `get(key)` returns the value or a miss and marks the key most recent, `put` inserts or updates and evicts the least recent when full, both O(1). Then the design: a hash map from key to node for O(1) lookup, and a doubly linked list ordered by recency with sentinel head and tail for O(1) move and evict. Each node stores its key so eviction can remove the map entry.',
        'Then mention the shortcut: “in Java, `LinkedHashMap` with `accessOrder = true` and `removeEldestEntry` returning `size() > capacity` is exactly this structure”. Close with production concerns: thread safety (every read is a write, so one lock, or Caffeine), memory per entry, scan resistance (W-TinyLFU), and expiry. Write the from-scratch version cleanly if asked; it is about 40 lines.'],
      c: ['key', 'Map + doubly linked list + sentinels; then name LinkedHashMap and Caffeine.'], on: ['hash', 'list', 'evict'], note: 'get: map → node → move to tail   ·   put: insert at tail → size > cap → remove head.next', m: ['cap', 'n', 'O(1)'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: ordering modes and the cache recipe',
      p: ['`LinkedHashMap` is a `HashMap` plus a doubly linked list through its entries. In insertion order (the default) it gives predictable iteration; with `accessOrder = true` every `get`/`put` moves the entry to the tail, so the head is the least recently used. `removeEldestEntry` is the eviction hook called after each new insertion.',
        'Those two features make an LRU cache in a few lines; the interview version builds the same structure by hand. Remember the traps: `containsKey` is not an access, `get` is a structural change (CME, read locks), and inheritance exposes the whole `Map`. For concurrent production caches use Caffeine.'],
      c: ['key', 'accessOrder = true + removeEldestEntry(size() > cap) = LRU; Caffeine for production.'], on: ['hash', 'list', 'order', 'evict'], note: 'new LinkedHashMap<>(16, 0.75f, true) { protected boolean removeEldestEntry(Map.Entry<K, V> e) { return size() > cap; } }', m: ['cap', 'cap', 'O(1)'],
      table: [['Need', 'Use'], ['Stable insertion order', 'new LinkedHashMap<>()'], ['Recency order', 'new LinkedHashMap<>(16, 0.75f, true)'], ['Bounded LRU', 'access order + removeEldestEntry'], ['Bounded FIFO', 'insertion order + removeEldestEntry'], ['Peek / evict by hand (21)', 'firstEntry(), pollFirstEntry()'], ['Iterate an access-ordered map', 'entrySet(), not keySet() + get'], ['Concurrent cache', 'Caffeine (or synchronizedMap for low traffic)']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;

class LruCache<K, V> extends LinkedHashMap<K, V> {
    private final int capacity;

    LruCache(int capacity) {
        super(16, 0.75f, true);          // accessOrder = true
        this.capacity = capacity;
    }

    @Override
    protected boolean removeEldestEntry(Map.Entry<K, V> eldest) {
        boolean evict = size() > capacity;
        if (evict) System.out.println("  evict " + eldest.getKey());
        return evict;
    }
}

public class Main {
    public static void main(String[] args) {
        LruCache<String, Integer> cache = new LruCache<>(3);
        cache.put("a", 1);
        cache.put("b", 2);
        cache.put("c", 3);
        System.out.println("start      " + cache.keySet());
        cache.containsKey("a");
        System.out.println("containsKey" + " " + cache.keySet());
        cache.get("a");
        System.out.println("get a      " + cache.keySet());
        cache.put("d", 4);
        System.out.println("put d      " + cache.keySet());
        cache.put("c", 30);
        System.out.println("put c      " + cache.keySet() + " eldest=" + cache.firstEntry());

        Map<String, Integer> insertion = new LinkedHashMap<>();
        insertion.put("x", 1);
        insertion.put("y", 2);
        insertion.put("x", 3);
        System.out.println("insertion  " + insertion);

        try {
            for (String k : cache.keySet()) cache.get(k);
        } catch (ConcurrentModificationException e) {
            System.out.println("keySet + get in access order -> ConcurrentModificationException");
        }
    }
}`, out: `start      [a, b, c]
containsKey [a, b, c]
get a      [b, c, a]
  evict b
put d      [c, a, d]
put c      [a, d, c] eldest=a=1
insertion  {x=3, y=2}
keySet + get in access order -> ConcurrentModificationException` },
  codes: [
    { title: 'JAVA', name: 'Main.java', note: 'The interview version: HashMap + hand-made doubly linked list with sentinels.', src: `import java.util.*;

class Lru<K, V> {
    private final class Node {
        K key; V value; Node prev, next;
        Node(K key, V value) { this.key = key; this.value = value; }
    }

    private final int capacity;
    private final Map<K, Node> map = new HashMap<>();
    private final Node head = new Node(null, null), tail = new Node(null, null);

    Lru(int capacity) {
        this.capacity = capacity;
        head.next = tail;
        tail.prev = head;
    }

    private void unlink(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }

    private void addBeforeTail(Node n) {
        n.prev = tail.prev; n.next = tail;
        tail.prev.next = n; tail.prev = n;
    }

    V get(K key) {
        Node n = map.get(key);
        if (n == null) return null;
        unlink(n);
        addBeforeTail(n);
        return n.value;
    }

    void put(K key, V value) {
        Node n = map.get(key);
        if (n != null) { n.value = value; unlink(n); addBeforeTail(n); return; }
        n = new Node(key, value);
        map.put(key, n);
        addBeforeTail(n);
        if (map.size() > capacity) {
            Node lru = head.next;
            unlink(lru);
            map.remove(lru.key);
        }
    }

    List<K> order() {
        List<K> keys = new ArrayList<>();
        for (Node n = head.next; n != tail; n = n.next) keys.add(n.key);
        return keys;
    }
}

public class Main {
    public static void main(String[] args) {
        Lru<Integer, String> lru = new Lru<>(2);
        lru.put(1, "one");
        lru.put(2, "two");
        System.out.println(lru.get(1) + " " + lru.order());
        lru.put(3, "three");             // evicts 2
        System.out.println(lru.get(2) + " " + lru.order());
        lru.put(1, "ONE");
        System.out.println(lru.get(1) + " " + lru.order());
    }
}`, out: `one [2, 1]
null [1, 3]
ONE [3, 1]` },
  ],
  quiz: [
    ['Which constructor argument turns on access order?', ['The third: accessOrder = true', 'The load factor 1.0', 'None; call setAccessOrder'], 0, 'new LinkedHashMap<>(16, 0.75f, true) orders entries by recency of access.'],
    ['What does `removeEldestEntry` receive?', ['The newest entry', 'The head (eldest) entry', 'A random entry'], 1, 'It is passed the eldest entry; return true to remove it.'],
    ['In an access-ordered LinkedHashMap, which call does NOT move the key to the tail?', ['get', 'put on an existing key', 'containsKey'], 2, 'containsKey is not an access.'],
  ],
  cheat: ['LinkedHashMap = HashMap + doubly linked list (before/after); head = eldest, tail = youngest.', 'Default insertion order: re-put keeps position; remove + put moves to end.', 'new LinkedHashMap<>(16, 0.75f, true) → access order: get, getOrDefault, put, compute*, merge move to tail; containsKey and iteration do not.', 'removeEldestEntry(eldest) runs after each new insert: return size() > cap → LRU.', 'Access order: get modifies → iterate entrySet (keySet + get → CME); read locks are unsafe.', 'From scratch: HashMap<K, Node> + doubly linked list with sentinel head/tail; node stores key.', 'Java 21 SequencedMap: firstEntry, lastEntry, pollFirstEntry, putFirst, putLast, reversed.', 'Production/concurrent: Caffeine (W-TinyLFU, expiry, async); synchronizedMap for low traffic.'],
}),
'treemap-navigable': lesson({
  min: 24,
  learn: ['Explain why a plain binary search tree can degrade and how red-black rules keep `TreeMap` at O(log n)', 'Use the navigation methods: `floorKey`, `ceilingKey`, `lowerKey`, `higherKey` and their `Entry` versions', 'Slice a map with `headMap`, `tailMap` and `subMap`, knowing the inclusive/exclusive defaults and that views are live', 'Solve range problems: price tiers, booking overlaps, a consistent-hashing ring', 'Know the rules: comparator decides equality, no `null` keys, snapshot entries, Java 21 `putFirst` throws', 'Choose between `TreeMap`, `HashMap`, a sorted array and `ConcurrentSkipListMap`'],
  met: ['Keys', 'Height', 'Lookup cost'],
  boxes: [['tree', 'Red-black tree', 'graph', 'height ≤ 2·log₂(n+1)'], ['nav', 'Navigation', 'search', 'floor · ceiling · lower · higher'], ['range', 'Range views', 'filter', 'headMap · tailMap · subMap'], ['cmp', 'Comparator', 'scale', 'natural or custom order']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TreeMap<Integer, String> tiers', c: ['{0=tiny, 10=small, 50=medium, 200=large}', 'floorKey(37) = 10   ceilingKey(37) = 50', 'headMap(50) = {0, 10}   tailMap(50) = {50, 200}'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Questions a `HashMap` cannot answer',
      p: ['A shipping service charges by weight tier: 0–9 kg tiny, 10–49 kg small, 50–199 kg medium, 200 kg and up large. Given a parcel of 37 kg, which tier applies? A calendar must answer “which meetings start between 09:00 and 12:00?” and “does a new booking overlap the one before it?”. A hash map can only answer “what is stored under exactly this key?”; it has no idea which key is the **nearest** one below 37.',
        'Sorted maps answer nearest-key and range questions in O(log n). Java’s `TreeMap` implements `NavigableMap`, which adds `floorKey(37)` → 10 (the greatest key ≤ 37), `ceilingKey`, and live range views such as `subMap(9:00, 12:00)`. This lesson opens the red-black tree underneath, walks through the navigation API, and solves three classic range problems with it.'],
      c: ['key', 'Need “nearest key” or “all keys between a and b”? You need a sorted map.'], on: ['nav', 'range'], o: { mem: { hl: [0, 1] } }, note: 'TreeMap<Integer, String> tiers = …;   tiers.floorEntry(37).getValue();   // "small"', m: ['4', '?', 'O(log n)'] },
    { tag: 'THEORY', n: 'BST', h: 'Theory: a binary search tree, and how it degenerates',
      p: ['A binary search tree stores one key per node with the invariant: every key in the left subtree is smaller, every key in the right subtree is larger. A search starts at the root and goes left or right at each node, so it costs O(height). Sorted iteration is an in-order walk: left subtree, node, right subtree. Finding the floor of 37 means remembering the last node smaller than 37 on the way down.',
        'The catch is the height. Insert keys in random order and the height is about 2–3 × log₂ n. Insert them **already sorted** (1, 2, 3 …), which is exactly what happens with timestamps or auto-increment ids, and every new key becomes the right child of the previous one: the tree is a linked list of height n, and every operation is O(n). Balanced trees fix this by restructuring as they grow.'],
      c: ['warn', 'An unbalanced BST fed sorted keys becomes a linked list: O(n) per operation.'], on: ['tree'], bad: ['nav'], o: { mem: { c: ['random inserts → height ≈ 2–3 × log₂ n', 'sorted inserts 1, 2, 3 … → height n', 'search cost = O(height)'], hl: [1] } }, note: 'left < node < right   ·   search: go left or right until found or null', m: ['n', 'n (bad)', 'O(n)'] },
    { tag: 'THEORY', n: 'Red-black', h: 'Theory: red-black rules keep the height under 2·log₂(n + 1)',
      p: ['`TreeMap` is a red-black tree. Each node is red or black, and the rules are: the root is black; a red node never has a red child; and every path from a node down to its null leaves crosses the same number of black nodes. Together they guarantee the longest path is at most twice the shortest, so the height is at most 2·log₂(n + 1): no more than 40 levels for a million keys.',
        'After an insertion or deletion breaks a rule, the tree repairs itself locally with recolourings and **rotations** (re-hanging a parent under its child while keeping the order). An insert needs at most 2 rotations, a delete at most 3, plus O(log n) recolourings. Each `TreeMap.Entry` holds `key`, `value`, `left`, `right`, `parent` and a `boolean color`, roughly 40 bytes, more than a hash node.'],
      c: ['key', 'Red-black: root black, no red-red, equal black height → height ≤ 2·log₂(n + 1).'], on: ['tree'], o: { mem: { c: ['root black · no red parent with red child', 'same black count on every root-to-leaf path', '1 000 000 keys → height ≤ 40'], hl: [2] } }, note: 'static final class Entry<K,V> { K key; V value; Entry<K,V> left, right, parent; boolean color = BLACK; }', m: ['10⁶', '≤ 40', 'O(log n)'] },
    { tag: 'CONCEPT', n: 'TreeMap basics', h: '`TreeMap` basics: sorted keys, comparator equality, no `null` keys',
      p: ['`new TreeMap<>()` sorts keys by their natural order (`Comparable`); `new TreeMap<>(comparator)` by any `Comparator`, for example `Comparator.reverseOrder()` or `String.CASE_INSENSITIVE_ORDER`. `put`, `get`, `remove` and `containsKey` all cost O(log n), and iterating `keySet()`, `values()` or `entrySet()` always yields ascending key order. `toString` prints in that order, which makes `TreeMap` the easy way to print a map deterministically.',
        'As with `TreeSet`, the comparator alone decides whether two keys are the same: `equals` and `hashCode` are never called. A `null` key throws `NullPointerException` under natural ordering (null values are fine), and keys must be mutually comparable or `put` throws `ClassCastException`. `containsValue` is O(n): only keys are indexed.'],
      c: ['tip', 'Need a map printed in key order? new TreeMap<>(hashMap) sorts it in one line.'], on: ['tree', 'cmp'], f: [['cmp', 'tree', 'good', 'compare decides left/right/equal']], o: { mem: { c: ['new TreeMap<>(Map.of("b", 2, "a", 1)) → {a=1, b=2}', 'put(null, 1) → NullPointerException', 'containsValue → O(n) scan'], hl: [0] } }, note: 'Map<String, Integer> sorted = new TreeMap<>(counts);   // ascending keys', m: ['4', '3', 'O(log n)'] },
    { tag: 'CONCEPT', n: 'Navigation', h: 'Nearest keys: `floor`, `ceiling`, `lower`, `higher`',
      p: ['`NavigableMap` adds four nearest-key queries, each with a `…Key` version returning the key and a `…Entry` version returning the key-value pair: `floorKey(k)` is the greatest key ≤ k, `ceilingKey(k)` the least key ≥ k, `lowerKey(k)` the greatest key strictly < k, and `higherKey(k)` the least key strictly > k. Each returns `null` when no such key exists, so check before unboxing.',
        'For tiers `{0, 10, 50, 200}`: `floorKey(37)` = 10, `ceilingKey(37)` = 50, `floorKey(50)` = 50 but `lowerKey(50)` = 10, `higherKey(200)` = `null`. Each query is one descent of the tree, O(log n). `TreeSet` has the same four methods (`floor`, `ceiling`, `lower`, `higher`) on its elements.'],
      c: ['key', 'floor ≤, ceiling ≥, lower <, higher >; null when nothing qualifies.'], on: ['nav', 'tree'], f: [['tree', 'nav', 'good', 'one descent, remember best candidate']], o: { mem: { c: ['floorKey(37) = 10   ceilingKey(37) = 50', 'floorKey(50) = 50   lowerKey(50) = 10', 'higherKey(200) = null'], hl: [0, 1] } }, note: 'Map.Entry<Integer, String> tier = tiers.floorEntry(weight);   // null if weight < smallest key', m: ['4', '3', 'O(log n)'],
      table: [['Method', 'Meaning', 'k = 37', 'k = 50'], ['floorKey(k)', 'greatest ≤ k', '10', '50'], ['ceilingKey(k)', 'least ≥ k', '50', '50'], ['lowerKey(k)', 'greatest < k', '10', '10'], ['higherKey(k)', 'least > k', '50', '200']] },
    { tag: 'CONCEPT', n: 'Ends & order', h: 'Both ends, polling, and the reverse view',
      p: ['`firstKey()` / `lastKey()` throw `NoSuchElementException` on an empty map; `firstEntry()` / `lastEntry()` return `null` instead. `pollFirstEntry()` and `pollLastEntry()` remove and return the smallest or largest entry, which turns a `TreeMap` into a priority queue keyed by a sortable value with O(log n) removal of **any** key, something `PriorityQueue` cannot do cheaply.',
        '`descendingMap()` returns a live reverse-ordered view and `descendingKeySet()` the keys largest first. The entries returned by `firstEntry`, `floorEntry`, `pollFirstEntry` and friends are **immutable snapshots**: calling `setValue` throws `UnsupportedOperationException`. To change the value, `put` the key again; when iterating `entrySet()`, `setValue` does write through.'],
      c: ['warn', 'firstKey() throws on empty, firstEntry() returns null; navigation entries reject setValue.'], on: ['nav'], o: { mem: { c: ['firstEntry() = 0=tiny   lastKey() = 200', 'pollFirstEntry() → removes 0=tiny', 'descendingMap() → {200, 50, 10}'], hl: [1] } }, note: 'while (!queue.isEmpty()) process(queue.pollFirstEntry());   // smallest key first', m: ['4→3', '3', 'O(log n)'] },
    { tag: 'CONCEPT', n: 'Range views', h: '`headMap`, `tailMap`, `subMap`: live windows onto the tree',
      p: ['`headMap(to)` holds keys strictly less than `to`; `tailMap(from)` keys greater than **or equal to** `from`; `subMap(from, to)` the half-open range [from, to). The `NavigableMap` overloads take explicit flags: `subMap(from, true, to, true)` for a closed range, `headMap(to, true)` to include `to`. `TreeSet` mirrors them as `headSet`, `tailSet` and `subSet`.',
        'These are **views**, created in O(1) and backed by the original tree. Entries added to the base map inside the range appear in the view; `view.clear()` deletes those keys from the base map, which is the idiom for “drop everything older than t”: `events.headMap(cutoff).clear()`. Navigation methods work on views too: `subMap(a, b).lastKey()`.'],
      c: ['tip', 'Defaults are half-open: head excludes, tail includes, subMap = [from, to). Use the boolean overloads to be explicit.'], on: ['range', 'tree'], f: [['tree', 'range', 'good', 'view, not copy']], o: { mem: { c: ['headMap(50) = {0, 10}', 'tailMap(50) = {50, 200}', 'subMap(10, true, 50, true) = {10, 50}', 'headMap(cutoff).clear() → deletes from base'], hl: [3] } }, note: 'events.headMap(Instant.now().minusSeconds(3600)).clear();   // drop events older than an hour', m: ['4', '3', 'O(1) view'] },
    { tag: 'PROBLEM', n: 'View traps', h: 'View traps: out-of-range writes and O(k) sizes',
      p: ['A range view refuses keys outside its range: `tiers.headMap(50).put(70, "x")` throws `IllegalArgumentException: key out of range`. That protects the view’s meaning, but code that receives a `SortedMap` parameter may not know it was handed a view. If you need an independent result to keep or mutate freely, copy it: `new TreeMap<>(map.subMap(a, b))`.',
        'A view does not store its own size: `subMap(a, b).size()` counts the entries in the range, O(k), each time it is called. Calling it in a loop over a large range is quadratic. Also remember that changes to the base map show through: iterating a view while another part of the code puts into the base map throws `ConcurrentModificationException`, exactly as for the map itself.'],
      c: ['warn', 'headMap(50).put(70, …) → IllegalArgumentException; view.size() walks the range.'], bad: ['range'], o: { mem: { c: ['headMap(50).put(70, "x") → IllegalArgumentException', 'subMap(a, b).size() → O(k) every call', 'new TreeMap<>(view) → independent copy'], hl: [0] } }, note: 'SortedMap<Integer, String> copy = new TreeMap<>(tiers.headMap(50));   // safe to mutate', m: ['4', '3', 'O(k) size'] },
    { tag: 'CASE', n: 'Tiers', h: 'Case: tiers and brackets with `floorEntry`',
      p: ['Store each tier under its **lower bound**: `0 → tiny, 10 → small, 50 → medium, 200 → large`. Then `floorEntry(weight).getValue()` is the tier for any weight, with no if-chain to maintain. The same pattern serves tax brackets (income → rate), discount levels by order total, rate cards by date (`floorEntry(date)` finds the price valid on that date), and HTTP routing by longest prefix after sorting.',
        'Handle the bottom edge: below the smallest bound `floorEntry` returns `null`, so either add a sentinel bound (`Integer.MIN_VALUE`) or check for `null`. Progressive tax works the same way in reverse: `headMap(income)` lists every bracket that applies, and you sum the slice of income inside each.'],
      c: ['tip', 'Key each band by its lower bound; floorEntry(x) is the band containing x.'], on: ['nav'], o: { mem: { c: ['floorEntry(9) → 0=tiny', 'floorEntry(37) → 10=small', 'floorEntry(-1) → null (add a sentinel)'], hl: [1] } }, note: 'String tier = tiers.floorEntry(kg).getValue();   // 37 kg → "small"', m: ['4', '3', 'O(log n)'] },
    { tag: 'CASE', n: 'Bookings', h: 'Case: detect overlapping bookings with neighbours',
      p: ['Keep bookings in a `TreeMap<Integer, Integer>` from start to end (minutes since midnight). A new booking [s, e) overlaps an existing one only if its **predecessor** (the booking with the greatest start ≤ s, `floorEntry(s)`) ends after `s`, or its **successor** (the least start ≥ s, `ceilingEntry(s)`) starts before `e`. Two O(log n) lookups decide it, instead of scanning every booking.',
        'If neither overlaps, `put(s, e)`. This is LeetCode’s “My Calendar I” and a staple of interval questions, and it generalises: free-slot search walks `higherEntry` from a time, and merging intervals uses the same neighbours. Store end-exclusive intervals so back-to-back meetings (9:00–10:00, 10:00–11:00) do not count as overlapping.'],
      c: ['key', 'An interval overlaps only its floor or ceiling neighbour: check two keys, not all of them.'], on: ['nav', 'tree'], o: { mem: { c: ['booked {540=600, 660=720}   (9–10, 11–12)', 'book 600–660 → floor ends 600 ≤ 600, ceiling 660 ≥ 660 → ok', 'book 590–620 → floor 540 ends 600 > 590 → overlap'], hl: [1, 2] } }, note: 'var p = cal.floorEntry(s); var n = cal.ceilingEntry(s); boolean ok = (p == null || p.getValue() <= s) && (n == null || n.getKey() >= e);', m: ['2', '2', 'O(log n)'] },
    { tag: 'CASE', n: 'Hash ring', h: 'Case: a consistent-hashing ring is a `ceilingEntry` and a wrap-around', hub: [['sys', 'consistent-hashing']],
      p: ['Consistent hashing places servers at points on a ring of hash values, usually several virtual points per server. A key belongs to the first server point clockwise from the key’s hash. In Java the ring is a `TreeMap<Integer, String>` from point to server: `ceilingEntry(hash(key))`, and if that returns `null` (the key hashed past the last point) wrap to `firstEntry()`.',
        'Adding a server inserts its points; only keys between each new point and its predecessor move, roughly 1/n of them, instead of nearly all keys as with `hash % n`. Removing a server deletes its points and its keys fall through to the next point clockwise. A `ConcurrentSkipListMap` makes the same ring safe for concurrent lookups while membership changes. The system design course covers the theory; this is the whole Java side.'],
      c: ['key', 'Ring lookup: ceilingEntry(hash), else firstEntry() to wrap around.'], on: ['nav', 'tree'], o: { mem: { c: ['ring {100=A, 400=B, 700=C}', 'hash 250 → ceiling 400 → B', 'hash 900 → null → wrap → firstEntry 100 → A'], hl: [2] } }, note: 'var e = ring.ceilingEntry(h); String server = (e != null ? e : ring.firstEntry()).getValue();', m: ['3', '2', 'O(log n)'] },
    { tag: 'CONCEPT', n: 'Sets & threads', h: '`TreeSet` and `ConcurrentSkipListMap` share the same API',
      p: ['`TreeSet` is a `TreeMap` with dummy values, so it exposes the same navigation on elements: `floor`, `ceiling`, `lower`, `higher`, `first`, `last`, `pollFirst`, `headSet`, `tailSet`, `subSet`, `descendingSet`. `TreeMap.navigableKeySet()` returns the key set as a `NavigableSet` view if you already have the map.',
        'Neither is thread-safe. `ConcurrentSkipListMap` and `ConcurrentSkipListSet` implement the same `NavigableMap`/`NavigableSet` interfaces with a lock-free **skip list**: a sorted linked list with randomised express lanes, O(log n) expected, with weakly consistent iterators that never throw `ConcurrentModificationException`. Use them for shared order books, schedulers and leaderboards; `Collections.synchronizedSortedMap` is the coarse-lock alternative.'],
      c: ['tip', 'Same NavigableMap API, three choices: TreeMap (single thread), ConcurrentSkipListMap (concurrent), synchronizedSortedMap (simple lock).'], on: ['tree', 'nav', 'range'], o: { mem: { c: ['TreeSet = TreeMap keys: floor, ceiling, subSet', 'ConcurrentSkipListMap: lock-free, O(log n) expected', 'weakly consistent iteration, no CME'], hl: [1] } }, note: 'NavigableMap<Long, Order> book = new ConcurrentSkipListMap<>();   // shared across threads', m: ['n', '~log n', 'O(log n)'] },
    { tag: 'VERSION', n: 'SequencedMap', h: 'Java 21: `TreeMap` is a `SequencedMap`, but positions are not yours to choose', v: 'Java 21',
      p: ['Through `SortedMap`, `TreeMap` now implements `SequencedMap`: `firstEntry`, `lastEntry`, `pollFirstEntry` and `pollLastEntry` were already there, and `reversed()` returns the same kind of live reverse view as `descendingMap()`. `sequencedKeySet()` and friends return sequenced views, and `TreeSet` gains `getFirst()`, `getLast()`, `removeFirst()` and `reversed()`.',
        'What a sorted map cannot do is put a key at a position you choose: the comparator decides. So `putFirst` and `putLast` on a `TreeMap`, and `addFirst` and `addLast` on a `TreeSet`, throw `UnsupportedOperationException`. Code written against `SequencedMap` must expect that some implementations refuse those two methods.'],
      c: ['warn', 'TreeMap.putFirst / TreeSet.addFirst throw UnsupportedOperationException: order comes from the comparator.'], on: ['tree'], bad: ['cmp'], o: { mem: { c: ['reversed() ≡ descendingMap() (live view)', 'TreeSet.getFirst() = first()', 'putFirst / addFirst → UnsupportedOperationException'], hl: [2] } }, note: 'tiers.reversed().firstEntry();   // 200=large (Java 21)', m: ['4', '3', 'O(log n)'] },
    { tag: 'TRADE-OFF', n: 'Choosing', h: 'Trade-off: `TreeMap`, `HashMap`, sorted array or skip list?',
      p: ['`HashMap` wins on exact-key lookups: O(1) versus about 20 comparisons for a million `TreeMap` keys, and less memory per entry. Use `TreeMap` when you need sorted iteration, nearest keys or ranges, or when keys have a natural order but poor hash codes. Sorting a `HashMap` only when printing (`new TreeMap<>(map)`) is often cheaper than keeping a `TreeMap` all the time.',
        'For data built once and queried many times, a **sorted array** plus `Arrays.binarySearch` is smaller and faster than a tree (cache-friendly, no node objects); the insertion point it returns (`-(ip) - 1`) gives floor and ceiling. For concurrent sorted access use `ConcurrentSkipListMap`. For enum keys, `EnumMap` (next lesson) beats both.'],
      c: ['key', 'Exact keys → HashMap; order, nearest or ranges → TreeMap; static data → sorted array; threads → skip list.'], on: ['tree', 'nav', 'range', 'cmp'], note: 'int i = Arrays.binarySearch(bounds, 37);   // -(insertion point) - 1 when absent', m: ['n', 'log n', 'O(log n)'],
      table: [['Structure', 'get', 'floor / range', 'Order', 'Threads'], ['HashMap', 'O(1) avg', 'no', 'none', 'no'], ['TreeMap', 'O(log n)', 'O(log n)', 'sorted', 'no'], ['Sorted array + binarySearch', 'O(log n)', 'O(log n)', 'sorted', 'read-only OK'], ['ConcurrentSkipListMap', 'O(log n) exp.', 'O(log n)', 'sorted', 'yes, lock-free']] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: the navigable toolbox',
      p: ['`TreeMap` is a red-black tree: rotations and recolouring keep the height within 2·log₂(n + 1), so every operation is O(log n) even for sorted input. Keys stay sorted by natural order or a comparator, and that ordering alone decides key equality. `NavigableMap` adds nearest-key queries, both ends, polling and live range views.',
        'With them, brackets become `floorEntry`, overlap checks become two neighbour lookups, and a hash ring becomes `ceilingEntry` plus a wrap. Mind the edges: `null` results at the ends, half-open defaults, out-of-range view writes, O(k) view sizes, snapshot entries, and `putFirst` throwing on sorted maps.'],
      c: ['key', 'TreeMap = sorted keys + nearest-key + ranges, all O(log n).'], on: ['tree', 'nav', 'range', 'cmp'], note: 'floorEntry · ceilingEntry · headMap · tailMap · subMap · pollFirstEntry · descendingMap', m: ['n', '≤ 2·log₂(n+1)', 'O(log n)'],
      table: [['Question', 'Call'], ['Band containing x', 'floorEntry(x)'], ['Next key after x', 'higherKey(x)'], ['Keys in [a, b)', 'subMap(a, b)'], ['Keys in [a, b]', 'subMap(a, true, b, true)'], ['Drop everything before t', 'headMap(t).clear()'], ['Smallest / largest, removing', 'pollFirstEntry() / pollLastEntry()'], ['Largest first', 'descendingMap() or reversed() (21)'], ['Concurrent', 'ConcurrentSkipListMap']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        TreeMap<Integer, String> tiers = new TreeMap<>(Map.of(0, "tiny", 10, "small", 50, "medium", 200, "large"));
        System.out.println(tiers);
        for (int kg : new int[] {9, 37, 50, 500}) System.out.println(kg + " kg -> " + tiers.floorEntry(kg).getValue());
        System.out.println("floor/ceiling/lower/higher of 50: " + tiers.floorKey(50) + " " + tiers.ceilingKey(50)
                + " " + tiers.lowerKey(50) + " " + tiers.higherKey(50));
        System.out.println("head " + tiers.headMap(50) + " tail " + tiers.tailMap(50)
                + " closed " + tiers.subMap(10, true, 50, true));
        System.out.println("descending " + tiers.descendingMap().keySet() + " higherKey(200)=" + tiers.higherKey(200));
        try {
            tiers.headMap(50).put(70, "x");
        } catch (IllegalArgumentException e) {
            System.out.println("headMap(50).put(70) -> IllegalArgumentException");
        }

        // Booking overlap: start -> end, end exclusive (minutes since midnight)
        TreeMap<Integer, Integer> cal = new TreeMap<>();
        int[][] requests = {{540, 600}, {660, 720}, {600, 660}, {590, 620}, {700, 760}};
        for (int[] r : requests) {
            Map.Entry<Integer, Integer> prev = cal.floorEntry(r[0]), next = cal.ceilingEntry(r[0]);
            boolean ok = (prev == null || prev.getValue() <= r[0]) && (next == null || next.getKey() >= r[1]);
            if (ok) cal.put(r[0], r[1]);
            System.out.println("book " + r[0] + "-" + r[1] + " " + (ok ? "ok" : "overlap"));
        }
        System.out.println("calendar " + cal);

        // Consistent-hashing ring
        TreeMap<Integer, String> ring = new TreeMap<>(Map.of(100, "A", 400, "B", 700, "C"));
        for (int h : new int[] {50, 250, 400, 900}) {
            Map.Entry<Integer, String> e = ring.ceilingEntry(h);
            System.out.println("hash " + h + " -> " + (e != null ? e : ring.firstEntry()).getValue());
        }
    }
}`, out: `{0=tiny, 10=small, 50=medium, 200=large}
9 kg -> tiny
37 kg -> small
50 kg -> medium
500 kg -> large
floor/ceiling/lower/higher of 50: 50 50 10 200
head {0=tiny, 10=small} tail {50=medium, 200=large} closed {10=small, 50=medium}
descending [200, 50, 10, 0] higherKey(200)=null
headMap(50).put(70) -> IllegalArgumentException
book 540-600 ok
book 660-720 ok
book 600-660 ok
book 590-620 overlap
book 700-760 overlap
calendar {540=600, 600=660, 660=720}
hash 50 -> A
hash 250 -> B
hash 400 -> B
hash 900 -> A` },
  quiz: [
    ['For keys {0, 10, 50, 200}, what is `floorKey(37)`?', ['10', '50', '37'], 0, 'floorKey returns the greatest key less than or equal to 37.'],
    ['What does `headMap(50)` include by default?', ['Keys ≤ 50', 'Keys < 50', 'Keys ≥ 50'], 1, 'headMap(to) is exclusive of to; tailMap(from) is inclusive of from.'],
    ['Why does TreeMap stay O(log n) even with sorted inserts?', ['It shuffles keys first', 'Red-black rebalancing bounds the height at 2·log₂(n + 1)', 'It is really a hash table'], 1, 'Rotations and recolouring keep the tree balanced.'],
  ],
  cheat: ['TreeMap = red-black tree: height ≤ 2·log₂(n+1); put/get/remove/floor O(log n); insert ≤ 2 rotations.', 'Order by Comparable or Comparator; compare == 0 means same key; no null key (natural order); containsValue O(n).', 'floor ≤, ceiling ≥, lower <, higher > (Key and Entry versions); null if none.', 'firstKey/lastKey throw on empty; firstEntry/lastEntry return null; pollFirstEntry removes; entries are snapshots.', 'headMap(to) exclusive, tailMap(from) inclusive, subMap [from, to); boolean overloads; views are live.', 'View: out-of-range put → IllegalArgumentException; size() is O(k); headMap(t).clear() deletes from base.', 'Patterns: bands → floorEntry; overlap → floor/ceiling neighbours; hash ring → ceilingEntry or firstEntry.', 'Threads → ConcurrentSkipListMap; static data → sorted array + binarySearch; Java 21 putFirst on TreeMap throws.'],
}),
'special-maps': lesson({
  min: 24,
  learn: ['Replace `containsKey`/`get`/`put` sequences with `getOrDefault`, `putIfAbsent`, `computeIfAbsent`, `merge` and `compute`', 'Know the null rules: a function returning `null` removes the entry; `putIfAbsent` treats a null value as absent', 'Use the immutable factories `Map.of`, `Map.ofEntries`, `Map.entry` and `Map.copyOf` correctly', 'Pick `EnumMap` for enum keys and explain its array-by-ordinal design', 'Explain when `IdentityHashMap` and `WeakHashMap` are the right tool, and their traps', 'Read configuration with `Properties` and know why it is a legacy `Hashtable` subclass'],
  met: ['Entries', 'Lookups', 'Cost'],
  boxes: [['enum', 'EnumMap', 'grid', 'array by ordinal'], ['ident', 'IdentityHashMap', 'eye', '== not equals'], ['weak', 'WeakHashMap', 'clock', 'GC-cleared keys'], ['api', 'Map API (Java 8)', 'gear', 'merge · compute · getOrDefault']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ONE-CALL UPDATES', c: ['counts.merge(w, 1, Integer::sum)', 'byCity.computeIfAbsent(city, k -> new ArrayList<>()).add(p)', 'stock.computeIfPresent(sku, (k, n) -> n > 1 ? n - 1 : null)', 'config.getOrDefault("port", "8080")'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Stop writing `if (map.containsKey(k))`, and know the other maps',
      p: ['Pre-Java 8 code is full of three-step dances: `Integer n = counts.get(w); counts.put(w, n == null ? 1 : n + 1);` or `if (!groups.containsKey(k)) groups.put(k, new ArrayList<>()); groups.get(k).add(x);`. Each looks up the key two or three times, is easy to get wrong with `null`, and is not atomic on a concurrent map. Java 8 added default methods on `Map` that do each pattern in one call.',
        'Beyond `HashMap`, `TreeMap` and `LinkedHashMap`, the JDK has maps for special jobs: `EnumMap` for enum keys, `IdentityHashMap` for reference identity, `WeakHashMap` for keys the garbage collector may reclaim, and `Properties` for configuration. This lesson covers the API first, then each special map with the one situation it is built for.'],
      c: ['key', 'One Map call per update: getOrDefault, putIfAbsent, computeIfAbsent, merge, compute.'], on: ['api'], o: { mem: { hl: [0, 1] } }, note: 'counts.merge(word, 1, Integer::sum);   // replaces get + null check + put', m: ['n', '1 per op', 'O(1)'] },
    { tag: 'CONCEPT', n: 'Defaults', h: '`getOrDefault` and `putIfAbsent`, with their `null` subtleties', v: 'Java 8',
      p: ['`map.getOrDefault(k, d)` returns the mapped value, or `d` if the map **contains no mapping** for `k`. If `k` is mapped to `null`, a `HashMap` returns `null`, not `d`. `map.putIfAbsent(k, v)` stores `v` only if `k` is absent **or mapped to null**, and returns the existing value (or `null` if it stored `v`). Note the asymmetry: for `putIfAbsent` a null value counts as absent, for `getOrDefault` it does not.',
        'Neither is a substitute for `computeIfAbsent` when the default is expensive: `putIfAbsent(k, new ArrayList<>())` allocates a list on every call, even when the key exists. Use `putIfAbsent` for cheap constants and first-writer-wins registration, e.g. `handlers.putIfAbsent(path, handler)` and check the return value to detect a clash.'],
      c: ['warn', 'getOrDefault returns null for a key mapped to null; putIfAbsent overwrites a null value.'], on: ['api'], o: { mem: { c: ['{a=null}.getOrDefault("a", 0) → null', '{a=null}.putIfAbsent("a", 1) → stores 1, returns null', 'putIfAbsent(k, new ArrayList<>()) → allocates every call'], hl: [0, 1] } }, note: 'String port = config.getOrDefault("port", "8080");', m: ['n', '1', 'O(1)'] },
    { tag: 'CONCEPT', n: 'computeIfAbsent', h: '`computeIfAbsent`: the multimap and cache idiom', v: 'Java 8',
      p: ['`map.computeIfAbsent(k, fn)` returns the existing value if `k` is present and non-null; otherwise it calls `fn.apply(k)`, stores the result and returns it. Because it **returns the value**, you can chain: `byCity.computeIfAbsent(city, c -> new ArrayList<>()).add(person)` builds a multimap in one line and creates each list only once. It is also a lazy cache: `cache.computeIfAbsent(id, repo::load)`.',
        'If `fn` returns `null`, nothing is stored and `computeIfAbsent` returns `null`, which is how you say “cannot compute this one”. The function receives the key, so write `k -> new ArrayList<>()`, not `ArrayList::new`: with a `String` key that reference does not compile, and with an `Integer` key it calls `new ArrayList<>(initialCapacity)` using the key as the capacity.'],
      c: ['tip', 'computeIfAbsent(k, x -> new ArrayList<>()).add(v): group into lists in one line.'], on: ['api'], o: { mem: { c: ['computeIfAbsent("NYC", k -> new ArrayList<>()) → new list', '.add("ann") → {NYC=[ann]}', 'again for "NYC" → same list, fn not called'], hl: [0, 2] } }, note: 'Map<String, List<String>> byCity = new TreeMap<>(); byCity.computeIfAbsent(city, k -> new ArrayList<>()).add(name);', m: ['n', '1', 'O(1)'] },
    { tag: 'CONCEPT', n: 'merge', h: '`merge`: counting, summing and combining', v: 'Java 8',
      p: ['`map.merge(k, v, fn)`: if `k` is absent (or mapped to null), store `v`; otherwise store `fn.apply(oldValue, v)`. Counting words is `counts.merge(w, 1, Integer::sum)`, summing totals is `totals.merge(customer, amount, BigDecimal::add)`, and concatenating is `names.merge(team, name, (a, b) -> a + ", " + b)`. The value `v` must not be `null` (NPE).',
        'If `fn` returns `null`, the entry is **removed**. That makes `merge` a decrement-and-delete tool: `stock.merge(sku, -1, (a, b) -> a + b == 0 ? null : a + b)` removes the item when it reaches zero. `merge` returns the new value (or `null` if removed). On a `ConcurrentHashMap` the whole operation is atomic, which is why it is the standard way to count across threads.'],
      c: ['key', 'merge(k, v, f): absent → v; present → f(old, v); f returns null → entry removed.'], on: ['api'], o: { mem: { c: ['merge("to", 1, Integer::sum) → {to=1}', 'merge("to", 1, Integer::sum) → {to=2}', 'merge returns null from f → entry removed'], hl: [1, 2] } }, note: 'for (String w : words) counts.merge(w, 1, Integer::sum);', m: ['n', '1', 'O(1)'] },
    { tag: 'CONCEPT', n: 'compute', h: '`compute` and `computeIfPresent`: arbitrary updates, null means delete', v: 'Java 8',
      p: ['`map.compute(k, (key, old) -> …)` always calls the function, with `old == null` when the key is absent, and stores whatever it returns. `computeIfPresent(k, fn)` calls it only when a non-null value exists. In both, returning `null` removes the mapping (or stores nothing). They are the general form; `merge` and `computeIfAbsent` are shortcuts for the common cases.',
        'Typical uses: `computeIfPresent(session, (k, s) -> s.expired() ? null : s.touch())` to refresh or evict in one step; `compute(k, (key, n) -> n == null ? 1 : n * 2)` for logic that depends on presence. Keep the functions short and side-effect free: on a `ConcurrentHashMap` they run while a bucket lock is held, so slow work blocks other writers.'],
      c: ['tip', 'Returning null from compute / computeIfPresent / merge deletes the entry.'], on: ['api'], o: { mem: { c: ['compute("a", (k, n) -> n == null ? 1 : n + 1)', 'computeIfPresent("x", …) → not called if x absent', 'function returns null → mapping removed'], hl: [2] } }, note: 'stock.computeIfPresent(sku, (k, n) -> n > 1 ? n - 1 : null);   // decrement, delete at zero', m: ['n', '1', 'O(1)'] },
    { tag: 'CONCEPT', n: 'Bulk ops', h: '`forEach`, `replaceAll` and the conditional `remove`/`replace`', v: 'Java 8',
      p: ['`map.forEach((k, v) -> …)` iterates without `Map.Entry` boilerplate. `map.replaceAll((k, v) -> v * 2)` rewrites every value in place. `map.entrySet().removeIf(e -> e.getValue() == 0)` (or `values().removeIf(…)`) deletes matching entries safely, without the `ConcurrentModificationException` that a `remove` inside a for-each loop causes.',
        'The conditional forms exist mostly for concurrent maps, where they are atomic, but work everywhere: `remove(k, v)` removes only if `k` is mapped to `v`; `replace(k, v)` replaces only if `k` is present; `replace(k, expected, v)` is a compare-and-set. Together with `putIfAbsent` they let you build lock-free state machines on a `ConcurrentHashMap`.'],
      c: ['tip', 'Delete while iterating with entrySet().removeIf(...), never map.remove inside for-each.'], on: ['api'], o: { mem: { c: ['replaceAll((k, v) -> v * 2)', 'values().removeIf(v -> v == 0)', 'replace("a", 1, 5) → true only if a was 1'], hl: [1] } }, note: 'prices.replaceAll((sku, p) -> p.multiply(new BigDecimal("1.10")));   // +10 % everywhere', m: ['n', 'n', 'O(n)'] },
    { tag: 'PROBLEM', n: 'Recursion', h: '`computeIfAbsent` must not modify the same map',
      p: ['Memoised Fibonacci looks natural: `memo.computeIfAbsent(n, k -> fib(k - 1) + fib(k - 2))`, where `fib` itself calls `computeIfAbsent`. The inner calls insert entries while the outer call is in the middle of its own insertion, and may even trigger a resize. Since Java 9, `HashMap.computeIfAbsent` detects this and throws `ConcurrentModificationException`; on Java 8 it could silently corrupt the map.',
        '`ConcurrentHashMap` is worse: a recursive update to the same bucket throws `IllegalStateException: Recursive update`, and in Java 8 it could deadlock forever. The fix is to compute first and store afterwards: `Long v = memo.get(n); if (v == null) { v = fib(n - 1) + fib(n - 2); memo.put(n, v); }`. The mapping function must never touch the map it is updating.'],
      c: ['warn', 'A mapping function that writes to the same map → CME (HashMap) or IllegalStateException (ConcurrentHashMap).'], bad: ['api'], o: { mem: { c: ['fib(5) → computeIfAbsent(5, …) → fib(4) → computeIfAbsent(4, …)', 'inner put during outer computeIfAbsent', 'HashMap (9+) → ConcurrentModificationException'], hl: [2] } }, note: 'Long v = memo.get(n); if (v == null) { v = fib(n - 1) + fib(n - 2); memo.put(n, v); }', m: ['n', '?', 'throws'] },
    { tag: 'VERSION', n: 'Map.of', h: '`Map.of`, `Map.ofEntries`, `Map.entry`, `Map.copyOf`', v: 'Java 9 / 10',
      p: ['`Map.of(k1, v1, …)` takes up to **10** key-value pairs; beyond that use `Map.ofEntries(Map.entry(k, v), …)`. Both return unmodifiable maps that reject `null` keys and values (NPE) and **duplicate keys** (`IllegalArgumentException`). `Map.entry(k, v)` creates an immutable entry, handy for streams and tests. `Map.copyOf(map)` (Java 10) returns an unmodifiable copy, or the argument itself if it already is one.',
        'Like `Set.of`, the iteration order is unspecified and randomised per JVM run, so print through a `TreeMap`. `Collections.unmodifiableMap(m)` is a read-only **view** that still shows later changes to `m`; `Collections.emptyMap()` and `singletonMap(k, v)` are the older immutable helpers. Use `Map.of` for constants and test fixtures, `Map.copyOf` for defensive copies.'],
      c: ['warn', 'Map.of: at most 10 pairs, no nulls, no duplicate keys, random iteration order.'], on: ['api'], bad: ['weak'], o: { mem: { c: ['Map.of("a", 1, "a", 2) → IllegalArgumentException', 'Map.of("a", null) → NullPointerException', 'Map.ofEntries(Map.entry("a", 1), …) → any count'], hl: [0] } }, note: 'static final Map<String, Integer> HTTP = Map.of("OK", 200, "NOT_FOUND", 404);', m: ['≤ 10', 'n', 'O(1)'] },
    { tag: 'CONCEPT', n: 'EnumMap', h: '`EnumMap`: an array indexed by `ordinal()`',
      p: ['`new EnumMap<>(Day.class)` stores values in an `Object[]` with one slot per enum constant, indexed by `key.ordinal()`. There is no hashing, no collisions and no node objects: `get` and `put` are an array access, and iteration follows **declaration order** of the constants. It needs the enum’s `Class` in the constructor (or another map to copy) because generics are erased.',
        '`null` keys are rejected; `null` values are allowed (an internal sentinel tells “mapped to null” from “absent”). Use it for per-enum counters, state machine tables (`EnumMap<State, EnumMap<Event, State>>`) and per-status configuration. `Collectors.groupingBy(Order::status, () -> new EnumMap<>(Status.class), counting())` returns one from a stream.'],
      c: ['key', 'Enum keys? EnumMap: array speed, declaration order, compact.'], on: ['enum'], o: { mem: { c: ['vals[MON.ordinal()] = 8', 'vals[FRI.ordinal()] = 6', 'iteration: MON, TUE, … (declaration order)'], hl: [0] } }, note: 'Map<Day, Integer> hours = new EnumMap<>(Day.class); hours.put(Day.MON, 8);', m: ['7', '1', 'O(1)'] },
    { tag: 'CONCEPT', n: 'IdentityHashMap', h: '`IdentityHashMap`: keys compared with `==`',
      p: ['`IdentityHashMap` deliberately breaks the `Map` contract: it compares keys with `==` and hashes them with `System.identityHashCode`, ignoring `equals` and `hashCode`. Two distinct `new String("a")` objects are two keys. Internally it is one flat array with keys and values in alternating slots and **linear probing** instead of chains, which makes it compact and fast.',
        'It exists for algorithms that track **objects**, not values: graph traversal and cycle detection (“have I visited this exact node?”), deep copy and serialization (map each original object to its copy, even if two originals are `equals`), and proxies or debuggers attaching data to instances. A visited set is `Collections.newSetFromMap(new IdentityHashMap<>())`. Do not use it as a general map.'],
      c: ['warn', 'IdentityHashMap uses ==: two equal-but-distinct keys are two entries.'], on: ['ident'], o: { mem: { c: ['k1 = new String("a"), k2 = new String("a")', 'HashMap: 1 entry   IdentityHashMap: 2 entries', 'use: visited sets, deep copy, serialization'], hl: [1] } }, note: 'Set<Object> visited = Collections.newSetFromMap(new IdentityHashMap<>());', m: ['2', '1', 'O(1)'] },
    { tag: 'CONCEPT', n: 'WeakHashMap', h: '`WeakHashMap`: entries vanish when the key is garbage',
      p: ['A `WeakHashMap` holds its keys through `WeakReference`s. When nothing else strongly references a key object, the garbage collector may clear the reference and enqueue it; the next operation on the map (`get`, `put`, `size`) purges those stale entries. So the map never keeps a key alive by itself: it is for attaching extra data to objects whose lifetime you do not control.',
        'Example: caching metadata per `Class` or per UI component without causing a leak when the class is unloaded or the component discarded. It uses `equals`/`hashCode` like a `HashMap`. Weak references are the mildest kind; soft references (cleared only under memory pressure) and phantom references come up again in the GC module (M27).'],
      c: ['tip', 'WeakHashMap = “attach data to an object without keeping it alive”.'], on: ['weak'], f: [['weak', 'ident', 'good', 'GC clears weak keys']], o: { mem: { c: ['key → WeakReference (does not keep key alive)', 'value → strong reference', 'GC clears key → next map call removes entry'], hl: [0] } }, note: 'Map<Widget, Layout> layoutCache = new WeakHashMap<>();   // gone when the widget is gone', m: ['n', '1', 'O(1)'] },
    { tag: 'PROBLEM', n: 'Weak traps', h: '`WeakHashMap` traps: values that pin keys, and keys that never die',
      p: ['Values are held **strongly**. If a value references its own key (`map.put(user, new Profile(user))`), the key stays reachable through the map’s value and is never collected: a leak that looks like a cache. Wrap such values in a `WeakReference` or restructure. Keys that are always reachable also never go: string literals (interned), cached boxed integers (−128 to 127), enum constants, `Class` objects of loaded classes.',
        'The removals are non-deterministic (they happen after some GC), so `size()` can drop between two lines, and iteration can see fewer entries than a moment ago. It is not thread-safe. For real caches use Caffeine’s `weakKeys()`/`softValues()`, which add eviction policies and concurrency. A weak map is not a cache; a cache decides by policy, not by reachability.'],
      c: ['warn', 'A value that references its key keeps the entry forever; literals and small Integers are never collected.'], bad: ['weak'], o: { mem: { c: ['put(user, new Profile(user)) → value pins key → leak', 'put("literal", …) → interned, never collected', 'size() may shrink between calls'], hl: [0] } }, note: 'Cache<Key, Graph> c = Caffeine.newBuilder().weakKeys().maximumSize(10_000).build();', m: ['n', '?', 'non-deterministic'] },
    { tag: 'CONCEPT', n: 'Properties', h: '`Properties`: configuration files, and why it is legacy',
      p: ['`Properties` is a `Hashtable<Object, Object>` subclass from Java 1.0 for `key=value` text files. `load(Reader)` parses lines (`#` comments, `key=value` or `key: value`, backslash continuations), `getProperty(key, default)` reads a `String`, `setProperty` writes one, and `store(Writer, comment)` saves. `load(InputStream)` assumes ISO-8859-1, so non-ASCII text needs `\\uXXXX` escapes or a UTF-8 `Reader`. `System.getProperties()` is one too: `java -Dport=9090` shows up as `System.getProperty("port")`.',
        'Because it extends `Hashtable`, you can `put` non-String objects that `getProperty` then ignores, every method synchronizes, and iteration order is the hash order. It survives because of `.properties` files: Spring Boot’s `application.properties`, resource bundles for i18n (M16), and logging configuration all use this format, though Spring parses it with its own loader.'],
      c: ['tip', 'Use getProperty(key, default) and load(Reader) with UTF-8; never put non-String values.'], on: ['api'], dim: ['enum', 'ident', 'weak'], o: { mem: { c: ['port=8080   # app.properties', 'p.getProperty("port") → "8080"', 'p.getProperty("host", "localhost") → default'], hl: [1, 2] } }, note: 'Properties p = new Properties(); p.load(Files.newBufferedReader(path)); int port = Integer.parseInt(p.getProperty("port", "8080"));', m: ['n', '1', 'O(1)'] },
    { tag: 'TRADE-OFF', n: 'Choosing', h: 'Trade-off: which map for which key?',
      p: ['Start from the key. Enum constants → `EnumMap`. Object identity matters, not value → `IdentityHashMap`. Lifetime controlled elsewhere → `WeakHashMap` (or Caffeine weak keys). Need order → `LinkedHashMap` (arrival) or `TreeMap` (sorted). Constant table → `Map.of`. Shared by threads → `ConcurrentHashMap`. Everything else → `HashMap`.',
        'Then choose the update method by intent: read with fallback → `getOrDefault`; create-once → `computeIfAbsent`; accumulate → `merge`; conditional update or delete → `compute`/`computeIfPresent`; first writer wins → `putIfAbsent`. These calls are not just shorter; on `ConcurrentHashMap` they are the only way to make read-modify-write atomic.'],
      c: ['key', 'Choose the map by the key, the method by the intent.'], on: ['enum', 'ident', 'weak', 'api'], note: 'enum → EnumMap · identity → IdentityHashMap · GC-bound → WeakHashMap · threads → ConcurrentHashMap', m: ['n', '1', 'O(1)'],
      table: [['Map', 'Key equality', 'Order', 'null key', 'Use for'], ['EnumMap', 'ordinal', 'declaration', 'no', 'enum keys'], ['IdentityHashMap', '==', 'none', 'yes', 'object graphs, visited sets'], ['WeakHashMap', 'equals', 'none', 'yes', 'data attached to foreign objects'], ['Properties', 'equals', 'none', 'no', '.properties config'], ['Map.of', 'equals', 'random', 'no', 'constants']] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: one-call updates and four special maps',
      p: ['Java 8’s `Map` defaults replace multi-step lookups: `getOrDefault`, `putIfAbsent`, `computeIfAbsent` (grouping, lazy caching), `merge` (counting, summing), `compute`/`computeIfPresent` (general update), plus `forEach`, `replaceAll` and the conditional `remove`/`replace`. A function returning `null` deletes; a mapping function must never modify its own map.',
        '`Map.of`/`ofEntries`/`copyOf` give immutable maps without nulls or duplicates. `EnumMap` is an array by ordinal, `IdentityHashMap` compares with `==` using linear probing, `WeakHashMap` lets the GC remove entries whose keys are otherwise unreachable, and `Properties` reads `.properties` files on top of `Hashtable`.'],
      c: ['key', 'merge to count, computeIfAbsent to group, compute to update or delete.'], on: ['enum', 'ident', 'weak', 'api'], note: 'getOrDefault · putIfAbsent · computeIfAbsent · computeIfPresent · compute · merge · replaceAll · forEach', m: ['n', '1', 'O(1)'],
      table: [['Pattern', 'One call'], ['Count', 'm.merge(k, 1, Integer::sum)'], ['Group into lists', 'm.computeIfAbsent(k, x -> new ArrayList<>()).add(v)'], ['Read with default', 'm.getOrDefault(k, d)'], ['Decrement, delete at 0', 'm.computeIfPresent(k, (x, n) -> n > 1 ? n - 1 : null)'], ['Transform all values', 'm.replaceAll((k, v) -> f(v))'], ['Delete matching', 'm.values().removeIf(v -> …)'], ['Compare-and-set', 'm.replace(k, expected, next)']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.io.IOException;
import java.io.StringReader;
import java.util.*;

enum Day { MON, TUE, WED, THU, FRI }

public class Main {
    public static void main(String[] args) throws IOException {
        Map<String, Integer> counts = new TreeMap<>();
        for (String w : "to be or not to be".split(" ")) counts.merge(w, 1, Integer::sum);
        System.out.println("merge counts   " + counts);

        Map<Character, List<String>> byInitial = new TreeMap<>();
        for (String w : List.of("apple", "avocado", "banana", "blueberry", "cherry"))
            byInitial.computeIfAbsent(w.charAt(0), k -> new ArrayList<>()).add(w);
        System.out.println("computeIfAbsent " + byInitial);

        Map<String, Integer> stock = new TreeMap<>(Map.of("pen", 2, "ink", 1));
        stock.computeIfPresent("ink", (k, n) -> n > 1 ? n - 1 : null);
        stock.computeIfPresent("pen", (k, n) -> n > 1 ? n - 1 : null);
        System.out.println("computeIfPresent " + stock);

        Map<String, Integer> nulls = new HashMap<>();
        nulls.put("a", null);
        System.out.println("getOrDefault " + nulls.getOrDefault("a", 0) + ", putIfAbsent " + nulls.putIfAbsent("a", 1) + " -> " + nulls);

        Map<Day, Integer> hours = new EnumMap<>(Day.class);
        hours.put(Day.FRI, 6);
        hours.put(Day.MON, 8);
        hours.merge(Day.MON, 1, Integer::sum);
        System.out.println("EnumMap " + hours);

        String k1 = new String("id"), k2 = new String("id");
        Map<String, Integer> byValue = new HashMap<>(), byIdentity = new IdentityHashMap<>();
        byValue.put(k1, 1); byValue.put(k2, 2);
        byIdentity.put(k1, 1); byIdentity.put(k2, 2);
        System.out.println("HashMap size " + byValue.size() + ", IdentityHashMap size " + byIdentity.size());

        Properties p = new Properties();
        p.load(new StringReader("# app config\\nport=9090\\nname: demo\\n"));
        System.out.println("Properties port=" + p.getProperty("port") + " name=" + p.getProperty("name")
                + " host=" + p.getProperty("host", "localhost"));

        try {
            Map.of("x", 1, "x", 2);
        } catch (IllegalArgumentException e) {
            System.out.println("Map.of duplicate key -> IllegalArgumentException");
        }

        Map<Integer, Long> memo = new HashMap<>();
        try {
            fib(memo, 20);
        } catch (ConcurrentModificationException e) {
            System.out.println("recursive computeIfAbsent -> ConcurrentModificationException");
        }
    }

    static long fib(Map<Integer, Long> memo, int n) {
        if (n < 2) return n;
        return memo.computeIfAbsent(n, k -> fib(memo, k - 1) + fib(memo, k - 2));
    }
}`, out: `merge counts   {be=2, not=1, or=1, to=2}
computeIfAbsent {a=[apple, avocado], b=[banana, blueberry], c=[cherry]}
computeIfPresent {pen=1}
getOrDefault null, putIfAbsent null -> {a=1}
EnumMap {MON=9, FRI=6}
HashMap size 1, IdentityHashMap size 2
Properties port=9090 name=demo host=localhost
Map.of duplicate key -> IllegalArgumentException
recursive computeIfAbsent -> ConcurrentModificationException` },
  quiz: [
    ['What does `counts.merge(w, 1, Integer::sum)` do when w is absent?', ['Throws', 'Stores 1', 'Stores 0'], 1, 'merge stores the given value for an absent key and combines otherwise.'],
    ['What happens when the function passed to `computeIfPresent` returns null?', ['null is stored', 'The entry is removed', 'NullPointerException'], 1, 'A null result from compute, computeIfPresent or merge removes the mapping.'],
    ['How does IdentityHashMap compare keys?', ['equals', 'compareTo', '=='], 2, 'It uses reference identity and System.identityHashCode.'],
  ],
  cheat: ['getOrDefault (null value → null, not default); putIfAbsent (null value counts as absent; returns existing).', 'computeIfAbsent(k, x -> new ArrayList<>()).add(v): multimap; fn returning null stores nothing.', 'merge(k, v, f): absent → v, else f(old, v); null result removes. Counting: merge(k, 1, Integer::sum).', 'compute / computeIfPresent: general update; null result deletes.', 'forEach, replaceAll, entrySet().removeIf, remove(k, v), replace(k, old, new).', 'Mapping functions must not modify the same map: HashMap → CME (9+), CHM → IllegalStateException.', 'Map.of ≤ 10 pairs, Map.ofEntries(Map.entry…), Map.copyOf: immutable, no nulls/duplicates, random order.', 'EnumMap = array by ordinal; IdentityHashMap = == + linear probing; WeakHashMap = GC-cleared keys (values strong); Properties = Hashtable for .properties.'],
}),
'queues-deques': lesson({
  min: 24,
  learn: ['Use the two `Queue` method families (`offer/poll/peek` vs `add/remove/element`) deliberately', 'Drive a `Deque` from both ends and use it as a stack with `push`/`pop`', 'Explain `ArrayDeque`’s circular array and why it beats `Stack` and `LinkedList`', 'Explain the binary heap behind `PriorityQueue`: array layout, sift up, sift down, O(n) heapify', 'Solve top-k, k-way merge and sliding-window-maximum problems with heaps and deques', 'Use `BitSet` for dense sets of small integers, such as a prime sieve'],
  met: ['Elements', 'Capacity', 'Op cost'],
  boxes: [['queue', 'Queue', 'route', 'FIFO: offer · poll · peek'], ['deque', 'ArrayDeque', 'layers', 'circular array, both ends'], ['heap', 'PriorityQueue', 'graph', 'binary min-heap'], ['bits', 'BitSet', 'grid', 'long[] of flags']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'WHO COMES OUT NEXT?', c: ['Queue (FIFO): offer 5, 1, 3 → poll 5', 'Stack (LIFO): push 5, 1, 3 → pop 3', 'PriorityQueue: offer 5, 1, 3 → poll 1', 'heap array [1, 5, 3]: parent i → children 2i+1, 2i+2'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Which element comes out next?',
      p: ['A web crawler takes the oldest URL from its frontier, an undo feature takes the newest action, and a job scheduler takes the job with the earliest deadline. All three hold elements “waiting to be processed”, and they differ only in **which one comes out next**: first in (FIFO queue), last in (LIFO stack), or smallest by some ordering (priority queue). Pick the wrong one and BFS becomes DFS, or deadlines are missed.',
        'Java models them with `Queue`, `Deque` and `PriorityQueue`. The recommended implementations are `ArrayDeque` for FIFO and LIFO and `PriorityQueue` for “smallest first”, both array-based. This lesson covers the APIs, the circular array and binary heap inside them, the classic algorithms built on them, and `BitSet`, the compact set for small integers.'],
      c: ['key', 'FIFO → ArrayDeque as queue; LIFO → ArrayDeque as stack; smallest first → PriorityQueue.'], on: ['queue', 'deque', 'heap'], o: { mem: { hl: [0, 1, 2] } }, note: 'Deque<Url> frontier = new ArrayDeque<>();   Deque<Action> undo = new ArrayDeque<>();   Queue<Job> jobs = new PriorityQueue<>(byDeadline);', m: ['3', '16', 'O(1)'] },
    { tag: 'THEORY', n: 'Two families', h: 'Theory: every `Queue` operation comes in a throwing and a returning flavour',
      p: ['`Queue<E>` has three operations, each in two forms. Insert: `add(e)` throws `IllegalStateException` when a bounded queue is full, `offer(e)` returns `false`. Remove the head: `remove()` throws `NoSuchElementException` when empty, `poll()` returns `null`. Examine the head: `element()` throws, `peek()` returns `null`. Unbounded queues never refuse an insert, so `add` and `offer` behave the same for `ArrayDeque` and `PriorityQueue`.',
        'Use the returning family in loops (`while ((job = q.poll()) != null)`) and the throwing family where emptiness is a bug. Because `null` is the “empty” signal, `ArrayDeque`, `PriorityQueue` and the concurrent queues reject `null` elements with `NullPointerException`. `LinkedList` is the odd one out: it implements `Queue` but accepts `null`, which then makes `poll` ambiguous.'],
      c: ['tip', 'offer/poll/peek return false or null; add/remove/element throw. Loops use poll.'], on: ['queue'], o: { mem: { c: ['offer(e) → false if full   add(e) → IllegalStateException', 'poll() → null if empty    remove() → NoSuchElementException', 'peek() → null if empty    element() → NoSuchElementException'], hl: [1] } }, note: 'for (Task t; (t = queue.poll()) != null; ) t.run();', m: ['3', '16', 'O(1)'],
      table: [['Operation', 'Throws', 'Returns special value'], ['Insert', 'add(e)', 'offer(e) → false'], ['Remove head', 'remove()', 'poll() → null'], ['Examine head', 'element()', 'peek() → null']] },
    { tag: 'CONCEPT', n: 'Deque', h: '`Deque`: both ends, and the stack methods',
      p: ['`Deque<E>` (“double-ended queue”, said “deck”) extends `Queue` with the same three operations at **each** end: `offerFirst`/`offerLast`, `pollFirst`/`pollLast`, `peekFirst`/`peekLast`, plus throwing versions `addFirst`, `removeLast`, `getFirst` and so on. As a FIFO queue it adds at the tail and removes at the head: `offer` = `offerLast`, `poll` = `pollFirst`.',
        'As a LIFO stack it works at the **head**: `push(e)` = `addFirst`, `pop()` = `removeFirst` (throws when empty), `peek()` = `peekFirst`. That means iterating a deque used as a stack gives top-first order. `descendingIterator()` walks tail to head, and `removeFirstOccurrence(o)` deletes an element from the middle in O(n). Since Java 21 `Deque` is a `SequencedCollection`, so `reversed()` gives a reverse view.'],
      c: ['key', 'Queue: offer at tail, poll at head. Stack: push and pop at head.'], on: ['deque'], f: [['queue', 'deque', 'good', 'extends']], o: { mem: { c: ['queue: offer 1, 2, 3 → [1, 2, 3] → poll 1', 'stack: push 1, 2, 3 → [3, 2, 1] → pop 3', 'deque: offerFirst 0 → [0, …]   pollLast → last'], hl: [0, 1] } }, note: 'Deque<Integer> stack = new ArrayDeque<>(); stack.push(1); stack.push(2); stack.pop();   // 2', m: ['3', '16', 'O(1)'] },
    { tag: 'THEORY', n: 'Circular array', h: 'Theory: `ArrayDeque` is a circular array with a head and a tail index',
      p: ['`ArrayDeque` stores elements in an `Object[] elements` with two indexes: `head` (the first element) and `tail` (the next free slot after the last). `addLast` writes at `tail` and advances it; `addFirst` moves `head` back one slot and writes there. Both indexes **wrap around** the end of the array with modular arithmetic, so the elements may occupy the end and the start of the array at once, and nothing is ever shifted.',
        'When the array fills, it grows (doubling while small, then by 50 %) and copies the elements so they are contiguous again, giving amortised O(1) at both ends. Random access is not offered: no `get(i)`. There is no per-element node, so memory is one reference per slot and iteration is cache-friendly. It is not thread-safe and its iterators are fail-fast.'],
      c: ['tip', 'Wrapping head and tail indexes give O(1) at both ends with no shifting and no nodes.'], on: ['deque'], o: { mem: { c: ['elements: [c, d, _, _, _, _, a, b]', 'head = 6 (a)   tail = 2 (next free)', 'order: a, b, c, d (wraps past the end)'], hl: [1, 2] } }, note: 'elements[head = dec(head, elements.length)] = e;   // addFirst: step back, wrapping', m: ['4', '8', 'O(1) amortised'] },
    { tag: 'TRADE-OFF', n: 'Why not Stack', h: 'Trade-off: `ArrayDeque` vs `Stack` vs `LinkedList`',
      p: ['`Stack` (Java 1.0) extends `Vector`: every method is `synchronized`, which costs time in single-threaded code, and because it **is** a `Vector` callers can `get(i)`, `insertElementAt` or `remove(0)` and break the stack discipline. Its iteration order is bottom to top, the opposite of `ArrayDeque`. The `Stack` Javadoc itself recommends `Deque<Integer> stack = new ArrayDeque<>()`.',
        '`LinkedList` implements `Deque` too, but allocates a 24-byte node per element, scatters them across the heap and is slower to iterate. Its only advantages are accepting `null` and removing in the middle through an iterator in O(1). For producer-consumer queues between threads, use the `BlockingQueue` implementations (step 13), not any of these.'],
      c: ['key', 'Stack is synchronized and leaks Vector methods; LinkedList allocates nodes. Use ArrayDeque.'], on: ['deque'], bad: ['queue'], o: { mem: { c: ['Stack 1, 2, 3 → prints [1, 2, 3] (bottom first)', 'ArrayDeque push 1, 2, 3 → prints [3, 2, 1] (top first)', 'stack.get(0) → compiles for Stack (breaks LIFO)'], hl: [0, 1] } }, note: 'Deque<Character> stack = new ArrayDeque<>();   // not new Stack<>()', m: ['3', '16', 'O(1)'],
      table: [['', 'ArrayDeque', 'Stack', 'LinkedList'], ['Structure', 'circular array', 'synchronized Vector', 'doubly linked nodes'], ['Ends', 'O(1) amortised', 'top O(1)', 'O(1)'], ['Memory / element', '~1 reference', '~1 reference', '~24-byte node'], ['null', 'no', 'yes', 'yes'], ['Verdict', 'default', 'legacy', 'rarely']] },
    { tag: 'CASE', n: 'BFS & stacks', h: 'Case: BFS with a queue, bracket matching with a stack',
      p: ['Breadth-first search processes nodes in order of distance: `queue.offer(start)`, then repeatedly `poll` a node and `offer` its unvisited neighbours. Because the queue is FIFO, all nodes at distance d come out before any at distance d + 1, so the first time BFS reaches a node it has found a shortest path in an unweighted graph. Swap the queue for a stack (`push`/`pop`) and the same loop becomes an iterative depth-first search.',
        'A stack checks nesting: for each opening bracket `push` the expected closer; for each closing bracket `pop` and compare; at the end the stack must be empty. The same shape evaluates postfix expressions, implements undo/redo (two stacks), and converts recursion into iteration when the recursion would be too deep for the thread stack.'],
      c: ['tip', 'Same loop, different container: queue → BFS (shortest paths), stack → DFS.'], on: ['queue', 'deque'], f: [['queue', 'deque', 'good', 'poll → visit → offer neighbours']], o: { mem: { c: ['BFS: queue [A] → poll A, offer B, C → [B, C]', 'poll B, offer D → [C, D] (level by level)', '"([)]" → push ), push ], pop ] vs ) → mismatch'], hl: [0, 1] } }, note: 'Deque<Node> q = new ArrayDeque<>(List.of(start)); while (!q.isEmpty()) { Node n = q.poll(); … q.offer(next); }', m: ['n', '16', 'O(V + E)'] },
    { tag: 'CASE', n: 'Monotonic deque', h: 'Case: sliding-window maximum with a monotonic deque',
      p: ['Given an array and a window size k, report the maximum of every window. Recomputing each window costs O(n·k). The deque trick keeps the **indexes** of useful candidates in decreasing order of value: before adding index i, `pollLast` every index whose value is ≤ `a[i]` (they can never be a maximum again); `pollFirst` the head if it has slid out of the window; then the head is the window’s maximum.',
        'Every index is added once and removed at most once, so the whole scan is O(n). The same monotonic-deque idea solves “shortest subarray with sum ≥ k” and several scheduling problems, and it is a favourite interview question precisely because it needs removal at **both** ends, which only a deque offers cheaply.'],
      c: ['key', 'Keep indexes in decreasing value order: drop smaller values from the tail, expired indexes from the head.'], on: ['deque'], o: { mem: { c: ['a = [1, 3, -1, -3, 5, 3, 6, 7], k = 3', 'deque holds indexes of decreasing values', 'maxima [3, 3, 5, 5, 6, 7] in O(n)'], hl: [2] } }, note: 'while (!dq.isEmpty() && a[dq.peekLast()] <= a[i]) dq.pollLast(); dq.offerLast(i);', m: ['8', '16', 'O(n) total'] },
    { tag: 'THEORY', n: 'Binary heap', h: 'Theory: a binary heap is a complete tree stored in an array',
      p: ['`PriorityQueue` keeps its elements in an `Object[] queue` arranged as a **binary min-heap**: a complete binary tree in which every parent is ≤ its children. The tree is implicit in the array: the root is at index 0, the children of index i are at 2i + 1 and 2i + 2, and its parent is at (i − 1) / 2. No pointers, no nodes: the shape is fixed by the array length.',
        '`offer(e)` appends `e` at the end and **sifts up**: swap with the parent while smaller, at most log₂ n swaps. `poll()` removes the root, moves the last element into the root and **sifts down**: swap with the smaller child while larger. `peek()` just reads index 0. Building a heap from n elements at once (`new PriorityQueue<>(collection)`) sifts down from the middle and costs only O(n).'],
      c: ['key', 'Heap in an array: children 2i+1, 2i+2, parent (i−1)/2; offer sifts up, poll sifts down.'], on: ['heap'], o: { mem: { c: ['offer 5, 1, 3 → array [1, 5, 3]', 'root 1 ≤ children 5 and 3', 'poll → 1; move 3 to root → [3, 5]'], hl: [0, 1] } }, note: 'parent(i) = (i - 1) >>> 1   ·   left(i) = 2 * i + 1   ·   right(i) = 2 * i + 2', m: ['3', '11', 'O(log n)'] },
    { tag: 'CONCEPT', n: 'PriorityQueue', h: '`PriorityQueue`: costs, comparators and max-heaps',
      p: ['`offer` and `poll` are O(log n), `peek` and `size` O(1). `remove(Object)` and `contains` are O(n): the heap is only ordered along root-to-leaf paths, so finding an arbitrary element means scanning the array. The default initial capacity is 11 and it grows as needed. Ordering is natural (`Comparable`) or given by a `Comparator`.',
        'A max-heap is `new PriorityQueue<>(Comparator.reverseOrder())`; ordering by a field is `new PriorityQueue<>(Comparator.comparing(Job::deadline))`; ties are broken arbitrarily, **not** first-in-first-out, so add a sequence number to the comparator if fairness matters. Like the other queues it rejects `null`, and it is not thread-safe: `PriorityBlockingQueue` is the concurrent version.'],
      c: ['warn', 'Equal priorities come out in no particular order; add a sequence number for FIFO among ties.'], on: ['heap'], f: [['heap', 'queue', 'good', 'implements Queue']], o: { mem: { c: ['offer / poll → O(log n)   peek → O(1)', 'remove(o) / contains(o) → O(n)', 'max-heap: new PriorityQueue<>(Comparator.reverseOrder())'], hl: [2] } }, note: 'Queue<Job> jobs = new PriorityQueue<>(Comparator.comparing(Job::deadline).thenComparingLong(Job::seq));', m: ['n', '11', 'O(log n)'] },
    { tag: 'PROBLEM', n: 'Heap traps', h: 'Heap traps: printing, iterating, and changing priorities',
      p: ['`System.out.println(pq)` and `for (x : pq)` show the **heap array order**, not sorted order: offering 5, 1, 3, 2 prints `[1, 2, 3, 5]` by luck but 3, 1, 2 prints `[1, 3, 2]`. Only repeated `poll` yields sorted order. To see the contents sorted without destroying the queue, copy and sort: `new ArrayList<>(pq)` then `sort`, or poll a copy.',
        'Changing a field that the comparator uses while the element sits in the heap silently breaks the heap property: `poll` may return the wrong element from then on. To change a priority, `remove(e)` (O(n)), update, and `offer(e)` again; or use **lazy deletion**: offer a new entry and skip stale ones when polled (Dijkstra’s usual trick); or switch to a `TreeSet`, which supports O(log n) removal of any element.'],
      c: ['warn', 'PriorityQueue.toString and iteration are not sorted; never mutate an element’s priority in place.'], bad: ['heap'], o: { mem: { c: ['offer 3, 1, 2 → toString [1, 3, 2]', 'poll, poll, poll → 1, 2, 3 (sorted)', 'mutate priority in place → heap broken'], hl: [0, 2] } }, note: 'while (!pq.isEmpty()) sorted.add(pq.poll());   // the only sorted traversal', m: ['3', '11', 'O(n log n)'] },
    { tag: 'CASE', n: 'Top-k', h: 'Case: top-k with a size-k min-heap, and k-way merge',
      p: ['To find the k largest of n values, keep a **min**-heap of at most k elements: offer each value, and when the size exceeds k, `poll` the smallest. The heap always holds the k largest seen so far, its root is the k-th largest, and the cost is O(n log k) time and O(k) memory, which works on a stream too large to sort. For the k smallest, flip it: a max-heap of size k.',
        'Merging k sorted lists uses a heap of “heads”: offer the first element of each list (with its list index), then repeatedly `poll` the smallest, append it, and offer the next element from the same list. Each element enters and leaves the heap once: O(n log k). Databases use the same pattern for external merge sort, and schedulers use heaps keyed by next run time.'],
      c: ['key', 'k largest → min-heap capped at k: O(n log k), root = k-th largest.'], on: ['heap'], o: { mem: { c: ['values 7 2 9 4 8 1, k = 3', 'heap after all: [7, 8, 9] (min-heap)', 'root 7 = 3rd largest'], hl: [1, 2] } }, note: 'pq.offer(x); if (pq.size() > k) pq.poll();   // keeps the k largest', m: ['k', '11', 'O(n log k)'] },
    { tag: 'CONCEPT', n: 'BitSet', h: '`BitSet`: a growable array of bits',
      p: ['`BitSet` stores flags in a `long[] words`, 64 bits per word, growing as needed. `set(i)`, `clear(i)`, `get(i)` and `flip(i)` are single bit operations; `cardinality()` counts set bits with hardware popcount; `nextSetBit(i)` and `nextClearBit(i)` scan word by word; `and`, `or`, `xor` and `andNot` combine sets 64 elements at a time. `toString()` prints the set indexes: `{2, 3, 5}`.',
        'It is the right set for dense, small, non-negative integers: a sieve of primes below 10 million is about 1.2 MB as a `BitSet` versus about 40 MB of `Integer` objects in a `HashSet`. Note `length()` is the highest set bit + 1 while `size()` is the allocated bit count (a multiple of 64). `BitSet` is mutable and not thread-safe; `EnumSet` is the typed equivalent for enums.'],
      c: ['tip', 'Dense small integers → BitSet: one bit each, with set algebra a word at a time.'], on: ['bits'], o: { mem: { c: ['set(2), set(3), set(5) → {2, 3, 5}', 'words[0] = 0b101100', 'cardinality() = 3   length() = 6   size() = 64'], hl: [1] } }, note: 'BitSet composite = new BitSet(n); for (int p = 2; p * p < n; p++) if (!composite.get(p)) for (int m = p * p; m < n; m += p) composite.set(m);', m: ['3', '64 bits', 'O(1)'] },
    { tag: 'BRIDGE', n: 'Threads', h: 'Across threads: `BlockingQueue` and friends', hub: [['sys', 'producer-consumer']],
      p: ['None of `ArrayDeque`, `PriorityQueue` or `LinkedList` is thread-safe. `java.util.concurrent` supplies the shared versions: `ArrayBlockingQueue` (bounded array), `LinkedBlockingQueue` (optionally bounded nodes), `PriorityBlockingQueue`, `DelayQueue` (elements become available after a delay), `SynchronousQueue` (a hand-off with no capacity), and the non-blocking `ConcurrentLinkedQueue` and `ConcurrentLinkedDeque`.',
        '`BlockingQueue` adds a third method family: `put(e)` waits for space and `take()` waits for an element, plus timed `offer(e, timeout)` and `poll(timeout)`. A bounded blocking queue is the classic producer-consumer buffer and gives back-pressure for free: fast producers block instead of exhausting memory. Thread pools (M24) are built on exactly these queues; M23 covers them in depth.'],
      c: ['key', 'Shared between threads → BlockingQueue: put waits for space, take waits for data.'], on: ['queue'], dim: ['heap', 'bits'], o: { mem: { c: ['put(e) → blocks while full', 'take() → blocks while empty', 'bounded queue = back-pressure'], hl: [0, 1] } }, note: 'BlockingQueue<Order> q = new ArrayBlockingQueue<>(1000); q.put(order); Order next = q.take();', m: ['n', '1000', 'blocking'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: the right queue for the job',
      p: ['`Queue` has throwing (`add/remove/element`) and returning (`offer/poll/peek`) methods; `Deque` doubles them for both ends and adds `push`/`pop` at the head. `ArrayDeque` is a circular array, O(1) at both ends, the default for queues and stacks; `Stack` and `LinkedList` are legacy or niche. Queues reject `null` because `null` means “empty”.',
        '`PriorityQueue` is an array-based binary min-heap: O(log n) offer/poll, O(1) peek, O(n) remove/contains, O(n) heapify, unsorted iteration, no FIFO among ties. It powers top-k, k-way merge and scheduling. `BitSet` packs small integers into bits. Threads need the `BlockingQueue` family.'],
      c: ['key', 'ArrayDeque for FIFO/LIFO, PriorityQueue for smallest-first, BitSet for dense ints, BlockingQueue across threads.'], on: ['queue', 'deque', 'heap', 'bits'], note: 'offer/poll/peek · push/pop · heap: 2i+1, 2i+2 · BitSet: long[]', m: ['n', 'grows', 'O(1)/O(log n)'],
      table: [['Need', 'Use', 'Key cost'], ['FIFO queue', 'ArrayDeque offer/poll', 'O(1)'], ['Stack', 'ArrayDeque push/pop', 'O(1)'], ['Both ends / sliding window', 'ArrayDeque offerFirst/pollLast…', 'O(1)'], ['Smallest first', 'PriorityQueue', 'O(log n) offer/poll'], ['Largest first', 'PriorityQueue(reverseOrder())', 'O(log n)'], ['k largest of n', 'min-heap capped at k', 'O(n log k)'], ['Dense int set', 'BitSet', 'O(1) per bit'], ['Producer-consumer', 'ArrayBlockingQueue put/take', 'blocking']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Deque<Integer> queue = new ArrayDeque<>(), stack = new ArrayDeque<>();
        Stack<Integer> legacy = new Stack<>();
        for (int i = 1; i <= 3; i++) { queue.offer(i); stack.push(i); legacy.push(i); }
        System.out.println("queue " + queue + " poll=" + queue.poll());
        System.out.println("stack " + stack + " pop=" + stack.pop() + "  legacy Stack " + legacy + " pop=" + legacy.pop());
        System.out.println("empty poll=" + new ArrayDeque<Integer>().poll());

        PriorityQueue<Integer> pq = new PriorityQueue<>(List.of(3, 1, 2));
        System.out.print("heap array " + pq + " -> poll order");
        while (!pq.isEmpty()) System.out.print(" " + pq.poll());
        System.out.println();

        PriorityQueue<Integer> maxHeap = new PriorityQueue<>(Comparator.reverseOrder());
        maxHeap.addAll(List.of(4, 9, 2));
        System.out.println("max-heap peek " + maxHeap.peek());

        // top-3 largest with a min-heap capped at 3
        PriorityQueue<Integer> top = new PriorityQueue<>();
        for (int x : new int[] {7, 2, 9, 4, 8, 1}) { top.offer(x); if (top.size() > 3) top.poll(); }
        List<Integer> best = new ArrayList<>(top);
        best.sort(Comparator.reverseOrder());
        System.out.println("top3 " + best + " (3rd largest = " + top.peek() + ")");

        System.out.println("window max " + windowMax(new int[] {1, 3, -1, -3, 5, 3, 6, 7}, 3));

        BitSet composite = new BitSet(30);
        for (int p = 2; p * p < 30; p++)
            if (!composite.get(p))
                for (int m = p * p; m < 30; m += p) composite.set(m);
        BitSet primes = new BitSet(30);
        primes.set(2, 30);
        primes.andNot(composite);
        System.out.println("primes < 30 " + primes + " count=" + primes.cardinality());
    }

    static List<Integer> windowMax(int[] a, int k) {
        Deque<Integer> dq = new ArrayDeque<>();   // indexes, values decreasing
        List<Integer> out = new ArrayList<>();
        for (int i = 0; i < a.length; i++) {
            while (!dq.isEmpty() && a[dq.peekLast()] <= a[i]) dq.pollLast();
            dq.offerLast(i);
            if (dq.peekFirst() <= i - k) dq.pollFirst();
            if (i >= k - 1) out.add(a[dq.peekFirst()]);
        }
        return out;
    }
}`, out: `queue [1, 2, 3] poll=1
stack [3, 2, 1] pop=3  legacy Stack [1, 2, 3] pop=3
empty poll=null
heap array [1, 3, 2] -> poll order 1 2 3
max-heap peek 9
top3 [9, 8, 7] (3rd largest = 7)
window max [3, 3, 5, 5, 6, 7]
primes < 30 {2, 3, 5, 7, 11, 13, 17, 19, 23, 29} count=10` },
  quiz: [
    ['What does `poll()` return on an empty ArrayDeque?', ['null', 'Throws NoSuchElementException', '0'], 0, 'poll belongs to the returning family; remove() would throw.'],
    ['Where are the children of heap index i?', ['i + 1 and i + 2', '2i + 1 and 2i + 2', 'i / 2'], 1, 'A binary heap stores a complete tree in an array: children 2i+1 and 2i+2.'],
    ['Is `PriorityQueue.toString()` sorted?', ['Yes', 'No: it shows the heap array order', 'Only for Integers'], 1, 'Only repeated poll gives sorted order.'],
  ],
  cheat: ['Queue: offer/poll/peek (false/null) vs add/remove/element (throw). No nulls in ArrayDeque/PriorityQueue.', 'Deque: offerFirst/Last, pollFirst/Last, peekFirst/Last; stack = push/pop/peek at the head.', 'ArrayDeque = circular array, wrapping head/tail, amortised O(1) at both ends; beats Stack (synchronized Vector) and LinkedList (nodes).', 'BFS: queue; DFS/brackets/undo: stack; sliding-window max: monotonic deque of indexes, O(n).', 'PriorityQueue = binary min-heap in an array: children 2i+1, 2i+2; offer sifts up, poll sifts down, O(log n); peek O(1); heapify O(n).', 'PQ: remove(o)/contains O(n); toString/iteration not sorted; ties not FIFO; never mutate priority in place.', 'Top-k largest: min-heap capped at k, O(n log k). Max-heap: Comparator.reverseOrder().', 'BitSet: long[] words; set/get/flip, cardinality, nextSetBit, and/or/andNot. Threads → BlockingQueue (put/take).'],
}),
'sequenced-collections': lesson({
  min: 22,
  v: 'Java 21',
  learn: ['Explain the gap JEP 431 closed: ordered collections with no common type for first, last and reverse', 'Use `SequencedCollection`, `SequencedSet` and `SequencedMap` methods on lists, deques, linked and sorted collections', 'Treat `reversed()` as a live O(1) view and know how writes through it land', 'Predict where `addFirst`/`putFirst` throw `UnsupportedOperationException` and where `getFirst` throws `NoSuchElementException`', 'Write methods that accept any ordered collection via the sequenced types', 'Quote the complexity of every core collection operation and choose a collection from requirements'],
  met: ['Types', 'Order', 'Cost'],
  boxes: [['seq', 'SequencedCollection', 'route', 'getFirst · getLast · reversed'], ['set', 'SequencedSet', 'filter', 'LinkedHashSet, SortedSet'], ['map', 'SequencedMap', 'key', 'firstEntry · putFirst · reversed'], ['cost', 'Cost sheet', 'chart', 'Big-O by operation']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'BEFORE vs AFTER JAVA 21', c: ['list.get(list.size() - 1)   → list.getLast()', 'deque.peekLast() / sortedSet.last() → getLast()', 'LinkedHashSet: loop to the end → getLast()', 'new ArrayList<>(l); Collections.reverse(copy) → l.reversed()'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Four collections, four ways to ask for the last element',
      p: ['Before Java 21, “give me the last element” depended on the class: `list.get(list.size() - 1)` for a `List`, `deque.getLast()` for a `Deque`, `sortedSet.last()` for a `SortedSet`, and for a `LinkedHashSet` there was nothing better than iterating to the end. Reverse iteration was just as uneven: `listIterator(size)` backwards, `descendingIterator()`, `descendingSet()`, or copy-and-`Collections.reverse`.',
        'All of these collections have a well-defined **encounter order**, but no common type said so. A method could not declare “give me any ordered collection” without accepting `Collection` (which includes unordered `HashSet`) or overloading for each type. Java 21 (JEP 431) added three interfaces to fix that. This lesson covers them, then closes the module with the complexity cheat sheet for every collection.'],
      c: ['key', 'Java 21 gave every ordered collection one API for first, last and reverse.'], on: ['seq', 'set', 'map'], o: { mem: { hl: [0, 1, 2] } }, note: 'list.getLast()   deque.getLast()   linkedSet.getLast()   sortedSet.getLast()   // Java 21: one method', m: ['3', 'encounter', 'O(1)'] },
    { tag: 'THEORY', n: 'Encounter order', h: 'Theory: encounter order existed, a type for it did not',
      p: ['A collection has an **encounter order** when iterating it twice gives the same sequence, determined by the collection rather than by hash codes: insertion order for `ArrayList`, `ArrayDeque` and `LinkedHashSet`, sorted order for `TreeSet`. `HashSet` has an iteration order, but it is an accident of hashing, not something callers may rely on. Streams already distinguished “ordered” sources internally (`Spliterator.ORDERED`).',
        'JEP 431 turned the idea into types: `SequencedCollection<E>` for any collection with a defined first and last element and a reverse, `SequencedSet<E>` for sets with that property, and `SequencedMap<K, V>` for maps with ordered entries. They were inserted into the existing hierarchy rather than added beside it, so existing classes gained the methods without any code changes.'],
      c: ['tip', 'Encounter order = defined by the collection (insertion or sorting), not by hash codes.'], on: ['seq'], dim: ['cost'], o: { mem: { c: ['ArrayList, ArrayDeque, LinkedHashSet → insertion order', 'TreeSet, TreeMap → sorted order', 'HashSet, HashMap → no encounter order'], hl: [2] } }, note: 'interface SequencedCollection<E> extends Collection<E> { SequencedCollection<E> reversed(); … }', m: ['3', 'defined', '—'] },
    { tag: 'CONCEPT', n: 'Collection API', h: '`SequencedCollection`: seven methods',
      p: ['`SequencedCollection<E>` declares `reversed()` (abstract) and six default methods: `addFirst(e)`, `addLast(e)`, `getFirst()`, `getLast()`, `removeFirst()`, `removeLast()`. The defaults are built on iteration: `getFirst()` is `iterator().next()`, `getLast()` is `reversed().iterator().next()`, and `addFirst`/`addLast` throw `UnsupportedOperationException` unless the class overrides them. Classes such as `ArrayList` and `ArrayDeque` override all of them with direct O(1) versions.',
        'On an empty collection, `getFirst`, `getLast`, `removeFirst` and `removeLast` throw `NoSuchElementException`. That differs from `list.get(0)`, which throws `IndexOutOfBoundsException`, and from `deque.peekFirst()`, which returns `null`. Pick the method whose failure mode you want: throwing for “cannot be empty here”, `peek…` for “may be empty”.'],
      c: ['key', 'getFirst/getLast/removeFirst/removeLast throw NoSuchElementException on empty; peekFirst returns null.'], on: ['seq'], o: { mem: { c: ['getFirst() getLast() removeFirst() removeLast()', 'addFirst(e) addLast(e) reversed()', 'empty → NoSuchElementException'], hl: [0, 1] } }, note: 'List<String> names = …; String first = names.getFirst(), last = names.getLast();   // Java 21', m: ['7', 'encounter', 'O(1)'] },
    { tag: 'CONCEPT', n: 'Set & Map API', h: '`SequencedSet` and `SequencedMap`',
      p: ['`SequencedSet<E>` extends both `SequencedCollection<E>` and `Set<E>`, and narrows `reversed()` to return a `SequencedSet`. For sets, `addFirst` and `addLast` **relocate** an element that is already present (on `LinkedHashSet`), because a set cannot hold it twice. `LinkedHashSet` implements it, and `SortedSet` now extends it, so `TreeSet` has `getFirst()` as an alias of `first()`.',
        '`SequencedMap<K, V>` adds `firstEntry()`, `lastEntry()`, `pollFirstEntry()`, `pollLastEntry()`, `putFirst(k, v)`, `putLast(k, v)`, `reversed()`, and three views: `sequencedKeySet()`, `sequencedValues()` and `sequencedEntrySet()`. The plain `keySet()` still has static type `Set`, so call `sequencedKeySet()` when you want `getFirst` or `reversed` on the keys. Entries from `firstEntry` and friends are immutable snapshots.'],
      c: ['tip', 'Use sequencedKeySet() when you need getFirst/reversed on a map’s keys.'], on: ['set', 'map'], o: { mem: { c: ['LinkedHashSet.addFirst(existing) → relocates it', 'map.firstEntry() → snapshot entry', 'map.sequencedKeySet().reversed() → [b, a]'], hl: [0, 2] } }, note: 'LinkedHashMap<String, Integer> m = …; m.sequencedKeySet().getLast();', m: ['3', 'encounter', 'O(1)'] },
    { tag: 'THEORY', n: 'Retrofitting', h: 'Theory: where the new interfaces sit in the hierarchy',
      p: ['`List` and `Deque` now extend `SequencedCollection`; `LinkedHashSet` implements `SequencedSet`; `SortedSet` (hence `NavigableSet` and `TreeSet`) extends `SequencedSet`; `LinkedHashMap` implements `SequencedMap`; `SortedMap` (hence `NavigableMap`, `TreeMap`, `ConcurrentSkipListMap`) extends `SequencedMap`. Immutable lists from `List.of` are sequenced too, but read-only.',
        'Left out on purpose: `HashSet` and `HashMap` (no encounter order), `PriorityQueue` (its iteration order is not its removal order) and plain `Collection`. `EnumSet` and `EnumMap` iterate in declaration order but were not retrofitted either. `Collections` gained matching wrappers: `unmodifiableSequencedCollection`, `unmodifiableSequencedSet` and `unmodifiableSequencedMap`.'],
      c: ['key', 'Sequenced: List, Deque, LinkedHashSet/Map, SortedSet/Map. Not: HashSet, HashMap, PriorityQueue.'], on: ['seq', 'set', 'map'], f: [['seq', 'set', 'good', 'extends'], ['seq', 'map', 'good', 'parallel family']], o: { mem: { c: ['List, Deque → SequencedCollection', 'LinkedHashSet, SortedSet → SequencedSet', 'LinkedHashMap, SortedMap → SequencedMap'], hl: [0, 1, 2] } }, note: 'interface List<E> extends SequencedCollection<E>   ·   interface SortedMap<K, V> extends SequencedMap<K, V>', m: ['3', '—', '—'],
      table: [['Type', 'Sequenced as', 'addFirst / putFirst'], ['ArrayList, LinkedList', 'SequencedCollection (List)', 'supported'], ['ArrayDeque', 'SequencedCollection (Deque)', 'supported'], ['LinkedHashSet', 'SequencedSet', 'supported (relocates)'], ['TreeSet', 'SequencedSet (SortedSet)', 'UnsupportedOperationException'], ['LinkedHashMap', 'SequencedMap', 'supported (relocates)'], ['TreeMap', 'SequencedMap (SortedMap)', 'UnsupportedOperationException'], ['List.of(…)', 'SequencedCollection', 'UnsupportedOperationException'], ['HashSet, HashMap, PriorityQueue', 'not sequenced', '—']] },
    { tag: 'CONCEPT', n: 'reversed()', h: '`reversed()` is a live view, created in O(1)',
      p: ['`list.reversed()` does not copy: it returns a view that maps index i to `size - 1 - i`. Reads see later changes to the original, and writes go through: `l.reversed().set(0, x)` sets the **last** element of `l`, and `l.reversed().add(x)` appends to the end of the view, which is the **front** of `l`. Creating it costs O(1) regardless of size, and `for (var x : list.reversed())` is the clean reverse loop.',
        'Contrast `Collections.reverse(list)`, which reverses in place in O(n) and changes the original permanently. For a `TreeSet` or `TreeMap`, `reversed()` is the same as `descendingSet()` / `descendingMap()`. For a `LinkedHashMap`, `reversed()` gives a reverse-ordered map view whose `entrySet`, `keySet` and `forEach` all run backwards.'],
      c: ['warn', 'reversed() is a view: writing to it changes the original, at the mirrored position.'], on: ['seq'], o: { mem: { c: ['l = [1, 2, 3]   r = l.reversed() = [3, 2, 1]', 'r.add(9) → l = [9, 1, 2, 3]', 'r.set(0, 8) → l = [9, 1, 2, 8]'], hl: [1, 2] } }, note: 'for (String s : history.reversed()) System.out.println(s);   // newest first, no copy', m: ['n', 'reversed', 'O(1) view'] },
    { tag: 'PROBLEM', n: 'Refusals', h: 'Where the new methods refuse: immutables, sorted collections, empty ones',
      p: ['`addFirst`/`addLast` and `putFirst`/`putLast` throw `UnsupportedOperationException` on unmodifiable collections (`List.of`, `Collections.unmodifiable…`) and on **sorted** ones (`TreeSet`, `TreeMap`), because there the comparator decides positions. `removeFirst` works on a `TreeSet` (same as `pollFirst`, but throwing when empty) and fails on unmodifiable lists.',
        'A subtle one: code that calls `getFirst()` where it used to call `get(0)` changes its exception from `IndexOutOfBoundsException` to `NoSuchElementException`; tests that assert the old type break. And because `getFirst`/`getLast` were added to `List`, third-party classes that already had methods with those names but different return types or semantics (common in older collection libraries and some Kotlin interop cases) hit compile errors or surprising overrides when moving to Java 21.'],
      c: ['warn', 'Sorted or unmodifiable → addFirst/putFirst throw; empty → getFirst throws NoSuchElementException.'], bad: ['seq', 'map'], o: { mem: { c: ['List.of(1).addFirst(0) → UnsupportedOperationException', 'new TreeSet<>(…).addFirst(0) → UnsupportedOperationException', 'new ArrayList<>().getFirst() → NoSuchElementException'], hl: [0, 1, 2] } }, note: 'Integer first = list.isEmpty() ? null : list.getFirst();', m: ['3', '—', 'throws'] },
    { tag: 'CONCEPT', n: 'APIs', h: 'Accept `SequencedCollection` when order matters, not `Collection`',
      p: ['A method that needs order can now say so: `static <T> T newest(SequencedCollection<T> events) { return events.getLast(); }` accepts an `ArrayList`, an `ArrayDeque`, a `LinkedHashSet` or a `TreeSet`, and rejects a `HashSet` at compile time. Before Java 21 the choice was between `List` (too narrow) and `Collection` (too wide, letting unordered sets in).',
        'Return types benefit too: a method returning `SequencedMap<String, Integer>` promises callers a stable order without committing to `LinkedHashMap` or `TreeMap`. To hand out read-only access while keeping the order guarantees, wrap with `Collections.unmodifiableSequencedMap(m)`. As always, prefer the narrowest type that expresses what you need.'],
      c: ['tip', 'Parameter needs first/last/reverse? Declare SequencedCollection<T>.'], on: ['seq', 'set', 'map'], o: { mem: { c: ['newest(new ArrayList<>(…)) ✓', 'newest(new TreeSet<>(…)) ✓', 'newest(new HashSet<>(…)) ✗ compile error'], hl: [2] } }, note: 'static <T> T newest(SequencedCollection<T> events) { return events.getLast(); }', m: ['3', 'encounter', 'O(1)'] },
    { tag: 'TRADE-OFF', n: 'List costs', h: 'Cost sheet part 1: lists and deques',
      p: ['`ArrayList`: O(1) `get`/`set`, amortised O(1) `add` at the end, O(n) insert or remove elsewhere (shifting), O(n) `contains`. `LinkedList`: O(1) at both ends and at an iterator position, O(n) `get(i)` (walks from the nearer end), O(n) `contains`, and about 24 bytes per node. `ArrayDeque`: amortised O(1) at both ends, no index access.',
        '`CopyOnWriteArrayList`: O(1) reads and iteration without locks, O(n) every write because the array is copied. Sequenced methods follow the structure: `getLast` is O(1) on all of these, `removeFirst` is O(n) on `ArrayList` (it shifts every element) but O(1) on `ArrayDeque` and `LinkedList`, which is why a queue should never be an `ArrayList`.'],
      c: ['warn', 'ArrayList.removeFirst() is O(n): use ArrayDeque for queues.'], on: ['cost'], o: { mem: { c: ['ArrayList: get O(1), add end O(1)*, removeFirst O(n)', 'LinkedList: ends O(1), get(i) O(n)', 'ArrayDeque: ends O(1), no get(i)'], hl: [0] } }, note: '* amortised   ·   ArrayList.removeFirst() shifts n - 1 elements', m: ['4', '—', 'see table'],
      table: [['Operation', 'ArrayList', 'LinkedList', 'ArrayDeque', 'CopyOnWriteArrayList'], ['get(i) / set(i)', 'O(1)', 'O(n)', '—', 'O(1) / O(n)'], ['add at end', 'O(1)*', 'O(1)', 'O(1)*', 'O(n)'], ['add / remove at front', 'O(n)', 'O(1)', 'O(1)*', 'O(n)'], ['add / remove in middle', 'O(n)', 'O(n) find, O(1) unlink', '—', 'O(n)'], ['contains', 'O(n)', 'O(n)', 'O(n)', 'O(n)'], ['getFirst / getLast', 'O(1)', 'O(1)', 'O(1)', 'O(1)'], ['memory / element', '~4–8 B', '~24 B node', '~4–8 B', '~4–8 B']] },
    { tag: 'TRADE-OFF', n: 'Set & map costs', h: 'Cost sheet part 2: sets, maps and priority queues',
      p: ['Hash structures (`HashMap`, `HashSet`, `LinkedHashMap`, `LinkedHashSet`, `ConcurrentHashMap`) give O(1) average `get`/`put`/`contains`/`remove`, O(log n) worst case per bucket since Java 8, and O(capacity) or O(n) iteration. Tree structures (`TreeMap`, `TreeSet`) give O(log n) for everything including `floor`/`ceiling`/`first`, sorted iteration, and O(1) range views. `ConcurrentSkipListMap` matches them with expected O(log n).',
        '`EnumMap`/`EnumSet` are O(1) array or bit operations. `PriorityQueue` is O(log n) `offer`/`poll`, O(1) `peek`, O(n) `contains`/`remove(o)`. Memory roughly ranks `EnumSet` < arrays < `ArrayDeque` < `HashMap` (~32–48 B per entry) < `LinkedHashMap` < `TreeMap` (~40–48 B per entry). Boxing adds 16 bytes per `Integer` outside the small-value cache.'],
      c: ['key', 'Hash: O(1) avg, no order. Tree: O(log n), sorted + ranges. Enum: O(1), smallest.'], on: ['cost'], o: { mem: { c: ['HashMap/HashSet: O(1) avg, O(log n) worst bucket', 'TreeMap/TreeSet: O(log n), sorted, ranges', 'PriorityQueue: O(log n) offer/poll, O(1) peek'], hl: [0, 1] } }, note: 'O(1) avg: Hash*   ·   O(log n): Tree*, SkipList*, heap offer/poll   ·   O(1): Enum*, ends of ArrayDeque', m: ['8', '—', 'see table'],
      table: [['Structure', 'get / contains', 'add / put', 'remove', 'Order', 'Extra'], ['HashMap / HashSet', 'O(1) avg', 'O(1) avg', 'O(1) avg', 'none', 'null key OK'], ['LinkedHashMap / Set', 'O(1) avg', 'O(1) avg', 'O(1) avg', 'insertion / access', 'LRU'], ['TreeMap / TreeSet', 'O(log n)', 'O(log n)', 'O(log n)', 'sorted', 'floor, ranges'], ['EnumMap / EnumSet', 'O(1)', 'O(1)', 'O(1)', 'declaration', 'enum keys only'], ['PriorityQueue', 'peek O(1), contains O(n)', 'O(log n)', 'poll O(log n), remove(o) O(n)', 'heap', 'no nulls'], ['ConcurrentHashMap', 'O(1) avg', 'O(1) avg', 'O(1) avg', 'none', 'thread-safe, no nulls'], ['ConcurrentSkipListMap', 'O(log n)', 'O(log n)', 'O(log n)', 'sorted', 'thread-safe']] },
    { tag: 'CASE', n: 'Choosing', h: 'Case: choose the collection from the requirement',
      p: ['“Ordered list of order lines, accessed by position” → `ArrayList`. “Work queue processed oldest first” → `ArrayDeque`. “Undo history, newest first” → `ArrayDeque` as a stack (or `list.reversed()` for display). “Tags on a post, no duplicates, shown in the order added” → `LinkedHashSet`. “Leaderboard, top 10 and rank lookups” → `TreeMap` or `TreeSet` with a tie-breaker. “Users by id” → `HashMap`. “Per-status counters” → `EnumMap`.',
        '“Last 1000 viewed products” → `LinkedHashMap` in access order with `removeEldestEntry`. “Next job by deadline” → `PriorityQueue`. “Nearest price tier” → `TreeMap.floorEntry`. “Shared counters across threads” → `ConcurrentHashMap.merge`. “Constant lookup table” → `Map.of`. Every one of these is a sentence from a real ticket, and naming the structure plus one reason is the expected interview answer.'],
      c: ['tip', 'State the requirement in one sentence; the collection usually falls out of it.'], on: ['seq', 'set', 'map', 'cost'], o: { mem: { c: ['oldest first → ArrayDeque', 'unique + insertion order → LinkedHashSet', 'nearest key / ranges → TreeMap', 'recently used, bounded → LinkedHashMap (access order)'], hl: [0, 1, 2, 3] } }, note: 'requirement → behaviour (order? unique? key? ends?) → interface → cheapest implementation', m: ['12', '—', '—'] },
    { tag: 'INTERVIEW', n: 'Rapid fire', h: 'Interview: the collection questions you will hear',
      p: ['“ArrayList vs LinkedList?” ArrayList for almost everything: O(1) index, compact, cache-friendly; LinkedList only for heavy insertion at iterator positions. “HashMap vs TreeMap?” O(1) unordered vs O(log n) sorted with navigation. “HashMap vs Hashtable vs ConcurrentHashMap?” unsynchronized vs legacy fully-synchronized vs fine-grained concurrent. “How does HashMap work?” buckets, spreading, equals, resize, treeify.',
        '“What is fail-fast?” iterators check `modCount` and throw `ConcurrentModificationException`. “Comparable vs Comparator?” natural order inside the class vs external strategy. “What did Java 21 add to collections?” sequenced interfaces: `getFirst`, `getLast`, `reversed`, `firstEntry`, `putFirst`. “Stack implementation?” `ArrayDeque`, not `Stack`. Each answer: the mechanism in one sentence, then the consequence.'],
      c: ['key', 'Answer shape: the mechanism, the cost, and when you would pick the other one.'], on: ['cost'], dim: ['seq'], note: 'mechanism → cost → when to pick the alternative', m: ['10', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: one API for ordered collections, one sheet for costs',
      p: ['Java 21’s `SequencedCollection`, `SequencedSet` and `SequencedMap` give every collection with an encounter order the same methods: `getFirst`, `getLast`, `addFirst`, `addLast`, `removeFirst`, `removeLast`, `reversed`, and for maps `firstEntry`, `pollFirstEntry`, `putFirst` and sequenced views. `reversed()` is a live O(1) view. Sorted and unmodifiable collections refuse positional inserts; empty ones throw `NoSuchElementException` from `getFirst`.',
        'The costs decide the class: arrays for index access, circular arrays for ends, hash tables for O(1) keys, trees for order and ranges, heaps for smallest-first, bits for enums and small ints, concurrent variants for threads. That closes Collections II; next module turns to lambdas, the functional interfaces behind `removeIf`, `computeIfAbsent` and every comparator in these lessons.'],
      c: ['key', 'Sequenced types say “ordered”; the cost sheet says which ordered (or unordered) structure to use.'], on: ['seq', 'set', 'map', 'cost'], note: 'getFirst · getLast · reversed · firstEntry · pollFirstEntry · putFirst · sequencedKeySet', m: ['3', 'encounter', 'O(1) view'],
      table: [['Java 21 method', 'Replaces'], ['list.getLast()', 'list.get(list.size() - 1)'], ['set.getFirst() (LinkedHashSet)', 'set.iterator().next()'], ['coll.reversed()', 'copy + Collections.reverse, descendingIterator'], ['map.firstEntry() (LinkedHashMap)', 'map.entrySet().iterator().next()'], ['map.pollFirstEntry()', 'iterator().next() + remove'], ['map.putFirst(k, v)', 'rebuild the map'], ['SequencedCollection<T> param', 'List<T> (too narrow) or Collection<T> (too wide)']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;

public class Main {
    static <T> T newest(SequencedCollection<T> events) {
        return events.getLast();
    }

    public static void main(String[] args) {
        List<Integer> list = new ArrayList<>(List.of(1, 2, 3));
        Deque<Integer> deque = new ArrayDeque<>(List.of(1, 2, 3));
        LinkedHashSet<Integer> linked = new LinkedHashSet<>(List.of(1, 2, 3));
        TreeSet<Integer> sorted = new TreeSet<>(List.of(3, 1, 2));
        for (SequencedCollection<Integer> c : List.of(list, deque, linked, sorted)) {
            System.out.println(c.getClass().getSimpleName() + " first=" + c.getFirst() + " last=" + c.getLast()
                    + " reversed=" + c.reversed() + " newest=" + newest(c));
        }

        List<Integer> r = list.reversed();
        r.add(9);
        r.set(0, 8);
        list.add(7);
        System.out.println("list " + list + " view " + r);

        linked.addFirst(3);
        System.out.println("LinkedHashSet addFirst(3) " + linked);

        LinkedHashMap<String, Integer> map = new LinkedHashMap<>();
        map.put("a", 1);
        map.put("b", 2);
        map.putFirst("c", 3);
        System.out.println("map " + map + " first=" + map.firstEntry() + " keys reversed=" + map.sequencedKeySet().reversed());

        try {
            sorted.addFirst(0);
        } catch (UnsupportedOperationException e) {
            System.out.println("TreeSet.addFirst -> UnsupportedOperationException");
        }
        try {
            new ArrayList<Integer>().getFirst();
        } catch (NoSuchElementException e) {
            System.out.println("empty getFirst -> NoSuchElementException");
        }
    }
}`, out: `ArrayList first=1 last=3 reversed=[3, 2, 1] newest=3
ArrayDeque first=1 last=3 reversed=[3, 2, 1] newest=3
LinkedHashSet first=1 last=3 reversed=[3, 2, 1] newest=3
TreeSet first=1 last=3 reversed=[3, 2, 1] newest=3
list [9, 1, 2, 8, 7] view [7, 8, 2, 1, 9]
LinkedHashSet addFirst(3) [3, 1, 2]
map {c=3, a=1, b=2} first=c=3 keys reversed=[b, a, c]
TreeSet.addFirst -> UnsupportedOperationException
empty getFirst -> NoSuchElementException` },
  quiz: [
    ['Which Java version added `getFirst()` to `List`?', ['Java 17', 'Java 21', 'Java 8'], 1, 'JEP 431 Sequenced Collections, Java 21.'],
    ['What does `list.reversed()` return?', ['A reversed copy', 'A live reverse-ordered view', 'void; it reverses in place'], 1, 'It is an O(1) view; writes go through to the original.'],
    ['What does `new TreeSet<>(List.of(1)).addFirst(0)` do?', ['Adds 0 first', 'Throws UnsupportedOperationException', 'Returns false'], 1, 'Sorted collections choose positions by comparator, so addFirst is unsupported.'],
  ],
  cheat: ['Java 21 (JEP 431): SequencedCollection (getFirst, getLast, addFirst, addLast, removeFirst, removeLast, reversed), SequencedSet, SequencedMap.', 'SequencedMap: firstEntry, lastEntry, pollFirstEntry, pollLastEntry, putFirst, putLast, reversed, sequencedKeySet/Values/EntrySet.', 'Sequenced: List, Deque, LinkedHashSet/Map, SortedSet/Map. Not: HashSet, HashMap, PriorityQueue.', 'reversed() = live O(1) view; r.add(x) on a reversed list inserts at the original’s front.', 'Empty → getFirst throws NoSuchElementException (get(0) threw IndexOutOfBounds).', 'Sorted / unmodifiable → addFirst/putFirst throw UnsupportedOperationException; LinkedHash* addFirst relocates.', 'Costs: ArrayList get O(1), removeFirst O(n); ArrayDeque ends O(1); Hash* O(1) avg; Tree* O(log n); PQ offer/poll O(log n), peek O(1).', 'Accept SequencedCollection<T> when order matters; Collections.unmodifiableSequenced* for read-only.'],
}),
};
