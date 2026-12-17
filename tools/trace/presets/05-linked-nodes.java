// title: Objects pointing to objects
// A hand-made linked list: each Node holds a value and an arrow to the next Node.
public class Main {
    static class Node {
        int value;
        Node next;
        Node(int value, Node next) { this.value = value; this.next = next; }
    }

    public static void main(String[] args) {
        Node head = new Node(3, null);
        head = new Node(2, head);
        head = new Node(1, head);
        Node cur = head;
        int sum = 0;
        while (cur != null) {
            sum += cur.value;
            cur = cur.next;
        }
        head.next = head.next.next; // unlink the middle node: nothing points to it now
        System.out.println(sum + " " + head.next.value);
    }
}
