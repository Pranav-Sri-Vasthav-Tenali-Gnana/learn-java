import { lesson } from '../mk.js';
export default {
'sockets-tcp-udp': lesson({
  min: 23,
  learn: ['Write a TCP server and client with `ServerSocket` and `Socket`', 'Explain why TCP has no message boundaries and add framing yourself', 'Serve many clients: one thread each, pools, virtual threads', 'Set connect and read timeouts, and know what each exception means', 'Send datagrams with `DatagramSocket` and cope with loss', 'Shut down connections and servers cleanly'],
  met: ['Threads', 'Blocks in', 'Guarantee'],
  boxes: [['client', 'Client', 'user', 'new Socket(host, port)'], ['kernel', 'TCP in the OS', 'layers', 'buffers, retransmission'], ['server', 'ServerSocket', 'server', 'listen + accept'], ['worker', 'Handler', 'gear', 'one per connection']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'CONNECTION', c: ['bind :9000 → listen → accept() waits', 'connect → SYN, SYN-ACK, ACK → backlog', 'accept() returns a new Socket for this client'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What lies beneath every HTTP call and database query?',
      p: ['Tomcat, JDBC drivers, Kafka clients and Redis libraries all end at the same place: a **socket**, the operating system’s handle for one end of a network connection. Java has wrapped it since 1.0 in `java.net`. You seldom write socket code at work, but its behaviour reaches you daily, as `Connection refused`, `Connection reset`, `Read timed out` or a thread dump full of `socketRead0`.',
        'This lesson builds an echo server and a small chat, and uses them to explain what the JDK does not tell you: where data waits, why a message can arrive in two halves, why a missing timeout stops a whole service, and how virtual threads brought back the simplest server design.'],
      c: ['key', 'A TCP connection is identified by four values: source IP and port, destination IP and port.'], on: ['client', 'kernel', 'server'], f: [['client', 'kernel', 'good', ''], ['kernel', 'server', 'good', '']], o: { mem: { hl: [0] } }, note: 'try (Socket s = new Socket("localhost", 9000)) { … }', m: ['-', '-', '-'], hub: [['rest', 'dns-tcp-tls']] },
    { tag: 'CONCEPT', n: 'Server', h: '`ServerSocket`: listen, accept, repeat',
      p: ['`new ServerSocket(9000)` binds the port and starts listening. `accept()` blocks until a client is there and returns a **new** `Socket` for this one connection; the `ServerSocket` only hands out sockets and goes on listening. All accepted connections share local port 9000; the OS tells them apart by the client’s address and port. Port `0` means “choose a free one”, which is ideal for tests.',
        'The handshake (SYN, SYN-ACK, ACK) is done by the **operating system**, not by your code. Finished connections wait in the backlog, 50 by default, until `accept()` collects them. A client can therefore connect and even send although your program is busy. If the backlog is full, further attempts time out or are refused, depending on the system.'],
      c: ['key', 'accept() returns a new socket per client. The ServerSocket itself never transfers data.'], on: ['server', 'worker'], f: [['server', 'worker', 'good', 'Socket']], o: { mem: { hl: [0, 1, 2] } }, note: 'try (ServerSocket server = new ServerSocket(0)) { int port = server.getLocalPort(); … }', m: ['1', 'accept()', '-'], v: 'Java 1.0' },
    { tag: 'CONCEPT', n: 'Client and streams', h: 'A socket is two streams',
      p: ['`new Socket(host, port)` resolves the name, performs the handshake and returns when the connection stands. Then `getInputStream()` and `getOutputStream()` give the two independent directions. You know the rest from `java.io`: wrap in buffers, name the charset, flush. A forgotten `flush()` is the most common beginner’s error, as both sides then wait for each other.',
        '`write` returns as soon as the bytes lie in the **send buffer** of the OS. That does not mean that the other side received, let alone processed, them. If you need certainty, the protocol must contain a reply. If the receiver reads too slowly, its buffer fills, TCP tells the sender to stop, and finally `write` blocks: this is TCP’s flow control, a built-in backpressure.'],
      c: ['warn', 'A successful write() means “copied into the OS buffer”, not “arrived”.'], on: ['client', 'kernel'], f: [['client', 'kernel', 'good', 'write + flush']], o: { mem: { c: ['your byte[] → send buffer → network → receive buffer → read()', 'receive buffer full → sender’s write() blocks', 'only an answer proves processing'], hl: [1, 2] } }, note: 'new PrintWriter(new OutputStreamWriter(s.getOutputStream(), UTF_8), true)   // autoflush on println', m: ['1', 'read(), write()', 'ordered, no loss'] },
    { tag: 'THEORY', n: 'Byte stream', h: 'TCP knows no messages',
      p: ['TCP guarantees that bytes arrive complete, in order and once, as long as the connection lives. It does **not** guarantee that a `write` of 100 bytes corresponds to a `read` of 100. Two small writes may be joined, a large one arrives in pieces. On localhost it almost always fits, so tests pass, and it fails in production with real distances.',
        'A protocol therefore needs **framing**. Either a delimiter: `readLine()` with a newline, as in Redis or SMTP. Or a **length prefix**: four bytes with the size, then the payload, read with `readFully` or `readNBytes(n)`, as in Kafka and HTTP/2. Check the length against a maximum before you allocate an array, or a single malicious header takes 2 GB of heap.'],
      c: ['key', 'One write is not one read. Every TCP protocol needs delimiters or length prefixes.'], on: ['kernel'], bad: ['worker'], o: { mem: { c: ['write("HEL") write("LO")  → read() may give "HELLO" or "H" + "ELLO"', 'delimiter:  HELLO\\n', 'length:     00 00 00 05 H E L L O'], hl: [0] } }, note: 'int len = in.readInt(); if (len < 0 || len > MAX) throw …; byte[] body = in.readNBytes(len);', m: ['-', 'read()', 'bytes, not messages'] },
    { tag: 'PROBLEM', n: 'One at a time', h: 'The first version serves only one client',
      p: ['`while (true) { Socket s = server.accept(); handle(s); }` works in the demo on your desk. The second client, however, waits until the first has gone, since `handle` blocks in `read()` and nobody calls `accept()`. A client that connects and sends nothing stops the service for all. An attacker needs a single connection.',
        'The obvious answer is a thread per connection. `new Thread(() -> handle(s)).start()` works for a hundred clients. A platform thread, however, reserves up to 1 MB of stack and costs about 50 to 100 µs to create, so ten thousand connections mean gigabytes of address space and constant switching. This “C10k problem” led to thread pools and non-blocking I/O.'],
      c: ['warn', 'Never call accept() and handle() in the same thread one after the other.'], bad: ['server', 'worker'], o: { mem: { c: ['client 1 connected, sends nothing → handle() blocks in read()', 'client 2 waits in the backlog …', 'client 3 waits in the backlog …'], hl: [0] } }, note: 'while (true) { Socket s = server.accept(); handle(s); }   // ✗', m: ['1', 'read()', '-'] },
    { tag: 'SOLUTION', n: 'Virtual threads', h: 'One virtual thread per connection',
      p: ['Java 21 makes the simple design scalable: `Executors.newVirtualThreadPerTaskExecutor()` starts a **virtual thread** for each connection. If it blocks in `read()`, the JVM parks it and uses the carrier thread for others; internally the socket is set to non-blocking mode. A hundred thousand waiting connections cost a few hundred megabytes, and the code remains sequential and easy to debug.',
        'A fixed pool has a different effect: with 200 platform threads, 200 slow clients block everybody else. That is the **slowloris** attack. With virtual threads, the limit moves to memory, file descriptors and the systems behind. So restrict what is scarce, for instance database connections, with a `Semaphore`, and still set timeouts for each connection.'],
      c: ['tip', 'Since Java 21: blocking code + one virtual thread per connection. No callback, no pool size to guess.'], on: ['server', 'worker'], f: [['server', 'worker', 'good', 'submit']], o: { mem: { c: ['platform thread  ~1 MB stack, thousands', 'fixed pool       200 slow clients = standstill', 'virtual thread   ~1 KB+, hundreds of thousands'], hl: [2] } }, note: 'executor.submit(() -> handle(server.accept()));   // ✗ accept first, then submit', m: ['1 per client', 'parked', '-'], v: 'Java 21' },
    { tag: 'CODE', n: 'Timeouts', h: 'Two timeouts you must always set',
      p: ['By default a Java socket waits **for ever**. If the other side disappears without a goodbye, through a pulled cable, a crashed machine or a firewall that silently drops packets, `read()` never returns. A single dead partner system can tie up all worker threads in this way. Set both: `s.connect(address, 2000)` for establishing and `s.setSoTimeout(5000)` for each `read`.',
        'The read timeout counts for **one** `read` call, not for the entire reply. Whoever sends one byte every four seconds never triggers it. For an overall limit, calculate a deadline and set the remaining time before each read, or close the socket from another thread. After a `SocketTimeoutException` the connection still exists, but you no longer know what will arrive, so usually close it.'],
      c: ['key', 'No socket without a connect timeout and a read timeout. The default is infinite.'], on: ['client'], bad: ['kernel'], o: { mem: { c: ['connect(addr, 2000)   → SocketTimeoutException: Connect timed out', 'setSoTimeout(5000)    → SocketTimeoutException: Read timed out', 'default 0 = wait for ever'], hl: [2] } }, note: 'Socket s = new Socket(); s.connect(new InetSocketAddress(host, port), 2000); s.setSoTimeout(5000);', m: ['1', 'at most 5 s', '-'] },
    { tag: 'CASE', n: 'Reading errors', h: 'What each network exception tells you',
      p: ['**Connection refused**: the machine answered, but nobody listens on the port. Wrong port, or the service is not running; in a container, often a service bound only to `127.0.0.1`. **Connect timed out**: no answer at all, so a firewall, a wrong IP, or a full backlog. **UnknownHostException**: DNS. **BindException: Address already in use**: the port belongs to another process.',
        '**Connection reset**: the other side aborted with an RST packet, for instance because its process ended or it closed the socket with unread data. **Broken pipe**: you wrote to a connection already closed. `read()` returning **-1** is no error: the other side has finished properly. A frequent cause of resets is a load balancer that cut an idle connection after 60 seconds while your pool still believed it to be alive.'],
      c: ['tip', 'Refused = reached the host, no listener. Timed out = no answer. Reset = the peer aborted.'], bad: ['client', 'kernel'], o: { mem: { c: ['refused     host ✓  port ✗', 'timed out   packets vanish: firewall, wrong IP', 'reset       peer aborted, often an idle timeout', '-1          proper end'], hl: [0, 1, 2] } }, note: 'java.net.ConnectException: Connection refused', m: ['-', '-', '-'] },
    { tag: 'CONCEPT', n: 'Closing', h: 'End of stream, half-close and TIME_WAIT',
      p: ['`close()` ends both directions. `shutdownOutput()` ends only yours: the other side reads -1 and knows your request is complete, while you can still receive the reply. Always close sockets with try-with-resources; each one is a file descriptor, and leaks end in “Too many open files”. Connections in the state `CLOSE_WAIT` (visible with `netstat` or `ss`) nearly always mean: your program has forgotten `close()`.',
        'The side that closes first stays in **`TIME_WAIT`** for one to four minutes, so that late packets do not enter a new connection. A server that restarts immediately may then fail to bind; `setReuseAddress(true)` before the bind helps (default on Linux). Clients that open a new connection for each request run out of ports, which is one more reason for connection pools.'],
      c: ['key', 'Many CLOSE_WAIT sockets = you forgot close(). Many TIME_WAIT = too many short connections.'], on: ['client', 'kernel', 'worker'], o: { mem: { c: ['shutdownOutput() → peer reads -1, I can still read', 'CLOSE_WAIT  peer closed, I did not → bug', 'TIME_WAIT   I closed first → normal, 1–4 min'], hl: [1] } }, note: 's.shutdownOutput();   // “that was my request”', m: ['-', '-', '-'] },
    { tag: 'CASE', n: 'Chat server', h: 'A chat: shared state and one slow reader',
      p: ['A chat server keeps the output streams of all clients, for example in a `ConcurrentHashMap.newKeySet()`, and writes each message to everyone. Each client has a thread that reads. The demo does this with three clients. Two things need care: writes to one client come from several threads, so a complete line must be written under a lock; and a failed write must remove the client from the set.',
        'The subtle danger is a **slow reader**. If its receive buffer is full, `println` to it blocks, and with it the thread that is just distributing the message to everybody. One sleeping phone stops the chat. The solution is an own queue and writer thread per client, with a limited size: if the queue overflows, disconnect this client. Every message broker has to make exactly this decision.'],
      c: ['warn', 'Never write to many clients in one loop without isolating slow ones: a bounded queue per client.'], on: ['server', 'worker'], bad: ['client'], o: { mem: { c: ['broadcast → ana ✓ → ben (buffer full) … blocks → cleo waits', 'better: per client a bounded queue + writer thread', 'queue full → disconnect'], hl: [0] } }, note: 'for (PrintWriter out : clients) out.println(name + ": " + line);', m: ['1–2 per client', 'println!', '-'], hub: [['sys', 'realtime-push']] },
    { tag: 'CONCEPT', n: 'UDP', h: 'UDP: postcards in place of a phone call',
      p: ['`DatagramSocket` sends independent packets: no connection, no confirmation, no order. A packet arrives whole or not at all; it may also arrive twice or be overtaken. In return there is no handshake, and one socket talks to any number of partners. DNS, video calls, games, metrics (StatsD) and QUIC, the basis of HTTP/3, use it.',
        '`receive(packet)` blocks and fills your buffer. If the buffer is too small, the rest is **discarded silently**. Evaluate `packet.getLength()`, since the array may still contain old data. Reset the length before reuse. Keep payloads below about 1,200 bytes to avoid fragmentation on the way; the theoretical maximum is 65,507 for IPv4. If you need reliability, add numbers, acknowledgements and repetition yourself, or use TCP.'],
      c: ['key', 'UDP keeps message boundaries but guarantees neither arrival nor order.'], on: ['client', 'server'], f: [['client', 'server', 'good', 'datagram']], o: { mem: { c: ['one send = one receive, or none', 'buffer too small → the rest is lost', 'set setSoTimeout, or receive() waits for ever'], hl: [0, 1] } }, note: 'String s = new String(p.getData(), p.getOffset(), p.getLength(), UTF_8);', m: ['1 for all', 'receive()', 'none'] },
    { tag: 'TRADE-OFF', n: 'Options and tuning', h: 'Nagle, keep-alive and when not to write sockets',
      p: ['**`setTcpNoDelay(true)`** switches off Nagle’s algorithm, which holds back small packets until the previous one is confirmed. Together with delayed acknowledgements it can add 40 ms to request–response protocols, so HTTP clients and drivers disable it. **`setKeepAlive(true)`** lets the OS probe idle connections, though only after two hours by default; heartbeats in the protocol are better.',
        'Write your own protocol only with a good reason: you would have to solve encryption, authentication, versioning, limits and monitoring again. HTTP, gRPC or a broker have all that. Sockets remain the right tool for devices with a fixed binary protocol, for proxies, for learning, and for `ServerSocket(0)` in a test that needs a free port.'],
      c: ['tip', 'Understand sockets to diagnose problems; build on HTTP, gRPC or a broker to ship features.'], on: ['client', 'server', 'worker'], o: { mem: { c: ['TCP_NODELAY  small requests without delay', 'SO_KEEPALIVE  OS probe, default after 2 h', 'SO_RCVBUF / SO_SNDBUF  only for fast, distant links'], hl: [0] } }, note: 's.setTcpNoDelay(true);', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Sockets in one table',
      p: ['`accept()` returns a socket per client, a socket consists of two byte streams, and messages need framing. One virtual thread per connection scales well, provided that timeouts and limits exist. The exception text reveals whether the host, the port or the peer is the problem.',
        'For interviews: explain why a read can return half a message, distinguish “refused” from “timed out”, name the two timeouts, and compare TCP and UDP. The next lesson solves the many-connections problem in another way, with a single thread and a `Selector`, the mechanism inside Netty.'],
      c: ['key', 'Framing, timeouts, close, one thread per connection: four things every socket program needs.'], on: ['client', 'kernel', 'server', 'worker'], note: 'ServerSocket · Socket · DatagramSocket · setSoTimeout', m: ['1 per client', 'read / accept', 'TCP: order'],
      table: [['Symptom', 'Meaning', 'First check'], ['Connection refused', 'no listener on the port', 'service running? bound to 0.0.0.0?'], ['Connect timed out', 'no answer', 'firewall, IP, backlog'], ['Read timed out', 'connected, reply too slow', 'peer’s thread dump'], ['Connection reset', 'peer aborted', 'idle timeout of a proxy, crash'], ['read() = -1', 'peer closed properly', 'normal'], ['Half a message', 'TCP is a byte stream', 'framing, readNBytes'], ['Many CLOSE_WAIT', 'missing close()', 'try-with-resources'], ['Address already in use', 'port occupied', 'other process, TIME_WAIT']] },
  ],
  code: { title: 'JAVA', name: 'Echo.java', noviz: true, local: 'it opens real sockets, which the browser JVM cannot do', src: `import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.*;

public class Main {
    // framing: 4-byte length, then UTF-8 text
    static void send(DataOutputStream out, String s) throws IOException {
        byte[] b = s.getBytes(StandardCharsets.UTF_8);
        out.writeInt(b.length);
        out.write(b);
        out.flush();
    }
    static String receive(DataInputStream in) throws IOException {
        int len = in.readInt();
        if (len < 0 || len > 1_000) {
            System.out.println("server: frame of " + len + " bytes refused");
            throw new IOException("frame too large");
        }
        return new String(in.readNBytes(len), StandardCharsets.UTF_8);
    }

    static void handle(Socket s) {
        try (s) {
            s.setSoTimeout(2_000);
            DataInputStream in = new DataInputStream(new BufferedInputStream(s.getInputStream()));
            DataOutputStream out = new DataOutputStream(new BufferedOutputStream(s.getOutputStream()));
            while (true) send(out, "echo " + receive(in));
        } catch (IOException e) {
            // EOFException: the client has finished, normal; others: connection lost or bad frame
        }
    }

    public static void main(String[] args) throws Exception {
        try (ServerSocket server = new ServerSocket(0);                       // 0 = any free port
             ExecutorService pool = Executors.newVirtualThreadPerTaskExecutor()) {
            int port = server.getLocalPort();
            pool.submit(() -> {
                while (true) {
                    Socket s = server.accept();                               // ends with an exception on close()
                    pool.submit(() -> handle(s));
                }
            });

            // two clients at the same time; the first one is idle and does not disturb the second
            try (Socket idle = new Socket("localhost", port); Socket s = new Socket("localhost", port)) {
                DataOutputStream out = new DataOutputStream(s.getOutputStream());
                DataInputStream in = new DataInputStream(s.getInputStream());
                send(out, "hello"); send(out, "Zoë");
                System.out.println(receive(in) + " | " + receive(in));
            }

            // a message that arrives in two halves is still one message
            try (Socket s = new Socket("localhost", port)) {
                OutputStream raw = s.getOutputStream();
                raw.write(new byte[] {0, 0, 0, 5, 'H', 'E'}); raw.flush();
                Thread.sleep(50);
                raw.write("LLO".getBytes()); raw.flush();
                System.out.println(receive(new DataInputStream(s.getInputStream())));
            }

            // a lying length prefix
            try (Socket s = new Socket("localhost", port)) {
                new DataOutputStream(s.getOutputStream()).writeInt(2_000_000_000);
                System.out.println("client: end of stream " + s.getInputStream().read());
            }
            server.close();
        }

        // what the exceptions mean
        int free;
        try (ServerSocket probe = new ServerSocket(0)) { free = probe.getLocalPort(); }
        try { new Socket("127.0.0.1", free).close(); } catch (ConnectException e) { System.out.println("ConnectException: nobody listens"); }
        try (ServerSocket silent = new ServerSocket(0); Socket s = new Socket("localhost", silent.getLocalPort())) {
            s.setSoTimeout(100);
            s.getInputStream().read();
        } catch (SocketTimeoutException e) { System.out.println("SocketTimeoutException: " + e.getMessage()); }
    }
}`, out: `echo hello | echo Zoë
echo HELLO
server: frame of 2000000000 bytes refused
client: end of stream -1
ConnectException: nobody listens
SocketTimeoutException: Read timed out` },
  codes: [
    { title: 'JAVA', name: 'Chat.java', noviz: true, local: 'it opens real sockets, which the browser JVM cannot do', src: `import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.*;

public class Main {
    // each client has a bounded queue and a writer thread, so a slow reader cannot stop the others
    static class Client {
        final BlockingQueue<String> queue = new ArrayBlockingQueue<>(100);
        final Socket socket;
        Client(Socket s) { socket = s; }
        void offer(String line) {
            if (!queue.offer(line)) try { socket.close(); } catch (IOException ignored) { }      // too slow: out
        }
    }
    static final Set<Client> clients = ConcurrentHashMap.newKeySet();

    static void serve(Socket s) {
        Client me = new Client(s);
        Thread writer = Thread.ofVirtual().start(() -> {
            try (PrintWriter out = new PrintWriter(new OutputStreamWriter(s.getOutputStream(), StandardCharsets.UTF_8), true)) {
                while (true) out.println(me.queue.take());
            } catch (InterruptedException | IOException e) { /* finished */ }
        });
        try (BufferedReader in = new BufferedReader(new InputStreamReader(s.getInputStream(), StandardCharsets.UTF_8))) {
            String name = in.readLine();
            clients.add(me);
            me.offer("welcome " + name);
            for (String line; (line = in.readLine()) != null; )
                for (Client c : clients) c.offer(name + ": " + line);
        } catch (IOException e) { /* connection lost */ } finally {
            clients.remove(me);
            writer.interrupt();
        }
    }

    record Peer(Socket s, PrintWriter out, BufferedReader in) {
        static Peer join(int port, String name) throws IOException {
            Socket s = new Socket("localhost", port);
            Peer p = new Peer(s, new PrintWriter(new OutputStreamWriter(s.getOutputStream(), StandardCharsets.UTF_8), true),
                new BufferedReader(new InputStreamReader(s.getInputStream(), StandardCharsets.UTF_8)));
            p.out.println(name);
            System.out.println(p.in.readLine());
            return p;
        }
    }

    public static void main(String[] args) throws Exception {
        ServerSocket server = new ServerSocket(0);
        Thread.ofVirtual().start(() -> {
            try { while (true) { Socket s = server.accept(); Thread.ofVirtual().start(() -> serve(s)); } } catch (IOException e) { /* closed */ }
        });
        Peer ana = Peer.join(server.getLocalPort(), "ana"), ben = Peer.join(server.getLocalPort(), "ben"), cleo = Peer.join(server.getLocalPort(), "cleo");
        ana.out.println("hi all");
        for (Peer p : List.of(ana, ben, cleo)) System.out.println("  got " + p.in.readLine());
        ben.s.close();                                                 // leaves without a word
        cleo.out.println("bye");
        System.out.println("  got " + ana.in.readLine());
        server.close(); ana.s.close(); cleo.s.close();
    }
}`, out: `welcome ana
welcome ben
welcome cleo
  got ana: hi all
  got ana: hi all
  got ana: hi all
  got cleo: bye` },
    { title: 'JAVA', name: 'Udp.java', noviz: true, local: 'it opens real sockets, which the browser JVM cannot do', src: `import java.net.*;
import java.nio.charset.StandardCharsets;

public class Main {
    public static void main(String[] args) throws Exception {
        try (DatagramSocket server = new DatagramSocket(0, InetAddress.getLoopbackAddress()); DatagramSocket client = new DatagramSocket()) {
            server.setSoTimeout(2_000);
            for (String msg : new String[] {"temperature=21", "ok"}) {
                byte[] b = msg.getBytes(StandardCharsets.UTF_8);
                client.send(new DatagramPacket(b, b.length, server.getLocalSocketAddress()));
            }
            byte[] buf = new byte[8];                                   // too small for the first message
            DatagramPacket p = new DatagramPacket(buf, buf.length);
            for (int i = 0; i < 2; i++) {
                p.setLength(buf.length);
                server.receive(p);
                System.out.println("right: " + new String(p.getData(), 0, p.getLength(), StandardCharsets.UTF_8)
                    + "   wrong: " + new String(p.getData(), StandardCharsets.UTF_8));
            }
            client.setSoTimeout(100);
            try { client.receive(p); } catch (SocketTimeoutException e) { System.out.println("no answer: UDP does not tell you why"); }
        }
    }
}`, out: `right: temperat   wrong: temperat
right: ok   wrong: okmperat
no answer: UDP does not tell you why` },
  ],
  quiz: [
    ['The client calls `write` twice with 10 bytes each. What may one `read(buf)` of the server return?', ['Exactly 10', 'Any number from 1 to 20', 'Exactly 20'], 1, 'TCP is a byte stream without message boundaries.'],
    ['What does “Connection refused” mean?', ['The host answered, but nothing listens on that port', 'A firewall drops the packets', 'The read took too long'], 0, 'Dropped packets would lead to a timeout instead.'],
    ['What is the default read timeout of a `Socket`?', ['30 seconds', '2 minutes', 'None: it waits for ever'], 2, 'Set setSoTimeout on every socket.'],
  ],
  cheat: ['ServerSocket.accept() → new Socket per client; port 0 = free port.', 'TCP = ordered byte stream, no messages: use a delimiter or length prefix + readNBytes, check the maximum.', 'One virtual thread per connection (21); never accept and handle in the same thread.', 'Always: connect(addr, ms) and setSoTimeout(ms). Default = infinite.', 'refused = no listener; timed out = no answer; reset = peer aborted; -1 = proper end.', 'CLOSE_WAIT = missing close(); TIME_WAIT = normal after closing first.', 'UDP: whole datagrams, maybe lost, doubled or reordered; use getLength().'],
}),
'nio-selectors': lesson({
  min: 24,
  learn: ['Explain blocking, non-blocking and asynchronous I/O precisely', 'Write an event loop with `Selector`, `SelectionKey` and `SocketChannel`', 'Keep per-connection state, because reads and writes are partial', 'Use `OP_WRITE` correctly and avoid the 100% CPU bug', 'Describe how Netty, Tomcat NIO and Redis are built on this idea', 'Decide between an event loop and virtual threads'],
  met: ['Threads', 'Waits in', 'State lives in'],
  boxes: [['clients', 'Clients', 'user', '10,000 connections'], ['sel', 'Selector', 'filter', 'who is ready?'], ['loop', 'Event loop', 'clock', 'one thread'], ['state', 'Attachment', 'db', 'buffers per client']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'INTEREST → READY', c: ['OP_ACCEPT   a new client is waiting', 'OP_READ     bytes can be read', 'OP_WRITE    there is room in the send buffer', 'OP_CONNECT  an outgoing connection has been set up'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Can one thread serve ten thousand connections?',
      p: ['Most connections do nothing most of the time. A chat with 10,000 users has perhaps 50 messages per second, yet with blocking I/O it occupies 10,000 threads that are only waiting. Around the year 2000 that was beyond any server. The way out: let the **operating system** watch all connections, and ask it which of them have something to do.',
        'The system calls for this are `epoll` (Linux), `kqueue` (macOS) and the equivalent on Windows. Java covers them with `Selector` since 1.4. Netty, and with it gRPC, WebFlux, Elasticsearch and Cassandra’s driver, the network layers of Tomcat and Kafka, as well as nginx, Redis and Node.js outside Java, all work like this. After this lesson you will be able to read their architecture diagrams.'],
      c: ['key', 'A selector turns “one thread waits for one connection” into “one thread waits for all”.'], on: ['sel', 'loop'], f: [['clients', 'sel', 'good', ''], ['sel', 'loop', 'good', 'ready keys']], o: { mem: { hl: [0, 1] } }, note: 'selector.select();   for (SelectionKey key : selector.selectedKeys()) …', m: ['1', 'select()', '-'], v: 'Java 1.4' },
    { tag: 'THEORY', n: 'Three models', h: 'Blocking, non-blocking, asynchronous',
      p: ['**Blocking**: `read` waits until data are there. **Non-blocking**: `read` returns at once, with the number of bytes or **0** for “nothing at the moment”. Alone that would mean asking constantly; only together with **readiness notification** by the selector does it become efficient. **Asynchronous**: you start the operation and are notified when it is **finished** (`AsynchronousSocketChannel`, io_uring, Windows IOCP).',
        'The difference between the last two is a popular question. A selector says: “you can read now without waiting”, and you read yourself. Asynchronous I/O says: “the data are already in your buffer”. A second distinction: non-blocking describes the call, whereas synchronous/asynchronous describes who does the work. `select()` itself does block, but it waits for all connections together.'],
      c: ['key', 'Selector = readiness (“you may read”). Asynchronous I/O = completion (“it has been read”).'], on: ['clients', 'sel'], o: { mem: { c: ['blocking        read() waits                 1 thread per connection', 'non-blocking    read() → 0 = nothing yet     + Selector = readiness', 'asynchronous    callback with filled buffer   completion'], hl: [1] } }, note: 'channel.configureBlocking(false);   int n = channel.read(buf);   // > 0, 0 or -1', m: ['1', 'select()', '-'] },
    { tag: 'CONCEPT', n: 'Key objects', h: 'Channel, selector, key',
      p: ['A `SocketChannel` is the NIO form of a socket; switch it to non-blocking with `configureBlocking(false)`, otherwise `register` throws an `IllegalBlockingModeException`. `channel.register(selector, OP_READ, state)` returns a **`SelectionKey`**, the link between this channel and this selector. It contains the **interest set** (what you want to know), the **ready set** (what is now possible) and an attachment of your choice.',
        'There are four operations. `OP_ACCEPT` for the `ServerSocketChannel`, `OP_READ`, `OP_WRITE` and `OP_CONNECT` for a `SocketChannel`. They are bits, so you combine them with `|`. File channels cannot be registered: files count as always ready, and `FileChannel` does not extend `SelectableChannel`. Therefore event loops hand file access over to a separate thread pool.'],
      c: ['tip', 'Attach your connection object to the key: key.attachment() is the natural place for buffers and state.'], on: ['sel', 'state'], o: { mem: { c: ['server.register(selector, OP_ACCEPT)', 'client.register(selector, OP_READ, new Conn())', 'key.interestOps(OP_READ | OP_WRITE)'], hl: [1] } }, note: 'SelectionKey key = channel.register(selector, SelectionKey.OP_READ, new Conn());', m: ['1', 'select()', 'key.attachment()'] },
    { tag: 'CODE', n: 'The loop', h: 'The event loop: select, iterate, remove',
      p: ['`selector.select()` blocks until at least one registered channel is ready. Then go through `selectedKeys()` with an `Iterator`, and **remove** each key with `it.remove()`. The selector only adds to this set; if you forget to remove, a key remains there, and you process an event that no longer exists: `accept()` returns `null`, followed by a `NullPointerException`.',
        'Since Java 11 there is `selector.select(key -> handle(key))`, which takes care of this set. `select(timeout)` lets you perform periodic work, for example closing idle connections. If another thread wants something from the loop, such as registering a channel, it puts a task into a queue and calls `selector.wakeup()`. Netty’s `EventLoop.execute` works precisely like this.'],
      c: ['warn', 'Remove every key from selectedKeys() after handling it. The selector never does so itself.'], on: ['sel', 'loop'], f: [['sel', 'loop', 'good', 'selectedKeys']], o: { mem: { c: ['while (running) {', '    selector.select();', '    for (var it = selector.selectedKeys().iterator(); it.hasNext(); ) {', '        SelectionKey key = it.next(); it.remove();', '        …'], hl: [3] } }, note: 'selector.select(this::handle, 1000);   // Java 11: no set to clean up', m: ['1', 'select()', '-'], v: 'Java 11: select(Consumer)' },
    { tag: 'PROBLEM', n: 'Partial reads', h: 'Half a message: the state moves from the stack to an object',
      p: ['In blocking code, `readLine()` waits until the line is complete, and the position in the method **is** the state. In an event loop you must not wait. If only `HEL` has arrived, you put it into a buffer belonging to this connection, return to the loop and continue when the next event comes. Each protocol therefore becomes a **state machine**: “reading the header”, “reading 500 bytes of body, 320 of which are there”.',
        'The pattern with `ByteBuffer`: `read(buf)`, `flip()`, take out all complete messages, then `compact()`, which moves the incomplete rest to the beginning. `clear()` instead of `compact()` would lose it: one of the most common NIO bugs, and one that occurs only with certain packet sizes. Netty relieves you of it with ready-made decoders such as `LengthFieldBasedFrameDecoder`.'],
      c: ['key', 'After extracting complete messages call compact(), not clear(): the rest belongs to the next message.'], on: ['state', 'loop'], o: { mem: { c: ['event 1: "HEL"          → buffer "HEL", no message yet', 'event 2: "LO\\nWOR"      → message "HELLO", rest "WOR"', 'event 3: "LD\\n"         → message "WORLD"'], hl: [1] } }, note: 'buf.flip(); while (hasLine(buf)) handle(line(buf)); buf.compact();', m: ['1', 'select()', 'ByteBuffer per client'] },
    { tag: 'PROBLEM', n: 'Partial writes', h: '`write` may take only part of your data',
      p: ['`channel.write(buf)` copies as much as fits into the send buffer and returns the number, possibly **0**. With small replies everything fits, and tests pass. If a client reads slowly or the reply is large, part of it remains in your `ByteBuffer`. A loop `while (buf.hasRemaining()) channel.write(buf);` then spins at full load and, worse, stops all other clients.',
        'The right way: try to write immediately; if something is left, keep it and add **`OP_WRITE`** to the interest set. When the selector reports that there is room, continue writing, and **remove** `OP_WRITE` as soon as everything is out. A send buffer is nearly always writable; with permanent interest, `select()` returns at once again and again, giving 100% CPU without any traffic.'],
      c: ['warn', 'Register OP_WRITE only while data are waiting. Permanent interest makes the loop spin.'], bad: ['loop'], on: ['state'], o: { mem: { c: ['write(buf) → 65,536 of 200,000 bytes', 'rest stays in conn.out → interest |= OP_WRITE', 'all written → interest &= ~OP_WRITE'], hl: [1, 2] } }, note: 'key.interestOps(conn.out.hasRemaining() ? OP_READ | OP_WRITE : OP_READ);', m: ['1', 'select()', 'out buffer per client'] },
    { tag: 'CONCEPT', n: 'Connection end', h: '-1, exceptions and dead connections',
      p: ['If `read` returns **-1**, the other side has finished. Then close the channel; that also cancels the key. If you ignore the -1, the channel remains “readable” for ever, and the loop spins: the second classic cause of 100% CPU. An `IOException` (“Connection reset”) concerns one client only. Catch it **per key**, close this channel and go on; an exception escaping the loop would end the whole server.',
        'There is no read timeout here: `setSoTimeout` has no effect on channels. Remember the time of the last activity in each attachment, and check it regularly with `select(1000)`. Large servers use a *hashed wheel timer* for that, a ring of time slots, so that hundreds of thousands of timeouts cost next to nothing. Without such a check, dead connections collect until no file descriptor is left.'],
      c: ['key', 'Close on -1, catch per key, and implement idle timeouts yourself.'], on: ['loop'], bad: ['clients'], o: { mem: { c: ['n == -1 → key.cancel(); channel.close()', 'IOException → close this client only', 'last activity > 60 s → close'], hl: [0, 1, 2] } }, note: 'if (channel.read(buf) == -1) { channel.close(); return; }', m: ['1', 'select(1000)', 'lastSeen'] },
    { tag: 'PROBLEM', n: 'Never block', h: 'One slow handler stops everyone',
      p: ['There is one thread for all. If a handler takes 200 ms, because it queries a database, reads a file, waits for a lock or parses a huge JSON, then **all** connections wait 200 ms. The golden rule of every event loop, in Netty as in Node.js, reads: never block the loop. Even `System.out.println` to a slow terminal or a DNS query with `InetAddress.getByName` counts.',
        'Slow work goes to a pool of worker threads. The worker must not touch the key’s buffers directly, since these belong to the loop thread. It puts its result into a queue and calls `wakeup()`. To find culprits, Netty has `BlockedThreadChecker` in Vert.x and the tool BlockHound, which throws an exception on blocking calls in an event loop.'],
      c: ['warn', 'Blocking for 100 ms in the event loop delays every client by 100 ms.'], bad: ['loop', 'clients'], o: { mem: { c: ['loop: [A][B][ JDBC 200 ms ............ ][C][D]', 'C and D wait although they have nothing to do with it', 'instead: worker.submit(query) → results.add → wakeup()'], hl: [0, 2] } }, note: 'workers.submit(() -> { var r = query(); results.add(r); selector.wakeup(); });', m: ['1 + pool', '-', 'queue of results'] },
    { tag: 'SOLUTION', n: 'Clean stop', h: 'Stopping the loop: ask it, do not pull the plug',
      p: ['Only the loop thread should touch the selector’s key set. If another thread calls `selector.close()` while the loop is iterating over `selectedKeys()`, the close empties that set and the loop dies with a `ConcurrentModificationException`. The first version of this lesson’s demo did exactly that, and only in some runs. The sets are documented as not thread-safe.',
        'The right order: set a `volatile boolean running = false`, call `selector.wakeup()`, and let the loop leave `select()`, finish its pass and close all channels itself. `wakeup()` is one of the few methods intended for other threads; if it comes **before** `select()`, the next `select()` returns immediately, so no signal is lost. The same path serves for tasks from outside: queue plus `wakeup()`.'],
      c: ['key', 'Other threads do two things only: put a message somewhere, and call wakeup().'], on: ['loop', 'sel'], o: { mem: { c: ['other thread:  running = false; selector.wakeup();', 'loop thread:   while (running) { select … }', 'loop thread:   for (key : selector.keys()) key.channel().close(); selector.close()'], hl: [0, 2] } }, note: 'public void close() { running = false; selector.wakeup(); }', m: ['1 owner', 'select()', 'flag + queue'] },
    { tag: 'THEORY', n: 'Reactor', h: 'The reactor pattern, and how Netty arranges it',
      p: ['The event loop with handlers is called the **reactor pattern**. On a machine with several cores you use several loops: a *boss* thread accepts and distributes connections to *worker* loops, by default two per core in Netty. A connection stays with its loop for life, so its handlers need no locks, as everything for one connection runs in the same thread.',
        'Netty adds what makes the difference between a demo and a product: a pipeline of handlers (TLS → decoder → your logic), pooled off-heap buffers with reference counting, `epoll` and `kqueue` directly, workarounds for selector bugs, and protocols from HTTP/1.1 to HTTP/3. Tomcat’s NIO connector uses a mixture: selector threads watch idle connections, and a worker thread processes the request in blocking style.'],
      c: ['tip', 'For real non-blocking servers take Netty (or Vert.x, WebFlux). Write your own selector loop only to understand it.'], on: ['sel', 'loop', 'state'], o: { mem: { c: ['boss loop    accept → give the channel to a worker loop', 'worker loops 2 × cores, each with its own Selector', 'pipeline     TLS → frame decoder → codec → your handler'], hl: [1] } }, note: 'one connection ↔ one loop thread → no locks in handlers', m: ['cores × 2', 'select()', 'pipeline'] },
    { tag: 'CASE', n: '100% CPU', h: 'Case: a quiet server with a glowing processor',
      p: ['After a release, a gateway uses one full core at night with hardly any traffic. `top -H` shows one thread, and the thread dump says `nio-loop` in `select`, then in `handle`, then in `select` again. Counting loop passes shows 900,000 per second. So `select()` returns immediately: some key is always ready.',
        'There are three suspects: `OP_WRITE` permanently registered, -1 ignored after the client closed, or keys not removed. A log of `key.readyOps()` gives `4`, that is `OP_WRITE`. The new version had set `OP_READ | OP_WRITE` at registration “to be prepared for both”. After changing it to on-demand registration, the load drops to almost zero. The team also adds a metric, loops per second, which would have revealed the error in the test.'],
      c: ['tip', 'An event loop at 100% CPU without traffic: log readyOps(). 1 = read (-1 ignored?), 4 = write, 16 = accept.'], bad: ['sel', 'loop'], o: { mem: { c: ['readyOps 4  = OP_WRITE  → always registered', 'readyOps 1  = OP_READ   → -1 not handled', 'readyOps 16 = OP_ACCEPT → accept() not called'], hl: [0] } }, note: 'OP_READ = 1 · OP_WRITE = 4 · OP_CONNECT = 8 · OP_ACCEPT = 16', m: ['1 at 100%', 'nowhere', '-'] },
    { tag: 'TRADE-OFF', n: 'vs virtual threads', h: 'Do we still need this with virtual threads?',
      p: ['Virtual threads (Java 21) achieve the same scaling with blocking code: when you call `read`, the **JDK** registers the socket with its own poller, built on `epoll` or `kqueue`, parks the virtual thread and wakes it later. The event loop has moved into the runtime; the state machine becomes readable code again, with loops, exceptions and useful stack traces.',
        'Event loops keep advantages where each connection must cost as little as possible: millions of idle connections, proxies that only pass bytes on, and exact control over batching and buffers. Back pressure across streams is another argument for reactive libraries. For ordinary services with databases and REST calls, virtual threads with blocking code are today the simpler choice and perform equally well.'],
      c: ['key', 'Virtual threads did not abolish the selector; they hid it in the JDK.'], on: ['sel', 'loop'], dim: ['state'], o: { mem: { c: ['event loop        minimal memory, callbacks, never block', 'virtual threads   simple code, a stack per connection (~KB)', 'business service → virtual threads   ·   proxy, gateway → Netty'], hl: [2] } }, note: 'Thread.ofVirtual().start(() -> { while (true) handle(in.readLine()); });', m: ['1 / carriers', 'park', 'object / stack'], v: 'Java 21' },
    { tag: 'RECAP', n: 'Rule table', h: 'Selectors in one table',
      p: ['A selector reports which channels are ready. The loop accepts, reads what is there, stores the rest, writes what fits and registers `OP_WRITE` only as long as necessary. State belongs to the attachment, slow work to a pool. These rules explain the design of Netty, Redis and Node.js.',
        'For interviews: define readiness and completion, sketch the loop with the `remove()`, explain partial reads and writes, and give two causes of a spinning loop. Then compare with virtual threads. The next lesson goes up a level, to the JDK’s `HttpClient`, which is itself built on selectors.'],
      c: ['key', 'Ready, not finished. Partial, not complete. Never block.'], on: ['clients', 'sel', 'loop', 'state'], note: 'select → iterate → remove → handle → (interestOps)', m: ['1 per core', 'select()', 'attachment'],
      table: [['Situation', 'Right', 'Wrong'], ['Key handled', 'it.remove()', 'leave it in the set'], ['read returns -1', 'close the channel', 'ignore → spinning loop'], ['Incomplete message', 'compact() and wait', 'clear() loses the rest'], ['write takes a part', 'keep rest, add OP_WRITE', 'busy loop'], ['Everything written', 'remove OP_WRITE', 'permanent interest → 100% CPU'], ['Slow work', 'worker pool + wakeup()', 'in the loop'], ['Exception of one client', 'catch per key', 'server loop ends']] },
  ],
  code: { title: 'JAVA', name: 'SelectorEcho.java', noviz: true, local: 'it opens real sockets, which the browser JVM cannot do', src: `import java.io.*;
import java.net.*;
import java.nio.ByteBuffer;
import java.nio.channels.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

// One thread, any number of clients: a line-based upper-case server.
class SelectorServer implements Runnable, Closeable {
    static class Conn {                                        // state that a blocking server keeps on its stack
        final ByteBuffer in = ByteBuffer.allocate(64);
        ByteBuffer out = ByteBuffer.allocate(0);
    }
    final Selector selector = Selector.open();
    final ServerSocketChannel server = ServerSocketChannel.open();
    volatile boolean running = true;
    int accepted, writeEvents;

    SelectorServer() throws IOException {
        server.bind(new InetSocketAddress("127.0.0.1", 0), 200);   // backlog: the default of 50 is tight for 102 clients
        server.configureBlocking(false);
        server.register(selector, SelectionKey.OP_ACCEPT);
    }
    int port() throws IOException { return ((InetSocketAddress) server.getLocalAddress()).getPort(); }

    @Override public void run() {
        try (selector; server) {
            while (running) {
                selector.select();                              // the only place where this thread waits
                for (Iterator<SelectionKey> it = selector.selectedKeys().iterator(); it.hasNext(); ) {
                    SelectionKey key = it.next();
                    it.remove();                                // the selector never removes it itself
                    try {
                        handle(key);
                    } catch (IOException e) {
                        key.channel().close();                  // one broken client must not stop the loop
                    }
                }
            }
            for (SelectionKey key : selector.keys()) key.channel().close();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    void handle(SelectionKey key) throws IOException {
        if (key.isAcceptable()) {
            SocketChannel client = server.accept();
            client.configureBlocking(false);
            client.register(selector, SelectionKey.OP_READ, new Conn());
            accepted++;
            return;
        }
        SocketChannel ch = (SocketChannel) key.channel();
        Conn c = (Conn) key.attachment();
        if (key.isReadable()) {
            if (ch.read(c.in) == -1) { ch.close(); return; }    // ignoring -1 would make the loop spin
            c.in.flip();
            StringBuilder replies = new StringBuilder();
            for (int i = c.in.position(); i < c.in.limit(); i++) {
                if (c.in.get(i) != '\\n') continue;
                byte[] line = new byte[i - c.in.position()];
                c.in.get(line).get();                           // the line and its newline
                replies.append(new String(line, StandardCharsets.UTF_8).toUpperCase()).append('\\n');
            }
            c.in.compact();                                     // keep the incomplete rest
            byte[] more = replies.toString().getBytes(StandardCharsets.UTF_8);
            c.out = ByteBuffer.allocate(c.out.remaining() + more.length).put(c.out).put(more).flip();
        } else {
            writeEvents++;
        }
        ch.write(c.out);                                        // may take only a part
        key.interestOps(c.out.hasRemaining() ? SelectionKey.OP_READ | SelectionKey.OP_WRITE : SelectionKey.OP_READ);
    }

    @Override public void close() { running = false; selector.wakeup(); }      // the loop closes everything itself
}

public class Main {
    static String line(Socket s) throws IOException {
        StringBuilder sb = new StringBuilder();
        for (int b; (b = s.getInputStream().read()) != '\\n'; ) sb.append((char) b);
        return sb.toString();
    }
    static void send(Socket s, String text) throws IOException { s.getOutputStream().write(text.getBytes(StandardCharsets.UTF_8)); }

    public static void main(String[] args) throws Exception {
        SelectorServer srv = new SelectorServer();
        Thread loop = new Thread(srv, "nio-loop");
        loop.start();

        List<Socket> idle = new ArrayList<>();
        for (int i = 0; i < 100; i++) idle.add(new Socket("127.0.0.1", srv.port()));       // 100 silent clients

        try (Socket a = new Socket("127.0.0.1", srv.port()); Socket b = new Socket("127.0.0.1", srv.port())) {
            send(a, "hel");                                     // half a message
            send(b, "one\\ntwo\\n");                              // two messages in one write
            System.out.println("b: " + line(b) + " " + line(b));
            send(a, "lo\\n");
            System.out.println("a: " + line(a));
        }
        System.out.println("clients accepted: " + srv.accepted + " by one thread, OP_WRITE events: " + srv.writeEvents);
        for (Socket s : idle) s.close();
        srv.close();
        loop.join();
    }
}`, out: `b: ONE TWO
a: HELLO
clients accepted: 102 by one thread, OP_WRITE events: 0` },
  codes: [{ title: 'JAVA', name: 'Frames.java', src: `java.nio.ByteBuffer buf = java.nio.ByteBuffer.allocate(16);
String[] packets = {"HEL", "LO\\nWOR", "LD\\nA\\nB\\n"};       // how TCP might deliver three … five messages
for (String p : packets) {
    buf.put(p.getBytes());                                   // like channel.read(buf)
    buf.flip();                                              // now read what we have
    for (int i = buf.position(); i < buf.limit(); i++) {
        if (buf.get(i) != '\\n') continue;
        byte[] line = new byte[i - buf.position()];
        buf.get(line).get();
        System.out.print("[" + new String(line) + "] ");
    }
    buf.compact();                                           // the rest moves to the front
    System.out.println("rest " + buf.position() + " bytes");
}`, out: `rest 3 bytes
[HELLO] rest 3 bytes
[WORLD] [A] [B] rest 0 bytes` }],
  quiz: [
    ['What does `channel.read(buf)` return in non-blocking mode if no data are there?', ['-1', '0', 'It waits'], 1, '-1 means that the peer has closed.'],
    ['When should `OP_WRITE` be in the interest set?', ['Always', 'Never', 'Only while unsent data are waiting'], 2, 'Otherwise select() returns constantly, since there is nearly always room.'],
    ['What is a virtual thread’s blocking `read` based on?', ['The JDK’s own poller with epoll/kqueue', 'Busy waiting', 'One kernel thread per socket'], 0, 'The selector principle lives on inside the runtime.'],
  ],
  cheat: ['Non-blocking read: > 0 bytes, 0 = nothing now, -1 = closed.', 'Loop: select() → iterator → it.remove() → handle. Java 11: select(Consumer).', 'State per connection in key.attachment(); flip → take messages → compact.', 'Partial write: keep the rest, add OP_WRITE, remove it when done.', 'Spinning loop: permanent OP_WRITE, ignored -1, key not removed.', 'Never block in the loop; worker pool + queue + wakeup().', 'Readiness (selector) ≠ completion (async I/O). Netty = reactor with many loops. Business code: virtual threads.'],
}),
'http-client': lesson({
  min: 23,
  learn: ['Send GET and POST requests with `java.net.http.HttpClient` (Java 11)', 'Handle status codes, headers and bodies; know that 404 is no exception', 'Run requests in parallel, with `sendAsync` or virtual threads', 'Set connect and request timeouts and retry only what is safe to repeat', 'Explain what HTTP/2 multiplexing and HTTP/3 (Java 26) change', 'Choose between HttpClient, OkHttp, RestClient and declarative clients'],
  met: ['Threads used', 'Connections', 'On 4xx/5xx'],
  boxes: [['code', 'Your code', 'code', 'send / sendAsync'], ['client', 'HttpClient', 'gear', 'shared, has a pool'], ['net', 'Connection', 'globe', 'HTTP/1.1 · 2 · 3'], ['srv', 'Server', 'server', 'status + headers + body']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'THREE OBJECTS', c: ['HttpClient    configuration + connection pool, one per app', 'HttpRequest   immutable: URI, method, headers, body, timeout', 'HttpResponse  status, headers, body of type T'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'How does one Java service call another?',
      p: ['Until Java 10 the JDK had only `HttpURLConnection` from 1997: it knows no HTTP/2 and no asynchronous calls, throws an `IOException` when you read the body of a 404, and mixes configuration and request in one object. So everybody used Apache HttpClient or OkHttp. **Java 11** brought `java.net.http.HttpClient`, incubated in 9 and 10 and designed from scratch.',
        'It supports HTTP/1.1, HTTP/2 and WebSocket, and HTTP/3 since Java 26, synchronous and asynchronous, without any dependency. Spring’s `RestClient` can use it underneath. The API is small; what matters in interviews and production is everything around it: timeouts, retries, connection reuse and how errors are treated.'],
      c: ['key', 'Three immutable objects: client (once), request (per call), response (typed body).'], on: ['code', 'client', 'net', 'srv'], f: [['code', 'client', 'good', 'request'], ['client', 'net', 'good', ''], ['net', 'srv', 'good', '']], o: { mem: { hl: [0] } }, note: 'HttpResponse<String> r = client.send(request, HttpResponse.BodyHandlers.ofString());', m: ['1', 'pooled', 'no exception'], v: 'Java 11', hub: [['rest', 'http-anatomy']] },
    { tag: 'CODE', n: 'A GET request', h: 'Build the client once, send many requests',
      p: ['`HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build()` creates the client. It owns a **connection pool** and a selector thread, so create one for the application and share it: it is thread-safe. A new client per request means a new TCP and TLS handshake each time, which costs 50 to 150 ms over the Internet, and needless threads.',
        'A request comes from `HttpRequest.newBuilder(uri).header("Accept", "application/json").timeout(…).GET().build()`. `send` blocks until the response is there. The **`BodyHandler`** decides what the body becomes: `ofString()`, `ofByteArray()`, `ofInputStream()`, `ofFile(path)`, `ofLines()` or `discarding()`. For large downloads use `ofFile` or `ofInputStream`, for `ofString` puts everything on the heap.'],
      c: ['tip', 'One HttpClient per application. It is the connection pool.'], on: ['client', 'net'], o: { mem: { c: ['new client per call:  TCP + TLS handshake each time', 'shared client:        connection is reused', 'Java 21: HttpClient is AutoCloseable (close, shutdownNow)'], hl: [1] } }, note: 'static final HttpClient CLIENT = HttpClient.newBuilder().connectTimeout(ofSeconds(2)).build();', m: ['1', 'reused', '-'] },
    { tag: 'CONCEPT', n: 'Status codes', h: 'A 404 or 500 is a normal response',
      p: ['`send` throws only if there was **no** valid answer: `ConnectException`, `HttpTimeoutException`, an `IOException` for an aborted connection. If the server answers with 404 or 500, you receive an `HttpResponse` with this status, and nothing warns you. Whoever parses the body without looking feeds an error page to the JSON mapper, or worse, treats an empty result as the truth.',
        'So check `statusCode()` first. Treat 2xx as success; 4xx as an error in the request that a repetition will not cure (exceptions: 408 and 429); 5xx as a problem of the server that may pass. Redirects are **not** followed by default either: set `followRedirects(Redirect.NORMAL)`, which follows everything except from https to http. Put this logic in one place, not at every call.'],
      c: ['warn', 'HttpClient throws no exception for 4xx and 5xx. Check the status before you touch the body.'], on: ['srv', 'code'], bad: ['client'], o: { mem: { c: ['no connection, timeout  → exception', '404, 500                → response with statusCode()', '301, 302                → not followed by default'], hl: [1] } }, note: 'if (r.statusCode() / 100 != 2) throw new RemoteException(r.statusCode(), r.body());', m: ['1', '-', 'your check'], hub: [['rest', 'http-methods']] },
    { tag: 'CODE', n: 'Sending a body', h: 'POST, JSON and forms',
      p: ['`.POST(BodyPublishers.ofString(json))` sends text in UTF-8. Set `Content-Type: application/json` yourself, as the client does not guess it; without it many servers answer 415. `BodyPublishers.ofFile(path)` streams a file, `ofInputStream(supplier)` any source, though without a known length, thus chunked. `PUT` and `DELETE` have methods of their own, and `method("PATCH", publisher)` covers the rest.',
        'There is no ready-made support for forms and multipart uploads. Encode form fields with `URLEncoder.encode(value, UTF_8)` and join them with `&`. The same applies to query parameters: never concatenate user input into a URL. Response bodies in gzip are another gap: the client neither requests nor decompresses them by itself, so you set `Accept-Encoding: gzip` and wrap the stream in a `GZIPInputStream`.'],
      c: ['tip', 'Content-Type, URL encoding and gzip are your job; the client adds none of them.'], on: ['code', 'client'], f: [['code', 'client', 'good', 'JSON']], o: { mem: { c: ['.header("Content-Type", "application/json")', '.POST(BodyPublishers.ofString(json))', '"?q=" + URLEncoder.encode("a&b=c", UTF_8)   → a%26b%3Dc'], hl: [0, 2] } }, note: 'HttpRequest.newBuilder(uri).header("Content-Type", "application/json").POST(BodyPublishers.ofString(json)).build()', m: ['1', 'pooled', '-'] },
    { tag: 'CONCEPT', n: 'sendAsync', h: '`sendAsync`: a future instead of waiting',
      p: ['`client.sendAsync(request, handler)` returns a `CompletableFuture<HttpResponse<T>>` at once. You combine it with `thenApply(HttpResponse::body)`, start many requests and wait with `CompletableFuture.allOf`. Three calls of 200 ms take about 200 ms together instead of 600. Errors come as `CompletionException` with the real cause inside.',
        'The continuations run in the client’s executor, so do not block there; pass your own executor with `.executor(…)` if you have heavier work. Cancelling the returned future attempts to cancel the request since Java 16. Limit parallelism: 5,000 futures at once overrun the partner, and with HTTP/1.1 open 5,000 connections. The client has no setting for the maximum number of connections per host in the API.'],
      c: ['key', 'allOf over sendAsync: the total time is that of the slowest call, not the sum.'], on: ['client', 'net'], f: [['client', 'net', 'good', '3 in parallel']], o: { mem: { c: ['send ×3        200 + 200 + 200 = 600 ms', 'sendAsync ×3   max(200, 200, 200) ≈ 200 ms', 'error → CompletionException, cause = IOException'], hl: [1] } }, note: 'var futures = uris.stream().map(u -> client.sendAsync(req(u), ofString()).thenApply(HttpResponse::body)).toList();', m: ['few', 'several', 'no exception'] },
    { tag: 'TRADE-OFF', n: 'Or virtual threads', h: 'Asynchronous code or virtual threads?',
      p: ['With Java 21 the simple form scales as well: one virtual thread per call, with blocking `send`. The code remains linear, exceptions arrive where they occur, and the stack trace shows who called. `try (var exec = Executors.newVirtualThreadPerTaskExecutor())` and `exec.submit(() -> client.send(…))` replace most future chains.',
        'A `Semaphore` limits the number of simultaneous calls to each partner, which is clearer than the size of a thread pool. Structured concurrency (preview up to Java 27) goes a step further: if one subtask fails, the others are cancelled. `sendAsync` still makes sense within frameworks that are asynchronous throughout. Before Java 21, blocking calls in a pool of platform threads needed careful sizing.'],
      c: ['tip', 'Since Java 21, prefer blocking send() in virtual threads to long chains of futures.'], on: ['code', 'client'], o: { mem: { c: ['try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {', '    var a = exec.submit(() -> get(u1));', '    var b = exec.submit(() -> get(u2));', '    return combine(a.get(), b.get()); }'], hl: [1, 2] } }, note: 'limit.acquire(); try { return client.send(req, ofString()); } finally { limit.release(); }', m: ['1 virtual per call', 'several', 'linear code'], v: 'Java 21' },
    { tag: 'PROBLEM', n: 'Timeouts', h: 'Without timeouts, their outage becomes yours',
      p: ['Like sockets, the client waits without limit by default. If the payment service hangs, your threads pile up, then your own callers time out: a **cascading failure**. `connectTimeout` on the client limits the connection set-up, 1 to 3 seconds are plenty. `timeout` on the request limits the time until the response arrives, with `HttpTimeoutException` at the end.',
        'Note the detail: the request timeout counts until the response **headers** have arrived and, before Java 26, did not cover a body that trickles in slowly. With `ofInputStream()` or on older versions, add a limit of your own, e.g. `sendAsync(…).orTimeout(5, SECONDS)`, or a future with `get(timeout)`. Derive the value from measurements: slightly above the 99.9th percentile of the partner, and below your own caller’s timeout.'],
      c: ['warn', 'Two timeouts at least: connectTimeout on the client, timeout on every request.'], bad: ['net', 'code'], on: ['client'], o: { mem: { c: ['connectTimeout(2 s)   HttpConnectTimeoutException', 'timeout(3 s)          HttpTimeoutException: request timed out', 'body trickles         limit it yourself (covered since 26)'], hl: [0, 1] } }, note: 'HttpRequest.newBuilder(uri).timeout(Duration.ofSeconds(3))', m: ['1 waits ≤ 3 s', '-', '-'], v: 'Java 26: body too' },
    { tag: 'SOLUTION', n: 'Retries', h: 'Retry with backoff, and only if it is safe',
      p: ['Many errors are brief: a lost packet, a restart, a 503. Repeating helps, but has two dangers. The first: after a timeout you do **not know** whether the server has processed the request. GET, PUT and DELETE are idempotent and can be repeated; a POST that creates a payment cannot, unless you send an **idempotency key** by which the server recognises the repetition.',
        'The second is a retry storm: if all clients repeat immediately, they hold the recovering server down. So wait exponentially longer, 100, 200, 400 ms, with a random share (**jitter**), at most 2 to 4 attempts, and respect the header `Retry-After` on 429 and 503. The client itself repeats in a few connection cases only. In projects, Resilience4j or Spring Framework 7’s `@Retryable` does the job, with a circuit breaker.'],
      c: ['key', 'Retry: idempotent calls, few attempts, exponential backoff with jitter. Never a bare POST.'], on: ['code', 'srv'], o: { mem: { c: ['retry:     IOException, 408, 429, 502, 503, 504', 'no retry:  400, 401, 403, 404, 409, 422', 'wait:      random(0, 100 ms × 2ⁿ), at most 4 tries'], hl: [0, 2] } }, note: 'long wait = ThreadLocalRandom.current().nextLong(base << attempt);   // full jitter', m: ['1', 'pooled', 'retry some'], hub: [['kafka', 'retries-dlq']] },
    { tag: 'THEORY', n: 'HTTP/2', h: 'HTTP/2: many requests on one connection',
      p: ['HTTP/1.1 handles one request after another on a connection, so ten parallel calls need ten connections. **HTTP/2** divides requests into frames and interleaves them as streams on a single connection, with compressed headers. The client prefers HTTP/2 by default: over TLS the two sides agree by ALPN, over plain http it sends an `Upgrade` header and falls back to 1.1 if the server does not respond to it.',
        '`response.version()` tells you what was used. Two effects in practice: a server limits the number of concurrent streams, often 100, and beyond that you get `IOException: too many concurrent streams`. And as all requests share one TCP connection, a load balancer that distributes **connections** sends everything to the same instance, a well-known trap with gRPC in Kubernetes.'],
      c: ['key', 'HTTP/2 multiplexes streams over one connection; load balancing must then work per request.'], on: ['net'], o: { mem: { c: ['HTTP/1.1  6 calls = 6 connections, or a queue', 'HTTP/2    6 calls = 6 streams on 1 connection', 'lost TCP packet → all streams wait'], hl: [1] } }, note: 'HttpClient.newBuilder().version(HttpClient.Version.HTTP_2)   // the default', m: ['few', '1 per host', '-'], hub: [['rest', 'http-versions']] },
    { tag: 'VERSION', n: 'HTTP/3', h: 'HTTP/3 in Java 26: QUIC over UDP',
      p: ['With HTTP/2, one lost packet holds up all streams, since TCP delivers strictly in order. **HTTP/3** runs on **QUIC**, a protocol on UDP with independent streams, TLS 1.3 built in, a faster handshake and connections that survive a change from Wi-Fi to mobile. Java 26 (JEP 517) supports it in `HttpClient`, but you must ask for it: `version(HttpClient.Version.HTTP_3)`.',
        'How does the client know that a server speaks HTTP/3? Through the header `Alt-Svc` of an earlier response, or by trying. The option `HttpOption.H3_DISCOVERY` controls it: `ANY` tries both in parallel, `ALT_SVC` waits for the hint, `HTTP_3_URI_ONLY` insists on HTTP/3. Otherwise the client falls back to HTTP/2. Within a data centre the gain is small; it is noticeable for mobile clients and lossy links, if UDP port 443 is open.'],
      c: ['tip', 'HTTP/3 is opt-in in Java 26; HTTP/2 remains the default.'], on: ['net', 'client'], o: { mem: { c: ['HTTP/2:  TLS on TCP    1 lost packet blocks all streams', 'HTTP/3:  QUIC on UDP   only the affected stream waits', 'fallback to HTTP/2 if UDP is blocked'], hl: [1] } }, note: 'HttpRequest.newBuilder(uri).version(HttpClient.Version.HTTP_3).setOption(HttpOption.H3_DISCOVERY, ANY)', m: ['few', '1 QUIC', '-'], v: 'Java 26' },
    { tag: 'CASE', n: 'Connection errors', h: 'Case: every morning the first call fails',
      p: ['A service calls a partner a few times an hour. The first call after a pause often fails with `java.io.IOException: HTTP/1.1 header parser received no bytes`. The partner’s load balancer closes idle connections after 60 seconds, while the JDK client keeps them in its pool for **30 seconds** by default since Java 20, but for 20 minutes in Java 11 to 19. The service ran on 17 and used a connection that had long been dead.',
        'The client did repeat idempotent requests in certain cases, yet these were POSTs. The fix was `-Djdk.httpclient.keepalive.timeout=30`, i.e. less than the limit of the load balancer, plus an idempotency key, so that a repetition is allowed. For diagnosis `-Djdk.httpclient.HttpClient.log=requests,headers,errors` shows what the client does. Remember the rule: your idle time must be shorter than that of every component on the path.'],
      c: ['tip', 'Keep-alive of the client < idle timeout of the load balancer < that of the server.'], bad: ['net'], on: ['client'], o: { mem: { c: ['client keeps idle connection: 1200 s (≤ Java 19), 30 s (20+)', 'load balancer closes it after 60 s', 'next request → “header parser received no bytes”'], hl: [0, 2] } }, note: '-Djdk.httpclient.keepalive.timeout=30   -Djdk.httpclient.HttpClient.log=requests,errors', m: ['1', 'stale!', 'IOException'] },
    { tag: 'TRADE-OFF', n: 'Which client?', h: 'JDK client, OkHttp, RestClient or Feign?',
      p: ['The JDK client is the right choice for libraries and small services: no dependency, maintained with Java. It lacks interceptors, gzip, multipart and fine control of the pool. **Apache HttpClient 5** and **OkHttp** offer these, and OkHttp’s `MockWebServer` is excellent for tests. In Spring you use **`RestClient`** (since 6.1), or an interface with `@HttpExchange` that Spring implements; it can run on the JDK client or Apache.',
        'Test the code against a real local server, as in the demo, WireMock or `MockWebServer`, and not with a mocked `HttpClient`: only then do status codes, headers, timeouts and broken connections occur as they will in production. Wrap the client in a class of your own, `PaymentClient.charge(…)`, so that the rest of the code does not know about HTTP.'],
      c: ['tip', 'Hide HTTP behind a small class per partner, and test that class against a real local server.'], on: ['code', 'client'], o: { mem: { c: ['JDK HttpClient   no dependency, HTTP/2 + 3', 'Apache / OkHttp  interceptors, gzip, pool settings', 'RestClient, @HttpExchange  in Spring'], hl: [0, 2] } }, note: 'class PaymentClient { PaymentResult charge(Order o) { … } }', m: ['-', '-', 'mapped in one place'] },
    { tag: 'RECAP', n: 'Rule table', h: 'HttpClient in one table',
      p: ['Share one client, set two timeouts, check the status, encode parameters, and repeat only idempotent requests with backoff. `sendAsync` or virtual threads provide parallelism, HTTP/2 shares one connection, and HTTP/3 is available on request since Java 26.',
        'For interviews: explain why 404 throws no exception, which errors you repeat and how, what connection reuse saves, and why idempotency decides about retries. The next lesson looks at the “s” in https: certificates, keystores and why `PKIX path building failed` appears.'],
      c: ['key', 'Shared client, timeouts, status check, safe retries.'], on: ['code', 'client', 'net', 'srv'], note: 'client.send(request, BodyHandlers.ofString())', m: ['virtual', 'pooled', 'check'],
      table: [['Topic', 'Rule', 'Default'], ['Client', 'one per application', '-'], ['Connect timeout', '1–3 s on the client', 'none'], ['Request timeout', 'on each request', 'none'], ['4xx / 5xx', 'check statusCode()', 'no exception'], ['Redirects', 'Redirect.NORMAL', 'not followed'], ['Retry', 'idempotent, backoff + jitter', 'hardly any'], ['Protocol', 'HTTP/2, HTTP/3 opt-in (26)', 'HTTP/2, else 1.1'], ['Idle connections', 'shorter than the load balancer', '30 s (20+), 1200 s before']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', noviz: true, local: 'it starts a local HTTP server and opens sockets', src: `import com.sun.net.httpserver.*;
import java.io.IOException;
import java.net.*;
import java.net.http.*;
import java.net.http.HttpResponse.BodyHandlers;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class Main {
    static final HttpClient CLIENT = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build();

    static void reply(HttpExchange x, int status, String body) throws IOException {
        byte[] b = body.getBytes(StandardCharsets.UTF_8);
        x.sendResponseHeaders(status, b.length);
        try (var out = x.getResponseBody()) { out.write(b); }
    }

    // retry: only for calls that are safe to repeat, only for errors that may pass
    static HttpResponse<String> getWithRetry(URI uri, int attempts) throws IOException, InterruptedException {
        HttpRequest request = HttpRequest.newBuilder(uri).timeout(Duration.ofSeconds(1)).build();
        for (int i = 1; ; i++) {
            try {
                HttpResponse<String> r = CLIENT.send(request, BodyHandlers.ofString());
                if (i == attempts || !Set.of(429, 502, 503, 504).contains(r.statusCode())) return r;
                System.out.println("  attempt " + i + ": " + r.statusCode());
            } catch (IOException e) {
                if (i == attempts) throw e;
            }
            Thread.sleep(ThreadLocalRandom.current().nextLong(20L << i));          // full jitter
        }
    }

    public static void main(String[] args) throws Exception {
        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        ExecutorService exec = Executors.newVirtualThreadPerTaskExecutor();
        server.setExecutor(exec);
        AtomicInteger calls = new AtomicInteger();
        server.createContext("/hello", x -> reply(x, 200, "hello " + x.getRequestURI().getRawQuery()));
        server.createContext("/echo", x -> reply(x, 201, x.getRequestMethod() + " " + x.getRequestHeaders().getFirst("Content-Type")
            + " " + new String(x.getRequestBody().readAllBytes(), StandardCharsets.UTF_8)));
        server.createContext("/slow", x -> { try { Thread.sleep(300); } catch (InterruptedException e) { } reply(x, 200, "slow"); });
        server.createContext("/flaky", x -> reply(x, calls.incrementAndGet() < 3 ? 503 : 200, "finally"));
        server.start();
        String base = "http://127.0.0.1:" + server.getAddress().getPort();

        URI hello = URI.create(base + "/hello?name=" + URLEncoder.encode("Tom & Jerry", StandardCharsets.UTF_8));
        HttpResponse<String> r = CLIENT.send(HttpRequest.newBuilder(hello).build(), BodyHandlers.ofString());
        System.out.println(r.statusCode() + " " + r.version() + " " + r.body());

        r = CLIENT.send(HttpRequest.newBuilder(URI.create(base + "/echo")).header("Content-Type", "application/json")
            .POST(HttpRequest.BodyPublishers.ofString("{\\"qty\\":2}")).build(), BodyHandlers.ofString());
        System.out.println(r.statusCode() + " " + r.body());

        r = CLIENT.send(HttpRequest.newBuilder(URI.create(base + "/nothing")).build(), BodyHandlers.ofString());
        System.out.println("no exception for " + r.statusCode());

        try {
            CLIENT.send(HttpRequest.newBuilder(URI.create(base + "/slow")).timeout(Duration.ofMillis(100)).build(), BodyHandlers.ofString());
        } catch (HttpTimeoutException e) {
            System.out.println("HttpTimeoutException: " + e.getMessage());
        }

        // three slow calls in parallel: futures …
        HttpRequest slow = HttpRequest.newBuilder(URI.create(base + "/slow")).build();
        long start = System.nanoTime();
        List<CompletableFuture<String>> futures = new ArrayList<>();
        for (int i = 0; i < 3; i++) futures.add(CLIENT.sendAsync(slow, BodyHandlers.ofString()).thenApply(HttpResponse::body));
        System.out.println(futures.stream().map(CompletableFuture::join).toList() + " in parallel: " + ((System.nanoTime() - start) / 1_000_000 < 850));
        // … or virtual threads with blocking calls
        Future<String> a = exec.submit(() -> CLIENT.send(slow, BodyHandlers.ofString()).body());
        Future<String> b = exec.submit(() -> CLIENT.send(slow, BodyHandlers.ofString()).body());
        System.out.println(a.get() + " " + b.get());

        System.out.println("flaky → " + getWithRetry(URI.create(base + "/flaky"), 4).body());
        server.stop(0);
        exec.close();
        CLIENT.close();                                                             // Java 21
    }
}`, out: `200 HTTP_1_1 hello name=Tom+%26+Jerry
201 POST application/json {"qty":2}
no exception for 404
HttpTimeoutException: request timed out
[slow, slow, slow] in parallel: true
slow slow
  attempt 1: 503
  attempt 2: 503
flaky → finally` },
  codes: [{ title: 'JAVA', name: 'Http3.java', jdk: 26, local: 'HTTP/3 needs Java 26', src: `import java.net.URI;
import java.net.http.*;
import java.util.Arrays;

public class Main {
    public static void main(String[] args) {
        System.out.println(Arrays.toString(HttpClient.Version.values()));
        System.out.println("default: " + HttpClient.newHttpClient().version());

        HttpClient client = HttpClient.newBuilder().version(HttpClient.Version.HTTP_3).build();
        HttpRequest request = HttpRequest.newBuilder(URI.create("https://example.com/"))
            .setOption(HttpOption.H3_DISCOVERY, HttpOption.Http3DiscoveryMode.ALT_SVC)
            .build();
        System.out.println(client.version() + " " + request.getOption(HttpOption.H3_DISCOVERY).get());
        System.out.println(Arrays.toString(HttpOption.Http3DiscoveryMode.values()));
        // client.send(request, BodyHandlers.ofString()).version() → HTTP_2 first, HTTP_3 after an Alt-Svc hint
    }
}`, out: `[HTTP_1_1, HTTP_2, HTTP_3]
default: HTTP_2
HTTP_3 ALT_SVC
[ANY, ALT_SVC, HTTP_3_URI_ONLY]` }],
  quiz: [
    ['The server answers 500. What does `client.send` do?', ['It throws an IOException', 'It returns a response with status 500', 'It repeats the request'], 1, 'Only missing or invalid answers cause exceptions.'],
    ['Which request may you repeat after a timeout without further measures?', ['POST /payments', 'PATCH /counter (+1)', 'GET /orders/7'], 2, 'GET is idempotent; after a timeout it is unknown whether the server acted.'],
    ['What is the default protocol of `HttpClient` in Java 26?', ['HTTP/2, with fallback to 1.1', 'HTTP/3', 'HTTP/1.1'], 0, 'HTTP/3 has to be requested explicitly.'],
  ],
  cheat: ['One shared HttpClient (pool, thread-safe); HttpRequest immutable; BodyHandler decides the body type.', 'No exception for 4xx/5xx; redirects not followed by default.', 'connectTimeout on the client + timeout on each request; defaults are infinite.', 'Retry only idempotent calls on IOException/429/502/503/504, exponential backoff + jitter, few attempts; POST needs an idempotency key.', 'Parallel: sendAsync + allOf, or blocking send in virtual threads + Semaphore.', 'HTTP/2 = streams on one connection; HTTP/3 (Java 26) = QUIC over UDP, opt-in.', 'Idle pool time < load balancer timeout: jdk.httpclient.keepalive.timeout.'],
}),
'tls-keystores': lesson({
  min: 23,
  learn: ['Explain what TLS guarantees and what happens in the TLS 1.3 handshake', 'Tell keystore and truststore apart, and inspect both with `keytool`', 'Diagnose `PKIX path building failed`, name mismatch and expired certificates', 'Load certificates in code with `KeyStore` and `SSLContext`', 'Set up mutual TLS (mTLS) on both sides', 'Avoid trust-all code and plan certificate renewal'],
  met: ['Proves identity of', 'Needs', 'Error if missing'],
  boxes: [['client', 'Client', 'user', 'checks the server'], ['trust', 'Truststore', 'shield', 'CAs I believe'], ['server', 'Server', 'server', 'proves its name'], ['key', 'Keystore', 'key', 'private key + chain']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'TLS 1.3 HANDSHAKE (ONE ROUND TRIP)', c: ['→ ClientHello: versions, ciphers, key share, host name (SNI)', '← ServerHello: key share · certificate chain · signature', '→ Finished, then encrypted data'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'What does the “s” in https really check?',
      p: ['TLS gives a connection three properties. **Confidentiality**: no one in between can read. **Integrity**: nobody can change data unnoticed. **Authenticity**: the server is who it claims to be. Developers often think only of encryption, but the third is the most important, for an encrypted connection to an attacker is worth nothing.',
        'In Java you seldom need code for this: `https://` in the `HttpClient`, and everything works, as long as the certificate comes from a public authority. The trouble starts with internal authorities, self-signed test certificates, client certificates and expiry dates. Then you see `SSLHandshakeException`, and this lesson enables you to solve it in minutes, without switching off the check.'],
      c: ['key', 'Encryption without authentication protects you from nobody who can intercept the connection.'], on: ['client', 'server'], f: [['client', 'server', 'good', 'TLS']], o: { mem: { hl: [1] } }, note: 'CLIENT.send(HttpRequest.newBuilder(URI.create("https://shop.example/")).build(), ofString())', m: ['server', 'CA list', '-'], hub: [['rest', 'dns-tcp-tls'], ['rest', 'transport-secrets']] },
    { tag: 'THEORY', n: 'Certificates', h: 'A certificate binds a name to a public key',
      p: ['A certificate contains a **public key**, the names it is valid for (Subject Alternative Names), a validity period, and the signature of an issuer. The associated **private key** never leaves the server. An issuer, a certificate authority (CA), signs with its own key; its certificate may in turn be signed by a higher one. At the top is a **root CA**, which signs itself.',
        'The client receives a chain: server certificate and intermediates. It verifies each signature up to a root that it already **trusts**. The trust thus does not come from the network but from a list on the client. In Java this list is the file `lib/security/cacerts` with around 120 roots. The operating system’s or browser’s list is a different one, which is why a page may work in Chrome but not in Java.'],
      c: ['key', 'Trust comes from the client’s own list of CAs, never from what the server sends.'], on: ['trust', 'server'], o: { mem: { c: ['root CA          in the truststore (cacerts)', '  └ intermediate CA     sent by the server', '      └ shop.example    sent by the server, key in its keystore'], hl: [0] } }, note: 'keytool -list -cacerts -storepass changeit', m: ['server', 'chain to a root', 'PKIX path …'] },
    { tag: 'CONCEPT', n: 'Handshake', h: 'TLS 1.3 in one round trip',
      p: ['The client sends the supported ciphers, a temporary public key and the desired host name (**SNI**), so that a server with many sites can choose the right certificate. The server replies with its temporary key, certificate chain and a signature proving that it has the private key. Both sides calculate a common secret (Diffie–Hellman), and from then on everything is encrypted symmetrically.',
        'As the keys are temporary, recordings cannot be decrypted later, even if the server’s key is stolen: **forward secrecy**. TLS 1.3 came to Java 11 and was backported to 8u261. The JDK offers 1.3 and 1.2; 1.0 and 1.1 have been disabled since 2021. TLS costs one additional round trip per connection, and encryption itself is nearly free on today’s CPUs, so reuse connections.'],
      c: ['tip', 'The cost of TLS is the round trip at connection start. Connection reuse matters more than the cipher.'], on: ['client', 'server'], f: [['client', 'server', 'good', 'hello + key share'], ['server', 'client', 'good', 'chain + signature']], o: { mem: { hl: [0, 1, 2] } }, note: 'session.getProtocol() → TLSv1.3   ·   getCipherSuite() → TLS_AES_256_GCM_SHA384', m: ['server', '1 round trip', '-'], v: 'Java 11: TLS 1.3' },
    { tag: 'CONCEPT', n: 'Keystore, truststore', h: 'Two files with the same format and opposite purposes',
      p: ['A **keystore** contains **my** identity: private key plus certificate chain. A server needs one, a client only with mTLS. A **truststore** contains **others’** certificates, namely the CAs I believe; it holds no secrets, only its integrity matters. Technically both are a `java.security.KeyStore`, with entries of type `PrivateKeyEntry` or `trustedCertEntry` under an *alias*.',
        'The file format is **PKCS12** (`.p12`, `.pfx`), the default since Java 9 and readable by OpenSSL and Windows as well. `JKS` is the old format, only for Java. In the code, a `KeyManagerFactory` takes the keystore and a `TrustManagerFactory` the truststore; from both arises the `SSLContext`. Whoever puts a CA in the keystore, or the server’s key in the truststore, gets errors that are hard to read.'],
      c: ['key', 'Keystore = who I am (private key). Truststore = whom I believe (CA certificates).'], on: ['trust', 'key'], o: { mem: { c: ['keystore.p12    alias shop   PrivateKeyEntry    → KeyManager', 'truststore.p12  alias corp-ca  trustedCertEntry → TrustManager', 'SSLContext.init(keyManagers, trustManagers, null)'], hl: [0, 1] } }, note: '-Djavax.net.ssl.keyStore=…   -Djavax.net.ssl.trustStore=…   -Djavax.net.ssl.trustStorePassword=…', m: ['me / others', 'PKCS12', '-'], v: 'Java 9: PKCS12' },
    { tag: 'CODE', n: 'keytool', h: '`keytool`: five commands for daily use',
      p: ['`-genkeypair` creates a key pair with a self-signed certificate. `-certreq` writes a signing request (CSR) for the CA, and `-importcert` takes its answer, under the **same** alias, so that it joins the private key. `-list -v` shows the contents with dates and names. `-printcert -sslserver host:443` fetches the certificates of a running server, the fastest check of all.',
        'Always specify the names as `-ext san=dns:shop.example`: modern clients look only at the SAN and ignore the CN. For local development, `mkcert` creates certificates from a local CA that your browser trusts. PEM files (`-----BEGIN CERTIFICATE-----`) from Let’s Encrypt are converted with `openssl pkcs12 -export`; Spring Boot reads PEM directly since 2.7, and manages them as *SSL bundles* since 3.1.'],
      c: ['tip', 'keytool -printcert -sslserver host:443 shows names, dates and the chain the server really sends.'], on: ['key', 'trust'], o: { mem: { c: ['-genkeypair → -certreq → CA → -importcert (same alias)', '-list -v -keystore x.p12', '-printcert -sslserver shop.example:443'], hl: [2] } }, note: 'keytool -genkeypair -alias shop -keyalg EC -ext san=dns:localhost -keystore server.p12 -storetype PKCS12', m: ['-', '-', '-'] },
    { tag: 'PROBLEM', n: 'PKIX path', h: '`PKIX path building failed`: the most famous Java error',
      p: ['`unable to find valid certification path to requested target` means: no chain leads from the server’s certificate to an entry in **your** truststore. Four causes are usual. The certificate comes from an internal company CA. It is self-signed. The server does not send its **intermediate certificate**; browsers then often help themselves, Java does not. Or a proxy of the company breaks the TLS connection open and presents its own certificate.',
        'The remedy follows the cause: import the company’s **root CA** into a truststore, not the server’s certificate, as that expires in a few months. If the intermediate is missing, the server must be repaired, as other clients are affected too. Do not modify `cacerts` of the JDK by hand, since the next update overwrites it; use your own truststore, or build the import into the container image.'],
      c: ['warn', 'Import the CA, not the server certificate, and into your own truststore, not into the JDK’s cacerts.'], bad: ['client', 'trust'], on: ['server'], o: { mem: { c: ['internal CA        → import its root', 'intermediate missing → fix the server', 'proxy inspects TLS → import the proxy’s CA', 'self-signed        → test only'], hl: [0, 1] } }, note: 'keytool -importcert -alias corp-ca -file corp-root.pem -keystore truststore.p12 -storetype PKCS12', m: ['server', 'CA in truststore', 'PKIX path …'] },
    { tag: 'PROBLEM', n: 'Never trust all', h: 'The trust-all code from the Internet',
      p: ['The first search result for the error often is an `X509TrustManager` with **empty methods** plus a `HostnameVerifier` that returns `true`. The error disappears, along with the protection: every certificate is accepted, including that of an attacker in the same Wi-Fi who reads passwords and changes answers. The log shows nothing unusual. Such code intended “only for the test” regularly goes into production.',
        'Static analysis (Sonar S4830, S5527) finds it, and app stores reject apps with it. For tests there is a clean way that takes no longer: create a test CA or a self-signed certificate, put it in a truststore, and use it only in the test configuration. The demo does that in a few lines, so there is no excuse left.'],
      c: ['warn', 'An empty checkServerTrusted method is a security hole, not a workaround.'], bad: ['client', 'server'], dim: ['trust'], o: { mem: { c: ['public void checkServerTrusted(…) { }      ✗ accepts everyone', '(hostname, session) -> true              ✗ accepts every name', 'test truststore with the test CA          ✓'], hl: [0, 1] } }, note: 'curl -k, verify=False, NODE_TLS_REJECT_UNAUTHORIZED=0: the same mistake in other tools', m: ['nobody', '-', 'none: that is the problem'] },
    { tag: 'CODE', n: 'SSLContext', h: 'Your own truststore in code',
      p: ['Four objects: load the `KeyStore`, initialise a `TrustManagerFactory` with it, create an `SSLContext` with its trust managers, and pass that to the client: `HttpClient.newBuilder().sslContext(ctx)`. If you pass `null` to one of the parameters of `init`, the default applies. Note that a custom truststore **replaces** `cacerts`: public sites are then no longer trusted, unless you combine both.',
        'The system properties `javax.net.ssl.trustStore` and `…Password` do the same for the entire JVM without code. Limit the effect where you can: a context per partner prevents one partner’s CA from vouching for another. The class `SSLContext` is thread-safe and caches sessions, so create it once. Passwords belong in a secret store, never in the repository.'],
      c: ['key', 'A custom truststore replaces the default one. Combine them, or use one context per partner.'], on: ['client', 'trust'], f: [['trust', 'client', 'good', 'TrustManager']], o: { mem: { c: ['KeyStore ks = KeyStore.getInstance(file, password);', 'tmf.init(ks);', 'ctx.init(null, tmf.getTrustManagers(), null);', 'HttpClient.newBuilder().sslContext(ctx).build()'], hl: [1, 3] } }, note: 'var ctx = SSLContext.getInstance("TLS"); ctx.init(keyManagers, trustManagers, null);', m: ['server', 'truststore', 'PKIX path …'] },
    { tag: 'CONCEPT', n: 'Host names', h: 'Right issuer, wrong name',
      p: ['A valid certificate for `evil.example` must not be accepted for `shop.example`. That is why, after the chain, the **name** is checked: one of the SAN entries has to match the host in the URL. `*.shop.example` covers `api.shop.example`, but neither `shop.example` itself nor `a.b.shop.example`. If you call by IP address, the certificate needs an entry of type IP.',
        'The message reads `No subject alternative names matching IP address 127.0.0.1 found` or `No name matching … found`. `HttpClient` and `HttpsURLConnection` check the name. Attention: a raw **`SSLSocket` does not**! There you must switch on `params.setEndpointIdentificationAlgorithm("HTTPS")` yourself. Many older protocol libraries were vulnerable for exactly this reason.'],
      c: ['warn', 'A raw SSLSocket checks the chain but not the host name. Set the endpoint identification algorithm.'], on: ['client', 'server'], bad: ['trust'], o: { mem: { c: ['SAN: shop.example, *.shop.example', 'api.shop.example ✓    a.b.shop.example ✗', 'https://127.0.0.1 needs san=ip:127.0.0.1'], hl: [1, 2] } }, note: 'params.setEndpointIdentificationAlgorithm("HTTPS");', m: ['server’s name', 'SAN entry', 'No name matching …'] },
    { tag: 'SOLUTION', n: 'mTLS', h: 'Mutual TLS: the client shows its passport, too',
      p: ['With normal TLS only the server proves its identity, and the client logs in with a token or password. With **mTLS** the server also requests a certificate, and the client signs with its private key. Now both sides need both: a keystore for their own identity and a truststore for the CA of the other. Nothing secret crosses the line, which is the advantage over API keys.',
        'On the server you set `needClientAuth` (refuse without a certificate) or `wantClientAuth` (optional). In Spring Boot that is `server.ssl.client-auth=need`. Typical uses are service-to-service traffic, where a **service mesh** such as Istio does it without code, payments between banks, and Kafka clusters. mTLS says **who** is calling, not what they are allowed to do: authorisation by the certificate’s name is still your task.'],
      c: ['key', 'mTLS: both sides have a keystore and a truststore. It authenticates; it does not authorise.'], on: ['client', 'server', 'key', 'trust'], f: [['client', 'server', 'good', 'client certificate'], ['server', 'client', 'good', 'server certificate']], o: { mem: { c: ['server: keystore (me) + truststore (client CA) + needClientAuth', 'client: keystore (me) + truststore (server CA)', 'peer name: session.getPeerPrincipal() → CN=billing'], hl: [0, 1] } }, note: 'params.setNeedClientAuth(true);', m: ['both', '2 × keystore + truststore', 'certificate_required'], hub: [['kafka', 'tls-listeners']] },
    { tag: 'CASE', n: 'Expiry', h: 'Case: everything stops at 2 a.m. on a Sunday',
      p: ['An internal certificate expires, and forty services lose their connection to the message broker: `NotAfter: Sun … ` in the log. Nobody had noticed the date, since the certificate had been set up two years earlier by a colleague who has left. Expired certificates have already caused failures at mobile operators, cloud providers and whole payment networks; they are entirely predictable and yet recur.',
        'The team draws three conclusions. Monitoring reads the expiry date of each endpoint daily and warns 30 days ahead; in code that is `cert.getNotAfter()`. Renewal is automated with ACME (Let’s Encrypt, cert-manager), which becomes unavoidable, because the maximum lifetime of public certificates falls step by step to **47 days** by 2029. And the services reload keystores without a restart, as Spring Boot’s SSL bundles can.'],
      c: ['tip', 'Monitor every certificate’s notAfter, and automate renewal. 47-day certificates cannot be managed by hand.'], bad: ['key', 'server'], o: { mem: { c: ['warn 30 days before notAfter', 'renew automatically (ACME, cert-manager)', 'reload without restart'], hl: [0, 1, 2] } }, note: 'ChronoUnit.DAYS.between(Instant.now(), cert.getNotAfter().toInstant())', m: ['server', 'valid dates', 'CertificateExpiredException'] },
    { tag: 'VERSION', n: 'Post-quantum', h: 'What is new: PEM and post-quantum keys',
      p: ['Someone may record traffic today and decrypt it in fifteen years with a quantum computer: “harvest now, decrypt later”. The answer is a **hybrid** key exchange, which combines the classic X25519 with the new ML-KEM; an attacker would have to break both. Java 24 brought ML-KEM and ML-DSA (JEP 496, 497), and **Java 27** (JEP 527) uses `X25519MLKEM768` in TLS 1.3 by default. Recent updates of Java 25 contain it too.',
        'You do not have to change code for it, just keep the JDK up to date. Certificates with post-quantum signatures will follow later. The second novelty concerns daily work: a **PEM API** (`PEMEncoder`, `PEMDecoder`) finally reads and writes `-----BEGIN …` texts without manual Base64. It has been a preview since Java 25 and still is one in 27.'],
      c: ['tip', 'The best TLS configuration is usually a current JDK with its defaults.'], on: ['client', 'server'], o: { mem: { c: ['key exchange: X25519 + ML-KEM-768 = X25519MLKEM768', 'default in TLS 1.3 since Java 27', 'PEMDecoder.of().decode(text)   preview in 25, 26, 27'], hl: [0, 1] } }, note: 'getNamedGroups() → [X25519MLKEM768, x25519, secp256r1, …]', m: ['server', '-', '-'], v: 'Java 27' },
    { tag: 'INTERVIEW', n: 'Diagnosis', h: 'Reading a failed handshake step by step',
      p: ['Start with the innermost `Caused by`. `PKIX path building failed`: truststore or missing intermediate. `No name matching`: SAN. `CertificateExpiredException`: date, possibly the clock of the machine. `Received fatal alert: handshake_failure` or `protocol_version`: no common cipher or version, typically an outdated partner. `certificate_required` or `bad_certificate`: the server wants a client certificate and got none, or a wrong one.',
        '`Unsupported or unrecognized SSL message` means the other side does not speak TLS at all; you called a plain HTTP port with https. If this is not enough, `-Djavax.net.debug=ssl:handshake` prints every step, including which truststore was loaded, from which file and with how many entries. That last point reveals the most embarrassing error, a wrong path, as Java silently uses an **empty** truststore if the file does not exist.'],
      c: ['key', 'javax.net.debug=ssl:handshake shows the loaded truststore, the received chain and the alert.'], on: ['client', 'trust'], o: { mem: { c: ['PKIX path …           truststore / intermediate', 'No name matching …    SAN', 'handshake_failure     cipher or version', 'unrecognized SSL message   plain HTTP port'], hl: [0, 1] } }, note: 'java -Djavax.net.debug=ssl:handshake -jar app.jar', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'TLS in Java in one table',
      p: ['TLS proves the server’s name by a chain that ends in your truststore. A keystore contains your own private key, and mTLS requires both stores on both sides. Never switch the check off; import the right CA. Names are checked through the SAN, dates expire, and monitoring is part of the solution.',
        'For interviews: draw the TLS 1.3 handshake, explain keystore against truststore in one sentence, give four causes for the PKIX error, and say why an empty trust manager is dangerous. The last lesson of the module shows the small HTTP server in the JDK and the correct handling of URLs.'],
      c: ['key', 'Keystore: me. Truststore: whom I believe. Fix trust, never remove it.'], on: ['client', 'trust', 'server', 'key'], note: 'keytool · KeyStore · TrustManagerFactory · SSLContext', m: ['server (+ client)', 'CA, SAN, dates', 'SSLHandshakeException'],
      table: [['Message', 'Cause', 'Remedy'], ['PKIX path building failed', 'CA unknown or intermediate missing', 'import the CA / repair the server’s chain'], ['No name matching X', 'SAN lacks the host', 'new certificate with SAN'], ['NotAfter / expired', 'validity over, or wrong clock', 'renew, monitor'], ['handshake_failure', 'no common cipher or version', 'update the older side'], ['certificate_required', 'mTLS without client certificate', 'client keystore'], ['unrecognized SSL message', 'port speaks plain HTTP', 'right port or http'], ['trustAnchors must be non-empty', 'truststore empty or path wrong', 'check the file']] },
  ],
  code: { title: 'JAVA', name: 'Tls.java', noviz: true, local: 'it calls keytool and opens TLS sockets', src: `import com.sun.net.httpserver.*;
import java.io.*;
import java.net.*;
import java.net.http.*;
import java.nio.file.*;
import java.security.KeyStore;
import java.security.cert.X509Certificate;
import java.util.*;
import javax.net.ssl.*;

public class Main {
    static final char[] PW = "changeit".toCharArray();          // demo only: real passwords come from a secret store

    // keytool -genkeypair: a key pair with a self-signed certificate
    static KeyStore identity(Path dir, String cn, String san) throws Exception {
        Path file = dir.resolve(cn + ".p12");
        Process p = new ProcessBuilder(Path.of(System.getProperty("java.home"), "bin", "keytool").toString(), "-genkeypair", "-alias", cn,
            "-keyalg", "EC", "-dname", "CN=" + cn, "-ext", "san=" + san, "-validity", "30",
            "-keystore", file.toString(), "-storetype", "PKCS12", "-storepass", "changeit")
            .redirectErrorStream(true).redirectOutput(ProcessBuilder.Redirect.DISCARD).start();
        if (p.waitFor() != 0) throw new IllegalStateException("keytool failed");
        return KeyStore.getInstance(file.toFile(), PW);
    }
    // a truststore contains certificates only, no private keys
    static KeyStore trusting(KeyStore other, String alias) throws Exception {
        KeyStore ts = KeyStore.getInstance("PKCS12");
        ts.load(null, null);
        ts.setCertificateEntry(alias, other.getCertificate(alias));
        return ts;
    }
    static SSLContext context(KeyStore me, KeyStore trusted) throws Exception {
        KeyManager[] keys = null;
        TrustManager[] trust = null;
        if (me != null) {
            var kmf = KeyManagerFactory.getInstance(KeyManagerFactory.getDefaultAlgorithm());
            kmf.init(me, PW);
            keys = kmf.getKeyManagers();
        }
        if (trusted != null) {
            var tmf = TrustManagerFactory.getInstance(TrustManagerFactory.getDefaultAlgorithm());
            tmf.init(trusted);
            trust = tmf.getTrustManagers();
        }
        SSLContext ctx = SSLContext.getInstance("TLS");
        ctx.init(keys, trust, null);                            // null = default (cacerts)
        return ctx;
    }
    static HttpsServer server(SSLContext ctx, boolean needClient) throws IOException {
        HttpsServer s = HttpsServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        s.setHttpsConfigurator(new HttpsConfigurator(ctx) {
            @Override public void configure(HttpsParameters p) {
                SSLParameters sp = getSSLContext().getDefaultSSLParameters();
                sp.setNeedClientAuth(needClient);
                p.setSSLParameters(sp);
            }
        });
        s.createContext("/", x -> {
            String who = "anonymous";
            try { who = ((HttpsExchange) x).getSSLSession().getPeerPrincipal().getName(); } catch (SSLPeerUnverifiedException e) { }
            byte[] b = ("hello " + who).getBytes();
            x.sendResponseHeaders(200, b.length);
            x.getResponseBody().write(b);
            x.close();
        });
        s.start();
        return s;
    }
    static String call(SSLContext ctx, String url) throws Exception {
        try (HttpClient c = HttpClient.newBuilder().sslContext(ctx).version(HttpClient.Version.HTTP_1_1).build()) {
            var r = c.send(HttpRequest.newBuilder(URI.create(url)).build(), HttpResponse.BodyHandlers.ofString());
            return r.statusCode() + " " + r.body() + " over " + r.sslSession().get().getProtocol();
        } catch (IOException e) {
            for (String known : List.of("PKIX path building failed", "No subject alternative names"))
                if (String.valueOf(e.getMessage()).contains(known)) return known;
            return "handshake refused";
        }
    }

    public static void main(String[] args) throws Exception {
        Path dir = Files.createTempDirectory("tls");
        KeyStore shop = identity(dir, "shop", "dns:localhost"), billing = identity(dir, "billing", "dns:billing");
        X509Certificate cert = (X509Certificate) shop.getCertificate("shop");
        System.out.println("keystore: private key " + shop.isKeyEntry("shop") + ", " + cert.getSubjectX500Principal() + ", SAN " + cert.getSubjectAlternativeNames());

        HttpsServer https = server(context(shop, null), false);
        String url = "https://localhost:" + https.getAddress().getPort() + "/";
        System.out.println("default truststore:  " + call(context(null, null), url));
        SSLContext trustsShop = context(null, trusting(shop, "shop"));
        System.out.println("own truststore:      " + call(trustsShop, url));
        System.out.println("wrong name in URL:   " + call(trustsShop, url.replace("localhost", "127.0.0.1")));
        https.stop(0);

        HttpsServer mtls = server(context(shop, trusting(billing, "billing")), true);
        url = "https://localhost:" + mtls.getAddress().getPort() + "/";
        System.out.println("mTLS, no client key: " + call(trustsShop, url));
        System.out.println("mTLS with key:       " + call(context(billing, trusting(shop, "shop")), url));
        mtls.stop(0);

        try (var files = Files.list(dir)) { for (Path p : files.toList()) Files.delete(p); }
        Files.delete(dir);
    }
}`, out: `keystore: private key true, CN=shop, SAN [[2, localhost]]
default truststore:  PKIX path building failed
own truststore:      200 hello anonymous over TLSv1.3
wrong name in URL:   No subject alternative names
mTLS, no client key: handshake refused
mTLS with key:       200 hello CN=billing over TLSv1.3` },
  codes: [{ title: 'SHELL', name: 'keytool in practice', src: `# what does the server really send? (names, dates, chain)
keytool -printcert -sslserver shop.example:443

# key pair + self-signed certificate, with the names clients will check
keytool -genkeypair -alias shop -keyalg EC -groupname secp256r1 -dname "CN=shop.example" \\
        -ext san=dns:shop.example,dns:localhost,ip:127.0.0.1 -validity 90 -keystore server.p12 -storetype PKCS12

# let a CA sign it: request out, answer in under the SAME alias
keytool -certreq     -alias shop -file shop.csr -keystore server.p12
keytool -importcert  -alias shop -file shop-chain.pem -keystore server.p12

# truststore with the company's root CA (not the server certificate)
keytool -importcert  -alias corp-ca -file corp-root.pem -keystore truststore.p12 -storetype PKCS12
keytool -list -v -keystore truststore.p12

# use it for one JVM, and look at the handshake
java -Djavax.net.ssl.trustStore=truststore.p12 -Djavax.net.ssl.trustStorePassword="$TRUST_PW" \\
     -Djavax.net.debug=ssl:handshake -jar app.jar

# PEM files from Let's Encrypt → PKCS12
openssl pkcs12 -export -in fullchain.pem -inkey privkey.pem -name shop -out server.p12` },
    { title: 'PROPERTIES', name: 'application.properties (Spring Boot)', src: `# one bundle for the server identity, one for trust; reloaded when the files change
spring.ssl.bundle.pem.web.keystore.certificate=file:/certs/tls.crt
spring.ssl.bundle.pem.web.keystore.private-key=file:/certs/tls.key
spring.ssl.bundle.pem.web.reload-on-update=true
server.ssl.bundle=web

# mutual TLS: refuse clients without a certificate from our CA
spring.ssl.bundle.pem.web.truststore.certificate=file:/certs/client-ca.crt
server.ssl.client-auth=need` }],
  quiz: [
    ['Which store contains the private key of a server?', ['The truststore', 'The keystore', 'cacerts'], 1, 'Truststores contain only certificates of others.'],
    ['What does `PKIX path building failed` mean?', ['The password is wrong', 'The port is closed', 'No chain leads from the server’s certificate to a trusted CA'], 2, 'Import the right CA, or have the server send its intermediate certificate.'],
    ['What does mTLS add?', ['The client proves its identity with a certificate as well', 'A second encryption', 'Faster handshakes'], 0, 'Both sides then need a keystore and a truststore.'],
  ],
  cheat: ['TLS = confidentiality + integrity + authenticity; trust comes from the client’s CA list (cacerts).', 'Keystore: my private key + chain. Truststore: CAs I believe. Both PKCS12.', 'PKIX error: internal CA, self-signed, missing intermediate, or TLS-inspecting proxy → import the CA.', 'Names are checked against the SAN; raw SSLSocket needs setEndpointIdentificationAlgorithm("HTTPS").', 'Never use empty trust managers or a verifier that returns true, not even for tests.', 'mTLS: needClientAuth + client keystore; authenticates, does not authorise.', 'Debug: keytool -printcert -sslserver host:443, -Djavax.net.debug=ssl:handshake. Monitor notAfter.'],
}),
'simple-web-server': lesson({
  min: 20,
  learn: ['Serve a folder with `jwebserver` (Java 18) and know its limits', 'Build small endpoints with `com.sun.net.httpserver.HttpServer`', 'Use contexts, filters and an executor correctly', 'Prevent path traversal when files are served', 'Take URIs apart with `URI`, encode and resolve them properly', 'Know why the `URL` constructors are deprecated (Java 20) and `URL.equals` is dangerous'],
  met: ['Threads', 'Good for', 'Encoding'],
  boxes: [['req', 'Request', 'globe', 'GET /files/a.txt?x=1'], ['server', 'HttpServer', 'server', 'in the JDK since 6'], ['ctx', 'Context', 'route', 'longest path prefix wins'], ['handler', 'Handler', 'code', 'HttpExchange → answer']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'PARTS OF A URI', c: ['https :// ana@shop.example:8443 /a%20b/c ?q=1&r=2 #top', 'scheme    authority (user, host, port)   path   query   fragment'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'A web server without Tomcat?',
      p: ['Sometimes you want only to share a folder in the network, test a web page that fetches JSON, simulate a partner’s API in a test, or offer a health check from a command-line program. A framework is too much for that. Python developers type `python -m http.server`; since **Java 18** (JEP 408) you type `jwebserver`.',
        'Behind it is an HTTP server that has been part of the JDK since Java 6, in the package `com.sun.net.httpserver`. In spite of the name it is an official, supported API in the module `jdk.httpserver`. The second half of this lesson deals with something you need with every web program: **URIs**, their parts, encoding, and the security errors that arise from handling them carelessly.'],
      c: ['key', 'jwebserver is for development and tests. For production, use a real server.'], on: ['req', 'server'], f: [['req', 'server', 'good', '']], o: { mem: { hl: [0] } }, note: 'jwebserver -p 8000 -d C:/site', m: ['1', 'dev, tests', '-'], v: 'Java 18' },
    { tag: 'CODE', n: 'jwebserver', h: 'One command, static files only',
      p: ['`jwebserver` serves the current directory on port 8000, bound to **127.0.0.1**, so that nobody else in the network can see your files. `-b 0.0.0.0` opens it to all, `-p` sets the port, `-d` the directory, `-o verbose` prints headers as well. It answers only `GET` and `HEAD`; other methods receive 405. It shows directory listings and sends `index.html` if there is one.',
        'On purpose it lacks TLS, authentication, CGI and caching. Hidden files and symbolic links are not served. In Docker you need `-b 0.0.0.0`, since otherwise the server listens only inside the container, the most common reason for “works locally, but not in the container”, and not just with this server.'],
      c: ['tip', 'Bound to 127.0.0.1 means: reachable only from this machine, or only from inside this container.'], on: ['server'], o: { mem: { c: ['jwebserver                     127.0.0.1:8000, current directory', 'jwebserver -b 0.0.0.0 -p 9000  visible in the network', 'POST → 405 · hidden files → 404'], hl: [0, 1] } }, note: 'jwebserver -b 0.0.0.0 -p 9000 -d /data/site -o verbose', m: ['1', 'static files', '-'], v: 'Java 18' },
    { tag: 'CONCEPT', n: 'HttpServer', h: 'Endpoints with `HttpServer` and `HttpExchange`',
      p: ['`HttpServer.create(address, backlog)`, then `createContext("/health", exchange -> …)`, then `start()`. The **`HttpExchange`** contains everything about one request: `getRequestMethod()`, `getRequestURI()`, `getRequestHeaders()`, `getRequestBody()`. For the answer, set headers first, then call `sendResponseHeaders(status, length)`, then write the body and **close** the exchange.',
        'The length argument has a trap. A positive number is the exact number of **bytes**, not characters: `"Zoë".length()` is 3, but there are 4 bytes. **0** means “unknown length, send chunked”, and **-1** means “no body”. If you promise more bytes than you write, the client waits; if you write more, an `IOException` follows. Whoever forgets `close()` leaves connections open.'],
      c: ['warn', 'sendResponseHeaders(200, n): n bytes exactly, 0 = chunked, -1 = no body.'], on: ['server', 'handler'], f: [['ctx', 'handler', 'good', 'exchange']], o: { mem: { c: ['1  headers.set("Content-Type", "application/json")', '2  sendResponseHeaders(200, bytes.length)', '3  getResponseBody().write(bytes)', '4  close()'], hl: [1, 3] } }, note: 'byte[] b = json.getBytes(UTF_8); x.sendResponseHeaders(200, b.length);', m: ['1', 'small endpoints', 'bytes, not chars'], v: 'Java 6' },
    { tag: 'THEORY', n: 'Contexts', h: 'The longest prefix wins, and `/` catches everything',
      p: ['A context is a path **prefix**. For a request the server chooses the context with the longest matching prefix: `/api/orders/7` reaches the context `/api/orders` before `/api`. There are no path variables such as `{id}`; you cut them out of the path yourself. If no context matches, the server replies 404.',
        'Up to JDK 26 the comparison is purely textual: the context `/api` also receives `/apixyz`. JDK 27 compares whole path segments by default, so `/apixyz` no longer matches (`-Dsun.net.httpserver.pathMatcher=stringPrefix` brings the old rule back). In every version `/` catches everything that nobody else wanted, including `/favicon.ico` and typing errors. So check the rest of the path in the handler, and answer 404 for unknown ones, 405 with an `Allow` header for the wrong method.'],
      c: ['key', 'Contexts are prefixes, not routes. Check the method and the rest of the path yourself.'], on: ['ctx', 'handler'], o: { mem: { c: ['/api/orders  ← /api/orders/7', '/api         ← /api/users', '/            ← everything else'], hl: [0] } }, note: 'String rest = x.getRequestURI().getPath().substring(x.getHttpContext().getPath().length());', m: ['1', '-', '-'] },
    { tag: 'PROBLEM', n: 'One thread', h: 'The default executor handles one request at a time',
      p: ['Without an executor, the server runs all handlers **in its dispatcher thread**. A request that takes two seconds holds up all the others, and a handler that calls its own server waits for itself for ever. In tests this shows up as mysterious hanging. Always set an executor: `server.setExecutor(Executors.newVirtualThreadPerTaskExecutor())`.',
        'From then on, handlers run concurrently, so shared data must be thread-safe: `ConcurrentHashMap` instead of `HashMap`, `AtomicLong` for counters. That holds for every web server, including Spring controllers. `stop(delay)` ends the server and waits at most `delay` seconds for current requests; the executor must be closed separately, because the server does not know whether others use it.'],
      c: ['warn', 'No executor = one request at a time. Set virtual threads as the first thing.'], bad: ['server'], on: ['handler'], o: { mem: { c: ['default:  [slow 2 s.........][A][B]', 'virtual:  [slow 2 s.........]', '          [A][B]'], hl: [0] } }, note: 'server.setExecutor(Executors.newVirtualThreadPerTaskExecutor());', m: ['1 → 1 per request', '-', '-'] },
    { tag: 'CONCEPT', n: 'Filters', h: 'Filters: logging, authentication, errors',
      p: ['A `Filter` surrounds the handler: code before, `chain.doFilter(exchange)`, code after. This is the **chain of responsibility** pattern, the same as servlet filters and the Spring Security chain. Typical uses are logging with duration, checking an API key, CORS headers, and turning exceptions into a clean 500 instead of a broken connection.',
        'Since Java 18 there are comfortable factories: `Filter.beforeHandler("…", x -> …)`, `Filter.afterHandler`, and `Filter.adaptRequest`. `HttpHandlers.of(200, headers, "ok")` returns a fixed answer, `HttpHandlers.handleOrElse(predicate, a, b)` chooses between two handlers, for instance by method. Filters belong to a context: `context.getFilters().add(filter)`, in the order in which they are to run.'],
      c: ['tip', 'An exception in a handler closes the connection without an answer. An outer filter makes it a 500.'], on: ['ctx', 'handler'], f: [['req', 'ctx', 'good', ''], ['ctx', 'handler', 'good', 'filters']], o: { mem: { c: ['log → auth → errors → handler', 'doFilter: before … chain.doFilter(x) … after'], hl: [0] } }, note: 'Filter.beforeHandler("api key", x -> { … })   // Java 18', m: ['-', '-', '-'], v: 'Java 18' },
    { tag: 'PROBLEM', n: 'Path traversal', h: '`/files/../../etc/passwd`: leaving the folder',
      p: ['If a handler builds a path from the request, `Path.of("/srv/files" + requestPath)`, an attacker asks for `/files/..%2f..%2fetc/passwd`. `getPath()` decodes `%2f` to `/`, and the file outside is delivered. This is **path traversal**, one of the oldest web vulnerabilities and still found every month, also when unpacking ZIP files (“Zip Slip”).',
        'The correct check works with resolved paths, not with strings: `Path target = root.resolve(name).normalize(); if (!target.startsWith(root)) → 404`. `Path.startsWith` compares whole elements, unlike the string method, for which `/srv/files-secret` begins with `/srv/files`. If users can create links in the folder, use `toRealPath()`. Best of all is not to take file names from requests, but IDs that you look up.'],
      c: ['warn', 'Searching for “..” in the string is not enough. normalize(), then Path.startsWith(root).'], bad: ['req', 'handler'], o: { mem: { c: ['/files/..%2f..%2fsecret.txt', 'getPath() → /files/../../secret.txt', 'root.resolve(…).normalize().startsWith(root) → false → 404'], hl: [2] } }, note: 'if (!target.startsWith(root) || !Files.isRegularFile(target)) return notFound(x);', m: ['-', '-', 'decoded!'] },
    { tag: 'CONCEPT', n: 'URI anatomy', h: 'Scheme, authority, path, query, fragment',
      p: ['`URI` (RFC 2396/3986) splits a text into its parts without any network access. `getHost()`, `getPort()` (-1 if none is given), `getPath()`, `getQuery()`, `getFragment()`. Each of the last three has a **raw** variant: `getRawPath()` returns `/a%20b`, `getPath()` the decoded `/a b`. The fragment is never sent to the server, only the browser uses it.',
        '`URI.create(text)` throws an unchecked `IllegalArgumentException` and is meant for constants; `new URI(text)` throws the checked `URISyntaxException` and suits input from outside. A space or `|` is not allowed in a URI and leads to this exception. A **URL** is a URI that says where something is; a URN such as `urn:isbn:…` only names it. `java.net.URL` can additionally open connections.'],
      c: ['key', 'Raw getters return what was sent, the others decode. Split first, decode afterwards.'], on: ['req'], o: { mem: { hl: [0, 1] } }, note: 'URI u = URI.create("https://shop.example/a%20b?q=1#top");   u.getPath() → "/a b"   u.getRawPath() → "/a%20b"', m: ['-', '-', 'raw vs decoded'], hub: [['rest', 'urls']] },
    { tag: 'PROBLEM', n: 'Decode too early', h: 'Why `getQuery().split("&")` breaks',
      p: ['Take `?name=Tom%26Jerry&x=1`. `getQuery()` decodes first, giving `name=Tom&Jerry&x=1`, and splitting at `&` yields three pieces instead of two. The right order: take **`getRawQuery()`**, split at `&`, split each piece at the first `=`, and decode keys and values individually with `URLDecoder.decode(s, UTF_8)`.',
        '`getQuery()` has another gap: it does not turn **`+`** into a space, as `+` has this meaning only in form encoding, not in URIs. `URLEncoder`/`URLDecoder` are, despite their names, made for form encoding: `URLEncoder` writes a space as `+`, right in a query but wrong in a path, where it must be `%20`. For paths use `.replace("+", "%20")` or the multi-argument constructor of `URI`.'],
      c: ['warn', 'Split the raw query first, then decode each part. Decoding first creates new separators.'], bad: ['req'], on: ['handler'], o: { mem: { c: ['raw:     name=Tom%26Jerry & x=1        → 2 parameters ✓', 'decoded: name=Tom & Jerry & x=1        → 3 pieces ✗', '“+” = space only in queries and forms, not in paths'], hl: [0, 2] } }, note: 'for (String p : uri.getRawQuery().split("&")) { int i = p.indexOf(\'=\'); … decode(p.substring(i + 1)) }', m: ['-', '-', '+ or %20'] },
    { tag: 'CODE', n: 'Resolve', h: 'Relative addresses: the slash decides',
      p: ['`base.resolve("x")` works like a link in a web page. `https://h/api/v1` plus `orders` gives `https://h/api/orders`: the last segment `v1` is **replaced**, since the base has no slash at the end. With `https://h/api/v1/` you obtain `https://h/api/v1/orders`. And `resolve("/orders")` with a leading slash always starts at the root: `https://h/orders`.',
        'This causes many 404 errors after changing a base URL in the configuration. Decide on a convention, for instance “base always ends with a slash, paths never begin with one”, and check it at start-up. A dangerous case: `resolve` with user input. `base.resolve("https://evil.example/")` returns the foreign address completely, and with it possibly your access token.'],
      c: ['tip', 'Base with a trailing slash, relative part without a leading one: then resolve does what you expect.'], on: ['req'], o: { mem: { c: ['https://h/api/v1   + orders  → https://h/api/orders', 'https://h/api/v1/  + orders  → https://h/api/v1/orders', 'https://h/api/v1/  + /orders → https://h/orders'], hl: [1] } }, note: 'URI.create("https://h/api/v1/").resolve("orders")', m: ['-', '-', '-'] },
    { tag: 'VERSION', n: 'URL deprecated', h: '`new URL(…)` is deprecated, and `URL.equals` asks the network',
      p: ['Java 20 deprecated all public constructors of `java.net.URL`, because they check hardly anything: `new URL("http://a b")` succeeds. The replacement is `URI.create(text).toURL()`, or `URL.of(uri, handler)`. The detour over `URI` parses strictly and reports errors where they arise instead of later on connecting.',
        'The strangest trap of the class: `URL.equals` and `hashCode` **resolve the host name** by DNS. Two different names with the same IP address count as equal, the comparison can take seconds, and the result depends on whether you are online. A `HashSet<URL>` is therefore a classic performance error. Use `URI` as key and for storage, and convert to `URL` only at the place where an old API needs it.'],
      c: ['warn', 'Never put URL objects in a HashMap or HashSet: equals and hashCode perform DNS lookups.'], bad: ['req'], o: { mem: { c: ['new URL(text)             deprecated since Java 20', 'URI.create(text).toURL()  instead', 'URL.equals → DNS lookup, URI.equals → text'], hl: [1, 2] } }, note: 'Set<URI> visited   // not Set<URL>', m: ['blocks', '-', '-'], v: 'Java 20' },
    { tag: 'CASE', n: 'SSRF', h: 'Case: the preview service that calls itself',
      p: ['A chat shows previews of links: the server fetches the address the user sends. Somebody enters `http://169.254.169.254/latest/meta-data/` and receives the cloud credentials of the server, or `http://localhost:8080/admin`. This is **server-side request forgery** (SSRF): the attacker uses your server as a tool behind the firewall.',
        'The first fix checked `uri.getHost().endsWith("example.com")`, and `evil-example.com` passed. The second compared the IP, but the name resolved to another address on the actual call (DNS rebinding). The solution has several layers: allow only `https` and port 443, an allow-list of hosts where possible, reject private and loopback addresses after resolving and connect to precisely the checked address, do not follow redirects automatically, and let a network rule forbid internal targets.'],
      c: ['key', 'A URL from a user is an instruction to your server. Check scheme, host, resolved address and redirects.'], bad: ['req', 'handler'], o: { mem: { c: ['http://169.254.169.254/…   cloud metadata', 'http://localhost:8080/admin', 'file:///etc/passwd   with URL.openStream()!'], hl: [0, 1, 2] } }, note: 'InetAddress a = InetAddress.getByName(host); a.isLoopbackAddress() || a.isSiteLocalAddress() || a.isLinkLocalAddress()', m: ['-', '-', '-'] },
    { tag: 'TRADE-OFF', n: 'When which server', h: 'JDK server, embedded Tomcat or Spring Boot?',
      p: ['The JDK server is excellent for **tests**, small tools, health checks of batch programs, the redirect target of an OAuth login on the command line, and teaching. It starts in milliseconds and needs no dependency. It lacks HTTP/2, WebSocket, compression, routing, validation and many protective limits against malicious clients.',
        'As soon as people or other services depend on it, take Tomcat, Jetty, Undertow or Netty, usually through Spring Boot, Quarkus, Javalin or Helidon. Those bring metrics, graceful shutdown, limits and security updates. In a test, WireMock offers more when you need to verify calls or simulate errors; for two fixed answers, `HttpServer` with port 0 is quicker to write than its configuration.'],
      c: ['tip', 'HttpServer on port 0 is the quickest fake partner for an integration test.'], on: ['server', 'handler'], o: { mem: { c: ['test double, tool, health check   → HttpServer', 'static files for development       → jwebserver', 'anything public                    → real server / framework'], hl: [0, 1] } }, note: 'HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0)', m: ['-', 'dev, tests', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Embedded server and URIs in one table',
      p: ['`jwebserver` shares a folder, `HttpServer` answers small endpoints, if you set an executor, give the length in bytes and close the exchange. URIs are split in raw form and decoded afterwards; file paths are normalised and checked; addresses from users are dangerous.',
        'For interviews: explain path traversal and SSRF with an example, the difference between `URI` and `URL`, and why `URL.equals` is problematic. That completes networking. The next part, concurrency, explains what actually happens when many of these requests are processed at the same time.'],
      c: ['key', 'Executor, byte length, close. Raw first, then decode. Never trust a path or URL from outside.'], on: ['req', 'server', 'ctx', 'handler'], note: 'HttpServer · HttpExchange · Filter · URI', m: ['virtual', 'dev, tests', 'raw → decode'],
      table: [['Topic', 'Right', 'Wrong'], ['Executor', 'virtual threads', 'none: one request at a time'], ['Length', 'bytes.length, 0 = chunked, -1 = none', 'String.length()'], ['File from a request', 'normalize + Path.startsWith', 'search for “..”'], ['Query', 'getRawQuery, split, decode', 'getQuery().split("&")'], ['Space in a path', '%20', '+'], ['Base address', 'ends with /', 'resolve replaces the last segment'], ['Key in a map', 'URI', 'URL (DNS in equals)'], ['Create a URL', 'URI.create(s).toURL()', 'new URL(s), deprecated in 20']] },
  ],
  code: { title: 'JAVA', name: 'MiniServer.java', noviz: true, local: 'it starts an HTTP server and opens sockets', src: `import com.sun.net.httpserver.*;
import java.io.IOException;
import java.net.*;
import java.net.http.*;
import java.net.http.HttpResponse.BodyHandlers;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class Main {
    static void answer(HttpExchange x, int status, String text) throws IOException {
        byte[] b = text.getBytes(StandardCharsets.UTF_8);                // the length is in bytes, not characters
        x.getResponseHeaders().set("Content-Type", "text/plain; charset=utf-8");
        x.sendResponseHeaders(status, b.length);
        try (x; var out = x.getResponseBody()) { out.write(b); }
    }

    static HttpHandler files(Path root) {
        return x -> {
            String rest = x.getRequestURI().getPath().substring(x.getHttpContext().getPath().length());      // decoded!
            Path target = root.resolve(rest).normalize();
            if (!target.startsWith(root) || !Files.isRegularFile(target)) answer(x, 404, "not found");
            else answer(x, 200, Files.readString(target));
        };
    }

    public static void main(String[] args) throws Exception {
        Path dir = Files.createTempDirectory("site"), root = Files.createDirectory(dir.resolve("public"));
        Files.writeString(root.resolve("hello.txt"), "Zoë");
        Files.writeString(dir.resolve("secret.txt"), "password");

        HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        ExecutorService exec = Executors.newVirtualThreadPerTaskExecutor();
        server.setExecutor(exec);                                         // without it: one request at a time
        AtomicInteger hits = new AtomicInteger();

        server.createContext("/files/", files(root));
        server.createContext("/health", HttpHandlers.of(200, Headers.of("Content-Type", "text/plain"), "UP"));     // Java 18
        HttpContext boom = server.createContext("/boom", x -> { throw new IllegalStateException("bug"); });
        boom.getFilters().add(new Filter() {
            @Override public void doFilter(HttpExchange x, Chain chain) throws IOException {
                try { chain.doFilter(x); } catch (RuntimeException e) { answer(x, 500, "sorry"); }
            }
            @Override public String description() { return "exceptions become 500"; }
        });
        HttpContext api = server.createContext("/api", x -> answer(x, 200, "longest prefix: " + x.getHttpContext().getPath() + " for " + x.getRequestURI()));
        api.getFilters().add(Filter.beforeHandler("count", x -> hits.incrementAndGet()));
        server.createContext("/api/orders", x -> answer(x, 200, "longest prefix: " + x.getHttpContext().getPath() + " for " + x.getRequestURI()));
        server.start();

        String base = "http://127.0.0.1:" + server.getAddress().getPort();
        HttpClient client = HttpClient.newHttpClient();
        for (String path : new String[] {"/health", "/files/hello.txt", "/files/..%2fsecret.txt", "/boom", "/api/orders/7", "/api/users", "/nope"}) {
            var r = client.send(HttpRequest.newBuilder(URI.create(base + path)).build(), BodyHandlers.ofString());
            String body = r.body().startsWith("<") ? "(default page)" : r.body();
            System.out.println(path + " → " + r.statusCode() + " " + body);
        }
        System.out.println("requests counted by the filter: " + hits);

        client.close();
        server.stop(0);
        exec.close();
        for (Path p : new Path[] {root.resolve("hello.txt"), root, dir.resolve("secret.txt"), dir}) Files.delete(p);
    }
}`, out: `/health → 200 UP
/files/hello.txt → 200 Zoë
/files/..%2fsecret.txt → 404 not found
/boom → 500 sorry
/api/orders/7 → 200 longest prefix: /api/orders for /api/orders/7
/api/users → 200 longest prefix: /api for /api/users
/nope → 404 (default page)
requests counted by the filter: 1` },
  codes: [
    { title: 'JAVA', name: 'Uris.java', src: `import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

public class Main {
    static Map<String, String> query(URI uri) {
        Map<String, String> out = new LinkedHashMap<>();
        if (uri.getRawQuery() == null) return out;
        for (String pair : uri.getRawQuery().split("&")) {                  // split first …
            int i = pair.indexOf('=');
            String key = i < 0 ? pair : pair.substring(0, i), value = i < 0 ? "" : pair.substring(i + 1);
            out.put(URLDecoder.decode(key, StandardCharsets.UTF_8), URLDecoder.decode(value, StandardCharsets.UTF_8));   // … then decode
        }
        return out;
    }

    public static void main(String[] args) throws Exception {
        URI u = URI.create("https://ana@shop.example:8443/a%20b/c?name=Tom%26Jerry&city=New+York#top");
        System.out.println(u.getScheme() + " | " + u.getHost() + " | " + u.getPort() + " | " + u.getPath() + " | " + u.getRawPath() + " | " + u.getFragment());
        System.out.println("right: " + query(u));
        System.out.println("wrong: " + Arrays.toString(u.getQuery().split("&")));

        for (String base : new String[] {"https://h/api/v1", "https://h/api/v1/"})
            System.out.println(base + " + orders → " + URI.create(base).resolve("orders") + "   + /orders → " + URI.create(base).resolve("/orders"));
        System.out.println("foreign address wins: " + URI.create("https://h/api/").resolve("https://evil.example/x"));
        System.out.println(URI.create("https://h/a/./b/../c").normalize());

        System.out.println("query: " + URLEncoder.encode("a b/ü", StandardCharsets.UTF_8) + "   path: " + new URI("https", "h", "/a b/ü", null).toASCIIString());
        try {
            new URI("https://h/a b");
        } catch (URISyntaxException e) {
            System.out.println(e.getReason() + " at " + e.getIndex());
        }
    }
}`, out: `https | shop.example | 8443 | /a b/c | /a%20b/c | top
right: {name=Tom&Jerry, city=New York}
wrong: [name=Tom, Jerry, city=New+York]
https://h/api/v1 + orders → https://h/api/orders   + /orders → https://h/orders
https://h/api/v1/ + orders → https://h/api/v1/orders   + /orders → https://h/orders
foreign address wins: https://evil.example/x
https://h/a/c
query: a+b%2F%C3%BC   path: https://h/a%20b/%C3%BC
Illegal character in path at 11` },
    { title: 'SHELL', name: 'jwebserver', src: `jwebserver                                  # this folder on http://127.0.0.1:8000/
jwebserver -p 9000 -d /data/site -o verbose # other port, folder (absolute path), print headers
jwebserver -b 0.0.0.0                       # visible in the network, needed inside a container
java -m jdk.httpserver                      # the same without the launcher` }],
  quiz: [
    ['What does `sendResponseHeaders(200, 0)` mean?', ['No body', 'A body of unknown length, sent in chunks', 'An error'], 1, 'For no body, pass -1.'],
    ['How do you read query parameters safely?', ['Split getQuery() at &', 'A regular expression over the whole URI', 'Split getRawQuery() at &, then decode each part'], 2, 'Decoding first would turn %26 into a separator.'],
    ['Why not use `HashSet<URL>`?', ['equals and hashCode resolve host names by DNS', 'URL is mutable', 'URL has no hashCode'], 0, 'Use URI, which compares text.'],
  ],
  cheat: ['jwebserver (18): static files, GET/HEAD, 127.0.0.1:8000; -b 0.0.0.0 in containers.', 'HttpServer: create → setExecutor(virtual) → createContext(prefix) → start; longest prefix wins.', 'sendResponseHeaders(status, bytes | 0 chunked | -1 none), write, close.', 'Files: root.resolve(x).normalize().startsWith(root), as Path and not as String.', 'URI: getRawQuery → split → decode. + means space only in queries/forms; path needs %20.', 'resolve: base with trailing /, relative part without leading /.', 'new URL() deprecated in 20; URL.equals does DNS. User URLs → SSRF checks.'],
}),
};
