// Launcher that runs inside the traced JVM. It captures System.out/err in a byte buffer the tracer reads over JDI
// (deterministic: no pipe races), optionally feeds stdin from a file, then calls the program's main reflectively.
// Supports static main(String[]), static main(), and Java 25 instance main() (compact source files).
public class BcTrace {
    public static final java.io.ByteArrayOutputStream OUT = new java.io.ByteArrayOutputStream();

    public static void main(String[] a) throws Exception {
        java.io.PrintStream ps = new java.io.PrintStream(OUT, true, "UTF-8");
        System.setOut(ps);
        System.setErr(ps);
        if (a.length > 1) System.setIn(new java.io.FileInputStream(a[1]));
        try {
            Class<?> c = Class.forName(a[0]);
            java.lang.reflect.Method m;
            try { m = c.getDeclaredMethod("main", String[].class); } catch (NoSuchMethodException e) { m = c.getDeclaredMethod("main"); }
            m.setAccessible(true);
            Object target = null;
            if (!java.lang.reflect.Modifier.isStatic(m.getModifiers())) {
                java.lang.reflect.Constructor<?> k = c.getDeclaredConstructor();
                k.setAccessible(true);
                target = k.newInstance();
            }
            if (m.getParameterCount() == 1) m.invoke(target, (Object) new String[0]); else m.invoke(target);
        } catch (java.lang.reflect.InvocationTargetException e) {
            Throwable t = e.getCause();
            ps.println("Exception in thread \"main\" " + t);
        } finally {
            ps.flush();
            done();
        }
    }

    // The tracer sets a breakpoint here to read the final output before the JVM exits.
    static void done() { }
}
