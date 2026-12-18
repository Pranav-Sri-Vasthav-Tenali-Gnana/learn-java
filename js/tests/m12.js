export default {
'collections-hierarchy': [
  ['m', 'Which interface is the root of the `for (T x : c)` loop?', ['Collection', 'Iterator', 'List', 'Iterable'], 3, 'Any Iterable works in a for-each loop; Collection extends Iterable.'],
  ['m', 'Which of these does NOT extend `Collection`?', ['List', 'Set', 'Deque', 'Map'], 3, 'Map is a separate hierarchy; it exposes collection views instead.'],
  ['m', 'Which interface allows duplicates and index access?', ['List', 'Set', 'Queue', 'SortedSet'], 0, 'List is ordered by position and keeps duplicates.'],
  ['m', 'How does `HashSet` decide two elements are duplicates?', ['== identity', 'compareTo returns 0', 'toString is equal', 'hashCode then equals'], 3, 'Hash-based collections find the bucket by hashCode and confirm with equals.'],
  ['m', 'How does `TreeSet` decide two elements are duplicates?', ['equals', 'hashCode', 'compareTo/compare returns 0', 'identity'], 2, 'Sorted collections use the ordering, not equals.'],
  ['m', 'What does `queue.poll()` return on an empty queue?', ['null', 'Throws NoSuchElementException', '0', 'Blocks'], 0, 'The offer/poll/peek family signals failure with null or false.'],
  ['m', 'What does `queue.remove()` (no argument) do on an empty queue?', ['Returns null', 'Returns false', 'Blocks', 'Throws NoSuchElementException'], 3, 'The add/remove/element family throws.'],
  ['m', 'Which class is recommended for both a stack and a FIFO queue?', ['Stack', 'Vector', 'ArrayDeque', 'LinkedList'], 2, 'ArrayDeque is a fast circular array; Stack and Vector are synchronized legacy classes.'],
  ['m', 'What order does `PriorityQueue.poll()` follow?', ['Smallest element first (natural order or comparator)', 'Insertion order', 'Largest first always', 'Random'], 0, 'It is a binary min-heap by the given ordering.'],
  ['m', 'Which `Map` view is a `Set<Map.Entry<K, V>>`?', ['keySet()', 'values()', 'entrySet()', 'entries()'], 2, 'entrySet holds the key-value pairs; values() is a plain Collection.'],
  ['m', 'What happens when you remove a key from `map.keySet()`?', ['Only the view changes', 'UnsupportedOperationException always', 'Nothing', 'The entry is removed from the map'], 3, 'The views are backed by the map.'],
  ['m', 'Which Java version added `SequencedCollection` with `getFirst`/`getLast`/`reversed`?', ['Java 8', 'Java 11', 'Java 17', 'Java 21'], 3, 'JEP 431, Java 21.'],
  ['m', 'Which of these does NOT implement `SequencedCollection`/`SequencedMap`?', ['ArrayList', 'LinkedHashSet', 'HashSet', 'TreeMap'], 2, 'HashSet has no defined encounter order.'],
  ['m', 'What is `Collections` (with an s)?', ['A utility class of static methods', 'The root interface', 'A synonym for Collection', 'An annotation'], 0, 'sort, max, unmodifiableList, emptyList and more.'],
  ['m', 'What does an “optional operation” in the Collection Javadoc mean?', ['It may be missing at compile time', 'It is deprecated', 'It runs asynchronously', 'An implementation may throw UnsupportedOperationException instead'], 3, 'The method exists on the type but the object may refuse it.'],
  ['m', 'What is the average cost of `contains` on an `ArrayList` of n elements?', ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], 2, 'It scans the elements calling equals.'],
  ['m', 'What is the cost of `contains` on a `TreeSet`?', ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], 1, 'A red-black tree search.'],
  ['m', 'Which collection keeps insertion order AND rejects duplicates?', ['HashSet', 'TreeSet', 'LinkedHashSet', 'ArrayList'], 2, 'A hash set with a linked list through its entries.'],
  ['m', 'Which is the best declaration style?', ['ArrayList<String> a = new ArrayList<>();', 'List<String> a = new ArrayList<>();', 'Object a = new ArrayList<String>();', 'var a = new ArrayList();'], 1, 'Declare by interface so the implementation can change in one place.'],
  ['m', 'Which collections are legacy (Java 1.0) synchronized classes?', ['ArrayList and HashMap', 'Vector, Stack and Hashtable', 'ArrayDeque and TreeMap', 'EnumSet and EnumMap'], 1, 'Prefer ArrayList, ArrayDeque, HashMap or the concurrent collections.'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(5, 1, 7));
l.remove(1);
System.out.println(l);`, ['[5, 7]', '[1, 7]', '[5, 1]', '[5, 1, 7]'], 0, 'remove(int) removes by index: index 1 holds the 1, so [5, 7]. To remove the value use remove(Integer.valueOf(1)).'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(5, 1, 7));
l.remove(Integer.valueOf(7));
System.out.println(l);`, ['[5, 1, 7]', '[5, 1]', '[1, 7]', 'IndexOutOfBoundsException'], 1, 'remove(Object) removes the first element equal to 7.'],
  ['o', `Set<String> s = new LinkedHashSet<>(List.of("b", "a", "b", "c"));
System.out.println(s);`, ['[b, a, b, c]', '[a, b, c]', '[b, a, c]', '[c, a, b]'], 2, 'Duplicates dropped, insertion order of first occurrences kept.'],
  ['o', `Set<String> s = new TreeSet<>(List.of("b", "a", "b", "c"));
System.out.println(s + " " + s.add("a"));`, ['[a, b, c] false', '[b, a, c] false', '[a, b, c] true', '[a, a, b, c] true'], 0, 'TreeSet sorts and rejects duplicates; add returns false.'],
  ['o', `Deque<Integer> d = new ArrayDeque<>();
d.push(1); d.push(2); d.push(3);
System.out.println(d.pop() + " " + d);`, ['1 [2, 3]', '3 [2, 1]', '3 [1, 2]', '1 [3, 2]'], 1, 'push and pop work at the head: last in, first out.'],
  ['o', `Queue<Integer> q = new ArrayDeque<>();
q.offer(1); q.offer(2); q.offer(3);
System.out.println(q.poll() + " " + q.peek() + " " + q.size());`, ['1 2 2', '3 2 2', '1 1 3', '1 2 3'], 0, 'FIFO: poll takes 1, peek looks at 2 without removing, size 2.'],
  ['o', `PriorityQueue<Integer> pq = new PriorityQueue<>(List.of(5, 1, 4, 2));
System.out.println(pq.poll() + " " + pq.poll());`, ['5 1', '1 2', '1 4', '2 1'], 1, 'poll always removes the smallest remaining element.'],
  ['o', `Map<String, Integer> m = new TreeMap<>();
for (String w : List.of("x", "y", "x", "x")) m.merge(w, 1, Integer::sum);
System.out.println(m);`, ['{x=3, y=1}', '{x=1, y=1}', '{y=1, x=3}', '{x=4}'], 0, 'merge inserts 1 or adds 1 to the existing count; TreeMap sorts keys.'],
  ['o', `Map<String, Integer> m = new TreeMap<>(Map.of("a", 1, "b", 2, "c", 3));
m.keySet().remove("b");
System.out.println(m);`, ['{a=1, b=2, c=3}', '{a=1, c=3}', 'UnsupportedOperationException', '{a=1}'], 1, 'keySet is a live view; removing from it removes the entry.'],
  ['o', `List<String> l = new ArrayList<>(List.of("a", "b", "c"));
List<String> r = l.reversed();
r.set(0, "Z");
System.out.println(l + " " + l.getFirst());`, ['[a, b, c] a', '[Z, b, c] Z', '[a, b, Z] a', '[c, b, Z] c'], 2, 'reversed() is a view: index 0 of the view is the last element of the original.'],
  ['o', `List<Integer> l = List.of(1, 2);
try {
    l.add(3);
    System.out.println(l);
} catch (UnsupportedOperationException e) {
    System.out.println("UOE");
}`, ['[1, 2, 3]', 'UOE', '[1, 2]', 'false'], 1, 'List.of returns an unmodifiable list.'],
  ['o', `List<Integer> a = new ArrayList<>(List.of(1, 2));
List<Integer> b = new LinkedList<>(List.of(1, 2));
Set<Integer> c = new HashSet<>(List.of(2, 1));
System.out.println(a.equals(b) + " " + c.equals(Set.of(1, 2)));`, ['false false', 'true false', 'false true', 'true true'], 3, 'List equality = same elements in the same order, any class; Set equality ignores order.'],
  ['t', 'Draw the Java Collections Framework hierarchy and explain where Map fits.', 'Iterable is the root (it provides iterator() and for-each). Collection extends it with size, add, remove, contains and bulk operations. List (ordered, indexed, duplicates), Set (unique) and Queue (elements awaiting processing) extend Collection; Deque extends Queue for both ends, SortedSet/NavigableSet extend Set, and since Java 21 SequencedCollection sits under List, Deque and the ordered sets.\nMap is a separate root because its unit is a key-value pair: add(E) and contains would not fit. It offers three live views that are collections: keySet() (Set), values() (Collection) and entrySet() (Set of Map.Entry). SortedMap/NavigableMap and SequencedMap refine it. Main classes: ArrayList, LinkedList, HashSet, LinkedHashSet, TreeSet, ArrayDeque, PriorityQueue, HashMap, LinkedHashMap, TreeMap.'],
  ['t', 'What is the difference between Collection and Collections?', 'Collection is the root interface for groups of elements: List, Set and Queue extend it, and it declares add, remove, contains, size, iterator, stream and the bulk operations.\nCollections is a final utility class with only static methods that operate on or return collections: sort, reverse, shuffle, max, min, frequency, binarySearch, unmodifiableList, synchronizedMap, emptyList, singletonList, nCopies. It follows the same naming pattern as Arrays (helpers for arrays) and Objects (helpers for any object).'],
  ['t', 'How would you choose between List, Set, Queue and Map for a requirement?', 'Ask about behaviour first. If you look things up by key, use a Map. If elements must be unique, use a Set. If elements are processed in a particular order (FIFO, LIFO, by priority), use a Queue or Deque. Otherwise you need a sequence, which is a List.\nThen pick the implementation by cost and ordering: HashMap/HashSet for O(1) average lookup with no order, LinkedHashMap/LinkedHashSet to keep insertion order, TreeMap/TreeSet for sorted keys and range queries, ArrayDeque for stacks and queues, PriorityQueue for smallest-first, ArrayList for lists. Finally consider threads (ConcurrentHashMap, CopyOnWriteArrayList, BlockingQueue) and immutability (List.copyOf).'],
  ['t', 'Why does Map not extend Collection?', 'A Collection is a group of single elements, and its central methods (add(E), contains(Object), iterator over E) assume that. A map is a set of key-value associations: there is no natural add(E), and contains would be ambiguous between keys and values. Forcing Map under Collection would have made one of those designs awkward.\nInstead Map exposes collection views: keySet() is a Set of keys, values() a Collection of values and entrySet() a Set of Map.Entry pairs. They are backed by the map, so iterating or removing through them works on the map itself, which gives most of the benefits of being a Collection without the confusion.'],
  ['t', 'Explain the two method families of Queue.', 'Queue declares each operation twice. add(e), remove() and element() throw an exception when the operation cannot be performed: IllegalStateException when a bounded queue is full, NoSuchElementException when it is empty. offer(e), poll() and peek() report the same situations with a return value: false from offer, null from poll and peek.\nThe second family is the one you normally use, because emptiness is an expected state in queue processing: while ((t = q.poll()) != null) handle(t). The null-as-empty convention is also why ArrayDeque and PriorityQueue reject null elements: a null element would be indistinguishable from an empty queue.'],
  ['t', 'What are sequenced collections in Java 21?', 'JEP 431 added SequencedCollection, SequencedSet and SequencedMap for collections with a defined encounter order. They provide uniform methods: getFirst, getLast, addFirst, addLast, removeFirst, removeLast and reversed() for collections; firstEntry, lastEntry, pollFirstEntry, putFirst, putLast, sequencedKeySet and reversed() for maps.\nList, Deque, LinkedHashSet, SortedSet, LinkedHashMap and SortedMap were retrofitted. Before, getting the last element needed list.get(size - 1), deque.peekLast(), sortedSet.last() or a full iteration of a LinkedHashSet. reversed() returns a live view, not a copy. HashSet and HashMap are not sequenced because they have no order, and sorted or unmodifiable collections throw UnsupportedOperationException from addFirst/addLast.'],
  ['t', 'What is an optional operation and why does the framework have them?', 'Several Collection and Map methods (add, remove, set, clear, put…) are documented as optional: an implementation that does not support them throws UnsupportedOperationException. List.of, Arrays.asList (add/remove), Collections.unmodifiableList and the views of some maps are examples.\nThe designers chose this over separate ReadOnlyList and MutableList interfaces to keep the number of interfaces small and let one List type flow everywhere. The cost is that the compiler cannot tell you a list is read-only: the failure arrives at run time. Defensive code therefore documents whether returned collections are modifiable, and returns unmodifiable copies to protect internal state.'],
  ['t', 'Why must elements of a HashSet (and keys of a HashMap) not be mutated?', 'A hash collection stores each element in a bucket chosen from its hashCode at insertion time. If you later change a field used by hashCode, the element stays in the old bucket while lookups compute the new hash and search a different bucket. contains returns false, remove fails, and yet iteration still shows the element, and you can even add an equal copy.\nThe same applies to sorted collections and compareTo: changing the sort key breaks the tree’s invariants. Use immutable elements and keys (String, Integer, records with immutable fields), or remove the element, mutate it, and re-insert it.'],
  ['t', 'Give the time complexity of get, add, remove and contains for ArrayList, LinkedList, HashSet and TreeSet.', 'ArrayList: get(i) O(1), add at end O(1) amortised, add/remove at index O(n) because of shifting, contains O(n). LinkedList: get(i) O(n) (walks from the nearer end), add/remove at the ends O(1), add/remove at a held iterator position O(1) but finding it O(n), contains O(n).\nHashSet (and HashMap): add, remove and contains O(1) on average, degrading to O(log n) per bucket in Java 8+ when a bucket is treeified, no index. TreeSet (and TreeMap): add, remove, contains O(log n), with sorted iteration and range views. ArrayDeque: O(1) at both ends.'],
  ['t', 'Why should you program to the interface (List rather than ArrayList)?', 'Declaring variables, fields, parameters and return types as interfaces (List, Set, Map, Collection, Iterable) means the rest of the code depends only on behaviour. Switching to another implementation, say LinkedList, CopyOnWriteArrayList or an unmodifiable list, changes one new expression, and methods accept any implementation the caller already has.\nUse the narrowest type that works: Iterable or Collection for a method that only loops, List when you need indexes. The exception is when you depend on a specific guarantee, such as needing a NavigableMap for floorKey, in which case declare that interface. Return empty collections instead of null so callers can always iterate.'],
  ['c', 'Word statistics', 'Write `class WordStats` with `static java.util.Set<String> unique(java.util.List<String> words)` returning the distinct words in first-seen order, `static java.util.Map<String, Integer> counts(java.util.List<String> words)` returning counts with keys sorted alphabetically, and `static String mostFrequent(java.util.List<String> words)` (ties → alphabetically first; empty list → null).', `class WordStats {
    static java.util.Set<String> unique(java.util.List<String> words) { return new java.util.HashSet<>(); }
    static java.util.Map<String, Integer> counts(java.util.List<String> words) { return new java.util.HashMap<>(); }
    static String mostFrequent(java.util.List<String> words) { return null; }
}`, `List<String> w = List.of("to", "be", "or", "not", "to", "be", "to");
checkEq(List.of("to", "be", "or", "not"), new ArrayList<>(WordStats.unique(w)), "unique keeps first-seen order");
checkEq("{be=2, not=1, or=1, to=3}", WordStats.counts(w).toString(), "sorted counts");
checkEq("to", WordStats.mostFrequent(w), "most frequent");
checkEq("a", WordStats.mostFrequent(List.of("b", "a", "b", "a")), "tie goes to alphabetical first");
checkEq(null, WordStats.mostFrequent(List.of()), "empty");`, `import java.util.*;

class WordStats {
    static Set<String> unique(List<String> words) { return new LinkedHashSet<>(words); }
    static Map<String, Integer> counts(List<String> words) {
        Map<String, Integer> m = new TreeMap<>();
        for (String w : words) m.merge(w, 1, Integer::sum);
        return m;
    }
    static String mostFrequent(List<String> words) {
        String best = null;
        int bestCount = 0;
        for (Map.Entry<String, Integer> e : counts(words).entrySet()) {
            if (e.getValue() > bestCount) { best = e.getKey(); bestCount = e.getValue(); }
        }
        return best;
    }
}`],
  ['c', 'Balanced brackets with a Deque', 'Write `class Brackets` with `static boolean balanced(String s)` that returns true when every `(`, `[` and `{` is closed by the matching bracket in the right order (other characters are ignored). Use an `ArrayDeque` as the stack.', `class Brackets {
    static boolean balanced(String s) {
        int open = 0;
        for (char ch : s.toCharArray()) {
            if (ch == '(' || ch == '[' || ch == '{') open++;
            if (ch == ')' || ch == ']' || ch == '}') open--;
        }
        return open == 0;
    }
}`, `check(Brackets.balanced("a(b[c]{d})e"), "nested");
check(Brackets.balanced(""), "empty");
check(!Brackets.balanced("(]"), "wrong pair");
check(!Brackets.balanced("([)]"), "wrong order");
check(!Brackets.balanced("(("), "unclosed");
check(!Brackets.balanced("())"), "extra close");`, `class Brackets {
    static boolean balanced(String s) {
        java.util.Deque<Character> stack = new java.util.ArrayDeque<>();
        for (char ch : s.toCharArray()) {
            switch (ch) {
                case '(' -> stack.push(')');
                case '[' -> stack.push(']');
                case '{' -> stack.push('}');
                case ')', ']', '}' -> {
                    if (stack.isEmpty() || stack.pop() != ch) return false;
                }
                default -> { }
            }
        }
        return stack.isEmpty();
    }
}`],
  ['c', 'Top-k with a PriorityQueue', 'Write `class TopK` with `static java.util.List<Integer> largest(java.util.List<Integer> xs, int k)` returning the k largest values in descending order (fewer if the list is shorter). Keep a min-heap `PriorityQueue` of at most k elements.', `class TopK {
    static java.util.List<Integer> largest(java.util.List<Integer> xs, int k) {
        return new java.util.ArrayList<>(xs.subList(0, Math.min(k, xs.size())));
    }
}`, `checkEq(List.of(9, 7, 5), TopK.largest(List.of(5, 1, 9, 3, 7, 2), 3), "top 3");
checkEq(List.of(2, 1), TopK.largest(List.of(1, 2), 5), "shorter list");
checkEq(List.of(4, 4), TopK.largest(List.of(4, 1, 4), 2), "duplicates");
checkEq(List.of(), TopK.largest(List.of(3), 0), "k = 0");`, `import java.util.*;

class TopK {
    static List<Integer> largest(List<Integer> xs, int k) {
        if (k <= 0) return new ArrayList<>();
        PriorityQueue<Integer> heap = new PriorityQueue<>();
        for (int x : xs) {
            heap.offer(x);
            if (heap.size() > k) heap.poll();
        }
        List<Integer> out = new ArrayList<>(heap);
        out.sort(Comparator.reverseOrder());
        return out;
    }
}`],
],
'arraylist-internals': [
  ['m', 'What backs a `java.util.ArrayList`?', ['A linked list of nodes', 'A hash table', 'An E[] generic array', 'An Object[] array plus a size counter'], 3, 'elementData is Object[] because erasure prevents creating E[].'],
  ['m', 'What is the default capacity once the first element is added to `new ArrayList<>()`?', ['8', '16', '1', '10'], 3, 'DEFAULT_CAPACITY = 10, allocated lazily on the first add.'],
  ['m', 'Since Java 8, when is the 10-slot array of `new ArrayList<>()` allocated?', ['On the first add', 'In the constructor', 'When size() is called', 'Never'], 0, 'Until then elementData points at a shared empty array.'],
  ['m', 'What is the growth formula in modern JDKs?', ['old * 2', 'old + 10', 'old + (old >> 1)', 'old * old'], 2, 'About 1.5× the old capacity.'],
  ['m', 'Starting from the default capacity, which sequence is correct?', ['10, 20, 40, 80', '10, 16, 24, 36', '10, 11, 12, 13', '10, 15, 22, 33'], 3, '10 + 5 = 15, 15 + 7 = 22, 22 + 11 = 33.'],
  ['m', 'Which method copies the old array into the new one during growth?', ['Arrays.copyOf', 'clone()', 'Collections.copy', 'a manual for loop over elements'], 0, 'elementData = Arrays.copyOf(elementData, newCapacity).'],
  ['m', 'Why is appending amortised O(1) even though growth copies everything?', ['The JIT removes the copies', 'Copies happen on another thread', 'The array never grows', 'Geometric growth makes the total copying O(n) for n adds'], 3, 'The copies form a geometric series bounded by about 3n.'],
  ['m', 'What does `get(i)` check `i` against?', ['size', 'The capacity', 'modCount', 'Integer.MAX_VALUE'], 0, 'Objects.checkIndex(index, size): slots beyond size are not elements.'],
  ['m', 'What is the cost of `remove(0)` on an ArrayList of n elements?', ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], 2, 'Every later reference shifts one slot left.'],
  ['m', 'Why does `remove` set the freed last slot to null?', ['To mark the end of the list', 'Because arrays require it', 'To reset modCount', 'So the removed object is not kept reachable (memory leak)'], 3, 'An obsolete reference would keep the object alive.'],
  ['m', 'Which operation does NOT increment `modCount`?', ['add', 'clear', 'set', 'removeIf'], 2, 'set replaces an element without changing the structure.'],
  ['m', 'What is `modCount` used for?', ['Fail-fast detection by iterators and sub-lists', 'Thread safety', 'Counting reads', 'Choosing the growth factor'], 0, 'Iterators compare it with the value they recorded.'],
  ['m', 'Which marker interface tells algorithms that index access is cheap?', ['Cloneable', 'Serializable', 'RandomAccess', 'Indexed'], 2, 'ArrayList implements RandomAccess; LinkedList does not.'],
  ['m', 'What does `trimToSize()` do?', ['Removes null elements', 'Clears the list', 'Shrinks the array length to the current size', 'Sorts the list'], 2, 'Useful after a bulk load on a long-lived list.'],
  ['m', 'After `list.clear()` on a list that held a million elements, what happens to its capacity?', ['It returns to 10', 'It becomes 0', 'It halves', 'It stays at the old capacity'], 3, 'clear nulls the slots but keeps the array.'],
  ['m', 'Why is `elementData` declared `transient`?', ['So serialisation writes only the live elements, not the slack slots', 'For thread safety', 'To make it faster', 'Because it is final'], 0, 'writeObject writes size and the elements; readObject allocates an exact array.'],
  ['m', 'What does `Arrays.asList(arr).add(x)` do?', ['Adds x', 'Returns false', 'Throws UnsupportedOperationException', 'Grows arr'], 2, 'Arrays.asList is a fixed-size view over the array.'],
  ['m', 'What is the most efficient way to remove indexes 10 to 19 from an ArrayList?', ['Call remove(10) ten times', 'Copy into a new list manually', 'list.removeAll(10, 20)', 'list.subList(10, 20).clear()'], 3, 'One shift of the tail instead of ten.'],
  ['m', 'How does `Vector` differ from `ArrayList`?', ['Vector synchronizes every method and doubles its capacity by default', 'Vector is faster', 'Vector cannot hold null', 'Vector is immutable'], 0, 'It is a Java 1.0 legacy class.'],
  ['m', 'Is `ArrayList` safe for concurrent `add` calls from two threads?', ['Yes', 'Only with a capacity hint', 'No: updates can be lost or the array can overflow during growth', 'Only on Java 21+'], 2, 'Use Collections.synchronizedList or CopyOnWriteArrayList.'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(1, 2, 2, 3));
