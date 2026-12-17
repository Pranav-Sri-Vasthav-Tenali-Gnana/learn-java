// title: Primitives vs references
// An int variable holds the value; an object variable holds an arrow to the object. Copying copies what the variable holds.
int a = 5;
int b = a;          // copies the number
b++;
int[] xs = {1, 2, 3};
int[] ys = xs;      // copies the arrow: one array, two names
ys[0] = 99;
int[] zs = xs.clone(); // a new array with equal contents
zs[1] = -1;
System.out.println(a + " " + b);
System.out.println(Arrays.toString(xs) + " " + Arrays.toString(zs));
