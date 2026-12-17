// title: Exceptions unwind frames
// throw leaves the current frame at once; frames are popped until a matching catch. finally always runs.
static int parse(String s) {
    return Integer.parseInt(s);
}

static int safeParse(String s) {
    try {
        return parse(s);
    } catch (NumberFormatException e) {
        System.out.println("bad: " + s);
        return -1;
    } finally {
        System.out.println("checked " + s);
    }
}

int x = safeParse("42");
int y = safeParse("4two");
System.out.println(x + y);
