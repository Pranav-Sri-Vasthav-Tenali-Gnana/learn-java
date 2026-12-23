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
'lld-notification-service': [
  ['m', 'Why are event and message two classes?', ['One event can become several messages with their own states', 'Records may not be nested', 'Events must be mutable', 'It saves memory'], 0, 'The email may be sent while the SMS has failed; that needs a state per channel.'],
  ['m', 'Which key identifies a template?', ['The user', 'Event type, channel and language', 'Only the channel', 'The message id'], 1, 'An SMS and an email about the same event need different texts.'],
  ['m', 'When should the text of a message be rendered?', ['On every attempt', 'By the provider', 'When the message is created', 'When the user opens it'], 2, 'A retry then sends the same text even if the template was edited.'],
  ['m', 'What is the right reaction to a missing placeholder value?', ['Send “Hello {name}”', 'Replace it with an empty string silently', 'Retry later', 'Fail before anything is queued'], 3, 'The error belongs to the caller, not to the customer.'],
  ['m', 'Which pattern hides the API of an SMS provider?', ['Adapter', 'Singleton', 'Memento', 'Visitor'], 0, 'It translates data and errors of the provider into ours.'],
  ['m', 'Which pattern adds a second provider without changing the first?', ['Builder', 'Decorator', 'Prototype', 'Flyweight'], 1, 'The wrapper is itself a Sender and contains two others.'],
  ['m', 'Which failure deserves a retry?', ['Unknown address', 'Text too long', 'Timeout of the provider', 'User has blocked us'], 2, 'Only temporary failures can disappear by themselves.'],
  ['m', 'Why is `Thread.sleep` between attempts a poor idea in the worker?', ['It is inaccurate', 'It throws a checked exception', 'It is deprecated', 'The worker is blocked and cannot send anything else'], 3, 'A later due time in the queue costs no thread.'],
  ['m', 'What is jitter good for?', ['Failed messages do not all come back at the same moment', 'It encrypts the pause', 'It makes retries faster', 'It sorts the queue'], 0, 'Otherwise the recovering provider is hit by one big wave.'],
  ['m', 'Why should a message that was not sent because of a preference still be stored?', ['For the backup', 'So that support can explain why nothing arrived', 'To send it later', 'Because maps need values'], 1, 'SUPPRESSED with a reason is an answer, an empty log is not.'],
  ['m', 'Why is the message id computed instead of random?', ['It is shorter', 'UUIDs are not unique', 'The second delivery of the event produces the same id', 'It hides the user'], 2, 'Then an atomic insert detects the duplicate.'],
  ['m', 'A worker sends an SMS and crashes before storing `SENT`. What is true?', ['Nothing can go wrong', 'The provider rolls back', 'The JVM repeats the call', 'After the restart nobody knows whether it was sent; an idempotency key helps'], 3, 'The gap between sending and writing cannot be closed on our side alone.'],
  ['m', 'Which rule should come first?', ['Duplicate check', 'Limit', 'Quiet hours', 'The order does not matter'], 0, 'Otherwise a repeated event uses up a place in the limit.'],
  ['m', 'An OTP arrives at 23:30, quiet hours are 22:00–07:00. What happens?', ['It is sent at 07:00', 'It is sent at once', 'It is dropped', 'It is sent as a digest'], 1, 'Urgent categories ignore quiet hours; a code at breakfast is useless.'],
  ['m', 'Whose time zone counts for quiet hours?', ['That of the server', 'UTC', 'That of the user', 'That of the provider'], 2, 'The phone rings next to the user’s bed.'],
  ['m', 'Why have separate queues with their own workers per priority?', ['Brokers require it', 'It halves the cost', 'It avoids templates', 'A slow newsletter cannot use up the threads for OTPs'], 3, 'This isolation is called a bulkhead.'],
  ['m', 'Why add a running number to the comparator of the queue?', ['A PriorityQueue does not promise an order for equal elements', 'It is needed for equals', 'It speeds up poll', 'Otherwise it does not compile'], 0, 'With the number, equal priorities are processed first in, first out.'],
  ['m', 'What is a dead-letter list?', ['Messages with an empty text', 'Messages that failed for good and wait for someone to look at them', 'Deleted users', 'Unread emails'], 1, 'They are neither lost nor retried for ever.'],
  ['m', 'Why does even the OTP need a limit?', ['The code would repeat', 'Users like it', 'Every SMS costs money, and attackers know that', 'The queue is bounded'], 2, 'Limit per number and per hour.'],
  ['m', 'What does adding the channel WhatsApp require in this design?', ['A new case in every switch', 'A new service', 'A change in all callers', 'One Sender, its templates and an entry in the preferences'], 3, 'Router, queue and retry stay as they are.'],
  ['o', `int from = 22, to = 7;
for (int t : new int[] {21, 22, 3, 7}) {
    boolean and = t >= from && t < to, or = t >= from || t < to;
    System.out.print(and + "/" + or + " ");
}`, ['false/false false/true false/true false/false', 'false/false true/true true/true false/false', 'false/true false/true false/true false/true', 'true/false false/true false/true true/false'], 0, 'With AND the interval over midnight is never hit.'],
  ['o', `long base = 1, cap = 10;
StringBuilder sb = new StringBuilder();
for (int attempt = 1; attempt <= 6; attempt++) sb.append(Math.min(cap, base << (attempt - 1))).append(' ');
System.out.println(sb.toString().trim());`, ['1 2 3 4 5 6', '1 2 4 8 10 10', '2 4 8 10 10 10', '1 2 4 8 16 32'], 1, 'The pause doubles until it reaches the cap.'],
  ['o', `Map<String, String> log = new LinkedHashMap<>();
for (String id : List.of("e1/ana/EMAIL", "e1/ana/SMS", "e1/ana/EMAIL"))
    System.out.print((log.putIfAbsent(id, "QUEUED") == null ? "new" : "known") + " ");
System.out.println(log.size());`, ['new new new 3', 'new known known 1', 'new new known 2', 'known known new 2'], 2, 'putIfAbsent returns null only for the first insert.'],
  ['o', `String text = "Hello {name}, order {order}";
for (var e : new TreeMap<>(Map.of("order", "A-17")).entrySet()) text = text.replace("{" + e.getKey() + "}", e.getValue());
System.out.println(text + " | " + text.contains("{"));`, ['Hello , order A-17 | false', 'Hello null, order A-17 | false', 'Hello {name}, order {order} | true', 'Hello {name}, order A-17 | true'], 3, 'The remaining brace reveals the missing value.'],
  ['o', `Deque<Integer> times = new ArrayDeque<>();
int max = 2, window = 24;
for (int now : new int[] {1, 5, 20, 25, 28}) {
    while (!times.isEmpty() && times.peekFirst() <= now - window) times.pollFirst();
    boolean ok = times.size() < max;
    if (ok) times.addLast(now);
    System.out.print(ok ? "Y" : "n");
}`, ['YYnYn', 'YYnnY', 'YYYYY', 'YYnYY'], 0, 'At 25 the entry 1 has expired; at 28 the entries 5 and 25 still count.'],
  ['o', `public class Main {
    enum P { URGENT, NORMAL, LOW }
    record M(P p, long seq, String name) {}
    public static void main(String[] args) {
        var q = new java.util.PriorityQueue<M>(java.util.Comparator.comparing(M::p).thenComparingLong(M::seq));
        q.add(new M(P.LOW, 1, "sale")); q.add(new M(P.NORMAL, 2, "shipped")); q.add(new M(P.LOW, 3, "news")); q.add(new M(P.URGENT, 4, "otp"));
        StringBuilder sb = new StringBuilder();
        while (!q.isEmpty()) sb.append(q.poll().name()).append(' ');
        System.out.println(sb.toString().trim());
    }
}`, ['sale shipped news otp', 'otp shipped sale news', 'otp shipped news sale', 'sale news shipped otp'], 1, 'Enums compare by position; equal priorities by the running number.'],
  ['o', `int day = 24 * 60;
for (int now : new int[] {23 * 60 + 30, day + 6 * 60, day + 12 * 60}) {
    int t = now % day, due = t >= 22 * 60 ? now - t + day + 7 * 60 : t < 7 * 60 ? now - t + 7 * 60 : now;
    System.out.print(due / 60 + " ");
}`, ['23 30 36', '7 7 12', '31 31 36', '31 55 36'], 2, 'Both quiet times lead to 07:00 of the second day, which is hour 31.'],
  ['o', `public class Main {
    static class Temporary extends RuntimeException {}
    interface Sender { String send(); }
    static Sender fallback(Sender a, Sender b) { return () -> { try { return a.send(); } catch (Temporary t) { return b.send(); } }; }
    public static void main(String[] args) {
        Sender down = () -> { throw new Temporary(); }, bad = () -> { throw new IllegalArgumentException("address"); }, ok = () -> "ok";
        System.out.print(fallback(down, ok).send() + " " + fallback(down, fallback(down, ok)).send() + " ");
        try { System.out.println(fallback(bad, ok).send()); } catch (RuntimeException e) { System.out.println(e.getMessage()); }
    }
}`, ['ok ok ok', 'ok null address', 'null ok address', 'ok ok address'], 3, 'Decorators can be nested; the permanent error passes through.'],
  ['o', `Map<String, Set<String>> prefs = Map.of("ORDERS", Set.of());
Set<String> defaults = Set.of("EMAIL");
System.out.println(prefs.getOrDefault("ORDERS", defaults).size() + " " + prefs.getOrDefault("SECURITY", defaults).size());`, ['0 1', '1 1', '0 0', '1 0'], 0, 'An empty set is a decision of the user; only a missing entry gives the default.'],
  ['o', `public class Main {
    sealed interface D permits Allow, Drop, Later {}
    record Allow() implements D {}
    record Drop(String why) implements D {}
    record Later(int hour) implements D {}
    static String show(D d) {
        return switch (d) { case Allow a -> "send"; case Drop(String why) -> "drop:" + why; case Later(int h) when h > 24 -> "tomorrow"; case Later l -> "today " + l.hour(); };
    }
    public static void main(String[] args) {
        System.out.println(show(new Allow()) + " " + show(new Later(31)) + " " + show(new Later(9)) + " " + show(new Drop("limit")));
    }
}`, ['send today 31 today 9 drop:limit', 'send tomorrow today 9 drop:limit', 'send tomorrow tomorrow drop:limit', 'send tomorrow today 9 drop:Drop[why=limit]'], 1, 'The guarded case is checked before the general one.'],
  ['o', `int fails = 2, attempts = 0, max = 4;
String status = "QUEUED";
while (status.equals("QUEUED")) {
    attempts++;
    if (attempts > fails) status = "SENT";
    else if (attempts == max) status = "FAILED";
}
System.out.println(status + " " + attempts);`, ['FAILED 4', 'SENT 2', 'SENT 3', 'FAILED 2'], 2, 'Two failures, then the third attempt succeeds.'],
  ['o', `String sms = "x".repeat(161);
System.out.println((sms.length() + 159) / 160 + " " + (160 + 159) / 160 + " " + (sms.length() + 152) / 153);`, ['1 1 1', '2 2 2', '1 1 2', '2 1 2'], 3, 'Rounding up: 161 characters need two parts; in a split SMS each part holds 153.'],
  ['t', 'Sketch the classes of a notification service and say what each is responsible for.', 'The entry point takes an Event (id, type, user, data) and returns quickly. A router asks a list of rules whether and when the user may be told on which channel; the answer is allow, suppress with a reason, or delay. Templates turn type, channel and data into text. The result is a Message for one user and one channel with a state.\nMessages wait in a queue ordered by due time and priority. Workers hand them to a Sender per channel, which adapts a provider and reports temporary or permanent failure. A delivery log stores state and attempts. New channels, rules and texts are new objects, so the classes in the middle do not change.'],
  ['t', 'How do you make sure that a user does not receive the same message twice?', 'Events arrive at least once, so duplicates are normal. The message id is computed from event id, user and channel and inserted atomically, with putIfAbsent or a unique index. The second delivery finds the id and stops. A random id would defeat this, as would a check followed by a separate insert.\nThe remaining gap is between the call to the provider and storing the state SENT. If the process dies there, we cannot know. Passing the message id as an idempotency key lets the provider ignore the repetition; without such a key you must choose between perhaps twice and perhaps never, and for an OTP perhaps twice is better.'],
  ['t', 'Which errors do you retry, and how?', 'Only temporary ones: timeouts, connection errors, 429 and 503. An unknown address, a rejected text or a blocked user will not change by repeating, so these end as FAILED immediately. The adapter of each provider translates its codes into these two kinds, so that the retry logic is written once.\nThe pause grows, for example 1, 2, 4, 8 minutes with an upper limit, plus a random part so that thousands of messages do not return together. The message gets a later due time and goes back to the queue, no thread sleeps. After the last attempt it goes to a dead-letter list and raises an alarm if there are many.'],
  ['t', 'Explain how you implement quiet hours, including the traps.', 'Store from, to and the time zone in the user profile. Convert the current instant into the zone and compare the local time. If from is after to, the interval passes midnight and the check must be “at or after from OR before to”; with AND it is never true.\nA message in quiet hours is not dropped but gets the next end of the interval as its due time, calculated in the zone of the user, which also handles a change to summer time. Urgent categories skip the rule. In tests I pass a fixed Clock and check the borders: one minute before, exactly at the start, after midnight and exactly at the end.'],
  ['t', 'How do you prevent a campaign with a million emails from delaying one-time passwords?', 'With priorities and with separated resources. In one process a ready queue ordered by priority lets the OTP overtake. That is not enough if all workers are busy with slow email calls, so urgent messages get their own queue and their own workers, a bulkhead. With a broker this means one topic or queue per priority, as brokers such as Kafka do not sort.\nThe campaign itself is a job that splits the recipients into pieces and feeds them slowly, limited by what the provider allows. An OTP also has an expiry time: if it could not be sent within a few minutes, it is discarded instead of confusing the user.'],
  ['t', 'Where do the user preferences belong and how are they modelled?', 'Event types are grouped into a few categories, and the user selects channels per category. The model is a map from category to a set of channels. A missing entry means the default of the category, an empty set means that the user wants nothing; the two must not be confused.\nWhether a category can be switched off and what its default is are properties of the category: security is mandatory, marketing starts empty because it needs consent. The router only reads this data. If the decision is no, a message with the state SUPPRESSED and the reason is stored, so that support can explain it.'],
  ['t', 'How would you test the notification service without a real provider?', 'All external things are interfaces: senders, clock, storage. A fake sender records what it received and can be told to fail the next n calls, temporarily or permanently. The clock is a variable that the test moves forward, so a backoff of eight minutes takes no time.\nThen I check behaviour: the same event twice gives one message, two timeouts followed by success give one SENT with three attempts, an address error is not retried, 23:30 becomes 07:00, an urgent message overtakes a low one. The rules are tested individually without queue and sender. One contract test per adapter runs against the sandbox of the provider.'],
  ['t', 'What changes in the design when one machine is no longer enough?', 'The structure stays, the implementations change. The in-memory queue becomes a broker with topics per priority; delayed messages live in a table with a due time that a poller reads, or in delay queues. The log becomes a table with a unique index on the message id, which now guarantees that two machines do not create the same message.\nLimits per user need a shared counter, for instance in Redis with an expiry time. If the order per user matters, partition by user id, but note that retries still break the order. Workers scale independently per channel, because providers have different speeds and limits.'],
  ['t', 'A product manager wants “7 people liked your photo” instead of seven messages. How do you add this?', 'This is a digest. The rule for the category answers neither send nor drop but “collect”. A small component keeps a group per user and type, for example a list of names, and the time when the group was opened. A timer closes the group after some minutes or when it has enough entries, and then one message with a digest template is created.\nThe id of this message is computed from user, type and the start of the window, so a restart does not send it twice. The groups must be stored if a restart may not lose them. The rest of the service sees an ordinary message, so queue, retry and log need no changes.'],
  ['t', 'Which design patterns appear in the service, and are they justified?', 'Strategy: one Sender per channel, chosen from a map, since channels really are added over time. Adapter: each provider has its own API and error codes. Decorator: fallback, metrics or rate limiting around a sender without changing it. Chain of responsibility: the rules in a fixed order, each testable alone. Observer in the large: other services publish events and do not know who listens.\nThey are justified because each marks a place that has changed in practice. I would not add a factory hierarchy for messages or an abstract base class for all notifications; a record and a map are enough there. Naming the pattern saves explanation, but the reason is the expected change.'],
  ['c', 'Retry queue with due times', 'Write `class RetryQueue` with constructor `RetryQueue(int maxAttempts, long base)`; `void add(String id, long now)`: due immediately; `String next(long now)`: the due message with the smallest due time (ties: added or returned earlier first), removed from the queue, or `null`; `boolean failed(String id, long now)`: reports a temporary failure of a message taken with `next`; after attempt k it is due again at `now + base * 2^(k-1)`, returns `true`; after attempt `maxAttempts` it goes to the dead letters, returns `false`; `java.util.List<String> dead()`.', `class RetryQueue {
    private final java.util.ArrayDeque<String> q = new java.util.ArrayDeque<>();
    RetryQueue(int maxAttempts, long base) {}
    void add(String id, long now) { q.add(id); }
    String next(long now) { return q.poll(); }
    boolean failed(String id, long now) { q.add(id); return true; }
    java.util.List<String> dead() { return java.util.List.of(); }
}`, `RetryQueue q = new RetryQueue(3, 10);
q.add("a", 0); q.add("b", 0);
checkEq("a", q.next(0), "first in, first out");
check(q.failed("a", 0), "retry 1");
checkEq("b", q.next(0), "a is not due");
checkEq(null, q.next(9), "still not due");
checkEq("a", q.next(10), "due after base");
check(q.failed("a", 10), "retry 2");
checkEq(null, q.next(29), "pause has doubled");
q.add("c", 29);
checkEq("c", q.next(30), "smaller due time first");
checkEq("a", q.next(30), "due after 20");
check(!q.failed("a", 30), "third attempt was the last");
checkEq(List.of("a"), q.dead(), "dead letters");
checkEq(null, q.next(100000), "a never comes back");
RetryQueue one = new RetryQueue(1, 5);
one.add("x", 3);
checkEq(null, one.next(2), "not before it was added");
checkEq("x", one.next(3), "now");
check(!one.failed("x", 3), "only one attempt");`, `class RetryQueue {
    private record Item(String id, long due, long seq) {}
    private final java.util.PriorityQueue<Item> q = new java.util.PriorityQueue<>(java.util.Comparator.comparingLong(Item::due).thenComparingLong(Item::seq));
    private final java.util.Map<String, Integer> attempts = new java.util.HashMap<>();
    private final java.util.List<String> dead = new java.util.ArrayList<>();
    private final int maxAttempts;
    private final long base;
    private long seq;

    RetryQueue(int maxAttempts, long base) { this.maxAttempts = maxAttempts; this.base = base; }
    void add(String id, long now) { q.add(new Item(id, now, seq++)); }
    String next(long now) {
        if (q.isEmpty() || q.peek().due() > now) return null;
        String id = q.poll().id();
        attempts.merge(id, 1, Integer::sum);
        return id;
    }
    boolean failed(String id, long now) {
        int k = attempts.get(id);
        if (k >= maxAttempts) { dead.add(id); return false; }
        q.add(new Item(id, now + (base << (k - 1)), seq++));
        return true;
    }
    java.util.List<String> dead() { return java.util.List.copyOf(dead); }
}`],
  ['c', 'Quiet hours', 'Write `class QuietHours` with constructor `QuietHours(LocalTime from, LocalTime to)`, `boolean quiet(LocalTime t)` (from inclusive, to exclusive; the interval may pass midnight; if from equals to, it is never quiet) and `LocalDateTime sendAt(LocalDateTime now)`: `now` if it is not quiet, otherwise the next end of the interval.', `class QuietHours {
    private final java.time.LocalTime from, to;
    QuietHours(java.time.LocalTime from, java.time.LocalTime to) { this.from = from; this.to = to; }
    boolean quiet(java.time.LocalTime t) { return !t.isBefore(from) && t.isBefore(to); }
    java.time.LocalDateTime sendAt(java.time.LocalDateTime now) { return quiet(now.toLocalTime()) ? now.with(to) : now; }
}`, `QuietHours night = new QuietHours(LocalTime.of(22, 0), LocalTime.of(7, 0));
check(!night.quiet(LocalTime.of(21, 59)), "21:59");
check(night.quiet(LocalTime.of(22, 0)), "22:00");
check(night.quiet(LocalTime.MIDNIGHT), "midnight");
check(night.quiet(LocalTime.of(6, 59)), "06:59");
check(!night.quiet(LocalTime.of(7, 0)), "07:00");
LocalDate d = LocalDate.of(2026, 12, 31);
checkEq(LocalDateTime.of(2027, 1, 1, 7, 0), night.sendAt(d.atTime(23, 30)), "next day, next year");
checkEq(d.atTime(7, 0), night.sendAt(d.atTime(3, 0)), "same morning");
checkEq(d.atTime(12, 5), night.sendAt(d.atTime(12, 5)), "daytime unchanged");
QuietHours noon = new QuietHours(LocalTime.of(13, 0), LocalTime.of(14, 0));
check(noon.quiet(LocalTime.of(13, 30)), "ordinary interval");
check(!noon.quiet(LocalTime.of(23, 0)), "outside");
checkEq(d.atTime(14, 0), noon.sendAt(d.atTime(13, 0)), "end of the break");
check(!new QuietHours(LocalTime.NOON, LocalTime.NOON).quiet(LocalTime.NOON), "empty interval");`, `class QuietHours {
    private final java.time.LocalTime from, to;
    QuietHours(java.time.LocalTime from, java.time.LocalTime to) { this.from = from; this.to = to; }
    boolean quiet(java.time.LocalTime t) {
        if (from.equals(to)) return false;
        return from.isBefore(to) ? !t.isBefore(from) && t.isBefore(to) : !t.isBefore(from) || t.isBefore(to);
    }
    java.time.LocalDateTime sendAt(java.time.LocalDateTime now) {
        if (!quiet(now.toLocalTime())) return now;
        java.time.LocalDateTime end = now.toLocalDate().atTime(to);
        return end.isAfter(now) ? end : end.plusDays(1);
    }
}`],
  ['c', 'Strict templates', 'Write `class Template` with constructor `Template(String text)` and `String render(java.util.Map<String, String> data)`. Placeholders look like `{name}` (letters, digits, `_`). A missing value: `IllegalArgumentException` whose message is the name. Values are inserted **as they are**: a value that itself contains `{x}`, `$1` or `\\\\` is not interpreted. `java.util.Set<String> names()`: all placeholders in order of appearance.', `class Template {
    private final String text;
    Template(String text) { this.text = text; }
    String render(java.util.Map<String, String> data) {
        String s = text;
        for (var e : data.entrySet()) s = s.replaceAll("\\\\{" + e.getKey() + "}", e.getValue());
        return s;
    }
    java.util.Set<String> names() { return java.util.Set.of(); }
}`, `Template t = new Template("Hi {name}, {order} costs {price}. Bye {name}");
checkEq("Hi Ana, A-17 costs 5. Bye Ana", t.render(Map.of("name", "Ana", "order", "A-17", "price", "5")), "simple");
checkEq(List.of("name", "order", "price"), new ArrayList<>(t.names()), "names in order");
checkEq("Hi {order}, X costs $1. Bye {order}", t.render(Map.of("name", "{order}", "order", "X", "price", "$1")), "values are not interpreted");
checkEq("a\\\\b", new Template("{p}").render(Map.of("p", "a\\\\b")), "backslash");
String msg = null;
try { t.render(Map.of("name", "Ana", "price", "5")); } catch (IllegalArgumentException e) { msg = e.getMessage(); }
checkEq("order", msg, "missing value");
checkEq("no holes", new Template("no holes").render(Map.of("x", "y")), "extra data is fine");`, `class Template {
    private static final java.util.regex.Pattern HOLE = java.util.regex.Pattern.compile("\\\\{(\\\\w+)}");
    private final String text;
    Template(String text) { this.text = text; }
    String render(java.util.Map<String, String> data) {
        return HOLE.matcher(text).replaceAll(m -> {
            String v = data.get(m.group(1));
            if (v == null) throw new IllegalArgumentException(m.group(1));
            return java.util.regex.Matcher.quoteReplacement(v);
        });
    }
    java.util.Set<String> names() {
        java.util.Set<String> all = new java.util.LinkedHashSet<>();
        HOLE.matcher(text).results().forEach(r -> all.add(r.group(1)));
        return all;
    }
}`],
],
'lld-splitwise': [
  ['m', 'Which invariant must hold for every single expense?', ['The payer eats too', 'The sum of the parts equals the sum paid', 'All parts are equal', 'There is exactly one payer'], 1, 'Only then do the balances of the group add up to zero.'],
  ['m', 'Why are amounts kept as `long` cents?', ['long is shorter to write', 'Databases require it', 'Comparison with zero and sums are exact', 'It allows negative values'], 2, 'With double tiny remainders stay, and nobody is ever exactly even.'],
  ['m', '1 000 cents are split equally between 7 people. How many pay 143?', ['6', '7', '1', '0'], 0, '1000 / 7 = 142 remainder 6, so six people pay one cent more.'],
  ['m', 'Why must the rule for the remaining cent be deterministic?', ['For speed', 'Because of the database', 'So that nobody knows it', 'Calculating again must give the same balances'], 3, 'Otherwise balances change although nothing was bought.'],
  ['m', 'What does the method of the largest remainder do?', ['Rounds all parts up', 'Rounds down and gives missing cents to the largest cut-off fractions', 'Gives the rest to the payer', 'Uses BigDecimal'], 1, 'Each person is off by less than one cent and the sum is exact.'],
  ['m', 'What do equal split, percent and shares have in common?', ['They need double', 'They need a payer', 'They are a weighted split', 'Nothing'], 2, 'Equal is the case with all weights 1, percent has weights that add up to 100.'],
  ['m', 'Why store the rule as well as the resulting amounts?', ['The user wants to edit “12.5 %” later', 'To save memory', 'The amounts are inexact', 'For the heap'], 0, 'From the amounts alone the original input cannot be restored.'],
  ['m', 'How is `paid` best modelled?', ['As a String', 'As a boolean per member', 'As one User field', 'As a map from member to amount'], 3, 'A single payer is a map with one entry; several payers need no change.'],
  ['m', 'What is the sum of all net balances in a group?', ['The total of all expenses', 'Always zero', 'The largest debt', 'It depends on the payments'], 1, 'Every cent paid is owed by somebody.'],
  ['m', 'What is the problem with storing balances and updating them?', ['It is slow', 'It needs more memory', 'Every edit and deletion needs the right counter-booking', 'It is forbidden'], 2, 'One forgotten path makes the balance wrong for ever.'],
  ['m', 'How is “Bob gave Ana 20 in cash” recorded?', ['Bob in `paid`, Ana in `owed`', 'Ana in `paid`, Bob in `owed`', 'By deleting an expense', 'In a separate balance table only'], 0, 'Bob’s balance rises by 20, Ana’s falls by 20.'],
  ['m', 'Why are there at most n − 1 payments with greedy?', ['Because of the heap size', 'Everyone pays exactly once', 'The largest creditor pays nothing', 'Each payment brings at least one person to zero, the last one two'], 3, 'The sum stays zero, so the last debtor and creditor finish together.'],
  ['m', 'What is the running time of greedy with two heaps?', ['O(n²)', 'O(n log n)', 'O(2ⁿ)', 'O(1)'], 1, 'At most n − 1 rounds, each with a few heap operations.'],
  ['m', 'What is the true minimum number of payments?', ['Always n − 1', 'n / 2', 'n minus the largest number of zero-sum groups', 'The number of creditors'], 2, 'A group of k people with sum zero needs k − 1 payments.'],
  ['m', 'Why does production use greedy although it may miss the minimum?', ['The exact problem is NP-hard, and one payment more is harmless', 'Greedy is always minimal', 'The exact way loses cents', 'Heaps are required'], 0, 'It is quick, repeatable and easy to explain.'],
  ['m', 'What may surprise users about simplified debts?', ['They pay more in total', 'The balance changes', 'The sum is not zero', 'They may have to pay somebody with whom they never shared a bill'], 3, 'Therefore it is an option in real apps.'],
  ['m', 'Two people edit the same expense at the same time. What prevents a lost change?', ['A larger heap', 'A version number that is checked on replacing', 'Sorting by name', 'A TreeMap'], 1, 'The second editor gets a conflict and sees the new state.'],
  ['m', 'A group uses two currencies. What is right?', ['Convert at today’s rate on every display', 'Add the numbers', 'Net balance per currency, or store the rate with the expense', 'Forbid it always'], 2, 'With a rate at display time balances would change overnight.'],
  ['m', 'Why does the settlement plan need the name as a second criterion?', ['Equal amounts would otherwise give a plan that may differ between calls', 'For the sum', 'Names are unique', 'It reduces payments'], 0, 'A PriorityQueue makes no promise about equal elements.'],
  ['m', 'Which test finds most errors in this exercise?', ['A test with one expense', 'A performance test', 'A test of toString', 'Random groups with the three invariants'], 3, 'Parts = total, net = 0, everybody 0 after the payments.'],
  ['o', `long total = 10_000; int n = 3;
StringBuilder sb = new StringBuilder();
long sum = 0;
for (int i = 0; i < n; i++) { long p = total / n + (i < total % n ? 1 : 0); sb.append(p).append(' '); sum += p; }
System.out.println(sb + "= " + sum);`, ['3333 3333 3334 = 10000', '3334 3333 3333 = 10000', '3333 3333 3333 = 9999', '3334 3334 3334 = 10002'], 1, 'The remainder is 1, so the first person pays one cent more.'],
  ['o', `double b = 0;
for (int i = 0; i < 3; i++) b += 0.1;
long c = 0;
for (int i = 0; i < 3; i++) c += 10;
System.out.println((b == 0.3) + " " + (c == 30));`, ['true true', 'true false', 'false true', 'false false'], 2, 'Three times 0.1 is 0.30000000000000004 in double.'],
  ['o', `Map<String, Long> net = new TreeMap<>();
Map<String, Long> paid = Map.of("Ana", 9000L), owed = Map.of("Ana", 3000L, "Bob", 3000L, "Cem", 3000L);
paid.forEach((m, c) -> net.merge(m, c, Long::sum));
owed.forEach((m, c) -> net.merge(m, -c, Long::sum));
System.out.println(net);`, ['{Ana=6000, Bob=-3000, Cem=-3000}', '{Ana=9000, Bob=3000, Cem=3000}', '{Ana=-6000, Bob=3000, Cem=3000}', '{Ana=3000, Bob=-3000, Cem=-3000}'], 0, 'Paid minus owed; the sum is zero.'],
  ['o', `long total = 999; int[] w = {1, 1, 2};
long floor = 0;
StringBuilder sb = new StringBuilder();
for (int x : w) { floor += total * x / 4; sb.append(total * x % 4).append(' '); }
System.out.println(floor + " missing " + (total - floor) + " remainders " + sb.toString().trim());`, ['999 missing 0 remainders 0 0 0', '998 missing 1 remainders 3 3 2', '996 missing 3 remainders 3 3 2', '997 missing 2 remainders 3 3 2'], 3, '249 + 249 + 499 = 997; the two missing cents go to the remainders 3 and 3.'],
  ['o', `long[] net = {60, -20, -40};
int payments = 0;
while (true) {
    int lo = 0, hi = 0;
    for (int i = 0; i < net.length; i++) { if (net[i] < net[lo]) lo = i; if (net[i] > net[hi]) hi = i; }
    if (net[lo] == 0) break;
    long pay = Math.min(-net[lo], net[hi]);
    net[lo] += pay; net[hi] -= pay; payments++;
    System.out.print(lo + ">" + hi + ":" + pay + " ");
}
System.out.println(payments);`, ['1>0:20 2>0:40 2', '2>0:40 1>0:20 2', '2>0:60 1>0:20 2', '0>2:40 0>1:20 2'], 1, 'The largest debtor (index 2) is served first.'],
  ['o', `Map<String, Integer> percent = new TreeMap<>(Map.of("a", 5000, "b", 4900));
int sum = percent.values().stream().mapToInt(i -> i).sum();
System.out.println(sum == 10_000 ? "ok" : "refused: " + sum / 100.0);`, ['ok', 'refused: 99', 'refused: 99.0', 'refused: 0.99'], 2, 'Basis points avoid fractions; division by 100.0 gives a double for display.'],
  ['o', `Map<String, Long> net = new TreeMap<>(Map.of("Ana", 2000L, "Bob", -2000L));
Map.of("Bob", 2500L).forEach((m, c) -> net.merge(m, c, Long::sum));
Map.of("Ana", 2500L).forEach((m, c) -> net.merge(m, -c, Long::sum));
System.out.println(net);`, ['{Ana=-500, Bob=500}', '{Ana=0, Bob=0}', '{Ana=4500, Bob=-4500}', '{Ana=500, Bob=-500}'], 0, 'Bob paid 5.00 too much; the balance simply changes its sign.'],
  ['o', `long[] a = {7, 5, -7, -3, -2};
int n = a.length, groups = 0;
for (int mask = 1; mask < 1 << n; mask++) {
    long s = 0;
    for (int i = 0; i < n; i++) if ((mask >> i & 1) == 1) s += a[i];
    if (s == 0) groups++;
}
System.out.println(groups);`, ['1', '2', '4', '3'], 3, '{7, −7}, {5, −3, −2} and all five together. Two of them are disjoint, so the minimum is 5 − 2 = 3 payments.'],
  ['o', `public class Main {
    record Expense(String id, int version, long cents) {}
    public static void main(String[] args) {
        var active = new java.util.HashMap<String, Expense>();
        active.put("x", new Expense("x", 1, 60));
        for (long cents : new long[] {66, 70}) {
            int expected = 1;                              // both editors saw version 1
            Expense now = active.get("x");
            if (now.version() != expected) System.out.print("conflict ");
            else active.put("x", new Expense("x", now.version() + 1, cents));
        }
        System.out.println(active.get("x"));
    }
}`, ['Expense[id=x, version=3, cents=70]', 'conflict Expense[id=x, version=2, cents=66]', 'conflict Expense[id=x, version=1, cents=60]', 'conflict Expense[id=x, version=2, cents=70]'], 1, 'The second editor still expects version 1 and is refused.'],
  ['o', `long total = 1;
int n = 3;
long[] p = new long[n];
for (int i = 0; i < n; i++) p[i] = total / n + (i < total % n ? 1 : 0);
System.out.println(Arrays.toString(p) + " " + Arrays.stream(p).filter(x -> x > 0).count());`, ['[0, 0, 0] 0', '[1, 1, 1] 3', '[1, 0, 0] 1', '[0, 0, 1] 1'], 2, 'One cent cannot be divided; two people owe nothing.'],
  ['o', `long refund = -1000;
int n = 3;
System.out.println(refund / n + " " + refund % n + " " + Math.floorDiv(refund, n) + " " + Math.floorMod(refund, n));`, ['-333 -1 -334 2', '-334 2 -334 2', '-333 1 -333 -1', '-334 -1 -333 2'], 0, 'The remainder % takes the sign of the dividend, so `i < total % n` never holds for a refund.'],
  ['o', `Map<String, Long> net = new LinkedHashMap<>();
net.put("Ana", 500L); net.put("Bob", 0L); net.put("Cem", -500L);
long open = net.values().stream().filter(c -> c != 0).count();
System.out.println(open + " open, at most " + (open - 1) + " payment, sum " + net.values().stream().mapToLong(c -> c).sum());`, ['3 open, at most 2 payment, sum 0', '2 open, at most 2 payment, sum 0', '3 open, at most 1 payment, sum 1000', '2 open, at most 1 payment, sum 0'], 3, 'Bob is already even and does not count.'],
  ['t', 'Which classes do you need for Splitwise, and which invariants hold between them?', 'An Expense has an id, a version, a map of who paid how much and a map of who owes how much. A split rule (equal, exact, percent, shares) turns a total into the second map. A Group holds the active expenses and their history. The net balance per member is not stored but calculated; a settlement is a list of payments derived from it.\nInvariants: the parts of an expense add up to the total paid; the net balances of a group add up to zero; after the proposed payments everybody is at zero. These three can be checked with random data and find almost every bug, including the lost cent.'],
  ['t', 'How do you split 9.99 in the ratio 1 : 1 : 2 without losing a cent?', 'I calculate in whole cents. For each member total × weight / sum of weights is rounded down: 249, 249 and 499, which makes 997, so two cents are missing. They go to the members with the largest cut-off remainders, here the two with remainder 3 of 4, giving 250, 250 and 499.\nThis is the method of the largest remainder. The sum is exact by construction, and nobody is off by a whole cent. For equal remainders a fixed order, for example by name, decides, so that a repeated calculation gives the same result. Rounding every part on its own does not guarantee the sum.'],
  ['t', 'Why do you derive balances from the ledger instead of storing them?', 'A stored balance is a second copy of the truth. Every way of changing an expense (add, edit, delete, restore, change the members) must then apply exactly the right correction. If one path is forgotten or runs twice, the balance is wrong for ever, and nothing shows when it happened.\nDerived balances have none of these paths: the active entries are added up. For a group with some hundred entries this takes microseconds. If it becomes too slow, I store the sum as a cache or a monthly snapshot plus the entries since then, and it can be rebuilt at any time from the ledger, which remains the truth.'],
  ['t', 'Explain the greedy simplification and prove the bound.', 'Calculate the net balance of each member. Put creditors and debtors into two heaps ordered by amount. Take the largest of each, let the smaller of the two amounts flow from debtor to creditor, and put back whoever is not yet at zero. Repeat until the heaps are empty.\nEach payment brings at least one person to zero, because the smaller amount flows. The sum of all balances stays zero, so if one debtor remains, the creditors left have exactly the same amount, and the last payment finishes two people. Hence at most n − 1 payments for n people who are not even. With heaps the running time is O(n log n).'],
  ['t', 'Is the greedy result always the smallest number of payments?', 'No. If the members can be divided into groups that each add up to zero, every group of k people needs only k − 1 payments. The minimum is n minus the largest possible number of such groups. Greedy may connect two groups through one payment and then needs one more than necessary.\nFinding the best division is NP-hard, as deciding whether a zero-sum subset exists is already the subset-sum problem. For up to about 20 people a dynamic program over bit masks is feasible, O(2ⁿ · n). In practice greedy is used, since an extra payment does little harm; matching exactly opposite amounts first is a cheap improvement.'],
  ['t', 'How do you support a bill that two people paid together?', 'The expense has a map paid, not a single payer. If Ana paid 40 and Bob 20 for a dinner of 60 with three people, paid is {Ana 40, Bob 20} and owed is 20 for each. The net balances follow from the same formula: Ana +20, Bob 0, Cem −20. A single payer is a map with one entry, so there is no special case.\nThe validation compares the sum of paid with the sum of the split. Difficult is only the question “to whom does Cem owe the money?”. With net balances the answer comes from the settlement; if the product needs debts per pair, the part of each eater must be distributed over the payers in proportion, again with whole cents.'],
  ['t', 'A user edits an old expense after everybody has settled up. What should happen?', 'The edit is allowed. It creates a new version of the expense; the old one stays in the history with author and time, so that the others can see what changed. Since balances are derived from the active versions, they change automatically: if the dinner cost 6 more, the balances are no longer zero, and the app proposes small new payments.\nThe recorded payments remain untouched, since they really took place. If two people edit at the same moment, the version number decides: replacing expects the version that the user saw, and fails otherwise. The members should be notified, as money is involved.'],
  ['t', 'How would you handle several currencies?', 'An amount without a currency is meaningless, so I wrap both in a record Money that refuses to add different currencies. The simplest honest solution calculates one net balance per currency and shows “you owe 20 EUR and 1 500 INR”.\nIf the group wants a single currency, each expense is converted once, when it is entered, and the rate is stored with it. Converting at display time with the rate of the day would change balances overnight without any purchase. For the conversion I use BigDecimal and round to the smallest unit of the target currency, which is not always two digits: the yen has none.'],
  ['t', 'Would you model split rules as a sealed interface or as a strategy interface?', 'Both separate the calculation from the expense. A strategy interface with a method split(total) is open: others can add implementations without touching my code. A sealed interface with records and a switch keeps the rules as pure data, is easy to store as JSON, and the compiler reports every switch in which a new rule was forgotten.\nSplitwise has a small closed set of rules that must be stored and edited, so I prefer the sealed variant. If the requirement were that customers bring their own rules, I would take the open interface. In both cases the result is a map from member to cents, and the rest of the program does not know the rule.'],
  ['t', 'How does the design scale to millions of groups?', 'A group is an independent unit: expenses, balances and settlements never cross its border. So the group id is the partition key, all queries for a group hit one partition, and changes to a group can be serialised with a version number without a global lock. Balances per group are cached and recalculated after a change.\nThe start page needs the total over all groups of a user. That is a sum of small numbers, read from a table with one row per user and group, which is updated by events after each change. It may be a second behind. Heavy parts such as exports, reminders and recurring expenses run asynchronously.'],
  ['c', 'Weighted split', 'Write `class Split` with `static long[] weighted(long total, int[] weights)`: divides `total` (≥ 0) by weights ≥ 0. Round down, then give one cent each to the largest remainders of `total * w % sum`; ties: smaller index first. If the sum of the weights is 0: `IllegalArgumentException`.', `class Split {
    static long[] weighted(long total, int[] weights) {
        int sum = java.util.Arrays.stream(weights).sum();
        return java.util.Arrays.stream(weights).mapToLong(w -> Math.round((double) total * w / sum)).toArray();
    }
}`, `checkEq("[3334, 3333, 3333]", Arrays.toString(Split.weighted(10000, new int[] {1, 1, 1})), "100.00 for three");
checkEq("[250, 250, 499]", Arrays.toString(Split.weighted(999, new int[] {1, 1, 2})), "largest remainders");
checkEq("[0, 1]", Arrays.toString(Split.weighted(1, new int[] {0, 5})), "weight 0 gets nothing");
checkEq("[0, 0]", Arrays.toString(Split.weighted(0, new int[] {1, 2})), "nothing to split");
boolean refused = false;
try { Split.weighted(10, new int[] {0, 0}); } catch (IllegalArgumentException e) { refused = true; }
check(refused, "sum of weights 0");
Random r = new Random(3);
for (int i = 0; i < 2000; i++) {
    int[] w = r.ints(1 + r.nextInt(8), 0, 9).toArray();
    w[0]++;
    long total = r.nextInt(1_000_000), sum = Arrays.stream(w).sum();
    long[] p = Split.weighted(total, w);
    if (Arrays.stream(p).sum() != total) check(false, "sum differs from the total");
    for (int k = 0; k < w.length; k++) if (Math.abs(p[k] * sum - total * w[k]) >= sum) check(false, "off by a whole cent");
}
check(true, "random splits");`, `class Split {
    static long[] weighted(long total, int[] weights) {
        long sum = 0;
        for (int w : weights) sum += w;
        if (sum == 0) throw new IllegalArgumentException("sum of weights is 0");
        long[] parts = new long[weights.length];
        long[] rest = new long[weights.length];
        long missing = total;
        for (int i = 0; i < weights.length; i++) {
            parts[i] = total * weights[i] / sum;
            rest[i] = total * weights[i] % sum;
            missing -= parts[i];
        }
        java.util.stream.IntStream.range(0, weights.length).boxed()
            .sorted(java.util.Comparator.<Integer>comparingLong(i -> -rest[i]).thenComparing(i -> i))
            .limit(missing).forEach(i -> parts[i]++);
        return parts;
    }
}`],
  ['c', 'Settle a group', 'Write `class Settle` with `static java.util.List<String> plan(java.util.Map<String, Long> net)`: the greedy plan as strings `"from>to:cents"`. In each round the largest debtor pays the largest creditor (ties: name in alphabetical order). The map must not be changed. If the sum is not 0: `IllegalArgumentException`.', `class Settle {
    static java.util.List<String> plan(java.util.Map<String, Long> net) {
        java.util.List<String> out = new java.util.ArrayList<>();
        for (String d : net.keySet())
            for (String c : net.keySet())
                if (net.get(d) < 0 && net.get(c) > 0) out.add(d + ">" + c + ":" + Math.min(-net.get(d), net.get(c)));
        return out;
    }
}`, `checkEq(List.of("Cem>Ana:4000", "Bob>Ana:2000"), Settle.plan(Map.of("Ana", 6000L, "Bob", -2000L, "Cem", -4000L)), "example");
checkEq(List.of(), Settle.plan(Map.of("Ana", 0L)), "even");
checkEq(List.of("a>c:5", "b>d:5"), Settle.plan(Map.of("d", 5L, "b", -5L, "a", -5L, "c", 5L)), "ties by name");
boolean refused = false;
try { Settle.plan(Map.of("a", 5L)); } catch (IllegalArgumentException e) { refused = true; }
check(refused, "sum is not 0");
Random r = new Random(11);
for (int i = 0; i < 1000; i++) {
    Map<String, Long> net = new TreeMap<>();
    long sum = 0;
    int n = 2 + r.nextInt(10);
    for (int k = 1; k < n; k++) { long v = r.nextInt(-500, 501); net.put("m" + k, v); sum += v; }
    net.put("m0", -sum);
    Map<String, Long> after = new TreeMap<>(net);
    List<String> plan = Settle.plan(Collections.unmodifiableMap(net));
    for (String p : plan) {
        String[] x = p.split("[>:]");
        after.merge(x[0], Long.parseLong(x[2]), Long::sum);
        after.merge(x[1], -Long.parseLong(x[2]), Long::sum);
    }
    if (after.values().stream().anyMatch(v -> v != 0)) check(false, "not everybody is even");
    if (plan.size() > n - 1) check(false, "too many payments");
}
check(true, "random groups");`, `class Settle {
    private record Side(String name, long cents) {}
    static java.util.List<String> plan(java.util.Map<String, Long> net) {
        if (net.values().stream().mapToLong(c -> c).sum() != 0) throw new IllegalArgumentException("sum is not 0");
        java.util.Comparator<Side> order = java.util.Comparator.comparingLong((Side s) -> -s.cents()).thenComparing(Side::name);
        var plus = new java.util.PriorityQueue<>(order);
        var minus = new java.util.PriorityQueue<>(order);
        net.forEach((m, c) -> { if (c > 0) plus.add(new Side(m, c)); else if (c < 0) minus.add(new Side(m, -c)); });
        java.util.List<String> out = new java.util.ArrayList<>();
        while (!minus.isEmpty()) {
            Side d = minus.poll(), c = plus.poll();
            long pay = Math.min(d.cents(), c.cents());
            out.add(d.name() + ">" + c.name() + ":" + pay);
            if (d.cents() > pay) minus.add(new Side(d.name(), d.cents() - pay));
            if (c.cents() > pay) plus.add(new Side(c.name(), c.cents() - pay));
        }
        return out;
    }
}`],
  ['c', 'Ledger with undo', 'Write `class Ledger` with `void expense(String id, String payer, long cents, java.util.List<String> members)` (equal split, the first `cents % n` members in list order pay one cent more; the same id again **replaces** the expense), `boolean delete(String id)`, `boolean restore(String id)` (brings back the last deleted version; `false` if it is not deleted) and `long net(String member)`.', `class Ledger {
    private final java.util.Map<String, Long> net = new java.util.HashMap<>();
    void expense(String id, String payer, long cents, java.util.List<String> members) {
        net.merge(payer, cents, Long::sum);
        for (String m : members) net.merge(m, -cents / members.size(), Long::sum);
    }
    boolean delete(String id) { return false; }
    boolean restore(String id) { return false; }
    long net(String member) { return net.getOrDefault(member, 0L); }
}`, `Ledger l = new Ledger();
l.expense("hotel", "Ana", 10000, List.of("Ana", "Bob", "Cem"));
checkEq(6666L, l.net("Ana"), "Ana: 10000 - 3334");
checkEq(-3333L, l.net("Bob"), "Bob");
checkEq(0L, l.net("Ana") + l.net("Bob") + l.net("Cem"), "sum 0");
l.expense("dinner", "Bob", 500, List.of("Cem"));
checkEq(-2833L, l.net("Bob"), "the payer did not eat");
l.expense("hotel", "Ana", 9000, List.of("Ana", "Bob", "Cem"));
checkEq(6000L, l.net("Ana"), "replaced, not added");
check(l.delete("hotel"), "deleted");
check(!l.delete("hotel"), "only once");
checkEq(0L, l.net("Ana"), "without the hotel");
check(l.restore("hotel"), "restored");
check(!l.restore("hotel"), "is active");
checkEq(6000L, l.net("Ana"), "last version is back");
check(!l.restore("unknown"), "unknown id");
checkEq(0L, l.net("Zoe"), "stranger");`, `class Ledger {
    private record Expense(String payer, long cents, java.util.List<String> members) {}
    private final java.util.Map<String, Expense> active = new java.util.LinkedHashMap<>(), deleted = new java.util.HashMap<>();

    void expense(String id, String payer, long cents, java.util.List<String> members) {
        active.put(id, new Expense(payer, cents, java.util.List.copyOf(members)));
        deleted.remove(id);
    }
    boolean delete(String id) {
        Expense e = active.remove(id);
        if (e != null) deleted.put(id, e);
        return e != null;
    }
    boolean restore(String id) {
        Expense e = deleted.remove(id);
        if (e != null) active.put(id, e);
        return e != null;
    }
    long net(String member) {
        long sum = 0;
        for (Expense e : active.values()) {
            if (e.payer().equals(member)) sum += e.cents();
            int i = e.members().indexOf(member), n = e.members().size();
            if (i >= 0) sum -= e.cents() / n + (i < e.cents() % n ? 1 : 0);
        }
        return sum;
    }
}`],
],
'lld-customer-issue': [
  ['m', 'Why is `Assignment` an entity of its own?', ['An issue may pass through several agents over time, and an agent has many issues', 'It saves memory', 'Enums need it', 'It replaces the queue'], 0, 'n : m over time; both histories are filters on this one list.'],
  ['m', 'Which two events trigger an assignment?', ['Login and logout of the customer', 'A new issue, and an agent who becomes free', 'Every full hour', 'Closing and deleting'], 1, 'The second one is often forgotten, and issues wait for ever.'],
  ['m', 'No agent has the skill for the type of an issue at all. What is a sensible reaction?', ['Wait silently', 'Give it to anyone', 'Let it wait and alert the supervisor', 'Delete it'], 2, '“All busy” passes by itself, “nobody qualified” does not.'],
  ['m', 'Why one waiting queue per type?', ['Queues are limited in size', 'It avoids locks', 'Enums require it', 'The head of the queue always fits an agent with that skill'], 3, 'In a single queue the head may need another skill, and you have to search.'],
  ['m', 'Who should filter agents by skill?', ['The desk, before the strategy is asked', 'Each strategy itself', 'The customer', 'The agent'], 0, 'Otherwise one strategy will forget it some day.'],
  ['m', 'What is often enough as an assignment strategy?', ['An abstract class with ten subclasses', 'A `Comparator<Agent>`', 'A thread per agent', 'A regular expression'], 1, 'The strategy only orders the qualified free agents.'],
  ['m', 'What happens to LOW issues if HIGH always comes first?', ['They become HIGH', 'They are solved sooner', 'They may starve on busy days', 'They are closed'], 2, 'Ageing solves this.'],
  ['m', 'Why is a heap ordered by `weight + waitingTime` a problem?', ['It needs doubles', 'Heaps only store integers', 'The sum overflows', 'The value changes after insertion, but the heap compares only when inserting and removing'], 3, 'A fixed key, creation time minus a bonus, gives the same order.'],
  ['m', 'HIGH has a bonus of 120 minutes. A LOW issue was created at 09:00. Which HIGH is served before it?', ['One created at 10:30', 'One created at 11:30', 'Every one', 'None'], 0, '10:30 − 2 h = 08:30, which is before 09:00; 11:30 gives 09:30.'],
  ['m', 'What is the lost wake-up here?', ['An agent oversleeps', 'An issue is queued and an agent becomes free at the same time without noticing each other', 'A notification to the customer is lost', 'The scheduler is too slow'], 1, 'Each step is correct on its own; both searches must exclude each other.'],
  ['m', 'Why is a `ConcurrentHashMap` not enough for the desk?', ['It is too slow', 'It cannot store issues', 'The invariant spans agent, issue and queue', 'It has no iterator'], 2, 'Thread-safe parts do not make the combination atomic.'],
  ['m', 'What does not belong under the lock of the desk?', ['Changing the state', 'Removing from the queue', 'Marking the agent as busy', 'Sending the email'], 3, 'Slow external calls would block all assignments.'],
  ['m', 'How is a pause of the SLA clock modelled?', ['Used time plus the moment since when it runs', 'A second deadline', 'By deleting the deadline', 'By a sleeping thread'], 0, 'The deadline is then since + (limit − used).'],
  ['m', 'What is lazy deletion in the heap of deadlines?', ['Deleting at night', 'Outdated entries stay and are ignored when they come out', 'Deleting twice', 'Never deleting anything'], 1, 'Searching in a heap would cost O(n).'],
  ['m', 'What is an escalation in this design?', ['An exception', 'A new class of issue', 'A higher required level and an ordinary new assignment', 'A second queue system'], 2, 'All mechanisms are already there.'],
  ['m', 'The scheduler runs twice at the same moment. What prevents escalating twice?', ['A longer interval', 'A second heap', 'Nothing', 'The step is conditional on the level that was seen'], 3, 'Compare and set: only one of them finds the expected level.'],
  ['m', 'Why does `find` return views instead of `Issue` objects?', ['The caller must not change the state past the desk', 'Records are faster', 'Issues cannot be printed', 'For sorting'], 0, 'The view also hides internal notes from the customer.'],
  ['m', 'What advantage does a `Filter` record have over a lambda?', ['It is shorter', 'It can come from a request and be translated into SQL', 'It runs in parallel', 'It cannot be null'], 1, 'A lambda can only be executed in memory.'],
  ['m', 'A customer wants to continue a `CLOSED` issue after a year. What fits the model?', ['Change the enum at run time', 'Set the state by reflection', 'A new issue with a reference to the old one', 'Delete the old one'], 2, 'CLOSED has no way out in the table.'],
  ['m', 'A reopened issue should go to its previous agent. How do you add this?', ['With a new queue', 'By locking the agent', 'By copying the issue', 'As the first criterion of the comparator'], 3, 'comparing(a -> !a.name.equals(last)) puts the known agent first, since false < true.'],
  ['o', `public class Main {
    record Agent(String name, int handled, long freeSince) {}
    public static void main(String[] args) {
        var agents = java.util.List.of(new Agent("Ravi", 5, 100), new Agent("Meera", 2, 540), new Agent("Kiran", 2, 480));
        System.out.println(agents.stream().min(java.util.Comparator.comparingInt(Agent::handled).thenComparingLong(Agent::freeSince)).get().name());
    }
}`, ['Ravi', 'Kiran', 'Meera', 'null'], 1, 'Two have handled 2; Kiran has been free for longer.'],
  ['o', `Map<String, Integer> created = new TreeMap<>(Map.of("low9", 540, "high10", 630 - 120, "high11", 690 - 120));
System.out.println(created.entrySet().stream().sorted(Map.Entry.comparingByValue()).map(Map.Entry::getKey).toList());`, ['[high10, high11, low9]', '[low9, high10, high11]', '[high10, low9, high11]', '[high11, high10, low9]'], 2, 'Keys 510, 540, 570: the later HIGH does not overtake the old LOW.'],
  ['o', `System.out.println(Stream.of("Ravi", "Meera", "Kiran").sorted(Comparator.comparing(n -> !n.equals("Kiran"))).toList());`, ['[Kiran, Ravi, Meera]', '[Ravi, Meera, Kiran]', '[Kiran, Meera, Ravi]', '[Meera, Ravi, Kiran]'], 0, 'false comes before true; the sort is stable for the rest.'],
  ['o', `public class Main {
    enum S { OPEN, IN_PROGRESS, RESOLVED, CLOSED }
    public static void main(String[] args) {
        var next = new java.util.EnumMap<S, java.util.Set<S>>(java.util.Map.of(S.OPEN, java.util.EnumSet.of(S.IN_PROGRESS),
            S.IN_PROGRESS, java.util.EnumSet.of(S.OPEN, S.RESOLVED), S.RESOLVED, java.util.EnumSet.of(S.CLOSED, S.OPEN), S.CLOSED, java.util.EnumSet.noneOf(S.class)));
        S s = S.OPEN;
        for (S to : new S[] {S.RESOLVED, S.IN_PROGRESS, S.RESOLVED, S.OPEN, S.CLOSED})
            if (next.get(s).contains(to)) s = to; else System.out.print("no ");
        System.out.println(s);
    }
}`, ['no CLOSED', 'OPEN', 'no no no RESOLVED', 'no no OPEN'], 3, 'OPEN → RESOLVED and OPEN → CLOSED are refused; the issue was reopened.'],
  ['o', `long limit = 240, used = 0;
Long since = 0L;
used += 60 - since; since = null;
System.out.print((since == null ? "paused" : "runs") + " ");
since = 500L;
System.out.println(since + limit - used);`, ['paused 740', 'paused 680', 'runs 680', 'paused 240'], 1, '60 minutes are used, 180 remain from minute 500 on.'],
  ['o', `Deque<String> issues = new ArrayDeque<>(), free = new ArrayDeque<>(List.of("Ravi"));
StringBuilder sb = new StringBuilder();
for (String i : List.of("I1", "I2", "I3")) {
    String a = free.poll();
    if (a == null) issues.add(i); else sb.append(a).append(':').append(i).append(' ');
}
String next = issues.poll();
sb.append("Ravi:").append(next).append(' ').append(issues);
System.out.println(sb);`, ['Ravi:I1 Ravi:I3 [I2]', 'Ravi:I1 Ravi:I2 Ravi:I3 []', 'Ravi:I1 Ravi:I2 [I3]', 'Ravi:I1 Ravi:null [I2, I3]'], 2, 'When Ravi becomes free, he takes the oldest waiting issue.'],
  ['o', `public class Main {
    record Issue(String type, String state, String customer) {}
    public static void main(String[] args) {
        var all = java.util.List.of(new Issue("PAYMENT", "OPEN", "ana"), new Issue("GOLD", "OPEN", "ana"), new Issue("PAYMENT", "CLOSED", "bob"));
        java.util.function.Predicate<Issue> f = i -> true;
        f = f.and(i -> i.type().equals("PAYMENT")).and(i -> i.state().equals("OPEN"));
        System.out.println(all.stream().filter(f).count() + " " + all.stream().filter(f.negate()).count());
    }
}`, ['1 2', '2 1', '3 0', '0 3'], 0, 'Predicates are combined with and; negate gives the rest.'],
  ['o', `public class Main {
    static int level = 1;
    static synchronized boolean escalate(int seen) { if (level != seen) return false; level++; return true; }
    public static void main(String[] args) {
        System.out.println(escalate(1) + " " + escalate(1) + " " + escalate(2) + " " + level);
    }
}`, ['true true true 4', 'true false false 2', 'false false true 2', 'true false true 3'], 3, 'The second call still believes in level 1 and does nothing.'],
  ['o', `PriorityQueue<long[]> heap = new PriorityQueue<>(Comparator.comparingLong(e -> e[0]));
Map<Long, Long> deadline = new HashMap<>(Map.of(1L, 680L, 2L, 240L));
heap.add(new long[] {240, 1}); heap.add(new long[] {240, 2}); heap.add(new long[] {680, 1});
int late = 0, outdated = 0;
while (!heap.isEmpty() && heap.peek()[0] <= 300) {
    long[] e = heap.poll();
    if (deadline.get(e[1]) == e[0]) late++; else outdated++;
}
System.out.println(late + " " + outdated + " " + heap.size());`, ['2 0 1', '1 1 1', '1 0 2', '0 2 1'], 1, 'The old entry of issue 1 is ignored, its new one remains in the heap.'],
  ['o', `Map<String, Deque<Integer>> queues = new TreeMap<>(Map.of("GOLD", new ArrayDeque<>(), "PAYMENT", new ArrayDeque<>(List.of(3, 5)), "FUND", new ArrayDeque<>(List.of(4))));
Set<String> skills = new TreeSet<>(Set.of("GOLD", "PAYMENT"));
System.out.println(skills.stream().map(s -> queues.get(s).peek()).filter(Objects::nonNull).min(Comparator.naturalOrder()));`, ['Optional.empty', 'Optional[4]', 'Optional[3]', 'NullPointerException'], 2, 'The empty queue gives null, which is filtered out; FUND is not a skill of this agent.'],
  ['o', `List<String[]> assignments = List.of(new String[] {"I1", "Ravi"}, new String[] {"I2", "Meera"}, new String[] {"I1", "Meera"});
System.out.println(assignments.stream().collect(Collectors.groupingBy(a -> a[1], TreeMap::new, Collectors.mapping(a -> a[0], Collectors.toList()))).toString());`, ['{Meera=[I2, I1], Ravi=[I1]}', '{Ravi=[I1], Meera=[I2, I1]}', '{Meera=[I1], Ravi=[I1]}', '{I1=[Ravi, Meera], I2=[Meera]}'], 0, 'The same list grouped by agent; I1 passed through two hands.'],
  ['o', `long[] freeSince = {30, 10, 20};
boolean[] busy = {false, true, false};
int best = -1;
for (int i = 0; i < 3; i++) if (!busy[i] && (best < 0 || freeSince[i] < freeSince[best])) best = i;
System.out.println(best);`, ['0', '1', '-1', '2'], 3, 'Number 1 would be first but is busy.'],
  ['t', 'Which classes would you use for a customer issue resolution system?', 'An Issue has id, transaction id, type, priority, customer, state and history. An Agent has a name, a set of skills and at most one current issue. Because an issue can pass through several agents and an agent handles many issues, the relation is an entity of its own: Assignment(issue, agent, from, to). The IssueDesk is the entry point and holds a queue of waiting issues per type.\nThe choice of the agent is a strategy, usually just a comparator over the qualified free agents. The states and their allowed transitions are a table that only one method uses. Time comes from a Clock, so that deadlines can be tested. History and statistics are derived from the assignments.'],
  ['t', 'What exactly happens when an agent resolves an issue?', 'Under the lock of the desk the issue moves to RESOLVED, which the table of transitions must allow, and the assignment gets its end time. Then the agent becomes free, and that is a trigger: the desk compares the heads of the queues for all skills of this agent, takes the most urgent one and starts it with this agent. Only if none waits is the agent marked as free.\nThe same method is called when an agent signs in, hands an issue back, waits for the customer or learns a new skill. After releasing the lock, events are published: the customer receives an email and may reopen the issue for some days, after which it is closed.'],
  ['t', 'Explain the lost wake-up in this system and how you avoid it.', 'One thread creates an issue, finds no free agent and is about to queue it. Another thread resolves an issue, finds the queue empty and marks its agent as free. Then the first one inserts into the queue. Now an issue waits and an agent is idle, although neither thread made a mistake, and nothing happens until the next event.\nThe cause is that check and action of both sides are interleaved. Thread-safe collections do not help, since the invariant spans several of them. Both operations, “find an agent or queue” and “find an issue or become free”, need the same lock. As a test I check after every operation that there is never a waiting issue together with a free suitable agent.'],
  ['t', 'How do you combine priority with fairness?', 'Strict priority lets low issues starve when enough urgent ones arrive. With ageing the effective priority grows with the waiting time. The naive implementation, a heap ordered by weight plus waiting time, is broken because the value changes after insertion.\nSince all issues age at the same speed, the order between two of them is constant. So a fixed key is enough: creation time minus a bonus for the priority, a virtual creation time. A HIGH issue behaves as if it had been created two hours earlier; it overtakes newer issues, but not one that has waited for more than two hours longer. A normal PriorityQueue works, and nobody waits for ever.'],
  ['t', 'How do you implement an SLA that pauses while you wait for the customer?', 'I store the limit, the time already used and the moment since when the clock has been running, or null if it is paused. Moving to WAITING_CUSTOMER adds now − since to the used time and clears since; moving back sets since to now. The deadline while running is since + limit − used.\nA scheduler keeps a heap of deadlines. When an entry comes out, it is compared with the current deadline of the issue; if it was paused or moved, the entry is outdated and ignored. If it is valid, the required level rises by one and the issue is assigned again. Working hours are hidden behind a function that adds minutes to an instant.'],
  ['t', 'How do you keep the assignment strategy exchangeable?', 'The desk determines the candidates: free, with the right skill and sufficient level. The strategy only orders them, so a Comparator<Agent> passed to the constructor is enough: fewest issues today, longest free, best rating for the type. Comparators can be combined with thenComparing, for example “the previous agent first, then the least busy”.\nThe important division is that mandatory rules stay in the desk. If each strategy had to check the skill, one would forget it. Should a strategy need other information, for example a forecast from a service, I introduce an interface with a method choose(issue, candidates), and the comparator version becomes one implementation of it.'],
  ['t', 'What would you test, and how do you test with threads?', 'With a fake clock: three issues and one agent, resolving the first starts the second; forbidden transitions are refused; reopening prefers the previous agent; the SLA pauses and escalates exactly once. An old LOW issue is served before a much newer HIGH one.\nWith threads I test invariants instead of sequences. Eight threads create and resolve thousands of issues; after every operation, still under the lock, a check counts violations: an agent with two issues, or a waiting issue next to a free agent. At the end every issue was solved exactly once and the queue is empty. Such a test cannot prove correctness, but it finds the missing lock almost at once.'],
  ['t', 'The requirement changes: an agent may handle up to three issues. What changes?', 'The boolean “free” becomes a capacity. An agent has a collection of current issues and is a candidate while its size is below the capacity. The strategy should now order by free capacity or load, so that work is spread evenly instead of filling one agent first.\nThe second trigger stays: whenever a place becomes free, the agent looks for the next issue, and on signing in it does so until the places are full or nothing waits. The invariant becomes: never a waiting issue and a suitable agent with a free place. In a database a unique index per agent is no longer enough; a counter with the condition active < capacity takes its place.'],
  ['t', 'How would you design the search over issues?', 'The caller passes a Filter record with optional fields: customer, type, state, agent, time range. The desk builds one Predicate from the fields that are set, combined with and. This avoids a method for every combination. The record can come from a web request and later be translated into a database query, which a lambda could not.\nThe result is a list of views, not of issues, because the caller must not change states directly, and the view for customers must not contain internal notes. For many issues I add indexes, for instance a map from customer to issues, and pages with a fixed order. Unknown filter fields are an error instead of being ignored.'],
  ['t', 'A bank outage leads to 5 000 issues about the same problem. What does the design need?', 'A parent issue, an incident. When a new issue arrives, a rule looks for an open incident with the same type and a similar cause and attaches the new one as a child. Children are not assigned to agents, so they do not block the queues; the customer receives the known information immediately.\nWhen the incident is resolved, its children move to RESOLVED together, and each customer is informed through the notification service, spread over time. In the model this needs a field parent and one more check in assignOrQueue; the table of transitions stays. Detecting that 200 similar issues came within five minutes is a counter with a sliding window that suggests an incident to a supervisor.'],
  ['c', 'Queue with ageing', 'Write `class WaitingList` with `void add(String id, long created, int bonus)`, `String poll()` (the id with the smallest `created - bonus`; ties: added earlier first; `null` if empty), `boolean raise(String id, int extra)` (escalation: raises the bonus of a waiting entry and moves it accordingly; `false` if it is not waiting) and `int size()`. An id returns at most once per `add`.', `class WaitingList {
    private final java.util.PriorityQueue<String> q = new java.util.PriorityQueue<>();
    void add(String id, long created, int bonus) { q.add(id); }
    String poll() { return q.poll(); }
    boolean raise(String id, int extra) { return q.contains(id); }
    int size() { return q.size(); }
}`, `WaitingList w = new WaitingList();
w.add("low9", 540, 0); w.add("high1030", 630, 120); w.add("high1130", 690, 120);
checkEq("high1030", w.poll(), "510 first");
checkEq("low9", w.poll(), "an old LOW is not overtaken");
checkEq("high1130", w.poll(), "last");
checkEq(null, w.poll(), "empty");
w.add("b", 10, 0); w.add("a", 10, 0); w.add("c", 20, 0);
checkEq(3, w.size(), "three");
check(w.raise("c", 15), "raised to 5");
check(!w.raise("x", 15), "unknown");
checkEq(3, w.size(), "size is unchanged");
checkEq("c", w.poll(), "raised to the front");
check(!w.raise("c", 1), "no longer waiting");
checkEq("b", w.poll(), "ties: order of adding");
checkEq("a", w.poll(), "then a");
checkEq(null, w.poll(), "no leftovers of the old entry");
checkEq(0, w.size(), "empty again");`, `class WaitingList {
    private record Entry(String id, long key, long seq) {}
    private final java.util.PriorityQueue<Entry> q = new java.util.PriorityQueue<>(java.util.Comparator.comparingLong(Entry::key).thenComparingLong(Entry::seq));
    private final java.util.Map<String, Entry> valid = new java.util.HashMap<>();
    private long seq;
    void add(String id, long created, int bonus) { put(new Entry(id, created - bonus, seq++)); }
    private void put(Entry e) { valid.put(e.id(), e); q.add(e); }
    String poll() {
        for (Entry e; (e = q.poll()) != null; ) if (valid.remove(e.id(), e)) return e.id();
        return null;
    }
    boolean raise(String id, int extra) {
        Entry e = valid.get(id);
        if (e == null) return false;
        put(new Entry(id, e.key() - extra, e.seq()));
        return true;
    }
    int size() { return valid.size(); }
}`],
  ['c', 'Desk with two triggers', 'Write `class Desk` with `void agent(String name, java.util.Set<String> skills)` (signs in, free), `String create(String type)`: returns ids `I1`, `I2`, …; the free agent with the skill who has been free the longest gets it, otherwise it waits; `boolean resolve(String id)`: `true` if it was in progress; the agent then takes the oldest waiting issue that fits; `String agentOf(String id)`: the current agent or `null`; `int waiting()`.', `class Desk {
    private final java.util.Map<String, java.util.Set<String>> free = new java.util.LinkedHashMap<>();
    private final java.util.Map<String, String> agentOf = new java.util.HashMap<>();
    private int n, waiting;
    void agent(String name, java.util.Set<String> skills) { free.put(name, skills); }
    String create(String type) {
        String id = "I" + ++n;
        for (String a : free.keySet()) if (free.get(a).contains(type)) { free.remove(a); agentOf.put(id, a); return id; }
        waiting++;
        return id;
    }
    boolean resolve(String id) { return agentOf.remove(id) != null; }
    String agentOf(String id) { return agentOf.get(id); }
    int waiting() { return waiting; }
}`, `Desk d = new Desk();
checkEq("I1", d.create("PAY"), "first id");
checkEq(1, d.waiting(), "nobody there");
d.agent("Ravi", Set.of("PAY"));
checkEq("Ravi", d.agentOf("I1"), "signing in is a trigger");
d.agent("Meera", Set.of("PAY", "GOLD"));
d.create("GOLD"); d.create("GOLD"); d.create("PAY"); d.create("PAY");
checkEq("Meera", d.agentOf("I2"), "Meera has gold");
checkEq(3, d.waiting(), "I3, I4, I5");
check(!d.resolve("I3"), "is not in progress");
check(d.resolve("I1"), "Ravi is done");
checkEq("Ravi", d.agentOf("I4"), "oldest that fits, not I3");
checkEq(null, d.agentOf("I1"), "resolved");
check(d.resolve("I2"), "Meera is done");
checkEq("Meera", d.agentOf("I3"), "oldest of both skills");
check(d.resolve("I4"), "Ravi again");
checkEq("Ravi", d.agentOf("I5"), "last one");
check(!d.resolve("I4"), "not twice");
check(d.resolve("I3"), "Meera free first");
check(d.resolve("I5"), "Ravi free second");
checkEq(0, d.waiting(), "nothing waits");
d.create("PAY");
checkEq("Meera", d.agentOf("I6"), "longest free");`, `class Desk {
    private record Issue(String id, String type) {}
    private final java.util.Map<String, java.util.Set<String>> skills = new java.util.HashMap<>();
    private final java.util.LinkedHashSet<String> free = new java.util.LinkedHashSet<>();
    private final java.util.List<Issue> waiting = new java.util.LinkedList<>();
    private final java.util.Map<String, String> agentOf = new java.util.HashMap<>();
    private int n;

    void agent(String name, java.util.Set<String> s) { skills.put(name, s); next(name); }
    String create(String type) {
        Issue i = new Issue("I" + ++n, type);
        for (String a : free)
            if (skills.get(a).contains(type)) { free.remove(a); agentOf.put(i.id(), a); return i.id(); }
        waiting.add(i);
        return i.id();
    }
    private void next(String agent) {
        for (var it = waiting.iterator(); it.hasNext(); ) {
            Issue i = it.next();
            if (skills.get(agent).contains(i.type())) { it.remove(); agentOf.put(i.id(), agent); return; }
        }
        free.add(agent);
    }
    boolean resolve(String id) {
        String a = agentOf.remove(id);
        if (a == null) return false;
        next(a);
        return true;
    }
    String agentOf(String id) { return agentOf.get(id); }
    int waiting() { return waiting.size(); }
}`],
  ['c', 'A clock that pauses', 'Write `class Sla` with constructor `Sla(long limit, long now)` (runs at once), `void pause(long now)`, `void resume(long now)` (both without effect if already in that state), `long used(long now)`, `boolean breached(long now)`: used time ≥ limit, and `long deadline()`: the time of the breach if the clock runs on, or −1 while paused.', `class Sla {
    private final long limit, start;
    Sla(long limit, long now) { this.limit = limit; this.start = now; }
    void pause(long now) {}
    void resume(long now) {}
    long used(long now) { return now - start; }
    boolean breached(long now) { return used(now) >= limit; }
    long deadline() { return start + limit; }
}`, `Sla s = new Sla(240, 100);
checkEq(340L, s.deadline(), "running");
checkEq(60L, s.used(160), "used");
s.pause(160);
checkEq(-1L, s.deadline(), "paused");
s.pause(200);
checkEq(60L, s.used(900), "does not grow while paused");
check(!s.breached(5000), "no breach while paused");
s.resume(1000);
s.resume(1100);
checkEq(1180L, s.deadline(), "180 left from 1000");
checkEq(160L, s.used(1100), "second resume has no effect");
check(!s.breached(1179), "just in time");
check(s.breached(1180), "breached");
s.pause(1200);
check(s.breached(9000), "stays breached");`, `class Sla {
    private final long limit;
    private long used, since;
    private boolean running = true;
    Sla(long limit, long now) { this.limit = limit; this.since = now; }
    void pause(long now) {
        if (!running) return;
        used += now - since;
        running = false;
    }
    void resume(long now) {
        if (running) return;
        since = now;
        running = true;
    }
    long used(long now) { return running ? used + now - since : used; }
    boolean breached(long now) { return used(now) >= limit; }
    long deadline() { return running ? since + limit - used : -1; }
}`],
],
'lld-order-and-inventory-management': [
  ['m', 'What does `reserved` mean?', ['Goods that are broken', 'Goods that are promised but still on the shelf', 'Goods in transit', 'Goods in the cart'], 1, 'Shipping lowers reserved and on hand together.'],
  ['m', 'Why is `available` calculated instead of stored?', ['A third stored number could contradict the other two', 'Subtraction is faster', 'It is private', 'SQL forbids it'], 0, 'onHand − reserved is always consistent.'],
  ['m', 'Which operation lowers both numbers?', ['receive', 'reserve', 'release', 'ship'], 3, 'The goods leave the shelf, and the promise is fulfilled.'],
  ['m', 'What is wrong with `if (available() >= n) reserve(n)` when many threads call it?', ['It does not compile', 'It is too slow', 'Between check and change another thread may reserve', 'available may be negative'], 2, 'Both must be one atomic step.'],
  ['m', 'The conditional UPDATE reports 0 changed rows. What does it mean?', ['A database error', 'Sold out (or unknown SKU)', 'Reserved successfully', 'Repeat it for ever'], 1, 'The condition was not fulfilled, nothing has changed.'],
  ['m', 'When does a typical shop reserve stock?', ['At checkout, for a limited time', 'When the page is opened', 'In the cart, without limit', 'After delivery'], 0, 'The cart would block goods, after payment would be too late.'],
  ['m', 'Why sort the order lines by SKU before locking?', ['For a nicer invoice', 'For binary search', 'The database requires it', 'So that two orders cannot wait for each other in a circle'], 3, 'A common order of locks excludes a deadlock.'],
  ['m', 'The second of three lines cannot be reserved. What must happen?', ['Deliver the rest without asking', 'Wait', 'Release the first line', 'Reserve the third'], 2, 'All or nothing, otherwise stock stays blocked for an order that does not exist.'],
  ['m', 'Why reserve before charging the card?', ['Cards are slow', 'Reserving can be undone without a trace, a refund is visible to the customer', 'The bank demands it', 'Because of the locks'], 1, 'Do the cheap reversible step first.'],
  ['m', 'Why should no database transaction stay open during the payment?', ['It would hold locks and a connection for seconds', 'Payments are not in SQL', 'It would be committed twice', 'It makes the payment fail'], 0, 'The reservation with an end time replaces the long lock.'],
  ['m', 'What is a compensation in a saga?', ['A discount', 'A database rollback', 'A second attempt', 'A step that undoes an earlier completed step'], 3, 'Release for reserve, refund for charge, in reverse order.'],
  ['m', 'How should a timeout of the payment call be treated?', ['As a refusal', 'As a success', 'As an unknown result that must be clarified', 'As a bug in the JVM'], 2, 'The money may or may not have been taken.'],
  ['m', 'What does an idempotency key do at the payment provider?', ['It encrypts the amount', 'A repeated call with the same key returns the old result', 'It speeds up the call', 'It identifies the card'], 1, 'So repeating after a timeout is safe.'],
  ['m', 'A customer clicks “buy” twice. What prevents two orders?', ['A key from the browser and a unique index or `computeIfAbsent`', 'A slower button', 'A lock on the stock', 'Nothing can'], 0, 'The second request gets the first order.'],
  ['m', 'Why is the price copied into the order line?', ['To save a join', 'Because of rounding', 'Products have no price', 'The order is a document and must not change when the product changes'], 3, 'Old invoices would otherwise show new prices.'],
  ['m', 'The payment is confirmed one second after the reservation expired. What is sensible?', ['Ignore the payment', 'Ship in any case', 'Reserve again, and refund if that fails', 'Delete the order'], 2, 'Often the goods are still there, and the customer notices nothing.'],
  ['m', 'What is the advantage of a movement log over a single number?', ['It needs less memory', 'It explains why the stock has its value', 'It prevents theft', 'It replaces reservations'], 1, 'The stock is the sum of the movements and can be checked.'],
  ['m', 'Stocktaking finds 6 instead of 7. What do you record?', ['A movement CORRECTION −1', 'UPDATE stock = 6 without a comment', 'Nothing', 'A new product'], 0, 'A correction with a reason stays visible.'],
  ['m', 'Why separate planning the warehouses from reserving?', ['It needs fewer classes', 'Planning is atomic', 'Warehouses are immutable', 'The plan may be slightly out of date; the conditional reservation decides'], 3, 'If the reservation fails, plan again.'],
  ['m', 'One product is requested 50 000 times in a second. What helps most?', ['A larger page', 'More indexes', 'Refusing early with a counter in front of the database', 'A longer hold'], 2, 'Those who cannot get anything should not reach the hot row.'],
  ['o', `int onHand = 10, reserved = 0;
StringBuilder sb = new StringBuilder();
for (int n : new int[] {4, 5, 2, 1}) {
    boolean ok = onHand - reserved >= n;
    if (ok) reserved += n;
    sb.append(ok ? "Y" : "n");
}
System.out.println(sb + " " + (onHand - reserved));`, ['YYnY 0', 'YYYn -1', 'YYnn 1', 'YnYY 3'], 0, '4 + 5 = 9, 2 does not fit, 1 does.'],
  ['o', `int onHand = 10, reserved = 3;
reserved -= 2; onHand -= 2;      // ship 2
reserved -= 1;                   // release 1
onHand += 5;                     // receive 5
System.out.println(onHand + " " + reserved + " " + (onHand - reserved));`, ['13 1 12', '12 0 12', '13 0 13', '15 0 15'], 2, 'Shipping lowers both, releasing only the promise.'],
  ['o', `Deque<String> undo = new ArrayDeque<>();
StringBuilder sb = new StringBuilder();
try {
    undo.push("release");
    undo.push("refund");
    throw new IllegalStateException("commit failed");
} catch (IllegalStateException e) {
    while (!undo.isEmpty()) sb.append(undo.pop()).append(' ');
}
System.out.println(sb.toString().trim());`, ['release refund', 'refund', 'release', 'refund release'], 3, 'A stack gives the reverse order of the steps.'],
  ['o', `Map<String, Integer> stock = new TreeMap<>(Map.of("cup", 5, "kettle", 0));
Map<String, Integer> order = new TreeMap<>(Map.of("kettle", 1, "cup", 2));
Deque<Map.Entry<String, Integer>> done = new ArrayDeque<>();
boolean ok = true;
for (var l : order.entrySet()) {
    if (stock.get(l.getKey()) < l.getValue()) { ok = false; break; }
    stock.merge(l.getKey(), -l.getValue(), Integer::sum);
    done.push(l);
}
System.out.print(stock + " ");
if (!ok) for (var d : done) stock.merge(d.getKey(), d.getValue(), Integer::sum);
System.out.println(stock);`, ['{cup=5, kettle=0} {cup=5, kettle=0}', '{cup=3, kettle=0} {cup=5, kettle=0}', '{cup=3, kettle=0} {cup=3, kettle=0}', '{cup=3, kettle=-1} {cup=5, kettle=0}'], 1, 'The TreeMap handles cup first; after the failure it is given back.'],
  ['o', `public class Main {
    enum S { ACTIVE, COMMITTED, RELEASED }
    public static void main(String[] args) {
        var s = new java.util.concurrent.atomic.AtomicReference<>(S.ACTIVE);
        boolean expired = s.compareAndSet(S.ACTIVE, S.RELEASED);
        boolean paid = s.compareAndSet(S.ACTIVE, S.COMMITTED);
        System.out.println(expired + " " + paid + " " + s.get());
    }
}`, ['true true COMMITTED', 'false true COMMITTED', 'true false RELEASED', 'true false ACTIVE'], 2, 'Only the first end of the reservation counts.'],
  ['o', `Map<String, String> orders = new HashMap<>();
int[] created = {0};
for (String key : List.of("k1", "k2", "k1", "k1")) orders.computeIfAbsent(key, k -> "order-" + ++created[0]);
System.out.println(created[0] + " " + orders.get("k1"));`, ['2 order-1', '4 order-4', '4 order-1', '2 order-2'], 0, 'The function is only called for unknown keys.'],
  ['o', `public class Main {
    record Product(String sku, long[] price) {}
    record Line(String sku, int quantity, long unitPrice) {}
    public static void main(String[] args) {
        Product cup = new Product("cup", new long[] {500});
        Line line = new Line(cup.sku(), 2, cup.price()[0]);
        cup.price()[0] = 700;
        System.out.println(line.quantity() * line.unitPrice() + " " + 2 * cup.price()[0]);
    }
}`, ['1400 1400', '1000 1000', '1400 1000', '1000 1400'], 3, 'The line has copied the price at the time of the order.'],
  ['o', `List<Integer> movements = List.of(10, -2, 3, -1);
int stored = 11;
int sum = movements.stream().mapToInt(i -> i).sum();
System.out.println(sum + " " + (stored == sum ? "ok" : "correction " + (sum - stored)));`, ['11 ok', '10 correction -1', '16 correction 5', '10 ok'], 1, 'The log gives 10; the stored cache is wrong by one.'],
  ['o', `PriorityQueue<Integer> ends = new PriorityQueue<>(List.of(40, 15, 25));
int released = 0;
while (!ends.isEmpty() && ends.peek() <= 25) { ends.poll(); released++; }
System.out.println(released + " " + ends);`, ['1 [25, 40]', '3 []', '2 [40]', '0 [15, 40, 25]'], 2, 'The heap gives the earliest end first; 25 is included.'],
  ['o', `java.util.concurrent.atomic.AtomicInteger available = new java.util.concurrent.atomic.AtomicInteger(3);
StringBuilder sb = new StringBuilder();
for (int n : new int[] {2, 2, 1}) {
    int before = available.getAndUpdate(a -> a >= n ? a - n : a);
    sb.append(before >= n).append(' ');
}
System.out.println(sb.toString() + available);`, ['true false true 0', 'true true false -1', 'true false false 1', 'false false true 2'], 0, 'getAndUpdate returns the old value, which tells whether the step succeeded.'],
  ['o', `Map<String, Set<String>> has = new TreeMap<>(Map.of("Pune", Set.of("cup"), "Delhi", Set.of("cup", "kettle"), "Goa", Set.of("kettle", "lamp")));
Set<String> order = Set.of("cup", "kettle");
System.out.println(has.entrySet().stream().filter(e -> e.getValue().containsAll(order)).map(Map.Entry::getKey).toList());`, ['[Delhi, Goa, Pune]', '[Pune, Goa]', '[]', '[Delhi]'], 3, 'Only Delhi can send everything in one parcel.'],
  ['o', `int[] buckets = {0, 2, 1};
int start = 0, taken = 0;
for (int buyer = 0; buyer < 4; buyer++)
    for (int k = 0; k < buckets.length; k++) {
        int b = (start + buyer + k) % buckets.length;
        if (buckets[b] > 0) { buckets[b]--; taken++; break; }
    }
System.out.println(taken + " " + Arrays.toString(buckets));`, ['4 [0, 0, -1]', '3 [0, 0, 0]', '2 [0, 1, 0]', '3 [0, 1, 0]'], 1, 'An empty bucket leads to the next; the fourth buyer finds nothing.'],
  ['t', 'Explain on hand, reserved and available, and the operations that change them.', 'On hand is the number of pieces on the shelf, reserved the number promised to orders that have not been shipped. Available is on hand minus reserved, and it is calculated, never stored. Receiving raises on hand; reserving raises reserved if enough is available; releasing lowers reserved; shipping lowers both.\nThe invariant is 0 ≤ reserved ≤ on hand. With one single number, lowered at checkout, the system would show fewer pieces than the shelf, and every stock count would report false errors. The class has no setters, only these four methods, so nobody can violate the invariant from outside.'],
  ['t', 'Two customers buy the last piece at the same moment. How do you guarantee that only one succeeds?', 'The check and the change must be one atomic step. In SQL: UPDATE stock SET reserved = reserved + 1 WHERE sku = ? AND on_hand − reserved >= 1. The database locks the row for the update; the second statement evaluates the condition afterwards and changes zero rows, which means sold out. In Java it is a synchronized method or a compareAndSet loop.\nA SELECT followed by an UPDATE has a gap in which both see one piece. A test with 100 threads and 10 pieces must give exactly 10 successes. The unlucky customer hears it before paying, because reserving comes before charging.'],
  ['t', 'How do you reserve several products for one order?', 'All or nothing. The lines are sorted by SKU, then reserved one after the other with the conditional step. If a line fails, the earlier ones are released and the order is refused with the name of the missing product.\nThe sorting prevents deadlocks: if one order locks cup then kettle and another kettle then cup, each can wait for the other for ever. With the same order everywhere, the second waits at the first lock already. In one database this is a single transaction, and rollback does the releasing. If the products lie in different services, the releases become explicit compensations.'],
  ['t', 'Why does a reservation need an end time, and what happens at the end?', 'A customer may close the browser at checkout. Without an end their goods would remain blocked for ever. So the reservation stores until when it is valid, for example 15 minutes, and a job releases expired ones, found through a heap or an index on state and end time.\nThe end is decided only once: committing and releasing both start from ACTIVE and the first one wins, by a compare-and-set or a conditional update. If the payment is confirmed after the expiry, the service tries to reserve again; if the goods are gone, the money is refunded. If the job runs a bit late, goods are blocked a little longer, which is harmless.'],
  ['t', 'Walk through placeOrder and its failures.', 'The request carries a key; if an order with this key exists, it is returned. Then the lines are reserved; if something is sold out, the order ends as CANCELLED, nothing has to be undone. Next the card is charged with the order id as idempotency key. Declined: release the reservation. Succeeded: commit the reservation, the order is CONFIRMED.\nA timeout is neither: the order stays PAYMENT_PENDING, and a webhook or a job clarifies it later. If the process crashes between the steps, the stored state shows where to continue, and the reservation expires by itself in the worst case. No lock and no transaction is held while the provider is being called.'],
  ['t', 'What is a saga, and how does it differ from a database transaction?', 'A saga is a sequence of local steps, each with its own commit and a compensation that undoes it in business terms. If step three fails, the compensations of two and one run in reverse order: refund, then release. It is used when the steps belong to different systems, such as the stock database and a payment provider, which cannot share a transaction.\nThe difference is isolation: others can see the state in between, for example reserved goods of an order that is cancelled later. And a compensation is not a rollback; the customer sees a charge and a refund on the statement. Compensations must be idempotent and be repeated until they succeed.'],
  ['t', 'How do you choose the warehouses for an order?', 'First I look for warehouses that have all lines, and take the nearest one: one parcel, one postage. If there is none, the order must be split. Finding the fewest warehouses that cover everything is the set-cover problem, NP-hard in general. With a handful of warehouses all combinations can be tried; with many, the greedy choice of the one that covers most open lines is good enough.\nThe choice is a strategy that returns a plan and changes nothing. The plan is then reserved with conditional updates. If stock has been sold in the meantime, the reservation fails and planning starts again. So the plan can work with slightly old numbers without any risk of overselling.'],
  ['t', 'Why keep a log of stock movements?', 'A single number says how much there is but not why. With movements such as received +10, shipped −2, correction −1, each with a reference and a time, a difference between system and shelf can be explained. The stock on hand is the sum of the movements; storing it as well is a cache for speed, compared with the sum every night.\nCorrections after a stock count are movements too, so nobody overwrites a number. The log also answers questions of accounting, shows losses per warehouse and makes it possible to calculate the stock at any date in the past. In a database, movement and stock are written in the same transaction.'],
  ['t', 'A flash sale: 1 000 pieces, 100 000 buyers in a few seconds. What do you change?', 'The conditional update on one row stays correct but becomes a bottleneck, as the database executes the changes of one row one after the other. So most requests must be refused before they reach it: a counter in Redis or in memory lets through about as many requests as there are pieces, the rest get “sold out” immediately. The row remains the truth.\nIf that is not enough, the stock is split into buckets, for example ten rows of 100, so that ten updates run in parallel; an empty bucket leads to the next. Alternatively a queue takes the requests and answers later. Each measure has a price: two counters, remainders in buckets, or a delayed answer.'],
  ['t', 'How do you test an inventory?', 'With one thread I check the four operations, refusals and the course of an order with a scripted payment provider: success, declined, timeout, confirmation after the expiry. After every operation the invariant 0 ≤ reserved ≤ on hand must hold and the stock must equal the sum of the movements.\nThen come the threads: 10 pieces and 1 000 buyers must give exactly 10 successes. Orders over random pairs of products, with a time limit for the whole test, reveal a deadlock when somebody removes the sorting. And I race commit against expiry several thousand times: exactly one of them may win. Time is a parameter, so nobody sleeps in the tests.'],
  ['c', 'Stock without overselling', 'Write `class Stock` with constructor `Stock(int onHand)`, `boolean reserve(int n)`, `boolean release(int n)`, `boolean ship(int n)` (only reserved goods), `void receive(int n)`, `int available()`, `int onHand()`. Impossible operations and `n <= 0` return `false` (`receive`: `IllegalArgumentException`) and change nothing. All methods may be called by many threads.', `class Stock {
    private int onHand, reserved;
    Stock(int onHand) { this.onHand = onHand; }
    boolean reserve(int n) {
        if (available() < n) return false;
        Thread.yield();
        reserved += n;
        return true;
    }
    boolean release(int n) { reserved -= n; return true; }
    boolean ship(int n) { onHand -= n; reserved -= n; return true; }
    void receive(int n) { onHand += n; }
    int available() { return onHand - reserved; }
    int onHand() { return onHand; }
}`, `Stock s = new Stock(10);
check(s.reserve(7), "7 of 10");
check(!s.reserve(4), "only 3 left");
check(!s.reserve(0), "zero");
check(!s.reserve(-5), "negative");
checkEq(3, s.available(), "available");
check(!s.ship(8), "more than reserved");
check(s.ship(5), "ship 5");
checkEq(5, s.onHand(), "on hand");
checkEq(3, s.available(), "unchanged by shipping");
check(s.release(2), "release 2");
check(!s.release(1), "nothing reserved");
checkEq(5, s.available(), "all available");
s.receive(5);
checkEq(10, s.available(), "received");
boolean bad = false;
try { s.receive(0); } catch (IllegalArgumentException e) { bad = true; }
check(bad, "receive(0)");
Stock hot = new Stock(500);
var pool = java.util.concurrent.Executors.newFixedThreadPool(8);
try {
    List<java.util.concurrent.Future<Boolean>> fs = new ArrayList<>();
    for (int i = 0; i < 5000; i++) fs.add(pool.submit(() -> hot.reserve(1)));
    int wins = 0;
    for (var f : fs) if (f.get()) wins++;
    checkEq(500, wins, "exactly as many as there are");
    checkEq(0, hot.available(), "nothing left, nothing negative");
} finally { pool.shutdown(); }`, `class Stock {
    private int onHand, reserved;
    Stock(int onHand) { this.onHand = onHand; }
    synchronized boolean reserve(int n) {
        if (n <= 0 || onHand - reserved < n) return false;
        reserved += n;
        return true;
    }
    synchronized boolean release(int n) {
        if (n <= 0 || n > reserved) return false;
        reserved -= n;
        return true;
    }
    synchronized boolean ship(int n) {
        if (n <= 0 || n > reserved) return false;
        reserved -= n;
        onHand -= n;
        return true;
    }
    synchronized void receive(int n) {
        if (n <= 0) throw new IllegalArgumentException("n must be positive");
        onHand += n;
    }
    synchronized int available() { return onHand - reserved; }
    synchronized int onHand() { return onHand; }
}`, { local: 'Uses real parallel threads.' }],
  ['c', 'A small saga', 'Write `class Saga` with `Saga step(String name, java.util.concurrent.Callable<?> action, Runnable undo)` (returns itself) and `java.util.List<String> run()`: executes the steps in order. If one throws, the undos of the **completed** steps run in reverse; an undo that throws must not stop the others. The result is the log: `"+name"` done, `"!name"` failed, `"-name"` undone, `"?name"` undo failed.', `class Saga {
    private final java.util.List<Object[]> steps = new java.util.ArrayList<>();
    Saga step(String name, java.util.concurrent.Callable<?> action, Runnable undo) { steps.add(new Object[] {name, action, undo}); return this; }
    java.util.List<String> run() {
        java.util.List<String> log = new java.util.ArrayList<>();
        for (Object[] s : steps) {
            try { ((java.util.concurrent.Callable<?>) s[1]).call(); log.add("+" + s[0]); }
            catch (Exception e) { log.add("!" + s[0]); for (Object[] u : steps) { ((Runnable) u[2]).run(); log.add("-" + u[0]); } break; }
        }
        return log;
    }
}`, `List<String> seen = new ArrayList<>();
checkEq(List.of("+reserve", "+charge"), new Saga().step("reserve", () -> 1, () -> seen.add("r")).step("charge", () -> 2, () -> seen.add("c")).run(), "all well");
checkEq(List.of(), seen, "nothing undone");
List<String> log = new Saga().step("reserve", () -> 1, () -> seen.add("release")).step("charge", () -> 1, () -> seen.add("refund"))
    .step("commit", () -> { throw new Exception("down"); }, () -> seen.add("never")).step("mail", () -> seen.add("mail"), () -> seen.add("unmail")).run();
checkEq(List.of("+reserve", "+charge", "!commit", "-charge", "-reserve"), log, "undone in reverse");
checkEq(List.of("refund", "release"), seen, "only completed steps");
seen.clear();
log = new Saga().step("a", () -> 1, () -> seen.add("a")).step("b", () -> 1, () -> { throw new IllegalStateException(); }).step("c", () -> { throw new IllegalStateException(); }, () -> {}).run();
checkEq(List.of("+a", "+b", "!c", "?b", "-a"), log, "a failed undo does not stop the others");
checkEq(List.of("a"), seen, "a was undone");
checkEq(List.of("!x"), new Saga().step("x", () -> { throw new Exception(); }, () -> {}).run(), "first step fails");`, `class Saga {
    private record Step(String name, java.util.concurrent.Callable<?> action, Runnable undo) {}
    private final java.util.List<Step> steps = new java.util.ArrayList<>();
    Saga step(String name, java.util.concurrent.Callable<?> action, Runnable undo) { steps.add(new Step(name, action, undo)); return this; }
    java.util.List<String> run() {
        java.util.List<String> log = new java.util.ArrayList<>();
        java.util.Deque<Step> done = new java.util.ArrayDeque<>();
        for (Step s : steps) {
            try {
                s.action().call();
                log.add("+" + s.name());
                done.push(s);
            } catch (Exception e) {
                log.add("!" + s.name());
                for (Step d : done) {
                    try { d.undo().run(); log.add("-" + d.name()); }
                    catch (RuntimeException x) { log.add("?" + d.name()); }
                }
                break;
            }
        }
        return log;
    }
}`],
  ['c', 'Reservations with an end', 'Write `class Reservations` with constructor `Reservations(int stock)`, `boolean reserve(String id, int n, long now, long seconds)` (valid until `now + seconds`, exclusive; a known id: `false`), `boolean confirm(String id, long now)`: turns a still valid reservation into a sale, `boolean cancel(String id, long now)`, `int available(long now)`. Expired reservations are released automatically, whichever method is called.', `class Reservations {
    private int available;
    private final java.util.Map<String, Integer> held = new java.util.HashMap<>();
    Reservations(int stock) { available = stock; }
    boolean reserve(String id, int n, long now, long seconds) {
        if (available < n) return false;
        available -= n; held.put(id, n);
        return true;
    }
    boolean confirm(String id, long now) { return held.containsKey(id); }
    boolean cancel(String id, long now) { available += held.getOrDefault(id, 0); return true; }
    int available(long now) { return available; }
}`, `Reservations r = new Reservations(10);
check(r.reserve("a", 6, 0, 15), "a");
check(!r.reserve("b", 5, 14, 15), "only 4");
check(r.reserve("b", 5, 15, 15), "a has expired exactly now");
check(!r.confirm("a", 15), "too late");
checkEq(5, r.available(15), "b holds 5");
check(!r.reserve("b", 1, 16, 15), "known id");
check(r.confirm("b", 29), "in time");
check(!r.confirm("b", 29), "only once");
check(!r.cancel("b", 29), "already sold");
checkEq(5, r.available(1000), "a sale does not expire");
check(r.reserve("c", 5, 1000, 10), "c");
check(r.cancel("c", 1001), "cancelled");
check(!r.cancel("c", 1001), "not twice");
checkEq(5, r.available(1001), "given back once");
checkEq(5, r.available(5000), "and not again on expiry");
check(!r.reserve("a", 1, 5000, 10), "an old id stays known");`, `class Reservations {
    private record Hold(String id, int n, long until) {}
    private int available;
    private final java.util.Map<String, Hold> active = new java.util.HashMap<>();
    private final java.util.Set<String> known = new java.util.HashSet<>();
    private final java.util.PriorityQueue<Hold> byEnd = new java.util.PriorityQueue<>(java.util.Comparator.comparingLong(Hold::until));

    Reservations(int stock) { available = stock; }
    private void expire(long now) {
        while (!byEnd.isEmpty() && byEnd.peek().until() <= now) {
            Hold h = byEnd.poll();
            if (active.remove(h.id(), h)) available += h.n();
        }
    }
    boolean reserve(String id, int n, long now, long seconds) {
        expire(now);
        if (known.contains(id) || n <= 0 || available < n) return false;
        Hold h = new Hold(id, n, now + seconds);
        known.add(id);
        active.put(id, h);
        byEnd.add(h);
        available -= n;
        return true;
    }
    boolean confirm(String id, long now) { expire(now); return active.remove(id) != null; }
    boolean cancel(String id, long now) {
        expire(now);
        Hold h = active.remove(id);
        if (h == null) return false;
        available += h.n();
        return true;
    }
    int available(long now) { expire(now); return available; }
}`],
],
'lld-meeting-scheduler': [
  ['m', 'Which condition says that two half-open ranges overlap?', ['`a.start < b.end && b.start < a.end`', '`a.start < b.start && a.end < b.end`', '`a.end <= b.start`', '`a.start == b.end`'], 0, 'It is the negation of “one is completely before the other”.'],
  ['m', 'Why half-open ranges?', ['They save memory', '10–11 and 11–12 follow each other without conflict and without a gap', 'TreeMap requires them', 'They avoid time zones'], 1, 'The end is not part of the range, so no “10:59” is needed.'],
  ['m', 'What allows a conflict check with a single `lowerEntry(end)`?', ['The size of the map', 'Equal durations', 'The meetings stored for a room never overlap', 'The day has 24 hours'], 2, 'Then the last one that starts before our end is also the one that ends last.'],
  ['m', 'Why does the same trick fail for personal calendars?', ['People have no TreeMap', 'They are too long', 'Meetings have no end', 'Overlaps are allowed there, so an earlier long meeting may reach in'], 3, 'You need an interval tree or a look at all meetings of the day.'],
  ['m', 'What is the difference between room and person in this design?', ['A conflict refuses the room but only warns the person', 'Persons have capacity', 'Rooms answer invitations', 'There is none'], 0, 'A person may decide between two invitations.'],
  ['m', 'Which free room should be chosen for two people?', ['The largest', 'The smallest that fits', 'A random one', 'The last one'], 1, 'Best fit keeps the large rooms for large groups.'],
  ['m', 'Two clicks book the same room at the same time. What prevents a double booking?', ['A sorted list', 'A longer range', 'Check and insert under one lock per room', 'A unique index on the start time'], 2, 'tryBook makes both one step.'],
  ['m', 'Why is `UNIQUE (room, start)` not sufficient?', ['Indexes are slow', 'Rooms have no id', 'It prevents cancelling', '10:00–11:00 and 10:30–11:30 have different starts'], 3, 'An exclusion constraint on ranges, or a lock on the room, is needed.'],
  ['m', 'In the search for a common slot: why `freeFrom = max(freeFrom, r.end)`?', ['A short meeting may lie inside a longer one', 'For the time zone', 'To round up', 'Because the list is unsorted'], 0, 'Without max the free time would move back into the long meeting.'],
  ['m', 'What is the running time of the slot search for n busy ranges?', ['O(n²)', 'O(n log n)', 'O(1)', 'O(minutes × people)'], 1, 'Sorting dominates, the walk is linear.'],
  ['m', 'How can working hours be handled without special code?', ['With a second scheduler', 'By shorter meetings', 'As busy ranges outside the working hours', 'With an enum'], 2, 'The night is then simply one more entry in the calendar.'],
  ['m', 'What is the minimum number of rooms for a set of meetings?', ['Number of meetings / 2', 'The number of different start times', 'Always one per hour', 'The largest number of meetings at the same time'], 3, 'The sweep counts exactly this.'],
  ['m', 'In the sweep, a meeting ends at 10:00 and another starts at 10:00. Which event comes first?', ['The end (−1)', 'The start (+1)', 'It does not matter', 'The longer meeting'], 0, 'Otherwise back-to-back meetings would need two rooms.'],
  ['m', 'What is the trap when moving 10:00–11:00 to 10:30–11:30 in the same room?', ['The room is locked', 'The meeting collides with itself', 'The start changes', 'Guests are doubled'], 1, 'Take the old entry out first, and put it back on refusal.'],
  ['m', 'How is a weekly meeting without an end stored?', ['As 5 000 rows', 'Not at all', 'As a rule with exceptions', 'As a thread'], 2, 'The dates of a window are calculated.'],
  ['m', 'What does “this and all following” do to a series?', ['It deletes all dates', 'It adds an exception', 'It moves the first date', 'It ends the old series and starts a new one'], 3, 'The past remains unchanged.'],
  ['m', 'A series is to be at 09:00 in Berlin all year. What do you store?', ['LocalTime, ZoneId and the rule', 'An Instant and 604 800 seconds', 'Only UTC', 'An offset +01:00'], 0, 'Each date is converted on its own, so summer time is respected.'],
  ['m', 'What does `atZone` do with 02:30 in the night when clocks go forward?', ['It throws an exception', 'It moves the time forward by the length of the gap', 'It returns null', 'It chooses midnight'], 1, '02:30 does not exist and becomes 03:30 without a message.'],
  ['m', 'Where does the answer YES or NO of a guest belong?', ['In the person', 'In the room', 'In an entity Invitation between meeting and person', 'In the calendar key'], 2, 'A person has a different answer for each meeting.'],
  ['m', 'What is a check-in at the door in the terms of the model?', ['A new booking', 'A payment', 'An exception of the series', 'A hold with an end time that must be confirmed'], 3, 'Without confirmation within ten minutes the room becomes free.'],
  ['o', `int[] a = {600, 660};
for (int[] b : new int[][] {{540, 600}, {570, 615}, {540, 720}, {660, 700}})
    System.out.print(a[0] < b[1] && b[0] < a[1] ? "X" : "-");`, ['-XX-', 'XXXX', '-X--', 'XXX-'], 0, 'Adjacent ranges do not overlap, containing ones do.'],
  ['o', `TreeMap<Integer, Integer> cal = new TreeMap<>(Map.of(540, 600, 600, 690, 840, 900));
for (int[] r : new int[][] {{690, 750}, {680, 700}, {800, 850}, {500, 540}}) {
    var e = cal.lowerEntry(r[1]);
    System.out.print((e == null || e.getValue() <= r[0]) + " ");
}`, ['false false false true', 'true false false true', 'true true false true', 'true false true false'], 1, '690–750 follows directly; 500–540 has no entry before 540.'],
  ['o', `int[][] busy = {{540, 720}, {570, 600}, {735, 780}};
int with = 540, without = 540;
for (int[] r : busy) { with = Math.max(with, r[1]); without = r[1]; if (r[0] == 570) System.out.print(with + " " + without + " "); }
System.out.println(with);`, ['600 600 780', '720 720 780', '720 600 780', '720 600 735'], 2, 'Without max the inner meeting would open a gap that does not exist.'],
  ['o', `int[][] m = {{9, 10}, {10, 11}, {9, 11}};
PriorityQueue<Integer> ends = new PriorityQueue<>();
Arrays.sort(m, Comparator.comparingInt(x -> x[0]));
for (int[] x : m) { if (!ends.isEmpty() && ends.peek() <= x[0]) ends.poll(); ends.add(x[1]); }
System.out.println(ends.size());`, ['1', '3', '0', '2'], 3, 'The meeting at 10 takes the room that has just become free.'],
  ['o', `ZoneId berlin = ZoneId.of("Europe/Berlin");
for (int day : new int[] {23, 30})
    System.out.print(LocalDate.of(2026, 3, day).atTime(9, 0).atZone(berlin).toInstant().toString().substring(11, 16) + " ");`, ['08:00 07:00', '08:00 08:00', '07:00 08:00', '09:00 09:00'], 0, 'Summer time begins on 29 March 2026; the local time stays, UTC changes.'],
  ['o', `ZonedDateTime z = LocalDate.of(2026, 3, 28).atTime(9, 0).atZone(ZoneId.of("Europe/Berlin"));
System.out.println(z.plusDays(1).toLocalTime() + " " + z.plusHours(24).toLocalTime());`, ['09:00 09:00', '09:00 10:00', '10:00 09:00', '10:00 10:00'], 1, 'plusDays keeps the local time, plusHours counts real time.'],
  ['o', `LocalDate first = LocalDate.of(2026, 1, 5), from = LocalDate.of(2026, 1, 20);
long days = ChronoUnit.DAYS.between(first, from);
long skip = Math.ceilDiv(days, 14L);
System.out.println(days + " " + skip + " " + first.plusDays(skip * 14));`, ['15 1 2026-01-19', '14 1 2026-01-19', '15 2 2026-02-02', '15 2 2026-01-20'], 2, 'Rounding up jumps to the first date that is not before the window.'],
  ['o', `Map<String, Integer> rooms = new LinkedHashMap<>();
rooms.put("Hall", 80); rooms.put("Oak", 8); rooms.put("Elm", 4); rooms.put("Ash", 8);
System.out.println(rooms.entrySet().stream().filter(r -> r.getValue() >= 6)
    .min(Map.Entry.<String, Integer>comparingByValue().thenComparing(Map.Entry.comparingByKey())).get().getKey());`, ['Hall', 'Elm', 'Oak', 'Ash'], 3, 'Smallest size that fits is 8, the name decides between two.'],
  ['o', `TreeMap<Integer, Integer> cal = new TreeMap<>(Map.of(600, 660, 720, 780));
int s = 600, e = 660, ns = 750, ne = 810;
cal.remove(s);
var last = cal.lowerEntry(ne);
boolean ok = last == null || last.getValue() <= ns;
if (ok) cal.put(ns, ne); else cal.put(s, e);
System.out.println(ok + " " + cal);`, ['false {600=660, 720=780}', 'false {720=780}', 'true {720=780, 750=810}', 'true {600=660, 720=780}'], 0, 'The new place is occupied, so the old entry is restored.'],
  ['o', `int[][] ev = {{9, 1}, {10, -1}, {10, 1}, {11, -1}};
int now = 0, max = 0;
for (int[] x : ev) max = Math.max(max, now += x[1]);
int now2 = 0, max2 = 0;
for (int[] x : new int[][] {ev[0], ev[2], ev[1], ev[3]}) max2 = Math.max(max2, now2 += x[1]);
System.out.println(max + " " + max2);`, ['2 2', '1 2', '1 1', '2 1'], 1, 'The order at 10 o’clock decides whether one or two rooms are counted.'],
  ['o', `public class Main {
    record Range(int start, int end) {
        Range { if (end <= start) throw new IllegalArgumentException(start + ">=" + end); }
    }
    public static void main(String[] args) {
        try { System.out.print(new Range(1, 2) + " "); new Range(5, 5); System.out.println("ok"); }
        catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
    }
}`, ['Range[start=1, end=2] ok', 'Range[start=1, end=2] 5>5', 'Range[start=1, end=2] 5>=5', '5>=5'], 2, 'The compact constructor refuses empty ranges.'],
  ['o', `Map<String, String> answers = new TreeMap<>(Map.of("ana", "YES", "bob", "NO", "cem", "OPEN"));
Set<String> required = Set.of("ana", "bob");
boolean blocked = required.stream().anyMatch(p -> answers.get(p).equals("NO"));
long yes = answers.values().stream().filter("YES"::equals).count();
System.out.println(blocked + " " + yes);`, ['false 1', 'true 2', 'false 2', 'true 1'], 3, 'A required guest has refused; one person has accepted.'],
  ['t', 'Which classes do you need for a meeting scheduler?', 'A Range with start and end, half-open, and the method overlaps. A Room with capacity, features and a calendar; a calendar keeps the meetings of one room sorted by start and offers tryBook, cancel and move. A Meeting has a title, a range, an organiser and a state; an Invitation connects it with a person and stores the answer.\nThe Scheduler filters the rooms, orders them by a comparator, and lets tryBook decide. The search for a common slot works on lists of busy ranges and knows nothing about rooms. A series is a rule with exceptions that calculates its dates for a window. Sending invitations is left to a notification service.'],
  ['t', 'How do you detect a conflict in a room calendar in O(log n), and why is it correct?', 'The meetings are kept in a TreeMap by start. For a new range [s, e) I take lowerEntry(e), the last meeting that starts before e. If there is none or if it ends at or before s, the range is free.\nIt is correct because the stored meetings do not overlap each other: sorted by start, they are also sorted by end. So all meetings before the one found end even earlier, and all after it start at e or later. Neither can overlap. If overlaps were allowed, as in the calendar of a person, a long earlier meeting could reach into the new range, and the trick would fail.'],
  ['t', 'How do you find the first slot of 30 minutes in which all participants are free?', 'I collect the busy ranges of all participants that touch the window and sort them by start. A variable freeFrom begins at the start of the window. For each range: if the distance from freeFrom to its start is at least 30 minutes, freeFrom is the answer. Otherwise freeFrom becomes the maximum of itself and the end of the range. At the end I check whether there is enough room until the end of the window.\nThe maximum matters because a short meeting can lie inside a longer one of another person. The cost is O(n log n). Working hours and holidays are added as busy ranges, each in the time zone of the person.'],
  ['t', 'How do you prevent two people from booking the same room at the same time?', 'Checking and inserting are one method, tryBook, which runs under the lock of this room’s calendar and returns a boolean. The search over the rooms runs without a lock and is only a proposal; if tryBook fails, the next room is tried. One lock per room is enough, as only one room is claimed at a time.\nIn a database PostgreSQL offers an exclusion constraint that refuses overlapping ranges for the same room. Otherwise the transaction locks the row of the room, checks for overlaps and inserts. A unique index on room and start time does not help, as overlapping meetings can have different starts.'],
  ['t', 'How do you store recurring meetings, and what about changes to single dates?', 'I store the rule: first date, interval, weekday, local time, zone, end, and a set of exceptions. The dates in a window are calculated, jumping directly to the first one by division. A series without an end therefore needs one row.\nIf a single date is moved, it becomes an exception, and an independent meeting with a reference to the series is created. “This and all following” ends the old series the day before and starts a new one. Rooms must be reserved for real, so the dates are booked for a limited period in advance, and conflicts of single dates are reported to the organiser rather than refusing the entire series.'],
  ['t', 'Explain the treatment of time zones in a scheduler.', 'A single meeting is a moment and is stored as an Instant; every participant sees it converted into their zone. A series is not a list of moments but a rule in local time: every Monday at 09:00 in Berlin. It is stored as LocalTime and ZoneId, and each date is converted on its own.\nAdding 7 × 24 hours to an instant is wrong, since after the change to summer time the meeting would be at 10:00. For participants in a zone without summer time the meeting moves by an hour twice a year, which is right. A local time in the gap of the change does not exist; atZone moves it forward silently, so the program should warn the organiser.'],
  ['t', 'How many rooms are needed for a given list of meetings? Give two algorithms.', 'The answer is the largest number of meetings running at the same time. First algorithm, a sweep: each meeting gives an event +1 at its start and −1 at its end; sort by time with ends before starts at equal times, and take the maximum of the running sum.\nSecond algorithm, a heap: sort by start and keep the end times of the used rooms in a min-heap. If the smallest end is not later than the start of the next meeting, this room is used again, otherwise a new one is opened. The number of rooms opened is the answer, and each meeting has its room. Both need O(n log n). The first only counts, the second also assigns.'],
  ['t', 'What can go wrong when a meeting is moved?', 'If I cancel first and book afterwards, somebody may take the new time in between or it may already be occupied, and then the meeting has lost its old place too. If I book first, the meeting may collide with itself, since 10:00–11:00 overlaps 10:30–11:30.\nSo move is a method of the calendar: under one lock take out the old entry, try the new one, and put the old one back on refusal. If the room changes as well, the new room is booked first and the old one released after success. The answers of the guests are reset, and the version of the meeting rises so that late answers to the old time are ignored.'],
  ['t', 'How would you test the scheduler?', 'First the borders of overlaps: adjacent, one minute into each other, inside, around, equal. Then I use brute force as a judge: thousands of random bookings go into the TreeMap calendar and into a simple list that compares with every entry; both must decide alike. The slot search is compared with a loop over every minute of the window.\nWith threads: 50 parallel bookings for the same range give one success, and after many random ones no two meetings in a room overlap. For the series I check dates around both clock changes, an exception, and the split. All times are parameters, no test depends on the date of today.'],
  ['t', 'All rooms are occupied. What should a good scheduler offer?', 'A plain “no” is of little use. First, looser conditions: a larger room if best fit was limited, another floor or building, a room without the optional equipment. Second, another time: the slot search over the calendars of the required guests and of all suitable rooms gives the next possibility. Third, a waiting list for this range; a cancellation is the event that triggers it, just as an agent who becomes free takes the next issue.\nIn addition check-in helps: if nobody has confirmed ten minutes after the start, the room is released and offered to the waiting list. In the design these are further calls of the existing searches; the calendar itself does not change.'],
  ['c', 'Room calendar', 'Write `class Calendar` with `boolean book(int start, int end)` (half-open; `false` on overlap or if `end <= start`), `boolean cancel(int start, int end)` (exactly this meeting), `boolean move(int start, int end, int newStart, int newEnd)` (all or nothing; may overlap its own old range) and `int size()`. Booking must take O(log n).', `class Calendar {
    private final java.util.List<int[]> all = new java.util.ArrayList<>();
    boolean book(int start, int end) {
        for (int[] m : all) if (m[0] == start) return false;
        all.add(new int[] {start, end});
        return true;
    }
    boolean cancel(int start, int end) { return all.removeIf(m -> m[0] == start); }
    boolean move(int start, int end, int newStart, int newEnd) { return cancel(start, end) && book(newStart, newEnd); }
    int size() { return all.size(); }
}`, `Calendar c = new Calendar();
check(c.book(600, 660), "10-11");
check(c.book(660, 700), "adjacent");
check(!c.book(630, 640), "inside");
check(!c.book(500, 800), "around");
check(!c.book(590, 601), "one minute");
check(!c.book(900, 900), "empty");
check(!c.cancel(600, 650), "a different meeting");
check(c.move(660, 700, 670, 720), "overlaps only itself");
check(!c.move(600, 660, 650, 690), "collides with the other");
check(!c.book(610, 620), "the old one is still there");
check(!c.move(1, 2, 3, 4), "unknown meeting");
checkEq(2, c.size(), "two");
check(!c.move(600, 660, 700, 690), "invalid new range");
checkEq(2, c.size(), "nothing lost");
Random r = new Random(2);
for (int round = 0; round < 100; round++) {
    Calendar x = new Calendar();
    List<int[]> naive = new ArrayList<>();
    for (int i = 0; i < 60; i++) {
        int s = r.nextInt(500), e = s + 1 + r.nextInt(40);
        boolean free = naive.stream().allMatch(m -> m[1] <= s || e <= m[0]);
        if (free) naive.add(new int[] {s, e});
        if (x.book(s, e) != free) check(false, "differs from brute force");
    }
}
check(true, "random");
Calendar big = new Calendar();
long t = System.nanoTime();
for (int i = 0; i < 200_000; i++) big.book(i * 2, i * 2 + 1);
check(System.nanoTime() - t < 8_000_000_000L, "fast enough");
checkEq(200_000, big.size(), "all booked");`, `class Calendar {
    private final java.util.TreeMap<Integer, Integer> byStart = new java.util.TreeMap<>();
    boolean book(int start, int end) {
        if (end <= start) return false;
        var last = byStart.lowerEntry(end);
        if (last != null && last.getValue() > start) return false;
        byStart.put(start, end);
        return true;
    }
    boolean cancel(int start, int end) { return byStart.remove(start, end); }
    boolean move(int start, int end, int newStart, int newEnd) {
        if (!cancel(start, end)) return false;
        if (book(newStart, newEnd)) return true;
        byStart.put(start, end);
        return false;
    }
    int size() { return byStart.size(); }
}`],
  ['c', 'Common free slots', 'Write `class Slots` with `static java.util.List<int[]> free(java.util.List<int[]> busy, int from, int to, int minutes)`: **all** maximal free ranges `{start, end}` within `[from, to)` of at least `minutes` length, in order. `busy` holds half-open ranges of all people, unsorted, overlapping, possibly outside the window, and must not be changed.', `class Slots {
    static java.util.List<int[]> free(java.util.List<int[]> busy, int from, int to, int minutes) {
        java.util.List<int[]> out = new java.util.ArrayList<>();
        int freeFrom = from;
        for (int[] b : busy) {
            if (b[0] - freeFrom >= minutes) out.add(new int[] {freeFrom, b[0]});
            freeFrom = b[1];
        }
        if (to - freeFrom >= minutes) out.add(new int[] {freeFrom, to});
        return out;
    }
}`, `Function<List<int[]>, String> show = l -> l.stream().map(Arrays::toString).toList().toString();
List<int[]> busy = List.of(new int[] {735, 780}, new int[] {540, 720}, new int[] {570, 600});
checkEq("[[780, 1020]]", show.apply(Slots.free(busy, 540, 1020, 30)), "30 minutes");
checkEq("[[720, 735], [780, 1020]]", show.apply(Slots.free(busy, 540, 1020, 15)), "15 minutes");
checkEq("[[0, 100]]", show.apply(Slots.free(List.of(), 0, 100, 100)), "nothing booked");
checkEq("[]", show.apply(Slots.free(List.of(), 0, 100, 101)), "too long");
checkEq("[[50, 100]]", show.apply(Slots.free(List.of(new int[] {-10, 50}, new int[] {100, 300}, new int[] {400, 500}), 0, 100, 10)), "ranges over the border");
checkEq("[]", show.apply(Slots.free(List.of(new int[] {-5, 200}), 0, 100, 1)), "all covered");
Random r = new Random(8);
for (int round = 0; round < 500; round++) {
    List<int[]> b = new ArrayList<>();
    for (int i = r.nextInt(8); i > 0; i--) { int s = r.nextInt(140) - 20; b.add(new int[] {s, s + 1 + r.nextInt(30)}); }
    boolean[] taken = new boolean[100];
    for (int[] x : b) for (int t = Math.max(0, x[0]); t < Math.min(100, x[1]); t++) taken[t] = true;
    int d = 1 + r.nextInt(20);
    List<int[]> want = new ArrayList<>();
    for (int t = 0; t < 100; ) {
        if (taken[t]) { t++; continue; }
        int s = t;
        while (t < 100 && !taken[t]) t++;
        if (t - s >= d) want.add(new int[] {s, t});
    }
    if (!show.apply(want).equals(show.apply(Slots.free(Collections.unmodifiableList(b), 0, 100, d)))) check(false, "differs from brute force: " + show.apply(b));
}
check(true, "random");`, `class Slots {
    static java.util.List<int[]> free(java.util.List<int[]> busy, int from, int to, int minutes) {
        java.util.List<int[]> sorted = new java.util.ArrayList<>(busy);
        sorted.sort(java.util.Comparator.comparingInt(b -> b[0]));
        java.util.List<int[]> out = new java.util.ArrayList<>();
        int freeFrom = from;
        for (int[] b : sorted) {
            int start = Math.min(b[0], to);
            if (start > freeFrom && start - freeFrom >= minutes) out.add(new int[] {freeFrom, start});
            freeFrom = Math.max(freeFrom, b[1]);
        }
        if (to > freeFrom && to - freeFrom >= minutes) out.add(new int[] {freeFrom, to});
        return out;
    }
}`],
  ['c', 'A weekly series', 'Write `class Weekly` with constructor `Weekly(java.time.LocalDate first, int everyWeeks, java.time.LocalTime time, java.time.ZoneId zone)`, `void skip(java.time.LocalDate date)` and `java.util.List<java.time.Instant> between(java.time.LocalDate from, java.time.LocalDate to)` (to exclusive): the instants of all dates that are not skipped. The local time stays the same over clock changes. A window far in the future must not take longer.', `class Weekly {
    private final java.time.Instant start;
    private final int everyWeeks;
    Weekly(java.time.LocalDate first, int everyWeeks, java.time.LocalTime time, java.time.ZoneId zone) {
        this.start = first.atTime(time).atZone(zone).toInstant();
        this.everyWeeks = everyWeeks;
    }
    void skip(java.time.LocalDate date) {}
    java.util.List<java.time.Instant> between(java.time.LocalDate from, java.time.LocalDate to) {
        java.util.List<java.time.Instant> out = new java.util.ArrayList<>();
        var end = to.atStartOfDay(java.time.ZoneOffset.UTC).toInstant();
        for (var i = start; i.isBefore(end); i = i.plus(java.time.Duration.ofDays(7L * everyWeeks))) out.add(i);
        return out;
    }
}`, `ZoneId berlin = ZoneId.of("Europe/Berlin");
Weekly w = new Weekly(LocalDate.of(2026, 3, 16), 1, LocalTime.of(9, 0), berlin);
checkEq(List.of(Instant.parse("2026-03-23T08:00:00Z"), Instant.parse("2026-03-30T07:00:00Z")), w.between(LocalDate.of(2026, 3, 17), LocalDate.of(2026, 4, 1)), "over the clock change");
w.skip(LocalDate.of(2026, 3, 30));
checkEq(List.of(Instant.parse("2026-04-06T07:00:00Z")), w.between(LocalDate.of(2026, 3, 24), LocalDate.of(2026, 4, 13)), "skipped, end exclusive");
checkEq(List.of(Instant.parse("2026-03-16T08:00:00Z")), w.between(LocalDate.of(2020, 1, 1), LocalDate.of(2026, 3, 20)), "not before the first");
checkEq(List.of(), w.between(LocalDate.of(2020, 1, 1), LocalDate.of(2020, 3, 20)), "window before the series");
Weekly two = new Weekly(LocalDate.of(2026, 1, 5), 2, LocalTime.of(18, 30), ZoneOffset.UTC);
checkEq(List.of(Instant.parse("2026-02-02T18:30:00Z")), two.between(LocalDate.of(2026, 1, 20), LocalDate.of(2026, 2, 10)), "every two weeks");
long t = System.nanoTime();
for (int i = 0; i < 2000; i++) two.between(LocalDate.of(900_000, 1, 1), LocalDate.of(900_000, 2, 1));
check(System.nanoTime() - t < 5_000_000_000L, "jumps straight into the window");`, `class Weekly {
    private final java.time.LocalDate first;
    private final long step;
    private final java.time.LocalTime time;
    private final java.time.ZoneId zone;
    private final java.util.Set<java.time.LocalDate> skipped = new java.util.HashSet<>();
    Weekly(java.time.LocalDate first, int everyWeeks, java.time.LocalTime time, java.time.ZoneId zone) {
        this.first = first;
        this.step = 7L * everyWeeks;
        this.time = time;
        this.zone = zone;
    }
    void skip(java.time.LocalDate date) { skipped.add(date); }
    java.util.List<java.time.Instant> between(java.time.LocalDate from, java.time.LocalDate to) {
        long days = java.time.temporal.ChronoUnit.DAYS.between(first, from);
        long n = days <= 0 ? 0 : (days + step - 1) / step;
        java.util.List<java.time.Instant> out = new java.util.ArrayList<>();
        for (var d = first.plusDays(n * step); d.isBefore(to); d = d.plusDays(step))
            if (!skipped.contains(d)) out.add(d.atTime(time).atZone(zone).toInstant());
        return out;
    }
}`],
],
'lld-library': [
  ['m', 'What is the difference between `Book` and `Copy`?', ['None', 'Book is the title with its ISBN, Copy is one thing on the shelf with a barcode', 'Copy is a clone in memory', 'Book is mutable'], 1, 'Five copies of a title have five separate states.'],
  ['m', 'Where is the information who has borrowed a copy now?', ['In a field of Book', 'In the catalogue', 'In the open Loan', 'In the ISBN'], 2, 'The loan without a return date connects copy and member.'],
  ['m', 'Students and teachers have different limits. What is the best model?', ['Limits as data per member type', 'Two subclasses with constants', 'Two libraries', 'A switch in every method'], 0, 'Different numbers are not different behaviour.'],
  ['m', 'Why should a hold refer to the title and not to a copy?', ['Copies have no id', 'Titles are shorter', 'It avoids fines', 'Any copy will do, and the reader should not wait beside a free one'], 3, 'The copy is assigned as late as possible.'],
  ['m', 'What happens first when a copy is returned (after closing the loan)?', ['It goes to the shelf', 'The queue for the title is asked', 'It is deleted', 'The next member is charged'], 1, 'If somebody is waiting, the copy goes to the hold shelf.'],
  ['m', 'Why does a hold have a pick-up limit?', ['For the statistics', 'Because of the ISBN', 'Otherwise a copy could wait for ever for somebody who never comes', 'To avoid a queue'], 2, 'After the limit the next person gets it.'],
  ['m', 'Which method parameter is unnecessary when giving back a copy?', ['The member', 'The barcode', 'The date', 'None'], 0, 'The open loan knows who borrowed it, and anyone may bring it.'],
  ['m', 'Why make all checks before the first change in `checkout`?', ['It is faster', 'Java demands it', 'It avoids locks', 'A refusal then leaves nothing half done'], 3, 'There is nothing to undo.'],
  ['m', 'Why return a sealed result instead of throwing on “limit reached”?', ['Exceptions are forbidden', 'It is an expected answer, and the caller must handle both cases', 'It is shorter', 'It is thread-safe'], 1, 'Exceptions are for the unexpected.'],
  ['m', 'A book is due on 14 May and returned on 14 May. What is the fine?', ['One day', 'Half a day', 'Nothing', 'It depends on the hour'], 2, 'The due date itself is not late.'],
  ['m', 'Why count late days with `ChronoUnit.DAYS` on `LocalDate`?', ['A day with a clock change has 23 or 25 hours', 'It is the only way', 'Milliseconds overflow', 'LocalDate knows the fine'], 0, 'Dividing milliseconds by 86 400 000 may lose a day.'],
  ['m', 'What is an inverted index?', ['A list sorted backwards', 'A map from book to words', 'A deleted index', 'A map from word to the books that contain it'], 3, 'The search starts with the word and gets the books at once.'],
  ['m', 'How do you answer a search with two words?', ['Union of the sets', 'Intersection of the sets', 'Only the first word', 'Two results'], 1, 'Both words must occur; start with the smaller set.'],
  ['m', 'Which map supports searching for the beginning of a word?', ['HashMap', 'EnumMap', 'TreeMap', 'IdentityHashMap'], 2, 'subMap(prefix, prefix + max) gives the range of matching words.'],
  ['m', 'A member borrows at two machines at once and ends up over the limit. Which lock would have helped?', ['One on the member', 'One on the copy', 'One on the book', 'One on the catalogue'], 0, 'Two different copies are involved; the rule belongs to the member.'],
  ['m', 'What is this error called: both read “2 loans” and both insert a third?', ['Deadlock', 'Dirty read', 'Starvation', 'Write skew'], 3, 'Each writes a different row, but the common rule is broken.'],
  ['m', 'When should a renewal be refused?', ['When the member is a teacher', 'When somebody is waiting for the title', 'When the book is new', 'Never'], 1, 'Also after the maximum number of renewals, or if it is overdue.'],
  ['m', 'What is a renewal in the model?', ['A new loan', 'A return and a checkout', 'A new due date for the same loan', 'A hold'], 2, 'A second loan would falsify the statistics.'],
  ['m', 'Why does the daily job process “everything up to today” and not “exactly today”?', ['A day on which the server was off is caught up', 'It is faster', 'Because of time zones', 'LocalDate has no equals'], 0, 'In addition it must be repeatable without a second reminder.'],
  ['m', 'Which invariant connects copies and holds?', ['Every copy has a hold', 'Holds are never empty', 'A member has one hold', 'Never an AVAILABLE copy while somebody is waiting for the title'], 3, 'Both triggers, new hold and return, must keep it.'],
  ['o', `LocalDate due = LocalDate.of(2026, 5, 14);
for (int d : new int[] {13, 14, 15, 24})
    System.out.print(Math.min(40, 5 * Math.max(0, ChronoUnit.DAYS.between(due, LocalDate.of(2026, 5, d)))) + " ");`, ['0 5 10 40', '0 0 5 40', '-5 0 5 50', '0 0 5 50'], 1, 'Early gives 0 because of max, ten days are capped at 40.'],
  ['o', `Map<String, Set<Integer>> index = Map.of("java", Set.of(1, 2, 4), "concurrency", Set.of(2, 3));
Set<Integer> hits = new TreeSet<>(index.get("java"));
hits.retainAll(index.getOrDefault("concurrency", Set.of()));
System.out.print(hits + " ");
hits.retainAll(index.getOrDefault("kotlin", Set.of()));
System.out.println(hits);`, ['[1, 2, 3, 4] []', '[2] [2]', '[2] []', '[2, 3] []'], 2, 'retainAll builds the intersection; an unknown word leaves nothing.'],
  ['o', `TreeMap<String, Integer> index = new TreeMap<>(Map.of("code", 1, "conc", 2, "concurrency", 3, "concurrent", 4, "cook", 5));
System.out.println(index.subMap("conc", "conc" + Character.MAX_VALUE).keySet());`, ['[conc, concurrency, concurrent]', '[concurrency, concurrent]', '[conc]', '[conc, concurrency, concurrent, cook]'], 0, 'The range starts inclusively at the prefix and ends before “cook”.'],
  ['o', `LinkedHashMap<String, String> queue = new LinkedHashMap<>();
for (String m : List.of("bob", "cem", "bob", "dia")) System.out.print(queue.putIfAbsent(m, "waiting") == null ? "+" : "-");
queue.remove("bob");
System.out.println(" " + queue.keySet().iterator().next());`, ['++++ cem', '++-+ bob', '++-+ dia', '++-+ cem'], 3, 'The second “bob” is refused; after removal Cem is first.'],
  ['o', `public class Main {
    enum T { STUDENT(3, 14), TEACHER(10, 30); final int max, days; T(int max, int days) { this.max = max; this.days = days; } }
    public static void main(String[] args) {
        var d = java.time.LocalDate.of(2026, 1, 20);
        for (T t : T.values()) System.out.print(t.max + ":" + d.plusDays(t.days) + " ");
    }
}`, ['3:2026-02-03 10:2026-02-19', '3:2026-02-04 10:2026-02-20', '14:2026-01-23 30:2026-01-30', '3:2026-01-34 10:2026-01-50'], 0, 'plusDays moves over the end of the month.'],
  ['o', `public class Main {
    sealed interface R permits Ok, No {}
    record Ok(String t) implements R {}
    record No(String why) implements R {}
    static R checkout(int open, int max, String state) {
        if (!state.equals("AVAILABLE")) return new No("state");
        if (open >= max) return new No("limit");
        return new Ok("loan " + (open + 1));
    }
    public static void main(String[] args) {
        for (R r : new R[] {checkout(2, 3, "AVAILABLE"), checkout(3, 3, "AVAILABLE"), checkout(3, 3, "ON_LOAN")})
            System.out.print(switch (r) { case Ok(String t) -> t; case No(String w) -> "no:" + w; } + "; ");
    }
}`, ['loan 3; loan 4; no:state; ', 'loan 3; no:limit; no:limit; ', 'loan 3; no:limit; no:state; ', 'no:limit; no:limit; no:state; '], 2, 'The state is checked first, then the limit.'],
  ['o', `TreeMap<LocalDate, List<String>> due = new TreeMap<>();
due.put(LocalDate.of(2026, 5, 10), List.of("L1")); due.put(LocalDate.of(2026, 5, 14), List.of("L2")); due.put(LocalDate.of(2026, 5, 15), List.of("L3"));
LocalDate today = LocalDate.of(2026, 5, 14);
System.out.println(due.headMap(today, false).values() + " " + due.headMap(today, true).size());`, ['[[L1], [L2]] 2', '[[L1]] 2', '[[L1]] 1', '[[L3]] 2'], 1, 'Overdue is before today; the second call includes today.'],
  ['o', `System.out.println(Arrays.toString("Java: Concurrency, in Practice!".toLowerCase().split("[^a-z]+")));`, ['[java:, concurrency,, in, practice!]', '[java, concurrency, in, practice, ]', '[Java, Concurrency, in, Practice]', '[java, concurrency, in, practice]'], 3, 'All other characters separate; empty strings at the end are dropped.'],
  ['o', `ZoneId z = ZoneId.of("Europe/Berlin");
LocalDate a = LocalDate.of(2026, 3, 28), b = LocalDate.of(2026, 3, 30);
long hours = ChronoUnit.HOURS.between(a.atStartOfDay(z), b.atStartOfDay(z));
System.out.println(hours + " " + hours / 24 + " " + ChronoUnit.DAYS.between(a, b));`, ['47 1 2', '48 2 2', '47 2 2', '49 2 2'], 0, 'The 29th has only 23 hours, so dividing by 24 loses a day.'],
  ['o', `int[] open = {2};
int max = 3;
int seen1 = open[0], seen2 = open[0];        // two machines read
if (seen1 < max) open[0]++;
if (seen2 < max) open[0]++;
System.out.println(open[0] + " " + (open[0] <= max));`, ['3 true', '4 false', '3 false', '2 true'], 1, 'Both checks used the old value: write skew.'],
  ['o', `String[] queue = {"bob", "cem"};
String[] log = new String[3];
int next = 0;
for (int day = 0; day < 3; day++) log[day] = next < queue.length ? "held for " + queue[next++] : "shelf";
System.out.println(String.join(", ", log));`, ['held for bob, held for bob, shelf', 'shelf, held for bob, held for cem', 'held for bob, held for cem, shelf', 'held for cem, held for bob, shelf'], 2, 'After each missed limit the next one gets it, at the end the shelf.'],
  ['o', `LocalDate sunday = LocalDate.of(2026, 5, 17);
long open = sunday.minusDays(3).plusDays(1).datesUntil(sunday.plusDays(2)).filter(d -> d.getDayOfWeek() != DayOfWeek.SUNDAY).count();
System.out.println(sunday.getDayOfWeek() + " " + open);`, ['SUNDAY 4', 'SUNDAY 2', 'MONDAY 3', 'SUNDAY 3'], 3, 'From 15 to 18 May there are four days, one of them a Sunday.'],
  ['t', 'Why do you separate book, copy and loan?', 'A book is a description: ISBN, title, authors. It never changes and exists once, no matter how many pieces the library owns. A copy is a thing with a barcode and a state: on the shelf, on loan, lost. A loan is an event with a duration: this copy, this member, from, due, returned.\nWith a flag borrowed in the book the second copy could not be lent. With a field borrower in the copy there would be no history, no place for the fine and no statistics. The question “who has it now?” is the loan without a return date, “how often was it lent?” a count over loans. The same division works for car models, cars and rentals.'],
  ['t', 'Describe what happens on return of a copy.', 'The open loan is found by the barcode; the member does not have to be known. It gets the return date, and the fine is calculated from the due date and today and stored as an amount. Then the copy looks for its next user: if somebody is waiting for the title, it goes to the hold shelf for the first one, with a pick-up date, and a message is sent. Only if nobody is waiting does it become available.\nIf there is no open loan, a copy has turned up that was considered lost, which the staff should see. Everything happens under one lock or in one transaction, so there is never an available copy while somebody is waiting for it.'],
  ['t', 'How does the waiting list work, including people who never come?', 'For each ISBN there is a queue in the order of the requests. A hold has two phases. First the person waits and has no copy. When a copy becomes free, it is assigned to the first such hold, gets the state ON_HOLD_SHELF, and the person has three days to pick it up. Only this person can borrow this copy.\nA daily job looks for holds whose date has passed, removes them and passes the copy on to the next one, or back to the shelf. It handles everything up to today, so a missed run is caught up. A LinkedHashMap from member to hold gives the order, prevents double entries and allows cancelling in constant time.'],
  ['t', 'Would you use inheritance for member types and kinds of media?', 'Not for differences that are only numbers. Students have three books for 14 days, teachers ten for 30: these are two rows in a table or an enum with fields. A new type is then data and needs no new class, and changing a member from student to teacher is an assignment, whereas an object cannot change its class.\nInheritance or an interface makes sense when behaviour differs, for example an e-book whose loan ends by itself and never has a fine. Then I would look for the smallest varying part, for instance a policy for the end of the loan, and combine it. Rules that depend on member type and media type are a table with two keys.'],
  ['t', 'How do you calculate the fine, and which details matter?', 'It is a pure function of the due date, the return date and a policy: the number of late days times the rate, at least 0, at most a cap. The due date itself is free. Days are calendar days, calculated with LocalDate and ChronoUnit.DAYS; dividing milliseconds by 86 400 000 fails when a day has 23 hours.\nQuestions for the interviewer: do Sundays count, does a due date on a closed day move, is there a limit per member? These rules live in a FinePolicy, so they can be exchanged and tested alone. The amount is stored at the return. If the rate changes later, old fines stay as they are.'],
  ['t', 'How do you implement the search in the catalogue?', 'With an inverted index: a map from each word to the set of books in which it occurs. When a book is added, title and authors are split into words, converted to lower case and stripped of accents. A query with several words takes the sets and builds the intersection, starting with the smallest. Both take time in proportion to the hits, not to the size of the library.\nFor suggestions while typing, the map is a TreeMap and subMap delivers all words with the prefix. Ranking, spelling mistakes, synonyms and stemming are the job of Lucene or Elasticsearch. As the catalogue is behind an interface, it can be exchanged without changing the lending.'],
  ['t', 'Which concurrency problems exist in a library, and how do you solve them?', 'Two people may claim the same copy, for example at the counter and online: this is solved by changing the state conditionally, from AVAILABLE to ON_LOAN, and only one succeeds. The second is less obvious: a member with two of three allowed loans borrows two different copies at the same time. Each request sees two and permits a third. This is write skew, and a lock on the copy does not help.\nThe rule belongs to the member, so the member must be locked, or a counter is raised conditionally with open_loans < max. In one process a single lock for the library is right, since there are only a few loans per minute.'],
  ['t', 'How do you add several branches to the design?', 'The copy gets a branch where it belongs and one where it is now; the book stays the same. A hold gets a pick-up branch. If a copy becomes free at another branch, it gets the state IN_TRANSIT, and the pick-up limit only starts on arrival. When several copies are available, a strategy chooses the one with the shortest way.\nThe member and the loan limit are global, the opening days belong to the branch, so the due date calculation asks the branch. Since book and copy were separated from the beginning, the search needs only an extra column “available at”. In the database the branches can share one system, because the load is small.'],
  ['t', 'What tests would you write?', 'One story from beginning to end with fixed dates: two copies, four members, the third and fourth wait. After a return the copy is on the hold shelf, another member is refused, after the limit the next one gets it. Then the borders: return on the due date, one day later, beyond the cap; the third renewal; the limit of loans; a hold for a book one already has.\nAfter each step I check invariants: a copy is ON_LOAN exactly when there is an open loan, and no copy is available while somebody is waiting for its title. With random sequences of operations these checks find forgotten triggers. The date is a parameter, so nothing depends on today.'],
  ['t', 'Should the state of a copy be stored or derived?', 'ON_LOAN can be derived from the existence of an open loan, ON_HOLD_SHELF from a hold with a copy. Deriving avoids two truths that may contradict each other. On the other hand LOST and REPAIR cannot be derived, and a list of all available copies should not need a join over the loans.\nI store the state but change it only together with the loan or hold, in one method and one transaction. A test checks the equivalence. In a database a partial unique index on loans per copy where returned is null additionally guarantees at most one open loan. What matters is recognising the redundancy and naming the place that keeps it consistent.'],
  ['c', 'Lending desk with a queue', 'Write `class Desk` for **one** title with constructor `Desk(int copies)`, `boolean borrow(String member)`: succeeds if a copy is free on the shelf or held for this member (nobody may have two); `boolean giveBack(String member)`; `int hold(String member)`: 0 if a copy is now held for them, otherwise the position in the queue (1 = next); −1 if the member has the book or already has a hold; `boolean missed(String member)`: a held copy was not picked up: the hold ends and the copy goes to the next; `int shelf()`: free copies.', `class Desk {
    private int shelf;
    private final java.util.Set<String> has = new java.util.HashSet<>();
    private final java.util.List<String> queue = new java.util.ArrayList<>();
    Desk(int copies) { shelf = copies; }
    boolean borrow(String member) { if (shelf == 0) return false; shelf--; return has.add(member); }
    boolean giveBack(String member) { shelf++; return has.remove(member); }
    int hold(String member) { queue.add(member); return queue.size(); }
    boolean missed(String member) { return queue.remove(member); }
    int shelf() { return shelf; }
}`, `Desk d = new Desk(2);
check(d.borrow("ana"), "ana");
check(!d.borrow("ana"), "not a second one");
checkEq(1, d.shelf(), "one left");
checkEq(0, d.hold("bob"), "held at once");
checkEq(0, d.shelf(), "not on the shelf");
check(!d.borrow("cem"), "held for bob");
checkEq(1, d.hold("cem"), "first in the queue");
checkEq(2, d.hold("dia"), "second");
checkEq(-1, d.hold("cem"), "waits already");
checkEq(-1, d.hold("ana"), "has the book");
check(!d.giveBack("bob"), "bob has nothing yet");
check(d.giveBack("ana"), "ana returns");
checkEq(0, d.shelf(), "goes to cem, not to the shelf");
check(!d.borrow("ana"), "held for cem");
check(d.borrow("cem"), "cem picks it up");
check(!d.missed("dia"), "dia is still waiting");
check(d.missed("bob"), "bob never came");
check(d.borrow("dia"), "dia is next");
check(!d.missed("bob"), "only once");
check(d.giveBack("dia"), "back");
check(d.giveBack("cem"), "back");
checkEq(2, d.shelf(), "nobody waits: all on the shelf");`, `class Desk {
    private int shelf;
    private final java.util.Set<String> has = new java.util.HashSet<>(), held = new java.util.HashSet<>();
    private final java.util.LinkedHashSet<String> queue = new java.util.LinkedHashSet<>();
    Desk(int copies) { shelf = copies; }
    boolean borrow(String member) {
        if (has.contains(member)) return false;
        if (!held.remove(member)) {
            if (shelf == 0) return false;
            shelf--;
        }
        return has.add(member);
    }
    private void free() {
        if (queue.isEmpty()) { shelf++; return; }
        String next = queue.iterator().next();
        queue.remove(next);
        held.add(next);
    }
    boolean giveBack(String member) {
        if (!has.remove(member)) return false;
        free();
        return true;
    }
    int hold(String member) {
        if (has.contains(member) || held.contains(member) || queue.contains(member)) return -1;
        if (shelf > 0) { shelf--; held.add(member); return 0; }
        queue.add(member);
        return queue.size();
    }
    boolean missed(String member) {
        if (!held.remove(member)) return false;
        free();
        return true;
    }
    int shelf() { return shelf; }
}`],
  ['c', 'Inverted index', 'Write `class Index` with `void add(String id, String text)`, `void remove(String id)` and `java.util.List<String> search(String query)`: ids (sorted) of the texts that contain **all** words of the query as whole words, ignoring case; words consist of letters and digits. An empty query gives an empty list. Adding a known id replaces its text.', `class Index {
    private final java.util.Map<String, String> texts = new java.util.TreeMap<>();
    void add(String id, String text) { texts.put(id, text); }
    void remove(String id) { }
    java.util.List<String> search(String query) {
        return texts.entrySet().stream().filter(e -> e.getValue().contains(query)).map(java.util.Map.Entry::getKey).toList();
    }
}`, `Index x = new Index();
x.add("b1", "Effective Java, 3rd Edition");
x.add("b2", "Java Concurrency in Practice");
x.add("b3", "JavaScript: The Good Parts");
checkEq(List.of("b1", "b2"), x.search("java"), "whole words, any case");
checkEq(List.of("b2"), x.search("practice JAVA"), "all words, any order");
checkEq(List.of(), x.search("java kotlin"), "unknown word");
checkEq(List.of(), x.search("  ,  "), "no words");
checkEq(List.of("b1"), x.search("3RD"), "digits");
x.add("b1", "Clean Code");
checkEq(List.of("b2"), x.search("java"), "replaced");
checkEq(List.of("b1"), x.search("clean"), "new text");
x.remove("b2");
checkEq(List.of(), x.search("concurrency"), "removed");
x.remove("b9");
checkEq(List.of("b3"), x.search("parts good"), "still there");
List<String> first = x.search("parts");
x.search("parts clean");
checkEq(first, x.search("parts"), "searching does not change the index");`, `class Index {
    private final java.util.Map<String, java.util.Set<String>> byWord = new java.util.HashMap<>();
    private final java.util.Map<String, java.util.Set<String>> wordsOf = new java.util.HashMap<>();
    private static java.util.Set<String> words(String text) {
        java.util.Set<String> out = new java.util.LinkedHashSet<>(java.util.List.of(text.toLowerCase(java.util.Locale.ROOT).split("[^\\\\p{L}\\\\p{N}]+")));
        out.remove("");
        return out;
    }
    void add(String id, String text) {
        remove(id);
        java.util.Set<String> words = words(text);
        wordsOf.put(id, words);
        for (String w : words) byWord.computeIfAbsent(w, k -> new java.util.TreeSet<>()).add(id);
    }
    void remove(String id) {
        java.util.Set<String> words = wordsOf.remove(id);
        if (words != null) for (String w : words) byWord.get(w).remove(id);
    }
    java.util.List<String> search(String query) {
        java.util.Set<String> result = null;
        for (String w : words(query)) {
            java.util.Set<String> hits = byWord.getOrDefault(w, java.util.Set.of());
            if (result == null) result = new java.util.TreeSet<>(hits); else result.retainAll(hits);
        }
        return result == null ? java.util.List.of() : java.util.List.copyOf(result);
    }
}`],
  ['c', 'Fine without closed days', 'Write `class Fine` with `static long fine(java.time.LocalDate due, java.time.LocalDate back, long rate, long cap, java.util.Set<java.time.DayOfWeek> closed)`: `rate` for each late day that is not a closed weekday, at most `cap`. If the due date itself is on a closed day, it first moves to the next open day. If all days are closed: `IllegalArgumentException`. Loans that are centuries overdue must be fast too.', `class Fine {
    static long fine(java.time.LocalDate due, java.time.LocalDate back, long rate, long cap, java.util.Set<java.time.DayOfWeek> closed) {
        return rate * (back.toEpochDay() - due.toEpochDay());
    }
}`, `LocalDate thu = LocalDate.of(2026, 5, 14);
Set<DayOfWeek> sun = Set.of(DayOfWeek.SUNDAY);
checkEq(0L, Fine.fine(thu, thu, 5, 100, sun), "on the due date");
checkEq(0L, Fine.fine(thu, thu.minusDays(4), 5, 100, sun), "early");
checkEq(5L, Fine.fine(thu, thu.plusDays(1), 5, 100, sun), "one day");
checkEq(15L, Fine.fine(thu, thu.plusDays(4), 5, 100, sun), "the Sunday is free");
checkEq(20L, Fine.fine(thu, thu.plusDays(4), 5, 100, Set.of()), "no closed days");
LocalDate sunday = LocalDate.of(2026, 5, 17);
checkEq(0L, Fine.fine(sunday, sunday.plusDays(1), 5, 100, sun), "due on Sunday moves to Monday");
checkEq(5L, Fine.fine(sunday, sunday.plusDays(2), 5, 100, sun), "Tuesday is late");
checkEq(0L, Fine.fine(LocalDate.of(2026, 5, 16), LocalDate.of(2026, 5, 18), 5, 100, Set.of(DayOfWeek.SATURDAY, DayOfWeek.SUNDAY)), "over the weekend");
checkEq(100L, Fine.fine(thu, thu.plusDays(60), 5, 100, sun), "cap");
boolean bad = false;
try { Fine.fine(thu, thu.plusDays(1), 5, 100, EnumSet.allOf(DayOfWeek.class)); } catch (IllegalArgumentException e) { bad = true; }
check(bad, "always closed");
long t = System.nanoTime();
for (int i = 0; i < 200; i++) checkEq(100L, Fine.fine(thu, LocalDate.of(900_000, 1, 1), 5, 100, sun), "very late");
check(System.nanoTime() - t < 5_000_000_000L, "stops at the cap");`, `class Fine {
    static long fine(java.time.LocalDate due, java.time.LocalDate back, long rate, long cap, java.util.Set<java.time.DayOfWeek> closed) {
        if (closed.size() == 7) throw new IllegalArgumentException("always closed");
        while (closed.contains(due.getDayOfWeek())) due = due.plusDays(1);
        long sum = 0;
        for (var d = due.plusDays(1); !d.isAfter(back) && sum < cap; d = d.plusDays(1))
            if (!closed.contains(d.getDayOfWeek())) sum += rate;
        return Math.min(cap, sum);
    }
}`],
],
'lld-atm': [
  ['m', 'Why can debiting the account and paying out notes not be one transaction?', ['The bank forbids it', 'Paper cannot be rolled back by a database', 'It would be too slow', 'Java has no transactions'], 1, 'So the order of the steps and the recovery matter.'],
  ['m', 'What is the right order for a withdrawal?', ['Plan notes, hold the amount, dispense, commit', 'Debit, dispense', 'Dispense, then debit', 'Commit, hold, dispense'], 0, 'If nothing comes out, the hold is released; nobody loses money.'],
  ['m', 'Why plan the notes before asking the bank?', ['Notes are faster', 'The bank does not know the amount', 'It avoids the PIN', 'An amount that cannot be paid should not create a hold'], 3, 'It fails without any effect.'],
  ['m', 'Where are wrong PIN attempts counted?', ['On the keypad', 'In the machine', 'At the bank', 'On the receipt'], 2, 'Otherwise a thief would have three attempts at every machine.'],
  ['m', 'Why is a PIN kept in a `char[]` rather than a `String`?', ['It is shorter', 'The array can be overwritten after use', 'Strings cannot hold digits', 'char is encrypted'], 1, 'A String stays in memory until it is collected and may appear in a heap dump.'],
  ['m', 'When does the greedy choice of notes fail?', ['With limited or missing small notes', 'With large amounts', 'With an even number of notes', 'Never'], 0, '800 from one 500 and four 200s ends with a rest of 100.'],
  ['m', 'What is the weakness of the chain of responsibility for notes?', ['It needs too many classes', 'It is not object-oriented', 'It is recursive', 'No handler can take back its decision'], 3, 'It is the greedy algorithm in the form of objects.'],
  ['m', 'Why divide the amount by 100 before the dynamic programming?', ['For rounding', 'To avoid negative numbers', 'The table becomes 100 times smaller', 'Because of the currency'], 2, 'All notes are multiples of 100.'],
  ['m', 'What should `dispense` return?', ['Nothing', 'The amount that really came out', 'true or false', 'The time'], 1, 'A jam after three of four notes cannot be described by a boolean.'],
  ['m', 'What is the purpose of the journal?', ['After a restart it shows which step was the last', 'To print receipts', 'To count customers', 'To store the PIN'], 0, 'It is a write-ahead log: written before each step with an effect.'],
  ['m', 'The last entry is `HELD T3`. What does recovery do?', ['Commit T3', 'Pay out the money', 'Call a technician', 'Release T3'], 3, 'The payout has not begun.'],
  ['m', 'The last entry is `DISPENSING T3`. Why is this case special?', ['The bank is offline', 'The PIN is missing', 'Nobody knows whether notes came out; they must be counted', 'It cannot occur'], 2, 'The hardware was at work when the power failed.'],
  ['m', 'Why must `commit(id, …)` be idempotent?', ['For speed', 'After a lost answer or a restart it is repeated', 'Because ids are random', 'The bank demands two commits'], 1, 'The second call with the same id must not debit again.'],
  ['m', 'Why does the card come back before the money?', ['People leave when they have the money and forget the card', 'The slot is shared', 'The bank wants it', 'The card is needed for the receipt'], 0, 'A rule from practice that belongs in the state machine.'],
  ['m', 'Two cards of the same account withdraw at two machines at once. What protects the balance?', ['The journals', 'The state machine', 'The daily limit of the machine', 'The atomic hold at the bank'], 3, 'balance − held >= amount is checked and changed in one step.'],
  ['m', 'Why is `Atm.getInstance()` a poor idea?', ['It is slow', 'It needs a thread', 'Tests cannot create fresh machines with other cassettes and fakes', 'Singletons are forbidden'], 2, 'Create one object in main and pass the dependencies.'],
  ['m', 'When does the command pattern (`Transaction` objects) pay off?', ['Always', 'As soon as there are several kinds of transaction', 'Only for the PIN', 'Never in Java'], 1, 'The session then knows one interface instead of a method per kind.'],
  ['m', 'Notes are not taken and are pulled in again. Why is the account not credited automatically?', ['Someone may have taken part of the bundle; the notes are counted first', 'The bank is closed', 'The hold has expired', 'It would be a second transaction'], 0, 'Automatic credit was used for fraud.'],
  ['m', 'Which invariant describes the correct machine?', ['The cassettes are never empty', 'There is always a card', 'The balance never falls', 'Money given equals money debited, and no hold remains'], 3, 'It is tested with a crash after every step.'],
  ['m', 'What advantage does an enum-based state table have here over one class per state?', ['It is faster', 'It allows more states', 'Few states and events are visible in one place', 'It needs no checks'], 2, 'With much behaviour per state the pattern with classes pays off.'],
  ['o', `int[] notes = {500, 200, 100}, count = {1, 4, 0};
int rest = 800;
for (int i = 0; i < notes.length; i++) { int k = Math.min(count[i], rest / notes[i]); rest -= k * notes[i]; System.out.print(k + " "); }
System.out.println("rest " + rest);`, ['0 4 0 rest 0', '1 1 0 rest 100', '1 1 1 rest 0', '1 2 0 rest -100'], 1, 'Greedy takes the 500 and one 200, then it is stuck.'],
  ['o', `int[] coins = {1, 3, 4};
int[] best = new int[7];
for (int a = 1; a < best.length; a++) {
    best[a] = Integer.MAX_VALUE;
    for (int c : coins) if (c <= a) best[a] = Math.min(best[a], best[a - c] + 1);
}
System.out.println(Arrays.toString(best));`, ['[0, 1, 2, 1, 1, 2, 2]', '[0, 1, 2, 1, 1, 2, 3]', '[0, 1, 2, 3, 1, 2, 3]', '[1, 1, 2, 1, 1, 2, 2]'], 0, '6 = 3 + 3; greedy would need 4 + 1 + 1.'],
  ['o', `char[] pin = "4711".toCharArray();
boolean ok;
try { ok = Arrays.equals(pin, new char[] {'4', '7', '1', '1'}); }
finally { Arrays.fill(pin, '0'); }
System.out.println(ok + " " + new String(pin));`, ['true 4711', 'false 0000', 'false 4711', 'true 0000'], 3, 'The comparison takes place before finally overwrites the array.'],
  ['o', `Map<String, Long> holds = new HashMap<>(Map.of("T1", 800L));
long balance = 5000;
for (int i = 0; i < 2; i++) { Long h = holds.remove("T1"); if (h != null) balance -= 600; }
System.out.println(balance + " " + holds.size());`, ['3800 0', '4200 0', '4400 0', '4400 1'], 2, 'The second commit finds no hold and changes nothing.'],
  ['o', `List<String> journal = List.of("HELD T1", "DISPENSING T1", "DISPENSED T1 800", "COMMITTED T1", "HELD T2", "DISPENSING T2", "HELD T3");
Map<String, String> last = new TreeMap<>();
for (String line : journal) { String[] p = line.split(" "); last.put(p[1], p[0]); }
last.values().remove("COMMITTED");
System.out.println(last);`, ['{T1=COMMITTED, T2=DISPENSING, T3=HELD}', '{T2=DISPENSING, T3=HELD}', '{T2=HELD, T3=HELD}', '{T3=HELD}'], 1, 'Later lines overwrite earlier ones; T1 is finished.'],
  ['o', `public class Main {
    enum State {
        IDLE { State card() { return PIN; } }, PIN { State pin(boolean ok) { return ok ? MENU : PIN; } }, MENU;
        State card() { throw new IllegalStateException("card in " + this); }
        State pin(boolean ok) { throw new IllegalStateException("pin in " + this); }
    }
    public static void main(String[] args) {
        State s = State.IDLE.card().pin(false).pin(true);
        System.out.print(s + " ");
        try { s.card(); } catch (IllegalStateException e) { System.out.println(e.getMessage()); }
    }
}`, ['MENU card in MENU', 'PIN card in PIN', 'MENU null', 'IDLE card in IDLE'], 0, 'Only IDLE overrides card(); all others inherit the refusal.'],
  ['o', `long balance = 1000, held = 0;
StringBuilder sb = new StringBuilder();
for (long a : new long[] {600, 600, 400}) {
    if (balance - held >= a) { held += a; sb.append("hold "); } else sb.append("no ");
}
balance -= 600; held -= 600;
System.out.println(sb + "" + balance + " " + held);`, ['hold hold hold 400 1000', 'hold no no 400 0', 'hold no hold 400 0', 'hold no hold 400 400'], 3, 'The second 600 is refused; after one commit 400 are still held.'],
  ['o', `int wrong = 0;
String state = "PIN";
for (String p : new String[] {"1", "2", "4711", "3", "4", "5", "4711"}) {
    if (state.equals("BLOCKED")) break;
    if (p.equals("4711")) { wrong = 0; System.out.print("ok "); }
    else if (++wrong == 3) { state = "BLOCKED"; System.out.print("blocked "); }
}
System.out.println(wrong);`, ['ok ok 0', 'blocked 3', 'ok blocked 3', 'ok blocked ok 0'], 2, 'The right PIN resets the counter; then three wrong ones in a row block the card.'],
  ['o', `int amount = 850;
int[] options = IntStream.iterate(100, a -> a <= 2000, a -> a + 100).filter(a -> Math.abs(a - amount) <= 100).toArray();
System.out.println(amount % 100 == 0 ? "ok" : "try " + Arrays.toString(options));`, ['ok', 'try [800, 900]', 'try [750, 950]', 'try [800, 900, 1000]'], 1, '850 is not a multiple of 100; the nearest amounts are offered.'],
  ['o', `SortedMap<Integer, Integer> plan = new TreeMap<>(Comparator.reverseOrder());
plan.put(100, 1); plan.put(2000, 1); plan.put(500, 2);
System.out.println(plan + " " + plan.entrySet().stream().mapToInt(e -> e.getKey() * e.getValue()).sum());`, ['{2000=1, 500=2, 100=1} 3100', '{100=1, 500=2, 2000=1} 3100', '{100=1, 2000=1, 500=2} 3100', '{2000=1, 500=2, 100=1} 2600'], 0, 'The reversed order puts large notes first.'],
  ['o', `int planned = 4, sensor = 3, note = 200;
long hold = planned * note, given = Math.min(planned, sensor) * note;
System.out.println("debit " + given + ", release " + (hold - given) + ", " + (given < hold ? "OUT_OF_SERVICE" : "IDLE"));`, ['debit 800, release 0, IDLE', 'debit 0, release 800, OUT_OF_SERVICE', 'debit 600, release 800, OUT_OF_SERVICE', 'debit 600, release 200, OUT_OF_SERVICE'], 3, 'Only what came out is debited, and the machine stops.'],
  ['o', `public class Main {
    record Card(String number, String pin) {
        @Override public String toString() { return "Card[**** " + number.substring(number.length() - 4) + "]"; }
    }
    public static void main(String[] args) {
        System.out.println(new Card("1234567812345678", "4711"));
    }
}`, ['Card[number=1234567812345678, pin=4711]', 'Card[**** 1234]', 'Card[**** 5678]', 'Card[**** 4711]'], 2, 'Without the override the record would print number and PIN into any log.'],
  ['t', 'Which classes and interfaces do you need for an ATM?', 'The Atm holds the session: a state (IDLE, PIN_ENTRY, MENU, OUT_OF_SERVICE), the current card, and methods for the events insert, pin, withdraw and cancel. A NotePlanner calculates which notes are used for an amount with the current cassettes. Outside are three interfaces: Bank with verify, hold, commit and release; Dispenser, which reports the amount that came out; Journal, which stores each step durably.\nWith fakes for these interfaces all cases can be tested, including a jam and a power cut. If more kinds of transaction are added, each becomes an object with its own execution. The logic knows neither the network protocol nor the hardware driver.'],
  ['t', 'In which order do you debit the account and pay out the money, and why?', 'Neither simply first. If the account is debited first and the notes jam, the customer has lost money; if the notes come first and the connection breaks, the bank has. So I plan the notes, ask the bank to hold the amount, pay out, and then commit the hold with the amount that really came out. If nothing comes out, the hold is released.\nEach step is preceded by an entry in the journal. If the commit does not arrive, it is repeated with the same id until the bank confirms, and a repetition does no harm. The remaining unclear moment is a power cut during the payout, which is solved by counting the notes.'],
  ['t', 'Why can the greedy algorithm for banknotes be wrong? What do you use instead?', 'Greedy always takes the largest possible note and never goes back. With one 500, four 200s and no 100, it takes 500 and 200 for an amount of 800 and is stuck with a rest of 100, although four 200s would do. With unlimited notes of 100, 200, 500 and 2000 it is optimal, but cassettes are limited.\nI use dynamic programming over the amount in units of 100: for each denomination and each amount the smallest number of notes, trying 0 to the available count. The numbers are remembered to reconstruct the plan. With four denominations backtracking is sufficient as well. The chain of responsibility that is often shown is greedy in object form and has the same error.'],
  ['t', 'What happens if the power fails during a withdrawal?', 'Everything in memory is lost, but the journal and the bank remain. Before each step with an effect the machine has written an entry: HELD, DISPENSING, DISPENSED with the amount, COMMITTED. After the restart it looks at the last entry of every unfinished transaction.\nHELD: the payout has not begun, so release the hold. DISPENSED: the money is out, so repeat the commit; the id makes a second commit harmless. DISPENSING: nobody knows whether the hardware finished, so the case is marked, the notes are counted and a person decides. The design cannot remove this window, but it makes it small and visible. The same idea is used by databases as a write-ahead log.'],
  ['t', 'State pattern or enum with checks: what do you choose for the ATM?', 'For four states and four or five events I choose an enum and a check at the beginning of each method, or an enum whose constants override the allowed events, while the default implementation refuses. Everything can be read on one page, and a test can walk through all combinations of state and event.\nThe classic state pattern with one class per state pays off when each state has a lot of its own behaviour and data, or when states are added by other teams. The price is that the transitions are spread over many files. In both cases it is decisive that every combination which is not listed is refused, instead of testing for null in many places.'],
  ['t', 'How do you treat the PIN securely in the design?', 'The machine does not know the right PIN and does not decide. The keypad encrypts the input in hardware, the bank verifies it and counts the wrong attempts, because a counter in the machine would give a thief three attempts at each one. After three failures the bank blocks the card.\nIn the program the PIN is a char array that is overwritten in a finally block; a String would remain in memory until garbage collection. It never appears in logs, journal or toString, which is a real risk with records, as they print all fields. If hashes are compared, MessageDigest.isEqual is used, because its time does not depend on the position of the first difference.'],
  ['t', 'How do you handle a jam after three of four notes?', 'The dispenser has sensors and reports how much came out, not just success or failure. The amount given goes into the journal and into the commit: the bank debits 600 and releases the remaining 200 of the hold. The customer sees a message and gets a receipt with the right amount.\nThe machine changes to OUT_OF_SERVICE and informs the service, because the next customer would meet the same jam. The contents of the cassettes are no longer certain and must be counted. In the test a fake dispenser simulates the jam after any number of notes, and I check that the debited amount equals the amount given and that no hold remains.'],
  ['t', 'How do you test the ATM thoroughly without hardware?', 'The planner is compared with a brute-force search for random cassettes and amounts: the sum is right, no cassette becomes negative, and the number of notes is minimal. For the session I test every event in every state against a small table. A fake bank refuses PINs and amounts, a fake dispenser jams after k notes.\nThe most valuable test simulates a power cut: the run is stopped by an exception after each step in turn, then a new machine is started with the same journal and bank. Afterwards the amount given must equal the amount debited and nothing may be held, except in the one case that is reported for counting by hand.'],
  ['t', 'The bank cannot be reached. What may the machine do?', 'The safe answer is to refuse withdrawals and return the card, since neither PIN nor balance can be checked. Some banks allow a small amount offline: the chip of the card verifies the PIN and keeps an offline limit, and the transaction is stored in the journal and sent later. The bank accepts a small risk for better service; this is a business decision that I would ask for.\nThe case “hold confirmed, then the connection breaks” is different: the money may be paid out, and the commit is repeated until it arrives. A timeout of the hold itself is unclear, so the machine sends a release with its id and pays nothing.'],
  ['t', 'How would you extend the design with deposits and transfers?', 'Each kind of transaction becomes an object with a common interface, so the session in the state MENU only starts a Transaction and does not know the details. Balance and transfer only talk to the bank. A deposit mirrors the withdrawal: a note acceptor counts and checks the notes and holds them in an escrow compartment; the customer confirms the amount; then the notes are moved to the cassettes and the bank credits the account.\nThe same questions return: what if the power fails between moving and crediting? So the journal gets the entries COUNTED, STORED and CREDITED, and the credit is repeated with its id. Notes from deposits that pass the check can refill the cassettes, which the planner takes into account.'],
  ['c', 'Fewest notes with limited cassettes', 'Write `class Notes` with `static int[] plan(int amount, int[] notes, int[] count)`: how many of each note are used so that the sum is exact and the **number of notes is minimal**; `null` if impossible. Amount 0 gives all zeros. If several plans have the same number, any is fine. `amount` ≤ 5 000, notes ≥ 1.', `class Notes {
    static int[] plan(int amount, int[] notes, int[] count) {
        int[] used = new int[notes.length];
        for (int i = 0; i < notes.length; i++) {
            used[i] = Math.min(count[i], amount / notes[i]);
            amount -= used[i] * notes[i];
        }
        return amount == 0 ? used : null;
    }
}`, `checkEq("[0, 4, 0]", Arrays.toString(Notes.plan(800, new int[] {500, 200, 100}, new int[] {1, 4, 0})), "greedy is stuck here");
checkEq(null, Notes.plan(300, new int[] {500, 200, 100}, new int[] {1, 4, 0}), "impossible");
checkEq("[0, 0]", Arrays.toString(Notes.plan(0, new int[] {5, 2}, new int[] {1, 1})), "nothing");
checkEq("[0, 2, 0]", Arrays.toString(Notes.plan(6, new int[] {4, 3, 1}, new int[] {9, 9, 9})), "3 + 3");
Random r = new Random(6);
for (int round = 0; round < 400; round++) {
    int[] notes = {1 + r.nextInt(4), 5 + r.nextInt(4), 9 + r.nextInt(6)}, count = {r.nextInt(5), r.nextInt(5), r.nextInt(5)};
    int amount = r.nextInt(60), best = -1;
    for (int a = 0; a <= count[0]; a++) for (int b = 0; b <= count[1]; b++) for (int c = 0; c <= count[2]; c++)
        if (a * notes[0] + b * notes[1] + c * notes[2] == amount && (best < 0 || a + b + c < best)) best = a + b + c;
    int[] p = Notes.plan(amount, notes, count);
    if (best < 0) { if (p != null) check(false, "should be impossible"); continue; }
    if (p == null) { check(false, "a plan exists"); continue; }
    int sum = 0, n = 0;
    for (int i = 0; i < 3; i++) { sum += p[i] * notes[i]; n += p[i]; if (p[i] < 0 || p[i] > count[i]) check(false, "more than in the cassette"); }
    if (sum != amount || n != best) check(false, "wrong sum or not minimal");
}
check(true, "random cassettes");`, `class Notes {
    static int[] plan(int amount, int[] notes, int[] count) {
        int none = Integer.MAX_VALUE / 2;
        int[] best = new int[amount + 1];
        java.util.Arrays.fill(best, none);
        best[0] = 0;
        int[][] used = new int[notes.length][amount + 1];
        for (int i = 0; i < notes.length; i++) {
            int[] next = best.clone();
            for (int a = notes[i]; a <= amount; a++)
                for (int k = 1; k <= count[i] && k * notes[i] <= a; k++)
                    if (best[a - k * notes[i]] + k < next[a]) { next[a] = best[a - k * notes[i]] + k; used[i][a] = k; }
            best = next;
        }
        if (best[amount] >= none) return null;
        int[] plan = new int[notes.length];
        for (int i = notes.length - 1, a = amount; i >= 0; i--) {
            plan[i] = used[i][a];
            a -= plan[i] * notes[i];
        }
        return plan;
    }
}`],
  ['c', 'Session as a state machine', 'Write `class Session` with constructor `Session(String pin)`, `String state()` (`IDLE`, `PIN`, `MENU`, `BLOCKED`), `boolean card()` (IDLE → PIN), `boolean pin(String input)`: right → MENU, wrong → stays in PIN, third wrong one **in a row** (also across several cards inserted) → BLOCKED; `boolean withdraw()` (MENU → IDLE), `boolean cancel()` (PIN or MENU → IDLE). The methods return whether the event was allowed; for `pin` whether the PIN was right. In BLOCKED nothing is allowed.', `class Session {
    private final String pin;
    private String state = "IDLE";
    private int wrong;
    Session(String pin) { this.pin = pin; }
    String state() { return state; }
    boolean card() { state = "PIN"; wrong = 0; return true; }
    boolean pin(String input) { if (input.equals(pin)) { state = "MENU"; return true; } if (++wrong == 3) state = "BLOCKED"; return false; }
    boolean withdraw() { state = "IDLE"; return true; }
    boolean cancel() { state = "IDLE"; return true; }
}`, `Session s = new Session("4711");
check(!s.withdraw(), "without a card");
check(!s.pin("4711"), "PIN without a card");
check(!s.cancel(), "nothing to cancel");
checkEq("IDLE", s.state(), "still idle");
check(s.card(), "card");
check(!s.card(), "a second card");
check(!s.withdraw(), "without a PIN");
check(!s.pin("1"), "wrong 1");
check(s.pin("4711"), "right");
checkEq("MENU", s.state(), "menu");
check(!s.pin("4711"), "no PIN in the menu");
checkEq("MENU", s.state(), "unchanged");
check(s.withdraw(), "money");
checkEq("IDLE", s.state(), "card is out");
s.card(); s.pin("1"); s.pin("2");
check(s.cancel(), "the thief cancels");
s.card();
check(!s.pin("3"), "third wrong one");
checkEq("BLOCKED", s.state(), "the counter survives the cancel");
check(!s.card() && !s.pin("4711") && !s.withdraw() && !s.cancel(), "nothing is possible");
checkEq("BLOCKED", s.state(), "for good");
Session t = new Session("1");
t.card(); t.pin("x"); t.pin("x"); t.pin("1"); t.cancel(); t.card(); t.pin("x"); t.pin("x");
checkEq("PIN", t.state(), "the right PIN has reset the counter");`, `class Session {
    private final String pin;
    private String state = "IDLE";
    private int wrong;
    Session(String pin) { this.pin = pin; }
    String state() { return state; }
    private boolean go(String to, String... from) {
        if (!java.util.List.of(from).contains(state)) return false;
        state = to;
        return true;
    }
    boolean card() { return go("PIN", "IDLE"); }
    boolean pin(String input) {
        if (!state.equals("PIN")) return false;
        if (input.equals(pin)) { wrong = 0; state = "MENU"; return true; }
        if (++wrong == 3) state = "BLOCKED";
        return false;
    }
    boolean withdraw() { return go("IDLE", "MENU"); }
    boolean cancel() { return go("IDLE", "PIN", "MENU"); }
}`],
  ['c', 'Recovery from the journal', 'Write `class Recovery` with `static java.util.List<String> actions(java.util.List<String> journal)`. Lines: `HELD id amount`, `DISPENSING id`, `DISPENSED id given`, `COMMITTED id`, `RELEASED id`. For each transaction whose **last** line is not final (COMMITTED/RELEASED) return an action, in the order of the first appearance: `release id`, `count id`, `commit id given`; if `given` is 0: `release id`. An incomplete last line of the file (the power failed while writing: fewer words than expected) is ignored.', `class Recovery {
    static java.util.List<String> actions(java.util.List<String> journal) {
        java.util.List<String> out = new java.util.ArrayList<>();
        for (String line : journal) if (line.startsWith("HELD")) out.add("release " + line.split(" ")[1]);
        return out;
    }
}`, `checkEq(List.of(), Recovery.actions(List.of()), "empty");
checkEq(List.of(), Recovery.actions(List.of("HELD T1 800", "DISPENSING T1", "DISPENSED T1 800", "COMMITTED T1", "HELD T2 5", "RELEASED T2")), "all finished");
checkEq(List.of("release T1"), Recovery.actions(List.of("HELD T1 800")), "held only");
checkEq(List.of("count T1"), Recovery.actions(List.of("HELD T1 800", "DISPENSING T1")), "unclear");
checkEq(List.of("commit T1 600"), Recovery.actions(List.of("HELD T1 800", "DISPENSING T1", "DISPENSED T1 600")), "given but not debited");
checkEq(List.of("release T1"), Recovery.actions(List.of("HELD T1 800", "DISPENSING T1", "DISPENSED T1 0")), "nothing came out");
checkEq(List.of("commit T2 100", "release T3"), Recovery.actions(List.of("HELD T1 1", "HELD T2 100", "RELEASED T1", "DISPENSING T2", "HELD T3 7", "DISPENSED T2 100")), "several, in order");
checkEq(List.of("count T1"), Recovery.actions(List.of("HELD T1 800", "DISPENSING T1", "DISPENSED T1")), "half a line does not count");
checkEq(List.of("release T1"), Recovery.actions(List.of("HELD T1 800", "DISPENSING")), "half a line without an id");`, `class Recovery {
    private static final java.util.Map<String, Integer> WORDS = java.util.Map.of("HELD", 3, "DISPENSING", 2, "DISPENSED", 3, "COMMITTED", 2, "RELEASED", 2);
    static java.util.List<String> actions(java.util.List<String> journal) {
        java.util.Map<String, String[]> last = new java.util.LinkedHashMap<>();
        for (String line : journal) {
            String[] p = line.split(" ");
            if (p.length == WORDS.getOrDefault(p[0], -1)) last.put(p[1], p);
        }
        java.util.List<String> out = new java.util.ArrayList<>();
        last.forEach((id, p) -> {
            switch (p[0]) {
                case "HELD" -> out.add("release " + id);
                case "DISPENSING" -> out.add("count " + id);
                case "DISPENSED" -> out.add(p[2].equals("0") ? "release " + id : "commit " + id + " " + p[2]);
                default -> { }
            }
        });
        return out;
    }
}`],
],
'lld-vending-machine': [
  ['m', 'What should you write down before any code?', ['The database schema', 'The table of states and events', 'The class diagram of all products', 'The thread pool'], 1, 'The code is then a transcript of this table.'],
  ['m', 'Which of these is a state of the machine?', ['Slot A3 is empty', 'The price of water', 'The motor is running', 'The coin 200'], 2, 'It changes the reaction to every event.'],
  ['m', 'Which events are typically forgotten?', ['`dropped` and `stuck` from the hardware', '`coin`', '`select`', '`cancel`'], 0, 'The motor takes time, and the result arrives later.'],
  ['m', 'A coin is inserted while the motor is running. What should happen?', ['It disappears', 'The sale is cancelled', 'An exception ends the program', 'It falls through into the return tray'], 3, 'The money of the customer must never vanish.'],
  ['m', 'When is the number of products in a slot reduced?', ['At select', 'When the sensor reports that the product has dropped', 'When the coin is inserted', 'At night'], 1, 'If it gets stuck, the count is still right.'],
  ['m', 'Why does the machine need no reservation of stock?', ['It has infinite stock', 'Slots are immutable', 'While it is vending it accepts no other selection', 'Products are cheap'], 2, 'The state itself protects the product.'],
  ['m', 'Change of 60 is needed; tubes: 50 × 1, 20 × 3, 10 × 0. What is right?', ['20 + 20 + 20', '50 + 10', 'Impossible', '50 + 20'], 0, 'Greedy would take the 50 and be stuck.'],
  ['m', 'Which coins may be used for the change?', ['Only those from the morning', 'Only the inserted ones', 'None', 'The store plus the coins just inserted'], 3, 'The inserted coins are already in the machine.'],
  ['m', 'Why check for change before starting the motor?', ['The motor is slow', 'Afterwards the product is out and the sale cannot be refused any more', 'To save electricity', 'Because of the sensor'], 1, 'The customer can still pay exactly or cancel.'],
  ['m', 'Where is the planned change best kept?', ['In a static field', 'It is calculated again later', 'In the state Vending', 'On the display'], 2, 'At dropped() it is only executed.'],
  ['m', 'What is an advantage of sealed states with records over the classic state pattern?', ['Data exists only in the states where it makes sense', 'They are faster', 'They need no switch', 'They can be extended by others'], 0, 'Credit and planned change cannot exist in Idle.'],
  ['m', 'What is an advantage of a pure function `next(state, event)`?', ['It needs no states', 'It runs in parallel', 'It avoids records', 'It can be tested without hardware and replayed'], 3, 'The shell executes the returned actions.'],
  ['m', 'What does the customer get back if the product is stuck?', ['Only the change', 'The whole credit', 'Nothing', 'A second product'], 1, 'There was no sale; the slot is blocked.'],
  ['m', 'Why does the timeout carry the number of the sale?', ['To count sales', 'To sort the queue', 'A late timeout must not affect the next customer', 'For the receipt'], 2, 'If the number does not fit, the event is ignored.'],
  ['m', 'What is the advantage of one queue and one thread for all events?', ['No locks, and a fixed order that can be logged', 'Higher speed on many cores', 'No states are needed', 'Events cannot be late'], 0, 'This is an event loop, as in Netty or Redis.'],
  ['m', 'What must be avoided inside an event loop?', ['Switch', 'Records', 'Lists', 'Blocking calls such as waiting for the motor'], 3, 'Otherwise all other events have to wait.'],
  ['m', 'Which equation must always hold?', ['credit = price', 'coins in the box = start + sales + credit', 'sales = number of products', 'box = 0 in the evening'], 1, 'Random events against this equation find forgotten cases.'],
  ['m', 'Why do service functions belong in an interface of their own?', ['For speed', 'Because Java requires it', 'Customer code then cannot call `setPrice`', 'To save memory'], 2, 'Only the holder of the key gets the ServicePanel.'],
  ['m', 'How does a card payment map onto the sale?', ['Authorise at select, capture at dropped, cancel at stuck', 'Capture at once', 'Pay the next day', 'As a coin of value 0'], 0, 'It is hold and commit again.'],
  ['m', 'Where does the price belong?', ['In the product class', 'In the customer', 'In the state', 'In the slot'], 3, 'The same product may cost different amounts in different places.'],
  ['o', `public class Main {
    sealed interface S permits Idle, Credit {}
    record Idle() implements S {}
    record Credit(int cents) implements S {}
    static S coin(S s, int c) { return switch (s) { case Idle i -> new Credit(c); case Credit(int old) -> new Credit(old + c); }; }
    public static void main(String[] args) { System.out.println(coin(coin(new Idle(), 100), 50)); }
}`, ['Credit[cents=100]', 'Credit[cents=150]', 'Idle[]', 'Credit[cents=50]'], 1, 'The record pattern takes out the old credit.'],
  ['o', `int[] coins = {50, 20, 10}, count = {1, 3, 0};
int greedyRest = 60;
for (int i = 0; i < 3; i++) greedyRest -= Math.min(count[i], greedyRest / coins[i]) * coins[i];
boolean possible = false;
for (int a = 0; a <= count[0]; a++) for (int b = 0; b <= count[1]; b++) for (int c = 0; c <= count[2]; c++)
    if (a * 50 + b * 20 + c * 10 == 60) possible = true;
System.out.println(greedyRest + " " + possible);`, ['10 true', '0 true', '10 false', '60 false'], 0, 'Greedy is stuck with 10 left, although 3 × 20 works.'],
  ['o', `int start = 500, sales = 0, credit = 0, box = 500;
credit += 200; box += 200;              // coin
int price = 130;
box -= credit - price; sales += price; credit = 0;      // dropped, change 70
System.out.println(box + " " + (box == start + sales + credit));`, ['700 false', '570 true', '630 false', '630 true'], 3, '500 + 200 − 70 = 630 = 500 + 130.'],
  ['o', `int current = 18;
StringBuilder sb = new StringBuilder();
for (String e : List.of("timeout:17", "dropped:18", "timeout:18")) {
    int sale = Integer.parseInt(e.split(":")[1]);
    if (sale != current) { sb.append("ignored "); continue; }
    sb.append(e.split(":")[0]).append(' ');
    current = 0;
}
System.out.println(sb.toString().trim());`, ['timeout dropped timeout', 'timeout ignored ignored', 'ignored dropped ignored', 'ignored dropped timeout'], 2, 'The old timeout does not fit, and the last one comes after the end of the sale.'],
  ['o', `public class Main {
    interface State { default State coin(int c) { System.out.print("coin refused "); return this; } default State dropped() { System.out.print("dropped refused "); return this; } }
    static class Idle implements State { public State coin(int c) { return new Vending(); } }
    static class Vending implements State { public State dropped() { return new Idle(); } }
    public static void main(String[] args) {
        State s = new Idle();
        s = s.dropped().coin(100).coin(50).dropped();
        System.out.println(s.getClass().getSimpleName());
    }
}`, ['dropped refused Idle', 'dropped refused coin refused Idle', 'coin refused dropped refused Vending', 'coin refused Vending'], 1, 'The default methods refuse and stay in the state.'],
  ['o', `Map<String, Integer> count = new TreeMap<>(Map.of("A1", 1));
String state = "CREDIT", vending = null;
for (String e : List.of("select", "stuck", "select", "dropped", "select")) {
    if (e.equals("select")) { if (count.get("A1") > 0) { vending = "A1"; System.out.print("motor "); } else System.out.print("empty "); }
    else { if (e.equals("dropped")) count.merge(vending, -1, Integer::sum); vending = null; }
}
System.out.println(count);`, ['motor empty empty {A1=0}', 'motor motor motor {A1=0}', 'motor motor empty {A1=-1}', 'motor motor empty {A1=0}'], 3, 'The count falls only when the product has really dropped.'],
  ['o', `Deque<Integer> tray = new ArrayDeque<>();
int credit = 0;
for (int c : new int[] {100, 20, 50}) { credit += c; tray.add(c); }
int back = 0;
StringBuilder sb = new StringBuilder();
while (!tray.isEmpty()) { int c = tray.poll(); back += c; sb.append(c).append(' '); }
System.out.println(sb + "" + (back == credit));`, ['100 20 50 true', '50 20 100 true', '100 50 20 true', '170 true'], 0, 'With an intermediate tray the customer gets back the same coins.'],
  ['o', `java.util.concurrent.BlockingQueue<String> q = new java.util.concurrent.LinkedBlockingQueue<>(List.of("coin", "select", "cancel"));
String state = "IDLE";
while (!q.isEmpty()) {
    String e = q.take();
    state = switch (state + "/" + e) { case "IDLE/coin" -> "CREDIT"; case "CREDIT/select" -> "VENDING"; case "CREDIT/cancel" -> "IDLE"; default -> state; };
}
System.out.println(state);`, ['IDLE', 'CREDIT', 'VENDING', 'cancel'], 2, 'cancel during vending is not in the table and is ignored.'],
  ['o', `int price = 130;
for (int credit : new int[] {100, 130, 200})
    System.out.print((credit < price ? (price - credit) + " missing" : "change " + (credit - price)) + "; ");`, ['30 missing; change 0; change 70; ', '30 missing; 0 missing; change 70; ', '-30 missing; change 0; change 70; ', '100 missing; change 0; change 200; '], 0, 'Exact payment is a sale with change 0.'],
  ['o', `public class Main {
    interface Payment { String complete(); String undo(); }
    record Coins(int credit, int price) implements Payment {
        public String complete() { return "change " + (credit - price); }
        public String undo() { return "back " + credit; }
    }
    record Card(String auth) implements Payment {
        public String complete() { return "capture " + auth; }
        public String undo() { return "void " + auth; }
    }
    public static void main(String[] args) {
        System.out.println(new Coins(200, 130).undo() + ", " + new Card("x7").complete() + ", " + new Coins(200, 130).complete());
    }
}`, ['back 70, capture x7, change 70', 'back 200, void x7, change 70', 'change 70, capture x7, back 200', 'back 200, capture x7, change 70'], 3, 'undo returns the whole credit, complete only the rest.'],
  ['o', `Set<Integer> payable = new TreeSet<>(Set.of(0));
for (int coin : new int[] {50, 20, 20}) {
    Set<Integer> next = new TreeSet<>(payable);
    for (int p : payable) next.add(p + coin);
    payable = next;
}
System.out.println(payable);`, ['[0, 20, 40, 50, 60, 90]', '[0, 20, 40, 50, 70, 90]', '[0, 20, 50, 70, 90]', '[20, 40, 50, 70, 90]'], 1, 'All sums that can be built from one 50 and two 20s.'],
  ['o', `int start = 100, box = 100, sales = 0, credit = 0;
box += 50;                       // coin during vending, wrongly kept
int off = box - (start + sales + credit);
System.out.println(off == 0 ? "ok" : "off by " + off);`, ['ok', 'off by -50', 'off by 50', 'off by 150'], 2, 'The equation shows immediately that a coin was swallowed without credit.'],
  ['t', 'Which states and events does your vending machine have? Why no state “sold out”?', 'States: idle, credit, vending and service. Events from the customer: coin, select, cancel; from the hardware: dropped and stuck; from the operator: open and close. I draw a table with an answer for every combination, including “ignore” and “coin falls through”.\nSold out concerns a single slot; the others can still be sold. A state of the machine should change the reaction to all events. If sold out were a state, one empty slot would lead to a strange combination of states. It is a condition in the check of select. A useful test for superfluous states: two states that react equally to every event are one and the same.'],
  ['t', 'Compare the enum with switch, the state pattern and sealed types for this machine.', 'An enum with a switch in each method is the shortest and keeps everything in one file; with many states the methods grow. In the state pattern each state is a class that implements the events it permits, and a default refuses all others. New states are easy to add, but the transitions are scattered, and shared data such as the credit must live in the machine, visible even where it makes no sense.\nWith sealed types, each state is a record with its own data, and a function maps state and event to the next state. The compiler checks completeness, impossible combinations cannot be expressed, and the function can be tested without hardware. For this size I prefer the last one.'],
  ['t', 'How do you calculate the change, and when?', 'Before the motor starts. The amount is credit minus price; the coins available are those in the store plus the ones just inserted. As the numbers are limited, greedy may fail: for 60 with one 50, three 20s and no 10 it takes the 50 and is stuck. I use bounded dynamic programming or a search that can go back and take one coin fewer.\nIf there is no solution, the sale is refused with “please pay exactly”, while the product is still behind the glass. If there is one, the plan is stored in the state Vending and executed when the sensor reports the product. For a refund a solution always exists, because the inserted coins are in the machine.'],
  ['t', 'What happens in the software when the product gets stuck?', 'The motor is only started; the result comes as an event. If the light barrier reports the product, the sale is completed. If a time limit passes, the machine may turn once more and then handles the event stuck: the whole credit is returned, the slot is blocked, the operator is informed. The count is not reduced and no sale is recorded.\nThe timeout carries the number of the sale. Otherwise a late timeout of the previous sale could refund the next customer. If the sensor and the timer fire at the same moment, all events go through one queue, and the first one processed ends the sale; the second no longer fits the state and is ignored.'],
  ['t', 'Why an event loop instead of locks?', 'Customer, sensor and timer produce events in parallel. With a lock around each method it can be correct, but one must think about the order and about calls that wait while holding the lock. In an event loop all sources put events into a queue, and a single thread processes them one after the other. There is no shared mutable state between threads and no deadlock.\nIn addition the sequence of events can be recorded and replayed, which makes every bug reproducible. The condition is that no processing blocks: the motor is started and returns at once, waiting is done by a timer that sends an event. Netty, Redis and graphical user interfaces work in this way.'],
  ['t', 'Which invariant do you use to test the machine, and how?', 'The coins in the box equal the start amount plus the sales plus the current credit. A coin raises box and credit equally, a cancellation lowers both, a sale moves the price from credit to sales and returns the rest. If somebody forgets a case, for example a coin during vending that is kept without credit, the equation is violated immediately.\nThe test sends thousands of random events, including nonsense such as dropped without a sale and outdated numbers, and checks the equation after every one. In addition I check that no tube becomes negative. The random generator has a fixed seed, so that a failure can be repeated, and then I reduce the list of events to the shortest that still fails.'],
  ['t', 'How do you add card payment without rewriting the machine?', 'I separate what every kind of payment can do: complete and undo. For coins complete gives the planned change, undo the whole credit. For a card the amount is authorised when the product is selected, captured when it has dropped, and the authorisation is cancelled when it is stuck. The state Vending holds a Payment and does not know which kind.\nAs the terminal takes some seconds to answer, there is one new state, Authorising, with the events approved, declined and timeout. The rest of the table does not change. If the answer of the terminal is lost, the result is unknown and has to be asked for with the transaction id, just as with the online payment.'],
  ['t', 'What must survive a power cut, and what do you do after the restart?', 'Counts, prices, contents of the coin tubes, sales and the current credit must be in non-volatile memory, written in a way that a half-written record is recognised. The state in memory is gone. If the machine was idle, nothing has to be done. If there was credit, it is still there, and the customer may continue or cancel.\nIf the motor was running, nobody knows whether the product has dropped. For small amounts one decides in favour of the customer: refund the credit, block the slot, inform the operator, who compares the count. A cash machine would not do that, but there the amounts are different. With a card, the open authorisation is cancelled.'],
  ['t', 'How do you separate the operator’s functions from those of the customer?', 'With two interfaces. The customer’s interface has coin, select and cancel. The method open with a key returns a ServicePanel with refill, price, collect and release of blocked slots; close makes it invalid. Code that only has the customer’s view cannot change a price, and the compiler guarantees it.\nThe machine enters the state service only from idle, or returns the credit first. While the door is open, customer events are ignored and coins fall through. Everything the operator does is recorded with time and key, since takings are concerned: collected money lowers the box, and the equation of the money gets a term for withdrawals. This is the interface segregation principle in practice.'],
  ['t', 'The interviewer wants to sell two products with one payment. What changes?', 'After dropped the state does not return to idle with the change, but to credit with the remaining amount, if this is more than zero. The change is then paid out at cancel, or automatically after some seconds without an action, for which a timer sends an event. So the plan for the change belongs to the moment of the payout.\nThe question of whether change is possible gets harder: before each sale I must check that the remaining credit can be returned completely. With the coins inserted and those in the store this is the same calculation as before. In the table only one cell changes, vending and dropped, and one event is added. This shows the value of the table.'],
  ['c', 'Change that can go back', 'Write `class Change` with constructor `Change(java.util.Map<Integer, Integer> tubes)` (coin → count; the map is copied), `java.util.Map<Integer, Integer> give(int amount)`: takes suitable coins out and returns them (coins with count 0 are missing in the result), or returns `null` and changes nothing; `void insert(int coin)`; `int total()`. A solution must be found whenever one exists.', `class Change {
    private final java.util.TreeMap<Integer, Integer> tubes;
    Change(java.util.Map<Integer, Integer> tubes) { this.tubes = new java.util.TreeMap<>(tubes); }
    java.util.Map<Integer, Integer> give(int amount) {
        var out = new java.util.TreeMap<Integer, Integer>();
        for (int c : tubes.descendingKeySet()) {
            int n = Math.min(tubes.get(c), amount / c);
            if (n > 0) { out.put(c, n); amount -= n * c; }
        }
        if (amount > 0) return null;
        out.forEach((c, n) -> tubes.merge(c, -n, Integer::sum));
        return out;
    }
    void insert(int coin) { tubes.merge(coin, 1, Integer::sum); }
    int total() { return tubes.entrySet().stream().mapToInt(e -> e.getKey() * e.getValue()).sum(); }
}`, `Change c = new Change(Map.of(100, 2, 50, 1, 20, 3, 10, 0));
checkEq(Map.of(20, 3), c.give(60), "greedy would take the 50");
checkEq(250, c.total(), "coins are gone");
checkEq(null, c.give(60), "no longer possible");
checkEq(250, c.total(), "nothing changed");
checkEq(Map.of(), c.give(0), "nothing to give");
c.insert(10);
checkEq(Map.of(50, 1, 10, 1), c.give(60), "with the new coin");
Map<Integer, Integer> mine = new HashMap<>(Map.of(5, 1));
Change copy = new Change(mine);
mine.put(5, 100);
checkEq(5, copy.total(), "the map was copied");
Random r = new Random(12);
for (int round = 0; round < 500; round++) {
    Map<Integer, Integer> t = new TreeMap<>(Map.of(50, r.nextInt(3), 20, r.nextInt(4), 10, r.nextInt(2), 25, r.nextInt(3)));
    int amount = 5 * r.nextInt(50);
    boolean possible = false;
    for (int a = 0; a <= t.get(50); a++) for (int b = 0; b <= t.get(25); b++) for (int d = 0; d <= t.get(20); d++) for (int e = 0; e <= t.get(10); e++)
        if (a * 50 + b * 25 + d * 20 + e * 10 == amount) possible = true;
    Change x = new Change(t);
    int before = x.total();
    var got = x.give(amount);
    if ((got != null) != possible) check(false, "possible = " + possible + " for " + amount + " from " + t);
    if (got != null && (got.entrySet().stream().mapToInt(z -> z.getKey() * z.getValue()).sum() != amount || x.total() != before - amount)) check(false, "wrong sum");
    if (got != null) got.forEach((coin, n) -> { if (n <= 0 || n > t.get(coin)) check(false, "impossible count"); });
}
check(true, "random tubes");`, `class Change {
    private final java.util.TreeMap<Integer, Integer> tubes;
    Change(java.util.Map<Integer, Integer> tubes) { this.tubes = new java.util.TreeMap<>(tubes); }
    java.util.Map<Integer, Integer> give(int amount) {
        var out = new java.util.TreeMap<Integer, Integer>();
        if (!search(amount, tubes.isEmpty() ? null : tubes.lastKey(), out)) return null;
        out.forEach((c, n) -> tubes.merge(c, -n, Integer::sum));
        return out;
    }
    private boolean search(int rest, Integer coin, java.util.Map<Integer, Integer> out) {
        if (rest == 0) return true;
        if (coin == null) return false;
        for (int n = Math.min(tubes.get(coin), rest / coin); n >= 0; n--) {
            if (n > 0) out.put(coin, n); else out.remove(coin);
            if (search(rest - n * coin, tubes.lowerKey(coin), out)) return true;
        }
        return false;
    }
    void insert(int coin) { tubes.merge(coin, 1, Integer::sum); }
    int total() { return tubes.entrySet().stream().mapToInt(e -> e.getKey() * e.getValue()).sum(); }
}`],
  ['c', 'State machine with outdated events', 'Write `class Vm` for one product with constructor `Vm(int price, int count)`, `boolean coin(int c)` (`false`: falls through while vending), `int select()`: starts a sale and returns its number (1, 2, …) or −1 (not enough credit, empty, blocked, already vending); `int dropped(int sale)`: the change, or −1 if the number does not fit the current sale; `int stuck(int sale)`: the refund, or −1; afterwards the machine is blocked for selections; `int cancel()`: the credit returned (0 while vending); `int count()`.', `class Vm {
    private final int price;
    private int count, credit, sale;
    Vm(int price, int count) { this.price = price; this.count = count; }
    boolean coin(int c) { credit += c; return true; }
    int select() { if (credit < price || count == 0) return -1; count--; return ++sale; }
    int dropped(int s) { int change = credit - price; credit = 0; return change; }
    int stuck(int s) { int back = credit; credit = 0; return back; }
    int cancel() { int back = credit; credit = 0; return back; }
    int count() { return count; }
}`, `Vm v = new Vm(130, 2);
checkEq(-1, v.select(), "no credit");
check(v.coin(100), "coin");
checkEq(-1, v.select(), "not enough");
check(v.coin(50), "coin");
checkEq(1, v.select(), "sale 1");
checkEq(2, v.count(), "not dropped yet");
check(!v.coin(20), "falls through");
checkEq(-1, v.select(), "already vending");
checkEq(0, v.cancel(), "cannot be cancelled");
checkEq(-1, v.dropped(7), "wrong number");
checkEq(20, v.dropped(1), "change without the coin that fell through");
checkEq(1, v.count(), "one less");
checkEq(-1, v.stuck(1), "outdated timeout");
checkEq(-1, v.dropped(1), "sensor fires twice");
v.coin(200);
checkEq(-1, v.stuck(1), "old timeout does not hit the next customer");
checkEq(2, v.select(), "sale 2");
checkEq(200, v.stuck(2), "full refund");
checkEq(1, v.count(), "still in the machine");
v.coin(200);
checkEq(-1, v.select(), "blocked");
checkEq(200, v.cancel(), "coins back");
checkEq(0, v.cancel(), "nothing more");
Vm last = new Vm(10, 1);
last.coin(10);
checkEq(0, last.dropped(last.select()), "exact");
last.coin(10);
checkEq(-1, last.select(), "empty");`, `class Vm {
    private final int price;
    private int count, credit, lastSale;
    private boolean vending, blocked;
    Vm(int price, int count) { this.price = price; this.count = count; }
    boolean coin(int c) {
        if (vending) return false;
        credit += c;
        return true;
    }
    int select() {
        if (vending || blocked || count == 0 || credit < price) return -1;
        vending = true;
        return ++lastSale;
    }
    private int end(int amount) { vending = false; credit = 0; return amount; }
    int dropped(int sale) {
        if (!vending || sale != lastSale) return -1;
        count--;
        return end(credit - price);
    }
    int stuck(int sale) {
        if (!vending || sale != lastSale) return -1;
        blocked = true;
        return end(credit);
    }
    int cancel() { return vending ? 0 : end(credit); }
    int count() { return count; }
}`],
  ['c', 'A table as data', 'Write `class Fsm` with `Fsm on(String state, String event, String next)` (adds a transition, returns itself; the same pair twice with another target: `IllegalStateException`), `String run(String start, java.util.List<String> events)`: the final state; events that are not in the table are ignored; and `java.util.Set<String> unreachable(String start)`: all states that occur in the table but cannot be reached from `start` (sorted).', `class Fsm {
    private final java.util.Map<String, String> table = new java.util.HashMap<>();
    Fsm on(String state, String event, String next) { table.put(state + event, next); return this; }
    String run(String start, java.util.List<String> events) {
        String s = start;
        for (String e : events) s = table.get(s + e);
        return s;
    }
    java.util.Set<String> unreachable(String start) { return new java.util.TreeSet<>(); }
}`, `Fsm f = new Fsm().on("IDLE", "coin", "CREDIT").on("CREDIT", "coin", "CREDIT").on("CREDIT", "select", "VENDING").on("CREDIT", "cancel", "IDLE")
    .on("VENDING", "dropped", "IDLE").on("SOLD_OUT", "refill", "IDLE").on("SOLD_OUT", "panic", "BROKEN");
checkEq("VENDING", f.run("IDLE", List.of("coin", "coin", "select", "cancel")), "cancel is ignored while vending");
checkEq("IDLE", f.run("IDLE", List.of("select", "dropped")), "nothing fits");
checkEq("IDLE", f.run("IDLE", List.of()), "no events");
checkEq("[BROKEN, SOLD_OUT]", f.unreachable("IDLE").toString(), "forgotten states");
checkEq("[]", f.unreachable("SOLD_OUT").toString(), "everything from here");
boolean bad = false;
try { f.on("IDLE", "coin", "VENDING"); } catch (IllegalStateException e) { bad = true; }
check(bad, "ambiguous table");
f.on("IDLE", "coin", "CREDIT");
Fsm g = new Fsm().on("A", "BC", "X").on("AB", "C", "Y");
checkEq("X", g.run("A", List.of("BC")), "state and event are not glued together");
checkEq("Y", g.run("AB", List.of("C")), "nor here");`, `class Fsm {
    private final java.util.Map<String, java.util.Map<String, String>> table = new java.util.TreeMap<>();
    Fsm on(String state, String event, String next) {
        String old = table.computeIfAbsent(state, k -> new java.util.TreeMap<>()).putIfAbsent(event, next);
        if (old != null && !old.equals(next)) throw new IllegalStateException(state + " + " + event + " is ambiguous");
        return this;
    }
    String run(String start, java.util.List<String> events) {
        String s = start;
        for (String e : events) s = table.getOrDefault(s, java.util.Map.of()).getOrDefault(e, s);
        return s;
    }
    java.util.Set<String> unreachable(String start) {
        java.util.Set<String> all = new java.util.TreeSet<>(table.keySet());
        table.values().forEach(m -> all.addAll(m.values()));
        java.util.Deque<String> todo = new java.util.ArrayDeque<>(java.util.List.of(start));
        java.util.Set<String> seen = new java.util.HashSet<>(todo);
        while (!todo.isEmpty())
            for (String n : table.getOrDefault(todo.poll(), java.util.Map.of()).values()) if (seen.add(n)) todo.add(n);
        all.removeAll(seen);
        return all;
    }
}`],
],
'lld-shopping-cart': [
  ['m', 'What does the cart store?', ['Final prices', 'SKU and quantity', 'Payment data', 'The invoice'], 1, 'Prices are calculated on each view from the current products.'],
  ['m', 'Why offer `set(sku, 3)` instead of `add(sku)` to the web client?', ['It is shorter', 'add is forbidden in REST', 'Repeating the request does not change the result', 'It saves a query'], 2, 'After a lost answer the client can send it again without harm.'],
  ['m', 'Guest cart: cup 2, account cart: cup 3. Merged with the rule “maximum”, run twice?', ['3', '5', '7', '2'], 0, 'max(2, 3) = 3, and merging again changes nothing.'],
  ['m', 'How should a discount appear in the calculation?', ['By overwriting the unit price', 'As a comment', 'Not at all', 'As a labelled adjustment'], 3, 'So the invoice can show each step.'],
  ['m', '1 000 with 10 % and 100 off: which totals are possible?', ['Only 800', '800 or 810, depending on the order', 'Only 810', '790'], 1, 'The order is a business rule and must be fixed.'],
  ['m', 'How is the order of the rules best guaranteed?', ['By the order in the configuration file', 'Alphabetically', 'By a phase of each rule, by which the pipeline sorts', 'By random'], 2, 'Then nobody can change it by accident.'],
  ['m', 'A fixed coupon of 500 is applied to goods worth 300. What is the discount?', ['300', '500', '0', '−200'], 0, 'min(discount, remaining): the total never becomes negative.'],
  ['m', 'Why is a cart discount spread over the lines?', ['For a nicer page', 'To hide it', 'Because of the database', 'Partial refunds and tax need the share of each line'], 3, 'Otherwise a returned item would be refunded at its full price.'],
  ['m', 'Which method spreads a discount without losing a cent?', ['Rounding each share', 'Rounding down and giving the missing cents to the largest remainders', 'Using double', 'Giving everything to the first line'], 1, 'The shares then add up exactly.'],
  ['m', 'What is a quote?', ['A discount', 'An invoice after delivery', 'A frozen calculation that is valid for a limited time', 'A database lock'], 2, 'The customer pays the price that they saw.'],
  ['m', 'A coupon may be used by the first 1 000 customers. What does it resemble?', ['Stock: reserve, commit, release', 'A password', 'A template', 'A webhook'], 0, 'It is a scarce number with a conditional update.'],
  ['m', 'Why is `boolean pay(long amount)` too weak an interface?', ['long is too small', 'It is not generic', 'Booleans are slow', 'Card and UPI may need a further step or answer later'], 3, 'The results are Succeeded, Declined, ActionNeeded and Pending.'],
  ['m', 'Why does our server never see card numbers?', ['They are too long', 'The provider issues a token, and we avoid the strict PCI DSS scope', 'Java cannot store them', 'Customers do not know them'], 1, 'The card form belongs to the provider.'],
  ['m', 'Why is `Payment` an entity of its own?', ['For inheritance', 'Because of the currency', 'One order can have several attempts', 'Orders are immutable'], 2, 'With a status in the order the first attempt would be overwritten.'],
  ['m', 'Two payments for one order succeed. What is right?', ['The second is refunded', 'Both are kept', 'The order is doubled', 'The first is refunded and the order cancelled'], 0, 'The order is already PAID when the second result arrives.'],
  ['m', 'Why not rely on the redirect of the browser after payment?', ['It is slow', 'It uses GET', 'Browsers cannot redirect', 'The customer may close the window before it arrives'], 3, 'The webhook and a polling job are the reliable ways.'],
  ['m', 'A webhook is delivered twice. How do you recognise it?', ['By the time', 'By the event id in a set or unique index', 'By the IP address', 'By its length'], 1, 'Known events are answered with 200 and ignored.'],
  ['m', '`pending` arrives after `succeeded`. What happens?', ['The payment becomes PENDING again', 'An exception', 'It is ignored, states only move forward', 'A refund'], 2, 'The order of delivery is not guaranteed.'],
  ['m', 'What proves that a webhook comes from the provider?', ['An HMAC signature over the raw body', 'The User-Agent', 'HTTPS alone', 'The JSON format'], 0, 'Only provider and shop know the secret.'],
  ['m', 'Which condition limits refunds?', ['refund = total', 'refunds only once', 'x <= price of the product', 'refunded + x <= paid, checked atomically'], 3, 'Otherwise two parallel refunds could exceed the payment.'],
  ['o', `long a = 1000, b = 1000;
a -= a * 10 / 100; a -= 100;
b -= 100; b -= b * 10 / 100;
System.out.println(a + " " + b);`, ['800 800', '800 810', '810 800', '810 810'], 1, 'Percent first takes 100 of 1 000, fixed first 90 of 900.'],
  ['o', `Map<String, Integer> account = new TreeMap<>(Map.of("cup", 3, "lamp", 1)), guest = Map.of("cup", 2, "kettle", 1);
for (int i = 0; i < 2; i++) guest.forEach((s, n) -> account.merge(s, n, Math::max));
System.out.print(account + " ");
Map<String, Integer> sum = new TreeMap<>(Map.of("cup", 3));
for (int i = 0; i < 2; i++) guest.forEach((s, n) -> sum.merge(s, n, Integer::sum));
System.out.println(sum);`, ['{cup=3, kettle=1, lamp=1} {cup=7, kettle=2}', '{cup=5, kettle=1, lamp=1} {cup=5, kettle=1}', '{cup=3, kettle=1, lamp=1} {cup=5, kettle=1}', '{cup=3, lamp=1} {cup=7, kettle=2}'], 0, 'The maximum is repeatable, the sum grows with each merge.'],
  ['o', `int quantity = 7;
long price = 300;
System.out.println(quantity / 3 * price + " " + quantity * price / 3 + " " + (quantity - quantity / 3) * price);`, ['700 700 1400', '600 600 1500', '600 700 1500', '700 600 1500'], 2, '3 for 2: two complete groups of three, so two pieces are free.'],
  ['o', `long discount = 100, sum = 1000;
long[] lines = {333, 333, 334}, share = new long[3];
long missing = discount;
for (int i = 0; i < 3; i++) { share[i] = discount * lines[i] / sum; missing -= share[i]; }
System.out.println(Arrays.toString(share) + " missing " + missing);`, ['[33, 33, 34] missing 0', '[34, 33, 33] missing 0', '[33, 33, 33] missing 0', '[33, 33, 33] missing 1'], 3, 'One cent is left; it goes to the line with the largest remainder, the third.'],
  ['o', `public class Main {
    enum Phase { PRODUCT, PERCENT, FIXED, DELIVERY }
    record Rule(String name, Phase phase) {}
    public static void main(String[] args) {
        var rules = java.util.List.of(new Rule("delivery", Phase.DELIVERY), new Rule("gift", Phase.FIXED), new Rule("3for2", Phase.PRODUCT), new Rule("ten", Phase.PERCENT));
        System.out.println(rules.stream().sorted(java.util.Comparator.comparing(Rule::phase)).map(Rule::name).toList());
    }
}`, ['[3for2, delivery, gift, ten]', '[3for2, ten, gift, delivery]', '[delivery, gift, 3for2, ten]', '[ten, gift, 3for2, delivery]'], 1, 'Enums are compared by their position in the declaration.'],
  ['o', `Set<String> seen = new HashSet<>();
int rank = 0;
StringBuilder sb = new StringBuilder();
for (String[] e : new String[][] {{"e2", "2"}, {"e1", "1"}, {"e2", "2"}, {"e3", "3"}}) {
    if (!seen.add(e[0])) { sb.append("known "); continue; }
    int r = Integer.parseInt(e[1]);
    if (r <= rank) { sb.append("old "); continue; }
    rank = r; sb.append("applied ");
}
System.out.println(sb + "" + rank);`, ['applied applied known applied 3', 'applied old old applied 3', 'applied old known applied 3', 'applied known known applied 2'], 2, 'e1 is new but older than the present state; the second e2 is known.'],
  ['o', `long paid = 1130, refunded = 0;
for (long x : new long[] {270, 600, 300, 260}) {
    boolean ok = refunded + x <= paid;
    if (ok) refunded += x;
    System.out.print(ok ? "Y" : "n");
}
System.out.println(" " + (paid - refunded));`, ['YYnY 0', 'YYYn -40', 'YYnn 260', 'YYnY 260'], 0, '270 + 600 + 260 = 1 130; the 300 would have been too much.'],
  ['o', `public class Main {
    sealed interface R permits Ok, No, Step, Wait {}
    record Ok() implements R {}
    record No(String why) implements R {}
    record Step(String url) implements R {}
    record Wait() implements R {}
    static String next(R r) {
        return switch (r) { case Ok o -> "PAID"; case No(String why) -> "FAILED:" + why; case Step s -> "PENDING"; case Wait w -> "PENDING"; };
    }
    public static void main(String[] args) {
        System.out.println(next(new Step("bank")) + " " + next(new No("limit")) + " " + next(new Ok()));
    }
}`, ['bank FAILED:limit PAID', 'PENDING FAILED PAID', 'FAILED:bank FAILED:limit PAID', 'PENDING FAILED:limit PAID'], 3, 'A further step at the bank means that the payment is not decided yet.'],
  ['o', `long goods = 1900, coupon = 200, freeFrom = 1800;
long before = goods >= freeFrom ? 0 : 50, after = goods - coupon >= freeFrom ? 0 : 50;
System.out.println((goods - coupon + before) + " " + (goods - coupon + after));`, ['1700 1700', '1700 1750', '1750 1700', '1900 1950'], 1, 'Whether the limit counts before or after the coupon makes a difference of 50.'],
  ['o', `Map<String, String> payments = new LinkedHashMap<>();
String order = "AWAITING", log = "";
for (String p : List.of("card", "upi")) payments.put(p, "PENDING");
for (String p : List.of("upi", "card", "upi")) {
    if (payments.get(p).equals("SUCCEEDED")) continue;
    payments.put(p, "SUCCEEDED");
    if (order.equals("AWAITING")) { order = "PAID"; log += p + " pays "; } else log += p + " refunded ";
}
System.out.println(log.trim());`, ['card pays upi refunded', 'upi pays card pays', 'upi pays card refunded', 'upi pays card refunded upi refunded'], 2, 'The first success wins; the repetition is ignored.'],
  ['o', `Map<String, Integer> cart = new LinkedHashMap<>();
cart.put("cup", 1); cart.put("kettle", 1); cart.put("cup", 3);
cart.remove("lamp");
System.out.println(cart + " " + cart.values().stream().mapToInt(i -> i).sum());`, ['{cup=3, kettle=1} 4', '{kettle=1, cup=3} 4', '{cup=4, kettle=1} 5', '{cup=1, kettle=1, cup=3} 5'], 0, 'Setting an existing key keeps its place in a LinkedHashMap.'],
  ['o', `byte[] a = {1, 2, 3}, b = {1, 2, 3}, c = {1, 2, 4};
System.out.println((a == b) + " " + a.equals(b) + " " + java.security.MessageDigest.isEqual(a, b) + " " + java.security.MessageDigest.isEqual(a, c));`, ['false true true false', 'true true true false', 'false false false false', 'false false true false'], 3, 'equals of an array compares references; isEqual compares the contents in constant time.'],
  ['t', 'Describe the classes of a shopping cart with checkout and payment.', 'The Cart maps SKUs to quantities. Pricing turns a cart, a coupon and the current products into a Quote: lines with unit prices, labelled adjustments, total and end time. The rules are small objects with a phase. Checkout creates an Order from the quote; its lines contain price and share of the discount as copies. An order has one or more Payments, each with method, amount, state and refunds.\nProviders are adapters behind one interface that returns a sealed result. Stock reservation and shipping are separate parts, called at checkout. Order and payment are two state machines, connected by one idempotent method that handles results from the direct answer, webhooks and polling.'],
  ['t', 'How do you design discounts so that marketing can invent new ones?', 'Each discount is a rule with a method apply(draft) that adds labelled adjustments and never overwrites prices. The pipeline sorts the rules by phase: product offers, percentages, fixed amounts, delivery, tax. A new kind of discount is a new class, while existing kinds with new numbers are only data in a table.\nThe order must be fixed because it changes the total: 10 % and 100 off on 1 000 give 800 or 810. Each discount is limited to what is left. If only the best offer may count, I calculate a complete quote for each allowed combination and take the lowest. Decorators work too, but they hide the order in the nesting and make the individual amounts hard to show.'],
  ['t', 'Why must a discount be distributed over the order lines, and how?', 'Because of partial refunds and tax. If a customer pays 1 080 instead of 1 200 and returns one of two articles, they may only get back what they paid for it, not the list price. Different tax rates also require the net value per line. So the discount is divided in proportion to the values of the lines.\nTo keep the sum exact, each share is rounded down in cents, and the missing cents go to the lines with the largest remainders. The shares are stored in the order line. A later refund only reads them, so it does not depend on rules or prices that have changed since. The sum of all partial refunds equals the amount paid.'],
  ['t', 'What is the purpose of a quote between cart and order?', 'The price in the cart is calculated on every view and may change at any moment. When the customer goes to checkout, the calculation is frozen: lines, adjustments, total, and an end time of perhaps 15 minutes. The order takes over exactly these numbers, so the customer pays what they saw.\nIf the quote has expired, a new one is calculated; if the total differs, the customer has to confirm. The quote is also the right moment to reserve scarce things: stock and coupons that are limited in number. They are committed on payment and released when the quote ends. The quote thus has the same role as the hold on a seat in the cinema.'],
  ['t', 'How do you integrate several payment methods?', 'An interface with charge, refund and status. The result is a sealed type: succeeded, declined, action needed with a URL, or pending, since a card may require a confirmation at the bank and UPI answers later. A boolean would only fit a wallet. Each provider is an adapter that translates its codes, and a router chooses by method, currency or availability.\nThe payment is stored before the provider is called, because its webhook may be faster than its answer. The payment id serves as idempotency key. Card numbers never reach our server; the provider’s form in the browser returns a token, which keeps us out of most of the PCI DSS requirements.'],
  ['t', 'What can go wrong with webhooks, and how do you handle it?', 'They arrive late, twice, in the wrong order or not at all, and anybody can call the address. So I verify the signature, an HMAC over the raw body and a time stamp, and refuse old time stamps. The event id is stored in a set or a unique index; known events are answered with 200 and ignored. States only move forward, so a pending after a succeeded changes nothing.\nThe answer is sent quickly, and the work is done afterwards. As a webhook may be missing, a job asks the provider about payments that have been pending for some minutes, and a daily reconciliation compares both lists. All ways call the same idempotent method, which makes the order of arrival irrelevant.'],
  ['t', 'The customer pays by card, nothing happens, and they pay again with UPI. Later both succeed. What does your system do?', 'The order has two payments. The first success changes the order from AWAITING_PAYMENT to PAID and is noted as the one that paid. When the second success arrives, the order is no longer waiting. The payment itself is marked as succeeded, because the money was really taken, and is refunded automatically; the customer gets a message.\nThis requires that payments are entities of their own and that the change of the order is conditional: only from AWAITING_PAYMENT. In a database it is an UPDATE with the state in the WHERE clause, so two webhooks at the same time cannot both win. Before starting the second attempt, one may also try to cancel the first, but this can fail.'],
  ['t', 'How do you prevent refunding too much?', 'The payment stores how much has been refunded. A refund is only allowed if refunded + x ≤ paid, and check and change are one step: a synchronized method, or an UPDATE with this condition whose number of rows I check. Two employees who refund 600 of 1 000 at the same time then get one success and one refusal.\nThe refund is an entity with its own id, which is used as an idempotency key at the provider, so a repetition after a timeout does not pay twice. The amount for a returned line is its price minus its stored share of the discount. If the provider refuses the refund, the reserved amount is released again.'],
  ['t', 'How should guest and account carts be merged, and why?', 'There are three plausible rules: keep one of them, add the quantities, or take the maximum per product. Adding is dangerous when the merge is repeated, for example after a timeout or with two open tabs, and when the customer had put the same goods into both. The maximum is idempotent: merging twice gives the same cart.\nAfterwards the guest cart is deleted, and the cookie refers to the account cart. Limits per product are checked again, and products that are no longer available stay visible with a hint. It is a product decision, so I ask, and name my default with its reason. The same thought leads to set(sku, n) instead of add(sku) in the interface.'],
  ['t', 'Looking back at the case studies: which ideas return again and again?', 'First, separating description, thing and event: title, copy and loan; room type, room and booking; product, stock and movement. Second, the hold with an end time: seats, drivers, stock, money in the cash machine. Third, the condition in the write instead of check then act. Fourth, a table of transitions with a single method that changes the state.\nFifth, idempotency through ids that are computed or handed over. Sixth, money as whole cents with an exact distribution. Seventh, small strategies, often only a comparator or a list of rules. Eighth, clock, randomness and the outside world as parameters, so that everything can be tested. A new question is mostly a new combination of these.'],
  ['c', 'A pipeline of discounts', 'Write `class Pricer` with constructor `Pricer(long goods)`, `Pricer percent(int p)`, `Pricer fixed(long cents)`, `Pricer delivery(long cents, long freeFrom)` (each may be called in **any order**, returning itself) and `long total()`. Calculation: first all percentages (one after the other, each on the remaining value, discount rounded half up), then all fixed amounts, never below 0; then delivery (only the last one set counts), free if the reduced goods are ≥ `freeFrom`. `total()` may be called repeatedly.', `class Pricer {
    private long value;
    Pricer(long goods) { value = goods; }
    Pricer percent(int p) { value -= value * p / 100; return this; }
    Pricer fixed(long cents) { value -= cents; return this; }
    Pricer delivery(long cents, long freeFrom) { if (value < freeFrom) value += cents; return this; }
    long total() { return value; }
}`, `checkEq(800L, new Pricer(1000).percent(10).fixed(100).total(), "percent, then fixed");
checkEq(800L, new Pricer(1000).fixed(100).percent(10).total(), "the order of the calls does not matter");
checkEq(1000L, new Pricer(1000).total(), "no rules");
checkEq(0L, new Pricer(300).fixed(500).total(), "never below 0");
checkEq(50L, new Pricer(300).delivery(50, 100).fixed(500).total(), "delivery remains");
checkEq(1750L, new Pricer(1900).delivery(50, 1800).fixed(200).total(), "limit after the discounts");
checkEq(1800L, new Pricer(2000).delivery(50, 1800).fixed(200).total(), "exactly the limit is free");
checkEq(949L, new Pricer(999).percent(5).total(), "49.95 rounds to 50");
checkEq(810L, new Pricer(1000).percent(10).percent(10).total(), "one after the other");
checkEq(130L, new Pricer(100).delivery(50, 1000).delivery(30, 1000).total(), "the last delivery counts");
Pricer p = new Pricer(1000).delivery(50, 5000).percent(50);
checkEq(550L, p.total(), "once");
checkEq(550L, p.total(), "twice");
checkEq(450L, p.fixed(100).total(), "extended afterwards");`, `class Pricer {
    private final long goods;
    private final java.util.List<Integer> percents = new java.util.ArrayList<>();
    private long fixed, delivery, freeFrom;
    Pricer(long goods) { this.goods = goods; }
    Pricer percent(int p) { percents.add(p); return this; }
    Pricer fixed(long cents) { fixed += cents; return this; }
    Pricer delivery(long cents, long freeFrom) { delivery = cents; this.freeFrom = freeFrom; return this; }
    long total() {
        long value = goods;
        for (int p : percents) value -= (value * p + 50) / 100;
        value = Math.max(0, value - fixed);
        return value >= freeFrom ? value : value + delivery;
    }
}`],
  ['c', 'Payments that arrive in any order', 'Write `class Paid` with constructor `Paid(long total)`, `void event(String eventId, String paymentId, String status)` (`pending`, `succeeded`, `failed`); known event ids are ignored; a payment that has succeeded or failed never changes again. The first success pays the order; every further payment that succeeds is refunded. `String paidBy()` (or `null`), `java.util.List<String> refunded()` in the order of arrival, `long kept()`: money kept.', `class Paid {
    private final long total;
    private String paidBy;
    private int successes;
    Paid(long total) { this.total = total; }
    void event(String eventId, String paymentId, String status) {
        if (status.equals("succeeded")) { paidBy = paymentId; successes++; }
    }
    String paidBy() { return paidBy; }
    java.util.List<String> refunded() { return java.util.List.of(); }
    long kept() { return successes * total; }
}`, `Paid p = new Paid(500);
checkEq(null, p.paidBy(), "nothing yet");
p.event("e0", "card", "pending");
checkEq(0L, p.kept(), "pending is not money");
p.event("e1", "upi", "succeeded");
p.event("e1", "upi", "succeeded");
p.event("e2", "upi", "succeeded");
checkEq("upi", p.paidBy(), "paid");
checkEq(500L, p.kept(), "a repeated success is no second payment");
checkEq(List.of(), p.refunded(), "nothing to refund");
p.event("e3", "card", "succeeded");
checkEq("upi", p.paidBy(), "first success counts");
checkEq(List.of("card"), p.refunded(), "second one refunded");
p.event("e4", "card", "succeeded");
checkEq(List.of("card"), p.refunded(), "refunded once");
p.event("e5", "wallet", "failed");
p.event("e6", "wallet", "succeeded");
checkEq(List.of("card"), p.refunded(), "failed is final");
checkEq(500L, p.kept(), "kept once");
Random r = new Random(1);
for (int i = 0; i < 500; i++) {
    List<String[]> ev = new ArrayList<>(List.of(new String[] {"a", "x", "pending"}, new String[] {"b", "x", "succeeded"}, new String[] {"c", "y", "succeeded"}, new String[] {"b", "x", "succeeded"}, new String[] {"d", "y", "pending"}));
    Collections.shuffle(ev, r);
    Paid q = new Paid(7);
    for (String[] e : ev) q.event(e[0], e[1], e[2]);
    if (q.kept() != 7 || q.refunded().size() != 1 || q.refunded().contains(q.paidBy())) check(false, "depends on the order");
}
check(true, "any order");`, `class Paid {
    private final long total;
    private String paidBy;
    private final java.util.Set<String> seen = new java.util.HashSet<>(), done = new java.util.HashSet<>();
    private final java.util.List<String> refunded = new java.util.ArrayList<>();
    Paid(long total) { this.total = total; }
    void event(String eventId, String paymentId, String status) {
        if (!seen.add(eventId) || status.equals("pending")) return;
        if (!done.add(paymentId)) return;
        if (!status.equals("succeeded")) return;
        if (paidBy == null) paidBy = paymentId; else refunded.add(paymentId);
    }
    String paidBy() { return paidBy; }
    java.util.List<String> refunded() { return java.util.List.copyOf(refunded); }
    long kept() { return paidBy == null ? 0 : total; }
}`],
  ['c', 'Refund per line', 'Write `class Refunds` with constructor `Refunds(long[] lineTotals, long discount)`: spreads the discount over the lines in proportion to their value (round down, missing cents to the largest remainders, ties: smaller index; at most the sum of the lines); `long refund(int line)`: the amount for this line, 0 if already refunded; `long paid()`; `long remaining()`: paid minus refunded. After all lines are refunded, `remaining()` is exactly 0.', `class Refunds {
    private final long[] lines;
    private final long discount;
    private long refunded;
    Refunds(long[] lineTotals, long discount) { lines = lineTotals; this.discount = discount; }
    long refund(int line) { refunded += lines[line]; return lines[line]; }
    long paid() { return java.util.Arrays.stream(lines).sum() - discount; }
    long remaining() { return paid() - refunded; }
}`, `Refunds r = new Refunds(new long[] {300, 600, 300}, 120);
checkEq(1080L, r.paid(), "paid");
checkEq(270L, r.refund(0), "300 - 30");
checkEq(0L, r.refund(0), "only once");
checkEq(810L, r.remaining(), "remaining");
checkEq(540L, r.refund(1), "600 - 60");
checkEq(270L, r.refund(2), "300 - 30");
checkEq(0L, r.remaining(), "nothing left");
Refunds odd = new Refunds(new long[] {333, 333, 334}, 100);
checkEq(300L, odd.refund(2), "the largest remainder gets the cent");
checkEq(300L, odd.refund(0), "333 - 33");
Refunds big = new Refunds(new long[] {100, 200}, 1000);
checkEq(0L, big.paid(), "discount is limited");
checkEq(0L, big.refund(1), "nothing was paid");
long[] mine = {50, 50};
Refunds copy = new Refunds(mine, 0);
mine[0] = 9999;
checkEq(50L, copy.refund(0), "the array was copied");
Random x = new Random(4);
for (int i = 0; i < 1000; i++) {
    long[] t = x.longs(1 + x.nextInt(6), 1, 5000).toArray();
    long sum = Arrays.stream(t).sum(), d = x.nextLong(sum + 1);
    Refunds f = new Refunds(t, d);
    for (int k = 0; k < t.length; k++) { long a = f.refund(k); if (a < 0 || a > t[k]) check(false, "impossible amount"); }
    if (f.paid() != sum - d || f.remaining() != 0) check(false, "cents were lost");
}
check(true, "random orders");`, `class Refunds {
    private final long[] net;
    private final boolean[] done;
    private final long paid;
    private long refunded;
    Refunds(long[] lineTotals, long discount) {
        int n = lineTotals.length;
        long sum = java.util.Arrays.stream(lineTotals).sum(), d = Math.min(discount, sum), missing = d;
        net = lineTotals.clone();
        done = new boolean[n];
        long[] rest = new long[n];
        if (sum > 0) for (int i = 0; i < n; i++) {
            long share = d * lineTotals[i] / sum;
            rest[i] = d * lineTotals[i] % sum;
            net[i] -= share;
            missing -= share;
        }
        java.util.stream.IntStream.range(0, n).boxed().sorted(java.util.Comparator.<Integer>comparingLong(i -> -rest[i]).thenComparing(i -> i))
            .limit(missing).forEach(i -> net[i]--);
        paid = sum - d;
    }
    long refund(int line) {
        if (done[line]) return 0;
        done[line] = true;
        refunded += net[line];
        return net[line];
    }
    long paid() { return paid; }
    long remaining() { return paid - refunded; }
}`],
],
};