for (int i = 0; i < l.size(); i++) if (l.get(i) == 2) l.remove(i);
System.out.println(l);`, ['[1, 3]', '[1, 2, 3]', '[1, 2, 2, 3]', 'ConcurrentModificationException'], 1, 'After removing index 1, the second 2 shifts into index 1 and i++ skips it.'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(1, 2, 2, 3));
for (int i = l.size() - 1; i >= 0; i--) if (l.get(i) == 2) l.remove(i);
System.out.println(l);`, ['[1, 2, 3]', '[1, 3]', '[3]', '[1, 2, 2, 3]'], 1, 'Counting down never skips: shifting only affects indexes already visited.'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(1, 2, 3, 4, 5, 6));
l.removeIf(x -> x % 2 == 0);
System.out.println(l);`, ['[2, 4, 6]', '[1, 3, 5]', '[1, 2, 3, 4, 5, 6]', '[]'], 1, 'removeIf keeps the elements for which the predicate is false.'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(0, 1, 2, 3, 4, 5));
l.subList(1, 4).clear();
System.out.println(l);`, ['[0, 4, 5]', '[1, 2, 3]', '[0, 5]', '[0, 1, 2, 3, 4, 5]'], 0, 'subList(1, 4) covers indexes 1, 2, 3; clearing it removes them from the parent.'],
  ['o', `List<Integer> big = new ArrayList<>(List.of(1, 2, 3, 4));
List<Integer> w = big.subList(0, 2);
w.set(1, 20);
System.out.println(big);`, ['[1, 2, 3, 4]', '[1, 20, 3, 4]', '[20, 2, 3, 4]', '[1, 20]'], 1, 'A sub-list writes through to the backing list.'],
  ['o', `List<Integer> big = new ArrayList<>(List.of(1, 2, 3, 4));
List<Integer> w = big.subList(0, 2);
big.add(5);
try {
    System.out.println(w);
} catch (ConcurrentModificationException e) {
    System.out.println("CME");
}`, ['[1, 2]', '[1, 2, 5]', 'CME', '[]'], 2, 'A structural change to the parent invalidates the sub-list.'],
  ['o', `List<String> l = new ArrayList<>(List.of("a", "b", "c"));
try {
    System.out.println(l.get(3));
} catch (IndexOutOfBoundsException e) {
    System.out.println(e.getMessage());
}`, ['null', 'Index 3 out of bounds for length 3', 'Index 3 out of bounds for length 10', 'c'], 1, 'get checks against size (3), not the capacity.'],
  ['o', `String[] arr = {"x", "y"};
List<String> view = Arrays.asList(arr);
view.set(0, "Q");
System.out.println(arr[0] + " " + view);`, ['x [Q, y]', 'Q [Q, y]', 'x [x, y]', 'UnsupportedOperationException'], 1, 'Arrays.asList writes through to the array; set is allowed.'],
  ['o', `String[] arr = {"x", "y"};
List<String> view = Arrays.asList(arr);
try {
    view.add("z");
} catch (UnsupportedOperationException e) {
    System.out.print("UOE ");
}
List<String> copy = new ArrayList<>(view);
copy.add("z");
System.out.println(copy);`, ['[x, y, z]', 'UOE [x, y, z]', 'UOE [x, y]', '[x, y]'], 1, 'The view is fixed-size; a copy into a real ArrayList can grow.'],
  ['o', `int cap = 10;
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 4; i++) {
    sb.append(cap).append(' ');
    cap = cap + (cap >> 1);
}
System.out.println(sb.toString().trim());`, ['10 20 40 80', '10 15 22 33', '10 15 23 34', '10 16 24 36'], 1, 'The ArrayList growth rule: 15, 22 (15 + 7), 33 (22 + 11).'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(5, 6, 7));
l.add(1, 9);
l.remove(Integer.valueOf(7));
System.out.println(l);`, ['[5, 9, 6]', '[9, 5, 6]', '[5, 6, 9]', '[5, 9, 6, 7]'], 0, 'add(1, 9) inserts at index 1; remove(Object) removes the value 7.'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(3, 1, 2));
List<Integer> copy = new ArrayList<>(l);
l.clear();
System.out.println(l.size() + " " + copy);`, ['0 []', '0 [3, 1, 2]', '3 [3, 1, 2]', '0 [1, 2, 3]'], 1, 'The copy constructor copies the elements into a new array.'],
  ['t', 'Explain how ArrayList grows when it runs out of space.', 'An ArrayList stores references in an Object[] elementData and counts used slots in size. When add finds size == elementData.length, it calls grow: the new length is old + (old >> 1), about 1.5 times bigger (computed by ArraysSupport.newLength, capped near Integer.MAX_VALUE - 8), and Arrays.copyOf allocates the new array and copies all references.\nnew ArrayList<>() starts with a shared empty array and allocates 10 slots on the first add (lazily since Java 8), so capacities go 10, 15, 22, 33, 49, 73. Because growth is geometric, the total copying for n adds is bounded by about 3n, which makes append amortised O(1). If the final size is known, new ArrayList<>(n) or ensureCapacity(n) avoids the copies.'],
  ['t', 'What is the difference between size and capacity?', 'size is the number of elements in the list, returned by size() and used for bounds checks: get(size) throws IndexOutOfBoundsException. Capacity is the length of the backing array, the number of slots available before the next growth. Slots from size to capacity - 1 hold null and are not part of the list.\nCapacity is not visible through the List API. You influence it with the constructor (new ArrayList<>(n)), ensureCapacity to grow once ahead of a bulk insert, and trimToSize to shrink the array to size after a bulk load. clear() resets size to 0 but keeps the capacity, so a list that once held a million elements still holds a big array.'],
  ['t', 'Why is add at the end O(1) amortised but add(0, x) O(n)?', 'Appending writes into the next free slot, which is O(1); occasionally the array is full and must be copied, which is O(n), but with 1.5× growth those copies are rare enough that n appends cost O(n) in total, so O(1) each on average.\nInserting at index 0 must first open a gap: System.arraycopy moves all size references one slot to the right. That shift happens on every such call, not occasionally, so each insert at the front is O(n), and n of them are O(n²). Removal is symmetric: remove(size - 1) is O(1), remove(0) is O(n). For frequent front operations use ArrayDeque.'],
  ['t', 'What is modCount and why does ArrayList have it?', 'modCount is a protected transient int inherited from AbstractList. ArrayList increments it on every structural modification (add, remove, clear, addAll, removeIf, and also sort and replaceAll), but not on set, which only replaces an element in place.\nThe list itself does not use the value. Iterators and sub-lists record modCount when they are created and compare it on each operation; a mismatch means the list was changed behind their back, and they throw ConcurrentModificationException immediately rather than silently skipping or repeating elements. It is a best-effort bug detector for single-threaded misuse, not a concurrency control: the field is not volatile or synchronized.'],
  ['t', 'How do you remove elements from an ArrayList while iterating?', 'Calling list.remove inside a for-each loop throws ConcurrentModificationException on the next iteration, and removing by index while counting up skips the element that shifts into the removed position. Counting down by index is correct but each removal still shifts the tail, giving O(n²) for many removals.\nThe right tools are list.removeIf(predicate) (Java 8), which ArrayList implements as a single linear pass that marks doomed elements and compacts the survivors, or an explicit Iterator with it.remove(), which keeps the iterator consistent. Alternatively build a new filtered list, for example with a stream. To delete a contiguous range, use list.subList(from, to).clear().'],
  ['t', 'What are the pitfalls of subList?', 'subList(from, to) returns a view backed by the parent list, not a copy. Reads and writes go through to the parent, and clearing or sorting the view changes that range of the parent, which is useful for range removal. The view records the parent’s modCount when created.\nIf the parent is structurally modified directly (not through the view), the next operation on the view throws ConcurrentModificationException. The view also keeps the entire parent reachable, so returning a small sub-list of a huge list from a method can pin a lot of memory. When you need an independent piece, copy it: new ArrayList<>(list.subList(a, b)) or List.copyOf.'],
  ['t', 'Compare Arrays.asList, List.of and new ArrayList.', 'new ArrayList<>(…) is a full, growable, modifiable list that accepts null. Arrays.asList(array) returns a private Arrays$ArrayList that is a fixed-size view over the array: set writes through to the array, add and remove throw UnsupportedOperationException, and passing an int[] gives a List<int[]> with one element.\nList.of (Java 9) returns an unmodifiable, exact-size list that rejects null elements (NullPointerException) and throws UnsupportedOperationException for any mutation, including set. To get a mutable list from either, copy it into a new ArrayList. Collections.unmodifiableList is different again: a read-only view of a list that can still change underneath.'],
  ['t', 'Is ArrayList thread-safe? What would you use instead?', 'No. Its fields are plain, so two threads adding at once can both write the same slot (losing an element), both see room and overflow the array during growth (ArrayIndexOutOfBoundsException), or leave size inconsistent. Iterating while another thread modifies throws ConcurrentModificationException, at best.\nFor occasional sharing, Collections.synchronizedList wraps every method in a lock, but iteration still needs a manual synchronized block on the list. For read-mostly lists, CopyOnWriteArrayList copies the array on each write so readers never lock and iterators see a snapshot. For producer-consumer handoff use a BlockingQueue, and often the best answer is to confine the list to one thread.'],
  ['t', 'Why does ArrayList store Object[] instead of E[]?', 'Generics are erased: at run time there is no E, so new E[10] is illegal. The class therefore stores Object references and casts in elementData(int i) with an unchecked cast. The cast is safe because the public API only ever lets E values in, which the compiler checks at the call sites.\nThis is also why toArray() returns Object[], and why typed arrays need toArray(new String[0]) or toArray(String[]::new) (Java 11), where the caller supplies the runtime component type. Each slot holds a reference (4 bytes with compressed oops), so a List<Integer> also pays for separate Integer objects, unlike an int[].'],
  ['t', 'When would you choose a plain array over an ArrayList?', 'Arrays are fixed-size, can hold primitives directly (int[] stores 4 bytes per value with no boxing), and have slightly less overhead per access. They are the right choice for fixed-size buffers, matrices, hot numeric loops and APIs such as varargs or main(String[]). They are covariant (String[] is an Object[]), which is checked at run time with ArrayStoreException.\nArrayList grows automatically, offers the whole List API (contains, indexOf, removeIf, sort, subList, streams), works with generics (invariant, compile-time checked) and with the rest of the Collections Framework. Its cost is boxing for primitives and up to about a third of slack capacity. Default to ArrayList for objects; use arrays for primitives at scale and fixed sizes.'],
  ['c', 'A growable int list', 'Write `class IntList` backed by an `int[]` with a default capacity of 10 and 1.5× growth: `void add(int x)`, `int get(int i)` (throw `IndexOutOfBoundsException` for i outside 0..size-1), `int removeAt(int i)` (shift left, return the removed value), `int size()` and `int capacity()`.', `class IntList {
    private int[] data = new int[10];
    private int size;
    void add(int x) { data[size++] = x; }
    int get(int i) { return data[i]; }
    int removeAt(int i) { size--; return data[i]; }
    int size() { return size; }
    int capacity() { return data.length; }
}`, `IntList l = new IntList();
checkEq(10, l.capacity(), "default capacity");
for (int i = 0; i < 11; i++) l.add(i * 10);
checkEq(11, l.size(), "size");
checkEq(15, l.capacity(), "grew to 15");
for (int i = 0; i < 12; i++) l.add(1);
checkEq(33, l.capacity(), "15 -> 22 -> 33");
checkEq(0, l.removeAt(0), "removeAt returns value");
checkEq(10, l.get(0), "shifted left");
checkEq(22, l.size(), "size after remove");
boolean threw = false;
try { l.get(22); } catch (IndexOutOfBoundsException e) { threw = true; }
check(threw, "get(size) throws");`, `class IntList {
    private int[] data = new int[10];
    private int size;
    void add(int x) {
        if (size == data.length) data = java.util.Arrays.copyOf(data, data.length + (data.length >> 1));
        data[size++] = x;
    }
    int get(int i) {
        java.util.Objects.checkIndex(i, size);
        return data[i];
    }
    int removeAt(int i) {
        int old = get(i);
        System.arraycopy(data, i + 1, data, i, size - i - 1);
        size--;
        return old;
    }
    int size() { return size; }
    int capacity() { return data.length; }
}`],
  ['c', 'Remove all occurrences in place', 'Write `class Purge` with `static int removeAll(java.util.List<Integer> list, int value)` that removes every element equal to `value` from the list in place and returns how many were removed. It must not skip adjacent duplicates.', `class Purge {
    static int removeAll(java.util.List<Integer> list, int value) {
        int n = 0;
        for (int i = 0; i < list.size(); i++) {
            if (list.get(i) == value) { list.remove(i); n++; }
        }
        return n;
    }
}`, `List<Integer> a = new ArrayList<>(List.of(2, 2, 1, 2, 3, 2, 2));
checkEq(5, Purge.removeAll(a, 2), "count");
checkEq(List.of(1, 3), a, "remaining");
List<Integer> b = new ArrayList<>(List.of(1, 3));
checkEq(0, Purge.removeAll(b, 9), "none");
checkEq(List.of(1, 3), b, "unchanged");`, `class Purge {
    static int removeAll(java.util.List<Integer> list, int value) {
        int before = list.size();
        list.removeIf(x -> x == value);
        return before - list.size();
    }
}`],
  ['c', 'Chunk a list', 'Write `class Chunks` with `static <T> java.util.List<java.util.List<T>> of(java.util.List<T> list, int size)` that splits the list into consecutive chunks of `size` (the last may be shorter). Each chunk must be an independent copy: later changes to the source must not affect the chunks.', `class Chunks {
    static <T> java.util.List<java.util.List<T>> of(java.util.List<T> list, int size) {
        java.util.List<java.util.List<T>> out = new java.util.ArrayList<>();
        for (int i = 0; i < list.size(); i += size) out.add(list.subList(i, Math.min(i + size, list.size())));
        return out;
    }
}`, `List<Integer> src = new ArrayList<>(List.of(1, 2, 3, 4, 5));
List<List<Integer>> c = Chunks.of(src, 2);
checkEq(List.of(List.of(1, 2), List.of(3, 4), List.of(5)), c, "chunks");
src.set(0, 99);
src.add(6);
checkEq(List.of(1, 2), c.get(0), "independent of the source");
checkEq(List.of(), Chunks.of(new ArrayList<Integer>(), 3), "empty");`, `class Chunks {
    static <T> java.util.List<java.util.List<T>> of(java.util.List<T> list, int size) {
        java.util.List<java.util.List<T>> out = new java.util.ArrayList<>();
        for (int i = 0; i < list.size(); i += size) {
            out.add(new java.util.ArrayList<>(list.subList(i, Math.min(i + size, list.size()))));
        }
        return out;
    }
}`],
],
'linkedlist-vector-stack': [
  ['m', 'What data structure backs `java.util.LinkedList`?', ['A singly linked list', 'A circular array', 'A skip list', 'A doubly linked list of Node objects'], 3, 'Each Node has item, prev and next.'],
  ['m', 'Which interfaces does `LinkedList` implement?', ['List only', 'Deque only', 'List and Deque', 'List and RandomAccess'], 2, 'It is both a list and a double-ended queue.'],
  ['m', 'How does `LinkedList.get(i)` find the node?', ['Direct index into an array', 'Binary search', 'A hash lookup', 'Walks from first or last, whichever is nearer'], 3, 'node(index) walks from the nearer end: up to n/2 hops.'],
  ['m', 'What is the cost of `addFirst` on a `LinkedList`?', ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], 0, 'Link a new node before first and move first.'],
  ['m', 'Why is `for (int i = 0; i < ll.size(); i++) ll.get(i)` slow on a LinkedList?', ['size() is O(n)', 'It boxes the index', 'It allocates nodes', 'Each get(i) walks the chain, making the loop O(n²)'], 3, 'Use for-each or an iterator instead: O(n) total.'],
  ['m', 'Which interface does `LinkedList` NOT implement, signalling slow index access?', ['Deque', 'Cloneable', 'RandomAccess', 'Serializable'], 2, 'Algorithms check RandomAccess before looping by index.'],
  ['m', 'About how many bytes does a `LinkedList` node take with compressed references?', ['4', '8', '24', '64'], 2, '12-byte header + three 4-byte references.'],
  ['m', 'Why are scans of a LinkedList slower than scans of an ArrayList with the same elements?', ['Synchronization', 'LinkedList boxes elements twice', 'Nodes are scattered, so each hop risks a cache miss', 'The iterator is recursive'], 2, 'Arrays are contiguous and prefetched; nodes require pointer chasing.'],
  ['m', 'Where does `LinkedList` genuinely beat `ArrayList`?', ['Random get(i)', 'Sorting', 'Memory use', 'Many inserts/removes at a ListIterator’s cursor during one pass'], 3, 'At the cursor, linking or unlinking is O(1).'],
  ['m', 'Which statement about `Vector` is true?', ['It is unsynchronized', 'It cannot be iterated with an Iterator', 'Every public method is synchronized and it doubles its capacity by default', 'It was added in Java 5'], 2, 'Java 1.0, retrofitted to List in 1.2.'],
  ['m', 'What is `Enumeration`?', ['An enum type', 'A stream', 'A sorted set', 'The pre-Iterator interface with hasMoreElements/nextElement'], 3, 'Returned by Vector.elements() and Hashtable.keys(); it has no remove.'],
  ['m', 'Is `if (!vector.contains(x)) vector.add(x);` thread-safe?', ['No: another thread can add x between the two calls', 'Yes, Vector is synchronized', 'Only with a capacity increment', 'Only for Strings'], 0, 'Each call is atomic, the sequence is not.'],
  ['m', 'What does `Stack` extend?', ['ArrayList', 'LinkedList', 'Vector', 'AbstractQueue'], 2, 'Which is why it inherits list operations and locking.'],
  ['m', 'What does `stack.search(o)` return?', ['The 0-based index from the bottom', 'true/false', 'The element', 'The 1-based distance from the top, or -1'], 3, 'The top element is at distance 1.'],
  ['m', 'Why is `Stack extends Vector` considered a design mistake?', ['It exposes list operations like add(0, x) that break LIFO', 'Vector is final', 'Stack cannot hold objects', 'It is too fast'], 0, 'Composition would have hidden the list API.'],
  ['m', 'Which class does the `Stack` Javadoc recommend instead?', ['LinkedList', 'Vector', 'ArrayDeque (via Deque)', 'PriorityQueue'], 2, 'Deque<Integer> stack = new ArrayDeque<>();'],
  ['m', 'How does `ArrayDeque` store its elements?', ['Linked nodes', 'A heap', 'A tree', 'A circular array with head and tail indexes'], 3, 'Indexes wrap around; nothing shifts.'],
  ['m', 'What happens on `arrayDeque.offer(null)`?', ['NullPointerException', 'null is stored', 'Returns false', 'The deque is cleared'], 0, 'null is reserved as the "empty" result of poll and peek.'],
  ['m', 'Which collection allows null elements AND works as a Deque?', ['ArrayDeque', 'PriorityQueue', 'LinkedList', 'ConcurrentLinkedDeque'], 2, 'LinkedList accepts null; the others reject it.'],
  ['m', 'Inserting at a random middle index of a 100,000-element list: which is usually faster in practice?', ['LinkedList, because insertion is O(1)', 'They are identical', 'Neither can insert in the middle', 'ArrayList, because one block shift beats walking 25,000 scattered nodes'], 3, 'Both are O(n); constants and cache behaviour decide.'],
  ['o', `Stack<Integer> s = new Stack<>();
s.push(1); s.push(2); s.push(3);
System.out.println(s + " " + s.peek());`, ['[3, 2, 1] 3', '[1, 2, 3] 3', '[1, 2, 3] 1', '[3, 2, 1] 1'], 1, 'Stack prints bottom first; peek returns the top.'],
  ['o', `Deque<Integer> d = new ArrayDeque<>();
d.push(1); d.push(2); d.push(3);
System.out.println(d + " " + d.peek());`, ['[1, 2, 3] 3', '[3, 2, 1] 3', '[3, 2, 1] 1', '[1, 2, 3] 1'], 1, 'push adds at the head, and the deque iterates from the head.'],
  ['o', `Stack<String> s = new Stack<>();
s.push("a"); s.push("b"); s.push("c");
System.out.println(s.search("c") + " " + s.search("a") + " " + s.search("z"));`, ['0 2 -1', '1 3 -1', '3 1 0', '1 3 0'], 1, 'search is 1-based from the top: c is 1, a is 3, missing is -1.'],
  ['o', `Stack<Integer> s = new Stack<>();
s.push(1); s.push(2);
s.add(0, 9);
System.out.println(s.pop() + " " + s);`, ['9 [1, 2]', '2 [9, 1]', '1 [9, 2]', '2 [1, 9]'], 1, 'add(0, 9) inserts at the bottom; pop still takes the top, 2.'],
  ['o', `LinkedList<String> l = new LinkedList<>(List.of("b"));
l.addFirst("a");
l.addLast("c");
l.removeFirst();
System.out.println(l + " " + l.getLast());`, ['[a, b] b', '[b, c] c', '[a, b, c] c', '[b, c] b'], 1, 'a is added then removed from the front.'],
  ['o', `LinkedList<Integer> l = new LinkedList<>(List.of(1, 2, 3, 4));
ListIterator<Integer> it = l.listIterator();
while (it.hasNext()) {
    int x = it.next();
    if (x % 2 == 0) it.remove(); else it.add(x * 10);
}
System.out.println(l);`, ['[1, 10, 3, 30]', '[1, 3]', '[10, 30]', '[1, 10, 2, 3, 30, 4]'], 0, 'Odd values get their ×10 inserted after them; even values are unlinked.'],
  ['o', `Queue<String> q = new LinkedList<>();
q.offer("x"); q.offer("y");
System.out.println(q.poll() + q.poll() + q.poll());`, ['xy', 'xynull', 'yx', 'NoSuchElementException'], 1, 'poll returns null when empty; string concatenation prints "null".'],
  ['o', `Deque<Integer> d = new ArrayDeque<>();
d.offerLast(1); d.offerLast(2); d.offerFirst(0);
System.out.println(d.pollLast() + " " + d);`, ['0 [1, 2]', '2 [0, 1]', '1 [0, 2]', '2 [1, 0]'], 1, 'Front gets 0, back has 1, 2; pollLast takes 2.'],
  ['o', `Deque<String> d = new ArrayDeque<>();
try {
    d.addFirst(null);
    System.out.println("added");
} catch (NullPointerException e) {
    System.out.println("NPE");
}`, ['added', 'NPE', 'null', 'false'], 1, 'ArrayDeque rejects null elements.'],
  ['o', `Vector<Integer> v = new Vector<>(List.of(3, 4));
v.addElement(5);
Enumeration<Integer> e = v.elements();
int sum = 0;
while (e.hasMoreElements()) sum += e.nextElement();
System.out.println(v.elementAt(0) + " " + sum);`, ['3 12', '5 12', '3 7', '4 12'], 0, 'addElement appends; elementAt(0) is the first; 3 + 4 + 5 = 12.'],
  ['o', `List<Integer> l = new LinkedList<>(List.of(10, 20, 30));
l.add(1, 15);
l.remove(Integer.valueOf(30));
System.out.println(l + " " + l.indexOf(20));`, ['[10, 15, 20] 2', '[10, 20, 15] 1', '[15, 10, 20] 2', '[10, 15, 20, 30] 2'], 0, 'add(1, 15) inserts at index 1; removing the value 30 leaves 20 at index 2.'],
  ['o', `LinkedList<Integer> l = new LinkedList<>();
l.push(1); l.push(2);
l.offer(3);
System.out.println(l + " " + l.pop() + " " + l.pollLast());`, ['[2, 1, 3] 2 3', '[1, 2, 3] 1 3', '[3, 1, 2] 3 2', '[2, 1, 3] 3 2'], 0, 'push adds at the head (2, 1), offer at the tail (3); pop takes 2, pollLast takes 3.'],
  ['t', 'Compare ArrayList and LinkedList.', 'ArrayList stores references in a contiguous Object[] that grows by 1.5×: get/set are O(1), appending is amortised O(1), inserting or removing at an index is O(n) because the tail shifts. LinkedList stores each element in a 24-byte Node with prev and next links: the ends are O(1), but get(i), set(i) and add(i, x) are O(n) because they walk from the nearer end; only edits at an iterator’s cursor are O(1).\nIn practice ArrayList is faster for almost everything, including middle inserts, because a block shift with System.arraycopy is cheaper than chasing scattered nodes, and it uses roughly a sixth of the structural memory. LinkedList is justified when you need a List and a Deque in one object, need null in a deque, or perform many cursor edits in one pass; for queues and stacks ArrayDeque is better.'],
  ['t', 'Why is “LinkedList inserts in O(1)” misleading?', 'Linking a new node is O(1) only once you hold a reference to the neighbouring node. With an index, add(i, x) must first find node i by walking up to n/2 links, which is O(n), the same complexity class as ArrayList’s shift.\nThe walk is also slow in constant terms: nodes are scattered in memory, each hop is a dependent load that may miss the cache, while ArrayList shifts with one optimised memory move. So the O(1) claim holds for addFirst/addLast and for ListIterator.add/remove during a traversal, and those are the only places it should be relied on.'],
  ['t', 'What is wrong with java.util.Stack?', 'Stack extends Vector, so it inherits the whole List API: callers can add(0, x), get(i) or remove from the middle, which breaks the last-in-first-out abstraction. It also inherits Vector’s synchronized methods, paying a lock on every push and pop even in single-threaded code, and it iterates bottom-first, so printing a stack shows the opposite order from what most people expect.\nIt is the standard example of inheritance used where composition was appropriate. The Javadoc recommends Deque: Deque<Integer> stack = new ArrayDeque<>(); with push, pop and peek, and isEmpty instead of empty. For concurrent stacks use ConcurrentLinkedDeque or a BlockingDeque.'],
  ['t', 'Why is Vector considered legacy, and what replaces it?', 'Vector is a Java 1.0 growable array whose public methods are all synchronized. That costs a lock acquisition per call even when only one thread uses it, and it still does not make compound actions atomic: check-then-act sequences and iteration race with other threads. It also exposes the old Enumeration API and doubles its capacity.\nReplacements depend on the need: ArrayList for single-threaded or thread-confined use, Collections.synchronizedList when you want the same per-call locking explicitly (and synchronize manually around iteration), CopyOnWriteArrayList for lists read often and changed rarely, and concurrent queues for producer-consumer handoff.'],
  ['t', 'How does ArrayDeque work, and why is it preferred for stacks and queues?', 'ArrayDeque keeps elements in an Object[] with head and tail indexes that wrap around modulo the array length. addFirst moves head back, addLast moves tail forward; removals move them the other way. No element ever shifts, so all end operations are O(1) (amortised over the occasional growth, which doubles small arrays and then grows by half).\nCompared with LinkedList it allocates nothing per element and walks contiguous memory, so it is faster and lighter. Compared with Stack it has no locks and no leaky list API. Its limits: no null elements (null means "empty" for poll/peek), no index access, and no thread safety.'],
  ['t', 'What is a ListIterator and what can it do that an Iterator cannot?', 'ListIterator extends Iterator for lists. Besides hasNext/next/remove it can move backwards (hasPrevious, previous), report positions (nextIndex, previousIndex), replace the last returned element with set(x), and insert at the cursor with add(x). You get one from list.listIterator() or list.listIterator(startIndex).\nOn a LinkedList, add and remove through the iterator are O(1) because the iterator holds the current node, which makes a single pass with many local edits linear. On an ArrayList the same calls work but each shifts the tail. Edits through the iterator keep its expected modCount in sync, so they never trigger ConcurrentModificationException.'],
  ['t', 'Compare arrays, ArrayList and LinkedList.', 'An array is fixed-size, can hold primitives directly, offers O(1) index access and is covariant (String[] is an Object[], with ArrayStoreException checks at run time). ArrayList wraps an array that grows 1.5×, adds the List API and generics (invariant, compile-time checked), but boxes primitives. LinkedList uses linked nodes: O(1) at the ends and at an iterator, O(n) by index, 24 bytes per node.\nChoose an array for fixed sizes and primitives in hot code, ArrayList as the default list, and LinkedList only for cursor-edit workloads or when a single List-plus-Deque object is needed. For stacks and queues, ArrayDeque beats all three.'],
  ['t', 'Explain why memory layout makes LinkedList slow even for full scans.', 'An ArrayList’s references sit next to each other in one array, so a scan reads memory sequentially: each 64-byte cache line brings in 16 references, and the hardware prefetcher fetches the next lines before they are needed. LinkedList nodes are separate heap objects placed wherever they were allocated; reaching node i+1 requires loading node i’s next field first, a dependent load that cannot be prefetched well.\nEach cache miss costs on the order of 100 ns, against about 1 ns for a cache hit, so scanning a large LinkedList can be several times slower than the same scan over an ArrayList. The nodes also triple or quadruple the memory and give the garbage collector millions of extra objects to trace.'],
  ['t', 'What does node(int index) in LinkedList do and what does that imply?', 'node(index) locates the node for an index by walking: if index < size / 2 it starts at first and follows next index times, otherwise it starts at last and follows prev (size - 1 - index) times. get, set, add(i, x) and remove(i) all call it, so each costs up to n/2 hops.\nThe implication is that code written against List with index loops is fine for ArrayList and quadratic for LinkedList. Generic algorithms protect themselves by checking instanceof RandomAccess; your own code should loop with for-each or an iterator, or accept a parameter type that guarantees fast index access.'],
  ['t', 'How would you implement a stack and a queue in modern Java, single- and multi-threaded?', 'Single-threaded, use ArrayDeque for both: as a stack with push, pop and peek (all at the head), as a FIFO queue with offer (tail) and poll/peek (head). Declare the variable as Deque<T> or Queue<T>. It is faster than Stack, Vector and LinkedList and allocates nothing per element.\nMulti-threaded, choose by blocking needs: ConcurrentLinkedQueue/ConcurrentLinkedDeque for lock-free non-blocking access; ArrayBlockingQueue (bounded, one lock) or LinkedBlockingQueue/LinkedBlockingDeque for producer-consumer handoff where take() waits for an element; PriorityBlockingQueue for priority order. Avoid wrapping ArrayDeque in external locks unless you need compound operations.'],
  ['c', 'Undo stack', 'Write `class Editor` that keeps a `StringBuilder` text and an undo history using a `Deque` (not `Stack`): `void type(String s)` appends, `void undo()` reverts the last type (no-op when nothing to undo), and `String text()` returns the current text.', `class Editor {
    private final StringBuilder text = new StringBuilder();
    void type(String s) { text.append(s); }
    void undo() { }
    String text() { return text.toString(); }
}`, `Editor e = new Editor();
e.type("Hello");
e.type(", ");
e.type("world");
checkEq("Hello, world", e.text(), "typed");
e.undo();
checkEq("Hello, ", e.text(), "undo once");
e.undo();
e.undo();
checkEq("", e.text(), "undo all");
e.undo();
checkEq("", e.text(), "undo on empty is a no-op");
e.type("ok");
checkEq("ok", e.text(), "type after undo");`, `class Editor {
    private final StringBuilder text = new StringBuilder();
    private final java.util.Deque<Integer> lengths = new java.util.ArrayDeque<>();
    void type(String s) {
        lengths.push(text.length());
        text.append(s);
    }
    void undo() {
        if (!lengths.isEmpty()) text.setLength(lengths.pop());
    }
    String text() { return text.toString(); }
}`],
  ['c', 'Sliding window maximum', 'Write `class Window` with `static int[] maxes(int[] a, int k)` that returns the maximum of every window of `k` consecutive elements (length `a.length - k + 1`). Use an `ArrayDeque<Integer>` of indexes so the whole run is O(n).', `class Window {
    static int[] maxes(int[] a, int k) {
        return new int[a.length - k + 1];
    }
}`, `checkEq("[3, 3, 5, 5, 6, 7]", Arrays.toString(Window.maxes(new int[]{1, 3, -1, -3, 5, 3, 6, 7}, 3)), "classic");
checkEq("[4]", Arrays.toString(Window.maxes(new int[]{4}, 1)), "single");
checkEq("[9, 8, 7]", Arrays.toString(Window.maxes(new int[]{9, 8, 7, 6}, 2)), "descending");
checkEq("[2, 3, 4]", Arrays.toString(Window.maxes(new int[]{1, 2, 3, 4}, 2)), "ascending");`, `class Window {
    static int[] maxes(int[] a, int k) {
        int[] out = new int[a.length - k + 1];
        java.util.Deque<Integer> dq = new java.util.ArrayDeque<>();   // indexes, values decreasing
        for (int i = 0; i < a.length; i++) {
            while (!dq.isEmpty() && dq.peekFirst() <= i - k) dq.pollFirst();
            while (!dq.isEmpty() && a[dq.peekLast()] <= a[i]) dq.pollLast();
            dq.offerLast(i);
            if (i >= k - 1) out[i - k + 1] = a[dq.peekFirst()];
        }
        return out;
    }
}`],
  ['c', 'Fix the quadratic loop', 'The starter has two problems: it skips an element, and its index loop is O(n²) on a `LinkedList`. Write `class Sums` with `static long sum(java.util.List<Integer> xs)` that returns the correct sum in O(n) for any List (the hidden test uses a 20,000-element `LinkedList`).', `class Sums {
    static long sum(java.util.List<Integer> xs) {
        long s = 0;
        for (int i = 1; i < xs.size(); i++) s += xs.get(i);
        return s;
    }
}`, `List<Integer> ll = new LinkedList<>();
for (int i = 1; i <= 20_000; i++) ll.add(i);
checkEq(200_010_000L, Sums.sum(ll), "LinkedList sum");
checkEq(6L, Sums.sum(new ArrayList<>(List.of(1, 2, 3))), "ArrayList sum");
checkEq(0L, Sums.sum(List.of()), "empty");`, `class Sums {
    static long sum(java.util.List<Integer> xs) {
        long s = 0;
        for (int x : xs) s += x;
        return s;
    }
}`],
],
'iterators-fail-fast': [
  ['m', 'Which three methods does `Iterator` declare?', ['first, next, last', 'hasMoreElements, nextElement, remove', 'get, set, add', 'hasNext, next, remove'], 3, 'remove became a default method (throws UOE) in Java 8.'],
  ['m', 'What does a for-each loop over a `List` compile to?', ['An index loop', 'A stream', 'A while loop over toArray()', 'A loop over list.iterator() with hasNext/next'], 3, 'Arrays get an index loop; Iterables get an iterator.'],
  ['m', 'What must a class implement to be used in a for-each loop?', ['Collection', 'Iterator', 'Iterable', 'Comparable'], 2, 'Iterable has one abstract method: iterator().'],
  ['m', 'What does `ConcurrentModificationException` usually indicate?', ['Two threads used the collection', 'The collection is full', 'The collection was structurally modified during iteration, not through the iterator', 'An element is null'], 2, 'Most often by the loop’s own body.'],
  ['m', 'Which `ArrayList.Itr` method checks `modCount`?', ['hasNext()', 'the constructor only', 'none', 'next()'], 3, 'checkForComodification is called in next() (and remove()).'],
  ['m', 'What does `hasNext()` compare in `ArrayList.Itr`?', ['cursor and size', 'modCount and expectedModCount', 'lastRet and cursor', 'size and capacity'], 0, 'Which is why removing the second-to-last element ends the loop silently.'],
  ['m', 'Which call inside a for-each over an ArrayList does NOT cause CME?', ['list.add(x)', 'list.remove(x)', 'list.set(i, x)', 'list.clear()'], 2, 'set is not a structural modification.'],
  ['m', 'What does `it.remove()` throw if called twice without `next()` in between?', ['ConcurrentModificationException', 'NoSuchElementException', 'IllegalStateException', 'Nothing'], 2, 'lastRet is -1 after a remove.'],
  ['m', 'What does `it.next()` throw past the end?', ['IndexOutOfBoundsException', 'null', 'IllegalStateException', 'NoSuchElementException'], 3, 'Part of the Iterator contract.'],
  ['m', 'Which is the simplest correct way to delete matching elements from a list?', ['list.removeIf(pred)', 'for-each + list.remove', 'an index loop counting up', 'list.clear()'], 0, 'Java 8, one linear pass on ArrayList.'],
  ['m', 'How do you remove map entries with value 0 safely?', ['for (K k : map.keySet()) map.remove(k)', 'map.remove(0)', 'map.entrySet().removeIf(e -> e.getValue() == 0)', 'map.clear()'], 2, 'The views write through to the map.'],
  ['m', 'Which operation does `ListIterator` add over `Iterator`?', ['forEachRemaining', 'parallel iteration', 'sorting', 'set and add at the cursor'], 3, 'Also previous/hasPrevious and nextIndex/previousIndex.'],
  ['m', 'Is the fail-fast check guaranteed?', ['No, it is best effort and only for detecting bugs', 'Yes, always', 'Only for HashMap', 'Only in Java 21+'], 0, 'The Javadoc says it cannot be guaranteed.'],
  ['m', 'What kind of iterator does `CopyOnWriteArrayList` return?', ['Fail-fast', 'Weakly consistent', 'Snapshot (never throws, does not see later writes)', 'Blocking'], 2, 'It walks the array that existed when it was created.'],
  ['m', 'What does `CopyOnWriteArrayList`’s `iterator().remove()` do?', ['Removes the element', 'Throws CME', 'Nothing', 'Throws UnsupportedOperationException'], 3, 'A snapshot cannot be modified.'],
  ['m', 'What kind of iterator does `ConcurrentHashMap` return?', ['Fail-fast', 'Snapshot', 'Weakly consistent', 'Synchronized'], 2, 'No CME; may or may not reflect later updates.'],
  ['m', 'Why does for-each over an `int[]` never throw CME?', ['It compiles to an index loop with no iterator', 'Arrays are immutable', 'Arrays are synchronized', 'It does throw'], 0, 'There is no modCount for arrays.'],
  ['m', 'What is required when iterating a `Collections.synchronizedList`?', ['Nothing', 'Use an index loop', 'Hold synchronized(list) for the whole loop', 'Call list.lock()'], 2, 'Its iterator is still fail-fast and unsynchronized.'],
  ['m', 'Which is NOT a property of `Enumeration` compared with `Iterator`?', ['It is legacy (Java 1.0)', 'It has no remove', 'It has hasMoreElements/nextElement', 'It is fail-safe by design'], 3, 'Enumeration is just an older API; Vector’s enumeration is not designed as fail-safe.'],
  ['m', 'Putting a NEW key into a HashMap while iterating its keySet with for-each…', ['is fine', 'replaces the old key', 'deadlocks', 'throws CME on the next iteration (best effort)'], 3, 'Adding a key is structural; replacing an existing key’s value is not.'],
  ['o', `List<String> l = new ArrayList<>(List.of("a", "b", "c", "d"));
try {
    for (String s : l) if (s.equals("b")) l.remove(s);
} catch (ConcurrentModificationException e) {
    System.out.print("CME ");
}
System.out.println(l);`, ['[a, c, d]', 'CME [a, c, d]', 'CME [a, b, c, d]', '[a, b, c, d]'], 1, 'The remove succeeds, then the next next() throws.'],
  ['o', `List<String> l = new ArrayList<>(List.of("a", "b", "c"));
for (String s : l) if (s.equals("b")) l.remove(s);
System.out.println(l);`, ['CME', '[a, c]', '[a, b, c]', '[a]'], 1, 'Second-to-last: cursor == size afterwards, so the loop ends without throwing.'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(1, 2, 3, 4));
Iterator<Integer> it = l.iterator();
while (it.hasNext()) if (it.next() % 2 == 1) it.remove();
System.out.println(l);`, ['[1, 3]', '[2, 4]', 'CME', '[1, 2, 3, 4]'], 1, 'Removing through the iterator is safe; odd values go.'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(1, 2));
Iterator<Integer> it = l.iterator();
try {
    it.remove();
} catch (IllegalStateException e) {
    System.out.println("ISE " + l);
}`, ['ISE [1, 2]', 'ISE [2]', '[2]', 'CME'], 0, 'remove before the first next(): there is no element to remove.'],
  ['o', `List<String> l = new ArrayList<>(List.of("x", "y"));
for (String s : l) l.set(l.indexOf(s), s.toUpperCase());
System.out.println(l);`, ['CME', '[X, Y]', '[x, y]', '[X, y]'], 1, 'set is not structural, so modCount does not change.'],
  ['o', `Map<String, Integer> m = new TreeMap<>(Map.of("a", 1, "b", 0, "c", 2));
m.values().removeIf(v -> v == 0);
System.out.println(m);`, ['{a=1, c=2}', '{b=0}', '{a=1, b=0, c=2}', 'UnsupportedOperationException'], 0, 'values() is a live view; removing through it removes entries.'],
  ['o', `List<String> l = new ArrayList<>(List.of("a", "b"));
ListIterator<String> it = l.listIterator();
while (it.hasNext()) {
    String s = it.next();
    it.add(s + s);
}
System.out.println(l);`, ['[a, b]', '[a, aa, b, bb]', 'infinite loop', '[aa, a, bb, b]'], 1, 'add inserts before the cursor, so new elements are not visited.'],
  ['o', `List<String> l = new ArrayList<>(List.of("a", "b", "c"));
ListIterator<String> it = l.listIterator(l.size());
StringBuilder sb = new StringBuilder();
while (it.hasPrevious()) sb.append(it.previous());
System.out.println(sb);`, ['abc', 'cba', 'c', 'NoSuchElementException'], 1, 'Starting at size and walking backwards.'],
  ['o', `List<Integer> cow = new java.util.concurrent.CopyOnWriteArrayList<>(List.of(1, 2));
int seen = 0;
for (int x : cow) { cow.add(x + 10); seen++; }
System.out.println(seen + " " + cow);`, ['2 [1, 2, 11, 12]', '4 [1, 2, 11, 12]', 'CME', 'infinite loop'], 0, 'The iterator walks the 2-element snapshot.'],
  ['o', `Iterator<String> it = List.of("q").iterator();
System.out.print(it.next());
try {
    it.next();
} catch (NoSuchElementException e) {
    System.out.print(" NSEE");
}
System.out.println();`, ['q NSEE', 'q null', 'q', 'NSEE'], 0, 'next past the end throws NoSuchElementException.'],
  ['o', `Map<String, Integer> m = new HashMap<>(Map.of("a", 1));
for (String k : m.keySet()) m.put(k, 99);
System.out.println(m);`, ['CME', '{a=99}', '{a=1}', '{a=1, a=99}'], 1, 'Replacing the value of an existing key is not a structural modification.'],
  ['o', `int[] a = {1, 2, 3};
int sum = 0;
for (int x : a) { sum += x; a[2] = 10; }
System.out.println(sum);`, ['6', '13', 'CME', '16'], 1, 'Arrays use an index loop; the change to a[2] is seen: 1 + 2 + 10.'],
  ['t', 'What is a fail-fast iterator and how does it work?', 'A fail-fast iterator throws ConcurrentModificationException as soon as it detects that its collection was structurally modified by anything other than the iterator itself. The ArrayList iterator records expectedModCount = modCount at creation; every add, remove, clear or other size-changing operation increments modCount; next() compares the two and throws on a mismatch.\nThe point is to fail immediately and visibly instead of returning skipped, repeated or stale elements later. It is best effort: hasNext() does not check, so some modifications end the loop silently, and across threads the plain modCount field may not be visible at all. It is a bug detector, not a synchronization mechanism.'],
  ['t', 'Explain fail-fast vs fail-safe iterators with examples.', 'Fail-fast iterators (ArrayList, LinkedList, HashMap, HashSet, TreeMap, ArrayDeque) work on the live collection and throw ConcurrentModificationException when it is structurally modified other than through the iterator.\nFail-safe is an informal name for iterators that never throw. CopyOnWriteArrayList and CopyOnWriteArraySet give snapshot iterators: they walk the array that existed at creation, never see later changes, and do not support remove. ConcurrentHashMap, ConcurrentLinkedQueue and ConcurrentSkipListMap give weakly consistent iterators: no copying, no exception, elements returned at most once, and later updates may or may not be visible; their remove works on the live collection.'],
  ['t', 'Why does removing the second-to-last element in a for-each loop not throw?', 'For-each uses the list’s iterator. ArrayList.Itr.hasNext() returns cursor != size and does not check modCount; only next() does. When the loop is at the second-to-last element, cursor equals size - 1 after next(). Removing that element shrinks size by one, so cursor == size and hasNext() returns false.\nThe loop therefore ends normally without calling next() again, so no exception is thrown, and the last element is never visited. It shows that fail-fast detection is best effort: the same bug can throw, skip silently or (with other positions) work by luck. The fix is the same in all cases: use Iterator.remove or removeIf.'],
  ['t', 'How do you safely remove elements from a collection while iterating?', 'Remove through the iterator: Iterator<T> it = c.iterator(); while (it.hasNext()) if (bad(it.next())) it.remove(); The iterator updates its cursor and expectedModCount so no exception follows. For pure filtering, use removeIf(predicate) (Java 8), which ArrayList implements in one linear pass; for maps, map.entrySet().removeIf(…), keySet().removeIf or values().removeIf.\nAlternatives: collect the elements to delete and call removeAll afterwards; create a new filtered collection with a stream; or iterate a copy (new ArrayList<>(c)) while modifying the original. For lists shared between threads, use a concurrent collection whose iterators do not fail.'],
  ['t', 'How does Iterator.remove() keep the iterator consistent?', 'ArrayList.Itr.remove() first checks lastRet (IllegalStateException if it is -1, meaning no next() since the last remove) and modCount. It then calls ArrayList.this.remove(lastRet), which shifts the tail left and increments modCount. Finally it sets cursor = lastRet (the next element moved into that slot), lastRet = -1, and expectedModCount = modCount.\nBecause the iterator made the change itself and adjusted its own state, the next call to next() sees matching counts and the correct position. That is the whole difference from calling list.remove() in the loop body, where the iterator learns about the change only through the modCount mismatch.'],
  ['t', 'What is a weakly consistent iterator?', 'It is the iterator style of most java.util.concurrent collections, such as ConcurrentHashMap, ConcurrentLinkedQueue and ConcurrentSkipListSet. It never throws ConcurrentModificationException, traverses the elements as they existed when it was constructed, may reflect (but is not guaranteed to reflect) modifications after construction, and returns each element at most once.\nIt achieves this by walking the live data structure without copying or locking it, so iteration is cheap and other threads keep writing in parallel. The price is fuzziness: iteration and size during concurrent updates are approximate. remove() is supported and removes from the live collection, which makes bulk cleanup like values().removeIf(expired) safe under load.'],
  ['t', 'When would you choose CopyOnWriteArrayList?', 'CopyOnWriteArrayList copies its entire array on every mutation and publishes the new array through a volatile field. Reads and iteration need no locks and see a consistent snapshot; iterators never throw ConcurrentModificationException and do not support remove.\nThat suits data read far more often than written and small enough to copy cheaply: listener and observer lists, configuration entries, routing tables updated occasionally. It is a poor choice for frequently written or large lists, because each write is O(n) and allocates, and because iterators do not see updates made after they start. For maps under heavy writes, ConcurrentHashMap is the usual choice.'],
  ['t', 'How do you make your own class usable in a for-each loop?', 'Implement Iterable<T> and return an Iterator<T> from iterator(). The iterator needs hasNext(), which must be side-effect free and repeatable, and next(), which returns the next element and throws NoSuchElementException when there is none. Leave remove() as the default (UnsupportedOperationException) unless removal makes sense.\nReturn a new iterator on every call so the object can be iterated several times and by nested loops. You also get forEach and spliterator() for free from Iterable’s default methods, and StreamSupport.stream(x.spliterator(), false) turns it into a stream. If the underlying data can change, decide and document whether the iterator is fail-fast or a snapshot.'],
  ['t', 'Compare Iterator, ListIterator and Enumeration.', 'Enumeration is the Java 1.0 interface used by Vector.elements() and Hashtable.keys(): hasMoreElements() and nextElement(), with no remove. Iterator (Java 1.2) replaced it with shorter names, an optional remove(), fail-fast checks in the standard collections, and since Java 8 forEachRemaining. Enumeration.asIterator() (Java 9) bridges old APIs.\nListIterator extends Iterator for lists only: it moves in both directions (hasPrevious, previous), reports positions (nextIndex, previousIndex), and can modify at the cursor with set and add as well as remove. All of its modifications keep the iterator’s expected modCount up to date, so none of them trigger ConcurrentModificationException.'],
  ['t', 'Is ConcurrentModificationException a reliable way to detect thread-safety bugs?', 'No. The check relies on modCount, a plain int that is neither volatile nor synchronized, so a write by one thread may not be visible to another thread’s iterator for an arbitrary time. A concurrent modification can therefore go undetected, or the reader can see a half-updated structure and fail with ArrayIndexOutOfBoundsException, NullPointerException or wrong results instead.\nThe Javadoc says fail-fast behaviour should be used only to detect bugs. For real sharing, choose a design that is safe by construction: confine the collection to one thread, publish immutable snapshots through a volatile field, use concurrent collections, or guard every access, including iteration, with the same lock.'],
  ['c', 'Range iterable', 'Write `class Range implements Iterable<Integer>` with a constructor `Range(int from, int to, int step)` (step > 0) that yields from, from+step, … while the value is < to. `iterator()` must return a fresh iterator each time and `next()` past the end must throw `java.util.NoSuchElementException`.', `class Range implements Iterable<Integer> {
    private final int from, to, step;
    Range(int from, int to, int step) { this.from = from; this.to = to; this.step = step; }
    public java.util.Iterator<Integer> iterator() {
        return java.util.List.<Integer>of().iterator();
    }
}`, `List<Integer> got = new ArrayList<>();
for (int x : new Range(0, 10, 3)) got.add(x);
checkEq(List.of(0, 3, 6, 9), got, "0..10 step 3");
Range r = new Range(5, 7, 1);
int count = 0;
for (int x : r) for (int y : r) count++;
checkEq(4, count, "fresh iterator each call (nested loops)");
Iterator<Integer> it = new Range(1, 2, 1).iterator();
checkEq(1, it.next(), "first");
check(!it.hasNext(), "exhausted");
boolean threw = false;
try { it.next(); } catch (NoSuchElementException e) { threw = true; }
check(threw, "NoSuchElementException past the end");`, `class Range implements Iterable<Integer> {
    private final int from, to, step;
    Range(int from, int to, int step) { this.from = from; this.to = to; this.step = step; }
    public java.util.Iterator<Integer> iterator() {
        return new java.util.Iterator<>() {
            private int next = from;
            public boolean hasNext() { return next < to; }
            public Integer next() {
                if (!hasNext()) throw new java.util.NoSuchElementException();
                int v = next;
                next += step;
                return v;
            }
        };
    }
}`],
  ['c', 'Remove short words safely', 'Write `class Cleaner` with `static int dropShort(java.util.List<String> words, int min)` that removes, in place, every word shorter than `min`, and returns how many were removed. It must work for adjacent short words and for a short word in the second-to-last position.', `class Cleaner {
    static int dropShort(java.util.List<String> words, int min) {
        int n = 0;
        for (String w : words) {
            if (w.length() < min) { words.remove(w); n++; break; }
        }
        return n;
    }
}`, `List<String> a = new ArrayList<>(List.of("a", "bb", "ccc", "d", "e", "ffff"));
checkEq(3, Cleaner.dropShort(a, 2), "count");
checkEq(List.of("bb", "ccc", "ffff"), a, "kept");
List<String> b = new ArrayList<>(List.of("long", "x", "word"));
checkEq(1, Cleaner.dropShort(b, 3), "second-to-last");
checkEq(List.of("long", "word"), b, "second-to-last kept others");
List<String> c = new LinkedList<>(List.of("q", "r"));
checkEq(2, Cleaner.dropShort(c, 5), "all, LinkedList");
check(c.isEmpty(), "empty after");`, `class Cleaner {
    static int dropShort(java.util.List<String> words, int min) {
        int n = 0;
        java.util.Iterator<String> it = words.iterator();
        while (it.hasNext()) {
            if (it.next().length() < min) { it.remove(); n++; }
        }
        return n;
    }
}`],
  ['c', 'Flatten iterator', 'Write `class Flat` with `static <T> java.util.Iterator<T> of(java.util.List<java.util.List<T>> lists)` returning an iterator over all elements of all inner lists in order, skipping empty inner lists. It must not copy the elements into a new collection (iterate lazily).', `class Flat {
    static <T> java.util.Iterator<T> of(java.util.List<java.util.List<T>> lists) {
        return lists.isEmpty() ? java.util.Collections.emptyIterator() : lists.get(0).iterator();
    }
}`, `Iterator<Integer> it = Flat.of(List.of(List.of(1, 2), List.of(), List.of(3), List.of()));
List<Integer> got = new ArrayList<>();
while (it.hasNext()) got.add(it.next());
checkEq(List.of(1, 2, 3), got, "flattened");
check(!it.hasNext(), "hasNext stays false");
check(!Flat.of(List.<List<String>>of(List.of(), List.of())).hasNext(), "all empty");
boolean threw = false;
try { Flat.<String>of(List.of()).next(); } catch (NoSuchElementException e) { threw = true; }
check(threw, "next on empty throws");`, `class Flat {
    static <T> java.util.Iterator<T> of(java.util.List<java.util.List<T>> lists) {
        java.util.Iterator<java.util.List<T>> outer = lists.iterator();
        return new java.util.Iterator<T>() {
            private java.util.Iterator<T> inner = java.util.Collections.emptyIterator();
            public boolean hasNext() {
                while (!inner.hasNext() && outer.hasNext()) inner = outer.next().iterator();
                return inner.hasNext();
            }
            public T next() {
                if (!hasNext()) throw new java.util.NoSuchElementException();
                return inner.next();
            }
        };
    }
}`],
],
'comparable-comparator': [
  ['m', 'Which package holds `Comparable`?', ['java.util', 'java.util.function', 'java.io', 'java.lang'], 3, 'Comparable is in java.lang; Comparator is in java.util.'],
  ['m', 'What does a negative return from `a.compareTo(b)` mean?', ['a is equal to b', 'a comes after b', 'An error', 'a comes before b'], 3, 'Negative = this first; only the sign matters.'],
  ['m', 'Which method does `Comparator<T>` declare as its single abstract method?', ['compareTo(T o)', 'equals(T a, T b)', 'order(T a)', 'compare(T a, T b)'], 3, 'Comparator is a functional interface.'],
  ['m', 'Why is `return a - b;` a bad compare implementation for ints?', ['It is slow', 'It returns too large values', 'It boxes', 'It can overflow and return the wrong sign'], 3, 'Use Integer.compare(a, b).'],
  ['m', 'What does “consistent with equals” mean for an ordering?', ['compare returns 0 exactly when equals is true', 'equals calls compareTo', 'hashCode equals compareTo', 'compareTo never returns 0'], 0, 'Strongly recommended for anything used in sorted sets or maps.'],
  ['m', 'Which JDK class has a natural ordering inconsistent with equals?', ['String', 'Integer', 'BigDecimal', 'LocalDate'], 2, '1.0 and 1.00 compare as 0 but are not equals (scale differs).'],
  ['m', 'How do enums compare naturally?', ['By declaration order (ordinal)', 'Alphabetically by name', 'By hashCode', 'They are not Comparable'], 0, 'Enum implements Comparable using ordinal.'],
  ['m', 'Is `"Z".compareTo("a")` negative or positive?', ['Positive', 'Zero', 'It throws', 'Negative'], 3, 'String compares UTF-16 code units: Z is 90, a is 97.'],
  ['m', 'Which call builds a comparator by an int key without boxing?', ['comparingInt(E::n)', 'comparing(E::n)', 'naturalOrder()', 'thenComparing(E::n)'], 0, 'comparingInt takes a ToIntFunction.'],
  ['m', 'What does `comparing(E::a).thenComparing(E::b).reversed()` sort by?', ['a asc, b desc', 'a desc, b asc', 'a desc, b desc', 'b desc only'], 2, 'reversed() flips the whole chain.'],
  ['m', 'How do you sort by `a` ascending and then `b` descending?', ['comparing(E::a).thenComparing(E::b).reversed()', 'comparing(E::a).reversed().thenComparing(E::b)', 'reverseOrder(E::b)', 'comparing(E::a).thenComparing(E::b, Comparator.reverseOrder())'], 3, 'Pass a reversed key comparator to thenComparing.'],
  ['m', 'Why does `Comparator.comparing(e -> e.name()).reversed()` fail to compile?', ['The lambda’s parameter is inferred as Object because comparing(...) has no target type here', 'reversed() is not a method', 'name() is private', 'Lambdas cannot be used with comparing'], 0, 'Use Employee::name or (Employee e) -> e.name().'],
  ['m', 'What happens when `naturalOrder()` meets a null element?', ['null sorts first', 'null sorts last', 'NullPointerException', 'It is skipped'], 2, 'Wrap with nullsFirst or nullsLast.'],
  ['m', 'Which algorithm does `List.sort` use?', ['Quicksort', 'Heap sort', 'TimSort (stable merge sort)', 'Bubble sort'], 2, 'TimSort since Java 7: stable, adaptive, O(n log n) worst case.'],
  ['m', 'Which sort is NOT stable?', ['Collections.sort', 'Arrays.sort(Object[])', 'Arrays.sort(int[]) — but it does not matter for primitives', 'List.sort'], 2, 'Dual-pivot quicksort; equal ints are indistinguishable.'],
  ['m', 'What can trigger "Comparison method violates its general contract!"?', ['Sorting an empty list', 'Sorting nulls', 'A non-transitive or inconsistent comparator detected by TimSort', 'Using reversed()'], 2, 'TimSort throws IllegalArgumentException when it detects contradictions.'],
  ['m', 'A `TreeSet` uses `comparing(Person::city)`. You add two different people from the same city. What is the size?', ['2', '0', 'It throws', '1'], 3, 'Comparing as 0 means duplicate for a TreeSet.'],
  ['m', 'What does `list.sort(null)` do?', ['Sorts by natural ordering', 'Throws NPE', 'Does nothing', 'Shuffles'], 0, 'A null comparator means natural order (elements must be Comparable).'],
  ['m', 'Which comparator orders map entries by value?', ['Map.Entry.comparingByKey()', 'Comparator.naturalOrder()', 'Map.Entry.comparingByValue()', 'Map.comparing()'], 2, 'Useful with entrySet().stream().sorted(...).'],
  ['m', 'Which is a valid reason to use a `Comparator` instead of `Comparable`?', ['The class has a single obvious order', 'You want faster sorting', 'Comparable is deprecated', 'You need several orders or cannot modify the class'], 3, 'Comparators live outside the class.'],
  ['o', `int a = -2_000_000_000, b = 2_000_000_000;
System.out.println((a - b > 0) + " " + Integer.compare(a, b));`, ['false -1', 'true -1', 'true 1', 'false 1'], 1, 'a - b overflows to a positive number; Integer.compare is correct.'],
  ['o', `List<String> l = new ArrayList<>(List.of("pear", "Fig", "apple"));
Collections.sort(l);
System.out.println(l);`, ['[apple, Fig, pear]', '[Fig, apple, pear]', '[pear, Fig, apple]', '[apple, pear, Fig]'], 1, 'Uppercase letters sort before lowercase in String’s natural order.'],
  ['o', `List<String> l = new ArrayList<>(List.of("pear", "Fig", "apple"));
l.sort(String.CASE_INSENSITIVE_ORDER);
System.out.println(l);`, ['[Fig, apple, pear]', '[apple, Fig, pear]', '[pear, Fig, apple]', '[apple, pear, Fig]'], 1, 'Case-insensitive comparison ignores the capital F.'],
  ['o', `List<String> l = new ArrayList<>(List.of("ccc", "a", "bb", "dd"));
l.sort(Comparator.comparingInt(String::length));
System.out.println(l);`, ['[a, bb, dd, ccc]', '[a, dd, bb, ccc]', '[ccc, bb, dd, a]', '[a, bb, ccc, dd]'], 0, 'Stable: bb and dd keep their original relative order.'],
  ['o', `List<String> l = new ArrayList<>(List.of("ccc", "a", "bb", "dd"));
l.sort(Comparator.comparingInt(String::length).reversed().thenComparing(Comparator.naturalOrder()));
System.out.println(l);`, ['[ccc, bb, dd, a]', '[ccc, dd, bb, a]', '[a, bb, dd, ccc]', '[dd, bb, ccc, a]'], 0, 'Length descending, ties alphabetically ascending.'],
  ['o', `List<String> l = new ArrayList<>(List.of("ccc", "a", "bb", "dd"));
l.sort(Comparator.comparingInt(String::length).thenComparing(Comparator.naturalOrder()).reversed());
System.out.println(l);`, ['[ccc, bb, dd, a]', '[ccc, dd, bb, a]', '[a, bb, dd, ccc]', '[a, dd, bb, ccc]'], 1, 'reversed() flips both keys: length desc and name desc.'],
  ['o', `List<String> l = new ArrayList<>(Arrays.asList("b", null, "a"));
l.sort(Comparator.nullsLast(Comparator.reverseOrder()));
System.out.println(l);`, ['[a, b, null]', '[b, a, null]', '[null, b, a]', 'NullPointerException'], 1, 'Non-nulls in reverse order, nulls at the end.'],
  ['o', `List<String> l = new ArrayList<>(Arrays.asList("b", null, "a"));
try {
    l.sort(Comparator.naturalOrder());
    System.out.println(l);
} catch (NullPointerException e) {
    System.out.println("NPE");
}`, ['[null, a, b]', '[a, b, null]', 'NPE', '[b, null, a]'], 2, 'naturalOrder calls compareTo on null.'],
  ['o', `Set<java.math.BigDecimal> s = new TreeSet<>();
s.add(new java.math.BigDecimal("2.0"));
s.add(new java.math.BigDecimal("2.00"));
System.out.println(s.size() + " " + s);`, ['2 [2.0, 2.00]', '1 [2.0]', '1 [2.00]', '2 [2.00, 2.0]'], 1, 'compareTo says equal, so the second add is rejected; the first stays.'],
  ['o', `Set<String> s = new TreeSet<>(Comparator.comparingInt(String::length));
s.addAll(List.of("ab", "cd", "e", "fgh"));
System.out.println(s);`, ['[e, ab, cd, fgh]', '[e, ab, fgh]', '[ab, cd, e, fgh]', '[e, cd, fgh]'], 1, 'cd has the same length as ab, so it counts as a duplicate.'],
  ['o', `Map<String, Integer> m = Map.of("x", 3, "y", 1, "z", 2);
String order = m.entrySet().stream()
    .sorted(Map.Entry.comparingByValue())
    .map(Map.Entry::getKey)
    .reduce("", String::concat);
System.out.println(order);`, ['xyz', 'yzx', 'xzy', 'zyx'], 1, 'Values ascending: y=1, z=2, x=3.'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(3, 1, 2));
System.out.println(Collections.max(l) + " " + Collections.max(l, Comparator.reverseOrder()));`, ['3 1', '3 3', '1 3', '1 1'], 0, 'With a reversed comparator, the "max" is the smallest value.'],
  ['t', 'Explain the difference between Comparable and Comparator.', 'Comparable<T> (java.lang) is implemented by a class to define its single natural ordering via int compareTo(T other). Collections.sort(list), Arrays.sort(objects), TreeSet and TreeMap without arguments use it automatically. String, the wrappers, LocalDate, BigDecimal and every enum implement it.\nComparator<T> (java.util) is a separate object with int compare(T a, T b). It lets you define any number of orders, order classes you cannot modify, and pass orders as parameters to list.sort, TreeSet, PriorityQueue, Collections.max or stream.sorted. Since Java 8 it is a functional interface with factories and combinators: comparing, comparingInt, thenComparing, reversed, naturalOrder, reverseOrder, nullsFirst, nullsLast.'],
  ['t', 'What is the contract of compareTo?', 'The sign of x.compareTo(y) says whether x is before (negative), equivalent to (zero) or after (positive) y. It must be antisymmetric (sgn(x.compareTo(y)) == -sgn(y.compareTo(x)), including throwing in both directions), transitive (x > y and y > z imply x > z), and if x compares equal to y, both must compare the same way with every z.\nIt is strongly recommended, though not required, that compareTo returns 0 exactly when equals returns true. Sorted collections rely on compareTo alone, so an inconsistent ordering makes TreeSet and TreeMap behave differently from HashSet and HashMap. BigDecimal is the standard example: 1.0 and 1.00 compare as equal but are not equals.'],
  ['t', 'Why should you never implement compare with subtraction?', 'return a - b looks neat and works for small values, but int subtraction overflows silently. With a = -2,000,000,000 and b = 2,000,000,000 the true result -4,000,000,000 wraps around to +294,967,296, so the comparator claims a comes after b. Ids, timestamps, hash codes and large amounts are exactly the values that trigger it.\nThe resulting order is wrong and also non-transitive, which can make TimSort throw IllegalArgumentException ("Comparison method violates its general contract!") with production data while tests pass. Integer.compare, Long.compare and Double.compare return the correct sign without arithmetic, and Comparator.comparingInt and friends use them internally.'],
  ['t', 'How do the Java 8 comparator combinators work? Give an example.', 'Comparator.comparing(keyExtractor) creates a comparator that applies the extractor to both objects and compares the keys by their natural order; comparing(keyExtractor, keyComparator) uses a given comparator for the keys. comparingInt/Long/Double avoid boxing. thenComparing(...) returns a comparator that uses the first one and falls back to the second only on ties. reversed() returns the opposite of the whole comparator.\nExample: staff.sort(Comparator.comparing(Employee::dept).thenComparing(Employee::salary, Comparator.reverseOrder()).thenComparing(Employee::name)) sorts by department ascending, salary descending within a department, and name to break remaining ties. Starting the chain with method references avoids inference problems with lambdas before .reversed().'],
  ['t', 'How do you handle null values when sorting?', 'Comparator.naturalOrder() and comparators built by comparing(...) throw NullPointerException when they meet a null, because they call compareTo on it. Comparator.nullsFirst(cmp) and nullsLast(cmp) wrap a comparator so that nulls sort before or after all non-null values and two nulls are equal.\nDistinguish null elements from null keys. For null elements, wrap the element comparator: list.sort(Comparator.nullsLast(Comparator.naturalOrder())). For non-null elements with a nullable key, wrap the key comparator: Comparator.comparing(Employee::city, Comparator.nullsLast(Comparator.naturalOrder())). Also note that a TreeMap with natural ordering rejects null keys.'],
  ['t', 'What does stability mean in sorting and which Java sorts are stable?', 'A stable sort keeps elements that compare as equal in the same relative order they had before sorting. That allows sorting in passes: sort by name, then stably by department, and employees within a department remain in name order. It also makes results deterministic and predictable for users.\nList.sort, Collections.sort, Arrays.sort(Object[]) with or without a comparator, and stream sorted() on an ordered stream use TimSort, which is stable, O(n log n) worst case and adaptive to existing runs. Arrays.sort on primitive arrays uses dual-pivot quicksort, which is not stable, but equal primitives cannot be told apart so stability is irrelevant there.'],
  ['t', 'What goes wrong when a TreeSet comparator is inconsistent with equals?', 'TreeSet and TreeMap identify elements purely by the comparator: if compare returns 0, the new element is treated as already present. A comparator that only looks at some fields therefore merges distinct objects. With TreeSet<Person> ordered by city, adding a second person from the same city returns false and the person is lost; a TreeMap overwrites the value.\nThe behaviour also diverges from hash collections and from equals: contains reports true for a person who was never added, and removing one person may remove another. The fix is to add tie-breakers until the comparator only returns 0 for objects that are equals, for example thenComparing(Person::name).thenComparing(Person::id).'],
  ['t', 'Why does Comparator.comparing(e -> e.getName()).reversed() not compile?', 'Java infers lambda parameter types from the target type. In list.sort(Comparator.comparing(e -> e.getName())) the call is an argument, so its target type Comparator<? super Employee> fixes T as Employee. In comparing(...).reversed(), the comparing call is the receiver of reversed(); receivers have no target type, so T is inferred as Object and e.getName() does not exist.\nFixes: use a method reference that carries its own type, Comparator.comparing(Employee::getName).reversed(); declare the parameter type, comparing((Employee e) -> e.getName()); or pass explicit type arguments, Comparator.<Employee, String>comparing(e -> e.getName()). The same applies to chains like comparing(lambda).thenComparing(...).'],
  ['t', 'How would you sort a Map by its values?', 'A HashMap has no order, so you sort its entries rather than the map: map.entrySet().stream().sorted(Map.Entry.comparingByValue()) gives entries by ascending value; use comparingByValue(Comparator.reverseOrder()) for descending, and thenComparing(Map.Entry.comparingByKey()) to break ties.\nTo keep the result as a map, collect into a LinkedHashMap, which preserves insertion order: .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue, (a, b) -> a, LinkedHashMap::new)). For top-k by value, use a PriorityQueue of entries with the reversed comparator, or stream sorted(...).limit(k). A TreeMap cannot sort by value because it orders by key.'],
  ['t', 'How do TreeSet, TreeMap and PriorityQueue use ordering, and what are the differences?', 'All three take an optional Comparator in their constructor and otherwise use natural ordering, so elements or keys must be Comparable. TreeSet and TreeMap are red-black trees: O(log n) add, remove and lookup, fully sorted iteration, range views, and compare == 0 means the same element or key.\nPriorityQueue is a binary heap: O(log n) offer and poll, O(1) peek at the smallest element, but its iterator and toString are not in sorted order and it allows elements that compare as equal (duplicates are kept). Use a TreeSet when you need sorted traversal or range queries with unique elements, and a PriorityQueue when you only repeatedly need the smallest (or, with a reversed comparator, largest) element.'],
  ['c', 'Version ordering', 'Write `record Version(int major, int minor, int patch) implements Comparable<Version>` with natural ordering by major, then minor, then patch (numerically, so 1.10.0 > 1.9.0), and a static method `static Version parse(String s)` for strings like "1.10.2". `toString()` must return "1.10.2".', `record Version(int major, int minor, int patch) implements Comparable<Version> {
    static Version parse(String s) {
        String[] p = s.split("\\\\.");
        return new Version(Integer.parseInt(p[0]), Integer.parseInt(p[1]), Integer.parseInt(p[2]));
    }
    public int compareTo(Version o) { return toString().compareTo(o.toString()); }
    @Override public String toString() { return major + "." + minor + "." + patch; }
}`, `check(Version.parse("1.10.0").compareTo(Version.parse("1.9.0")) > 0, "1.10 after 1.9");
check(Version.parse("2.0.0").compareTo(Version.parse("10.0.0")) < 0, "2 before 10");
checkEq(0, Version.parse("3.1.4").compareTo(new Version(3, 1, 4)), "equal");
List<Version> vs = new ArrayList<>();
for (String s : List.of("1.10.0", "1.2.3", "1.9.9", "0.9.0", "1.2.10")) vs.add(Version.parse(s));
Collections.sort(vs);
checkEq("[0.9.0, 1.2.3, 1.2.10, 1.9.9, 1.10.0]", vs.toString(), "sorted");`, `record Version(int major, int minor, int patch) implements Comparable<Version> {
    private static final java.util.Comparator<Version> ORDER = java.util.Comparator
            .comparingInt(Version::major).thenComparingInt(Version::minor).thenComparingInt(Version::patch);
    static Version parse(String s) {
        String[] p = s.split("\\\\.");
        return new Version(Integer.parseInt(p[0]), Integer.parseInt(p[1]), Integer.parseInt(p[2]));
    }
    public int compareTo(Version o) { return ORDER.compare(this, o); }
    @Override public String toString() { return major + "." + minor + "." + patch; }
}`],
  ['c', 'Leaderboard comparator', 'Players are given as `String[] {name, score, time}` where time may be null. Write `class Ranks` with `static final java.util.Comparator<String[]> RANK` ordering by score descending (numeric), then time ascending (numeric, nulls last), then name ascending, and `static java.util.List<String> top(java.util.List<String[]> players, int k)` returning the names of the first k in that order.', `class Ranks {
    static final java.util.Comparator<String[]> RANK = java.util.Comparator.comparing(p -> p[0]);
    static java.util.List<String> top(java.util.List<String[]> players, int k) {
        java.util.List<String> out = new java.util.ArrayList<>();
        for (String[] p : players) if (out.size() < k) out.add(p[0]);
        return out;
    }
}`, `List<String[]> ps = List.of(
    new String[]{"zed", "90", "300"}, new String[]{"amy", "90", null},
    new String[]{"bob", "95", "500"}, new String[]{"cat", "90", "300"},
    new String[]{"dan", "70", "100"});
checkEq(List.of("bob", "cat", "zed", "amy", "dan"), Ranks.top(ps, 5), "full ranking");
checkEq(List.of("bob", "cat"), Ranks.top(ps, 2), "top 2");
check(Ranks.RANK.compare(ps.get(2), ps.get(0)) < 0, "higher score first");
check(Ranks.RANK.compare(new String[]{"x", "100", "9"}, new String[]{"y", "99", "1"}) < 0, "numeric scores, not text");`, `class Ranks {
    static final java.util.Comparator<String[]> RANK = java.util.Comparator
            .comparing((String[] p) -> Integer.parseInt(p[1]), java.util.Comparator.reverseOrder())
            .thenComparing(p -> p[2] == null ? null : Integer.valueOf(p[2]),
                    java.util.Comparator.nullsLast(java.util.Comparator.naturalOrder()))
            .thenComparing(p -> p[0]);
    static java.util.List<String> top(java.util.List<String[]> players, int k) {
        java.util.List<String[]> copy = new java.util.ArrayList<>(players);
        copy.sort(RANK);
        java.util.List<String> out = new java.util.ArrayList<>();
        for (int i = 0; i < Math.min(k, copy.size()); i++) out.add(copy.get(i)[0]);
        return out;
    }
}`],
  ['c', 'Distinct by key with a TreeSet', 'Write `class Dedup` with `static java.util.List<String> oneEach(java.util.List<String> words)` that keeps, for each word length, only the alphabetically first word, and returns them ordered by length. Use a `TreeSet` (or `TreeMap`) with a length comparator.', `class Dedup {
    static java.util.List<String> oneEach(java.util.List<String> words) {
        return new java.util.ArrayList<>(new java.util.TreeSet<>(words));
    }
}`, `checkEq(List.of("a", "be", "cat"), Dedup.oneEach(List.of("cat", "be", "dog", "a", "go", "b")), "one per length");
checkEq(List.of(), Dedup.oneEach(List.of()), "empty");
checkEq(List.of("x"), Dedup.oneEach(List.of("z", "y", "x")), "alphabetically first wins");`, `class Dedup {
    static java.util.List<String> oneEach(java.util.List<String> words) {
        java.util.List<String> sorted = new java.util.ArrayList<>(words);
        java.util.Collections.sort(sorted);                       // alphabetical first, so it wins each length
        java.util.TreeSet<String> byLength = new java.util.TreeSet<>(java.util.Comparator.comparingInt(String::length));
        byLength.addAll(sorted);                                  // later words of the same length are rejected
        return new java.util.ArrayList<>(byLength);
    }
}`],
],
'collections-utility': [
  ['m', 'What kind of class is `java.util.Collections`?', ['An interface', 'An abstract collection', 'An annotation', 'A final utility class of static methods'], 3, 'Like Arrays and Objects, it only holds static helpers.'],
  ['m', 'What does `Collections.binarySearch` require?', ['Nothing', 'A LinkedList', 'Unique elements', 'A list sorted by the same order used for the search'], 3, 'On an unsorted list the result is undefined.'],
  ['m', 'What does `binarySearch` return for a key that is not present?', ['-1', 'null', 'size()', '-(insertion point) - 1'], 3, 'Always negative, and encodes where the key would go.'],
  ['m', 'Why does `binarySearch` subtract 1 in `-(ip) - 1`?', ['Off-by-one bug', 'To make it faster', 'So a missing key at insertion point 0 is not reported as 0 (a hit)', 'For compatibility with arrays of length 0 only'], 2, '-0 would equal 0, which means found at index 0.'],
  ['m', 'How do you make `Collections.shuffle` repeatable in a test?', ['Call it twice', 'Sort first', 'It is already deterministic', 'Pass a seeded Random: shuffle(list, new Random(42))'], 3, 'The same seed gives the same permutation.'],
  ['m', 'What is `Collections.nCopies(3, "x")`?', ['A mutable list of 3 new Strings', 'An array', 'An immutable list containing the same reference 3 times', 'A Set'], 2, 'Wrap it in new ArrayList<>(...) to get a mutable pre-filled list.'],
  ['m', 'What does `Collections.unmodifiableList(src)` return?', ['An immutable copy', 'A synchronized list', 'A new ArrayList', 'A read-only view that reflects changes to src'], 3, 'It wraps src without copying.'],
  ['m', 'Which of these is truly immutable (not a view)?', ['List.copyOf(l)', 'Collections.unmodifiableList(l)', 'Arrays.asList(a)', 'Collections.synchronizedList(l)'], 0, 'copyOf holds its own data.'],
  ['m', 'In which version did `List.of`, `Set.of` and `Map.of` arrive?', ['Java 8', 'Java 10', 'Java 9', 'Java 16'], 2, 'Java 9, JEP 269 (convenience factory methods for collections).'],
  ['m', 'What does `Set.of("a", "a")` do?', ['Returns [a]', 'Returns [a, a]', 'Throws NullPointerException', 'Throws IllegalArgumentException'], 3, 'Duplicates in the factory call are treated as bugs.'],
  ['m', 'Why does `Set.of(...)` sometimes print in a different order on different runs?', ['Iteration order is unspecified and randomised per JVM run on purpose', 'A bug', 'Garbage collection', 'Hash collisions'], 0, 'A per-JVM salt catches code that depends on the order.'],
  ['m', 'What does `List.copyOf(List.of(1, 2))` return?', ['A new copy', 'A mutable ArrayList', 'The same instance', 'null'], 2, 'Already immutable, so no copy is needed.'],
  ['m', 'What does `Set.copyOf(List.of(1, 1, 2))` do with the duplicate?', ['Throws IllegalArgumentException', 'Keeps both', 'Throws NullPointerException', 'Silently drops it'], 3, 'Unlike Set.of, copyOf de-duplicates.'],
  ['m', 'Which version added `Stream.toList()`?', ['Java 8', 'Java 10', 'Java 16', 'Java 21'], 2, 'Java 16 added Stream.toList(), an unmodifiable list that allows nulls.'],
  ['m', 'How does `Stream.toList()` differ from `Collectors.toUnmodifiableList()`?', ['toList() allows null elements', 'toList() is mutable', 'toList() is slower', 'They are identical'], 0, 'toUnmodifiableList throws NullPointerException on null elements.'],
  ['m', 'What does the contract of `Collectors.toList()` guarantee about mutability?', ['It is always mutable', 'It is always immutable', 'Nothing: type and mutability are unspecified', 'It is a LinkedList'], 2, 'Use toCollection(ArrayList::new) if you need mutability.'],
  ['m', 'What does “shallow immutability” mean?', ['The collection can grow', 'Only the first element is immutable', 'The collection’s structure is fixed, but its elements may still be mutable', 'It is immutable only on one thread'], 2, 'List.of(new StringBuilder()) can still change its builder.'],
  ['m', 'How do you keep a record with a `List` field truly owning its data?', ['Make the field final', 'Use @Immutable', 'Records copy automatically', 'members = List.copyOf(members) in the compact constructor'], 3, 'Records copy nothing by themselves.'],
  ['m', 'What must you do when iterating a `Collections.synchronizedList`?', ['Nothing', 'Wrap the loop in synchronized (list) { … }', 'Use an index loop', 'Call lock()'], 1, 'Only individual calls are synchronized.'],
  ['m', 'What is `Collections.checkedList(list, String.class)` for?', ['Faster access', 'Run-time type checks on insertion to catch heap pollution early', 'Thread safety', 'Null checks'], 1, 'A wrong type fails at add with ClassCastException.'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(1, 3, 5, 7));
System.out.println(Collections.binarySearch(l, 5) + " " + Collections.binarySearch(l, 4));`, ['2 -3', '2 -2', '2 -1', '3 -3'], 0, '4 would go at index 2, so -(2) - 1 = -3.'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(1, 2, 3, 4, 5));
Collections.rotate(l, 2);
System.out.println(l);`, ['[3, 4, 5, 1, 2]', '[4, 5, 1, 2, 3]', '[2, 3, 4, 5, 1]', '[1, 2, 3, 4, 5]'], 1, 'Each element moves 2 positions right, wrapping around.'],
  ['o', `List<String> l = new ArrayList<>(List.of("b", "a", "b", "c"));
