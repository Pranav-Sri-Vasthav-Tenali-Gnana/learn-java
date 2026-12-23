import { lesson } from '../mk.js';
export default {
'git-model': lesson({
  min: 24,
  learn: ['Name the four kinds of object Git stores', 'Explain why a commit cannot be changed, only replaced', 'Tell working tree, index and repository apart', 'Say what a branch and HEAD really are', 'Read git status and git diff without guessing', 'Look inside a repository yourself'],
  met: ['Term', 'Is', 'Command'],
  boxes: [['work', 'Working tree', 'folder', 'the files you edit'], ['index', 'Index (staging)', 'layers', 'the next commit'], ['objects', 'Object store', 'db', 'blob, tree, commit, tag'], ['refs', 'Refs', 'flag', 'main, HEAD, tags']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'INSIDE .git', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'Why the model?', h: 'Ten commands by heart, or one model understood',
      p: ['Most people learn Git as spells: `add`, `commit`, `push`, and if something goes wrong they delete the folder and clone again. That works until the day on which two hours of work seem to have gone. Those who know the model stay calm, because in Git almost nothing gets lost.',
          'The model is small: four kinds of object, a few pointers, and three places where a file can be. This lesson builds it up. The following three (branching, undoing, collaborating) are then only consequences. The code tab computes the same identifiers as Git, in 40 lines of Java.'],
      c: ['key', 'Git is a small database with content as the key. Everything else are pointers.'], on: ['work', 'index', 'objects', 'refs'], note: 'work → add → index → commit → objects', m: ['why learn it?', 'no more fear', 'memorising commands'] },
    { tag: 'CONCEPT', n: 'Three places', h: 'Working tree, index, repository',
      p: ['The **working tree** consists of the ordinary files you edit. The **index** (also *staging area*) is the draft of the next commit. The **repository** in the folder `.git` contains everything that has been committed. `git add` copies from the working tree to the index, `git commit` makes a permanent snapshot from the index.',
          'So a file can exist in three versions at the same time. If you run `git add` and then go on editing, the commit contains the **earlier** state. In `git status --short` this shows as `MM`: the first column compares the index with the last commit, the second the working tree with the index.'],
      c: ['key', 'commit takes what is in the index, not what is in the editor.'], on: ['work', 'index', 'objects'], o: { mem: { l: 'f.txt IN 3 VERSIONS', c: ['commit: f', 'index: f x', 'working tree: f x y'], hl: [1] } }, note: 'MM f.txt = changed in the index AND again afterwards', m: ['where is my change?', '3 places', 'edited after add'] },
    { tag: 'THEORY', n: 'Blob', h: 'Blob: content, addressed by its hash',
      p: ['Git stores the content of a file as a **blob**. Its name is the SHA-1 hash of `blob 6\\0hello\\n`: type, length, a zero byte, content. The result for “hello” with a line end is `ce013625…`, on every computer in the world. The blob does not know its file name.',
          'Two consequences. Two files with the same content are stored **once**. And whoever changes a single byte gets another name: content cannot be altered unnoticed. That is called *content-addressed storage*; Docker images work the same way. New repositories can use SHA-256, which is planned as the default for Git 3.'],
      c: ['key', 'Name = hash of the content. Same content, same object.'], on: ['objects'], o: { mem: { l: 'BLOB ce01362…', c: ['blob', '6', '\\0', 'hello\\n'], hl: [3] } }, note: 'git hash-object a.txt → ce013625030ba8dba906f756967f9e9ca394464a', m: ['what is stored?', 'content + hash', 'file name in the blob'], hub: [['docker', 'images-layers']] },
    { tag: 'CONCEPT', n: 'Tree', h: 'Tree: a folder as a list',
      p: ['Names are in the **tree**: a list of mode, name and hash. A subfolder is another tree. Since a tree contains the hashes of its entries, its own hash changes as soon as something changes anywhere below. If two trees have the same hash, the folders are identical down to the last byte, and Git does not even have to look inside.',
          'This is why `git diff` between two commits of a large project is so quick. And it explains why Git does not know **empty folders**: a tree lists files, so an empty folder has nothing to say. People put a `.gitkeep` there. The mode, by the way, only knows executable or not: `100644` or `100755`.'],
      c: ['tip', 'An empty folder does not exist for Git; .gitkeep is a custom, not a feature.'], on: ['objects'], o: { mem: { l: 'TREE', c: ['100644 a.txt → ce01362', '100644 b.txt → ce01362', '040000 src → 7f3a…'], hl: [0, 1] } }, note: 'git cat-file -p HEAD^{tree}', m: ['where are the names?', 'in the tree', 'empty folders'] },
    { tag: 'CONCEPT', n: 'Commit', h: 'Commit: a snapshot with a parent',
      p: ['A **commit** contains the hash of a tree, the hash of its **parent**, author, committer, time and message. It is a snapshot of the **whole** project, not a list of changes. What you see as a “diff” is calculated on display by comparing it with the parent.',
          'The hash is formed from all of that. If you change the message, the parent or the time, a different commit results. So “changing a commit” is impossible: `commit --amend` and `rebase` create **new** commits and move a pointer. The old ones are still there. Remember this sentence for the lesson about undoing.'],
      c: ['key', 'Commits are unchangeable. amend and rebase create new ones.'], on: ['objects', 'index'], o: { mem: { l: 'COMMIT 89107ec', c: ['tree 2e81171', 'parent –', 'author Ana 1796119200', 'first'], hl: [0] } }, note: 'git cat-file -p HEAD', m: ['difference or snapshot?', 'snapshot', '“amend changes it”'] },
    { tag: 'CONCEPT', n: 'Branch and HEAD', h: 'A branch is a file with 40 characters',
      p: ['`.git/refs/heads/main` contains the hash of a commit, nothing more. This is a **branch**: a pointer that moves along when you commit. That is why creating one costs nothing, even in a project with a million files. `HEAD` says where you are; normally it contains `ref: refs/heads/main`, a pointer to a branch.',
          'If you check out a commit directly, `HEAD` contains a hash: **detached HEAD**. That is not an error. You can look around and even commit; only no branch moves along, so the new commits are hard to find later. `git switch -c rescue` gives them a name. A **tag** is a pointer that does not move; an annotated tag is an object of its own, with author and message.'],
      c: ['key', 'Branch = movable pointer. Tag = fixed pointer. HEAD = where am I?'], on: ['refs', 'objects'], o: { mem: { l: 'POINTERS', c: ['HEAD → refs/heads/main', 'main → 89107ec', 'v1.0 → 89107ec'], hl: [0, 1] } }, note: 'cat .git/HEAD → ref: refs/heads/main', m: ['what is a branch?', 'a pointer', 'a copy of the files'] },
    { tag: 'CONCEPT', n: 'The graph', h: 'Commits form a graph that points backwards',
      p: ['Each commit knows its parents, but not its children. This results in a directed graph without cycles: from every commit you can walk back to the beginning. A merge commit has two parents. “Belongs to branch X” simply means: **reachable** from X by following the parents.',
          'That is how the notations are to be read: `HEAD~2` is the grandparent, `HEAD^2` the **second** parent of a merge. `main..feature` means: reachable from `feature`, but not from `main`, thus “what is new on feature”. `git log --oneline --graph --all` draws it. This command is the best help in any confusing situation.'],
      table: [['Notation', 'Meaning'], ['HEAD~1', 'parent'], ['HEAD~3', 'three steps back'], ['HEAD^2', 'second parent of a merge'], ['main..feature', 'on feature, not on main'], ['main...feature', 'on only one of the two'], ['HEAD:pom.xml', 'the file in that commit'], ['HEAD@{1}', 'where HEAD was before (reflog)']],
      c: ['tip', 'Confused? git log --oneline --graph --all'], on: ['objects', 'refs'], note: 'git log main..feature = my new commits', m: ['which commits?', 'reachable ones', '~ and ^ mixed up'] },
    { tag: 'CONCEPT', n: 'Staging with sense', h: 'What the index is good for: commits with one topic',
      p: ['You were to fix a bug and also renamed a method and corrected a comment. With `git add -p` you go through every section and decide which goes into the next commit. Three topics give three commits, although it was one session at the editor.',
          'It pays off: a reviewer understands each commit by itself, `git revert` takes back exactly one thing, and `git bisect` finds the faulty one. Before you commit, look at `git diff --staged`: this is exactly what goes in. That look costs ten seconds and finds forgotten `System.out.println`s, passwords and test values.'],
      c: ['tip', 'git add -p, then git diff --staged, then commit.'], on: ['work', 'index'], o: { mem: { l: 'INDEX', c: ['bug fix ✓', 'rename – later', 'println – never'], hl: [0] } }, note: 'git diff → not staged · git diff --staged → goes into the commit', m: ['why an index?', 'one topic per commit', 'git add . blindly'] },
    { tag: 'CONCEPT', n: 'status and diff', h: 'Which diff compares what?',
      p: ['`git diff` without arguments compares working tree and index. After `git add` it is therefore **empty**, which surprises beginners: “my change is gone!” It is in the index: `git diff --staged` shows it. `git diff HEAD` compares the working tree with the last commit, thus both together.',
          'Files that Git has never seen are *untracked* (`??`) and appear in **no** diff. A new class that is missing in the commit is the most common reason for “it compiles on my computer”. So look at `git status` before committing.'],
      table: [['Command', 'Compares'], ['git diff', 'working tree ↔ index'], ['git diff --staged', 'index ↔ last commit'], ['git diff HEAD', 'working tree ↔ last commit'], ['git diff main...', 'since the branch point ↔ now'], ['git status', 'names only, including new files']],
      c: ['warn', 'New files are in no diff. git status shows ??.'], on: ['work', 'index', 'objects'], note: '??  A  M  MM  D  R  UU', m: ['which diff?', 'without: not staged', 'new file forgotten'] },
    { tag: 'THEORY', n: 'Packing', h: 'Snapshots, and yet small',
      p: ['If each commit is a full snapshot, shouldn’t the repository become gigantic? No. Unchanged files share the same blob. And from time to time Git packs (`git gc`): similar objects are stored as differences in a **packfile**. The Linux kernel with more than a million commits fits into a few gigabytes.',
          'Bad are large binary files that change often: a JAR of 80 MB in every release cannot be packed well and stays in the history **forever**, even if it is deleted in the next commit. Everyone who clones downloads it. More on this in the lesson on hygiene. For pipelines there is `--depth 1` (only the newest state) and `--filter=blob:none` (contents on demand).'],
      c: ['warn', 'What was committed once remains in the history, even after deleting.'], on: ['objects'], bad: ['work'], note: 'git count-objects -vH', m: ['grows without end?', 'shared + packed', 'binary files'] },
    { tag: 'CASE', n: 'Rename', h: 'Case: “the history of the class is gone”',
      p: ['A class is moved to another package and reworked thoroughly in the same commit. Afterwards the log of the file begins with this day. The reason: Git does **not store renames**. It sees “A deleted, B added” and compares contents when displaying: from 50 % similarity on, it assumes a rename.',
          'So make two commits: first only moving (100 % similar), then changing. With `git log --follow OrderService.java` the history continues across the rename. The same trick helps when converting from Java to Kotlin. And reformatting the whole project goes into a commit of its own, whose hash you enter in `.git-blame-ignore-revs`; then `git blame` skips it.'],
      c: ['tip', 'Move and change in two separate commits.'], on: ['objects', 'index'], o: { mem: { l: 'LOG --FOLLOW c.txt', c: ['38bab02 rename', '89107ec first (as a.txt)'], hl: [1] } }, note: 'similarity 100 % → R100   below 50 % → D + A', m: ['history gone?', 'rename is guessed', 'move + rebuild together'] },
    { tag: 'CASE', n: 'Garbage collection', h: 'Case: is something still there? When Git really deletes',
      p: ['An object that no pointer reaches is not deleted at once. The **reflog** remembers for 90 days where `HEAD` and the branches have been; for unreachable commits, 30 days. Only afterwards does `git gc` clean up. So “I have deleted my branch” is not a catastrophe but a search for a hash.',
          'What is really gone: changes that never were in Git. `git restore file` and `git reset --hard` overwrite the working tree without a safety net. If you had at least run `git add`, the blob exists, and `git fsck --lost-found` finds it. Hence the simplest insurance: **commit often**, tidy up later.'],
      c: ['key', 'What was committed can be found again. What was only edited cannot.'], on: ['refs', 'objects'], bad: ['work'], o: { mem: { l: 'UNREACHABLE', c: ['reflog: 30–90 days', 'then git gc'], hl: [0] } }, note: 'git reflog · git fsck --lost-found', m: ['lost?', 'committed: no', 'reset --hard with open changes'] },
    { tag: 'RECAP', n: 'Summary', h: 'The model on half a page',
      p: ['Four objects: **blob** (content), **tree** (folder), **commit** (snapshot + parent), **tag**. Pointers: branches, tags, `HEAD`. Three places: working tree, index, repository. Nothing that has a hash can be changed; one makes something new and moves a pointer.',
          'If you can explain in an interview that a branch is only a file with a hash in it, and why `rebase` produces new hashes, you know more than most people who use Git daily.'],
      table: [['Command', 'In the model'], ['git add', 'blob is created, index points to it'], ['git commit', 'tree + commit are created, the branch moves'], ['git switch', 'HEAD to another branch, files adapted'], ['git branch x', 'new pointer'], ['git commit --amend', 'new commit, the old one hangs loose'], ['git tag', 'fixed pointer'], ['git gc', 'pack, remove what is unreachable']],
      c: ['key', 'Objects never change, pointers move.'], on: ['work', 'index', 'objects', 'refs'], note: 'hash(content) = name', m: ['short form?', 'objects + pointers', 'a branch as a folder'] },
  ],
  code: { title: 'JAVA', name: 'MiniGit.java', src: `import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.*;

/** Computes exactly the identifiers that Git computes. */
public class MiniGit {
    static final Map<String, byte[]> store = new LinkedHashMap<>();     // the object store: hash → content

    static String put(String type, byte[] body) throws Exception {
        byte[] head = (type + " " + body.length + "\\0").getBytes(StandardCharsets.UTF_8);
        MessageDigest sha = MessageDigest.getInstance("SHA-1");
        sha.update(head);
        String id = HexFormat.of().formatHex(sha.digest(body));
        store.put(id, body);
        return id;
    }

    static String blob(String text) throws Exception { return put("blob", text.getBytes(StandardCharsets.UTF_8)); }

    static String tree(SortedMap<String, String> files) throws Exception {
        var out = new java.io.ByteArrayOutputStream();
        for (var f : files.entrySet()) {
            out.write(("100644 " + f.getKey() + "\\0").getBytes(StandardCharsets.UTF_8));
            out.write(HexFormat.of().parseHex(f.getValue()));            // 20 raw bytes, not 40 characters
        }
        return put("tree", out.toByteArray());
    }

    static String commit(String tree, String parent, String message) throws Exception {
        String who = "Ana <ana@example.com> 1796119200 +0000";
        return put("commit", ("tree " + tree + "\\n" + (parent == null ? "" : "parent " + parent + "\\n")
            + "author " + who + "\\ncommitter " + who + "\\n\\n" + message + "\\n").getBytes(StandardCharsets.UTF_8));
    }

    public static void main(String[] args) throws Exception {
        String hello = blob("hello\\n");
        System.out.println("blob   " + hello);

        String tree1 = tree(new TreeMap<>(Map.of("a.txt", hello)));
        String main = commit(tree1, null, "first");                       // a branch is only a variable with a hash
        System.out.println("tree   " + tree1);
        System.out.println("commit " + main);

        String same = blob("hello\\n");                                    // b.txt has the same content
        main = commit(tree(new TreeMap<>(Map.of("a.txt", hello, "b.txt", same))), main, "second");
        System.out.println("main   " + main.substring(0, 7) + ", objects: " + store.size() + " (blob stored once: " + hello.equals(same) + ")");

        String amended = commit(tree1, null, "First");                     // one capital letter
        System.out.println("amend  " + amended.substring(0, 7) + ", the old commit still exists: " + store.containsKey("89107ecb1cab22f825683cae6dc612c714bcb592"));
        System.out.println("one byte more: " + blob("hello!\\n").substring(0, 7));
    }
}`, out: `blob   ce013625030ba8dba906f756967f9e9ca394464a
tree   2e81171448eb9f2ee3821e3d447aa6b2fe3ddba1
commit 89107ecb1cab22f825683cae6dc612c714bcb592
main   c8d50dd, objects: 5 (blob stored once: true)
amend  9f08163, the old commit still exists: true
one byte more: 4effa19` },
  codes: [
    { title: 'SHELL', name: 'look-inside.sh', src: `# the same with the real Git (names and dates fixed, so that the hashes match the Java program)
git init shop && cd shop
echo hello > a.txt
git hash-object a.txt          # ce013625030ba8dba906f756967f9e9ca394464a
git add a.txt
git ls-files --stage           # 100644 ce013625030ba8dba906f756967f9e9ca394464a 0  a.txt      ← the index
git commit -m first

git cat-file -p HEAD           # tree 2e81171448eb9f2ee3821e3d447aa6b2fe3ddba1
                               # author Ana <ana@example.com> 1796119200 +0000 …
git cat-file -p HEAD^{tree}    # 100644 blob ce013625030ba8dba906f756967f9e9ca394464a  a.txt
git cat-file -p ce01362        # hello
cat .git/HEAD                  # ref: refs/heads/main
cat .git/refs/heads/main       # 89107ecb1cab22f825683cae6dc612c714bcb592

cp a.txt b.txt && git add . && git commit -m second
git count-objects              # 5 objects: 1 blob, 2 trees, 2 commits` },
    { title: 'SHELL', name: 'everyday.sh', src: `git status --short             # ?? new   M changed   A added   D deleted   (column 1: index, column 2: working tree)
git diff                       # what is not staged yet
git add -p                     # choose section by section
git diff --staged              # exactly what goes into the commit
git commit                     # opens the editor: subject, empty line, reason

git log --oneline --graph --all
git log main..HEAD             # my commits that main does not have
git log --follow -p src/main/java/shop/OrderService.java
git log -S "calculateVat"      # commits that add or remove this text
git show HEAD~2:pom.xml        # a file as it was two commits ago
git blame -w -C OrderService.java   # who and, above all, WHY (then git show <hash>)` },
  ],
  quiz: [
    ['What is a branch in Git?', ['A copy of all files', 'A movable pointer to a commit', 'A folder on the server', 'A list of changes'], 1, 'A file with a hash in it.'],
    ['You run git add, go on editing the same file and then commit. What is in the commit?', ['The newest state in the editor', 'Nothing', 'The state at the time of git add', 'Both versions'], 2, 'The commit takes the index.'],
    ['Why does git commit --amend create a new hash?', ['Because a commit is named by its content, including message and parent', 'Because of the date only', 'It does not', 'By chance'], 0, 'Commits are unchangeable.'],
  ],
  cheat: ['Blob = content, tree = names, commit = snapshot + parent, tag.', 'Name = hash of type, length, content.', 'Three places: working tree → add → index → commit → repository.', 'Branch = pointer; HEAD = where I am; detached = HEAD on a commit.', 'git diff (not staged), --staged (goes in), HEAD (both).', 'a..b: on b, not on a. ~n: n back. ^2: second parent.', 'Renames are guessed: move and change separately.', 'Committed is findable (reflog); only edited is not.'],
}),
'git-branching': lesson({
  min: 24,
  learn: ['Create, switch and delete branches safely', 'Explain fast-forward, merge commit and three-way merge', 'Resolve a conflict calmly, step by step', 'Say what rebase does to the hashes', 'Tidy up commits before the review', 'Choose between merge, rebase and squash with reasons'],
  met: ['Operation', 'Result', 'Watch out'],
  boxes: [['base', 'Merge base', 'flag', 'last common commit'], ['main', 'main', 'graph', 'what the others did'], ['feature', 'feature', 'code', 'what you did'], ['result', 'Result', 'check', 'merge commit or new line']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'HISTORY', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'Why branches?', h: 'Working side by side without disturbing each other',
      p: ['Five people change the same project. If each of them worked directly on `main`, everyone would constantly break everyone else’s build. A **branch** gives you a line of your own: commit as often as you like, and only when it is finished and checked does it come together with the rest.',
          'From the previous lesson you know that a branch is only a pointer. So creating one costs nothing. The difficult part is the **joining**. There are two ways for it, *merge* and *rebase*, and the question which is better is asked in nearly every interview. After this lesson you can answer it with a drawing.'],
      c: ['key', 'Branching is free. The art is in joining, and in doing it often.'], on: ['main', 'feature'], note: 'git switch -c feature/vat', m: ['what for?', 'own line, joined later', 'long-lived branches'] },
    { tag: 'CONCEPT', n: 'Daily work', h: 'switch, branch, delete',
      p: ['`git switch -c feature/vat` creates a branch and changes to it; `git switch main` goes back; `git switch -` to the previous one. The older `git checkout` does the same, but also restores files, which has cost many people changes. That is why there are `switch` and `restore` now.',
          'When switching, Git takes unsaved changes along if they do not collide; otherwise it refuses. Finished branches are deleted by `git branch -d name`. The small `-d` checks that everything has been merged, the capital `-D` does not. If you want to work on two branches at the same time, use `git worktree add ../shop-hotfix main`: a second folder with the same repository, without stashing.'],
      c: ['tip', 'git worktree: a hotfix in a second folder, while your work remains untouched.'], on: ['feature'], note: 'git switch -c x · git switch - · git branch -d x · git worktree add ../y main', m: ['how to switch?', 'switch, not checkout', '-D without thinking'] },
    { tag: 'CONCEPT', n: 'Fast-forward', h: 'Simple case: only one side has moved',
      p: ['If nobody has committed on `main` since your branch point, joining is trivial: the pointer `main` moves forward to your last commit. This is called **fast-forward**. No new commit is created, and the history stays a straight line.',
          'With `--no-ff` you force a merge commit nevertheless: then one can see later that these four commits belonged together, and take them back together. With `--ff-only` the command fails if a fast-forward is not possible. This is a good setting for `git pull`: it prevents surprise merges on `main`.'],
      c: ['key', 'Fast-forward: only the pointer moves.'], on: ['main', 'feature', 'result'], o: { mem: { l: 'BEFORE → AFTER', c: ['A', 'B ← main', 'C', 'D ← feature, main'], hl: [3] } }, note: 'Updating 38bab02..e2ed166   Fast-forward', m: ['when?', 'main unchanged', 'merge commit missing'] },
    { tag: 'CONCEPT', n: 'Three-way merge', h: 'Both sides have moved: the merge base decides',
      p: ['If both have new commits, Git looks for the last common ancestor, the **merge base**. Then it compares three versions: base, yours, theirs. If only one side has changed a place, that change wins. If both changed the same thing in the same way, that is fine too. Only if both changed **differently** is there a conflict.',
          'With only two versions this would be undecidable: is a line that is missing on your side deleted by you or added by the other? The base tells. The first code tab contains the rule in five lines. The result is a **merge commit** with two parents.'],
      c: ['key', 'Base, ours, theirs: whoever deviates from the base has changed something.'], on: ['base', 'main', 'feature', 'result'], o: { mem: { l: 'RATE', c: ['base 19', 'ours 19', 'theirs 20', '→ 20'], hl: [3] } }, note: 'git merge-base main feature → 38bab02', m: ['how does it know?', 'three versions', 'the newer date wins'] },
    { tag: 'CONCEPT', n: 'Conflict', h: 'Conflict: Git stops and asks',
      p: ['Git writes both versions into the file: between `<<<<<<<` and `=======` yours, below it down to `>>>>>>>` theirs. Nothing is broken; the merge waits. The way: `git status` shows the files (`UU`). Open each one, **understand** what both wanted, write the right result, delete the markers. Then `git add`, compile, run the tests, `git commit`.',
          'If you get lost: `git merge --abort` puts everything back to before. A valuable setting is `merge.conflictStyle = zdiff3`: it shows the base as a third part. Suddenly you see not just two results but what each side has **changed**. In IntelliJ the three-column view does the same.'],
      c: ['tip', 'git config --global merge.conflictStyle zdiff3'], on: ['main', 'feature'], bad: ['result'], o: { mem: { l: 'c.txt', c: ['<<<<<<< HEAD', 'hey', '=======', 'hi', '>>>>>>> f2'], hl: [1, 3] } }, note: 'CONFLICT (content): Merge conflict in c.txt', m: ['what to do?', 'understand, edit, add, test', 'accept one side blindly'] },
    { tag: 'PROBLEM', n: 'No conflict, yet broken', h: 'The dangerous case: Git reports no conflict',
      p: ['You rename the method `total()` to `sum()` and adapt all calls. A colleague adds a **new** call of `total()` in another file. Different files, no conflict, the merge succeeds, and the project does not compile. Even worse: both change the rounding in different places, everything compiles, and the amounts are wrong.',
          'Git compares lines, not meaning. That is why the tests must run on the **merged** state, not on the branch alone. GitHub calls it “require branches to be up to date”, or the *merge queue* does it automatically: it builds each request together with those before it.'],
      c: ['warn', 'No conflict only means: no same lines. Test the merged result.'], on: ['main', 'feature'], bad: ['result'], o: { mem: { l: 'MERGED WITHOUT CONFLICT', c: ['Order.sum()', 'Report: order.total()', 'cannot find symbol'], hl: [2] } }, note: 'textually clean ≠ logically right', m: ['merged = good?', 'build + tests afterwards', 'only the branch tested'], hub: [['docker', 'ci-cd-docker']] },
    { tag: 'CONCEPT', n: 'Rebase', h: 'Rebase: your commits, played again on a new base',
      p: ['`git rebase main` takes your commits, sets them aside, goes to the end of `main`, and applies them there one by one. The history becomes a straight line, as if you had begun just now. Since each commit gets a new parent, each gets a **new hash**: they are copies, and the originals remain without a name.',
          'Conflicts may occur **per commit**: solve, `git add`, `git rebase --continue`; or `--abort`. Beware of the reversed names: during a rebase “ours” is the branch you are rebasing onto (`main`), and “theirs” is your own commit, since Git stands on `main` and fetches your commits. If you solve the same conflict repeatedly, switch on `rerere.enabled`: Git remembers solutions.'],
      c: ['key', 'Rebase makes new commits with new hashes.'], on: ['main', 'feature', 'result'], dim: ['base'], o: { mem: { l: 'BEFORE → AFTER', c: ['f5bd79e “f2: hi”', '→ dd8836c “f2: hi”'], hl: [1] } }, note: 'Successfully rebased and updated refs/heads/f2.', m: ['what happens?', 'copies on a new base', 'ours/theirs swapped'] },
    { tag: 'PROBLEM', n: 'The golden rule', h: 'Never rebase what others already have',
      p: ['Rewrite a branch that a colleague has based work on, and they have the old commits while the server has the new ones. When they pull, both meet: every commit twice, and conflicts with yourself. That is the origin of the rule: **do not rewrite shared history**. `main` never.',
          'Your own feature branch, on which nobody else works, may be rebased, even after pushing. Then you need a push that overwrites: `git push --force-with-lease`. It checks whether the server still has what you saw last, and refuses if a colleague has pushed in the meantime. The plain `--force` overwrites it without asking.'],
      c: ['warn', 'Force only with --force-with-lease, and only on your own branch.'], bad: ['main'], on: ['feature'], note: 'git push --force-with-lease', m: ['when allowed?', 'own branch', '--force on main'] },
    { tag: 'CONCEPT', n: 'Interactive', h: 'Interactive rebase: tidying up before the review',
      p: ['While working, commits such as “wip”, “fix”, “fix test” come about. `git rebase -i main` opens a list, and you decide per commit: `pick` keep, `reword` change the message, `squash`/`fixup` melt into the previous one, `drop` remove, or reorder the lines. Nine crumbs become three clear commits.',
          'More comfortable: if you find a mistake belonging to an earlier commit, commit it by `git commit --fixup <hash>`. Later, `git rebase -i --autosquash main` sorts it in by itself. With `--exec "mvn -q test"` Git runs the tests after every commit; then you know that each one works by itself.'],
      c: ['tip', 'git commit --fixup <hash>, later git rebase -i --autosquash main'], on: ['feature', 'result'], o: { mem: { l: 'TODO LIST', c: ['pick a1 VAT calculation', 'fixup b2 typo', 'fixup c3 test', 'pick d4 VAT in the invoice'], hl: [1, 2] } }, note: '9 × “wip” → 3 commits', m: ['what for?', 'readable commits', 'after the review has begun'] },
    { tag: 'CONCEPT', n: 'Cherry-pick', h: 'Cherry-pick: fetching a single commit',
      p: ['A correction is on `main` and is needed in `release/2.4` as well. `git cherry-pick -x <hash>` applies the **change** of this commit to the current branch; `-x` notes the origin in the message. Here too, a new commit with another hash is created.',
          'For single corrections it is ideal. As a permanent way of working it is dangerous: if you copy between branches every week, soon nobody knows what is where, and later merges bring conflicts with their own copies. `git log --cherry-pick --left-right main...release/2.4` shows what is really missing, since it compares contents instead of hashes.'],
      c: ['tip', 'Fix on main first, then cherry-pick into the release branch. Never forget the other direction.'], on: ['main', 'result'], note: 'git cherry-pick -x 40fdc94', m: ['when?', 'a fix for a release', 'instead of merging'] },
    { tag: 'TRADE-OFF', n: 'Merge or rebase?', h: 'The interview question: merge, rebase or squash',
      p: ['**Merge commit**: true history, nothing is rewritten, whole features can be taken back by one revert; the graph becomes wide. **Rebase**: a straight, readable history, good for `bisect`; it never happened quite like that, and each commit should work. **Squash**: one commit per pull request on `main`; simple, but the intermediate steps are lost, and large requests become large lumps.',
          'A widespread combination: update your own branch by rebase, and join by squash into `main`. More important than the choice is that the **team** makes it once and sets it up on the server. Whatever you choose: short branches. After a day a conflict is five lines, after a month it is a project.'],
      table: [['', 'Merge commit', 'Rebase', 'Squash'], ['history', 'graph', 'line', 'line, 1 per PR'], ['hashes', 'stay', 'new', 'new'], ['take back a feature', '1 revert (-m 1)', 'several', '1 revert'], ['bisect', 'harder', 'good', 'coarse'], ['shared branches', 'safe', 'forbidden', 'only when merging']],
      c: ['key', 'Own branch: rebase. Into main: what the team has fixed. And short branches.'], on: ['main', 'feature', 'result'], note: 'reasons, not religion', m: ['which one?', 'the team decides once', 'long branches'] },
    { tag: 'CASE', n: 'Squash trap', h: 'Case: conflicts with your own work after a squash merge',
      p: ['You start `feature-b` from `feature-a`, as you need its code. `feature-a` is squash-merged. Now `main` contains a **new** commit with the same content, and `feature-b` still has the old single commits. Merging `main` produces conflicts in lines that you wrote yourself.',
          'The remedy: `git rebase --onto main feature-a feature-b`. In words: “take what lies between `feature-a` and `feature-b`, and put it on `main`.” So only your new commits move. Those who often stack branches like this set `rebase.updateRefs = true`, or use a tool for stacked pull requests.'],
      c: ['tip', 'git rebase --onto <new base> <old base> <branch>'], on: ['feature', 'main', 'result'], o: { mem: { l: 'feature-b', c: ['a1 (old)', 'a2 (old)', 'b1', 'b2'], hl: [2, 3] } }, note: 'only b1 and b2 move to main', m: ['why conflicts?', 'squash = another commit', 'resolving 40 conflicts'] },
    { tag: 'CASE', n: 'Finding the culprit', h: 'Case: 200 commits, one of them has broken it',
      p: ['On Friday it worked, today the calculation is wrong, with 200 commits in between. `git bisect start`, `git bisect bad`, `git bisect good v2.3`: Git jumps to the middle, you test, answer `good` or `bad`, and after 8 steps the culprit is known, since 2⁸ = 256.',
          'It gets better when a test can decide: `git bisect run mvn -q test -Dtest=VatTest` does the work alone. The exit code says it: 0 is good, 1 to 127 bad, 125 means “cannot be tested, skip”. This works only if the commits build individually. Here the straight history with clean commits pays for itself.'],
      c: ['tip', 'git bisect run <test>: binary search through the history.'], on: ['main'], o: { mem: { l: 'BISECT', c: ['200', '100', '50', '25', '13', '7', '4', '2', '1'], hl: [8] } }, note: '200 commits → 8 tests', m: ['how to search?', 'halving', 'reading 200 diffs'] },
    { tag: 'RECAP', n: 'Summary', h: 'Branching on half a page',
      p: ['Draw two lines that separate at the merge base. Merge connects them with a commit that has two parents. Rebase moves one line to the end of the other and copies its commits in doing so. Fast-forward needs neither.',
          'If you add the golden rule and say that the merged state must be tested, you have a complete answer to the most popular Git question.'],
      table: [['Situation', 'Do'], ['bring your branch up to date', 'git fetch; git rebase origin/main'], ['conflict', 'understand, edit, add, test, continue'], ['lost in it', '--abort'], ['tidy up', 'rebase -i --autosquash'], ['push after a rebase', '--force-with-lease'], ['fix for a release', 'cherry-pick -x'], ['base was squashed', 'rebase --onto'], ['who broke it?', 'bisect run']],
      c: ['key', 'Short branches, frequent joining, tests on the result.'], on: ['base', 'main', 'feature', 'result'], note: '1 day → 5 lines of conflict', m: ['short form?', 'base, three ways, golden rule', 'rewriting main'] },
  ],
  code: { title: 'JAVA', name: 'MergeRebase.java', src: `import java.util.*;

public class MergeRebase {
    record Commit(String id, List<String> parents, Map<String, String> files) { }
    static final Map<String, Commit> commits = new HashMap<>();
    static Commit add(String id, List<String> parents, Map<String, String> files) {
        Commit c = new Commit(id, parents, new TreeMap<>(files)); commits.put(id, c); return c;
    }

    static Set<String> ancestors(String id) {                       // all that is reachable, nearest first
        Set<String> seen = new LinkedHashSet<>();
        Deque<String> todo = new ArrayDeque<>(List.of(id));
        while (!todo.isEmpty()) { String c = todo.poll(); if (seen.add(c)) todo.addAll(commits.get(c).parents()); }
        return seen;
    }

    static String mergeBase(String a, String b) {
        Set<String> ofB = ancestors(b);
        return ancestors(a).stream().filter(ofB::contains).findFirst().orElseThrow();
    }

    /** The rule of the three-way merge, here per file (Git does it per section). */
    static Map<String, String> merge(Map<String, String> base, Map<String, String> ours, Map<String, String> theirs) {
        Map<String, String> result = new TreeMap<>();
        Set<String> names = new TreeSet<>(base.keySet()); names.addAll(ours.keySet()); names.addAll(theirs.keySet());
        for (String f : names) {
            String b = base.get(f), o = ours.get(f), t = theirs.get(f), r;
            if (Objects.equals(o, t)) r = o;                          // both the same
            else if (Objects.equals(b, o)) r = t;                     // only they changed something
            else if (Objects.equals(b, t)) r = o;                     // only we changed something
            else r = "<<< " + o + " === " + t + " >>>";               // both, differently
            if (r != null) result.put(f, r);                          // null = deleted
        }
        return result;
    }

    public static void main(String[] args) {
        add("A", List.of(), Map.of("vat", "19", "name", "shop", "old", "x"));
        add("M1", List.of("A"), Map.of("vat", "20", "name", "shop", "old", "x"));             // main: vat
        add("F1", List.of("A"), Map.of("vat", "19", "name", "store", "old", "x"));            // feature: name
        add("F2", List.of("F1"), Map.of("vat", "19", "name", "store", "new", "y"));           // feature: old gone, new added

        String base = mergeBase("M1", "F2");
        System.out.println("merge base: " + base + ", fast-forward possible: " + base.equals("M1"));
        Map<String, String> merged = merge(commits.get(base).files(), commits.get("M1").files(), commits.get("F2").files());
        Commit m = add("M2", List.of("M1", "F2"), merged);
        System.out.println("merge:  " + m.files() + ", parents " + m.parents());

        String onto = "M1";                                          // rebase: replay F1 and F2 on M1
        for (String id : List.of("F1", "F2")) {
            Commit c = commits.get(id);
            Map<String, String> files = merge(commits.get(c.parents().getFirst()).files(), commits.get(onto).files(), c.files());
            onto = add(id + "'", List.of(onto), files).id();         // a copy with a new identity
        }
        System.out.println("rebase: " + commits.get(onto).files() + ", history " + ancestors(onto));
        System.out.println("same content: " + commits.get(onto).files().equals(m.files()) + ", F2 still exists: " + commits.containsKey("F2"));

        add("F3", List.of("F2"), Map.of("vat", "7", "name", "store", "new", "y"));
        System.out.println("conflict: " + merge(commits.get("A").files(), commits.get("M1").files(), commits.get("F3").files()).get("vat"));
    }
}`, out: `merge base: A, fast-forward possible: false
merge:  {name=store, new=y, vat=20}, parents [M1, F2]
rebase: {name=store, new=y, vat=20}, history [F2', F1', M1, A]
same content: true, F2 still exists: true
conflict: <<< 20 === 7 >>>` },
  codes: [
    { title: 'SHELL', name: 'conflict.sh', src: `git merge f2
# Auto-merging c.txt
# CONFLICT (content): Merge conflict in c.txt
# Automatic merge failed; fix conflicts and then commit the result.
git status --short                    # UU c.txt
cat c.txt
# <<<<<<< HEAD
# hey
# =======
# hi
# >>>>>>> f2
git merge --abort                     # back to before; nothing has happened

git log --oneline --graph --all
# * f5bd79e f2: hi
# | * 40fdc94 main: hey
# | * e2ed166 feature: f
# |/
# * 38bab02 rename
git merge-base main f2                # 38bab02fc1818be9e94c8089dd3486536f6c5507

git rebase main f2                    # stops: could not apply f5bd79e... f2: hi
echo both > c.txt                     # the solution, after thinking
git add c.txt && git rebase --continue
# Successfully rebased and updated refs/heads/f2.
git log --oneline --graph --all
# * dd8836c f2: hi                    ← same message, new hash
# * 40fdc94 main: hey
# * e2ed166 feature: f
# * 38bab02 rename` },
    { title: 'SHELL', name: 'feature-day.sh', src: `git fetch && git switch -c feature/vat origin/main
# … work, commit often …
git commit --fixup a1b2c3d            # belongs to an earlier commit
git fetch && git rebase origin/main   # once a day: small conflicts
git rebase -i --autosquash origin/main
git push -u origin feature/vat        # later, after another rebase:
git push --force-with-lease

# useful settings, once
git config --global merge.conflictStyle zdiff3
git config --global rerere.enabled true
git config --global rebase.autoSquash true
git config --global pull.ff only

git worktree add ../shop-hotfix origin/main      # a second folder instead of stash
git bisect start HEAD v2.3 && git bisect run mvn -q test -Dtest=VatTest` },
  ],
  quiz: [
    ['When is a fast-forward possible?', ['When both sides have new commits', 'When the target branch has no commits of its own since the branch point', 'Only on the server', 'After a conflict'], 1, 'Then only the pointer moves.'],
    ['What does a rebase do to your commits?', ['Nothing', 'It deletes them', 'It creates copies with new hashes on a new base', 'It merges them into one'], 2, 'The parent changes, so the hash does.'],
    ['Why --force-with-lease instead of --force?', ['It refuses if somebody else has pushed in the meantime', 'It is faster', 'It signs commits', 'It asks for a review'], 0, 'So no foreign work is overwritten.'],
  ],
  cheat: ['switch -c, switch -, branch -d; worktree for two at once.', 'Fast-forward: pointer only. --ff-only for pull.', 'Three-way: base, ours, theirs; conflict only if both differ from the base.', 'Conflict: understand, edit, add, test, continue; --abort is always possible.', 'Rebase = copies with new hashes; never on shared branches.', '--force-with-lease on your own branch only.', 'rebase -i --autosquash; cherry-pick -x; rebase --onto; bisect run.', 'No conflict ≠ correct: test the merged state.'],
}),
'git-undo': lesson({
  min: 23,
  learn: ['Choose the right command for each kind of undo', 'Explain reset --soft, --mixed and --hard with three places', 'Take back something already pushed without harm', 'Find lost commits again with the reflog', 'Put work aside and fetch it back', 'Act correctly when a password has been committed'],
  met: ['Command', 'Changes', 'Danger'],
  boxes: [['work', 'Working tree', 'folder', 'your files'], ['index', 'Index', 'layers', 'next commit'], ['branch', 'Branch pointer', 'flag', 'last commit'], ['reflog', 'Reflog', 'clock', 'where was I?']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'STATE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'First of all', h: 'Two questions before every undo',
      p: ['Something has gone wrong: wrong commit, wrong branch, file overwritten. The internet offers ten commands, half of which make it worse. Before you type, answer two questions. **Where** is what I want to get rid of: only in the file, in the index, in a commit? And: has anyone else **got it already**?',
          'If it is only local, you may rewrite. If it has been pushed to a shared branch, you add something: a commit that reverses it. And if you are not sure, make a safety line: `git branch rescue`. It costs nothing, and from then on nothing that is committed can be lost.'],
      c: ['key', 'Where is it? Does somebody else have it? If in doubt: git branch rescue.'], on: ['work', 'index', 'branch'], note: 'local → rewrite     shared → revert', m: ['which command?', 'two questions', 'reset --hard from the internet'] },
    { tag: 'CONCEPT', n: 'restore', h: 'Files: git restore',
      p: ['`git restore file` replaces the file in the working tree by the version from the index. The edits are **gone**, without a safety net, since Git has never seen them. `git restore --staged file` is harmless: it takes the file out of the index, the edits remain.',
          'With `--source` you fetch an old version of a single file: `git restore --source HEAD~3 pom.xml`. The rest of the project stays as it is. For files that Git does not know there is `git clean`: always first `-n` (show only), then `-f`. With `-x` it also deletes ignored files, including your `.env` and the settings of the IDE.'],
      c: ['warn', 'restore and clean delete what Git has never seen. There is no way back.'], on: ['work', 'index'], o: { mem: { l: 'f.txt', c: ['MM', 'restore --staged → " M"', 'restore → clean'], hl: [2] } }, note: 'git clean -nd → look first', m: ['reset a file?', 'restore', 'clean -fdx'] },
    { tag: 'CONCEPT', n: 'amend', h: 'The last commit: --amend',
      p: ['A typing error in the message, a file forgotten: `git add X && git commit --amend`. As you know, a **new** commit results, and the branch points to it. With `--no-edit` the message stays.',
          'As long as nothing has been pushed, it is the most common and safest repair. After pushing to your own branch you need `--force-with-lease`. If the author is wrong because the private address was set: `git commit --amend --reset-author`. To prevent it, `includeIf` in the configuration can choose name and address by folder.'],
      c: ['tip', 'git commit --amend --no-edit: add what was forgotten.'], on: ['index', 'branch'], o: { mem: { l: 'BRANCH', c: ['10dd60a “n1”', '→ new hash “n1”'], hl: [1] } }, note: 'git add Forgotten.java && git commit --amend --no-edit', m: ['small mistake?', 'amend', 'after pushing to main'] },
    { tag: 'THEORY', n: 'reset', h: 'reset: moves the pointer, and perhaps more',
      p: ['`git reset <commit>` places the current **branch** on another commit. The three variants differ in how many of the three places go along. `--soft`: only the pointer; everything from the removed commits is in the index, ready for a new commit. `--mixed` (default): pointer and index; the changes are in the working tree. `--hard`: all three; the working tree looks as it did then.',
          'Learn it as a staircase: soft 1, mixed 2, hard 3 places. Only `--hard` can destroy something, namely edits that are not committed. The removed commits still exist. If you are in the middle of work, take `--keep`: it refuses if it would overwrite your edits.'],
      table: [['', 'Branch', 'Index', 'Working tree', 'Typical purpose'], ['--soft', 'moves', 'stays', 'stays', 'combine the last 3 commits'], ['--mixed', 'moves', 'is reset', 'stays', 'commit again in other portions'], ['--hard', 'moves', 'is reset', 'is reset', 'throw everything away']],
      c: ['key', 'soft: pointer. mixed: + index. hard: + files.'], on: ['branch', 'index', 'work'], o: { mem: { l: 'n.txt AFTER reset HEAD~1', c: ['--soft: A  n.txt', '--mixed: ?? n.txt', '--hard: gone'], hl: [2] } }, note: 'git reset --soft HEAD~3 && git commit', m: ['which one?', '1, 2 or 3 places', 'hard with open changes'] },
    { tag: 'CONCEPT', n: 'revert', h: 'revert: the counter-commit for shared branches',
      p: ['`git revert <hash>` creates a **new** commit that contains the reverse. The history stays, everybody can pull normally, and the log shows openly that something was taken back. On `main` it is the only right way.',
          'If a merge commit is to be reverted, Git has to know which side counts: `git revert -m 1 <merge>` keeps `main`. Beware of the sequel: for Git the feature branch remains merged. If you merge it again later, nothing of the reverted content comes back. You must first **revert the revert**. After a squash merge the problem does not exist, as it is an ordinary commit.'],
      c: ['key', 'Shared history: revert, never reset.'], on: ['branch'], o: { mem: { l: 'MAIN', c: ['40fdc94 main: hey', '10dd60a n1', 'ea3bdc2 Revert "n1"'], hl: [2] } }, note: 'git revert -m 1 <merge>', m: ['pushed already?', 'revert', 'merging again later'] },
    { tag: 'CONCEPT', n: 'reflog', h: 'The reflog: the diary of your pointers',
      p: ['Every time `HEAD` moves, Git writes a line: commit, reset, rebase, switch. `git reflog` shows them, the newest first, with `HEAD@{n}`. After a wrong `reset --hard`: look for the commit from before, `git reset --hard HEAD@{1}`, and all is there again.',
          'So also after a failed rebase or a deleted branch: find the hash, `git switch -c rescue <hash>`. Two limits. The reflog is **local**: a colleague or the server cannot help you with it, and a new clone has none. And it only knows **commits**. By default the entries live for 90 days, for unreachable commits 30.'],
      c: ['key', 'git reflog: nothing that was committed is lost within the next weeks.'], on: ['reflog', 'branch'], o: { mem: { l: 'REFLOG', c: ['40fdc94 HEAD@{0}: reset: moving to HEAD~1', '10dd60a HEAD@{1}: commit: n1'], hl: [1] } }, note: 'git reset --hard HEAD@{1}', m: ['commit gone?', 'reflog', 'deleting the clone'] },
    { tag: 'CONCEPT', n: 'stash', h: 'stash: put aside for a moment',
      p: ['You are in the middle of something, and an urgent correction comes. `git stash push -m "vat half done"` takes away your changes and leaves a clean tree; `git stash pop` brings them back. By default new files are **not** taken: add `-u`.',
          'The stash is a pile, and piles get forgotten. After three months there are eleven entries called “WIP on main”. If it is to last longer than an hour, a commit “wip” on your branch is better: it has a place, can be pushed as a backup, and you melt it later. Or `git worktree`, where nothing has to be put away. If `pop` causes a conflict, the entry stays; it is only deleted by `drop`.'],
      c: ['tip', 'Longer than an hour: a wip commit instead of a stash.'], on: ['work', 'index'], o: { mem: { l: 'STASH', c: ['stash@{0}: vat half done'], hl: [0] } }, note: 'git stash push -u -m "…" · list · pop · drop', m: ['interrupted?', 'stash -u -m', 'new files forgotten'] },
    { tag: 'CASE', n: 'Wrong branch', h: 'Case: three commits on main instead of on the branch',
      p: ['You forgot to create a branch and have committed three times on local `main`. Nothing is pushed. Solution in two moves, since branches are only pointers: `git switch -c feature/vat` (a new pointer to the same place), then set `main` back: `git branch -f main origin/main`. Nothing was copied, nothing was lost.',
          'If only **one** commit is on the wrong branch: change to the right one, `git cherry-pick <hash>`, then remove it on the wrong one by `git reset --keep HEAD~1`. And if the changes are not committed yet: simply `git switch -c feature/vat`. They come along.'],
      c: ['tip', 'New branch here, then set main back: two pointers, no copying.'], on: ['branch'], o: { mem: { l: 'POINTERS', c: ['feature/vat → c3', 'main → origin/main'], hl: [0, 1] } }, note: 'git switch -c feature/vat && git branch -f main origin/main', m: ['wrong branch?', 'move the pointers', 'copying files by hand'] },
    { tag: 'CASE', n: 'Password', h: 'Case: a password in the commit',
      p: ['`application.yml` with the production password has been pushed. The first impulse: delete, commit, push. That is no use: it is still in the history, and bots scan public repositories within seconds. The first step is therefore always the same: **change the password**. Whatever has been pushed counts as known.',
          'Only then tidy up: `git filter-repo` removes the file from the entire history, all hashes change, everybody clones again, and forks and caches of the platform still contain it. In private repositories one often leaves the old, now worthless password where it is. If it has **not** been pushed yet, amend or an interactive rebase is enough. To prevent it: `.gitignore`, a scanner such as gitleaks in the pre-commit hook, and push protection on the server.'],
      c: ['warn', 'Pushed = published. First change the secret, then clean the history.'], bad: ['branch', 'reflog'], on: ['work'], note: '1. rotate   2. check logs for use   3. filter-repo   4. scanner', m: ['what first?', 'change the password', 'delete and commit'] },
    { tag: 'PROBLEM', n: 'Force', h: 'Case: someone has force-pushed main',
      p: ['`main` on the server suddenly lacks 14 commits. Nobody panics, for each colleague’s clone contains them. Whoever pulled last looks: `git reflog show origin/main` displays where the remote branch was before. From this hash a branch is created and pushed, and `main` is set back to it, in agreement, by one person.',
          'GitHub also shows the old hash in the activity view. Meanwhile nobody should pull, or, worse, push. Afterwards comes the actual correction: branch protection against force push and deletion, for administrators too. The mistake was not the person but that it was possible.'],
      c: ['tip', 'git reflog show origin/main: the server’s past from your own clone.'], on: ['reflog', 'branch'], note: 'git push origin <hash>:refs/heads/main-rescue', m: ['main rewritten?', 'someone’s clone has it', 'everyone pulls'] },
    { tag: 'CONCEPT', n: 'Taking back in production', h: 'Undoing in Git is not a rollback',
      p: ['A faulty version is live. `git revert` + build + tests + rollout takes 15 minutes. Quicker is to roll out the **previous image** again; that takes one. Then the revert follows in peace, so that the next deployment does not bring the error back.',
          'And what Git cannot undo: database migrations that have already run, emails sent, messages in Kafka. A revert of the commit removes the migration script, but not the change in the table; Flyway even complains about the missing file. Thus migrations are only corrected **forwards**, by a new one.'],
      c: ['warn', 'revert takes back code, not data.'], on: ['branch'], bad: ['work'], note: 'kubectl rollout undo → 1 min   ·   git revert → for the next release', m: ['production broken?', 'old image, then revert', 'reverting migrations'], hub: [['docker', 'zero-downtime-docker']] },
    { tag: 'CONCEPT', n: 'Partial', h: 'Undoing only a part',
      p: ['`git restore -p` goes through the sections and asks for each one whether it should be thrown away: ideal for removing debug lines. `git reset -p` takes sections out of the index. `git checkout <branch> -- path` and `git restore --source` fetch single files from elsewhere.',
          'If you only want half of a commit back: `git revert -n <hash>` applies the reverse without committing; then `git restore` what should stay, and commit. For splitting a commit: `git rebase -i`, set it to `edit`, `git reset HEAD~1`, commit in portions, `--continue`. All these are combinations of the same three places.'],
      c: ['tip', '-p works with add, restore, reset, stash and commit.'], on: ['work', 'index'], note: 'git restore -p · git revert -n · git stash -p', m: ['only a part?', '-p', 'all or nothing'] },
    { tag: 'TRADE-OFF', n: 'Which command?', h: 'The decision table',
      p: ['Almost all questions of the kind “how do I undo …” can be answered from this table. It is worth printing. Note the last column: only two lines can really destroy something.',
          'If you are unsure, add `git stash -u` or `git branch rescue` before. And remember that the IDE keeps its own *Local History*, independent of Git: the last rescue for edits that were never added.'],
      table: [['I want to …', 'Command', 'Risk'], ['discard edits in a file', 'git restore file', '**final**'], ['take a file out of the index', 'git restore --staged file', 'none'], ['correct the last commit', 'git commit --amend', 'new hash'], ['redo the last 3 commits', 'git reset --soft HEAD~3', 'new hash'], ['throw away commits and edits', 'git reset --hard X', '**edits final**'], ['take back something shared', 'git revert X', 'none'], ['find something lost', 'git reflog', 'none'], ['interrupt', 'git stash -u', 'gets forgotten']],
      c: ['key', 'Only restore, clean and reset --hard destroy, and only what is not committed.'], on: ['work', 'index', 'branch', 'reflog'], note: 'first a safety line, then experiments', m: ['which one?', 'the table', 'trying things out'] },
    { tag: 'RECAP', n: 'Summary', h: 'Undoing without fear',
      p: ['The model of the first lesson pays off here: commits never change, pointers move, and the reflog writes it down. So everything that was ever committed can be recovered for weeks. Only working-tree edits are vulnerable. That is why “commit early, commit often” is not a phrase but insurance.',
          'In the interview you are often asked for the difference between `reset` and `revert`. One sentence: “reset moves the branch pointer and rewrites my local history; revert adds a new commit with the reverse and is therefore right for shared branches.”'],
      table: [['Command', 'One sentence'], ['restore', 'file from the index or a commit'], ['reset', 'pointer back: soft, mixed, hard'], ['revert', 'counter-commit, for shared branches'], ['reflog', 'diary, local'], ['stash', 'put aside, briefly'], ['cherry-pick', 'one commit to another place'], ['filter-repo', 'clean the whole history, last resort']],
      c: ['key', 'reset is private, revert is public.'], on: ['work', 'index', 'branch', 'reflog'], note: 'commit often = insurance', m: ['short form?', 'reset private, revert public', 'panic'] },
  ],
  code: { title: 'JAVA', name: 'ThreePlaces.java', src: `import java.util.*;

/** One file, three places, and what reset, restore, revert and reflog do with them. */
public class ThreePlaces {
    record Commit(int id, Integer parent, String content, String message) { }
    static final Map<Integer, Commit> store = new TreeMap<>();
    static final Deque<String> reflog = new ArrayDeque<>();
    static int branch, nextId = 1;
    static String index = "", work = "";

    static void move(int to, String why) { branch = to; reflog.addFirst("c" + to + " " + why); }
    static void commit(String message) {
        int id = nextId++;
        store.put(id, new Commit(id, branch == 0 ? null : branch, index, message));
        move(id, "commit: " + message);
    }
    static void edit(String text) { work = text; }
    static void add() { index = work; }
    static void reset(String mode, int to) {
        move(to, "reset " + mode);
        if (!mode.equals("--soft")) index = store.get(to).content();
        if (mode.equals("--hard")) work = index;
    }
    static void revert(int id) {                                    // the content of before, as a new commit
        index = work = store.get(store.get(id).parent()).content();
        commit("Revert c" + id);
    }
    static void show(String after) {
        System.out.printf("%-22s branch=c%d commit=%-3s index=%-3s work=%s%n", after, branch, store.get(branch).content(), index, work);
    }

    public static void main(String[] args) {
        edit("A"); add(); commit("first");
        edit("AB"); add(); commit("second");
        show("start");

        reset("--soft", 1);  show("reset --soft c1");
        commit("second again");                                      // everything is still in the index
        reset("--mixed", 1); show("reset --mixed c1");
        add(); commit("third try");
        reset("--hard", 1);  show("reset --hard c1");

        System.out.println("reflog: " + reflog);
        reset("--hard", 4);  show("back with the reflog");           // c4 was never deleted

        revert(4);           show("revert c4");
        System.out.println("history stays: " + store.get(branch).message() + " ← " + store.get(store.get(branch).parent()).message());

        edit("AXYZ");                                                // never added
        reset("--hard", branch);
        show("edit, reset --hard");                                  // XYZ is nowhere
    }
}`, out: `start                  branch=c2 commit=AB  index=AB  work=AB
reset --soft c1        branch=c1 commit=A   index=AB  work=AB
reset --mixed c1       branch=c1 commit=A   index=A   work=AB
reset --hard c1        branch=c1 commit=A   index=A   work=A
reflog: [c1 reset --hard, c4 commit: third try, c1 reset --mixed, c3 commit: second again, c1 reset --soft, c2 commit: second, c1 commit: first]
back with the reflog   branch=c4 commit=AB  index=AB  work=AB
revert c4              branch=c5 commit=A   index=A   work=A
history stays: Revert c4 ← third try
edit, reset --hard     branch=c5 commit=A   index=A   work=A` },
  codes: [
    { title: 'SHELL', name: 'rescue.sh', src: `# before every experiment
git branch rescue

# n.txt was committed as “n1”; three times the same reset, three results
git reset --soft HEAD~1   && git status --short     # A  n.txt      (in the index)
git reset HEAD~1          && git status --short     # ?? n.txt      (only in the working tree)
git reset --hard HEAD~1                             # HEAD is now at 40fdc94 main: hey

git reflog -3
# 40fdc94 HEAD@{0}: reset: moving to HEAD~1
# 10dd60a HEAD@{1}: commit: n1                      ← here it is
# 40fdc94 HEAD@{2}: reset: moving to HEAD~1
git reset --hard HEAD@{1}                           # HEAD is now at 10dd60a n1

git revert --no-edit HEAD                           # for shared branches
git log --oneline -3
# ea3bdc2 Revert "n1"
# 10dd60a n1
# 40fdc94 main: hey

git switch -c feature/vat && git branch -f main origin/main     # committed on main by mistake
git switch -c again 10dd60a                                     # deleted branch, hash from the reflog
git fsck --lost-found                                           # added but never committed
git reflog show origin/main                                     # where main on the server was before` },
    { title: 'SHELL', name: 'secret-pushed.sh', src: `# 1. FIRST: change the password / revoke the key. Then look whether it has been used.
# 2. Where is it?
git log --oneline -S "s3cr3t" --all
# 3. Remove it from the whole history (extra tool, in a fresh clone; all hashes from there on change)
git filter-repo --path src/main/resources/application-prod.yml --invert-paths
git push --force --all && git push --force --tags     # agreed with everyone; everyone clones again
# 4. So that it does not happen again
gitleaks git --pre-commit --staged                    # in the pre-commit hook, and in the pipeline` },
  ],
  quiz: [
    ['What is the difference between reset and revert?', ['None', 'reset moves the branch pointer, revert adds a counter-commit', 'revert deletes commits', 'reset works only on the server'], 1, 'Hence revert for shared branches.'],
    ['After git reset --soft HEAD~1 the changes of the removed commit are …', ['gone', 'only in the working tree', 'in the index, ready to be committed', 'on the server'], 2, 'Only the pointer has moved.'],
    ['You pushed a password. What do you do first?', ['Change the password', 'git revert', 'Rewrite the history', 'Delete the repository'], 0, 'What has been pushed counts as known.'],
  ],
  cheat: ['Two questions: where is it, and who already has it?', 'restore (file), restore --staged (index), restore --source X.', 'reset: --soft pointer, --mixed + index, --hard + files.', 'Shared: revert; merge: revert -m 1, later revert the revert.', 'reflog finds every commit for 30–90 days, locally.', 'stash -u -m, short term; otherwise a wip commit.', 'Final: restore, clean, reset --hard with uncommitted edits.', 'Secret pushed: rotate first, then filter-repo.'],
}),
'git-collaboration': lesson({
  min: 25,
  learn: ['Explain fetch, pull and push by the pointers they move', 'Open a pull request that is a pleasure to review', 'Give and take review comments well', 'Set up sensible protection for main', 'Compare GitFlow, GitHub Flow and trunk-based development', 'Use conventional commits and signed commits'],
  met: ['Topic', 'Good habit', 'Trap'],
  boxes: [['local', 'Your clone', 'code', 'main, origin/main'], ['remote', 'Remote', 'server', 'GitHub, GitLab'], ['review', 'Pull request', 'eye', 'checks + people'], ['release', 'Release', 'flag', 'tag, version, changelog']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'STATE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'From one to many', h: 'Git alone is easy, Git with others is an agreement',
      p: ['Up to now everything took place on your computer. Now five, fifty, five hundred people are added. The commands for this are few: `fetch`, `pull`, `push`. The difficult part are the **agreements**: how long does a branch live, who may put something into `main`, what must have been checked before, how does a release come about?',
          'These questions are asked in interviews too: “How does your team work with Git?” The interviewer wants to hear whether you have understood the *why*. This lesson gives you the vocabulary and the reasons.'],
      c: ['key', 'The tool has 3 commands. The rest is an agreement about quality and speed.'], on: ['local', 'remote', 'review'], note: 'clone → branch → push → pull request → merge', m: ['what is new?', 'agreements', 'only commands'] },
    { tag: 'CONCEPT', n: 'Remote', h: 'origin/main is your memory of the server',
      p: ['`git clone` copies the whole repository including the history and notes the address under the name `origin`. In your clone there is then `main` (yours) and `origin/main` (where the server was **when you last asked**). The second is a pointer in your own `.git` folder and can be out of date.',
          '`git fetch` updates these memories and touches nothing of yours: always safe. `git push` sends commits and asks the server to move its pointer. `git status` says “ahead 2, behind 3”: two of yours are missing on the server, three of theirs are missing here. But that is only true after a `fetch`.'],
      c: ['key', 'fetch is always harmless: it only updates origin/*.'], on: ['local', 'remote'], o: { mem: { l: 'POINTERS', c: ['main → c5 (mine)', 'origin/main → c3 (last seen)', 'on the server: c4'], hl: [1] } }, note: 'git fetch --prune → also forgets deleted branches', m: ['what is origin/main?', 'a local memory', 'the server itself'] },
    { tag: 'CONCEPT', n: 'pull', h: 'pull = fetch + joining',
      p: ['`git pull` runs `fetch` and then joins: by merge or by rebase, depending on the setting. If both sides have commits and nothing is configured, Git asks you to decide. On `main`, where you never commit yourself, `pull.ff only` is right: either it moves forward, or it reports that something is not as expected.',
          'For your feature branch: `git fetch`, then `git rebase origin/main`. Two commands instead of one, but between them you can look at what is coming: `git log HEAD..origin/main`. Those who prefer one command set `pull.rebase true`. What you should avoid: those small commits “Merge branch ‘main’ of github.com…”, which arise from thoughtless pulling.'],
      c: ['tip', 'git config --global pull.ff only — no surprise merges.'], on: ['local', 'remote'], note: 'git log HEAD..origin/main = what is coming', m: ['pull or fetch?', 'fetch, look, rebase', 'accidental merges'] },
    { tag: 'PROBLEM', n: 'Rejected', h: '“rejected – non-fast-forward”: the server protects others',
      p: ['A push is only accepted if the server’s pointer can move **forwards**. If a colleague was quicker, their commit would be lost, so the server refuses. That is not an error but a protection. The answer is: `git fetch`, `git rebase origin/…`, test, push again.',
          'The wrong answer is `--force`. It says: “throw away what is there”. On your own branch after a rebase it is needed, then as `--force-with-lease`. On shared branches the server should forbid it. The first code tab simulates exactly this check.'],
      c: ['warn', 'Rejected? Fetch and join. Not force.'], bad: ['remote'], on: ['local'], o: { mem: { l: 'SERVER', c: ['c3', 'c4 (Ben)', 'your c5 has parent c3 → refused'], hl: [2] } }, note: '! [rejected] main -> main (non-fast-forward)', m: ['why refused?', 'foreign commits would be lost', '--force'] },
    { tag: 'CONCEPT', n: 'Pull request', h: 'A pull request that people like to review',
      p: ['A **pull request** (GitLab: *merge request*) is a request to include your branch, with a place for checks and discussion. Its most important property is its **size**: up to about 200–400 changed lines are read carefully; with 2,000 there is a “looks good to me” after three minutes.',
          'The description answers: what was the problem, what is the solution, how can I test it, what did I leave out on purpose? A screenshot for interfaces, the ticket number. Read your own diff first in the browser, with the eyes of a stranger: you will find the debug line yourself. Open it early as a **draft** if you want an opinion about the direction.'],
      c: ['key', 'Small, one topic, with a reason. And be your own first reviewer.'], on: ['review', 'local'], o: { mem: { l: 'REVIEW', c: ['50 lines → 5 real remarks', '400 lines → 2', '2,000 lines → LGTM'], hl: [2] } }, note: 'move/format separately from behaviour', m: ['how large?', '< 400 lines', 'two weeks in one PR'] },
    { tag: 'CONCEPT', n: 'Review', h: 'Reviewing: what to look for, and in which tone',
      p: ['Order: first **the idea** (is that the right problem and the right place?), then **correctness** (edge cases, concurrency, transactions, security), then tests, then readability. Leave formatting to the machine. Distinguish visibly: “blocker”, “question”, “nit” (a trifle). And also say what is good.',
          'Comment on the code, not on the person: “This method reads the order twice” instead of “You load it twice again”. Asking helps: “What happens if the list is empty?” As the author: not every remark is an attack; answer each one, and if you disagree, give a reason. After three rounds of comments: talk for ten minutes. And answer quickly: a request that waits for two days costs more than the review itself.'],
      c: ['tip', 'Idea → correctness → tests → readability. The formatter does the rest.'], on: ['review'], note: 'blocker: … · question: … · nit: …', m: ['what to check?', 'idea first, format last', 'discussing blanks'] },
    { tag: 'CONCEPT', n: 'Protection', h: 'Branch protection: rules that nobody has to remember',
      p: ['Rules that only stand in a wiki are forgotten on a Friday evening. **Branch protection** (at GitHub also *rulesets*) enforces them: no direct push to `main`, no force push, no deleting; at least one approval, which expires with new commits; required checks (build, tests, scans); all conversations resolved.',
          '`CODEOWNERS` assigns paths to teams: whoever changes `/payment/` automatically needs an approval from there. For many merges a day, a **merge queue** tests each request on the state on which it will land. And the rules apply to administrators as well: the accident happens to them just the same, only with a bigger hammer.'],
      c: ['key', 'main is always releasable, because the server ensures it.'], on: ['remote', 'review'], o: { mem: { l: 'RULES FOR main', c: ['PR required', '1 approval', 'build + tests green', 'no force push'], hl: [2] } }, note: '/payment/ @shop/payment-team', m: ['who guards main?', 'the server', 'exceptions for admins'], hub: [['docker', 'ci-cd-docker']] },
    { tag: 'THEORY', n: 'Workflows', h: 'GitFlow, GitHub Flow, trunk-based',
      p: ['**GitFlow** (2010): `main` for releases, `develop` for integration, plus feature, release and hotfix branches. Made for software with versions that customers install. **GitHub Flow**: only `main` and short feature branches; what is merged can be deployed. **Trunk-based**: everybody integrates into `main` at least once a day; branches live for hours; unfinished things hide behind **feature flags**.',
          'The research of DORA has found for years: teams with short branches and few of them deliver more often **and** more stably. The author of GitFlow himself has added a note that a simpler model is better for web applications. What GitFlow gives where it fits: several maintained versions at the same time.'],
      table: [['', 'GitFlow', 'GitHub Flow', 'Trunk-based'], ['permanent branches', 'main, develop', 'main', 'main (trunk)'], ['branches live', 'days to weeks', '1–3 days', 'hours'], ['unfinished work', 'in the branch', 'in the branch', 'behind a flag'], ['fits', 'installed versions', 'web services', 'experienced teams, many deployments'], ['needs', 'discipline when merging back', 'good tests', 'very good tests + flags']],
      c: ['key', 'The shorter the branches, the smaller the conflicts and risks.'], on: ['local', 'remote', 'release'], note: 'several versions at the customer? → release branches', m: ['which one?', 'web: short branches', 'GitFlow by habit'] },
    { tag: 'CONCEPT', n: 'Conventional commits', h: 'Messages a machine can read',
      p: ['**Conventional Commits** fix the form of the subject: `type(scope): description`. `feat:` is something new, `fix:` a correction, further `refactor`, `test`, `docs`, `build`, `chore`. An exclamation mark or `BREAKING CHANGE:` in the footer announces an incompatible change.',
          'From this tools calculate the next version according to **SemVer**: breaking → major, feat → minor, fix → patch, and write the changelog. The first tab does it. For a service without version numbers the use is smaller; a readable message with a reason is then more important than the prefix. If you use it: check it in the pipeline, above all for the title of the pull request when squashing.'],
      c: ['tip', 'feat → minor, fix → patch, ! → major.'], on: ['release', 'local'], o: { mem: { l: '1.4.2 →', c: ['fix: rounding → 1.4.3', 'feat: vouchers → 1.5.0', 'feat!: new API → 2.0.0'], hl: [2] } }, note: 'feat(order): accept vouchers', m: ['why this form?', 'version + changelog', '“fix: stuff”'] },
    { tag: 'CONCEPT', n: 'Release', h: 'Tags and versions: what exactly is running?',
      p: ['A release is an **annotated tag** on a commit: `git tag -a v1.5.0 -m "…"`, and `git push origin v1.5.0` (tags are not pushed automatically). The pipeline builds from it exactly one artefact, which then goes through all environments. A tag is never moved: whoever finds an error makes `v1.5.1`.',
          'So that you can always say what is running, the commit hash belongs in the artefact: the Maven or Gradle plug-in writes a `git.properties`, and `/actuator/info` shows it. Then the question “is my fix already live?” is answered by `git merge-base --is-ancestor <fix> <running hash>`, and no longer by hearsay.'],
      c: ['tip', 'Commit hash in /actuator/info: ends all guessing.'], on: ['release', 'remote'], note: 'git tag -a v1.5.0 -m "Vouchers" && git push origin v1.5.0', m: ['what is live?', 'hash in the artefact', 'moving tags'] },
    { tag: 'PROBLEM', n: 'Who was it?', h: 'The author is only text: signed commits',
      p: ['`git config user.name "Linus Torvalds"`, and your commit carries this name. Git checks nothing. Pushing requires a login, but the author in the commit is free text. For most teams that is no problem; for supply chains and audits it is.',
          '**Signing** proves the origin: with GPG or, simpler, with your SSH key: `gpg.format ssh`, `user.signingkey`, `commit.gpgsign true`. The platform then displays “Verified”, and branch protection can demand it. The limit: a signature says **who**, not whether the content is good. And after a rebase or a squash on the server the signature is a new one, the platform’s.'],
      c: ['warn', 'The author field is an assertion. Only a signature is proof.'], bad: ['local'], on: ['remote', 'review'], note: 'git config gpg.format ssh; git config commit.gpgsign true', m: ['real author?', 'signature', 'reading the name'] },
    { tag: 'CASE', n: 'Fork', h: 'Case: contributing to a project without write access',
      p: ['You find an error in an open-source library. You may not push there. So: **fork** (your copy on the server), clone it, add the original as `upstream`. Branch, correct with a test, push to your fork, open a pull request from there. To stay up to date: `git fetch upstream`, `git rebase upstream/main`.',
          'Before you start: read `CONTRIBUTING.md` and ask in an issue whether the change is wanted. For the maintainers: pipelines of pull requests from forks run foreign code. They must not receive secrets; the trigger `pull_request_target` in GitHub Actions has already led to stolen tokens many times. Look first, then start the build.'],
      c: ['tip', 'origin = my fork, upstream = the original.'], on: ['local', 'remote', 'review'], note: 'git remote add upstream https://…', m: ['no write access?', 'fork + upstream', 'secrets for foreign PRs'] },
    { tag: 'CASE', n: 'Big change', h: 'Case: a change of six weeks without a branch of six weeks',
      p: ['Prices are to be calculated in another service. Six weeks of work, 4,000 lines. As a single branch it would collide with everything, and nobody could review it. So in steps, each of them merged and live: **1.** an interface in front of the old calculation, behaviour unchanged. **2.** the new implementation next to it, switched off. **3.** both calculate, differences are only logged. **4.** a flag switches 1 %, 10 %, 100 %. **5.** delete the old one and the flag.',
          'This is called *branch by abstraction*. Twelve small pull requests instead of a giant one, at any time deliverable, and step 3 found two rounding errors before any customer saw them. Do not forget step 5: old flags are technical debt with a switch.'],
      c: ['key', 'Not the branch lives for a long time but the abstraction.'], on: ['review', 'release', 'remote'], o: { mem: { l: 'STEPS', c: ['interface', 'new, off', 'compare', '1 → 100 %', 'delete old'], hl: [2] } }, note: '12 PRs of 300 lines each', m: ['large change?', 'branch by abstraction', 'forgetting the flag'] },
    { tag: 'RECAP', n: 'Summary', h: 'An answer to “How do you work with Git?”',
      p: ['A good answer in 45 seconds: “Short branches from main, usually one or two days. Every day a rebase onto origin/main. Pull requests with one topic and below 400 lines, with a description. The pipeline builds and tests, one person approves, then squash merge. main is protected and can always be deployed; unfinished work is behind a flag. We mark releases with tags.”',
          'And then the why: small changes are easier to review, easier to take back, and show errors early. Those who can explain this also convince in teams that work differently.'],
      table: [['Topic', 'Sentence'], ['fetch', 'updates origin/*, always harmless'], ['pull', 'fetch + joining; ff only'], ['rejected', 'fetch, rebase, test, push'], ['PR', 'small, one topic, with a reason'], ['review', 'idea, correctness, tests, readability'], ['protection', 'the server enforces the rules'], ['flow', 'short branches; GitFlow for several versions'], ['release', 'tag + hash in the artefact']],
      c: ['key', 'Small, quick, protected.'], on: ['local', 'remote', 'review', 'release'], note: 'why? → easier to check and to take back', m: ['short form?', 'small, quick, protected', 'only naming tools'] },
  ],
  code: { title: 'JAVA', name: 'Teamwork.java', src: `import java.util.*;
import java.util.regex.*;

public class Teamwork {
    // ---------- the server's check on push ----------
    static final Map<String, String> parent = new HashMap<>();      // commit → parent
    static boolean reachable(String from, String target) {
        for (String c = from; c != null; c = parent.get(c)) if (c.equals(target)) return true;
        return false;
    }
    static class Server {
        String main = "c3";
        String push(String commit, boolean force, String lease) {
            if (lease != null && !lease.equals(main)) return "rejected (stale info): somebody else has pushed " + main;
            if (!force && lease == null && !reachable(commit, main)) return "rejected (non-fast-forward)";
            String old = main; main = commit;
            return "ok " + old + ".." + commit + (reachable(commit, old) ? "" : "  LOST: " + old);
        }
    }

    // ---------- version and changelog from conventional commits ----------
    static final Pattern FORM = Pattern.compile("(feat|fix|refactor|docs|test|build|chore)(?:\\\\(([^)]+)\\\\))?(!)?: (.+)");
    static String next(String version, List<String> commits) {
        int[] v = Arrays.stream(version.split("\\\\.")).mapToInt(Integer::parseInt).toArray();
        int level = 0;                                              // 0 nothing, 1 patch, 2 minor, 3 major
        for (String c : commits) {
            Matcher m = FORM.matcher(c.lines().findFirst().orElse(""));
            if (!m.matches()) { System.out.println("  not readable: " + c); continue; }
            if (m.group(3) != null || c.contains("\\nBREAKING CHANGE:")) level = 3;
            else if (m.group(1).equals("feat")) level = Math.max(level, 2);
            else if (m.group(1).equals("fix")) level = Math.max(level, 1);
        }
        return switch (level) {
            case 3 -> (v[0] + 1) + ".0.0";
            case 2 -> v[0] + "." + (v[1] + 1) + ".0";
            case 1 -> v[0] + "." + v[1] + "." + (v[2] + 1);
            default -> version;
        };
    }

    public static void main(String[] args) {
        parent.put("c3", "c2"); parent.put("c2", "c1");
        parent.put("ben4", "c3"); parent.put("ana4", "c3");         // both started from c3
        Server server = new Server();
        System.out.println("Ben:  " + server.push("ben4", false, null));
        System.out.println("Ana:  " + server.push("ana4", false, null));
        System.out.println("Ana with lease c3: " + server.push("ana4", true, "c3"));
        parent.put("ana4'", "ben4");                                 // git fetch, git rebase origin/main
        System.out.println("Ana after the rebase: " + server.push("ana4'", false, null));
        System.out.println("what --force would have done: " + new Server() {{ main = "ben4"; }}.push("ana4", true, null));

        System.out.println(next("1.4.2", List.of("fix(cart): round totals", "docs: readme")));
        System.out.println(next("1.4.2", List.of("fix: typo", "feat(order): accept vouchers", "stuff")));
        System.out.println(next("1.4.2", List.of("feat!: remove v1 of the API")));
        System.out.println(next("1.4.2", List.of("refactor: extract PriceService\\n\\nBREAKING CHANGE: Price is now a record")));
        System.out.println(next("1.4.2", List.of("chore: update plugins")));
    }
}`, out: `Ben:  ok c3..ben4
Ana:  rejected (non-fast-forward)
Ana with lease c3: rejected (stale info): somebody else has pushed ben4
Ana after the rebase: ok ben4..ana4'
what --force would have done: ok ben4..ana4  LOST: ben4
1.4.3
  not readable: stuff
1.5.0
2.0.0
2.0.0
1.4.2` },
  codes: [
    { title: 'SHELL', name: 'day-in-a-team.sh', src: `git clone git@github.com:shop/orders.git && cd orders
git config --global pull.ff only
git config --global fetch.prune true

git switch -c feature/vouchers origin/main
# work, commit …
git fetch && git log --oneline HEAD..origin/main      # what have the others done?
git rebase origin/main
git push -u origin HEAD                               # then open the pull request (or: gh pr create --draft)

git push                                              # ! [rejected] … (non-fast-forward)
git fetch && git rebase origin/feature/vouchers       # a colleague has pushed to the same branch
git push

git tag -a v1.5.0 -m "Vouchers" && git push origin v1.5.0
git merge-base --is-ancestor 10dd60a v1.5.0 && echo "the fix is in it"

# sign with the SSH key you already have
git config --global gpg.format ssh
git config --global user.signingkey ~/.ssh/id_ed25519.pub
git config --global commit.gpgsign true` },
    { title: 'MARKDOWN', name: 'pull_request_template.md + CODEOWNERS', src: `## Why
Customers with a voucher get an error when the cart contains only gift cards (SHOP-812).

## What
- check moved from the controller to \`VoucherPolicy\`
- new test for a cart with gift cards only

## How to check
\`mvn test -Dtest=VoucherPolicyTest\`, or in staging: cart with gift card, code TEST10

## Deliberately not included
Several vouchers per order (SHOP-840)

<!-- .github/CODEOWNERS
*                 @shop/orders-team
/payment/         @shop/payment-team
/db/migration/    @shop/orders-team @shop/dba
-->` },
  ],
  quiz: [
    ['What does git fetch change in your working tree?', ['It overwrites files', 'Nothing; it only updates origin/*', 'It merges main', 'It deletes branches'], 1, 'So it is always safe.'],
    ['Your push is rejected as non-fast-forward. What do you do?', ['--force', 'Create a new repository', 'fetch, rebase (or merge), test, push', 'Delete the branch on the server'], 2, 'Somebody was quicker; their work must not be lost.'],
    ['Which statement about GitFlow is right?', ['It fits software with several maintained versions, and is usually too heavy for web services', 'It is mandatory', 'It has only one branch', 'It forbids releases'], 0, 'Web services do better with short branches.'],
  ],
  cheat: ['origin/main = local memory; fetch updates it, harmless.', 'pull = fetch + merge/rebase; pull.ff only.', 'Rejected → fetch, rebase, test, push. No --force.', 'PR: < 400 lines, one topic, why/what/how to check.', 'Review: idea → correctness → tests → readability; blocker/question/nit.', 'Protection: PR, approval, checks, no force push, also for admins.', 'Trunk-based + flags, GitHub Flow, GitFlow (several versions).', 'feat → minor, fix → patch, ! → major; annotated tags, never move.'],
}),
'git-hygiene': lesson({
  min: 22,
  learn: ['Write a .gitignore for a Java project and understand its rules', 'Remove a file from Git that is tracked by mistake', 'Keep secrets out of the repository, by machine', 'Handle large files sensibly', 'End the trouble with line endings and upper/lower case', 'Set up hooks that help and do not annoy'],
  met: ['Problem', 'Cause', 'Remedy'],
  boxes: [['src', 'Sources', 'code', 'belong in Git'], ['build', 'Build results', 'gear', 'target/, build/'], ['secret', 'Secrets', 'key', '.env, passwords'], ['big', 'Large files', 'db', 'JAR, dumps, video']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'IN THE REPOSITORY?', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'What belongs in?', h: 'What a person writes, not what a machine makes',
      p: ['A simple rule decides nearly everything: into Git goes what a **person** has written and what is needed to build the project. What can be generated from it stays out: `target/`, `build/`, `*.class`, reports, IDE caches. Secrets stay out in any case.',
          'A repository without this order gets sluggish: each pull request contains 40 generated files, conflicts in things that nobody has written, a clone of 3 GB, and one day a password. Tidying up afterwards is laborious, because the history does not forget. So the first five minutes of a project are the cheapest time for it.'],
      c: ['key', 'Written by people: in. Generated: out. Secret: never.'], on: ['src'], dim: ['build', 'big'], bad: ['secret'], o: { mem: { l: 'IN', c: ['src/', 'pom.xml', 'mvnw + wrapper', '.gitignore', 'README.md'], hl: [0, 1] } }, note: 'git ls-files | wc -l', m: ['what goes in?', 'what people write', 'git add . and done'] },
    { tag: 'CONCEPT', n: '.gitignore', h: 'The rules of .gitignore',
      p: ['One pattern per line. **Without** a slash it applies at every depth: `*.class`, `.env`. With a slash at the **end** it means only folders: `target/`, also at every depth. With a slash at the beginning or in the middle it is **anchored** to the folder of the `.gitignore` file: `/build` ignores only the topmost one, `logs/*.log` does not reach into `logs/sub/`.',
          '`**` stands for any number of folders. `!` makes an exception, and the **last** matching line wins. The first code tab contains these rules as a program; its results agree with those of `git check-ignore`. If you wonder why a file is ignored: `git check-ignore -v path` names file and line.'],
      table: [['Pattern', 'Ignores', 'Not'], ['*.class', 'everywhere', ''], ['target/', 'shop/target/x', 'the file src/target.txt'], ['/build', 'build/x', 'module/build/x'], ['logs/*.log', 'logs/a.log', 'logs/sub/a.log'], ['**/generated/**', 'src/generated/A.java', ''], ['!.env.example', '', 'the example stays visible']],
      c: ['tip', 'git check-ignore -v <path> tells which line is responsible.'], on: ['src', 'build'], note: '.gitignore:1:target/   shop/target/x.txt', m: ['why ignored?', 'check-ignore -v', 'slash overlooked'] },
    { tag: 'PROBLEM', n: 'Exception fails', h: 'Why “!out/keep.txt” does not work',
      p: ['`out/` ignored, and with `!out/keep.txt` one file is to be saved. It remains ignored. The reason: if a **folder** is ignored, Git does not even look into it, so no exception can take effect inside. You have to ignore the contents instead of the folder: `out/*` and then `!out/keep.txt`.',
          'The most common use in Java: `*.jar` is ignored, but the wrapper JAR of Gradle or Maven must go in: `!gradle/wrapper/gradle-wrapper.jar`. That works, because the folder itself is not ignored. If it is missing, the pipeline says “Could not find or load main class org.gradle.wrapper.GradleWrapperMain”.'],
      c: ['warn', 'There are no exceptions inside an ignored folder: use out/* instead of out/.'], on: ['src'], bad: ['build'], o: { mem: { l: 'out/keep.txt', c: ['out/ + !out/keep.txt → ignored', 'out/* + !out/keep.txt → visible'], hl: [1] } }, note: '*.jar  +  !gradle/wrapper/gradle-wrapper.jar', m: ['exception without effect?', 'folder is ignored', 'wrapper JAR is missing'] },
    { tag: 'CONCEPT', n: 'Already tracked', h: '.gitignore does not work for files Git already knows',
      p: ['`target/` was committed on the first day. Now it is in `.gitignore`, and still appears in every `git status`. The file only concerns **untracked** files. Remove it from the index without deleting it: `git rm -r --cached target`, then commit.',
          'Beware for the others: when they pull, Git deletes the files from **their** working tree. With `target/` no matter, with a local configuration annoying: announce it beforehand. If you want to change a tracked file only for yourself, do not reach for `assume-unchanged`, which breaks sooner or later: provide `application-local.yml`, which is ignored, and a committed `application-local.example.yml`.'],
      c: ['tip', 'git rm -r --cached target && git commit'], on: ['build'], o: { mem: { l: 'INDEX', c: ['src/…', 'target/ ✗'], hl: [1] } }, note: 'ignore acts on ?? only', m: ['still there?', 'rm --cached', 'only .gitignore changed'] },
    { tag: 'CONCEPT', n: 'For Java', h: 'A good .gitignore for Java, and where the rest belongs',
      p: ['In the project: what **every** member of the team has: `target/`, `build/`, `.gradle/`, `*.class`, `*.log`, `hs_err_pid*.log`, `*.hprof`, `.env`. Files of your personal environment (`.DS_Store`, `.idea/workspace.xml`, `*.swp`) are better placed in your **global** list: `git config --global core.excludesFile ~/.gitignore_global`. And what concerns only you in this repository: `.git/info/exclude`.',
          'Opinions differ about `.idea/`: either ignore it completely, or share code style and run configurations and exclude the rest. Both fine, but decide. What must go **in**, although it is generated: lock files (`gradle.lockfile`, `package-lock.json`) and the wrapper, as they make the build reproducible.'],
      c: ['key', 'Team list in the project, personal list global.'], on: ['src', 'build', 'secret'], note: 'heap dumps (*.hprof) contain customer data: ignore them!', m: ['which list?', '3 places', 'lock files ignored'] },
    { tag: 'CONCEPT', n: 'Secrets', h: 'Keeping secrets out: three lines of defence',
      p: ['**First**: they are not in the project in the first place. Configuration refers to environment variables: `${DB_PASSWORD}`; real values come from the vault or the platform. For local work there is an ignored `.env` and a committed `.env.example` with invented values.',
          '**Second**: a scanner before the commit. `gitleaks` knows the form of hundreds of keys (AWS keys begin with `AKIA`) and also measures **entropy**: random-looking strings stand out. **Third**: the same scanner in the pipeline and *push protection* on the server, since local hooks can be bypassed. If one gets through nevertheless, you know from the lesson on undoing: first rotate, then tidy up.'],
      c: ['warn', 'Not only passwords: also private keys, tokens, dumps with customer data.'], bad: ['secret'], on: ['src'], o: { mem: { l: '3 LINES', c: ['${DB_PASSWORD}', 'hook: gitleaks', 'server: push protection'], hl: [0] } }, note: 'password: ${DB_PASSWORD}', m: ['how to prevent?', 'reference, hook, server', '“the repo is private”'], hub: [['docker', 'build-args-secrets']] },
    { tag: 'CONCEPT', n: 'Large files', h: 'Large files: elsewhere, or with LFS',
      p: ['A repository should be cloned in seconds. Git stores every version of a binary file nearly in full, forever. First ask: does it belong here? **JARs** belong into a repository manager (Nexus, Artifactory, GitHub Packages), **test data** can be generated or downloaded, **dumps** go into an object storage. GitHub refuses files over 100 MB.',
          'If large files really are sources, such as graphics or models, there is **Git LFS**: the repository contains only a small text file with hash and size, the content is on a separate server. Set it up **before** the first commit: `git lfs track "*.psd"`; afterwards the history has to be rewritten. And check that the pipeline has LFS, or it will find a text of 130 characters instead of the picture.'],
      c: ['key', 'JAR → repository manager. Data → storage. Real large sources → LFS.'], bad: ['big'], on: ['src'], o: { mem: { l: 'LFS POINTER', c: ['version …/spec/v1', 'oid sha256:4d7a…', 'size 12345678'], hl: [1] } }, note: 'git lfs track "*.psd" → .gitattributes', m: ['large files?', 'out, or LFS', 'libs/*.jar in Git'] },
    { tag: 'PROBLEM', n: 'Line endings', h: 'CRLF and LF: “bad interpreter: /bin/bash^M”',
      p: ['Windows ends lines with `\\r\\n`, Linux with `\\n`. If a script from Windows gets into an image, the start fails with `bad interpreter: No such file or directory` or `$’\\r’: command not found`. Or a diff shows 800 changed lines, although one was changed.',
          'Do not solve this with settings on each computer (`core.autocrlf`), but in the project, with **`.gitattributes`**: `* text=auto` stores text in the repository always with LF; `*.sh text eol=lf` forces LF also on Windows; `*.bat text eol=crlf` the opposite; `*.jar binary` leaves alone. If you introduce it later: `git add --renormalize .`, as a commit of its own.'],
      c: ['tip', '.gitattributes in the project instead of autocrlf on each computer.'], on: ['src'], bad: ['build'], o: { mem: { l: 'w.sh', c: ['index: lf', 'working tree: crlf', 'attribute: eol=lf'], hl: [0, 2] } }, note: 'git ls-files --eol w.sh', m: ['^M?', '.gitattributes', 'autocrlf by hand'] },
    { tag: 'PROBLEM', n: 'Upper and lower case', h: 'Works on Windows, not on Linux: orderservice.java',
      p: ['Windows and macOS usually do not distinguish `OrderService.java` from `Orderservice.java`, Linux does. If you rename only the case, Git on Windows does not notice anything (`core.ignorecase = true`). In the pipeline on Linux it then says: “class OrderService is public, should be declared in a file named OrderService.java”.',
          'The solution: `git mv Orderservice.java OrderService.java`, which changes the index deliberately. The same family of errors: file names with special characters, paths over 260 characters on Windows (`core.longpaths true`), and the **executable bit**: `mvnw` committed on Windows is not executable on Linux: “Permission denied”. The remedy: `git update-index --chmod=+x mvnw`.'],
      c: ['warn', 'Rename case only with git mv. Make mvnw executable with --chmod=+x.'], on: ['src'], bad: ['build'], note: 'git update-index --chmod=+x mvnw', m: ['only in the pipeline?', 'case, x-bit, CRLF', 'renamed in the explorer'] },
    { tag: 'CONCEPT', n: 'Hooks', h: 'Hooks: check early, but quickly',
      p: ['Git runs programs at certain points: `pre-commit`, `commit-msg`, `pre-push`. They are in `.git/hooks` and are **not** transferred with a clone. So tools such as *pre-commit*, *lefthook* or a Gradle/Maven plug-in install them, or you set `core.hooksPath .githooks` to a folder in the project.',
          'A rule of thumb: `pre-commit` below two seconds and only for the files concerned (formatter, scanner), `pre-push` below a minute (compile, fast tests). Anything longer gets bypassed by `--no-verify`. Hooks are a service for the person, not a control: what must hold is checked by the pipeline.'],
      c: ['key', 'Hook = quick hint. Pipeline = binding rule.'], on: ['src', 'secret'], note: 'git config core.hooksPath .githooks', m: ['where to check?', 'hook quick, CI binding', 'all tests before each commit'] },
    { tag: 'CASE', n: 'Formatting', h: 'Case: 300 files changed, one line of content',
      p: ['Ana’s IDE sorts imports differently from Ben’s. Each saves, each reformats, each diff is full of noise, and conflicts arise in lines without content. The review overlooks the one line that matters.',
          'Three measures: an **`.editorconfig`** with indentation, line end, character set, which all IDEs read. A **formatter in the build** (Spotless with google-java-format or palantir), which decides, with `spotless:check` in the pipeline. And one big formatting commit, whose hash is entered in `.git-blame-ignore-revs`, so that `git blame` shows the real authors. Choose an evening when few pull requests are open.'],
      c: ['tip', '.editorconfig + Spotless + .git-blame-ignore-revs'], on: ['src'], o: { mem: { l: 'DIFF', c: ['import order …', 'blanks …', 'if (total > 0)'], hl: [2] } }, note: 'git config blame.ignoreRevsFile .git-blame-ignore-revs', m: ['noise in the diff?', 'one formatter for all', 'discussing style in reviews'] },
    { tag: 'CASE', n: 'Diet', h: 'Case: a clone of 3.2 GB',
      p: ['New colleagues wait 20 minutes, the pipeline 4 per run. `git count-objects -vH` shows 3.1 GB in packs. The list of the largest objects: 60 versions of `lib/oracle.jar` and a dump of 700 MB, added and deleted two years ago.',
          'At once and without risk: shallow clones in the pipeline (`--depth 1`) and `--filter=blob:none` for people. For good: `git filter-repo --strip-blobs-bigger-than 10M`. All hashes from then on change: open branches must be moved, links to commits break, everyone clones again. So plan a date, merge first, keep the old repository read-only. Afterwards: 90 MB. And a server-side size limit, so that it stays that way.'],
      c: ['tip', 'First shallow and partial clones. filter-repo only with an appointment.'], bad: ['big'], on: ['src'], o: { mem: { l: 'LARGEST OBJECTS', c: ['dump.sql 700 MB', 'oracle.jar × 60', '…'], hl: [0, 1] } }, note: '3.2 GB → 90 MB', m: ['too large?', 'measure, then strip', 'deleting in a new commit'] },
    { tag: 'RECAP', n: 'Summary', h: 'The first five minutes of a project',
      p: ['Five files are part of the first commit: `.gitignore`, `.gitattributes`, `.editorconfig`, `README.md` (how do I build and start it?), and the build wrapper. In addition a scanner for secrets as a hook and in the pipeline. This is five minutes of work and saves days.',
          'Almost all errors in this lesson have the same form: “works on my computer, not in the pipeline”. If you read this sentence, think of: file not committed, ignored, wrong case, wrong line end, not executable.'],
      table: [['Symptom', 'Cause', 'Remedy'], ['target/ in the status', 'tracked already', 'git rm -r --cached'], ['GradleWrapperMain missing', '*.jar ignored', '!gradle/wrapper/…'], ['bash^M', 'CRLF', '*.sh eol=lf'], ['class should be in file …', 'case', 'git mv'], ['mvnw: Permission denied', 'x-bit', '--chmod=+x'], ['clone takes 20 min', 'large blobs', 'filter-repo, LFS'], ['password found', 'pushed', 'rotate, scanner']],
      c: ['key', 'Five files in the first commit.'], on: ['src'], dim: ['build', 'big'], bad: ['secret'], note: '.gitignore .gitattributes .editorconfig README mvnw', m: ['short form?', 'person in, machine out', 'later'] },
  ],
  code: { title: 'JAVA', name: 'GitIgnore.java', noviz: true, src: `import java.util.*;
import java.util.regex.Pattern;

/** The rules of .gitignore. The results agree with "git check-ignore". */
public class GitIgnore {
    record Rule(String line, Pattern path, boolean exception, boolean foldersOnly) {
        static Rule of(String line) {
            String p = line;
            boolean exception = p.startsWith("!");
            if (exception) p = p.substring(1);
            boolean folders = p.endsWith("/");
            if (folders) p = p.substring(0, p.length() - 1);
            boolean anchored = p.contains("/");                      // slash at the start or in the middle
            if (p.startsWith("/")) p = p.substring(1);
            StringBuilder re = new StringBuilder(anchored ? "" : "(?:.*/)?");
            for (int i = 0; i < p.length(); i++) {
                if (p.startsWith("**/", i)) { re.append("(?:.*/)?"); i += 2; }
                else if (p.startsWith("**", i)) { re.append(".*"); i++; }
                else if (p.charAt(i) == '*') re.append("[^/]*");
                else if (p.charAt(i) == '?') re.append("[^/]");
                else re.append(Pattern.quote(p.substring(i, i + 1)));
            }
            return new Rule(line, Pattern.compile(re.toString()), exception, folders);
        }
    }

    /** The line that ignores the path, or null. */
    static String ignoredBy(List<Rule> rules, String path) {
        for (int slash = path.indexOf('/'); ; slash = path.indexOf('/', slash + 1)) {     // a, a/b, a/b/c
            boolean folder = slash >= 0;
            String part = folder ? path.substring(0, slash) : path;
            Rule last = null;
            for (Rule r : rules) if ((folder || !r.foldersOnly()) && r.path().matcher(part).matches()) last = r;
            if (last != null && !last.exception()) return last.line();   // folder ignored: Git does not look inside
            if (!folder) return null;
        }
    }

    public static void main(String[] args) {
        List<Rule> rules = """
            target/
            *.class
            /build
            .env
            !.env.example
            logs/*.log
            **/generated/**
            *.jar
            !gradle/wrapper/gradle-wrapper.jar
            out/
            !out/keep.txt
            tmp/*
            !tmp/keep.txt""".lines().map(Rule::of).toList();

        for (String path : List.of("shop/target/x.txt", "src/target.txt", "build/x", "module/build/x", "config/.env", ".env.example",
                "logs/a.log", "logs/sub/a.log", "src/generated/A.java", "lib/a.jar", "gradle/wrapper/gradle-wrapper.jar", "out/keep.txt", "tmp/keep.txt")) {
            String line = ignoredBy(rules, path);
            System.out.printf("%-36s %s%n", path, line == null ? "visible" : "ignored by " + line);
        }
    }
}`, out: `shop/target/x.txt                    ignored by target/
src/target.txt                       visible
build/x                              ignored by /build
module/build/x                       visible
config/.env                          ignored by .env
.env.example                         visible
logs/a.log                           ignored by logs/*.log
logs/sub/a.log                       visible
src/generated/A.java                 ignored by **/generated/**
lib/a.jar                            ignored by *.jar
gradle/wrapper/gradle-wrapper.jar    visible
out/keep.txt                         ignored by out/
tmp/keep.txt                         visible` },
  codes: [
    { title: 'JAVA', name: 'SecretScan.java', src: `import java.util.*;
import java.util.regex.*;

/** What gitleaks and push protection do in principle: known forms and randomness. */
public class SecretScan {
    static final Map<String, Pattern> FORMS = new LinkedHashMap<>();
    static {
        FORMS.put("AWS access key", Pattern.compile("\\\\bAKIA[0-9A-Z]{16}\\\\b"));
        FORMS.put("private key", Pattern.compile("-----BEGIN [A-Z ]*PRIVATE KEY-----"));
        FORMS.put("GitHub token", Pattern.compile("\\\\bghp_[A-Za-z0-9]{36}\\\\b"));
    }
    static final Pattern ASSIGNED = Pattern.compile("(?i)(password|secret|token|api[-_]?key)\\\\s*[:=]\\\\s*[\\"']?([^\\\\s\\"']+)");

    static double entropy(String s) {                                // bits per character
        Map<Integer, Integer> count = new HashMap<>();
        s.chars().forEach(c -> count.merge(c, 1, Integer::sum));
        return count.values().stream().mapToDouble(n -> (double) n / s.length()).map(p -> -p * Math.log(p) / Math.log(2)).sum();
    }

    static String check(String line) {
        for (var f : FORMS.entrySet()) if (f.getValue().matcher(line).find()) return f.getKey();
        Matcher m = ASSIGNED.matcher(line);
        if (m.find()) {
            String value = m.group(2);
            if (value.startsWith("\${")) return null;                 // a reference, exactly as it should be
            if (value.length() >= 12 && entropy(value) > 3.3) return "random-looking " + m.group(1).toLowerCase();
        }
        return null;
    }

    public static void main(String[] args) {
        for (String line : List.of(
                "password: \${DB_PASSWORD}",
                "password: changeme",
                "password: x9Kq-27vPzL0tRw",
                "aws.key=" + "AKIA" + "IOSFODNN7EXAMPLE",             // the example key from the AWS documentation
                "String token = readToken();",
                "-----BEGIN " + "PRIVATE KEY-----"))
            System.out.printf("%-34s %s%n", line, Objects.requireNonNullElse(check(line), "ok"));
        System.out.printf(Locale.ROOT, "entropy: aaaaaaaa %.1f, changeme %.1f, x9Kq-27vPzL0tRw %.1f%n", Math.abs(entropy("aaaaaaaa")), entropy("changeme"), entropy("x9Kq-27vPzL0tRw"));
    }
}`, out: `password: \${DB_PASSWORD}           ok
password: changeme                 ok
password: x9Kq-27vPzL0tRw          random-looking password
aws.key=AKIAIOSFODNN7EXAMPLE       AWS access key
String token = readToken();        random-looking token
-----BEGIN PRIVATE KEY-----        private key
entropy: aaaaaaaa 0.0, changeme 2.8, x9Kq-27vPzL0tRw 3.9`, note: 'Two weaknesses: “changeme” is missed, and the harmless readToken() is reported. A scanner does not replace thinking.' },
    { title: 'SHELL', name: 'first-five-minutes.sh', src: `cat > .gitignore <<'EOF'
target/
build/
!src/**/build/
.gradle/
*.class
*.log
*.hprof
hs_err_pid*.log
.env
!.env.example
*.jar
!gradle/wrapper/gradle-wrapper.jar
!.mvn/wrapper/maven-wrapper.jar
.idea/
*.iml
EOF

cat > .gitattributes <<'EOF'
* text=auto
*.sh   text eol=lf
mvnw   text eol=lf
*.bat  text eol=crlf
*.cmd  text eol=crlf
*.jar  binary
EOF

git update-index --chmod=+x mvnw            # executable, also when committed on Windows
git check-ignore -v shop/target/x.txt       # .gitignore:1:target/   shop/target/x.txt
git ls-files --eol w.sh                     # i/lf  w/crlf  attr/text eol=lf   w.sh
git rm -r --cached target && git commit -m "build: stop tracking target"
git add --renormalize . && git commit -m "chore: normalise line endings"
git config core.hooksPath .githooks

# the ten largest objects of the history
git rev-list --objects --all | git cat-file --batch-check='%(objecttype) %(objectsize) %(rest)' | grep ^blob | sort -k2 -n -r | head` },
  ],
  quiz: [
    ['target/ is in .gitignore but still appears in git status. Why?', ['A cache problem', 'It is already tracked; ignore only concerns untracked files', 'The slash is wrong', '.gitignore needs a commit first'], 1, 'git rm -r --cached target.'],
    ['Which line ensures that scripts have LF on every system?', ['core.autocrlf=true', '*.sh binary', '*.sh text eol=lf in .gitattributes', '*.sh in .gitignore'], 2, 'It lies in the project and applies to all.'],
    ['Where do JARs of third parties belong?', ['In a repository manager', 'In lib/ within Git', 'In Git LFS', 'In the wiki'], 0, 'The build fetches them by coordinates.'],
  ],
  cheat: ['Ignore: no slash = everywhere; end slash = folders; start/middle slash = anchored; ! exception; last wins.', 'Nothing can be re-included inside an ignored folder (out/* instead).', 'git check-ignore -v · git rm -r --cached.', 'Secrets: ${ENV}, .env ignored, scanner in the hook + CI + server.', '.gitattributes: * text=auto, *.sh eol=lf, *.jar binary.', 'git mv for case; --chmod=+x for mvnw.', 'Hooks quick and voluntary, pipeline binding.', '.editorconfig + formatter + .git-blame-ignore-revs.'],
}),
'linux-for-java': lesson({
  min: 25,
  learn: ['Start a JAR on a Linux server so that it survives', 'Set up a service with systemd', 'Find processes, ports and full disks', 'Stop a JVM properly and interpret exit codes', 'Search logs with a handful of commands', 'Get information from a running JVM with jcmd'],
  met: ['Question', 'Command', 'Trap'],
  boxes: [['shell', 'Shell', 'code', 'ssh, bash'], ['proc', 'JVM process', 'chip', 'PID, memory, signals'], ['sys', 'systemd', 'gear', 'start, restart, limits'], ['logs', 'Logs', 'doc', 'journald, files']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'ON THE SERVER', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'It runs there', h: 'Your code runs on Linux, even if you develop on Windows',
      p: ['Practically every Java server runs on Linux: in a virtual machine, a container, a Kubernetes pod. If something is wrong at night, there is no IDE there, only a black window. Fifteen commands are enough to answer most questions: is it running? Why did it stop? What does the log say? Who occupies the port? Is the disk full?',
          'This lesson looks at Linux from the point of view of a Java developer. The basics of the shell, files and permissions are explained thoroughly in the Docker & Linux course. On Windows you can practise with **WSL** or with `docker run -it eclipse-temurin:25 bash`.'],
      c: ['key', 'Is it running, why not, what does the log say: 15 commands.'], on: ['shell', 'proc', 'logs'], note: 'ssh deploy@shop-1', m: ['why Linux?', 'servers run on it', 'only the IDE'], hub: [['docker', 'shell-basics']] },
    { tag: 'CONCEPT', n: 'Starting', h: 'java -jar, and what goes where',
      p: ['`java -Xmx512m -Dspring.profiles.active=prod -jar shop.jar --server.port=8081`. The order matters: options for the **JVM** (`-X…`, `-XX…`, `-D…`) stand **before** `-jar`, arguments for your **program** after the JAR. A `-Xmx` at the end is ignored, or rather handed over to `main` as text. This is one of the most frequent errors.',
          'If you start it like that in an SSH session, the program ends with the session: the shell sends **SIGHUP** when the connection closes. `nohup … &` helps for an experiment. For real operation it is not right: nobody restarts it after a crash or a reboot. That is what systemd is for.'],
      c: ['warn', 'JVM options before -jar, program arguments after it.'], on: ['shell', 'proc'], o: { mem: { l: 'WHO GETS WHAT?', c: ['-Xmx512m → JVM', '-Dx=y → System.getProperty', '--server.port → main(args)'], hl: [2] } }, note: 'java [JVM] -jar shop.jar [program]', m: ['order?', 'JVM first', '-Xmx after the JAR'] },
    { tag: 'CONCEPT', n: 'Environment', h: 'Environment variables: who sees them?',
      p: ['`export DB_URL=…` applies to this shell and everything started from it, not to other sessions or services. `DB_URL=… java -jar shop.jar` applies to this one command. In Java: `System.getenv("DB_URL")`; Spring maps `SPRING_DATASOURCE_URL` to `spring.datasource.url`.',
          'Two special ones: **`JAVA_HOME`** shows build tools the way, **`JAVA_TOOL_OPTIONS`** is read by every JVM: practical in containers, and a riddle when somebody forgot it (“Picked up JAVA_TOOL_OPTIONS: …” in the log gives the hint). Which variables a **running** process really has is shown by `/proc/<pid>/environ`. That also means: root and the same user can read secrets there.'],
      c: ['tip', "tr '\\0' '\\n' < /proc/<pid>/environ shows what the process really sees."], on: ['shell', 'proc'], o: { mem: { l: 'ENVIRONMENT', c: ['DB_URL=jdbc:…', 'SPRING_PROFILES_ACTIVE=prod', 'JAVA_TOOL_OPTIONS=…'], hl: [2] } }, note: 'export: this shell and its children', m: ['variable missing?', 'other session', 'JAVA_TOOL_OPTIONS forgotten'] },
    { tag: 'CONCEPT', n: 'systemd', h: 'systemd: the service that looks after your service',
      p: ['A file in `/etc/systemd/system/shop.service` describes user, command, environment, and when to restart. `systemctl enable --now shop` starts it and makes it come back after a reboot. `systemctl status shop` shows state, PID, memory and the last log lines.',
          'Important for Java: a user of its own instead of root; `Restart=on-failure`; **`SuccessExitStatus=143`**, as a JVM stopped properly by SIGTERM ends with 143, and systemd would otherwise report “failed”; `TimeoutStopSec` longer than Spring’s graceful shutdown; secrets through `EnvironmentFile` with restricted rights. After each change to the file: `systemctl daemon-reload`.'],
      c: ['key', 'Own user, Restart=on-failure, SuccessExitStatus=143.'], on: ['sys', 'proc'], o: { mem: { l: 'systemctl status', c: ['Active: active (running)', 'Main PID: 4711 (java)', 'Memory: 612M'], hl: [0] } }, note: 'systemctl daemon-reload && systemctl restart shop', m: ['how to run it?', 'systemd', 'nohup in production'], hub: [['docker', 'systemd']] },
    { tag: 'CONCEPT', n: 'Processes', h: 'Is it running? ps, jps, top',
      p: ['`ps aux | grep java` finds it with the full command line, thus with all options. `jps -l` from the JDK lists only JVMs, but only those of your own user. `top` shows load and memory live; `P` sorts by CPU, `M` by memory, `1` shows single cores.',
          'How to read memory: **RES** is what the process really occupies in RAM; VIRT is reserved address space and with Java always huge, no cause for alarm. RES is larger than `-Xmx`, because metaspace, threads and direct buffers are added. And the **load average**: number of processes that are running or waiting; with 4 cores, 4 means fully used, 12 means queues.'],
      c: ['tip', 'top -H -p <pid> shows single threads; the thread number in hex is the nid in the thread dump.'], on: ['proc', 'shell'], o: { mem: { l: 'top', c: ['PID 4711', 'VIRT 7.9g', 'RES 812m', '%CPU 187'], hl: [2] } }, note: 'load average: 12.3 with 4 cores = 3 times too much', m: ['which value?', 'RES, not VIRT', 'RES = heap'], hub: [['docker', 'processes']] },
    { tag: 'CONCEPT', n: 'Stopping', h: 'kill does not mean kill: signals and exit codes',
      p: ['`kill 4711` sends **SIGTERM** (15): “please stop”. The JVM runs its shutdown hooks, Spring finishes current requests and closes the pool. `kill -9` sends **SIGKILL**: the kernel removes the process at once, no hook, no `finally`, half-written files. So always 15 first, wait, and 9 only if nothing helps.',
          'The exit code tells the end: above 128 it is 128 + signal number. **143** = SIGTERM, all right. **137** = SIGKILL, often not by a person but by the **OOM killer** of the kernel or the memory limit of the container. **1** = an exception in main or `System.exit(1)`. `kill -3` (SIGQUIT), by the way, does not kill a JVM: it prints a thread dump.'],
      table: [['Code', 'Meaning', 'Look at'], ['0', 'ended normally', 'should it have ended?'], ['1', 'exception at the start', 'log, first “Caused by”'], ['137', '128 + 9: SIGKILL', 'dmesg, container limit'], ['143', '128 + 15: SIGTERM', 'all right (deployment)'], ['134', '128 + 6: SIGABRT', 'hs_err_pid file: JVM crash']],
      c: ['key', '143 = asked politely. 137 = killed, mostly because of memory.'], on: ['proc', 'sys'], bad: ['shell'], note: 'kill <pid> → wait → kill -9 only as a last resort', m: ['how did it end?', 'code − 128 = signal', 'kill -9 first'] },
    { tag: 'CONCEPT', n: 'Logs', h: 'Reading logs: less, tail, grep, journalctl',
      p: ['`journalctl -u shop -f` follows the log of the service; `--since "10 min ago"` restricts the time; `-p err` the level. For files: `tail -f`, and `less +F` for scrolling at will. Never open a file of 8 GB with an editor: it loads all of it.',
          '`grep -n "ERROR" app.log` finds lines, `-C 5` shows five lines around them, `-A 30` the following 30 (a stack trace!), `-v` excludes, `-c` counts, `zgrep` also searches rotated `.gz` files. In a stack trace first look for the **last** “Caused by”: that is where the root is. Everything above it is usually wrapping.'],
      c: ['tip', 'grep -A 30 OrderException app.log | less'], on: ['logs', 'shell'], o: { mem: { l: 'STACK TRACE', c: ['ServletException', 'Caused by: ServiceException', 'Caused by: SQLException: connection refused'], hl: [2] } }, note: 'journalctl -u shop --since "10 min ago" -p err', m: ['what to read?', 'last Caused by', 'opening 8 GB in vi'], hub: [['docker', 'logs']] },
    { tag: 'CONCEPT', n: 'Pipes', h: 'Small programs, connected: which error is most frequent?',
      p: ['`grep ERROR app.log | cut -d" " -f4 | sort | uniq -c | sort -rn | head`: filter, take the 4th column, sort, count the same ones, sort by number, first ten. That is a stream like in Java, only in text. The first code tab shows both side by side.',
          '`uniq` only counts **neighbouring** lines, so there must be a `sort` before it. `awk \'{s+=$7} END {print s/NR}\'` calculates an average, `awk \'$7>1000\'` filters by numbers. For JSON logs `jq` is better: `jq -r \'select(.level=="ERROR") | .message\'`. Ten minutes of practice with it save hours at the first incident.'],
      c: ['key', 'grep | cut | sort | uniq -c | sort -rn | head'], on: ['logs', 'shell'], o: { mem: { l: 'uniq -c', c: ['  3 Timeout', '  1 NotFound'], hl: [0] } }, note: 'uniq without sort counts wrongly', m: ['most frequent error?', 'sort | uniq -c | sort -rn', 'uniq without sort'] },
    { tag: 'PROBLEM', n: 'Port in use', h: '“Address already in use”: who has the port?',
      p: ['`ss -ltnp` lists listening ports with the process (`-l` listening, `-t` TCP, `-n` numbers, `-p` process; you see foreign processes only with `sudo`). Usually it is the old instance that has not ended yet. End it properly and wait until it is gone, instead of choosing another port.',
          'Watch the **address** in the same output: `127.0.0.1:8080` accepts connections only from the same machine, `0.0.0.0:8080` or `*:8080` from everywhere. “It works on the server with curl but not from outside” is then either this address or a firewall. Ports below 1024 need rights; so let the application use 8080, with nginx or a load balancer in front.'],
      c: ['tip', 'ss -ltnp | grep 8080 – and look at the address in front of the port.'], on: ['proc', 'shell'], o: { mem: { l: 'ss -ltnp', c: ['127.0.0.1:8080 java,pid=4711', '0.0.0.0:22 sshd'], hl: [0] } }, note: 'curl -i localhost:8080/actuator/health', m: ['port taken?', 'ss -ltnp', 'only 127.0.0.1'], hub: [['docker', 'net-tools']] },
    { tag: 'PROBLEM', n: 'Disk full', h: '“No space left on device”, although df shows space',
      p: ['`df -h` shows the file systems, `du -xsh /* 2>/dev/null | sort -h` the large folders. The usual suspects for Java: logs without rotation, heap dumps (each as large as the heap), old releases, Docker images.',
          'Three riddles. **Deleted but still open**: you delete an 8 GB log, and `df` shows no gain, because the process still has it open; `lsof +L1` finds it, and restarting frees it (better: empty it with `truncate -s 0 app.log`). **Inodes used up**: millions of tiny files, visible with `df -i`. **Too many open files** is something else: the limit of file descriptors per process, `LimitNOFILE` in systemd, and usually a leak of connections in the program.'],
      c: ['warn', 'Never rm a log a process is writing to: truncate it.'], bad: ['logs'], on: ['shell', 'proc'], o: { mem: { l: 'DISK', c: ['df -h: 100 %', 'app.log (deleted) 8 GB', 'df -i: inodes'], hl: [1] } }, note: 'df -h · df -i · du -xsh · lsof +L1', m: ['where is the space?', 'df, du, lsof', 'rm on an open log'] },
    { tag: 'CONCEPT', n: 'jcmd', h: 'jcmd: asking the running JVM',
      p: ['`jcmd` without arguments lists the JVMs, `jcmd 4711 help` what can be asked. The four most important: `Thread.print` (what is everyone doing?), `GC.heap_info` (how full?), `GC.class_histogram` (what lies in there?), `VM.flags` or `VM.command_line` (with what was it started?). Then `GC.heap_dump /tmp/x.hprof` and `JFR.start duration=60s filename=/tmp/x.jfr`.',
          'Three obstacles: it must run as the **same user** as the process: `sudo -u shop jcmd …`. The JDK must be there; a mere JRE image has no `jcmd`. And a heap dump **stops** the application for seconds and needs as much disk space as the heap; take the instance out of the load balancer first. Take three thread dumps, ten seconds apart: only what stands in the same place in all of them hangs.'],
      c: ['tip', 'sudo -u shop jcmd <pid> Thread.print > td1.txt – three times.'], on: ['proc', 'shell'], v: 'JDK 7+', o: { mem: { l: 'jcmd 4711', c: ['Thread.print', 'GC.heap_info', 'GC.class_histogram', 'JFR.start'], hl: [0] } }, note: 'Unable to open socket file → wrong user', m: ['what is it doing?', 'Thread.print × 3', 'dump under full load'] },
    { tag: 'CONCEPT', n: 'Rights', h: 'Users and rights: not as root',
      p: ['A web application running as root hands the whole machine to anyone who finds a hole. So: `useradd --system --no-create-home shop`, let the JAR belong to root and be only readable for `shop`; write permission only for the log and data folder. Then an attacker cannot replace the program.',
          'Reading rights: `-rw-r-----` means the owner may read and write, the group read, others nothing; as a number `640`. Files with secrets: `chmod 600`. “Permission denied” when starting is usually a missing `x` or a **folder** on the way without `x`: `namei -l /opt/shop/shop.jar` shows each level. `chmod 777` is never the solution, only the end of the search.'],
      c: ['warn', 'Own system user. Secrets 600. chmod 777 never.'], bad: ['shell'], on: ['sys', 'proc'], o: { mem: { l: 'ls -l', c: ['-rw-r--r-- root shop.jar', '-rw------- shop shop.env'], hl: [1] } }, note: 'namei -l /opt/shop/shop.jar', m: ['which user?', 'an own one', 'root + 777'], hub: [['docker', 'permissions']] },
    { tag: 'CASE', n: 'Incident', h: 'Case: “the shop is not answering” – the first five minutes',
      p: ['**1.** `curl -i localhost:8080/actuator/health` on the server: is it the application or the way there? **2.** `systemctl status shop`: running? since when? A start time of two minutes ago betrays a restart. **3.** `journalctl -u shop --since "15 min ago" -p warning`: what came first? **4.** `top`, `free -h`, `df -h`: CPU, memory, disk. **5.** Not dead, but silent: three thread dumps.',
          'In this case: running for 40 days, CPU 2 %, disk fine. The thread dumps show 200 threads waiting for a connection from the pool, and ten waiting for an answer from the database. `ss -tn dst :5432` shows ten connections; on the database a forgotten transaction holds a lock. The application was a victim, not the culprit. **Save first** (dumps, logs), then restart: a restart erases the evidence.'],
      c: ['key', 'Health → status → log → resources → thread dump. Save, then restart.'], on: ['shell', 'proc', 'sys', 'logs'], o: { mem: { l: '5 MINUTES', c: ['curl', 'systemctl', 'journalctl', 'top/free/df', 'jcmd × 3'], hl: [4] } }, note: 'evidence first, restart second', m: ['where to begin?', '5 questions in order', 'restart at once'] },
    { tag: 'RECAP', n: 'Summary', h: 'Fifteen commands on one page',
      p: ['Copy the table. Better: open a container now and type each command once. What the fingers know is available at three in the morning too.',
          'In interviews the question likes to come in this form: “The service is slow. You are on the server. What do you do?” Go through it from the outside to the inside, name the command and what you expect to see. That shows experience, even if you do not know the solution.'],
      table: [['Question', 'Command'], ['running?', 'systemctl status shop · ps aux'], ['what does the log say?', 'journalctl -u shop -f · grep -A 30'], ['who has the port?', 'ss -ltnp'], ['CPU, memory?', 'top · free -h'], ['disk?', 'df -h · df -i · du -xsh · lsof +L1'], ['what is the JVM doing?', 'jcmd <pid> Thread.print'], ['environment?', '/proc/<pid>/environ'], ['how did it end?', 'exit code: 143, 137, 1'], ['stop', 'systemctl stop (SIGTERM)']],
      c: ['key', 'From the outside to the inside, and evidence before the restart.'], on: ['shell', 'proc', 'sys', 'logs'], note: 'practise in a container today', m: ['short form?', 'health, status, log, resources, threads', 'chmod 777, kill -9'] },
  ],
  code: { title: 'JAVA', name: 'LogPipeline.java', src: `import java.util.*;
import java.util.function.Function;
import java.util.stream.*;

/** grep, cut, sort, uniq -c, awk: the same as Java streams. */
public class LogPipeline {
    static final String LOG = """
        10:00:01 INFO  OrderService created 120
        10:00:02 ERROR PaymentClient Timeout 3000
        10:00:02 INFO  OrderService created 95
        10:00:04 ERROR PaymentClient Timeout 3001
        10:00:05 ERROR OrderService NotFound 12
        10:00:09 WARN  Pool slow 800
        10:00:11 ERROR PaymentClient Timeout 3000""";

    static String field(String line, int n) { return line.trim().split("\\\\s+")[n - 1]; }        // awk '{print $n}'

    /** uniq -c: counts only neighbours, just like the real one. */
    static List<String> uniqCount(List<String> lines) {
        List<String> out = new ArrayList<>();
        for (int i = 0, from = 0; i < lines.size(); i++)
            if (i + 1 == lines.size() || !lines.get(i + 1).equals(lines.get(i))) { out.add((i + 1 - from) + " " + lines.get(i)); from = i + 1; }
        return out;
    }

    public static void main(String[] args) {
        List<String> names = LOG.lines().filter(l -> l.contains("ERROR")).map(l -> field(l, 4)).toList();
        System.out.println("grep ERROR | awk '{print $4}'     " + names);
        System.out.println("… | uniq -c        (sort missing) " + uniqCount(List.of("Timeout", "NotFound", "Timeout")));
        System.out.println("… | sort | uniq -c                " + uniqCount(names.stream().sorted().toList()));

        Map<String, Long> count = names.stream().collect(Collectors.groupingBy(Function.identity(), TreeMap::new, Collectors.counting()));
        System.out.println("… | sort -rn | head -1            " + Collections.max(count.entrySet(), Map.Entry.comparingByValue()));

        IntSummaryStatistics ms = LOG.lines().mapToInt(l -> Integer.parseInt(field(l, 5))).summaryStatistics();
        System.out.printf(Locale.ROOT, "awk '{s+=$5} END {print s/NR}'    %.1f%n", ms.getAverage());
        System.out.println("awk '$5>1000' | wc -l             " + LOG.lines().filter(l -> Integer.parseInt(field(l, 5)) > 1000).count());

        for (int code : new int[] {0, 1, 134, 137, 143}) System.out.println("exit " + code + ": " + explain(code));
    }

    static String explain(int code) {
        if (code == 0) return "ended normally";
        if (code <= 128) return "the program gave up itself: see the log";
        return "signal " + (code - 128) + switch (code - 128) {
            case 6 -> " SIGABRT: JVM crash, look for hs_err_pid*.log";
            case 9 -> " SIGKILL: out of memory or kill -9";
            case 15 -> " SIGTERM: asked to stop, all right";
            default -> "";
        };
    }
}`, out: `grep ERROR | awk '{print $4}'     [Timeout, Timeout, NotFound, Timeout]
… | uniq -c        (sort missing) [1 Timeout, 1 NotFound, 1 Timeout]
… | sort | uniq -c                [1 NotFound, 3 Timeout]
… | sort -rn | head -1            Timeout=3
awk '{s+=$5} END {print s/NR}'    1432.6
awk '$5>1000' | wc -l             3
exit 0: ended normally
exit 1: the program gave up itself: see the log
exit 134: signal 6 SIGABRT: JVM crash, look for hs_err_pid*.log
exit 137: signal 9 SIGKILL: out of memory or kill -9
exit 143: signal 15 SIGTERM: asked to stop, all right` },
  codes: [
    { title: 'JAVA', name: 'WhoAmI.java', local: 'starts another process', src: `import java.io.*;
import java.util.*;
import java.util.concurrent.TimeUnit;

public class WhoAmI {
    public static void main(String[] args) throws Exception {
        if (args.length > 0) { child(args); return; }

        ProcessHandle me = ProcessHandle.current();
        System.out.println("own PID known: " + (me.pid() > 0) + ", command known: " + me.info().command().isPresent());

        // java [JVM options] class [program arguments]
        String java = System.getProperty("java.home") + File.separator + "bin" + File.separator + "java";
        ProcessBuilder b = new ProcessBuilder(java, "-Xmx64m", "-Dmode=test", "-cp", System.getProperty("java.class.path"),
            "WhoAmI", "exit", "-Xmx999m");                          // the second -Xmx stands too late
        b.environment().put("DB_URL", "jdbc:postgresql://db/shop"); // only for this child
        Process p = b.redirectErrorStream(true).start();
        p.getInputStream().transferTo(System.out);
        System.out.println("exit code " + p.waitFor() + ", in my own environment: DB_URL=" + System.getenv("DB_URL"));

        b.command().set(b.command().indexOf("exit"), "sleep");
        Process sleeper = b.start();
        new BufferedReader(new InputStreamReader(sleeper.getInputStream())).readLine();
        sleeper.destroyForcibly();                                  // Linux: SIGKILL → 137, hook does not run
        System.out.println("ended: " + sleeper.waitFor(5, TimeUnit.SECONDS) + ", code is 0: " + (sleeper.exitValue() == 0));
    }

    static void child(String[] args) throws InterruptedException {
        Runtime.getRuntime().addShutdownHook(new Thread(() -> System.out.println("  hook: closing the pool")));
        System.out.println("  args " + Arrays.toString(args) + ", mode=" + System.getProperty("mode") + ", DB_URL=" + System.getenv("DB_URL")
            + ", heap below 100 MB: " + (Runtime.getRuntime().maxMemory() < 100_000_000));
        if (args[0].equals("sleep")) Thread.sleep(60_000);
        System.exit(3);
    }
}`, out: `own PID known: true, command known: true
  args [exit, -Xmx999m], mode=test, DB_URL=jdbc:postgresql://db/shop, heap below 100 MB: true
  hook: closing the pool
exit code 3, in my own environment: DB_URL=null
ended: true, code is 0: false` },
    { title: 'SHELL', name: 'shop.service', src: `# /etc/systemd/system/shop.service
[Unit]
Description=Shop
After=network-online.target
Wants=network-online.target

[Service]
User=shop
WorkingDirectory=/opt/shop
EnvironmentFile=/etc/shop/shop.env            # chmod 600: DB_PASSWORD=…
ExecStart=/usr/bin/java -XX:MaxRAMPercentage=70 -XX:+ExitOnOutOfMemoryError \\
    -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/var/lib/shop -jar /opt/shop/shop.jar
SuccessExitStatus=143
Restart=on-failure
RestartSec=5
TimeoutStopSec=40
LimitNOFILE=65536
MemoryMax=1G
NoNewPrivileges=true
ProtectSystem=strict
ReadWritePaths=/var/lib/shop

[Install]
WantedBy=multi-user.target` },
    { title: 'SHELL', name: 'on-the-server.sh', src: `sudo useradd --system --no-create-home --shell /usr/sbin/nologin shop
sudo systemctl daemon-reload && sudo systemctl enable --now shop

curl -i localhost:8080/actuator/health            # the application, without network in between
systemctl status shop                             # state, PID, since when
journalctl -u shop --since "15 min ago" -p warning
top -b -n 1 | head -15 ; free -h ; df -h ; df -i  # CPU, memory, disk, inodes
ss -ltnp | grep 8080                              # who is listening, on which address?

PID=$(systemctl show -p MainPID --value shop)
for i in 1 2 3; do sudo -u shop jcmd $PID Thread.print > td$i.txt; sleep 10; done
sudo -u shop jcmd $PID GC.heap_info
sudo -u shop jcmd $PID GC.class_histogram | head -20
sudo tr '\\0' '\\n' < /proc/$PID/environ | grep -v PASSWORD
top -H -p $PID                                    # hottest thread, e.g. 4733
printf '%x\\n' 4733                                # 127d → look for nid=0x127d (older JDKs) or [4733] in td1.txt

grep ERROR app.log | awk '{print $4}' | sort | uniq -c | sort -rn | head
zgrep -h "order=4711" app.log*                    # also in rotated files
sudo lsof +L1                                     # deleted, but still open
sudo truncate -s 0 /var/log/shop/app.log
dmesg -T | grep -i "killed process"               # was it the OOM killer?` },
  ],
  quiz: [
    ['A process ended with exit code 137. What does it mean?', ['Normal end', 'Exception in main', 'SIGKILL (128 + 9), often lack of memory', 'SIGTERM'], 2, 'Look at dmesg or the container’s limit.'],
    ['Where does -Xmx512m belong?', ['Before -jar', 'After the JAR', 'It does not matter', 'In the manifest'], 0, 'After the JAR it is an argument of your program.'],
    ['Why does uniq -c need a sort before it?', ['For speed', 'It counts only neighbouring equal lines', 'It needs numbers', 'It does not'], 1, 'Otherwise the same value appears several times.'],
  ],
  cheat: ['java [JVM] -jar app.jar [args]; env vars apply to the shell and its children.', 'systemd: own user, Restart=on-failure, SuccessExitStatus=143, daemon-reload.', 'kill = SIGTERM, hooks run; kill -9 = none. 143 fine, 137 memory, 1 exception.', 'journalctl -u x -f --since; grep -A 30; last “Caused by”.', 'grep | awk | sort | uniq -c | sort -rn | head.', 'ss -ltnp: port and address; df -h, df -i, du, lsof +L1; truncate instead of rm.', 'jcmd <pid> Thread.print / GC.heap_info / GC.class_histogram, as the same user.', 'Incident: health → status → log → resources → 3 dumps → restart.'],
}),
};
