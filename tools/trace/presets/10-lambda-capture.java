// title: Lambdas capture values
// A lambda is an object. It copies the (effectively final) locals it uses into its own fields.
int base = 10;
List<Integer> seen = new ArrayList<>();
Function<Integer, Integer> add = x -> x + base;
Consumer<Integer> log = x -> seen.add(x);
log.accept(add.apply(1));
log.accept(add.apply(5));
System.out.println(seen);
