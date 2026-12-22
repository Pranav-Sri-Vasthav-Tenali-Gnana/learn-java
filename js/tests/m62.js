export default {
'lld-tic-tac-toe': [
  ['m', 'Which class should own the information whose turn it is?', ['Board', 'Player', 'WinRule', 'Game'], 3, 'The turn is part of the course of the game; the board only stores marks.'],
  ['m', 'Why is `enum Status { RUNNING, X_WINS, O_WINS, DRAW }` better than two booleans `won` and `draw`?', ['Enums use less memory', 'Booleans cannot be tested', 'Enums are thread-safe', 'The combination won and draw cannot be expressed'], 3, 'Impossible states disappear, and the winner is included.'],
  ['m', 'How many axes does the check from the last move examine?', ['Two', 'Eight', 'n', 'Four'], 3, 'Row, column and two diagonals, each in both directions.'],
  ['m', 'What is the cost of the line rule per move for k in a row?', ['O(k)', 'O(1) always', 'O(n²)', 'O(n³)'], 0, 'At most k − 1 cells in each of eight directions are worth counting, whatever the board size.'],
  ['m', 'How much extra memory do the O(1) counters need on an n × n board?', ['2n + 2 integers', 'n² integers', '4 integers', '8n integers'], 0, 'One per row, one per column and two diagonals.'],
  ['m', 'Which exception fits a move to a cell that is already taken?', ['NullPointerException', 'ArrayIndexOutOfBoundsException', 'UnsupportedOperationException', 'IllegalStateException'], 3, 'The argument is valid in itself, but not in the present state of the game.'],
  ['m', 'Where does the check “is the cell on the board?” have to be?', ['After placing the mark', 'Only in the user interface', 'Before any state changes', 'In the win rule'], 2, 'If a guard fails after a change, half a move remains.'],
  ['m', 'What must `undo()` do after a winning move besides clearing the cell?', ['Create a new board', 'Set the status back to RUNNING', 'Clear the entire history', 'Swap the players'], 1, 'Otherwise the game stays finished although no line exists any more.'],
  ['m', 'What is the most useful `Player` implementation for automated tests?', ['ConsolePlayer', 'RandomBot without a seed', 'ScriptedPlayer with prepared cells', 'NetworkPlayer'], 2, 'It makes whole games repeatable and fast.'],
  ['m', 'What is the result of tic-tac-toe on 3 × 3 when both sides play perfectly?', ['X wins', 'O wins', 'Draw', 'It depends on the first cell'], 2, 'Minimax gives the empty board the value 0.'],
  ['m', 'Why does the bot use the same `play()` method as a human?', ['It is faster', 'Java demands it', 'So that it can undo moves', 'All guards apply to it too'], 3, 'A faulty bot is noticed instead of silently breaking the game.'],
  ['m', 'Which design pattern is `WinRule`?', ['Strategy', 'Singleton', 'Decorator', 'Builder'], 0, 'An interchangeable algorithm behind an interface.'],
  ['m', 'What is needed to turn the design into five in a row on 15 × 15?', ['A new Game class', 'Other constructor arguments', 'A new Board with 225 fields', 'A copy of LineRule with other constants'], 1, 'Size and k are parameters: new Game(15, new LineRule(5)).'],
  ['m', 'How would you save a running game with the least data?', ['Serialise all objects', 'A picture of the board per move', 'Size, k and the list of moves', 'Only the status'], 2, 'Replaying the moves rebuilds board, turn, status and history.'],
  ['m', 'What does the negative sign in `-value(b, -me)` mean?', ['An error code', 'A win for the opponent is a loss for me', 'The search runs backwards', 'It avoids overflow'], 1, 'In a zero-sum game the values of the two players are opposites.'],
  ['m', 'Why does a cache help minimax for tic-tac-toe so much?', ['Different orders of moves lead to the same position', 'Recursion is forbidden otherwise', 'The board is immutable', 'Wins are found first'], 0, 'There are up to 9! orders, but only 5 478 different positions.'],
  ['m', 'Two requests for the same online game arrive at the same time. What is the simplest protection?', ['A lock per game', 'A lock for all games', 'volatile on the board', 'A new board per move'], 0, 'Check and placement become one atomic step; other games are not affected.'],
  ['m', 'What does a client send with its move so that a repeated request does no harm?', ['Its IP address', 'The whole board', 'A random colour', 'The expected move number'], 3, 'If the number is already past, the server recognises the repetition or an outdated view.'],
  ['m', 'Which change is needed for Connect Four?', ['A new win rule', 'A new board type with a graph', 'A rule that turns a column into the lowest free cell', 'A new Status enum'], 2, 'LineRule(4) stays; only the choice of the cell differs.'],
  ['m', 'What is the danger if a bot gets the real mutable `Board`?', ['It is slower', 'It may try out moves and leave traces in the game', 'It cannot see the marks', 'The garbage collector removes the board'], 1, 'A read-only view or a copy prevents this.'],
  ['o', `enum Mark { X, O; Mark other() { return this == X ? O : X; } }
public class Main {
    public static void main(String[] a) {
        Mark t = Mark.X;
        for (int i = 0; i < 5; i++) t = t.other();
        System.out.println(t + " " + t.other() + " " + t.ordinal());
    }
}`, ['X O 0', 'O X 1', 'O X 0', 'X X 1'], 1, 'Five changes lead from X to O; ordinal of O is 1.'],
  ['o', `char[][] b = new char[2][2];
b[0][0] = 'X';
System.out.println((int) b[1][1] + " " + (b[0][1] == b[1][0]) + " " + (b[0][0] == b[1][1]));`, ['0 true false', '32 true false', '0 false false', '48 true true'], 0, 'Empty chars are \\u0000: comparing cells alone finds “lines” of empty cells.'],
  ['o', `int n = 3;
int[] rows = new int[n];
int[] moves = {0, 4, 1, 5, 2};
int d = 1;
for (int m : moves) {
    rows[m / n] += d;
    if (Math.abs(rows[m / n]) == n) System.out.print("win " + d + " ");
    d = -d;
}
System.out.println(Arrays.toString(rows));`, ['[3, -2, 0]', 'win -1 [3, -2, 0]', 'win 1 [3, -2, 0]', 'win 1 [3, 2, 0]'], 2, 'X fills 0, 1, 2 of row 0; O has two marks in row 1.'],
  ['o', `Deque<String> h = new ArrayDeque<>();
h.push("a1"); h.push("b2"); h.push("c3");
h.pop();
h.push("d4");
System.out.println(h + " " + h.peek());`, ['[a1, b2, d4] d4', '[d4, b2, a1] a1', '[a1, b2, d4] a1', '[d4, b2, a1] d4'], 3, 'push and pop work at the head, and the head is printed first.'],
  ['o', `int size = 4;
StringBuilder sb = new StringBuilder();
for (int c = 0; c < size * size; c++) {
    int r = c / size, k = c % size;
    if (r + k == size - 1) sb.append(c).append(' ');
}
System.out.println(sb.toString().trim());`, ['0 5 10 15', '3 6 9 12', '3 7 11 15', '4 8 12 16'], 1, 'The anti-diagonal has row + column = n − 1.'],
  ['o', `record Move(int row, int col) {}
public class Main {
    public static void main(String[] a) {
        java.util.Set<Move> used = new java.util.HashSet<>();
        System.out.println(used.add(new Move(1, 1)) + " " + used.add(new Move(1, 1)) + " " + used.size());
    }
}`, ['true true 2', 'true false 1', 'true true 1', 'false false 0'], 1, 'Records compare by content, so the second move counts as taken.'],
  ['o', `int[][] cells = {{1, 0}, {0, 2}};
int[][] copy = cells.clone();
copy[0][1] = 9;
copy[1] = new int[] {7, 7};
System.out.println(cells[0][1] + " " + cells[1][0]);`, ['0 0', '9 7', '9 0', '0 7'], 2, 'clone() copies only the outer array; the rows are shared until they are replaced.'],
  ['o', `class Cell { int used = 0;
    void place(boolean taken) { used++; if (taken) throw new IllegalStateException("taken"); } }
public class Main {
    public static void main(String[] a) {
        Cell c = new Cell();
        try { c.place(true); } catch (IllegalStateException e) { System.out.print(e.getMessage() + " "); }
        System.out.println(c.used);
    }
}`, ['taken 1', 'taken 0', '0', '1'], 0, 'The change came before the guard: the failed move has left a trace.'],
  ['o', `int[][] axes = {{0, 1}, {1, 0}, {1, 1}, {1, -1}};
String[] g = {"X..", ".X.", "..X"};
for (int[] ax : axes) {
    int n = 0;
    for (int r = 1, c = 1; r >= 0 && r < 3 && c >= 0 && c < 3 && g[r].charAt(c) == 'X'; r += ax[0], c += ax[1]) n++;
    for (int r = 1 - ax[0], c = 1 - ax[1]; r >= 0 && r < 3 && c >= 0 && c < 3 && g[r].charAt(c) == 'X'; r -= ax[0], c -= ax[1]) n++;
    System.out.print(n + " ");
}`, ['1 1 2 1', '3 3 3 3', '1 1 3 1', '0 0 3 0'], 2, 'From the centre only the main diagonal has neighbours: 1 + 1 + 1.'],
  ['o', `static int value(int stones) {
    if (stones == 0) return -1;
    int best = -1;
    for (int t = 1; t <= 2 && t <= stones; t++) best = Math.max(best, -value(stones - t));
    return best;
}
StringBuilder sb = new StringBuilder();
for (int s = 1; s <= 6; s++) sb.append(value(s)).append(' ');
System.out.println(sb.toString().trim());`, ['1 1 1 1 1 1', '1 -1 1 -1 1 -1', '-1 1 1 -1 1 1', '1 1 -1 1 1 -1'], 3, 'Minimax for taking 1 or 2 stones: multiples of three are lost for the player to move.'],
  ['o', `List<String> players = List.of("A", "B", "C");
int turn = 0;
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 5; i++) { sb.append(players.get(turn)); turn = (turn + 1) % players.size(); }
System.out.println(sb + " " + turn);`, ['ABCAB 2', 'ABCAB 5', 'ABCCC 2', 'ABCAB 1'], 0, 'The modulo makes the list of players a ring.'],
  ['o', `enum Status { RUNNING, X_WINS, DRAW }
public class Main {
    static Status after(boolean line, boolean full) {
        if (full) return Status.DRAW;
        if (line) return Status.X_WINS;
        return Status.RUNNING;
    }
    public static void main(String[] a) {
        System.out.println(after(true, false) + " " + after(true, true) + " " + after(false, false));
    }
}`, ['X_WINS X_WINS RUNNING', 'X_WINS DRAW RUNNING', 'DRAW DRAW RUNNING', 'X_WINS DRAW DRAW'], 1, 'The typical mistake: a win with the last free cell is reported as a draw.'],
  ['t', 'How do you begin the round “Design tic-tac-toe”?', 'I ask about what can vary: board size, number in a row, number and kind of players, undo, saved games, several games in parallel. I then fix the scope aloud, for example n × n, k in a row, two players, undo and one simple bot, without network and user interface.\nEach answer becomes a place in the design: size and k are constructor parameters, the kind of player is an interface, undo is a history of moves. I sketch Game, Board, WinRule and Player with their relationships, describe the flow of one move, and only then write code, beginning with Board and Game.play so that something runs after ten minutes.'],
  ['t', 'Explain three ways to detect a win and when you would use each.', 'Scanning the whole board after each move costs O(n²), but is the easiest to write. Counting from the last move along four axes costs O(k) and works for every size and every k, because a new line must contain the last cell. Counters per row, column and diagonal with +1 and −1 give O(1), but only if a whole line is needed, so k = n.\nI use the check from the last move by default. The counters are a second copy of the truth: undo has to update them as well, and a mistake there is hard to find. On 3 × 3 the difference in speed cannot be measured, so I mention the O(1) variant and justify why I do not need it.'],
  ['t', 'Why should Board not know the win rule?', 'The board has one responsibility: storing marks and answering questions about cells. If it also knew the rule, every variant such as five in a row, a different geometry or a misère game (whoever completes the line loses) would change the class that all others depend on.\nWith WinRule as an interface, a variant is a new class, and Board, Game and Player remain unchanged. The tests also become simpler: I can test the rule with a prepared board, and the game with a fake rule that always returns false. It is the open-closed principle with a concrete benefit, not as an end in itself.'],
  ['t', 'What does a correct order of steps in play() look like and why?', 'First come all the checks: is the game running, is the cell on the board, is it empty? Only then the changes: place the mark, record the move, determine the status, pass the turn. If a check fails, an exception is thrown and nothing has changed, so the same player can simply try again.\nWithin the status calculation the win comes before the full board, because the last free cell can complete a line. The kinds of exception differ: IllegalArgumentException for a cell that never exists, IllegalStateException for a taken cell or a finished game. In a server with several threads the whole method additionally runs under a lock per game, since check and change must be one atomic step.'],
  ['t', 'How do you implement undo and redo?', 'Every accepted move goes on a stack. Undo pops the last one, empties its cell, gives the turn back to its mark and sets the status to RUNNING, since the game was certainly running before that move. No copies of the board are needed because the move is completely reversible.\nFor redo I keep a second stack: undo pushes the move there, redo takes it and plays it through the normal play method. A new move clears the redo stack, because its future no longer exists. If there are counters or other derived data, undo must reverse these as well. The same history also serves for saving, replaying and showing the course of the game.'],
  ['t', 'Explain minimax with tic-tac-toe and its limits.', 'Minimax evaluates a position by trying all moves and assuming that the opponent always answers in the best way. A win counts 1, a draw 0, a loss −1, and the value for me is the maximum over the negated values for the opponent. For 3 × 3 the search reaches only 5 478 different positions, so with a cache it takes milliseconds, and the bot never loses.\nFor larger boards the number of positions explodes. Then alpha-beta pruning leaves out branches that cannot change the result, a depth limit ends the search early, and an estimating function evaluates unfinished positions. In the design all of this is hidden behind Player, so the game does not notice which bot is playing.'],
  ['t', 'Which tests do you write for this design?', 'One test per rule: a win in a row, a column and on both diagonals, a draw with a full board, and a win with the ninth move, which reveals the wrong order of checks. Then the refused moves: taken cell, cell outside, move after the end; each time I also check that turn and board have not changed.\nFor undo I take back a winning move and play on. A game on 6 × 6 with five in a row shows that no 3 is hidden in the code, and closing a gap in the middle shows that counting works in both directions. A helper that plays a string such as “00 11 01” makes each test one line. The bot is tested against all possible answers: it must never lose.'],
  ['t', 'How would you extend the design to an online game for many users?', 'The Game object stays as it is and lives on the server, one per game id in a map or in a store. Clients send commands: game id, cell and the expected move number. The server checks that the sender has the turn, carries out the move under a lock per game and informs both players, for example over a WebSocket.\nThe expected move number makes repetitions harmless: if the move has already been made by the same player, the server returns the present state. If the process restarts, the game is rebuilt from the stored list of moves. Time limits per move are a separate service with a clock that declares the game lost; the rule and the board know nothing about it.'],
  ['t', 'How do you support more than two players or other marks?', 'Instead of Mark.other() I keep a list of players in turn order and an index that is advanced with modulo. A cell then stores a reference to the player or its mark, and the win rule still compares equal marks in a line, so it does not change at all.\nThe status needs a different form: instead of X_WINS and O_WINS there is a state WON together with a winner, for example as a sealed interface Result with the records Running, Won(player) and Draw. The O(1) counters with +1 and −1 no longer work with three players; one would need a counter per player and line. This is another argument for the simple line rule.'],
  ['t', 'Which mistakes do you see most often in this interview question?', 'The first is one class with input, output, board and rules, so that nothing can be tested without a keyboard. The second is the constant 3 throughout the code and eight written-out conditions for the lines. The third is comparing empty cells: three empty cells are equal too, and so a “win” is found on an empty board.\nAlso frequent: checks after the change, so that a refused move leaves traces; the draw before the win; an undo that forgets the status. And on the other side too much design: factories, observers and a builder for a game with nine cells. I introduce an interface where the requirements name a variation, that is, for the rule and the player.'],
  ['c', 'Win check from the last move', 'Write `class Lines` with `static boolean wins(String[] rows, int r, int c, int k)`. `rows` is the board (`.` is empty). Return true if the mark at `(r, c)` is part of at least `k` equal marks in a row, column or diagonal. An empty cell never wins.', `class Lines {
    static boolean wins(String[] rows, int r, int c, int k) {
        char m = rows[r].charAt(c);
        int n = 0;
        for (char x : rows[r].toCharArray()) if (x == m) n++;
        return n >= k;
    }
}`, `check(Lines.wins(new String[] {"XXX", "OO.", "..."}, 0, 1, 3), "row, counted from the middle");
check(Lines.wins(new String[] {"X.O", "X.O", "X.."}, 2, 0, 3), "column");
check(Lines.wins(new String[] {"X..", ".X.", "..X"}, 1, 1, 3), "diagonal");
check(Lines.wins(new String[] {"..O", ".O.", "O.."}, 2, 0, 3), "anti-diagonal");
check(!Lines.wins(new String[] {"...", "...", "..."}, 1, 1, 3), "empty cells do not win");
check(!Lines.wins(new String[] {"XX.XX"}, 0, 0, 3), "a gap interrupts the line");
check(Lines.wins(new String[] {".....", "OOOO.", "....."}, 1, 2, 4), "k = 4 on a wide board");
check(!Lines.wins(new String[] {"XXX", "...", "..."}, 0, 0, 4), "three are not four");`, `class Lines {
    private static final int[][] AXES = {{0, 1}, {1, 0}, {1, 1}, {1, -1}};
    static boolean wins(String[] rows, int r, int c, int k) {
        if (rows[r].charAt(c) == '.') return false;
        for (int[] a : AXES)
            if (1 + count(rows, r, c, a[0], a[1]) + count(rows, r, c, -a[0], -a[1]) >= k) return true;
        return false;
    }
    private static int count(String[] g, int r, int c, int dr, int dc) {
        char m = g[r].charAt(c);
        int n = 0;
        for (r += dr, c += dc; r >= 0 && r < g.length && c >= 0 && c < g[r].length() && g[r].charAt(c) == m; r += dr, c += dc) n++;
        return n;
    }
}`],
  ['c', 'O(1) board with undo', 'Write `class FastBoard` with constructor `FastBoard(int n)`, `int play(int row, int col)` and `void undo()`. Player 1 starts, then players 1 and 2 alternate. `play` returns the number of the winner after this move or 0; it throws `IllegalStateException` if the cell is taken or somebody has already won. `undo` takes back the last move (`IllegalStateException` if there is none). A win needs a full row, column or diagonal; no loops in `play`.', `class FastBoard {
    private final int[] rows, cols;
    private final int n;
    private int turn = 1;
    FastBoard(int n) { this.n = n; rows = new int[n]; cols = new int[n]; }
    int play(int row, int col) {
        int d = turn == 1 ? 1 : -1;
        rows[row] += d; cols[col] += d;
        int me = turn;
        turn = 3 - turn;
        return Math.abs(rows[row]) == n || Math.abs(cols[col]) == n ? me : 0;
    }
    void undo() { turn = 3 - turn; }
}`, `FastBoard b = new FastBoard(3);
checkEq(0, b.play(0, 0), "move 1");
checkEq(0, b.play(0, 1), "move 2");
checkEq(0, b.play(1, 1), "move 3");
checkEq(0, b.play(0, 2), "move 4");
checkEq(1, b.play(2, 2), "diagonal wins");
try { b.play(1, 0); check(false, "after the end"); } catch (IllegalStateException e) { check(true, "after the end"); }
b.undo();
checkEq(0, b.play(2, 0), "player 1 again after the undo");
try { b.play(0, 0); check(false, "taken"); } catch (IllegalStateException e) { check(true, "taken"); }
checkEq(0, b.play(1, 0), "player 2");
checkEq(0, b.play(2, 1), "no line for player 1");
checkEq(0, b.play(2, 2), "no line for player 2");
FastBoard c = new FastBoard(2);
try { c.undo(); check(false, "nothing to undo"); } catch (IllegalStateException e) { check(true, "nothing to undo"); }
c.play(0, 1); c.play(0, 0);
checkEq(1, c.play(1, 0), "anti-diagonal");
c.undo(); c.undo(); c.undo();
c.play(0, 0);
checkEq(0, c.play(0, 1), "counters were reset");
checkEq(1, c.play(1, 0), "column");`, `class FastBoard {
    private final int n;
    private final int[] rows, cols;
    private final int[][] cells;
    private final java.util.Deque<int[]> history = new java.util.ArrayDeque<>();
    private int diag, anti, turn = 1, winner;
    FastBoard(int n) { this.n = n; rows = new int[n]; cols = new int[n]; cells = new int[n][n]; }

    int play(int row, int col) {
        if (winner != 0) throw new IllegalStateException("over");
        if (cells[row][col] != 0) throw new IllegalStateException("taken");
        cells[row][col] = turn;
        history.push(new int[] {row, col});
        add(row, col, turn == 1 ? 1 : -1);
        if (Math.abs(rows[row]) == n || Math.abs(cols[col]) == n || Math.abs(diag) == n || Math.abs(anti) == n) winner = turn;
        turn = 3 - turn;
        return winner;
    }
    void undo() {
        if (history.isEmpty()) throw new IllegalStateException("nothing to undo");
        int[] m = history.pop();
        turn = cells[m[0]][m[1]];
        cells[m[0]][m[1]] = 0;
        add(m[0], m[1], turn == 1 ? -1 : 1);
        winner = 0;
    }
    private void add(int r, int c, int d) {
        rows[r] += d; cols[c] += d;
        if (r == c) diag += d;
        if (r + c == n - 1) anti += d;
    }
}`],
  ['c', 'Connect Four column', 'Write `class Connect` with constructor `Connect(int rows, int cols)`, `int drop(int col, char mark)` returning the row (0 = top) where the disc lands, and `boolean wins(int k)` which says whether the **last** disc completed at least `k` in a line. `drop` throws `IllegalArgumentException` for a column outside and `IllegalStateException` for a full column.', `class Connect {
    private final char[][] g;
    Connect(int rows, int cols) { g = new char[rows][cols]; }
    int drop(int col, char mark) { g[0][col] = mark; return 0; }
    boolean wins(int k) { return false; }
}`, `Connect c = new Connect(6, 7);
check(!c.wins(4), "no disc yet");
checkEq(5, c.drop(3, 'R'), "lands at the bottom");
checkEq(4, c.drop(3, 'Y'), "on top of the first");
try { c.drop(7, 'R'); check(false, "outside"); } catch (IllegalArgumentException e) { check(true, "outside"); }
try { c.drop(-1, 'R'); check(false, "outside left"); } catch (IllegalArgumentException e) { check(true, "outside left"); }
c.drop(0, 'R'); c.drop(1, 'R');
check(!c.wins(4), "gap at column 2");
c.drop(2, 'R');
check(c.wins(4), "gap closed: 0 1 2 3");
Connect d = new Connect(4, 4);
d.drop(0, 'R');
d.drop(1, 'Y'); d.drop(1, 'R');
d.drop(2, 'Y'); d.drop(2, 'Y'); d.drop(2, 'R');
d.drop(3, 'Y'); d.drop(3, 'Y'); d.drop(3, 'Y');
check(!d.wins(4), "three high");
checkEq(0, d.drop(3, 'R'), "top row");
check(d.wins(4), "rising diagonal");
try { d.drop(3, 'R'); check(false, "full"); } catch (IllegalStateException e) { check(true, "full"); }`, `class Connect {
    private final char[][] g;
    private int lastRow = -1, lastCol = -1;
    Connect(int rows, int cols) { g = new char[rows][cols]; }

    int drop(int col, char mark) {
        if (col < 0 || col >= g[0].length) throw new IllegalArgumentException("column " + col);
        int r = g.length - 1;
        while (r >= 0 && g[r][col] != 0) r--;
        if (r < 0) throw new IllegalStateException("column is full");
        g[r][col] = mark;
        lastRow = r;
        lastCol = col;
        return r;
    }
    boolean wins(int k) {
        if (lastRow < 0) return false;
        for (int[] a : new int[][] {{0, 1}, {1, 0}, {1, 1}, {1, -1}})
            if (1 + count(a[0], a[1]) + count(-a[0], -a[1]) >= k) return true;
        return false;
    }
    private int count(int dr, int dc) {
        char m = g[lastRow][lastCol];
        int n = 0;
        for (int r = lastRow + dr, c = lastCol + dc; r >= 0 && r < g.length && c >= 0 && c < g[0].length && g[r][c] == m; r += dr, c += dc) n++;
        return n;
    }
}`],
],
'lld-chess': [
  ['m', 'A knight could jump to c3, but then its own king would be in check. Which class should refuse the move?', ['Knight', 'Square', 'Move', 'Game'], 3, 'Legality depends on the whole position and the turn, not on how the piece moves.'],
  ['m', 'Why should `Piece` not store its position?', ['Records cannot store positions', 'It would use too much memory', 'Pieces have no position', 'The same fact would exist twice and could diverge'], 3, 'The board already says where the piece stands.'],
  ['m', 'What do queen, rook and bishop differ in as far as movement is concerned?', ['Only in their directions', 'In the capture rule', 'In the turn order', 'In nothing'], 0, 'All three slide until something is in the way, so one loop with different data suffices.'],
  ['m', 'Which piece needs separate methods for “moves to” and “attacks”?', ['Knight', 'King', 'Rook', 'Pawn'], 3, 'It moves straight ahead but captures diagonally.'],
  ['m', 'What is the simplest correct test for a legal move?', ['Test whether the piece is pinned', 'Compare with a list of all positions', 'Check only king moves', 'Make the move, see if the own king is attacked, undo it'], 3, 'One rule covers pins, double check, blocking and en passant.'],
  ['m', 'The king is attacked, has no free square, but a bishop can step between. What is the status?', ['CHECK', 'CHECKMATE', 'STALEMATE', 'DRAW'], 0, 'There is a legal move, so it is not mate.'],
  ['m', 'How is stalemate recognised?', ['Only two kings are left', 'The king is attacked and cannot move', 'No legal move and the king is not attacked', 'Fifty moves without capture'], 2, 'The two questions “attacked?” and “legal move?” decide.'],
  ['m', 'Which information does castling need that cannot be read from the 64 cells?', ['The colour of the king', 'Whether king or rook has moved before', 'Whether squares are empty', 'Where the rooks stand'], 1, 'A king that has moved away and back looks the same, but may no longer castle.'],
  ['m', 'What is special about the en passant capture?', ['The captured piece is not on the target square', 'Two pieces are captured', 'The king is captured', 'It is possible at any time'], 0, 'So “clear from, fill to” is not enough, and undo must know the square.'],
  ['m', 'How long is a right to capture en passant valid?', ['Until the end of the game', 'For three moves', 'Only for the immediately following move', 'Until the pawn moves'], 2, 'That is why make() resets the en passant square with every move.'],
  ['m', 'What does `perft(3) = 8902` from the start position mean?', ['8 902 different positions', '8 902 sequences of three legal moves', '8 902 mates', '8 902 ms of search'], 1, 'Perft counts move sequences and is used to test move generators.'],
  ['m', 'Which design pattern is a history of `Done` records with make and undo?', ['Observer', 'Factory', 'Proxy', 'Command'], 3, 'Each entry describes an executed action together with what is needed to reverse it.'],
  ['m', 'What is the drawback of copying the board for every trial move?', ['Wrong results', 'More memory work per trial', 'Castling becomes impossible', 'It is not testable'], 1, 'It is simpler and safe; only an engine needs the faster make/undo.'],
  ['m', 'Why should `play()` search among `legalMoves()` instead of having its own check?', ['The rule then exists only once', 'It is asymptotically faster', 'Java requires it', 'So that moves are sorted'], 0, 'Two implementations of “legal” diverge sooner or later.'],
  ['m', 'What belongs in the key for threefold repetition?', ['Only the 64 cells', 'The number of the move', 'Cells, turn, castling rights and en passant possibility', 'The names of the players'], 2, 'Two positions are equal only if the same moves are possible.'],
  ['m', 'A pawn reaches the last rank. How does the design represent the choice of piece?', ['A new class per promotion', 'A field `promotion` in Move', 'A global variable', 'The board asks the user'], 1, 'The four promotions are four different moves in legalMoves().'],
  ['m', 'Who may decide in an online game whether a move is legal?', ['The client of the player to move', 'Both clients together', 'The opponent’s client', 'The server'], 3, 'Clients can be modified; they show moves, but the server checks.'],
  ['m', 'Which squares may the king not touch when castling?', ['Any square of the first rank', 'Attacked squares: its start, the square crossed and the target', 'Only the target square', 'Squares next to a pawn'], 1, 'The rook may cross an attacked square (b1), the king may not.'],
  ['m', 'What is the advantage of `record Square(int file, int rank)` over `int[]`?', ['equals and hashCode by content', 'It is mutable', 'It needs no memory', 'It can be null'], 0, 'contains, map keys and comparisons just work.'],
  ['m', 'What is the best order of work in 45 minutes?', ['Castling, clock, movement', 'Class diagram for all rules, then code', 'Movement, turns and captures, then check and mate', 'A computer player first'], 2, 'Something runs early, and each further step is an extension.'],
  ['o', `record Square(int file, int rank) {
    @Override public String toString() { return "" + (char) ('a' + file) + (rank + 1); }
}
public class Main {
    public static void main(String[] a) {
        System.out.println(new Square(4, 3) + " " + new Square(0, 0) + " " + new Square(7, 7));
    }
}`, ['e4 a1 h8', 'e3 a0 h7', '101 97 104', 'd4 a1 h8'], 0, 'File 4 is e, rank 3 is the fourth row; (char) makes a letter from the number.'],
  ['o', `char c = 'a';
System.out.println("" + c + 1 + " " + (c + 1) + " " + (char) (c + 1));`, ['a1 a1 b', 'b 98 b', 'a1 98 b', 'a1 98 98'], 2, 'After a string, + concatenates; char + int is an int; the cast makes it a letter again.'],
  ['o', `int[][] jumps = {{1, 2}, {2, 1}, {2, -1}, {1, -2}, {-1, -2}, {-2, -1}, {-2, 1}, {-1, 2}};
int[][] from = {{0, 0}, {1, 0}, {3, 3}, {7, 3}};
for (int[] s : from) {
    int n = 0;
    for (int[] j : jumps) {
        int f = s[0] + j[0], r = s[1] + j[1];
        if (f >= 0 && f < 8 && r >= 0 && r < 8) n++;
    }
    System.out.print(n + " ");
}`, ['8 8 8 8', '2 3 8 4', '2 4 8 4', '2 3 8 6'], 1, 'Corner 2, next to the corner 3, centre 8, edge 4.'],
  ['o', `long touched = 0;
touched |= 1L << 4;
touched |= 1L << 63;
System.out.println(Long.bitCount(touched) + " " + ((touched & (1L << 4)) != 0) + " " + (touched < 0));`, ['2 true false', '2 false true', '1 true true', '2 true true'], 3, 'Bit 63 is the sign bit: the number is negative, but the bit set works.'],
  ['o', `System.out.println((1 << 35) + " " + (1L << 35));`, ['34359738368 34359738368', '0 34359738368', '8 34359738368', '8 8'], 2, 'For an int the shift distance is taken modulo 32: 35 becomes 3. Bitboards need 1L.'],
  ['o', `String row = "r3k2r";
StringBuilder sb = new StringBuilder();
for (char c : row.toCharArray())
    if (Character.isDigit(c)) sb.append(".".repeat(c - '0')); else sb.append(c);
System.out.println(sb + " " + sb.length());`, ['r...k..r 8', 'r3k2r 6', 'r.k.r 5', 'r...k...r 9'], 0, 'In FEN a digit stands for that many empty squares; a row always gives 8.'],
  ['o', `abstract class Piece { abstract String moves(); String show() { return getClass().getSimpleName() + ":" + moves(); } }
class Rook extends Piece { String moves() { return "straight"; } }
class Queen extends Rook { String moves() { return super.moves() + "+diagonal"; } }
public class Main {
    public static void main(String[] a) {
        Piece p = new Queen();
        System.out.println(p.show() + " " + (p instanceof Rook));
    }
}`, ['Rook:straight true', 'Queen:straight+diagonal true', 'Queen:straight+diagonal false', 'Queen:straight true'], 1, 'It runs, but now a queen “is a rook”: inheritance for reuse gives wrong statements.'],
  ['o', `String[] board = {"R", ".", ".", "p", ".", "k"};
List<Integer> reach = new ArrayList<>();
for (int i = 1; i < board.length; i++) {
    reach.add(i);
    if (!board[i].equals(".")) break;
}
System.out.println(reach);`, ['[1, 2]', '[1, 2, 3, 4, 5]', '[1, 2, 3]', '[1, 2, 4]'], 2, 'The occupied square is included (capture), then the walk ends.'],
  ['o', `boolean check = false;
List<String> legal = List.of();
String s = legal.isEmpty() ? (check ? "MATE" : "STALEMATE") : (check ? "CHECK" : "RUNNING");
check = true;
legal = List.of("Kh1");
String t = legal.isEmpty() ? (check ? "MATE" : "STALEMATE") : (check ? "CHECK" : "RUNNING");
System.out.println(s + " " + t);`, ['MATE CHECK', 'RUNNING MATE', 'STALEMATE RUNNING', 'STALEMATE CHECK'], 3, 'The table of two yes/no questions.'],
  ['o', `Deque<int[]> done = new ArrayDeque<>();
int[] cells = {5, 0, 7};
done.push(new int[] {0, 2, cells[0], cells[2]});
cells[2] = cells[0]; cells[0] = 0;
System.out.print(Arrays.toString(cells) + " ");
int[] d = done.pop();
cells[d[0]] = d[2]; cells[d[1]] = d[3];
System.out.println(Arrays.toString(cells));`, ['[0, 0, 5] [5, 0, 7]', '[0, 0, 5] [5, 0, 0]', '[5, 0, 5] [5, 0, 7]', '[0, 0, 5] [0, 0, 7]'], 0, 'The entry also contains the captured piece 7, so undo is complete.'],
  ['o', `enum Kind { KING(0), QUEEN(9), ROOK(5), BISHOP(3), KNIGHT(3), PAWN(1);
    final int value; Kind(int v) { value = v; } }
public class Main {
    public static void main(String[] a) {
        java.util.EnumMap<Kind, Integer> n = new java.util.EnumMap<>(Kind.class);
        n.put(Kind.PAWN, 8); n.put(Kind.ROOK, 2); n.put(Kind.QUEEN, 1);
        int sum = 0;
        for (var e : n.entrySet()) sum += e.getKey().value * e.getValue();
        System.out.println(n.keySet() + " " + sum);
    }
}`, ['[PAWN, ROOK, QUEEN] 27', '[QUEEN, ROOK, PAWN] 27', '[QUEEN, ROOK, PAWN] 15', '[PAWN, QUEEN, ROOK] 27'], 1, 'An EnumMap iterates in the order of declaration; 9 + 10 + 8 = 27.'],
  ['o', `static long perft(int depth, int moves) {
    if (depth == 0) return 1;
    long n = 0;
    for (int i = 0; i < moves; i++) n += perft(depth - 1, moves - 1);
    return n;
}
System.out.println(perft(0, 4) + " " + perft(2, 4) + " " + perft(3, 4));`, ['0 12 24', '1 16 64', '1 12 24', '1 8 12'], 2, 'Sequences are counted: 4 · 3 and 4 · 3 · 2; depth 0 is one empty sequence.'],
  ['t', 'How do you separate movement from legality in a chess design?', 'Movement is geometry: a kind of piece has steps and slides or not, and the board walks along until something is in the way. The result is a list of candidates. The piece knows nothing about the king, the turn or the past.\nLegality is a property of the position. The game carries out each candidate, asks whether its own king is attacked, and takes the move back. What survives is legal. This single rule covers pins, double check, blocking, capturing the attacker and even the rare case in which en passant opens a rank. If I put the test into the pieces, each class would need the whole board and the same logic six times.'],
  ['t', 'Subclasses per piece or an enum with data? Give reasons.', 'Subclasses are the familiar solution: King, Queen and so on override a method moves. It is open for new pieces and everyone understands it. But queen, rook and bishop differ only in their directions, and king and knight only in their offsets, so I would write nearly the same class five times. Promotion replaces the object, and a queen must not inherit from a rook just to save code.\nTherefore I prefer an enum Kind with steps and a flag for sliding; only the pawn has its own code. If the interviewer wants freely defined pieces, I turn it into a Movement strategy that a piece contains. What I avoid in any case is a switch over the kind in several classes, since a new piece would then change all of them.'],
  ['t', 'How do you detect checkmate correctly?', 'With two questions: is my king attacked, and do I have at least one legal move? Attacked without a legal move is mate, not attacked without a legal move is stalemate. Since legalMoves contains every move after which the king is safe, fleeing, blocking and capturing the attacker are all covered.\nThe popular shortcut of examining only the squares around the king is wrong, because another piece can step between or capture the attacker. It also reports a wrong result if the king itself blocks the line: after stepping back along the line it would still be attacked, which can only be seen after the move has been carried out. The trial move gets this right automatically.'],
  ['t', 'Which hidden state does a chess position have and how do you store it?', 'Besides the 64 cells there are the player to move, the castling rights of both sides, the square on which a pawn can be captured en passant, and for the drawing rules the number of moves since the last capture or pawn move and the earlier positions. Two boards that look the same can therefore allow different moves.\nI store the castling rights as a 64-bit set of touched squares: castling is possible if the bits of the home squares of king and rook are 0. This also covers the case that the rook was captured. The en passant square is set after a double step and cleared by every other move. All these values go into the history entry, so that undo can restore them.'],
  ['t', 'How does undo work, and why is it harder than in tic-tac-toe?', 'In tic-tac-toe a move only fills an empty cell, so the move alone is enough to reverse it. In chess a move destroys information: which piece was captured, whether castling was still possible, which pawn could be captured en passant. This cannot be derived from the new position.\nThat is why make stores a record with the move, the moved piece, the captured piece and its square, the old rights and the old en passant square. The moved piece is needed because of promotion, and the square of the captured one because of en passant. Castling also moves the rook back. I test it by making and undoing every legal move and comparing the position with the original; perft then does the same thousands of times.'],
  ['t', 'How do you test the rules of a chess program?', 'First small positions per rule: a pinned knight has no move, a king may not step next to the other king, castling is impossible after the rook has moved, a smothered mate is recognised and a stalemate is not reported as mate. Fool’s mate after four half-moves is a good test of the whole.\nThen perft: I count all sequences of n legal moves and compare with published values, from the start 20, 400, 8 902 and 197 281. For special moves there are well-known positions with many castlings, promotions and en passant captures. A difference of one shows a mistake that no hand-written test would have found. To locate it, one compares the count per first move with a reference program and descends into the branch that differs.'],
  ['t', 'How would you add chess clocks?', 'A class Clock holds the remaining time per colour and the moment of the last change, and gets its time source injected, for example as a LongSupplier, so that tests need no waiting. When a move is accepted, the game calls clock.press(): the elapsed time is subtracted from the player who moved, the increment is added, and the other side starts to run.\nRunning out of time is one more status, together with the winner. I do not need a thread that counts seconds: the remaining time is calculated when someone asks. To end a game without a further move, I schedule one check for the moment at which the time would run out and cancel it with the next move. In an online game the clock of the server decides.'],
  ['t', 'How would you add a computer player?', 'A Player interface with choose(game) returns a move. The computer player uses only the public interface: legalMoves, make and undo or a copy of the game. It searches with minimax and alpha-beta pruning to a limited depth and evaluates the leaves, at first with the material: queen 9, rook 5, bishop and knight 3, pawn 1.\nThe rules stay unchanged, and thus the engine cannot make illegal moves. If it is too slow, I first improve the move order and add a table of known positions, then a faster board representation with 64-bit numbers per kind of piece. That is a different implementation of the same interface. The calculation runs in its own thread with a time limit, so that the user interface does not freeze.'],
  ['t', 'What does the class structure for playing online look like?', 'The game logic remains a pure Java class without network. Above it is a service that keeps games by id, checks that the sender has the turn, and calls play under a lock per game. Every accepted move is stored as an event: game id, move number, move, time. The opponent and spectators are informed via WebSocket.\nThe move number makes repeated requests harmless and reveals outdated clients. After a restart the service rebuilds a game by replaying the events; the status need not be stored. Matching players and calculating ratings are separate services. As the state of a game is small and only two people write to it, distributing by game id to several servers is enough for scaling.'],
  ['t', 'What do you deliberately leave out in 45 minutes, and how do you say so?', 'I say at the beginning: I will build the board, movement, turns, captures, check, mate and stalemate. I plan places for castling, en passant and promotion: the history entry and the promotion field in the move. I only mention clocks, the drawing rules by repetition, notation, an engine and online play. Then I ask whether another focus is desired.\nIn this way omission becomes a decision that the interviewer can correct. I arrange the work so that I can stop at any time: first pieces that move, then turns, then legality. If there is time left, I take the special move that interests the interviewer most and show that it only touches make, undo and the candidates.'],
  ['c', 'Sliding and stepping pieces', 'Write `class Reach` with `static java.util.List<String> of(String[] rows, String from)`. `rows[0]` is rank 8, `rows[7]` rank 1; upper case is white, lower case black, `.` empty. Support rook, bishop, queen, king and knight (`RBQKN`, both cases). Return the target squares (empty or enemy) sorted alphabetically.', `class Reach {
    static java.util.List<String> of(String[] rows, String from) {
        java.util.List<String> out = new java.util.ArrayList<>();
        for (char f = 'a'; f <= 'h'; f++) out.add("" + f + from.charAt(1));
        return out;
    }
}`, `String e = "........";
String[] b = {e, e, e, e, e, "p.......", e, "R..K...."};
checkEq(List.of("a2", "a3", "b1", "c1"), Reach.of(b, "a1"), "rook: capture and own king");
checkEq(List.of("c1", "c2", "d2", "e1", "e2"), Reach.of(b, "d1"), "king");
String[] q = {e, e, e, e, "...Q....", e, e, e};
checkEq(27, Reach.of(q, "d4").size(), "queen in the centre");
String[] n = {e, e, e, e, e, e, "..P.....", "N......."};
checkEq(List.of("b3"), Reach.of(n, "a1"), "knight: own pawn on c2");
String[] k = {"n.......", "..P.....", ".P......", e, e, e, e, e};
checkEq(List.of("b6", "c7"), Reach.of(k, "a8"), "black knight captures both");
String[] s = {"b.......", ".p......", e, e, e, e, e, e};
checkEq(List.of(), Reach.of(s, "a8"), "bishop shut in");`, `class Reach {
    static java.util.List<String> of(String[] rows, String from) {
        int f0 = from.charAt(0) - 'a', r0 = from.charAt(1) - '1';
        char p = at(rows, f0, r0), kind = Character.toUpperCase(p);
        int[][] straight = {{0, 1}, {1, 0}, {0, -1}, {-1, 0}}, diagonal = {{1, 1}, {1, -1}, {-1, -1}, {-1, 1}};
        java.util.List<int[]> steps = new java.util.ArrayList<>();
        if ("RQK".indexOf(kind) >= 0) steps.addAll(java.util.List.of(straight));
        if ("BQK".indexOf(kind) >= 0) steps.addAll(java.util.List.of(diagonal));
        if (kind == 'N') for (int a : new int[] {-1, 1}) for (int b : new int[] {-2, 2}) { steps.add(new int[] {a, b}); steps.add(new int[] {b, a}); }
        boolean slides = "RBQ".indexOf(kind) >= 0;
        java.util.Set<String> out = new java.util.TreeSet<>();
        for (int[] s : steps) {
            int f = f0, r = r0;
            do {
                f += s[0]; r += s[1];
                if (f < 0 || f > 7 || r < 0 || r > 7) break;
                char t = at(rows, f, r);
                if (t == '.' || Character.isUpperCase(t) != Character.isUpperCase(p)) out.add("" + (char) ('a' + f) + (r + 1));
            } while (slides && at(rows, f, r) == '.');
        }
        return new java.util.ArrayList<>(out);
    }
    private static char at(String[] rows, int f, int r) { return rows[7 - r].charAt(f); }
}`],
  ['c', 'Castling rights with undo', 'Write `class Rights` with `void moved(String from, String to)`, `void undo()` (takes back the last move, `IllegalStateException` if none) and `boolean mayCastle(char color, boolean kingSide)` with color `w` or `b`. The right exists as long as neither the home square of the king (e1/e8) nor that of the rook (h1/a1/h8/a8) was the start **or target** of a move.', `class Rights {
    private boolean whiteMoved, blackMoved;
    void moved(String from, String to) {
        if (from.equals("e1")) whiteMoved = true;
        if (from.equals("e8")) blackMoved = true;
    }
    void undo() { whiteMoved = blackMoved = false; }
    boolean mayCastle(char color, boolean kingSide) { return color == 'w' ? !whiteMoved : !blackMoved; }
}`, `Rights r = new Rights();
check(r.mayCastle('w', true) && r.mayCastle('w', false) && r.mayCastle('b', true) && r.mayCastle('b', false), "all at the start");
r.moved("h1", "g1");
check(!r.mayCastle('w', true), "rook moved");
check(r.mayCastle('w', false), "other wing remains");
r.moved("b2", "a1");
check(!r.mayCastle('w', false), "rook on a1 was captured");
r.undo();
check(r.mayCastle('w', false), "capture undone");
check(!r.mayCastle('w', true), "earlier move still counts");
r.moved("e8", "e7");
r.moved("e7", "e8");
check(!r.mayCastle('b', true) && !r.mayCastle('b', false), "king moved away and back");
r.undo();
check(!r.mayCastle('b', true), "one undo is not enough");
r.undo(); r.undo();
check(r.mayCastle('b', true) && r.mayCastle('w', true), "everything undone");
try { r.undo(); check(false, "nothing left"); } catch (IllegalStateException e) { check(true, "nothing left"); }`, `class Rights {
    private long touched;
    private final java.util.Deque<Long> before = new java.util.ArrayDeque<>();
    private static long bit(String s) { return 1L << ((s.charAt(1) - '1') * 8 + s.charAt(0) - 'a'); }

    void moved(String from, String to) {
        before.push(touched);
        touched |= bit(from) | bit(to);
    }
    void undo() {
        if (before.isEmpty()) throw new IllegalStateException("nothing to undo");
        touched = before.pop();
    }
    boolean mayCastle(char color, boolean kingSide) {
        char rank = color == 'w' ? '1' : '8';
        return (touched & (bit("e" + rank) | bit((kingSide ? "h" : "a") + rank))) == 0;
    }
}`],
  ['c', 'Threefold repetition', 'Write `class Repetition` with `int add(String cells, char turn, String rights)` returning how often this position has now occurred, `boolean isDraw()` (the **current** position has occurred at least three times) and `void undo()` which removes the last position (`IllegalStateException` if none). Positions are equal only if all three parts are equal.', `class Repetition {
    private final java.util.Map<String, Integer> seen = new java.util.HashMap<>();
    int add(String cells, char turn, String rights) { return seen.merge(cells, 1, Integer::sum); }
    boolean isDraw() { return seen.containsValue(3); }
    void undo() { }
}`, `Repetition r = new Repetition();
check(!r.isDraw(), "empty");
checkEq(1, r.add("A", 'w', "KQkq"), "first");
checkEq(1, r.add("A", 'b', "KQkq"), "other turn");
checkEq(1, r.add("A", 'w', "Kkq"), "other rights");
checkEq(2, r.add("A", 'w', "KQkq"), "second");
check(!r.isDraw(), "twice is not enough");
checkEq(3, r.add("A", 'w', "KQkq"), "third");
check(r.isDraw(), "draw");
r.add("B", 'b', "KQkq");
check(!r.isDraw(), "only the current position counts");
r.undo();
check(r.isDraw(), "back at the third time");
r.undo();
check(!r.isDraw(), "count reduced");
checkEq(3, r.add("A", 'w', "KQkq"), "third again");
Repetition e = new Repetition();
try { e.undo(); check(false, "nothing"); } catch (IllegalStateException x) { check(true, "nothing"); }`, `class Repetition {
    private record Position(String cells, char turn, String rights) {}
    private final java.util.Map<Position, Integer> seen = new java.util.HashMap<>();
    private final java.util.Deque<Position> history = new java.util.ArrayDeque<>();

    int add(String cells, char turn, String rights) {
        Position p = new Position(cells, turn, rights);
        history.push(p);
        return seen.merge(p, 1, Integer::sum);
    }
    boolean isDraw() { return !history.isEmpty() && seen.get(history.peek()) >= 3; }
    void undo() {
        if (history.isEmpty()) throw new IllegalStateException("no position");
        seen.computeIfPresent(history.pop(), (p, n) -> n == 1 ? null : n - 1);
    }
}`],
],
'lld-snake-and-ladders': [
  ['m', 'Why is one type `Jump(from, to)` better than the classes `Snake` and `Ladder`?', ['Records are faster than classes', 'Java allows only one class per board', 'Snakes cannot be serialised', 'Both have the same behaviour'], 3, 'Whoever lands on from goes to to; only the sign differs.'],
  ['m', 'What is the main reason to inject the die?', ['Speed', 'Fairness', 'Repeatable tests', 'Less code'], 2, 'A scripted die gives exactly the course the test needs.'],
  ['m', 'Which expression gives a fair throw from 1 to 6?', ['random.nextInt(1, 7)', 'random.nextInt(6)', 'random.nextInt(1, 6)', 'random.nextInt() % 6 + 1'], 0, 'The upper bound is exclusive; the modulo variant can be zero or negative.'],
  ['m', 'What happens if a snake begins on the last square and nobody checks it?', ['The first player wins', 'The board becomes larger', 'A compile error', 'Nobody can ever win'], 3, 'Every arrival on the finish leads away again: an endless game.'],
  ['m', 'Where should a board be checked for validity?', ['Before every throw', 'In the display', 'Not at all', 'Once, in its constructor'], 3, 'After that no code needs to deal with invalid boards.'],
  ['m', 'What does the rule “no jump ends on the start of another” achieve?', ['Shorter games', 'One lookup suffices and cycles are impossible', 'Fair chances', 'Less memory'], 1, 'Without it a ladder and a snake could send the player round in circles.'],
  ['m', 'Why an `ArrayDeque` for the players instead of a list with an index?', ['It sorts players', 'It is thread-safe', 'Removing finished players does not confuse the order', 'It allows null'], 2, 'With an index the pointer slips after every removal.'],
  ['m', 'A turn becomes void after three sixes. Where does the player stand then?', ['On the square before the turn', 'On the square before the third six', 'On 0', 'On the last ladder'], 0, 'The whole turn is void, so also the first two throws.'],
  ['m', 'Which technique makes the void turn simple?', ['Exceptions', 'Calculate in a local variable and commit at the end', 'A second board', 'Static fields'], 1, 'If the turn is void, the calculated value is simply not used.'],
  ['m', 'What should `playTurn()` return?', ['Nothing, it prints the result', 'Only the throw', 'A record with player, throws, from and to', 'The board'], 2, 'Display, log and test then use the same value.'],
  ['m', 'Which algorithm finds the smallest number of throws?', ['BFS', 'DFS', 'Binary search', 'Greedy: always the longest ladder'], 0, 'All throws cost the same; greedy can miss a better path.'],
  ['m', 'What are the nodes in this search?', ['The dice', 'The players', 'Only the ladders', 'The squares after a possible jump'], 3, 'Nobody remains on the foot of a ladder.'],
  ['m', 'Why can the expected length of a game not be calculated in a single pass from the back?', ['Snakes lead backwards, so the values depend on each other in a circle', 'Because of rounding', 'The die is not fair', 'The board is too large'], 0, 'One repeats until the values are stable, or solves the system of equations.'],
  ['m', 'A mine makes a player miss two turns. What changes in the design?', ['Nothing, it is a jump', 'The value in the map becomes an interface Effect', 'Every player needs a board', 'The die gets a new face'], 1, 'The mine changes the player, not just the square: a second behaviour justifies the interface.'],
  ['m', 'Can a thousand simultaneous games share one `Board` object?', ['No, never', 'Only with synchronized', 'Yes, if it is immutable', 'Only in one thread'], 2, 'Immutable objects can be read by any number of threads.'],
  ['m', 'Who throws the die in an online game?', ['The client of the player', 'The server', 'The opponent', 'Both, and the average counts'], 1, 'A manipulated client would otherwise throw only sixes.'],
  ['m', 'How is a game stored with little data so that it can be replayed?', ['Board id and list of throws', 'A picture per turn', 'Only the winner', 'The positions at the end'], 0, 'The course follows completely from board, rules and throws.'],
  ['m', 'What does a scripted die do in a test when it has no more throws?', ['It returns 0', 'It repeats the last throw', 'It throws at random', 'It throws an exception, and the test reveals too many throws'], 3, 'The iterator throws NoSuchElementException: a useful signal.'],
  ['m', 'Two dice are to be used. What has to be changed?', ['Game and Board', 'Only the Dice implementation passed in', 'All tests', 'The class Player'], 1, 'Game only sees roll(); the rule for sixes may need a decision of its own.'],
  ['m', 'What is the simplest check that the finish can be reached at all?', ['Count snakes and ladders', 'Play one game', 'A BFS from the start', 'Check only the last square'], 2, 'Six snakes in a row form a wall that no throw crosses.'],
  ['o', `Map<Integer, Integer> jumps = Map.of(4, 14, 17, 7);
int[] cells = {3, 4, 17};
for (int c : cells) System.out.print(jumps.getOrDefault(c, c) + " ");`, ['3 14 7', '0 14 7', 'null 14 7', '3 4 17'], 0, 'Without a jump the player stays on the square.'],
  ['o', `Map<Integer, Integer> m = new HashMap<>();
System.out.print(m.putIfAbsent(4, 14) + " ");
System.out.print(m.putIfAbsent(4, 30) + " ");
System.out.println(m.get(4));`, ['14 30 30', 'null 14 30', 'null 14 14', 'null null 14'], 2, 'putIfAbsent returns the existing value: so a double start is noticed.'],
  ['o', `Deque<String> q = new ArrayDeque<>(List.of("A", "B", "C"));
List<String> done = new ArrayList<>();
for (int i = 0; i < 5; i++) {
    String p = q.poll();
    if (i == 1) done.add(p); else q.add(p);
}
System.out.println(q + " " + done);`, ['[C, A] [B]', '[A, C] [B]', '[B, C] [A]', '[A, B, C] [B]'], 1, 'A, B out, C, A, C: the queue is then [A, C].'],
  ['o', `Iterator<Integer> it = List.of(6, 6, 2).iterator();
Supplier<Integer> dice = it::next;
int sum = 0, r;
do { r = dice.get(); sum += r; } while (r == 6);
System.out.println(sum + " " + it.hasNext());`, ['12 true', '6 true', '14 true', '14 false'], 3, 'Two sixes lead to further throws; the 2 ends the turn.'],
  ['o', `Random a = new Random(7), b = new Random(7);
boolean same = true;
for (int i = 0; i < 1000; i++) same &= a.nextInt(1, 7) == b.nextInt(1, 7);
System.out.println(same);`, ['false', 'It differs from run to run', 'true', '1000'], 2, 'The same seed gives the same sequence: a game can be replayed.'],
  ['o', `int[] raw = {-7, -1, 5, 6};
for (int x : raw) System.out.print((x % 6 + 1) + " ");
System.out.println(Math.floorMod(-7, 6) + 1);`, ['0 0 6 1 6', '6 6 6 1 6', '2 2 6 1 2', '0 0 6 1 0'], 0, 'The remainder takes the sign of the dividend: “throws” of 0 or less. floorMod does not.'],
  ['o', `int size = 30, pos = 27;
int[] rolls = {5, 2, 1};
for (int r : rolls) if (pos + r <= size) pos += r;
System.out.println(pos);`, ['35', '30', '29', '27'], 1, '5 is too high and has no effect, then 29 and 30.'],
  ['o', `int start = 20, pos = start, sixes = 0;
for (int r : new int[] {6, 6, 6, 3}) {
    if (r == 6 && ++sixes == 3) { pos = start; break; }
    pos += r;
    if (r != 6) break;
}
System.out.println(pos + " " + sixes);`, ['38 3', '32 3', '41 3', '20 3'], 3, 'The third six voids the whole turn; the 3 is never thrown.'],
  ['o', `int[] land = {0, 1, 7, 3, 4, 5, 6, 7, 8};
int[] dist = new int[9];
Arrays.fill(dist, -1);
dist[0] = 0;
Deque<Integer> q = new ArrayDeque<>(List.of(0));
while (!q.isEmpty()) {
    int c = q.poll();
    for (int d = 1; d <= 3 && c + d <= 8; d++) {
        int n = land[c + d];
        if (dist[n] < 0) { dist[n] = dist[c] + 1; q.add(n); }
    }
}
System.out.println(dist[8] + " " + dist[2]);`, ['3 1', '2 1', '2 -1', '3 -1'], 2, '0 → 2 (ladder to 7) → 8. Nobody ever stands on 2 itself.'],
  ['o', `record Jump(int from, int to) { boolean isSnake() { return to < from; } }
public class Main {
    public static void main(String[] a) {
        var list = java.util.List.of(new Jump(4, 14), new Jump(17, 7), new Jump(9, 31));
        System.out.println(list.stream().filter(Jump::isSnake).count() + " " + list.contains(new Jump(9, 31)));
    }
}`, ['1 true', '2 true', '1 false', '2 false'], 0, 'One snake; contains uses the equals of the record.'],
  ['o', `List<String> players = new ArrayList<>(List.of("A", "B", "C"));
int i = 1;
players.remove(i);
i = (i + 1) % players.size();
System.out.println(players.get(i));`, ['C', 'B', 'IndexOutOfBoundsException', 'A'], 3, 'After B it should be C’s turn, but the index skips C. The queue does not have this problem.'],
  ['o', `int[] count = new int[7];
Random r = new Random(1);
for (int i = 0; i < 60_000; i++) count[r.nextInt(1, 7)]++;
boolean ok = true;
for (int f = 1; f <= 6; f++) ok &= Math.abs(count[f] - 10_000) < 500;
System.out.println(count[0] + " " + ok);`, ['0 false', '0 true', '10000 true', 'It differs from run to run'], 1, 'About 10 000 per face with a deviation of about 91; 0 is never thrown.'],
  ['t', 'How do you design snake and ladders? Give an overview.', 'Four parts: Board, Dice, Rules and Game. The board knows the size and a map of jumps; snakes and ladders are the same type, since both lead from one square to another. It is checked completely in the constructor and is immutable afterwards. The die is an interface with roll, so that tests can prescribe the throws.\nRules is a record with the house rules: exact finish, another throw after a six. Game holds the players in a queue. A turn takes the first player, throws, moves in a local variable, looks up the jump, commits the position, and puts the player at the end or into the ranking. It returns a Turn record, which display, log and tests use. New rules or obstacles have a clear place each.'],
  ['t', 'How do you make code testable that depends on chance?', 'I treat the source of chance as a dependency and pass it in, here as an interface Dice. In production it uses Random or ThreadLocalRandom, in the test it delivers a prepared list. So I can write specific cases such as three sixes or a throw beyond the finish, and the result is always the same.\nThe random die itself gets a separate test: with a fixed seed I throw many times and check that only 1 to 6 occur and that the frequencies are close to the expected value. In addition, a simulation of many games can be compared with the calculated average. The same principle applies to time and generated ids: whatever differs from run to run comes from outside.'],
  ['t', 'Which invalid boards are there, and where do you check for them?', 'A jump may not start on the finish, otherwise nobody can win. No two jumps may start on the same square, or the second silently overwrites the first in the map. Start and target must lie on the board and differ. If a jump ends on the start of another one, chains or even cycles arise. And several snakes in a row can block the way entirely.\nI check all this once in the constructor and throw an IllegalArgumentException naming the square. For the last case I run a breadth-first search that must reach the finish. After that a Board object is valid by construction, and the game loop needs no precautions. An error is thus noticed at configuration time and not in the middle of a game.'],
  ['t', 'How do you implement the rule with three sixes, and what is the difficulty?', 'After a six the same player throws again; with the third six the entire turn becomes void, and the player stands where the turn began. The difficulty is that two throws have already been carried out by then, maybe with ladders and snakes.\nI therefore calculate the course in a local variable and write it into the player only at the end of the turn. If the third six comes, I set the variable back to the starting square. It is a small transaction. I also settle special cases: whoever reaches the finish with the second six has won at once, and a six that cannot be used because of the exact finish still counts. For each case there is a test with a scripted die.'],
  ['t', 'How do you calculate the smallest number of throws and why BFS?', 'I regard the squares as nodes. From a square, one throw leads to six others, and in each case I take the square after the jump. Every edge costs exactly one throw, so breadth-first search visits the squares in the order of their distance; the first time I reach the finish, the number is minimal. The effort is the number of squares times six.\nDijkstra would give the same result with an unnecessary priority queue. A greedy method that always takes the longest ladder can be wrong, because two medium ladders may be better together. If I store the predecessor for each square, I also get the path. If the search does not reach the finish, the board is unplayable, so the method also serves for checking.'],
  ['t', 'How does the design change if there are mines, crocodiles and bonus squares?', 'The crocodile that sends a player back five squares is still a jump. A mine that makes a player miss two turns, or a bonus with another throw, changes more than the square. Then the value type of the map becomes an interface Effect with a method apply(player); the jump is the first implementation, the mine a second one that sets a counter in the player.\nGame remains nearly the same: after moving it looks up the effect and applies it, and at the beginning of a turn it checks whether the player has to miss it. I introduce this interface only when a second behaviour is required. Before that, the map from number to number is simpler and says everything there is to say.'],
  ['t', 'Why are the players in a queue?', 'The queue is the rule of the order in the form of a data structure: take from the front, append at the back. If a player finishes, they are not appended, and the order of the others stays right without any calculation. The game ends when only one player is left.\nWith a list and an index, I would have to correct the index with every removal; if it is forgotten, a player is skipped or the index lies beyond the end. Other rules are easy too: missing a turn is a counter that is reduced when the player is at the front, and a change of direction means taking from the other end. If somebody leaves the game, remove takes them out of the queue.'],
  ['t', 'How would you offer the game online for many players?', 'The server keeps the state and throws the die itself. A client sends only the wish to throw, together with the game id and the number of the turn. The server checks whether the sender is at the front of the queue, plays the turn under a lock per game, stores the turn and sends the Turn record to all participants.\nIf the same request arrives twice because of a bad connection, the turn number shows it, and the stored result is returned without throwing again. Boards are immutable and shared by all games. As only the board, the rules and the throws are needed for a replay, storing is cheap. Whoever does not throw within a time limit is skipped or replaced by an automatic throw.'],
  ['t', 'How do you verify that your implementation is right as a whole?', 'Single rules I test with scripted throws: ladder, snake, throw beyond the finish, extra turn, three sixes, ranking with three players, leaving players. The checks of the board get one test per invalid case.\nFor the whole I use an independent calculation: the expected number of throws for a player satisfies a system of equations in which each square has the value one plus the average of its six successors. I solve it by repetition and compare it with the average of a hundred thousand simulated games with a fixed seed. If die, jumps and end rule are right, both agree to within less than one per cent. Such a comparison finds mistakes that I would not have thought of as a single case.'],
  ['t', 'Which mistakes are typical of this interview question?', 'Two parallel classes for snake and ladder with the same code; Random created inside the game, so that nothing is testable; output in the middle of the logic; an index for the player order that slips when a player finishes. Often the check for a jump on the finish or a double start is missing.\nWith chance the expression nextInt() % 6 + 1 is a classic, because it can also give zero and negative numbers. With the three sixes only the last throw is taken back. And on the other side there is too much design: a factory for obstacles, an observer and a singleton for the board, although only two kinds of jumps are required. I say where I would introduce an interface and wait until it is needed.'],
  ['c', 'Board with validation', 'Write `class SnlBoard` with constructor `SnlBoard(int size, int[][] jumps)` (each `{from, to}`) and `int land(int cell)`. Throw `IllegalArgumentException` if `from` is not in 1 … size−1, `to` is not in 1 … size, both are equal, or two jumps start on the same square. Chains are **allowed** and are followed to the end; a cycle is an `IllegalArgumentException`.', `class SnlBoard {
    private final java.util.Map<Integer, Integer> map = new java.util.HashMap<>();
    SnlBoard(int size, int[][] jumps) { for (int[] j : jumps) map.put(j[0], j[1]); }
    int land(int cell) { return map.getOrDefault(cell, cell); }
}`, `SnlBoard b = new SnlBoard(30, new int[][] {{4, 14}, {14, 20}, {25, 4}});
checkEq(20, b.land(4), "chain of two");
checkEq(20, b.land(25), "chain of three");
checkEq(5, b.land(5), "no jump");
int[][][] bad = {{{30, 5}}, {{0, 5}}, {{5, 31}}, {{5, 0}}, {{7, 7}}, {{4, 9}, {4, 12}}, {{4, 9}, {9, 4}}, {{3, 5}, {5, 8}, {8, 3}}};
for (int[][] j : bad) {
    try { new SnlBoard(30, j); check(false, "must be refused: " + Arrays.deepToString(j)); }
    catch (IllegalArgumentException e) { check(true, "refused"); }
}
checkEq(30, new SnlBoard(30, new int[][] {{20, 30}}).land(20), "ladder to the finish is fine");`, `class SnlBoard {
    private final java.util.Map<Integer, Integer> target = new java.util.HashMap<>();
    SnlBoard(int size, int[][] jumps) {
        java.util.Map<Integer, Integer> map = new java.util.HashMap<>();
        for (int[] j : jumps) {
            if (j[0] < 1 || j[0] >= size || j[1] < 1 || j[1] > size || j[0] == j[1]) throw new IllegalArgumentException("bad jump " + j[0] + " -> " + j[1]);
            if (map.putIfAbsent(j[0], j[1]) != null) throw new IllegalArgumentException("two jumps start on " + j[0]);
        }
        for (int from : map.keySet()) {
            int cell = from, steps = 0;
            while (map.containsKey(cell)) {
                cell = map.get(cell);
                if (++steps > map.size()) throw new IllegalArgumentException("cycle at " + from);
            }
            target.put(from, cell);
        }
    }
    int land(int cell) { return target.getOrDefault(cell, cell); }
}`],
  ['c', 'Fewest throws', 'Write `class MinThrows` with `static int count(int size, java.util.Map<Integer, Integer> jumps, int faces)`: the smallest number of throws from 0 exactly to `size` with a die of 1 … `faces`, or −1 if impossible. There are no chains.', `class MinThrows {
    static int count(int size, java.util.Map<Integer, Integer> jumps, int faces) {
        return (size + faces - 1) / faces;
    }
}`, `checkEq(17, MinThrows.count(100, Map.of(), 6), "no jumps");
checkEq(1, MinThrows.count(5, Map.of(), 6), "one throw");
checkEq(2, MinThrows.count(30, Map.of(3, 28), 6), "ladder");
checkEq(-1, MinThrows.count(20, Map.of(10, 1, 11, 2, 12, 3, 13, 4, 14, 5, 15, 6), 6), "wall of six snakes");
checkEq(4, MinThrows.count(20, Map.of(10, 1, 11, 2, 12, 3, 13, 4, 14, 5), 6), "five snakes can be crossed");
checkEq(3, MinThrows.count(20, Map.of(2, 9, 1, 8, 10, 18), 3), "two ladders, die with three faces");
checkEq(-1, MinThrows.count(9, Map.of(4, 1), 1), "a die with one face runs into the snake forever");`, `class MinThrows {
    static int count(int size, java.util.Map<Integer, Integer> jumps, int faces) {
        int[] dist = new int[size + 1];
        java.util.Arrays.fill(dist, -1);
        dist[0] = 0;
        java.util.Deque<Integer> queue = new java.util.ArrayDeque<>(java.util.List.of(0));
        while (!queue.isEmpty()) {
            int cur = queue.poll();
            if (cur == size) return dist[cur];
            for (int d = 1; d <= faces && cur + d <= size; d++) {
                int next = jumps.getOrDefault(cur + d, cur + d);
                if (dist[next] < 0) { dist[next] = dist[cur] + 1; queue.add(next); }
            }
        }
        return -1;
    }
}`],
  ['c', 'Turns with missed rounds', 'Write `class TurnOrder` with constructor `TurnOrder(java.util.List<String> players)`, `String next()` (whose turn it is; they then go to the end), `void skip(String player, int rounds)` (the player misses their next `rounds` turns) and `void leave(String player)`. `skip` calls add up. `next` throws `IllegalStateException` if nobody is left; unknown players give `IllegalArgumentException`.', `class TurnOrder {
    private final java.util.List<String> players;
    private int i = 0;
    TurnOrder(java.util.List<String> players) { this.players = new java.util.ArrayList<>(players); }
    String next() { return players.get(i++ % players.size()); }
    void skip(String player, int rounds) { }
    void leave(String player) { players.remove(player); }
}`, `TurnOrder t = new TurnOrder(List.of("A", "B", "C"));
checkEq("A", t.next(), "1");
checkEq("B", t.next(), "2");
t.leave("B");
checkEq("C", t.next(), "nobody is skipped after leaving");
checkEq("A", t.next(), "round");
t.skip("C", 1);
checkEq("A", t.next(), "C misses one");
checkEq("C", t.next(), "C is back");
t.skip("A", 1); t.skip("A", 1);
checkEq("C", t.next(), "A misses 1");
checkEq("C", t.next(), "A misses 2");
checkEq("A", t.next(), "A is back");
try { t.skip("B", 1); check(false, "unknown"); } catch (IllegalArgumentException e) { check(true, "unknown"); }
try { t.leave("B"); check(false, "already gone"); } catch (IllegalArgumentException e) { check(true, "already gone"); }
TurnOrder all = new TurnOrder(List.of("X", "Y"));
all.skip("X", 2); all.skip("Y", 1);
checkEq("Y", all.next(), "everybody waits, the shorter wait ends first");
all.leave("X"); all.leave("Y");
try { all.next(); check(false, "empty"); } catch (IllegalStateException e) { check(true, "empty"); }`, `class TurnOrder {
    private final java.util.Deque<String> queue;
    private final java.util.Map<String, Integer> missing = new java.util.HashMap<>();
    TurnOrder(java.util.List<String> players) { this.queue = new java.util.ArrayDeque<>(players); }

    String next() {
        if (queue.isEmpty()) throw new IllegalStateException("no players");
        while (true) {
            String p = queue.poll();
            queue.add(p);
            int left = missing.getOrDefault(p, 0);
            if (left == 0) return p;
            missing.put(p, left - 1);
        }
    }
    void skip(String player, int rounds) {
        if (!queue.contains(player)) throw new IllegalArgumentException(player);
        missing.merge(player, rounds, Integer::sum);
    }
    void leave(String player) {
        if (!queue.remove(player)) throw new IllegalArgumentException(player);
        missing.remove(player);
    }
}`],
],
'lld-parking-lot': [
  ['m', 'Which entity is most often forgotten in the parking lot design?', ['The car', 'The floor', 'The gate', 'The ticket'], 3, 'It connects car, spot and time; without it the entry time has no proper place.'],
  ['m', 'Why is the entry time not a field of `Spot`?', ['Spots are records', 'It would need too much memory', 'Because of time zones', 'A spot has many stays, and the time belongs to one of them'], 3, 'The history of a spot consists of many tickets.'],
  ['m', 'What is the advantage of “free = contained in the set of free spots” over a boolean in the spot?', ['There is just one place that knows the fact', 'Booleans are slow', 'Sets need less memory', 'The spot can be null'], 0, 'Flag and set could contradict each other.'],
  ['m', 'What does `ConcurrentSkipListSet.pollFirst()` guarantee?', ['Fair order of the threads', 'It waits until an element is there', 'Two threads never receive the same element', 'It locks the whole set'], 2, 'Finding and removing are one atomic step; on an empty set it returns null.'],
  ['m', 'The comparator of a `TreeSet<Spot>` compares only the distance. What happens?', ['Two spots at the same distance count as one, and one is lost', 'A ClassCastException', 'The spots are sorted by id', 'Nothing special'], 0, 'A TreeSet uses compare() == 0 as equality.'],
  ['m', 'Why does `volatile boolean free` not solve the race at the last spot?', ['volatile is only allowed for int', 'volatile is slower than a lock', 'It works only on one CPU', 'Both threads can read “free” before one of them writes'], 3, 'Visibility does not make check and change one step.'],
  ['m', 'How is the started hour computed with whole numbers?', ['minutes / 60', '(minutes + 59) / 60', 'minutes % 60', 'Math.round(minutes / 60)'], 1, '60 gives 1, 61 gives 2.'],
  ['m', 'Which data type fits the fee?', ['double', 'float', 'long in cents', 'int in whole euros'], 2, 'Binary fractions cannot represent 0.10 exactly.'],
  ['m', 'How do you combine a daily cap and an hourly rate most flexibly?', ['One policy wraps the other', 'With an if in ParkingLot', 'By inheritance from ParkingLot', 'With two tickets'], 0, 'DailyCap(PerStartedHour): the decorator pattern for pure functions.'],
  ['m', 'A driver pays, stays another 40 minutes and goes to the exit. What is due?', ['Nothing, it was paid', 'The fee for 40 minutes as a new stay', 'The total for the entire stay minus the amount paid', 'A flat penalty'], 2, 'Otherwise every payment would open a new free or first hour.'],
  ['m', 'What is the right last step when leaving?', ['Check the payment', 'Release the spot', 'Look up the ticket', 'Print the bill'], 1, 'If it were released earlier, a new car could get a spot that is still occupied.'],
  ['m', 'A plate was marked as “inside”, but no spot was free. What must be done?', ['Nothing', 'Wait for a spot', 'Create a ticket without a spot', 'Take the mark back'], 3, 'Without compensation the car could never enter again.'],
  ['m', 'Why should `ParkingLot` not be a singleton?', ['Singletons are forbidden in Java', 'Tests and operators need several independent instances', 'They are slow', 'They cannot implement interfaces'], 1, 'Having one is a decision of the configuration, not of the class.'],
  ['m', 'How do you model a spot with a charging point?', ['As a further size in the enum', 'As a subclass of Vehicle', 'As a feature in a set in the spot', 'As a second parking lot'], 2, 'The property is independent of size.'],
  ['m', 'For which vehicle types are subclasses of `Vehicle` justified?', ['For each type', 'Only if they have behaviour of their own', 'Only for vans', 'Whenever there is an enum'], 1, 'Pure labels are values of an enum.'],
  ['m', 'Why does the `FeePolicy` not ask for the time itself?', ['The duration as a parameter makes it a pure, testable function', 'Instant.now() is not allowed in interfaces', 'The time zone is unknown', 'It would be too exact'], 0, 'The same input always gives the same price.'],
  ['m', 'What is the equivalent of `pollFirst()` when several servers share the free spots in Redis?', ['GET and SET', 'EXPIRE', 'ZPOPMIN on a sorted set', 'KEYS *'], 2, 'One command takes the smallest element atomically.'],
  ['m', 'Which SQL statement takes a spot safely?', ['SELECT, then UPDATE without a condition', 'UPDATE … SET taken_by = ? WHERE id = ? AND taken_by IS NULL, then check the row count', 'INSERT without a key', 'DELETE of all free spots'], 1, 'The condition and the change are one step; 0 rows means: somebody was faster.'],
  ['m', 'A car needs MEDIUM. In which order are the sizes searched?', ['LARGE, MEDIUM, SMALL', 'At random', 'Only LARGE', 'MEDIUM, then LARGE'], 3, 'So large spots remain free for vans as long as possible.'],
  ['m', 'Which invariant do you check after a load test?', ['free + occupied = total number, and all occupied spots are different', 'Every thread parked the same number of cars', 'The threads finished in order', 'No car was refused'], 0, 'This holds no matter how the threads were interleaved.'],
  ['o', `enum Size { SMALL, MEDIUM, LARGE }
public class Main {
    public static void main(String[] a) {
        for (Size s : Size.values())
            System.out.print((s.compareTo(Size.MEDIUM) >= 0) + " ");
    }
}`, ['true true false', 'false true true', 'false false true', 'true false false'], 1, 'A car fits MEDIUM and LARGE: comparison by order of declaration.'],
  ['o', `for (int m : new int[] {1, 59, 60, 61, 120}) System.out.print((m + 59) / 60 + " ");`, ['0 1 1 2 2', '1 1 2 2 3', '1 1 1 2 2', '1 1 1 1 2'], 2, 'Rounding up with whole numbers.'],
  ['o', `record Spot(String id, int distance) {}
public class Main {
    public static void main(String[] a) {
        java.util.TreeSet<Spot> free = new java.util.TreeSet<>(java.util.Comparator.comparingInt(Spot::distance));
        free.add(new Spot("A", 10));
        free.add(new Spot("B", 10));
        free.add(new Spot("C", 5));
        System.out.println(free.size() + " " + free.first().id() + " " + free.contains(new Spot("Z", 10)));
    }
}`, ['3 C false', '3 C true', '2 A false', '2 C true'], 3, 'B is swallowed, and even an unknown spot at distance 10 counts as contained.'],
  ['o', `double sum = 0;
for (int i = 0; i < 10; i++) sum += 0.1;
long cents = 0;
for (int i = 0; i < 10; i++) cents += 10;
System.out.println((sum == 1.0) + " " + (cents == 100));`, ['false true', 'true true', 'false false', 'true false'], 0, 'The double sum is 0.9999999999999999.'],
  ['o', `NavigableSet<Integer> free = new java.util.concurrent.ConcurrentSkipListSet<>(List.of(7, 3, 9));
System.out.println(free.pollFirst() + " " + free.pollFirst() + " " + free.pollFirst() + " " + free.pollFirst());`, ['7 3 9 null', '3 7 9 null', 'NoSuchElementException', '3 7 9 0'], 1, 'Sorted; on an empty set pollFirst returns null (first() would throw).'],
  ['o', `interface Fee { long of(long min); }
public class Main {
    static Fee hourly(long rate) { return m -> (m + 59) / 60 * rate; }
    static Fee cap(long max, Fee f) { return m -> Math.min(max, f.of(m)); }
    static Fee free(long n, Fee f) { return m -> m <= n ? 0 : f.of(m); }
    public static void main(String[] a) {
        Fee t = free(15, cap(1000, hourly(300)));
        System.out.println(t.of(15) + " " + t.of(16) + " " + t.of(61) + " " + t.of(600));
    }
}`, ['0 0 300 1000', '0 300 600 3000', '0 300 600 1000', '300 300 600 1000'], 2, 'Outside the free minutes, then the cap around the hourly rate.'],
  ['o', `Duration d = Duration.ofMinutes(1500);
System.out.println(d.toDays() + " " + d.minusDays(d.toDays()).toMinutes() + " " + d.toHours());`, ['1 60 25', '1 1500 25', '2 60 25', '1 60 1'], 0, '1500 minutes = 1 day and 60 minutes; toHours gives the whole duration in hours.'],
  ['o', `Set<String> inside = new HashSet<>();
boolean first = inside.add("KA-1");
boolean second = inside.add("KA-1");
inside.remove("KA-1");
boolean third = inside.add("KA-1");
System.out.println(first + " " + second + " " + third);`, ['true true true', 'true false false', 'false true false', 'true false true'], 3, 'add says whether the element is new: claim and check in one call.'],
  ['o', `Map<Integer, String> tickets = new java.util.concurrent.ConcurrentHashMap<>(Map.of(1, "A"));
int released = 0;
for (int scan = 0; scan < 3; scan++) if (tickets.remove(1, "A")) released++;
System.out.println(released + " " + tickets.size());`, ['3 0', '1 0', '1 1', '0 1'], 1, 'remove(key, value) succeeds once: the spot is released once.'],
  ['o', `long total = 0, paid = 0;
int[] payAt = {50, 70, 71, 200};
for (int m : payAt) {
    total = (m + 59) / 60 * 200;
    long due = total - paid;
    paid += due;
    System.out.print(due + " ");
}`, ['200 200 200 200', '200 400 400 800', '200 200 0 400', '200 200 0 800'], 2, 'Totals 200, 400, 400, 800: only the difference is due.'],
  ['o', `class Spot { boolean free = true; }
public class Main {
    public static void main(String[] args) {
        Spot s = new Spot();
        boolean aSees = s.free;
        boolean bSees = s.free;
        int tickets = 0;
        if (aSees) { s.free = false; tickets++; }
        if (bSees) { s.free = false; tickets++; }
        System.out.println(tickets + " " + s.free);
    }
}`, ['2 false', '1 false', '2 true', '1 true'], 0, 'The interleaving of check-then-act written out: two tickets for one spot.'],
  ['o', `Optional<String> spot = Optional.empty();
String text = spot.map(s -> "spot " + s).orElse("full");
Optional<String> other = Optional.of("1-02");
System.out.println(text + ", " + other.map(s -> "spot " + s).orElse("full"));`, ['spot null, spot 1-02', 'full, 1-02', 'NoSuchElementException', 'full, spot 1-02'], 3, 'map is skipped on an empty Optional.'],
  ['t', 'Walk through your design of a parking lot in two minutes.', 'After clarifying the requirements I have five types. Spot is a value with id, size and distance. SpotPool keeps the free spots in one sorted set per size and hands out each spot exactly once. Ticket is the central entity: plate, spot, entry time and payments. FeePolicy is a pure function from duration to cents. ParkingLot coordinates enter, pay and exit.\nWhen a car enters, I first claim the plate, then take the nearest fitting spot atomically, and create the ticket. If nothing is free, I take the claim back and refuse. At the exit the order is: check the payment, remove the ticket, release the spot. The clock is injected, so that tariffs and grace periods can be tested. New tariffs and allocation rules are further implementations of the two interfaces.'],
  ['t', 'Two cars arrive at two gates at the same time and one spot is left. What happens in your code?', 'Both threads call take on the pool. Inside, a ConcurrentSkipListSet with pollFirst finds and removes the nearest spot in one atomic step. One thread receives the spot, the other null and thus an empty Optional: this car is refused, and its claimed plate is released again. There is no moment at which a spot has been found but is still visible to others.\nThe wrong version would be to look for a free spot first and mark it afterwards. Both threads can see it free before one of them marks it; volatile does not change that. As an alternative to the concurrent set I can put a lock around searching and marking. It is simple and fast enough for a gate. With several servers the same step is done by the database with a conditional update.'],
  ['t', 'How do you design the calculation of fees so that it can be changed?', 'I define an interface FeePolicy with one method that turns vehicle type and duration into an amount in cents. It has no state and does not ask for the time itself, so I can check it with a table of examples, in particular at the boundaries 15, 16, 60 and 61 minutes.\nSingle rules are small classes that wrap each other: free minutes around a daily cap around an hourly rate. A weekend tariff is another policy that chooses between two others by date; then the interface needs entry and exit time instead of just the duration. ParkingLot receives the finished policy in its constructor. When the tariff changes, running stays keep the old one, if the ticket remembers which policy was valid at the entry.'],
  ['t', 'How do you find the nearest free spot efficiently?', 'I keep a TreeSet, or its concurrent counterpart, for each size, sorted by distance and then by id. Taking and returning cost O(log n). For a vehicle I look through the sizes from the needed one upwards, so that bigger spots are only used when no fitting one is left. The id in the comparator is essential, because a TreeSet treats elements with comparison result 0 as equal and would otherwise lose spots at the same distance.\nWith several gates “nearest” depends on the gate. Then I either keep a sorted set per gate and remove a spot from all of them under a lock, or I simply search the free spots. For a few hundred spots and a car every few seconds the linear search is entirely sufficient, and I say so instead of building an index nobody needs.'],
  ['t', 'What happens when somebody pays but leaves much later?', 'Payment and exit are separate events. The ticket remembers how much has been paid and when. At the exit I check whether the payment lies at most 15 minutes in the past. If so, the car may leave even if a new hour has begun in the meantime.\nIf the period has passed, I calculate the fee for the entire stay from entry until now and subtract the amount already paid. The rest is due. It would be wrong to regard the time since payment as a new stay, since then free minutes and the daily cap would start again and people could save money by paying every quarter of an hour. The formula total minus paid works for any number of payments and gives zero if nothing more is owed.'],
  ['t', 'Why is the parking lot not a singleton?', 'The fact that a company runs one lot today is a statement about the configuration, not about the class. With a singleton every test uses the same object, so that tests influence each other and depend on their order. Tariff, clock and spots could no longer be passed in through the constructor in a clean way.\nI create one instance at the start of the application, in main or by the Spring container, and give it to the gates. Then there is in fact just one, but the code does not depend on it. When the operator opens a second lot, I create another object. The pattern answers the question “how do I prevent a second instance?”, and nobody asked it here.'],
  ['t', 'How do you test the parking lot?', 'I test the tariff alone with a table of durations and amounts, with emphasis on the boundaries. For the allocation I check: nearest first, bigger spot as a reserve, a van is refused although small spots are free, and after a refusal the same car can enter once a spot becomes free. For the exit: unpaid, within the grace period, after it, and the same ticket twice. The clock is a variable that I move forward.\nFor concurrency I let many threads park more cars than there are spots, all started by a latch. Afterwards there must be exactly as many tickets as spots, all spot ids must be different, and after everybody has left, all spots must be free again. In addition I force the critical interleaving in the naive version with a barrier in order to show the error reliably.'],
  ['t', 'How would the system look with several entrances, each a computer of its own?', 'The shared truth must then lie outside the individual computers. The simplest option is a database table of spots with the column taken_by. Taking a spot is an update with the condition that the column is still empty, and the number of changed rows says whether it worked. If not, I try the next spot. In PostgreSQL, select … for update skip locked gives different spots to different gates directly.\nAlternatively Redis holds the free spots in a sorted set per size, and ZPOPMIN takes the nearest one atomically. Then I must think about what happens if a gate fails between taking the spot and storing the ticket: an entry with an expiry time or a regular comparison of tickets and spots repairs this. The interface SpotPool remains, so the rest of the code does not change.'],
  ['t', 'How do you extend the design with reservations?', 'A reservation is a promise for a period of time. In the simple form a spot is held from a certain time, similar to a cinema seat: the pool gets a third state, held until a point in time, and an expired hold releases the spot. The plate is stored with it, and on entry I first look for a reservation for this plate.\nIf reservations are made for days ahead, I do not assign a particular spot but reduce the capacity per size and time window. On arrival the car gets any spot of this size. For this I keep a few spots back, since others may stay longer than planned. This is the same model as with hotel rooms: sell the type, assign the concrete number only on arrival.'],
  ['t', 'Which mistakes do you notice most often in solutions to this exercise?', 'Many classes without behaviour: Car, Van, Motorbike, ParkingFloor with getters only, while allocation and pricing are not worked out. The entry time is stored in the vehicle or the spot. The lot is a singleton, and the tariff is a chain of ifs in the exit. Amounts are of type double.\nIn the area of concurrency: a boolean per spot that is checked and set separately, or a lock per spot although the search runs over many. Compensation is missing if no spot is found. When leaving, the spot is released before the payment has been checked, or twice when the ticket is scanned twice. And the comparator of the sorted set compares only the distance, so that spots disappear silently.'],
  ['c', 'Spot allocator', 'Write `class Allocator` with constructor `Allocator(java.util.Map<String, int[]> spots)` (id → `{size, distance}`), `String take(int size)` and `void release(String id)`. `take` chooses among the free spots with at least this size: smallest size first, then smallest distance, then smallest id; `null` if none. `release` of a spot that is unknown or not taken throws `IllegalStateException`.', `class Allocator {
    private final java.util.Map<String, int[]> spots;
    private final java.util.Set<String> free;
    Allocator(java.util.Map<String, int[]> spots) { this.spots = spots; this.free = new java.util.TreeSet<>(spots.keySet()); }
    String take(int size) {
        for (String id : free) if (spots.get(id)[0] >= size) { free.remove(id); return id; }
        return null;
    }
    void release(String id) { free.add(id); }
}`, `Allocator a = new Allocator(Map.of("A", new int[] {3, 1}, "B", new int[] {2, 9}, "C", new int[] {2, 4}, "D", new int[] {2, 4}, "E", new int[] {1, 0}));
checkEq("C", a.take(2), "smallest size, then distance, then id");
checkEq("D", a.take(2), "same distance is not lost");
checkEq("B", a.take(2), "farther, but the right size");
checkEq("A", a.take(2), "bigger one as a reserve");
checkEq(null, a.take(2), "too small ones do not count");
checkEq("E", a.take(1), "small");
a.release("D");
checkEq(null, a.take(3), "D is too small");
checkEq("D", a.take(1), "D as a reserve");
a.release("B");
try { a.release("B"); check(false, "twice"); } catch (IllegalStateException e) { check(true, "twice"); }
try { a.release("Z"); check(false, "unknown"); } catch (IllegalStateException e) { check(true, "unknown"); }
checkEq("B", a.take(2), "only once in the set");
checkEq(null, a.take(1), "empty");`, `class Allocator {
    private record Spot(int size, int distance, String id) {}
    private final java.util.Map<String, Spot> all = new java.util.HashMap<>();
    private final java.util.TreeSet<Spot> free = new java.util.TreeSet<>(
            java.util.Comparator.comparingInt(Spot::size).thenComparingInt(Spot::distance).thenComparing(Spot::id));

    Allocator(java.util.Map<String, int[]> spots) {
        spots.forEach((id, v) -> all.put(id, new Spot(v[0], v[1], id)));
        free.addAll(all.values());
    }
    String take(int size) {
        Spot s = free.ceiling(new Spot(size, Integer.MIN_VALUE, ""));
        if (s == null) return null;
        free.remove(s);
        return s.id();
    }
    void release(String id) {
        Spot s = all.get(id);
        if (s == null || !free.add(s)) throw new IllegalStateException("not taken: " + id);
    }
}`],
  ['c', 'Tariff by wrapping', 'Given `interface Fee { long cents(long minutes); }`. Write `class Fees` with static methods `Fee perStarted(int unitMinutes, long cents)`, `Fee free(long minutes, Fee base)` (up to and including these minutes free, afterwards the full base price) and `Fee dailyCap(long cap, Fee base)` (at most `cap` per full or started 24 h; every new day begins again with the base tariff). 0 minutes cost 0.', `interface Fee { long cents(long minutes); }
class Fees {
    static Fee perStarted(int unitMinutes, long cents) { return m -> m / unitMinutes * cents; }
    static Fee free(long minutes, Fee base) { return m -> base.cents(m - minutes); }
    static Fee dailyCap(long cap, Fee base) { return m -> Math.min(cap, base.cents(m)); }
}`, `Fee h = Fees.perStarted(60, 200);
checkEq(0L, h.cents(0), "0 minutes");
checkEq(200L, h.cents(1), "started");
checkEq(200L, h.cents(60), "exactly one hour");
checkEq(400L, h.cents(61), "second hour");
checkEq(150L, Fees.perStarted(20, 50).cents(41), "other unit");
Fee f = Fees.free(15, h);
checkEq(0L, f.cents(15), "limit is free");
checkEq(200L, f.cents(16), "then the full price");
Fee c = Fees.dailyCap(1200, h);
checkEq(1200L, c.cents(600), "cap");
checkEq(1200L, c.cents(1440), "exactly one day");
checkEq(1400L, c.cents(1441), "second day begins");
checkEq(3600L, c.cents(3 * 1440), "three days");
checkEq(2400L, Fees.free(30, c).cents(1440 + 700), "combined");`, `interface Fee { long cents(long minutes); }
class Fees {
    static Fee perStarted(int unitMinutes, long cents) { return m -> (m + unitMinutes - 1) / unitMinutes * cents; }
    static Fee free(long minutes, Fee base) { return m -> m <= minutes ? 0 : base.cents(m); }
    static Fee dailyCap(long cap, Fee base) {
        return m -> m / 1440 * cap + Math.min(cap, base.cents(m % 1440));
    }
}`],
  ['c', 'Ticket with grace period', 'Write `class Stay` with constructor `Stay(long entryMinute, long centsPerStartedHour, long graceMinutes)`, `long due(long now)`, `long pay(long now)` (pays everything due and returns it) and `boolean leave(long now)`. Leaving is allowed if nothing is due or if the last payment is at most `graceMinutes` old. After a successful `leave` every further call of any method throws `IllegalStateException`.', `class Stay {
    private long since; private final long rate, grace;
    Stay(long entryMinute, long centsPerStartedHour, long graceMinutes) { since = entryMinute; rate = centsPerStartedHour; grace = graceMinutes; }
    long due(long now) { return (now - since + 59) / 60 * rate; }
    long pay(long now) { long d = due(now); since = now; return d; }
    boolean leave(long now) { return due(now) == 0; }
}`, `Stay s = new Stay(1000, 200, 15);
checkEq(0L, s.due(1000), "just arrived");
checkEq(400L, s.due(1100), "100 minutes");
check(!s.leave(1100), "unpaid");
checkEq(400L, s.pay(1100), "pays two hours");
checkEq(0L, s.pay(1110), "still in the second hour");
checkEq(200L, s.due(1125), "third hour has begun");
check(!s.leave(1126), "the last payment is 16 minutes old");
checkEq(200L, s.pay(1126), "only the difference");
check(s.leave(1141), "exactly 15 minutes");
try { s.leave(1141); check(false, "gone"); } catch (IllegalStateException e) { check(true, "gone"); }
try { s.due(1141); check(false, "gone too"); } catch (IllegalStateException e) { check(true, "gone too"); }
Stay t = new Stay(0, 200, 15);
t.pay(10);
check(t.leave(60), "grace over, but nothing is due");
Stay u = new Stay(0, 200, 15);
u.pay(55);
checkEq(200L, u.due(65), "new hour");
check(u.leave(65), "within the grace period");`, `class Stay {
    private final long entry, rate, grace;
    private long paid, paidAt;
    private boolean hasPaid, gone;
    Stay(long entryMinute, long centsPerStartedHour, long graceMinutes) { entry = entryMinute; rate = centsPerStartedHour; grace = graceMinutes; }

    long due(long now) {
        if (gone) throw new IllegalStateException("already left");
        return (now - entry + 59) / 60 * rate - paid;
    }
    long pay(long now) {
        long d = due(now);
        paid += d;
        paidAt = now;
        hasPaid = true;
        return d;
    }
    boolean leave(long now) {
        boolean ok = due(now) == 0 || hasPaid && now - paidAt <= grace;
        if (ok) gone = true;
        return ok;
    }
}`],
],
'lld-bookmyshow': [
  ['m', 'What is wrong with a field `boolean booked` in the class `Seat` of a hall?', ['Booleans are not thread-safe', 'It needs a getter', 'Nothing', 'The seat would be booked for all shows'], 3, 'The state belongs to the pair of show and seat.'],
  ['m', 'What distinguishes a hold from a booking?', ['It has an end time', 'It does not block others', 'It is stored in the browser', 'It contains only one seat'], 0, 'Until then it is exclusive like a booking; afterwards the seat is free by itself.'],
  ['m', 'What does lazy expiry mean?', ['A timer per seat', 'The hold is deleted at night', 'The user is asked', 'The end time is compared whenever the seat is looked at'], 3, 'No thread and no event is needed; it is right even after a restart.'],
  ['m', 'Why is the payment not carried out inside the lock?', ['The lock would be held for minutes', 'Locks forbid network access', 'Payments are not thread-safe', 'It would be charged twice'], 0, 'All other users of the show would wait for one person.'],
  ['m', 'User 1 locks F7 then F8, user 2 locks F8 then F7. What can happen?', ['Both get both seats', 'A deadlock', 'A lost update', 'Nothing'], 1, 'Each holds what the other wants. The cure is a common order.'],
  ['m', 'Which granularity of lock is a sensible default here?', ['Global', 'Per user', 'Per show', 'Per cinema chain'], 2, 'It covers the invariant exactly, and shows are independent of each other.'],
  ['m', 'Three seats are wanted and the UPDATE changes two rows. What do you do?', ['Commit and offer two seats', 'Repeat until three are changed', 'Commit and search for the third', 'Rollback'], 3, 'All or nothing: the two rows return to their earlier state.'],
  ['m', 'The payment provider sends the same notification twice. What must confirm do?', ['Return the same result again', 'Throw an exception', 'Create a second booking', 'Refund the money'], 0, 'Same payment id, same answer: idempotent.'],
  ['m', 'A second, different payment arrives for an already booked hold. What is right?', ['Ignore it', 'Refund the second payment', 'Extend the booking', 'Cancel the booking'], 1, 'The user has paid twice; the status alone would hide it.'],
  ['m', 'When is the price of the seats fixed?', ['When the ticket is printed', 'When the film starts', 'At the hold', 'At every display anew'], 2, 'The user pays what was displayed, even if the tariff changes meanwhile.'],
  ['m', 'What is the danger of a `SELECT` for free seats followed by an unconditional `UPDATE`?', ['Check-then-act: someone else may take the seat in between', 'Two statements are too slow', 'SELECT locks the table', 'None'], 0, 'The condition must be part of the UPDATE, or the rows must be locked.'],
  ['m', 'Which clock decides whether a hold has expired?', ['That of the browser', 'That of the payment provider', 'That of the server or the database', 'The mean of all'], 2, 'The countdown in the browser is only a display.'],
  ['m', 'May the seat plan come from a cache that is two seconds old?', ['No, never', 'Yes, because the hold decides with the exact state', 'Only for the first row', 'Only without payment'], 1, 'An outdated plan leads at worst to a refused hold.'],
  ['m', 'What does a waiting room do at the start of sales for a big premiere?', ['It enlarges the hall', 'It replaces the holds', 'It lets users in at a pace the system can bear', 'It sorts users by price'], 2, 'It protects the database from the rush.'],
  ['m', 'Which Redis command takes a seat for five minutes if it is free?', ['SET key user NX PX 300000', 'GET key', 'INCR key', 'EXPIRE key 300000'], 0, 'NX: only if absent; PX: end time in milliseconds.'],
  ['m', 'Which test finds deadlocks between seats most likely?', ['Many users, each with one seat', 'One user with many seats', 'Two users one after the other', 'Overlapping pairs in both orders'], 3, 'Only opposite orders on common seats can block each other.'],
  ['m', 'What does “check all, then take all” prevent?', ['Expired holds', 'Half-completed holds', 'Double payments', 'Wrong prices'], 1, 'If the third seat is missing, the first two were never touched.'],
  ['m', 'When should the confirmation e-mail be sent?', ['Before the payment', 'Inside the lock of the show', 'After the commit, for example through an outbox', 'When the hold is created'], 2, 'An e-mail cannot be rolled back, and it must not block anything.'],
  ['m', 'Why does `confirm` return `REFUND` instead of only throwing an exception?', ['Exceptions are slow', 'Late payment is an expected case with a necessary follow-up action', 'Java cannot throw there', 'The user should not know'], 1, 'The caller must handle the result; a logged exception returns no money.'],
  ['m', 'Which primary key does the table of seat states need?', ['(seat)', '(show_id)', '(user_id, seat)', '(show_id, seat)'], 3, 'Exactly one row per seat and show.'],
  ['o', `Instant end = Instant.parse("2026-12-22T18:05:00Z");
Instant a = end.minusSeconds(1), b = end, c = end.plusSeconds(1);
System.out.println(a.isBefore(end) + " " + b.isBefore(end) + " " + c.isBefore(end));`, ['true true false', 'true false false', 'false true true', 'true false true'], 1, 'At exactly the end time isBefore is false: the hold has expired.'],
  ['o', `Map<String, String> owner = new TreeMap<>(Map.of("F9", "Ravi"));
List<String> want = List.of("F7", "F8", "F9");
boolean ok = true;
for (String s : want) {
    if (owner.putIfAbsent(s, "Asha") != null) { ok = false; break; }
}
System.out.println(ok + " " + owner);`, ['false {F9=Ravi}', 'true {F7=Asha, F8=Asha, F9=Asha}', 'false {F7=Asha, F8=Asha, F9=Ravi}', 'false {F7=Asha, F8=Asha, F9=Asha}'], 2, 'Taking one by one without giving back leaves half a hold.'],
  ['o', `Map<String, String> owner = new TreeMap<>(Map.of("F9", "Ravi"));
List<String> want = List.of("F7", "F8", "F9");
if (want.stream().noneMatch(owner::containsKey)) want.forEach(s -> owner.put(s, "Asha"));
System.out.println(owner);`, ['{F9=Ravi}', '{F7=Asha, F8=Asha, F9=Ravi}', '{}', '{F7=Asha, F8=Asha, F9=Asha}'], 0, 'First check all, then take all: nothing has changed.'],
  ['o', `class Hold { String status = "HELD"; }
public class Main {
    public static void main(String[] a) {
        Hold h = new Hold();
        java.util.Map<String, Hold> bySeat = new java.util.TreeMap<>();
        bySeat.put("A1", h);
        bySeat.put("A2", h);
        h.status = "BOOKED";
        System.out.println(bySeat.get("A1").status + " " + bySeat.get("A2").status);
    }
}`, ['HELD HELD', 'BOOKED HELD', 'HELD BOOKED', 'BOOKED BOOKED'], 3, 'Both seats refer to the same object, so their state cannot diverge.'],
  ['o', `Map<String, String> paid = new HashMap<>();
String[] calls = {"P1", "P1", "P2"};
for (String p : calls) {
    String first = paid.putIfAbsent("hold12", p);
    System.out.print((first == null || first.equals(p) ? "BOOKED" : "REFUND") + " ");
}`, ['BOOKED REFUND REFUND', 'BOOKED BOOKED REFUND', 'BOOKED BOOKED BOOKED', 'REFUND BOOKED BOOKED'], 1, 'The same payment gets the same answer, another one is refunded.'],
  ['o', `Set<String> seats = new TreeSet<>(List.of("A10", "A2", "A1"));
System.out.println(seats);`, ['[A1, A2, A10]', '[A10, A2, A1]', '[A1, A10, A2]', '[A10, A1, A2]'], 2, 'Strings are sorted by character. As a lock order this is fine, for display it is not.'],
  ['o', `long price = 30000;
Supplier<Long> live = new Supplier<>() { long p = price; public Long get() { return p; } };
long tariff = price;
tariff = 35000;
System.out.println(live.get() + " " + tariff);`, ['30000 35000', '35000 35000', '30000 30000', '35000 30000'], 0, 'The hold copied the price; the later change of the tariff does not matter.'],
  ['o', `class Seats {
    private int free = 2;
    synchronized boolean take(int n) {
        if (n > free) return false;
        free -= n;
        return true;
    }
}
public class Main {
    public static void main(String[] a) throws Exception {
        Seats s = new Seats();
        var wins = new java.util.concurrent.atomic.AtomicInteger();
        Thread[] ts = new Thread[10];
        for (int i = 0; i < 10; i++) { ts[i] = new Thread(() -> { if (s.take(1)) wins.incrementAndGet(); }); ts[i].start(); }
        for (Thread t : ts) t.join();
        System.out.println(wins.get() + " " + s.take(1));
    }
}`, ['10 false', '2 true', 'It differs from run to run', '2 false'], 3, 'Who wins is open, but exactly two do.'],
  ['o', `List<String> row = List.of("x", ".", ".", "x", ".", ".", ".", "x");
int best = 0, run = 0, at = -1;
for (int i = 0; i < row.size(); i++) {
    run = row.get(i).equals(".") ? run + 1 : 0;
    if (run > best) { best = run; at = i - run + 1; }
}
System.out.println(best + " from " + at);`, ['2 from 1', '3 from 6', '3 from 4', '5 from 1'], 2, 'The longest free block of the row starts at index 4.'],
  ['o', `enum S { HELD, BOOKED }
public class Main {
    static boolean blocks(S s, int now, int end) { return s == S.BOOKED || s == S.HELD && now < end; }
    public static void main(String[] a) {
        System.out.println(blocks(S.HELD, 5, 5) + " " + blocks(S.BOOKED, 9, 5) + " " + blocks(S.HELD, 4, 5));
    }
}`, ['true true true', 'false true true', 'false false true', 'true false true'], 1, 'A booking does not expire; a hold ends exactly at its end time.'],
  ['o', `String marks = String.join(",", Collections.nCopies(3, "?"));
System.out.println("seat IN (" + marks + ")");`, ['seat IN (?,?,?)', 'seat IN (???)', 'seat IN (?,?,?,)', 'seat IN (3)'], 0, 'One placeholder per seat; the values are never put into the text.'],
  ['o', `Map<String, Integer> prices = Map.of("gold", 300, "silver", 180);
List<String> cats = List.of("gold", "gold", "silver");
int sum = cats.stream().mapToInt(prices::get).sum();
System.out.println(sum + " " + (sum - sum * 10 / 100));`, ['480 432', '780 770', '780 78', '780 702'], 3, 'Ten per cent off 780 leaves 702.'],
  ['t', 'Which classes does your design contain, and why is the seat modelled twice?', 'The catalogue contains Movie, Cinema, Hall and Seat; these are master data that hardly change. Show connects a film, a hall, a time and prices. Each show has a seat map which records for every seat whether and by which hold it is taken. Hold contains the user, the seats, the price, the end time and the status, and becomes a booking when paid.\nThe seat of the hall describes a piece of furniture: row, number, category. Whether it is taken is a statement about a particular show. If the state were in the seat itself, a booking at 18:00 would also block the show at 21:00. In the database this gives a table with the key of show and seat, and precisely this row is the point where two users compete.'],
  ['t', 'How do you prevent two users from buying the same seat?', 'By a single atomic step that checks and takes. In one process it is a lock per show: under it I check whether all wanted seats are free, and only then enter the hold for all of them. The step takes microseconds, contains no network access, and other shows are not affected.\nWith several servers the database takes on this role. I run an UPDATE that only affects rows that are free or whose hold has expired, and compare the number of changed rows with the number of seats wanted. If it is smaller, I roll back. A SELECT beforehand is only for display and never a basis for the decision, because the state can change between the two statements. The primary key of show and seat makes sure that there is just one row for each seat.'],
  ['t', 'Why do you need a hold, and how does it end?', 'Between choosing and paying lie minutes. If I booked immediately, seats would remain blocked by users who never pay. If I reserved nothing, two users could pay for one seat. A database lock over this period would keep connections and other users waiting. The hold is an entry that excludes others and has an end time.\nIt ends in three ways: by a booking, by cancellation, or by time. For the last one I do not need a timer. Whoever looks at a seat compares the end time with the server’s clock and treats an expired hold as free. That is right even after a restart. A periodic job may tidy up old entries and inform displays, but the correctness does not depend on it.'],
  ['t', 'What happens if the payment arrives after the hold has expired?', 'Then there are two cases, and I examine them under the lock. If nobody else has taken the seats, I complete the booking: the customer has paid, and nobody is harmed. If at least one seat has a new holder, the booking is impossible, and the method returns REFUND, whereupon the money is sent back automatically and the customer is informed.\nTo make this rare, the hold lasts somewhat longer than the payment page allows. It is even better to only authorise the amount first, then book the seats, and capture it afterwards; if booking fails, the authorisation is released, and no money has moved. What is important is that this is an expected result in the interface and not an exception that ends up in a log file.'],
  ['t', 'What does idempotency mean for the confirmation, and how do you implement it?', 'Idempotent means that repeating the call has the same effect as calling once. Payment providers repeat their notification until they receive an answer, and networks lose answers. Without precautions a repetition would create a second booking or, worse, a refund because the hold is no longer in the state HELD.\nI store the payment id in the booking. If a confirmation arrives for a booked hold, I compare: same id means a repetition, so I return the original result. A different id means that the customer paid twice, so the second payment is refunded. In the database a unique constraint on the payment id secures this additionally when two notifications arrive on different servers at the same time.'],
  ['t', 'Compare a lock per show with a lock per seat.', 'The lock per show corresponds exactly to the rule I want to protect: no seat twice within this show, and several seats all or nothing. Under one lock both are trivial. As the critical section only takes microseconds, thousands of attempts per second are possible, and shows do not influence each other.\nLocks per seat allow more parallelism within a show, but a hold needs several of them. If one user locks F7 and then F8 and another one the reverse, both wait forever. This is avoided by always locking in sorted order. In addition there are more objects and more code. I would only change to it if a measurement showed the lock per show to be the bottleneck; in practice it is usually the reading of seat plans or the database.'],
  ['t', 'How would you handle ten million users at the start of sales for a big event?', 'I separate reading and writing. Search and seat plan come from caches and may be a few seconds old. In front of the booking there is a waiting room: users receive a number and are admitted at a rate that the booking path can bear. This limits the load no matter how many come, and it is fairer than letting requests fail at random.\nHolds and confirmations are partitioned by show, since they only compete within a show. The hold itself can lie in Redis with an expiry time, the booking always in the database. In addition there is a limit per user against bots. The logic of the hold stays as it is; what is added is distribution, protection against overload, and a plan for what happens if one part fails.'],
  ['t', 'How do you test this system?', 'With an injected clock I test the course of time without waiting: a hold blocks at 4:59 and no longer at 5:00; an expired one can be taken by someone else; late payment with an untouched seat gives a booking, with a seat gone a refund. Further tests: a failed attempt on three seats leaves none taken, a repeated confirmation, a second payment, too many seats, an unknown seat.\nFor concurrency many users start at the same time with overlapping pairs, half of them in reverse order, so that deadlocks can appear. Afterwards I check invariants: no seat has two owners, every winner has all their seats, the number of seats sold matches. A time limit reveals a deadlock. For the SQL version I run the same test with a real database.'],
  ['t', 'How do you model prices, discounts and fees?', 'I define a PricePolicy as a pure function of seat category, show and user, which returns an amount in cents. Discounts such as an early-bird offer or a voucher wrap a policy or are applied as a list of rules in a defined order, since a percentage before or after a fixed amount makes a difference.\nThe result is calculated at the hold and stored line by line: base price, discount, fee, tax. From then on nothing is recalculated. The customer pays what was displayed, and the bill remains the same even if the tariff is changed the next day. The voucher itself is a limited resource: its use is reserved together with the hold and released again when the hold expires.'],
  ['t', 'Which extensions do you expect, and how does the design react?', 'Cancelling a booking: a new status and a refund rule depending on the time before the show; the seats are free again because the booking no longer blocks. A rule against single gaps: a check at the hold that sees the plan and the wanted seats. Automatic choice of the best seats: a SeatFinder that looks for a contiguous block and then uses the ordinary hold; if this fails, it searches again.\nNotifications come from an event after the commit, stored in an outbox so that none is lost. Food with the ticket becomes further lines in the hold. In all these cases Show and the core of the seat map stay unchanged. If I had to change the atomic step for one of them, I would become suspicious.'],
  ['c', 'Seat map with expiring holds', 'Write `class Seats` with constructor `Seats(java.util.List<String> ids, long holdSeconds)`, `int hold(java.util.List<String> seats, long now)` (hold number from 1, or −1 if any seat is taken or unknown; then nothing changes), `boolean book(int hold, long now)` (true if the hold is still active or already booked) and `java.util.List<String> free(long now)` in the original order. A hold ends exactly at `now + holdSeconds`.', `class Seats {
    private final java.util.List<String> ids;
    private final java.util.Map<String, Integer> taken = new java.util.HashMap<>();
    private int next = 1;
    Seats(java.util.List<String> ids, long holdSeconds) { this.ids = ids; }
    int hold(java.util.List<String> seats, long now) {
        for (String s : seats) { if (taken.containsKey(s)) return -1; taken.put(s, next); }
        return next++;
    }
    boolean book(int hold, long now) { return true; }
    java.util.List<String> free(long now) { return ids.stream().filter(s -> !taken.containsKey(s)).toList(); }
}`, `Seats s = new Seats(List.of("B2", "A1", "A2", "A3"), 300);
checkEq(1, s.hold(List.of("A1", "A2"), 0), "first hold");
checkEq(List.of("B2", "A3"), s.free(0), "original order");
checkEq(-1, s.hold(List.of("A3", "A2"), 10), "A2 is taken");
checkEq(List.of("B2", "A3"), s.free(10), "A3 was not touched");
checkEq(-1, s.hold(List.of("B2", "Z9"), 10), "unknown seat");
check(s.free(10).contains("B2"), "B2 was not touched");
checkEq(List.of("B2", "A3"), s.free(299), "still held");
checkEq(4, s.free(300).size(), "ended exactly at 300");
check(!s.book(1, 300), "too late");
checkEq(2, s.hold(List.of("A2"), 300), "free again");
check(s.book(2, 599), "in time");
check(s.book(2, 9999), "repeated confirmation");
checkEq(List.of("B2", "A1", "A3"), s.free(100000), "booked for good");
check(!s.book(1, 301), "the old hold does not come back");`, `class Seats {
    private record Hold(java.util.List<String> seats, long end) {}
    private final java.util.List<String> ids;
    private final long holdSeconds;
    private final java.util.List<Hold> holds = new java.util.ArrayList<>();
    private final java.util.Set<Integer> booked = new java.util.HashSet<>();
    private final java.util.Map<String, Integer> bySeat = new java.util.HashMap<>();
    Seats(java.util.List<String> ids, long holdSeconds) { this.ids = ids; this.holdSeconds = holdSeconds; }

    private boolean active(int no, long now) { return booked.contains(no) || now < holds.get(no - 1).end(); }
    private boolean isFree(String s, long now) {
        Integer no = bySeat.get(s);
        return no == null || !active(no, now);
    }
    int hold(java.util.List<String> seats, long now) {
        for (String s : seats) if (!ids.contains(s) || !isFree(s, now)) return -1;
        holds.add(new Hold(java.util.List.copyOf(seats), now + holdSeconds));
        for (String s : seats) bySeat.put(s, holds.size());
        return holds.size();
    }
    boolean book(int no, long now) {
        if (!active(no, now)) return false;
        booked.add(no);
        return true;
    }
    java.util.List<String> free(long now) { return ids.stream().filter(s -> isFree(s, now)).toList(); }
}`],
  ['c', 'Best block in a row', 'Write `class Finder` with `static int best(String row, int n)`. `row` contains `.` (free) and `x` (taken). Return the start index of a block of `n` free neighbouring seats whose centre is closest to the centre of the row; with equal distance the smaller index; −1 if there is none.', `class Finder {
    static int best(String row, int n) { return row.indexOf(".".repeat(n)); }
}`, `checkEq(4, Finder.best("..........", 2), "centre of the row");
checkEq(3, Finder.best("..........", 3), "tie: smaller index");
checkEq(-1, Finder.best("x.x.x", 2), "no block");
checkEq(2, Finder.best("....x....", 2), "2 and 5 are equally far");
checkEq(6, Finder.best("..xxxx..xx", 2), "right block is closer");
checkEq(0, Finder.best("...", 3), "exactly the row");
checkEq(-1, Finder.best("..", 3), "row too short");`, `class Finder {
    static int best(String row, int n) {
        int best = -1, bestDistance = Integer.MAX_VALUE;
        for (int i = 0; i + n <= row.length(); i++) {
            if (row.substring(i, i + n).indexOf('x') >= 0) continue;
            int distance = Math.abs(2 * i + n - row.length());
            if (distance < bestDistance) { bestDistance = distance; best = i; }
        }
        return best;
    }
}`],
  ['c', 'Locks in a fixed order', 'Write `class SeatLocks` with constructor `SeatLocks(int seats)` and `boolean take(int user, int... seats)`: all or nothing, thread-safe, with **one lock per seat** and no deadlock, whatever order the caller uses. Duplicate numbers in one call count once. Also `int owner(int seat)` (0 = free).', `class SeatLocks {
    private final int[] owner;
    SeatLocks(int seats) { owner = new int[seats]; }
    boolean take(int user, int... seats) {
        for (int s : seats) { if (owner[s] != 0) return false; owner[s] = user; }
        return true;
    }
    int owner(int seat) { return owner[seat]; }
}`, `SeatLocks s = new SeatLocks(6);
check(s.take(1, 3, 2), "free");
check(!s.take(2, 4, 3), "3 is taken");
checkEq(0, s.owner(4), "4 was not touched");
check(s.take(3, 5, 5), "duplicate counts once");
checkEq(3, s.owner(5), "owner");
SeatLocks big = new SeatLocks(40);
int[] wins = new int[8];
Thread[] ts = new Thread[8];
for (int t = 0; t < 8; t++) {
    int id = t;
    ts[t] = new Thread(() -> {
        for (int i = 0; i < 39; i++) {
            boolean up = id % 2 == 0;
            if (big.take(id + 1, up ? i : i + 1, up ? i + 1 : i)) wins[id]++;
        }
    });
    ts[t].setDaemon(true);
}
for (Thread t : ts) t.start();
for (Thread t : ts) { t.join(5000); check(!t.isAlive(), "no deadlock"); }
int[] have = new int[9];
for (int i = 0; i < 40; i++) have[big.owner(i)]++;
for (int t = 0; t < 8; t++) checkEq(2 * wins[t], have[t + 1], "every winner has both seats");`, `class SeatLocks {
    private final int[] owner;
    private final java.util.concurrent.locks.ReentrantLock[] locks;
    SeatLocks(int seats) {
        owner = new int[seats];
        locks = new java.util.concurrent.locks.ReentrantLock[seats];
        for (int i = 0; i < seats; i++) locks[i] = new java.util.concurrent.locks.ReentrantLock();
    }
    boolean take(int user, int... seats) {
        int[] sorted = java.util.Arrays.stream(seats).sorted().distinct().toArray();
        for (int s : sorted) locks[s].lock();
        try {
            for (int s : sorted) if (owner[s] != 0) return false;
            for (int s : sorted) owner[s] = user;
            return true;
        } finally {
            for (int s : sorted) locks[s].unlock();
        }
    }
    int owner(int seat) {
        locks[seat].lock();
        try { return owner[seat]; } finally { locks[seat].unlock(); }
    }
}`, {local: 'Uses real parallel threads.'}],
],
'lld-elevator': [
  ['m', 'What information does a hall call contain that a car call does not?', ['The time', 'The weight', 'The number of the car', 'The direction'], 3, 'The destination is still unknown, but the direction is known.'],
  ['m', 'A car goes up from 2 to 9. On which hall call does it not stop?', ['5 up', '7 up', '3 up', '6 down'], 3, 'The person on 6 wants to go down and is picked up on the way back.'],
  ['m', 'Why are the calls stored in sets?', ['Several presses of the same button are one wish', 'Sets are thread-safe', 'Lists cannot hold numbers', 'To keep the order of arrival'], 0, 'After stopping once, the wish is fulfilled.'],
  ['m', 'What does LOOK do differently from SCAN?', ['It serves the nearest call', 'It works only with one car', 'It ignores the direction', 'It turns at the last request instead of at the end of the building'], 3, 'The empty trip to the top or bottom floor is saved.'],
  ['m', 'What is the problem with “always the nearest call”?', ['It is too slow to compute', 'It needs several cars', 'Distant floors can wait without limit', 'The door does not open'], 2, 'If new calls keep arriving nearby, the car stays there: starvation.'],
  ['m', 'Which rule belongs in the car itself and not in the strategy?', ['Which call comes next', 'Which car takes a hall call', 'Idle cars wait on floor 0', 'Never move with an open door'], 3, 'Safety must hold for every strategy, even a faulty one.'],
  ['m', 'What does `step()` do ideally?', ['The whole trip including waiting times', 'Thread.sleep(1000)', 'It distributes hall calls', 'Exactly one transition'], 3, 'Then time comes from outside, and tests run without waiting.'],
  ['m', 'The car reaches the topmost request, a down call on 10. What must happen first?', ['Open the door, then turn', 'Turn, then test again whether to stop', 'Go to the top of the building', 'Delete the call'], 1, 'In the direction UP nobody is waiting here; only after turning does the stop rule match.'],
  ['m', 'What does a good dispatcher minimise?', ['The number of cars', 'The number of floors in the building', 'An estimated arrival time that considers direction and stops', 'The number of the car'], 2, 'Distance alone overlooks a car that is just going away.'],
  ['m', 'What happens if a hall call is given to all cars?', ['Several cars arrive, all but one in vain', 'It is faster and has no disadvantage', 'A deadlock', 'The call is lost'], 0, 'The call belongs to exactly one car.'],
  ['m', 'Buttons are pressed in several threads. What is the simplest safe structure?', ['volatile on all fields', 'A lock per floor', 'An event queue and one control thread that owns the cars', 'A thread per button that moves the car'], 2, 'Confinement: only one thread touches the state of the cars.'],
  ['m', 'A car goes out of service. What happens to its hall calls?', ['They are deleted', 'They go back to the dispatcher and are assigned again', 'They wait until the car is repaired', 'They become car calls'], 1, 'Otherwise people wait for a car that never comes.'],
  ['m', 'Which car calls does the dispatcher distribute?', ['All of them', 'Only those going up', 'Only those of full cars', 'None'], 3, 'The person already sits in a particular car.'],
  ['m', 'How do you compare two strategies fairly?', ['Run both with the same passengers from a fixed seed', 'Run each with other random passengers', 'Count the classes', 'Ask the users'], 0, 'Only then does the difference come from the strategy.'],
  ['m', 'What does destination selection in the corridor change?', ['Nothing', 'The call contains start and destination, so people with the same destination can be grouped', 'The door stays closed', 'The car needs no direction'], 1, 'The dispatcher knows more and the car needs fewer stops.'],
  ['m', 'Which pattern is suitable if normal, fire and maintenance modes treat nearly all events differently?', ['Singleton', 'State', 'Builder', 'Adapter'], 1, 'One class per mode replaces the same if chain in every method.'],
  ['m', 'What is the total way for the calls 1, 9, 2, 8 from floor 5 with FCFS?', ['12', '16', '25', '9'], 2, '4 + 8 + 7 + 6; LOOK needs only 12.'],
  ['m', 'A full car travels up. What about the hall calls on its way?', ['It should pass them, nobody could get in', 'It must stop at all of them', 'It deletes them', 'It turns'], 0, 'It stops only for those who want to get out; the calls remain or move to another car.'],
  ['m', 'Which law should a simulation check in any case?', ['Each car makes equally many trips', 'All passengers arrive', 'The waiting time is always below 10', 'The cars are never idle'], 1, 'Lost calls are the most serious error and invisible in a single example.'],
  ['m', 'What does the display on the floor receive in a clean design?', ['The mutable Elevator object', 'The set of stops', 'An immutable snapshot after each step', 'The dispatcher'], 2, 'It can neither change the state nor see half a transition.'],
  ['o', `TreeSet<Integer> stops = new TreeSet<>(List.of(1, 9, 2, 8));
int floor = 5;
System.out.println(stops.higher(floor) + " " + stops.lower(floor) + " " + stops.higher(9));`, ['8 2 null', '9 1 null', '8 2 9', '9 2 null'], 0, 'higher and lower give the nearest strictly larger or smaller element, or null.'],
  ['o', `TreeSet<Integer> stops = new TreeSet<>(List.of(1, 9, 2, 8));
List<Integer> order = new ArrayList<>(stops.tailSet(5));
order.addAll(stops.headSet(5, false).descendingSet());
System.out.println(order);`, ['[1, 2, 8, 9]', '[8, 9, 2, 1]', '[8, 9, 1, 2]', '[9, 8, 2, 1]'], 1, 'LOOK as two views: up ascending, then down descending.'],
  ['o', `int at = 5, way = 0;
for (int c : new int[] {8, 9, 2, 1}) { way += Math.abs(c - at); at = c; }
System.out.println(way + " " + at);`, ['25 1', '12 8', '12 1', '10 1'], 2, '3 + 1 + 7 + 1 = 12.'],
  ['o', `enum Dir { UP(1), DOWN(-1), IDLE(0);
    final int delta; Dir(int d) { delta = d; }
    Dir opposite() { return this == UP ? DOWN : this == DOWN ? UP : IDLE; } }
public class Main {
    public static void main(String[] a) {
        int floor = 3;
        Dir d = Dir.UP;
        floor += d.delta; d = d.opposite(); floor += 2 * d.delta;
        System.out.println(floor + " " + d + " " + Dir.IDLE.opposite());
    }
}`, ['2 DOWN IDLE', '6 DOWN IDLE', '2 UP IDLE', '4 DOWN UP'], 0, 'One floor up, turn, two floors down: 3 + 1 − 2 = 2.'],
  ['o', `Set<Integer> car = new HashSet<>();
for (int i = 0; i < 5; i++) car.add(7);
boolean first = car.remove(7), second = car.remove(7);
System.out.println(car.size() + " " + first + " " + second);`, ['4 true true', '0 true true', '4 true false', '0 true false'], 3, 'Five presses are one element; it is gone after one stop.'],
  ['o', `Set<Integer> up = Set.of(3), down = Set.of(5), car = Set.of(8);
StringBuilder sb = new StringBuilder();
for (int f = 1; f <= 8; f++) if (car.contains(f) || up.contains(f)) sb.append(f).append(' ');
for (int f = 7; f >= 0; f--) if (car.contains(f) || down.contains(f)) sb.append(f).append(' ');
System.out.println(sb.toString().trim());`, ['3 5 8', '3 8 5', '3 5 8 5', '8 5 3'], 1, 'Floor 5 is passed on the way up and served on the way down.'],
  ['o', `int[] cars = {2, 7, 8};
boolean[] goingUp = {true, true, false};
int target = 6, best = -1, bestCost = Integer.MAX_VALUE;
for (int i = 0; i < 3; i++) {
    int cost = i == 2 || cars[i] <= target ? Math.abs(cars[i] - target) : (10 - cars[i]) + (10 - target);
    if (cost < bestCost) { bestCost = cost; best = i; }
}
System.out.println(best + " " + bestCost);`, ['1 1', '0 4', '2 2', '1 7'], 2, 'Car 1 is only one floor away but going up: its real cost is 3 + 4 = 7.'],
  ['o', `java.util.concurrent.BlockingQueue<String> q = new java.util.concurrent.LinkedBlockingQueue<>(List.of("3U", "5D", "7U"));
List<String> batch = new ArrayList<>();
int n = q.drainTo(batch, 2);
System.out.println(n + " " + batch + " " + q);`, ['2 [3U, 5D] [7U]', '3 [3U, 5D, 7U] []', '2 [7U, 5D] [3U]', '2 [3U, 5D] [3U, 5D, 7U]'], 0, 'drainTo removes at most two elements without waiting.'],
  ['o', `class Door { boolean open = true; int floor = 4;
    void step() { if (open) { open = false; return; } floor++; } }
public class Main {
    public static void main(String[] a) {
        Door d = new Door();
        for (int i = 0; i < 3; i++) d.step();
        System.out.println(d.floor + " " + d.open);
    }
}`, ['7 false', '6 true', '5 false', '6 false'], 3, 'The first tick closes the door, then two floors.'],
  ['o', `int[] waits = {1, 1, 1, 1, 46};
System.out.println(Arrays.stream(waits).average().getAsDouble() + " " + Arrays.stream(waits).max().getAsInt());`, ['1.0 46', '10.0 46', '9.0 46', '10.0 1'], 1, 'A good average can hide one person who waits forever: look at the maximum too.'],
  ['o', `TreeSet<Integer> a = new TreeSet<>(List.of(4, 9)), b = new TreeSet<>(List.of(6)), c = new TreeSet<>();
int floor = 5;
Integer best = null;
for (TreeSet<Integer> s : List.of(a, b, c)) {
    Integer f = s.higher(floor);
    if (f != null && (best == null || f < best)) best = f;
}
System.out.println(best);`, ['9', '4', '6', 'null'], 2, 'The nearest request above 5 over all three sets.'],
  ['o', `int turn = 0, cars = 3;
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 7; i++) sb.append(turn++ % cars);
System.out.println(sb);`, ['0120120', '1201201', '0123456', '0120121'], 0, 'Round robin: evenly distributed, but blind to the position.'],
  ['t', 'Describe your design of an elevator system.', 'I separate three layers. Elevator is a state machine for one car: floor, direction, door, and three sets with the destinations of the people inside and the hall calls up and down. Its method step carries out exactly one transition and guarantees that the car never moves with an open door. Within the car LOOK decides on the order: keep the direction as long as something is ahead, stop for people getting out and for hall calls in the direction of travel, then turn.\nAbove it a Dispatcher chooses the car for each hall call, by the estimated arrival time. Both are exchangeable strategies. Time comes from outside, so I can test with a simulation. Button events go into a queue that a single control thread empties before each step, therefore the cars need no locks.'],
  ['t', 'What is the difference between a hall call and a car call, and what happens if you ignore it?', 'A hall call is made in the corridor and consists of floor and direction; the destination is not yet known. A car call is made inside and consists of the destination. A hall call must be distributed among the cars, a car call always belongs to the car in which the button was pressed.\nIf both are put into a list of floors, the direction is lost. The car then stops while going up for people who want to go down. They either get in and make a detour or remain standing, and the call is regarded as served although nobody was transported. Therefore I keep three sets per car. With destination selection in the corridor there is only one kind of call with start and destination, which makes it possible to group passengers.'],
  ['t', 'Explain LOOK and compare it with FCFS and nearest first.', 'FCFS serves the calls in the order of arrival. That sounds fair, but the car goes back and forth and passes waiting people. For the calls 1, 9, 2, 8 from floor 5 it needs 25 floors. Nearest first has short distances but no limit on the waiting time: if new calls keep coming in nearby, a distant floor is never served.\nLOOK keeps its direction as long as there is a request ahead and serves everything on the way that wants to go in the same direction. Then it turns. In the example it needs 12 floors, and every request is served within about one round trip. SCAN is the older variant that always goes to the end. The idea comes from the scheduling of disk heads, where the same trade-off between way and fairness exists.'],
  ['t', 'Which edge cases does the control of a car have?', 'The most important one is the turning floor: the topmost request is a call down. The car arrives going up, so the stop rule does not match for this direction. I must first notice that nothing is ahead, change the direction and then ask again whether to stop. Otherwise the car either drives on or stands there forever.\nFurther: a call on the floor where the car stands idle opens the door without a movement. A destination equal to the present floor with an open door is ignored. A destination against the direction is kept and served after the turn. Calls outside the building are refused. If the door is blocked, its time starts again. Finally the car becomes idle when no request is left, and it must wake up from idle in both directions.'],
  ['t', 'How does your dispatcher choose a car?', 'With a cost function that estimates the arrival time. If a car is idle, it is the distance. If it is coming towards the floor and wants to go in the desired direction, it is the distance plus two ticks for each planned stop. If it is going away or in the other direction, it is the way to its turning point and from there to the floor, again plus the stops. The car with the lowest cost gets the call, and only this one.\nI can add further terms: a penalty for nearly full cars, or for starting an idle car in order to save energy. The estimate need not be perfect; with a simulation I compare it with simple methods such as round robin. In my test with the same passengers it halved the average waiting time.'],
  ['t', 'How do you handle threads in the elevator control?', 'Buttons, sensors and displays are concurrent, but the state of the cars belongs to a single control thread. Events are put into a blocking queue. In each cycle the thread empties the queue, distributes the hall calls, lets each car take a step and then publishes an immutable snapshot for the displays. As no other thread changes a car, there are no locks, no deadlocks, and the dispatcher always sees a consistent state of all cars.\nThe alternative with a synchronized elevator is also correct for a single car. But as soon as the dispatcher compares several cars, their values come from different moments, unless all are locked. A thread per car that sleeps while moving is the worst variant, because it mixes the model with real time and cannot be tested.'],
  ['t', 'How do you test an elevator system?', 'I test single trips with an expected list of stops: call in the direction, call against the direction, topmost call down, call on the present floor, several presses. As step carries out just one transition, I can count ticks precisely without waiting.\nFor the whole I write a simulation. Passengers with time, start and destination come from a random generator with a fixed seed. After each tick I check laws: no car leaves the building, none moves with an open door, nobody travels against the desired direction. In the end all passengers must have arrived, within a generous limit of ticks, which would reveal starvation. I output the average and the maximum waiting time; so I can compare strategies with the same passengers and notice if a change makes things worse.'],
  ['t', 'What do you do in special situations such as fire, maintenance or overload?', 'For overload one condition in the transition “close the door” is enough, and a full car does not stop for hall calls. For maintenance the car accepts no more calls, brings its passengers to their destination and hands its hall calls back to the dispatcher, which assigns them again. If this were forgotten, people would wait for a car that does not come.\nIn case of fire all calls are deleted, the car goes to the ground floor without stopping, opens and stays there. If there are several modes in which nearly every event has another meaning, I use the State pattern: one class per mode with the reactions to call, press and tick. The safety rules, above all no movement with an open door, remain in the car itself, so that no mode can violate them.'],
  ['t', 'How would the design change for a building with 80 floors and 30 cars?', 'The state machine and the stop rule of a car remain. What changes is the dispatcher. I would divide the building into zones: some cars serve the lower floors, some go without a stop to a sky lobby and serve the upper part. The pattern of use changes during the day, so in the morning more cars wait on the ground floor and the zones are shifted.\nWith destination selection in the corridor, passengers enter their floor before getting in. Then the system can group people with the same destination and announces the car right away; this considerably reduces the number of stops. For decisions of this kind I would use the simulation with recorded traffic data. The control of the individual cars also stays separate, so that a failure of the dispatcher does not stop the cars.'],
  ['t', 'Why do you separate the model from real time?', 'If step simulated a movement with Thread.sleep, a test for a trip over ten floors would take many seconds, and a test for a whole day would be impossible. Besides, results would depend on the load of the computer. In my model a tick is an abstract unit, and whoever calls step determines how fast time passes.\nIn the test a loop calls it as fast as possible. In a visual simulation it is a timer with, say, five ticks per second. In the real system the events of sensors drive the machine: floor reached, door closed. The same principle, passing time in from outside, also applies to fees in the parking lot and to expiring holds. It makes behaviour repeatable, and this is the precondition for debugging it.'],
  ['c', 'Order of the stops with LOOK', 'Write `class Look` with `static java.util.List<Integer> order(int floor, boolean up, java.util.Collection<Integer> car, java.util.Collection<Integer> hallUp, java.util.Collection<Integer> hallDown)`: the floors in the order in which the car stops. It keeps its direction as long as **any** request lies ahead (or can be served here), stops for car calls and for hall calls in the direction of travel, and turns until everything is served.', `class Look {
    static java.util.List<Integer> order(int floor, boolean up, java.util.Collection<Integer> car, java.util.Collection<Integer> hallUp, java.util.Collection<Integer> hallDown) {
        java.util.TreeSet<Integer> all = new java.util.TreeSet<>(car);
        all.addAll(hallUp); all.addAll(hallDown);
        return new java.util.ArrayList<>(all);
    }
}`, `checkEq(List.of(8, 9, 2, 1), Look.order(5, true, List.of(1, 9, 2, 8), List.of(), List.of()), "up, then down");
checkEq(List.of(2, 1, 8, 9), Look.order(5, false, List.of(1, 9, 2, 8), List.of(), List.of()), "down, then up");
checkEq(List.of(3, 8, 5), Look.order(0, true, List.of(8), List.of(3), List.of(5)), "5 down is passed");
checkEq(List.of(7), Look.order(2, true, List.of(), List.of(), List.of(7)), "topmost call down");
checkEq(List.of(4), Look.order(4, true, List.of(), List.of(), List.of(4)), "here, but the other direction");
checkEq(List.of(6, 2, 3), Look.order(4, true, List.of(6), List.of(2, 3), List.of()), "two turns: 2 and 3 want to go up");
checkEq(List.of(5, 5), Look.order(3, true, List.of(), List.of(5), List.of(5)), "both directions on one floor: two stops");
checkEq(List.of(), Look.order(3, true, List.of(), List.of(), List.of()), "nothing to do");`, `class Look {
    static java.util.List<Integer> order(int floor, boolean up, java.util.Collection<Integer> car, java.util.Collection<Integer> hallUp, java.util.Collection<Integer> hallDown) {
        java.util.TreeSet<Integer> c = new java.util.TreeSet<>(car), u = new java.util.TreeSet<>(hallUp), d = new java.util.TreeSet<>(hallDown);
        java.util.List<Integer> out = new java.util.ArrayList<>();
        while (!(c.isEmpty() && u.isEmpty() && d.isEmpty())) {
            java.util.TreeSet<Integer> hall = up ? u : d;
            boolean here = c.contains(floor) || hall.contains(floor);
            if (here) { out.add(floor); c.remove(floor); hall.remove(floor); }
            if (ahead(floor, up, c) || ahead(floor, up, u) || ahead(floor, up, d)) floor += up ? 1 : -1;
            else up = !up;
        }
        return out;
    }
    private static boolean ahead(int floor, boolean up, java.util.TreeSet<Integer> s) {
        return (up ? s.higher(floor) : s.lower(floor)) != null;
    }
}`],
  ['c', 'Safe state machine of the door', 'Write `class SafeCar` with constructor `SafeCar(int top)` (starts on 0, door closed), `void open()`, `void close()`, `void up()`, `void down()`, `int floor()` and `java.util.List<String> log()`. Moving with an open door, leaving 0 … `top`, opening an open or closing a closed door throw `IllegalStateException` and change nothing. The log contains `open@f`, `close@f` and `move f->g` for successful actions; it must not be changeable from outside.', `class SafeCar {
    private int floor;
    private boolean open;
    private final java.util.List<String> log = new java.util.ArrayList<>();
    SafeCar(int top) { }
    void open() { open = true; log.add("open@" + floor); }
    void close() { open = false; log.add("close@" + floor); }
    void up() { floor++; log.add("move"); }
    void down() { floor--; log.add("move"); }
    int floor() { return floor; }
    java.util.List<String> log() { return log; }
}`, `SafeCar c = new SafeCar(2);
try { c.down(); check(false, "below 0"); } catch (IllegalStateException e) { check(true, "below 0"); }
try { c.close(); check(false, "already closed"); } catch (IllegalStateException e) { check(true, "already closed"); }
c.open();
try { c.up(); check(false, "door open"); } catch (IllegalStateException e) { check(true, "door open"); }
try { c.open(); check(false, "already open"); } catch (IllegalStateException e) { check(true, "already open"); }
checkEq(0, c.floor(), "did not move");
c.close(); c.up(); c.up();
try { c.up(); check(false, "above the top"); } catch (IllegalStateException e) { check(true, "above the top"); }
checkEq(2, c.floor(), "top");
c.down();
checkEq(List.of("open@0", "close@0", "move 0->1", "move 1->2", "move 2->1"), c.log(), "only successful actions");
try { c.log().clear(); } catch (UnsupportedOperationException e) { }
checkEq(5, c.log().size(), "log is protected");`, `class SafeCar {
    private final int top;
    private int floor;
    private boolean open;
    private final java.util.List<String> log = new java.util.ArrayList<>();
    SafeCar(int top) { this.top = top; }

    void open() { door(true, "open@"); }
    void close() { door(false, "close@"); }
    void up() { move(1); }
    void down() { move(-1); }
    int floor() { return floor; }
    java.util.List<String> log() { return java.util.List.copyOf(log); }

    private void door(boolean want, String text) {
        if (open == want) throw new IllegalStateException(text + floor + " twice");
        open = want;
        log.add(text + floor);
    }
    private void move(int d) {
        if (open) throw new IllegalStateException("door is open");
        int next = floor + d;
        if (next < 0 || next > top) throw new IllegalStateException("no floor " + next);
        log.add("move " + floor + "->" + next);
        floor = next;
    }
}`],
  ['c', 'Dispatcher by arrival time', 'Given `record CarState(int id, int floor, int dir, int turn) {}` (`dir` 1 up, −1 down, 0 idle; `turn` = last requested floor in its direction). Write `class Dispatch` with `static int choose(java.util.List<CarState> cars, int floor, int want)` returning the id with the smallest way until pick-up; with equal ways the smaller id. Way: idle → distance; coming towards the floor (or being there) in the wanted direction → distance; otherwise via the turning floor, which is at least as far as the call if this lies ahead.', `record CarState(int id, int floor, int dir, int turn) {}
class Dispatch {
    static int choose(java.util.List<CarState> cars, int floor, int want) {
        return cars.stream().min(java.util.Comparator.comparingInt(c -> Math.abs(c.floor() - floor))).get().id();
    }
}`, `checkEq(3, Dispatch.choose(List.of(new CarState(1, 2, 1, 9), new CarState(2, 7, 1, 10), new CarState(3, 8, 0, 8)), 6, 1), "car 2 is near, but going away");
checkEq(1, Dispatch.choose(List.of(new CarState(1, 2, 1, 9), new CarState(2, 11, 0, 11)), 6, 1), "on the way");
checkEq(2, Dispatch.choose(List.of(new CarState(1, 5, 1, 9), new CarState(2, 1, 0, 1)), 6, -1), "car 1 goes up to 9 first: 4 + 3");
checkEq(1, Dispatch.choose(List.of(new CarState(1, 5, 1, 5), new CarState(2, 0, 0, 0)), 7, -1), "turn is at least the call");
checkEq(4, Dispatch.choose(List.of(new CarState(9, 3, 0, 3), new CarState(4, 7, 0, 7)), 5, 1), "tie: smaller id");
checkEq(1, Dispatch.choose(List.of(new CarState(1, 6, -1, 0), new CarState(2, 9, 0, 9)), 6, -1), "already there");
checkEq(2, Dispatch.choose(List.of(new CarState(1, 6, -1, 0), new CarState(2, 9, 0, 9)), 6, 1), "there, but going down");`, `record CarState(int id, int floor, int dir, int turn) {}
class Dispatch {
    static int choose(java.util.List<CarState> cars, int floor, int want) {
        return cars.stream().min(java.util.Comparator.<CarState>comparingInt(c -> way(c, floor, want)).thenComparingInt(CarState::id)).get().id();
    }
    private static int way(CarState c, int floor, int want) {
        int direct = Math.abs(c.floor() - floor);
        if (c.dir() == 0) return direct;
        boolean ahead = c.dir() == 1 ? floor >= c.floor() : floor <= c.floor();
        if (ahead && c.dir() == want) return direct;
        int turn = !ahead ? c.turn() : c.dir() == 1 ? Math.max(c.turn(), floor) : Math.min(c.turn(), floor);
        return Math.abs(turn - c.floor()) + Math.abs(turn - floor);
    }
}`],
],
'lld-hotel-booking': [
  ['m', 'A guest arrives on the 10th and leaves on the 12th. Which nights are occupied?', ['10 and 11', '10, 11 and 12', '11 and 12', 'Only 11'], 0, 'The interval is half-open; the day of departure is not a night.'],
  ['m', 'What is the correct overlap test for half-open intervals a and b?', ['a.in < b.out && b.in < a.out', 'a.in <= b.out || b.in <= a.out', 'a.in == b.in', 'a.out > b.out'], 0, 'One line covers all four cases, and touching stays do not overlap.'],
  ['m', 'Why should the room number not be assigned at the time of booking?', ['Numbers are secret', 'Rooms have no key yet', 'Free time breaks into gaps and later guests are refused without need', 'It takes too long'], 2, 'The late decision keeps all possibilities open.'],
  ['m', 'How is the number of available rooms for several nights obtained?', ['Sum over the nights', 'Maximum over the nights', 'Value of the first night', 'Minimum over the nights'], 3, 'The tightest night decides.'],
  ['m', 'On no night are more than n stays booked. How many rooms are needed at least?', ['n are always sufficient', 'Up to 2n', 'It depends on the length of the stays', 'n + 1'], 0, 'The largest overlap equals the number of rooms needed.'],
  ['m', 'Which order makes the simple assignment succeed with the smallest number of rooms?', ['In order of booking', 'Longest stay first', 'By check-in date', 'At random'], 2, 'Then only stays that are still running can block a room.'],
  ['m', 'Which type fits a hotel night?', ['Instant', 'ZonedDateTime', 'long in milliseconds', 'LocalDate'], 3, 'It is a calendar day at the location of the hotel.'],
  ['m', 'Which type fits a cancellation deadline?', ['LocalDate', 'LocalTime', 'Period', 'Instant, calculated in the zone of the hotel'], 3, 'A deadline is a point in time that holds for guests in all zones.'],
  ['m', 'What does a quote guarantee?', ['The room', 'The price for a limited time', 'The room number', 'Free cancellation'], 1, 'Availability is checked again at the booking; for the room one needs a hold.'],
  ['m', 'A booking of three nights runs as an UPDATE with `sold < total`; two rows are changed. What follows?', ['Roll back', 'Book two nights', 'Repeat the third row', 'Commit'], 0, 'All nights or none.'],
  ['m', 'Where should the cancellation policy be stored?', ['Only in the hotel', 'In the reservation', 'In the browser', 'In the room'], 1, 'The conditions at the time of booking apply, even if the hotel changes them later.'],
  ['m', 'A guest wants to extend by one night. Which order is right?', ['Cancel, then book anew', 'Release the old nights, then take the new ones', 'Take the additional nights first, then release those not needed', 'Delete the reservation'], 2, 'If the new night is full, the old booking remains intact.'],
  ['m', 'Which states of a reservation occupy inventory?', ['Only CHECKED_IN', 'CANCELLED and NO_SHOW', 'All', 'HELD, CONFIRMED and CHECKED_IN'], 3, 'In all three the hotel owes the room.'],
  ['m', 'What prevents a repeated cancellation from releasing nights twice?', ['A check of the state in the same atomic step', 'A second counter', 'A longer timeout', 'volatile'], 0, 'The second call finds CANCELLED and changes nothing.'],
  ['m', 'How is deliberate overbooking modelled?', ['By leaving out the check', 'As an allowance: sold < total + allowance', 'With negative numbers', 'By a race condition'], 1, 'The rule is explicit, configurable and testable.'],
  ['m', 'How does a room calendar check in O(log n) whether a stay fits?', ['It loops over all stays', 'It sorts at each request', 'It looks at the neighbour before the departure day in a TreeMap', 'It counts the nights'], 2, 'As the stored stays do not overlap, the last one that starts before our end is decisive.'],
  ['m', 'What is a suitable partition key for the inventory of a marketplace?', ['The guest', 'The hotel', 'The date', 'The price'], 1, 'No booking touches two hotels, so each transaction remains on one partition.'],
  ['m', 'The search index is a minute old and shows a room that is gone. How serious is this?', ['Overbooking results', 'The booking checks the exact inventory and refuses', 'The price becomes wrong for ever', 'The guest gets a random room'], 1, 'Search may be approximate, the inventory may not.'],
  ['m', 'Why is the price of each night stored in the reservation?', ['To save memory', 'For sorting', 'So that later changes of the rate do not alter it', 'Because dates are not enough'], 2, 'Refund and bill refer to the agreed prices.'],
  ['m', 'What changes if rooms are rented by the hour?', ['Everything', 'Only the search', 'The proof no longer holds', 'The slot of the inventory is an hour instead of a night'], 3, 'Counting per slot and the minimum remain the same.'],
  ['o', `LocalDate in = LocalDate.of(2026, 12, 30), out = LocalDate.of(2027, 1, 2);
System.out.println(ChronoUnit.DAYS.between(in, out) + " " + in.datesUntil(out).count() + " " + in.datesUntil(out).toList().get(2));`, ['3 3 2027-01-01', '4 4 2027-01-01', '3 3 2027-01-02', '3 4 2027-01-01'], 0, 'datesUntil excludes the end date: 30, 31 December and 1 January.'],
  ['o', `record Stay(int in, int out) { boolean overlaps(Stay o) { return in < o.out && o.in < out; } }
public class Main {
    public static void main(String[] a) {
        Stay s = new Stay(24, 27);
        System.out.println(s.overlaps(new Stay(27, 29)) + " " + s.overlaps(new Stay(20, 30)) + " " + s.overlaps(new Stay(26, 28)) + " " + s.overlaps(new Stay(20, 24)));
    }
}`, ['true true true true', 'false false true false', 'false true true false', 'true true true false'], 2, 'Touching at 24 or 27 is not an overlap; surrounding is.'],
  ['o', `Map<Integer, Integer> sold = new HashMap<>(Map.of(25, 3, 26, 1));
int total = 3;
int free = java.util.stream.IntStream.range(24, 27).map(n -> total - sold.getOrDefault(n, 0)).min().getAsInt();
int without = java.util.stream.IntStream.range(26, 29).map(n -> total - sold.getOrDefault(n, 0)).min().getAsInt();
System.out.println(free + " " + without);`, ['2 2', '0 2', '0 3', '5 8'], 1, 'Night 25 is full; from 26 to 28 at least 2 rooms are free.'],
  ['o', `Map<String, Integer> sold = new TreeMap<>();
for (String n : List.of("24", "25", "25")) sold.merge(n, 1, Integer::sum);
sold.merge("25", -1, Integer::sum);
sold.computeIfPresent("24", (k, v) -> v == 1 ? null : v - 1);
System.out.println(sold);`, ['{24=0, 25=1}', '{24=1, 25=1}', '{25=2}', '{25=1}'], 3, 'merge with −1 lowers the value; computeIfPresent with null removes the entry.'],
  ['o', `Set<Integer> old = new TreeSet<>(List.of(24, 25, 26)), neu = new TreeSet<>(List.of(25, 26, 27, 28));
Set<Integer> added = new TreeSet<>(neu), removed = new TreeSet<>(old);
added.removeAll(old);
removed.removeAll(neu);
System.out.println(added + " " + removed);`, ['[27, 28] [24]', '[24] [27, 28]', '[25, 26] [24]', '[27, 28] []'], 0, 'Only the difference touches the inventory.'],
  ['o', `var zone = java.time.ZoneId.of("Asia/Kolkata");
Instant arrival = LocalDate.of(2026, 12, 24).atTime(15, 0).atZone(zone).toInstant();
System.out.println(arrival + " " + arrival.minus(48, ChronoUnit.HOURS));`, ['2026-12-24T15:00:00Z 2026-12-22T15:00:00Z', '2026-12-24T09:30:00Z 2026-12-22T09:30:00Z', '2026-12-24T20:30:00Z 2026-12-22T20:30:00Z', '2026-12-24T09:30:00Z 2026-12-23T09:30:00Z'], 1, 'India is 5:30 h ahead of UTC.'],
  ['o', `TreeMap<Integer, Integer> cal = new TreeMap<>(Map.of(20, 24, 28, 30));
int in = 24, out = 28;
var before = cal.lowerEntry(out);
System.out.println(before + " " + (before.getValue() <= in) + " " + (cal.lowerEntry(29).getValue() <= in));`, ['28=30 false false', '20=24 false true', '20=24 true false', '20=24 true true'], 2, '24–28 fits exactly between; 24–29 meets the stay from 28.'],
  ['o', `int[][] stays = {{1, 3}, {3, 5}, {1, 5}, {2, 4}};
int[] night = new int[6];
for (int[] s : stays) for (int n = s[0]; n < s[1]; n++) night[n]++;
System.out.println(Arrays.toString(night) + " " + Arrays.stream(night).max().getAsInt());`, ['[0, 2, 3, 4, 3, 1] 4', '[0, 2, 3, 3, 2, 0] 4', '[2, 3, 3, 2, 0, 0] 3', '[0, 2, 3, 3, 2, 0] 3'], 3, 'The largest overlap is 3, so three rooms are enough for four guests.'],
  ['o', `LocalDate d = LocalDate.of(2026, 12, 24);
long sum = 0;
for (LocalDate n : d.datesUntil(d.plusDays(4)).toList())
    sum += n.getDayOfWeek() == DayOfWeek.FRIDAY || n.getDayOfWeek() == DayOfWeek.SATURDAY ? 100 : 80;
System.out.println(d.getDayOfWeek() + " " + sum);`, ['THURSDAY 360', 'THURSDAY 340', 'FRIDAY 360', 'WEDNESDAY 340'], 0, 'Thursday 80, Friday 100, Saturday 100, Sunday 80.'],
  ['o', `enum State { HELD, CONFIRMED, CHECKED_IN, CANCELLED;
    boolean canBecome(State s) {
        return switch (this) {
            case HELD -> s == CONFIRMED || s == CANCELLED;
            case CONFIRMED -> s == CHECKED_IN || s == CANCELLED;
            default -> false;
        };
    }
}
public class Main {
    public static void main(String[] a) {
        System.out.println(State.HELD.canBecome(State.CHECKED_IN) + " " + State.CONFIRMED.canBecome(State.CANCELLED) + " " + State.CANCELLED.canBecome(State.CANCELLED));
    }
}`, ['true true false', 'false true false', 'false true true', 'false false false'], 1, 'Cancelling twice is not a permitted transition.'],
  ['o', `int total = 100, allowance = 3, sold = 0, refused = 0;
for (int i = 0; i < 105; i++) if (sold < total + allowance) sold++; else refused++;
System.out.println(sold + " " + refused);`, ['100 5', '105 0', '103 2', '102 3'], 2, 'Overbooking as an explicit limit.'],
  ['o', `record Stay(java.time.LocalDate in, java.time.LocalDate out) {
    Stay { if (!in.isBefore(out)) throw new IllegalArgumentException("no night"); }
}
public class Main {
    public static void main(String[] a) {
        java.time.LocalDate d = java.time.LocalDate.of(2026, 1, 1);
        try { new Stay(d, d); System.out.println("ok"); }
        catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
    }
}`, ['ok', 'null', 'Does not compile', 'no night'], 3, 'The compact constructor refuses a stay without a night, so no code has to check it again.'],
  ['t', 'Describe the data model of a hotel booking system.', 'Hotel, RoomType and Room are master data. A stay is a half-open range of LocalDate. The inventory stores for each hotel, room type and night how many rooms exist and how many are sold. A reservation refers to the room type, not to a room, and contains the stay, the price of each night, the cancellation policy and the state. The room is added at check-in.\nAvailability is the minimum of the free rooms over all nights of the stay. Booking increases the counter for every night in one atomic step. This model is small, since there is only one row per type and night, no matter how many reservations exist. Search for a city is a separate read model that is fed by events and may be slightly outdated, because the booking always checks the exact numbers.'],
  ['t', 'Why do you count per night instead of assigning a room immediately?', 'If each reservation gets a room at once, the free time of the rooms breaks into pieces. Example with two rooms: A stays from Monday to Wednesday in room 1, B from Wednesday to Friday in room 2. A guest for the entire week is refused, although A and B could stay in the same room one after the other. The early decision costs revenue without any benefit to anyone.\nWith a counter per night I accept the guest as long as no night is over its limit. That a room assignment exists is guaranteed: if I sort the stays by arrival and always give the first free room, I never need more rooms than the largest number of simultaneous stays. So the number is only decided at check-in, when it is really needed, and the hotel can consider wishes and the state of cleaning.'],
  ['t', 'Prove that n rooms suffice if at most n stays overlap on every night.', 'I sort the stays by day of arrival and go through them. Each stay gets any room that is free on its day of arrival. Assume that none is free for a stay S. Then all n rooms are occupied by stays that started earlier or on the same day and end after the arrival of S. All of them, and S as well, include the night of the arrival of S.\nThat would be n + 1 stays on a single night, which contradicts the assumption. So a room is always found, and nobody has to move. The important thing is the order by arrival: if one assigns in the order of booking, a stay may be refused although the count is right, because later stays are already lying in the calendar. In my random test this happens in the majority of cases.'],
  ['t', 'Two guests want the last room for overlapping dates at the same time. What do you do?', 'Checking and increasing must be one atomic step across all nights. In one process I use a lock for hotel and room type: first check every night, then increase every counter. If one night is full, nothing is changed.\nIn the database I run a single UPDATE that increases sold for all nights of the stay on the condition that sold is less than total, and compare the number of changed rows with the number of nights. If it is smaller, I roll back. So no guest gets half a stay. If two transactions lock the rows in a different order, a deadlock may arise; the database aborts one of them, and I repeat it, or I lock beforehand with an ordered SELECT FOR UPDATE. A CHECK constraint sold <= total serves as a last safeguard.'],
  ['t', 'How do you calculate prices, and what is a quote?', 'A RatePlan gives the price of one night for a room type. So weekends, seasons and dynamic prices are implementations of an interface. The price of a stay is the sum over the nights; afterwards come discounts for the whole stay. All amounts are whole cents.\nSince prices can change while the guest is reading, the display creates a quote: room type, stay, price per night and an end time. The booking takes over the prices from the quote and does not calculate anew. If the quote has expired, the guest gets a new one and must agree. A quote does not reserve a room; availability is checked at the booking. In the reservation the prices per night are stored, since refunds and changes refer to them later.'],
  ['t', 'How do you implement cancellation with refund rules?', 'The CancellationPolicy is a function of reservation and present time that returns the amount to be refunded. Typical is: the full amount up to 48 hours before arrival, then minus one night, after arrival nothing. The policy is stored with the reservation, since the conditions agreed at the booking apply.\nThe deadline is a point in time. I take the date of arrival, the time 15:00 and the time zone of the hotel and convert it into an Instant; a guest in another part of the world thus has the same deadline. In one atomic step the state changes to CANCELLED and the nights are released. If cancelled again, the state check refuses, so that no night is released twice. The refund to the card runs afterwards as a separate, repeatable job with an idempotency key.'],
  ['t', 'A guest wants to change the dates of a booking. What must you be careful about?', 'The naive way is to cancel and book anew. Between the two steps somebody else can take the room, and the guest is left without a booking. Even in one transaction it would be wrong to give up nights that are needed in both stays.\nI calculate the difference: added nights are those in the new stay but not in the old one, removed ones the reverse. In one atomic step I check the added nights, take them, and only then release the removed ones. If an added night is full, nothing changes, and the guest keeps the old booking. The common nights retain their agreed price, the new ones get the present price. The cancellation policy has to say whether removed nights cost something, because otherwise a change would be a way round the deadline.'],
  ['t', 'What is overbooking and how do you support it properly?', 'Some guests do not turn up or cancel at the last moment. Hotels therefore sell somewhat more rooms than they have, so that none remains empty. In the model it is an allowance per room type and night that is added to the total; the check sold < total + allowance stays atomic as before.\nIt is important that it is a deliberate, configurable rule with the default 0 and not the consequence of a race condition. If more guests arrive than there are rooms, the front desk needs a process: an upgrade to a better type, or accommodation in another hotel at our own expense. The size of the allowance comes from experience, for example from the rate of no-shows per weekday. For the assignment at check-in this means that the search for a room can fail and must have a result for that.'],
  ['t', 'How does the system scale to a hundred thousand hotels?', 'A booking always concerns only one hotel. Therefore I can distribute reservations and inventory by hotel id over several database partitions without any transaction ever touching two of them. The number of rows is moderate: a hotel with ten types has 3 650 rows per year.\nThe load lies in the search: many read, few book. For this I run a search index with city, stars, facilities and roughly calculated availability per day, which is updated by events from the bookings. It may lag behind by seconds, since the booking checks the exact inventory. Popular combinations of city and date are cached. If other portals sell the same rooms, everyone must use the same inventory via an interface; a fixed quota per portal would be simpler but leaves rooms unsold.'],
  ['t', 'Which tests are most important here?', 'First the range calculation: one night, touching stays, change of year, an invalid range. For the inventory: one full night in the middle makes the stay impossible, and after a refusal no counter has changed. For cancellation: one second before the deadline and exactly at it, in the time zone of the hotel, and cancelling twice. For a change: success, failure with an unchanged old booking, and an overlap of old and new nights.\nThen a random test: I create stays, accept them by the counters, and check that the assignment by arrival gives everybody a room, thousands of times with a fixed seed. For concurrency many threads book overlapping ranges; afterwards sold must be at most total on every night and equal the number of confirmed reservations covering this night. This last comparison finds nearly every error in the counting.'],
  ['c', 'Inventory per night', 'Write `class Nights` with constructor `Nights(int rooms)`, `int available(int in, int out)`, `boolean book(int in, int out, int count)` and `void release(int in, int out, int count)`. Ranges are half-open day numbers. `book` takes `count` rooms on every night or changes nothing (false). An empty or reversed range throws `IllegalArgumentException`; releasing more than is sold on any night throws `IllegalStateException` and changes nothing.', `class Nights {
    private final int rooms;
    private final java.util.Map<Integer, Integer> sold = new java.util.HashMap<>();
    Nights(int rooms) { this.rooms = rooms; }
    int available(int in, int out) { return rooms - sold.getOrDefault(in, 0); }
    boolean book(int in, int out, int count) {
        for (int n = in; n <= out; n++) sold.merge(n, count, Integer::sum);
        return true;
    }
    void release(int in, int out, int count) { for (int n = in; n <= out; n++) sold.merge(n, -count, Integer::sum); }
}`, `Nights n = new Nights(3);
checkEq(3, n.available(24, 27), "empty hotel");
check(n.book(25, 26, 2), "one night, two rooms");
checkEq(1, n.available(24, 27), "tightest night");
checkEq(3, n.available(26, 27), "departure day is free");
check(!n.book(24, 27, 2), "night 25 has only one");
checkEq(3, n.available(24, 25), "nothing was changed");
check(n.book(24, 27, 1), "one room fits");
checkEq(0, n.available(25, 26), "full");
checkEq(2, n.available(24, 25), "night 24");
try { n.release(24, 27, 2); check(false, "too many"); } catch (IllegalStateException e) { check(true, "too many"); }
checkEq(0, n.available(25, 26), "failed release changed nothing");
n.release(25, 26, 2);
checkEq(2, n.available(24, 27), "released");
try { n.available(5, 5); check(false, "empty range"); } catch (IllegalArgumentException e) { check(true, "empty range"); }
try { n.book(6, 5, 1); check(false, "reversed"); } catch (IllegalArgumentException e) { check(true, "reversed"); }`, `class Nights {
    private final int rooms;
    private final java.util.Map<Integer, Integer> sold = new java.util.HashMap<>();
    Nights(int rooms) { this.rooms = rooms; }

    private static java.util.stream.IntStream nights(int in, int out) {
        if (in >= out) throw new IllegalArgumentException("no night: " + in + " to " + out);
        return java.util.stream.IntStream.range(in, out);
    }
    int available(int in, int out) {
        return nights(in, out).map(n -> rooms - sold.getOrDefault(n, 0)).min().getAsInt();
    }
    boolean book(int in, int out, int count) {
        if (available(in, out) < count) return false;
        nights(in, out).forEach(n -> sold.merge(n, count, Integer::sum));
        return true;
    }
    void release(int in, int out, int count) {
        if (nights(in, out).anyMatch(n -> sold.getOrDefault(n, 0) < count)) throw new IllegalStateException("not sold");
        nights(in, out).forEach(n -> sold.merge(n, -count, Integer::sum));
    }
}`],
  ['c', 'Calendar of a room', 'Write `class RoomCalendar` with `boolean add(int in, int out)` (false if it overlaps an existing stay; touching is allowed), `boolean remove(int in)` (by day of arrival) and `int gapBefore(int in)`: the number of free nights between the previous departure and `in`, or −1 if there is no previous stay. Use a sorted map, no loop over all stays.', `class RoomCalendar {
    private final java.util.TreeMap<Integer, Integer> stays = new java.util.TreeMap<>();
    boolean add(int in, int out) { return stays.putIfAbsent(in, out) == null; }
    boolean remove(int in) { return stays.remove(in) != null; }
    int gapBefore(int in) { return 0; }
}`, `RoomCalendar c = new RoomCalendar();
check(c.add(20, 24), "first");
check(c.add(28, 30), "second");
check(!c.add(23, 25), "overlaps the first");
check(!c.add(18, 31), "surrounds both");
check(!c.add(21, 22), "lies inside");
check(!c.add(24, 29), "reaches into the second");
check(!c.add(20, 21), "same day of arrival");
checkEq(4, c.gapBefore(28), "24 to 28");
check(c.add(24, 28), "fills the gap exactly");
checkEq(0, c.gapBefore(28), "no gap");
checkEq(-1, c.gapBefore(20), "nothing before");
check(c.remove(24), "cancelled");
check(!c.remove(24), "already gone");
check(c.add(25, 27), "free again");
checkEq(1, c.gapBefore(28), "27 to 28");
checkEq(1, c.gapBefore(25), "24 to 25");`, `class RoomCalendar {
    private final java.util.TreeMap<Integer, Integer> stays = new java.util.TreeMap<>();
    boolean add(int in, int out) {
        var before = stays.lowerEntry(out);
        if (before != null && before.getValue() > in) return false;
        stays.put(in, out);
        return true;
    }
    boolean remove(int in) { return stays.remove(in) != null; }
    int gapBefore(int in) {
        var before = stays.lowerEntry(in);
        return before == null ? -1 : in - before.getValue();
    }
}`],
  ['c', 'Assign rooms on arrival', 'Write `class Assign` with `static int[] rooms(int[][] stays)`. `stays[i] = {in, out}` (half-open, any order). Return for each stay a room number from 1 so that no two overlapping stays share a room and the number of rooms used is minimal. Process by arrival (ties: smaller index first) and always give the **smallest** free number.', `class Assign {
    static int[] rooms(int[][] stays) {
        int[] r = new int[stays.length];
        for (int i = 0; i < r.length; i++) r[i] = i + 1;
        return r;
    }
}`, `checkEq("[1, 1, 2]", Arrays.toString(Assign.rooms(new int[][] {{1, 3}, {3, 5}, {1, 5}})), "A and B share a room");
checkEq("[2, 1, 1]", Arrays.toString(Assign.rooms(new int[][] {{2, 6}, {1, 3}, {3, 4}})), "input not sorted");
checkEq("[1, 2, 3, 2]", Arrays.toString(Assign.rooms(new int[][] {{1, 9}, {2, 4}, {3, 8}, {4, 5}})), "smallest free number");
checkEq("[]", Arrays.toString(Assign.rooms(new int[0][])), "nobody");
Random r = new Random(5);
for (int t = 0; t < 200; t++) {
    int[][] s = new int[30][];
    int[] night = new int[40];
    for (int i = 0; i < 30; i++) { int in = r.nextInt(30); s[i] = new int[] {in, in + 1 + r.nextInt(8)}; for (int n = in; n < s[i][1]; n++) night[n]++; }
    int[] room = Assign.rooms(s);
    int max = Arrays.stream(night).max().getAsInt();
    if (Arrays.stream(room).max().getAsInt() != max) check(false, "minimal number of rooms");
    for (int i = 0; i < 30; i++) for (int j = 0; j < i; j++)
        if (room[i] == room[j] && s[i][0] < s[j][1] && s[j][0] < s[i][1]) check(false, "two guests in one room");
}
check(true, "random hotels");`, `class Assign {
    static int[] rooms(int[][] stays) {
        Integer[] order = new Integer[stays.length];
        for (int i = 0; i < order.length; i++) order[i] = i;
        java.util.Arrays.sort(order, java.util.Comparator.comparingInt((Integer i) -> stays[i][0]));
        java.util.TreeSet<Integer> free = new java.util.TreeSet<>();
        java.util.PriorityQueue<int[]> leaving = new java.util.PriorityQueue<>(java.util.Comparator.comparingInt((int[] x) -> x[0]));
        int[] room = new int[stays.length];
        int used = 0;
        for (int i : order) {
            while (!leaving.isEmpty() && leaving.peek()[0] <= stays[i][0]) free.add(leaving.poll()[1]);
            room[i] = free.isEmpty() ? ++used : free.pollFirst();
            leaving.add(new int[] {stays[i][1], room[i]});
        }
        return room;
    }
}`],
],
'lld-flight-booking': [
  ['m', 'What is the natural key of a flight that can be booked?', ['Flight number and departure date', 'Flight number', 'Departure airport and time', 'PNR'], 0, 'The number is a plan that is flown every day.'],
  ['m', 'A flight leaves Bangalore at 03:20 and lands in Frankfurt at 09:05 local time. How do you get the duration?', ['Subtract the local times', 'Add the time zones', 'Period.between on the dates', 'Duration.between on two ZonedDateTime values'], 3, 'Both values are converted to instants before subtracting: 10 h 15.'],
  ['m', 'What should be stored for a departure in half a year?', ['Only the offset +05:30', 'Milliseconds in the browser zone', 'Only the UTC instant', 'Local time and zone id'], 3, 'If the rules of the zone change, the local time on the ticket stays valid.'],
  ['m', 'Which flights are considered after landing at 05:45 with 60 minutes minimum and 12 hours maximum transfer?', ['Those between 06:45 and 17:45', 'All flights of the day', 'Those after 17:45', 'Only the next one'], 0, 'The window is a range query on departure times.'],
  ['m', 'Why does the search keep a set of visited airports?', ['For sorting', 'To count passengers', 'Because maps need keys', 'To avoid routes that go in a circle'], 3, 'Otherwise BLR → DXB → BLR → FRA would be a result.'],
  ['m', 'When does connection A dominate connection B?', ['If A is cheaper', 'If A is faster', 'If A has fewer stops', 'If A is in no criterion worse and in at least one better'], 3, 'Then nobody has a reason to choose B.'],
  ['m', 'Two seats are left at 199 and many at 249. What do three passengers in one booking usually pay?', ['3 × 199', '2 × 199 + 249', '3 × 249', '3 × 224'], 2, 'All seats of a booking come from the same bucket.'],
  ['m', 'Why is one database transaction not enough for a trip with two airlines?', ['Transactions are too slow', 'The seats lie in foreign systems that take no part in it', 'Java does not support it', 'A flight has too many seats'], 1, 'No airline gives a portal control of its locks.'],
  ['m', 'What are the possible outcomes of a remote call?', ['Success, failure, unknown', 'Success and failure', 'Only success with retries', 'Commit and rollback'], 0, 'After a timeout the effect may or may not have happened.'],
  ['m', 'In what order are the steps of a saga compensated?', ['In the order of execution', 'At random', 'In reverse order', 'All at the same time'], 2, 'Later steps may depend on earlier ones.'],
  ['m', 'Which order of steps causes the least trouble with failures?', ['Capture money, hold, confirm', 'Hold all legs, authorise, confirm, capture', 'Confirm leg 1, pay, hold leg 2', 'Issue the ticket, then hold'], 1, 'Steps that can be undone free of charge come first.'],
  ['m', 'When must the idempotency key be stored?', ['After the answer', 'Before the call', 'Only on error', 'At the end of the day'], 1, 'If the program crashes after the call, the key is needed to ask or repeat.'],
  ['m', 'Which property do compensations need?', ['They must be fast', 'They must be idempotent', 'They must return a value', 'They must throw exceptions'], 1, 'After a crash or timeout they may run a second time.'],
  ['m', 'Why should a PNR not be a consecutive number?', ['It would be too long', 'Databases have no sequences', 'Strangers could guess valid codes', 'It could collide'], 2, 'Often code and surname are enough to see or change a booking.'],
  ['m', 'How do you handle a collision of random booking codes?', ['Unique index and a new code upon conflict', 'Ask first whether the code is free', 'Ignore it, it never happens', 'Use longer names'], 0, 'Asking first is check-then-act; the index is atomic.'],
  ['m', 'To which unit does the state “flown” or “refunded” belong?', ['To the booking', 'To the passenger', 'To the flight number', 'To passenger and leg together'], 3, 'One person can cancel, or one can use only the outward flight.'],
  ['m', 'What does the list of search results show?', ['Guaranteed prices', 'Candidates with possibly outdated prices', 'Reserved seats', 'Only dominated connections'], 1, 'The quote asks the airline again before booking.'],
  ['m', 'The price has risen between display and hold. What does a correct portal do?', ['Charge the higher price silently', 'Always bear the difference', 'Show the new price and ask for consent', 'Cancel the account'], 2, 'The customer agreed to a certain amount.'],
  ['m', 'Which pattern is `AirlineGateway` with one implementation per airline?', ['Adapter', 'Singleton', 'Memento', 'Iterator'], 0, 'It translates foreign interfaces into your own.'],
  ['m', 'How do you test a saga with six steps thoroughly?', ['Only the success case', 'With real airlines', 'By letting each step fail once and checking that nothing remains', 'With a longer timeout'], 2, 'A loop over the failing step finds missing or wrong compensations.'],
  ['o', `var ist = java.time.ZoneId.of("Asia/Kolkata");
var cet = java.time.ZoneId.of("Europe/Berlin");
ZonedDateTime dep = LocalDateTime.parse("2027-03-05T03:20").atZone(ist);
ZonedDateTime arr = LocalDateTime.parse("2027-03-05T09:05").atZone(cet);
System.out.println(Duration.between(dep, arr) + " " + Duration.between(dep.toLocalDateTime(), arr.toLocalDateTime()));`, ['PT5H45M PT5H45M', 'PT10H15M PT5H45M', 'PT5H45M PT10H15M', 'PT1H15M PT5H45M'], 1, 'Local times without a zone hide the difference of 4:30 h.'],
  ['o', `var berlin = java.time.ZoneId.of("Europe/Berlin");
ZonedDateTime a = LocalDateTime.parse("2027-03-27T12:00").atZone(berlin);
System.out.println(Duration.between(a, a.plusDays(1)).toHours() + " " + Duration.between(a, a.plusHours(24)).toHours());`, ['24 24', '23 23', '24 23', '23 24'], 3, 'In the night to 28 March 2027 the clocks go forward: plusDays keeps the local time, so 23 hours pass.'],
  ['o', `TreeMap<Integer, String> dep = new TreeMap<>(Map.of(370, "A", 510, "B", 855, "C", 1380, "D"));
int landed = 345;
System.out.println(dep.subMap(landed + 60, true, landed + 720, true).values());`, ['[B, C]', '[A, B, C]', '[B]', '[B, C, D]'], 0, 'Window 405 to 1065: A is too early, D too late.'],
  ['o', `Deque<String> undo = new ArrayDeque<>();
String[] steps = {"hold1", "hold2", "pay", "confirm"};
StringBuilder sb = new StringBuilder();
for (String s : steps) {
    if (s.equals("confirm")) { while (!undo.isEmpty()) sb.append(undo.pop()).append(' '); break; }
    undo.push(s);
}
System.out.println(sb.toString().trim());`, ['hold1 hold2 pay', 'confirm pay hold2 hold1', 'pay hold2 hold1', 'pay'], 2, 'The stack gives the reverse order.'],
  ['o', `Map<String, Integer> held = new HashMap<>();
int seats = 5;
for (String key : List.of("K1", "K1", "K2")) {
    if (held.putIfAbsent(key, 1) == null) seats--;
}
System.out.println(seats + " " + held.size());`, ['2 3', '3 2', '3 3', '4 1'], 1, 'The repetition with the same key takes no second seat.'],
  ['o', `record Trip(int price, int minutes) {
    boolean dominates(Trip o) { return price <= o.price && minutes <= o.minutes && (price < o.price || minutes < o.minutes); }
}
public class Main {
    public static void main(String[] a) {
        Trip x = new Trip(500, 700), y = new Trip(500, 800), z = new Trip(400, 900);
        System.out.println(x.dominates(y) + " " + x.dominates(z) + " " + x.dominates(x));
    }
}`, ['true true false', 'false false false', 'true false true', 'true false false'], 3, 'Same price but faster dominates; z is cheaper; nothing dominates itself.'],
  ['o', `int[][] buckets = {{199, 2}, {249, 40}, {329, 60}};
for (int n : new int[] {2, 3, 41}) {
    int price = -1;
    for (int[] b : buckets) if (b[1] >= n) { price = b[0]; break; }
    System.out.print(n * price + " ");
}`, ['398 747 13489', '398 647 13489', '398 747 10209', '398 597 8159'], 0, '2 × 199, 3 × 249, 41 × 329: the first bucket that holds everybody.'],
  ['o', `String alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
long codes = 1;
for (int i = 0; i < 6; i++) codes *= alphabet.length();
System.out.println(alphabet.length() + " " + codes);`, ['36 2176782336', '32 33554432', '32 1073741824', '32 192'], 2, '32⁶ = 2³⁰, a good billion.'],
  ['o', `Map<String, String> bookings = new java.util.concurrent.ConcurrentHashMap<>();
Iterator<String> random = List.of("AAA", "AAA", "BBB").iterator();
for (String name : List.of("Asha", "Ravi")) {
    String code;
    do code = random.next(); while (bookings.putIfAbsent(code, name) != null);
    System.out.print(name + "=" + code + " ");
}`, ['Asha=AAA Ravi=AAA', 'Asha=AAA Ravi=BBB', 'Asha=BBB Ravi=AAA', 'NoSuchElementException'], 1, 'Ravi’s first code is already taken, so a new one is drawn.'],
  ['o', `static String call(int answersLost) {
    for (int attempt = 1; attempt <= 3; attempt++) {
        if (attempt > answersLost) return "ok after " + attempt;
    }
    return "unknown";
}
System.out.println(call(0) + ", " + call(2) + ", " + call(3));`, ['ok after 1, ok after 2, ok after 3', 'ok after 0, ok after 2, unknown', 'ok after 1, unknown, unknown', 'ok after 1, ok after 3, unknown'], 3, 'After three lost answers the result is unknown and not “failed”.'],
  ['o', `enum S { OPEN, FLOWN, REFUNDED }
public class Main {
    static String booking(java.util.List<S> coupons) {
        if (coupons.stream().allMatch(c -> c == S.REFUNDED)) return "CANCELLED";
        if (coupons.stream().noneMatch(c -> c == S.OPEN)) return "COMPLETED";
        return "ACTIVE";
    }
    public static void main(String[] a) {
        System.out.println(booking(java.util.List.of(S.FLOWN, S.REFUNDED)) + " " + booking(java.util.List.of(S.REFUNDED, S.OPEN)) + " " + booking(java.util.List.of(S.REFUNDED, S.REFUNDED)));
    }
}`, ['COMPLETED ACTIVE CANCELLED', 'ACTIVE ACTIVE CANCELLED', 'COMPLETED CANCELLED CANCELLED', 'CANCELLED ACTIVE COMPLETED'], 0, 'The state of the booking is derived from the coupons.'],
  ['o', `List<int[]> trips = new ArrayList<>(List.of(new int[] {500, 700}, new int[] {400, 900}, new int[] {500, 650}));
trips.sort(Comparator.comparingInt((int[] t) -> t[0]).thenComparingInt(t -> t[1]));
System.out.println(trips.stream().map(Arrays::toString).toList());`, ['[[500, 650], [500, 700], [400, 900]]', '[[400, 900], [500, 700], [500, 650]]', '[[400, 900], [500, 650], [500, 700]]', '[[500, 700], [400, 900], [500, 650]]'], 2, 'First by price, with equal price by duration.'],
  ['t', 'Describe the overall design of a flight booking portal.', 'I separate search and booking. The search works on a copy of the flight schedules with cached prices: a depth-first search with at most two stops, a permitted transfer window and no repeated airport delivers itineraries, from which dominated ones are removed and which are then sorted by the user’s choice. The results are candidates.\nIf the user chooses one, a quote is obtained from the airlines with an end time. The booking is a saga over an interface AirlineGateway with one adapter per airline: hold all legs, authorise the payment, confirm, capture. Each step has a compensation, each call has a stored key. The result is a booking with a PNR, passengers, legs and a state for each combination of passenger and leg. Notifications are sent after completion from an outbox.'],
  ['t', 'Explain the difference between flight number, scheduled flight and leg.', 'The flight number stands for a plan, for example daily from Bangalore to Frankfurt at 03:20. The scheduled flight is one execution of it: number and departure date, with an aircraft, actual times and available seats. Only this can be booked, cancelled or delayed. The leg is the use of a scheduled flight in a certain trip and belongs to the booking.\nIf these levels are confused, a seat booked once is taken every day, or a delay changes the plan for the entire year. It is the same mistake as storing “booked” in the seat of a cinema hall. The date is the local date of departure, since the flight may start shortly after midnight and be on another day in UTC. The index from the scheduled flight to its bookings is needed when a flight is cancelled.'],
  ['t', 'How do you search for connections with stops?', 'I regard airports as nodes and scheduled flights as edges. For each airport I keep a map sorted by departure time. From the start I look at all flights of the chosen day. For each destination that is not the goal I continue with flights that depart between arrival plus minimum transfer and arrival plus maximum waiting time, as long as stops are left. Airports already visited are left out.\nThis is a depth-first search with a limit; with two stops the number remains manageable. An algorithm for the shortest path would give only one optimum, for example the earliest arrival, but users want a choice. Therefore I collect all results, limit the total duration and remove those which are worse than another in price, duration and stops. For popular routes the results are cached for a few minutes.'],
  ['t', 'Which mistakes happen with time in flight systems, and how do you avoid them?', 'The most frequent one is subtracting local times. Departure and arrival are given in the zones of their airports; the duration only results from the instants, so from ZonedDateTime with Duration.between. The second is storing an offset instead of a zone: the offset of Berlin changes with summer time, the zone Europe/Berlin contains the rule.\nThird, plusDays(1) and plusHours(24) differ on the days when the clocks change. Fourth, a flight can land on the next or even on the previous calendar day, so the arrival date must not be derived from the departure date. For flights in the future I store local time and zone as the airline announced them, and calculate the instant from that. For deadlines and log entries, on the other hand, I store instants.'],
  ['t', 'What do you do if the first leg is booked and the second one fails?', 'I try to make sure that this does not become expensive. First I only hold all legs, which costs nothing and ends by itself. Only when all holds exist do I authorise the payment and then confirm. If the hold of the second leg fails, I release the first one, and nothing has happened.\nIf something fails after that, the saga runs its compensations in reverse order: cancel confirmed legs, release holds, void the authorisation. Compensations are idempotent and are repeated until they succeed; if that does not work, a person has to take over, and there is a list for it. A common transaction is not possible, because the seats are in systems of foreign companies. Maybe I can also save the trip: look for another flight for the second leg before I give up.'],
  ['t', 'A request to the airline runs into a timeout. What next?', 'A timeout says nothing about the result. The request may have been lost, or it may have been carried out and only the answer is missing. If I treated it as a failure, a seat would remain held or even be sold without anybody knowing. If I simply sent it again, I might book twice.\nTherefore I generate a key before the call and store it with the state SENT. I repeat the request with the same key; the airline recognises it and returns the first result. If it does not support keys, I ask for a booking with my reference. If that also remains unanswered after several attempts with growing intervals, the booking is set to PENDING, and a job clarifies it later. The customer is told that we are confirming, not that they should try again.'],
  ['t', 'What is a saga, and how do you implement it in Java?', 'A saga divides an operation across several systems into steps, each of which is final in its own system, and gives each step a compensation. If a step fails, the compensations of the completed steps run in reverse order. In contrast to a transaction the intermediate states are visible, and “undo” is a new action, such as a cancellation, and not a rollback.\nIn the code a step is a pair of actions. After, or for an uncertain result already before, the execution, the compensation is put on a stack. In production the stack must not only lie in memory: before and after each call the state is written to a table, so that after a restart a job can continue or compensate. Tools such as Temporal or Camunda take over this logging. I test it by letting each step fail once.'],
  ['t', 'How do you generate booking codes?', 'The code must be short, easy to read aloud, unique and hard to guess. I take six characters from an alphabet of 32 without 0, O, 1 and I; that gives about a billion possibilities. They come from SecureRandom, since a consecutive number or a predictable generator would let strangers find valid codes.\nRandom codes can collide: with 40 000 codes the probability of at least one collision is already about half. This does no harm if a unique index exists and the program draws a new code upon a violation. Checking first and then inserting would not be safe with parallel requests. Internally the booking has its own key, so that codes can be used again after years. In addition I limit the number of attempts per address when looking up a booking with code and surname.'],
  ['t', 'How do you model partial cancellations and changes?', 'The smallest unit that can change by itself is one passenger on one leg; airlines call it a coupon. Each coupon has a state such as open, flown, refund requested, refunded, exchanged. The state of the entire booking is calculated from it and not stored separately, so both cannot contradict each other.\nIf one of two passengers cancels, their open coupons are changed and the refund is calculated by the fare conditions valid at the purchase. Some fares require that legs are flown in order: whoever does not use the first leg loses the following ones. That is a rule about the list of coupons of a passenger. The refund itself takes days, therefore two states. If the airline cancels a flight, I find all coupons concerned through an index by flight key and offer a rebooking to each of the passengers.'],
  ['t', 'Some airlines answer slowly or not at all. How does the portal remain usable?', 'For the search I do not ask the airlines live but use a copy of the schedules and cached prices. Where live requests are necessary, they run in parallel with a time limit of, for example, two seconds; results are shown as they arrive, and a slow airline does not delay the others.\nEach adapter has its own limits: a bulkhead with a maximum number of simultaneous calls and a circuit breaker that stops asking after many failures and only tests now and then whether the airline is available again. For bookings I cannot simply leave out the airline; there the stored key and repetitions help, and finally the state “being confirmed”. I measure the success rate and response time per airline and hide connections of an airline whose bookings are failing at the moment, because an offer nobody can book annoys customers more than none.'],
  ['c', 'Connections with a transfer window', 'Given `record Leg(String no, String from, String to, int dep, int arr) {}` (minutes). Write `class Routes` with `static java.util.List<String> find(java.util.List<Leg> legs, String from, String to, int minTransfer, int maxTransfer, int maxStops)`: all connections as numbers joined by `-`, sorted alphabetically. Transfer (departure − arrival) must lie within the limits, both inclusive; no airport may occur twice.', `record Leg(String no, String from, String to, int dep, int arr) {}
class Routes {
    static java.util.List<String> find(java.util.List<Leg> legs, String from, String to, int minTransfer, int maxTransfer, int maxStops) {
        return legs.stream().filter(l -> l.from().equals(from) && l.to().equals(to)).map(Leg::no).sorted().toList();
    }
}`, `List<Leg> plan = List.of(new Leg("A1", "BLR", "FRA", 200, 815), new Leg("B1", "BLR", "DXB", 255, 495), new Leg("C1", "DXB", "FRA", 540, 900),
    new Leg("C2", "DXB", "FRA", 555, 910), new Leg("C3", "DXB", "FRA", 795, 1200), new Leg("C4", "DXB", "FRA", 796, 1200),
    new Leg("D1", "BLR", "DEL", 100, 270), new Leg("E1", "DEL", "DXB", 330, 480), new Leg("F1", "DXB", "BLR", 540, 780), new Leg("G1", "BLR", "FRA", 840, 1400));
checkEq(List.of("A1", "G1"), Routes.find(plan, "BLR", "FRA", 60, 300, 0), "direct only");
checkEq(List.of("A1", "B1-C2", "B1-C3", "G1"), Routes.find(plan, "BLR", "FRA", 60, 300, 1), "45 min is too short, 301 too long");
checkEq(List.of("A1", "B1-C2", "B1-C3", "D1-E1-C1", "D1-E1-C2", "G1"), Routes.find(plan, "BLR", "FRA", 60, 300, 2), "two stops, no circle over BLR");
checkEq(List.of(), Routes.find(plan, "FRA", "BLR", 60, 300, 2), "no way back");`, `record Leg(String no, String from, String to, int dep, int arr) {}
class Routes {
    static java.util.List<String> find(java.util.List<Leg> legs, String from, String to, int minTransfer, int maxTransfer, int maxStops) {
        java.util.List<String> out = new java.util.ArrayList<>();
        for (Leg l : legs)
            if (l.from().equals(from)) go(legs, l, to, minTransfer, maxTransfer, maxStops, l.no(), new java.util.HashSet<>(java.util.Set.of(from)), out);
        java.util.Collections.sort(out);
        return out;
    }
    private static void go(java.util.List<Leg> legs, Leg last, String to, int min, int max, int stops, String path, java.util.Set<String> seen, java.util.List<String> out) {
        if (last.to().equals(to)) { out.add(path); return; }
        if (stops == 0 || !seen.add(last.to())) return;
        for (Leg n : legs) {
            int transfer = n.dep() - last.arr();
            if (n.from().equals(last.to()) && transfer >= min && transfer <= max) go(legs, n, to, min, max, stops - 1, path + "-" + n.no(), seen, out);
        }
        seen.remove(last.to());
    }
}`],
  ['c', 'Saga with compensation', 'Write `class Saga` with `Saga step(Runnable action, Runnable undo)` (fluent, only registers) and `boolean run()`. `run` executes the actions in order. If one throws a `RuntimeException`, the undos of the **completed** steps run in reverse order and `run` returns false. An undo that throws is tried up to 3 times; if it still fails, the remaining undos run nevertheless, and at the end an `IllegalStateException` is thrown.', `class Saga {
    private final java.util.List<Runnable> actions = new java.util.ArrayList<>(), undos = new java.util.ArrayList<>();
    Saga step(Runnable action, Runnable undo) { actions.add(action); undos.add(undo); return this; }
    boolean run() {
        try { actions.forEach(Runnable::run); return true; }
        catch (RuntimeException e) { undos.forEach(Runnable::run); return false; }
    }
}`, `List<String> log = new ArrayList<>();
check(new Saga().step(() -> log.add("a"), () -> log.add("-a")).step(() -> log.add("b"), () -> log.add("-b")).run(), "success");
checkEq(List.of("a", "b"), log, "no undo");
log.clear();
Runnable fail = () -> { throw new IllegalArgumentException("no seat"); };
check(!new Saga().step(() -> log.add("a"), () -> log.add("-a")).step(() -> log.add("b"), () -> log.add("-b")).step(fail, () -> log.add("-c")).step(() -> log.add("d"), () -> log.add("-d")).run(), "failure");
checkEq(List.of("a", "b", "-b", "-a"), log, "reverse order, only completed steps");
log.clear();
int[] tries = {0};
check(!new Saga().step(() -> log.add("a"), () -> { if (++tries[0] < 3) throw new RuntimeException("network"); log.add("-a"); }).step(fail, () -> { }).run(), "undo is repeated");
checkEq(List.of("a", "-a"), log, "third attempt");
log.clear();
int[] n = {0};
try {
    new Saga().step(() -> log.add("a"), () -> log.add("-a")).step(() -> log.add("b"), () -> { n[0]++; throw new RuntimeException("down"); }).step(fail, () -> { }).run();
    check(false, "must report the failed undo");
} catch (IllegalStateException e) { check(true, "reported"); }
checkEq(3, n[0], "three attempts");
checkEq(List.of("a", "b", "-a"), log, "the other undo ran nevertheless");`, `class Saga {
    private record Step(Runnable action, Runnable undo) {}
    private final java.util.List<Step> steps = new java.util.ArrayList<>();
    Saga step(Runnable action, Runnable undo) { steps.add(new Step(action, undo)); return this; }

    boolean run() {
        java.util.Deque<Runnable> done = new java.util.ArrayDeque<>();
        try {
            for (Step s : steps) { s.action().run(); done.push(s.undo()); }
            return true;
        } catch (RuntimeException e) {
            int failed = 0;
            for (Runnable undo : done) if (!attempt(undo)) failed++;
            if (failed > 0) throw new IllegalStateException(failed + " compensations failed", e);
            return false;
        }
    }
    private static boolean attempt(Runnable undo) {
        for (int i = 0; i < 3; i++) {
            try { undo.run(); return true; } catch (RuntimeException e) { /* try again */ }
        }
        return false;
    }
}`],
  ['c', 'Remove dominated connections', 'Given `record Offer(String id, int price, int minutes, int stops) {}`. Write `class Pareto` with `static java.util.List<String> best(java.util.List<Offer> offers)`: the ids of all offers that no other offer dominates, sorted by price, then duration, then id. A dominates B if A is not worse in price, minutes and stops and better in at least one. Equal offers do not dominate each other.', `record Offer(String id, int price, int minutes, int stops) {}
class Pareto {
    static java.util.List<String> best(java.util.List<Offer> offers) {
        return offers.stream().sorted(java.util.Comparator.comparingInt(Offer::price)).map(Offer::id).toList();
    }
}`, `checkEq(List.of("c", "b", "a"), Pareto.best(List.of(new Offer("a", 720, 615, 0), new Offer("b", 510, 770, 1), new Offer("c", 410, 1020, 2), new Offer("d", 560, 995, 1))), "d is dominated by b");
checkEq(List.of("x", "y"), Pareto.best(List.of(new Offer("y", 100, 100, 1), new Offer("x", 100, 100, 1))), "equal offers both stay");
checkEq(List.of("p"), Pareto.best(List.of(new Offer("q", 100, 100, 1), new Offer("p", 100, 100, 0))), "fewer stops decide");
checkEq(List.of("m", "n"), Pareto.best(List.of(new Offer("n", 200, 50, 0), new Offer("m", 200, 40, 1))), "same price, sorted by duration");
checkEq(List.of(), Pareto.best(List.of()), "no offers");`, `record Offer(String id, int price, int minutes, int stops) {}
class Pareto {
    static java.util.List<String> best(java.util.List<Offer> offers) {
        return offers.stream()
                .filter(x -> offers.stream().noneMatch(o -> dominates(o, x)))
                .sorted(java.util.Comparator.comparingInt(Offer::price).thenComparingInt(Offer::minutes).thenComparing(Offer::id))
                .map(Offer::id).toList();
    }
    private static boolean dominates(Offer a, Offer b) {
        return a.price() <= b.price() && a.minutes() <= b.minutes() && a.stops() <= b.stops()
                && (a.price() < b.price() || a.minutes() < b.minutes() || a.stops() < b.stops());
    }
}`],
],
'lld-food-ordering': [
  ['m', 'What does an order store for each dish?', ['Only the id of the dish', 'A reference to the menu', 'Only the total', 'A copy of name, price and options at the time of ordering'], 3, 'The agreement must not change when the restaurant edits its menu.'],
  ['m', 'Which price should the cart show after a change of the menu?', ['The new one', 'The old one', 'The average', 'None'], 0, 'The cart is not an agreement yet; when ordering, a difference is shown and confirmed.'],
  ['m', 'Why does the calculation return lines instead of a single number?', ['Lists are faster', 'Because of thread safety', 'To avoid tax', 'Amounts can be explained and refunded one by one'], 3, 'The total is always the sum of the lines.'],
  ['m', 'Coupon 20 % before or after the delivery fee: what follows?', ['The same amount', 'It depends on the browser', 'Different totals, so the order of the rules must be fixed', 'A compile error'], 2, 'A percentage refers to the lines before it.'],
  ['m', 'What is the advantage of a transition table over ifs in every method?', ['It is executed faster', 'Nothing can throw', 'States become unnecessary', 'All rules are in one place and can be tested completely'], 3, 'A new transition is a new row.'],
  ['m', 'Why does the table also contain the actor?', ['For statistics', 'The restaurant may accept, the customer may not', 'Enums need three values', 'For sorting'], 1, 'Permission depends on state, action and role.'],
  ['m', 'What is wrong with a state `RIDER_ASSIGNED` in the chain of the order?', ['The assignment runs in parallel to cooking', 'Riders are not enums', 'It is too long', 'The customer cannot read it'], 0, 'It may happen before, during or after cooking, and more than once.'],
  ['m', 'When may the rider collect the food?', ['When the order is READY', 'When the rider is at the restaurant', 'When both are true', 'When the customer agrees'], 2, 'Here the two state machines meet.'],
  ['m', 'Customer cancels and restaurant accepts at the same moment. What protects the order?', ['A comparison of the version when writing', 'A faster network', 'volatile', 'Two databases'], 0, 'The second writer changes 0 rows, reads again and decides anew.'],
  ['m', 'What should the timer for unanswered orders do?', ['Set the state directly', 'Send an ordinary action that the state machine checks', 'Delete the order', 'Wait for the restaurant'], 1, 'If it comes too late, the action is simply refused.'],
  ['m', 'Why is a timer in memory not sufficient in production?', ['It is too exact', 'It needs a lock', 'It is lost at a restart', 'It cannot send actions'], 2, 'A delayed message or a job over old timestamps survives.'],
  ['m', 'Where is the event about a new state stored?', ['In the same transaction as the state', 'In the app of the customer', 'Nowhere', 'After sending'], 0, 'With an outbox there is neither an event without a state nor the reverse.'],
  ['m', 'A delayed event “cooking” arrives after “delivered”. How does the recipient notice?', ['By the text', 'By the time of arrival', 'It cannot', 'By the version number of the order'], 3, 'Older versions than the one already shown are ignored.'],
  ['m', 'The food needs 20 more minutes. Which rider is the best choice?', ['The nearest one, there in 2 minutes', 'One who will be there in 19 minutes', 'One who will be there in 35 minutes', 'Any'], 1, 'Nobody waits for long, and the food is not late.'],
  ['m', 'Which formula describes the delivery time?', ['ready + rider there + ride', 'max(ready, rider there) + ride', 'min(ready, rider there) + ride', 'rider there + ride'], 1, 'Kitchen and rider run in parallel; the later one counts.'],
  ['m', 'How many valid routes are there for two orders with pick-up and delivery each?', ['2', '4', '6', '24'], 2, '4! / 2² = 6, since each pick-up must come before its delivery.'],
  ['m', 'What prevents a combined trip from ruining the first customer’s meal?', ['A limit for the delay per order', 'A shorter total distance', 'A bigger bag', 'A higher price'], 0, 'The shortest total route can still make one person wait very long.'],
  ['m', 'How do you divide 100.00 over three lines?', ['3 × 33.33', '3 × 33.34', '33.34 + 33.33 + 33.33', 'With double'], 2, 'Whole cents, and the remainder is handed out cent by cent.'],
  ['m', 'What is a sensible boundary for distributing the system over several servers?', ['By dish', 'By city', 'By the first letter of the customer', 'By price'], 1, 'Orders, restaurants and riders hardly ever cross cities.'],
  ['m', 'The rider has an accident on the way to the restaurant. What changes?', ['The order is cancelled', 'The order goes back to PLACED', 'Nothing can be done', 'The delivery goes back to SEARCHING, the order stays as it is'], 3, 'The kitchen is not affected: the advantage of two machines.'],
  ['o', `record Line(String label, long cents) {}
public class Main {
    public static void main(String[] a) {
        var bill = new java.util.ArrayList<Line>();
        bill.add(new Line("food", 50000));
        long sum = 50000;
        bill.add(new Line("coupon", -Math.min(10000, sum * 25 / 100)));
        bill.add(new Line("delivery", 4000));
        System.out.println(bill.stream().mapToLong(Line::cents).sum() + " " + bill.get(1).cents());
    }
}`, ['41500 -12500', '44000 -10000', '64000 10000', '44000 -12500'], 1, '25 % would be 12500, but the maximum is 10000.'],
  ['o', `long before = 30000, fee = 4000;
long couponFirst = before - before * 20 / 100 + fee;
long couponLast = (before + fee) - (before + fee) * 20 / 100;
System.out.println(couponFirst + " " + couponLast);`, ['28000 27200', '27200 28000', '28000 28000', '24000 27200'], 0, 'The order of the rules makes a difference of 800.'],
  ['o', `long total = 10000;
int n = 3;
long base = total / n, rest = total % n, sum = 0;
StringBuilder sb = new StringBuilder();
for (int i = 0; i < n; i++) { long part = base + (i < rest ? 1 : 0); sum += part; sb.append(part).append(' '); }
System.out.println(sb + "= " + sum);`, ['3333 3333 3333 = 9999', '3334 3334 3334 = 10002', '3334 3333 3333 = 10000', '3333 3333 3334 = 10000'], 2, 'The remainder 1 goes to the first part.'],
  ['o', `java.math.BigDecimal net = new java.math.BigDecimal("3.33");
var tax = net.multiply(new java.math.BigDecimal("0.05"));
System.out.println(tax + " " + tax.setScale(2, java.math.RoundingMode.HALF_UP) + " " + tax.multiply(new java.math.BigDecimal(3)).setScale(2, java.math.RoundingMode.HALF_UP));`, ['0.17 0.17 0.51', '0.1665 0.16 0.50', '0.1665 0.17 0.51', '0.1665 0.17 0.50'], 3, 'Per line 3 × 0.17 = 0.51, on the total 0.50: decide where to round.'],
  ['o', `enum S { PLACED, ACCEPTED, CANCELLED }
public class Main {
    static S state = S.PLACED;
    static int version = 0;
    static boolean change(S to, int seen) {
        if (seen != version) return false;
        state = to; version++;
        return true;
    }
    public static void main(String[] a) {
        int customer = version, restaurant = version;
        System.out.println(change(S.ACCEPTED, restaurant) + " " + change(S.CANCELLED, customer) + " " + state);
    }
}`, ['true true CANCELLED', 'true false ACCEPTED', 'false true CANCELLED', 'true false CANCELLED'], 1, 'The second writer has an outdated version and is refused.'],
  ['o', `Map<String, Map<String, String>> table = Map.of("PLACED", Map.of("accept", "ACCEPTED", "cancel", "CANCELLED"), "ACCEPTED", Map.of("cook", "COOKING"));
String s = "PLACED";
for (String action : List.of("cook", "accept", "accept", "cook")) {
    String next = table.getOrDefault(s, Map.of()).get(action);
    if (next != null) s = next; else System.out.print("no ");
}
System.out.println(s);`, ['no no COOKING', 'no COOKING', 'no no no PLACED', 'no no ACCEPTED'], 0, 'The first cook and the second accept are refused.'],
  ['o', `int ready = 20, ride = 10;
for (int there : new int[] {2, 19, 24}) System.out.print(Math.max(ready, there) + ride + "/" + Math.max(0, ready - there) + " ");`, ['12/18 29/1 34/0', '30/18 30/1 30/0', '30/18 30/1 34/0', '32/18 49/1 54/0'], 2, 'Food time and idle time: the second rider is as quick as the first, but hardly waits.'],
  ['o', `record Dish(String id, long cents) {}
public class Main {
    public static void main(String[] a) {
        java.util.Map<String, Dish> menu = new java.util.HashMap<>();
        menu.put("d1", new Dish("d1", 120));
        String cartRef = "d1";
        long ordered = menu.get(cartRef).cents();
        menu.put("d1", new Dish("d1", 150));
        System.out.println(ordered + " " + menu.get(cartRef).cents());
    }
}`, ['150 150', '120 120', '150 120', '120 150'], 3, 'The order copied the price, the cart follows the menu.'],
  ['o', `List<String> log = new ArrayList<>();
List<Consumer<String>> listeners = List.of(e -> log.add("app " + e), e -> { throw new IllegalStateException("push failed"); }, e -> log.add("kitchen " + e));
for (Consumer<String> l : listeners) {
    try { l.accept("READY"); } catch (RuntimeException e) { log.add(e.getMessage()); }
}
System.out.println(log);`, ['[app READY]', '[app READY, push failed]', '[app READY, push failed, kitchen READY]', '[app READY, kitchen READY]'], 2, 'With a try per listener, one failure does not stop the others.'],
  ['o', `long f = 1;
StringBuilder sb = new StringBuilder();
for (int n = 1; n <= 4; n++) {
    f = 1;
    for (int i = 2; i <= 2 * n; i++) f *= i;
    sb.append(f >> n).append(' ');
}
System.out.println(sb.toString().trim());`, ['1 6 90 2520', '2 24 720 40320', '1 4 9 16', '1 6 90 1260'], 0, '(2n)! / 2ⁿ valid routes: trying all is only sensible for two or three orders.'],
  ['o', `int shown = 0;
String view = "";
int[] versions = {1, 2, 4, 3, 4};
String[] texts = {"accepted", "cooking", "delivered", "picked up", "delivered"};
for (int i = 0; i < versions.length; i++)
    if (versions[i] > shown) { shown = versions[i]; view = texts[i]; }
System.out.println(shown + " " + view);`, ['3 picked up', '4 delivered', '5 delivered', '4 picked up'], 1, 'Late and repeated events do not turn the display back.'],
  ['o', `Map<String, Integer> cart = new LinkedHashMap<>();
cart.merge("dosa", 2, Integer::sum);
cart.merge("idli", 1, Integer::sum);
cart.merge("dosa", 1, Integer::sum);
cart.computeIfPresent("idli", (k, v) -> v - 1 == 0 ? null : v - 1);
System.out.println(cart);`, ['{dosa=2, idli=0}', '{dosa=3, idli=0}', '{dosa=1}', '{dosa=3}'], 3, 'merge adds up quantities; null removes the entry.'],
  ['t', 'Which classes do you need for food ordering, and who is responsible for what?', 'The cart belongs to the customer and refers to dishes of one restaurant. Pricing is a calculation without state that turns the cart and context into a list of lines. The order is the agreement: it copies names, prices and options and controls its course by means of a table of transitions. The delivery is a separate object with rider, route and its own states.\nIn addition there are events that inform the app, the kitchen display and billing without the order knowing them, and a planner that chooses riders. Restaurant and menu are master data and are changed independently. The most important separation is that between order and delivery, since kitchen and rider work in parallel. They only meet when the food is collected.'],
  ['t', 'How do you implement the states of an order?', 'I write the permitted transitions as a table: from which state, by which action, which actor leads to which next state, and what happens to the money. A single method apply checks the table, refuses everything that is not in it, sets the new state, increases the version, and creates an event. So all rules are visible in one place, and a complete test over all combinations is a loop.\nIf statements distributed over many methods are error-prone, because each new state has to be considered everywhere. The State pattern with one class per state is worthwhile if the states have a lot of different behaviour. Here they mainly differ in what is allowed, and that is data. In the database I update the row with a condition on the version, so that two simultaneous actions cannot overwrite each other.'],
  ['t', 'Customer and restaurant press a button at the same time. What happens?', 'Both have seen the order in the state PLACED with version 3. The restaurant accepts: the update with the condition version = 3 changes one row, and the order is now ACCEPTED with version 4. The cancellation by the customer carries version 3 as well, so its update changes no row. The program reads the order again and sees that it has been accepted.\nNow it depends on the rules: cancelling an accepted order may still be allowed, but at other conditions. Therefore I do not simply repeat the action but show the customer the new situation if the cost changes. Without this check the last one would win: the order would be cancelled while the restaurant cooks. In a single process, a lock per order does the same; the listeners are called outside the lock.'],
  ['t', 'How do you calculate the price so that it remains extensible and correct?', 'The bill is a list of lines, each with a label and an amount in cents. Rules such as packing, delivery fee, surcharge, coupon and tax implement a common interface; each sees the lines so far and adds one. Their order is defined in a single list, since a discount before or after a fee gives different amounts.\nThe total is always the sum of the lines and is never calculated separately. I round once per tax rate and not on each line, unless the law requires otherwise. If a discount has to be distributed over dishes, I hand out the remaining cents one by one, so that the parts add up to the whole. The order stores the finished lines; later changes of rules do not affect it. For coupons I also check the minimum value, the maximum discount, and that they are used only once.'],
  ['t', 'What happens if the restaurant does not react?', 'Each state in which one party waits for another has a time limit. After, say, five minutes in PLACED, the system triggers the action reject. The order becomes REJECTED, the payment is refunded or the authorisation is released, and the customer gets suggestions for other restaurants.\nThe timer only sends an action and does not set the state itself. If the restaurant has accepted in the last second, the table refuses the rejection by the system, and nothing goes wrong; for the same reason a repeated timer does no harm. As a timer in memory is lost on a restart, I use a delayed message or a job that looks for orders older than five minutes in the state PLACED. In addition, a restaurant that misses several orders is shown as closed.'],
  ['t', 'How do you find the right rider?', 'The food is delivered at the later of two moments, food ready and rider at the restaurant, plus the ride. The nearest rider is therefore not automatically the best: someone who is there after two minutes would wait eighteen if the food needs twenty. I sort by lateness for the customer, then by waiting time of the rider, then by distance. Riders who are finishing a delivery nearby are candidates too, with their remaining time.\nI do not start the search when the order is placed but at a time calculated from the expected cooking time and the typical way. The assignment itself is an offer with a time limit: a rider has at most one offer, and accepting changes the state from offered to busy atomically. If nobody accepts, the circle gets bigger, and later support is informed.'],
  ['t', 'When would you combine two orders on one trip?', 'If the total way gets shorter and no customer has to wait much longer than if their order were delivered alone. I treat it as a route with stops: each order has a pick-up and a delivery, and the pick-up must come first. For two orders there are six such routes. I calculate the time of each delivery, taking into account that the rider may have to wait at the restaurant until the food is ready.\nThen I discard all routes on which an order arrives more than the permitted number of minutes late, and take the shortest of the remaining ones. If there is none, I do not combine. Looking only at the total distance would be wrong, since it might deliver the first meal cold. For more orders I do not try all routes but insert the new stops at the best positions of the existing one.'],
  ['t', 'How do the other parts of the system learn about changes?', 'The order publishes an event after each transition: id, old and new state, actor, version and time. The app of the customer, the kitchen display, billing and statistics are recipients that register for it. The order knows none of them, so that a new recipient does not change the core. In one process this is the observer pattern, between services a topic with the order id as the key, so that the sequence per order is preserved.\nThe event is stored in an outbox table in the same transaction as the state and sent afterwards by a separate process. Without this there could be an event for an order that was rolled back, or a change of state nobody hears of. Since messages may arrive twice, recipients compare the version and ignore older or known ones.'],
  ['t', 'How do you handle cancellations and refunds?', 'Whether cancelling is possible and what it costs depends on the state and on who cancels. So the refund rule is part of the transition: before acceptance and shortly afterwards the full amount, during cooking only the delivery fee, after pick-up not by the customer at all. If the restaurant cancels, the customer gets everything back.\nThe change of state and the entry “refund of x is due” are stored in one transaction. The payment provider is called afterwards by a job that uses an idempotency key and repeats until it succeeds. So neither is the money forgotten nor paid out twice. Used coupons and reserved limited dishes are released again. Partial refunds, for example for a missing dish, refer to the stored line of the bill including its share of the discount.'],
  ['t', 'How do you test this design?', 'The state machine is small enough for a complete test: for all combinations of state, action and actor I compare with a list of the permitted ones. Then typical courses: normal delivery, rejection, cancellation in each phase with the refund expected, the time limit before and after acceptance, two actions with the same version.\nFor the price I test each rule alone, the order of the rules, limits of the coupon, and as a law that the total equals the sum of the lines; with random values I check that a distributed discount adds up exactly. For the choice of riders I use small maps with whole minutes and an injected clock. The routes are compared with the simple solution of delivering separately: a combined route may never exceed the permitted delay.'],
  ['c', 'State machine as a table', 'Write `class Flow` with `void allow(String from, String action, String actor, String to)`, `boolean can(String state, String action, String actor)` and `String next(String state, String action, String actor)`; `next` throws `IllegalStateException` if it is not allowed. Registering the same `from`/`action`/`actor` with a **different** target throws `IllegalArgumentException`, with the same target it is harmless. Also `java.util.Set<String> finalStates()`: states that are reachable but have no way out, sorted.', `class Flow {
    private final java.util.Map<String, String> table = new java.util.HashMap<>();
    void allow(String from, String action, String actor, String to) { table.put(from + action, to); }
    boolean can(String state, String action, String actor) { return table.containsKey(state + action); }
    String next(String state, String action, String actor) { return table.get(state + action); }
    java.util.Set<String> finalStates() { return new java.util.TreeSet<>(table.values()); }
}`, `Flow f = new Flow();
f.allow("PLACED", "accept", "restaurant", "ACCEPTED");
f.allow("PLACED", "cancel", "customer", "CANCELLED");
f.allow("ACCEPTED", "cook", "restaurant", "COOKING");
f.allow("COOKING", "cancel", "customer", "CANCELLED");
f.allow("COOKING", "finish", "restaurant", "READY");
checkEq("ACCEPTED", f.next("PLACED", "accept", "restaurant"), "allowed");
check(!f.can("PLACED", "accept", "customer"), "wrong actor");
check(!f.can("ACCEPTED", "accept", "restaurant"), "wrong state");
check(!f.can("UNKNOWN", "accept", "restaurant"), "unknown state");
try { f.next("READY", "cook", "restaurant"); check(false, "refused"); } catch (IllegalStateException e) { check(true, "refused"); }
f.allow("PLACED", "accept", "restaurant", "ACCEPTED");
try { f.allow("PLACED", "accept", "restaurant", "COOKING"); check(false, "contradiction"); } catch (IllegalArgumentException e) { check(true, "contradiction"); }
checkEq("ACCEPTED", f.next("PLACED", "accept", "restaurant"), "unchanged after the contradiction");
checkEq("[CANCELLED, READY]", f.finalStates().toString(), "final states");
Flow g = new Flow();
g.allow("a", "bc", "d", "X");
check(!g.can("ab", "c", "d"), "keys must not be glued together");`, `class Flow {
    private record Key(String state, String action, String actor) {}
    private final java.util.Map<Key, String> table = new java.util.HashMap<>();

    void allow(String from, String action, String actor, String to) {
        String old = table.putIfAbsent(new Key(from, action, actor), to);
        if (old != null && !old.equals(to)) throw new IllegalArgumentException("already leads to " + old);
    }
    boolean can(String state, String action, String actor) { return table.containsKey(new Key(state, action, actor)); }
    String next(String state, String action, String actor) {
        String to = table.get(new Key(state, action, actor));
        if (to == null) throw new IllegalStateException(actor + " cannot " + action + " in " + state);
        return to;
    }
    java.util.Set<String> finalStates() {
        java.util.Set<String> out = new java.util.TreeSet<>(table.values());
        table.keySet().forEach(k -> out.remove(k.state()));
        return out;
    }
}`],
  ['c', 'Distribute a discount', 'Write `class Split` with `static long[] discount(long[] lines, long discount)`: distributes `discount` (cents, 0 … sum of the lines) in proportion to the lines. First everyone gets the share rounded **down**; the missing cents go one by one to the lines with the largest remainder (ties: smaller index). The sum must be exact, and no line may get more than its value.', `class Split {
    static long[] discount(long[] lines, long discount) {
        long sum = java.util.Arrays.stream(lines).sum();
        return java.util.Arrays.stream(lines).map(l -> Math.round((double) l * discount / sum)).toArray();
    }
}`, `checkEq("[34, 33, 33]", Arrays.toString(Split.discount(new long[] {500, 500, 500}, 100)), "equal lines");
checkEq("[80, 20]", Arrays.toString(Split.discount(new long[] {24000, 6000}, 100)), "proportional");
checkEq("[1, 0, 0]", Arrays.toString(Split.discount(new long[] {7, 7, 7}, 1)), "one cent");
checkEq("[0, 1, 1]", Arrays.toString(Split.discount(new long[] {1, 5, 4}, 2)), "largest remainders");
checkEq("[0, 0]", Arrays.toString(Split.discount(new long[] {10, 20}, 0)), "nothing");
checkEq("[10, 20]", Arrays.toString(Split.discount(new long[] {10, 20}, 30)), "everything");
checkEq("[0, 0]", Arrays.toString(Split.discount(new long[] {0, 0}, 0)), "free dishes");
Random r = new Random(11);
for (int t = 0; t < 500; t++) {
    long[] l = r.longs(1 + r.nextInt(8), 0, 5000).toArray();
    long sum = Arrays.stream(l).sum(), d = sum == 0 ? 0 : r.nextLong(sum + 1);
    long[] p = Split.discount(l, d);
    if (Arrays.stream(p).sum() != d) check(false, "sum must be exact for " + Arrays.toString(l) + " / " + d);
    for (int i = 0; i < l.length; i++) if (p[i] < 0 || p[i] > l[i]) check(false, "line " + i + " out of range");
}
check(true, "random bills");`, `class Split {
    static long[] discount(long[] lines, long discount) {
        long sum = java.util.Arrays.stream(lines).sum();
        long[] part = new long[lines.length];
        if (sum == 0) return part;
        long left = discount;
        Integer[] order = new Integer[lines.length];
        for (int i = 0; i < lines.length; i++) {
            part[i] = lines[i] * discount / sum;
            left -= part[i];
            order[i] = i;
        }
        java.util.Arrays.sort(order, java.util.Comparator.comparingLong((Integer i) -> -(lines[i] * discount % sum)));
        for (int k = 0; k < left; k++) part[order[k]]++;
        return part;
    }
}`],
  ['c', 'Just-in-time rider', 'Given `record Courier(String name, int freeIn, int way) {}` (minutes until free, then way to the restaurant). Write `class JustInTime` with `static String choose(java.util.List<Courier> list, int readyIn, int maxLate)`: minimise first the lateness (arrival after `readyIn`), then the idle time, then the way, then the name. Couriers more than `maxLate` minutes late are not eligible; `null` if nobody is. And `static int searchAt(int readyIn, int typicalWay, int reserve)`: the minute at which the search should start, at least 0.', `record Courier(String name, int freeIn, int way) {}
class JustInTime {
    static String choose(java.util.List<Courier> list, int readyIn, int maxLate) {
        return list.stream().min(java.util.Comparator.comparingInt(Courier::way)).map(Courier::name).orElse(null);
    }
    static int searchAt(int readyIn, int typicalWay, int reserve) { return 0; }
}`, `List<Courier> all = List.of(new Courier("near", 0, 2), new Courier("mid", 0, 12), new Courier("busy", 10, 9), new Courier("far", 0, 24));
checkEq("busy", JustInTime.choose(all, 20, 10), "waits one minute");
checkEq("near", JustInTime.choose(all, 0, 10), "food is ready: least late");
checkEq("near", JustInTime.choose(all, 2, 10), "exactly in time");
checkEq("far", JustInTime.choose(all, 30, 10), "least idle time");
checkEq(null, JustInTime.choose(List.of(new Courier("late", 20, 20)), 10, 15), "30 minutes late");
checkEq("late", JustInTime.choose(List.of(new Courier("late", 20, 20)), 25, 15), "exactly the limit");
checkEq("b", JustInTime.choose(List.of(new Courier("a", 5, 10), new Courier("b", 8, 7)), 20, 0), "same arrival: shorter way");
checkEq("a", JustInTime.choose(List.of(new Courier("c", 5, 5), new Courier("a", 5, 5)), 20, 0), "then the name");
checkEq(null, JustInTime.choose(List.of(), 5, 5), "nobody");
checkEq(7, JustInTime.searchAt(20, 10, 3), "later");
checkEq(0, JustInTime.searchAt(8, 10, 3), "at once");`, `record Courier(String name, int freeIn, int way) {}
class JustInTime {
    static String choose(java.util.List<Courier> list, int readyIn, int maxLate) {
        return list.stream()
                .filter(c -> late(c, readyIn) <= maxLate)
                .min(java.util.Comparator.comparingInt((Courier c) -> late(c, readyIn))
                        .thenComparingInt(c -> Math.max(0, readyIn - arrival(c)))
                        .thenComparingInt(Courier::way)
                        .thenComparing(Courier::name))
                .map(Courier::name).orElse(null);
    }
    static int searchAt(int readyIn, int typicalWay, int reserve) { return Math.max(0, readyIn - typicalWay - reserve); }
    private static int arrival(Courier c) { return c.freeIn() + c.way(); }
    private static int late(Courier c, int readyIn) { return Math.max(0, arrival(c) - readyIn); }
}`],
],
'lld-cab-booking': [
  ['m', 'Why does a `TreeSet` sorted by longitude not help with the search nearby?', ['It is not thread-safe', 'Neighbours in the order may be far apart in latitude', 'It cannot store doubles', 'It is unsorted'], 1, 'One order represents one dimension only, a position has two.'],
  ['m', 'What does moving a driver within the same grid cell cost?', ['O(1): only the position changes', 'O(n)', 'O(log n)', 'The grid is rebuilt'], 0, 'Only a change of cells touches two sets.'],
  ['m', 'Why `Math.floor(x / size)` instead of `(int) (x / size)`?', ['It is faster', 'It avoids overflow', 'There is no difference', 'The cast rounds towards 0, so the cells −1 and 0 would merge'], 3, '(int) -0.3 is 0, but the point belongs to cell -1.'],
  ['m', 'After searching rings 0 to r (cell size s), up to which distance is the result certain?', ['s', '(r + 1) × s', 'r × s / 2', 'r × s'], 3, 'The rider may stand at the very edge of their cell.'],
  ['m', 'What is the consequence of a grid with cells that are far too small?', ['Wrong results', 'Many empty rings are searched', 'Drivers are lost', 'Memory errors'], 1, 'Too large is also bad: then each cell contains hundreds of drivers.'],
  ['m', 'Which structure adapts to very uneven density?', ['A quadtree', 'A uniform grid', 'A sorted list', 'A queue'], 0, 'Dense cells are divided further, empty areas stay large.'],
  ['m', 'The index says “Ravi is free”, but he was booked a moment ago. What happens?', ['Two trips for Ravi', 'The index must be locked', 'The CAS on his status fails, and the next candidate is tried', 'The request ends'], 2, 'The index proposes, the claim decides.'],
  ['m', 'What does the driver status `OFFERED` correspond to in the cinema example?', ['A sold seat', 'A free seat', 'A show', 'A hold with a time limit'], 3, 'While the driver is deciding, nobody else may claim them.'],
  ['m', 'Acceptance and timeout arrive at the same moment. How do you prevent both from taking effect?', ['With sleep', 'Both are a compareAndSet starting from OFFERED', 'The timeout always wins', 'With two locks'], 1, 'Only one can change the status from OFFERED to something else.'],
  ['m', 'Why do you remember refusals per request?', ['For the rating', 'For the invoice', 'Otherwise the nearest driver is asked again at once', 'Because of the grid'], 2, 'After the refusal this driver is free and still the nearest.'],
  ['m', 'What is a disadvantage of offering a trip to several drivers at once?', ['Many press accept in vain', 'It is slower', 'The trip is assigned twice', 'The price rises'], 0, 'Frustrated drivers learn to ignore offers.'],
  ['m', 'What is the PIN at the start of a trip for?', ['To encrypt the position', 'To pay', 'To shorten the trip', 'It proves that the right passenger is in the car'], 3, 'It also prevents trips started without a passenger.'],
  ['m', 'After a crash, a driver is `BUSY` without a trip. How would this have been avoided?', ['Trip and driver change in one transaction', 'By a larger grid', 'With volatile', 'With a longer time limit'], 0, 'Or the status is derived from the open trips.'],
  ['m', 'The surge falls from 1.5 to 1.0 during the trip. What does the rider pay?', ['With 1.0', 'With the 1.5 that was promised', 'With the average', 'Nothing'], 1, 'The surge is part of the quote; the reverse case would be just as fixed.'],
  ['m', 'In what order is the minimum fare applied in `max(minimum, base + km + min) × surge`?', ['After the surge', 'Never', 'Before the surge', 'Only at night'], 2, 'So the surge applies to the minimum too; clarify this with the interviewer.'],
  ['m', 'Why is the surge determined by steps and a time window?', ['For the database', 'Because doubles are forbidden', 'For more revenue', 'So that the price does not flicker with every request'], 3, 'In addition an upper limit applies.'],
  ['m', 'Which value may be approximate?', ['The position in the index', 'The fare', 'The status at the claim', 'The state of the trip'], 0, 'It is out of date after a few seconds anyway.'],
  ['m', 'Two position reports of a driver are processed in the wrong order. What helps?', ['A larger cell', 'Compare the time stamp and ignore the older one', 'A lock on the index', 'Doubling the reports'], 1, 'Or process all reports of a driver in one thread.'],
  ['m', 'How do you use an expensive map service sensibly?', ['For every driver in the city', 'Never', 'Only for the few candidates of the rough search', 'After the trip'], 2, 'Cheap straight-line distance first, real driving time for about five.'],
  ['m', 'What is the best test of the ring search?', ['One example in the centre', 'A test with one driver', 'Measuring the time', 'Comparison with a full scan for many random points'], 3, 'It finds the hasty stop, negative coordinates and forgotten moves.'],
  ['o', `for (double x : new double[] {-1200, -300, 300, 1000}) System.out.print((int) (x / 1000) + "/" + (int) Math.floor(x / 1000) + " ");`, ['-1/-2 0/-1 0/0 1/1', '-2/-2 -1/-1 0/0 1/1', '-1/-1 0/0 0/0 1/1', '-1/-2 0/0 0/0 1/1'], 0, 'The cast rounds towards zero, floor always downwards.'],
  ['o', `int total = 0;
StringBuilder sb = new StringBuilder();
for (int r = 0; r <= 3; r++) {
    int ring = 0;
    for (int dx = -r; dx <= r; dx++)
        for (int dy = -r; dy <= r; dy++)
            if (Math.max(Math.abs(dx), Math.abs(dy)) == r) ring++;
    total += ring;
    sb.append(ring).append(' ');
}
System.out.println(sb + "= " + total);`, ['1 4 8 12 = 25', '1 9 25 49 = 84', '1 8 16 24 = 49', '0 8 16 24 = 48'], 2, 'Ring r has 8r cells; together (2r + 1)² = 49.'],
  ['o', `public class Main {
    enum S { FREE, OFFERED, BUSY }
    public static void main(String[] a) {
        var s = new java.util.concurrent.atomic.AtomicReference<S>(S.FREE);
        System.out.println(s.compareAndSet(S.FREE, S.OFFERED) + " " + s.compareAndSet(S.FREE, S.OFFERED) + " "
            + s.compareAndSet(S.OFFERED, S.FREE) + " " + s.compareAndSet(S.OFFERED, S.BUSY) + " " + s.get());
    }
}`, ['true true true true BUSY', 'true false true true BUSY', 'true false false true BUSY', 'true false true false FREE'], 3, 'The timeout came first, so the late acceptance fails.'],
  ['o', `long base = 5000, perKm = 1400, perMin = 150, minimum = 9000;
for (long[] t : new long[][] {{1000, 120}, {5000, 600}}) {
    long raw = base + perKm * t[0] / 1000 + perMin * t[1] / 60;
    System.out.print(raw + ">" + Math.max(minimum, raw) * 150 / 100 + " ");
}`, ['6700>10050 13500>20250', '6700>13500 13500>20250', '6700>9000 13500>20250', '6400>13500 12000>18000'], 1, 'The short trip is raised to the minimum before the surge.'],
  ['o', `NavigableMap<Double, Integer> steps = new TreeMap<>(Map.of(0.0, 100, 1.0, 120, 1.5, 150, 2.0, 200));
for (double ratio : new double[] {0.99, 1.0, 1.7, 40}) System.out.print(steps.floorEntry(ratio).getValue() + " ");`, ['100 100 150 200', '120 120 200 200', '100 120 150 200', '100 120 200 200'], 2, 'floorEntry finds the step that applies from this ratio on.'],
  ['o', `Map<String, Integer> metres = new LinkedHashMap<>();
metres.put("Ravi", 400); metres.put("Meera", 650); metres.put("Kiran", 1200);
Set<String> refused = new HashSet<>(Set.of("Ravi"));
Supplier<String> next = () -> metres.entrySet().stream().filter(e -> !refused.contains(e.getKey())).min(Map.Entry.comparingByValue()).map(Map.Entry::getKey).orElse("nobody");
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 3; i++) { String d = next.get(); sb.append(d).append(' '); refused.add(d); }
System.out.println(sb.toString().trim());`, ['Meera Kiran nobody', 'Ravi Meera Kiran', 'Meera Meera Meera', 'Kiran Meera nobody'], 0, 'Whoever has refused is not asked again.'],
  ['o', `double size = 1000, me = 990;
double[] mine = {100}, next = {1040};
double hasty = Math.abs(mine[0] - me);
double right = hasty;
if (hasty > 0 * size) right = Math.min(right, Math.abs(next[0] - me));
System.out.println(hasty + " " + right);`, ['890.0 890.0', '50.0 50.0', '50.0 890.0', '890.0 50.0'], 3, 'After ring 0 nothing is certain, so the next ring is searched as well.'],
  ['o', `long quotedMetres = 8000, quoted = 20000, actual = 28000;
for (long metres : new long[] {8500, 9600, 9601})
    System.out.print((metres * 10 <= quotedMetres * 12 ? quoted : actual) + " ");`, ['20000 28000 28000', '20000 20000 28000', '20000 20000 20000', '28000 28000 28000'], 1, 'Up to and including 20 % more distance, the promise holds.'],
  ['o', `int[][] eta = {{2, 3}, {3, 9}};
int greedy = eta[0][0] + eta[1][1];
int best = Math.min(eta[0][0] + eta[1][1], eta[0][1] + eta[1][0]);
System.out.println(greedy + " " + best);`, ['11 6', '6 6', '11 11', '5 6'], 0, 'If rider 1 takes the nearest driver, rider 2 waits 9 minutes; assigned together it is 3 + 3.'],
  ['o', `long offeredAt = 100, limit = 15;
for (long now : new long[] {114, 115, 116}) System.out.print((now - offeredAt >= limit ? "expired" : "open") + " ");`, ['open open expired', 'expired expired expired', 'open expired expired', 'open open open'], 2, 'With >= the offer has expired exactly after 15 seconds.'],
  ['o', `enum S { ASSIGNED, ARRIVED, STARTED, COMPLETED }
public class Main {
    static long fee(S s, long seconds) {
        if (s.compareTo(S.STARTED) >= 0) throw new IllegalStateException("too late in " + s);
        return seconds > 120 ? 3000 : 0;
    }
    public static void main(String[] a) {
        System.out.print(fee(S.ASSIGNED, 120) + " " + fee(S.ARRIVED, 121) + " ");
        try { System.out.println(fee(S.STARTED, 10)); } catch (IllegalStateException e) { System.out.println(e.getMessage()); }
    }
}`, ['3000 3000 too late in STARTED', '0 3000 too late in STARTED', '0 3000 0', '0 0 too late in STARTED'], 1, 'Exactly 120 seconds are still free, and after the start cancelling is impossible.'],
  ['o', `Map<String, Long> seen = new HashMap<>();
Map<String, Integer> at = new HashMap<>();
long[] time = {10, 14, 12, 18};
int[] pos = {100, 140, 120, 180};
StringBuilder sb = new StringBuilder();
for (int i = 0; i < time.length; i++) {
    if (time[i] > seen.getOrDefault("Ravi", -1L)) { seen.put("Ravi", time[i]); at.put("Ravi", pos[i]); }
    sb.append(at.get("Ravi")).append(' ');
}
System.out.println(sb.toString().trim());`, ['100 140 120 180', '100 120 140 180', '100 140 140 180', '100 100 100 100'], 2, 'The report from second 12 arrives late and is ignored.'],
  ['t', 'Which classes would you design for a cab booking system?', 'Driver with master data, and separately the quickly changing part: position and status. Trip is the connecting entity between rider and driver with start, destination, promised price, times and state. DriverIndex is the spatial search with the operations move, remove and nearest. Matcher makes a request into a trip: it takes candidates, claims a driver and manages offers with time limits. FarePolicy calculates prices from a tariff, and SurgePolicy supplies the factor for an area.\nThe map service is an interface for driving times so that tests work without it. The clock is injected. I would explain in depth the search, the atomic claim, and the table of states, because these three contain the difficult parts; the rest is data.'],
  ['t', 'How do you find the nearest free drivers efficiently?', 'I divide the city into a grid with cells of, say, one kilometre. A map leads from the cell to the set of drivers in it. A position update calculates the cell with floor; usually it stays the same, otherwise the driver is moved from one set to the other. So updating is O(1).\nThe search looks at the cell of the rider and then ring by ring around it. The important detail is the stop condition: a driver in the own cell can be further away than one in the next cell. After ring r everything up to r times the cell size is certain, so I stop only when the n-th best driver found is within that distance. For the few candidates I then ask the map service for real driving times, since a river or a one-way street changes the order.'],
  ['t', 'How do you ensure that a driver never gets two trips?', 'By an atomic change of status. The search only provides proposals, which may be a moment old. The program then goes through the candidates and calls compareAndSet from FREE to OFFERED on the status of the driver. If two requests want the same driver, exactly one succeeds; the other one takes the next candidate. There is no lock on the whole index and no deadlock, because only one object is claimed at a time.\nWith several servers the same happens in the database: an update of the driver with the condition status = FREE, and the number of changed rows decides. In addition, a unique index on driver for open trips is a safety net. Also the ways out of OFFERED, acceptance, refusal and timeout, are conditional changes, so that a late acceptance cannot revive an expired offer.'],
  ['t', 'What happens if a driver does not respond to the offer?', 'The offer has a time limit of about 15 seconds. When it expires, the status of the driver changes from OFFERED to FREE by compare-and-set, and the request goes to the next candidate. The driver who did not respond is remembered for this request, otherwise as the nearest they would get it again at once. If somebody misses several offers in succession, the system sets them to offline.\nIf acceptance and timeout coincide, only one of the two changes is successful; the other gets a clear answer. After several unsuccessful offers the circle of the search gets bigger, and after a total limit of perhaps two minutes the request ends with “no driver found”. The timer must not depend on one server staying alive: a restart checks which offers are older than the limit.'],
  ['t', 'Which strategies for assigning drivers do you know?', 'The simplest is greedy: the first request gets the nearest driver, offered one after the other. It is easy to understand, but slow with many refusals and not always the best overall. The second is to offer to several drivers at once, and the first acceptance wins. The waiting time falls, but the others have pressed in vain.\nThe third gathers requests for a few seconds and solves the assignment for all of them together, for example with the Hungarian algorithm on the driving times. The total waiting time falls, because the nearest driver of one rider may be the only one for another. The price is a small delay and more complexity. In the design they are implementations of one interface MatchingStrategy; the claim of the driver stays the same for all, and so correctness does not depend on the strategy.'],
  ['t', 'How do you design the fare including surge?', 'A tariff per car type contains base, price per kilometre, price per minute and minimum. The calculation is a pure function of tariff, distance, duration and surge, in whole cents, with metres and seconds as whole numbers, rounded once at the end. Tolls and fees are separate lines and are not multiplied.\nThe surge results from the ratio of requests to free drivers in an area within the last minutes, by means of a table of steps with an upper limit. When booking, price and surge are stored in the trip: this is a promise. At the end it holds if the distance has not grown by more than an agreed percentage; otherwise I calculate with the actual values and still with the stored surge. So the rider never experiences a surprise because of a factor that has changed on the way.'],
  ['t', 'Describe the states of a trip and typical errors.', 'After the acceptance the trip is ASSIGNED, then ARRIVED, STARTED and COMPLETED; before the start it may be CANCELLED. A table defines which actor may trigger which transition. The start requires the PIN of the rider. The cancellation is free within the first two minutes and costs a fee afterwards; after the start one can only end the trip early.\nThe most common error is that trip and driver get out of step: the trip is finished, but the driver stays BUSY, because the program crashed between the two changes. Therefore both belong in one transaction, or the status of the driver is derived from the open trips. The second error is repeated messages from the app in a tunnel: “complete” arrives twice. The second call must return the same result and not charge again.'],
  ['t', 'How do you deal with thousands of position updates per second?', 'First I decide how exact the position must be. It is a few seconds old anyway, so the index may be approximate. The position is a reference to an immutable point in a volatile field, the cells are concurrent sets in a ConcurrentHashMap. If a driver is briefly in two cells or in none during a move, one candidate is found twice or missed once, which has no consequences, because the claim on the status is exact.\nI do not write each position to the database, but keep it in memory; for the route of a running trip I store points in batches. Reports of one driver are processed in sequence, or I compare time stamps, so that an old position does not overwrite a new one. For more load I divide by region, because searches hardly ever cross the border; at the edge the neighbouring region is asked as well.'],
  ['t', 'How would you add shared rides?', 'The trip becomes a route with stops: each passenger has a pick-up and a drop-off, and the pick-up comes first. A driver is then not simply free or busy but has free seats and a remaining route. For a new request I look for drivers nearby with a free seat, insert the two new stops at every possible pair of positions in the route, and calculate the additional time.\nAn insertion is permitted if no passenger gets a detour greater than agreed and the seats are sufficient on every section. The cheapest permitted one wins. The claim changes: instead of FREE to OFFERED I compare a version of the route, because two requests could both take the last seat. The price must be promised in advance as well, regardless of whether somebody else gets in. It is worth saying that the existing search and state table remain usable.'],
  ['t', 'How do you test the system without a city full of drivers?', 'The search is compared with a full scan: a few thousand random drivers, some of them moved, and random requests, including negative coordinates. Both must return the same drivers. This finds an early stop, wrong cells and forgotten moves. For the claim, 200 threads or tasks compete for 50 drivers; afterwards exactly 50 have a driver, and all are different.\nThe course of the trip is tested with a clock that I set forward: refusal, expired offer, acceptance in the last second and one second too late, wrong PIN, cancellation before and after the free period. The driver’s status must be right after every end. The fare is a pure function with examples at the limits: minimum, rounding, exactly 20 % more distance. The map service is replaced by a formula.'],
  ['c', 'Grid with the right stop', 'Write `class Grid` with constructor `Grid(double size)`, `void put(String driver, double x, double y)` (adds or moves), `void remove(String driver)` and `String nearest(double x, double y, int maxRings)`: the driver with the smallest straight-line distance (ties: name) found by searching rings 0…`maxRings`; stop only when the result is certain; `null` if nobody was found. `int looked()` returns how many drivers the **last** search examined: it must not be a full scan.', `class Grid {
    private final double size;
    private final java.util.Map<String, double[]> at = new java.util.HashMap<>();
    private int looked;
    Grid(double size) { this.size = size; }
    void put(String driver, double x, double y) { at.put(driver, new double[] {x, y}); }
    void remove(String driver) { }
    String nearest(double x, double y, int maxRings) {
        looked = at.size();
        return at.keySet().stream().min(java.util.Comparator.comparingDouble(d -> Math.hypot(at.get(d)[0] - x, at.get(d)[1] - y))).orElse(null);
    }
    int looked() { return looked; }
}`, `Grid g = new Grid(1000);
checkEq(null, g.nearest(0, 0, 3), "empty");
g.put("far", 100, 500); g.put("near", 1040, 500);
checkEq("near", g.nearest(990, 500, 5), "nearer one in the next cell");
g.put("neg", -100, -100);
checkEq("neg", g.nearest(-150, -150, 5), "negative coordinates");
g.put("near", 9500, 9500);
checkEq("far", g.nearest(990, 500, 5), "moved away");
g.remove("far"); g.remove("nobody");
checkEq("neg", g.nearest(100, 500, 5), "removed");
checkEq(null, g.nearest(5000, 5000, 2), "outside the rings");
g.put("b", 5400, 5500); g.put("a", 5600, 5500);
checkEq("a", g.nearest(5500, 5500, 5), "tie: name");
Random r = new Random(9);
Grid city = new Grid(1000);
double[][] pos = new double[1500][];
for (int i = 0; i < pos.length; i++) {
    pos[i] = new double[] {r.nextDouble(-15000, 15000), r.nextDouble(-15000, 15000)};
    city.put("d" + i, r.nextDouble(-15000, 15000), r.nextDouble(-15000, 15000));
    city.put("d" + i, pos[i][0], pos[i][1]);
}
long looked = 0;
for (int q = 0; q < 300; q++) {
    double x = r.nextDouble(-14000, 14000), y = r.nextDouble(-14000, 14000);
    int best = 0;
    for (int i = 1; i < pos.length; i++) if (Math.hypot(pos[i][0] - x, pos[i][1] - y) < Math.hypot(pos[best][0] - x, pos[best][1] - y)) best = i;
    if (!("d" + best).equals(city.nearest(x, y, 40))) check(false, "differs from the full scan at " + x + " / " + y);
    looked += city.looked();
}
check(looked / 300 < 100, "few drivers examined: " + looked / 300);`, `class Grid {
    private record Cell(int x, int y) {}
    private final double size;
    private final java.util.Map<String, double[]> at = new java.util.HashMap<>();
    private final java.util.Map<Cell, java.util.Set<String>> cells = new java.util.HashMap<>();
    private int looked;

    Grid(double size) { this.size = size; }
    private Cell cell(double x, double y) { return new Cell((int) Math.floor(x / size), (int) Math.floor(y / size)); }
    void put(String driver, double x, double y) {
        remove(driver);
        at.put(driver, new double[] {x, y});
        cells.computeIfAbsent(cell(x, y), k -> new java.util.HashSet<>()).add(driver);
    }
    void remove(String driver) {
        double[] p = at.remove(driver);
        if (p != null) cells.get(cell(p[0], p[1])).remove(driver);
    }
    String nearest(double x, double y, int maxRings) {
        looked = 0;
        Cell c = cell(x, y);
        String best = null;
        double dist = Double.MAX_VALUE;
        for (int r = 0; r <= maxRings; r++) {
            for (int dx = -r; dx <= r; dx++)
                for (int dy = -r; dy <= r; dy++) {
                    if (Math.max(Math.abs(dx), Math.abs(dy)) != r) continue;
                    for (String d : cells.getOrDefault(new Cell(c.x() + dx, c.y() + dy), java.util.Set.of())) {
                        looked++;
                        double[] p = at.get(d);
                        double e = Math.hypot(p[0] - x, p[1] - y);
                        if (e < dist || e == dist && d.compareTo(best) < 0) { dist = e; best = d; }
                    }
                }
            if (best != null && dist < r * size) break;
        }
        return best;
    }
    int looked() { return looked; }
}`],
  ['c', 'Offers with a time limit', 'Write `class Offers` with constructor `Offers(java.util.List<String> candidates, long limit, long now)`: the first candidate gets the offer immediately. `String current(long now)`: who has the offer now, `null` if nobody is left or the trip has been taken; if an offer is `limit` seconds old or older, the next candidate has it, **starting at the moment the old one expired** (so several may expire at once). `boolean accept(String driver, long now)` and `boolean refuse(String driver, long now)`: only effective for the current holder; after a refusal the next offer starts at `now`. `String winner()`: `null` until accepted.', `class Offers {
    private final java.util.List<String> candidates;
    private int i;
    private String winner;
    Offers(java.util.List<String> candidates, long limit, long now) { this.candidates = candidates; }
    String current(long now) { return i < candidates.size() ? candidates.get(i) : null; }
    boolean accept(String driver, long now) { winner = driver; return true; }
    boolean refuse(String driver, long now) { i++; return true; }
    String winner() { return winner; }
}`, `Offers o = new Offers(List.of("a", "b", "c", "d"), 15, 100);
checkEq("a", o.current(100), "first");
checkEq("a", o.current(114), "still");
checkEq("b", o.current(115), "expired exactly after 15");
check(!o.accept("a", 116), "too late");
check(o.refuse("b", 120), "refused");
checkEq("c", o.current(134), "c since 120");
checkEq("d", o.current(135), "c expired");
check(!o.refuse("c", 136), "not the holder");
check(o.accept("d", 149), "in the last second");
checkEq("d", o.winner(), "winner");
checkEq(null, o.current(150), "taken");
check(!o.accept("d", 150), "not twice");
check(!o.refuse("d", 150), "nor back");
Offers p = new Offers(List.of("a", "b", "c"), 15, 0);
checkEq("c", p.current(31), "two expired at once");
checkEq("c", p.current(44), "c began at 30");
checkEq(null, p.current(45), "nobody left");
check(!p.accept("c", 45), "over");
checkEq(null, p.winner(), "no winner");
checkEq(null, new Offers(List.of(), 15, 0).current(0), "no candidates");`, `class Offers {
    private final java.util.List<String> candidates;
    private final long limit;
    private long since;
    private int i;
    private String winner;

    Offers(java.util.List<String> candidates, long limit, long now) {
        this.candidates = java.util.List.copyOf(candidates);
        this.limit = limit;
        this.since = now;
    }
    String current(long now) {
        if (winner != null) return null;
        while (i < candidates.size() && now - since >= limit) { i++; since += limit; }
        return i < candidates.size() ? candidates.get(i) : null;
    }
    boolean accept(String driver, long now) {
        if (!driver.equals(current(now))) return false;
        winner = driver;
        return true;
    }
    boolean refuse(String driver, long now) {
        if (!driver.equals(current(now))) return false;
        i++;
        since = now;
        return true;
    }
    String winner() { return winner; }
}`],
  ['c', 'One driver, one trip', 'Write `class Fleet` with constructor `Fleet(int drivers)` (all free), `int claim(int[] candidates)`: claims the first candidate that is free, atomically, and returns its number, or −1; `boolean accept(int driver)`: offered → busy; `boolean release(int driver)`: offered **or** busy → free, `false` if it was already free; `int free()`: number of free drivers. All methods may be called by many threads at once.', `class Fleet {
    private final int[] status;                  // 0 free, 1 offered, 2 busy
    Fleet(int drivers) { status = new int[drivers]; }
    int claim(int[] candidates) {
        for (int d : candidates)
            if (status[d] == 0) { Thread.yield(); status[d]++; return d; }
        return -1;
    }
    boolean accept(int driver) { status[driver] = 2; return true; }
    boolean release(int driver) { status[driver] = 0; return true; }
    int free() { return (int) java.util.Arrays.stream(status).filter(s -> s == 0).count(); }
}`, `Fleet f = new Fleet(3);
checkEq(1, f.claim(new int[] {1, 2}), "first candidate");
checkEq(2, f.claim(new int[] {1, 2}), "next one");
checkEq(-1, f.claim(new int[] {1, 2}), "nobody left");
check(f.accept(1), "accepted");
check(!f.accept(1), "not twice");
check(!f.accept(0), "without an offer");
checkEq(1, f.free(), "one free");
check(f.release(1), "busy to free");
check(f.release(2), "offered to free");
check(!f.release(2), "already free");
check(!f.accept(2), "offer has expired");
checkEq(3, f.free(), "all free");
int n = 300;
Fleet big = new Fleet(n);
int[] all = java.util.stream.IntStream.range(0, n).toArray();
var pool = java.util.concurrent.Executors.newFixedThreadPool(8);
try {
    List<java.util.concurrent.Future<Integer>> fs = new ArrayList<>();
    for (int i = 0; i < 1200; i++) fs.add(pool.submit(() -> big.claim(all)));
    Set<Integer> got = new HashSet<>();
    int wins = 0;
    for (var x : fs) if (x.get() >= 0) { wins++; got.add(x.get()); }
    checkEq(n, wins, "exactly as many trips as drivers");
    checkEq(n, got.size(), "all different");
    int once = 0;
    for (int d = 0; d < n; d++) {
        int driver = d;
        var a = pool.submit(() -> big.release(driver));
        var b = pool.submit(() -> big.release(driver));
        if (a.get() ^ b.get()) once++;
    }
    checkEq(n, once, "released exactly once");
} finally { pool.shutdown(); }`, `class Fleet {
    private static final int FREE = 0, OFFERED = 1, BUSY = 2;
    private final java.util.concurrent.atomic.AtomicIntegerArray status;
    Fleet(int drivers) { status = new java.util.concurrent.atomic.AtomicIntegerArray(drivers); }
    int claim(int[] candidates) {
        for (int d : candidates) if (status.compareAndSet(d, FREE, OFFERED)) return d;
        return -1;
    }
    boolean accept(int driver) { return status.compareAndSet(driver, OFFERED, BUSY); }
    boolean release(int driver) { return status.getAndSet(driver, FREE) != FREE; }
    int free() {
        int n = 0;
        for (int i = 0; i < status.length(); i++) if (status.get(i) == FREE) n++;
        return n;
    }
}`, { local: 'Uses real parallel threads.' }],
],
};
