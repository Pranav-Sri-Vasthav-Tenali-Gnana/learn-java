// title: ArrayList grows its array
// An ArrayList is a wrapper around an Object[]; when it is full, add() copies everything into a bigger array.
List<String> names = new ArrayList<>(2);
names.add("Ada");
names.add("Linus");
names.add("Grace");   // capacity 2 is full: a new array of 3 is allocated
names.remove(0);      // later elements shift left
System.out.println(names + " size=" + names.size());
