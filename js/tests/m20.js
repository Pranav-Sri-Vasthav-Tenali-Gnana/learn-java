export default {
'sockets-tcp-udp': [
  ['m', 'What does `ServerSocket.accept()` return?', ['A new Socket for the connected client', 'The ServerSocket itself', 'An InputStream', 'The port of the client'], 0, 'The ServerSocket goes on listening; each client gets its own Socket.'],
  ['m', 'What does `new ServerSocket(0)` do?', ['It throws an exception', 'It binds to a free port chosen by the system', 'It listens on all ports', 'It creates an unbound socket'], 1, 'getLocalPort() tells you which one; ideal for tests.'],
  ['m', 'A client sends 100 bytes with one `write`. What does the server’s first `read(buf)` return?', ['Always 100', '100 or an exception', 'Between 1 and 100 (or more if further data followed)', 'Always buf.length'], 2, 'TCP is a stream; the number of reads is independent of the number of writes.'],
  ['m', 'What is framing?', ['Encrypting a connection', 'Opening several connections', 'Compressing the data', 'Marking where a message begins and ends'], 3, 'Common forms are a delimiter or a length prefix.'],
  ['m', 'What is the default of `setSoTimeout`?', ['0, i.e. wait without limit', '30 seconds', '2 minutes', 'It depends on the server'], 0, 'A dead peer then blocks the thread for ever.'],
  ['m', 'What does “Connection refused” tell you?', ['DNS failed', 'The host answered, but nobody listens on the port', 'The password is wrong', 'A packet was lost'], 1, 'A wrong port, a stopped service or a service bound only to 127.0.0.1.'],
  ['m', 'What is the usual reason for “Connect timed out”?', ['The server closed the connection', 'The client sent too much', 'Packets are dropped, for example by a firewall or a wrong IP', 'The charset is wrong'], 2, 'No answer at all comes back, in contrast to “refused”.'],
  ['m', 'What does a return value of -1 from `read()` on a socket mean?', ['A timeout', 'A network error', 'No data at the moment', 'The other side has closed its output properly'], 3, 'It is the regular end of the stream.'],
  ['m', 'Your server has thousands of sockets in `CLOSE_WAIT`. What is the cause?', ['Your program does not close sockets the peer has closed', 'The network is slow', 'The clients forget to close', 'TCP keep-alive is off'], 0, 'The OS waits for your close(); use try-with-resources.'],
  ['m', 'What does `shutdownOutput()` do?', ['It closes the socket', 'It ends your sending direction, while you can still read', 'It flushes the buffer only', 'It stops the server'], 1, 'The peer reads -1 and knows the request is complete.'],
  ['m', 'What does a successful `write()` to a socket guarantee?', ['The peer has processed the data', 'The peer’s OS has received them', 'They have been copied into the local send buffer', 'They are on the peer’s disk'], 2, 'Only an answer at protocol level proves processing.'],
  ['m', 'Why is a fixed pool of 200 platform threads vulnerable in a blocking server?', ['Pools are not thread-safe', 'Threads cannot share a port', 'accept() works only in one thread', '200 slow or idle clients occupy all threads'], 3, 'This is the slowloris attack; timeouts and virtual threads help.'],
  ['m', 'What happens when a virtual thread blocks in `socket.read()`?', ['It is parked and the carrier thread runs other virtual threads', 'The carrier thread blocks as well', 'An exception is thrown', 'The JVM starts a new process'], 0, 'That is why one virtual thread per connection scales.'],
  ['m', 'Which statement about UDP is right?', ['It guarantees order', 'One send corresponds to one receive or to none', 'It needs accept()', 'It repeats lost packets'], 1, 'Boundaries are kept, but arrival and order are not guaranteed.'],
  ['m', 'The buffer of a `DatagramPacket` is smaller than the received datagram. What happens?', ['The rest comes with the next receive', 'An exception', 'The rest is discarded', 'The buffer grows'], 2, 'So size the buffer for the largest expected packet.'],
  ['m', 'Why does one slow client endanger a simple chat server?', ['It uses too much CPU', 'It blocks accept()', 'It corrupts the data of others', 'println to it blocks when its buffers are full, and the loop stops for all'], 3, 'A bounded queue with a writer per client isolates it.'],
  ['m', 'What does `setTcpNoDelay(true)` do?', ['It sends small packets at once (Nagle’s algorithm off)', 'It switches off timeouts', 'It uses UDP', 'It enlarges the buffer'], 0, 'Useful for request–response traffic with small messages.'],
  ['m', 'Why must a length prefix be checked before allocating the array?', ['To avoid negative indexes only', 'A false length could make you allocate gigabytes', 'Arrays have to be even', 'The compiler demands it'], 1, 'Refuse frames that exceed a sensible maximum.'],
  ['m', 'What does `TIME_WAIT` mean?', ['The server is overloaded', 'A read timeout has occurred', 'The side that closed first keeps the address pair for a while', 'A handshake is in progress'], 2, 'This keeps late packets out of new connections; it is normal.'],
  ['m', 'A read timeout of 5 s is set, and the server sends one byte every 4 s. When does the timeout occur?', ['After 5 s', 'After 8 s', 'After 10 s', 'Never, because each read gets data in time'], 3, 'The timeout applies to each read call; use a deadline for the whole reply.'],
  ['o', `import java.net.*;

public class Main {
    public static void main(String[] args) throws Exception {
        try (ServerSocket server = new ServerSocket(0);
             Socket c = new Socket("localhost", server.getLocalPort());
             Socket s = server.accept()) {
            System.out.println((s.getLocalPort() == server.getLocalPort()) + " " + (s.getPort() == c.getLocalPort())
                + " " + (c.getPort() == server.getLocalPort()));
        }
    }
}`, ['false true true', 'true false true', 'true true true', 'true true false'], 2, 'The accepted socket shares the server port; the remote port is the client’s.'],
  ['o', `import java.net.*;

public class Main {
    public static void main(String[] args) throws Exception {
        try (ServerSocket server = new ServerSocket(0);
             Socket c = new Socket("localhost", server.getLocalPort())) {
            c.getOutputStream().write(7);
            System.out.println("sent");
            try (Socket s = server.accept()) {
                System.out.println(s.getInputStream().read());
            }
        }
    }
}`, ['sent\n7', 'Connection refused', 'sent\n-1', '7\nsent'], 0, 'The OS completes the handshake and buffers the byte before accept() is called.'],
  ['o', `import java.net.*;

public class Main {
    public static void main(String[] args) throws Exception {
        try (ServerSocket server = new ServerSocket(0);
             Socket c = new Socket("localhost", server.getLocalPort());
             Socket s = server.accept()) {
            c.getOutputStream().write(new byte[] {1, 2});
            c.shutdownOutput();
            var in = s.getInputStream();
            System.out.print(in.read() + " " + in.read() + " " + in.read() + " | ");
            s.getOutputStream().write(9);
            System.out.println(c.getInputStream().read());
        }
    }
}`, ['1 2 0 | 9', '1 2 -1 | -1', '1 2 -1 | SocketException', '1 2 -1 | 9'], 3, 'Half-close: the server sees the end, yet can still answer.'],
  ['o', `import java.net.*;

public class Main {
    public static void main(String[] args) throws Exception {
        try (ServerSocket server = new ServerSocket(0);
             Socket c = new Socket("localhost", server.getLocalPort())) {
            c.setSoTimeout(50);
            try {
                c.getInputStream().read();
            } catch (SocketTimeoutException e) {
                System.out.println("timeout, closed: " + c.isClosed());
            }
        }
    }
}`, ['timeout, closed: true', 'timeout, closed: false', '-1', 'nothing is printed'], 1, 'The timeout does not close the socket; you decide what to do.'],
  ['o', `import java.io.*;

public class Main {
    public static void main(String[] args) throws Exception {
        var bytes = new ByteArrayOutputStream();
        var out = new DataOutputStream(bytes);
        for (String s : new String[] {"ab", "cde"}) { out.writeInt(s.length()); out.writeBytes(s); }
        byte[] wire = bytes.toByteArray();
        var in = new DataInputStream(new ByteArrayInputStream(wire));
        System.out.print(wire.length + " ");
        while (in.available() > 0) System.out.print(new String(in.readNBytes(in.readInt())) + ".");
        System.out.println();
    }
}`, ['5 abcde.', '13 abcde.', '13 ab.cde.', '7 ab.cde.'], 2, 'Two length prefixes of four bytes plus five characters; the prefix restores the messages.'],
  ['o', `import java.net.*;

public class Main {
    public static void main(String[] args) throws Exception {
        try (DatagramSocket a = new DatagramSocket(0, InetAddress.getLoopbackAddress()); DatagramSocket b = new DatagramSocket()) {
            a.setSoTimeout(1000);
            b.send(new DatagramPacket("hello".getBytes(), 5, a.getLocalSocketAddress()));
            b.send(new DatagramPacket("yo".getBytes(), 2, a.getLocalSocketAddress()));
            var p = new DatagramPacket(new byte[10], 10);
            a.receive(p);
            System.out.print(new String(p.getData(), 0, p.getLength()) + " ");
            p.setLength(10);
            a.receive(p);
            System.out.println(new String(p.getData(), 0, 5) + " " + p.getLength());
        }
    }
}`, ['hello yollo 2', 'hello yo 2', 'helloyo hello 7', 'hello hello 5'], 0, 'The second packet overwrites only two bytes; the rest of the array is old data.'],
  ['o', `import java.net.*;

public class Main {
    public static void main(String[] args) throws Exception {
        ServerSocket server = new ServerSocket(0);
        Thread t = new Thread(() -> {
            try {
                server.accept();
                System.out.println("client");
            } catch (SocketException e) {
                System.out.println("accept ended");
            } catch (java.io.IOException e) {
                System.out.println("other");
            }
        });
        t.start();
        Thread.sleep(50);
        server.close();
        t.join();
        System.out.println("done");
    }
}`, ['client\ndone', 'done', 'other\ndone', 'accept ended\ndone'], 3, 'Closing the ServerSocket from another thread makes accept() throw: the usual way to stop.'],
  ['o', `import java.net.*;

public class Main {
    public static void main(String[] args) throws Exception {
        try (ServerSocket a = new ServerSocket(0)) {
            try (ServerSocket b = new ServerSocket(a.getLocalPort())) {
                System.out.println("both listen");
            } catch (BindException e) {
                System.out.println("in use");
            }
        }
    }
}`, ['both listen', 'in use', 'Connection refused', 'nothing is printed'], 1, 'A port can have one listener; the second bind fails.'],
  ['o', `java.net.InetAddress a = java.net.InetAddress.getByName("127.0.0.1");
System.out.println(a.isLoopbackAddress() + " " + a.getHostAddress() + " " + a.getAddress().length);`, ['false 127.0.0.1 4', 'true localhost 4', 'true 127.0.0.1 4', 'true 127.0.0.1 16'], 2, 'An IPv4 address has four bytes; a literal address needs no DNS lookup.'],
  ['o', `import java.net.*;

public class Main {
    public static void main(String[] args) throws Exception {
        Socket s = new Socket();
        System.out.print(s.isConnected() + " ");
        try (ServerSocket server = new ServerSocket(0)) {
            s.connect(new InetSocketAddress("localhost", server.getLocalPort()), 1000);
            System.out.print(s.isConnected() + " ");
            s.close();
            System.out.println(s.isConnected() + " " + s.isClosed());
        }
    }
}`, ['false true true true', 'false true false true', 'true true false true', 'false false false true'], 0, 'isConnected means “was ever connected”; it says nothing about the present state.'],
  ['o', `import java.io.*;
import java.net.*;

public class Main {
    public static void main(String[] args) throws Exception {
        try (ServerSocket server = new ServerSocket(0);
             Socket c = new Socket("localhost", server.getLocalPort());
             Socket s = server.accept()) {
            var out = new BufferedWriter(new OutputStreamWriter(c.getOutputStream()));
            out.write("ping\\n");
            s.setSoTimeout(100);
            var in = new BufferedReader(new InputStreamReader(s.getInputStream()));
            try { System.out.println(in.readLine()); } catch (SocketTimeoutException e) { System.out.println("nothing yet"); }
            out.flush();
            System.out.println(in.readLine());
        }
    }
}`, ['ping\nnull', 'ping\nping', 'nothing yet\nnull', 'nothing yet\nping'], 3, 'Without flush, the text stays in the writer’s buffer.'],
  ['o', `import java.net.*;

public class Main {
    public static void main(String[] args) throws Exception {
        var address = InetSocketAddress.createUnresolved("db.internal", 5432);
        System.out.println(address.getHostString() + ":" + address.getPort() + " " + address.isUnresolved());
        try {
            new InetSocketAddress("localhost", 70000);
        } catch (IllegalArgumentException e) {
            System.out.println("bad port");
        }
    }
}`, ['db.internal:5432 false\nbad port', 'db.internal:5432 true\nbad port', 'UnknownHostException', 'db.internal:5432 true'], 1, 'createUnresolved avoids DNS; ports range from 0 to 65535.'],
  ['t', 'Why can a TCP receiver get half a message, and what do you do about it?', 'TCP transports a stream of bytes. It may split data at packet borders, join several small writes, or deliver only what happens to have arrived. One write therefore has no relation to one read, even if it often looks that way on localhost.\nThe application protocol must mark messages. With a delimiter, read until a newline, for example. With a length prefix, first read four bytes, check the length against a maximum, then read exactly that many bytes with readNBytes or readFully, which loop internally. Both sides must of course use the same framing.'],
  ['t', 'Compare “Connection refused”, “Connect timed out”, “Read timed out” and “Connection reset”.', 'Refused: the target machine answered with a rejection because no process listens on this port; check the service, port and bind address. Connect timed out: no answer at all, typically a firewall, wrong IP or network problem.\nRead timed out: the connection exists, but the peer did not send data within the limit; look at its load or thread dump. Reset: the peer ended the connection abruptly with RST, because it crashed, closed with unread data, or a proxy removed an idle connection. The distinction immediately narrows the search to network, process or application.'],
  ['t', 'How would you design a blocking server for 50,000 connections in Java 21?', 'One acceptor thread calls accept and starts a virtual thread for each connection. The handler uses ordinary blocking streams, with framing, a read timeout and try-with-resources. When it waits, the virtual thread is parked, so waiting connections use only a little memory.\nThe limits shift to file descriptors (raise ulimit), heap per connection (small buffers), and backend resources, which I protect with a semaphore or connection pool. I add a maximum number of connections, idle timeouts and metrics. Before Java 21, I would have used Netty or another selector-based framework for this number.'],
  ['t', 'Which timeouts does a network client need, and why are the defaults dangerous?', 'A connect timeout limits the handshake, a read timeout limits the wait for data in each read, and a deadline limits the whole operation. With pools there is also the time to obtain a connection.\nJava sockets wait without limit by default. If a partner hangs or a firewall drops packets, the threads stay blocked; after a while all workers wait for the dead system, and a service that has nothing to do with it fails too. With timeouts the error becomes visible, can be handled with a retry or fallback, and does not spread. The read timeout alone is not enough, because a very slow sender restarts it with every byte.'],
  ['t', 'What is the difference between TCP and UDP, and when do you use UDP?', 'TCP establishes a connection and guarantees that bytes arrive complete, in order and without duplicates, and it controls flow and congestion. The price is a handshake, state on both sides and waiting when a packet is lost, since later data must not overtake it.\nUDP sends independent datagrams without guarantee, but with message boundaries, no handshake and one socket for many partners. It suits data where a late packet is worthless, such as voice, video and games, small queries such as DNS, metrics, and as a basis for protocols that implement reliability themselves, such as QUIC in HTTP/3.'],
  ['t', 'What do many connections in CLOSE_WAIT or TIME_WAIT tell you?', 'CLOSE_WAIT means that the peer closed the connection and your operating system is waiting for your process to call close. If the number grows, your code leaks sockets, typically in an error path without try-with-resources. In the end there are no file descriptors left.\nTIME_WAIT arises on the side that closes first and lasts one to four minutes, so that delayed packets do not disturb a new connection. It is normal, but many thousands indicate that a client opens a new connection for each request. A connection pool or HTTP keep-alive solves this better than changing kernel settings.'],
  ['t', 'How do you stop a server that is blocked in accept() and has active connections?', 'Closing the ServerSocket from another thread makes accept throw a SocketException, which the accept loop treats as a signal to end. No new connections are then accepted.\nActive handlers should be able to finish: set a flag that they check between requests, wait for a limited time with awaitTermination, then close the remaining sockets, which also ends blocked reads. Interrupting a platform thread does not end a blocked socket read, whereas a virtual thread reacts by closing the socket. In containers, this sequence belongs in a shutdown hook and must be shorter than the grace period of the orchestrator.'],
  ['t', 'How does TCP slow down a sender that is too fast, and what does that mean for your server?', 'Each side has a receive buffer and tells the other how much space is left, the receive window. If the application reads slowly, the window shrinks to zero, the sender’s send buffer fills, and its write call blocks. This is flow control, i.e. natural backpressure.\nFor a server this means that writing to a slow client can block a thread for an unlimited time, since the read timeout does not apply to writes. Do not distribute messages to many clients in one loop. Give each client a bounded queue with its own writer, and disconnect those whose queue overflows.'],
  ['t', 'Why does an idle pooled connection often fail at its next use?', 'Load balancers, NAT gateways and firewalls remove connections that were idle for a certain time, often 60 seconds to a few minutes, sometimes without notifying the endpoints. The pool still regards the socket as open, since isConnected and isClosed report only local state. The next request gets a connection reset or no answer at all.\nRemedies: configure the pool so that idle connections are closed earlier than the shortest timeout on the path, validate connections before use or send heartbeats, and make requests that are safe to repeat retry once on a new connection.'],
  ['t', 'When is it justified to write your own protocol on sockets?', 'Rarely. Reasons can be a device with a given binary protocol, extreme latency requirements, a proxy that only passes bytes on, or learning. Otherwise HTTP, gRPC, WebSocket or a message broker offers what you would have to build: framing, encryption, authentication, versioning, compression, timeouts, load balancing and tools for observation.\nIf it is necessary, I define framing with a maximum length, a version field in the handshake, TLS from the start, heartbeats, limits per client and clear behaviour for unknown message types. And I would rather build on Netty than on raw selectors.'],
  ['c', 'Length-prefixed frames', 'Write `class Frames` with `static void write(java.io.OutputStream out, String msg) throws java.io.IOException` (4-byte big-endian length, then UTF-8) and `static String read(java.io.InputStream in, int max) throws java.io.IOException`: returns null at a clean end of the stream, throws `java.io.EOFException` if a frame is cut off, and `java.io.IOException` with message `frame too large` if the length is negative or above max. The input may deliver one byte at a time.', `class Frames {
    static void write(java.io.OutputStream out, String msg) throws java.io.IOException {
        out.write(msg.getBytes("UTF-8"));
    }
    static String read(java.io.InputStream in, int max) throws java.io.IOException {
        byte[] buf = new byte[max];
        return new String(buf, 0, Math.max(0, in.read(buf)), "UTF-8");
    }
}`, `var out = new java.io.ByteArrayOutputStream();
Frames.write(out, "hi"); Frames.write(out, ""); Frames.write(out, "Zoë €");
byte[] wire = out.toByteArray();
checkEq(4 + 2 + 4 + 4 + 8, wire.length, "wire size");
var slow = new java.io.FilterInputStream(new java.io.ByteArrayInputStream(wire)) {
    @Override public int read(byte[] b, int off, int len) throws java.io.IOException { return super.read(b, off, Math.min(len, 1)); }
};
checkEq("hi", Frames.read(slow, 100), "first");
checkEq("", Frames.read(slow, 100), "empty message");
checkEq("Zoë €", Frames.read(slow, 100), "utf-8");
checkEq(null, Frames.read(slow, 100), "clean end");
int eof = 0;
for (int cut : new int[] {2, 5}) try { Frames.read(new java.io.ByteArrayInputStream(wire, 0, cut), 100); } catch (java.io.EOFException e) { eof++; }
checkEq(2, eof, "cut in header or body");
int large = 0;
for (byte first : new byte[] {0x7f, -1}) try { Frames.read(new java.io.ByteArrayInputStream(new byte[] {first, 0, 0, 0, 1}), 100); } catch (java.io.IOException e) { if ("frame too large".equals(e.getMessage())) large++; }
checkEq(2, large, "limit");`, `import java.io.*;
import java.nio.charset.StandardCharsets;

class Frames {
    static void write(OutputStream out, String msg) throws IOException {
        byte[] b = msg.getBytes(StandardCharsets.UTF_8);
        DataOutputStream d = new DataOutputStream(out);
        d.writeInt(b.length);
        d.write(b);
        d.flush();
    }

    static String read(InputStream in, int max) throws IOException {
        byte[] head = in.readNBytes(4);
        if (head.length == 0) return null;
        if (head.length < 4) throw new EOFException("header");
        int len = (head[0] & 255) << 24 | (head[1] & 255) << 16 | (head[2] & 255) << 8 | head[3] & 255;
        if (len < 0 || len > max) throw new IOException("frame too large");
        byte[] body = in.readNBytes(len);
        if (body.length < len) throw new EOFException("body");
        return new String(body, StandardCharsets.UTF_8);
    }
}`],
  ['c', 'Upper-case server', 'Write `class UpperServer implements AutoCloseable`: the constructor starts listening on a free port and serves each client in its own thread, answering every line with its upper-case version. `int port()` returns the port; `close()` stops listening. A client that connects and sends nothing must not hold up others.', `class UpperServer implements AutoCloseable {
    private final java.net.ServerSocket server;
    UpperServer() throws java.io.IOException {
        server = new java.net.ServerSocket(0);
    }
    int port() { return server.getLocalPort(); }
    @Override public void close() throws java.io.IOException { server.close(); }
}`, `int port;
try (var srv = new UpperServer()) {
    port = srv.port();
    var idle = new java.net.Socket("localhost", port);
    for (int i = 0; i < 2; i++) {
        try (var s = new java.net.Socket("localhost", port)) {
            s.setSoTimeout(3000);
            var out = new java.io.PrintWriter(s.getOutputStream(), true);
            var in = new java.io.BufferedReader(new java.io.InputStreamReader(s.getInputStream()));
            out.println("hello"); out.println("a b");
            checkEq("HELLO", in.readLine(), "first line");
            checkEq("A B", in.readLine(), "second line");
        }
    }
    idle.close();
}
boolean refused = false;
try { new java.net.Socket("localhost", port).close(); } catch (java.net.ConnectException e) { refused = true; }
check(refused, "port closed");`, `import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;

class UpperServer implements AutoCloseable {
    private final ServerSocket server;

    UpperServer() throws IOException {
        server = new ServerSocket(0);
        Thread.ofVirtual().start(() -> {
            try {
                while (true) {
                    Socket s = server.accept();
                    Thread.ofVirtual().start(() -> handle(s));
                }
            } catch (IOException e) {
                // closed
            }
        });
    }

    private static void handle(Socket s) {
        try (s; var in = new BufferedReader(new InputStreamReader(s.getInputStream(), StandardCharsets.UTF_8));
             var out = new PrintWriter(new OutputStreamWriter(s.getOutputStream(), StandardCharsets.UTF_8), true)) {
            for (String line; (line = in.readLine()) != null; ) out.println(line.toUpperCase());
        } catch (IOException e) {
            // client gone
        }
    }

    int port() { return server.getLocalPort(); }
    @Override public void close() throws IOException { server.close(); }
}`, { local: 'it opens real network connections' }],
  ['c', 'Classify connection errors', 'Write `class Probe` with `static String check(String host, int port, int timeoutMs)`: returns `"open"` if a connection succeeds, `"refused"` for a `ConnectException`, `"timeout"` for a `SocketTimeoutException`, `"unknown host"` if the name cannot be resolved, otherwise `"error"`. Never leak the socket.', `class Probe {
    static String check(String host, int port, int timeoutMs) {
        return "open";
    }
}`, `int port;
try (var server = new java.net.ServerSocket(0)) {
    port = server.getLocalPort();
    checkEq("open", Probe.check("127.0.0.1", port, 1000), "listener");
}
checkEq("refused", Probe.check("127.0.0.1", port, 5000), "no listener");
checkEq("unknown host", Probe.check("no-such-host.invalid", 80, 1000), "dns");`, `import java.io.IOException;
import java.net.*;

class Probe {
    static String check(String host, int port, int timeoutMs) {
        InetSocketAddress address = new InetSocketAddress(host, port);
        if (address.isUnresolved()) return "unknown host";
        try (Socket s = new Socket()) {
            s.connect(address, timeoutMs);
            return "open";
        } catch (SocketTimeoutException e) {
            return "timeout";
        } catch (ConnectException e) {
            return "refused";
        } catch (IOException e) {
            return "error";
        }
    }
}`, { local: 'it opens real network connections' }],
],
'nio-selectors': [
  ['m', 'What does a `Selector` do?', ['It tells which registered channels are ready for an operation', 'It selects the fastest server', 'It copies data between channels', 'It encrypts channels'], 0, 'One thread can thereby watch many connections.'],
  ['m', 'What does `read` on a non-blocking channel return when nothing has arrived?', ['-1', '0', 'null', 'It blocks'], 1, '-1 is reserved for the end of the stream.'],
  ['m', 'What happens if you register a blocking channel with a selector?', ['It is switched automatically', 'It is ignored', 'IllegalBlockingModeException', 'It works but slowly'], 2, 'Call configureBlocking(false) first.'],
  ['m', 'Why must each handled key be removed from `selectedKeys()`?', ['To close the channel', 'To free memory', 'To change the interest set', 'The selector only adds keys, so old ones would be handled again'], 3, 'A stale acceptable key leads to accept() returning null.'],
  ['m', 'Which class cannot be registered with a selector?', ['FileChannel', 'SocketChannel', 'ServerSocketChannel', 'DatagramChannel'], 0, 'Files are regarded as always ready; event loops use a pool for them.'],
  ['m', 'What is the difference between readiness and completion?', ['None', 'Ready: you may do the I/O without waiting; complete: the I/O has been done', 'Readiness applies only to files', 'Completion needs more threads'], 1, 'Selectors report readiness; asynchronous channels report completion.'],
  ['m', 'Which call keeps an incomplete message for the next read?', ['buf.clear()', 'buf.rewind()', 'buf.compact()', 'buf.flip()'], 2, 'It moves the unread rest to the start and sets the position behind it.'],
  ['m', 'What happens if `OP_WRITE` is always in the interest set?', ['Writes become faster', 'The connection is closed', 'Nothing', 'select() returns at once again and again: 100% CPU'], 3, 'The send buffer has room nearly always.'],
  ['m', 'What does a return value smaller than `remaining()` from `channel.write(buf)` mean?', ['Only part fitted into the send buffer; the rest stays in buf', 'An error occurred', 'The peer has closed', 'The data were compressed'], 0, 'Keep the rest and register OP_WRITE.'],
  ['m', 'Where does the state of a connection belong in a selector server?', ['On the stack of its thread', 'In the attachment of its SelectionKey', 'In a static variable', 'In the selector'], 1, 'There is no thread per connection, so there is no stack to hold it.'],
  ['m', 'What is the effect of a JDBC query of 300 ms inside an event loop?', ['Only this client waits', 'The query is made asynchronous', 'All clients of this loop wait 300 ms', 'The selector throws an exception'], 2, 'Move blocking work to a separate pool.'],
  ['m', 'How does another thread wake an event loop blocked in `select()`?', ['Thread.notify()', 'selector.close()', 'loopThread.stop()', 'selector.wakeup()'], 3, 'Usually after placing a task in a queue for the loop.'],
  ['m', 'What does `selector.select(Consumer<SelectionKey>)` (Java 11) save you?', ['Handling and cleaning the selected-key set yourself', 'Registering channels', 'Closing channels', 'Non-blocking mode'], 0, 'The action is called for each ready key.'],
  ['m', 'What is typical of Netty’s threading model?', ['One thread per request', 'A connection is always handled by the same event loop', 'All connections share one lock', 'Handlers must be synchronized'], 1, 'Hence handlers for a connection need no locks.'],
  ['m', 'What happens if a server ignores the return value -1?', ['The peer reconnects', 'Nothing', 'The channel stays readable and the loop spins', 'An exception ends the loop'], 2, 'Close the channel, which cancels its key as well.'],
  ['m', 'How do you implement a read timeout in a selector server?', ['setSoTimeout on the socket', 'A sleep in the handler', 'It is automatic', 'Store the last activity and check it periodically with select(timeout)'], 3, 'setSoTimeout applies only to blocking stream reads.'],
  ['m', 'Which OS facility does the JDK use for selectors on Linux?', ['epoll', 'kqueue', 'fork', 'inotify'], 0, 'kqueue is the equivalent on macOS and BSD.'],
  ['m', 'How do blocking reads of virtual threads scale?', ['The JVM adds kernel threads', 'The JDK registers the socket with its poller and parks the virtual thread', 'They use busy waiting', 'They do not scale'], 1, 'The selector idea has moved into the runtime.'],
  ['m', 'Where is an event loop still clearly better than virtual threads?', ['Simple CRUD services', 'Code with many JDBC calls', 'Proxies with millions of mostly idle connections', 'Batch jobs'], 2, 'The memory per connection is minimal and buffers are fully controlled.'],
  ['m', 'What should happen to an `IOException` from one client’s channel?', ['It ends the loop', 'It is thrown again', 'The selector is closed', 'Only that client’s channel is closed'], 3, 'Catch per key, or one client can stop the server.'],
  ['o', `import java.net.*;
import java.nio.ByteBuffer;
import java.nio.channels.*;

public class Main {
    public static void main(String[] args) throws Exception {
        try (var server = ServerSocketChannel.open().bind(new InetSocketAddress("127.0.0.1", 0));
             var c = SocketChannel.open(server.getLocalAddress());
             var s = server.accept()) {
            s.configureBlocking(false);
            var buf = ByteBuffer.allocate(10);
            System.out.print(s.read(buf) + " ");
            c.close();
            Thread.sleep(100);
            System.out.println(s.read(buf));
        }
    }
}`, ['0 -1', '-1 -1', '0 0', 'null -1'], 0, 'Nothing there gives 0; a closed peer gives -1.'],
  ['o', `import java.net.*;
import java.nio.channels.*;

public class Main {
    public static void main(String[] args) throws Exception {
        try (var server = ServerSocketChannel.open().bind(new InetSocketAddress("127.0.0.1", 0)); var sel = Selector.open()) {
            try {
                server.register(sel, SelectionKey.OP_ACCEPT);
            } catch (IllegalBlockingModeException e) {
                System.out.print("blocking! ");
            }
            server.configureBlocking(false);
            System.out.println(server.accept());
        }
    }
}`, ['null', 'blocking! null', 'blocking! SocketChannel', 'the program waits for ever'], 1, 'Registering needs non-blocking mode, in which accept() returns null when nobody is there.'],
  ['o', `import java.net.*;
import java.nio.channels.*;

public class Main {
    public static void main(String[] args) throws Exception {
        try (var server = ServerSocketChannel.open().bind(new InetSocketAddress("127.0.0.1", 0)); var sel = Selector.open()) {
            server.configureBlocking(false);
            server.register(sel, SelectionKey.OP_ACCEPT);
            var c = SocketChannel.open(server.getLocalAddress());
            sel.select();
            var s = server.accept();
            sel.selectNow();
            System.out.println(sel.selectedKeys().size() + " " + server.accept());
            s.close();
            c.close();
        }
    }
}`, ['0 null', '1 SocketChannel', '2 null', '1 null'], 3, 'The key was not removed, so it is still in the set although no client waits.'],
  ['o', `System.out.println(java.nio.channels.SelectionKey.OP_READ + " " + java.nio.channels.SelectionKey.OP_WRITE
    + " " + (java.nio.channels.SelectionKey.OP_READ | java.nio.channels.SelectionKey.OP_WRITE)
    + " " + java.nio.channels.SelectionKey.OP_ACCEPT);`, ['1 2 3 4', '0 1 1 2', '1 4 5 16', '1 4 4 8'], 2, 'The operations are single bits, so sets are formed with |.'],
  ['o', `var buf = java.nio.ByteBuffer.allocate(8);
buf.put("abcde".getBytes());
buf.flip();
buf.get(); buf.get();
buf.compact();
System.out.println(buf.position() + " " + buf.limit() + " " + (char) buf.get(0));`, ['3 8 c', '0 3 c', '2 5 a', '3 5 c'], 0, 'Three unread bytes move to the front, and writing continues behind them.'],
  ['o', `var buf = java.nio.ByteBuffer.allocate(8);
buf.put("abcde".getBytes());
buf.flip();
buf.get(); buf.get();
buf.clear();
buf.put((byte) 'X');
buf.flip();
System.out.println(buf.remaining() + " " + (char) buf.get());`, ['4 X', '1 X', '3 c', '6 a'], 1, 'clear() forgets the unread bytes c, d, e: the classic lost-data bug.'],
  ['o', `import java.net.*;
import java.nio.ByteBuffer;
import java.nio.channels.*;

public class Main {
    public static void main(String[] args) throws Exception {
        try (var server = ServerSocketChannel.open().bind(new InetSocketAddress("127.0.0.1", 0));
             var c = SocketChannel.open(server.getLocalAddress()); var s = server.accept()) {
            c.configureBlocking(false);
            var big = ByteBuffer.allocate(50_000_000);
            int n = c.write(big);
            System.out.println((n > 0) + " " + (n == 50_000_000) + " " + big.hasRemaining());
        }
    }
}`, ['true true false', 'false false true', 'true false false', 'true false true'], 3, 'Nobody reads, so only part fits into the kernel buffers.'],
  ['o', `import java.nio.channels.*;

public class Main {
    public static void main(String[] args) throws Exception {
        var sel = Selector.open();
        var t = new Thread(() -> {
            try {
                int n = sel.select();
                System.out.println("woken " + n);
            } catch (java.io.IOException e) { }
        });
        sel.wakeup();
        t.start();
        t.join();
        sel.close();
        System.out.println(sel.isOpen());
    }
}`, ['nothing, the program waits for ever', 'woken 1\nfalse', 'woken 0\nfalse', 'woken 0\ntrue'], 2, 'A wakeup before select() is remembered, so the next select returns at once with 0.'],
  ['o', `import java.net.*;
import java.nio.channels.*;

public class Main {
    public static void main(String[] args) throws Exception {
        try (var server = ServerSocketChannel.open().bind(new InetSocketAddress("127.0.0.1", 0)); var sel = Selector.open()) {
            server.configureBlocking(false);
            var key = server.register(sel, SelectionKey.OP_ACCEPT, "state");
            System.out.print(key.attachment() + " " + key.isValid() + " " + sel.keys().size() + " ");
            server.close();
            sel.selectNow();
            System.out.println(key.isValid() + " " + sel.keys().size());
        }
    }
}`, ['state true 1 false 0', 'state true 1 true 1', 'null true 1 false 0', 'state true 0 false 0'], 0, 'Closing a channel cancels its keys; the selector drops them at the next selection.'],
  ['o', `import java.net.*;
import java.nio.channels.*;

public class Main {
    public static void main(String[] args) throws Exception {
        try (var server = ServerSocketChannel.open().bind(new InetSocketAddress("127.0.0.1", 0)); var sel = Selector.open();
             var c = SocketChannel.open(server.getLocalAddress())) {
            c.configureBlocking(false);
            var key = c.register(sel, SelectionKey.OP_WRITE);
            int loops = 0;
            while (loops < 1000) { sel.select(); sel.selectedKeys().clear(); loops++; }
            key.interestOps(SelectionKey.OP_READ);
            System.out.println(loops + " " + sel.selectNow());
        }
    }
}`, ['1 0', '1000 0', '1000 1', 'the program waits for ever'], 1, 'With OP_WRITE, select returns 1,000 times at once; with OP_READ there is nothing to do.'],
  ['o', `import java.net.*;
import java.nio.ByteBuffer;
import java.nio.channels.*;

public class Main {
    public static void main(String[] args) throws Exception {
        try (var server = ServerSocketChannel.open().bind(new InetSocketAddress("127.0.0.1", 0)); var sel = Selector.open();
             var c = SocketChannel.open(server.getLocalAddress()); var s = server.accept()) {
            s.configureBlocking(false);
            s.register(sel, SelectionKey.OP_READ);
            c.write(ByteBuffer.wrap("hi".getBytes()));
            for (int i = 0; i < 2; i++) {
                int n = sel.select(200);
                sel.selectedKeys().clear();
                System.out.print(n + " ");
            }
            s.read(ByteBuffer.allocate(10));
            System.out.println(sel.select(200));
        }
    }
}`, ['1 0 0', '1 1 1', '1 1 0', '0 0 0'], 2, 'Selectors are level-triggered: the key is ready as long as unread data exist.'],
  ['o', `import java.nio.channels.*;

public class Main {
    public static void main(String[] args) {
        System.out.println(SelectableChannel.class.isAssignableFrom(FileChannel.class) + " "
            + SelectableChannel.class.isAssignableFrom(SocketChannel.class) + " "
            + SelectableChannel.class.isAssignableFrom(DatagramChannel.class));
    }
}`, ['true true true', 'true true false', 'false true false', 'false true true'], 3, 'Files cannot be selected; TCP and UDP channels can.'],
  ['t', 'Explain how one thread can serve thousands of connections with a selector.', 'All channels are switched to non-blocking mode and registered with a Selector together with the operations of interest. The thread calls select, which blocks until the operating system (epoll, kqueue) reports that at least one channel is ready.\nIt then handles only these: accept a new client, read what is available, or write what fits. It never waits for a single connection; unfinished messages remain in buffers attached to the key. As most connections are idle, the thread has enough time. The condition is that no handler blocks, as otherwise all connections wait.'],
  ['t', 'What is the difference between non-blocking and asynchronous I/O?', 'With non-blocking I/O a call returns at once, perhaps without a result. The program must learn when to repeat it, for which a selector reports readiness: now a read would not wait. The program performs the read itself.\nWith asynchronous I/O the program hands over a buffer and is notified when the operation has been completed, so the data are already in the buffer. In Java, AsynchronousSocketChannel with a CompletionHandler or Future offers this; on Linux the JDK implements it with epoll. Netty and most Java frameworks use readiness selection.'],
  ['t', 'Which errors cause an event loop to use 100% CPU without traffic?', 'select returns immediately when a key is ready. If the readiness is never used up, the loop spins. Cause one: OP_WRITE is permanently in the interest set, although the send buffer nearly always has room. Cause two: read returned -1, but the channel was not closed, so it stays readable. Cause three: an acceptable key for which accept is not called, for example after “too many open files”.\nTo diagnose it, count the loop passes per second and log readyOps of the keys. There was also a JDK bug on Linux with premature returns, against which Netty rebuilds its selector after many empty passes.'],
  ['t', 'How do you handle partial writes in a non-blocking server?', 'write copies only as many bytes as fit into the kernel’s send buffer and returns the number, which may be zero. I try to write directly. If something remains, I keep it in an outgoing buffer or queue for this connection and add OP_WRITE to the interest set.\nWhen the selector reports writability, I continue, and remove OP_WRITE when the buffer is empty. The queue needs an upper limit: if a client reads too slowly, I stop reading from it or close the connection, because otherwise its data fill the heap. A loop that writes until everything is gone would block all other clients.'],
  ['t', 'Why does a protocol handler in an event loop become a state machine?', 'A blocking handler expresses its progress by the position in the code: read the header, then the body, then answer. The thread’s stack preserves local variables while waiting.\nIn an event loop the handler must return as soon as no more data are there, and it loses its stack. When the next event arrives, it has to know where it was. So the state, such as “8 of 20 header bytes read” or “body, 300 bytes missing”, is stored in an object per connection, and each event moves it on. This makes the code more difficult to read, which frameworks conceal with decoders, and which virtual threads avoid.'],
  ['t', 'Describe the reactor pattern as used by Netty.', 'A reactor waits for events on many channels and distributes them to handlers in the same thread. Netty uses a boss group that accepts connections, and a worker group with about two event loops per core. Each loop has a selector and a queue for tasks.\nA new connection is assigned to a loop and stays there. Its events run through a pipeline of handlers: TLS, frame decoder, protocol codec, business logic. As only one thread touches a connection, no locks are necessary. Blocking work must be handed to a separate executor, whose result returns to the loop as a task.'],
  ['t', 'Are selectors obsolete now that Java has virtual threads?', 'No, but few developers still need them directly. If a virtual thread blocks on a socket, the JDK registers it with an internal poller based on epoll or kqueue, parks the thread and continues it when data are there. The selector principle therefore works inside the runtime.\nFor typical services, blocking code on virtual threads is simpler, easier to debug and equally scalable. Event-loop frameworks keep an advantage with an extreme number of idle connections, for proxies, and when exact control over buffers, batching and back pressure is required. Many libraries, including the JDK’s HttpClient, are still based on selectors.'],
  ['t', 'What does “never block the event loop” mean in practice?', 'All connections of a loop share one thread. Everything that waits, such as JDBC, file access, locks, Thread.sleep, synchronous HTTP calls or DNS, delays all the others, and so do long computations. With ten thousand connections, one query of 100 ms is noticeable for everyone.\nSo blocking work goes to a bounded worker pool, and the result returns through a queue with wakeup, in Netty through eventLoop.execute. One measures the duration of handlers and uses tools such as BlockHound in tests. If most of the work is blocking anyway, a design with virtual threads is the more natural one.'],
  ['t', 'What is the purpose of `wakeup()`, and how do other threads safely give work to a loop?', 'The loop thread is usually blocked in select and would notice a change only at the next network event. Selector.wakeup makes the current or the next select return immediately.\nOther threads should not change buffers or keys directly, since these belong to the loop. They put a task into a concurrent queue and call wakeup; the loop processes the queue in each pass. Thereby all state is changed by one thread without locks. A wakeup costs a system call, so busy systems avoid superfluous ones with a flag that shows whether the loop is asleep.'],
  ['t', 'How would you test a hand-written frame decoder?', 'The decoder must give the same messages regardless of how the bytes are divided. I take a byte sequence with several messages, including an empty one and one with multi-byte characters, and feed it with every possible split: byte by byte, all at once, and cut at each position. The results have to be identical.\nIn addition I test a message larger than the buffer, a false length field, missing ends and garbage, which have to lead to a defined error rather than an endless loop. Such a test needs no network, as the decoder works with ByteBuffers. Property-based testing with random splits fits well here.'],
  ['c', 'Line decoder', 'Write `class LineDecoder` with constructor `LineDecoder(int maxLine)` and `java.util.List<String> feed(java.nio.ByteBuffer data)`: consumes all bytes of `data` and returns the lines completed by `\\n` (a `\\r` before it is removed), decoded as UTF-8 only when complete. Incomplete data stay for the next call. If a line exceeds maxLine bytes (without the line end), throw `IllegalStateException`.', `class LineDecoder {
    LineDecoder(int maxLine) { }
    java.util.List<String> feed(java.nio.ByteBuffer data) {
        byte[] b = new byte[data.remaining()];
        data.get(b);
        return java.util.List.of(new String(b, java.nio.charset.StandardCharsets.UTF_8).split("\\n"));
    }
}`, `byte[] all = "héllo\\r\\n\\nwörld €\\nrest".getBytes("UTF-8");
for (int size = 1; size <= all.length; size++) {
    var d = new LineDecoder(50);
    var got = new ArrayList<String>();
    for (int i = 0; i < all.length; i += size) {
        var part = java.nio.ByteBuffer.wrap(all, i, Math.min(size, all.length - i));
        got.addAll(d.feed(part));
        check(!part.hasRemaining(), "all consumed");
    }
    checkEq(List.of("héllo", "", "wörld €"), got, "chunks of " + size);
    checkEq(List.of("rest!"), d.feed(java.nio.ByteBuffer.wrap("!\\n".getBytes())), "rest kept");
}
boolean threw = false;
var small = new LineDecoder(3);
checkEq(List.of("abc"), small.feed(java.nio.ByteBuffer.wrap("abc\\n".getBytes())), "exactly max");
try { small.feed(java.nio.ByteBuffer.wrap("abcde".getBytes())); } catch (IllegalStateException e) { threw = true; }
check(threw, "too long");`, `import java.io.ByteArrayOutputStream;
import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.util.*;

class LineDecoder {
    private final int maxLine;
    private final ByteArrayOutputStream rest = new ByteArrayOutputStream();

    LineDecoder(int maxLine) { this.maxLine = maxLine; }

    List<String> feed(ByteBuffer data) {
        List<String> lines = new ArrayList<>();
        while (data.hasRemaining()) {
            byte b = data.get();
            if (b == '\\n') {
                String line = rest.toString(StandardCharsets.UTF_8);
                lines.add(line.endsWith("\\r") ? line.substring(0, line.length() - 1) : line);
                rest.reset();
            } else {
                rest.write(b);
                if (rest.size() > maxLine + 1 || rest.size() > maxLine && b != '\\r') throw new IllegalStateException("line too long");
            }
        }
        return lines;
    }
}`],
  ['c', 'Outgoing queue', 'Write `class OutQueue` for partial writes: `void add(byte[] data)`, `boolean flushTo(java.nio.channels.WritableByteChannel ch) throws java.io.IOException` writes as much as the channel accepts, stops when `write` returns less than the rest of the current buffer, and returns true if everything is out (so OP_WRITE can be removed). `int pending()` returns the number of unsent bytes.', `class OutQueue {
    private byte[] last = new byte[0];
    void add(byte[] data) { last = data; }
    boolean flushTo(java.nio.channels.WritableByteChannel ch) throws java.io.IOException {
        ch.write(java.nio.ByteBuffer.wrap(last));
        return true;
    }
    int pending() { return last.length; }
}`, `class Slow implements java.nio.channels.WritableByteChannel {
    int room; final StringBuilder got = new StringBuilder(); int calls;
    public int write(java.nio.ByteBuffer b) { calls++; int n = Math.min(room, b.remaining()); for (int i = 0; i < n; i++) got.append((char) b.get()); room -= n; return n; }
    public boolean isOpen() { return true; }
    public void close() { }
}
var ch = new Slow();
var q = new OutQueue();
check(q.flushTo(ch), "empty queue is flushed");
q.add("hello".getBytes()); q.add(" ".getBytes()); q.add("world".getBytes());
checkEq(11, q.pending(), "pending");
ch.room = 3;
check(!q.flushTo(ch), "not everything");
checkEq("hel", ch.got.toString(), "part");
checkEq(8, q.pending(), "rest");
ch.calls = 0;
check(!q.flushTo(ch), "no room");
checkEq(1, ch.calls, "no busy loop");
ch.room = 100;
q.add("!".getBytes());
check(q.flushTo(ch), "all out");
checkEq("hello world!", ch.got.toString(), "order");
checkEq(0, q.pending(), "nothing left");`, `import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.channels.WritableByteChannel;
import java.util.ArrayDeque;

class OutQueue {
    private final ArrayDeque<ByteBuffer> queue = new ArrayDeque<>();

    void add(byte[] data) { queue.add(ByteBuffer.wrap(data)); }

    boolean flushTo(WritableByteChannel ch) throws IOException {
        while (!queue.isEmpty()) {
            ByteBuffer head = queue.peek();
            ch.write(head);
            if (head.hasRemaining()) return false;
            queue.remove();
        }
        return true;
    }

    int pending() { return queue.stream().mapToInt(ByteBuffer::remaining).sum(); }
}`],
  ['c', 'Echo with one thread', 'Write `class EchoLoop implements Runnable, java.io.Closeable` using a `Selector`: the constructor binds to a free port on 127.0.0.1, `int port()` returns it, `run()` is the event loop (echoes every byte, closes on -1), `close()` ends the loop. Do not start any thread yourself. Replies in the test are small, but do not lose data if `write` is partial.', `class EchoLoop implements Runnable, java.io.Closeable {
    final java.nio.channels.ServerSocketChannel server;
    EchoLoop() throws java.io.IOException {
        server = java.nio.channels.ServerSocketChannel.open().bind(new java.net.InetSocketAddress("127.0.0.1", 0));
    }
    int port() { return server.socket().getLocalPort(); }
    @Override public void run() { }
    @Override public void close() throws java.io.IOException { server.close(); }
}`, `var loop = new EchoLoop();
var t = new Thread(loop);
t.setDaemon(true);
t.start();
var sockets = new ArrayList<java.net.Socket>();
for (int i = 0; i < 20; i++) sockets.add(new java.net.Socket("127.0.0.1", loop.port()));
for (var s : sockets) s.setSoTimeout(3000);
for (int i = 19; i >= 0; i--) sockets.get(i).getOutputStream().write(("msg" + (char) ('a' + i)).getBytes());
for (int i = 0; i < 20; i++) checkEq("msg" + (char) ('a' + i), new String(sockets.get(i).getInputStream().readNBytes(4)), "client " + i);
var s0 = sockets.get(0);
s0.shutdownOutput();
checkEq(-1, s0.getInputStream().read(), "closed after end of stream");
byte[] big = new byte[100_000];
new Random(1).nextBytes(big);
var s1 = sockets.get(1);
var w = new Thread(() -> { try { s1.getOutputStream().write(big); } catch (java.io.IOException e) { } });
w.start();
check(Arrays.equals(big, s1.getInputStream().readNBytes(big.length)), "large echo");
for (var s : sockets) s.close();
loop.close();
t.join(3000);
check(!t.isAlive(), "loop ended");`, `import java.io.*;
import java.net.InetSocketAddress;
import java.nio.ByteBuffer;
import java.nio.channels.*;
import java.util.Iterator;

class EchoLoop implements Runnable, Closeable {
    private final Selector selector = Selector.open();
    private final ServerSocketChannel server;
    private volatile boolean running = true;

    EchoLoop() throws IOException {
        server = ServerSocketChannel.open().bind(new InetSocketAddress("127.0.0.1", 0));
        server.configureBlocking(false);
        server.register(selector, SelectionKey.OP_ACCEPT);
    }

    int port() { return server.socket().getLocalPort(); }

    @Override public void run() {
        try (selector; server) {
            while (running) {
                selector.select();
                for (Iterator<SelectionKey> it = selector.selectedKeys().iterator(); it.hasNext(); ) {
                    SelectionKey key = it.next();
                    it.remove();
                    try {
                        handle(key);
                    } catch (IOException e) {
                        key.channel().close();
                    }
                }
            }
            for (SelectionKey key : selector.keys()) key.channel().close();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private void handle(SelectionKey key) throws IOException {
        if (key.isAcceptable()) {
            SocketChannel c = server.accept();
            if (c == null) return;
            c.configureBlocking(false);
            c.register(selector, SelectionKey.OP_READ, ByteBuffer.allocate(8192));
            return;
        }
        SocketChannel c = (SocketChannel) key.channel();
        ByteBuffer buf = (ByteBuffer) key.attachment();          // always in “filling” state between events
        if (key.isReadable() && c.read(buf) == -1) {
            c.close();
            return;
        }
        buf.flip();
        c.write(buf);
        buf.compact();
        int ops = buf.position() > 0 ? SelectionKey.OP_WRITE : 0;
        if (buf.hasRemaining()) ops |= SelectionKey.OP_READ;      // stop reading while the buffer is full
        key.interestOps(ops);
    }

    @Override public void close() {
        running = false;
        selector.wakeup();
    }
}`, { local: 'it opens real network connections' }],
],
'http-client': [
  ['m', 'Since which version is `java.net.http.HttpClient` a standard API?', ['Java 11', 'Java 8', 'Java 9', 'Java 17'], 0, 'It was an incubator module in Java 9 and 10.'],
  ['m', 'What does `client.send` do when the server answers 404?', ['It throws FileNotFoundException', 'It returns a response with statusCode() 404', 'It returns null', 'It retries'], 1, 'Every valid HTTP answer is a normal result; check the status yourself.'],
  ['m', 'How many `HttpClient` instances should an application normally create?', ['One per request', 'One per thread', 'One, shared', 'One per host and minute'], 2, 'The client holds the connection pool and is thread-safe.'],
  ['m', 'What decides the type of `response.body()`?', ['The Content-Type header', 'The HTTP version', 'The request method', 'The BodyHandler'], 3, 'For example ofString(), ofFile(path) or ofInputStream().'],
  ['m', 'What is the default request timeout?', ['None', '30 seconds', '2 minutes', '10 seconds'], 0, 'Set one on every request, and a connectTimeout on the client.'],
  ['m', 'Are redirects followed by default?', ['Yes, always', 'No; set followRedirects(Redirect.NORMAL)', 'Only for POST', 'Only over HTTP/2'], 1, 'NORMAL follows all but https → http.'],
  ['m', 'Which request is dangerous to repeat after a timeout?', ['GET /orders', 'DELETE /orders/7', 'POST /payments without an idempotency key', 'PUT /profile'], 2, 'The server may already have charged the customer.'],
  ['m', 'Why add jitter to retry delays?', ['To shorten them', 'HTTP requires it', 'To avoid timeouts', 'So that many clients do not repeat at the same moment'], 3, 'Synchronised retries would hit the recovering server in waves.'],
  ['m', 'Which status should generally not be retried?', ['400', '503', '429', '504'], 0, 'The request itself is wrong, and it will be wrong the next time too.'],
  ['m', 'What does HTTP/2 multiplexing mean?', ['Several connections per host', 'Several requests interleaved on one connection', 'Compression of bodies', 'Encryption without TLS'], 1, 'Each request is a stream of frames.'],
  ['m', 'What is HTTP/3 based on?', ['TCP and TLS 1.2', 'WebSocket', 'QUIC over UDP', 'SCTP'], 2, 'Streams are independent, so a lost packet delays only one of them.'],
  ['m', 'How do you get HTTP/3 in Java 26?', ['It is the default', 'With a system property only', 'It is not supported', 'By requesting version HTTP_3 on client or request'], 3, 'The client falls back to HTTP/2 if the server or network does not support it.'],
  ['m', 'What does `sendAsync` return?', ['CompletableFuture<HttpResponse<T>>', 'HttpResponse<T>', 'Future<T>', 'Stream<HttpResponse<T>>'], 0, 'Errors arrive wrapped in a CompletionException when you join.'],
  ['m', 'Five parallel `sendAsync` calls take 100, 200, 300, 200 and 100 ms. About how long does `allOf(...).join()` take?', ['900 ms', '300 ms', '180 ms', '100 ms'], 1, 'The slowest call determines the total.'],
  ['m', 'Which header must you set yourself when you send JSON?', ['Content-Length', 'Host', 'Content-Type', 'Connection'], 2, 'Content-Length and Host are set by the client, and setting Host is restricted.'],
  ['m', 'Why does all HTTP/2 traffic of one client reach the same server instance behind a connection-based load balancer?', ['HTTP/2 uses cookies', 'DNS is cached', 'The client has only one thread', 'All requests share one TCP connection'], 3, 'Balancing must work per request (layer 7), a known topic with gRPC.'],
  ['m', 'What is the best way to test a class that uses `HttpClient`?', ['Against a local HTTP server with prepared answers', 'By mocking HttpClient', 'Against the production partner', 'Not at all'], 0, 'Status codes, headers and timeouts then behave as in reality.'],
  ['m', 'After an idle period the next call fails with “header parser received no bytes”. Likely cause?', ['Wrong JSON', 'The pooled connection had been closed by a load balancer', 'The DNS entry is wrong', 'The body was too large'], 1, 'Keep idle connections for a shorter time than the components on the path.'],
  ['m', 'What does `URLEncoder.encode("a b&c", UTF_8)` protect against?', ['Eavesdropping', 'Slow requests', 'Characters that would change the structure of the URL', 'Wrong status codes'], 2, 'The & would otherwise begin a new parameter.'],
  ['m', 'Since Java 21, what is the simplest way to run many blocking HTTP calls in parallel?', ['A pool of 1,000 platform threads', 'parallelStream()', 'A Timer', 'One virtual thread per call, limited by a Semaphore'], 3, 'Blocking send() parks the virtual thread; the semaphore protects the partner.'],
  ['o', `import com.sun.net.httpserver.*;
import java.net.*;
import java.net.http.*;

public class Main {
    public static void main(String[] args) throws Exception {
        var server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/ok", x -> { x.sendResponseHeaders(204, -1); x.close(); });
        server.start();
        var client = HttpClient.newHttpClient();
        for (String p : new String[] {"/ok", "/missing"}) {
            var r = client.send(HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + server.getAddress().getPort() + p)).build(),
                HttpResponse.BodyHandlers.ofString());
            System.out.print(r.statusCode() + " ");
        }
        System.out.println();
        server.stop(0);
    }
}`, ['204 IOException', '200 404', '204 404', '204 500'], 2, '404 is an ordinary response; the JDK server sends it for unknown paths.'],
  ['o', `var r = java.net.http.HttpRequest.newBuilder(java.net.URI.create("http://example.com/x"))
    .header("Accept", "text/plain").header("Accept", "text/html").build();
System.out.println(r.method() + " " + r.headers().allValues("accept") + " " + r.timeout().isPresent());`, ['GET [text/plain, text/html] false', 'GET [text/html] false', 'null [text/plain, text/html] false', 'GET [text/plain, text/html] true'], 0, 'GET is the default, header() adds values, and there is no default timeout.'],
  ['o', `var r = java.net.http.HttpRequest.newBuilder(java.net.URI.create("http://example.com/x"))
    .setHeader("X-A", "1").setHeader("X-A", "2")
    .POST(java.net.http.HttpRequest.BodyPublishers.ofString("é")).build();
System.out.println(r.method() + " " + r.headers().firstValue("x-a").get() + " " + r.bodyPublisher().get().contentLength());`, ['POST 1 1', 'POST 2 1', 'POST 1 2', 'POST 2 2'], 3, 'setHeader replaces, names are case-insensitive, and é has two bytes in UTF-8.'],
  ['o', `System.out.println(java.net.URLEncoder.encode("a b&c=ü", java.nio.charset.StandardCharsets.UTF_8));`, ['a%20b&c=ü', 'a+b%26c%3D%C3%BC', 'a b%26c%3D%FC', 'a+b&c%3D%C3%BC'], 1, 'Form encoding turns a space into +, and ü into its two UTF-8 bytes.'],
  ['o', `try {
    java.net.http.HttpRequest.newBuilder(java.net.URI.create("http://example.com")).header("Content-Length", "5");
    System.out.println("ok");
} catch (IllegalArgumentException e) {
    System.out.println("restricted");
}
try {
    java.net.http.HttpRequest.newBuilder(java.net.URI.create("/orders/7")).build();
    System.out.println("ok");
} catch (IllegalArgumentException e) {
    System.out.println("no scheme");
}`, ['ok\nok', 'restricted\nok', 'restricted\nno scheme', 'ok\nno scheme'], 2, 'The client controls Content-Length, and a request needs an absolute http(s) URI.'],
  ['o', `import com.sun.net.httpserver.*;
import java.net.*;
import java.net.http.*;
import java.time.Duration;

public class Main {
    public static void main(String[] args) throws Exception {
        var server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/", x -> { try { Thread.sleep(4000); } catch (InterruptedException e) { } x.close(); });
        server.start();
        try {
            HttpClient.newHttpClient().send(HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + server.getAddress().getPort()))
                .timeout(Duration.ofMillis(1000)).build(), HttpResponse.BodyHandlers.discarding());
            System.out.println("answer");
        } catch (HttpTimeoutException e) {
            System.out.println(e.getMessage() + " " + (e instanceof java.io.IOException));
        }
        server.stop(0);
        System.exit(0);
    }
}`, ['request timed out true', 'answer', 'request timed out false', 'Read timed out true'], 0, 'HttpTimeoutException is an IOException, so a general catch covers it.'],
  ['o', `import com.sun.net.httpserver.*;
import java.net.*;
import java.net.http.*;

public class Main {
    public static void main(String[] args) throws Exception {
        var server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/old", x -> { x.getResponseHeaders().add("Location", "/new"); x.sendResponseHeaders(302, -1); x.close(); });
        server.createContext("/new", x -> { x.sendResponseHeaders(200, -1); x.close(); });
        server.start();
        var req = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + server.getAddress().getPort() + "/old")).build();
        for (var mode : new HttpClient.Redirect[] {HttpClient.Redirect.NEVER, HttpClient.Redirect.NORMAL}) {
            var r = HttpClient.newBuilder().followRedirects(mode).build().send(req, HttpResponse.BodyHandlers.discarding());
            System.out.print(r.statusCode() + r.uri().getPath() + " ");
        }
        System.out.println();
        server.stop(0);
    }
}`, ['302/old 200/old', '200/new 200/new', '302/old 302/new', '302/old 200/new'], 3, 'NEVER is the default; response.uri() shows the final address.'],
  ['o', `import com.sun.net.httpserver.*;
import java.net.*;
import java.net.http.*;
import java.util.concurrent.CompletionException;

public class Main {
    public static void main(String[] args) throws Exception {
        int port;
        try (var s = new ServerSocket(0)) { port = s.getLocalPort(); }
        var f = HttpClient.newHttpClient().sendAsync(HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + port)).build(),
            HttpResponse.BodyHandlers.ofString());
        System.out.print("started ");
        try {
            f.join();
        } catch (CompletionException e) {
            System.out.println(e.getCause().getClass().getSimpleName());
        }
    }
}`, ['ConnectException', 'started ConnectException', 'started CompletionException', 'started HttpTimeoutException'], 1, 'The call returns at once; the error appears on join, as the cause.'],
  ['o', `int base = 100;
StringBuilder sb = new StringBuilder();
for (int attempt = 0; attempt < 5; attempt++)
    sb.append(Math.min(1000, base << attempt)).append(' ');
System.out.println(sb.toString().trim());`, ['100 200 300 400 500', '100 200 400 800 1600', '100 200 400 800 1000', '200 400 800 1000 1000'], 2, 'Exponential backoff with an upper limit.'],
  ['o', `Set<Integer> retry = Set.of(408, 429, 502, 503, 504);
System.out.println(IntStream.of(200, 400, 404, 429, 500, 503).filter(retry::contains).boxed().toList());`, ['[429, 503]', '[429, 500, 503]', '[400, 404, 429, 503]', '[503]'], 0, '500 is often a bug that occurs again; whether to retry it depends on the service.'],
  ['o', `import com.sun.net.httpserver.*;
import java.net.*;
import java.net.http.*;

public class Main {
    public static void main(String[] args) throws Exception {
        var server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/", x -> {
            byte[] b = x.getRequestBody().readAllBytes();
            x.sendResponseHeaders(200, 0);
            try (var o = x.getResponseBody()) { o.write((x.getRequestMethod() + b.length).getBytes()); }
        });
        server.start();
        var uri = URI.create("http://127.0.0.1:" + server.getAddress().getPort());
        var c = HttpClient.newHttpClient();
        var b = HttpRequest.newBuilder(uri);
        var first = b.PUT(HttpRequest.BodyPublishers.ofString("abc")).build();
        var second = b.DELETE().build();
        System.out.println(c.send(first, HttpResponse.BodyHandlers.ofString()).body() + " "
            + c.send(second, HttpResponse.BodyHandlers.ofString()).body());
        server.stop(0);
    }
}`, ['DELETE0 DELETE0', 'PUT3 PUT3', 'PUT3 DELETE3', 'PUT3 DELETE0'], 3, 'build() makes an immutable request; later changes of the builder do not affect it.'],
  ['o', `var limit = new java.util.concurrent.Semaphore(2);
var active = new java.util.concurrent.atomic.AtomicInteger();
var max = new java.util.concurrent.atomic.AtomicInteger();
try (var exec = java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 10; i++) exec.submit(() -> {
        limit.acquire();
        try { max.accumulateAndGet(active.incrementAndGet(), Math::max); Thread.sleep(20); active.decrementAndGet(); }
        finally { limit.release(); }
        return null;
    });
}
System.out.println(max.get() + " " + active.get());`, ['10 0', '2 0', '2 2', '1 0'], 1, 'The semaphore allows two “calls” at a time; close() waits for all tasks.'],
  ['t', 'What are the advantages of java.net.http.HttpClient over HttpURLConnection?', 'It separates client, request and response into immutable objects with builders, supports HTTP/2 and WebSocket, and HTTP/3 since Java 26, and offers synchronous and asynchronous calls. Body handlers and publishers stream data to files or other targets. Error statuses are ordinary responses, whereas HttpURLConnection throws on reading the body of a 404.\nThe client has a shared pool and its own timeouts. Missing are interceptors, automatic gzip, multipart and detailed pool settings, for which Apache HttpClient or OkHttp are still used.'],
  ['t', 'How do you implement retries for HTTP calls correctly?', 'First decide what may be repeated: idempotent methods such as GET, PUT and DELETE, and POST only with an idempotency key, because after a timeout it is unknown whether the server acted. Repeat for connection errors and statuses such as 429, 502, 503 and 504, not for 4xx errors in general.\nWait exponentially longer with random jitter, respect Retry-After, and limit the number of attempts and the total time. Retries at several levels multiply, so do it in one layer. A circuit breaker stops calls when the partner is down for longer. Record each attempt in metrics.'],
  ['t', 'Which timeouts do you set on an HTTP call, and how do you choose them?', 'A connect timeout of one to three seconds, because a connection either comes quickly or not at all. A request timeout for the response, derived from the measured latency, somewhat above the 99.9th percentile. And an overall deadline that includes retries and is shorter than the timeout of my own caller, as later results would be of no use.\nUp to Java 25, the request timeout of the JDK client ends with the arrival of the headers, so a slow body needs its own limit, for example orTimeout on the future. Without timeouts, a hanging partner blocks threads and connections until my service fails too.'],
  ['t', 'Compare HTTP/1.1, HTTP/2 and HTTP/3 from the perspective of a Java client.', 'With HTTP/1.1 a connection serves one request at a time, so parallelism needs several connections. HTTP/2 divides requests into streams on one connection, with compressed headers, which saves handshakes. But a lost TCP packet holds up all streams, and connection-based load balancers distribute badly.\nHTTP/3 replaces TCP by QUIC over UDP with independent streams, integrated TLS 1.3 and connection migration. The JDK client uses HTTP/2 by default with fallback to 1.1 and, since Java 26, HTTP/3 on request, discovered by Alt-Svc or by trying. The programming interface stays the same.'],
  ['t', 'sendAsync or virtual threads: what do you choose for calling three services in parallel?', 'In Java 21 and later I choose blocking send in virtual threads: three submitted tasks, then get. The code is linear, exceptions and stack traces are clear, and waiting costs next to nothing. With structured concurrency, the other calls are cancelled if one fails.\nsendAsync with CompletableFuture.allOf gives the same duration and remains suitable for Java 11 to 20 or within an asynchronous framework. Its disadvantages are nested CompletionExceptions, unclear threads for continuations and laborious error handling. In both cases I limit the number of simultaneous calls per partner and set timeouts.'],
  ['t', 'Why should an HttpClient be shared, and what happens if you create one per request?', 'The client contains a pool of open connections, a selector thread and an executor. If it is shared, later requests to the same host use an existing connection and save DNS, the TCP handshake and the TLS handshake, i.e. several round trips.\nWith a new client per request, each call pays this price, the number of sockets in TIME_WAIT grows, and threads live on until the client is garbage-collected, since it could only be closed explicitly from Java 21. Under load this leads to exhausted ports and memory. So keep one instance per configuration, for example as a Spring bean.'],
  ['t', 'What is an idempotency key and how does it make a POST repeatable?', 'The client generates a unique ID for a business operation, for example a UUID per payment attempt, and sends it in a header such as Idempotency-Key. The server stores the key with the result in the same transaction as the operation.\nIf a request with the same key arrives again because the first answer was lost, the server does not execute it a second time but returns the stored result. The client can therefore repeat safely after a timeout. Important details: the key must be created before the first attempt and reused, the server needs a unique constraint against parallel duplicates, and keys expire after some time.'],
  ['t', 'A call to a partner sporadically fails after idle periods. How do you analyse and fix it?', 'The pattern suggests a pooled connection that a load balancer, NAT or the server has closed in the meantime. The client notices it only when it sends. I enable jdk.httpclient.HttpClient.log or look at a packet trace for a reset, and compare the idle timeouts.\nThe solution is to keep idle connections in the client for a shorter time than any component on the path, with jdk.httpclient.keepalive.timeout; the default was 1,200 seconds before Java 20 and is 30 since then. In addition, idempotent requests should be repeated once on a new connection, and POSTs should have an idempotency key.'],
  ['t', 'How do you structure and test the code that calls an external API?', 'I create one class per partner with methods in the language of the domain, such as charge(order), which hides URIs, headers, JSON, status checks, timeouts and retries, and throws its own exceptions. The rest of the application depends on an interface and can use a fake.\nThe class itself is tested against a local HTTP server, such as WireMock, MockWebServer or the JDK’s HttpServer, with normal answers, 4xx, 5xx, slow answers, broken connections and invalid JSON. Mocking HttpClient would only confirm my assumptions. Contract tests additionally check that the partner’s API still corresponds to what we expect.'],
  ['t', 'What has to be considered when downloading very large files with HttpClient?', 'ofString and ofByteArray keep the whole body on the heap. Use BodyHandlers.ofFile(path), which writes directly to disk, or ofInputStream and process the data in a stream. Check the status before interpreting the file, since an error page would otherwise be saved as data.\nWrite to a temporary name and rename after verifying the length or a checksum. Set an overall limit, because before Java 26 the request timeout does not cover the body, and monitor progress. If the server supports Range requests, an interrupted download can continue. With an InputStream, close it in any case, as otherwise the connection stays occupied.'],
  ['c', 'Retry with backoff', 'Write `class Retry` with `static <T> T call(java.util.concurrent.Callable<T> task, int maxAttempts, long baseMs, java.util.function.LongConsumer sleeper) throws Exception`. On `java.io.IOException` repeat after `sleeper.accept(baseMs * 2^(attempt-1))`, at most maxAttempts calls in all; then throw the last exception with the earlier ones as suppressed. Other exceptions are thrown at once. maxAttempts < 1: `IllegalArgumentException`.', `class Retry {
    static <T> T call(java.util.concurrent.Callable<T> task, int maxAttempts, long baseMs, java.util.function.LongConsumer sleeper) throws Exception {
        return task.call();
    }
}`, `var waits = new ArrayList<Long>();
int[] n = {0};
checkEq("ok", Retry.call(() -> { if (++n[0] < 4) throw new java.io.IOException("e" + n[0]); return "ok"; }, 5, 100, waits::add), "succeeds");
checkEq(List.of(100L, 200L, 400L), waits, "exponential");
checkEq(4, n[0], "calls");
waits.clear(); n[0] = 0;
java.io.IOException last = null;
try { Retry.call(() -> { throw new java.io.IOException("e" + ++n[0]); }, 3, 10, waits::add); } catch (java.io.IOException e) { last = e; }
checkEq("e3", last.getMessage(), "last exception");
checkEq(2, last.getSuppressed().length, "earlier ones");
checkEq("e1", last.getSuppressed()[0].getMessage(), "order of suppressed");
checkEq(2, waits.size(), "no wait after the last attempt");
n[0] = 0;
boolean direct = false;
try { Retry.call(() -> { n[0]++; throw new IllegalStateException("bug"); }, 3, 10, w -> { }); } catch (IllegalStateException e) { direct = true; }
check(direct && n[0] == 1, "no retry for other exceptions");
boolean arg = false;
try { Retry.call(() -> 1, 0, 10, w -> { }); } catch (IllegalArgumentException e) { arg = true; }
check(arg, "maxAttempts");`, `import java.io.IOException;
import java.util.*;
import java.util.concurrent.Callable;
import java.util.function.LongConsumer;

class Retry {
    static <T> T call(Callable<T> task, int maxAttempts, long baseMs, LongConsumer sleeper) throws Exception {
        if (maxAttempts < 1) throw new IllegalArgumentException("maxAttempts " + maxAttempts);
        List<IOException> earlier = new ArrayList<>();
        for (int attempt = 1; ; attempt++) {
            try {
                return task.call();
            } catch (IOException e) {
                if (attempt == maxAttempts) {
                    earlier.forEach(x -> { if (x != e) e.addSuppressed(x); });
                    throw e;
                }
                earlier.add(e);
            }
            sleeper.accept(baseMs << (attempt - 1));
        }
    }
}`],
  ['c', 'Small API client', 'Write `class StockClient` with constructor `StockClient(java.net.http.HttpClient client, java.net.URI base)` and `java.util.OptionalInt stock(String sku) throws java.io.IOException, InterruptedException`: GET `<base>/stock?sku=<encoded>` with a 1-second timeout. 200: the body is the number; 404: empty; any other status: `java.io.IOException` with message `status N`.', `class StockClient {
    StockClient(java.net.http.HttpClient client, java.net.URI base) { }
    java.util.OptionalInt stock(String sku) throws java.io.IOException, InterruptedException {
        return java.util.OptionalInt.empty();
    }
}`, `var server = com.sun.net.httpserver.HttpServer.create(new java.net.InetSocketAddress("127.0.0.1", 0), 0);
server.createContext("/stock", x -> {
    String q = x.getRequestURI().getRawQuery();
    int status = q.equals("sku=a%26b") || q.equals("sku=pen") ? 200 : q.equals("sku=none") ? 404 : 503;
    if (q.equals("sku=slow")) try { Thread.sleep(1500); } catch (InterruptedException e) { }
    byte[] b = "12".getBytes();
    x.sendResponseHeaders(status, b.length);
    try (var o = x.getResponseBody()) { o.write(b); }
});
server.setExecutor(java.util.concurrent.Executors.newVirtualThreadPerTaskExecutor());
server.start();
var c = new StockClient(java.net.http.HttpClient.newHttpClient(), java.net.URI.create("http://127.0.0.1:" + server.getAddress().getPort()));
checkEq(OptionalInt.of(12), c.stock("pen"), "200");
checkEq(OptionalInt.of(12), c.stock("a&b"), "encoded");
checkEq(OptionalInt.empty(), c.stock("none"), "404");
String msg = "";
try { c.stock("x"); } catch (java.io.IOException e) { msg = e.getMessage(); }
checkEq("status 503", msg, "other status");
boolean timeout = false;
try { c.stock("slow"); } catch (java.net.http.HttpTimeoutException e) { timeout = true; } catch (java.io.IOException e) { }
check(timeout, "timeout");
server.stop(0);`, `import java.io.IOException;
import java.net.*;
import java.net.http.*;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.OptionalInt;

class StockClient {
    private final HttpClient client;
    private final URI base;

    StockClient(HttpClient client, URI base) {
        this.client = client;
        this.base = base;
    }

    OptionalInt stock(String sku) throws IOException, InterruptedException {
        URI uri = URI.create(base + "/stock?sku=" + URLEncoder.encode(sku, StandardCharsets.UTF_8));
        HttpRequest request = HttpRequest.newBuilder(uri).timeout(Duration.ofSeconds(1)).build();
        HttpResponse<String> r = client.send(request, HttpResponse.BodyHandlers.ofString());
        return switch (r.statusCode()) {
            case 200 -> OptionalInt.of(Integer.parseInt(r.body().trim()));
            case 404 -> OptionalInt.empty();
            default -> throw new IOException("status " + r.statusCode());
        };
    }
}`, { local: 'it opens real network connections' }],
  ['c', 'Query string builder', 'Write `class Query` with `static String of(java.util.Map<String, ?> params)`: joins `key=value` with `&` in the order of the map, both parts encoded as UTF-8 with spaces as `%20` (not `+`). A `Collection` value gives one pair per element; null values are left out. With at least one pair the result starts with `?`, otherwise it is empty.', `class Query {
    static String of(java.util.Map<String, ?> params) {
        return "?" + params;
    }
}`, `var m = new LinkedHashMap<String, Object>();
checkEq("", Query.of(m), "empty");
m.put("q", "a b&c");
m.put("none", null);
m.put("tag", List.of("x", "y+z"));
m.put("page", 2);
m.put("ü", "€");
checkEq("?q=a%20b%26c&tag=x&tag=y%2Bz&page=2&%C3%BC=%E2%82%AC", Query.of(m), "encoded");
checkEq("", Query.of(Map.of("l", List.of())), "empty list");`, `import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.*;

class Query {
    private static String enc(Object o) {
        return URLEncoder.encode(String.valueOf(o), StandardCharsets.UTF_8).replace("+", "%20");
    }

    static String of(Map<String, ?> params) {
        StringJoiner j = new StringJoiner("&", "?", "").setEmptyValue("");
        params.forEach((key, value) -> {
            if (value instanceof Collection<?> c) c.forEach(v -> j.add(enc(key) + "=" + enc(v)));
            else if (value != null) j.add(enc(key) + "=" + enc(value));
        });
        return j.toString();
    }
}`],
],
'tls-keystores': [
  ['m', 'What does a truststore contain?', ['Certificates of authorities or peers I trust', 'My private key', 'Session keys', 'Passwords of users'], 0, 'My own identity with the private key is in the keystore.'],
  ['m', 'Which three properties does TLS provide?', ['Speed, compression, caching', 'Confidentiality, integrity, authenticity', 'Authorisation, logging, encryption', 'Availability, backup, encryption'], 1, 'Authenticity makes sure that you encrypt for the right partner.'],
  ['m', 'Which file contains the public CAs trusted by Java by default?', ['/etc/hosts', 'java.policy', 'lib/security/cacerts', 'keystore.jks'], 2, 'It differs from the lists of the browser and the operating system.'],
  ['m', 'What does “PKIX path building failed” mean?', ['The server is unreachable', 'The private key is missing', 'The TLS version is too old', 'No chain to a certificate in the truststore was found'], 3, 'For example because of an internal CA or a missing intermediate certificate.'],
  ['m', 'What is the default keystore type since Java 9?', ['PKCS12', 'JKS', 'PEM', 'BCFKS'], 0, 'PKCS12 is also understood by OpenSSL and other tools.'],
  ['m', 'What should you import to trust an internal server permanently?', ['The server’s own certificate', 'The root certificate of the company’s CA', 'The server’s private key', 'All certificates of the browser'], 1, 'The server certificate changes with each renewal, the root CA seldom.'],
  ['m', 'Why does a page work in Chrome but fail in Java with a PKIX error, if the CA is public?', ['Chrome ignores certificates', 'Java does not support the algorithm', 'The server does not send its intermediate certificate, and Java does not fetch it', 'Java needs HTTP/2'], 2, 'Browsers often complete the chain themselves; the server should be corrected.'],
  ['m', 'Where does a modern client look for the host name in a certificate?', ['In the common name (CN)', 'In the serial number', 'In the issuer', 'In the Subject Alternative Names'], 3, 'The CN is ignored, so always set the SAN.'],
  ['m', 'Which host does `*.shop.example` cover?', ['api.shop.example', 'shop.example', 'a.b.shop.example', 'shop.example.com'], 0, 'The asterisk stands for exactly one label.'],
  ['m', 'What is wrong with an `X509TrustManager` whose methods are empty?', ['It is slow', 'It accepts every certificate, including an attacker’s', 'It accepts none', 'It works only in tests'], 1, 'An empty check method means “trusted”.'],
  ['m', 'What does mTLS require from the client?', ['A password', 'A second TLS connection', 'Its own private key and certificate', 'A fixed IP address'], 2, 'The server checks this certificate against its truststore.'],
  ['m', 'What does mTLS not provide?', ['Encryption', 'The identity of the client', 'The identity of the server', 'The decision what the client may do'], 3, 'Authorisation remains a separate step.'],
  ['m', 'What is forward secrecy?', ['Recorded traffic stays secret even if the server’s private key is stolen later', 'Keys are kept for ever', 'The client is anonymous', 'Certificates never expire'], 0, 'It results from temporary Diffie–Hellman keys, mandatory in TLS 1.3.'],
  ['m', 'What does SNI transmit?', ['The session key', 'The desired host name in the ClientHello', 'The client certificate', 'The cipher’s strength'], 1, 'A server with several sites can thus choose the right certificate.'],
  ['m', 'Does a raw `SSLSocket` check the host name?', ['Yes, always', 'Only with TLS 1.3', 'No, you must set the endpoint identification algorithm', 'Only for localhost'], 2, 'HttpClient does it for you, SSLSocket does not.'],
  ['m', 'You call an https URL and get “Unsupported or unrecognized SSL message”. Likely cause?', ['Expired certificate', 'Wrong password', 'Missing CA', 'The port speaks plain HTTP'], 3, 'The first bytes of the answer are not a TLS record.'],
  ['m', 'Which option prints the details of a handshake?', ['-Djavax.net.debug=ssl:handshake', '-Xlog:gc', '-verbose:tls', '-Dhttps.debug=true'], 0, 'It also shows which truststore was loaded.'],
  ['m', 'You set a custom truststore on an `SSLContext`. What happens to the public CAs in cacerts?', ['They are added automatically', 'They are no longer used by this context', 'They are deleted', 'They have priority'], 1, 'Combine both stores if you need both.'],
  ['m', 'What does `keytool -printcert -sslserver host:443` do?', ['It installs the certificate', 'It creates a CSR', 'It shows the certificates a running server sends', 'It tests the password'], 2, 'Names, issuer and validity are visible at once.'],
  ['m', 'What is new in TLS 1.3 by default in Java 27?', ['RSA key exchange', 'TLS over UDP', 'Certificates without a date', 'Hybrid post-quantum key exchange (X25519MLKEM768)'], 3, 'JEP 527 protects today’s traffic against later decryption by quantum computers.'],
  ['o', `System.out.println(java.security.KeyStore.getDefaultType());`, ['jks', 'pkcs12', 'pem', 'jceks'], 1, 'PKCS12 replaced JKS as the default in Java 9.'],
  ['o', `var ks = java.security.KeyStore.getInstance("PKCS12");
try {
    ks.size();
} catch (java.security.KeyStoreException e) {
    System.out.print("not loaded ");
}
ks.load(null, null);
System.out.println(ks.size() + " " + ks.containsAlias("shop"));`, ['0 false', 'not loaded 1 false', 'not loaded 0 false', 'not loaded null'], 2, 'A KeyStore must be initialised; load(null, null) creates an empty one.'],
  ['o', `import java.io.*;
import java.security.cert.*;

public class Main {
    static final String PEM = """
        -----BEGIN CERTIFICATE-----
        MIIBjDCCATKgAwIBAgIIIBk3TY4ALaIwCgYIKoZIzj0EAwMwJjENMAsGA1UEChME
        RGVtbzEVMBMGA1UEAxMMc2hvcC5leGFtcGxlMB4XDTI1MTIzMTE4MzAwMFoXDTM1
        MTIyOTE4MzAwMFowJjENMAsGA1UEChMERGVtbzEVMBMGA1UEAxMMc2hvcC5leGFt
        cGxlMFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEHyLkrJpDMp2kVTQwNUo5yIYt
        3JMSP04m4j8u2MGEPLtRcGuY0AObC5bPanEz6Gt+Qj8GA7hoyIyryOXBiGBk1qNK
        MEgwHQYDVR0OBBYEFBQBbVX/n0EeYuDSaCbgG+NLE2owMCcGA1UdEQQgMB6CDHNo
        b3AuZXhhbXBsZYIOKi5zaG9wLmV4YW1wbGUwCgYIKoZIzj0EAwMDSAAwRQIgNCXG
        TkvOpDtubLHgStM3fHojYWjLS5WlaZcZ4OwDZkICIQDDHIdv/GmT2y/u/EVsKb+X
        0+p2plpuoGOTsVim3rf8sg==
        -----END CERTIFICATE-----
        """;
    public static void main(String[] args) throws Exception {
        var c = (X509Certificate) CertificateFactory.getInstance("X.509").generateCertificate(new ByteArrayInputStream(PEM.getBytes()));
        System.out.println(c.getSubjectX500Principal().getName() + " self-signed: " + c.getSubjectX500Principal().equals(c.getIssuerX500Principal())
            + " CA: " + (c.getBasicConstraints() >= 0));
    }
}`, ['CN=shop.example,O=Demo self-signed: true CA: false', 'CN=shop.example,O=Demo self-signed: false CA: true', 'CN=shop.example self-signed: true CA: true', 'O=Demo self-signed: false CA: false'], 0, 'Issuer and subject are equal, and without basic constraints it may not sign others.'],
  ['o', `import java.io.*;
import java.security.cert.*;
import java.time.*;
import java.util.Date;

public class Main {
    static final String PEM = """
        -----BEGIN CERTIFICATE-----
        MIIBjDCCATKgAwIBAgIIIBk3TY4ALaIwCgYIKoZIzj0EAwMwJjENMAsGA1UEChME
        RGVtbzEVMBMGA1UEAxMMc2hvcC5leGFtcGxlMB4XDTI1MTIzMTE4MzAwMFoXDTM1
        MTIyOTE4MzAwMFowJjENMAsGA1UEChMERGVtbzEVMBMGA1UEAxMMc2hvcC5leGFt
        cGxlMFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEHyLkrJpDMp2kVTQwNUo5yIYt
        3JMSP04m4j8u2MGEPLtRcGuY0AObC5bPanEz6Gt+Qj8GA7hoyIyryOXBiGBk1qNK
        MEgwHQYDVR0OBBYEFBQBbVX/n0EeYuDSaCbgG+NLE2owMCcGA1UdEQQgMB6CDHNo
        b3AuZXhhbXBsZYIOKi5zaG9wLmV4YW1wbGUwCgYIKoZIzj0EAwMDSAAwRQIgNCXG
        TkvOpDtubLHgStM3fHojYWjLS5WlaZcZ4OwDZkICIQDDHIdv/GmT2y/u/EVsKb+X
        0+p2plpuoGOTsVim3rf8sg==
        -----END CERTIFICATE-----
        """;
    public static void main(String[] args) throws Exception {
        var c = (X509Certificate) CertificateFactory.getInstance("X.509").generateCertificate(new ByteArrayInputStream(PEM.getBytes()));
        for (int year : new int[] {2025, 2030, 2036}) {          // valid from 31 Dec 2025 to 29 Dec 2035
            try {
                c.checkValidity(Date.from(Instant.parse(year + "-06-01T00:00:00Z")));
                System.out.print("valid ");
            } catch (CertificateNotYetValidException e) {
                System.out.print("early ");
            } catch (CertificateExpiredException e) {
                System.out.print("expired ");
            }
        }
        System.out.println();
    }
}`, ['valid valid expired', 'early valid valid', 'expired valid early', 'early valid expired'], 3, 'A wrong system clock can therefore also cause a certificate error.'],
  ['o', `var ks = java.security.KeyStore.getInstance("PKCS12");
ks.load(null, null);
var tmf = javax.net.ssl.TrustManagerFactory.getInstance(javax.net.ssl.TrustManagerFactory.getDefaultAlgorithm());
tmf.init(ks);
var tm = (javax.net.ssl.X509TrustManager) tmf.getTrustManagers()[0];
System.out.print(tm.getAcceptedIssuers().length + " ");
tmf.init((java.security.KeyStore) null);
tm = (javax.net.ssl.X509TrustManager) tmf.getTrustManagers()[0];
System.out.println(tm.getAcceptedIssuers().length > 50);`, ['0 false', '0 true', 'NullPointerException', '117 true'], 1, 'An empty store trusts nobody; null means the default truststore cacerts.'],
  ['o', `var ctx = javax.net.ssl.SSLContext.getInstance("TLS");
try {
    ctx.getSocketFactory();
} catch (IllegalStateException e) {
    System.out.print("init first; ");
}
ctx.init(null, null, null);
System.out.println(List.of(ctx.getDefaultSSLParameters().getProtocols()));`, ['init first; [TLSv1.3, TLSv1.2, TLSv1.1]', '[TLSv1.3]', 'init first; [TLSv1.3, TLSv1.2]', 'init first; [SSLv3, TLSv1.2]'], 2, 'TLS 1.0 and 1.1 are disabled; null arguments mean the defaults.'],
  ['o', `var ctx = javax.net.ssl.SSLContext.getDefault();
var p = ctx.getDefaultSSLParameters();
System.out.print(p.getEndpointIdentificationAlgorithm() + " ");
p.setEndpointIdentificationAlgorithm("HTTPS");
System.out.println(p.getEndpointIdentificationAlgorithm() + " " + p.getNeedClientAuth());`, ['null HTTPS false', 'HTTPS HTTPS false', 'null HTTPS true', 'HTTPS HTTPS true'], 0, 'By default a socket checks no name, and the server asks for no client certificate.'],
  ['o', `import java.net.*;
import javax.net.ssl.*;

public class Main {
    public static void main(String[] args) throws Exception {
        try (ServerSocket plain = new ServerSocket(0)) {
            Thread.ofVirtual().start(() -> {
                try (Socket s = plain.accept()) {
                    s.getInputStream().read();
                    s.getOutputStream().write("HTTP/1.1 400 Bad Request\\r\\n\\r\\n".getBytes());
                    s.getOutputStream().flush();
                    Thread.sleep(300);
                } catch (Exception e) { }
            });
            try (SSLSocket s = (SSLSocket) SSLSocketFactory.getDefault().createSocket("localhost", plain.getLocalPort())) {
                s.startHandshake();
                System.out.println("secure");
            } catch (SSLException e) {
                System.out.println(e.getMessage());
            }
        }
    }
}`, ['secure', 'PKIX path building failed', 'Connection refused', 'Unsupported or unrecognized SSL message'], 3, 'The typical message when https is used for an http port.'],
  ['o', `static boolean matches(String pattern, String host) {
    if (!pattern.startsWith("*.")) return pattern.equalsIgnoreCase(host);
    int dot = host.indexOf('.');
    return dot > 0 && host.substring(dot + 1).equalsIgnoreCase(pattern.substring(2));
}
System.out.println(matches("*.shop.example", "api.shop.example") + " " + matches("*.shop.example", "shop.example")
    + " " + matches("*.shop.example", "a.b.shop.example"));`, ['true true true', 'true false false', 'true true false', 'true false true'], 1, 'The asterisk replaces exactly the first label.'],
  ['o', `var k = java.security.KeyPairGenerator.getInstance("EC").generateKeyPair();
var s = java.security.Signature.getInstance("SHA256withECDSA");
s.initSign(k.getPrivate());
s.update("hello".getBytes());
byte[] sig = s.sign();
s.initVerify(k.getPublic());
s.update("hello".getBytes());
System.out.print(s.verify(sig) + " ");
s.update("hellO".getBytes());
System.out.println(s.verify(sig));`, ['true true', 'false false', 'true false', 'false true'], 2, 'The private key signs, the public key verifies: the way a server proves its identity.'],
  ['o', `import java.io.*;
import java.security.*;

public class Main {
    public static void main(String[] args) throws Exception {
        var ks = KeyStore.getInstance("PKCS12");
        ks.load(null, null);
        var out = new ByteArrayOutputStream();
        ks.store(out, "right".toCharArray());
        var copy = KeyStore.getInstance("PKCS12");
        try {
            copy.load(new ByteArrayInputStream(out.toByteArray()), "wrong".toCharArray());
            System.out.println("loaded");
        } catch (IOException e) {
            System.out.println(e.getClass().getSimpleName());
        }
    }
}`, ['IOException', 'loaded', 'CertificateException', 'InvalidKeyException'], 0, 'The password also protects the integrity of the file, so load fails with an IOException.'],
  ['o', `var k = java.security.KeyPairGenerator.getInstance("EC").generateKeyPair();
System.out.println(k.getPublic().getFormat() + " " + k.getPrivate().getFormat() + " " + k.getPublic().getAlgorithm());`, ['PEM PEM EC', 'PKCS#8 X.509 EC', 'X.509 PKCS12 EC', 'X.509 PKCS#8 EC'], 3, 'These are the encodings behind BEGIN PUBLIC KEY and BEGIN PRIVATE KEY in PEM files.'],
  ['t', 'Explain the difference between a keystore and a truststore.', 'A keystore holds my own identity: a private key with its certificate chain. A server needs it to prove who it is, and a client needs it only for mutual TLS. Because of the private key it must be protected strictly.\nA truststore holds certificates of others that I believe, normally root CAs. It contains no secrets, but nobody may alter it unnoticed, since an added CA could vouch for any site. Technically both are KeyStore files, by default in PKCS12. The keystore feeds the KeyManager, the truststore the TrustManager, and an SSLContext combines them. Without configuration, Java trusts the CAs in cacerts.'],
  ['t', 'You get “PKIX path building failed” when calling an internal service. How do you proceed?', 'The message says that no chain leads from the server’s certificate to a CA in my truststore. First I look at what the server sends, with keytool -printcert -sslserver or openssl s_client: issuer, intermediates, names, dates.\nIf it is an internal CA, I import its root certificate into a truststore of the application and configure it by system property or SSLContext. If an intermediate certificate is missing, the server must be corrected. If the issuer is a company proxy, its CA has to be trusted. I never disable the check or import the short-lived server certificate. If the truststore seems ignored, javax.net.debug shows which file was loaded.'],
  ['t', 'What happens in a TLS 1.3 handshake?', 'The client sends a ClientHello with supported versions and ciphers, a temporary public key share and the host name in SNI. The server chooses, sends its own key share and, already encrypted, its certificate chain, a signature over the handshake, and Finished.\nThe client checks the chain against its truststore, the validity, the host name and the signature, which proves possession of the private key. Both derive the session keys from the Diffie–Hellman secret. After one round trip, data can flow. Since the key shares are temporary, there is forward secrecy. With mTLS the server additionally requests a certificate, which the client sends with its own signature.'],
  ['t', 'Why is a trust-all TrustManager so dangerous, and what do you do in tests instead?', 'TLS protects only if the client knows whom it is talking to. With empty check methods, every certificate is accepted, so an attacker on the path can present his own, decrypt everything, modify it and pass it on. The connection looks encrypted and normal, and no log shows the problem.\nIn tests, I generate a certificate with the right SAN, put it or a test CA into a truststore and configure this only in the test profile. Tools such as mkcert or Testcontainers make that easy. Then the test also covers the true behaviour including the name check, and no dangerous code exists that might reach production.'],
  ['t', 'How does mutual TLS work, and where would you use it?', 'In mTLS the server requests a client certificate during the handshake. The client sends its certificate and signs the handshake with its private key; the server checks the chain against its truststore. Both sides therefore need a keystore and a truststore. The server can read the client’s name from the session and use it for authorisation, which is a separate step.\nIt is used between services in a zero-trust network, often provided by a service mesh, between organisations such as banks, and for brokers and databases. The benefit is that no shared secret is transmitted. The cost is managing many certificates: issuing, renewal and revocation must be automated.'],
  ['t', 'How do you avoid outages due to expired certificates?', 'First, know all certificates: an inventory of endpoints, keystores and truststores. A daily check reads notAfter and raises an alarm well ahead, for example 30 days, and again at 7 days. Second, automate the renewal through ACME, cert-manager or a Vault PKI, since short lifetimes make manual work impossible; public certificates will be limited to 47 days by 2029.\nThird, make sure that applications use the renewed files: reload without restart, as with Spring Boot SSL bundles, or a rolling restart. Clients should trust the CA and not pin individual certificates. Finally, test renewal regularly rather than discovering on the day that it does not work.'],
  ['t', 'What is host name verification, and which Java classes do it?', 'After checking the chain, the client must verify that the certificate was issued for the host it wanted to reach. Otherwise an attacker with any valid certificate could impersonate every server. The name in the URL has to match a Subject Alternative Name; a wildcard replaces exactly one label, and IP addresses need an IP entry.\nHttpClient and HttpsURLConnection do this automatically. SSLSocket and SSLEngine do not by default: you must set the endpoint identification algorithm to HTTPS in the SSLParameters. Anyone writing a client for another protocol on SSLSocket must know this, because without it the connection is open to man-in-the-middle attacks.'],
  ['t', 'What are intermediate certificates, and what happens if a server does not send them?', 'Root CAs rarely sign server certificates directly. Their keys are kept offline, and an intermediate CA, signed by the root, issues the certificates. Clients know only the roots, so the server must send its own certificate along with the intermediates.\nIf one is missing, the client cannot connect the server’s certificate with a root. Browsers often have the intermediate cached or download it from an address in the certificate, so the operator does not notice the problem. Java does not by default, and reports “PKIX path building failed”. The solution is to configure the full chain on the server, for instance fullchain.pem with Let’s Encrypt.'],
  ['t', 'How do you use a custom truststore for only one partner in a Java application?', 'I load the store with KeyStore.getInstance(file, password), initialise a TrustManagerFactory with it, create an SSLContext with its trust managers, and give this to an HttpClient that is used only for this partner. Other clients keep the default cacerts.\nThat is better than the system properties, because these apply to the whole JVM and replace the public CAs. It is also safer: the internal CA can vouch only for this partner and not for, say, the payment provider. In Spring Boot I define an SSL bundle and assign it to the RestClient. Path and password come from the configuration or a secret store.'],
  ['t', 'What does “post-quantum” mean for TLS in Java today?', 'Large quantum computers could break today’s key exchange with elliptic curves. They do not exist yet, but an attacker can record traffic now and decrypt it later. Data that must remain secret for many years is therefore already affected.\nThe answer is a hybrid key exchange of a classic method and ML-KEM, such as X25519MLKEM768: it is secure as long as one of the two holds. Java 24 introduced the ML-KEM and ML-DSA algorithms; JEP 527 uses the hybrid exchange in TLS 1.3 by default in Java 27, and recent 25 updates include it. Application code does not change. Signatures in certificates are less urgent, because forging them only helps during the connection.'],
  ['c', 'Wildcard host match', 'Write `class HostNames` with `static boolean matches(java.util.Collection<String> sans, String host)`: true if one entry equals the host (ignoring case) or is `*.domain` and the host has exactly one additional label before this domain. `*` is allowed only as the complete first label, and the domain after it must contain at least one dot (`*.com` never matches). An empty first label does not count.', `class HostNames {
    static boolean matches(java.util.Collection<String> sans, String host) {
        return sans.contains(host);
    }
}`, `var sans = List.of("shop.example", "*.shop.example", "*.com", "x*.other.example");
for (String ok : List.of("shop.example", "SHOP.example", "api.shop.example", "API.Shop.Example"))
    check(HostNames.matches(sans, ok), ok);
for (String no : List.of("a.b.shop.example", "evilshop.example", "evil.com", ".shop.example", "xy.other.example", "example", ""))
    check(!HostNames.matches(sans, no), "must not match: " + no);
check(!HostNames.matches(List.of(), "a.example"), "no names");`, `import java.util.Collection;

class HostNames {
    static boolean matches(Collection<String> sans, String host) {
        for (String san : sans) {
            if (san.equalsIgnoreCase(host)) return true;
            if (!san.startsWith("*.")) continue;
            String domain = san.substring(2);
            int dot = host.indexOf('.');
            if (domain.contains(".") && dot > 0 && host.substring(dot + 1).equalsIgnoreCase(domain)) return true;
        }
        return false;
    }
}`],
  ['c', 'Split a PEM file', 'Write `class Pem` with `static java.util.List<byte[]> certificates(String text)`: returns the decoded bytes of every block between `-----BEGIN CERTIFICATE-----` and `-----END CERTIFICATE-----`, in order. Other blocks (such as private keys) and text between blocks are ignored, any line endings are accepted. A begin line without its end throws `IllegalArgumentException`.', `class Pem {
    static java.util.List<byte[]> certificates(String text) {
        return java.util.List.of(java.util.Base64.getMimeDecoder().decode(text));
    }
}`, `String b = "-----BEGIN CERTIFICATE-----", e = "-----END CERTIFICATE-----";
byte[] one = new byte[100], two = {1, 2, 3};
Arrays.fill(one, (byte) 7);
String enc = Base64.getMimeEncoder(64, "\\r\\n".getBytes()).encodeToString(one);
String text = "subject=a\\r\\n" + b + "\\r\\n" + enc + "\\r\\n" + e + "\\r\\n"
    + "-----BEGIN PRIVATE KEY-----\\nAAAA\\n-----END PRIVATE KEY-----\\n" + b + "\\nAQID\\n" + e;
var list = Pem.certificates(text);
checkEq(2, list.size(), "two certificates");
check(Arrays.equals(one, list.get(0)), "first");
check(Arrays.equals(two, list.get(1)), "second");
checkEq(0, Pem.certificates("nothing here").size(), "none");
boolean threw = false;
try { Pem.certificates(b + "\\nAQID\\n"); } catch (IllegalArgumentException x) { threw = true; }
check(threw, "missing end");`, `import java.util.*;

class Pem {
    private static final String BEGIN = "-----BEGIN CERTIFICATE-----", END = "-----END CERTIFICATE-----";

    static List<byte[]> certificates(String text) {
        List<byte[]> out = new ArrayList<>();
        int from = 0;
        while ((from = text.indexOf(BEGIN, from)) >= 0) {
            int start = from + BEGIN.length(), end = text.indexOf(END, start);
            if (end < 0) throw new IllegalArgumentException("END CERTIFICATE missing");
            out.add(Base64.getMimeDecoder().decode(text.substring(start, end)));
            from = end + END.length();
        }
        return out;
    }
}`],
  ['c', 'Expiry report', 'Write `class Expiry` with `static java.util.List<String> warnings(java.util.Map<String, java.time.Instant> notAfter, java.time.Instant now, int warnDays)`. For each name whose certificate has expired: `name: EXPIRED`; for those that expire in at most warnDays full days (`ChronoUnit.DAYS`): `name: N days`. The others are left out. Sort by expiry date, then by name. “Expired” means notAfter is before now.', `class Expiry {
    static java.util.List<String> warnings(java.util.Map<String, java.time.Instant> notAfter, java.time.Instant now, int warnDays) {
        return java.util.List.of();
    }
}`, `Instant now = Instant.parse("2026-12-19T12:00:00Z");
var m = Map.of("broker", now.minusSeconds(1), "api", now.plus(Duration.ofDays(10)).minusSeconds(60), "web", now.plus(Duration.ofDays(30)),
    "db", now.plus(Duration.ofDays(31)), "auth", now.plus(Duration.ofDays(30)), "now", now);
checkEq(List.of("broker: EXPIRED", "now: 0 days", "api: 9 days", "auth: 30 days", "web: 30 days"), Expiry.warnings(m, now, 30), "report");
checkEq(List.of(), Expiry.warnings(Map.of(), now, 30), "empty");`, `import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.*;

class Expiry {
    static List<String> warnings(Map<String, Instant> notAfter, Instant now, int warnDays) {
        return notAfter.entrySet().stream()
            .filter(e -> ChronoUnit.DAYS.between(now, e.getValue()) <= warnDays)
            .sorted(Map.Entry.<String, Instant>comparingByValue().thenComparing(Map.Entry.comparingByKey()))
            .map(e -> e.getKey() + ": " + (e.getValue().isBefore(now) ? "EXPIRED" : ChronoUnit.DAYS.between(now, e.getValue()) + " days"))
            .toList();
    }
}`],
],
'simple-web-server': [
  ['m', 'What can `jwebserver` do?', ['Serve static files with GET and HEAD', 'Run servlets', 'Terminate TLS', 'Accept uploads'], 0, 'It is a development tool; other methods receive 405.'],
  ['m', 'To which address does `jwebserver` bind by default?', ['0.0.0.0', '127.0.0.1', 'The first network card', 'It asks'], 1, 'Only this machine can reach it; use -b 0.0.0.0 for others.'],
  ['m', 'Since which Java version does `jwebserver` exist?', ['Java 6', 'Java 11', 'Java 18', 'Java 25'], 2, 'JEP 408; the HttpServer API behind it has existed since Java 6.'],
  ['m', 'What does the second argument of `sendResponseHeaders(200, n)` mean for n > 0?', ['The number of characters', 'The timeout', 'The number of headers', 'The exact number of body bytes'], 3, 'So take the length of the byte array, not of the string.'],
  ['m', 'What does `sendResponseHeaders(204, -1)` express?', ['There is no response body', 'The length is unknown', 'An error', 'The body is empty but chunked'], 0, '0 would mean chunked with unknown length.'],
  ['m', 'What happens if you set no executor on an `HttpServer`?', ['It creates 200 threads', 'All requests are handled one after another in one thread', 'It throws an exception', 'It uses virtual threads'], 1, 'A slow request holds up all the others.'],
  ['m', 'Contexts `/` , `/api` and `/api/orders` exist. Which one gets `/api/orders/7`?', ['/', '/api', '/api/orders', 'All three'], 2, 'The longest matching prefix wins.'],
  ['m', 'A handler throws a `RuntimeException`. What does the client see without a filter?', ['Status 500 with a stack trace', 'Status 400', 'Status 200 with an empty body', 'A connection closed without an answer'], 3, 'An outer filter can turn the exception into a clean 500.'],
  ['m', 'Which check prevents path traversal?', ['root.resolve(name).normalize().startsWith(root) on Path objects', 'name.contains("..")', 'new File(name).exists()', 'name.endsWith(".txt")'], 0, 'Path.startsWith compares whole path elements after normalisation.'],
  ['m', 'Why is `String.startsWith("/srv/files")` insufficient as a check?', ['It is case-insensitive', '/srv/files-secret also starts with it', 'It is slow', 'It ignores the last character'], 1, 'Path.startsWith compares elements and does not have this gap.'],
  ['m', 'What does `uri.getPort()` return for `https://shop.example/`?', ['443', '0', '-1', 'null'], 2, '-1 means that no port is given in the text.'],
  ['m', 'What is the difference between `getPath()` and `getRawPath()`?', ['None', 'getRawPath contains the host', 'getPath includes the query', 'getPath decodes %xx sequences'], 3, 'The raw form is what was actually sent.'],
  ['m', 'How should a query string be parsed?', ['Split the raw query, then decode the parts', 'Decode, then split', 'With getQuery().split(",")', 'By position'], 0, 'An encoded & inside a value would otherwise become a separator.'],
  ['m', 'What does `URI.create("https://h/api/v1").resolve("users")` give?', ['https://h/api/v1/users', 'https://h/api/users', 'https://h/users', 'An exception'], 1, 'Without a trailing slash the last segment is replaced.'],
  ['m', 'Which method should you use instead of `new URL(text)`?', ['URL.parse(text)', 'new URI(text).openStream()', 'URI.create(text).toURL()', 'Paths.get(text)'], 2, 'The constructors are deprecated since Java 20 because they hardly check.'],
  ['m', 'Why is a `HashMap<URL, …>` a bad idea?', ['URL is not Serializable', 'URL has no equals', 'URL objects are too large', 'hashCode and equals may perform DNS lookups'], 3, 'Different hosts with the same IP may even be equal.'],
  ['m', 'What is SSRF?', ['An attacker makes your server send requests to targets of their choice', 'An attack on the TLS handshake', 'A faulty cookie', 'A slow client'], 0, 'Typical targets are cloud metadata and internal services.'],
  ['m', 'How does `URLEncoder.encode(" ", UTF_8)` encode a space?', ['%20', '+', '_', '&nbsp;'], 1, 'That is form encoding; in a path you need %20.'],
  ['m', 'Is the fragment (`#top`) sent to the server?', ['Yes, as a header', 'Yes, in the path', 'No, only the client uses it', 'Only with HTTP/2'], 2, 'So a server handler never sees it.'],
  ['m', 'For which purpose is `HttpServer` on port 0 a good choice?', ['A public shop', 'A proxy for millions of clients', 'A WebSocket chat', 'A fake partner API in an integration test'], 3, 'It starts in milliseconds and needs no dependency.'],
  ['o', `var u = java.net.URI.create("http://h:81/a%2Fb/c?x=1%262#f");
System.out.println(u.getPath() + " " + u.getRawPath() + " " + u.getQuery() + " " + u.getPort());`, ['/a%2Fb/c /a%2Fb/c x=1%262 81', '/a/b/c /a%2Fb/c x=1&2 81', '/a/b/c /a/b/c x=1&2 81', '/a/b/c /a%2Fb/c x=1%262 81'], 1, 'Only the raw getters keep the encoding.'],
  ['o', `var base = java.net.URI.create("https://h/a/b/");
System.out.println(base.resolve("c") + " " + base.resolve("../c") + " " + base.resolve("/c") + " " + base.resolve("//x/c"));`, ['https://h/a/c https://h/c https://h/c https://x/c', 'https://h/a/b/c https://h/a/c https://h/a/b/c https://h/x/c', 'https://h/a/b/c https://h/a/c https://h/c https://x/c', 'https://h/a/b/c https://h/a/b/../c https://h/c https://h//x/c'], 2, 'A double slash at the start even replaces the host: dangerous with user input.'],
  ['o', `String q = "a=1%262&b=x+y";
System.out.println(q.split("&").length + " " + java.net.URLDecoder.decode(q, java.nio.charset.StandardCharsets.UTF_8).split("&").length
    + " " + java.net.URLDecoder.decode("x+y%2B", java.nio.charset.StandardCharsets.UTF_8));`, ['2 3 x y+', '2 2 x y+', '3 3 x+y+', '2 3 x+y+'], 0, 'Decoding first creates an additional separator; + becomes a space, %2B a plus.'],
  ['o', `java.nio.file.Path root = java.nio.file.Path.of("srv", "files");
for (String name : new String[] {"a.txt", "x/../b.txt", "../files-secret/c", "../../etc"})
    System.out.print(root.resolve(name).normalize().startsWith(root) + " ");
System.out.println("srv/files-secret".startsWith("srv/files"));`, ['true true true false true', 'true false false false true', 'true true false false false', 'true true false false true'], 3, 'Path compares elements; the string comparison is fooled by files-secret.'],
  ['o', `import com.sun.net.httpserver.*;
import java.net.*;
import java.net.http.*;

public class Main {
    public static void main(String[] args) throws Exception {
        var s = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        s.createContext("/", x -> { x.sendResponseHeaders(404, -1); x.close(); });
        s.createContext("/a", x -> { x.sendResponseHeaders(x.getRequestMethod().equals("GET") ? 200 : 405, -1); x.close(); });
        s.start();
        var c = HttpClient.newHttpClient();
        for (String p : new String[] {"/a/b", "/b", "/a"}) {
            var r = HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + s.getAddress().getPort() + p));
            if (p.equals("/a")) r.DELETE();
            System.out.print(c.send(r.build(), HttpResponse.BodyHandlers.discarding()).statusCode() + " ");
        }
        System.out.println();
        s.stop(0);
    }
}`, ['404 404 405', '200 404 405', '200 404 200', '200 200 405'], 1, 'The prefix /a also serves /a/b; everything else goes to /.'],
  ['o', `import com.sun.net.httpserver.*;
import java.net.*;
import java.net.http.*;

public class Main {
    public static void main(String[] args) throws Exception {
        var s = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        var log = new StringBuffer();
        var ctx = s.createContext("/", x -> { log.append("H "); x.sendResponseHeaders(200, -1); x.close(); });
        ctx.getFilters().add(Filter.beforeHandler("a", x -> log.append("A ")));
        ctx.getFilters().add(Filter.beforeHandler("b", x -> log.append("B ")));
        s.start();
        HttpClient.newHttpClient().send(HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + s.getAddress().getPort())).build(),
            HttpResponse.BodyHandlers.discarding());
        System.out.println(log);
        s.stop(0);
    }
}`, ['H A B', 'B A H', 'A B H', 'H'], 2, 'Filters run in the order in which they were added, before the handler.'],
  ['o', `String s = "Zoë €";
System.out.println(s.length() + " " + s.getBytes(java.nio.charset.StandardCharsets.UTF_8).length);`, ['5 8', '5 5', '8 8', '5 10'], 0, 'ë takes two bytes and € three: a Content-Length of 5 would be wrong.'],
  ['o', `for (String s : new String[] {"http://h/a b", "http://h/a%20b", "mailto:ana@example.com", "::"}) {
    try {
        var u = new java.net.URI(s);
        System.out.print((u.isOpaque() ? "opaque" : "ok") + " ");
    } catch (java.net.URISyntaxException e) {
        System.out.print("bad ");
    }
}
System.out.println();`, ['ok ok opaque bad', 'bad ok ok bad', 'bad bad opaque bad', 'bad ok opaque bad'], 3, 'A raw space is forbidden; mailto has no path hierarchy and is opaque.'],
  ['o', `var u = new java.net.URI("http", "h", "/a b&c", "q=1&2", null);
System.out.println(u);`, ['http://h/a b&c?q=1&2', 'http://h/a%20b&c?q=1&2', 'http://h/a+b%26c?q=1%262', 'http://h/a%20b%26c?q=1%262'], 1, 'The constructor encodes illegal characters only; & is legal, so encode values yourself.'],
  ['o', `var a = java.net.URI.create("HTTP://Shop.Example/A");
var b = java.net.URI.create("http://shop.example/A");
var c = java.net.URI.create("http://shop.example/a");
System.out.println(a.equals(b) + " " + b.equals(c) + " " + a);`, ['false false HTTP://Shop.Example/A', 'true true http://shop.example/A', 'true false HTTP://Shop.Example/A', 'true false http://shop.example/a'], 2, 'Scheme and host are compared without regard to case, the path is not.'],
  ['o', `System.out.println(java.net.URI.create("https://h/a/./b/../../c/d/..").normalize().getPath()
    + " " + java.net.URI.create("https://h").getPath().isEmpty());`, ['/c/ true', '/a/c/ true', '/c/d false', '/c true'], 0, 'a, b and d are removed; a URI without a path has an empty path, not “/”.'],
  ['o', `import com.sun.net.httpserver.*;
import java.net.*;
import java.net.http.*;

public class Main {
    public static void main(String[] args) throws Exception {
        var s = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        s.createContext("/len", x -> { x.sendResponseHeaders(200, 3); x.getResponseBody().write("abc".getBytes()); x.close(); });
        s.createContext("/chunk", x -> { x.sendResponseHeaders(200, 0); x.getResponseBody().write("abc".getBytes()); x.close(); });
        s.start();
        var c = HttpClient.newHttpClient();
        for (String p : new String[] {"/len", "/chunk"}) {
            var r = c.send(HttpRequest.newBuilder(URI.create("http://127.0.0.1:" + s.getAddress().getPort() + p)).build(), HttpResponse.BodyHandlers.ofString());
            System.out.print(r.body() + " " + r.headers().firstValue("content-length").orElse("-") + " ");
        }
        System.out.println();
        s.stop(0);
    }
}`, ['abc 3 abc 3', 'abc 3 abc 0', 'abc 3  -', 'abc 3 abc -'], 3, 'With 0 the server uses chunked transfer, so there is no Content-Length.'],
  ['t', 'What is jwebserver, and why should you not use it in production?', 'It is a command-line tool of the JDK since Java 18 that serves the files of a directory over HTTP. It is meant for prototypes, tests and teaching: one command, no installation.\nIt deliberately offers only GET and HEAD for static files, HTTP/1.1, no TLS, no authentication, no compression and no protection against overload. It binds to the loopback address by default, so that nothing is shared accidentally. For real traffic use nginx, a CDN or an application server with security updates, monitoring and limits. The related HttpServer API is useful for small endpoints in tests and tools.'],
  ['t', 'How do you write a correct handler for com.sun.net.httpserver.HttpServer?', 'First set an executor, for instance with virtual threads, because otherwise requests are processed one after another. In the handler check the method and the rest of the path, since contexts are only prefixes. Read the request body completely, with a size limit.\nFor the response, convert the text to bytes, set headers such as Content-Type, call sendResponseHeaders with the number of bytes (0 for chunked, -1 for none), write and close the exchange with try-with-resources. Exceptions should be turned into a 500 by a filter, because otherwise the connection is closed without an answer. Shared state must be thread-safe.'],
  ['t', 'Explain path traversal and how you prevent it in Java.', 'A program builds a file path from input, for example root plus the path of the request. With ../ sequences, also encoded as %2e%2e%2f, an attacker leaves the intended folder and reads or overwrites other files. The same happens when unpacking archives with entries such as ../../x, known as Zip Slip.\nI resolve the name against the root, normalise the result and check with Path.startsWith that it still lies below the root, or use toRealPath if symbolic links are possible. Searching strings for “..” misses encodings and absolute paths. Better still, do not accept file names but IDs that the server maps to files, and run the process with minimal file permissions.'],
  ['t', 'What is the difference between URI and URL in Java?', 'URI describes an identifier by its syntax: it parses, gives access to the parts, normalises and resolves, and never touches the network. URL is the older class for locations that can be opened, with openConnection and openStream, and it needs a protocol handler.\nURL has serious weaknesses: its constructors hardly check the text and are deprecated since Java 20, it does not encode anything, and equals and hashCode may resolve the host name through DNS, which is slow and gives surprising results. So use URI for parameters, fields and map keys, and call toURL only where an old API demands it.'],
  ['t', 'Why must a query string be split before it is decoded?', 'The characters & and = separate parameters. If a value contains one of them, the sender encodes it as %26 or %3D. If the receiver decodes the entire query first, the encoded character becomes a separator, and a value falls apart into several parameters. An attacker can use this to smuggle in parameters.\nSo take getRawQuery, split at &, then at the first =, and decode the parts. URLDecoder also turns + into a space, which is right in queries and forms. Parameters may occur several times and may lack a value, so the result should be a map to lists. Frameworks do this for you, but the order of steps remains a frequent source of errors in home-made code.'],
  ['t', 'What is server-side request forgery and which defences exist?', 'An application fetches a URL supplied by a user, for example for a preview, an import or a webhook. The attacker gives an internal address such as the cloud metadata service or an admin port on localhost, and the server, which is inside the firewall, executes the request.\nDefences: allow only https and known hosts where possible; resolve the name and reject loopback, private and link-local addresses, and connect to exactly the checked address, because DNS may answer differently the second time; do not follow redirects automatically; limit size and time; and forbid such connections in the network. Checks on the text of the host alone, such as endsWith, are easily bypassed.'],
  ['t', 'When do you use the JDK’s HttpServer, and when a framework?', 'The JDK server is a good choice for test doubles in integration tests, small internal tools, a health endpoint in a batch program or receiving an OAuth redirect in a command-line client. It starts immediately, has no dependencies, and with port 0 tests can run in parallel.\nIt has no routing with variables, no validation, no HTTP/2, no WebSocket and few protective limits, and everything that a framework provides must be written by hand. As soon as a service is used by others, I take Spring Boot, Quarkus or Javalin on a maintained server. For tests with many stubs and verification of calls, WireMock is more convenient.'],
  ['t', 'How does URI.resolve work, and which mistakes happen with it?', 'It interprets the argument relative to the base, as a browser does with links. A relative path replaces everything after the last slash of the base. So with the base https://h/api/v1 the result of orders is https://h/api/orders, whereas with a trailing slash it is appended. An argument with a leading slash replaces the whole path.\nTypical mistakes are a configured base URL without the trailing slash and leading slashes in the relative parts. And if the argument comes from a user and contains a complete address or begins with //, the host changes as well, so a request with credentials might go to a foreign server. Always check the host of the result.'],
  ['t', 'What are filters in HttpServer, and which pattern do they implement?', 'A filter surrounds the handler of a context. Its method doFilter receives the exchange and the chain; it can do something, call chain.doFilter to continue and then do something else, or end the request itself by sending an answer. That is the chain of responsibility pattern.\nTypical uses are logging, timing, authentication, CORS headers and translating exceptions into error answers. The order matters: an error filter should be outermost, authentication before business logic. Since Java 18, Filter.beforeHandler and afterHandler create simple filters from lambdas. Servlet filters and the Spring Security filter chain follow the same model, so the knowledge carries over.'],
  ['t', 'How would you use HttpServer to test a client class for an external API?', 'In the test, I create an HttpServer on 127.0.0.1 with port 0, register contexts with prepared answers, start it and give its address to the client as base URL. The client then uses real HTTP, so headers, encoding, status handling and timeouts are tested.\nFor each case there is an answer: success, 404, 500, a delay longer than the timeout, a connection that is closed, invalid JSON. The handler also records requests, so that the test can check method, path, headers and body. After the test, stop(0) ends it. As the port is chosen freely, tests can run in parallel. If there are many cases, I switch to WireMock or MockWebServer.'],
  ['c', 'Query parser', 'Write `class Params` with `static java.util.Map<String, java.util.List<String>> parse(java.net.URI uri)`: parameters in order of first appearance, repeated names collected, `+` and `%xx` decoded, a name without `=` has the value `""`, empty pieces (`&&`) are ignored, no query gives an empty map. A value may contain further `=`.', `class Params {
    static java.util.Map<String, java.util.List<String>> parse(java.net.URI uri) {
        var out = new java.util.LinkedHashMap<String, java.util.List<String>>();
        for (String p : uri.getQuery().split("&")) out.put(p.split("=")[0], java.util.List.of(p.split("=")[1]));
        return out;
    }
}`, `java.util.function.Function<String, Map<String, List<String>>> p = q -> Params.parse(java.net.URI.create("http://h/x" + q));
checkEq(Map.of(), p.apply(""), "no query");
checkEq(Map.of(), p.apply("?"), "empty query");
checkEq("{name=[Tom&Jerry], tag=[a, b], city=[New York]}", p.apply("?name=Tom%26Jerry&tag=a&city=New+York&tag=b").toString(), "decoded and collected");
checkEq("{debug=[], eq=[a=b], c=[]}", p.apply("?debug&&eq=a=b&c=").toString(), "flags");
checkEq(List.of(""), p.apply("?debug").get("debug"), "value of a flag");
checkEq(List.of("x"), p.apply("?%C3%BC=x").get("ü"), "encoded name");`, `import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

class Params {
    static Map<String, List<String>> parse(URI uri) {
        Map<String, List<String>> out = new LinkedHashMap<>();
        String raw = uri.getRawQuery();
        if (raw == null) return out;
        for (String pair : raw.split("&")) {
            if (pair.isEmpty()) continue;
            int i = pair.indexOf('=');
            String key = URLDecoder.decode(i < 0 ? pair : pair.substring(0, i), StandardCharsets.UTF_8);
            String value = i < 0 ? "" : URLDecoder.decode(pair.substring(i + 1), StandardCharsets.UTF_8);
            out.computeIfAbsent(key, k -> new ArrayList<>()).add(value);
        }
        return out;
    }
}`],
  ['c', 'Safe file lookup', 'Write `class SafeFiles` with `static java.util.Optional<java.nio.file.Path> find(java.nio.file.Path root, String requested)`. `requested` is the already decoded rest of a request path and may start with slashes, which are removed. Return the normalised path only if it lies below `root` and is a regular file. Invalid names (`InvalidPathException`) give an empty result.', `class SafeFiles {
    static java.util.Optional<java.nio.file.Path> find(java.nio.file.Path root, String requested) {
        return java.util.Optional.of(java.nio.file.Path.of(root + "/" + requested));
    }
}`, `var dir = java.nio.file.Files.createTempDirectory("sf");
var root = java.nio.file.Files.createDirectories(dir.resolve("pub/sub")).getParent();
var other = java.nio.file.Files.createDirectory(dir.resolve("pub-secret"));
var a = java.nio.file.Files.writeString(root.resolve("a.txt"), "a");
var b = java.nio.file.Files.writeString(root.resolve("sub/b.txt"), "b");
var s = java.nio.file.Files.writeString(dir.resolve("s.txt"), "s");
var t = java.nio.file.Files.writeString(other.resolve("t.txt"), "t");
try {
    checkEq(Optional.of(a), SafeFiles.find(root, "a.txt"), "file");
    checkEq(Optional.of(b), SafeFiles.find(root, "/sub/b.txt"), "leading slash");
    checkEq(Optional.of(a), SafeFiles.find(root, "sub/../a.txt"), "dots inside the root");
    for (String no : List.of("../s.txt", "sub/../../s.txt", "../pub-secret/t.txt", "sub", "", "none.txt", "a\\0b", "//../s.txt"))
        checkEq(Optional.empty(), SafeFiles.find(root, no), "refuse " + no);
} finally {
    for (var p : List.of(a, b, s, t, root.resolve("sub"), root, other, dir)) java.nio.file.Files.delete(p);
}`, `import java.nio.file.*;
import java.util.Optional;

class SafeFiles {
    static Optional<Path> find(Path root, String requested) {
        try {
            Path base = root.normalize();
            Path target = base.resolve(requested.replaceFirst("^[/\\\\\\\\]+", "")).normalize();
            return target.startsWith(base) && Files.isRegularFile(target) ? Optional.of(target) : Optional.empty();
        } catch (InvalidPathException e) {
            return Optional.empty();
        }
    }
}`],
  ['c', 'Counter endpoint', 'Write `class CounterServer implements AutoCloseable` with `com.sun.net.httpserver.HttpServer` on 127.0.0.1 and a free port (`int port()`). `POST /counter` increases a counter and answers 200 with the new value as text; `GET /counter` answers the current value; other methods 405. Requests must run concurrently (`GET /slow` sleeps 500 ms, then answers 200 without a body) and no increment may be lost. `close()` stops the server.', `class CounterServer implements AutoCloseable {
    private final com.sun.net.httpserver.HttpServer server;
    CounterServer() throws java.io.IOException {
        server = com.sun.net.httpserver.HttpServer.create(new java.net.InetSocketAddress("127.0.0.1", 0), 0);
        server.start();
    }
    int port() { return server.getAddress().getPort(); }
    @Override public void close() { server.stop(0); }
}`, `try (var srv = new CounterServer(); var c = java.net.http.HttpClient.newHttpClient()) {
    java.util.function.BiFunction<String, String, java.net.http.HttpRequest> req = (m, p) -> java.net.http.HttpRequest
        .newBuilder(java.net.URI.create("http://127.0.0.1:" + srv.port() + p)).method(m, java.net.http.HttpRequest.BodyPublishers.noBody()).build();
    var str = java.net.http.HttpResponse.BodyHandlers.ofString();
    checkEq("0", c.send(req.apply("GET", "/counter"), str).body(), "start");
    var slow = c.sendAsync(req.apply("GET", "/slow"), str);
    var all = new ArrayList<java.util.concurrent.CompletableFuture<?>>();
    for (int i = 0; i < 50; i++) all.add(c.sendAsync(req.apply("POST", "/counter"), str));
    for (var f : all) f.join();
    checkEq("50", c.send(req.apply("GET", "/counter"), str).body(), "no lost update");
    check(!slow.isDone(), "requests run concurrently");
    checkEq(200, slow.join().statusCode(), "slow");
    checkEq(405, c.send(req.apply("DELETE", "/counter"), str).statusCode(), "method");
}`, `import com.sun.net.httpserver.*;
import java.io.IOException;
import java.net.InetSocketAddress;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicLong;

class CounterServer implements AutoCloseable {
    private final HttpServer server;
    private final ExecutorService exec = Executors.newVirtualThreadPerTaskExecutor();
    private final AtomicLong counter = new AtomicLong();

    CounterServer() throws IOException {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 200);
        server.setExecutor(exec);
        server.createContext("/counter", x -> {
            switch (x.getRequestMethod()) {
                case "POST" -> answer(x, counter.incrementAndGet());
                case "GET" -> answer(x, counter.get());
                default -> { x.sendResponseHeaders(405, -1); x.close(); }
            }
        });
        server.createContext("/slow", x -> {
            try { Thread.sleep(500); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
            x.sendResponseHeaders(200, -1);
            x.close();
        });
        server.start();
    }

    private static void answer(HttpExchange x, long value) throws IOException {
        byte[] b = Long.toString(value).getBytes();
        x.sendResponseHeaders(200, b.length);
        x.getResponseBody().write(b);
        x.close();
    }

    int port() { return server.getAddress().getPort(); }
    @Override public void close() { server.stop(0); exec.close(); }
}`, { local: 'it opens real network connections' }],
],
};
