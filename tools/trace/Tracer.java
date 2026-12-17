// Offline step tracer for the Bytecode visualizer (JDI). Launches a program under the debugger, steps line by line
// through user code only (JDK classes are stepped over, callbacks such as lambdas are still traced) and records, per
// step: the current line, the user stack frames with their locals, every object reachable from them, and how much
// output had been printed. The browser only replays the JSON this writes.
//
//   java -cp <tracer classes> Tracer <program classpath> <main class> <out.json> [maxSteps] [stdinFile]
//
// The program classpath must contain BcTrace (the launcher that captures output). Compile the program with -g.
import com.sun.jdi.*;
import com.sun.jdi.connect.*;
import com.sun.jdi.event.*;
import com.sun.jdi.request.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;

public class Tracer {
    static final String[] EXCL = { "java.*", "javax.*", "jdk.*", "sun.*", "com.sun.*", "BcTrace" };
    static final int ITEMS = 12, HEAP_MAX = 60;

    static boolean user(ReferenceType t) {
        String n = t.name();
        if (n.contains("$$Lambda") || n.contains("$Proxy")) return false;
        for (String e : EXCL) if (e.endsWith("*") ? n.startsWith(e.substring(0, e.length() - 1)) : n.equals(e)) return false;
        return true;
    }

    final VirtualMachine vm;
    final String mainClass;
    final int max;
    final List<String> steps = new ArrayList<>();
    final Map<Long, String> labels = new HashMap<>();
    final Map<String, Integer> counters = new HashMap<>();
    final java.io.ByteArrayOutputStream outBytes = new java.io.ByteArrayOutputStream();
    boolean truncated;
    String error;
    ThreadReference mainThread;

    Tracer(VirtualMachine vm, String mainClass, int max) { this.vm = vm; this.mainClass = mainClass; this.max = max; }

    public static void main(String[] a) throws Exception {
        String cp = a[0], main = a[1], outFile = a[2];
        int max = a.length > 3 ? Integer.parseInt(a[3]) : 500;
        String stdin = a.length > 4 ? a[4] : null;
        LaunchingConnector lc = Bootstrap.virtualMachineManager().defaultConnector();
        Map<String, Connector.Argument> args = lc.defaultArguments();
        args.get("main").setValue("BcTrace " + main + (stdin != null ? " " + stdin : ""));
        args.get("options").setValue("-cp " + cp + " -Dfile.encoding=UTF-8 -Xshare:auto");
        VirtualMachine vm = lc.launch(args);
        drain(vm.process().getInputStream());
        drain(vm.process().getErrorStream());
        Tracer t = new Tracer(vm, main, max);
        t.run();
        Files.writeString(Path.of(outFile), t.json(), StandardCharsets.UTF_8);
    }

    static void drain(java.io.InputStream in) {
        Thread th = new Thread(() -> { try { in.transferTo(java.io.OutputStream.nullOutputStream()); } catch (Exception e) { } });
        th.setDaemon(true);
        th.start();
    }

