import { lesson } from '../mk.js';
export default {
'collections-hierarchy': lesson({
  min: 22,
  learn: ['Draw the Collections Framework map: `Iterable` → `Collection` → `List` / `Set` / `Queue` / `Deque`, with `Map` beside it', 'Explain what each interface promises (order, duplicates, keys, access ends) and which classes implement it', 'Know the optional-operation rule and why `List.of(1).add(2)` throws `UnsupportedOperationException`', 'Use the Java 21 sequenced interfaces: `getFirst`, `getLast`, `addFirst`, `reversed`', 'Quote the Big-O of the core operations for the main implementations', 'Choose a collection from requirements, and declare variables by interface'],
  met: ['Interfaces', 'Impl. classes', 'Lookup cost'],
  boxes: [['iter', 'Iterable<T>', 'play', 'for-each'], ['coll', 'Collection<E>', 'layers', 'add · remove · contains'], ['sub', 'List · Set · Queue', 'grid', 'order and uniqueness rules'], ['map', 'Map<K, V>', 'key', 'not a Collection']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'THE FAMILY', c: ['List: ArrayList, LinkedList, (Vector, Stack), CopyOnWriteArrayList', 'Set: HashSet, LinkedHashSet, TreeSet, EnumSet', 'Queue/Deque: ArrayDeque, PriorityQueue, LinkedList', 'Map: HashMap, LinkedHashMap, TreeMap, EnumMap, ConcurrentHashMap'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Twenty-odd classes, one question: which one holds my data?',
      p: ['Every Java program stores groups of objects: order lines, users by id, tasks waiting to run, words already seen. The JDK ships more than twenty general-purpose implementations in `java.util` and `java.util.concurrent`, and interviewers love to ask why you picked `ArrayList` over `LinkedList` or `HashMap` over `TreeMap`. Picking by habit works until a `contains` call inside a loop turns a 10 ms job into a 10 minute one.',
        'The way out is the interface map. A handful of interfaces describe **behaviour**: is there an order, are duplicates allowed, can I look things up by key, do I take from the front? Classes are then just implementations with different costs. This lesson draws that map; the rest of the module opens up `ArrayList`, `LinkedList`, iterators, ordering and the `Collections` utility class.'],
      c: ['key', 'Choose the interface from the behaviour you need, then the class from the costs you can afford.'], on: ['coll', 'sub', 'map'], note: 'List<Order> lines   ·   Map<Long, User> byId   ·   Deque<Task> todo   ·   Set<String> seen', m: ['~10', '20+', '?'] },
    { tag: 'THEORY', n: 'The hierarchy', h: 'Theory: Iterable at the root, Collection under it, Map on its own',
      p: ['`Iterable<T>` has one abstract method, `iterator()`, and is what makes `for (T x : thing)` compile. `Collection<E>` extends it and adds the group operations: `add`, `remove`, `contains`, `size`, `isEmpty`, `clear`, `addAll`, `removeAll`, `retainAll`, `toArray` and, since Java 8, `stream()` and `removeIf`. Under `Collection` sit `List` (ordered, indexed, duplicates allowed), `Set` (no duplicates), and `Queue` (hold elements for processing), with `Deque` extending `Queue` for both ends.',
        '`Map<K, V>` is **not** a `Collection`. It stores key-value pairs, and an `add(E)` method makes no sense for pairs. Instead a map offers three **views** that are collections: `keySet()` (a `Set<K>`), `values()` (a `Collection<V>`) and `entrySet()` (a `Set<Map.Entry<K, V>>`). Sorted variants add `SortedSet`/`NavigableSet` and `SortedMap`/`NavigableMap`, and Java 21 slipped the sequenced interfaces in between.'],
      c: ['tip', 'Iterable → Collection → List/Set/Queue → Deque; Map is a separate root whose keySet, values and entrySet are collections.'], on: ['iter', 'coll', 'sub'], dim: ['map'], f: [['iter', 'coll', 'good', 'extends'], ['coll', 'sub', 'good', 'extends']], o: { mem: { c: ['Iterable<T> → Collection<E>', 'Collection → List, Set, Queue (→ Deque)', 'Set → SortedSet → NavigableSet', 'Map (separate) → SortedMap → NavigableMap'], hl: [1] } }, note: 'interface List<E> extends SequencedCollection<E>   ·   interface Map<K, V> { … }   // no extends Collection', m: ['~10', '—', '—'] },
    { tag: 'CONCEPT', n: 'Collection API', h: 'What every Collection can do, and what “optional operation” means',
      p: ['Whatever the class, a `Collection<E> c` answers `c.size()`, `c.isEmpty()`, `c.contains(x)` and `c.iterator()`, and the bulk methods work on any other collection: `c.addAll(other)`, `c.removeAll(other)`, `c.retainAll(other)` (keep only the intersection), `c.containsAll(other)`. `contains` and `remove(Object)` use `equals`, so a class without a proper `equals` cannot be found by value. `toArray(new String[0])` or, since Java 11, `toArray(String[]::new)` gives a typed array.',
        'The Javadoc marks the mutators as **optional operations**. An implementation that does not support one throws `UnsupportedOperationException` instead of doing it. `List.of(1, 2).add(3)`, `Arrays.asList(1, 2).add(3)` and `Collections.unmodifiableList(l).set(0, x)` all compile, because the type says `List`, and all throw at run time. The type system does not separate read-only from mutable collections: that is a deliberate trade-off to keep the interface count small.'],
      c: ['warn', 'The static type List promises add; the object may still refuse it with UnsupportedOperationException.'], on: ['coll'], bad: ['sub'], o: { mem: { c: ['c.add(x) · c.remove(x) · c.contains(x) · c.size()', 'c.addAll · removeAll · retainAll · containsAll', 'List.of(1, 2).add(3) → UnsupportedOperationException'], hl: [2] } }, note: 'boolean changed = c.add(x);   // false when a Set already had x', m: ['1', '—', 'O(?)'] },
    { tag: 'CONCEPT', n: 'List', h: '`List`: ordered by position, duplicates welcome, index access',
      p: ['A `List<E>` keeps elements in the order you put them and addresses them by a zero-based index: `get(i)`, `set(i, x)`, `add(i, x)`, `remove(int i)`, `indexOf(x)`, `subList(from, to)`, `sort(cmp)`. Two lists are equal when they hold equal elements in the same order, whatever their classes: `new ArrayList<>(List.of(1, 2)).equals(new LinkedList<>(List.of(1, 2)))` is `true`.',
        '`ArrayList` (a growable array) is the default choice: O(1) `get`, amortised O(1) `add` at the end. `LinkedList` is a doubly linked list that also implements `Deque`. `Vector` and `Stack` are synchronized Java 1.0 leftovers. `CopyOnWriteArrayList` (in `java.util.concurrent`) copies the array on each write, which suits lists read by many threads and rarely changed. Beware `remove(1)` on a `List<Integer>`: it removes **index** 1, not the value 1.'],
      c: ['tip', 'Default to ArrayList; lessons 2 and 3 show why LinkedList rarely wins.'], on: ['sub'], o: { mem: { c: ['List<String> l = new ArrayList<>(List.of("b", "a", "b"))', 'l.get(0) = "b"   l.indexOf("a") = 1', 'duplicates kept, insertion order kept'], hl: [2] } }, note: 'List<Integer> l = new ArrayList<>(List.of(5, 1)); l.remove(1);   // removes index 1 → [5]', m: ['~10', '4', 'O(1) get'] },
    { tag: 'CONCEPT', n: 'Set', h: '`Set`: at most one of each, decided by `equals` and `hashCode`',
      p: ['A `Set<E>` rejects duplicates: `add` returns `false` when an equal element is already present. Which elements count as equal depends on the implementation: `HashSet` and `LinkedHashSet` use `hashCode` then `equals`; `TreeSet` uses `compareTo` or a `Comparator`, so two elements that compare as 0 are duplicates even if `equals` says otherwise. Two sets are equal when they hold the same elements, regardless of order.',
        '`HashSet` gives O(1) average `add`/`contains` and **no** defined iteration order. `LinkedHashSet` keeps insertion order for a little extra memory. `TreeSet` keeps elements sorted (O(log n) operations) and adds navigation: `first`, `floor`, `ceiling`, `headSet`. `EnumSet` is a bit vector for enum constants and is the fastest of all. Turning a list into a set is the one-line deduplication idiom: `new LinkedHashSet<>(list)` keeps the first occurrence of each.'],
      c: ['key', 'A Set’s idea of “duplicate” is the implementation’s: equals/hashCode for hash sets, compareTo for TreeSet.'], on: ['sub'], o: { mem: { c: ['new LinkedHashSet<>(List.of("b", "a", "b")) → [b, a]', 'new TreeSet<>(List.of("b", "a", "b"))    → [a, b]', 'set.add("a") → false (already there)'], hl: [0, 1] } }, note: 'Set<String> seen = new HashSet<>();   if (!seen.add(word)) System.out.println("repeat: " + word);', m: ['~10', '4', 'O(1) avg'] },
    { tag: 'CONCEPT', n: 'Queue & Deque', h: '`Queue` and `Deque`: two method families, one that throws and one that returns a flag',
      p: ['`Queue<E>` holds elements waiting to be processed. It has two families of methods: `add` / `remove` / `element` throw an exception when they cannot act (full, empty), while `offer` / `poll` / `peek` return `false` or `null`. In practice you use the second family: `while ((t = q.poll()) != null) handle(t);`. `PriorityQueue` is a binary heap that always hands out the smallest element (by natural order or a comparator), not the oldest.',
        '`Deque<E>` (“deck”) adds both ends: `offerFirst`, `offerLast`, `pollFirst`, `pollLast`, `peekFirst`, `peekLast`, plus stack methods `push`, `pop`, `peek`. `ArrayDeque`, a circular array, is the recommended queue **and** stack: faster than `LinkedList` and than the legacy `Stack`. Neither `ArrayDeque` nor `PriorityQueue` accepts `null`, because `null` is the “empty” signal of `poll` and `peek`.'],
      c: ['tip', 'Use Deque<T> stack = new ArrayDeque<>() for stacks and queues alike; avoid Stack and LinkedList.'], on: ['sub'], o: { mem: { c: ['offer/poll/peek → false/null when impossible', 'add/remove/element → exception when impossible', 'ArrayDeque: push/pop at the head = stack; offer/poll = FIFO queue'], hl: [0] } }, note: 'Deque<Integer> d = new ArrayDeque<>(); d.push(1); d.push(2); d.pop();   // 2 (LIFO)', m: ['~10', '4', 'O(1) ends'] },
    { tag: 'THEORY', n: 'Map', h: 'Theory: `Map` associates keys with values, and its views are live',
      p: ['A `Map<K, V>` holds at most one value per key: `put(k, v)` returns the previous value or `null`, `get(k)` returns the value or `null`, `getOrDefault`, `containsKey`, `remove(k)`. Java 8 added the compound updates that replace most `if (map.containsKey…)` code: `putIfAbsent`, `computeIfAbsent(k, f)`, `computeIfPresent`, `compute`, and `merge(k, 1, Integer::sum)`, the counting idiom.',
        '`keySet()`, `values()` and `entrySet()` are **views** backed by the map, not copies: removing a key from `keySet()` removes the entry from the map, and `entry.setValue(v)` writes through. The implementations mirror the sets: `HashMap` (no order), `LinkedHashMap` (insertion or access order), `TreeMap` (sorted keys), `EnumMap`, and `ConcurrentHashMap` for threads. `Hashtable` is the synchronized Java 1.0 version and, like `Vector`, belongs in legacy code only.'],
      c: ['key', 'A HashSet is a HashMap with dummy values: the same hashing rules decide both.'], on: ['map'], dim: ['sub'], o: { mem: { c: ['counts.merge("b", 1, Integer::sum)', 'TreeMap {a=1, b=2}  keySet() = [a, b] (live view)', 'map.keySet().remove("a") → entry gone from map'], hl: [1] } }, note: 'for (Map.Entry<String, Integer> e : counts.entrySet()) System.out.println(e.getKey() + "=" + e.getValue());', m: ['~10', '5', 'O(1) avg'] },
    { tag: 'VERSION', n: 'Sequenced', h: 'Java 21: `SequencedCollection`, `SequencedSet` and `SequencedMap`', v: 'Java 21',
      p: ['Before Java 21, “give me the last element” was `list.get(list.size() - 1)` for a list, `deque.peekLast()` for a deque, `sortedSet.last()` for a sorted set, and a full iteration for a `LinkedHashSet`. JEP 431 added interfaces for collections with a defined encounter order: `SequencedCollection` (`getFirst`, `getLast`, `addFirst`, `addLast`, `removeFirst`, `removeLast`, `reversed()`), `SequencedSet` and `SequencedMap` (`firstEntry`, `lastEntry`, `pollFirstEntry`, `putFirst`, `sequencedKeySet()`, `reversed()`).',
        '`List`, `Deque`, `LinkedHashSet`, `SortedSet`, `LinkedHashMap` and `SortedMap` were retrofitted to extend them. `reversed()` returns a **view**, not a copy: `list.reversed().set(0, x)` changes the last element of the original. `HashSet` and `HashMap` do not implement them, because they have no order. Unmodifiable or sorted collections throw `UnsupportedOperationException` from `addFirst`/`addLast` where position is not theirs to choose.'],
      c: ['tip', 'On Java 21+, write list.getLast(), not list.get(list.size() - 1).'], on: ['coll', 'sub', 'map'], o: { mem: { c: ['list.getFirst() / list.getLast()', 'list.reversed() → live reversed view', 'linkedHashMap.firstEntry() / pollLastEntry()'], hl: [1] } }, note: 'List<String> l = List.of("a", "b", "c"); l.getLast();   // "c"   l.reversed() → [c, b, a]', m: ['3 new', '6 retrofitted', 'O(1) ends'] },
    { tag: 'THEORY', n: 'Big-O map', h: 'Theory: the costs that decide between implementations',
      p: ['The interface says what an operation does; the class decides what it costs. An `ArrayList` reads any index in O(1) but `contains` scans every element, O(n). A `HashSet` answers `contains` in O(1) on average but has no index. A `TreeSet` pays O(log n) everywhere and in exchange keeps everything sorted. `LinkedList` inserts in O(1) only when you already hold a position (an iterator); finding that position is O(n).',
        'Memory matters too. An `ArrayList` of n references is about 4n to 8n bytes plus the elements; a `LinkedList` adds a 24-byte node per element, and a `HashMap` a 32-byte node plus the bucket array. For a million `Integer`s that is the difference between roughly 20 MB and 60 MB. The table below is worth knowing by heart, because “what is the complexity of …?” is a standard interview follow-up.'],
      table: [['Operation', 'ArrayList', 'LinkedList', 'HashSet/Map', 'TreeSet/Map', 'ArrayDeque'], ['get(i) / get(k)', 'O(1)', 'O(n)', 'O(1) avg', 'O(log n)', '—'], ['add at end', 'O(1) amortised', 'O(1)', 'O(1) avg', 'O(log n)', 'O(1)'], ['add/remove at front', 'O(n)', 'O(1)', '—', '—', 'O(1)'], ['contains', 'O(n)', 'O(n)', 'O(1) avg', 'O(log n)', 'O(n)'], ['iteration order', 'insertion', 'insertion', 'none', 'sorted', 'insertion']],
      c: ['warn', 'list.contains(x) inside a loop over another list is O(n·m): copy one side into a HashSet first.'], on: ['sub', 'map'], note: 'Set<String> allowed = new HashSet<>(allowList);   for (String u : users) if (allowed.contains(u)) …   // O(n + m)', m: ['~10', '—', 'O(1)…O(n)'] },
    { tag: 'PROBLEM', n: 'Equality rules', h: 'The collection is only as correct as the element’s `equals` and `hashCode`',
      p: ['`contains`, `remove(Object)`, `indexOf`, `Set.add` and `Map.get` all locate elements by equality. A class that does not override `equals` compares by identity, so `list.contains(new Point(1, 2))` is `false` even when an equal-looking point is in the list. Override `equals` without `hashCode` and a `HashSet` happily stores two “equal” points, because they land in different buckets and `equals` is never called. Records generate both correctly.',
        'Mutation is the second trap. Put a mutable object into a `HashSet`, change a field that `hashCode` reads, and the object now sits in the bucket of its old hash: `contains` returns `false` and `remove` cannot find it, while iteration still shows it. Keys and set elements should be immutable, or at least not mutated while inside. Sorted collections have the same rule with `compareTo`: change the sort field and the tree is silently corrupt.'],
      c: ['warn', 'Never mutate the fields an element’s hashCode or compareTo reads while it is inside a set or used as a map key.'], bad: ['sub', 'map'], o: { mem: { c: ['class Point { int x, y; }   // no equals/hashCode', 'list.contains(new Point(1, 2)) → false (identity)', 'record Point(int x, int y) → true (generated equals)'], hl: [1] } }, note: 'p.x = 99;   // p is inside a HashSet → set.contains(p) == false, set.size() == 1', m: ['~10', '—', 'broken'] },
    { tag: 'CONCEPT', n: 'Code to interfaces', h: 'Declare by interface, construct by class, and use the factories',
      p: ['Write `List<String> names = new ArrayList<>();`, not `ArrayList<String> names = …`. Parameters and return types should be the narrowest interface that works: a method that only loops takes `Iterable<T>` or `Collection<T>`, one that needs indexes takes `List<T>`. Then switching to `LinkedList` or `CopyOnWriteArrayList` touches one line, and callers can pass any implementation. Return empty collections, never `null`: `List.of()` or `Collections.emptyList()`.',
        'Java 9 added compact factories: `List.of(a, b)`, `Set.of(a, b)`, `Map.of(k1, v1, k2, v2)` (up to 10 pairs) and `Map.ofEntries(…)`. They return **unmodifiable** collections that reject `null` elements, and `Set.of`/`Map.of` reject duplicates with `IllegalArgumentException` and iterate in an unspecified order that changes from run to run. When you need a mutable copy, wrap: `new ArrayList<>(List.of(1, 2, 3))`. Lesson 6 covers the unmodifiable family in detail.'],
      c: ['key', 'Variable types are interfaces; only the new expression names a class.'], on: ['coll', 'sub'], o: { mem: { c: ['List<String> names = new ArrayList<>();', 'static int total(Collection<Integer> xs)', 'return List.of();   // never return null'], hl: [0] } }, note: 'Map<String, Integer> ages = Map.of("ann", 31, "bob", 27);   // unmodifiable, no nulls, no duplicate keys', m: ['~10', '—', '—'] },
    { tag: 'CASE', n: 'Choosing', h: 'Case: from requirement to collection in four questions',
      p: ['Ask in order. **Key → value lookup?** Use a `Map`: `HashMap` by default, `LinkedHashMap` to keep insertion order or build an LRU cache, `TreeMap` for sorted keys or range queries, `EnumMap` for enum keys. **Uniqueness?** Use a `Set` with the same three-way choice. **Processing order (FIFO, LIFO, priority)?** `ArrayDeque` or `PriorityQueue`. **Otherwise** a `List`, which almost always means `ArrayList`.',
        'Then check the non-functional needs. Many threads? `ConcurrentHashMap`, `CopyOnWriteArrayList`, or a `BlockingQueue` (module M23), not `Collections.synchronizedList`. Read-only after construction? `List.copyOf` or `Map.copyOf`. Primitive-heavy hot loops? Plain `int[]` beats `List<Integer>` by 4–5× in memory. A typical interview prompt, “track the top 10 scores as they arrive”, is answered with a `PriorityQueue` of size 10, not by sorting a list each time.'],
      table: [['Need', 'Pick'], ['Ordered sequence, index access', 'ArrayList'], ['Unique items, fast lookup', 'HashSet (LinkedHashSet to keep order)'], ['Sorted, range queries', 'TreeSet / TreeMap'], ['Key → value', 'HashMap (LinkedHashMap, TreeMap, EnumMap)'], ['FIFO queue or stack', 'ArrayDeque'], ['Smallest/largest first', 'PriorityQueue'], ['Shared between threads', 'ConcurrentHashMap, CopyOnWriteArrayList, BlockingQueue']],
      c: ['tip', 'Map? Set? Queue? Else ArrayList: then refine for order, sorting and threads.'], on: ['sub', 'map'], note: 'PriorityQueue<Integer> top = new PriorityQueue<>();   top.offer(s); if (top.size() > 10) top.poll();', m: ['~10', '—', '—'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: `Collection` vs `Collections`, and why `Map` is not a `Collection`',
      p: ['“What is the difference between `Collection` and `Collections`?” `Collection` is the root interface of lists, sets and queues. `Collections` is a final utility class of static methods: `sort`, `reverse`, `shuffle`, `max`, `frequency`, `unmodifiableList`, `synchronizedMap`, `emptyList` (lesson 6). The same pattern pairs `Array`/`Arrays` and `Object`/`Objects`.',
        '“Why does `Map` not extend `Collection`?” Because the core `Collection` methods do not fit pairs: `add(E)` would need a key-value element, and `contains` would be ambiguous between keys and values. The designers chose views instead (`entrySet` is the collection of pairs). Other favourites: “Which collections allow `null`?” (`ArrayList`, `HashMap` one key; not `TreeMap` keys with natural ordering, not `ArrayDeque`, not `List.of`), and “Name the legacy classes” (`Vector`, `Stack`, `Hashtable`, `Enumeration`).'],
      c: ['key', 'Collection = interface; Collections = static helpers. Map is a separate hierarchy with collection views.'], on: ['coll', 'map'], o: { mem: { c: ['Collection<E>: interface (List, Set, Queue)', 'Collections: utility class (sort, max, unmodifiableList…)', 'Map: own root, views keySet/values/entrySet'], hl: [0, 1] } }, note: 'Collections.sort(list);   Collections.max(list);   Collections.frequency(list, "b");', m: ['~10', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: the map in one table',
      p: ['`Iterable` gives for-each; `Collection` adds size, add, remove, contains and bulk operations, some of them optional; `List`, `Set`, `Queue`/`Deque` refine the rules; `Map` stands apart with live views. Java 21 added sequenced interfaces for anything with a defined order. Equality (`equals`/`hashCode`, or `compareTo` for sorted types) decides lookups, so elements and keys must honour it and stay unchanged while inside.',
        'Choose behaviour first (map, set, queue, list), then the implementation by cost, order and thread needs, and declare variables by interface. The next lesson opens `ArrayList`: its backing array, the 1.5× growth rule, `modCount`, and exactly why inserting at index 0 is slow.'],
      table: [['Interface', 'Promise', 'Default class'], ['List', 'order + index, duplicates OK', 'ArrayList'], ['Set', 'no duplicates', 'HashSet'], ['SortedSet/NavigableSet', 'sorted, range views', 'TreeSet'], ['Queue/Deque', 'FIFO/LIFO, both ends', 'ArrayDeque'], ['PriorityQueue', 'smallest first', 'PriorityQueue'], ['Map', 'key → value', 'HashMap'], ['Sequenced* (21)', 'getFirst/getLast/reversed', 'List, LinkedHashSet/Map, Deque']],
      c: ['key', 'Interface for behaviour, class for cost, equals/hashCode for correctness.'], on: ['iter', 'coll', 'sub', 'map'], note: 'List · Set · Queue/Deque extend Collection; Map does not', m: ['~10', '20+', 'know it'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<String> list = new ArrayList<>(List.of("b", "a", "b"));
        Set<String> set = new LinkedHashSet<>(list);
        Set<String> sorted = new TreeSet<>(list);
        Deque<String> deque = new ArrayDeque<>(list);
        Map<String, Integer> counts = new TreeMap<>();
        for (String s : list) counts.merge(s, 1, Integer::sum);

        System.out.println("list   " + list + " get(0)=" + list.get(0));
        System.out.println("set    " + set + " (duplicates dropped)");
        System.out.println("sorted " + sorted);
        System.out.println("deque  poll=" + deque.poll() + " rest=" + deque);
        System.out.println("map    " + counts + " keys=" + counts.keySet());

        System.out.println("Collection? " + (set instanceof Collection) + ", Map? " + (counts instanceof Collection));
        System.out.println("for-each over any Iterable: " + countAll(deque));

        // Java 21: sequenced collections
        System.out.println("first/last " + list.getFirst() + "/" + list.getLast() + " reversed " + list.reversed());
        try {
            List.of(1, 2).add(3);
        } catch (UnsupportedOperationException e) {
            System.out.println("List.of(...).add -> UnsupportedOperationException");
        }
    }

    static int countAll(Iterable<?> items) {
        int n = 0;
        for (Object o : items) n++;
        return n;
    }
}`, out: `list   [b, a, b] get(0)=b
set    [b, a] (duplicates dropped)
sorted [a, b]
deque  poll=b rest=[a, b]
map    {a=1, b=2} keys=[a, b]
Collection? true, Map? false
for-each over any Iterable: 2
first/last b/b reversed [b, a, b]
List.of(...).add -> UnsupportedOperationException` },
  quiz: [
    ['Does `Map` extend `Collection`?', ['Yes', 'No: it has keySet, values and entrySet views instead', 'Only HashMap does'], 1, 'Map is its own root; its views are collections.'],
    ['What does `List.of(1, 2).add(3)` do?', ['Returns false', 'Throws UnsupportedOperationException', 'Adds 3'], 1, 'List.of returns an unmodifiable list; add is an optional operation.'],
    ['Which is the recommended stack implementation?', ['Stack', 'ArrayDeque', 'Vector'], 1, 'ArrayDeque is faster and not synchronized; Stack is legacy.'],
  ],
  cheat: ['Iterable → Collection → List / Set / Queue → Deque; Map is separate (keySet, values, entrySet views).', 'List: order + index + duplicates (ArrayList). Set: unique (HashSet, LinkedHashSet, TreeSet, EnumSet).', 'Queue: offer/poll/peek (null/false) vs add/remove/element (throw). ArrayDeque for stack and queue; PriorityQueue = heap.', 'Map: HashMap, LinkedHashMap, TreeMap, EnumMap, ConcurrentHashMap; merge/computeIfAbsent (8).', 'Optional operations → UnsupportedOperationException (List.of, Arrays.asList add, unmodifiable views).', 'Java 21 Sequenced*: getFirst, getLast, addFirst, reversed() (a view).', 'contains/remove/Set/Map use equals+hashCode (TreeSet: compareTo); never mutate keys inside.', 'Declare by interface; return empty collections, not null. Collection ≠ Collections.'],
}),
'arraylist-internals': lesson({
  min: 24,
  learn: ['Describe the two fields that make an `ArrayList`: `Object[] elementData` and `int size`, and the difference between size and capacity', 'Trace growth: lazy first array of 10, then `old + (old >> 1)` (1.5×), copied with `Arrays.copyOf`', 'Prove that `add` at the end is amortised O(1) while `add(0, x)` and `remove(0)` are O(n)', 'Explain `modCount` and how it powers fail-fast iterators and sub-lists', 'Remove elements correctly (`removeIf`, iterator) and avoid the skipped-element bug', 'Tune memory with an initial capacity, `ensureCapacity` and `trimToSize`, and know the `subList` and `Arrays.asList` traps'],
  met: ['size', 'capacity', 'modCount'],
  boxes: [['ref', 'List<Integer> list', 'code', 'reference on the stack'], ['obj', 'ArrayList', 'layers', 'size · modCount'], ['arr', 'Object[] elementData', 'grid', 'capacity = length'], ['heap', 'Integer objects', 'chip', 'elements']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ELEMENTDATA', c: ['[0][1][2][3][4][5][6][7][8][9]   size=10 capacity=10', 'add(10) → grow: new Object[15], copy 10 refs', '[0 … 10][ ][ ][ ][ ]   size=11 capacity=15'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'An `ArrayList` is “just an array”: so what happens when it is full?',
      p: ['Java arrays have a fixed length chosen at `new int[n]`. Yet `list.add(x)` never fails for lack of room, `list.get(i)` is as fast as indexing an array, and `list.remove(0)` on a million-element list is mysteriously slow. All three facts come from the same design: an `ArrayList` is a thin object wrapped around an ordinary array that it replaces with a bigger one when needed.',
        'This lesson opens `java.util.ArrayList` as it is in JDK 21–25: the fields, the growth formula, the bookkeeping counter `modCount`, and the cost of every operation. Interviewers ask “what is the default capacity?”, “how does it grow?” and “why is removing in a loop wrong?”; by the end you can answer from the mechanism rather than from memory.'],
      c: ['key', 'ArrayList = an Object[] plus a size counter, with a rule for replacing the array when it fills up.'], on: ['obj', 'arr'], note: 'List<Integer> list = new ArrayList<>();   for (int i = 0; i < 25; i++) list.add(i);   // how many arrays were allocated?', m: ['0', '0', '0'] },
    { tag: 'THEORY', n: 'Two fields', h: 'Theory: `elementData` and `size`, capacity and length',
      p: ['The heart of the class is two fields: `transient Object[] elementData;` and `private int size;`. The array’s length is the **capacity**, the number of slots available. `size` is how many of them are in use; slots from `size` to `length - 1` hold `null`. `size()` returns the counter, and nothing in the public API returns the capacity, because it is an implementation detail.',
        'The array is `Object[]`, not `E[]`: because of erasure the class cannot create an array of its type parameter, so it stores `Object` references and casts on the way out in `elementData(int index)`, an unchecked cast that is safe because only `E`s were ever put in. Each slot holds a **reference** (4 bytes with compressed oops, 8 without); the elements themselves, such as `Integer` objects, live elsewhere on the heap.'],
      c: ['tip', 'size counts elements; capacity counts slots. Only size is visible through the List API.'], on: ['obj', 'arr'], o: { mem: { c: ['ArrayList { elementData → Object[10], size = 3, modCount = 3 }', 'Object[10]: [ref][ref][ref][null] … [null]', 'refs → Integer(0), Integer(1), Integer(2) on the heap'], hl: [0] } }, note: 'transient Object[] elementData;   private int size;   // + protected transient int modCount (from AbstractList)', m: ['3', '10', '3'] },
    { tag: 'CONCEPT', n: 'Lazy start', h: 'Default capacity 10, allocated lazily on the first `add`', v: 'Java 8',
      p: ['`new ArrayList<>()` does not allocate ten slots. It points `elementData` at a shared empty array, `DEFAULTCAPACITY_EMPTY_ELEMENTDATA`, and the first `add` replaces it with `new Object[10]`. Java 7u40 and 8 made this change because many lists are created and never filled: thousands of empty lists in a big application now cost no array at all. Before that, the constructor allocated `new Object[10]` immediately.',
        '`new ArrayList<>(0)` uses a different shared empty array, `EMPTY_ELEMENTDATA`, and grows from 0 one step at a time: 1, 2, 3, 4, 6, 9, 13…, because you explicitly asked for a small list. `new ArrayList<>(n)` allocates exactly n slots up front, and `new ArrayList<>(collection)` allocates exactly `collection.size()` slots and copies the elements in one `toArray` call.'],
      c: ['key', 'new ArrayList<>() costs no array until the first add; then capacity becomes 10.'], on: ['obj'], dim: ['arr'], o: { mem: { c: ['new ArrayList<>()   → elementData = {} (shared), capacity 0', 'first add          → new Object[10]', 'new ArrayList<>(0) → grows 1, 2, 3, 4, 6, 9, 13 …'], hl: [1] } }, note: 'private static final int DEFAULT_CAPACITY = 10;', m: ['0 → 1', '0 → 10', '1'] },
    { tag: 'THEORY', n: 'Growth 1.5×', h: 'Theory: when full, allocate `old + (old >> 1)` and copy',
      p: ['When `add` finds `size == elementData.length`, it calls `grow(size + 1)`. The new length is computed by `ArraysSupport.newLength(old, minGrowth, old >> 1)`: in the normal case `old + (old >> 1)`, which is 1.5 times the old capacity rounded down. Then `elementData = Arrays.copyOf(elementData, newCapacity)` allocates the bigger array and copies every reference across with an intrinsic memory copy. The old array becomes garbage.',
        'From the default 10 the capacities are 10, 15, 22, 33, 49, 73, 109, 163, 244… Adding 25 elements therefore allocates four arrays (10, 15, 22, 33) and copies 10 + 15 + 22 = 47 references. The growth is capped near `Integer.MAX_VALUE - 8` (`SOFT_MAX_ARRAY_LENGTH`); beyond that you get `OutOfMemoryError`. Java 6 used `(old * 3) / 2 + 1`, and `Vector` doubles by default: both are equally “geometric”, which is what matters.'],
      c: ['key', 'Capacity sequence from the default: 10 → 15 → 22 → 33 → 49 → 73 → 109.'], on: ['arr'], f: [['obj', 'arr', 'good', 'copyOf']], o: { mem: { c: ['size 10 == capacity 10 → grow', 'newCapacity = 10 + (10 >> 1) = 15', 'Arrays.copyOf(old, 15): copy 10 refs, old array → garbage'], hl: [1] } }, note: 'int newCapacity = oldCapacity + (oldCapacity >> 1);   elementData = Arrays.copyOf(elementData, newCapacity);', m: ['10 → 11', '10 → 15', '+1'] },
    { tag: 'THEORY', n: 'Amortised O(1)', h: 'Theory: why `add` at the end is O(1) on average despite the copies',
      p: ['A single `add` that triggers growth costs O(n): it copies every element. But growth is geometric, so expensive adds become rarer as the list grows. Count the copies for n adds: the last growth copied at most n references, the one before it at most n/1.5, then n/1.5², and so on. That geometric series sums to at most 3n, so n adds cost O(n) in total and **O(1) amortised** each.',
        'Amortised is not the same as “always fast”. A latency-sensitive loop still sees an occasional long pause when a 10-million-element list copies 80 MB of references. If you know the final size, say so: `new ArrayList<>(expected)` or `list.ensureCapacity(expected)` allocates once and copies nothing. Growing by a constant (say, +10 each time) would make n adds cost O(n²): the multiplier, not its exact value, is what makes the structure work.'],
      c: ['tip', 'Geometric growth → at most ~3 copies per element in total → amortised O(1) add.'], on: ['arr'], o: { mem: { c: ['copies for 25 adds: 10 + 15 + 22 = 47 (< 3 × 25)', 'growth by ×1.5 → O(n) total for n adds', 'growth by +10 → O(n²) total'], hl: [0] } }, note: 'List<Row> rows = new ArrayList<>(resultSet.size());   // one allocation, zero copies', m: ['25', '33', '25'] },
    { tag: 'CONCEPT', n: 'get and set', h: '`get(i)` and `set(i, x)`: one bounds check and one array access',
      p: ['`get(int index)` calls `Objects.checkIndex(index, size)` and returns `elementData[index]` with a cast. The check is against `size`, not the capacity, so `get(size)` throws `IndexOutOfBoundsException` (“Index 23 out of bounds for length 23”) even though the slot exists. The JIT turns `checkIndex` into a single compare it can often hoist out of loops, so a `get` costs about as much as reading an array element.',
        '`ArrayList` implements the marker interface `RandomAccess`, which tells generic algorithms such as `Collections.binarySearch` that index access is cheap, so they loop by index instead of using an iterator. `set(i, x)` replaces a slot and returns the old element; it is **not** a structural modification, so it does not touch `modCount` and is allowed while you iterate.'],
      c: ['key', 'get/set are O(1); the bounds check uses size, not capacity.'], on: ['arr'], o: { mem: { c: ['get(5): checkIndex(5, size) → elementData[5]', 'get(size) → IndexOutOfBoundsException', 'set(i, x): replaces a slot, modCount unchanged'], hl: [0] } }, note: 'public E get(int index) { Objects.checkIndex(index, size); return elementData(index); }', m: ['O(1)', '—', 'same'] },
    { tag: 'PROBLEM', n: 'Shifting', h: 'Inserting or removing in the middle shifts everything after it',
      p: ['`add(index, x)` must open a gap: it grows if needed, then `System.arraycopy(elementData, index, elementData, index + 1, size - index)` moves every later reference one slot right. `remove(int index)` does the reverse, shifting `size - index - 1` references left, then sets `elementData[--size] = null`. So `remove(size - 1)` is O(1), `remove(0)` is O(n), and removing every element from the front one by one is O(n²).',
        'The `null` assignment matters: without it the last slot would still reference the removed object, keeping it reachable and causing a memory leak (Effective Java’s classic “obsolete reference” example). `System.arraycopy` is fast, moving memory in blocks, so shifting 1,000 references is cheap; shifting a million on every call inside a loop is not. If you need cheap removal at the front, you want an `ArrayDeque`, not a `LinkedList` (lesson 3).'],
      c: ['warn', 'remove(0) and add(0, x) on an ArrayList are O(n): a queue built on them is O(n²).'], bad: ['arr'], o: { mem: { c: ['remove(0): arraycopy(data, 1, data, 0, size - 1)', 'data[--size] = null   // let GC reclaim the old last ref', 'remove(size - 1): nothing to shift → O(1)'], hl: [0] } }, note: 'System.arraycopy(es, i + 1, es, i, size - 1 - i);   es[size = newSize] = null;', m: ['−1', 'same', '+1'] },
    { tag: 'CONCEPT', n: 'modCount', h: '`modCount`: a counter of structural changes',
      p: ['`AbstractList` declares `protected transient int modCount`. Every **structural** modification, one that changes the size (`add`, `remove`, `clear`, `addAll`, `removeIf`), increments it; `sort` and `replaceAll` increment it too, because they rearrange the array under any iterator, while plain `set` does not. The list itself never reads the counter: it exists for the objects that look at the list from outside.',
        'An iterator records `expectedModCount = modCount` when it is created and checks it on each `next()`. If the list changed behind its back, it throws `ConcurrentModificationException` at once instead of returning stale or skipped elements. Sub-lists do the same against their parent. This is the **fail-fast** behaviour that lesson 4 studies; it is a best-effort bug detector, not a thread-safety mechanism, because the counter is a plain unsynchronised field.'],
      c: ['key', 'modCount counts size-changing operations so that iterators and sub-lists can fail fast.'], on: ['obj'], o: { mem: { c: ['add/remove/clear/addAll/removeIf/sort → modCount++', 'set(i, x) → modCount unchanged', 'iterator: expectedModCount != modCount → ConcurrentModificationException'], hl: [0, 2] } }, note: 'for (Integer x : list) if (x == 2) list.remove(x);   // next() → ConcurrentModificationException', m: ['25', '33', '+1 per change'] },
    { tag: 'PROBLEM', n: 'Loop removal', h: 'Removing inside an index loop skips elements; `removeIf` does it in one pass', v: 'Java 8',
      p: ['`for (int i = 0; i < l.size(); i++) if (l.get(i) == 2) l.remove(i);` on `[1, 2, 2, 3]` leaves `[1, 2, 3]`: after removing index 1, the second `2` shifts into index 1, and `i++` moves past it. Counting down (`for (int i = l.size() - 1; i >= 0; i--)`) fixes the skipping, but each `remove` still shifts the tail, so removing k of n elements costs O(k·n), which is O(n²) when you remove many.',
        '`list.removeIf(x -> x == 2)`, added in Java 8, is both correct and linear. `ArrayList` overrides it: one pass marks the doomed indexes in a bit set, a second pass compacts the survivors leftwards, and the freed tail is nulled out, with a single `modCount` increment. The iterator’s own `it.remove()` is also correct, but each call still shifts the tail. Prefer `removeIf`, or build a new filtered list.'],
      c: ['warn', 'Index loop + remove(i) skips the next element and is O(n²); use removeIf.'], bad: ['arr'], o: { mem: { c: ['[1, 2, 2, 3]: i=1 remove → [1, 2, 3], i=2 → skips the second 2', 'removeIf(x -> x == 2) → [1, 3] in O(n)', 'it.remove() correct, but O(n) per call'], hl: [0] } }, note: 'nums.removeIf(n -> n % 2 == 0);   // one pass, one modCount++', m: ['4 → 3', 'same', '+1'] },
    { tag: 'CONCEPT', n: 'subList', h: '`subList(from, to)` is a live window, not a copy',
      p: ['`list.subList(2, 5)` returns a view of indexes 2, 3 and 4 that reads and writes through to the backing array: `window.set(0, 20)` changes `list.get(2)`, and `window.clear()` removes that range from the parent, which is the idiomatic “remove a range” call (`list.subList(from, to).clear()`), O(n) once instead of O(n) per element. Sorting or reversing a sub-list sorts that range of the parent in place.',
        'The view records the parent’s `modCount` when created. Any structural change made directly to the parent afterwards (an `add` or `remove` not through the view) invalidates it: the next call on the sub-list throws `ConcurrentModificationException`. Also beware memory: a sub-list keeps the whole parent reachable, so returning `bigList.subList(0, 10)` from a method pins the big list. Copy it: `new ArrayList<>(big.subList(0, 10))` or `List.copyOf(…)`.'],
      c: ['warn', 'A subList is valid only until the parent is structurally modified, and it keeps the parent alive.'], on: ['arr'], bad: ['ref'], o: { mem: { c: ['window = big.subList(2, 5)   // view of big[2..4]', 'window.clear() → big loses indexes 2..4', 'big.add(99); window.size() → ConcurrentModificationException'], hl: [2] } }, note: 'list.subList(10, 20).clear();   // removes indexes 10..19 in one shift', m: ['3', 'parent’s', 'checked'] },
    { tag: 'TRADE-OFF', n: 'Capacity tuning', h: 'Pre-size, `ensureCapacity`, `trimToSize`: memory against copies',
      p: ['An `ArrayList` never shrinks by itself. After `clear()` or after removing most elements, the big array stays: a list that once held a million entries and now holds three still pins a 4 MB array. `trimToSize()` reallocates the array to exactly `size`; call it on long-lived lists after a bulk load. Conversely, `ensureCapacity(n)` grows once to at least n, which helps before an `addAll` of unknown sources or a known loop count.',
        'Up to a third of the array can be empty slack after growth (capacity 109 holding 74 elements). For most code that is fine. For millions of small lists (one per row of a cache, say), pre-sizing with `new ArrayList<>(exact)` or using `List.copyOf` (a compact, exact-size immutable list) saves real memory. Remember that `List<Integer>` also pays about 16 bytes per boxed `Integer` outside the cached −128…127 range; an `int[]` stores 4 bytes per value.'],
      table: [['Call', 'Effect', 'When'], ['new ArrayList<>(n)', 'one array of n slots', 'size known up front'], ['ensureCapacity(n)', 'grow once to ≥ n', 'before a big addAll/loop'], ['trimToSize()', 'array length = size', 'long-lived list after bulk load'], ['clear()', 'nulls slots, keeps capacity', 'reusing a buffer'], ['List.copyOf(list)', 'exact-size, unmodifiable', 'read-only snapshot']],
      c: ['tip', 'Pre-size when you know n; trimToSize long-lived lists; clear() keeps the big array.'], on: ['arr'], note: 'ArrayList<String> names = new ArrayList<>(1000);   …   names.trimToSize();', m: ['1', '1000 → 1', '—'] },
    { tag: 'CASE', n: 'Look-alikes', h: 'Case: `Arrays.asList` and `List.of` are not `java.util.ArrayList`',
      p: ['`Arrays.asList(a)` returns `java.util.Arrays$ArrayList`, a private class with the same simple name. It is a fixed-size view over your array: `set` writes through to the array, but `add` and `remove` throw `UnsupportedOperationException`. And `Arrays.asList(intArray)` gives a `List<int[]>` of size 1, because generics cannot hold `int`. When you need a real growable list, copy: `new ArrayList<>(Arrays.asList(a))`.',
        '`List.of(…)` (Java 9) returns `ImmutableCollections.ListN` (or `List12` for one or two elements): exact-size, unmodifiable, no `null`s. Bugs typically appear when a method returns one of these and a caller tries `add`. A team rule many codebases adopt: methods return unmodifiable lists, and callers who want to change the result copy it into their own `ArrayList` first.'],
      table: [['Expression', 'Class', 'add/remove', 'set', 'nulls'], ['new ArrayList<>()', 'java.util.ArrayList', 'yes', 'yes', 'yes'], ['Arrays.asList(a)', 'Arrays$ArrayList', 'UOE', 'yes (writes to a)', 'yes'], ['List.of(…)', 'ImmutableCollections.ListN', 'UOE', 'UOE', 'NPE'], ['Collections.unmodifiableList(l)', 'UnmodifiableRandomAccessList', 'UOE', 'UOE', 'as l']],
      c: ['warn', 'Arrays.asList is fixed-size and backed by the array; List.of is fully immutable.'], bad: ['obj'], note: 'List<String> l = new ArrayList<>(Arrays.asList(arr));   // now growable and independent', m: ['—', 'fixed', '—'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: the ArrayList questions, answered from the mechanism',
      p: ['“Default capacity?” 10, allocated lazily on the first `add` since Java 8. “Growth?” 1.5×: `old + (old >> 1)`, via `Arrays.copyOf`. “Cost of `add`?” Amortised O(1) at the end, O(n) at an index. “Is it thread-safe?” No: concurrent `add`s can lose elements or throw `ArrayIndexOutOfBoundsException` while growing. Use `Collections.synchronizedList` for simple cases or `CopyOnWriteArrayList` for read-mostly lists.',
        '“Why is `elementData` `transient`?” Because serialising the whole array would write the empty slack slots; `writeObject` writes `size` and then only the live elements, and `readObject` allocates an exact-size array. “`ArrayList` vs array?” Arrays are fixed-size, can hold primitives and are covariant; `ArrayList` grows, holds only references, and is generic and invariant. “`ArrayList` vs `Vector`?” `Vector` synchronises every method and doubles its capacity; it is legacy.'],
      c: ['key', '10 lazily, ×1.5 by copyOf, amortised O(1) append, O(n) middle, not thread-safe, transient array.'], on: ['obj', 'arr'], note: 'List<String> safe = Collections.synchronizedList(new ArrayList<>());   // or new CopyOnWriteArrayList<>()', m: ['—', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: what each ArrayList operation really costs',
      p: ['An `ArrayList` is an `Object[]` plus `size`. It starts with no array, takes 10 slots on the first add, and grows by 1.5× with a full copy, which makes appends amortised O(1). Index reads and writes are O(1). Inserts and removals shift the tail with `System.arraycopy`, so their cost depends on how far from the end they happen. `modCount` counts structural changes so that iterators and sub-lists fail fast.',
        'Remove with `removeIf`, remove ranges with `subList(a, b).clear()`, pre-size when you know n, and do not mistake `Arrays.asList` or `List.of` for the real thing. Next: `LinkedList`, `Vector` and `Stack`, and the honest answer to “when is a linked list faster?”'],
      table: [['Operation', 'Cost', 'Why'], ['get / set', 'O(1)', 'array index'], ['add(x) at end', 'O(1) amortised', '1.5× growth'], ['add(i, x) / remove(i)', 'O(n − i)', 'arraycopy shift'], ['contains / indexOf', 'O(n)', 'linear equals scan'], ['removeIf', 'O(n)', 'mark + compact'], ['subList', 'O(1) view', 'shares the array'], ['clear', 'O(n)', 'nulls slots, keeps capacity']],
      c: ['key', 'Array + size + 1.5× growth + modCount: every ArrayList behaviour follows from these four.'], on: ['ref', 'obj', 'arr', 'heap'], note: '10 → 15 → 22 → 33 → 49 → 73 → 109 → 163 → 244', m: ['n', '≥ n', 'changes'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;

// A stripped-down ArrayList: the same fields and growth rule as java.util.ArrayList.
class MiniList<E> {
    private static final Object[] EMPTY = {};
    private Object[] data = EMPTY;
    private int size;
    int modCount;

    void add(E e) {
        modCount++;
        if (size == data.length) grow();
        data[size++] = e;
    }

    private void grow() {
        int old = data.length;
        int cap = old == 0 ? 10 : old + (old >> 1);
        System.out.println("grow " + old + " -> " + cap + " (copy " + size + ")");
        data = Arrays.copyOf(data, cap);
    }

    @SuppressWarnings("unchecked")
    E get(int i) {
        Objects.checkIndex(i, size);
        return (E) data[i];
    }

    E remove(int i) {
        E old = get(i);
        modCount++;
        int moved = size - i - 1;
        System.arraycopy(data, i + 1, data, i, moved);
        data[--size] = null;                       // let the GC reclaim it
        System.out.println("remove(" + i + ") shifted " + moved);
        return old;
    }

    int size() { return size; }
    int capacity() { return data.length; }
}

public class Main {
    public static void main(String[] args) {
        MiniList<Integer> list = new MiniList<>();
        for (int i = 0; i < 25; i++) list.add(i);
        System.out.println("size=" + list.size() + " capacity=" + list.capacity() + " modCount=" + list.modCount);
        list.remove(0);                            // O(n): shifts everything
        list.remove(23);                           // O(1): last element
        System.out.println("get(0)=" + list.get(0) + " size=" + list.size());
        try {
            list.get(23);
        } catch (IndexOutOfBoundsException e) {
            System.out.println(e.getMessage());
        }
    }
}`, out: `grow 0 -> 10 (copy 0)
grow 10 -> 15 (copy 10)
grow 15 -> 22 (copy 15)
grow 22 -> 33 (copy 22)
size=25 capacity=33 modCount=25
remove(0) shifted 24
remove(23) shifted 0
get(0)=1 size=23
Index 23 out of bounds for length 23` },
  codes: [
    { title: 'JAVA', name: 'Main.java', src: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<Integer> nums = new ArrayList<>(List.of(1, 2, 2, 3, 4));
        // Wrong: after remove(i) the next element shifts into i and i++ skips it
        for (int i = 0; i < nums.size(); i++) if (nums.get(i) == 2) nums.remove(i);
        System.out.println("index loop: " + nums);

        nums = new ArrayList<>(List.of(1, 2, 2, 3, 4));
        nums.removeIf(n -> n == 2);                       // one pass, O(n)
        System.out.println("removeIf:   " + nums);

        List<Integer> big = new ArrayList<>(List.of(0, 1, 2, 3, 4, 5, 6, 7));
        List<Integer> window = big.subList(2, 5);        // a view, not a copy
        window.set(0, 20);
        System.out.println("subList " + window + " backing " + big);
        window.clear();                                  // removes the range from big
        System.out.println("after window.clear() " + big);
        big.add(99);                                     // structural change to the parent
        try {
            System.out.println(window.size());
        } catch (ConcurrentModificationException e) {
            System.out.println("stale subList -> ConcurrentModificationException");
        }

        ArrayList<String> names = new ArrayList<>(1000); // pre-size when you know n
        names.add("ann");
        names.trimToSize();                              // shrink the array to size
        names.ensureCapacity(500);                       // grow once before a bulk add
        System.out.println(names + " " + names.size());
    }
}`, out: `index loop: [1, 2, 3, 4]
removeIf:   [1, 3, 4]
subList [20, 3, 4] backing [0, 1, 20, 3, 4, 5, 6, 7]
after window.clear() [0, 1, 5, 6, 7]
stale subList -> ConcurrentModificationException
[ann] 1` },
  ],
  quiz: [
    ['What capacity does `new ArrayList<>()` have before the first add?', ['10', '0 (a shared empty array)', '16'], 1, 'Since Java 8 the 10-slot array is allocated lazily on the first add.'],
    ['From capacity 10, what is the next capacity?', ['20', '15', '11'], 1, 'old + (old >> 1) = 10 + 5.'],
    ['Which call does NOT increment `modCount`?', ['add(x)', 'remove(0)', 'set(0, x)'], 2, 'set replaces a slot without changing the structure.'],
  ],
  cheat: ['Fields: Object[] elementData (capacity = length), int size, inherited modCount.', 'new ArrayList<>(): no array until first add → 10. new ArrayList<>(0): 1, 2, 3, 4, 6, 9…', 'Growth: old + (old >> 1) via Arrays.copyOf → 10, 15, 22, 33, 49, 73, 109.', 'get/set O(1) (checkIndex against size); add at end amortised O(1); add(i)/remove(i) O(n − i) by arraycopy.', 'modCount++ on add/remove/clear/sort/removeIf, not set → fail-fast iterators and subLists.', 'Remove with removeIf (O(n)); index loop + remove skips elements; ranges: subList(a, b).clear().', 'Never shrinks itself: trimToSize(); pre-size with new ArrayList<>(n) / ensureCapacity.', 'Arrays.asList: fixed-size, writes through; List.of: immutable, no nulls. Not thread-safe; elementData transient.'],
}),
'linkedlist-vector-stack': lesson({
  min: 22,
  learn: ['Describe `LinkedList` as a doubly linked list of `Node { item, prev, next }` that implements both `List` and `Deque`', 'Explain why `get(i)` is O(n) and why an indexed loop over a `LinkedList` is O(n²)', 'Compare memory and cache behaviour of nodes against `ArrayList`’s contiguous array', 'Use `ListIterator` for the one job a linked list does well: O(1) edits at a cursor', 'Explain why `Vector` and `Stack` are legacy and what is wrong with `Stack extends Vector`', 'Choose between arrays, `ArrayList`, `LinkedList` and `ArrayDeque` with numbers'],
  met: ['Nodes', 'Bytes/elem', 'Steps to i'],
  boxes: [['ll', 'LinkedList', 'layers', 'first · last · size'], ['node', 'Node<E>', 'route', 'item · prev · next'], ['vec', 'Vector / Stack', 'lock', 'synchronized legacy'], ['dq', 'ArrayDeque', 'grid', 'circular array']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'LINKED NODES', c: ['first → [null | a | •] ⇄ [• | b | •] ⇄ [• | c | null] ← last', 'each Node: 12-byte header + item + prev + next = 24 bytes', 'get(2): start at the nearer end and follow 0–2 links'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Use a `LinkedList` when you insert a lot.” Is that true?',
      p: ['Textbooks say a linked list inserts and deletes in O(1) while an array-based list shifts elements in O(n), so lists with many inserts should be `LinkedList`s. Interviewers ask “`ArrayList` or `LinkedList`?” precisely because the textbook answer is incomplete: the O(1) applies only once you are **at** the position, and getting there is O(n) in a linked list.',
        'This lesson opens `java.util.LinkedList`, measures what its nodes cost in memory and cache misses, and finds the narrow case where it does win. It then covers the Java 1.0 classes `Vector` and `Stack`, which still appear in old code and interview questions, and the class that replaced both: `ArrayDeque`.'],
      c: ['key', 'O(1) insertion needs a reference to the node; finding that node is O(n).'], on: ['ll', 'node'], note: 'list.add(list.size() / 2, x);   // ArrayList: O(n) shift   ·   LinkedList: O(n) walk + O(1) link', m: ['?', '?', '?'] },
    { tag: 'THEORY', n: 'Nodes', h: 'Theory: `first`, `last`, `size` and a chain of `Node`s',
      p: ['`LinkedList` holds three fields: `Node<E> first`, `Node<E> last` and `int size`. Each element lives in a private static nested class `Node<E> { E item; Node<E> next; Node<E> prev; }`. `first.prev` and `last.next` are `null`; an empty list has both ends `null`. There is no array and no capacity: each `add` allocates exactly one node, and each `remove` unlinks one and leaves it to the garbage collector.',
        'The class implements `List<E>` **and** `Deque<E>` (plus `Cloneable` and `Serializable`), so the same object answers `get(2)`, `addFirst(x)`, `poll()` and `push(x)`. It accepts `null` elements, unlike `ArrayDeque`. It does **not** implement `RandomAccess`, which tells algorithms such as `Collections.binarySearch` or `Collections.shuffle` to use iterators instead of index loops.'],
      c: ['tip', 'LinkedList is a List and a Deque at once: index methods, end methods and stack methods on one object.'], on: ['ll', 'node'], o: { mem: { c: ['LinkedList { first → Node(a), last → Node(c), size = 3 }', 'Node(a) { prev = null, item = a, next → Node(b) }', 'Node(c) { prev → Node(b), item = c, next = null }'], hl: [0] } }, note: 'private static class Node<E> { E item; Node<E> next; Node<E> prev; }', m: ['3', '24 + 4', '—'] },
    { tag: 'CONCEPT', n: 'Ends are O(1)', h: 'At the two ends, a linked list really is O(1)',
      p: ['`addFirst(x)` allocates a node whose `next` is the old `first`, points the old first’s `prev` at it, and moves `first`. `addLast`, `removeFirst`, `removeLast`, `getFirst` and `getLast` are equally constant time, and so are the `Queue` and `Deque` aliases: `offer`/`poll`/`peek`, `push`/`pop`. `add(x)` appends at the end, and `remove()` with no arguments removes the head.',
        'So a `LinkedList` works as a queue or a stack. It is simply not the best one: every operation allocates or frees a 24-byte node, while `ArrayDeque` writes a reference into a slot of an array it already has. Measured on HotSpot, `ArrayDeque` is typically two to three times faster as a queue and creates no garbage per element. The only end-related reason to choose `LinkedList` is that it allows `null` elements.'],
      c: ['tip', 'Use ArrayDeque for queues and stacks; LinkedList’s O(1) ends come with an allocation per element.'], on: ['ll'], o: { mem: { c: ['addFirst(z): new Node(null, z, first); first.prev = it; first = it', 'removeLast(): last = last.prev; last.next = null', 'both O(1), but one Node allocated or freed each time'], hl: [0] } }, note: 'LinkedList<String> q = new LinkedList<>(); q.offer("a"); q.poll();   // works, but ArrayDeque is faster', m: ['+1', '24', '1'] },
    { tag: 'PROBLEM', n: 'get(i) walks', h: '`get(i)` walks the chain: an indexed loop over a `LinkedList` is O(n²)',
      p: ['There is no way to jump to node i. `node(int index)` starts at `first` and follows `next` i times when `index < size / 2`, otherwise it starts at `last` and follows `prev`. So `get`, `set`, `add(i, x)` and `remove(i)` are O(n): up to n/2 hops. The classic disaster is `for (int i = 0; i < list.size(); i++) sum += list.get(i);`, harmless on an `ArrayList` and quadratic on a `LinkedList`: 100,000 elements take about 2.5 billion hops.',
        'The fix is to iterate with an iterator or for-each, which keeps a reference to the current node and steps in O(1). Library code handles this by checking `list instanceof RandomAccess` before choosing an index loop. When your method takes a `List<T>` parameter and loops by index, you are silently assuming `RandomAccess`; write for-each instead, or document the assumption.'],
      c: ['warn', 'Never loop over a List parameter by index unless it is RandomAccess; for-each is O(n) for every List.'], bad: ['node'], o: { mem: { c: ['get(i): i < size/2 → walk from first, else from last', 'for i in 0..n-1: get(i) → n²/4 hops in total', 'for (T x : list) → n hops in total'], hl: [1] } }, note: 'for (int i = 0; i < ll.size(); i++) total += ll.get(i);   // O(n²) on LinkedList', m: ['n', '24', 'n/2'] },
    { tag: 'THEORY', n: 'Memory & cache', h: 'Theory: 24 bytes per node and a cache miss per hop',
      p: ['With compressed references a `Node` is 12 bytes of header plus three 4-byte references: 24 bytes, versus 4 bytes per slot in an `ArrayList`’s array. One million `Integer`s therefore cost about 24 MB of nodes plus 16 MB of `Integer`s in a `LinkedList`, against about 4–6 MB of array plus the same 16 MB in an `ArrayList`. Every node is also one more object for the garbage collector to trace.',
        'Speed suffers more than memory. An array of references sits in consecutive memory, so the CPU’s prefetcher streams it into cache 64 bytes (16 references) at a time. Linked nodes are scattered wherever they were allocated; following `next` is a dependent load that often misses the cache and waits around 100 ns for main memory. That is why even a full scan of a `LinkedList` is several times slower than a scan of an `ArrayList` with the same elements.'],
      table: [['Per element (compressed oops)', 'ArrayList', 'LinkedList'], ['Structure', '4 B slot (+ up to 50 % slack)', '24 B Node'], ['1M Integers, structure only', '≈ 4–6 MB', '≈ 24 MB'], ['Objects for the GC', '1 array', '1M nodes'], ['Scan', 'sequential, prefetched', 'pointer chasing, cache misses']],
      c: ['key', 'Big-O hides constants: contiguous memory is several times faster to walk than linked nodes.'], on: ['dq'], bad: ['node'], note: 'ArrayList: [r][r][r][r]… contiguous   ·   LinkedList: Node@0x1a0 → Node@0x7f8 → Node@0x330 …', m: ['1M', '24 vs 4', '—'] },
    { tag: 'CONCEPT', n: 'ListIterator', h: 'Where `LinkedList` wins: edits at a cursor with `ListIterator`',
      p: ['A `ListIterator` keeps a reference to its current node. Calling `it.add(x)` links a new node at the cursor in O(1), `it.remove()` unlinks the node last returned in O(1), and `it.set(x)` replaces its item. A single pass that inserts or deletes at many places is therefore O(n) in total on a `LinkedList`. The same pass with an `ArrayList`’s `ListIterator` works, but each `add` or `remove` shifts the tail, making it O(n²) when edits are frequent.',
        'That is the honest niche: one traversal making many local edits, such as merging a sorted stream into a list, or splicing elements in while walking. Even then, `ArrayList.removeIf` (for deletions) or building a new `ArrayList` in one pass (for insertions) is usually just as linear and faster in practice. `ListIterator` also walks backwards with `hasPrevious()`/`previous()` and reports `nextIndex()`.'],
      c: ['tip', 'LinkedList’s O(1) insert is real only through an iterator that already points at the spot.'], on: ['ll', 'node'], o: { mem: { c: ['it = ll.listIterator(); it.next() → "b"', 'it.add("b2") → a ⇄ b ⇄ b2 ⇄ c   (O(1), cursor after b2)', 'it.next() → "c"; it.remove() → a ⇄ b ⇄ b2 ⇄ d'], hl: [1] } }, note: 'ListIterator<String> it = ll.listIterator(); while (it.hasNext()) if (it.next().isEmpty()) it.remove();', m: ['4', '24', '1'] },
    { tag: 'TRADE-OFF', n: 'Reality check', h: 'In measurements, `ArrayList` usually wins even at middle inserts',
      p: ['Insert at a random index in a list of 100,000. `ArrayList`: find the slot instantly, then `System.arraycopy` shifts on average 50,000 references, a single block move of 200 KB that modern CPUs do in a few microseconds. `LinkedList`: walk on average 25,000 nodes through scattered memory, each hop a likely cache miss. Benchmarks with JMH commonly show the `ArrayList` several times faster, despite both being O(n).',
        '`LinkedList`’s own author has said publicly that he never uses it. Practical rules: `ArrayList` for lists, `ArrayDeque` for queues and stacks, and `LinkedList` only when you need a `List` and a `Deque` in one object, need `null` elements in a deque, or have measured a cursor-editing workload where it wins. In interviews, say this with the reason: both are O(n), and constants plus cache behaviour decide.'],
      c: ['key', 'Both middle inserts are O(n); ArrayList’s block shift beats LinkedList’s pointer walk.'], on: ['dq'], dim: ['ll'], note: 'add(n/2, x): ArrayList = 1 arraycopy of n/2 refs   ·   LinkedList = n/2 dependent loads', m: ['100k', '—', '25k hops'] },
    { tag: 'CONCEPT', n: 'Vector', h: '`Vector`: the Java 1.0 list with a lock on every method',
      p: ['`Vector` predates the Collections Framework. Java 1.2 retrofitted it to implement `List`, so it has `add`, `get` and iterators, alongside its original API: `addElement`, `elementAt`, `removeElementAt`, and `elements()` returning an `Enumeration`, the pre-`Iterator` interface with `hasMoreElements()`/`nextElement()` and no `remove`. Internally it is an `ArrayList`-like array that **doubles** when full, or grows by `capacityIncrement` if you set one.',
        'Every public method is `synchronized`. That costs a lock on each call and still does not make compound actions safe: `if (!v.contains(x)) v.add(x);` can add duplicates when two threads interleave between the two calls, and iterating still throws `ConcurrentModificationException` if another thread modifies. Modern replacements: `ArrayList` when confined to one thread, `Collections.synchronizedList` for the same per-call locking, `CopyOnWriteArrayList` for read-mostly sharing.'],
      c: ['warn', 'Per-method synchronization does not make check-then-act sequences atomic.'], on: ['vec'], o: { mem: { c: ['Vector: synchronized add/get/remove, capacity × 2', 'Enumeration e = v.elements(); e.hasMoreElements()', 'if (!v.contains(x)) v.add(x);   // still a race'], hl: [2] } }, note: 'Vector<String> v = new Vector<>();   // legacy: prefer ArrayList or CopyOnWriteArrayList', m: ['—', '4', '1'] },
    { tag: 'PROBLEM', n: 'Stack’s flaw', h: '`Stack extends Vector`: inheritance that leaks the LIFO promise',
      p: ['`java.util.Stack` adds `push`, `pop`, `peek`, `empty()` and `search(o)` (1-based distance from the top, or −1) on top of `Vector`. Because it **extends** `Vector`, every list method is inherited too: `stack.add(0, x)` inserts at the bottom, `stack.get(i)` reads anywhere, `stack.remove(1)` deletes from the middle. A type that should only allow last-in-first-out operations allows everything, a textbook case of “favour composition over inheritance”.',
        'Its iteration order is also surprising: `Stack` iterates from the **bottom** (the first pushed) because it is a `Vector` with the top at the end, so `System.out.println(stack)` after pushing 1, 2, 3 prints `[1, 2, 3]`. An `ArrayDeque` used as a stack pushes at the head and iterates from the top: `[3, 2, 1]`. And `Stack` inherits `Vector`’s locking on every call. The `Stack` Javadoc itself recommends `Deque<Integer> stack = new ArrayDeque<>();`.'],
      c: ['warn', 'Stack inherits Vector’s whole List API and its locks; use Deque<T> stack = new ArrayDeque<>().'], bad: ['vec'], o: { mem: { c: ['Stack push 1, 2, 3 → prints [1, 2, 3] (bottom first)', 'ArrayDeque push 1, 2, 3 → prints [3, 2, 1] (top first)', 'stack.add(0, 99) → [99, 1, 2]: LIFO bypassed'], hl: [2] } }, note: 'public class Stack<E> extends Vector<E> { push, pop, peek, empty, search }', m: ['3', '4', '—'] },
    { tag: 'SOLUTION', n: 'ArrayDeque', h: '`ArrayDeque`: a circular array with O(1) at both ends', v: 'Java 6',
      p: ['`ArrayDeque` (Java 6) keeps elements in an `Object[]` with two indexes, `head` and `tail`, that wrap around the end of the array. `addFirst` decrements `head` modulo the length, `addLast` writes at `tail` and increments it; nothing ever shifts. When full, it grows (doubling while small, then by 50 %) and unwraps the elements into the new array. All end operations are amortised O(1) with no per-element allocation.',
        'It rejects `null` (`NullPointerException`), because `poll` and `peek` use `null` to mean “empty”. It is not thread-safe; for producer–consumer use a `BlockingQueue` such as `ArrayBlockingQueue` or `LinkedBlockingQueue` (module M23). Index access is not offered: it is a `Deque`, not a `List`. Map the old `Stack` calls directly: `push`, `pop`, `peek` keep their names, and `empty()` becomes `isEmpty()`.'],
      table: [['Stack (legacy)', 'Deque via ArrayDeque', 'Queue via ArrayDeque'], ['push(x)', 'push(x) = addFirst', 'offer(x) = offerLast'], ['pop()', 'pop() = removeFirst', 'poll() = pollFirst'], ['peek()', 'peek() = peekFirst', 'peek() = peekFirst'], ['empty()', 'isEmpty()', 'isEmpty()']],
      c: ['key', 'ArrayDeque: no shifting, no nodes, no locks, no nulls: the default stack and queue.'], on: ['dq'], o: { mem: { c: ['Object[16]: [ ][ ][c][d][e][ ] … [a][b]   head=14 tail=5', 'addFirst → head = (head - 1) mod 16', 'addLast → tail = (tail + 1) mod 16'], hl: [0] } }, note: 'Deque<Integer> stack = new ArrayDeque<>(); stack.push(1); stack.pop();', m: ['5', '4', '1'] },
    { tag: 'THEORY', n: 'Side by side', h: 'Theory: array vs `ArrayList` vs `LinkedList` vs `ArrayDeque`',
      p: ['The four structures cover nearly every sequence need. A plain array is fixed-size, holds primitives without boxing, and is covariant (`String[]` is an `Object[]`, checked at run time). `ArrayList` adds growth and the `List` API. `LinkedList` trades contiguous storage for O(1) cursor edits and a `Deque` interface. `ArrayDeque` is the fastest double-ended structure but has no index access.',
        'The table is the one interviewers expect for “compare arrays, `ArrayList` and `LinkedList`”. Read the rows, not just the Big-O: memory per element, whether primitives fit, whether `null` is allowed and whether the size is fixed often decide the choice before any complexity does.'],
      table: [['', 'int[] / T[]', 'ArrayList', 'LinkedList', 'ArrayDeque'], ['Size', 'fixed', 'grows ×1.5', 'grows per node', 'grows ×2 / ×1.5'], ['Primitives', 'yes', 'boxed', 'boxed', 'boxed'], ['get(i)', 'O(1)', 'O(1)', 'O(n)', '—'], ['Add/remove at front', '—', 'O(n)', 'O(1)', 'O(1)'], ['Add at end', '—', 'O(1) amort.', 'O(1)', 'O(1) amort.'], ['Bytes/element (refs)', '4 (int) / 4', '4 + slack', '24', '4 + slack'], ['null elements', 'yes', 'yes', 'yes', 'no'], ['Generic', 'covariant', 'invariant', 'invariant', 'invariant']],
      c: ['tip', 'Fixed size or primitives → array; list → ArrayList; stack/queue → ArrayDeque; LinkedList rarely.'], on: ['ll', 'dq'], note: 'int[] a = new int[n];   List<T> l = new ArrayList<>();   Deque<T> d = new ArrayDeque<>();', m: ['—', '4 … 24', 'O(1) … O(n)'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: the follow-ups after “`ArrayList` or `LinkedList`?”',
      p: ['“Which is faster for inserting in the middle?” Both are O(n); `ArrayList` usually wins in practice because a block shift is cheaper than walking scattered nodes. “When would you use `LinkedList`?” When you edit many positions during one iteration, or need a `List` and a `Deque` in one object; otherwise almost never. “What does `LinkedList.get(i)` cost?” O(n), walking from the nearer end.',
        '“Why is `Vector` considered obsolete?” It locks every call (a cost you pay even single-threaded), doubles its capacity, and still is not safe for compound actions; better tools exist for both cases. “What is wrong with `Stack`?” It extends `Vector`, so it exposes list operations that break LIFO and inherits the locking; use `ArrayDeque`. “Is `ArrayDeque` thread-safe?” No; use `ConcurrentLinkedDeque` or a `BlockingDeque`.'],
      c: ['key', 'Answer with the mechanism: walk vs shift, 24-byte nodes vs 4-byte slots, locks vs no locks.'], on: ['ll', 'vec', 'dq'], note: 'Deque<Task> work = new ArrayDeque<>();   List<Row> rows = new ArrayList<>();', m: ['—', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: four sequence types and when each is right',
      p: ['`LinkedList` is a chain of 24-byte `Node`s with `first` and `last`. Its ends are O(1), its index operations are O(n) walks, and its real advantage is O(1) insertion and removal through a `ListIterator`. Its memory and cache behaviour make it slower than `ArrayList` for almost every workload, including many middle inserts.',
        '`Vector` and `Stack` are synchronized Java 1.0 classes; `Stack extends Vector` leaks list operations. `ArrayDeque` is the modern stack and queue. Next lesson: how iterators work, why they fail fast with `ConcurrentModificationException`, and what fail-safe iterators of the concurrent collections do instead.'],
      table: [['Class', 'Use it for', 'Avoid because'], ['ArrayList', 'almost every list', 'front inserts O(n)'], ['LinkedList', 'cursor edits; List + Deque in one', '24 B/node, O(n) get, cache misses'], ['ArrayDeque', 'stacks and queues', 'no nulls, no index'], ['Vector', 'legacy APIs only', 'locks every call'], ['Stack', 'legacy APIs only', 'extends Vector, leaks List API']],
      c: ['key', 'ArrayList for lists, ArrayDeque for stacks and queues, LinkedList only with a measured reason.'], on: ['ll', 'node', 'vec', 'dq'], note: 'Deque<Integer> stack = new ArrayDeque<>();   // not new Stack<>()', m: ['n', '24 vs 4', 'n/2'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        LinkedList<String> ll = new LinkedList<>(List.of("b", "c"));
        ll.addFirst("a");                            // O(1) at both ends
        ll.addLast("d");
        System.out.println("linked " + ll + " first=" + ll.getFirst() + " last=" + ll.getLast());

        ListIterator<String> it = ll.listIterator();
        while (it.hasNext()) {
            String s = it.next();
            if (s.equals("b")) it.add("b2");         // O(1) insert at the cursor
            if (s.equals("c")) it.remove();          // O(1) unlink
        }
        System.out.println("after iterator edits " + ll);

        Stack<Integer> stack = new Stack<>();
        Deque<Integer> deque = new ArrayDeque<>();
        for (int i = 1; i <= 3; i++) { stack.push(i); deque.push(i); }
        System.out.println("Stack iterates " + stack + ", ArrayDeque iterates " + deque);
        System.out.println("pop " + stack.pop() + " / " + deque.pop() + ", search(1)=" + stack.search(1));
        stack.add(0, 99);                            // Stack is a Vector: LIFO can be bypassed
        System.out.println("Stack after add(0, 99) " + stack);

        Vector<String> v = new Vector<>(List.of("x", "y"));
        Enumeration<String> e = v.elements();       // the pre-Iterator API
        StringBuilder sb = new StringBuilder();
        while (e.hasMoreElements()) sb.append(e.nextElement());
        System.out.println("Vector via Enumeration " + sb);

        try {
            deque.push(null);
        } catch (NullPointerException ex) {
            System.out.println("ArrayDeque rejects null");
        }
        ll.add(null);
        System.out.println("LinkedList accepts null " + ll);
    }
}`, out: `linked [a, b, c, d] first=a last=d
after iterator edits [a, b, b2, d]
Stack iterates [1, 2, 3], ArrayDeque iterates [3, 2, 1]
pop 3 / 3, search(1)=2
Stack after add(0, 99) [99, 1, 2]
Vector via Enumeration xy
ArrayDeque rejects null
LinkedList accepts null [a, b, b2, d, null]` },
  quiz: [
    ['What does `LinkedList.get(i)` cost?', ['O(1)', 'O(n): it walks from the nearer end', 'O(log n)'], 1, 'There is no index; node(i) follows links.'],
    ['After pushing 1, 2, 3 onto a `java.util.Stack`, what does `System.out.println(stack)` print?', ['[3, 2, 1]', '[1, 2, 3]', '[1, 3, 2]'], 1, 'Stack is a Vector with the top at the end; it iterates bottom first.'],
    ['Which is the recommended replacement for `Stack`?', ['LinkedList', 'Vector', 'ArrayDeque'], 2, 'The Stack Javadoc itself recommends Deque/ArrayDeque.'],
  ],
  cheat: ['LinkedList: Node { item, prev, next }, fields first/last/size; implements List + Deque; allows null.', 'Ends O(1); get/set/add(i)/remove(i) O(n) (walks from the nearer end); not RandomAccess.', 'Indexed for-loop over LinkedList = O(n²): use for-each / iterator.', '24 B per node vs 4 B per array slot; pointer chasing → cache misses → slower scans.', 'Real strength: ListIterator add/remove at the cursor in O(1).', 'Vector: synchronized every method, ×2 growth, Enumeration; compound actions still racy.', 'Stack extends Vector: leaks add(0, x)/get(i), iterates bottom first; use Deque<T> = new ArrayDeque<>().', 'ArrayDeque (6): circular array, O(1) both ends, no nulls, not thread-safe.'],
}),
'iterators-fail-fast': lesson({
  min: 22,
  learn: ['Explain the `Iterator` protocol (`hasNext`, `next`, `remove`) and how for-each compiles to it', 'Trace an `ArrayList` iterator’s `cursor`, `lastRet` and `expectedModCount`, and predict when `ConcurrentModificationException` is thrown', 'Remove safely during iteration with `Iterator.remove`, `removeIf` and `entrySet().removeIf`', 'Use `ListIterator` to replace and insert while iterating', 'Contrast fail-fast, snapshot (`CopyOnWriteArrayList`) and weakly consistent (`ConcurrentHashMap`) iterators', 'Implement `Iterable` for your own type'],
  met: ['cursor', 'expected', 'modCount'],
  boxes: [['loop', 'for (T x : list)', 'play', 'compiled to an Iterator'], ['it', 'Iterator', 'route', 'cursor · lastRet · expectedModCount'], ['list', 'ArrayList', 'layers', 'modCount'], ['cc', 'Concurrent collections', 'shield', 'snapshot / weakly consistent']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ITERATOR STATE', c: ['list [ann, bob, cat, dan]   modCount = 4', 'it { cursor = 2, lastRet = 1, expectedModCount = 4 }', 'list.remove("bob") → modCount = 5 ≠ 4 → next() throws CME'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'One thread, one list, and still a `ConcurrentModificationException`?',
      p: ['`for (String n : names) if (n.startsWith("b")) names.remove(n);` looks harmless and throws `java.util.ConcurrentModificationException`, although no second thread exists. The name misleads: “concurrent” here means “during iteration”, not “from another thread”. The exception is thrown by the iterator that the for-each loop created behind your back, when it notices the list changed under it.',
        'Stranger still, the same loop **does not** throw when the removed element happens to be the second-to-last one; it just quietly skips the last element. This lesson explains both behaviours from the iterator’s three fields, shows the correct ways to remove during iteration, and contrasts these **fail-fast** iterators with the snapshot and weakly consistent iterators of the concurrent collections.'],
      c: ['key', 'ConcurrentModificationException means “modified during iteration”, usually by your own loop.'], on: ['loop', 'list'], bad: ['it'], note: 'for (String n : names) if (n.startsWith("b")) names.remove(n);   // ConcurrentModificationException', m: ['?', '?', '?'] },
    { tag: 'THEORY', n: 'The protocol', h: 'Theory: `Iterator` has three methods, and for-each is sugar for them',
      p: ['`Iterator<E>` declares `boolean hasNext()`, `E next()` (throws `NoSuchElementException` past the end) and `void remove()`, which removes the element last returned by `next`. Since Java 8, `remove` is a default method that throws `UnsupportedOperationException`, and `forEachRemaining(action)` consumes the rest. Any class implementing `Iterable<T>` (one method, `iterator()`) can be used in a for-each loop.',
        'The compiler translates `for (String n : names) body;` into `for (Iterator<String> i = names.iterator(); i.hasNext(); ) { String n = i.next(); body; }`. For arrays it generates an index loop instead, which is why arrays never throw this exception. The hidden iterator variable is the key: your loop body can call `names.remove(…)` but has no access to `i.remove()`, so it cannot tell the iterator what it did.'],
      c: ['tip', 'For-each over a collection = a hidden Iterator; over an array = an index loop.'], on: ['loop', 'it'], f: [['loop', 'it', 'good', 'desugars to']], o: { mem: { c: ['for (String n : names) body', '→ Iterator<String> i = names.iterator();', '→ while (i.hasNext()) { String n = i.next(); body }'], hl: [1, 2] } }, note: 'public interface Iterable<T> { Iterator<T> iterator(); default void forEach(Consumer<? super T> a) { … } }', m: ['0', '—', '—'] },
    { tag: 'CONCEPT', n: 'Inside Itr', h: 'Inside `ArrayList.Itr`: `cursor`, `lastRet`, `expectedModCount`',
      p: ['`ArrayList.iterator()` returns an inner class `Itr` with three ints. `cursor` is the index of the next element to return. `lastRet` is the index of the element last returned, or −1 when there is none. `expectedModCount` is a copy of the list’s `modCount` taken when the iterator was created. `hasNext()` is simply `cursor != size`; it does **not** check `modCount`.',
        '`next()` first calls `checkForComodification()`: if `modCount != expectedModCount` it throws `ConcurrentModificationException`. Then it reads `elementData[cursor]`, sets `lastRet = cursor` and advances `cursor`. Because `modCount` changes only on structural modifications, `list.set(i, x)` inside a loop is allowed, while any `add` or `remove` made on the list directly makes the next `next()` throw.'],
      c: ['key', 'next() compares modCount with expectedModCount; hasNext() only compares cursor with size.'], on: ['it', 'list'], o: { mem: { c: ['Itr { cursor = 0, lastRet = -1, expectedModCount = 4 }', 'next() → check 4 == 4, return [0], cursor = 1, lastRet = 0', 'hasNext() → cursor != size (no modCount check)'], hl: [1] } }, note: 'final void checkForComodification() { if (modCount != expectedModCount) throw new ConcurrentModificationException(); }', m: ['1', '4', '4'] },
    { tag: 'PROBLEM', n: 'Two outcomes', h: 'Removing inside for-each: an exception, or a silently skipped element',
      p: ['Trace `[ann, bob, cat, dan]` removing names starting with “b”. `next()` returns `bob` with `cursor = 2`. `names.remove("bob")` shifts the tail and bumps `modCount` to 5; size is now 3. `hasNext()`: 2 ≠ 3, true. `next()`: 5 ≠ 4, **throw**. The removal itself already happened, so after catching the exception the list is `[ann, cat, dan]`.',
        'Now `[ann, bob, cat]`, removing `bob`, the second-to-last. After the removal `cursor = 2` and `size = 2`, so `hasNext()` returns false and the loop simply ends: no exception, and `cat` is never visited. Code that removes and also does something with later elements silently skips work. This is the classic interview puzzle, and it is why the Javadoc calls fail-fast behaviour a **best-effort** check you must not rely on for correctness.'],
      c: ['warn', 'Removing the second-to-last element in for-each throws nothing and skips the last element.'], bad: ['it', 'list'], o: { mem: { c: ['[ann, bob, cat, dan]: remove bob → cursor 2, size 3 → next() → CME', '[ann, bob, cat]: remove bob → cursor 2 == size 2 → loop ends', 'cat never visited, no exception'], hl: [1, 2] } }, note: 'for (String n : names) if (n.equals("bob")) names.remove(n);   // ends quietly, cat skipped', m: ['2', '4', '5'] },
    { tag: 'SOLUTION', n: 'Safe removal', h: 'Remove through the iterator, or let the collection do it', v: 'Java 8: removeIf',
      p: ['`Iterator<String> it = names.iterator(); while (it.hasNext()) if (it.next().startsWith("b")) it.remove();` works because `Itr.remove()` calls `ArrayList.remove(lastRet)`, then sets `cursor = lastRet`, `lastRet = -1` and `expectedModCount = modCount`: the iterator updates its own bookkeeping. Calling `it.remove()` twice without a `next()` in between, or before the first `next()`, throws `IllegalStateException` because `lastRet` is −1.',
        'Simpler still, Java 8’s `names.removeIf(n -> n.startsWith("b"))` does the whole job in one linear pass on an `ArrayList` (lesson 2). Other options: collect the doomed elements and call `removeAll` afterwards, or build a new list with a stream filter. For maps, `map.entrySet().removeIf(e -> e.getValue() == 0)` or `map.values().removeIf(…)`, because the views write through.'],
      table: [['Approach', 'Correct?', 'Cost on ArrayList'], ['list.remove inside for-each', 'no (CME or skip)', '—'], ['index loop counting up', 'no (skips)', 'O(n²)'], ['index loop counting down', 'yes', 'O(n²) worst'], ['Iterator.remove()', 'yes', 'O(n) per removal'], ['removeIf(pred)', 'yes', 'O(n) total'], ['stream().filter(…).toList()', 'yes (new list)', 'O(n)']],
      c: ['key', 'Use removeIf; use it.remove() when you also need the loop body.'], on: ['it', 'list'], o: { mem: { c: ['it.next() → "bob" (lastRet = 1)', 'it.remove() → list.remove(1); cursor = 1; lastRet = -1; expected = modCount', 'it.remove() again → IllegalStateException'], hl: [1] } }, note: 'names.removeIf(n -> n.startsWith("b"));   map.entrySet().removeIf(e -> e.getValue() == 0);', m: ['1', '5', '5'] },
    { tag: 'CONCEPT', n: 'ListIterator', h: '`ListIterator`: replace and insert while walking a list',
      p: ['`list.listIterator()` returns a `ListIterator<E>`, which adds `set(e)` (replace the element last returned), `add(e)` (insert at the cursor, before the next element), `hasPrevious()`/`previous()` and `nextIndex()`/`previousIndex()`. Like `remove`, these go through the iterator, so they keep `expectedModCount` in step and never cause a `ConcurrentModificationException`. `list.listIterator(list.size())` starts at the end for a backwards walk.',
        'Typical uses: normalise values in place (`it.set(s.trim())`, though `list.replaceAll(String::trim)` is shorter), expand an element into several (`it.add(…)` after it), or walk backwards to delete from the end. `add` places the new element before the cursor, so the next `next()` does not return it: the loop never visits what it inserts, which avoids infinite loops.'],
      c: ['tip', 'ListIterator.set/add/remove keep the iterator consistent; the list’s own methods do not.'], on: ['it'], o: { mem: { c: ['it.next() → "a"; it.set("A")', 'it.add("a2") → inserted before the cursor, not visited', 'list.replaceAll(String::toUpperCase)   // Java 8 shortcut for set-all'], hl: [1] } }, note: 'ListIterator<String> it = l.listIterator(); while (it.hasNext()) { String s = it.next(); if (s.isBlank()) it.remove(); else it.set(s.strip()); }', m: ['2', '6', '6'] },
    { tag: 'THEORY', n: 'Best effort', h: 'Theory: fail-fast is a bug detector, not a thread-safety guarantee',
      p: ['The Javadoc is explicit: fail-fast behaviour “cannot be guaranteed” and should be used “only to detect bugs”. Within one thread it is reliable except for the `hasNext()` gap shown earlier. Across threads it is much weaker: `modCount` is a plain field, not `volatile`, so another thread’s change may not be visible to the iterating thread at all, and the reader may see a half-updated array, return a `null`, or throw `ArrayIndexOutOfBoundsException` instead.',
        'All the general-purpose collections in `java.util` (`ArrayList`, `LinkedList`, `HashMap`, `HashSet`, `TreeMap`, `ArrayDeque`, `PriorityQueue`) have fail-fast iterators. Map iterators check too: adding a **new** key to a `HashMap` while iterating its `keySet()` throws, while `put` on an existing key only replaces a value and is not structural. Even `Collections.synchronizedList` iterators are fail-fast: you must hold the list’s lock for the whole loop.'],
      c: ['warn', 'Never use ConcurrentModificationException as a concurrency mechanism; across threads it may not fire at all.'], bad: ['list'], dim: ['cc'], o: { mem: { c: ['modCount: plain int, not volatile', 'thread B adds → thread A may not see it, or sees a torn state', 'HashMap: put(newKey) during keySet loop → CME; put(existingKey) → no'], hl: [0, 1] } }, note: 'synchronized (syncList) { for (String s : syncList) use(s); }   // required for synchronizedList', m: ['—', '—', 'not volatile'] },
    { tag: 'CONCEPT', n: 'Fail-safe', h: 'Snapshot iterators: `CopyOnWriteArrayList` never throws',
      p: ['`java.util.concurrent.CopyOnWriteArrayList` copies its whole array on every write (`add`, `set`, `remove`) and swaps a `volatile` reference to the new array. An iterator captures the array reference current when it was created and walks that **snapshot**, so it never throws `ConcurrentModificationException` and never sees later changes. Its `remove`, `set` and `add` throw `UnsupportedOperationException`, because changing a snapshot would mean nothing.',
        'The trade-off is write cost: each write is O(n) and allocates a new array, so it suits lists that are read constantly and written rarely, such as listener lists. Iterating while adding is perfectly safe: `for (String s : cow) cow.add(s + "!")` visits only the original elements and terminates. Such iterators are often called **fail-safe**; the Javadoc’s term is “snapshot style”. `CopyOnWriteArraySet` behaves the same way.'],
      c: ['tip', 'CopyOnWriteArrayList iterators walk a snapshot: no CME, no visible updates, no iterator.remove().'], on: ['cc'], dim: ['list'], o: { mem: { c: ['cow → array#1 [x, y]; iterator holds array#1', 'cow.add("x!") → array#2 [x, y, x!]; iterator still on #1', 'loop ends after 2 elements → cow = [x, y, x!, y!]'], hl: [1] } }, note: 'List<Listener> ls = new CopyOnWriteArrayList<>();   for (Listener l : ls) l.onEvent(e);   // safe while others add', m: ['—', 'snapshot', 'n/a'] },
    { tag: 'CONCEPT', n: 'Weakly consistent', h: 'Weakly consistent iterators: `ConcurrentHashMap` and friends',
      p: ['`ConcurrentHashMap`, `ConcurrentLinkedQueue`, `ConcurrentSkipListMap` and most other `java.util.concurrent` collections return **weakly consistent** iterators. They never throw `ConcurrentModificationException`, they traverse elements as they existed when the iterator was created, and they **may** (but are not guaranteed to) reflect modifications made after that. Each element is returned at most once. They support `remove`, which removes the current element from the live map.',
        'There is no snapshot and no copying, so they are cheap and work with heavy concurrent writes, at the price of fuzzier answers: `size()` and iteration during updates are estimates. That is fine for most uses, such as periodic cleanup: `cache.entrySet().removeIf(e -> e.getValue().expired())` runs safely while other threads keep reading and writing the map. Module M23 covers these collections in depth.'],
      table: [['Iterator style', 'Examples', 'CME?', 'Sees later changes?', 'it.remove()'], ['fail-fast', 'ArrayList, HashMap, TreeMap', 'yes (best effort)', '—', 'yes'], ['snapshot (“fail-safe”)', 'CopyOnWriteArrayList/Set', 'never', 'never', 'UOE'], ['weakly consistent', 'ConcurrentHashMap, ConcurrentLinkedQueue', 'never', 'maybe', 'yes']],
      c: ['key', 'Weakly consistent = no exception, no copy, maybe-visible updates, each element at most once.'], on: ['cc'], o: { mem: { c: ['chm.keySet() iterator walks live bins', 'another thread puts "b" → may or may not be returned', 'never throws ConcurrentModificationException'], hl: [1] } }, note: 'Map<String, Session> live = new ConcurrentHashMap<>();   live.values().removeIf(Session::expired);', m: ['—', 'live', 'n/a'] },
    { tag: 'CONCEPT', n: 'Your Iterable', h: 'Make your own type work with for-each by implementing `Iterable`',
      p: ['Implement `Iterable<T>` and return an `Iterator<T>` from `iterator()`: `record Range(int from, int to) implements Iterable<Integer> { public Iterator<Integer> iterator() { return new Iterator<>() { int next = from; public boolean hasNext() { return next < to; } public Integer next() { if (!hasNext()) throw new NoSuchElementException(); return next++; } }; } }`. Now `for (int i : new Range(0, 3))` works, and so do `forEach` and `spliterator()` defaults.',
        'Follow the contract: `next()` past the end must throw `NoSuchElementException`, `hasNext()` must not change state and may be called any number of times, and an unsupported `remove` should keep the default `UnsupportedOperationException`. Each call to `iterator()` should return a **fresh** iterator so the object can be looped over twice. For streams, `StreamSupport.stream(range.spliterator(), false)` turns any `Iterable` into a `Stream`.'],
      c: ['tip', 'Iterable needs one method; return a new Iterator each time, and throw NoSuchElementException past the end.'], on: ['loop', 'it'], dim: ['list', 'cc'], o: { mem: { c: ['record Range(int from, int to) implements Iterable<Integer>', 'iterator() → new Iterator { int next = from; … }', 'for (int i : new Range(0, 3)) → 0, 1, 2'], hl: [0] } }, note: 'for (int i : new Range(1, 4)) System.out.print(i);   // 123', m: ['0 → 3', '—', '—'] },
    { tag: 'CASE', n: 'Two threads', h: 'Case: a request thread iterates while a scheduler adds',
      p: ['A service keeps `List<Rule> rules = new ArrayList<>()`. Request threads loop over it to evaluate rules; a scheduled job reloads by calling `rules.clear(); rules.addAll(loaded);`. In production you see occasional `ConcurrentModificationException`s, `NullPointerException`s from half-filled arrays, and, worse, requests silently evaluated with zero rules. The fail-fast check caught only some of the damage, and only sometimes.',
        'Fixes, from simplest: publish a new immutable list instead of mutating (`volatile List<Rule> rules = List.of(); … rules = List.copyOf(loaded);`), so readers see either the old or the new complete list; use `CopyOnWriteArrayList` when writes are rare but incremental; or guard both sides with the same lock. The immutable swap is usually best: no locks on the read path and no torn state.'],
      c: ['key', 'For shared, rarely-changed data, replace an immutable list atomically instead of mutating a shared one.'], bad: ['list'], on: ['cc'], note: 'private volatile List<Rule> rules = List.of();   void reload(List<Rule> r) { rules = List.copyOf(r); }', m: ['—', '—', 'racy'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: fail-fast vs fail-safe, Iterator vs Enumeration vs ListIterator',
      p: ['“Fail-fast vs fail-safe?” Fail-fast iterators (most of `java.util`) check `modCount` and throw `ConcurrentModificationException` when the collection is structurally modified other than through the iterator; it is best effort. Fail-safe iterators either walk a snapshot (`CopyOnWriteArrayList`) or are weakly consistent (`ConcurrentHashMap`): they never throw, and may not see recent changes. “How do you avoid CME?” `Iterator.remove`, `removeIf`, or a concurrent collection.',
        '“Iterator vs Enumeration?” `Enumeration` (Java 1.0: `hasMoreElements`, `nextElement`) has no `remove` and is used only by legacy classes; `Iterator` has shorter names, `remove`, and fail-fast checks. “Iterator vs ListIterator?” `ListIterator` works only on lists, goes both ways, and can `set` and `add`. “Does for-each over an array throw CME?” No: it compiles to an index loop.'],
      c: ['key', 'CME = structural change not through the iterator; fix with it.remove(), removeIf, or concurrent collections.'], on: ['it', 'cc'], note: 'Iterator: hasNext/next/remove   ·   ListIterator: + previous/set/add   ·   Enumeration: hasMoreElements/nextElement', m: ['—', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: how iteration and modification coexist',
      p: ['For-each over a collection is an `Iterator`. An `ArrayList` iterator tracks `cursor`, `lastRet` and `expectedModCount`; `next()` throws `ConcurrentModificationException` when the list’s `modCount` moved, while `hasNext()` checks only the cursor, which is why removing the second-to-last element ends the loop silently. Removal through the iterator, or `removeIf`, keeps everything consistent.',
        'Fail-fast is best effort and single-threaded in spirit. Concurrent collections offer snapshot (`CopyOnWriteArrayList`) or weakly consistent (`ConcurrentHashMap`) iterators instead. Next lesson: ordering elements with `Comparable` and `Comparator`, and the comparator combinators that replaced hand-written `compare` methods.'],
      table: [['Situation', 'Do this'], ['Remove matching elements', 'list.removeIf(pred)'], ['Remove while doing other work per element', 'Iterator + it.remove()'], ['Replace/insert while walking', 'ListIterator set/add'], ['Remove map entries', 'map.entrySet().removeIf(…)'], ['Iterate while other threads write', 'CopyOnWriteArrayList / ConcurrentHashMap / immutable swap'], ['Custom type in for-each', 'implements Iterable<T>']],
      c: ['key', 'Modify through the iterator or the collection’s bulk methods, never behind the iterator’s back.'], on: ['loop', 'it', 'list', 'cc'], note: 'hasNext(): cursor != size   ·   next(): modCount == expectedModCount or CME', m: ['—', '—', '—'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;
import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) {
        List<String> names = new ArrayList<>(List.of("ann", "bob", "cat", "dan"));
        try {
            for (String n : names) if (n.startsWith("b")) names.remove(n);
        } catch (ConcurrentModificationException e) {
            System.out.println("for-each + list.remove -> ConcurrentModificationException");
        }
        System.out.println("list is now " + names);             // the remove itself happened

        names = new ArrayList<>(List.of("ann", "bob", "cat"));
        for (String n : names) if (n.equals("bob")) names.remove(n);   // second-to-last: no exception
        System.out.println("second-to-last quirk " + names);

        names = new ArrayList<>(List.of("ann", "bob", "cat", "bea"));
        Iterator<String> it = names.iterator();
        while (it.hasNext()) if (it.next().startsWith("b")) it.remove();
        System.out.println("iterator.remove " + names);
        try {
            it.remove();                                    // last call was remove(): lastRet = -1
        } catch (IllegalStateException e) {
            System.out.println("remove twice -> IllegalStateException");
        }

        Map<String, Integer> stock = new HashMap<>(Map.of("apple", 0, "pear", 3));
        stock.entrySet().removeIf(e -> e.getValue() == 0);
        System.out.println("map after removeIf " + stock);

        List<String> cow = new CopyOnWriteArrayList<>(List.of("x", "y"));
        for (String s : cow) cow.add(s + "!");                 // walks a snapshot: no CME
        System.out.println("CopyOnWriteArrayList " + cow);

        Map<String, Integer> chm = new ConcurrentHashMap<>(Map.of("a", 1));
        for (String k : chm.keySet()) if (k.equals("a")) chm.put("b", 2);   // weakly consistent
        System.out.println("ConcurrentHashMap: no CME, size " + chm.size());
    }
}`, out: `for-each + list.remove -> ConcurrentModificationException
list is now [ann, cat, dan]
second-to-last quirk [ann, cat]
iterator.remove [ann, cat]
remove twice -> IllegalStateException
map after removeIf {pear=3}
CopyOnWriteArrayList [x, y, x!, y!]
ConcurrentHashMap: no CME, size 2` },
  codes: [
    { title: 'JAVA', name: 'Main.java', src: `import java.util.*;

record Range(int from, int to) implements Iterable<Integer> {
    public Iterator<Integer> iterator() {
        return new Iterator<>() {
            int next = from;
            public boolean hasNext() { return next < to; }
            public Integer next() {
                if (!hasNext()) throw new NoSuchElementException();
                return next++;
            }
        };
    }
}

public class Main {
    public static void main(String[] args) {
        Range r = new Range(1, 4);
        for (int i : r) System.out.print(i + " ");
        System.out.println();
        for (int i : r) System.out.print(i * 10 + " ");          // a fresh iterator each time
        System.out.println();

        List<String> words = new ArrayList<>(List.of(" a ", "", "b"));
        ListIterator<String> it = words.listIterator();
        while (it.hasNext()) {
            String w = it.next();
            if (w.isBlank()) it.remove();
            else { it.set(w.strip()); it.add(w.strip() + w.strip()); }
        }
        System.out.println(words);

        Iterator<Integer> once = r.iterator();
        once.forEachRemaining(x -> {});
        try {
            once.next();
        } catch (NoSuchElementException e) {
            System.out.println("past the end -> NoSuchElementException");
        }
    }
}`, out: `1 2 3
10 20 30
[a, aa, b, bb]
past the end -> NoSuchElementException` },
  ],
  quiz: [
    ['What triggers `ConcurrentModificationException` in an `ArrayList` iterator?', ['Any second thread', 'next() finding modCount != expectedModCount', 'Calling set(i, x)'], 1, 'Structural changes not made through the iterator.'],
    ['Removing the second-to-last element in a for-each loop over an ArrayList…', ['always throws CME', 'ends the loop silently, skipping the last element', 'removes two elements'], 1, 'hasNext() sees cursor == size and returns false.'],
    ['What does a `CopyOnWriteArrayList` iterator do when the list is modified?', ['Throws CME', 'Keeps walking its snapshot', 'Restarts'], 1, 'Snapshot iterators never throw and never see later writes.'],
  ],
  cheat: ['For-each over a collection = Iterator (hasNext/next/remove); over an array = index loop.', 'ArrayList.Itr: cursor, lastRet, expectedModCount; next() checks modCount, hasNext() only cursor != size.', 'list.remove inside for-each → CME, or silent skip when removing the second-to-last element.', 'Safe: it.remove() (IllegalStateException if repeated), removeIf (8), entrySet().removeIf, stream filter.', 'ListIterator: previous, set, add (inserted before cursor, not visited), nextIndex.', 'Fail-fast is best effort; modCount not volatile; not a concurrency tool.', 'Snapshot: CopyOnWriteArrayList (no CME, no it.remove). Weakly consistent: ConcurrentHashMap (no CME, maybe sees updates).', 'Own types: implements Iterable<T>; fresh iterator each call; NoSuchElementException past the end.'],
}),
'comparable-comparator': lesson({
  min: 24,
  learn: ['Implement `Comparable<T>.compareTo` correctly and state its contract (sign, antisymmetry, transitivity, consistency with equals)', 'Avoid the subtraction-overflow bug with `Integer.compare` and friends', 'Build orderings with `Comparator.comparing`, `comparingInt`, `thenComparing`, `reversed`, `reverseOrder` and `nullsFirst`/`nullsLast` (Java 8)', 'Explain stability: `List.sort` and `Arrays.sort(Object[])` use TimSort, a stable merge sort', 'Predict how `TreeSet`/`TreeMap` treat elements that compare as 0', 'Answer “Comparable vs Comparator” with a precise table'],
  met: ['Keys', 'Compares', 'Stable?'],
  boxes: [['cmp', 'Comparable<T>', 'scale', 'natural order: compareTo'], ['ext', 'Comparator<T>', 'filter', 'external orders: compare'], ['sort', 'List.sort / TimSort', 'chart', 'stable, O(n log n)'], ['tree', 'TreeSet / PriorityQueue', 'graph', 'order defines identity']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ORDERINGS', c: ['natural: [Abe90, Bea70, Cara70, Dan90]', 'comparingInt(salary): [Bea70, Cara70, Abe90, Dan90]   (stable: ties keep name order)', 'dept ↑, salary ↓, name ↑: [Abe90, Bea70, Dan90, Cara70]'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How does `sort` know that Bea comes before Cara, or that 90 beats 70?',
      p: ['`Collections.sort(names)` works on `String`s and `Integer`s out of the box, but `Collections.sort(employees)` does not compile until `Employee` says how two employees compare. And even then, the payroll screen wants salary descending, the directory wants names, and HR wants department, then salary, then name. One class, many orders.',
        'Java separates the two needs. `Comparable<T>` gives a class **one** natural ordering, built into the class. `Comparator<T>` is a separate object describing **any** ordering, written wherever it is needed. Java 8 turned comparators from verbose anonymous classes into one-line chains. This lesson covers both, the contracts behind them, and the bugs that come from breaking those contracts.'],
      c: ['key', 'Comparable = the one natural order inside the class; Comparator = any number of orders outside it.'], on: ['cmp', 'ext'], note: 'Collections.sort(employees);   // compile error until Employee implements Comparable<Employee>', m: ['?', '?', '?'] },
    { tag: 'THEORY', n: 'Comparable', h: 'Theory: `compareTo` returns a sign, and the sign must behave',
      p: ['`interface Comparable<T> { int compareTo(T o); }` returns a negative number when `this` comes first, zero when the two are equivalent, positive when `this` comes after. Only the sign matters: `-1` and `-42` mean the same. `String` compares lexicographically by UTF-16 code units (so `"Z" < "a"`), numbers by value, `LocalDate` chronologically, enums by declaration order (`ordinal`), and `Boolean` puts `false` before `true`.',
        'The contract has three parts: **antisymmetry** (`sgn(a.compareTo(b)) == -sgn(b.compareTo(a))`), **transitivity** (a > b and b > c imply a > c), and equal elements compare the same with everyone. It is also **strongly recommended** that `compareTo` returns 0 exactly when `equals` is true (“consistent with equals”). `BigDecimal` is the famous exception: `1.0` and `1.00` compare as 0 but are not `equals`, because `equals` also compares the scale.'],
      c: ['key', 'Only the sign of compareTo matters; keep it antisymmetric, transitive and, ideally, consistent with equals.'], on: ['cmp'], o: { mem: { c: ['"apple".compareTo("banana") < 0', '"Z".compareTo("a") < 0   (code unit 90 < 97)', 'new BigDecimal("1.0").compareTo(new BigDecimal("1.00")) == 0, equals → false'], hl: [2] } }, note: 'public interface Comparable<T> { int compareTo(T o); }', m: ['1', '—', '—'] },
    { tag: 'CONCEPT', n: 'Implementing it', h: 'Implementing `compareTo`: compare field by field with the typed helpers',
      p: ['A record or class orders itself by implementing `Comparable<Self>`: `record Version(int major, int minor) implements Comparable<Version> { public int compareTo(Version o) { int c = Integer.compare(major, o.major); return c != 0 ? c : Integer.compare(minor, o.minor); } }`. Compare the most significant field first and fall through to the next only on a tie. For object fields, delegate: `name.compareTo(o.name)`.',
        'Use `Integer.compare`, `Long.compare`, `Double.compare` and `Boolean.compare`, never hand-rolled arithmetic, and `Double.compare` rather than `<` for doubles because it orders `NaN` and `-0.0` consistently. Since Java 8 you can also build the method from a comparator: `private static final Comparator<Version> ORDER = Comparator.comparingInt(Version::major).thenComparingInt(Version::minor); public int compareTo(Version o) { return ORDER.compare(this, o); }`.'],
      c: ['tip', 'Most significant field first; Integer.compare and friends for primitives; delegate to compareTo for objects.'], on: ['cmp'], o: { mem: { c: ['Version(1, 10) vs Version(1, 9)', 'Integer.compare(1, 1) = 0 → tie, next field', 'Integer.compare(10, 9) > 0 → 1.10 comes after 1.9'], hl: [2] } }, note: 'int c = Integer.compare(major, o.major); return c != 0 ? c : Integer.compare(minor, o.minor);', m: ['2', '2', '—'] },
    { tag: 'PROBLEM', n: 'Subtraction bug', h: '`return a - b;` overflows and flips the sign',
      p: ['A once-common shortcut is `return this.salary - o.salary;`. It works for small values and fails for large ones: with `a = -2_000_000_000` and `b = 2_000_000_000`, the true difference −4,000,000,000 does not fit in an `int`, wraps around by 2³², and becomes **+294,967,296**, telling the sort that a is after b. A list of timestamps, ids or hash codes sorted this way comes out scrambled, and only for some inputs.',
        'Worse, a comparator that is not transitive can make TimSort detect the inconsistency and throw `IllegalArgumentException: Comparison method violates its general contract!`, typically in production with real data and never in tests with small numbers. `Integer.compare(a, b)` is defined as `(a < b) ? -1 : ((a == b) ? 0 : 1)`: no arithmetic, no overflow, and just as fast.'],
      c: ['warn', 'Never return a - b from compare/compareTo; use Integer.compare(a, b).'], bad: ['cmp', 'sort'], o: { mem: { c: ['a = -2_000_000_000, b = 2_000_000_000', 'a - b = 294967296 (overflow → positive: wrong)', 'Integer.compare(a, b) = -1 (right)'], hl: [1] } }, note: 'return Integer.compare(this.salary, o.salary);   // not this.salary - o.salary', m: ['1', '1', 'broken'] },
    { tag: 'CONCEPT', n: 'Comparator', h: '`Comparator<T>`: an ordering as a separate object',
      p: ['`interface Comparator<T> { int compare(T a, T b); }` is a functional interface with the same sign rules. It orders classes you cannot change (a library’s `User`), adds orders beyond the natural one, and can be passed around: `list.sort(cmp)`, `new TreeSet<>(cmp)`, `new PriorityQueue<>(cmp)`, `Collections.max(list, cmp)`, `stream.sorted(cmp)`, `stream.max(cmp)`. Passing `null` to `list.sort` means “use natural ordering”.',
        'Before Java 8 a comparator was an anonymous class of five lines. With lambdas it is `(a, b) -> Integer.compare(a.salary(), b.salary())`, and with the factory methods it is `Comparator.comparingInt(Employee::salary)`. Keep comparators in constants (`static final Comparator<Employee> BY_SALARY = …`) when several places need the same order; they are stateless and thread-safe.'],
      c: ['key', 'Comparator separates the order from the class: one class, many orders, including for code you do not own.'], on: ['ext'], f: [['ext', 'sort', 'good', 'list.sort(cmp)']], o: { mem: { c: ['Java 7: new Comparator<Employee>() { public int compare(…) { … } }', 'Java 8: (a, b) -> Integer.compare(a.salary(), b.salary())', 'Java 8: Comparator.comparingInt(Employee::salary)'], hl: [2] } }, note: 'staff.sort(Comparator.comparingInt(Employee::salary));', m: ['1', 'n log n', 'yes'] },
    { tag: 'CONCEPT', n: 'Combinators', h: '`comparing`, `thenComparing`, `reversed`: orders as readable chains', v: 'Java 8',
      p: ['`Comparator.comparing(Employee::dept)` builds a comparator from a key extractor whose result is `Comparable`. `comparingInt`, `comparingLong` and `comparingDouble` avoid boxing. `.thenComparing(Employee::name)` breaks ties; `.thenComparing(Employee::salary, Comparator.reverseOrder())` breaks ties with a key in reverse. `Comparator.naturalOrder()` and `Comparator.reverseOrder()` are the natural order and its opposite. `Map.Entry.comparingByValue()` and `comparingByKey()` order map entries.',
        '`.reversed()` reverses **everything before it** in the chain. `comparing(Employee::dept).thenComparing(Employee::name).reversed()` sorts department descending **and** name descending. To reverse one key only, pass a key comparator: `thenComparing(Employee::name, Comparator.reverseOrder())`, or reverse before adding the next key: `comparingInt(Employee::salary).reversed().thenComparing(Employee::name)`.'],
      table: [['Want', 'Write'], ['by key', 'comparing(E::key)'], ['by int key, no boxing', 'comparingInt(E::n)'], ['then by another key', '.thenComparing(E::other)'], ['one key descending', 'comparing(E::k, reverseOrder())'], ['whole order descending', '.reversed()'], ['natural / reverse natural', 'naturalOrder() / reverseOrder()'], ['map entries by value', 'Map.Entry.comparingByValue()']],
      c: ['warn', 'reversed() flips the entire chain so far, not just the last key.'], on: ['ext'], o: { mem: { c: ['comparing(dept).thenComparing(salary, reverseOrder()).thenComparing(name)', '→ [Abe90, Bea70, Dan90, Cara70]', 'comparingInt(salary).reversed().thenComparing(naturalOrder()) → [Abe90, Dan90, Bea70, Cara70]'], hl: [1] } }, note: 'Comparator.comparing(Employee::dept).thenComparing(Employee::salary, Comparator.reverseOrder()).thenComparing(Employee::name)', m: ['3', 'n log n', 'yes'] },
    { tag: 'PROBLEM', n: 'Inference trap', h: '`comparing(e -> e.name()).reversed()` does not compile',
      p: ['`list.sort(Comparator.comparing(e -> e.name()));` compiles: the target type `Comparator<? super Employee>` tells javac that `e` is an `Employee`. Add `.reversed()` and it fails with “cannot find symbol: method name() in Object”. The reason: in `comparing(…).reversed()`, the call to `comparing` is a receiver, not an argument, so it has no target type to infer from, and its `T` defaults to `Object`.',
        'Three fixes: use a method reference, which carries its own type (`Comparator.comparing(Employee::name).reversed()`); type the lambda parameter (`comparing((Employee e) -> e.name())`); or give an explicit type witness (`Comparator.<Employee, String>comparing(e -> e.name())`). Method references are the usual choice and read better anyway. The same trap appears with `thenComparing` chains that start from a lambda.'],
      c: ['tip', 'Start comparator chains with method references (Employee::name): they type-check where lambdas cannot.'], bad: ['ext'], o: { mem: { c: ['comparing(e -> e.name()).reversed()   // e is Object → error', 'comparing(Employee::name).reversed()  // OK', 'comparing((Employee e) -> e.name()).reversed()  // OK'], hl: [0] } }, note: 'staff.sort(Comparator.comparing(Employee::name).reversed());', m: ['1', '—', '—'] },
    { tag: 'CONCEPT', n: 'Nulls', h: '`nullsFirst` and `nullsLast`: decide where missing values go',
      p: ['`naturalOrder()` throws `NullPointerException` the moment it meets a `null` element, because it calls `null.compareTo(…)`. `Comparator.nullsFirst(cmp)` and `Comparator.nullsLast(cmp)` wrap a comparator so that `null`s sort before or after every non-null value, and two `null`s compare as equal: `cities.sort(Comparator.nullsFirst(Comparator.naturalOrder()))` turns `[Pune, null, Agra]` into `[null, Agra, Pune]`.',
        'More often the element exists but a **key** is null: an employee with no city. Wrap the key comparator: `Comparator.comparing(Employee::city, Comparator.nullsLast(Comparator.naturalOrder()))`. Plain `comparing(Employee::city)` would throw on the first employee without a city. `TreeMap` with natural ordering rejects `null` keys outright, while a `TreeMap` built with a null-friendly comparator accepts them.'],
      c: ['tip', 'Put nullsFirst/nullsLast around the key comparator, not around the whole element comparator, when keys can be null.'], on: ['ext'], o: { mem: { c: ['[Pune, null, Agra].sort(naturalOrder()) → NullPointerException', 'nullsFirst(naturalOrder()) → [null, Agra, Pune]', 'comparing(E::city, nullsLast(naturalOrder())) → null cities last'], hl: [1] } }, note: 'Comparator.comparing(Employee::city, Comparator.nullsLast(Comparator.naturalOrder()))', m: ['1', '—', 'yes'] },
    { tag: 'THEORY', n: 'TimSort', h: 'Theory: object sorts are stable TimSort, primitive sorts are dual-pivot quicksort',
      p: ['`List.sort`, `Collections.sort` and `Arrays.sort(Object[])` use **TimSort** (since Java 7): a merge sort that finds already-sorted runs and merges them, O(n log n) worst case, close to O(n) on nearly sorted input, and **stable**: elements that compare as equal keep their relative order. `ArrayList.sort` sorts its array in place; other lists are copied to an array, sorted, and written back.',
        'Stability is what makes multi-pass sorting work: sort by name, then stably by salary, and employees with equal salaries remain in name order. `Arrays.sort(int[])` and the other primitive overloads use **dual-pivot quicksort**, which is not stable, but for primitives equal values are indistinguishable so it does not matter. `Arrays.parallelSort` splits large arrays across the common fork-join pool.'],
      table: [['Call', 'Algorithm', 'Stable', 'Worst case'], ['List.sort / Collections.sort', 'TimSort', 'yes', 'O(n log n)'], ['Arrays.sort(Object[], cmp)', 'TimSort', 'yes', 'O(n log n)'], ['Arrays.sort(int[])', 'dual-pivot quicksort', 'n/a', 'O(n log n)'], ['Arrays.parallelSort', 'parallel merge', 'yes (objects)', 'O(n log n)'], ['stream.sorted()', 'TimSort (ordered)', 'yes', 'O(n log n)']],
      c: ['key', 'Object sorting is stable: equal elements keep their previous relative order.'], on: ['sort'], o: { mem: { c: ['sorted by name: [Abe90, Bea70, Cara70, Dan90]', 'then stable sort by salary: [Bea70, Cara70, Abe90, Dan90]', 'Bea before Cara and Abe before Dan: ties kept'], hl: [1] } }, note: 'staff.sort(byName); staff.sort(bySalary);   // ties in salary stay in name order', m: ['n', 'n log n', 'yes'] },
    { tag: 'PROBLEM', n: 'Order = identity', h: 'In a `TreeSet` or `TreeMap`, “compares as 0” means “is a duplicate”',
      p: ['Sorted collections never call `equals`. A `TreeSet<Employee>` built with `Comparator.comparing(Employee::dept)` keeps **one employee per department**: adding a second `dev` returns `false` and the employee silently disappears. The same set gives `contains(anyDevEmployee) == true`. A `TreeMap` with that comparator overwrites the value for the “same” key. This is exactly what the Javadoc means by an ordering “inconsistent with equals”.',
        '`BigDecimal` shows it with the JDK’s own types: `new HashSet<>(List.of(new BigDecimal("1.0"), new BigDecimal("1.00")))` has size 2 (`equals` compares scale), while a `TreeSet` of the same values has size 1. The fix is to make the comparator a total order over everything `equals` distinguishes: append tie-breakers such as `.thenComparing(Employee::name).thenComparing(Employee::id)` until only truly equal objects compare as 0.'],
      c: ['warn', 'A TreeSet/TreeMap comparator that ties on distinct objects silently drops or overwrites them.'], bad: ['tree'], o: { mem: { c: ['TreeSet(comparing(dept)).add(Abe dev) → true', '.add(Bea dev) → false: compares as 0, dropped', 'HashSet{1.0, 1.00} size 2, TreeSet size 1'], hl: [1, 2] } }, note: 'new TreeSet<>(Comparator.comparing(Employee::dept).thenComparing(Employee::name))   // add tie-breakers', m: ['1', 'log n', '—'] },
    { tag: 'CASE', n: 'Leaderboard', h: 'Case: a leaderboard with ties, missing times and a top-3',
      p: ['Rank players by score descending, then by finishing time ascending (faster first, players without a time last), then by name. As one comparator: `Comparator.comparingInt(Player::score).reversed().thenComparing(Player::time, Comparator.nullsLast(Comparator.naturalOrder())).thenComparing(Player::name)`. Store it as a constant, use it for `list.sort`, and the same object drives every other API that needs that order.',
        'For a live top-3 you do not sort at all: a `PriorityQueue` with the **reversed** comparator (the worst of the top-3 at its head) holds at most three players; each new player is offered and the head polled when the size exceeds 3. That is O(n log k). `Collections.max(list, RANK)` finds the leader in O(n), and `stream.sorted(RANK).limit(3)` gives the podium in one readable line when n is small.'],
      c: ['tip', 'Define the ranking once as a Comparator constant and reuse it for sort, max, TreeSet and PriorityQueue.'], on: ['ext', 'sort', 'tree'], o: { mem: { c: ['RANK = comparingInt(score).reversed()', '.thenComparing(time, nullsLast(naturalOrder()))', '.thenComparing(name)'], hl: [0, 1, 2] } }, note: 'PriorityQueue<Player> top = new PriorityQueue<>(RANK.reversed());   top.offer(p); if (top.size() > 3) top.poll();', m: ['3', 'n log k', 'yes'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: Comparable vs Comparator in one table',
      p: ['“What is the difference between `Comparable` and `Comparator`?” `Comparable` is implemented by the class itself, gives its one natural order through `compareTo(T)`, lives in `java.lang`, and is used automatically by `Collections.sort(list)`, `TreeSet` and `TreeMap` without arguments. `Comparator` is a separate object (often a lambda) in `java.util`, implements `compare(T, T)`, supports any number of orders, and works for classes you cannot modify.',
        'Follow-ups: “Why not subtract?” Overflow. “What does `compareTo` returning 0 mean for a `TreeSet`?” Duplicate. “Is `Collections.sort` stable?” Yes, TimSort. “How do you sort in reverse?” `list.sort(Comparator.reverseOrder())` or `cmp.reversed()`. “Sort a map by value?” `map.entrySet().stream().sorted(Map.Entry.comparingByValue())`.'],
      table: [['', 'Comparable<T>', 'Comparator<T>'], ['Package', 'java.lang', 'java.util'], ['Method', 'int compareTo(T o)', 'int compare(T a, T b)'], ['Where', 'inside the class', 'separate object / lambda'], ['How many orders', 'one (natural)', 'any number'], ['Classes you do not own', 'no', 'yes'], ['Used by', 'sort(list), TreeSet(), TreeMap()', 'sort(list, c), TreeSet(c), PriorityQueue(c)'], ['Java 8 helpers', '—', 'comparing, thenComparing, reversed, nullsFirst']],
      c: ['key', 'Comparable: one order, inside, compareTo. Comparator: many orders, outside, compare.'], on: ['cmp', 'ext'], note: 'list.sort(null);   // null comparator = natural ordering (Comparable)', m: ['—', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: ordering objects without surprises',
      p: ['`compareTo` and `compare` return a sign; keep them antisymmetric and transitive, and consistent with `equals` whenever objects go into sorted sets or maps. Build them from `Integer.compare` and the Java 8 combinators, start chains with method references, remember that `reversed()` flips the whole chain, and wrap nullable keys with `nullsFirst`/`nullsLast`.',
        'Object sorts are stable TimSort, which lets you sort in passes and keeps ties in order. Sorted collections use the ordering as identity, so missing tie-breakers silently merge distinct elements. Next lesson: the `Collections` utility class, and the difference between unmodifiable views and truly immutable collections.'],
      table: [['Rule', 'Why'], ['Integer.compare, not a − b', 'overflow flips the sign'], ['Most significant key first', 'thenComparing only breaks ties'], ['Method refs to start chains', 'lambdas lose their type before .reversed()'], ['nullsLast(naturalOrder()) for nullable keys', 'naturalOrder throws NPE'], ['Tie-breakers in TreeSet comparators', 'compare == 0 means duplicate'], ['Rely on stability', 'List.sort is TimSort']],
      c: ['key', 'A comparator is a contract: sign-correct, transitive, null-aware, and complete enough to tell distinct elements apart.'], on: ['cmp', 'ext', 'sort', 'tree'], note: 'Comparator.comparing(E::a).thenComparing(E::b, reverseOrder()).thenComparing(E::c, nullsLast(naturalOrder()))', m: ['3', 'n log n', 'yes'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.math.BigDecimal;
import java.util.*;

record Employee(String name, String dept, int salary) implements Comparable<Employee> {
    public int compareTo(Employee o) { return name.compareTo(o.name); }   // natural order: by name
}

public class Main {
    public static void main(String[] args) {
        List<Employee> staff = new ArrayList<>(List.of(
            new Employee("Cara", "ops", 70), new Employee("Abe", "dev", 90),
            new Employee("Bea", "dev", 70), new Employee("Dan", "ops", 90)));

        Collections.sort(staff);                                     // Comparable: natural order
        System.out.println(names(staff));

        staff.sort(Comparator.comparingInt(Employee::salary));       // stable: ties keep name order
        System.out.println(names(staff));

        staff.sort(Comparator.comparing(Employee::dept)
                .thenComparing(Employee::salary, Comparator.reverseOrder())
                .thenComparing(Employee::name));
        System.out.println(names(staff));

        staff.sort(Comparator.comparingInt(Employee::salary).reversed()
                .thenComparing(Comparator.naturalOrder()));
        System.out.println(names(staff));

        List<String> cities = new ArrayList<>(Arrays.asList("Pune", null, "Agra"));
        cities.sort(Comparator.nullsFirst(Comparator.naturalOrder()));
        System.out.println(cities);

        int a = -2_000_000_000, b = 2_000_000_000;
        System.out.println("a - b = " + (a - b) + " (wrong sign), Integer.compare = " + Integer.compare(a, b));

        Set<BigDecimal> hash = new HashSet<>(List.of(new BigDecimal("1.0"), new BigDecimal("1.00")));
        Set<BigDecimal> tree = new TreeSet<>(hash);
        System.out.println("HashSet " + hash.size() + ", TreeSet " + tree.size());
    }

    static List<String> names(List<Employee> l) {
        return l.stream().map(e -> e.name() + e.salary()).toList();
    }
}`, out: `[Abe90, Bea70, Cara70, Dan90]
[Bea70, Cara70, Abe90, Dan90]
[Abe90, Bea70, Dan90, Cara70]
[Abe90, Dan90, Bea70, Cara70]
[null, Agra, Pune]
a - b = 294967296 (wrong sign), Integer.compare = -1
HashSet 2, TreeSet 1` },
  quiz: [
    ['What does `compareTo` returning 0 mean to a `TreeSet`?', ['Nothing special', 'The elements are duplicates; the second is not added', 'The set re-sorts'], 1, 'Sorted collections use the ordering, not equals.'],
    ['What does `.reversed()` reverse in `comparing(A).thenComparing(B).reversed()`?', ['Only B', 'Both A and B', 'Only A'], 1, 'It flips the whole chain built so far.'],
    ['Is `List.sort` stable?', ['Yes, it uses TimSort', 'No, it uses quicksort', 'Only for ArrayList'], 0, 'Equal elements keep their relative order.'],
  ],
  cheat: ['Comparable<T> (java.lang): compareTo(T) inside the class = natural order. Comparator<T> (java.util): compare(T, T), many orders.', 'Only the sign matters; antisymmetric, transitive; consistent with equals recommended (BigDecimal is not).', 'Never a − b: overflow. Use Integer.compare / Long.compare / Double.compare.', 'Java 8: comparing, comparingInt, thenComparing(key, cmp), reversed(), naturalOrder(), reverseOrder().', 'reversed() flips the whole chain so far; start chains with method refs (lambdas infer Object).', 'nullsFirst/nullsLast(naturalOrder()); wrap the key comparator for nullable keys.', 'List.sort / Arrays.sort(Object[]) = stable TimSort; Arrays.sort(int[]) = dual-pivot quicksort.', 'TreeSet/TreeMap/PriorityQueue: compare == 0 means duplicate → add tie-breakers.'],
}),
'collections-utility': lesson({
  min: 24,
  learn: ['Use the `Collections` algorithms: `sort`, `reverse`, `shuffle`, `rotate`, `frequency`, `disjoint`, `max`/`min`, `nCopies` and `binarySearch` (with its negative return)', 'Distinguish mutable, unmodifiable **views** and **immutable** collections, and predict what each shows after the source changes', 'Know the rules of `List.of`/`Set.of`/`Map.of` (Java 9): no nulls, no duplicates, unspecified order', 'Use `List.copyOf` (10) and `Stream.toList()` (16) and know how they differ from `Collectors.toList()`', 'Recognise shallow immutability and fix it with defensive copies in record constructors', 'Choose between synchronized wrappers, checked wrappers and concurrent collections'],
  met: ['Source', 'View', 'Copy'],
  boxes: [['src', 'ArrayList source', 'layers', 'mutable'], ['view', 'unmodifiableList', 'eye', 'read-only window'], ['copy', 'List.copyOf / List.of', 'lock', 'immutable snapshot'], ['util', 'Collections.*', 'tool', 'static algorithms']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'VIEW VS COPY', c: ['source = [a, b]; view = unmodifiableList(source); copy = List.copyOf(source)', 'source.add("c")', 'view → [a, b, c]   ·   copy → [a, b]   ·   view.add/copy.add → UnsupportedOperationException'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Your getter returns an “unmodifiable” list. Why did the caller’s copy just change?',
      p: ['A class guards its state: `List<String> getTags() { return Collections.unmodifiableList(tags); }`. Callers cannot `add`, good. But a caller who stored the result sees it grow every time the class adds a tag internally, and a caller who iterates it while another thread adds gets a `ConcurrentModificationException`. “Unmodifiable” turned out not to mean “unchanging”.',
        'This lesson covers the `java.util.Collections` utility class (its sorting, searching and shuffling algorithms and its wrapper factories) and then the three levels of “cannot change”: mutable collections, unmodifiable **views**, and **immutable** collections from `List.of` (9), `List.copyOf` (10) and `Stream.toList()` (16). Each has different rules for nulls, duplicates and aliasing, and interviewers test exactly those rules.'],
      c: ['key', 'An unmodifiable view blocks writes through itself; it does not stop the source from changing.'], on: ['src', 'view'], bad: ['view'], note: 'List<String> getTags() { return Collections.unmodifiableList(tags); }   // read-only, not frozen', m: ['2', '2', '—'] },
    { tag: 'CONCEPT', n: 'Algorithms', h: 'The `Collections` algorithms: one static call instead of a loop',
      p: ['`Collections` is a final class of static methods, like `Arrays` for arrays. Reordering: `sort(list)`, `sort(list, cmp)`, `reverse`, `shuffle(list)` or `shuffle(list, new Random(seed))` for repeatable tests, `swap(list, i, j)`, `rotate(list, d)` (moves each element d positions to the right, wrapping). Filling: `fill(list, x)`, `copy(dest, src)` (dest must already be long enough), `addAll(c, a, b, c)` with varargs.',
        'Querying: `max`/`min` with or without a comparator (O(n)), `frequency(c, x)` counts equal elements, `disjoint(a, b)` is true when nothing is shared, `indexOfSubList`. Building: `nCopies(3, "ab")` is an immutable list of three references to the same object, handy for `new ArrayList<>(Collections.nCopies(n, 0))` to pre-fill. Since Java 8, `list.sort(cmp)` is the preferred way to sort; `Collections.sort(list)` simply calls it.'],
      table: [['Method', 'Does', 'Cost'], ['sort(list[, cmp])', 'stable TimSort, in place', 'O(n log n)'], ['reverse(list)', 'reverses in place', 'O(n)'], ['shuffle(list, rnd)', 'Fisher–Yates', 'O(n)'], ['rotate(list, d)', 'shift right by d, wrapping', 'O(n)'], ['max / min', 'linear scan', 'O(n)'], ['frequency(c, x)', 'counts equals matches', 'O(n)'], ['disjoint(a, b)', 'no common element', 'O(n·m) or better with sets'], ['nCopies(n, x)', 'immutable n-element list', 'O(1)']],
      c: ['tip', 'Pass a seeded Random to shuffle in tests so the order is reproducible.'], on: ['util'], o: { mem: { c: ['sort([5, 3, 9, 1, 3]) → [1, 3, 3, 5, 9]', 'max → 9   frequency(3) → 2', 'reverse → [9, 5, 3, 3, 1]; rotate(1) → [1, 9, 5, 3, 3]'], hl: [2] } }, note: 'Collections.shuffle(deck, new Random(42));   Collections.frequency(words, "the");', m: ['5', '—', '—'] },
    { tag: 'CONCEPT', n: 'binarySearch', h: '`binarySearch`: O(log n) on a sorted list, with a coded negative answer',
      p: ['`Collections.binarySearch(list, key)` requires the list to be sorted in natural order (or pass the same comparator used to sort). It returns the index of a match, or **−(insertion point) − 1** when the key is absent, where the insertion point is the index at which the key would go. In `[1, 3, 3, 5, 9]`, searching 9 gives 4 and searching 4 gives −4 (it would go at index 3). The “−1” makes sure a missing key never returns 0, which would look like a hit at index 0.',
        'For `RandomAccess` lists (and small others) it uses index access; for large `LinkedList`s it walks with an iterator, which keeps it O(n) in hops but O(log n) in comparisons. With duplicates there is no guarantee which match is found. On an unsorted list the result is undefined: no exception, just wrong answers. `int ip = -(r + 1)` recovers the insertion point, the standard way to insert into a sorted list.'],
      c: ['warn', 'binarySearch on an unsorted list returns garbage silently; sort with the same order first.'], on: ['util'], o: { mem: { c: ['list [1, 3, 3, 5, 9]', 'binarySearch(9) → 4', 'binarySearch(4) → -4 → insertion point = -(-4) - 1 = 3'], hl: [2] } }, note: 'int r = Collections.binarySearch(sorted, x); if (r < 0) sorted.add(-r - 1, x);   // keep sorted', m: ['5', '—', 'log n'] },
    { tag: 'CONCEPT', n: 'Tiny factories', h: '`emptyList`, `singletonList`, `nCopies`: shared, immutable, cheap',
      p: ['`Collections.emptyList()`, `emptySet()`, `emptyMap()` return shared immutable instances: no allocation, and the right thing to return instead of `null`. `singletonList(x)`, `singleton(x)` and `singletonMap(k, v)` hold exactly one element (nulls allowed) in an immutable object, smaller than an `ArrayList`. `emptyIterator()` and `emptyEnumeration()` exist for the same reason.',
        'All of these throw `UnsupportedOperationException` on mutation, like `List.of`. Unlike `List.of`, they accept `null`: `Collections.singletonList(null)` is legal. They predate Java 9 and are still common in older code; for new code `List.of()` and `List.of(x)` do the same job, except for the `null` difference. A frequent bug: returning `Collections.emptyList()` from a method whose caller then calls `add` on the result.'],
      c: ['tip', 'Return Collections.emptyList() or List.of(), never null, and document that the result is unmodifiable.'], on: ['util', 'copy'], o: { mem: { c: ['Collections.emptyList() → shared EMPTY_LIST', 'singletonList(null) → [null]   (List.of(null) → NPE)', 'emptyList().add(x) → UnsupportedOperationException'], hl: [1] } }, note: 'return results.isEmpty() ? Collections.emptyList() : results;', m: ['—', '—', '0 alloc'] },
    { tag: 'THEORY', n: 'Three levels', h: 'Theory: mutable, unmodifiable view, immutable',
      p: ['A **mutable** collection (`ArrayList`, `HashMap`) accepts writes from anyone holding a reference. An **unmodifiable view**, `Collections.unmodifiableList(source)`, is a wrapper that forwards reads to `source` and throws `UnsupportedOperationException` on writes. It has no data of its own: changes made to `source` by its owner appear in the view immediately, and iterating the view while the source changes is fail-fast as usual.',
        'An **immutable** collection has its own data and no way to change it: `List.of`, `List.copyOf`, `Stream.toList()`, `Collectors.toUnmodifiableList()`. Nobody can add, remove or replace elements, so it is safe to share between threads and to hand out without copying. The immutability is **shallow**: the collection’s structure is frozen, but mutable elements inside can still change. The Javadoc uses “unmodifiable” for both kinds; the distinction that matters is view versus copy.'],
      table: [['Kind', 'Example', 'Writes through it', 'Sees source changes', 'Thread-safe to share'], ['Mutable', 'new ArrayList<>(…)', 'yes', '—', 'no'], ['Unmodifiable view', 'Collections.unmodifiableList(src)', 'UOE', 'yes', 'no (source can change)'], ['Immutable', 'List.of / List.copyOf / toList()', 'UOE', 'no (own data)', 'yes (shallow)']],
      c: ['key', 'View = read-only window onto changing data; immutable = frozen copy of its own.'], on: ['src', 'view', 'copy'], f: [['src', 'view', 'good', 'wraps'], ['src', 'copy', 'good', 'copies']], o: { mem: { c: ['view → wrapper { list → source }', 'copy → ListN { elements = [a, b] }', 'source.add("c") → view sees it, copy does not'], hl: [2] } }, note: 'List<String> view = Collections.unmodifiableList(src);   List<String> copy = List.copyOf(src);', m: ['3', '3', '2'] },
    { tag: 'PROBLEM', n: 'Leaky views', h: 'Returning a view exposes every later change, and every iteration race',
      p: ['`return Collections.unmodifiableList(tags);` is cheap (O(1), no copy) and stops callers from writing. But the caller holds a live window: if they cache it, it keeps changing; if they iterate it while the owner adds, they get `ConcurrentModificationException`; and if the owner is used by several threads, the caller reads a list being mutated without any lock. The class has not really encapsulated its state, only made it read-only.',
        'Returning `List.copyOf(tags)` costs O(n) per call but hands out a snapshot that never changes and needs no lock. Rule of thumb: return a view when the caller is trusted, single-threaded and wants live data; return a copy when the value crosses a boundary (another layer, another thread, a cache, a public API). For data that rarely changes, keep the field itself immutable and replace it on update, so the getter can return the field directly.'],
      c: ['warn', 'unmodifiableList is a window, not a snapshot: callers see later changes and can hit CME.'], bad: ['view'], on: ['copy'], o: { mem: { c: ['getTags() → view of tags', 'owner: tags.add("new") → caller’s cached view changed', 'getTags() → List.copyOf(tags): snapshot, O(n)'], hl: [1] } }, note: 'private List<String> tags = List.of();   void addTag(String t) { tags = Stream.concat(tags.stream(), Stream.of(t)).toList(); }', m: ['3', '3', '2'] },
    { tag: 'VERSION', n: 'List.of rules', h: '`List.of`, `Set.of`, `Map.of`: compact, immutable and strict', v: 'Java 9',
      p: ['Java 9 (JEP 269) added `List.of(…)`, `Set.of(…)`, `Map.of(k1, v1, …)` for up to 10 pairs, and `Map.ofEntries(Map.entry(k, v), …)` for more. They are compact (`List12` for one or two elements, `ListN` otherwise) and **immutable**. They reject `null` everywhere: `List.of("a", null)` throws `NullPointerException`, and so does `List.of("a").contains(null)`. `Set.of("x", "x")` and `Map.of` with a repeated key throw `IllegalArgumentException`: duplicates in a literal are treated as bugs.',
        'Iteration order of `Set.of` and `Map.of` is unspecified and is deliberately **randomised per JVM run** (a salt chosen at startup), so code that accidentally depends on it fails quickly instead of years later. They are value-based: do not synchronise on them or rely on `==`. `List.of` keeps the order you wrote. Use `new ArrayList<>(List.of(…))` when you want a mutable list with initial contents.'],
      c: ['warn', 'List.of rejects null even in contains(null); Set.of/Map.of reject duplicates and have a random order.'], on: ['copy'], o: { mem: { c: ['List.of("a", null) → NullPointerException', 'List.of("a").contains(null) → NullPointerException', 'Set.of("x", "x") → IllegalArgumentException: duplicate element: x'], hl: [1, 2] } }, note: 'Map<String, Integer> limits = Map.ofEntries(Map.entry("free", 10), Map.entry("pro", 1000));', m: ['1', '—', 'immutable'] },
    { tag: 'VERSION', n: 'copyOf', h: '`List.copyOf` and the unmodifiable collectors', v: 'Java 10',
      p: ['Java 10 added `List.copyOf(c)`, `Set.copyOf(c)` and `Map.copyOf(m)`: an immutable copy of any collection, with the same no-null rules as `List.of` (a `null` in the source throws). If the argument is already an immutable collection from these factories, `copyOf` returns **the same instance** without copying, so defensive copies are free when the input is already immutable. `Set.copyOf` silently drops duplicates instead of throwing.',
        'The same release added `Collectors.toUnmodifiableList()`, `toUnmodifiableSet()` and `toUnmodifiableMap(…)` for streams. The older `Collectors.toList()` returns a mutable `ArrayList` in practice, but its contract guarantees nothing about type or mutability, so code that adds to its result relies on an implementation detail. If you need a mutable result, say so: `Collectors.toCollection(ArrayList::new)`.'],
      c: ['tip', 'List.copyOf is the defensive copy to use: it is free when the input is already immutable.'], on: ['copy'], o: { mem: { c: ['List.copyOf(arrayList) → new immutable copy', 'List.copyOf(List.of(1, 2)) → same instance (no copy)', 'Set.copyOf(List.of(1, 1)) → [1] (duplicates dropped)'], hl: [1] } }, note: 'List<T> safe = List.copyOf(input);   stream.collect(Collectors.toCollection(ArrayList::new));   // explicit mutable', m: ['3', '—', 'O(n) or O(1)'] },
    { tag: 'VERSION', n: 'Stream.toList', h: '`Stream.toList()`: the short way, and it allows nulls', v: 'Java 16',
      p: ['Java 16 added `stream.toList()`, which returns an unmodifiable list and is shorter than `collect(Collectors.toList())`. Two differences matter. First, it is unmodifiable, while `Collectors.toList()` in practice gives a mutable `ArrayList`: replacing one with the other in existing code can turn a later `result.add(x)` into an `UnsupportedOperationException`. Second, unlike `List.of` and `toUnmodifiableList()`, it **allows `null` elements**.',
        'So `Stream.of("a", null).toList()` is `[a, null]` and its `contains(null)` returns `true`, while `Stream.of("a", null).collect(Collectors.toUnmodifiableList())` throws `NullPointerException`. In new code, `toList()` is the default for “give me the results”; choose `toCollection(ArrayList::new)` when the caller must modify the result, and `toUnmodifiableList()` when nulls should be rejected.'],
      table: [['Terminal', 'Mutable?', 'Nulls?', 'Since'], ['collect(Collectors.toList())', 'unspecified (ArrayList today)', 'yes', '8'], ['collect(Collectors.toCollection(ArrayList::new))', 'yes, guaranteed', 'yes', '8'], ['collect(Collectors.toUnmodifiableList())', 'no', 'NPE', '10'], ['toList()', 'no', 'yes', '16']],
      c: ['key', 'stream.toList() is unmodifiable but allows nulls; Collectors.toList() promises neither.'], on: ['copy'], o: { mem: { c: ['Stream.of("a", null).toList() → [a, null]', 'toUnmodifiableList() on the same → NullPointerException', 'toList().add(x) → UnsupportedOperationException'], hl: [0] } }, note: 'List<String> names = users.stream().map(User::name).toList();', m: ['2', '—', 'immutable'] },
    { tag: 'PROBLEM', n: 'Shallow', h: 'Immutable collection, mutable contents: shallow immutability',
      p: ['`List<StringBuilder> l = List.of(new StringBuilder("hi"))` cannot gain or lose elements, but `l.get(0).append("!")` changes what it prints. The same applies to records: `record Team(String name, List<String> members) {}` looks immutable, yet `new Team("a", list)` stores the caller’s `ArrayList`, so the caller can still add members afterwards, and `team.members().add(x)` works too.',
        'The fix is a defensive copy in the compact constructor: `record Team(String name, List<String> members) { Team { members = List.copyOf(members); } }`. Now the record owns an immutable list, the accessor returns it safely, and `null` elements are rejected at construction. For deep immutability, the elements themselves must be immutable types (`String`, `Integer`, records of immutable fields, `LocalDate`); mutable elements need copying too.'],
      c: ['warn', 'An immutable collection of mutable objects is not immutable data; copy in constructors and prefer immutable element types.'], bad: ['copy'], o: { mem: { c: ['List.of(new StringBuilder("hi")).get(0).append("!") → [hi!]', 'record Team(List<String> members) stores caller’s list → leaks', 'Team { members = List.copyOf(members); } → owned, frozen'], hl: [2] } }, note: 'record Team(String name, List<String> members) { Team { members = List.copyOf(members); } }', m: ['1', '—', 'shallow'] },
    { tag: 'CONCEPT', n: 'Wrappers', h: 'Synchronized and checked wrappers: older tools with narrow uses',
      p: ['`Collections.synchronizedList(list)` (and `synchronizedMap`, `synchronizedSet`…) wraps every method in `synchronized (mutex)`. Single calls become thread-safe, but compound actions and iteration do not: you must write `synchronized (syncList) { for (T x : syncList) … }` yourself, as the Javadoc demands. Every call contends on one lock, so under load `ConcurrentHashMap` or `CopyOnWriteArrayList` (module M23) scale much better.',
        '`Collections.checkedList(list, String.class)` adds a run-time type check on every insertion, so heap pollution from raw types or unchecked casts fails immediately at the bad `add` with `ClassCastException` instead of much later at a read. It is a debugging aid for legacy code mixing raw and generic types. Other helpers worth knowing: `newSetFromMap(new ConcurrentHashMap<>())` (a concurrent set) and `Collections.list(enumeration)` to adapt legacy APIs.'],
      c: ['tip', 'synchronizedX locks per call only; iteration still needs a manual synchronized block.'], on: ['util'], dim: ['view'], o: { mem: { c: ['synchronizedList: each method synchronized(mutex)', 'synchronized (list) { for (…) … }   // required for iteration', 'checkedList(raw, String.class).add(42) → ClassCastException at add'], hl: [1] } }, note: 'Set<String> seen = Collections.newSetFromMap(new ConcurrentHashMap<>());', m: ['—', '—', '—'] },
    { tag: 'CASE', n: 'Picking one', h: 'Case: every way to make a list, compared',
      p: ['A code review asks why one method returns `Arrays.asList(…)`, another `List.of(…)`, a third `Collections.unmodifiableList(…)` and a fourth `stream.toList()`. They differ in exactly the properties callers trip over: can I add? can I set? does it allow null? does it change when the source changes? The table below is the reference; most teams settle on `List.of`/`List.copyOf`/`toList()` for results and `new ArrayList<>(…)` for working lists.',
        'For APIs: accept the widest type (`Collection<? extends T>` or `List<T>`), copy on the way in when you store it (`List.copyOf`), and return immutable lists. Document “returns an unmodifiable list”. Callers who need to modify then copy into their own `ArrayList`, which makes ownership explicit. Avoid returning `Arrays.asList` from APIs: callers can `set` elements and corrupt your array.'],
      table: [['Expression', 'add/remove', 'set', 'null', 'Reflects source'], ['new ArrayList<>(c)', 'yes', 'yes', 'yes', 'no (copy)'], ['Arrays.asList(arr)', 'UOE', 'yes (writes arr)', 'yes', 'yes (arr)'], ['Collections.unmodifiableList(l)', 'UOE', 'UOE', 'as l', 'yes (view)'], ['List.of(…)', 'UOE', 'UOE', 'NPE', 'no'], ['List.copyOf(c)', 'UOE', 'UOE', 'NPE', 'no'], ['stream.toList()', 'UOE', 'UOE', 'yes', 'no'], ['Collectors.toList()', 'yes today', 'yes today', 'yes', 'no']],
      c: ['key', 'Copy in with List.copyOf, return immutable, and let callers copy into an ArrayList when they need to change it.'], on: ['src', 'view', 'copy', 'util'], note: 'Order(List<Line> lines) { this.lines = List.copyOf(lines); }   List<Line> lines() { return lines; }', m: ['7', '—', '—'] },
    { tag: 'INTERVIEW', n: 'Interview', h: 'Interview: unmodifiable vs immutable, and the factory rules',
      p: ['“What is the difference between `Collections.unmodifiableList` and `List.of`?” The first is a read-only **view** over another list; if that list changes, the view shows it. `List.of` creates an **immutable** list with its own elements; nothing can change it. Both throw `UnsupportedOperationException` on writes. `List.of` also rejects nulls and is shallowly immutable. “`List.copyOf` vs `new ArrayList<>(list)`?” Immutable copy (free if already immutable) vs mutable copy.',
        '“`Collectors.toList()` vs `toList()`?” The collector gives an unspecified, in practice mutable list; `Stream.toList()` (16) is unmodifiable and allows nulls. “Is `Collections.synchronizedList` enough?” For single calls yes; iteration and check-then-act need an external lock. “What does `binarySearch` return for a missing key?” `−(insertion point) − 1`. “Why does `Set.of` print in a different order each run?” Per-JVM randomised iteration order, on purpose.'],
      c: ['key', 'View vs copy; no nulls in List.of; toList() allows nulls; synchronized wrappers need manual locking for iteration.'], on: ['view', 'copy'], note: 'Collections.unmodifiableList(src) ≠ List.copyOf(src)', m: ['—', '—', '—'] },
    { tag: 'RECAP', n: 'Recap', h: 'Recap: the utility class and the immutability ladder',
      p: ['`Collections` provides the algorithms (`sort`, `reverse`, `shuffle`, `rotate`, `max`, `frequency`, `disjoint`, `binarySearch` with its `−(ip) − 1` result), tiny immutable factories (`emptyList`, `singletonList`, `nCopies`), and wrappers (unmodifiable, synchronized, checked). Unmodifiable wrappers are views, not snapshots.',
        'For real immutability use `List.of`/`Set.of`/`Map.of` (9, no nulls, no duplicates, random set order), `copyOf` (10, free when already immutable) and `Stream.toList()` (16, allows nulls), and copy defensively in record constructors because immutability is shallow. That completes Collections I. Module M13 opens `HashMap`: hashing, buckets, resizing and treeification.'],
      table: [['Need', 'Use'], ['Constant list in code', 'List.of(…)'], ['Defensive copy in/out', 'List.copyOf(c)'], ['Stream result', 'stream.toList()'], ['Mutable working list', 'new ArrayList<>(…)'], ['Read-only live window', 'Collections.unmodifiableList(l)'], ['Empty result', 'List.of() / Collections.emptyList()'], ['Insert into sorted list', 'binarySearch → add(-r - 1, x)']],
      c: ['key', 'Know whether you hold a view or a copy, and whether nulls and later changes can get in.'], on: ['src', 'view', 'copy', 'util'], note: 'view sees changes · copy does not · both reject writes', m: ['3', '3', '2'] },
  ],
  code: { title: 'JAVA', name: 'Main.java', src: `import java.util.*;
import java.util.stream.*;

public class Main {
    public static void main(String[] args) {
        List<Integer> nums = new ArrayList<>(List.of(5, 3, 9, 1, 3));
        Collections.sort(nums);
        System.out.println("sorted " + nums + " max " + Collections.max(nums) + " freq(3) " + Collections.frequency(nums, 3));
        System.out.println("binarySearch 9 -> " + Collections.binarySearch(nums, 9) + ", 4 -> " + Collections.binarySearch(nums, 4));
        Collections.reverse(nums);
        Collections.rotate(nums, 1);
        System.out.println("reverse + rotate " + nums);
        System.out.println("nCopies " + Collections.nCopies(3, "ab") + " disjoint " + Collections.disjoint(nums, List.of(7, 8)));

        List<String> source = new ArrayList<>(List.of("a", "b"));
        List<String> view = Collections.unmodifiableList(source);
        List<String> copy = List.copyOf(source);
        source.add("c");
        System.out.println("view " + view + " copy " + copy);
        try {
            view.add("d");
        } catch (UnsupportedOperationException e) {
            System.out.println("view.add -> UnsupportedOperationException");
        }
        System.out.println("copyOf an immutable list returns it: " + (List.copyOf(copy) == copy));

        try {
            List.of("a", null);
        } catch (NullPointerException e) {
            System.out.println("List.of(null) -> NullPointerException");
        }
        try {
            List.of("a").contains(null);
        } catch (NullPointerException e) {
            System.out.println("List.of(...).contains(null) -> NullPointerException");
        }
        List<String> withNull = Stream.of("a", null).toList();          // Java 16: nulls allowed
        System.out.println("Stream.toList " + withNull + " contains(null) " + withNull.contains(null));
        try {
            Set.of("x", "x");
        } catch (IllegalArgumentException e) {
            System.out.println("Set.of duplicate -> " + e.getMessage());
        }

        List<StringBuilder> shallow = List.of(new StringBuilder("hi"));
        shallow.get(0).append("!");
        System.out.println("shallow immutability " + shallow);
    }
}`, out: `sorted [1, 3, 3, 5, 9] max 9 freq(3) 2
binarySearch 9 -> 4, 4 -> -4
reverse + rotate [1, 9, 5, 3, 3]
nCopies [ab, ab, ab] disjoint true
view [a, b, c] copy [a, b]
view.add -> UnsupportedOperationException
copyOf an immutable list returns it: true
List.of(null) -> NullPointerException
List.of(...).contains(null) -> NullPointerException
Stream.toList [a, null] contains(null) true
Set.of duplicate -> duplicate element: x
shallow immutability [hi!]` },
  codes: [
    { title: 'JAVA', name: 'Main.java', src: `import java.util.*;

record Team(String name, List<String> members) {
    Team {
        members = List.copyOf(members);          // defensive copy: the record owns an immutable list
    }
}

public class Main {
    public static void main(String[] args) {
        List<String> people = new ArrayList<>(List.of("ann", "bob"));
        Team t = new Team("core", people);
        people.add("eve");                         // caller changes its own list later
        System.out.println(t.members());
        try {
            t.members().add("mallory");
        } catch (UnsupportedOperationException e) {
            System.out.println("members() is immutable");
        }

        List<Integer> sorted = new ArrayList<>(List.of(10, 20, 40));
        for (int x : List.of(30, 5, 50)) {
            int r = Collections.binarySearch(sorted, x);
            sorted.add(r < 0 ? -r - 1 : r, x);     // insert at the insertion point
        }
        System.out.println(sorted);

        List<Integer> deck = new ArrayList<>(List.of(1, 2, 3, 4, 5));
        Collections.shuffle(deck, new Random(7));  // seeded: same order every run
        List<Integer> again = new ArrayList<>(List.of(1, 2, 3, 4, 5));
        Collections.shuffle(again, new Random(7));
        System.out.println("same shuffle with same seed: " + deck.equals(again));
    }
}`, out: `[ann, bob]
members() is immutable
[5, 10, 20, 30, 40, 50]
same shuffle with same seed: true` },
  ],
  quiz: [
    ['After `view = Collections.unmodifiableList(src); src.add(x);`, does `view` contain x?', ['No', 'Yes: it is a view', 'It throws'], 1, 'Unmodifiable views forward reads to the source.'],
    ['What does `List.of("a").contains(null)` do?', ['Returns false', 'Throws NullPointerException', 'Returns true'], 1, 'The Java 9 immutable collections reject null even in queries.'],
    ['Which allows null elements?', ['List.of', 'Collectors.toUnmodifiableList()', 'Stream.toList()'], 2, 'Java 16 toList() is unmodifiable but null-friendly.'],
  ],
  cheat: ['Collections: sort, reverse, shuffle(list, Random), swap, rotate, fill, max/min, frequency, disjoint, nCopies, addAll.', 'binarySearch needs a sorted list; miss → −(insertion point) − 1; insert at −r − 1.', 'emptyList/singletonList/nCopies: immutable, cheap; singletonList allows null.', 'unmodifiableList = read-only VIEW (sees source changes); List.of/copyOf/toList = immutable COPY.', 'List.of/Set.of/Map.of (9): no nulls (even contains(null)), duplicates → IAE, Set/Map order randomised.', 'List.copyOf (10): returns the same instance if already immutable; toUnmodifiableList (10).', 'Stream.toList() (16): unmodifiable, allows nulls; Collectors.toList(): mutability unspecified.', 'Immutability is shallow: copy in record compact constructors; synchronizedList needs manual sync for iteration.'],
}),
};