System.out.println(Collections.frequency(l, "b") + " " + Collections.max(l) + " " + Collections.min(l));`, ['2 c a', '1 c a', '2 a c', '2 b a'], 0, 'Two b’s; natural order max is c, min is a.'],
  ['o', `List<String> src = new ArrayList<>(List.of("x"));
List<String> view = Collections.unmodifiableList(src);
src.add("y");
System.out.println(view.size() + " " + view);`, ['1 [x]', '2 [x, y]', 'UnsupportedOperationException', '0 []'], 1, 'The view forwards to the source.'],
  ['o', `List<String> src = new ArrayList<>(List.of("x"));
List<String> copy = List.copyOf(src);
src.add("y");
System.out.println(copy.size() + " " + copy);`, ['1 [x]', '2 [x, y]', 'UnsupportedOperationException', '0 []'], 0, 'copyOf holds its own snapshot.'],
  ['o', `List<Integer> l = List.of(1, 2);
System.out.println(List.copyOf(l) == l);`, ['true', 'false', 'NullPointerException', 'Does not compile'], 0, 'copyOf returns an already-immutable list unchanged.'],
  ['o', `try {
    System.out.println(List.of(1, 2).contains(null));
} catch (NullPointerException e) {
    System.out.println("NPE");
}`, ['false', 'true', 'NPE', 'null'], 2, 'List.of rejects null even as a query argument.'],
  ['o', `List<String> l = Stream.of("a", null, "b").toList();