    void run() throws Exception {
        EventRequestManager erm = vm.eventRequestManager();
        ClassPrepareRequest cpr = erm.createClassPrepareRequest();
        cpr.addClassFilter(mainClass);
        cpr.enable();
        EventQueue q = vm.eventQueue();
        boolean done = false;
        while (!done) {
            EventSet es = q.remove();
            for (Event e : es) {
                try {
                    if (e instanceof ClassPrepareEvent cpe && mainThread == null) {
                        mainThread = cpe.thread();
                        StepRequest sr = erm.createStepRequest(mainThread, StepRequest.STEP_LINE, StepRequest.STEP_INTO);
                        for (String x : EXCL) sr.addClassExclusionFilter(x);
                        sr.setSuspendPolicy(EventRequest.SUSPEND_EVENT_THREAD);
                        sr.enable();
                        MethodExitRequest mx = erm.createMethodExitRequest();
                        mx.addThreadFilter(mainThread);
                        for (String x : EXCL) mx.addClassExclusionFilter(x);
                        mx.setSuspendPolicy(EventRequest.SUSPEND_EVENT_THREAD);
                        mx.enable();
                        ExceptionRequest er = erm.createExceptionRequest(null, true, true);
                        er.addThreadFilter(mainThread);
                        er.setSuspendPolicy(EventRequest.SUSPEND_EVENT_THREAD);
                        er.enable();
                        ClassType bt = (ClassType) vm.classesByName("BcTrace").get(0);
                        BreakpointRequest bp = erm.createBreakpointRequest(bt.methodsByName("done").get(0).location());
                        bp.setSuspendPolicy(EventRequest.SUSPEND_EVENT_THREAD);
                        bp.enable();
                        cpr.disable();
                    } else if (e instanceof StepEvent se) {
                        record("line", se.thread(), null, null);
                    } else if (e instanceof MethodExitEvent me) {
                        Method m = me.method();
                        if (user(m.declaringType()) && !m.returnTypeName().equals("void") && !m.isConstructor() && !m.isStaticInitializer())
                            record("return", me.thread(), me.returnValue(), null);
                    } else if (e instanceof ExceptionEvent ee) {
                        Location cl = ee.catchLocation();
                        String cn = cl == null ? "" : cl.declaringType().name();
                        boolean escapes = cl == null || cn.startsWith("jdk.internal.reflect") || cn.startsWith("java.lang.reflect") || cn.equals("BcTrace");
                        if (escapes) record("exception", ee.thread(), null, describe(ee.exception()));
                        else if (user(cl.declaringType())) record("throw", ee.thread(), null, describe(ee.exception()) + " → caught at line " + cl.lineNumber());
                    } else if (e instanceof BreakpointEvent) {
                        readOut();
                        done = true;
                    } else if (e instanceof VMDeathEvent || e instanceof VMDisconnectEvent) {
                        done = true;
                    }
                } catch (VMDisconnectedException x) {
                    done = true;
                }
            }
            if (steps.size() >= max) { truncated = true; done = true; }
            if (!done) es.resume();
        }
        try { vm.exit(0); } catch (Exception ignored) { }
    }

    String describe(ObjectReference ex) {
        String msg = null;
        Field f = ex.referenceType().fieldByName("detailMessage");
        if (f != null && ex.getValue(f) instanceof StringReference s) msg = s.value();
        return ex.referenceType().name() + (msg != null ? ": " + msg : "");
    }

    void readOut() {
        ClassType bt = (ClassType) vm.classesByName("BcTrace").get(0);
        ObjectReference baos = (ObjectReference) bt.getValue(bt.fieldByName("OUT"));
        ReferenceType rt = baos.referenceType();
        int count = ((IntegerValue) baos.getValue(rt.fieldByName("count"))).value();
        int have = outBytes.size();
        if (count > have) {
            ArrayReference buf = (ArrayReference) baos.getValue(rt.fieldByName("buf"));
            for (Value v : buf.getValues(have, count - have)) outBytes.write(((ByteValue) v).value());
        }
    }

    int outChars() { return new String(outBytes.toByteArray(), StandardCharsets.UTF_8).replace("\r\n", "\n").length(); }

    // ---------------------------------------------------------------- one step
    Map<String, String> heap;

    void record(String ev, ThreadReference th, Value ret, String exc) throws Exception {
        List<StackFrame> all = th.frames();
        List<StackFrame> uf = new ArrayList<>();
        for (int i = all.size() - 1; i >= 0; i--) if (user(all.get(i).location().declaringType())) uf.add(all.get(i));
        if (uf.isEmpty()) return;
        readOut();
        heap = new LinkedHashMap<>();
        StringBuilder fr = new StringBuilder("[");
        String statics = statics();
        if (statics != null) fr.append(statics);
        for (StackFrame f : uf) {
            if (fr.length() > 1) fr.append(',');
            Location loc = f.location();
            Method m = loc.method();
            StringBuilder vars = new StringBuilder("[");
            ObjectReference self = m.isStatic() || m.isNative() ? null : f.thisObject();
            if (self != null) vars.append("[\"this\",").append(val(self)).append(']');
            try {
                List<LocalVariable> lv = f.visibleVariables();
                Map<LocalVariable, Value> vals = f.getValues(lv);
                for (LocalVariable v : lv) {
                    if (v.isArgument() && m.name().equals("main") && v.name().equals("args")) continue; // always an empty String[] here
                    if (vars.length() > 1) vars.append(',');
                    vars.append('[').append(q(v.name())).append(',').append(val(vals.get(v))).append(']');
                }
            } catch (AbsentInformationException ignored) { }
            vars.append(']');
            fr.append("{\"name\":").append(q(frameName(m))).append(",\"line\":").append(loc.lineNumber()).append(",\"vars\":").append(vars).append('}');
        }
        fr.append(']');
        StringBuilder s = new StringBuilder();
        s.append("{\"line\":").append(uf.get(uf.size() - 1).location().lineNumber()).append(",\"ev\":").append(q(ev));
        if (ev.equals("return")) s.append(",\"ret\":").append(val(ret));
        if (exc != null) s.append(",\"exc\":").append(q(exc));
        s.append(",\"frames\":").append(fr).append(",\"heap\":{");
        boolean first = true;
        for (Map.Entry<String, String> h : heap.entrySet()) {
            if (h.getValue() == null) continue;
            if (!first) s.append(',');
            first = false;
            s.append(q(h.getKey())).append(':').append(h.getValue());
        }
        s.append("},\"o\":").append(outChars()).append('}');
        steps.add(s.toString());
    }

