export default {
'git-model': [
  ['m', 'What does a blob contain?', ['Name and content of a file', 'Only the content of a file', 'A list of changes', 'A folder'], 1, 'The name is in the tree.'],
  ['m', 'Where does the name (hash) of a Git object come from?', ['From its type, length and content', 'From the time', 'From a counter on the server', 'From chance'], 0, 'Same content, same name everywhere.'],
  ['m', 'What does a commit store?', ['Only changed lines', 'Only changed files', 'A pointer to a complete tree, parents, author, message', 'The branch name'], 2, 'A diff is calculated when it is shown.'],
  ['m', 'What does `git add` do?', ['Uploads the file', 'Creates a commit', 'Watches the file permanently', 'Puts the current content into the index'], 3, 'Later edits need another `add`.'],
  ['m', 'What is in `.git/refs/heads/main`?', ['All files of main', 'The hash of a commit', 'The name of the author', 'A list of commits'], 1, 'That is all a branch is.'],
  ['m', 'What does `HEAD` normally point to?', ['The current branch', 'The first commit', 'The server', 'The index'], 0, '`ref: refs/heads/main`.'],
  ['m', 'What does “detached HEAD” mean?', ['The repository is damaged', 'There is no commit', '`HEAD` points directly to a commit, not to a branch', 'The server is not reachable'], 2, 'Create a branch if you want to keep new commits.'],
  ['m', 'What does `git diff` show without arguments?', ['Index ↔ last commit', 'Local ↔ server', 'All new files', 'Working tree ↔ index'], 3, 'After `git add` it is therefore empty.'],
  ['m', 'Which command shows exactly what goes into the next commit?', ['`git diff`', '`git diff --staged`', '`git log`', '`git show`'], 1, 'It compares index and last commit.'],
  ['m', 'What does `git log main..feature` show?', ['Commits reachable from feature but not from main', 'All commits of both', 'Commits only on main', 'The merge base'], 0, '“What is new on feature?”'],
  ['m', 'What does `HEAD~2` mean?', ['The second parent', 'Two branches', 'The commit two steps back', 'The state two days ago'], 2, 'The second parent of a merge is `HEAD^2`.'],
  ['m', 'Why does Git not save empty folders?', ['A bug', 'For security', 'They are too small', 'A tree lists entries; without a file there is nothing'], 3, 'Hence the custom of `.gitkeep`.'],
  ['m', 'How does Git recognise renamed files?', ['It stores the renaming', 'By similarity of the contents when displaying', 'By the date', 'By the inode'], 1, 'So move and change in separate commits.'],
  ['m', 'What does `MM` mean in `git status --short`?', ['Changed in the index and again in the working tree', 'Merge conflict', 'Moved twice', 'Main merged'], 0, 'The first column is the index, the second the working tree.'],
  ['m', 'Two files have the same content. How many blobs result?', ['2', '0', '1', 'Depends on the folder'], 2, 'The hash is identical.'],
  ['m', 'What is the difference between a tag and a branch?', ['Tags are larger', 'A branch is fixed', 'None', 'A tag stays where it is, a branch moves with commits'], 3, 'An annotated tag is an object as well.'],
  ['m', 'What happens to a commit that no branch reaches any more?', ['It is deleted immediately', 'It stays for weeks and can be found by the reflog', 'It moves to the server', 'It becomes a tag'], 1, '`git gc` removes it later.'],
  ['m', 'What is **not** recoverable?', ['Changes never added or committed, after `git restore`', 'A deleted branch', 'An amended commit', 'A commit removed by `reset --hard`'], 0, 'What Git has never seen it cannot give back.'],
  ['m', 'What does `git add -p` allow?', ['Pushing', 'Packing', 'Adding single sections of a file', 'Adding protected files'], 2, 'So one session gives several commits, each with one topic.'],
  ['m', 'Which hash function is planned as the default for new repositories in Git 3?', ['MD5', 'SHA-1', 'CRC32', 'SHA-256'], 3, 'SHA-1 is regarded as broken for signatures.'],
  ['o', `Map<String, String> store = new HashMap<>();
for (String content : List.of("hello", "hello", "bye")) store.put(Integer.toHexString(content.hashCode()), content);
System.out.println(store.size());`, ['3', '2', '1', '0'], 1, 'Same content, same key: stored once.'],
  ['o', `byte[] body = "hello\\n".getBytes();
String head = "blob " + body.length + "\\0";
System.out.println(head.length() + " " + body.length);`, ['7 6', '8 6', '6 5', '7 5'], 0, '`blob`, space, `6`, zero byte: 7 characters.'],
  ['o', `Map<String, String> parent = new HashMap<>();
parent.put("c", "b"); parent.put("b", "a");
String at = "c";
for (int i = 0; i < 2; i++) at = parent.get(at);
System.out.println(at);`, ['b', 'c', 'a', 'null'], 2, 'Two steps along the first parent: that is `c~2`.'],
  ['o', `Map<String, String> refs = new TreeMap<>(Map.of("main", "c1"));
String head = "main";
refs.put("feature", refs.get(head));
head = "feature";
refs.put(head, "c2");
System.out.println(refs);`, ['{feature=c1, main=c2}', '{feature=c2, main=c2}', '{main=c1}', '{feature=c2, main=c1}'], 3, 'A new branch, switching, a commit: only the current pointer moves.'],
  ['o', `Set<String> main = Set.of("a", "b", "c"), feature = Set.of("a", "b", "x", "y");
Set<String> range = new TreeSet<>(feature);
range.removeAll(main);
System.out.println(range);`, ['[a, b]', '[x, y]', '[c]', '[c, x, y]'], 1, '`main..feature`: on feature, not on main.'],
  ['o', `String commit = "f", index = "f", work = "f";
work = "fx"; index = work; work = "fxy";
System.out.println((index.equals(commit) ? " " : "M") + (work.equals(index) ? " " : "M"));`, ['MM', 'M ', ' M', '??'], 0, 'Changed, added, changed again.'],
  ['o', `String index = "v1", work = "v2";
String commit = index;
System.out.println(commit + " " + work);`, ['v2 v2', 'v1 v1', 'v1 v2', 'v2 v1'], 2, 'A commit takes the index; the working tree stays as it is.'],
  ['o', `SortedMap<String, String> tree = new TreeMap<>();
tree.put("b.txt", "ce01"); tree.put("a.txt", "ce01");
System.out.println(tree.keySet() + " " + new HashSet<>(tree.values()).size());`, ['[b.txt, a.txt] 2', '[a.txt, b.txt] 2', '[b.txt, a.txt] 1', '[a.txt, b.txt] 1'], 3, 'Two names, sorted, for one blob.'],
  ['o', `public class Main {
    record Commit(String tree, String parent, String message) { }
    public static void main(String[] args) {
        Commit a = new Commit("t1", null, "first"), b = new Commit("t1", null, "First");
        System.out.println(a.equals(b) + " " + a.tree().equals(b.tree()));
    }
}`, ['true true', 'false true', 'false false', 'true false'], 1, 'After an amend of the message: a new commit, the same tree.'],
  ['o', `Set<String> main = Set.of("a", "b", "c"), feature = Set.of("a", "b", "x");
Set<String> only = new TreeSet<>(main);
only.addAll(feature);
only.removeIf(c -> main.contains(c) && feature.contains(c));
System.out.println(only);`, ['[c, x]', '[a, b]', '[x]', '[a, b, c, x]'], 0, '`main...feature`: on only one of the two.'],
  ['o', `List<String> old = List.of("1", "2", "3", "4"), now = List.of("1", "2", "9", "8");
long same = now.stream().filter(old::contains).count();
System.out.println(100 * same / old.size() >= 50 ? "rename" : "delete + add");`, ['delete + add', '50', 'rename', '2'], 2, 'From 50 % on Git assumes a rename.'],
  ['o', `Map<String, List<String>> parents = Map.of("m", List.of("a", "x"), "a", List.of("r"), "x", List.of("r"), "r", List.of());
Set<String> seen = new TreeSet<>();
Deque<String> todo = new ArrayDeque<>(List.of("m"));
while (!todo.isEmpty()) { String c = todo.pop(); if (seen.add(c)) todo.addAll(parents.get(c)); }
System.out.println(seen);`, ['[a, m, r]', '[m]', '[a, m, r, r, x]', '[a, m, r, x]'], 3, 'All that is reachable from the merge commit.'],
  ['t', 'Which objects does Git store, and how are they connected?', 'There are four. A blob is the content of a file without its name. A tree describes a folder: per entry mode, name and hash of a blob or another tree. A commit contains the hash of the topmost tree, the hashes of its parents, author, committer, time and message. An annotated tag points to a commit and has its own author, message and perhaps a signature.\nEach object is named by the hash of its content. So a commit fixes the whole state of the project and, through the parent, the whole history: if a byte changed anywhere, all the following hashes would differ. Same contents are stored only once. Beside the objects are references: branches, tags, HEAD, remote branches; they are only names for hashes. All commands are operations on these two: create objects, move references. In packfiles, similar objects are saved as differences to save space.'],
  ['t', 'What is the index, and why does Git have it?', 'The index is the draft of the next commit: a list of all files with the hash of their contents. git add writes the content as a blob and updates the entry, git commit turns the index into trees and a commit. So the commit takes exactly the index and not what is in the editor.\nIts use is choice. I can work on several things and still make commits with one topic each, by adding files or single sections with git add -p. During a merge the index holds the conflicting versions. And git diff --staged lets me check what goes in before I commit. For beginners the additional step is confusing, especially when a file is edited again after add: then it exists in three versions. git commit -a skips the step for known files, but misses new ones. I use the index deliberately, as small commits make reviews, revert and bisect easier.'],
  ['t', 'Why are commits unchangeable, and what does amend do then?', 'The name of a commit is the hash of its content, and the content includes tree, parent, author, times and message. If any of it changes, the hash changes, and by definition it is another commit. Hence nothing can be edited afterwards, not even by an administrator, without it being noticed by everyone who knows the old hash.\ngit commit --amend creates a new commit with the current index and the same parent, and moves the branch to it. The old one no longer belongs to any branch, but remains in the store and can be found by the reflog. Rebase does the same for a series of commits: since the parent changes, every hash changes. That explains the rule not to rewrite published commits: colleagues still have the old ones, and both histories exist side by side. Locally, before pushing, rewriting is harmless and useful for tidying up.'],
  ['t', 'What is a branch really, and what follows from that?', 'A branch is a reference, a name for the hash of one commit; as a file it has 41 bytes. When I commit, the new commit gets the current one as its parent, and the reference moves on. HEAD says which branch is current. There is no copy of files and no list of commits; what “belongs” to a branch is whatever is reachable over the parents.\nFrom this follows: creating and deleting is immediate and costs nothing. Deleting a branch removes only the name; the commits remain for a time. A commit can belong to several branches. Git does not store from which branch another one was made; it computes the merge base. A fast-forward is nothing but moving a pointer. And remote branches such as origin/main are also only local references that are updated by fetch; so they can be out of date.'],
  ['t', 'Explain the output of git status and which diff you use when.', 'git status compares three states. “Changes to be committed” are differences between the last commit and the index, “Changes not staged” those between index and working tree, “Untracked files” those Git does not know. In the short form, the first column stands for the index, the second for the working tree: “M ” added, “ M” only changed, “MM” both, “??” new, “UU” conflict.\nThere are fitting diffs. git diff shows what I have not added yet. git diff --staged shows what goes into the commit; I look at it every time. git diff HEAD shows both together. git diff main... shows what my branch has changed since the branch point, as in a pull request. New files appear in none of these until they are added; for that, status is needed. Typical confusion: after git add, git diff is empty, but nothing is lost.'],
  ['t', 'How does Git handle renamed files?', 'It does not store renames. A commit contains only the tree after the change: the old name is gone, a new one is there. When displaying, Git compares deleted and added files and assumes a rename from 50 percent similarity on. If the content is unchanged, the blob is even identical and recognition certain.\nThe practical consequences: if a class is moved and heavily rewritten in one commit, the recognition fails, the log ends there and blame shows everything as new. So I make two commits, first only the move with adjusted imports, then the change. The log follows one file with --follow. In reviews the move is then recognised as such and does not disturb. When squash merging, both commits become one again; for large moves I therefore use a separate pull request. The same applies for conversions from Java to Kotlin.'],
  ['t', 'What should a good commit look like?', 'It has one topic, and the project builds with it and passes its tests. Refactoring, behaviour and formatting are separate. The size follows from the topic, not from the hours: five lines may be a good commit, and a mechanical rename across 200 files as well.\nThe message has a short subject in the imperative, such as “Reject orders without items”, up to about 50 to 70 characters, then an empty line and the reason: what was the problem, why this solution, which alternatives were dropped, plus the ticket number. What was changed is visible in the diff; why is not. In three years, git blame leads to exactly this text. Before committing I look at git diff --staged and remove debug output. While working I commit often and carelessly, and tidy up before the pull request by interactive rebase. If the team squashes, the description of the pull request must have this quality.'],
  ['t', 'Why does a repository become large, and what can one do about it?', 'Text is no problem: unchanged files share a blob, and in packfiles similar versions are stored as differences. Large binaries are: JARs, videos, database dumps, images that change often. They can hardly be compressed as a difference, and each version stays in the history, even after deleting. Everyone who clones gets them all.\nPrevention: .gitignore for build results, a limit on file size on the server or in a hook, artefacts in a repository manager, large sources in Git LFS. Diagnosis: git count-objects -vH, and list the largest objects by git rev-list and cat-file. Repair: git filter-repo removes files from the whole history, but all hashes from then on change, so everybody has to clone again and open branches must be moved. In pipelines a shallow clone or a filter without blobs helps; however, tools that need the history, such as Sonar or versioning by tags, then need more depth.'],
  ['t', 'A colleague says their work has disappeared. How do you help?', 'First: do nothing more, no gc, no further reset. Then ask: was it committed, added or only edited? If committed, it is there. git reflog shows all positions of HEAD in recent weeks; I look for the commit before the mistake and create a branch on it: git branch rescue hash. For a deleted branch the same applies. If the terminal is still open, the hash is often there.\nIf it was only added, the blob exists without a name: git fsck --lost-found lists it, and git cat-file -p shows the contents. If it was only edited, Git cannot help, but the local history of IntelliJ often can, as it saves changes independently of Git. git stash list should also be checked, and whether they are simply on another branch or in another worktree. At the end I explain what happened and recommend small, frequent commits; a commit costs nothing and can be tidied up later.'],
  ['t', 'What is a detached HEAD, and how do you deal with it?', 'Normally HEAD points to a branch and the branch to a commit. If I check out a commit, a tag or a remote branch directly, HEAD contains the hash itself. I can look around, build, test and also commit. New commits have the right parent, but no branch moves along. When I switch away, no name leads there any more; Git warns and shows the hash.\nIf I want to keep the work, git switch -c name creates a branch at the place, also afterwards with the hash from the reflog. If I only want to look, I go back by git switch -, and that was it. The state occurs on purpose during rebase, bisect and in most pipelines, which check out a commit. There, tools that ask for the branch name get “HEAD”; one must then take the name from a variable of the CI system.'],
  ['c', 'A content-addressed store', 'Write `class Store` with `String put(String type, String content)` and `String get(String id)`. The id is the SHA-1 (hex, lower case) of `type + " " + number of bytes in UTF-8 + "\\0" + content`. `get` accepts a prefix of at least 4 characters if it is unique; unknown → `NoSuchElementException`, ambiguous or too short → `IllegalArgumentException`. `int size()`.', `import java.util.*;
class Store {
    private final Map<String, String> objects = new HashMap<>();
    String put(String type, String content) { String id = Integer.toHexString(content.hashCode()); objects.put(id, content); return id; }
    String get(String id) { return objects.get(id); }
    int size() { return objects.size(); }
}`, `Store s = new Store();
checkEq("ce013625030ba8dba906f756967f9e9ca394464a", s.put("blob", "hello\\n"), "like git hash-object");
checkEq("ce013625030ba8dba906f756967f9e9ca394464a", s.put("blob", "hello\\n"), "again");
checkEq(1, s.size(), "stored once");
checkEq("hello\\n", s.get("ce01"), "prefix");
String umlaut = s.put("blob", "ü");
check(!umlaut.equals(s.put("tree", "ü")), "the type counts");
checkEq("ü", s.get(umlaut), "bytes, not characters");
int bad = 0;
try { s.get("ce0"); } catch (IllegalArgumentException e) { bad++; }
try { s.get("ffffffff"); } catch (NoSuchElementException e) { bad++; }
checkEq(2, bad, "too short, unknown");
Map<String, String> first = new HashMap<>(); String a = null, b = null;
for (int i = 0; b == null; i++) { String id = s.put("blob", "n" + i); String o = first.putIfAbsent(id.substring(0, 4), id); if (o != null) { a = o; b = id; } }
boolean ambiguous = false; try { s.get(b.substring(0, 4)); } catch (IllegalArgumentException e) { ambiguous = true; }
check(ambiguous, "ambiguous prefix");`, `import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;
class Store {
    private final TreeMap<String, String> objects = new TreeMap<>();
    String put(String type, String content) {
        byte[] body = content.getBytes(StandardCharsets.UTF_8);
        try {
            MessageDigest sha = MessageDigest.getInstance("SHA-1");
            sha.update((type + " " + body.length + "\\0").getBytes(StandardCharsets.UTF_8));
            String id = HexFormat.of().formatHex(sha.digest(body));
            objects.put(id, content);
            return id;
        } catch (NoSuchAlgorithmException e) { throw new IllegalStateException(e); }
    }
    String get(String id) {
        if (id.length() < 4) throw new IllegalArgumentException("prefix too short: " + id);
        String found = null;
        for (String key : objects.tailMap(id).keySet()) {
            if (!key.startsWith(id)) break;
            if (found != null) throw new IllegalArgumentException("ambiguous: " + id);
            found = key;
        }
        if (found == null) throw new NoSuchElementException(id);
        return objects.get(found);
    }
    int size() { return objects.size(); }
}`],
  ['c', 'git status', 'Write `class Status` with `static List<String> shortStatus(Map<String, String> commit, Map<String, String> index, Map<String, String> work)` (name → content). Per file one line `XY name`, sorted by name: X compares commit → index (`A`, `M`, `D` or space), Y compares index → working tree (`M`, `D` or space). Only in the working tree: `?? name`. A file deleted from the index but still in the working tree gives **two** lines: first `D  name`, then `?? name`. Unchanged files do not appear.', `import java.util.*;
class Status {
    static List<String> shortStatus(Map<String, String> commit, Map<String, String> index, Map<String, String> work) {
        List<String> out = new ArrayList<>();
        for (String f : work.keySet()) if (!work.get(f).equals(commit.get(f))) out.add("M " + f);
        return out;
    }
}`, `checkEq(List.of(" M a", "M  b", "MM c", "A  d", "?? e", " D f", "D  g", "AM h", "D  i", "?? i"), Status.shortStatus(
    Map.of("a", "1", "b", "1", "c", "1", "f", "1", "g", "1", "i", "1", "z", "1"),
    Map.of("a", "1", "b", "2", "c", "2", "d", "1", "f", "1", "h", "1", "z", "1"),
    Map.of("a", "2", "b", "2", "c", "3", "d", "1", "e", "1", "h", "2", "i", "1", "z", "1")), "all cases");
checkEq(List.of(), Status.shortStatus(Map.of("a", "1"), Map.of("a", "1"), Map.of("a", "1")), "clean");`, `import java.util.*;
class Status {
    static List<String> shortStatus(Map<String, String> commit, Map<String, String> index, Map<String, String> work) {
        TreeSet<String> names = new TreeSet<>(commit.keySet());
        names.addAll(index.keySet()); names.addAll(work.keySet());
        List<String> out = new ArrayList<>();
        for (String f : names) {
            String c = commit.get(f), i = index.get(f), w = work.get(f);
            char x = c == null && i != null ? 'A' : c != null && i == null ? 'D' : Objects.equals(c, i) ? ' ' : 'M';
            char y = i == null ? ' ' : w == null ? 'D' : i.equals(w) ? ' ' : 'M';
            if (x != ' ' || y != ' ') out.add("" + x + y + " " + f);
            if (i == null && w != null) out.add("?? " + f);
        }
        return out;
    }
}`],
  ['c', 'Resolve a revision', 'Write `class Revs` with constructor `(Map<String, List<String>> parents, Map<String, String> refs)` and `String resolve(String rev)`. Allowed: a ref name or a commit id, followed by any number of `~`, `~n`, `^`, `^n`. `~n` = n times the first parent, `^n` = the n-th parent (`^` = `^1`). If there is no such commit → `IllegalArgumentException`.', `import java.util.*;
class Revs {
    private final Map<String, List<String>> parents; private final Map<String, String> refs;
    Revs(Map<String, List<String>> parents, Map<String, String> refs) { this.parents = parents; this.refs = refs; }
    String resolve(String rev) {
        String at = refs.getOrDefault(rev.split("~")[0], rev);
        return rev.contains("~") ? parents.get(at).get(0) : at;
    }
}`, `Revs r = new Revs(Map.of("m", List.of("a2", "x2"), "a2", List.of("a1"), "a1", List.of("root"), "x2", List.of("x1"), "x1", List.of("a1"), "root", List.of()),
    Map.of("HEAD", "m", "feature", "x2"));
checkEq("m", r.resolve("HEAD"), "ref");
checkEq("x1", r.resolve("x1"), "id");
checkEq("a2", r.resolve("HEAD~"), "~");
checkEq("root", r.resolve("HEAD~3"), "~3");
checkEq("x2", r.resolve("HEAD^2"), "^2");
checkEq("x1", r.resolve("HEAD^2~1"), "combined");
checkEq("a1", r.resolve("HEAD^^"), "^^");
checkEq("a1", r.resolve("feature~2"), "feature~2");
int bad = 0; for (String s : List.of("HEAD~4", "HEAD^3", "nothing", "HEAD~x", "a2^2")) try { r.resolve(s); } catch (IllegalArgumentException e) { bad++; }
checkEq(5, bad, "does not exist");`, `import java.util.*;
class Revs {
    private final Map<String, List<String>> parents; private final Map<String, String> refs;
    Revs(Map<String, List<String>> parents, Map<String, String> refs) { this.parents = parents; this.refs = refs; }
    String resolve(String rev) {
        int i = 0;
        while (i < rev.length() && rev.charAt(i) != '~' && rev.charAt(i) != '^') i++;
        String name = rev.substring(0, i), at = refs.getOrDefault(name, name);
        if (!parents.containsKey(at)) throw new IllegalArgumentException("unknown revision " + rev);
        while (i < rev.length()) {
            char op = rev.charAt(i++);
            if (op != '~' && op != '^') throw new IllegalArgumentException("bad revision " + rev);
            int start = i;
            while (i < rev.length() && Character.isDigit(rev.charAt(i))) i++;
            int n = start == i ? 1 : Integer.parseInt(rev.substring(start, i));
            if (op == '~') for (int k = 0; k < n; k++) at = parent(at, 1, rev);
            else if (n > 0) at = parent(at, n, rev);
        }
        return at;
    }
    private String parent(String c, int n, String rev) {
        List<String> p = parents.get(c);
        if (n > p.size()) throw new IllegalArgumentException("no such commit: " + rev);
        return p.get(n - 1);
    }
}`],
],
'git-branching': [
  ['m', 'What does `git switch -c feature/vat` do?', ['Copies the project', 'Creates a branch and changes to it', 'Deletes a branch', 'Uploads a branch'], 1, 'The old form is `git checkout -b`.'],
  ['m', 'What happens in a fast-forward merge?', ['Only the branch pointer moves forward', 'A commit with two parents is created', 'All hashes change', 'Files are compressed'], 0, 'There is nothing to combine.'],
  ['m', 'What is the merge base?', ['The first commit', 'The newest commit of main', 'The last common ancestor of both branches', 'The server'], 2, 'It shows who has changed what.'],
  ['m', 'When does a conflict arise in a three-way merge?', ['Whenever both sides have commits', 'When files are large', 'When the dates differ', 'When both changed the same place differently'], 3, 'If only one side deviates from the base, its version wins.'],
  ['m', 'What stands between `<<<<<<< HEAD` and `=======` during a merge?', ['The version of the other branch', 'The version of the current branch', 'The base', 'The solution'], 1, 'Below it follows the other one.'],
  ['m', 'Which setting also shows the base in conflicts?', ['`merge.conflictStyle = zdiff3`', '`pull.ff = only`', '`core.autocrlf`', '`push.default`'], 0, 'Then you see what each side has changed.'],
  ['m', 'How many parents does a merge commit have?', ['None', 'One', 'Two (or more)', 'As many as files'], 2, 'More than two is called an octopus merge.'],
  ['m', 'Why do commits get new hashes in a rebase?', ['For security', 'Because Git renumbers', 'Because the files change', 'Because their parent changes'], 3, 'The parent is part of the hashed content.'],
  ['m', 'Which branch may be rebased without problems?', ['`main`', 'Your own feature branch on which nobody else works', 'A release branch', 'Any branch'], 1, 'Shared history is not rewritten.'],
  ['m', 'What does `--force-with-lease` check?', ['Whether the server still has the state you last saw', 'Whether the tests are green', 'Whether you are an admin', 'Whether the branch is short'], 0, 'If somebody has pushed, it refuses.'],
  ['m', 'What does `fixup` do in an interactive rebase?', ['Repairs conflicts', 'Runs tests', 'Melts the commit into the previous one and drops its message', 'Changes the author'], 2, '`squash` lets you combine the messages.'],
  ['m', 'What does “ours” mean during a `git rebase main`?', ['Your commits', 'The server', 'The merge base', 'The state onto which is being rebased, i.e. main'], 3, 'The names are reversed compared with a merge.'],
  ['m', 'What does `git cherry-pick` do?', ['Selects a branch', 'Applies the change of one commit to the current branch', 'Deletes a commit', 'Moves a tag'], 1, 'A new commit results; `-x` notes the origin.'],
  ['m', 'What is the result of a squash merge on main?', ['One new commit with all changes of the branch', 'All single commits', 'A merge commit with two parents', 'No commit'], 0, 'The branch itself is not regarded as merged by Git.'],
  ['m', 'What is `git rebase --onto main a b` for?', ['Merging a and b', 'Deleting a', 'Moving only the commits between a and b onto main', 'Renaming b'], 2, 'Useful after a squash merge of the base branch.'],
  ['m', 'How many tests does `git bisect` need for about 200 commits?', ['200', '100', '20', '8'], 3, 'Binary search: 2⁸ = 256.'],
  ['m', 'What does exit code 125 mean in `git bisect run`?', ['Good', 'This commit cannot be tested, skip it', 'Bad', 'Abort'], 1, 'For example if it does not compile.'],
  ['m', 'A merge ran without conflicts. What do you know?', ['Only that no overlapping places were changed differently', 'That the program is right', 'That it compiles', 'That the tests are green'], 0, 'Git compares text, not meaning.'],
  ['m', 'What does `git worktree add ../hotfix main` do?', ['Copies the repository', 'Deletes the working tree', 'Adds a second working folder for the same repository', 'Creates a tag'], 2, 'So there is no need to stash.'],
  ['m', 'What does `git merge --abort` do?', ['Deletes the branch', 'Accepts all of theirs', 'Deletes the last commit', 'Restores the state before the merge'], 3, 'It is available as long as the merge is open.'],
  ['o', `String base = "19", ours = "19", theirs = "20";
String r = ours.equals(theirs) ? ours : base.equals(ours) ? theirs : base.equals(theirs) ? ours : "conflict";
System.out.println(r);`, ['19', '20', 'conflict', 'null'], 1, 'Only the other side has changed something.'],
  ['o', `String base = "19", ours = "7", theirs = "20";
String r = ours.equals(theirs) ? ours : base.equals(ours) ? theirs : base.equals(theirs) ? ours : "conflict";
System.out.println(r);`, ['conflict', '20', '7', '19'], 0, 'Both deviate from the base, in different ways.'],
  ['o', `List<String> main = List.of("A", "B", "M1"), feature = List.of("A", "B", "F1", "F2");
String base = null;
for (int i = 0; i < Math.min(main.size(), feature.size()) && main.get(i).equals(feature.get(i)); i++) base = main.get(i);
System.out.println(base + " " + base.equals(main.getLast()));`, ['A false', 'M1 true', 'B false', 'B true'], 2, 'main has moved on since B, so there is no fast-forward.'],
  ['o', `List<String> history = new ArrayList<>(List.of("A", "B", "M1"));
for (String c : List.of("F1", "F2")) history.add(c + "'");
System.out.println(history);`, ["[A, B, F1, F2, M1]", "[A, B, M1, F1, F2]", "[A, B, M1]", "[A, B, M1, F1', F2']"], 3, 'Rebase appends copies.'],
  ['o', `int steps = 0;
for (int left = 200; left > 1; left = (left + 1) / 2) steps++;
System.out.println(steps);`, ['100', '8', '7', '200'], 1, '200, 100, 50, 25, 13, 7, 4, 2, 1.'],
  ['o', `String server = "c5", lastSeen = "c4";
System.out.println(server.equals(lastSeen) ? "forced" : "rejected (stale info)");`, ['rejected (stale info)', 'forced', 'c5', 'c4'], 0, 'This is how `--force-with-lease` decides.'],
  ['o', `List<String> todo = List.of("pick VAT", "fixup typo", "pick invoice", "fixup test");
Deque<String> out = new ArrayDeque<>();
for (String t : todo) if (t.startsWith("pick")) out.addLast(t.substring(5));
System.out.println(out);`, ['[VAT, typo, invoice, test]', '[typo, test]', '[VAT, invoice]', '[invoice, VAT]'], 2, 'Four commits become two.'],
  ['o', `Set<String> a = Set.of("r", "a1", "a2"), b = Set.of("r", "a1", "a2", "b1", "b2");
Set<String> move = new TreeSet<>(b);
move.removeAll(a);
System.out.println(move);`, ['[a1, a2]', '[a1, a2, b1, b2]', '[r]', '[b1, b2]'], 3, 'What `git rebase --onto main a b` moves.'],
  ['o', `Map<String, String> base = Map.of("old", "x"), ours = Map.of("old", "x"), theirs = Map.of();
String o = ours.get("old"), t = theirs.get("old");
System.out.println(Objects.equals(base.get("old"), o) ? "take theirs: " + t : "keep ours");`, ['keep ours', 'take theirs: null', 'take theirs: x', 'a NullPointerException'], 1, 'null means: deleted on the other side. The base tells that it is not new here.'],
  ['o', `String file = "a\\n<<<<<<< HEAD\\nhey\\n=======\\nhi\\n>>>>>>> f2\\nb";
System.out.println(file.lines().filter(l -> !l.matches("(<{7}|={7}|>{7}).*")).toList());`, ['[a, hey, hi, b]', '[a, b]', '[hey, hi]', '[a, hey, b]'], 0, 'Deleting only the markers leaves both versions: rarely the right solution.'],
  ['o', `Map<String, Integer> parents = new TreeMap<>(Map.of("merge", 2, "squash", 1, "fast-forward", 0));
parents.forEach((k, v) -> System.out.print(k + "=" + v + " "));`, ['merge=2 squash=1 fast-forward=0 ', 'fast-forward=1 merge=2 squash=2 ', 'fast-forward=0 merge=2 squash=1 ', 'squash=1 merge=2 fast-forward=0 '], 2, 'Parents of the commit that is newly created; with fast-forward there is none.'],
  ['o', `int days = 30, linesPerDay = 4;
System.out.println(days * linesPerDay + " vs " + linesPerDay);`, ['30 vs 4', '4 vs 120', '34 vs 4', '120 vs 4'], 3, 'A simple calculation in favour of joining daily.'],
  ['t', 'Merge or rebase: what is the difference, and when do you use which?', 'Merge connects two lines with a commit that has two parents. Existing commits stay as they are; the history shows what really happened, including the parallel work. Rebase takes the commits of my branch and applies them one by one to the end of the other. New commits with new hashes are created, and the history becomes straight.\nMy rule: I update my own feature branch by rebase onto main, so that the pull request contains only my changes and conflicts are small. Shared branches are never rebased, because colleagues have the old commits. For joining into main I follow the team: a merge commit if one wants to recognise features as a unit, squash if there is to be one commit per request, rebase if single commits are well maintained. After rebasing a pushed branch I use --force-with-lease. More important than the method are short branches, and that the tests run on the merged state.'],
  ['t', 'How do you resolve a merge conflict?', 'Calmly, since nothing is lost: with --abort I am back at the start. git status lists the files concerned. For each place I first ask what both sides wanted; for this I look at the base, by zdiff3 or in the three-column view, and if necessary at the commits by git log --merge. Then I write the result that satisfies both intentions; often it is neither the one nor the other version. If I do not understand the foreign change, I ask the person.\nThen I remove the markers, compile, run the tests and look at the result with git diff. Then git add and commit, or rebase --continue. Generated files such as lock files are not merged by hand but generated anew. In order to have fewer conflicts: small branches, joining daily, separate commits for formatting, a common formatter, and agreement before large restructuring. With recurring conflicts, rerere helps, as Git reuses the recorded solution.'],
  ['t', 'What is a three-way merge?', 'A comparison of three versions: the common ancestor, called merge base, and the ends of both branches. For every section the question is who deviates from the base. If only one side does, its version is taken. If both have made the same change, it is adopted once. If they have changed differently, there is a conflict which a person must decide.\nWith only two versions one could not tell whether a line was deleted on one side or added on the other. The base supplies this information. Git finds it by walking back in the graph from both ends; if there are several candidates, a virtual base is made from them. The method works with text sections, not with the meaning: two compatible places can together be wrong, for example a renamed method and a new call to the old name. So a successful merge says nothing about correctness, and the build must run on the result.'],
  ['t', 'Which rules apply to rewriting history?', 'Rewriting means replacing commits by new ones: amend, rebase, squash, filter-repo. Locally, before pushing, everything is allowed and even desirable, as it gives clear commits. On my own pushed branch it is allowed if nobody else works on it; I push with --force-with-lease, which refuses if the server contains something unknown to me. During a running review I hold back and append commits, so that reviewers see what is new, and tidy up only at the end or let the server squash.\nOn shared branches, above all main and releases, it is forbidden, and the server should enforce it by branch protection. To take something back there, I use revert, which adds a new commit. The exception is a secret or a gigantic file in the history. Then it is rewritten in a coordinated way, everyone clones again, and the secret is regarded as published anyway and is replaced.'],
  ['t', 'How do you find the commit that introduced a bug?', 'If I know the place in the code, git blame or git log -L for the lines and git log -S for a text help. If I only know that it used to work, I use git bisect. I name a bad commit and a good one, such as the last release, and Git halves the range each time. With 200 commits, 8 tests are enough.\nIdeally I write an automated test that shows the error and let git bisect run execute it. The exit code decides: 0 good, 125 skip, other values bad. The test must be kept outside of the tracked files, so that it does not disappear when jumping. For the found commit I read the message and the pull request to understand the intention, before I correct it. Prerequisites are commits that build individually. For merges, --first-parent restricts the search to the merges into main. Afterwards git bisect reset leads back.'],
  ['t', 'What are the advantages and drawbacks of squash merging?', 'Advantages: main has exactly one commit per pull request, with a well-kept message and a link to the discussion. Nobody has to tidy up their commits, “wip” does not reach main. Taking back is one revert, and bisect finds a request.\nDrawbacks: the intermediate steps are lost; from a large request a large lump results, in which bisect and blame are no longer precise. The commit is a new one, so Git does not know that the branch has been merged: git branch -d refuses, and branches based on it get conflicts with their own content; there rebase --onto helps. The co-authors have to be kept in the message. So squash fits if requests are small and one topic each. If the team does careful single commits, or a request contains move plus change, merging with rebase or a merge commit is better. Many platforms allow both; then a rule is needed on when to use which.'],
  ['t', 'Your feature branch is three weeks old and has 40 conflicts. What do you do?', 'First, save the state: a second branch at the same place. Then fetch and look at what has happened on main: git log main since the merge base in the files concerned. If my branch has many small commits, I squash them first, otherwise I solve the same conflict repeatedly in the rebase; rerere would help too. Alternatively I merge main into the branch: conflicts then arise only once.\nI go forward in stages, not to the end of main at once but first to the state of one week ago, compile, test, then on. For files whose restructuring I do not understand, I sit down with the author. Sometimes the quickest way is to start a new branch from main and transfer my changes in portions. Afterwards I ask why it became three weeks: split the task, merge unfinished work behind a feature flag, and rebase daily. A conflict from yesterday is explained in a minute.'],
  ['t', 'When is cherry-pick right, and when is it a warning sign?', 'It is right if a single, self-contained correction is needed in another branch too, typically a bug fix from main for a release that is still maintained. I use -x so that the message contains the origin. The order matters: first repair on main, then copy, otherwise the error returns with the next release.\nIt is a warning sign when it becomes routine: if features are regularly picked together for a release, the combination tested is not the combination delivered, dependencies between commits are overlooked, and nobody knows which branch contains what. Hashes no longer show it, only content comparison by git cherry does. The causes are usually long-lived branches per environment or customers with their own versions. Better solutions are feature flags, one main line with frequent releases, and configuration instead of branches. Backports for supported versions can be automated by a bot which opens a pull request, so that tests run there too.'],
  ['t', 'Why can a merge without conflicts still break the application?', 'Because Git compares text sections, not meaning. Example: I rename a method and adapt all calls, while a colleague adds a new call with the old name in another file. No section overlaps, the merge is clean, and the build fails. More unpleasant are cases that compile: one changes a unit from euros to cents, another adds a calculation in euros. Or two database migrations get the same version number.\nSo the state after the merge has to be tested, not each branch by itself. Pull request pipelines therefore build the merge result. If main moves on between test and merge, a gap remains; “branch must be up to date” closes it, at the price of repeated builds, and a merge queue does it efficiently: it tests the requests in the order in which they will land. In addition: short branches, contract tests between modules, and a quick rollback if it happens after all.'],
  ['t', 'How do you use interactive rebase?', 'Before a review I tidy up my local commits with git rebase -i origin/main. The list shows the oldest first. I reorder, melt corrections with fixup into the commit to which they belong, reword messages, drop experiments, and split a commit by edit, if it contains two topics: reset to the parent, add in portions, several commits. The aim is a series that a reviewer can read in order, where every step builds.\nWhile working I prepare this with git commit --fixup hash; with autosquash the lines are then already sorted. With --exec I run the build after every commit. If something goes wrong, --abort helps, and afterwards the reflog, as the old commits still exist. I do this only on my own branch and push with --force-with-lease. If the team squashes when merging, I invest less in it and write a good description for the pull request instead.'],
  ['c', 'Find the merge base', 'Write `class Graph` with constructor `(Map<String, List<String>> parents)`, `boolean isAncestor(String a, String b)` (a reachable from b, also a = b) and `Set<String> mergeBases(String a, String b)`: common ancestors that are not themselves ancestors of another common ancestor (with criss-cross merges there can be two). Sorted.', `import java.util.*;
class Graph {
    private final Map<String, List<String>> parents;
    Graph(Map<String, List<String>> parents) { this.parents = parents; }
    boolean isAncestor(String a, String b) { return parents.get(b).contains(a); }
    Set<String> mergeBases(String a, String b) { return new TreeSet<>(parents.get(a)); }
}`, `Graph g = new Graph(Map.of("r", List.of(), "b", List.of("r"), "m1", List.of("b"), "f1", List.of("b"), "f2", List.of("f1"), "m2", List.of("m1", "f1"), "lone", List.of()));
check(g.isAncestor("r", "f2"), "far ancestor");
check(g.isAncestor("b", "b"), "itself");
check(!g.isAncestor("f2", "m2"), "not merged yet");
checkEq(Set.of("b"), g.mergeBases("m1", "f2"), "simple");
checkEq(Set.of("f1"), g.mergeBases("m2", "f2"), "after a merge the base has moved on");
checkEq(Set.of("b"), g.mergeBases("b", "f2"), "fast-forward case");
checkEq(Set.of(), g.mergeBases("lone", "m1"), "nothing in common");
Graph criss = new Graph(Map.of("r", List.of(), "a", List.of("r"), "b", List.of("r"), "a2", List.of("a", "b"), "b2", List.of("b", "a")));
checkEq(new TreeSet<>(Set.of("a", "b")), criss.mergeBases("a2", "b2"), "criss-cross: two");`, `import java.util.*;
class Graph {
    private final Map<String, List<String>> parents;
    Graph(Map<String, List<String>> parents) { this.parents = parents; }
    private Set<String> reach(String from) {
        Set<String> seen = new HashSet<>();
        Deque<String> todo = new ArrayDeque<>(List.of(from));
        while (!todo.isEmpty()) { String c = todo.pop(); if (seen.add(c)) todo.addAll(parents.get(c)); }
        return seen;
    }
    boolean isAncestor(String a, String b) { return reach(b).contains(a); }
    Set<String> mergeBases(String a, String b) {
        Set<String> common = reach(a);
        common.retainAll(reach(b));
        Set<String> best = new TreeSet<>();
        for (String c : common) {
            boolean covered = false;
            for (String other : common) if (!other.equals(c) && isAncestor(c, other)) covered = true;
            if (!covered) best.add(c);
        }
        return best;
    }
}`],
  ['c', 'Three-way merge per key', 'Write `class Merge` with `record Result(Map<String, String> files, List<String> conflicts)` (nested) and `static Result merge(Map<String, String> base, Map<String, String> ours, Map<String, String> theirs)`. A missing key means deleted or not there. If only one side deviates from the base, it wins; both the same: fine. Real conflict → name into `conflicts` (sorted), and `files` keeps **our** version (or none, if we deleted it).', `import java.util.*;
class Merge {
    record Result(Map<String, String> files, List<String> conflicts) { }
    static Result merge(Map<String, String> base, Map<String, String> ours, Map<String, String> theirs) {
        Map<String, String> files = new TreeMap<>(ours);
        files.putAll(theirs);
        return new Result(files, List.of());
    }
}`, `var base = Map.of("a", "1", "b", "1", "c", "1", "d", "1", "e", "1", "f", "1");
var ours = Map.of("a", "2", "b", "1", "c", "5", "e", "9", "f", "3", "new", "o");
var theirs = Map.of("a", "1", "b", "2", "c", "6", "d", "1", "f", "3", "new", "t", "only", "x");
var r = Merge.merge(base, ours, theirs);
checkEq(Map.of("a", "2", "b", "2", "c", "5", "e", "9", "f", "3", "new", "o", "only", "x"), r.files(), "files");
checkEq(List.of("c", "e", "new"), r.conflicts(), "changed twice, changed/deleted, added twice");
var other = Merge.merge(base, theirs, ours);
checkEq(List.of("c", "e", "new"), other.conflicts(), "symmetric");
check(!other.files().containsKey("e"), "we deleted it");`, `import java.util.*;
class Merge {
    record Result(Map<String, String> files, List<String> conflicts) { }
    static Result merge(Map<String, String> base, Map<String, String> ours, Map<String, String> theirs) {
        Set<String> names = new TreeSet<>(base.keySet());
        names.addAll(ours.keySet()); names.addAll(theirs.keySet());
        Map<String, String> files = new TreeMap<>();
        List<String> conflicts = new ArrayList<>();
        for (String n : names) {
            String b = base.get(n), o = ours.get(n), t = theirs.get(n), result = o;
            if (Objects.equals(b, o)) result = t;
            else if (!Objects.equals(b, t) && !Objects.equals(o, t)) conflicts.add(n);
            if (result != null) files.put(n, result);
        }
        return new Result(files, conflicts);
    }
}`],
  ['c', 'Bisect', 'Write `class Bisect` with `static String firstBad(List<String> commits, Function<String, Integer> test)`. The list is ordered from old to new; the first one is known to be good, the last one known to be bad (neither is tested). The test returns 0 = good, 125 = skip, otherwise bad. Return the first bad commit with at most ⌈log₂ n⌉ + (number of skipped ones) tests. When skipping, try the neighbours. If the result is not unique because of skipped commits → `IllegalStateException`.', `import java.util.*;
import java.util.function.*;
class Bisect {
    static String firstBad(List<String> commits, Function<String, Integer> test) {
        for (String c : commits) if (test.apply(c) != 0) return c;
        return commits.getLast();
    }
}`, `List<String> commits = new ArrayList<>();
for (int i = 0; i < 200; i++) commits.add("c" + i);
for (int bad : new int[] {1, 57, 100, 199}) {
    int[] tests = {0};
    checkEq("c" + bad, Bisect.firstBad(commits, c -> { tests[0]++; return Integer.parseInt(c.substring(1)) >= bad ? 1 : 0; }), "first bad " + bad);
    check(tests[0] <= 8, tests[0] + " tests for " + bad);
}
Set<Integer> skip = Set.of(99, 100, 98);
checkEq("c57", Bisect.firstBad(commits, c -> { int n = Integer.parseInt(c.substring(1)); return skip.contains(n) ? 125 : n >= 57 ? 1 : 0; }), "skipping");
boolean unclear = false;
try { Bisect.firstBad(List.of("a", "b", "c"), c -> 125); } catch (IllegalStateException e) { unclear = true; }
check(unclear, "b or c: cannot be decided");`, `import java.util.*;
import java.util.function.*;
class Bisect {
    static String firstBad(List<String> commits, Function<String, Integer> test) {
        int good = 0, bad = commits.size() - 1;
        Set<Integer> skipped = new HashSet<>();
        while (bad - good > 1) {
            int middle = (good + bad) / 2, at = -1;
            for (int d = 0; d <= bad - good && at < 0; d++)
                for (int c : new int[] {middle - d, middle + d})
                    if (at < 0 && c > good && c < bad && !skipped.contains(c)) at = c;
            if (at < 0) throw new IllegalStateException("one of " + commits.subList(good + 1, bad + 1));
            int r = test.apply(commits.get(at));
            if (r == 125) skipped.add(at);
            else if (r == 0) good = at;
            else bad = at;
        }
        return commits.get(bad);
    }
}`],
],
'git-undo': [
  ['m', 'What does `git reset --soft HEAD~1` change?', ['Branch, index and working tree', 'Only the branch pointer', 'Only the index', 'The server'], 1, 'The content of the commit is still in the index.'],
  ['m', 'What does `git reset` do without an option?', ['`--mixed`: branch and index', '`--hard`', '`--soft`', 'Nothing'], 0, 'The files in the working tree stay.'],
  ['m', 'What can `git reset --hard` destroy for good?', ['Old commits', 'Tags', 'Edits that were not committed', 'The remote branch'], 2, 'Commits can be found by the reflog.'],
  ['m', 'How do you take back a commit on a shared `main`?', ['`git reset --hard` and force push', '`git commit --amend`', 'Delete the branch', '`git revert`'], 3, 'It adds a commit with the reverse.'],
  ['m', 'What does `git restore --staged pom.xml` do?', ['Deletes the file', 'Takes the file out of the index; edits stay', 'Commits the file', 'Discards the edits'], 1, 'Harmless, the opposite of `git add`.'],
  ['m', 'What does `git restore pom.xml` do?', ['Overwrites edits in the working tree with the version from the index', 'Takes it out of the index', 'Shows the difference', 'Fetches it from the server'], 0, 'The edits are gone for good.'],
  ['m', 'What does the reflog record?', ['All edits', 'Pushes of colleagues', 'Movements of HEAD and branches in the local repository', 'Error messages'], 2, 'So a new clone has none.'],
  ['m', 'What is `HEAD@{1}`?', ['The parent', 'The first commit', 'The next commit', 'Where HEAD was one movement ago'], 3, 'The parent is `HEAD~1`.'],
  ['m', 'Which option makes `git stash` take new files along?', ['`-n`', '`-u`', '`-m`', '`-p`'], 1, '`--include-untracked`.'],
  ['m', 'What is `-m 1` needed for in `git revert -m 1 <hash>`?', ['For merge commits: which parent counts as the main line', 'For the message', 'For one file', 'For one attempt'], 0, 'A merge has two parents.'],
  ['m', 'A reverted feature branch is merged again and its changes are missing. Why?', ['Git has forgotten them', 'The branch is empty', 'For Git its commits are already merged', 'The server is slow'], 2, 'Revert the revert first.'],
  ['m', 'What does `git commit --amend` do?', ['Edits the commit in place', 'Adds an empty commit', 'Undoes the last push', 'Replaces the last commit by a new one'], 3, 'So the hash changes.'],
  ['m', 'What should you do before `git clean -fd`?', ['Push', 'Run it with `-n` and look at the list', 'Create a tag', 'Close the IDE'], 1, 'Untracked files cannot be recovered.'],
  ['m', 'A password was pushed. The first step?', ['Change the password', 'Delete the file and commit', 'Rewrite the history', 'Make the repository private'], 0, 'Bots find it within seconds.'],
  ['m', 'You committed on local main by mistake. What helps, if nothing was pushed?', ['Clone again', '`git revert` three times', 'Create a branch here and set main back to `origin/main`', '`git gc`'], 2, 'Only pointers are moved.'],
  ['m', 'How do you find content that was only added, never committed?', ['`git log`', '`git reflog`', '`git stash list`', '`git fsck --lost-found`'], 3, 'The blob exists, without a name.'],
  ['m', 'A faulty version is live. What is quickest?', ['Rewriting the history', 'Rolling out the previous image again', '`git bisect`', 'A new feature branch'], 1, 'The revert follows for the next release.'],
  ['m', 'What does `git revert` **not** undo?', ['A database migration that has run', 'Changed lines', 'New files', 'Deleted files'], 0, 'Correct data forwards with a new migration.'],
  ['m', 'What does `git restore -p` offer?', ['Restoring with a password', 'Restoring from the server', 'Deciding for each section', 'Restoring in parallel'], 2, 'Good for removing debug lines.'],
  ['m', 'Why is a “wip” commit often better than a stash?', ['It is faster', 'It has no hash', 'It runs tests', 'It has a place in the branch, can be pushed and is not forgotten'], 3, 'Melt it later by interactive rebase.'],
  ['o', `String commit = "A", index = "AB", work = "AB";
String mode = "--mixed";
if (!mode.equals("--soft")) index = commit;
if (mode.equals("--hard")) work = index;
System.out.println(index + " " + work);`, ['AB AB', 'A AB', 'A A', 'AB A'], 1, 'The index is reset, the working tree stays.'],
  ['o', `Deque<String> reflog = new ArrayDeque<>();
for (String c : List.of("c1", "c2", "c3", "c1")) reflog.addFirst(c);
System.out.println(new ArrayList<>(reflog).get(1));`, ['c3', 'c1', 'c2', 'c4'], 0, '`HEAD@{1}` after a reset from c3 to c1.'],
  ['o', `List<String> main = new ArrayList<>(List.of("A", "B", "C"));
main.add("Revert C");
System.out.println(main.size() + " " + main.contains("C"));`, ['2 false', '3 true', '4 true', '3 false'], 2, 'revert adds; the history stays.'],
  ['o', `Deque<String> stash = new ArrayDeque<>();
stash.push("first"); stash.push("second");
System.out.println(stash.pop() + " " + stash);`, ['first [second]', 'second [second, first]', 'first [first]', 'second [first]'], 3, 'The stash is a stack: `stash@{0}` is the newest.'],
  ['o', `Map<String, String> refs = new TreeMap<>(Map.of("main", "c3", "origin/main", "c0"));
refs.put("feature", refs.get("main"));
refs.put("main", refs.get("origin/main"));
System.out.println(refs);`, ['{feature=c0, main=c3, origin/main=c0}', '{feature=c3, main=c0, origin/main=c0}', '{feature=c3, main=c3, origin/main=c0}', '{main=c0, origin/main=c0}'], 1, 'Moving commits from main to a branch without copying.'],
  ['o', `String index = "v1", work = "v1 + 2 hours of work";
work = index;
System.out.println(work);`, ['v1', 'v1 + 2 hours of work', 'null', 'v2'], 0, 'That is `git restore file`: overwritten.'],
  ['o', `Set<String> merged = new HashSet<>(Set.of("f1", "f2"));
List<String> branch = List.of("f1", "f2", "f3");
System.out.println(branch.stream().filter(c -> !merged.contains(c)).toList());`, ['[f1, f2, f3]', '[]', '[f3]', '[f1, f2]'], 2, 'After a revert of the merge, a new merge brings only f3.'],
  ['o', `Map<String, Integer> places = new LinkedHashMap<>();
places.put("soft", 1); places.put("mixed", 2); places.put("hard", 3);
System.out.println(places.entrySet().stream().filter(e -> e.getValue() < 3).map(Map.Entry::getKey).toList());`, ['[hard]', '[soft]', '[mixed, hard]', '[soft, mixed]'], 3, 'These two leave the working tree alone.'],
  ['o', `List<String> untracked = List.of("New.java", "notes.txt"), tracked = List.of("A.java");
boolean includeUntracked = false;
System.out.println("stays behind: " + (includeUntracked ? List.of() : untracked));`, ['stays behind: []', 'stays behind: [New.java, notes.txt]', 'stays behind: [A.java]', 'stays behind: [A.java, New.java]'], 1, '`git stash` without `-u`.'],
  ['o', `LocalDate reset = LocalDate.of(2026, 12, 1), today = LocalDate.of(2026, 12, 24);
long days = java.time.temporal.ChronoUnit.DAYS.between(reset, today);
System.out.println(days < 30 ? "in the reflog (" + days + ")" : "perhaps gone");`, ['in the reflog (23)', 'perhaps gone', 'in the reflog (24)', 'in the reflog (30)'], 0, 'Unreachable commits stay for at least 30 days by default.'],
  ['o', `String a = "x=1\\n", b = "x=1\\ndebug\\n";
String reverted = b.replace("debug\\n", "");
System.out.println(reverted.equals(a) + " " + (a == reverted));`, ['true true', 'false false', 'true false', 'false true'], 2, 'The same content again, but another commit.'],
  ['o', `List<String> history = List.of("add password", "remove password");
String found = history.stream().filter(c -> c.contains("add")).findFirst().orElse("clean");
System.out.println(found);`, ['clean', 'remove password', 'null', 'add password'], 3, 'Deleting in a later commit does not clean the history.'],
  ['t', 'What is the difference between git reset and git revert?', 'reset moves the current branch to another commit. The commits after it no longer belong to the branch; depending on the option the index and the working tree are adapted as well. The history is thus rewritten. That is right for local commits that nobody else has: combining, dividing, discarding.\nrevert leaves the history as it is and adds a commit that contains the reverse of an earlier one. Everyone can pull normally, and one can see that and why something was taken back. So it is the way for shared branches. With merge commits, -m must state the main line, and if the branch is to be merged again later, the revert itself must be reverted first. A short rule: reset is private, revert is public. In production I would first roll back the running version, and then use revert, so that the next deployment is right.'],
  ['t', 'Explain reset --soft, --mixed and --hard.', 'All three move the branch pointer to the given commit. The difference is how many of the three places follow. --soft changes only the pointer: the index still contains the state of before, so all changes are ready for a new commit. I use it to combine the last commits: reset --soft HEAD~3, then commit.\n--mixed is the default and also sets the index to the target commit. The changes are in the working tree as not staged, new files as untracked. Useful for committing in other portions with add -p. --hard also sets the working tree; afterwards everything looks as in the target commit. Edits not committed are lost for good, the removed commits however are in the reflog. A gentler relative is --keep, which refuses if local edits would be overwritten. Before a --hard I look at git status, and if in doubt I create a branch as a safety line.'],
  ['t', 'You ran git reset --hard and commits are missing. What now?', 'I keep calm and do nothing that cleans up. git reflog shows the positions of HEAD in order; the line before the reset contains the hash of the previous state. git reset --hard HEAD@{1} brings the branch back, or, more carefully, git switch -c rescue hash, so that I can compare first. The same works after a failed rebase; there ORIG_HEAD often also contains the state of before. For a deleted branch I look in the reflog for its last commit.\nIf edits that had not been committed are missing, the reflog does not help. If they were added at least, git fsck --lost-found shows blobs without names. Otherwise the local history of the IDE remains, which is surprisingly often the rescue. The reflog is local and limited in time: about 90 days, 30 for unreachable commits. If it was pushed, the commit is also on the server and with colleagues.'],
  ['t', 'A password was pushed to a repository. How do you proceed?', 'The order is decisive. First, the secret is made invalid: change the password, revoke the key, issue a new one and distribute it. It is regarded as known as soon as it is on a server, even in a private repository. Second, check whether it was used: access logs of the system concerned since the time of the push. Inform the security team; if personal data are involved, there may be reporting duties.\nThird, consider cleaning the history. git filter-repo removes the file or replaces the text, but all following hashes change, all clones and open branches must be renewed, and forks and caches remain. If the secret is worthless, that is often not worth it. Fourth, prevention: secrets come from environment variables or a vault, not from files in the project; gitleaks in the pre-commit hook and in the pipeline; push protection on the platform. And no blame: whoever reports it immediately has done the right thing.'],
  ['t', 'How do you undo a merge that is already on the shared main?', 'With git revert -m 1 and the hash of the merge commit. -m 1 says that the first parent, i.e. main, is the line that remains; the changes brought by the branch are reversed. The result is a normal commit that goes through a pull request like everything else.\nOne must know the consequence: the commits of the branch are still regarded as merged. If the error is corrected on the branch and it is merged again, only the new commits arrive, the reverted ones do not. So first revert the revert commit, then merge the correction; or put the commits on a new base by rebase, so that they get new hashes. After a squash merge this problem does not exist, there it is one ordinary commit, though a new branch is still recommended. If production is affected, I first roll out the previous version. And I check whether the merge contained a migration, because this has to be corrected forwards.'],
  ['t', 'When do you use git stash, and what are its pitfalls?', 'For short interruptions: I am in the middle of a change and need a clean tree, for pulling, for a quick look at another branch or for a small correction. git stash push -u -m with a description puts everything aside, pop brings it back.\nPitfalls: without -u new files stay behind and are then committed on the wrong branch. Without a message, soon nobody knows which entry is which. pop can cause conflicts if the base has changed; the entry then remains and must be dropped later. The stash is local, so it is lost with the computer. And it is a pile that belongs to no branch: things get forgotten. If the interruption lasts longer than an hour, I prefer a commit “wip” on the branch and perhaps push it; afterwards I continue and melt it. For parallel work, git worktree is best, since both states exist at the same time and the IDE does not have to index everything anew.'],
  ['t', 'Someone has overwritten main with a force push. What do you do?', 'First tell everybody to neither pull nor push. Then find the last right state: whoever has fetched before has it. git reflog show origin/main in a clone shows the hash that the remote branch had before; the activity view of the platform or the last pipeline run shows it too. I create a branch from this hash and push it, so that it is secured.\nThen compare: which commits are missing, and has something new been added since? The new ones are applied by cherry-pick. One person sets main back in agreement with the others, for which the protection may have to be lifted for a moment. Everyone else then does fetch and reset or rebase of their branches. Finally the prevention: branch protection without force push and without deletion, also for administrators, only pull requests, and --force-with-lease as an alias for all. I would discuss the event without blame, because the system allowed it.'],
  ['t', 'How do you split a commit that is too large?', 'If it is the last one: git reset HEAD~1. The commit is dissolved, all changes are in the working tree. With git add -p I choose the sections for the first topic, check with git diff --staged and commit; then the next topic. New files must be added by name, or registered by add -N, so that -p offers them.\nIf it is further back: git rebase -i with the parent, set the line to edit. The rebase stops after this commit; then the same as above, and rebase --continue. The following commits are applied to the new ones, normally without conflicts, since the final state is the same. I check this at the end by git diff with the old hash from the reflog: it must be empty. It is only worthwhile before the review and on my own branch. As each part should build, --exec with a compile run helps. Even better is to make small commits from the start.'],
  ['t', 'Which Git commands can really destroy data?', 'Those which overwrite things that Git has not stored: git restore and the old git checkout with a file name, git reset --hard with uncommitted edits, git clean, with -x even ignored files such as local configuration. Also git stash drop and clear, although a dropped stash can still be found as an unreachable commit for a while.\nThen those which affect others: git push --force on shared branches, deleting remote branches and tags. Their commits usually still exist in clones, but the confusion is great. filter-repo rewrites everything and by default removes the old objects at once, so it is used only in a fresh clone. And git gc --prune=now takes away the safety net of unreachable objects. Everything else, such as amend, rebase, reset without --hard, deleting branches, is reversible by the reflog. My precaution: look at git status, use -n for clean, set a rescue branch, commit often and push my own branch as a backup.'],
  ['t', 'Is reverting a commit enough to fix a faulty release?', 'For the code yes, for the system not always. First the time: with a revert the whole pipeline has to run. If users are affected, I first roll back to the previous image or switch the feature flag off; that takes seconds to minutes. The revert then brings main in line with production, or the next deployment brings the error back.\nSecond, the data. Migrations that have run, messages published, emails and payments are not undone by a revert. If the migration was compatible with the old version, the old code runs with the new schema, and I need no way back; that is why one uses expand and contract. Wrong data are corrected by a new migration or a job, after a backup and an estimate of the extent. The migration file itself must not vanish through the revert, or Flyway complains. Third, the cause: a test that shows the error comes along with the new attempt.'],
  ['c', 'reset in three variants', 'Write `class Repo` for a single file: constructor `(String content)` makes the first commit. `edit(String)`, `add()`, `int commit()` (returns the number, first = 0), `reset(String mode, int commit)` with `soft`, `mixed`, `hard`, `keep`; `String state()` = `"commit|index|work"`. `keep` behaves like `hard`, but throws `IllegalStateException` if working tree or index differ from the current commit. Commits stay reachable by number even after a reset. An unknown mode → `IllegalArgumentException`, without changing anything.', `import java.util.*;
class Repo {
    private final List<String> commits = new ArrayList<>(); private int head; private String index, work;
    Repo(String content) { commits.add(content); index = work = content; }
    void edit(String s) { work = s; }
    void add() { index = work; }
    int commit() { commits.add(index); return head = commits.size() - 1; }
    void reset(String mode, int commit) { head = commit; index = commits.get(commit); work = index; }
    String state() { return commits.get(head) + "|" + index + "|" + work; }
}`, `Repo r = new Repo("A");
r.edit("B"); r.add(); int b = r.commit(); r.edit("C");
checkEq("B|B|C", r.state(), "start");
r.reset("soft", 0); checkEq("A|B|C", r.state(), "soft");
r.reset("mixed", 0); checkEq("A|A|C", r.state(), "mixed");
boolean refused = false; try { r.reset("keep", b); } catch (IllegalStateException e) { refused = true; }
check(refused, "keep protects edits"); checkEq("A|A|C", r.state(), "nothing changed");
r.reset("hard", b); checkEq("B|B|B", r.state(), "hard, commit b was still there");
r.reset("keep", 0); checkEq("A|A|A", r.state(), "keep on a clean tree");
boolean bad = false; try { r.reset("harder", b); } catch (IllegalArgumentException e) { bad = true; }
check(bad, "unknown mode"); checkEq("A|A|A", r.state(), "unchanged");
r.edit("D"); r.add(); checkEq(2, r.commit(), "numbers go on");`, `import java.util.*;
class Repo {
    private final List<String> commits = new ArrayList<>(); private int head; private String index, work;
    Repo(String content) { commits.add(content); index = work = content; }
    void edit(String s) { work = s; }
    void add() { index = work; }
    int commit() { commits.add(index); return head = commits.size() - 1; }
    void reset(String mode, int commit) {
        if (!Set.of("soft", "mixed", "hard", "keep").contains(mode)) throw new IllegalArgumentException(mode);
        String now = commits.get(head);
        if (mode.equals("keep") && (!index.equals(now) || !work.equals(now))) throw new IllegalStateException("local changes would be lost");
        head = commit;
        if (!mode.equals("soft")) index = commits.get(commit);
        if (mode.equals("hard") || mode.equals("keep")) work = index;
    }
    String state() { return commits.get(head) + "|" + index + "|" + work; }
}`],
  ['c', 'Reverse a change', 'A change is a map key → `String[] {before, after}` (null = does not exist). Write `class Revert` with `static Map<String, String> revert(Map<String, String> now, Map<String, String[]> change)`: a new state in which this change is taken back; later changes to **other** keys stay. If a key no longer has the value `after`, there is a conflict → `IllegalStateException` naming all such keys, sorted, in the form `conflict: [a, b]`.', `import java.util.*;
class Revert {
    static Map<String, String> revert(Map<String, String> now, Map<String, String[]> change) {
        Map<String, String> out = new TreeMap<>(now);
        change.forEach((k, v) -> out.put(k, v[0]));
        return out;
    }
}`, `Map<String, String[]> change = Map.of("vat", new String[] {"19", "20"}, "new", new String[] {null, "x"}, "old", new String[] {"o", null});
Map<String, String> now = Map.of("vat", "20", "new", "x", "later", "l");
checkEq(Map.of("vat", "19", "old", "o", "later", "l"), Revert.revert(now, change), "taken back, later change stays");
checkEq("20", now.get("vat"), "input unchanged");
String m = ""; try { Revert.revert(Map.of("vat", "21", "new", "x", "old", "again"), change); } catch (IllegalStateException e) { m = e.getMessage(); }
checkEq("conflict: [old, vat]", m, "changed again since");`, `import java.util.*;
class Revert {
    static Map<String, String> revert(Map<String, String> now, Map<String, String[]> change) {
        Map<String, String> out = new TreeMap<>(now);
        List<String> conflicts = new ArrayList<>();
        for (String key : new TreeSet<>(change.keySet())) {
            String before = change.get(key)[0], after = change.get(key)[1];
            if (!Objects.equals(now.get(key), after)) conflicts.add(key);
            else if (before == null) out.remove(key);
            else out.put(key, before);
        }
        if (!conflicts.isEmpty()) throw new IllegalStateException("conflict: " + conflicts);
        return out;
    }
}`],
  ['c', 'What will gc delete?', 'Write `class Gc` with `static Set<String> prune(Map<String, List<String>> parents, Collection<String> refs, Map<String, Integer> reflogAgeDays, int maxAge)`: all commits which are reachable neither from a branch/tag (`refs`) nor from a reflog entry with age ≤ `maxAge`. Sorted. What a kept commit reaches is kept as well.', `import java.util.*;
class Gc {
    static Set<String> prune(Map<String, List<String>> parents, Collection<String> refs, Map<String, Integer> reflogAgeDays, int maxAge) {
        Set<String> gone = new TreeSet<>(parents.keySet());
        gone.removeAll(refs);
        return gone;
    }
}`, `var parents = Map.of("a", List.<String>of(), "b", List.of("a"), "c", List.of("b"), "old1", List.of("b"), "old2", List.of("old1"), "new1", List.of("a"), "new2", List.of("new1"), "m", List.of("c", "side"), "side", List.of("a"));
checkEq(Set.of("old1", "old2"), Gc.prune(parents, List.of("m"), Map.of("old2", 45, "new2", 3), 30), "old ones go, fresh ones stay with their parents");
checkEq(Set.of(), Gc.prune(parents, List.of("m"), Map.of("old2", 30, "new2", 3), 30), "exactly 30 days");
checkEq(Set.of("m", "c", "side", "new1", "new2", "old1", "old2"), new HashSet<>(Gc.prune(parents, List.of("b"), Map.of(), 30)), "only b and a remain");`, `import java.util.*;
class Gc {
    static Set<String> prune(Map<String, List<String>> parents, Collection<String> refs, Map<String, Integer> reflogAgeDays, int maxAge) {
        Deque<String> todo = new ArrayDeque<>(refs);
        reflogAgeDays.forEach((commit, age) -> { if (age <= maxAge) todo.add(commit); });
        Set<String> kept = new HashSet<>();
        while (!todo.isEmpty()) { String c = todo.pop(); if (kept.add(c)) todo.addAll(parents.get(c)); }
        Set<String> gone = new TreeSet<>(parents.keySet());
        gone.removeAll(kept);
        return gone;
    }
}`],
],
'git-collaboration': [
  ['m', 'What is `origin/main`?', ['The branch on the server', 'A local pointer: where the server’s main was when last asked', 'Another name for `main`', 'A tag'], 1, 'It can be out of date until the next `fetch`.'],
  ['m', 'What does `git fetch` do?', ['Fetches objects and updates `origin/*`', 'Changes your files', 'Merges main', 'Sends commits'], 0, 'Your own branches stay untouched.'],
  ['m', 'What is `git pull`?', ['Only a download', 'The opposite of commit', '`fetch` followed by merge or rebase', 'A pull request'], 2, 'With `pull.ff only`, only a fast-forward is allowed.'],
  ['m', 'Why does the server reject a push as “non-fast-forward”?', ['The commit is too large', 'The password is wrong', 'The branch is protected', 'Commits on the server would be lost'], 3, 'Its pointer may only move forwards.'],
  ['m', 'What does “ahead 2, behind 3” mean?', ['2 files, 3 errors', '2 commits only with me, 3 only on the server', '2 hours, 3 days', '2 branches, 3 tags'], 1, 'True as of the last `fetch`.'],
  ['m', 'What improves the quality of a review most?', ['Small changes with one topic', 'More reviewers', 'Longer comments', 'A review on Fridays'], 0, 'With thousands of lines hardly anyone finds errors.'],
  ['m', 'What should a reviewer look at first?', ['Blank lines', 'Variable names', 'Whether problem and approach are right', 'The number of commits'], 2, 'Details are worthless if the direction is wrong.'],
  ['m', 'What does “nit” mean in a review?', ['A blocker', 'A security hole', 'A test', 'A trifle that does not prevent approval'], 3, 'Marking the weight helps the author.'],
  ['m', 'What does the file `CODEOWNERS` do?', ['Lists all authors', 'Assigns paths to people or teams whose approval is required', 'Contains the licence', 'Encrypts folders'], 1, 'Together with branch protection.'],
  ['m', 'What does a merge queue solve?', ['Two requests that are green by themselves break main together', 'Too many branches', 'Large files', 'Missing reviews'], 0, 'It tests each one on the state on which it will land.'],
  ['m', 'What characterises trunk-based development?', ['A develop branch', 'Release branches per customer', 'Integration into main at least daily', 'No tests'], 2, 'Unfinished work hides behind feature flags.'],
  ['m', 'For what is GitFlow a good fit?', ['Continuous deployment of a web service', 'One-person projects', 'Scripts', 'Software with several versions in use at customers'], 3, 'There release and hotfix branches make sense.'],
  ['m', 'Version 1.4.2, commits `fix: a` and `feat: b`. What is the next version?', ['1.4.3', '1.5.0', '2.0.0', '1.5.2'], 1, 'The highest level counts, and the patch goes back to 0.'],
  ['m', 'How is an incompatible change marked in Conventional Commits?', ['`feat!:` or `BREAKING CHANGE:` in the footer', '`major:`', '`fix!!!`', 'By a tag'], 0, 'It leads to a new major version.'],
  ['m', 'What does a signed commit prove?', ['That the code is correct', 'That the tests were run', 'That it was made with a certain key', 'That it was reviewed'], 2, 'The author field alone is free text.'],
  ['m', 'Which tag is usual for releases?', ['A lightweight one', 'One that moves along', 'None', 'An annotated one with message and author'], 3, '`git tag -a v1.5.0 -m "…"`.'],
  ['m', 'What does `upstream` usually denote when working with a fork?', ['Your own fork', 'The original repository', 'The newest branch', 'The build server'], 1, '`origin` is your fork.'],
  ['m', 'Why are pipelines for pull requests from forks dangerous?', ['They run foreign code, possibly with access to secrets', 'They are slow', 'They have no tests', 'They use old Git versions'], 0, 'Such runs get no secrets; look before you start them.'],
  ['m', 'How do you check whether a commit is contained in the running version?', ['By the date', 'By the author', '`git merge-base --is-ancestor <commit> <version>`', 'By `git status`'], 2, 'The running hash is best shown in `/actuator/info`.'],
  ['m', 'What is “branch by abstraction”?', ['One branch per class', 'Abstract branch names', 'A form of GitFlow', 'A large change in small merged steps behind an interface'], 3, 'So no branch lives for weeks.'],
  ['o', `Set<String> mine = Set.of("a", "b", "x", "y"), server = Set.of("a", "b", "c");
long ahead = mine.stream().filter(c -> !server.contains(c)).count();
long behind = server.stream().filter(c -> !mine.contains(c)).count();
System.out.println("ahead " + ahead + ", behind " + behind);`, ['ahead 1, behind 2', 'ahead 2, behind 1', 'ahead 4, behind 3', 'ahead 0, behind 1'], 1, 'x and y are missing there, c is missing here.'],
  ['o', `Map<String, String> parent = Map.of("ana4", "c3", "ben4", "c3");
String server = "ben4", pushed = "ana4";
boolean ff = false;
for (String c = pushed; c != null; c = parent.get(c)) if (c.equals(server)) ff = true;
System.out.println(ff ? "accepted" : "rejected");`, ['rejected', 'accepted', 'ben4', 'c3'], 0, 'ben4 is not reachable from ana4.'],
  ['o', `String title = "feat(order): accept vouchers";
java.util.regex.Matcher m = Pattern.compile("(\\\\w+)(?:\\\\((.+?)\\\\))?(!)?: (.+)").matcher(title);
System.out.println(m.matches() + " " + m.group(1) + " " + m.group(2) + " " + m.group(3));`, ['true feat order !', 'false feat order null', 'true feat order null', 'true feat(order) null null'], 2, 'Without `!` group 3 is null.'],
  ['o', `int[] v = {1, 4, 2};
String type = "feat";
switch (type) {
    case "fix" -> v[2]++;
    case "feat" -> { v[1]++; v[2] = 0; }
    default -> { }
}
System.out.println(v[0] + "." + v[1] + "." + v[2]);`, ['1.4.3', '1.5.2', '2.0.0', '1.5.0'], 3, 'With a new minor version the patch returns to 0.'],
  ['o', `List<String> tags = new ArrayList<>(List.of("v1.10.0", "v1.9.0", "v1.2.0"));
Collections.sort(tags);
System.out.println(tags.getLast());`, ['v1.10.0', 'v1.9.0', 'v1.2.0', 'v1.0'], 1, 'Text order is wrong for versions; `git tag --sort=v:refname` compares numbers.'],
  ['o', `Map<String, String> owners = new LinkedHashMap<>();
owners.put("", "orders-team"); owners.put("payment/", "payment-team");
String path = "payment/Card.java", owner = null;
for (var e : owners.entrySet()) if (path.startsWith(e.getKey())) owner = e.getValue();
System.out.println(owner);`, ['payment-team', 'orders-team', 'null', 'orders-team, payment-team'], 0, 'In CODEOWNERS the last matching line wins.'],
  ['o', `int approvals = 1, required = 1;
boolean newCommitAfterApproval = true, dismissStale = true;
if (newCommitAfterApproval && dismissStale) approvals = 0;
System.out.println(approvals >= required ? "merge" : "blocked");`, ['merge', '1', 'blocked', '0'], 2, 'Approvals expire when something new is pushed.'],
  ['o', `Map<String, String> remote = Map.of("main", "c9"), local = new TreeMap<>(Map.of("main", "c5", "origin/main", "c5"));
local.put("origin/main", remote.get("main"));
System.out.println(local);`, ['{main=c9, origin/main=c9}', '{main=c5, origin/main=c5}', '{main=c9, origin/main=c5}', '{main=c5, origin/main=c9}'], 3, 'This is `git fetch`: only the memory changes.'],
  ['o', `int lines = 4000, perPr = 300;
System.out.println((lines + perPr - 1) / perPr);`, ['13', '14', '12', '4000'], 1, '13.3 rounded up: many small requests instead of a giant one.'],
  ['o', `String seen = "c4", server = "c5";
boolean lease = seen.equals(server);
System.out.println("force: true, with lease: " + lease);`, ['force: true, with lease: false', 'force: true, with lease: true', 'force: false, with lease: false', 'c5'], 0, 'Someone has pushed c5 in the meantime.'],
  ['o', `List<String> commits = List.of("feat: vouchers", "fix: rounding", "chore: plugins", "feat: export");
Map<String, List<String>> log = new TreeMap<>();
for (String c : commits) { String[] p = c.split(": "); if (!p[0].equals("chore")) log.computeIfAbsent(p[0], k -> new ArrayList<>()).add(p[1]); }
System.out.println(log);`, ['{chore=[plugins], feat=[vouchers, export], fix=[rounding]}', '{fix=[rounding], feat=[vouchers, export]}', '{feat=[vouchers, export], fix=[rounding]}', '{feat=[export], fix=[rounding]}'], 2, 'A changelog, grouped by type.'],
  ['o', `double perCommit = 0.98;
int commits = 20;
System.out.println(Math.pow(perCommit, commits) < 0.7);`, ['false', '0.67', 'null', 'true'], 3, 'With 20 collected changes, each 98 % safe, one third of the releases contains an error.'],
  ['t', 'How does your team work with Git?', 'We have a protected main that can be delivered at any time. For each task there is a short branch from the current main, usually one or two days old at most. I commit small and rebase daily onto origin/main. Then I open a pull request, often first as a draft, with the problem, the solution and how to check it; it should stay below about 400 lines.\nThe pipeline builds, tests and scans; at least one person approves, for sensitive paths the responsible team by CODEOWNERS. We merge by squash, so that main has one commit per request, and it is deployed automatically to staging. Unfinished features are hidden behind flags. Releases are annotated tags, and the hash can be seen in the info endpoint. The reason for it all: small changes are easier to check, cause fewer conflicts and can be taken back individually. If you work differently, I would first ask which problem your way solves.'],
  ['t', 'Compare GitFlow and trunk-based development.', 'GitFlow has two permanent branches, main for released versions and develop for integration, plus feature, release and hotfix branches. It is suited to software with planned releases and several versions at the customers. The price: many merges in several directions, long-lived branches with late integration, and corrections that have to be brought into two or three branches.\nTrunk-based development knows only one permanent branch. All integrate at least daily, with branches that live for hours or without any. Unfinished work is behind feature flags or an abstraction; releases are cut from main. This needs a quick, reliable test suite, and the discipline to work in small steps and to remove flags. DORA studies link short branches with frequent and stable delivery. For web services I choose the trunk or GitHub Flow, which lies between. For an installed product with three maintained versions I need release branches, in which case corrections are first made on main and then picked over.'],
  ['t', 'What makes a good pull request?', 'It has one topic and a size that one can read in 15 to 30 minutes, as a rule of thumb up to 400 changed lines without generated files. Refactoring, moving and formatting are separate, because they hide the real change. The title says what results, the description why: problem, solution, alternatives, how to test, what has deliberately been left out, risks such as migrations. Interfaces get a screenshot.\nBefore I ask others, I read the diff myself in the browser and remove leftovers; the pipeline is green. In difficult places I comment on my own code, or better, I make it clearer. During the review I answer each remark, push corrections as separate commits, so that what is new can be seen, and do not rewrite the history at this point. If a request becomes too large, I split it: first the preparation without a change of behaviour, then the change. A good request is a favour for the reviewer and results in better comments.'],
  ['t', 'How do you review the code of a colleague?', 'First I read the description and the ticket, so that I know the aim. Then the big questions: is this the right approach and the right place, does it fit the architecture, is there something simpler? If I have doubts there, I discuss them before going into details. Then correctness: edge cases, null, empty lists, errors, transactions, concurrency, access rights, queries in loops, backwards compatibility and migrations. Then the tests: do they check behaviour, and would they fail if the error came back? In difficult cases I check the branch out and run it.\nReadability comes last; the formatter and static analysis take care of the style. I mark remarks as blocker, question or nit, give reasons and suggest an alternative. I write about the code, not the person, and mention what I like. I answer within a few hours, because waiting is expensive. If the discussion becomes long, we talk and write down the result.'],
  ['t', 'Which protection rules do you set for main?', 'No direct push, only by pull request. No force push and no deletion. At least one approval by someone other than the author, which expires with new commits; for sensitive areas such as payment, security configuration, migrations or the pipeline itself, approval by the owners through CODEOWNERS. Required checks: compile, tests, static analysis, scanning for secrets and vulnerable dependencies. All conversations resolved.\nThe branch must be tested with the current main, either by the rule “up to date” or by a merge queue, if there are many merges. The rules hold for administrators as well; for emergencies there is a documented procedure that is logged. Depending on the requirements: signed commits and linear history. I keep the rules as few as possible: every check has to be quick and reliable, since flaky tests or a pipeline of 40 minutes lead to people looking for ways round. Required checks should therefore remain below about ten minutes.'],
  ['t', 'What are conventional commits good for, and what are they not good for?', 'They give the subject a fixed form: type, optional scope, description, and a mark for incompatible changes. From this, tools can determine the next semantic version, write a changelog and trigger releases. For libraries and components with several consumers that is a real relief, and nobody has to discuss version numbers. The type also reminds you to separate features from refactoring.\nThey do not replace a good message. “fix: fix bug” is formally correct and useless; the why belongs in the body. For a service that is continuously deployed and has no version consumers care about, the benefit is small. Wrong classification leads to wrong versions: an incompatible change marked as fix breaks consumers all the more, since they trust the number; API comparison tools such as japicmp or revapi check that. If a team introduces it, then with a check in the pipeline and, with squash merges, for the title of the pull request, as this becomes the commit.'],
  ['t', 'How do you integrate a very large change without a long-lived branch?', 'With branch by abstraction. First I introduce an interface in front of the part that is to be replaced; the old implementation remains and behaviour does not change. This is a small pull request that can go live. Then the new implementation is built next to it in several requests, tested but not active. Then both can run in parallel: the old one answers, the new one only calculates, and differences are logged. That gives certainty with real data.\nThen a feature flag switches over gradually, by percentage or by customer, with metrics and the possibility to go back within seconds. Finally the old code and the flag are deleted; this belongs in the plan from the beginning, or it stays forever. For databases, the counterpart is expand and contract. The advantages: no giant merge, continuous feedback, the work can be interrupted, and colleagues see the direction. The price is some additional code for a time.'],
  ['t', 'What happens in push, fetch and pull at the level of pointers?', 'My repository contains my branches, such as main, and remote-tracking branches, such as origin/main, which record the last known state of the server. fetch loads the missing objects and sets origin/main to what the server says; my main and my files stay the same.\npull does fetch and then joins origin/main with my current branch. If I have no commits of my own, my pointer moves forward; otherwise there is a merge commit or a rebase, depending on configuration. push sends the objects missing on the server and asks it to move its pointer. It agrees only if the old state is reachable from the new one, a fast-forward; otherwise it refuses with non-fast-forward. After success my origin/main moves as well. force switches this check off, force-with-lease replaces it by a comparison with my origin/main. Caution: an IDE that runs fetch in the background updates this value, and then the lease no longer protects; --force-if-includes helps there.'],
  ['t', 'Why sign commits, and what does it cost?', 'Author and committer are free text in Git. Anybody can commit under another name, and the history looks genuine. The platform checks only who pushes. Signing binds the commit to a key: with GPG, with S/MIME or, most simply, with the SSH key that most people already have. The platform displays it as verified and can demand it through a rule. This matters for supply chains, regulated areas and open source with many contributors; also for tags of releases, which consumers can check.\nThe effort: every person has to set up a key once and protect it; keys must be replaced and expired ones treated. Bots need a solution, too. With squash or rebase on the server the platform creates the commit and signs it itself, so the original signature is lost. And it proves only the origin, not quality: a compromised laptop signs malicious code just as well. So it complements reviews and protected branches and does not replace them.'],
  ['t', 'Two pull requests are green, yet main is red after both have been merged. How come, and what helps?', 'Each was tested against a state of main without the other. Textually they do not collide, but logically: one renames a method, the other uses the old name in a new place; or both add a migration with the same number. Git merges without a conflict, and the build fails.\nAs an immediate measure, main has priority: repair within minutes or revert one of the two, since everybody builds on it. As a permanent solution there are three stages. Pipelines test the merge result instead of the branch alone; that reduces the probability. The rule that a branch must be up to date before merging closes the gap, but with many requests everyone waits and rebuilds. A merge queue automates this: approved requests line up, each is tested together with those before it, and only what is green goes to main. Small, quickly merged requests also reduce the time window. And whoever merges stays reachable until main is green.'],
  ['c', 'The push check', 'Write `class Remote` with constructor `(Map<String, String> parent)` (commit → parent, the root is missing) and `String push(String branch, String commit, String mode, String lease)`. Modes: `normal` – new branch or fast-forward → `ok`, otherwise `rejected`; `force` → always `ok`; `lease` – `ok` only if the branch now stands at `lease` (null = must not exist), otherwise `stale`. Branch `main` accepts only `normal`, otherwise `protected`. If the commit is already there: `up-to-date` (in `normal`). `String get(String branch)`.', `import java.util.*;
class Remote {
    private final Map<String, String> parent, refs = new HashMap<>();
    Remote(Map<String, String> parent) { this.parent = parent; }
    String push(String branch, String commit, String mode, String lease) { refs.put(branch, commit); return "ok"; }
    String get(String branch) { return refs.get(branch); }
}`, `Remote r = new Remote(Map.of("b", "a", "c", "b", "x", "b", "c2", "x"));
checkEq("ok", r.push("main", "b", "normal", null), "new branch");
checkEq("ok", r.push("main", "c", "normal", null), "fast-forward");
checkEq("rejected", r.push("main", "x", "normal", null), "a sibling");
checkEq("protected", r.push("main", "x", "force", null), "main is protected");
checkEq("c", r.get("main"), "unchanged");
checkEq("up-to-date", r.push("main", "c", "normal", null), "same commit");
checkEq("ok", r.push("f", "c", "lease", null), "must not exist");
checkEq("stale", r.push("f", "c2", "lease", "b"), "someone else has pushed");
checkEq("ok", r.push("f", "c2", "lease", "c"), "lease fits");
checkEq("stale", r.push("f", "c", "lease", null), "exists already");
checkEq("rejected", r.push("f", "b", "normal", null), "backwards");
checkEq("ok", r.push("f", "a", "force", null), "force");
checkEq("a", r.get("f"), "end");`, `import java.util.*;
class Remote {
    private final Map<String, String> parent, refs = new HashMap<>();
    Remote(Map<String, String> parent) { this.parent = parent; }
    String push(String branch, String commit, String mode, String lease) {
        String now = refs.get(branch);
        if (branch.equals("main") && !mode.equals("normal")) return "protected";
        if (mode.equals("lease") && !Objects.equals(now, lease)) return "stale";
        if (mode.equals("normal") && now != null) {
            if (now.equals(commit)) return "up-to-date";
            if (!contains(commit, now)) return "rejected";
        }
        refs.put(branch, commit);
        return "ok";
    }
    private boolean contains(String from, String searched) {
        for (String c = from; c != null; c = parent.get(c)) if (c.equals(searched)) return true;
        return false;
    }
    String get(String branch) { return refs.get(branch); }
}`],
  ['c', 'Next version', 'Write `class SemVer` with `static String next(String version, List<String> messages)`. Subject = first line, form `type(scope)!: text` with an optional scope and `!`. `!` or a **line** beginning with `BREAKING CHANGE: ` → major; `feat` → minor; `fix` and `perf` → patch; everything else (also not readable) → no effect. Special rule: with major version 0, breaking raises only the **minor** and feat only the **patch**. A leading `v` is kept.', `import java.util.*;
class SemVer {
    static String next(String version, List<String> messages) {
        String[] v = version.split("[.]");
        for (String m : messages) if (m.startsWith("feat")) return v[0] + "." + (Integer.parseInt(v[1]) + 1) + ".0";
        return v[0] + "." + v[1] + "." + (Integer.parseInt(v[2]) + 1);
    }
}`, `checkEq("1.4.3", SemVer.next("1.4.2", List.of("fix: a", "docs: b")), "patch");
checkEq("1.5.0", SemVer.next("1.4.2", List.of("fix: a", "feat(cart): b", "perf: c")), "minor");
checkEq("v2.0.0", SemVer.next("v1.4.2", List.of("feat(api)!: b")), "major with v");
checkEq("2.0.0", SemVer.next("1.4.2", List.of("refactor: x\\n\\nBREAKING CHANGE: y")), "footer");
checkEq("1.4.3", SemVer.next("1.4.2", List.of("fix: text mentions BREAKING CHANGE: no")), "only at the beginning of a line");
checkEq("1.4.2", SemVer.next("1.4.2", List.of("chore: x", "feature: y", "feat without colon", "features!")), "no effect");
checkEq("0.4.0", SemVer.next("0.3.7", List.of("feat!: x")), "0.x breaking");
checkEq("0.3.8", SemVer.next("0.3.7", List.of("feat: x")), "0.x feat");
checkEq("1.10.0", SemVer.next("1.9.9", List.of("feat: x")), "numbers, not digits");`, `import java.util.*;
import java.util.regex.*;
class SemVer {
    private static final Pattern FORM = Pattern.compile("(\\\\w+)(\\\\([^)]*\\\\))?(!)?: .+");
    static String next(String version, List<String> messages) {
        String prefix = version.startsWith("v") ? "v" : "";
        int[] v = Arrays.stream(version.substring(prefix.length()).split("[.]")).mapToInt(Integer::parseInt).toArray();
        int level = 0;
        for (String message : messages) {
            Matcher m = FORM.matcher(message.lines().findFirst().orElse(""));
            if (!m.matches()) continue;
            boolean breaking = m.group(3) != null || message.lines().skip(1).anyMatch(l -> l.startsWith("BREAKING CHANGE: "));
            int l = breaking ? 3 : switch (m.group(1)) { case "feat" -> 2; case "fix", "perf" -> 1; default -> 0; };
            level = Math.max(level, l);
        }
        if (v[0] == 0 && level > 1) level--;
        return prefix + switch (level) {
            case 3 -> (v[0] + 1) + ".0.0";
            case 2 -> v[0] + "." + (v[1] + 1) + ".0";
            case 1 -> v[0] + "." + v[1] + "." + (v[2] + 1);
            default -> v[0] + "." + v[1] + "." + v[2];
        };
    }
}`],
  ['c', 'May this be merged?', 'Write `class Gate` with `static List<String> blockers(String author, Set<String> approvals, List<String> files, List<String[]> owners, Map<String, Boolean> checks, Set<String> required)`. Owners: pairs `{path prefix, person}`, the **last** match wins. Report in this order: `"approval missing"` (at least one, the author does not count); for each needed owner without approval `"owner: x"` (sorted, once; not if the author is the owner); for each required check that is not green or missing `"check: x"` (sorted).', `import java.util.*;
class Gate {
    static List<String> blockers(String author, Set<String> approvals, List<String> files, List<String[]> owners, Map<String, Boolean> checks, Set<String> required) {
        List<String> out = new ArrayList<>();
        if (approvals.isEmpty()) out.add("approval missing");
        return out;
    }
}`, `List<String[]> owners = List.of(new String[] {"", "ben"}, new String[] {"payment/", "eva"}, new String[] {"payment/docs/", "tom"});
Map<String, Boolean> green = Map.of("build", true, "test", true);
Set<String> req = Set.of("test", "build");
checkEq(List.of(), Gate.blockers("ana", Set.of("ben"), List.of("order/A.java"), owners, green, req), "all right");
checkEq(List.of("approval missing", "owner: ben"), Gate.blockers("ana", Set.of("ana"), List.of("a", "b"), owners, green, req), "own approval does not count");
checkEq(List.of("owner: eva"), Gate.blockers("ana", Set.of("ben"), List.of("order/A.java", "payment/B.java"), owners, green, req), "owner of the path");
checkEq(List.of("owner: tom"), Gate.blockers("ana", Set.of("eva"), List.of("payment/docs/x.md"), owners, green, req), "last match wins");
checkEq(List.of(), Gate.blockers("eva", Set.of("tom"), List.of("payment/B.java"), owners, green, req), "the author is the owner");
checkEq(List.of("check: scan", "check: test"), Gate.blockers("ana", Set.of("ben"), List.of("a"), owners, Map.of("build", true, "test", false, "lint", false), Set.of("test", "build", "scan")), "red and missing");`, `import java.util.*;
class Gate {
    static List<String> blockers(String author, Set<String> approvals, List<String> files, List<String[]> owners, Map<String, Boolean> checks, Set<String> required) {
        Set<String> valid = new HashSet<>(approvals);
        valid.remove(author);
        List<String> out = new ArrayList<>();
        if (valid.isEmpty()) out.add("approval missing");
        Set<String> needed = new TreeSet<>();
        for (String f : files) {
            String owner = null;
            for (String[] o : owners) if (f.startsWith(o[0])) owner = o[1];
            if (owner != null && !owner.equals(author) && !valid.contains(owner)) needed.add(owner);
        }
        needed.forEach(o -> out.add("owner: " + o));
        for (String c : new TreeSet<>(required)) if (!checks.getOrDefault(c, false)) out.add("check: " + c);
        return out;
    }
}`],
],
'git-hygiene': [
  ['m', 'Which file does **not** belong in the repository?', ['`pom.xml`', '`target/shop.jar`', '`mvnw`', '`.gitignore`'], 1, 'It is generated from the sources.'],
  ['m', 'What does the pattern `*.class` ignore?', ['Class files at every depth', 'Only those in the root', 'Folders named class', 'Java sources'], 0, 'Without a slash a pattern applies everywhere.'],
  ['m', 'What does `/build` in `.gitignore` mean?', ['Every folder `build`', 'The folder `/build` of the operating system', 'Only `build` next to this `.gitignore`', 'Nothing'], 2, 'The slash at the beginning anchors the pattern.'],
  ['m', 'What does the slash at the end of `target/` do?', ['Anchors the pattern', 'Nothing', 'Makes an exception', 'Restricts it to folders'], 3, 'A file named `target` would not be ignored.'],
  ['m', '`out/` and `!out/keep.txt` are in `.gitignore`. What applies to `out/keep.txt`?', ['Visible', 'Ignored, since Git does not look into the ignored folder', 'An error', 'Visible only on Linux'], 1, 'With `out/*` instead the exception works.'],
  ['m', 'How do you stop tracking `target/` without deleting the files?', ['`git rm -r --cached target`', '`rm -rf target`', 'Enter it in `.gitignore`', '`git clean target`'], 0, 'Then commit, and keep the line in `.gitignore`.'],
  ['m', 'Which command names the line that ignores a file?', ['`git status -i`', '`git ls-files`', '`git check-ignore -v`', '`git blame .gitignore`'], 2, 'Output: file, line, pattern.'],
  ['m', 'Where do patterns for your personal editor belong?', ['In the project’s `.gitignore`', 'In `.gitattributes`', 'In the README', 'In your global exclude file'], 3, '`core.excludesFile`.'],
  ['m', 'Which generated file should be committed nevertheless?', ['`*.class`', 'The lock file for dependencies', 'Test reports', '`*.log`'], 1, 'It makes the build reproducible.'],
  ['m', 'A script fails with `/bin/bash^M: bad interpreter`. What is the cause?', ['Windows line endings', 'Missing rights', 'Wrong shell version', 'Too long a path'], 0, '`*.sh text eol=lf` in `.gitattributes`.'],
  ['m', 'Why is `.gitattributes` better than `core.autocrlf`?', ['It is faster', 'It is newer', 'It is in the project and applies to everyone', 'It works without Git'], 2, 'The setting on each computer gets forgotten.'],
  ['m', 'What does Git LFS store in the repository?', ['The compressed file', 'Nothing', 'The first megabyte', 'A small text file with hash and size'], 3, 'The content is on a separate server.'],
  ['m', '`mvnw: Permission denied` in the pipeline. What helps?', ['`chmod 777 /`', '`git update-index --chmod=+x mvnw`', 'Reinstalling Maven', '`git mv mvnw mvnw`'], 1, 'The executable bit is part of the tree.'],
  ['m', 'You renamed `Orderservice.java` to `OrderService.java` in the Windows explorer, and Git shows nothing. What do you use?', ['`git mv`', '`git add .`', '`git clean`', '`git stash`'], 0, 'It changes the name in the index explicitly.'],
  ['m', 'Are hooks in `.git/hooks` transferred when cloning?', ['Yes', 'Only `pre-commit`', 'No', 'Only over SSH'], 2, 'Use `core.hooksPath` or a tool.'],
  ['m', 'Why may a check that must hold not only be a hook?', ['Hooks are slow', 'Hooks need root', 'Hooks run on the server', 'Hooks can be bypassed with `--no-verify`'], 3, 'The pipeline is binding.'],
  ['m', 'What does a scanner such as gitleaks look for?', ['Missing licences', 'Known forms of keys and random-looking strings', 'Long lines', 'Unused imports'], 1, 'Weak passwords such as `changeme` can escape it.'],
  ['m', 'What is `.git-blame-ignore-revs` for?', ['Skipping formatting commits in `git blame`', 'Ignoring files', 'Deleting authors', 'Hiding branches'], 0, 'So the real author of a line remains visible.'],
  ['m', 'A dump of 700 MB was deleted in a later commit. How large is the clone?', ['Small again', 'Half as large', 'Still large, as the history contains it', 'Depends on the branch'], 2, 'Only rewriting the history removes it.'],
  ['m', 'Which option makes clones in a pipeline small without rewriting?', ['`--bare`', '`--mirror`', '`--recursive`', '`--depth 1`'], 3, 'Tools that need the history then need more depth.'],
  ['o', `Pattern p = Pattern.compile("(?:.*/)?[^/]*\\\\Q.class\\\\E");
System.out.println(p.matcher("a/b/X.class").matches() + " " + p.matcher("X.java").matches());`, ['false false', 'true false', 'true true', 'false true'], 1, '`*.class` applies at every depth.'],
  ['o', `Pattern p = Pattern.compile("logs/[^/]*\\\\.log");
System.out.println(p.matcher("logs/a.log").matches() + " " + p.matcher("logs/sub/a.log").matches());`, ['true false', 'true true', 'false true', 'false false'], 0, 'A single `*` does not cross a slash.'],
  ['o', `List<String> rules = List.of("*.jar", "!wrapper.jar");
boolean ignored = false;
for (String r : rules) {
    boolean no = r.startsWith("!");
    if ("wrapper.jar".matches((no ? r.substring(1) : r).replace(".", "\\\\.").replace("*", ".*"))) ignored = !no;
}
System.out.println(ignored);`, ['true', 'null', 'false', 'a PatternSyntaxException'], 2, 'The last matching rule wins.'],
  ['o', `String windows = "a\\r\\nb\\r\\n";
System.out.println(windows.length() + " " + windows.replace("\\r\\n", "\\n").length());`, ['4 4', '6 6', '8 4', '6 4'], 3, 'Two carriage returns fewer.'],
  ['o', `String line = "#!/bin/bash\\r";
System.out.println(line.equals("#!/bin/bash") + " " + line.strip().equals("#!/bin/bash"));`, ['true true', 'false true', 'false false', 'true false'], 1, 'The invisible character makes it another interpreter name.'],
  ['o', `Set<String> linux = new HashSet<>(List.of("OrderService.java", "Orderservice.java"));
Set<String> windows = new TreeSet<>(String.CASE_INSENSITIVE_ORDER);
windows.addAll(linux);
System.out.println(linux.size() + " " + windows.size());`, ['2 1', '2 2', '1 1', '1 2'], 0, 'Two files on Linux, one on Windows.'],
  ['o', `Set<String> tracked = Set.of("target/a", "src/A"), ignored = Set.of("target/a", "target/b"), work = Set.of("target/a", "target/b", "src/A", "src/B");
System.out.println(new TreeSet<>(work).stream().filter(f -> !tracked.contains(f) && !ignored.contains(f)).toList());`, ['[target/b]', '[target/a, src/B]', '[src/B]', '[src/A, src/B]'], 2, 'Shown as `??`. `target/a` remains tracked in spite of the ignore rule.'],
  ['o', `int versions = 60;
double jarMb = 45, textKb = 20;
System.out.println(Math.round(versions * jarMb) + " MB vs about " + Math.round(textKb) + " KB + differences");`, ['45 MB vs about 20 KB + differences', '60 MB vs about 1200 KB + differences', '2700 MB vs about 1200 KB + differences', '2700 MB vs about 20 KB + differences'], 3, 'Binary versions are stored almost in full, text as differences.'],
  ['o', `String value = "changeme";
long different = value.chars().distinct().count();
System.out.println(value.length() >= 12 && different > 8 ? "suspicious" : "not noticed");`, ['suspicious', 'not noticed', 'changeme', 'true'], 1, 'A scanner overlooks weak passwords; a review should not.'],
  ['o', `System.out.println(Pattern.matches(".*AKIA[0-9A-Z]{16}.*", "key=" + "AKIA" + "IOSFODNN7EXAMPLE"));`, ['true', 'false', 'AKIA', 'an exception'], 0, 'The known form of AWS access keys.'],
  ['o', `Map<Character, Integer> count = new TreeMap<>();
for (char c : "aabb".toCharArray()) count.merge(c, 1, Integer::sum);
double bits = 0;
for (int n : count.values()) { double p = n / 4.0; bits -= p * Math.log(p) / Math.log(2); }
System.out.println(bits);`, ['0.0', '2.0', '1.0', '4.0'], 2, 'Two equally frequent characters: one bit each.'],
  ['o', `String path = "shop/target/classes/A.class";
String[] parts = path.split("/");
System.out.println(Arrays.asList(parts).subList(0, parts.length - 1).contains("target") ? "ignored" : "visible");`, ['visible', 'true', 'shop', 'ignored'], 3, '`target/` applies to a folder at any depth.'],
  ['t', 'What belongs in a Git repository, and what does not?', 'In it belongs what people write and what is needed to build and run the project: sources, tests, build files, the wrapper including its small JAR, database migrations, configuration without secrets, pipeline definitions, Dockerfiles, documentation. Additionally lock files, though generated, because they make the build reproducible.\nNot in it: results such as target, build, class files, reports and logs; dependencies as JARs, for which there are repository managers; personal IDE settings; heap dumps and database dumps, which are large and contain customer data; and secrets of any kind. The test question is: can it be generated from the rest? Then it stays out. And would it be bad if everyone with access to the repository saw it, forever? Then too. I set up .gitignore and .gitattributes in the first commit, since removing it from the history later is laborious.'],
  ['t', 'How does .gitignore work, and what are typical mistakes?', 'One pattern per line, the last matching one wins. Without a slash a pattern applies at every depth, with one at the beginning or in the middle it is relative to the folder of the file, with one at the end only to folders. A star does not cross folders, two stars do. An exclamation mark makes an exception.\nTypical mistakes: the file is already tracked, then the rule has no effect until git rm --cached. An exception within an ignored folder, which cannot work, as Git does not enter the folder; one ignores the contents with a star instead. *.jar without an exception for the wrapper, so that the build fails on other computers. A pattern that is too broad, such as build or out, which also hits a package in the source code; then a class is missing in the commit and nobody notices, because git status does not show it. git check-ignore -v explains each case, and git status --ignored shows everything that is hidden.'],
  ['t', '“It works on my computer but not in the pipeline.” Which causes from the area of Git do you check?', 'First: is everything committed? An untracked new class or a file that a broad ignore rule hides. git status --ignored and a fresh clone into another folder show it immediately. Second, upper and lower case: on Windows and macOS OrderService and Orderservice are the same file, on Linux not; git mv corrects it.\nThird, line endings: a shell script with CRLF fails with bad interpreter or command not found; .gitattributes with eol=lf solves it for all. Fourth, the executable bit of mvnw or gradlew, which Windows does not know; git update-index --chmod=+x. Fifth, submodules or LFS files that the pipeline does not fetch, so that a pointer text lies there instead of the file. Sixth, a shallow clone, if a plug-in needs the history or tags. Apart from Git: other JDK, locale, time zone, environment variables. The fresh clone in a container is the best test, since it reproduces the pipeline.'],
  ['t', 'How do you prevent secrets from getting into the repository?', 'By several layers. The most important: there is no reason to put them there. Configuration contains references to environment variables or to a vault, and an example file with invented values shows what is needed. Local values are in an ignored file. Even better are short-lived credentials without any stored password, such as roles in the cloud or OIDC in the pipeline.\nThen checks: a scanner such as gitleaks in the pre-commit hook, which costs a fraction of a second. As hooks can be bypassed, the same scanner runs in the pipeline, and the platform refuses pushes with recognised keys. Once, the whole history is scanned. Reviews look for it as well, since scanners overlook weak passwords. And for the case that it happens anyway, there is a short instruction: rotate at once, check usage, then tidy up. Nobody is blamed, or the next one will be kept quiet. Dumps and logs with personal data are treated like secrets.'],
  ['t', 'What do you do with large files in connection with Git?', 'First ask whether they belong there. Libraries come from a repository manager by coordinates, builds are stored there as well. Test data I generate or load from an object storage with a checksum. Dumps have no place there at all. A limit on the server, for example 10 MB, prevents accidents.\nIf they are real sources, such as designs or models that are versioned with the code, I use Git LFS: the repository holds a pointer with hash and size, the contents are loaded on checkout. It must be set up before the first commit of such files; each environment, also the pipeline, needs the extension, and storage and traffic are often charged. If the repository is already too large, shallow and partial clones help immediately. For good, only rewriting with filter-repo helps, which changes all hashes and thus needs an appointment with the whole team, closed pull requests and a new clone for everyone.'],
  ['t', 'How do you deal with line endings in a team using Windows, macOS and Linux?', 'Through a .gitattributes file in the project, so that it does not depend on settings of individual computers. “* text=auto” makes Git recognise text files and store them with LF in the repository. For the working tree I fix it where it matters: shell scripts, mvnw, gradlew and Dockerfiles with eol=lf, batch files with eol=crlf. Binary files such as jar, png, p12 are marked binary, so that nothing is converted; a converted keystore is destroyed.\nIf the file is introduced later, one runs git add --renormalize once and commits that separately, best when few branches are open, and enters the hash in .git-blame-ignore-revs. An .editorconfig ensures that IDEs create new files correctly. For checking there is git ls-files --eol, which shows index, working tree and attribute. Symptoms that lead there: bad interpreter with ^M, diffs where the entire file is changed, and tests which compare multi-line text and fail only on Windows.'],
  ['t', 'Which Git hooks do you consider useful?', 'Few and quick ones. pre-commit: format the changed files and scan for secrets, both below two seconds. commit-msg: check the form of the message, if the team has agreed on one. pre-push: compile and the fast tests, at most a minute. More leads to people bypassing them with --no-verify, and rightly so.\nHooks are not transferred on cloning. So I put them in a folder of the project and set core.hooksPath, or use a tool such as pre-commit or lefthook; for Java projects a Gradle or Maven plug-in can set this up at the first build. Everything that must hold is also in the pipeline, since hooks are voluntary. The benefit of the hook is the short distance: I notice in seconds what the pipeline would report in ten minutes. A formatter should correct rather than refuse. And foreign repositories cannot install hooks unnoticed, which is a deliberate security decision of Git.'],
  ['t', 'How do you introduce uniform formatting in an old project?', 'The machine decides, not the taste. I choose a formatter such as google-java-format or palantir and integrate it with Spotless into the build: apply formats, check fails in the pipeline. An .editorconfig gives the IDEs the basics. Discussions about details I end by saying that any uniform format is better than two good ones.\nThen the changeover. Variant one: format only changed files, with Spotless and ratchetFrom origin/main; no big commit, but mixed diffs over months. Variant two: everything at once in one commit without any other change, at a time with few open branches. Its hash goes into .git-blame-ignore-revs, which GitHub respects as well, and locally blame.ignoreRevsFile. Open branches are helped by first running the formatter on their side and then merging. I prefer the second one, as the period of confusion is short. Afterwards nobody writes style remarks in reviews any more; that is the real gain.'],
  ['t', 'A repository is 3 GB in size. How do you proceed?', 'Measure first: git count-objects -vH for the total, then list the largest blobs of the history by rev-list and cat-file, with paths. Usually there are a few culprits: JARs, dumps, videos, or build results from the early days. Then relieve immediately without risk: --depth 1 in pipelines, or a cached mirror, --filter=blob:none for developers, who then only load contents when needed.\nFor the lasting solution I weigh the effort. git filter-repo removes the large objects from the entire history; all following hashes change. So: an appointment, all pull requests merged or noted, rewriting in a fresh clone, force push with protection lifted for a short time, everyone clones anew, the old repository remains as a read-only archive because of links in tickets. At the platform, garbage collection has to be triggered. Afterwards prevention: a size limit, ignore rules, LFS where appropriate. If shallow clones are sufficient, one may also leave it be.'],
  ['t', 'What is in the first commit of a new Java project of yours?', 'A project that builds and has a test, not a collection of files. The build with wrapper, so that a clone and one command are enough, with the version of the JDK fixed as a toolchain. .gitignore for build results, logs, dumps, .env and IDE files, with the exception for the wrapper JAR. .gitattributes with text=auto, LF for scripts, binary for JARs and keystores. .editorconfig and a formatter in the build.\nA README with three sections: what is it, how do I build and start it, where do I find more. An .env.example. The definition of the pipeline with build, tests and a scan for secrets, and on the platform protection for main. Perhaps CODEOWNERS and a template for pull requests, if several teams are involved. All of it takes less than an hour, with a template a few minutes, and each of these files prevents a class of problems that would later cost days. What I leave out: rules for cases that have not occurred yet.'],
  ['c', 'A small .gitignore', 'Write `class Ignore` with constructor `(List<String> lines)` and `boolean ignored(String path)` for file paths with `/`. Rules: empty lines and `#` comments are skipped; no slash = every depth; `/` at the end = only folders; `/` at the start = only at the top (other slashes do not occur); `*` = any characters without `/`; `!` = exception, the last match wins. If a folder on the way is ignored, everything in it is ignored.', `import java.util.*;
class Ignore {
    private final List<String> lines;
    Ignore(List<String> lines) { this.lines = lines; }
    boolean ignored(String path) {
        for (String l : lines) if (path.contains(l.replace("*", ""))) return true;
        return false;
    }
}`, `Ignore i = new Ignore(List.of("# build", "", "target/", "*.class", "/build", ".env", "!.env.example", "*.jar", "!wrapper.jar", "out/", "!keep.txt", "log*"));
for (String p : List.of("target/a", "x/target/b/c", "A.class", "a/b/A.class", "build", "build/x", ".env", "conf/.env", "lib/a.jar", "out/keep.txt", "logs/a", "x/log.txt"))
    check(i.ignored(p), p + " is ignored");
for (String p : List.of("target", "x/target", "A.classes", "m/build/x", ".env.example", "g/wrapper.jar", "xenv", "keep.txt", "catalog/x", "src/A.java"))
    check(!i.ignored(p), p + " is visible");`, `import java.util.*;
import java.util.regex.Pattern;
class Ignore {
    private record Rule(Pattern pattern, boolean exception, boolean folder, boolean top) { }
    private final List<Rule> rules = new ArrayList<>();
    Ignore(List<String> lines) {
        for (String l : lines) {
            if (l.isBlank() || l.startsWith("#")) continue;
            boolean exception = l.startsWith("!"); if (exception) l = l.substring(1);
            boolean folder = l.endsWith("/"); if (folder) l = l.substring(0, l.length() - 1);
            boolean top = l.startsWith("/"); if (top) l = l.substring(1);
            StringBuilder re = new StringBuilder();
            for (char c : l.toCharArray()) re.append(c == '*' ? "[^/]*" : Pattern.quote("" + c));
            rules.add(new Rule(Pattern.compile(re.toString()), exception, folder, top));
        }
    }
    boolean ignored(String path) {
        String[] parts = path.split("/");
        for (int n = 0; n < parts.length; n++) {
            boolean isFolder = n < parts.length - 1, hit = false;
            for (Rule r : rules)
                if ((isFolder || !r.folder()) && (n == 0 || !r.top()) && r.pattern().matcher(parts[n]).matches()) hit = !r.exception();
            if (hit) return true;
        }
        return false;
    }
}`],
  ['c', 'Normalise line endings', 'Write `class Eol` with `static String normalise(byte[] file, String attribute)` for ISO-8859-1 text. `binary` → unchanged; `lf` → every CRLF becomes LF; `crlf` → every line end becomes CRLF (existing CRLF not doubled); `auto` → like `lf`, but unchanged if there is a zero byte in the first 8000 bytes. A single CR stays. Anything else → `IllegalArgumentException`.', `import java.nio.charset.StandardCharsets;
class Eol {
    static String normalise(byte[] file, String attribute) {
        String s = new String(file, StandardCharsets.ISO_8859_1);
        return attribute.equals("crlf") ? s.replace("\\n", "\\r\\n") : s.replace("\\r", "");
    }
}`, `byte[] mixed = "a\\r\\nb\\nc\\rd".getBytes();
checkEq("a\\nb\\nc\\rd", Eol.normalise(mixed, "lf"), "lf, single CR stays");
checkEq("a\\r\\nb\\r\\nc\\rd", Eol.normalise(mixed, "crlf"), "crlf, not doubled");
checkEq("a\\r\\nb\\nc\\rd", Eol.normalise(mixed, "binary"), "binary");
checkEq("a\\nb\\nc\\rd", Eol.normalise(mixed, "auto"), "auto = text");
byte[] keystore = {1, 13, 10, 0, 13, 10};
checkEq(6, Eol.normalise(keystore, "auto").length(), "auto recognises binary");
byte[] late = new byte[9000]; java.util.Arrays.fill(late, (byte) 'x'); late[8500] = 0; late[10] = 13; late[11] = 10;
checkEq(8999, Eol.normalise(late, "auto").length(), "zero byte only after 8000");
boolean refused = false; try { Eol.normalise(mixed, "LF"); } catch (IllegalArgumentException e) { refused = true; }
check(refused, "unknown attribute");`, `import java.nio.charset.StandardCharsets;
class Eol {
    static String normalise(byte[] file, String attribute) {
        String s = new String(file, StandardCharsets.ISO_8859_1);
        String lf = s.replace("\\r\\n", "\\n");
        return switch (attribute) {
            case "binary" -> s;
            case "lf" -> lf;
            case "crlf" -> lf.replace("\\n", "\\r\\n");
            case "auto" -> {
                int zero = s.indexOf('\\0');
                yield zero >= 0 && zero < 8000 ? s : lf;
            }
            default -> throw new IllegalArgumentException(attribute);
        };
    }
}`],
  ['c', 'Which blobs make it large?', 'Write `class Diet` with `record Blob(String path, String hash, long size)` (nested) and `static List<String> report(List<Blob> history, Set<String> headHashes, long limit)`. The history contains one entry per commit, so the same hash can occur several times; it counts once. For each path whose versions together exceed `limit`: `"path: n versions, s bytes"`, plus `" (deleted)"` if none of its hashes is in HEAD. Largest first, ties by path.', `import java.util.*;
class Diet {
    record Blob(String path, String hash, long size) { }
    static List<String> report(List<Blob> history, Set<String> headHashes, long limit) {
        List<String> out = new ArrayList<>();
        for (Blob b : history) if (b.size() > limit) out.add(b.path() + ": 1 versions, " + b.size() + " bytes");
        return out;
    }
}`, `var h = List.of(new Diet.Blob("lib/o.jar", "j1", 45), new Diet.Blob("lib/o.jar", "j1", 45), new Diet.Blob("lib/o.jar", "j2", 46), new Diet.Blob("lib/o.jar", "j3", 47),
    new Diet.Blob("dump.sql", "d1", 700), new Diet.Blob("A.java", "a1", 1), new Diet.Blob("A.java", "a2", 1), new Diet.Blob("b.png", "p", 138));
checkEq(List.of("dump.sql: 1 versions, 700 bytes (deleted)", "b.png: 1 versions, 138 bytes", "lib/o.jar: 3 versions, 138 bytes"), Diet.report(h, Set.of("j3", "a2", "p"), 100), "report");
checkEq(List.of(), Diet.report(h, Set.of(), 700), "exactly the limit is allowed");`, `import java.util.*;
class Diet {
    record Blob(String path, String hash, long size) { }
    static List<String> report(List<Blob> history, Set<String> headHashes, long limit) {
        Map<String, Set<Blob>> byPath = new TreeMap<>();
        for (Blob b : history) byPath.computeIfAbsent(b.path(), p -> new HashSet<>()).add(b);
        Map<String, Long> total = new HashMap<>();
        byPath.forEach((p, blobs) -> total.put(p, blobs.stream().mapToLong(Blob::size).sum()));
        return byPath.keySet().stream().filter(p -> total.get(p) > limit)
            .sorted(Comparator.comparing((String p) -> -total.get(p)).thenComparing(p -> p))
            .map(p -> p + ": " + byPath.get(p).size() + " versions, " + total.get(p) + " bytes"
                + (byPath.get(p).stream().anyMatch(b -> headHashes.contains(b.hash())) ? "" : " (deleted)"))
            .toList();
    }
}`],
],
'linux-for-java': [
  ['m', '`java -jar shop.jar -Xmx512m`: what happens?', ['The heap is limited to 512 MB', '`-Xmx512m` is passed to `main` as an argument', 'The JVM does not start', 'The JAR is unpacked'], 1, 'JVM options belong before `-jar`.'],
  ['m', 'What does `export X=1` apply to?', ['This shell and programs started from it', 'All users', 'All running services', 'The next reboot'], 0, 'systemd services do not see it.'],
  ['m', 'What does plain `kill <pid>` send?', ['SIGKILL', 'SIGHUP', 'SIGTERM', 'SIGQUIT'], 2, 'The JVM runs its shutdown hooks.'],
  ['m', 'What does exit code 143 mean?', ['Out of memory', 'Exception in main', 'JVM crash', '128 + 15: ended by SIGTERM'], 3, 'Normal when stopping a service.'],
  ['m', 'What does exit code 137 often point to?', ['A normal deployment', 'The OOM killer or the memory limit of the container', 'A missing class', 'A used port'], 1, '128 + 9 = SIGKILL.'],
  ['m', 'What does `kill -3 <pid>` do to a JVM?', ['It prints a thread dump', 'It ends it after 3 seconds', 'It restarts it', 'It clears the heap'], 0, 'SIGQUIT is handled by the JVM.'],
  ['m', 'Why `SuccessExitStatus=143` in a systemd unit for Java?', ['For faster starts', 'For more memory', 'So that a proper stop does not count as a failure', 'So that it restarts'], 2, 'The JVM returns 143 after SIGTERM.'],
  ['m', 'What must you do after changing a unit file?', ['Reboot', 'Nothing', '`systemctl enable`', '`systemctl daemon-reload` and restart the service'], 3, 'Otherwise systemd uses the old version.'],
  ['m', 'Which value in `top` shows how much RAM the process really uses?', ['VIRT', 'RES', 'SHR', 'NI'], 1, 'VIRT is reserved address space.'],
  ['m', 'Which command shows who is listening on port 8080?', ['`ss -ltnp`', '`df -h`', '`ps -p 8080`', '`curl 8080`'], 0, 'With `sudo` you also see processes of others.'],
  ['m', 'The service listens on `127.0.0.1:8080`. What follows?', ['Everybody can reach it', 'It uses UDP', 'Only programs on the same machine can reach it', 'It is encrypted'], 2, 'From outside it needs `0.0.0.0` or a proxy.'],
  ['m', 'You deleted an 8 GB log, but `df` shows no gain. Why?', ['`df` is wrong', 'It is in the recycle bin', 'The disk is broken', 'A process still has the file open'], 3, '`lsof +L1` finds it; `truncate -s 0` would have been better.'],
  ['m', '“No space left on device”, `df -h` shows 40 % free. What do you check?', ['The CPU', '`df -i`: inodes', 'The port', 'The time zone'], 1, 'Millions of small files use up the inodes.'],
  ['m', '`jcmd <pid>` says “Unable to open socket file”. The usual reason?', ['You are another user than the process', 'The JVM is too new', 'No network', 'The heap is full'], 0, '`sudo -u shop jcmd …`.'],
  ['m', 'Why take several thread dumps at intervals?', ['One is always damaged', 'For a mean value of the heap', 'Only what stays in the same place hangs', 'The first is empty'], 2, 'One dump is only a snapshot.'],
  ['m', 'Which part of a stack trace usually names the root cause?', ['The first line', 'The longest line', 'The line with your name', 'The last “Caused by”'], 3, 'Above it there is wrapping.'],
  ['m', 'Which option of `grep` shows the 30 lines **after** a hit?', ['`-B 30`', '`-A 30`', '`-c 30`', '`-v 30`'], 1, 'After; `-B` before, `-C` both.'],
  ['m', 'Why should a web application not run as root?', ['A hole in it would give the whole machine away', 'Root is slower', 'Java forbids it', 'Root has no network'], 0, 'Use a system user without a login.'],
  ['m', 'Which rights suit a file with secrets for the service?', ['777', '644', '600', '755'], 2, 'Only the owner may read and write.'],
  ['m', 'What should you do before restarting a hanging instance?', ['Delete the logs', 'Empty the cache', '`chmod 777`', 'Save thread dumps and logs'], 3, 'The restart destroys the evidence.'],
  ['o', `int code = 137;
System.out.println(code > 128 ? "signal " + (code - 128) : "exit");`, ['signal 137', 'signal 9', 'exit', 'signal 15'], 1, '137 − 128 = 9, which is SIGKILL.'],
  ['o', `List<String> lines = List.of("b", "a", "b");
int groups = 1;
for (int i = 1; i < lines.size(); i++) if (!lines.get(i).equals(lines.get(i - 1))) groups++;
System.out.println(groups);`, ['3', '2', '1', '0'], 0, 'This is how many lines `uniq` prints without a `sort`.'],
  ['o', `List<String> lines = Stream.of("b", "a", "b").sorted().distinct().toList();
System.out.println(lines);`, ['[b, a]', '[b, a, b]', '[a, b]', '[a, b, b]'], 2, 'Like `sort -u`.'],
  ['o', `String[] cmd = {"java", "-Xmx512m", "-jar", "shop.jar", "--port=1", "-Xms1g"};
int jar = List.of(cmd).indexOf("-jar");
System.out.println(List.of(cmd).subList(jar + 2, cmd.length));`, ['[shop.jar, --port=1]', '[-Xmx512m]', '[--port=1]', '[--port=1, -Xms1g]'], 3, 'All that comes after the JAR goes to `main`.'],
  ['o', `System.out.println(Integer.toHexString(4733) + " " + Integer.parseInt("127d", 16));`, ['4733 127', '127d 4733', '0x127d 4733', '127D 4733'], 1, 'From the thread number in `top -H` to the nid in the dump.'],
  ['o', `int mode = 0640;
System.out.println(Integer.toOctalString(mode) + " " + ((mode & 0004) != 0));`, ['640 false', '640 true', '416 false', '0640 false'], 0, 'Others may not read.'],
  ['o', `double load = 12;
int cores = 4;
System.out.println(load / cores > 1 ? "queue: " + (int) (load - cores) + " waiting" : "free");`, ['free', 'queue: 3 waiting', 'queue: 8 waiting', 'queue: 12 waiting'], 2, 'A load of 12 with 4 cores.'],
  ['o', `String env = "DB_URL=jdbc:x\\0MODE=prod\\0";
System.out.println(env.split("\\0").length + " " + env.split("\\0")[1]);`, ['3 MODE=prod', '1 DB_URL=jdbc:x', '2 DB_URL=jdbc:x', '2 MODE=prod'], 3, '`/proc/<pid>/environ` separates by zero bytes.'],
  ['o', `String key = "SPRING_DATASOURCE_URL";
System.out.println(key.toLowerCase(Locale.ROOT).replace('_', '.'));`, ['spring_datasource_url', 'spring.datasource.url', 'SPRING.DATASOURCE.URL', 'spring-datasource-url'], 1, 'Spring’s mapping of environment variables, simplified.'],
  ['o', `Throwable t = new IllegalStateException("order", new RuntimeException("service", new java.io.IOException("refused")));
while (t.getCause() != null) t = t.getCause();
System.out.println(t.getMessage());`, ['refused', 'order', 'service', 'null'], 0, 'The last “Caused by” in the stack trace.'],
  ['o', `int heap = 512, metaspace = 120, threads = 200, direct = 40;
int rss = heap + metaspace + threads + direct;
System.out.println(rss + " " + (rss > 768 ? "137" : "ok"));`, ['512 ok', '768 ok', '872 137', '832 137'], 2, 'With a limit of 768 MB, the process is killed though the heap is only 512.'],
  ['o', `List<Integer> ms = List.of(120, 3000, 95, 3001);
System.out.println(ms.stream().filter(v -> v > 1000).count() + " " + ms.stream().mapToInt(v -> v).average().orElse(0));`, ['2 1500.0', '1 1554.0', '4 1554.0', '2 1554.0'], 3, 'Like `awk` with `$n>1000` and an average.'],
  ['t', 'A service on a Linux server no longer answers. How do you proceed?', 'From the outside to the inside. First curl against the health endpoint on the server itself: if it answers, the problem lies in the load balancer, network or firewall. Otherwise systemctl status: is it running, since when, was it restarted? Then the log with journalctl for the last minutes from the first warning on, since the first error is more interesting than the last. Then resources: top for CPU, free for memory, df -h and df -i for the disk, ss for the port and connections.\nIf the process lives but does not react, I take three thread dumps ten seconds apart with jcmd, as the user of the service. If all threads are waiting for the connection pool or for an external system, the cause is there. Before a restart I save dumps and logs, because they are gone afterwards. If users are affected, restoring the service has priority, and the analysis follows with the saved material. At the end there is a note: cause, measure, alarm that would have reported it earlier.'],
  ['t', 'What is the difference between kill and kill -9 for a Java application?', 'kill sends SIGTERM. The JVM catches it, runs the shutdown hooks and ends with 143. Spring Boot takes no new requests, finishes the current ones, stops listeners and closes the connection pool. Data and messages remain consistent.\nkill -9 sends SIGKILL, which goes to the kernel and cannot be caught. The process vanishes at once: no hooks, no finally, no flushing of buffers. Transactions are rolled back by the database, but messages may be processed twice, locks remain until they expire, and files can be half written. The exit code is 137. So I first stop properly by systemctl stop or kill, wait for the set time, and only then use -9; systemd and Kubernetes do exactly this. Before that I take a thread dump, as a process that does not react to SIGTERM often has a hanging hook or a non-daemon thread. If 137 occurs without anybody having done it, it was usually the OOM killer.'],
  ['t', 'How do you run a Spring Boot application on a Linux VM in production?', 'As a systemd service. I create a system user without a login; the JAR lies in /opt, belongs to root and is only readable for the service. The unit names user, working directory, ExecStart with the JVM options before -jar, an EnvironmentFile with rights 600 for secrets, Restart=on-failure with a pause, SuccessExitStatus=143, TimeoutStopSec longer than the graceful shutdown, LimitNOFILE and a memory limit. Hardening options such as NoNewPrivileges and ProtectSystem cost nothing.\nFor memory I set MaxRAMPercentage or -Xmx with room for metaspace and threads, ExitOnOutOfMemoryError and a heap dump to a disk with space. Logs go to stdout and thus to journald, from where they are collected centrally. In front is nginx or a load balancer with TLS. Deployment: new JAR in a folder of its own, switch a link, restart, health check, and back in case of failure. With two instances one after the other, without interruption. All of it is described in Ansible or similar, not typed by hand.'],
  ['t', 'The process was ended with exit code 137. How do you find the cause?', '137 is 128 + 9, thus SIGKILL. Either somebody or a program sent kill -9, for instance systemd after TimeoutStopSec, or the kernel killed the process for lack of memory. I look at dmesg -T or journalctl -k for “Killed process”; in Kubernetes kubectl describe shows OOMKilled, in Docker docker inspect.\nIf it was memory, I distinguish: was the limit of the container exceeded, or was the whole machine full? Java needs more than the heap: metaspace, thread stacks, code cache, direct buffers. So a heap of 512 MB in a container of 512 MB is bound to fail. I compare the limit with the RSS over time, use Native Memory Tracking by jcmd VM.native_memory, and look whether the heap or the rest grows. Remedy: MaxRAMPercentage at about 70 percent, limit the number of threads, find a leak by a heap dump. The difference from OutOfMemoryError: that is thrown by the JVM and stands in the log; with 137 the log simply ends in the middle.'],
  ['t', 'Which tools do you use to search logs on the server?', 'journalctl for services: -u for the unit, --since and --until for the time, -p for the level, -f to follow, -o cat for the bare message. For files less instead of an editor, tail -f or less +F to follow. grep with -A for the lines after a hit, so that the stack trace is included, -C for the surroundings, -v to exclude, -c to count, -E for several terms, and zgrep for rotated files.\nFor evaluation I combine: grep ERROR, take a column with awk, sort, uniq -c, sort -rn, head gives the most frequent errors. awk with comparison finds slow requests. With JSON logs jq filters by fields. With a correlation id I follow a request over several services. As soon as there is more than one instance, a central log system such as Loki or Elasticsearch is the right place; the commands on the server remain for the emergency. And I take care not to load the server further: no search over 50 GB on the busy disk, better limited to the time.'],
  ['t', '“Too many open files” appears in the log. What does it mean, and what do you do?', 'Every process may have only a certain number of file descriptors: files, sockets, pipes. If the limit is reached, no connection can be accepted and no file opened. ulimit -n shows the limit of the shell, /proc/pid/limits that of the process, and ls /proc/pid/fd or lsof -p how many and which are open.\nI group the list: if it is mostly sockets in the state CLOSE_WAIT, the application does not close connections, for example responses from an HTTP client that were not read or closed. If it is the same file many times, a stream is not closed, typically Files.lines or Files.walk without try-with-resources. If they are normal client connections and the limit is only 1024, it is simply too low: LimitNOFILE=65536 in the unit. Raising the limit with a leak only delays the failure. So I observe the number over time, there is a metric process.files.open in Micrometer, and set an alarm. Then I correct the place in the code and add a test.'],
  ['t', 'How do you find out what a running JVM is doing without a debugger?', 'With jcmd, as the same user as the process. jcmd lists the JVMs, VM.command_line shows how it was started. Thread.print gives all threads with stack and locks; I take three at intervals. If the CPU is high, top -H -p pid shows the hottest thread, and by its number I find it in the dump. If many threads wait at the same place, I have the bottleneck: pool, lock or foreign system. Deadlocks are named at the end of the dump.\nFor memory: GC.heap_info for the state, GC.class_histogram for the most frequent classes, if necessary GC.heap_dump, although this stops the application and needs space. For a deeper analysis Flight Recorder: JFR.start with a duration, then open in Mission Control; the overhead is around one percent, so it is allowed in production. In containers there must be a JDK in the image, or one attaches a debug container. Spring’s actuator provides threaddump and heapdump, but these endpoints must be protected, since they reveal data.'],
  ['t', 'The disk of a server is full. How do you proceed?', 'df -h shows which file system is affected, df -i whether it is the inodes. With du -xsh I go down from the root, sorted by size, until the large folder is found. The usual suspects with Java: logs without rotation, heap dumps by HeapDumpOnOutOfMemoryError with repeated restarts, old releases, temporary files, Docker images and container logs.\nIf du finds less than df reports, deleted files are still open; lsof +L1 names them, and the space becomes free on restart. So I empty a log that is being written by truncate, not by rm. First I create a little space quickly with something surely unimportant, such as old rotated logs, since a full disk makes other things fail. I look at files before deleting, a heap dump may be evidence. Then the lasting solution: rotation with a size limit, a limit for journald, dumps on a partition of their own, cleaning up releases automatically, and an alarm at 80 percent with a forecast.'],
  ['t', 'How do environment variables get into a Java application, and what are the traps?', 'A process inherits the environment of its parent when starting; later changes do not arrive. In Java I read them with System.getenv, in Spring via the property names, where SPRING_DATASOURCE_URL becomes spring.datasource.url. They are set by the shell, by Environment or EnvironmentFile in systemd, by env in Kubernetes or -e in Docker.\nTraps: export in one session does not reach a service; systemd does not read .bashrc. sudo removes most variables. A variable without export is not passed on. JAVA_TOOL_OPTIONS and JDK_JAVA_OPTIONS silently change the options of each JVM. Quotation marks in env files are treated differently by systemd, Docker and the shell. Values are strings; a space at the end is a nasty mistake. For security: the environment can be read through /proc by the same user and root, appears in some crash reports and dumps, and is inherited by child processes. For sensitive secrets files with narrow rights or a vault are better. What is really set I check with /proc/pid/environ or the env endpoint of Actuator, with masked values.'],
  ['t', 'Which Linux knowledge do you expect from a Java developer?', 'Enough to help oneself on a server and in a container. Moving around in the file system, reading files with less, searching with grep and find, pipes with sort, uniq and awk. Understanding rights and users: why the service does not run as root, what 640 means, why a folder needs x. Processes and signals: ps, top, kill, and what exit codes 1, 137 and 143 say.\nThen services: systemctl and journalctl, or the counterparts docker logs and kubectl logs. Network: curl, ss, DNS lookup with dig, and the difference between 127.0.0.1 and 0.0.0.0. Resources: df, du, free, and reading load. For Java specifically jcmd, jstack and jfr. A short shell script with set -euo pipefail should be readable. Not expected: tuning the kernel, administrating storage; there are specialists for that. The reason: the application is only finished when it runs, and whoever understands its environment finds errors in minutes that otherwise wander between teams.'],
  ['c', 'sort | uniq -c | sort -rn | head', 'Write `class Top` with `static List<String> top(String log, String level, int column, int n)`: only lines whose **second** column equals `level`, take the column (from 1, separated by any number of blanks; lines that are too short are skipped), count, and return the `n` most frequent as `"count value"`, ties alphabetically.', `import java.util.*;
class Top {
    static List<String> top(String log, String level, int column, int n) {
        List<String> out = new ArrayList<>();
        for (String l : log.split("\\n")) if (l.contains(level)) out.add("1 " + l.split(" ")[column - 1]);
        return out;
    }
}`, `String log = """
    10:01 ERROR  Pay   Timeout
    10:02 INFO  Pay ERROR
    10:03 ERROR Order NotFound
    10:04 ERROR Pay Timeout

    10:05 ERROR short
    10:06 ERROR Order Conflict
      10:07   ERROR Pay Timeout
    """;
checkEq(List.of("3 Timeout", "1 Conflict", "1 NotFound"), Top.top(log, "ERROR", 4, 10), "by error");
checkEq(List.of("3 Timeout"), Top.top(log, "ERROR", 4, 1), "head -1");
checkEq(List.of("3 Pay", "2 Order", "1 short"), Top.top(log, "ERROR", 3, 5), "by component");
checkEq(List.of(), Top.top("", "ERROR", 1, 5), "empty");`, `import java.util.*;
import java.util.stream.*;
class Top {
    static List<String> top(String log, String level, int column, int n) {
        Map<String, Long> count = log.lines().map(l -> l.strip().split("\\\\s+"))
            .filter(f -> f.length >= 2 && f[1].equals(level) && f.length >= column)
            .collect(Collectors.groupingBy(f -> f[column - 1], TreeMap::new, Collectors.counting()));
        return count.entrySet().stream()
            .sorted(Map.Entry.<String, Long>comparingByValue().reversed().thenComparing(Map.Entry.comparingByKey()))
            .limit(n).map(e -> e.getValue() + " " + e.getKey()).toList();
    }
}`],
  ['c', 'Understand ls -l', 'Write `class Mode` with `static String text(int mode)` (`0640` → `rw-r-----`), `static int parse(String text)` (reverse; wrong length or letter → `IllegalArgumentException`) and `static boolean may(int mode, String who, char right)` with who = `owner`, `group`, `other` and right = `r`, `w`, `x`.', `class Mode {
    static String text(int mode) { return Integer.toString(mode); }
    static int parse(String text) { return Integer.parseInt(text, 8); }
    static boolean may(int mode, String who, char right) { return true; }
}`, `checkEq("rw-r-----", Mode.text(0640), "640");
checkEq("rwxr-xr-x", Mode.text(0755), "755");
checkEq("---------", Mode.text(0), "0");
for (int m = 0; m < 512; m++) if (Mode.parse(Mode.text(m)) != m) { checkEq(m, Mode.parse(Mode.text(m)), "there and back"); break; }
check(Mode.may(0640, "group", 'r'), "group may read");
check(!Mode.may(0640, "group", 'w'), "group may not write");
check(!Mode.may(0640, "other", 'r'), "others nothing");
check(Mode.may(0700, "owner", 'x'), "owner x");
int bad = 0; for (String s : new String[] {"rw-r----", "wr-r-----", "rw-r-----x", "rwxrwxrwz"}) try { Mode.parse(s); } catch (IllegalArgumentException e) { bad++; }
checkEq(4, bad, "invalid");`, `class Mode {
    private static final String ALL = "rwxrwxrwx";
    static String text(int mode) {
        StringBuilder s = new StringBuilder();
        for (int i = 0; i < 9; i++) s.append((mode >> (8 - i) & 1) == 1 ? ALL.charAt(i) : '-');
        return s.toString();
    }
    static int parse(String text) {
        if (text.length() != 9) throw new IllegalArgumentException(text);
        int mode = 0;
        for (int i = 0; i < 9; i++) {
            char c = text.charAt(i);
            if (c != '-' && c != ALL.charAt(i)) throw new IllegalArgumentException(text);
            mode = mode << 1 | (c == '-' ? 0 : 1);
        }
        return mode;
    }
    static boolean may(int mode, String who, char right) {
        int shift = switch (who) { case "owner" -> 6; case "group" -> 3; case "other" -> 0; default -> throw new IllegalArgumentException(who); };
        int bit = switch (right) { case 'r' -> 4; case 'w' -> 2; case 'x' -> 1; default -> throw new IllegalArgumentException("" + right); };
        return (mode >> shift & bit) != 0;
    }
}`],
  ['c', 'Restart like systemd', 'Write `class Supervisor` with constructor `(int maxStarts, int windowSeconds, Set<Integer> successCodes)` and `String ended(int exitCode, long atSecond)`. Code 0 or a success code → `"stopped"`. Otherwise `"restart"`, but if this would be more than `maxStarts` restarts within the last `windowSeconds` (a restart exactly `windowSeconds` ago no longer counts) → `"failed"`. After `failed` or `stopped` further calls → `IllegalStateException` until `reset()`, which also clears the counter.', `import java.util.*;
class Supervisor {
    private final int maxStarts, windowSeconds; private final Set<Integer> successCodes; private int restarts;
    Supervisor(int maxStarts, int windowSeconds, Set<Integer> successCodes) { this.maxStarts = maxStarts; this.windowSeconds = windowSeconds; this.successCodes = successCodes; }
    String ended(int exitCode, long atSecond) { return exitCode == 0 ? "stopped" : ++restarts > maxStarts ? "failed" : "restart"; }
    void reset() { }
}`, `Supervisor s = new Supervisor(2, 10, Set.of(143));
checkEq("restart", s.ended(1, 100), "first");
checkEq("restart", s.ended(137, 105), "second");
checkEq("restart", s.ended(1, 110), "the first one is exactly 10 s ago");
checkEq("failed", s.ended(1, 112), "third within 10 s");
boolean refused = false; try { s.ended(1, 500); } catch (IllegalStateException e) { refused = true; }
check(refused, "failed: reset needed");
s.reset();
checkEq("restart", s.ended(1, 113), "counter cleared");
checkEq("stopped", s.ended(143, 114), "143 is a success");
refused = false; try { s.ended(1, 115); } catch (IllegalStateException e) { refused = true; }
check(refused, "stopped");
s.reset(); checkEq("stopped", s.ended(0, 120), "0");`, `import java.util.*;
class Supervisor {
    private final int maxStarts, windowSeconds; private final Set<Integer> successCodes;
    private final Deque<Long> restarts = new ArrayDeque<>(); private boolean over;
    Supervisor(int maxStarts, int windowSeconds, Set<Integer> successCodes) { this.maxStarts = maxStarts; this.windowSeconds = windowSeconds; this.successCodes = successCodes; }
    String ended(int exitCode, long atSecond) {
        if (over) throw new IllegalStateException("not running");
        if (exitCode == 0 || successCodes.contains(exitCode)) { over = true; return "stopped"; }
        while (!restarts.isEmpty() && restarts.peekFirst() <= atSecond - windowSeconds) restarts.removeFirst();
        if (restarts.size() == maxStarts) { over = true; return "failed"; }
        restarts.addLast(atSecond);
        return "restart";
    }
    void reset() { over = false; restarts.clear(); }
}`],
],
};
