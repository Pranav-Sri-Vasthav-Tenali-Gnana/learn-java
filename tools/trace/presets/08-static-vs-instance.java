// title: Static vs instance fields
// A static field lives once, with the class. Each object gets its own copy of every instance field.
public class Main {
    static class Counter {
        static int created = 0;
        int clicks = 0;
        Counter() { created++; }
        void click() { clicks++; }
    }

    public static void main(String[] args) {
        Counter a = new Counter();
        Counter b = new Counter();
        a.click();
        a.click();
        b.click();
        System.out.println(a.clicks + " " + b.clicks + " " + Counter.created);
    }
}