    String statics() {
        List<ReferenceType> ts = new ArrayList<>();
        for (ReferenceType t : vm.allClasses()) if (t.isPrepared() && user(t) && !(t instanceof ArrayType)) ts.add(t);
        ts.sort(Comparator.comparing(ReferenceType::name));
        StringBuilder vars = new StringBuilder("[");
        for (ReferenceType t : ts) {
            boolean isEnum = t instanceof ClassType ct && ct.isEnum();
            for (Field f : t.fields()) {
                if (!f.isStatic() || f.isSynthetic() || f.name().startsWith("$")) continue;
                if (isEnum && f.isEnumConstant()) continue;
                if (vars.length() > 1) vars.append(',');
                vars.append('[').append(q(simple(t.name()) + "." + f.name())).append(',').append(val(t.getValue(f))).append(']');
            }
        }
        if (vars.length() == 1) return null;
        return "{\"name\":\"static fields\",\"statics\":true,\"vars\":" + vars + "]}";
    }

    static String simple(String n) {
        n = n.substring(n.lastIndexOf('.') + 1);
        int d = n.lastIndexOf('$');
        if (d >= 0 && d + 1 < n.length() && !Character.isDigit(n.charAt(d + 1))) n = n.substring(d + 1);
        return n;
    }

    static String frameName(Method m) {
        String c = simple(m.declaringType().name()), n = m.name();
        if (n.equals("<init>")) return "new " + c;
        if (n.equals("<clinit>")) return "static init " + c;
        if (n.startsWith("lambda$")) { String[] p = n.split("\\$"); return "lambda in " + (p.length > 1 ? p[1] : "?"); }
        return c + "." + n;
    }

    // ---------------------------------------------------------------- values
    String label(ObjectReference o) {
        return labels.computeIfAbsent(o.uniqueID(), id -> {
            String t = typeName(o);
            int k = counters.merge(t, 1, Integer::sum);
            return t + "#" + k;
        });
    }

    static String typeName(ObjectReference o) {
        ReferenceType t = o.referenceType();
        if (t.name().contains("$$Lambda")) return "lambda";
        if (t instanceof ArrayType) { String n = t.name(); int b = n.indexOf('['); return simple(n.substring(0, b)) + n.substring(b); }
        return simple(t.name());
    }

    String val(Value v) {
        if (v == null) return "{\"v\":\"null\"}";
        if (v instanceof CharValue c) return "{\"v\":" + q("'" + c.value() + "'") + "}";
        if (v instanceof LongValue l) return "{\"v\":" + q(l.value() + "L") + "}";
        if (v instanceof FloatValue f) return "{\"v\":" + q(f.value() + "f") + "}";
        if (v instanceof PrimitiveValue p) return "{\"v\":" + q(p.toString()) + "}";
        ObjectReference o = (ObjectReference) v;
        String key = label(o);
        if (!heap.containsKey(key)) {
            if (heap.size() >= HEAP_MAX) return "{\"v\":" + q(key + " …") + "}";
            heap.put(key, null);
            String body;
            try { body = obj(o); } catch (Exception e) { body = "{\"t\":" + q(typeName(o)) + ",\"k\":\"val\",\"repr\":\"(cannot inspect)\"}"; }
            heap.put(key, body);
        }
        return "{\"ref\":" + q(key) + "}";
    }

