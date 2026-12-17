// title: HashMap and boxing
// Keys and values are objects: ints are boxed to Integer. Small Integers (-128..127) come from a cache.
Map<String, Integer> stock = new HashMap<>();
stock.put("apple", 3);
stock.put("pear", 5);
stock.merge("apple", 2, Integer::sum);
Integer a = 127, b = 127, c = 1000, d = 1000;
System.out.println(stock.get("apple") + " " + (a == b) + " " + (c == d) + " " + c.equals(d));
