// title: Records, == and equals
// Two records with the same components are equal() but are still two objects. == compares arrows.
import java.util.*;

public class Main {
    record Point(int x, int y) {}

    public static void main(String[] args) {
        Point p = new Point(1, 2);
        Point q = new Point(1, 2);
        Point r = p;
        Set<Point> set = new HashSet<>();
        set.add(p);
        set.add(q);   // equal to p: not added again
        System.out.println((p == q) + " " + p.equals(q) + " " + (p == r) + " " + set.size());
    }
}