    Value f(ObjectReference o, String name) {
        Field fl = o.referenceType().fieldByName(name);
        return fl == null ? null : o.getValue(fl);
    }
    int i(ObjectReference o, String name) { Value v = f(o, name); return v instanceof IntegerValue iv ? iv.value() : 0; }

    String seq(String t, List<String> items, int total, String extra) {
        StringBuilder s = new StringBuilder("{\"t\":" + q(t) + ",\"k\":\"seq\",\"items\":[");
        for (int k = 0; k < Math.min(ITEMS, items.size()); k++) { if (k > 0) s.append(','); s.append(items.get(k)); }
        return s.append("],\"more\":").append(Math.max(0, total - ITEMS)).append(extra == null ? "" : extra).append('}').toString();
    }
    String map(String t, List<String[]> items, int total, String extra) {
        StringBuilder s = new StringBuilder("{\"t\":" + q(t) + ",\"k\":\"map\",\"items\":[");
        for (int k = 0; k < Math.min(ITEMS, items.size()); k++) { if (k > 0) s.append(','); s.append('[').append(items.get(k)[0]).append(',').append(items.get(k)[1]).append(']'); }
        return s.append("],\"more\":").append(Math.max(0, total - ITEMS)).append(extra == null ? "" : extra).append('}').toString();
    }
    static String repr(String t, String r) { return "{\"t\":" + q(t) + ",\"k\":\"val\",\"repr\":" + q(r) + "}"; }

