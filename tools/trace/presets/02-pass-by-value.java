// title: Pass-by-value and swap
// Each call gets its own frame with copies of the arguments. Mutating through a copy is visible; reassigning it is not.
public class Main {
    static class Box { int v; Box(int v) { this.v = v; } }

    static void bump(Box b) { b.v++; }
    static void swap(Box x, Box y) { Box t = x; x = y; y = t; }

    public static void main(String[] args) {
        Box one = new Box(1);
        Box two = new Box(2);
        bump(one);
        swap(one, two);
        System.out.println(one.v + " " + two.v);
    }
}
