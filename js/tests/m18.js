export default {
'io-streams': [
  ['m', 'Which four abstract classes are the roots of `java.io`?', ['File, Path, Files, Channel', 'Scanner, PrintStream, Reader, Writer', 'InputStream, OutputStream, Reader, Writer', 'FileInputStream, FileOutputStream, FileReader, FileWriter'], 2, 'Two roots for bytes and two for characters; all other classes extend or wrap them.'],
  ['m', 'What does `InputStream.read()` return at the end of the stream?', ['0', '-1', 'null', 'It throws EOFException'], 1, 'The int return type leaves room for -1 beside the values 0–255.'],
  ['m', 'What does `in.read(buf)` promise about the number of bytes?', ['It always fills buf', 'It fills buf unless the file ends', 'It returns how many bytes it stored, possibly fewer than buf.length', 'It returns the bytes still left in the stream'], 2, 'Short reads are normal, above all on sockets; use the returned count.'],
  ['m', 'Which class bridges bytes to characters?', ['BufferedInputStream', 'DataInputStream', 'StringReader', 'InputStreamReader'], 3, 'It decodes an InputStream with a charset and is itself a Reader.'],
  ['m', 'Why must a PNG image not be copied through a `Reader` and a `Writer`?', ['Byte sequences that are not valid text are replaced while decoding, so data is lost', 'Readers are limited to 64 KB', 'Readers cannot open binary files', 'It works but is slower'], 0, 'Decoding invalid sequences yields U+FFFD, and the original bytes cannot be restored.'],
  ['m', 'Which design pattern does `new BufferedInputStream(in)` illustrate?', ['Factory method', 'Decorator', 'Observer', 'Proxy for remote objects'], 1, 'It has the same type as the object it wraps and adds behaviour.'],
  ['m', 'What is the default buffer size of `BufferedInputStream`?', ['512 bytes', '1 MB', '8192 bytes', '64 KB'], 2, 'The constructor with a size argument lets you change it.'],
  ['m', 'When does wrapping a `FileInputStream` in a `BufferedInputStream` help most?', ['When you read 64 KB arrays', 'When you call transferTo', 'When the file is on an SSD', 'When you read one byte or a few bytes at a time'], 3, 'It replaces many small system calls by a few large ones.'],
  ['m', 'What does `flush()` on a `BufferedOutputStream` over a file guarantee?', ['The bytes have been handed to the operating system', 'The bytes are on the disk', 'The stream is closed', 'The file can be read only after a restart'], 0, 'The OS still holds them in its page cache; FileChannel.force makes them durable.'],
  ['m', 'You close only the outermost stream of a chain. What happens to the inner ones?', ['They stay open', 'They are closed too', 'They are closed by the garbage collector', 'An exception is thrown'], 1, 'close() of a decorator flushes it and closes the stream it wraps.'],
  ['m', 'What is the risk in `try (var in = new GZIPInputStream(new FileInputStream(f)))`?', ['gzip files cannot be streamed', 'The file is closed twice', 'If the GZIPInputStream constructor throws, the FileInputStream is never closed', 'The charset is missing'], 2, 'The inner stream is not a resource of its own; declare it separately.'],
  ['m', 'What does `BufferedReader.readLine()` return?', ['The line with its terminator', 'An empty string at the end of the stream', 'A char array', 'The line without its terminator, or null at the end'], 3, 'It accepts \\n, \\r and \\r\\n as terminators.'],
  ['m', 'How does `DataInputStream.readInt()` signal that the data has ended?', ['It throws EOFException', 'It returns -1', 'It returns 0', 'It returns null'], 0, 'Every int value is valid data, so an exception is the only signal.'],
  ['m', 'In which byte order does `DataOutputStream.writeInt` write?', ['The order of the CPU', 'Big-endian on every platform', 'Little-endian on every platform', 'The order is not specified'], 1, 'The most significant byte comes first, so files are portable.'],
  ['m', 'Why is `PrintWriter` a poor choice for an important export file?', ['It cannot write UTF-8', 'It has no println', 'It hides IOExceptions; you would have to call checkError()', 'It is deprecated'], 2, 'A full disk is not reported unless you ask for it.'],
  ['m', 'Which method copies a stream in one line since Java 9?', ['in.copyTo(out)', 'out.writeAll(in)', 'in.pipe(out)', 'in.transferTo(out)'], 3, 'It uses a small internal buffer, so memory stays constant.'],
  ['m', 'What is the safest way to accept at most MAX bytes from an untrusted stream?', ['Read readNBytes(MAX + 1) and reject it if more than MAX bytes arrive', 'Call readAllBytes and check the length', 'Trust the Content-Length header', 'Call available()'], 0, 'This bounds the memory before the check; available() is only an estimate.'],
  ['m', 'What does `InputStream.available()` tell you?', ['The size of the file', 'An estimate of the bytes readable without blocking', 'Whether the stream is open', 'The number of bytes read so far'], 1, 'It may be 0 although more data will arrive, so it must not be used to size a buffer for all data.'],
  ['m', 'Which charset does `new FileReader("a.txt")` use on Java 21?', ['ISO-8859-1', 'UTF-16', 'UTF-8, unless file.encoding says otherwise', 'ASCII'], 2, 'JEP 400 (Java 18) made UTF-8 the default; before that it was the platform charset.'],
  ['m', 'How does blocking stream I/O on sockets behave with virtual threads?', ['It is forbidden', 'It pins the carrier for the whole read', 'It becomes non-blocking and returns 0', 'The virtual thread is unmounted while waiting, so blocking code scales'], 3, 'This is why simple stream code is attractive again for servers.'],
  ['o', `byte b = (byte) 200;
System.out.println(b + " " + (b & 0xFF));`, ['200 200', '-56 -56', '-56 200', '200 -56'], 2, 'byte is signed; masking with 0xFF gives the unsigned value that read() would return.'],
  ['o', `var in = new java.io.ByteArrayInputStream(new byte[] {-1, 5});
System.out.println(in.read() + " " + in.read() + " " + in.read());`, ['255 5 -1', '-1 5 -1', '-1 5 0', '255 5 0'], 0, 'The byte -1 is returned as 255; only the real end gives -1.'],
  ['o', `byte[] utf8 = "né€".getBytes(java.nio.charset.StandardCharsets.UTF_8);
System.out.println(utf8.length);`, ['3', '4', '5', '6'], 3, 'n takes 1 byte, é takes 2 and € takes 3.'],
  ['o', `var sink = new java.io.ByteArrayOutputStream();
var out = new java.io.BufferedOutputStream(sink);
out.write(new byte[10]);
System.out.print(sink.size() + " ");
out.flush();
System.out.println(sink.size());`, ['10 10', '0 10', '0 0', '10 20'], 1, 'Ten bytes stay in the 8 KB buffer until flush.'],
  ['o', `var in = new java.io.ByteArrayInputStream("abcdefg".getBytes());
byte[] buf = new byte[4];
StringBuilder sb = new StringBuilder();
while (in.read(buf) != -1) sb.append(new String(buf)).append('|');
System.out.println(sb);`, ['abcd|efg|', 'abcd|efgd|', 'abcd|', 'abcdefg|'], 1, 'The second read stores only 3 bytes; the old d is still in buf[3] because the count was ignored.'],
  ['o', `var br = new java.io.BufferedReader(new java.io.StringReader("a\\n\\nb"));
int n = 0;
while (br.readLine() != null) n++;
System.out.println(n + " " + br.readLine());`, ['2 null', '3 b', '3 null', '2 b'], 2, 'The empty line is a line (an empty string); at the end readLine keeps returning null.'],
  ['o', `var sink = new java.io.ByteArrayOutputStream();
var out = new java.io.DataOutputStream(sink);
out.writeInt(1);
out.writeByte(2);
out.writeUTF("abc");
System.out.println(sink.size());`, ['10', '8', '5', '9'], 0, '4 bytes for the int, 1 for the byte, and 2 + 3 for the UTF string with its length prefix.'],
  ['o', `import java.io.*;

public class Main {
    static class Loud extends FilterInputStream {
        Loud(InputStream in) { super(in); }
        @Override public void close() throws IOException { System.out.print("inner "); super.close(); }
    }
    public static void main(String[] args) throws IOException {
        try (BufferedInputStream in = new BufferedInputStream(new Loud(new ByteArrayInputStream(new byte[1])))) {
            System.out.print("body ");
        }
        System.out.println("done");
    }
}`, ['body done', 'inner body done', 'body done inner', 'body inner done'], 3, 'Closing the outer decorator closes the wrapped stream.'],
  ['o', `var in = new java.io.ByteArrayInputStream(new byte[] {1, 2, 3, 4, 5});
in.skip(1);
in.mark(0);
in.read();
in.reset();
System.out.println(in.read() + " " + in.available());`, ['1 4', '2 3', '3 2', '2 4'], 1, 'mark remembers position 1; reset returns there, 2 is read again and three bytes remain.'],
  ['o', `var w = new java.io.PrintWriter(new java.io.Writer() {
    @Override public void write(char[] c, int off, int len) throws java.io.IOException { throw new java.io.IOException("disk full"); }
    @Override public void flush() {}
    @Override public void close() {}
});
w.print("data");
System.out.println("written " + w.checkError());`, ['An IOException is thrown', 'written false', 'It does not compile', 'written true'], 3, 'PrintWriter swallows the exception and only sets an error flag.'],
  ['o', `var in = new java.io.SequenceInputStream(
    new java.io.ByteArrayInputStream("ab".getBytes()), new java.io.ByteArrayInputStream("cd".getBytes()));
System.out.println(new String(in.readNBytes(3)) + " " + new String(in.readAllBytes()));`, ['abc d', 'ab cd', 'abc cd', 'abcd '], 0, 'The two sources behave as one stream; readNBytes takes exactly three bytes if available.'],
  ['o', `var in = new java.io.PushbackInputStream(new java.io.ByteArrayInputStream("xy".getBytes()));
int first = in.read();
in.unread(first);
System.out.println((char) in.read() + "" + (char) in.read() + in.read());`, ['xy-1', 'yx-1', 'xxy', 'xy0'], 0, 'unread puts the byte back, so x is read twice in total and then y and the end follow.'],
  ['t', 'Explain the difference between byte streams and character streams, and how to convert between them.', 'InputStream and OutputStream move raw bytes: images, archives, network data. Reader and Writer move UTF-16 chars, that is, text. Between the two there is always a charset that says how characters are encoded as bytes.\nInputStreamReader wraps an InputStream and decodes; OutputStreamWriter encodes. I always pass the charset, normally StandardCharsets.UTF_8, because before Java 18 the default depended on the platform. Binary data must never pass through a Reader: invalid sequences are replaced and the original bytes are lost.'],
  ['t', 'Why does `read()` return an `int` and not a `byte`?', 'All 256 values of a byte are possible data, so a byte result would leave no value to signal the end of the stream. The int carries 0 to 255 for data and -1 for the end.\nThe practical consequence is to compare with -1 before casting to byte. If you cast first, the data byte 0xFF becomes -1 and the loop stops too early; Java’s byte is also signed, so values from 128 upwards turn negative.'],
  ['t', 'Why is buffered I/O faster? When does it not help?', 'Each unbuffered read or write on a file or socket is a system call with a switch into the kernel. With one byte per call, that overhead dominates everything. A buffer transfers blocks of 8 KB and serves small requests from memory, so 20,000 calls become about three.\nIt does not help if you already transfer large arrays, if the source is in memory, or if you use transferTo. It also introduces a duty: buffered output must be flushed or closed, otherwise the last part is lost.'],
  ['t', 'What is the difference between `flush()`, `close()` and `FileChannel.force()`?', 'flush() empties the Java-side buffer into the operating system; the stream stays open. close() flushes and then releases the file descriptor. After either of them the data survives a crash of the program, because the OS page cache holds it.\nforce() (fsync) asks the OS to write the cached pages to the device, so the data survives a power failure. It is slow, so it belongs at commit points: databases, write-ahead logs, message brokers.'],
  ['t', 'Describe how the decorator pattern is used in `java.io` and write your own decorator.', 'Each decorator is an InputStream and holds another InputStream. It adds one ability, such as buffering, decompression or typed reads, and delegates the rest. Any order and combination is possible without a class for every combination.\nFor your own, extend FilterInputStream and override both read() and read(byte[], int, int), because callers use either; for example to count bytes, limit the size, or report progress. Then wrap: new ProgressStream(new BufferedInputStream(file)). InputStreamReader, in contrast, is an adapter, since it changes the interface from bytes to chars.'],
  ['t', 'A report file is sometimes cut off at the end and no exception is logged. What do you check?', 'A buffer that was not flushed: the writer is not closed on every path, for instance because an exception skips close(). I would move it into try-with-resources.\nNext, whether PrintWriter is used, since it swallows IOExceptions such as a full disk; BufferedWriter reports them. Then whether somebody reads the file while it is being written, which is solved by writing to a temporary name and renaming after close. Finally, whether an exception is caught and ignored further up.'],
  ['t', 'How would you copy a 10 GB stream, and how much memory does it need?', 'in.transferTo(out) inside try-with-resources, or the classic loop: read into an 8–64 KB array, write exactly n bytes, repeat until -1. Memory is the size of that array, whatever the size of the data.\nFor file to file I would call Files.copy, which can use kernel copy facilities. What I would not do is readAllBytes: an array cannot hold more than about 2 GB, and it would load everything on the heap.'],
  ['t', 'How do you limit the size of an upload that arrives as an `InputStream`?', 'Do not trust Content-Length, which may be missing or false. For small payloads call readNBytes(max + 1) and reject if the array is longer than max. For large ones, copy to a temp file in a loop, count the bytes, and abort as soon as the limit is exceeded, deleting the partial file.\nThe check must happen while reading. Checking after readAllBytes is too late, because the memory has already been used. I would also set limits in the web server and a read timeout against very slow senders.'],
  ['t', 'What is the difference between `Scanner` and `BufferedReader` for reading input?', 'BufferedReader reads lines or characters with an 8 KB buffer and does no interpretation; you parse yourself. Scanner splits input into tokens using regular expressions and offers nextInt, nextLine and so on.\nScanner is convenient for small interactive input but much slower on big files, and it swallows IOExceptions (ioException() returns the last one). It also has the known trap of nextInt followed by nextLine, which returns the rest of the current line. For large input I use BufferedReader.'],
  ['t', 'Does it make sense to use blocking streams in a server with many connections today?', 'With platform threads each connection occupies a thread of about 1 MB stack, so thousands of idle connections are expensive. That led to selectors, Netty and reactive code.\nWith virtual threads (Java 21) a blocking socket read unmounts the virtual thread and frees the carrier, so one virtual thread per connection with ordinary stream code scales well and stays readable. Two limits remain: file I/O usually still blocks the carrier, and buffers per connection still use memory.'],
  ['c', 'Copy loop', 'Write `class Copy` with `static long copy(java.io.InputStream in, java.io.OutputStream out) throws java.io.IOException` that copies everything with a 16-byte array and returns the number of bytes copied. Handle short reads correctly and do not use `transferTo` or `readAllBytes`.', `class Copy {
    static long copy(java.io.InputStream in, java.io.OutputStream out) throws java.io.IOException {
        byte[] buf = new byte[16];
        long total = 0;
        while (in.read(buf) != -1) {
            out.write(buf);
            total += buf.length;
        }
        return total;
    }
}`, `byte[] data = new byte[100];
for (int i = 0; i < data.length; i++) data[i] = (byte) (i * 7);
var out = new java.io.ByteArrayOutputStream();
checkEq(100L, Copy.copy(new java.io.ByteArrayInputStream(data), out), "count");
check(java.util.Arrays.equals(data, out.toByteArray()), "same bytes");
var empty = new java.io.ByteArrayOutputStream();
checkEq(0L, Copy.copy(new java.io.ByteArrayInputStream(new byte[0]), empty), "empty");
var slow = new java.io.ByteArrayOutputStream();
Copy.copy(new java.io.ByteArrayInputStream(data) {
    @Override public synchronized int read(byte[] b, int off, int len) { return super.read(b, off, Math.min(len, 3)); }
    @Override public int read(byte[] b) { return read(b, 0, b.length); }
}, slow);
check(java.util.Arrays.equals(data, slow.toByteArray()), "short reads");`, `import java.io.*;

class Copy {
    static long copy(InputStream in, OutputStream out) throws IOException {
        byte[] buf = new byte[16];
        long total = 0;
        for (int n; (n = in.read(buf)) != -1; ) {
            out.write(buf, 0, n);
            total += n;
        }
        return total;
    }
}`],
  ['c', 'Limited stream', 'Write `class Limited extends java.io.FilterInputStream` with a constructor `Limited(java.io.InputStream in, long max)`. It passes data through but throws `java.io.IOException` with the message `limit exceeded` as soon as more than `max` bytes have been read. Both `read()` and `read(byte[], int, int)` must count.', `class Limited extends java.io.FilterInputStream {
    Limited(java.io.InputStream in, long max) {
        super(in);
    }
}`, `checkEq(5, new Limited(new java.io.ByteArrayInputStream(new byte[5]), 5).readAllBytes().length, "exactly max");
String msg = "none";
try { new Limited(new java.io.ByteArrayInputStream(new byte[6]), 5).readAllBytes(); } catch (java.io.IOException e) { msg = e.getMessage(); }
checkEq("limit exceeded", msg, "bulk read");
msg = "none";
var in = new Limited(new java.io.ByteArrayInputStream(new byte[3]), 2);
in.read(); in.read();
try { in.read(); } catch (java.io.IOException e) { msg = e.getMessage(); }
checkEq("limit exceeded", msg, "single read");
checkEq(-1, new Limited(new java.io.ByteArrayInputStream(new byte[0]), 0).read(), "end of stream is not data");`, `import java.io.*;

class Limited extends FilterInputStream {
    private long left;

    Limited(InputStream in, long max) {
        super(in);
        left = max;
    }

    private void count(long n) throws IOException {
        if (n > 0 && (left -= n) < 0) throw new IOException("limit exceeded");
    }

    @Override public int read() throws IOException {
        int b = super.read();
        if (b != -1) count(1);
        return b;
    }

    @Override public int read(byte[] b, int off, int len) throws IOException {
        int n = super.read(b, off, len);
        count(n);
        return n;
    }
}`],
  ['c', 'Binary round trip', 'Write `class Codec` with `static byte[] encode(java.util.Map<String, Integer> m)` and `static java.util.Map<String, Integer> decode(byte[] data)`. Use `DataOutputStream`: first the number of entries as an int, then for each entry `writeUTF(key)` and `writeInt(value)`. `decode` must keep the order. Wrap an `IOException` in `java.io.UncheckedIOException`.', `class Codec {
    static byte[] encode(java.util.Map<String, Integer> m) {
        return new byte[0];
    }
    static java.util.Map<String, Integer> decode(byte[] data) {
        return new java.util.HashMap<>();
    }
}`, `var m = new LinkedHashMap<String, Integer>();
m.put("zeta", 1); m.put("ä", -7); m.put("b", 258);
byte[] data = Codec.encode(m);
checkEq(4 + (2 + 4 + 4) + (2 + 2 + 4) + (2 + 1 + 4), data.length, "size");
checkEq(m, Codec.decode(data), "round trip");
checkEq(List.of("zeta", "ä", "b"), new ArrayList<>(Codec.decode(data).keySet()), "order");
checkEq(4, Codec.encode(Map.of()).length, "empty map");
boolean threw = false;
try { Codec.decode(new byte[] {0, 0, 0, 1}); } catch (java.io.UncheckedIOException e) { threw = true; }
check(threw, "truncated data");`, `import java.io.*;
import java.util.*;

class Codec {
    static byte[] encode(Map<String, Integer> m) {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        try (DataOutputStream out = new DataOutputStream(bytes)) {
            out.writeInt(m.size());
            for (Map.Entry<String, Integer> e : m.entrySet()) {
                out.writeUTF(e.getKey());
                out.writeInt(e.getValue());
            }
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
        return bytes.toByteArray();
    }

    static Map<String, Integer> decode(byte[] data) {
        try (DataInputStream in = new DataInputStream(new ByteArrayInputStream(data))) {
            Map<String, Integer> m = new LinkedHashMap<>();
            int n = in.readInt();
            for (int i = 0; i < n; i++) m.put(in.readUTF(), in.readInt());
            return m;
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}`],
],
'files-paths': [
  ['m', 'What does creating `Path.of("a/b.txt")` do on the disk?', ['Creates the file', 'Nothing; a Path is only a name', 'Checks that the file exists', 'Opens the file'], 1, 'Only methods of Files (and toRealPath) touch the file system.'],
  ['m', 'What is the main weakness of `File.delete()` compared with `Files.delete(path)`?', ['It is slower', 'It deletes directories recursively', 'It returns false without saying why it failed', 'It works only on Windows'], 2, 'Files.delete throws a specific exception such as NoSuchFileException.'],
  ['m', 'What does `Path.of("/srv/data").resolve("/etc/hosts")` return?', ['/srv/data/etc/hosts', 'It throws an exception', '/srv/etc/hosts', '/etc/hosts'], 3, 'An absolute argument replaces the base, which matters for security checks.'],
  ['m', 'What does `normalize()` do about symbolic links?', ['Nothing; it removes . and .. purely as text', 'It follows them', 'It rejects them', 'It replaces them with copies'], 0, 'toRealPath() is the method that resolves links using the disk.'],
  ['m', 'Which charset do `Files.readString` and `Files.newBufferedReader` use by default?', ['The platform charset', 'UTF-8 in every version', 'ISO-8859-1', 'UTF-8 only since Java 18'], 1, 'The Files text methods were specified with UTF-8 from the start.'],
  ['m', 'What happens by default when `Files.writeString(p, s)` meets an existing file?', ['It throws FileAlreadyExistsException', 'It appends', 'It truncates the file and writes the new content', 'It writes a backup first'], 2, 'The default options are CREATE, TRUNCATE_EXISTING and WRITE.'],
  ['m', 'Which option makes creation fail if the file already exists, as one atomic step?', ['CREATE', 'TRUNCATE_EXISTING', 'WRITE', 'CREATE_NEW'], 3, 'Check and creation happen in one file system operation.'],
  ['m', 'What does `Files.copy(dir, target)` do for a directory with files in it?', ['Creates an empty target directory', 'Copies the whole tree', 'Throws an exception', 'Creates a symbolic link'], 0, 'copy is not recursive; walk the tree yourself.'],
  ['m', 'Why should the temp file for an atomic replace be in the same directory as the target?', ['Permissions are simpler', 'ATOMIC_MOVE needs both names on one file system', 'Temp files cannot be moved', 'The name must be similar'], 1, 'Across file systems a move is copy plus delete, and ATOMIC_MOVE throws.'],
  ['m', 'Which method loads all lines into memory?', ['Files.lines', 'BufferedReader.lines', 'Files.readAllLines', 'Files.newBufferedReader'], 2, 'It returns a List with every line; lines() is lazy.'],
  ['m', 'Why must the stream from `Files.walk` be closed?', ['To get the results', 'To sort the paths', 'To release the heap', 'It keeps directory handles open'], 3, 'Unclosed ones lead to “Too many open files”.'],
  ['m', 'How are I/O errors reported during the lazy traversal of `Files.walk`?', ['As UncheckedIOException from the terminal operation', 'As IOException', 'They are ignored', 'As null elements'], 0, 'Stream operations cannot declare checked exceptions.'],
  ['m', 'Which tool lets you skip an unreadable directory and carry on?', ['Files.list', 'Files.walkFileTree with visitFileFailed', 'Files.walk with a filter', 'Files.find'], 1, 'The visitor decides for each failure whether to continue.'],
  ['m', 'In which order does `Files.walk` deliver a directory and its content?', ['Content first', 'Unspecified, possibly mixed', 'The directory before its content', 'Alphabetically, files first'], 2, 'It is depth-first with the parent first, so deletion needs the reverse order.'],
  ['m', 'What is the benefit of `Files.readAttributes(p, BasicFileAttributes.class)`?', ['It locks the file', 'It reads the content too', 'It works without permissions', 'Size, times and type come from a single call'], 3, 'Separate calls such as size and isDirectory each go to the file system.'],
  ['m', 'What is wrong with `if (Files.exists(p)) return Files.readString(p);`?', ['The file may disappear between the two calls', 'exists is deprecated', 'readString needs a charset', 'Nothing'], 0, 'This is a time-of-check to time-of-use race; catch NoSuchFileException instead.'],
  ['m', 'Which check correctly stops path traversal? (base is absolute and normalised)', ['name.contains("..")', 'base.resolve(name).normalize().startsWith(base)', 'base.resolve(name).toString().startsWith(base.toString())', 'Files.exists(base.resolve(name))'], 1, 'Path.startsWith compares whole elements after the .. parts are resolved.'],
  ['m', 'What does `Files.mismatch(a, b)` return for identical files?', ['0', 'true', '-1', 'The file size'], 2, 'Otherwise it returns the position of the first different byte (Java 12).'],
  ['m', 'Which exception does `Files.delete` throw for a directory that still has files?', ['AccessDeniedException', 'NotDirectoryException', 'FileSystemLoopException', 'DirectoryNotEmptyException'], 3, 'Delete the children first.'],
  ['m', 'What can `FileSystems.newFileSystem(Path.of("a.zip"))` do for you?', ['Read and write entries of the zip with the Files API', 'Format a disk', 'Mount the zip for other programs', 'Encrypt the archive'], 0, 'The zip provider presents the archive as a file system; close it when finished.'],
  ['o', `var p = java.nio.file.Path.of("a", "b", "..", "c.txt");
System.out.println(p.getNameCount() + " " + p.normalize().getNameCount());`, ['3 2', '4 2', '4 4', '2 2'], 1, 'The .. is an element until normalize removes it together with b.'],
  ['o', `var base = java.nio.file.Path.of("app");
System.out.println(base.resolve("x/y").startsWith("app/x") + " " + base.resolve("x/y").startsWith("app/x/y/z"));`, ['true true', 'false false', 'true false', 'false true'], 2, 'startsWith compares leading elements; the second argument is longer than the path.'],
  ['o', `var a = java.nio.file.Path.of("data", "app");
var b = java.nio.file.Path.of("data", "app-secret");
System.out.println(b.startsWith(a) + " " + b.toString().startsWith(a.toString()));`, ['false true', 'true true', 'false false', 'true false'], 0, 'Path compares whole elements; the string comparison is fooled by the common prefix.'],
  ['o', `var from = java.nio.file.Path.of("a/b");
var to = java.nio.file.Path.of("a/c/d");
System.out.println(from.relativize(to).toString().replace('\\\\', '/'));`, ['c/d', '/a/c/d', 'b/../c/d', '../c/d'], 3, 'Up one level from b, then down into c/d.'],
  ['o', `var p = java.nio.file.Path.of("reports/jan.csv");
System.out.println(p.resolveSibling("feb.csv").getFileName() + " " + p.getParent().getParent());`, ['jan.csv reports', 'feb.csv null', 'feb.csv /', 'It throws NullPointerException'], 1, 'The parent of the single-element path “reports” is null.'],
  ['o', `var p = java.nio.file.Files.createTempFile("t", ".txt");
java.nio.file.Files.writeString(p, "one\\ntwo\\n");
java.nio.file.Files.writeString(p, "3");
System.out.println(java.nio.file.Files.readAllLines(p));
java.nio.file.Files.delete(p);`, ['[one, two, 3]', '[3]', '[3ne, two]', '[one, two]'], 1, 'The second write truncates the file first.'],
  ['o', `var p = java.nio.file.Files.createTempFile("t", ".txt");
try {
    java.nio.file.Files.writeString(p, "x", java.nio.file.StandardOpenOption.CREATE_NEW);
    System.out.println("written");
} catch (java.nio.file.FileAlreadyExistsException e) {
    System.out.println("exists " + java.nio.file.Files.size(p));
} finally {
    java.nio.file.Files.delete(p);
}`, ['written', 'exists 1', 'NoSuchFileException', 'exists 0'], 3, 'createTempFile has already created an empty file, so CREATE_NEW fails.'],
  ['o', `var dir = java.nio.file.Files.createTempDirectory("d");
System.out.print(java.nio.file.Files.deleteIfExists(dir) + " ");
System.out.print(java.nio.file.Files.deleteIfExists(dir) + " ");
try {
    java.nio.file.Files.delete(dir);
} catch (java.nio.file.NoSuchFileException e) {
    System.out.println("NoSuchFile");
}`, ['true false NoSuchFile', 'true true NoSuchFile', 'true false false', 'false false NoSuchFile'], 0, 'deleteIfExists reports whether it deleted something; delete insists that the file exists.'],
  ['o', `var dir = java.nio.file.Files.createTempDirectory("d");
var sub = java.nio.file.Files.createDirectories(dir.resolve("a/b"));
java.nio.file.Files.createDirectories(sub);
try (var s = java.nio.file.Files.walk(dir)) {
    System.out.println(s.count());
}
java.nio.file.Files.delete(sub);
java.nio.file.Files.delete(dir.resolve("a"));
java.nio.file.Files.delete(dir);`, ['2', 'FileAlreadyExistsException', '3', '4'], 2, 'walk includes the start directory itself; createDirectories accepts existing directories.'],
  ['o', `var p = java.nio.file.Files.createTempFile("t", ".txt");
java.nio.file.Files.write(p, List.of("b", "a", "", "c"));
try (Stream<String> lines = java.nio.file.Files.lines(p)) {
    System.out.println(lines.filter(Predicate.not(String::isEmpty)).sorted().toList());
}
java.nio.file.Files.delete(p);`, ['[a, b, c]', '[b, a, c]', '[, a, b, c]', '[b, a, , c]'], 0, 'The empty line is filtered out, and the others are sorted.'],
  ['o', `var a = java.nio.file.Files.createTempFile("a", "");
var b = java.nio.file.Files.createTempFile("b", "");
java.nio.file.Files.writeString(a, "hello");
java.nio.file.Files.writeString(b, "help");
System.out.println(java.nio.file.Files.mismatch(a, b) + " " + java.nio.file.Files.mismatch(a, a));
java.nio.file.Files.delete(a);
java.nio.file.Files.delete(b);`, ['4 0', '4 -1', '3 -1', '3 0'], 2, 'hel is common, so the first difference is at index 3; equal files give -1.'],
  ['o', `var p = java.nio.file.Path.of("x.txt");
var q = p.resolve("y");
System.out.println(p + " " + p.equals(java.nio.file.Path.of("x.txt")) + " " + q.getNameCount());`, ['x.txt/y true 2', 'x.txt false 2', 'x.txt false 1', 'x.txt true 2'], 3, 'Path is immutable and compares by value; resolve returned a new path with two elements.'],
  ['t', 'What are the advantages of `Path`/`Files` over `java.io.File`?', 'File mixes the name with operations and reports errors as false. Path is an immutable name with clean path arithmetic, and Files performs operations and throws specific exceptions: NoSuchFileException, AccessDeniedException, DirectoryNotEmptyException.\nNIO.2 also adds symbolic link support, reading attributes in one call, POSIX permissions, copying, atomic moves, lazy directory streams, WatchService and pluggable file systems such as zip or in-memory. For old APIs there are file.toPath() and path.toFile().'],
  ['t', 'How do you update a configuration file so that readers never see a broken version?', 'Create a temp file in the same directory, write the complete new content and close it. If durability matters, call force on its channel. Then Files.move(tmp, target, ATOMIC_MOVE).\nWithin one file system the rename is atomic, so a reader gets the whole old or the whole new file. Writing the target directly would truncate it first, and a crash in between leaves it empty. The temp file must not be in /tmp, which may be another file system, and it must be deleted if something fails.'],
  ['t', 'How do you process a file that is larger than the heap?', 'Stream it: try (Stream<String> lines = Files.lines(path)) or a BufferedReader loop, with filter, map and an aggregating operation such as count or sum. Only a small buffer is in memory.\nThe mistake is to collect everything again with toList, sorted or a grouping with too many keys. If sorting is required, use an external merge sort or load the data into a database. And the stream must be closed, because it holds the file open.'],
  ['t', 'Explain path traversal and how to prevent it in Java.', 'An attacker supplies a file name such as ../../etc/passwd, or an absolute path, and the application resolves it against its base folder and leaves that folder.\nPrevention: take an absolute, normalised base, compute p = base.resolve(name).normalize(), and reject it unless p.startsWith(base), comparing Path objects, not strings. If the folder may contain symbolic links, compare toRealPath(). Better: do not use user input as a name at all; store files under generated IDs and keep the original name in the database. Running the process with minimal permissions limits the damage.'],
  ['t', 'Why is checking `Files.exists` before an operation considered a bad habit?', 'The answer can be wrong as soon as it returns: another process may create or delete the file before the next line. Besides rare failures this can be a security hole if an attacker swaps in a symbolic link.\nInstead, perform the operation and handle its specific exception, or use atomic variants: CREATE_NEW, deleteIfExists, createDirectories. They are also faster, with one system call instead of two. exists is fine for information, such as a message to the user.'],
  ['t', 'How do you delete a directory tree in Java, and what can go wrong?', 'Files.delete works only on empty directories, so children must go first: collect Files.walk(root), sort in reverse order, and delete each path, or use walkFileTree with deletion in visitFile and postVisitDirectory.\nRisks: a wrong root path deletes the wrong data, so validate it. On Windows, open files cannot be deleted. Other processes may add files during the operation. walk does not follow symbolic links by default, which is important: following them would delete content outside the tree.'],
  ['t', 'Compare `Files.list`, `Files.walk`, `Files.find` and `Files.walkFileTree`.', 'list returns the direct children, walk the whole tree, depth-first. find is walk plus a predicate that receives the already-read attributes, so filtering by size or date needs no additional call. All three are lazy streams that must be closed, and an I/O error ends them with UncheckedIOException.\nwalkFileTree is callback-based: it can skip subtrees, continue after errors, and act after a directory has been processed. I use it for robust scans and for deleting; for simple searches the streams are shorter.'],
  ['t', 'Your service fails with “Too many open files” after some days. How do you investigate?', 'First list the open descriptors: lsof -p or /proc/pid/fd show whether they are files, directories or sockets. The same path many times points to the code.\nTypical causes in Java: Files.lines, list, walk or find without try-with-resources, streams not closed when an exception occurs, HTTP responses or connections that are not returned. I would fix the leak, add a metric for open descriptors, and raise ulimit only if the real load requires it, because a higher limit merely delays a leak.'],
  ['t', 'How would you make file-handling code testable?', 'Let methods take a Path (a base directory) instead of a fixed string, so that tests can pass JUnit’s @TempDir. Separate logic from I/O: the parser takes a Reader or a Stream of lines and can be tested with strings alone.\nFor more control an in-memory file system such as Jimfs implements the same API, including Windows- or Unix-style paths. I would avoid mocking the static Files methods, because such tests check the calls instead of the behaviour.'],
  ['t', 'What is the difference between `toAbsolutePath`, `normalize` and `toRealPath`?', 'toAbsolutePath puts the working directory in front of a relative path; it does not need the file to exist. normalize removes . and .. as a text operation, which can be wrong if a removed element was a symbolic link.\ntoRealPath goes to the file system: it requires the file to exist, makes the path absolute, removes the redundant parts and follows links, so it throws IOException. For a security check with links, use toRealPath on both the base and the file.'],
  ['c', 'Safe resolve', 'Write `class Safe` with `static java.nio.file.Path resolve(java.nio.file.Path base, String name)` that returns the absolute, normalised path of `name` inside `base`. If the result lies outside `base`, or is `base` itself, throw `SecurityException`.', `class Safe {
    static java.nio.file.Path resolve(java.nio.file.Path base, String name) {
        return base.resolve(name);
    }
}`, `var base = java.nio.file.Path.of("srv", "app");
var root = base.toAbsolutePath().normalize();
checkEq(root.resolve("a.txt"), Safe.resolve(base, "a.txt"), "plain");
checkEq(root.resolve("b.txt"), Safe.resolve(base, "x/../b.txt"), "dots inside");
for (String bad : List.of("../secret", "x/../../secret", "../app-secret/x", ".", root.getParent().resolve("other").toString())) {
    boolean threw = false;
    try { Safe.resolve(base, bad); } catch (SecurityException e) { threw = true; }
    check(threw, "must reject: " + bad);
}`, `import java.nio.file.Path;

class Safe {
    static Path resolve(Path base, String name) {
        Path root = base.toAbsolutePath().normalize();
        Path p = root.resolve(name).normalize();
        if (!p.startsWith(root) || p.equals(root)) throw new SecurityException("outside base: " + name);
        return p;
    }
}`],
  ['c', 'Extension helper', 'Write `class Ext` with `static String of(java.nio.file.Path p)` returning the extension of the file name in lower case without the dot, or `""` if there is none. A name that starts with its only dot (`.gitignore`) has no extension, and neither has a name that ends with a dot. Dots in directory names do not count.', `class Ext {
    static String of(java.nio.file.Path p) {
        String s = p.toString();
        return s.substring(s.lastIndexOf('.') + 1);
    }
}`, `checkEq("csv", Ext.of(java.nio.file.Path.of("a", "Report.CSV")), "lower case");
checkEq("gz", Ext.of(java.nio.file.Path.of("x.tar.gz")), "last one");
checkEq("", Ext.of(java.nio.file.Path.of(".gitignore")), "dot file");
checkEq("", Ext.of(java.nio.file.Path.of("v1.2", "README")), "dot in directory");
checkEq("", Ext.of(java.nio.file.Path.of("name.")), "trailing dot");`, `import java.nio.file.Path;
import java.util.Locale;

class Ext {
    static String of(Path p) {
        String name = p.getFileName().toString();
        int dot = name.lastIndexOf('.');
        return dot <= 0 || dot == name.length() - 1 ? "" : name.substring(dot + 1).toLowerCase(Locale.ROOT);
    }
}`],
  ['c', 'Size by extension', 'Write `class Sizes` with `static java.util.SortedMap<String, Long> byExtension(java.nio.file.Path root) throws java.io.IOException`: walk the tree, and for every regular file add its size to the total of its extension (the text after the last dot of the file name, or `(none)`). Close the stream.', `class Sizes {
    static java.util.SortedMap<String, Long> byExtension(java.nio.file.Path root) throws java.io.IOException {
        return new java.util.TreeMap<>();
    }
}`, `var root = java.nio.file.Files.createTempDirectory("sizes");
var sub = java.nio.file.Files.createDirectories(root.resolve("deep/er"));
java.nio.file.Files.writeString(root.resolve("a.txt"), "12345");
java.nio.file.Files.writeString(sub.resolve("b.txt"), "123");
java.nio.file.Files.writeString(sub.resolve("c.csv"), "1");
java.nio.file.Files.writeString(sub.resolve("LICENSE"), "12");
var got = Sizes.byExtension(root);
checkEq(Map.of("txt", 8L, "csv", 1L, "(none)", 2L), got, "totals");
checkEq("(none)", got.firstKey(), "sorted");
try (var s = java.nio.file.Files.walk(root)) {
    for (var p : s.sorted(Comparator.reverseOrder()).toList()) java.nio.file.Files.delete(p);
}`, `import java.io.IOException;
import java.nio.file.*;
import java.util.*;
import java.util.stream.Stream;

class Sizes {
    static SortedMap<String, Long> byExtension(Path root) throws IOException {
        SortedMap<String, Long> totals = new TreeMap<>();
        try (Stream<Path> walk = Files.walk(root)) {
            for (Path p : (Iterable<Path>) walk.filter(Files::isRegularFile)::iterator) {
                String name = p.getFileName().toString();
                int dot = name.lastIndexOf('.');
                totals.merge(dot < 0 ? "(none)" : name.substring(dot + 1), Files.size(p), Long::sum);
            }
        }
        return totals;
    }
}`],
],
'nio-channels-buffers': [
  ['m', 'Which relation always holds for a buffer?', ['0 ≤ limit ≤ position ≤ capacity', '0 ≤ position ≤ limit ≤ capacity', '0 ≤ capacity ≤ limit ≤ position', 'position = limit while reading'], 1, 'The position may reach the limit, and the limit may reach the capacity.'],
  ['m', 'What does `flip()` do?', ['Reverses the bytes', 'Copies the unread bytes to the front', 'Sets limit to position and position to 0', 'Fills the buffer with zeros'], 2, 'It turns the region just written into the region to read.'],
  ['m', 'What does `clear()` do to the content?', ['Overwrites it with zeros', 'Releases the memory', 'Copies it to the front', 'Nothing; it only resets position and limit'], 3, 'The old bytes remain until they are overwritten.'],
  ['m', 'When do you need `compact()` instead of `clear()`?', ['When unread bytes must be kept for the next round', 'When the buffer is direct', 'When the buffer is empty', 'When reading from a file'], 0, 'A partly received message is moved to the front, and the next read appends to it.'],
  ['m', 'What does `channel.read(buf)` return when `buf` has no space left?', ['-1', '0', 'The capacity', 'It throws BufferOverflowException'], 1, 'A loop that forgets clear() therefore spins forever.'],
  ['m', 'Why is `while (buf.hasRemaining()) ch.write(buf);` the safe form?', ['It is faster', 'It flushes the page cache', 'A single write may transfer only part of the buffer', 'It avoids a flip'], 2, 'Partial writes are common on sockets, above all in non-blocking mode.'],
  ['m', 'What is special about `ch.read(buf, position)` on a `FileChannel`?', ['It locks the file', 'It reads backwards', 'It needs a direct buffer', 'It does not change the channel’s own position'], 3, 'Several threads can therefore read different parts of one channel.'],
  ['m', 'Where does the memory of `ByteBuffer.allocateDirect` live?', ['Outside the Java heap, in native memory', 'In the young generation', 'In Metaspace', 'On the thread stack'], 0, 'The kernel can use it directly because the GC does not move it.'],
  ['m', 'Which option limits direct buffer memory?', ['-Xmx only', '-XX:MaxDirectMemorySize', '-XX:MaxMetaspaceSize', '-Xss'], 1, 'If it is not set, the limit equals the maximum heap size.'],
  ['m', 'What extra step does the JDK take when you write a heap buffer to a channel?', ['It compresses the data', 'It locks the garbage collector for the whole write', 'It copies the data into a temporary direct buffer first', 'It writes byte by byte'], 2, 'The array could be moved by the GC, so the kernel gets a stable native copy.'],
  ['m', 'Which byte order does a new `ByteBuffer` use?', ['The order of the CPU', 'Little-endian', 'It is undefined', 'Big-endian'], 3, 'Change it with order(ByteOrder.LITTLE_ENDIAN).'],
  ['m', 'What order does `buf.slice()` have if `buf` was set to little-endian?', ['Big-endian; views start with the default again', 'Little-endian', 'The order of the CPU', 'It throws an exception'], 0, 'Call order(buf.order()) on the view.'],
  ['m', 'What happens when mapped memory is touched for the first time?', ['The whole file is read', 'A page fault makes the OS load that page', 'The JVM copies the file to the heap', 'An IOException is possible'], 1, 'Pages are loaded on demand into the page cache.'],
  ['m', 'When is a classic `MappedByteBuffer` unmapped?', ['When the channel is closed', 'When force() is called', 'When the garbage collector finds it unreachable', 'After the last read'], 2, 'Closing the channel does not unmap it; the arena variant (22) gives control.'],
  ['m', 'What is the largest region one `MappedByteBuffer` can cover?', ['The heap size', '4 KB', 'There is no limit', 'About 2 GB, because indexes are int'], 3, 'MemorySegment uses long offsets and has no such limit.'],
  ['m', 'Why is `FileChannel.transferTo` to a socket so efficient?', ['The kernel moves the data without copying it into the JVM', 'It compresses the data', 'It uses several threads', 'It keeps the file on the heap'], 0, 'This is called zero-copy and uses sendfile on Linux.'],
  ['m', 'What usually prevents zero-copy in a Kafka broker?', ['Large messages', 'TLS encryption of the connection', 'Many partitions', 'Compression by the producer'], 1, 'The bytes must be encrypted in the process; producer compression is harmless because the bytes are sent as stored.'],
  ['m', 'What does `force(true)` add compared with `force(false)`?', ['It closes the channel', 'It writes twice', 'File metadata is also written to the device', 'It clears the cache'], 2, 'Both flush the content; true includes metadata.'],
  ['m', 'On whose behalf is a `FileLock` held?', ['The thread', 'The user account', 'The channel object only', 'The entire JVM process'], 3, 'A second thread in the same JVM gets OverlappingFileLockException instead of waiting.'],
  ['m', 'For reading a text file line by line once, which is the sensible choice?', ['A BufferedReader or Files.lines', 'A memory-mapped file', 'A direct buffer with a selector', 'transferTo'], 0, 'Sequential text gains practically nothing from channels.'],
  ['o', `var b = java.nio.ByteBuffer.allocate(10);
b.put((byte) 1).put((byte) 2).put((byte) 3);
b.flip();
b.get();
System.out.println(b.position() + " " + b.limit() + " " + b.remaining());`, ['1 3 2', '1 10 9', '0 3 3', '4 10 6'], 0, 'flip sets the limit to 3 and the position to 0; one get moves the position to 1.'],
  ['o', `var b = java.nio.ByteBuffer.allocate(4);
b.put((byte) 7);
System.out.println(b.get() + " " + b.position());`, ['7 1', '7 2', '0 2', '0 1'], 2, 'Without flip the next byte is read, which is an untouched 0.'],
  ['o', `var b = java.nio.ByteBuffer.allocate(4);
b.put((byte) 7).put((byte) 8);
b.flip();
b.flip();
System.out.println(b.remaining() + " " + b.limit());`, ['2 2', '0 0', '4 4', '2 4'], 1, 'The second flip sets the limit to the position, which is 0.'],
  ['o', `var b = java.nio.ByteBuffer.wrap(new byte[] {1, 2, 3, 4});
b.get();
b.get();
b.compact();
System.out.println(b.position() + " " + b.limit() + " " + Arrays.toString(b.array()));`, ['0 4 [3, 4, 0, 0]', '2 4 [3, 4, 1, 2]', '2 2 [3, 4, 3, 4]', '2 4 [3, 4, 3, 4]'], 3, 'The bytes 3 and 4 are copied to the front; the old bytes behind them are not erased.'],
  ['o', `var b = java.nio.ByteBuffer.allocate(8);
b.putInt(1).putInt(2);
b.clear();
System.out.println(b.getInt(4) + " " + b.position());`, ['0 0', '2 4', '2 0', '0 4'], 2, 'clear erases nothing, and an absolute get does not move the position.'],
  ['o', `var b = java.nio.ByteBuffer.allocate(4);
try {
    b.putInt(5).put((byte) 1);
} catch (java.nio.BufferOverflowException e) {
    System.out.print("overflow ");
}
b.flip();
try {
    b.getLong();
} catch (java.nio.BufferUnderflowException e) {
    System.out.println("underflow " + b.remaining());
}`, ['overflow underflow 4', 'overflow underflow 0', 'underflow 4', 'overflow overflow 4'], 0, 'A failed getLong changes nothing, so all four bytes remain.'],
  ['o', `byte[] data = {0, 0, 1, 0};
var b = java.nio.ByteBuffer.wrap(data);
System.out.println(b.getInt(0) + " " + b.order(java.nio.ByteOrder.LITTLE_ENDIAN).getInt(0));`, ['1 256', '256 256', '65536 256', '256 65536'], 3, 'Big-endian: 1 × 256. Little-endian: the third byte counts 65,536.'],
  ['o', `byte[] data = {1, 2, 3, 4};
var s = java.nio.ByteBuffer.wrap(data).slice(2, 2);
s.put((byte) 9);
System.out.println(Arrays.toString(data) + " " + s.capacity());`, ['[1, 2, 3, 4] 2', '[1, 2, 9, 4] 2', '[9, 2, 3, 4] 4', '[1, 2, 9, 4] 4'], 1, 'The slice shares the array and starts at index 2, with a capacity of 2.'],
  ['o', `var b = java.nio.ByteBuffer.allocate(8).order(java.nio.ByteOrder.LITTLE_ENDIAN);
System.out.println(b.order() + " " + b.duplicate().order());`, ['LITTLE_ENDIAN LITTLE_ENDIAN', 'BIG_ENDIAN BIG_ENDIAN', 'LITTLE_ENDIAN BIG_ENDIAN', 'BIG_ENDIAN LITTLE_ENDIAN'], 2, 'A duplicate shares the bytes but starts with the default order.'],
  ['o', `var heap = java.nio.ByteBuffer.allocate(4);
var direct = java.nio.ByteBuffer.allocateDirect(4);
var ro = heap.asReadOnlyBuffer();
System.out.println(heap.hasArray() + " " + direct.hasArray() + " " + ro.hasArray());`, ['true false true', 'true true false', 'false false false', 'true false false'], 3, 'A read-only view hides its array so that nobody can modify it.'],
  ['o', `var p = java.nio.file.Files.createTempFile("ch", ".bin");
try (var ch = java.nio.channels.FileChannel.open(p, java.nio.file.StandardOpenOption.READ, java.nio.file.StandardOpenOption.WRITE)) {
    ch.write(java.nio.ByteBuffer.wrap("abcdef".getBytes()));
    ch.write(java.nio.ByteBuffer.wrap("XY".getBytes()), 1);
    System.out.println(ch.position() + " " + ch.size());
}
System.out.println(java.nio.file.Files.readString(p));
java.nio.file.Files.delete(p);`, ['6 6\naXYdef', '3 6\naXYdef', '6 8\naXYbcdef', '8 8\nabcdefXY'], 0, 'A positional write overwrites in place and leaves the channel position at 6.'],
  ['o', `var b = java.nio.ByteBuffer.wrap("data".getBytes());
String first = java.nio.charset.StandardCharsets.UTF_8.decode(b).toString();
String second = java.nio.charset.StandardCharsets.UTF_8.decode(b).toString();
b.rewind();
String third = java.nio.charset.StandardCharsets.UTF_8.decode(b).toString();
System.out.println(first + "|" + second + "|" + third);`, ['data|data|data', 'data||data', 'data||', 'data|null|data'], 1, 'Decoding consumes the buffer; rewind makes the bytes readable again.'],
  ['t', 'Explain position, limit and capacity with a write–read cycle.', 'Capacity is the fixed size. A new buffer has position 0 and limit = capacity. Each put moves the position, so after four bytes the position is 4. flip() sets limit to 4 and position to 0, and gets now read exactly those four bytes; remaining() is limit minus position.\nAfter everything has been read, clear() restores position 0 and limit = capacity. If bytes are left over, compact() moves them to the front and sets the position behind them, so the next read appends.'],
  ['t', 'What is the difference between a heap buffer and a direct buffer? When would you use a direct one?', 'A heap buffer wraps a byte[] managed by the GC; it is cheap to create and has array(). For I/O the JDK must copy it to native memory first. A direct buffer is native memory at a fixed address, so the kernel can use it without that copy, but creating and freeing it is expensive and it does not count towards -Xmx.\nI use direct buffers for large, long-lived buffers that are reused for I/O, or through a pool such as Netty’s. For short-lived small buffers heap is better.'],
  ['t', 'A container is killed for using too much memory although the heap is only half full. How do direct buffers come into it?', 'The container limit covers the whole process: heap, Metaspace, thread stacks, code cache, GC structures and direct memory. Direct memory is by default allowed to grow as large as -Xmx, so heap plus direct can be twice the heap.\nI would check Native Memory Tracking (-XX:NativeMemoryTracking=summary with jcmd VM.native_memory) and the BufferPool MXBean, look for buffers allocated per request, then set MaxDirectMemorySize and lower the heap share, for example with MaxRAMPercentage.'],
  ['t', 'What is zero-copy and how does Java offer it?', 'Normally, sending a file means copying it from the page cache into a JVM buffer and back into the socket buffer, with extra kernel switches. FileChannel.transferTo(position, count, target) lets the kernel move the data, with sendfile on Linux, so it never enters the JVM.\nIt requires that the bytes are sent unchanged. Kafka is designed for that: messages have the same format on disk and on the wire. With TLS, or if the content is transformed, the data must pass through the process. The method can transfer less than requested, so it is called in a loop.'],
  ['t', 'How do memory-mapped files work, and what are their disadvantages?', 'map() reserves an address range that stands for the file. The first access to a page causes a page fault, and the OS loads it into the page cache; later access is a normal memory read. Writes mark pages as changed, and the OS writes them back later or on force().\nDisadvantages: page faults block at unpredictable moments, I/O errors appear as InternalError, MappedByteBuffer is limited to 2 GB and unmapped only by the GC, which blocks deletion on Windows. Since Java 22 mapping into an Arena removes the last two limits.'],
  ['t', 'What does it take to say that data is safely on disk?', 'write() returning only means that the data is in the OS page cache: it survives a crash of the process but not a power failure. FileChannel.force(true) asks the OS to write content and metadata to the device.\nFor a newly created or renamed file, the directory entry must also be durable, which on Linux means syncing the directory. Since fsync is slow, systems batch several commits into one call (group commit) and write sequentially to a write-ahead log before changing the actual data files.'],
  ['t', 'How would you store fixed-size records in a file and update one of them?', 'Give each record the same size, so record n starts at n × size. Open a FileChannel with READ and WRITE, fill a ByteBuffer with the new values, flip it and write it with ch.write(buf, n * size) in a loop until nothing remains. Reading uses ch.read(buf, offset) in the same way.\nConsider durability with force, a checksum per record to recognise torn writes, and a lock for concurrent updates of the same record. This is essentially how database pages work.'],
  ['t', 'Why are `FileLock`s not suitable for coordinating threads?', 'A FileLock belongs to the whole JVM. If another thread of the same process requests an overlapping lock, it gets OverlappingFileLockException instead of waiting. Threads are coordinated with ReentrantLock or synchronized.\nFileLock is meant for several processes on one machine, for example to make sure that only one instance runs. On Linux it is advisory, so programs that do not lock can still write, and on network file systems it is unreliable. Between machines I would use a database lock or a lease.'],
  ['t', 'Which typical mistakes do people make with `ByteBuffer`?', 'Forgetting flip() before reading or writing to a channel; flipping twice; using clear() while unread data remains, which should be compact(); assuming that one read or write moves everything; and treating 0 from read as the end.\nAlso: allocating direct buffers per request, forgetting that slices start with big-endian order, calling array() on a direct or read-only buffer, ignoring arrayOffset(), and sharing one buffer between threads, although position and limit are mutable state.'],
  ['t', 'When would you choose channels over streams?', 'When I need what streams cannot do: random access and in-place updates, positional reads from several threads, transferTo, memory mapping, file locks, force for durability, or non-blocking sockets with a Selector.\nFor sequential reading and writing, streams or the Files methods are simpler and just as fast, since buffering matters more than the API. For many connections, virtual threads with blocking code are usually easier than selectors. In most projects channels appear inside libraries such as Netty, Kafka and Lucene.'],
  ['c', 'Length-prefixed frames', 'Write `class Frames` with `static java.util.List<String> drain(java.nio.ByteBuffer buf)`. The buffer is in **write mode** (data was just put). Messages have the form: a 4-byte int length, then that many UTF-8 bytes. Return all complete messages, and leave the buffer in write mode with the incomplete rest kept at the front (`flip` at the start, `compact` at the end).', `class Frames {
    static java.util.List<String> drain(java.nio.ByteBuffer buf) {
        buf.clear();
        return new java.util.ArrayList<>();
    }
}`, `var buf = java.nio.ByteBuffer.allocate(64);
buf.putInt(2).put("hi".getBytes());
buf.putInt(5).put("wor".getBytes());
checkEq(List.of("hi"), Frames.drain(buf), "one complete");
checkEq(7, buf.position(), "rest kept");
buf.put("ld".getBytes());
buf.put((byte) 0).put((byte) 0);
checkEq(List.of("world"), Frames.drain(buf), "completed later");
checkEq(2, buf.position(), "half a header kept");
buf.put((byte) 0).put((byte) 0);
checkEq(List.of(""), Frames.drain(buf), "empty message");
checkEq(64, buf.limit(), "write mode");`, `import java.nio.ByteBuffer;
import java.nio.charset.StandardCharsets;
import java.util.*;

class Frames {
    static List<String> drain(ByteBuffer buf) {
        List<String> out = new ArrayList<>();
        buf.flip();
        while (buf.remaining() >= 4) {
            int len = buf.getInt(buf.position());
            if (buf.remaining() < 4 + len) break;
            buf.getInt();
            byte[] bytes = new byte[len];
            buf.get(bytes);
            out.add(new String(bytes, StandardCharsets.UTF_8));
        }
        buf.compact();
        return out;
    }
}`],
  ['c', 'Hex dump of an int', 'Write `class Endian` with `static String hex(int value, boolean little)` returning the four bytes as lower-case hex pairs separated by spaces, in big-endian or little-endian order, and `static int parse(byte[] b, boolean little)` doing the reverse from four bytes. Use `ByteBuffer`.', `class Endian {
    static String hex(int value, boolean little) {
        return Integer.toHexString(value);
    }
    static int parse(byte[] b, boolean little) {
        return 0;
    }
}`, `checkEq("00 00 01 02", Endian.hex(258, false), "big");
checkEq("02 01 00 00", Endian.hex(258, true), "little");
checkEq("ff ff ff ff", Endian.hex(-1, true), "minus one");
checkEq(258, Endian.parse(new byte[] {0, 0, 1, 2}, false), "parse big");
checkEq(33619968, Endian.parse(new byte[] {0, 0, 1, 2}, true), "parse little");`, `import java.nio.*;
import java.util.HexFormat;

class Endian {
    private static ByteOrder order(boolean little) {
        return little ? ByteOrder.LITTLE_ENDIAN : ByteOrder.BIG_ENDIAN;
    }
    static String hex(int value, boolean little) {
        byte[] b = ByteBuffer.allocate(4).order(order(little)).putInt(value).array();
        return HexFormat.ofDelimiter(" ").formatHex(b);
    }
    static int parse(byte[] b, boolean little) {
        return ByteBuffer.wrap(b).order(order(little)).getInt();
    }
}`],
  ['c', 'Record file', 'Write `class Store implements AutoCloseable` over a `FileChannel` with fixed 12-byte records (int id, long value): constructor `Store(java.nio.file.Path p) throws java.io.IOException` (create the file if needed, open for reading and writing), `void put(int index, int id, long value)`, `long value(int index)`, `int count()` and `close()`, each allowed to throw `IOException`. Use positional reads and writes.', `class Store implements AutoCloseable {
    Store(java.nio.file.Path p) throws java.io.IOException { }
    void put(int index, int id, long value) throws java.io.IOException { }
    long value(int index) throws java.io.IOException { return 0; }
    int count() throws java.io.IOException { return 0; }
    @Override public void close() throws java.io.IOException { }
}`, `var p = java.nio.file.Files.createTempFile("store", ".dat");
try (Store s = new Store(p)) {
    for (int i = 0; i < 5; i++) s.put(i, 100 + i, i * 10_000_000_000L);
    s.put(2, 102, -5L);
    checkEq(5, s.count(), "count");
    checkEq(-5L, s.value(2), "updated in place");
    checkEq(40_000_000_000L, s.value(4), "long value");
}
try (Store s = new Store(p)) {
    checkEq(5, s.count(), "persisted");
    checkEq(10_000_000_000L, s.value(1), "reopened");
}
checkEq(60L, java.nio.file.Files.size(p), "file size");
java.nio.file.Files.delete(p);`, `import java.io.*;
import java.nio.ByteBuffer;
import java.nio.channels.FileChannel;
import java.nio.file.*;

class Store implements AutoCloseable {
    private static final int SIZE = 12;
    private final FileChannel ch;

    Store(Path p) throws IOException {
        ch = FileChannel.open(p, StandardOpenOption.CREATE, StandardOpenOption.READ, StandardOpenOption.WRITE);
    }

    void put(int index, int id, long value) throws IOException {
        ByteBuffer b = ByteBuffer.allocate(SIZE).putInt(id).putLong(value).flip();
        long pos = (long) index * SIZE;
        while (b.hasRemaining()) pos += ch.write(b, pos);
    }

    long value(int index) throws IOException {
        ByteBuffer b = ByteBuffer.allocate(SIZE);
        long start = (long) index * SIZE;
        while (b.hasRemaining()) {
            if (ch.read(b, start + b.position()) < 0) throw new EOFException("record " + index);
        }
        return b.getLong(4);
    }

    int count() throws IOException { return (int) (ch.size() / SIZE); }

    @Override public void close() throws IOException { ch.close(); }
}`],
],
'watch-zip-temp': [
  ['m', 'What is the main difference between GZIP and ZIP?', ['GZIP is encrypted', 'GZIP compresses one stream, ZIP holds many named entries', 'ZIP does not compress', 'GZIP works only on text'], 1, 'GZIP has no directory of files, which is why tar is used with it.'],
  ['m', 'What does “Unexpected end of ZLIB input stream” usually mean in your own code?', ['The charset is wrong', 'The file is too large', 'The GZIPOutputStream was not closed before its bytes were used', 'The JDK is too old'], 2, 'Closing (or finish) writes the last block and the trailer.'],
  ['m', 'When is the central directory of a ZIP file written?', ['At the start', 'Before each entry', 'By the operating system', 'At the end, when the ZipOutputStream is closed'], 3, 'It lists all names, sizes and offsets.'],
  ['m', 'Which class gives direct access to one entry of a ZIP file on disk?', ['ZipFile', 'ZipInputStream', 'GZIPInputStream', 'Inflater'], 0, 'It uses the central directory; ZipInputStream must go through the entries in order.'],
  ['m', 'Which separator do ZIP entry names use?', ['The platform separator', 'Always a forward slash', 'A backslash', 'A colon'], 1, 'The format defines it; a name that ends in / is a directory.'],
  ['m', 'What is zip slip?', ['An entry with a wrong checksum', 'A compressed file that is too large', 'An entry name such as ../../x that writes outside the target folder', 'An entry listed twice'], 2, 'The unzip code trusted a name chosen by the attacker.'],
  ['m', 'Which check protects against zip slip?', ['entry.getSize() < limit', '!name.isEmpty()', 'name.endsWith(".txt")', 'root.resolve(name).normalize().startsWith(root)'], 3, 'Compare the resolved Path with the root.'],
  ['m', 'Why can you not rely on `entry.getSize()` against zip bombs?', ['The archive’s author wrote it, and it may be -1 or wrong', 'It is always 0', 'It is measured in kilobytes', 'It returns the compressed size'], 0, 'Count the bytes you really read and stop at a limit.'],
  ['m', 'Why use `Files.createTempFile` instead of your own name based on the time?', ['It is faster', 'It creates a unique file atomically, with private permissions on POSIX systems', 'The file is deleted automatically', 'It is kept in memory'], 1, 'A self-made name can collide or be guessed.'],
  ['m', 'Who deletes a file created by `Files.createTempFile`?', ['The garbage collector', 'The JVM at exit', 'You do', 'The method deletes it after one hour'], 2, 'The operating system may clean its temp folder at some time, but do not count on it.'],
  ['m', 'Why is `File.deleteOnExit()` harmful in a server?', ['It deletes files that are in use', 'It is not thread-safe', 'It works only on Linux', 'Files stay until the JVM ends, and each path stays in memory'], 3, 'After kill -9 they are not deleted at all.'],
  ['m', 'Where should the temp file be if you want to publish it with `ATOMIC_MOVE`?', ['In the directory of the target', 'In /tmp', 'In the home directory', 'Anywhere'], 0, 'Only a rename inside one file system is atomic.'],
  ['m', 'What does `WatchEvent.context()` contain for a directory event?', ['The absolute path', 'The relative path, i.e. the name within the watched directory', 'The content of the file', 'The user who made the change'], 1, 'Resolve it against the watched directory.'],
  ['m', 'What happens if you do not call `key.reset()`?', ['Events are delivered twice', 'An exception is thrown', 'No further events are delivered for that directory', 'Nothing'], 2, 'The key stays in the signalled state and is not queued again.'],
  ['m', 'What does an `OVERFLOW` event mean?', ['The disk is full', 'The file is too large', 'Too many directories are registered', 'Events may have been lost, so scan the directory'], 3, 'It is delivered even if you did not register for it.'],
  ['m', 'Does registering a directory also cover its subdirectories?', ['No, each directory needs its own registration', 'Yes, always', 'Yes, with ENTRY_MODIFY', 'Only on Linux'], 0, 'Register new subdirectories when they appear, and scan them.'],
  ['m', '`ENTRY_CREATE` has arrived for `order.csv`. What do you know?', ['The file is complete', 'The name has appeared; the content may still be incomplete', 'The writer has closed the file', 'The file is not empty'], 1, 'Agree on writing under another name and renaming when finished.'],
  ['m', 'In which order does try-with-resources close `A a; B b`?', ['a, then b', 'In parallel', 'b, then a', 'Unspecified'], 2, 'Reverse order of opening.'],
  ['m', 'The body throws X and `close()` throws Y. What does the caller see?', ['Y only', 'Both, one after the other', 'X, and Y is lost', 'X, with Y in getSuppressed()'], 3, 'The primary exception is kept and the other is attached.'],
  ['m', 'What is the right role for `java.lang.ref.Cleaner`?', ['A safety net for resources somebody forgot to close', 'The normal way to close files', 'A replacement for shutdown hooks', 'Deleting temp files on a schedule'], 0, 'It runs at an unknown time after the object becomes unreachable, perhaps never.'],
  ['o', `var bytes = new java.io.ByteArrayOutputStream();
try (var zip = new java.util.zip.ZipOutputStream(bytes)) {
    zip.putNextEntry(new java.util.zip.ZipEntry("docs/"));
    zip.putNextEntry(new java.util.zip.ZipEntry("docs/a.txt"));
    zip.write("hello".getBytes());
}
try (var in = new java.util.zip.ZipInputStream(new java.io.ByteArrayInputStream(bytes.toByteArray()))) {
    for (java.util.zip.ZipEntry e; (e = in.getNextEntry()) != null; )
        System.out.print(e.getName() + ":" + e.isDirectory() + ":" + in.readAllBytes().length + " ");
}`, ['docs/a.txt:false:5 ', 'docs/:true:0 docs/a.txt:false:5 ', 'docs/:false:0 docs/a.txt:false:5 ', 'docs/:true:5 docs/a.txt:false:0 '], 1, 'A name ending in / is a directory, and readAllBytes stops at the end of each entry.'],
  ['o', `var bytes = new java.io.ByteArrayOutputStream();
try (var zip = new java.util.zip.ZipOutputStream(bytes)) {
    zip.putNextEntry(new java.util.zip.ZipEntry("a"));
    zip.putNextEntry(new java.util.zip.ZipEntry("a"));
    System.out.println("ok");
} catch (java.util.zip.ZipException e) {
    System.out.println("ZipException");
}`, ['ok', 'ok ZipException', 'ZipException', 'Nothing is printed'], 2, 'ZipOutputStream refuses a duplicate entry name.'],
  ['o', `byte[] data = "a".repeat(5000).getBytes();
var bytes = new java.io.ByteArrayOutputStream();
var gz = new java.util.zip.GZIPOutputStream(bytes);
gz.write(data);
try (var in = new java.util.zip.GZIPInputStream(new java.io.ByteArrayInputStream(bytes.toByteArray()))) {
    System.out.println(in.readAllBytes().length);
} catch (java.io.EOFException e) {
    System.out.println("EOF");
}`, ['EOF', '5000', '0', '8192'], 0, 'The GZIPOutputStream was never closed, so the data is not complete.'],
  ['o', `try {
    new java.util.zip.GZIPInputStream(new java.io.ByteArrayInputStream("plain text".getBytes()));
    System.out.println("opened");
} catch (java.util.zip.ZipException e) {
    System.out.println("not gzip");
}`, ['opened', 'An EOFException ends the program', 'Nothing is printed', 'not gzip'], 3, 'The constructor already reads the header and checks the magic number.'],
  ['o', `public class Main {
    record R(String n) implements AutoCloseable {
        @Override public void close() { System.out.print("close" + n + " "); }
    }
    public static void main(String[] args) {
        try (R a = new R("A"); R b = new R("B")) {
            System.out.print("body ");
            throw new IllegalStateException();
        } catch (IllegalStateException e) {
            System.out.print("catch ");
        } finally {
            System.out.println("finally");
        }
    }
}`, ['body catch closeB closeA finally', 'body closeA closeB catch finally', 'body closeB closeA catch finally', 'body catch finally closeB closeA'], 2, 'Resources are closed in reverse order before the catch block runs.'],
  ['o', `public class Main {
    static AutoCloseable bad(String m) {
        return () -> { throw new Exception(m); };
    }
    public static void main(String[] args) {
        try (AutoCloseable a = bad("a"); AutoCloseable b = bad("b")) {
            System.out.print("body ");
        } catch (Exception e) {
            System.out.println(e.getMessage() + " " + e.getSuppressed()[0].getMessage());
        }
    }
}`, ['body b a', 'body a b', 'a b', 'body b b'], 0, 'The body succeeds; b is closed first, and its exception becomes the primary one.'],
  ['o', `try (java.io.Reader r = null) {
    System.out.print("body ");
}
System.out.println("after");`, ['NullPointerException', 'body after', 'after', 'body NullPointerException'], 1, 'A null resource is simply not closed.'],
  ['o', `var dir = java.nio.file.Files.createTempDirectory("job");
var f = java.nio.file.Files.createTempFile(dir, "part-", ".tmp");
String name = f.getFileName().toString();
System.out.println(name.startsWith("part-") + " " + name.endsWith(".tmp") + " " + f.getParent().equals(dir) + " " + java.nio.file.Files.size(f));
java.nio.file.Files.delete(f);
java.nio.file.Files.delete(dir);`, ['true true false 0', 'true true true 1', 'false true true 0', 'true true true 0'], 3, 'The file is created, empty, in the directory you name.'],
  ['o', `var f = java.nio.file.Files.createTempFile("x", "");
try (var out = java.nio.file.Files.newOutputStream(f, java.nio.file.StandardOpenOption.DELETE_ON_CLOSE)) {
    out.write(1);
}
System.out.println(java.nio.file.Files.exists(f));`, ['false', 'true', 'It throws NoSuchFileException', 'It does not compile'], 0, 'DELETE_ON_CLOSE removes the file together with the stream.'],
  ['o', `var root = java.nio.file.Path.of("out").toAbsolutePath().normalize();
for (String n : List.of("a/b.txt", "../x", "a/../../out/c", "a/../c"))
    System.out.print(root.resolve(n).normalize().startsWith(root) + " ");`, ['true false false true ', 'true false true true ', 'true false false false ', 'true true true true '], 1, 'a/../../out/c leaves the folder and comes back into it, so its final place is inside.'],
  ['o', `var c = new java.util.zip.CRC32();
c.update("ab".getBytes());
long once = c.getValue();
c.reset();
c.update("a".getBytes());
c.update("b".getBytes());
System.out.println(once == c.getValue());`, ['false', 'It depends on the platform', 'true', 'It does not compile'], 2, 'A checksum over a stream does not depend on how the data is divided into pieces.'],
  ['o', `public class Main {
    static int open = 0;
    static class Res implements AutoCloseable {
        Res(boolean fail) { if (fail) throw new IllegalArgumentException(); open++; }
        @Override public void close() { open--; }
    }
    public static void main(String[] args) {
        try (Res a = new Res(false); Res b = new Res(true)) {
            System.out.print("body ");
        } catch (IllegalArgumentException e) {
            System.out.print("catch ");
        }
        System.out.println(open);
    }
}`, ['catch 1', 'body catch 0', 'catch -1', 'catch 0'], 3, 'Creating b fails, a is closed, and the body never runs.'],
  ['t', 'You must unpack ZIP files uploaded by users. What do you watch out for?', 'Zip slip: resolve each entry name against an absolute, normalised root, normalise, and reject the archive unless the result starts with the root, comparing Path objects. Zip bombs: limit the total of bytes actually decompressed, the bytes per entry, the number of entries and the nesting depth; never trust getSize().\nAlso: unpack into a fresh temp directory with a size limit and delete it in finally, do not follow or create symbolic links, refuse duplicate names, check the file types you expect, and never execute anything from the archive.'],
  ['t', 'What is the difference between `ZipInputStream` and `ZipFile`?', 'ZipInputStream reads entries one after another from any InputStream, so it suits uploads and network data. It sees local headers only, so sizes may be unknown before an entry has been read.\nZipFile opens a file on disk, reads the central directory and gives direct access to every entry by name, which is faster if you need only a few. It must be closed. For convenient copying and walking there is also the zip file system from FileSystems.newFileSystem.'],
  ['t', 'How do you handle temporary files correctly in a service?', 'Create them with Files.createTempFile or createTempDirectory, so that names are unique and permissions private, and delete them in finally or with DELETE_ON_CLOSE. Do not use deleteOnExit, because the JVM runs for weeks and the list of paths is kept in memory.\nCrashes leave files behind, so add a cleanup job that removes old files with your prefix at startup or on a schedule. Put the temp directory on a volume with a size limit, and monitor it. If the file is to be published by an atomic rename, create it in the target directory.'],
  ['t', 'How does `WatchService` work, and where are its limits?', 'You register a directory with event kinds, wait with take or poll, process key.pollEvents() and call key.reset(). context() is the name relative to the directory.\nLimits: it is not recursive; events may be lost (OVERFLOW) or duplicated; changes made while the program was down are not reported; network file systems often deliver nothing; macOS uses polling. And CREATE says nothing about whether the content is complete. So I use events only as a trigger for a directory scan, and scan at startup and at regular intervals as well.'],
  ['t', 'An importer sometimes reads half-written files from an inbox. How do you fix it?', 'The cause is that the file becomes visible before it is complete. The clean solution is an agreement: the sender writes under a temporary name such as .tmp and renames when finished; since a rename is atomic, the receiver sees only complete files.\nIf the sender cannot be changed, a marker or checksum file can signal completion. Waiting until the size is stable is only a heuristic. The receiver should move the file to a processing folder before reading, which also prevents two instances from handling it, and then to done or failed.'],
  ['t', 'Explain suppressed exceptions and why they were introduced.', 'With try/finally, an exception thrown by close() in the finally block replaced the original exception, so the log showed the harmless consequence and not the cause. try-with-resources (Java 7) keeps the exception from the body as the primary one and adds those from close() with addSuppressed.\nThey appear in the stack trace under “Suppressed:” and are available with getSuppressed(). If the body succeeds, an exception from close() is thrown normally, which is important, because for output streams a failed close can mean lost data.'],
  ['t', 'Compare try-with-resources, `Cleaner`, shutdown hooks and `finalize()`.', 'try-with-resources is deterministic: the resource is released at the end of the block, whatever happens. It is the standard. Objects with a longer life implement AutoCloseable and are closed by their owner, for example the Spring container.\nShutdown hooks run on normal exit and SIGTERM, not on kill -9, and must be short. Cleaner runs an action some time after an object becomes unreachable; it is only a safety net. finalize() is deprecated for removal because it is unpredictable, slow and can bring objects back to life.'],
  ['t', 'What must you consider when implementing `close()` in your own class?', 'It should be idempotent, so that a second call does nothing, for example guarded by a boolean or AtomicBoolean. It should release everything even if one step fails: nest try/finally, or close several resources in reverse order and collect the exceptions.\nAvoid throwing InterruptedException, because it disturbs the interrupt status when suppressed. Declare the narrowest exception, or none. After closing, other methods should fail clearly with IllegalStateException. And document who owns the resource.'],
  ['t', 'How do you compress a large file without loading it into memory?', 'Chain streams: open the source with Files.newInputStream and the target with a GZIPOutputStream around Files.newOutputStream, both in try-with-resources, then in.transferTo(gz). Memory is limited to the copy buffer and the compressor’s window of 32 KB.\nFor many files use ZipOutputStream with one entry per file. Closing is essential, because it writes the trailer or central directory. I write to a temp name and rename at the end. If speed matters more than ratio, I would consider zstd or lz4 from a library.'],
  ['t', 'What happens to files and cleanup code when a container is stopped?', 'docker stop and Kubernetes send SIGTERM. The JVM starts its shutdown hooks, and Spring closes its beans; after the grace period (10 seconds in Docker, 30 in Kubernetes by default) SIGKILL follows, and nothing more runs, neither finally blocks nor hooks.\nSo cleanup must be quick, and correctness must not depend on it: publish files with atomic renames, make processing idempotent, and clean up leftovers at the next start. The Java process must be PID 1 or receive the signal, so use the exec form of ENTRYPOINT.'],
  ['c', 'Zip and unzip in memory', 'Write `class Zips` with `static byte[] zip(java.util.Map<String, String> files) throws java.io.IOException` (UTF-8 contents, in map order) and `static java.util.Map<String, String> unzip(byte[] data) throws java.io.IOException` returning a map in archive order, ignoring directory entries.', `class Zips {
    static byte[] zip(java.util.Map<String, String> files) throws java.io.IOException {
        return new byte[0];
    }
    static java.util.Map<String, String> unzip(byte[] data) throws java.io.IOException {
        return new java.util.HashMap<>();
    }
}`, `var files = new LinkedHashMap<String, String>();
files.put("z.txt", "last letter first");
files.put("a/b.txt", "é€");
files.put("empty", "");
byte[] z = Zips.zip(files);
check(z.length > 4 && z[0] == 'P' && z[1] == 'K', "zip magic");
checkEq(files, Zips.unzip(z), "round trip");
checkEq(List.of("z.txt", "a/b.txt", "empty"), new ArrayList<>(Zips.unzip(z).keySet()), "order");
files.put("dir/", "");
checkEq(3, Zips.unzip(Zips.zip(files)).size(), "directories ignored");`, `import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.zip.*;

class Zips {
    static byte[] zip(Map<String, String> files) throws IOException {
        ByteArrayOutputStream bytes = new ByteArrayOutputStream();
        try (ZipOutputStream out = new ZipOutputStream(bytes)) {
            for (Map.Entry<String, String> f : files.entrySet()) {
                out.putNextEntry(new ZipEntry(f.getKey()));
                out.write(f.getValue().getBytes(StandardCharsets.UTF_8));
                out.closeEntry();
            }
        }
        return bytes.toByteArray();
    }

    static Map<String, String> unzip(byte[] data) throws IOException {
        Map<String, String> out = new LinkedHashMap<>();
        try (ZipInputStream in = new ZipInputStream(new ByteArrayInputStream(data))) {
            for (ZipEntry e; (e = in.getNextEntry()) != null; ) {
                if (!e.isDirectory()) out.put(e.getName(), new String(in.readAllBytes(), StandardCharsets.UTF_8));
            }
        }
        return out;
    }
}`],
  ['c', 'Bounded gunzip', 'Write `class Gunzip` with `static byte[] read(byte[] gz, int max) throws java.io.IOException` that decompresses but throws `java.io.IOException` with the message `too large` if the result would be longer than `max` bytes. It must never hold more than `max + 1` decompressed bytes.', `class Gunzip {
    static byte[] read(byte[] gz, int max) throws java.io.IOException {
        return gz;
    }
}`, `var bytes = new java.io.ByteArrayOutputStream();
try (var out = new java.util.zip.GZIPOutputStream(bytes)) { out.write("0".repeat(1000).getBytes()); }
byte[] gz = bytes.toByteArray();
checkEq(1000, Gunzip.read(gz, 1000).length, "exactly max");
checkEq("0".repeat(1000), new String(Gunzip.read(gz, 5000)), "content");
String msg = "none";
try { Gunzip.read(gz, 999); } catch (java.io.IOException e) { msg = e.getMessage(); }
checkEq("too large", msg, "one byte too many");`, `import java.io.*;
import java.util.zip.GZIPInputStream;

class Gunzip {
    static byte[] read(byte[] gz, int max) throws IOException {
        try (InputStream raw = new ByteArrayInputStream(gz); GZIPInputStream in = new GZIPInputStream(raw)) {
            byte[] data = in.readNBytes(max + 1);
            if (data.length > max) throw new IOException("too large");
            return data;
        }
    }
}`],
  ['c', 'Close them all', 'Write `class Closer implements AutoCloseable` with `<T extends AutoCloseable> T add(T r)` (registers and returns the resource) and `close()`, which closes all resources in **reverse** order, even if some fail. The first exception is thrown at the end, with later ones added as suppressed. A second `close()` does nothing.', `class Closer implements AutoCloseable {
    <T extends AutoCloseable> T add(T r) {
        return r;
    }
    @Override public void close() throws Exception {
    }
}`, `var log = new ArrayList<String>();
var c = new Closer();
AutoCloseable one = c.add(() -> log.add("1"));
c.add(() -> { log.add("2"); throw new Exception("two"); });
c.add(() -> { log.add("3"); throw new Exception("three"); });
Exception got = null;
try { c.close(); } catch (Exception e) { got = e; }
checkEq(List.of("3", "2", "1"), log, "reverse, all closed");
check(got != null && "three".equals(got.getMessage()), "first failure thrown");
checkEq("two", got.getSuppressed()[0].getMessage(), "suppressed");
c.close();
checkEq(3, log.size(), "idempotent");
check(one != null, "add returns the resource");`, `import java.util.*;

class Closer implements AutoCloseable {
    private final Deque<AutoCloseable> stack = new ArrayDeque<>();

    <T extends AutoCloseable> T add(T r) {
        stack.push(r);
        return r;
    }

    @Override public void close() throws Exception {
        Exception first = null;
        while (!stack.isEmpty()) {
            try {
                stack.pop().close();
            } catch (Exception e) {
                if (first == null) first = e; else first.addSuppressed(e);
            }
        }
        if (first != null) throw first;
    }
}`],
],
'file-import-export': [
  ['m', 'What should the memory use of a file import depend on?', ['The file size', 'The batch size', 'The number of columns in the database', 'The length of the file name'], 1, 'Read, process and forget: only a buffer and one batch are in memory.'],
  ['m', 'Which line makes an otherwise streaming import load everything?', ['lines.skip(1)', 'lines.filter(l -> !l.isBlank())', 'lines.toList()', 'lines.map(String::strip)'], 2, 'Collecting ends the laziness.'],
  ['m', 'According to RFC 4180, how is a double quote inside a quoted field written?', ['\\"', 'As a single quote', 'It is not allowed', 'It is doubled: ""'], 3, 'The field "say ""hi""" has the value say "hi".'],
  ['m', 'Which fields must be quoted in CSV?', ['All text fields', 'Those containing a comma, a quote or a line break', 'All numbers', 'Only the header'], 1, 'Quoting others is allowed but not necessary.'],
  ['m', 'Why can `readLine()` plus splitting not parse every CSV file?', ['readLine removes commas', 'A quoted field may contain a line break', 'readLine is limited to 8 KB', 'CSV has no lines'], 1, 'One record may span several physical lines.'],
  ['m', 'What is the length of `"a,,".split(",")`?', ['3', '2', '1', '0'], 2, 'Trailing empty strings are removed; split(",", -1) gives 3.'],
  ['m', 'A file from Excel has a first column called `\\uFEFFid`. What is this?', ['A damaged file', 'A UTF-16 file', 'A formula', 'A byte order mark that was not removed'], 3, 'Strip the BOM at the start of the file.'],
  ['m', 'What is the best way to treat invalid rows in a user-facing import?', ['Collect them with row number and reason, up to a limit', 'Stop at the first one', 'Ignore them silently', 'Print a stack trace for each'], 0, 'Users can then correct everything in one round.'],
  ['m', 'Why is one `INSERT` per row so slow?', ['SQL parsing is slow', 'Each statement costs a network round trip, and with auto-commit a commit', 'Java strings are slow', 'Tables lock after each row'], 1, 'Batches of about 1,000 rows divide that cost.'],
  ['m', 'Which is the typical bug in hand-written batching?', ['The batch is sorted', 'The batch is written twice', 'The last, partly filled batch is never written', 'The batch is too small'], 2, 'Flush once more after the loop.'],
  ['m', 'What does `reWriteBatchedInserts=true` do for PostgreSQL?', ['Compresses the data', 'Runs inserts in parallel', 'Disables transactions', 'The driver merges a batch into multi-row INSERT statements'], 3, 'It is a setting of the JDBC driver.'],
  ['m', 'What makes an import safe to run twice?', ['A unique business key with an upsert', 'A larger heap', 'Faster disks', 'Sorting the file'], 0, 'The second run updates the same rows instead of adding duplicates.'],
  ['m', 'Where must the checkpoint (rows done) be saved?', ['In a static variable', 'In the same transaction as the batch', 'In a log file after the commit', 'In the CSV file'], 1, 'Otherwise a crash between the two leaves them contradicting each other.'],
  ['m', 'What is a staging table for?', ['Caching query results', 'Storing errors only', 'Loading raw data first, then moving it with one SQL statement', 'Testing the schema'], 2, 'It allows validation and duplicate checks in SQL, and all-or-nothing for the final step.'],
  ['m', 'What is CSV (formula) injection?', ['SQL inside a CSV field', 'A missing quote', 'A wrong charset', 'A cell starting with = + - or @ that a spreadsheet runs as a formula'], 3, 'The risk is for the person who opens the export in a spreadsheet.'],
  ['m', 'Does quoting the field prevent formula injection?', ['No, the spreadsheet removes the quotes and then evaluates the cell', 'Yes', 'Only in Excel', 'Only for numbers'], 0, 'Prefix it with a single quote, for example.'],
  ['m', 'Why write `\\uFEFF` at the start of a CSV file for Excel?', ['It compresses the file', 'Excel then recognises UTF-8', 'It marks the header', 'It prevents formulas'], 1, 'Without it, Excel often assumes a legacy code page, and accents look wrong.'],
  ['m', 'Why limit the queue between a parser thread and the database writers?', ['Threads are cheaper', 'The order is preserved', 'So that a slow database slows the parser down instead of filling the heap', 'Unbounded queues do not exist in Java'], 2, 'This is backpressure.'],
  ['m', 'What should the HTTP endpoint for a huge import do?', ['Process the file within the request', 'Return 200 after an hour', 'Reject large files always', 'Store the file, return 202 with a job ID and process it in the background'], 3, 'Proxies and clients would time out otherwise.'],
  ['m', 'How should a `BigDecimal` be written to a CSV file?', ['With toPlainString()', 'With doubleValue()', 'With hashCode()', 'In the server’s default locale'], 0, 'toString() may use exponents such as 1E+3.'],
  ['o', `System.out.println("a,b,,".split(",").length + " " + "a,b,,".split(",", -1).length + " " + ",a".split(",").length);`, ['4 4 2', '2 4 1', '2 4 2', '3 4 2'], 2, 'Only trailing empty strings are removed; leading ones stay.'],
  ['o', `String line = "1,\\"x, y\\",2";
System.out.println(line.split(",").length + " " + line.split(",")[1]);`, ['4 "x', '3 x, y', '3 "x, y"', '4 x'], 0, 'split knows nothing about quotes and cuts the field in two.'],
  ['o', `System.out.println(new java.math.BigDecimal("1E+3") + " " + new java.math.BigDecimal("1E+3").toPlainString());`, ['1000 1000', '1E+3 1E+3', '1000 1E+3', '1E+3 1000'], 3, 'toString keeps the scientific notation.'],
  ['o', `List<Integer> batch = new ArrayList<>();
int written = 0;
for (int i = 0; i < 10; i++) {
    batch.add(i);
    if (batch.size() == 4) { written += batch.size(); batch.clear(); }
}
System.out.println(written + " " + batch.size());`, ['10 0', '8 2', '8 0', '12 2'], 1, 'Two rows are left over; without a final flush they are lost.'],
  ['o', `String s = "\\uFEFFid,qty";
System.out.println(s.startsWith("id") + " " + s.strip().startsWith("id") + " " + s.substring(1).startsWith("id"));`, ['true true true', 'false true true', 'false false false', 'false false true'], 3, 'The BOM is not whitespace for strip, so it must be removed explicitly.'],
  ['o', `String v = "say \\"hi\\"";
System.out.println("\\"" + v.replace("\\"", "\\"\\"") + "\\"");`, ['"say ""hi"""', '"say "hi""', 'say ""hi""', '"say \\"hi\\""'], 0, 'Inner quotes are doubled and the field is enclosed in quotes.'],
  ['o', `var lines = Stream.of("id,qty", "a,1", "b,x", "c,3");
int[] bad = {0};
int sum = lines.skip(1).mapToInt(l -> {
    try {
        return Integer.parseInt(l.split(",")[1]);
    } catch (NumberFormatException e) {
        bad[0]++;
        return 0;
    }
}).sum();
System.out.println(sum + " " + bad[0]);`, ['NumberFormatException', '4 0', '4 1', '4 2'], 2, 'The header is skipped, and one bad row is counted while the import continues.'],
  ['o', `var queue = new java.util.concurrent.ArrayBlockingQueue<String>(2);
System.out.println(queue.offer("a") + " " + queue.offer("b") + " " + queue.offer("c") + " " + queue.size());`, ['true true true 3', 'true true false 2', 'true true false 3', 'It blocks forever'], 1, 'offer returns false on a full queue; put would wait.'],
  ['o', `Map<String, Integer> table = new TreeMap<>();
for (int run = 1; run <= 2; run++)
    for (String row : List.of("a=1", "b=2", "a=3")) {
        String[] f = row.split("=");
        table.put(f[0], Integer.parseInt(f[1]));
    }
System.out.println(table);`, ['{a=1, b=2}', '{a=4, b=4}', '{a=6, b=4}', '{a=3, b=2}'], 3, 'An upsert by key gives the same result after one run or two: it is idempotent.'],
  ['o', `for (String s : List.of("=1+1", "-5.20", "@x", "plain"))
    System.out.print((!s.isEmpty() && "=+-@".indexOf(s.charAt(0)) >= 0 && !s.matches("-?\\\\d+(\\\\.\\\\d+)?") ? "'" + s : s) + " ");`, ["'=1+1 -5.20 '@x plain ", "'=1+1 '-5.20 '@x plain ", '=1+1 -5.20 @x plain ', "'=1+1 -5.20 @x plain "], 0, 'The formula and the @ cell get a prefix; the negative number is recognised and left alone.'],
  ['o', `var br = new java.io.BufferedReader(new java.io.StringReader("id,note\\n1,\\"two\\nlines\\"\\n"));
System.out.println(br.lines().count());`, ['2', '1', '3', '4'], 2, 'There are two records but three physical lines.'],
  ['o', `System.out.println(String.format(Locale.GERMANY, "%.2f", 1234.5) + " " + String.format(Locale.ROOT, "%.2f", 1234.5));`, ['1234,50 1234.50', '1234.50 1234.50', '1.234,50 1,234.50', '1234,50 1234,50'], 0, 'With the German locale the decimal comma would break a comma-separated file.'],
  ['t', 'Design an import of a 10 GB CSV file into a relational database.', 'The upload stores the file and returns 202 with a job ID; a background worker imports it. The worker streams the file with an explicit charset and a real CSV parser, turns each record into a typed object, validates it and collects errors with row numbers up to a limit.\nValid rows go into batches of about 1,000, written as JDBC batch upserts on a business key, one transaction per batch, with the checkpoint in the same transaction. The last partial batch is flushed. Progress and an error file are available through the job. If it is too slow: measure, then larger batches, fewer indexes during the load, COPY, and only then several writers behind a bounded queue.'],
  ['t', 'Why is `line.split(",")` not a CSV parser? What would you use?', 'It cuts commas inside quoted fields, leaves the quotes in the values, does not understand doubled quotes, and cannot handle records with line breaks, because readLine has already separated them. It also drops trailing empty fields unless you pass -1.\nI would use a library such as Apache Commons CSV, FastCSV, OpenCSV or Jackson CSV. If I had to write it: a state machine over characters with a flag for “inside quotes”, one character of lookahead for doubled quotes, and an error for an unclosed quote at the end.'],
  ['t', 'All-or-nothing or partial import: how do you decide, and how do you implement each?', 'It is a business decision. For payments or bookings a half-imported file is dangerous: all-or-nothing. For product data or contacts, valid rows are useful immediately: partial import with an error file.\nAll-or-nothing for large files: validate the entire file in a first pass, or load into a staging table and move the rows in one statement after the checks. One huge transaction is possible but holds locks and is expensive to roll back. Partial: commit per batch, and return the rejected rows with a reason column for correction.'],
  ['t', 'How do you make a long import restartable after a crash?', 'Commit per batch, and in the same transaction store a checkpoint with the number of records processed, so data and progress can never disagree. On restart, read the checkpoint, skip that many records and continue.\nIn addition, make writes idempotent with a unique key and an upsert, so a repeated batch does no harm. Verify with a checksum that it is the same file as before. With parallel writers batches finish out of order, so the checkpoint may only advance to the last batch without gaps. Spring Batch offers this ready-made.'],
  ['t', 'What determines the right batch size?', 'It balances round trips against the size of a transaction. From 1 to 100 rows the gain is enormous, up to about 1,000 still noticeable, and after that the curve flattens, while memory, lock duration, undo or WAL volume and the cost of repeating a failed batch grow.\nI start with 500 to 1,000 and measure. Limits of the database matter too, such as the maximum number of bind parameters (65,535 in PostgreSQL) or packet size in MySQL. If one row in a batch fails, I retry that batch row by row to find the culprit.'],
  ['t', 'How do you export millions of rows without running out of memory?', 'Stream from the database: set a fetch size, for PostgreSQL also auto-commit off so the driver uses a cursor, or page by key. With JPA use a stream and clear the persistence context regularly, or use a DTO projection or JdbcTemplate.\nWrite each row immediately to a BufferedWriter or to the HTTP response, for example with StreamingResponseBody in Spring. Never build a String or a List of the whole result. For files: temporary name, close, atomic rename. For very long exports, run a background job and provide a download link.'],
  ['t', 'What is CSV injection and how do you prevent it?', 'Spreadsheets interpret cells that begin with =, +, - or @ as formulas, also in CSV files. If a user stores such a value and an employee opens the export, the formula runs with that employee’s data and can, for example, send cell contents to another server via a link.\nOWASP recommends neutralising such cells, usually with a leading single quote, and quoting the field properly; also consider tab and carriage return at the start. Genuine negative numbers must not be changed. Since the prefix alters the data, I apply it only to exports meant for people.'],
  ['t', 'Which problems do encodings and locales cause in CSV exchange?', 'The file does not say which encoding it has. Excel on Windows may save in a legacy code page, and reading that as UTF-8 gives replacement characters or an exception. A UTF-8 BOM ends up in the first column name if it is not removed. In the other direction, Excel needs the BOM to recognise UTF-8.\nLocales change separators: German or French Excel uses semicolons and decimal commas, and dates are ambiguous. So agree on the format: UTF-8, separator, ISO dates and point decimals, and parse with explicit formatters, never with the default locale.'],
  ['t', 'Would you parallelise the import? How?', 'Only after measuring, since the database is usually the bottleneck, and batching, driver settings, index handling and COPY bring more. If parallel: one thread parses and puts batches into a bounded queue; several workers, each with its own connection, write them.\nThe queue must be bounded, so a slow database slows the reader instead of filling the heap. Consider the loss of order, deadlocks when batches touch the same keys (sort keys or partition by key), error handling that stops all workers, and a checkpoint that respects gaps. The pool must be large enough for the workers plus normal traffic.'],
  ['t', 'How would you test a CSV import?', 'Unit tests for the parser with strings: quoted commas, doubled quotes, line breaks inside quotes, CRLF and LF, missing final newline, empty last columns, BOM, unclosed quote, empty file. Validation tests check row numbers and messages.\nBatching is tested with sizes around the limit: 0, 1, 999, 1,000 and 1,001 rows. An integration test against a real database in Testcontainers checks idempotency by importing twice, and restart by failing in the middle. Finally a generated file of a few gigabytes with a small heap (-Xmx128m) proves that memory stays constant.'],
  ['c', 'CSV line parser', 'Write `class Csv` with `static java.util.List<String> fields(String record)` that parses **one** record: commas separate fields, quoted fields may contain commas and line breaks, and `""` inside quotes is one quote. Empty fields are kept, including trailing ones. Throw `IllegalArgumentException` if a quote is not closed.', `class Csv {
    static java.util.List<String> fields(String record) {
        return java.util.List.of(record.split(","));
    }
}`, `checkEq(List.of("a", "b", "c"), Csv.fields("a,b,c"), "plain");
checkEq(List.of("a", "x, y", "c"), Csv.fields("a,\\"x, y\\",c"), "comma in quotes");
checkEq(List.of("say \\"hi\\"", "2"), Csv.fields("\\"say \\"\\"hi\\"\\"\\",2"), "doubled quotes");
checkEq(List.of("", "", ""), Csv.fields(",,"), "empty fields");
checkEq(List.of("two\\nlines"), Csv.fields("\\"two\\nlines\\""), "line break");
checkEq(List.of(""), Csv.fields(""), "empty record");
boolean threw = false;
try { Csv.fields("a,\\"open"); } catch (IllegalArgumentException e) { threw = true; }
check(threw, "unclosed quote");`, `import java.util.*;

class Csv {
    static List<String> fields(String record) {
        List<String> out = new ArrayList<>();
        StringBuilder cell = new StringBuilder();
        boolean quoted = false;
        for (int i = 0; i < record.length(); i++) {
            char c = record.charAt(i);
            if (quoted) {
                if (c != '"') cell.append(c);
                else if (i + 1 < record.length() && record.charAt(i + 1) == '"') { cell.append('"'); i++; }
                else quoted = false;
            } else if (c == '"') {
                quoted = true;
            } else if (c == ',') {
                out.add(cell.toString());
                cell.setLength(0);
            } else {
                cell.append(c);
            }
        }
        if (quoted) throw new IllegalArgumentException("unclosed quote");
        out.add(cell.toString());
        return out;
    }
}`],
  ['c', 'Batcher', 'Write `class Batcher<T> implements AutoCloseable` with a constructor `Batcher(int size, java.util.function.Consumer<java.util.List<T>> sink)` and `void add(T item)`. When `size` items have been collected, pass them to the sink as an **independent, unmodifiable** list and start again. `close()` passes on the rest, but never an empty list.', `class Batcher<T> implements AutoCloseable {
    Batcher(int size, java.util.function.Consumer<java.util.List<T>> sink) { }
    void add(T item) { }
    @Override public void close() { }
}`, `var got = new ArrayList<List<Integer>>();
try (var b = new Batcher<Integer>(3, got::add)) {
    for (int i = 1; i <= 7; i++) b.add(i);
    checkEq(List.of(List.of(1, 2, 3), List.of(4, 5, 6)), got, "full batches, independent lists");
}
checkEq(List.of(7), got.get(2), "rest on close");
got.clear();
try (var b = new Batcher<Integer>(2, got::add)) { b.add(1); b.add(2); }
checkEq(1, got.size(), "no empty batch");
boolean threw = false;
try { got.get(0).add(9); } catch (UnsupportedOperationException e) { threw = true; }
check(threw, "unmodifiable");`, `import java.util.*;
import java.util.function.Consumer;

class Batcher<T> implements AutoCloseable {
    private final int size;
    private final Consumer<List<T>> sink;
    private final List<T> items = new ArrayList<>();

    Batcher(int size, Consumer<List<T>> sink) {
        this.size = size;
        this.sink = sink;
    }

    void add(T item) {
        items.add(item);
        if (items.size() == size) flush();
    }

    private void flush() {
        if (items.isEmpty()) return;
        List<T> batch = List.copyOf(items);
        items.clear();
        sink.accept(batch);
    }

    @Override public void close() { flush(); }
}`],
  ['c', 'Safe export row', 'Write `class Export` with `static String row(java.util.List<String> cells)`. A cell that starts with `=`, `+`, `-` or `@` gets a leading `\'` unless it is a plain number such as `-5` or `-5.20`. Then a cell containing a comma, quote, `\\r` or `\\n` is enclosed in quotes with inner quotes doubled. `null` becomes an empty cell. Join with commas, without a line ending.', `class Export {
    static String row(java.util.List<String> cells) {
        return String.join(",", cells);
    }
}`, `checkEq("a,b", Export.row(List.of("a", "b")), "plain");
checkEq("\\"x, y\\",\\"say \\"\\"hi\\"\\"\\"", Export.row(List.of("x, y", "say \\"hi\\"")), "quoting");
checkEq("'=SUM(A1),-5.20,-7,'-x,'@me", Export.row(List.of("=SUM(A1)", "-5.20", "-7", "-x", "@me")), "formulas");
checkEq("\\"'=A1,B1\\"", Export.row(List.of("=A1,B1")), "both rules");
checkEq("a,,\\"l1\\nl2\\"", Export.row(Arrays.asList("a", null, "l1\\nl2")), "null and line break");`, `import java.util.List;
import java.util.stream.Collectors;

class Export {
    static String row(List<String> cells) {
        return cells.stream().map(Export::cell).collect(Collectors.joining(","));
    }

    private static String cell(String s) {
        if (s == null || s.isEmpty()) return "";
        if ("=+-@".indexOf(s.charAt(0)) >= 0 && !s.matches("-?\\\\d+(\\\\.\\\\d+)?")) s = "'" + s;
        boolean quote = s.contains(",") || s.contains("\\"") || s.contains("\\n") || s.contains("\\r");
        return quote ? "\\"" + s.replace("\\"", "\\"\\"") + "\\"" : s;
    }
}`],
],
};