    String obj(ObjectReference o) {
        ReferenceType rt = o.referenceType();
        String n = rt.name(), t = typeName(o);
        if (o instanceof StringReference s) return "{\"t\":\"String\",\"k\":\"str\",\"v\":" + q(lit(s.value())) + "}";
        if (o instanceof ArrayReference a) {
            int len = a.length();
            List<String> items = new ArrayList<>();
            for (Value v : a.getValues(0, Math.min(ITEMS, len))) items.add(val(v));
            return seq(t, items, len, ",\"len\":" + len);
        }
        switch (n) {
            case "java.lang.Integer", "java.lang.Long", "java.lang.Short", "java.lang.Byte", "java.lang.Double", "java.lang.Float", "java.lang.Boolean", "java.lang.Character":
                return repr(t, String.valueOf(f(o, "value")).replace("'", ""));
            case "java.lang.StringBuilder", "java.lang.StringBuffer": {
                ArrayReference b = (ArrayReference) f(o, "value");
                int count = i(o, "count");
                Value cv = f(o, "coder");
                boolean utf16 = cv instanceof ByteValue bv && bv.value() == 1;
                byte[] raw = new byte[utf16 ? count * 2 : count];
                List<Value> vs = b.getValues(0, raw.length);
                for (int k = 0; k < raw.length; k++) raw[k] = ((ByteValue) vs.get(k)).value();
                String str = new String(raw, utf16 ? StandardCharsets.UTF_16LE : StandardCharsets.ISO_8859_1);
                return "{\"t\":" + q(t) + ",\"k\":\"str\",\"v\":" + q(lit(str)) + ",\"cap\":" + (utf16 ? b.length() / 2 : b.length()) + "}";
            }
            case "java.util.ArrayList", "java.util.Vector": {
                ArrayReference ed = (ArrayReference) f(o, "elementData");
                int size = n.endsWith("Vector") ? i(o, "elementCount") : i(o, "size");
                List<String> items = new ArrayList<>();
                if (size > 0) for (Value v : ed.getValues(0, Math.min(ITEMS, size))) items.add(val(v));
                return seq(t, items, size, ",\"len\":" + size + ",\"cap\":" + ed.length());
            }
            case "java.util.Arrays$ArrayList": {
                ArrayReference a = (ArrayReference) f(o, "a");
                List<String> items = new ArrayList<>();
                for (Value v : a.getValues(0, Math.min(ITEMS, a.length()))) items.add(val(v));
                return seq("Arrays.asList", items, a.length(), ",\"len\":" + a.length());
            }
            case "java.util.ImmutableCollections$List12", "java.util.ImmutableCollections$Set12": {
                List<String> items = new ArrayList<>();
                Value e0 = f(o, "e0"), e1 = f(o, "e1");
                items.add(val(e0));
                if (e1 != null && !(e1 instanceof ObjectReference r && r.referenceType().name().equals("java.lang.Object"))) items.add(val(e1));
                return seq(n.contains("List") ? "List.of" : "Set.of", items, items.size(), null);
            }
            case "java.util.ImmutableCollections$ListN", "java.util.ImmutableCollections$SetN": {
                ArrayReference a = (ArrayReference) f(o, "elements");
                List<String> items = new ArrayList<>();
                int total = 0;
                for (Value v : a.getValues()) if (v != null || n.contains("List")) { total++; if (items.size() < ITEMS) items.add(val(v)); }
                return seq(n.contains("List") ? "List.of" : "Set.of", items, total, null);
            }
            case "java.util.ImmutableCollections$Map1":
                return map("Map.of", List.<String[]>of(new String[] { val(f(o, "k0")), val(f(o, "v0")) }), 1, null);
            case "java.util.ImmutableCollections$MapN": {
                ArrayReference a = (ArrayReference) f(o, "table");
                List<String[]> items = new ArrayList<>();
                List<Value> vs = a.getValues();
                int total = 0;
                for (int k = 0; k + 1 < vs.size(); k += 2) if (vs.get(k) != null) { total++; if (items.size() < ITEMS) items.add(new String[] { val(vs.get(k)), val(vs.get(k + 1)) }); }
                return map("Map.of", items, total, null);
            }
            case "java.util.LinkedList": {
                List<String> items = new ArrayList<>();
                int size = i(o, "size");
                Value node = f(o, "first");
                while (node instanceof ObjectReference nd && items.size() < ITEMS) { items.add(val(f(nd, "item"))); node = f(nd, "next"); }
                return seq(t, items, size, ",\"len\":" + size);
            }
            case "java.util.ArrayDeque": {
                ArrayReference el = (ArrayReference) f(o, "elements");
                int head = i(o, "head"), tail = i(o, "tail"), cap = el.length();
                List<String> items = new ArrayList<>();
                int size = (tail - head + cap) % cap;
                for (int k = 0; k < Math.min(size, ITEMS); k++) items.add(val(el.getValue((head + k) % cap)));
                return seq(t, items, size, ",\"len\":" + size);
            }
            case "java.util.HashMap", "java.util.LinkedHashMap":
                return hashMap(o, t);
            case "java.util.HashSet", "java.util.LinkedHashSet": {
                ObjectReference m = (ObjectReference) f(o, "map");
                List<String> items = new ArrayList<>();
                List<String[]> kv = new ArrayList<>();
                int size = entries(m, kv);
                for (String[] e : kv) items.add(e[0]);
                return seq(t, items, size, ",\"len\":" + size + ",\"set\":true");
            }
            case "java.util.TreeMap": {
                List<String[]> kv = new ArrayList<>();
                inorder(f(o, "root"), kv);
                return map(t, kv, i(o, "size"), null);
            }
            case "java.util.TreeSet": {
                Value m = f(o, "m");
                List<String[]> kv = new ArrayList<>();
                if (m instanceof ObjectReference mr && mr.referenceType().name().equals("java.util.TreeMap")) inorder(f(mr, "root"), kv);
                List<String> items = new ArrayList<>();
                for (String[] e : kv) items.add(e[0]);
                return seq(t, items, kv.size(), ",\"set\":true");
            }
            case "java.util.Optional": {
                Value v = f(o, "value");
                return v == null ? repr("Optional", "empty") : "{\"t\":\"Optional\",\"k\":\"obj\",\"items\":[[\"value\"," + val(v) + "]]}";
            }
            default:
        }
        if (n.contains("$$Lambda")) {
            StringBuilder cells = new StringBuilder("[");
            for (Field fl : rt.fields()) if (!fl.isStatic()) { if (cells.length() > 1) cells.append(','); cells.append("[").append(q("captured " + fl.name().replace("arg$", "#"))).append(',').append(val(o.getValue(fl))).append(']'); }
            String iface = rt instanceof ClassType ct && !ct.interfaces().isEmpty() ? simple(ct.interfaces().get(0).name()) : "lambda";
            return "{\"t\":\"lambda\",\"k\":\"fn\",\"name\":" + q("λ " + iface) + ",\"cells\":" + cells + "]}";
        }
        if (rt instanceof ClassType ct && isSub(ct, "java.lang.Enum")) {
            Value nm = f(o, "name");
            return repr(t, t + "." + (nm instanceof StringReference s ? s.value() : "?"));
        }
        if (rt instanceof ClassType ct && isSub(ct, "java.lang.Throwable")) return repr(t, describe(o));
        if (!user(rt)) return repr(t, t);
        // user object or record: its instance fields (including inherited ones from user superclasses)
        StringBuilder s = new StringBuilder("{\"t\":" + q(t) + ",\"k\":\"obj\"" + (rt instanceof ClassType ct && ct.superclass() != null && ct.superclass().name().equals("java.lang.Record") ? ",\"record\":true" : "") + ",\"items\":[");
        boolean first = true;
        for (Field fl : rt.allFields()) {
            if (fl.isStatic() || fl.isSynthetic() || !user(fl.declaringType())) continue;
            if (!first) s.append(',');
            first = false;
            s.append('[').append(q(fl.name())).append(',').append(val(o.getValue(fl))).append(']');
        }
        return s.append("]}").toString();
    }