System.out.println(l.size() + " " + l.contains(null));`, ['2 false', '3 true', 'NPE', '3 false'], 1, 'Stream.toList keeps nulls.'],
  ['o', `List<String> l = Stream.of("a", "b").toList();
try {
    l.add("c");
} catch (UnsupportedOperationException e) {
    System.out.print("UOE ");
}
System.out.println(l);`, ['[a, b, c]', 'UOE [a, b]', 'UOE [a, b, c]', '[a, b]'], 1, 'toList() returns an unmodifiable list.'],
  ['o', `List<String> l = new ArrayList<>(Collections.nCopies(3, "-"));
l.set(1, "+");
System.out.println(String.join("", l));`, ['---', '-+-', '+--', 'UnsupportedOperationException'], 1, 'Copying nCopies into an ArrayList makes it mutable.'],
  ['o', `List<int[]> l = List.of(new int[]{1, 2});
l.get(0)[0] = 9;
System.out.println(l.get(0)[0] + " " + l.size());`, ['1 1', '9 1', 'UnsupportedOperationException', '9 2'], 1, 'The list is immutable; the array inside is not.'],
  ['o', `List<Integer> l = new ArrayList<>(List.of(3, 1, 2));
Collections.sort(l, Collections.reverseOrder());
Collections.swap(l, 0, 2);
System.out.println(l);`, ['[1, 2, 3]', '[3, 2, 1]', '[2, 1, 3]', '[1, 3, 2]'], 0, 'Sorted descending [3, 2, 1], then the ends are swapped.'],
  ['t', 'What is the difference between an unmodifiable collection and an immutable collection?', 'An unmodifiable view such as Collections.unmodifiableList(src) is a wrapper that forwards reads to src and throws UnsupportedOperationException on writes made through it. It holds no data of its own, so changes made to src by whoever owns it are visible through the view, and iterating it while src changes can throw ConcurrentModificationException.\nAn immutable collection, from List.of, List.copyOf, Stream.toList or Collectors.toUnmodifiableList, owns its elements and offers no way to change them, so it never changes after construction and can be shared freely, including across threads. Both kinds are only shallowly immutable: mutable element objects inside can still change.'],
  ['t', 'What rules do List.of, Set.of and Map.of follow?', 'They return immutable, compact collections (Java 9). Any mutator throws UnsupportedOperationException. They reject null: null elements, keys or values throw NullPointerException at creation, and even contains(null) or indexOf(null) throws. Set.of and Map.of throw IllegalArgumentException for duplicate elements or keys in the call.\nList.of keeps the given order. Set.of and Map.of have unspecified iteration order, randomised per JVM run to stop code from depending on it. They are value-based, so identity operations (==, synchronized) should not be used on them. Map.of takes up to 10 key-value pairs; Map.ofEntries(Map.entry(k, v), ...) handles more.'],
  ['t', 'Compare Collectors.toList(), Collectors.toUnmodifiableList() and Stream.toList().', 'Collectors.toList() (Java 8) makes no promise about the list’s type, mutability, serializability or thread safety; in current JDKs it returns an ArrayList, so code that adds to it works but relies on an implementation detail. If you need a mutable result, use Collectors.toCollection(ArrayList::new).\nCollectors.toUnmodifiableList() (Java 10) returns an immutable list and throws NullPointerException on null elements. Stream.toList() (Java 16) returns an unmodifiable list that does allow nulls, and it is shorter to write. Replacing collect(Collectors.toList()) with toList() is safe only if no caller mutates the result.'],
  ['t', 'Why might returning Collections.unmodifiableList(field) from a getter be insufficient?', 'It prevents callers from writing, but it does not give them a stable value. The view is live: any later change by the owning object shows up in every reference callers kept, which surprises callers that cached it. If the owner mutates the list while a caller iterates the view, the caller gets ConcurrentModificationException, and if different threads are involved there is no synchronization at all.\nReturning List.copyOf(field) gives a snapshot that never changes and is safe to share, at O(n) per call. Better still, keep the field itself immutable and replace it on updates (field = List.copyOf(newContents)), so the getter can return the field directly with no copying and no aliasing.'],
  ['t', 'Explain Collections.binarySearch and how to use its return value.', 'binarySearch(list, key) and binarySearch(list, key, comparator) perform a binary search on a list that must already be sorted in the same order; otherwise the result is undefined. It is O(log n) comparisons; RandomAccess lists use index access, large sequential lists use a ListIterator.\nIt returns the index of a matching element (any one of them if there are duplicates) or, if the key is absent, -(insertionPoint) - 1, where insertionPoint is where the key would be inserted to keep the list sorted. The result is negative exactly when the key is missing, and -r - 1 recovers the insertion point: list.add(-r - 1, key) inserts while keeping the list sorted.'],
  ['t', 'What is shallow immutability and how do you get deeper immutability?', 'An immutable collection freezes its structure: elements cannot be added, removed or replaced. It does not freeze the elements themselves. List.of(new StringBuilder("a")) is immutable, yet get(0).append("b") changes what the list shows; a record holding a caller’s ArrayList can be changed through that caller’s reference.\nFor deeper immutability, use immutable element types (String, wrappers, java.time types, records whose fields are themselves immutable), and copy mutable inputs on construction: record Team(List<String> members) { Team { members = List.copyOf(members); } }. Mutable elements need their own defensive copies. Immutable objects are then safe to share between threads and to use as map keys.'],
  ['t', 'When would you use Collections.synchronizedList, and what are its limits?', 'synchronizedList wraps a list so that each method call holds a lock on a mutex (the wrapper itself by default). It is a quick way to make occasional access from several threads safe for single operations, such as a log list appended to by worker threads.\nIts limits: compound operations (check-then-act, put-if-absent) need an external synchronized block on the list; iteration must be inside synchronized (list) { ... } or it can throw ConcurrentModificationException; and every call contends on one lock, which scales poorly. For read-mostly lists CopyOnWriteArrayList is better, for maps ConcurrentHashMap, and for handoff between threads a BlockingQueue.'],
  ['t', 'What do Collections.emptyList(), singletonList() and nCopies() return, and why use them?', 'emptyList(), emptySet() and emptyMap() return shared immutable empty instances, so returning an empty result costs no allocation and avoids returning null. singletonList(x), singleton(x) and singletonMap(k, v) are immutable one-element collections that are smaller than an ArrayList and, unlike List.of, accept null. nCopies(n, x) is an immutable list that stores one reference and reports it n times.\nAll throw UnsupportedOperationException on mutation. They are useful for return values and constants, and nCopies is handy for pre-filling: new ArrayList<>(Collections.nCopies(n, 0)) gives a mutable list of n zeros. In new code List.of() and List.of(x) are usually preferred unless null is needed.'],
  ['t', 'How do you design an API that takes and returns collections safely?', 'Accept the most general type that works (Collection<? extends T>, Iterable<T>, or List<T> when order or indexes matter), and if the object keeps the data, copy it on the way in with List.copyOf so later changes by the caller cannot affect you and nulls are rejected early.\nReturn immutable collections (List.copyOf, List.of, Stream.toList) or empty ones, never null, and document that the result is unmodifiable. Callers who need to change it copy it into their own ArrayList, which makes ownership explicit. Avoid returning Arrays.asList (callers can set elements into your array) and avoid returning live views unless callers explicitly need live data.'],
  ['t', 'Why are List.of collections null-hostile while Stream.toList allows nulls?', 'The Java 9 factories were designed as a clean, safe default for literal collections: nulls in a literal are almost always bugs, rejecting them keeps the implementation simpler and faster (no null checks in equals or hashing paths), and contains(null) throws for consistency. The same rules were carried over to List.copyOf and Collectors.toUnmodifiableList in Java 10.\nStream.toList in Java 16 had a different goal: be a drop-in, shorter replacement for collect(Collectors.toList()) in the common case, and streams legitimately produce nulls (for example map() returning null). Rejecting them would have broken many migrations, so its list allows nulls while still being unmodifiable.'],
  ['c', 'Defensive copies in a record', 'Write `record Playlist(String name, java.util.List<String> songs)` whose compact constructor rejects a null or blank name (`IllegalArgumentException`) and stores an immutable copy of `songs` (so later changes to the caller’s list are not visible and `songs().add` throws). Add `Playlist with(String song)` returning a new Playlist with the song appended.', `record Playlist(String name, java.util.List<String> songs) {
    Playlist with(String song) {
        songs.add(song);
        return this;
    }
}`, `List<String> mine = new ArrayList<>(List.of("intro"));
Playlist p = new Playlist("road", mine);
mine.add("outro");
checkEq(List.of("intro"), p.songs(), "copy on construction");
boolean uoe = false;
try { p.songs().add("x"); } catch (UnsupportedOperationException e) { uoe = true; }
check(uoe, "songs() immutable");
Playlist q = p.with("bridge");
checkEq(List.of("intro", "bridge"), q.songs(), "with appends");
checkEq(List.of("intro"), p.songs(), "original unchanged");
boolean iae = false;
try { new Playlist(" ", List.of()); } catch (IllegalArgumentException e) { iae = true; }
check(iae, "blank name rejected");`, `record Playlist(String name, java.util.List<String> songs) {
    Playlist {
        if (name == null || name.isBlank()) throw new IllegalArgumentException("name");
        songs = java.util.List.copyOf(songs);
    }
    Playlist with(String song) {
        java.util.List<String> next = new java.util.ArrayList<>(songs);
        next.add(song);
        return new Playlist(name, next);
    }
}`],
  ['c', 'Sorted insert with binarySearch', 'Write `class SortedBag` keeping an `ArrayList<Integer>` always in ascending order: `void add(int x)` inserts at the position found by `Collections.binarySearch` (duplicates allowed), `boolean contains(int x)` uses binarySearch too, and `java.util.List<Integer> items()` returns an unmodifiable snapshot.', `class SortedBag {
    private final java.util.List<Integer> items = new java.util.ArrayList<>();
    void add(int x) { items.add(x); }
    boolean contains(int x) { return java.util.Collections.binarySearch(items, x) >= 0; }
    java.util.List<Integer> items() { return items; }
}`, `SortedBag b = new SortedBag();
for (int x : new int[]{5, 1, 4, 1, 9}) b.add(x);
checkEq(List.of(1, 1, 4, 5, 9), b.items(), "kept sorted");
check(b.contains(4) && b.contains(9) && !b.contains(2), "contains");
List<Integer> snap = b.items();
b.add(0);
checkEq(5, snap.size(), "snapshot does not change");
boolean uoe = false;
try { b.items().add(3); } catch (UnsupportedOperationException e) { uoe = true; }
check(uoe, "items() unmodifiable");`, `class SortedBag {
    private final java.util.List<Integer> items = new java.util.ArrayList<>();
    void add(int x) {
        int r = java.util.Collections.binarySearch(items, x);
        items.add(r < 0 ? -r - 1 : r, x);
    }
    boolean contains(int x) { return java.util.Collections.binarySearch(items, x) >= 0; }
    java.util.List<Integer> items() { return java.util.List.copyOf(items); }
}`],
  ['c', 'Group into immutable lists', 'Write `class Groups` with `static java.util.Map<Integer, java.util.List<String>> byLength(java.util.List<String> words)` returning a map from word length to the words of that length in original order. Keys must iterate in ascending order, and both the map and every list must be unmodifiable.', `class Groups {
    static java.util.Map<Integer, java.util.List<String>> byLength(java.util.List<String> words) {
        java.util.Map<Integer, java.util.List<String>> m = new java.util.HashMap<>();
        for (String w : words) m.computeIfAbsent(w.length(), k -> new java.util.ArrayList<>()).add(w);
        return m;
    }
}`, `Map<Integer, List<String>> g = Groups.byLength(List.of("bb", "a", "cc", "ddd", "e"));
checkEq("{1=[a, e], 2=[bb, cc], 3=[ddd]}", g.toString(), "grouped and sorted");
boolean listLocked = false, mapLocked = false;
try { g.get(1).add("z"); } catch (UnsupportedOperationException e) { listLocked = true; }
try { g.put(9, List.of()); } catch (UnsupportedOperationException e) { mapLocked = true; }
check(listLocked, "lists unmodifiable");
check(mapLocked, "map unmodifiable");`, `class Groups {
    static java.util.Map<Integer, java.util.List<String>> byLength(java.util.List<String> words) {
        java.util.Map<Integer, java.util.List<String>> m = new java.util.TreeMap<>();
        for (String w : words) m.computeIfAbsent(w.length(), k -> new java.util.ArrayList<>()).add(w);
        m.replaceAll((k, v) -> java.util.List.copyOf(v));
        return java.util.Collections.unmodifiableMap(m);
    }
}`],
],
};