    static boolean isSub(ClassType c, String name) {
        for (ClassType k = c; k != null; k = k.superclass()) if (k.name().equals(name)) return true;
        return false;
    }

    String hashMap(ObjectReference o, String t) {
        List<String[]> kv = new ArrayList<>();
        int size = entries(o, kv);
        Value tab = f(o, "table");
        int cap = tab instanceof ArrayReference a ? a.length() : 0;
        return map(t, kv, size, ",\"len\":" + size + ",\"cap\":" + cap);
    }

    // Fill kv with the map's entries in iteration order; returns the size.
    int entries(ObjectReference m, List<String[]> kv) {
        int size = i(m, "size");
        if (m.referenceType().name().equals("java.util.LinkedHashMap")) {
            Value e = f(m, "head");
            while (e instanceof ObjectReference er && kv.size() < ITEMS) { kv.add(new String[] { val(f(er, "key")), val(f(er, "value")) }); e = f(er, "after"); }
        } else if (f(m, "table") instanceof ArrayReference tab) {
            for (Value b : tab.getValues()) {
                Value e = b;
                while (e instanceof ObjectReference er && kv.size() < ITEMS) { kv.add(new String[] { val(f(er, "key")), val(f(er, "value")) }); e = f(er, "next"); }
                if (kv.size() >= ITEMS) break;
            }
        }
        return size;
    }

    void inorder(Value n, List<String[]> kv) {
        if (!(n instanceof ObjectReference e) || kv.size() >= ITEMS) return;
        inorder(f(e, "left"), kv);
        if (kv.size() < ITEMS) kv.add(new String[] { val(f(e, "key")), val(f(e, "value")) });
        inorder(f(e, "right"), kv);
    }

    // ---------------------------------------------------------------- JSON
    static String lit(String s) {
        if (s.length() > 60) s = s.substring(0, 57) + "…";
        return "\"" + s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n").replace("\t", "\\t") + "\"";
    }

    static String q(String s) {
        StringBuilder b = new StringBuilder("\"");
        for (char c : s.toCharArray()) {
            switch (c) {
                case '"' -> b.append("\\\"");
                case '\\' -> b.append("\\\\");
                case '\n' -> b.append("\\n");
                case '\r' -> b.append("\\r");
                case '\t' -> b.append("\\t");
                default -> { if (c < 0x20) b.append(String.format("\\u%04x", (int) c)); else b.append(c); }
            }
        }
        return b.append('"').toString();
    }

    String json() {
        StringBuilder s = new StringBuilder("{\"steps\":[\n");
        for (int k = 0; k < steps.size(); k++) { if (k > 0) s.append(",\n"); s.append(steps.get(k)); }
        s.append("\n],\"out\":").append(q(new String(outBytes.toByteArray(), StandardCharsets.UTF_8).replace("\r\n", "\n")));
        s.append(",\"truncated\":").append(truncated);
        if (error != null) s.append(",\"error\":").append(q(error));
        return s.append("}\n").toString();
    }
}
