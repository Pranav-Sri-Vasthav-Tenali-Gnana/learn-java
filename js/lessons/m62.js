import { lesson } from '../mk.js';
export default {
'lld-tic-tac-toe': lesson({
  min: 26,
  learn: ['Scope the problem in two minutes: size, win length, players, undo', 'Split board, rule, player and game so each has one reason to change', 'Detect a win in O(k) from the last move, or in O(1) with counters', 'Reject illegal moves before any state changes', 'Undo with a move history instead of board copies', 'Write a bot with minimax and prove it never loses'],
  met: ['Class', 'Cost per move', 'Risk'],
  boxes: [['game', 'Game', 'play', 'turn, status, history'], ['board', 'Board', 'grid', 'cells, nothing else'], ['rule', 'WinRule', 'scale', 'does this move win?'], ['player', 'Player', 'user', 'human, script, bot']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 760, l: 'STATE', c: ['empty board'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Design tic-tac-toe”: the smallest complete design round',
      p: ['Everybody knows the rules, so nothing about the domain can hide a weak design. The interviewer watches other things: do you put everything in one `main` with a `char[3][3]`, or do you separate the board from the rules and the rules from the players? Does an illegal move leave the game intact? Can the board grow to 10 × 10 with five in a row without a rewrite?',
        'The usual time is 30 to 45 minutes, and the code has to run. This lesson goes through the round in the order you would do it: scope, entities, the flow of one move, win detection, undo, a bot, tests. The second tab contains a perfect player that proves its strength by playing against every possible opponent.'],
      c: ['key', 'The game is trivial on purpose. What is graded is the split of responsibilities.'], on: ['game', 'board', 'rule', 'player'], note: 'Game → Board, WinRule, Player × 2', m: ['4 types', '?', '?'], hub: [['sys', 'lld-snake-ladder'], ['sys', 'lld-interview-framework']] },
    { tag: 'CONCEPT', n: 'Scope', h: 'Six questions that shape the classes',
      p: ['Ask what can vary, because every “yes” becomes a parameter or an interface. Board size and the number in a row: parameters `n` and `k`. Two players or more: a list instead of two fields. Human or computer: an interface `Player`. Undo: a history of moves. Several games at once: no static state. Saved games: the list of moves is enough to replay one.',
        'Then fix the scope aloud: “n × n board, k in a row, two players, undo, one simple bot; no network and no user interface.” Write these lines down. They are your acceptance tests later, and they stop you from building a tournament service when thirty minutes were given for a game.'],
      table: [['Question', 'Consequence in code'], ['Other sizes?', '`new Board(n)`, never the literal 3'], ['How many in a row?', '`new LineRule(k)`'], ['Who plays?', 'interface `Player`'], ['Undo?', '`Deque<Move>`'], ['Several games?', 'instances, no singleton']],
      c: ['tip', 'Say what is out of scope. It is a decision, not an omission.'], on: ['game'], note: 'n = 3, k = 3 are defaults, not constants', m: ['—', '—', 'scope creep'] },
    { tag: 'CONCEPT', n: 'Entities', h: 'Four types with behaviour, three small values',
      p: ['`Board` stores marks and answers questions about cells. It knows neither whose turn it is nor what winning means. `WinRule` decides whether the last move completed a line. `Player` supplies the next cell. `Game` is the coordinator: it owns the turn, the status and the history, and it is the only class that changes the board.',
        'The values are `enum Mark { X, O }`, `record Move(int row, int col, Mark mark)` and `enum Status { RUNNING, X_WINS, O_WINS, DRAW }`. A single status is better than two booleans `won` and `draw`, since the booleans allow the impossible combination of both being true. An empty cell is simply `null` inside `Board`; that detail never leaves the class.'],
      c: ['key', 'One status enum instead of several booleans: impossible states cannot be written down.'], on: ['board', 'rule', 'player', 'game'], f: [['game', 'board', 'good', 'owns'], ['game', 'rule', 'good', 'asks'], ['game', 'player', 'good', 'asks']], o: { mem: { l: 'VALUES', c: ['Mark X | O', 'Move(row, col, mark)', 'Status: 4 values'], hl: [] } }, note: 'enum Status { RUNNING, X_WINS, O_WINS, DRAW }', m: ['7 types', '—', 'booleans'] },
    { tag: 'PROBLEM', n: 'God class', h: 'What goes wrong with everything in one class',
      p: ['The quick version is a `TicTacToe` class with `char[][] b`, a loop with `Scanner`, eight `if`s for the eight lines and `println` in between. It works for the demo. Then come the follow-up questions. “Make it 4 × 4”: the eight `if`s are worthless. “Let a computer play”: the `Scanner` is in the middle of the rules. “Test the draw”: you must type nine moves by hand.',
        'Each problem has the same cause: things that change for different reasons sit in one place. Input changes with the user interface, the rule with the variant, the board with the size. The split into four types is not decoration. It follows directly from the three follow-ups that nearly every interviewer asks.'],
      c: ['warn', 'If a rule can only be tested through Scanner, input and rules are not separated.'], bad: ['game'], dim: ['board', 'rule', 'player'], o: { mem: { l: 'ONE CLASS', c: ['char[][]', 'Scanner', '8 × if', 'println', 'turn'], hl: [1, 2, 3] } }, note: 'if (b[0][0] == b[0][1] && b[0][1] == b[0][2] …)   // × 8', m: ['1 class', '8 checks', 'no reuse'] },
    { tag: 'SOLUTION', n: 'One move', h: 'The flow of a move: check everything, then change',
      p: ['`Game.play(row, col)` runs in a fixed order. First the guards: is the game still running, is the cell on the board, is it empty? Then the changes: place the mark, push the move on the history, compute the new status, pass the turn. All guards come **before** the first change, so an exception leaves the game exactly as it was.',
        'The exceptions tell two kinds of mistakes apart. A cell outside the board is an `IllegalArgumentException`: this argument can never be right. A taken cell or a finished game is an `IllegalStateException`: the call would be fine at another time. A user interface catches both and asks again; the turn has not moved on, so the same player is asked.'],
      c: ['key', 'Validate first, mutate after. Then no half-made move can exist.'], on: ['game', 'board'], f: [['game', 'board', 'good', 'place']], o: { mem: { l: 'ORDER IN play()', c: ['running?', 'on board?', 'empty?', '→ place', '→ status', '→ next turn'], hl: [0, 1, 2] } }, note: 'guards → board.place(move) → history.push(move) → status → turn', m: ['Game', 'O(1) + rule', 'half a move'] },
    { tag: 'THEORY', n: 'Win check', h: 'Only the last move can win',
      p: ['Scanning the whole board after every move costs O(n²) per move. It is also unnecessary: before the move nobody had won, so a new line must contain the cell just filled. Start there and count equal marks in both directions along four axes: horizontal, vertical and two diagonals. If one axis reaches `k`, the move wins.',
        'With the direction table `{0,1}, {1,0}, {1,1}, {1,-1}` this is one loop instead of eight conditions. It works for every `n` and every `k`, costs at most `4 · 2(k − 1)` cell reads, and handles boards where `k < n`, such as five in a row on 15 × 15. The rule receives the board and the move and stores nothing itself.'],
      c: ['key', 'A new line must pass through the last cell. Four axes, two directions each.'], on: ['rule', 'board'], f: [['rule', 'board', 'good', 'reads']], o: { mem: { l: 'AXES FROM (1, 1)', c: ['↔ 0,1', '↕ 1,0', '⤡ 1,1', '⤢ 1,-1'], hl: [2] } }, note: '1 + count(b, m, dr, dc) + count(b, m, -dr, -dc) >= k', m: ['LineRule', 'O(k)', 'k < n'] },
    { tag: 'TRADE-OFF', n: 'Counters', h: 'O(1) with counters, and what it costs',
      p: ['If `k == n`, you can do better. Keep one number per row, per column and per diagonal. X adds +1, O adds −1. After a move, look at the at most four numbers that this cell touches: if one of them is `n` or `−n`, the line is full of one mark. That is O(1) per move and needs `2n + 2` integers.',
        'The price: the counters are **redundant state**. Undo must subtract as well, otherwise the counters and the board drift apart. And the trick does not work for `k < n`, since a sum says nothing about neighbours. For 3 × 3 the speed is irrelevant. Mention the counters because the question is a classic, and choose the line rule because it covers more variants.'],
      table: [['Method', 'Per move', 'Works for'], ['scan the board', 'O(n²)', 'all'], ['from the last move', 'O(k)', 'all k ≤ n'], ['counters', 'O(1)', 'only k = n'], ['bit masks', 'O(1), 8 masks', 'small fixed boards']],
      c: ['warn', 'Counters are a second truth next to the board. Undo has to update both.'], on: ['rule'], bad: [], o: { mem: { l: 'COUNTERS, X = +1, O = −1', c: ['rows [3, -1, 0]', 'cols [1, 1, 0]', 'diag 1', 'anti 0'], hl: [0] } }, note: 'Math.abs(rows[r] += d) == n || Math.abs(cols[c] += d) == n || …', m: ['CounterRule', 'O(1)', 'two truths'] },
    { tag: 'CONCEPT', n: 'Draw', h: 'Status after a move: win before draw',
      p: ['The ninth move can fill the board **and** complete a line. Whoever tests “board full?” first reports a draw for a won game. So the order is: win, then full, then running. `Board` keeps a counter `used`, so `isFull()` is one comparison and not a loop.',
        'Could a draw be announced earlier, when no line is still open? Yes: a line is dead as soon as it contains both marks, and if all are dead, the game is decided. It is a good follow-up and belongs in the status calculation of `Game`, or in a rule of its own; `Board` and `Player` stay unchanged. Say it, but build it only on request.'],
      c: ['warn', 'Check for a win before checking for a full board. The last move can be both.'], on: ['game', 'rule'], o: { mem: { l: 'NINTH MOVE', c: ['X O X', 'O X O', 'O X X ←'], hl: [2] } }, note: 'if (rule.wins(board, m)) … else if (board.isFull()) DRAW else RUNNING', m: ['Game', 'O(1)', 'false draw'] },
    { tag: 'SOLUTION', n: 'Undo', h: 'Undo: the history is the command log',
      p: ['A `Deque<Move>` serves as a stack. `undo()` pops the last move, clears the cell, sets the status back to `RUNNING` and gives the turn to the mark of the undone move. No copy of the board is needed, because a move here is fully reversible: it changes exactly one cell from empty to filled.',
        'Two things are easily forgotten. After undoing a winning move the game must go on, so the status has to be reset. And a new move after an undo makes the redo list invalid, if you have one. The same history gives you replay, saving and “show me the third move” for free. In chess the same idea returns, but there a move must also remember the captured piece.'],
      c: ['tip', 'History of moves instead of copies of the board: less memory, and replay for free.'], on: ['game', 'board'], f: [['game', 'board', 'data', 'clear']], o: { mem: { l: 'HISTORY (TOP FIRST)', c: ['X (2,2)', 'O (0,1)', 'X (0,0)'], hl: [0] } }, note: 'Move m = history.pop(); board.clear(m.row(), m.col()); turn = m.mark(); status = RUNNING;', m: ['Game', 'O(1)', 'old status'] },
    { tag: 'CONCEPT', n: 'Players', h: 'Player is a strategy',
      p: ['`interface Player { int[] next(Board board, Mark mine); }` hides where a move comes from: keyboard, network, script or algorithm. The game loop asks the player whose turn it is and calls `play` with the answer. The bot follows exactly the same path as a human, including the guards, so it cannot cheat and a mistake in it is noticed.',
        'For tests the **scripted player** is the most valuable implementation: a queue of prepared cells. Entire games then run in microseconds and are repeatable. A cautious design gives the player only a read-only view of the board, for example an interface `BoardView` with `at` and `size`. Otherwise a careless bot that tries out moves could change the real game.'],
      c: ['key', 'The bot goes through the same play() as a human. No special path, no special rights.'], on: ['player', 'game'], f: [['game', 'player', 'good', 'next()']], o: { mem: { l: 'IMPLEMENTATIONS', c: ['ConsolePlayer', 'ScriptedPlayer', 'FirstFreeBot', 'MinimaxBot'], hl: [1] } }, note: 'int[] cell = players.get(game.turn()).next(board, game.turn()); game.play(cell[0], cell[1]);', m: ['Player', '—', 'bot edits board'] },
    { tag: 'THEORY', n: 'Minimax', h: 'A bot that cannot lose',
      p: ['Minimax tries every free cell, assumes the opponent then answers in the best way, and takes the move with the best guaranteed result. A win counts +1, a draw 0, a loss −1; the value of a position for me is the negative of its value for the opponent, so one recursive function is enough. For 3 × 3 there are at most 9! = 362 880 orders of moves, and only 5 478 different reachable positions.',
        'So with a cache per position (`HashMap<String, Integer>`) the search takes milliseconds. The result is known: with perfect play on both sides the game is a **draw**. For 4 × 4 with four in a row the tree is already too large for the plain version; then come alpha-beta pruning, a depth limit and an estimate. Mention these, but do not build them.'],
      c: ['key', 'value(position) = max over moves of −value(position after the move).'], on: ['player', 'rule'], o: { mem: { l: 'SEARCH', c: ['≤ 9! orders', '5 478 positions', 'cache → ms', 'result: draw'], hl: [1] } }, note: 'best = Math.max(best, -value(board after move, other mark))', m: ['MinimaxBot', '5 478 positions', '4 × 4'] },
    { tag: 'CASE', n: 'Tests', h: 'Which tests you name, and why these',
      p: ['Test per rule, not per method. A win in a row, a column and both diagonals: four tests that show every axis works. A draw with a full board. A win **with the ninth move**, which catches the wrong order of checks. A taken cell: the exception comes and the same player still has the turn. A move after the end: refused.',
        'Then the undo tests: undo a winning move and play on. And one with another size: five in a row on 6 × 6, to prove that no 3 is hidden in the code. All of them are written as a string of moves, `play("00 11 01 22 02")`, which makes a test a single line. Such a helper is worth the two minutes it takes, even in an interview.'],
      c: ['tip', 'A helper that plays a string of moves turns each test into one line.'], on: ['game', 'board', 'rule'], f: [['game', 'rule', 'good', 'tests']], note: 'checkEq(Status.X_WINS, play(3, 3, "00 11 01 22 02").status())', m: ['10 tests', '—', 'win on move 9'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked after the code runs',
      p: ['Good follow-ups show whether the split was right: for each, name the class that is added and the classes that stay untouched. If you have to change `Game` for a new win rule, something is in the wrong place.',
        'For the online version, think about where state lives. The server owns the `Game`, clients send only “row, column, expected move number”. The move number makes a repeated request harmless and shows that a client has an old view. One lock per game is plenty: two players produce hardly any contention.'],
      table: [['Follow-up', 'Answer'], ['Connect Four?', 'new move rule: a column instead of a cell; `LineRule(4)` stays'], ['Three players?', 'list of marks, turn = (i + 1) % size'], ['Play online?', 'server owns the game; move number for idempotency; lock per game'], ['Save and load?', 'store n, k and the moves, then replay'], ['Hint for the player?', 'ask the bot, do not play its move'], ['Spectators?', 'observer: `onMove(Move, Status)`']],
      c: ['tip', 'Answer each follow-up with “new class X, unchanged Y and Z”.'], on: ['rule', 'player'], dim: ['board'], note: 'open for new rules and players, closed in Game and Board', m: ['+1 class', '—', '—'] },
    { tag: 'RECAP', n: 'Rules', h: 'Tic-tac-toe on one page',
      p: ['The pattern of this round returns in every board game: a board that only stores, a rule that only decides, a player that only chooses, and a game that coordinates and guards.',
        'Next comes chess. The skeleton is the same, but each piece has its own way of moving, and a move can be illegal although the piece may go there.'],
      table: [['Decision', 'Reason'], ['`n` and `k` as parameters', 'other variants without new code'], ['guards before changes', 'no half-made move'], ['win check from the last move', 'O(k), any size'], ['win before draw', 'the ninth move can win'], ['`Deque<Move>`', 'undo, replay, saving'], ['`Player` interface', 'human, script and bot are equal']],
      c: ['key', 'Board stores, rule decides, player chooses, game coordinates.'], on: ['game', 'board', 'rule', 'player'], note: 'validate → place → win? → full? → next turn', m: ['4 + 3 types', 'O(k)', '—'] },
  ],
  code: { title: 'JAVA', name: 'TicTacToe.java', noviz: true, note: 'The complete design: board, win rule, players, game with undo, and tests that play strings of moves.', src: `import java.util.*;

enum Mark { X, O; Mark other() { return this == X ? O : X; } }
enum Status { RUNNING, X_WINS, O_WINS, DRAW }
record Move(int row, int col, Mark mark) {}

/** Stores marks. Knows nothing about turns or winning. */
class Board {
    final int size;
    private final Mark[][] cells;
    private int used;

    Board(int size) {
        if (size < 1) throw new IllegalArgumentException("size " + size);
        this.size = size;
        this.cells = new Mark[size][size];
    }
    boolean contains(int r, int c) { return r >= 0 && c >= 0 && r < size && c < size; }
    Mark at(int r, int c) { return cells[r][c]; }
    boolean isFull() { return used == size * size; }
    void place(Move m) { cells[m.row()][m.col()] = m.mark(); used++; }
    void clear(int r, int c) { cells[r][c] = null; used--; }

    @Override public String toString() {
        StringBuilder sb = new StringBuilder();
        for (Mark[] row : cells) {
            for (Mark m : row) sb.append(m == null ? "." : m).append(' ');
            sb.setLength(sb.length() - 1);
            sb.append('\\n');
        }
        return sb.toString().stripTrailing();
    }
}

interface WinRule { boolean wins(Board board, Move last); }

/** k in a row, counted outwards from the last move: O(k) for any board size. */
class LineRule implements WinRule {
    private static final int[][] AXES = {{0, 1}, {1, 0}, {1, 1}, {1, -1}};
    private final int k;
    LineRule(int k) { this.k = k; }

    public boolean wins(Board b, Move m) {
        for (int[] a : AXES)
            if (1 + count(b, m, a[0], a[1]) + count(b, m, -a[0], -a[1]) >= k) return true;
        return false;
    }
    private int count(Board b, Move m, int dr, int dc) {
        int n = 0, r = m.row() + dr, c = m.col() + dc;
        while (b.contains(r, c) && b.at(r, c) == m.mark()) { n++; r += dr; c += dc; }
        return n;
    }
}

/** Coordinates: turn, status, history. The only class that changes the board. */
class Game {
    private final Board board;
    private final WinRule rule;
    private final Deque<Move> history = new ArrayDeque<>();
    private Mark turn = Mark.X;
    private Status status = Status.RUNNING;

    Game(int size, WinRule rule) { this.board = new Board(size); this.rule = rule; }
    Board board() { return board; }
    Mark turn() { return turn; }
    Status status() { return status; }

    Status play(int row, int col) {
        if (status != Status.RUNNING) throw new IllegalStateException("game is over: " + status);
        if (!board.contains(row, col)) throw new IllegalArgumentException("outside: " + row + "," + col);
        if (board.at(row, col) != null) throw new IllegalStateException("taken: " + row + "," + col);
        Move m = new Move(row, col, turn);          // all guards passed, now change
        board.place(m);
        history.push(m);
        if (rule.wins(board, m)) status = turn == Mark.X ? Status.X_WINS : Status.O_WINS;
        else if (board.isFull()) status = Status.DRAW;
        turn = turn.other();
        return status;
    }
    void undo() {
        if (history.isEmpty()) throw new IllegalStateException("nothing to undo");
        Move m = history.pop();
        board.clear(m.row(), m.col());
        turn = m.mark();
        status = Status.RUNNING;
    }
}

interface Player { int[] next(Board board, Mark mine); }

class FirstFreeBot implements Player {
    public int[] next(Board b, Mark mine) {
        for (int r = 0; r < b.size; r++)
            for (int c = 0; c < b.size; c++) if (b.at(r, c) == null) return new int[] {r, c};
        throw new IllegalStateException("board is full");
    }
}
class ScriptedPlayer implements Player {
    private final Iterator<int[]> cells;
    ScriptedPlayer(int[]... cells) { this.cells = List.of(cells).iterator(); }
    public int[] next(Board b, Mark mine) { return cells.next(); }
}

public class TicTacToe {
    static Status run(Game g, Map<Mark, Player> players) {
        while (g.status() == Status.RUNNING) {
            int[] cell = players.get(g.turn()).next(g.board(), g.turn());
            g.play(cell[0], cell[1]);
        }
        return g.status();
    }

    static Game play(int size, int k, String moves) {
        Game g = new Game(size, new LineRule(k));
        for (String m : moves.split(" ")) g.play(m.charAt(0) - '0', m.charAt(1) - '0');
        return g;
    }
    static int tests = 0;
    static void checkEq(Object want, Object got, String what) {
        if (!want.equals(got)) throw new AssertionError(what + ": want " + want + ", got " + got);
        tests++;
    }
    static String error(Runnable r) {
        try { r.run(); return "none"; } catch (RuntimeException e) { return e.getClass().getSimpleName() + ": " + e.getMessage(); }
    }

    public static void main(String[] args) {
        Game g = new Game(3, new LineRule(3));
        Status end = run(g, Map.of(
                Mark.X, new ScriptedPlayer(new int[] {1, 1}, new int[] {2, 0}, new int[] {1, 2}, new int[] {1, 0}),
                Mark.O, new FirstFreeBot()));
        System.out.println(g.board());
        System.out.println(end);

        System.out.println("-- illegal moves");
        System.out.println(error(() -> g.play(2, 2)));
        Game h = play(3, 3, "00 11");
        System.out.println(error(() -> h.play(1, 1)) + ", still " + h.turn());
        System.out.println(error(() -> h.play(3, 0)));

        System.out.println("-- undo the winning move");
        g.undo();
        System.out.println(g.status() + ", turn " + g.turn());

        checkEq(Status.X_WINS, play(3, 3, "00 10 01 11 02").status(), "row");
        checkEq(Status.O_WINS, play(3, 3, "00 01 10 11 22 21").status(), "column");
        checkEq(Status.X_WINS, play(3, 3, "00 01 11 02 22").status(), "diagonal");
        checkEq(Status.X_WINS, play(3, 3, "02 01 11 00 20").status(), "anti-diagonal");
        checkEq(Status.DRAW, play(3, 3, "00 01 02 11 10 12 21 20 22").status(), "draw");
        checkEq(Status.X_WINS, play(3, 3, "00 01 02 10 11 12 21 20 22").status(), "win with the ninth move");
        checkEq(Status.RUNNING, play(6, 5, "00 10 01 11 02 12 03 13").status(), "four are not five");
        checkEq(Status.X_WINS, play(6, 5, "00 10 01 11 03 13 04 14 02").status(), "gap closed in the middle");
        System.out.println(tests + " tests passed");
    }
}
`, out: `O O O
. X X
X . .
O_WINS
-- illegal moves
IllegalStateException: game is over: O_WINS
IllegalStateException: taken: 1,1, still X
IllegalArgumentException: outside: 3,0
-- undo the winning move
RUNNING, turn O
8 tests passed` },
  codes: [
    { title: 'JAVA', name: 'PerfectBot.java', noviz: true, note: 'O(1) win counters with undo, and a minimax bot that is played against every possible opponent. The cache holds the 4 520 unfinished positions; with the 958 finished ones these are the 5 478 from the text.', src: `import java.util.*;

/** k == n only: +1 for X, -1 for O in every line a cell belongs to. */
class CounterBoard {
    final int n;
    final int[] cells;                 // 1 = X, -1 = O, 0 = empty
    private final int[] rows, cols;
    private int diag, anti, used;

    CounterBoard(int n) { this.n = n; cells = new int[n * n]; rows = new int[n]; cols = new int[n]; }

    /** Puts (d = +1/-1) a mark and says whether it completes a line. */
    boolean place(int cell, int d) {
        cells[cell] = d; used++;
        return add(cell, d);
    }
    void undo(int cell) {
        int d = cells[cell];
        cells[cell] = 0; used--;
        add(cell, -d);                 // the counters are a second truth: keep them in step
    }
    private boolean add(int cell, int d) {
        int r = cell / n, c = cell % n;
        rows[r] += d; cols[c] += d;
        if (r == c) diag += d;
        if (r + c == n - 1) anti += d;
        return Math.abs(rows[r]) == n || Math.abs(cols[c]) == n
            || (r == c && Math.abs(diag) == n) || (r + c == n - 1 && Math.abs(anti) == n);
    }
    boolean isFull() { return used == n * n; }
}

class MinimaxBot {
    private final Map<String, Integer> cache = new HashMap<>();

    int positions() { return cache.size(); }

    /** Best guaranteed result for the player to move: 1 win, 0 draw, -1 loss. */
    int value(CounterBoard b, int me) {
        if (b.isFull()) return 0;
        String key = Arrays.toString(b.cells);
        Integer known = cache.get(key);
        if (known != null) return known;
        int best = -1;
        for (int c = 0; c < b.cells.length; c++) {
            if (b.cells[c] != 0) continue;
            int v = b.place(c, me) ? 1 : -value(b, -me);
            b.undo(c);
            best = Math.max(best, v);
        }
        cache.put(key, best);
        return best;
    }
    int choose(CounterBoard b, int me) {
        int best = -2, cell = -1;
        for (int c = 0; c < b.cells.length; c++) {
            if (b.cells[c] != 0) continue;
            int v = b.place(c, me) ? 1 : -value(b, -me);
            b.undo(c);
            if (v > best) { best = v; cell = c; }
        }
        return cell;
    }
}

public class PerfectBot {
    static int won, drawn, lost;

    /** The bot plays its one move; the opponent tries every possible answer. */
    static void against(MinimaxBot bot, CounterBoard b, int turn, int botMark) {
        if (b.isFull()) { drawn++; return; }
        if (turn == botMark) {
            int c = bot.choose(b, turn);
            if (b.place(c, turn)) won++; else against(bot, b, -turn, botMark);
            b.undo(c);
        } else {
            for (int c = 0; c < b.cells.length; c++) {
                if (b.cells[c] != 0) continue;
                if (b.place(c, turn)) lost++; else against(bot, b, -turn, botMark);
                b.undo(c);
            }
        }
    }

    public static void main(String[] args) {
        MinimaxBot bot = new MinimaxBot();
        System.out.println("value of the empty board: " + bot.value(new CounterBoard(3), 1));
        System.out.println("positions searched: " + bot.positions());

        CounterBoard b = new CounterBoard(3);
        b.place(0, 1); b.place(4, -1); b.place(1, 1);         // X X . / . O . / . . .
        System.out.println("O must block at cell " + bot.choose(b, -1));

        against(bot, new CounterBoard(3), 1, 1);
        System.out.println("bot starts:   won " + won + ", drawn " + drawn + ", lost " + lost);
        won = drawn = lost = 0;
        against(bot, new CounterBoard(3), 1, -1);
        System.out.println("bot is second: won " + won + ", drawn " + drawn + ", lost " + lost);
    }
}
`, out: `value of the empty board: 0
positions searched: 4520
O must block at cell 2
bot starts:   won 99, drawn 2, lost 0
bot is second: won 498, drawn 183, lost 0` },
  ],
  quiz: [
    ['Which cells must a win check look at after a move?', ['All cells of the board', 'Only the lines through the last cell', 'Only the diagonals', 'Only the row of the last cell'], 1, 'Before the move nobody had won, so a new line contains the last cell.'],
    ['Why is the win tested before the full board?', ['It is faster', 'The last free cell can complete a line', 'isFull() throws after a win', 'The turn changes in between'], 1, 'The ninth move can win; otherwise a draw is reported.'],
    ['When do the O(1) counters fail?', ['For k < n', 'For n > 3', 'If O starts', 'On the diagonals'], 0, 'A sum over a whole line says nothing about k neighbours.'],
  ],
  cheat: ['`Board` stores, `WinRule` decides, `Player` chooses, `Game` coordinates.', 'Guards first: game running → on the board → empty; then change.', 'Win check from the last move: four axes, both directions, `>= k`.', 'Win before draw; the last move can be both.', 'O(1) counters (+1/−1) only for `k == n`; undo must update them.', 'Undo = pop the move, clear the cell, status `RUNNING`, turn back.', 'Minimax: `max(−value(after move))`; 3 × 3 is a draw.'],
}),
'lld-chess': lesson({
  min: 32,
  learn: ['Cut the scope of chess so that it fits into 45 minutes', 'Model pieces as data plus movement instead of a deep class tree', 'Separate “the piece can go there” from “the move is legal”', 'Detect check, mate and stalemate with one method', 'Handle castling, en passant and promotion as special moves', 'Make and undo moves, and prove the rules with perft numbers'],
  met: ['Class', 'Question it answers', 'Risk'],
  boxes: [['game', 'Game', 'play', 'turn, legality, status'], ['board', 'Board', 'grid', '8 × 8, who attacks what'], ['piece', 'Piece + Kind', 'layers', 'how it moves'], ['move', 'Move', 'route', 'from, to, promotion'], ['hist', 'History', 'clock', 'what undo needs'], ['test', 'Perft', 'check', 'count all move orders']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'STATE', c: ['start position'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Design chess”: many rules, little time',
      p: ['Chess has six kinds of pieces, three special moves, check, mate, stalemate and several kinds of draw. Nobody can write all that in 45 minutes, and the interviewer knows it. What they want to see: do you find a structure into which each of these rules fits **later**, and do you get the core running: move pieces, refuse illegal moves, recognise check and mate?',
        'The hard idea is not the movement of the knight. It is that a move may be geometrically fine and yet illegal, because it leaves your own king in check. Where this check lives decides whether the design stays simple. This lesson builds the full rules in about 200 lines and proves them with published numbers.'],
      c: ['key', 'Two levels: a piece knows where it can go, the game knows whether it may.'], on: ['game', 'board', 'piece', 'move'], note: 'Kind → candidate squares      Game → legal moves', m: ['Game', 'what is legal?', 'too much scope'], hub: [['sys', 'lld-chess']] },
    { tag: 'CONCEPT', n: 'Scope', h: 'What you build now, what you only leave room for',
      p: ['Build first: board, six kinds of movement, turns, captures, check, mate, stalemate. Leave room for: castling, en passant, promotion. Say, but do not build: clocks, draw by threefold repetition and the fifty-move rule, resignation, notation, an engine, online play. State this split aloud and ask whether the interviewer wants it differently.',
        'Then order the work so that you can stop at any moment. After 15 minutes pieces move on a board. After 25 minutes turns and captures work. After 35 minutes check and mate are there. A design in which nothing runs until castling is complete is a bad plan, even if the class diagram is beautiful.'],
      table: [['Now', 'Leave room', 'Only mention'], ['movement, turns, captures', 'castling', 'clocks'], ['check and mate', 'en passant', 'threefold repetition'], ['stalemate, undo', 'promotion', 'engine, online play']],
      c: ['tip', 'Plan the order so that something runs after 15 minutes.'], on: ['game', 'board'], note: '15 min: moves · 25 min: turns · 35 min: mate', m: ['—', '—', 'nothing runs'] },
    { tag: 'CONCEPT', n: 'Entities', h: 'Square, Piece, Move are values; Board and Game have state',
      p: ['`record Square(int file, int rank)` gives you `equals` for free, and with it `contains` and map keys. `record Piece(Color color, Kind kind)` has **no position**: the position is the place in the board’s array. If the piece also stored it, you would have the same fact twice, and every move would have to change both. `record Move(Square from, Square to, Kind promotion)` is what players exchange.',
        '`Board` knows 64 cells and answers “which squares does this piece reach?” and “is this square attacked by white?”. `Game` knows whose turn it is, what happened before, and which moves are legal. The history does not belong to the board: castling depends on whether the king has *ever* moved, and that cannot be seen from the position.'],
      c: ['key', 'A piece without a position: the board is the only place that knows where it stands.'], on: ['piece', 'move', 'board', 'game'], f: [['board', 'piece', 'good', 'holds'], ['game', 'board', 'good', 'owns']], o: { mem: { l: 'VALUES', c: ['Square(4, 1) = e2', 'Piece(WHITE, PAWN)', 'Move(e2, e4, null)'], hl: [] } }, note: 'Piece[][] cells = new Piece[8][8];   // null = empty', m: ['Board', 'who stands where?', 'position twice'] },
    { tag: 'TRADE-OFF', n: 'Inheritance?', h: 'Six subclasses or one enum with data',
      p: ['The textbook answer is `abstract class Piece` with `King`, `Queen`, `Rook` … and an overridden `moves(board, from)`. That is correct polymorphism and a good answer. Look at the bodies, though: queen, rook and bishop differ only in their directions, king and knight only in their offsets. Five of six classes would have the same code with other numbers.',
        'So put the difference into **data**: `enum Kind` with a list of steps and a flag “slides or not”. Only the pawn is truly different and gets its own code. A third variant is composition: `Piece` has a `Movement` strategy. Then fairy-chess pieces are one more object. Choose one and give the reason; the wrong choice is only a `switch` on the piece type scattered over several classes.'],
      table: [['Variant', 'Good', 'Weak'], ['subclass per piece', 'familiar, one place per rule', 'five nearly equal classes, promotion replaces objects'], ['enum with data', 'short, no duplication', 'pawn is an exception'], ['`Movement` strategy', 'new pieces at run time', 'more types'], ['`switch` everywhere', '—', 'every new piece changes many files']],
      c: ['key', 'If subclasses differ only in numbers, make them data.'], on: ['piece'], o: { mem: { l: 'KIND', c: ['ROOK slides ↔↕', 'BISHOP slides ⤡⤢', 'QUEEN slides all 8', 'KING steps all 8', 'KNIGHT jumps', 'PAWN: own code'], hl: [5] } }, note: 'QUEEN(true, ALL)   KING(false, ALL)   KNIGHT(false, JUMPS)', m: ['Kind', 'how does it move?', '6 × same code'] },
    { tag: 'CONCEPT', n: 'Reach', h: 'Movement: walk until something is in the way',
      p: ['For each step `(df, dr)` of the kind, go one square further. Outside the board: stop. Empty: add the square; a sliding piece goes on, a stepping one stops. Occupied: add the square, because it may be captured or is protected, and stop. That is one loop for five kinds of pieces. The game later removes squares with a piece of its own colour.',
        'The pawn is irregular in every respect: it moves forward but captures diagonally, may go two squares from its first rank, and its direction depends on the colour. Therefore “squares a pawn moves to” and “squares a pawn attacks” are two different sets. Mixing them up is the most frequent mistake in this exercise: a king could then not step in front of a pawn.'],
      c: ['warn', 'A pawn attacks other squares than those it moves to. Keep two methods.'], on: ['piece', 'board'], f: [['piece', 'board', 'good', 'reach']], o: { mem: { l: 'ROOK ON a1, OWN PAWN a3', c: ['a2 ✓', 'a3 stop', 'b1 ✓', 'c1 ✓', '…'], hl: [1] } }, note: 'do { sq = sq.plus(step); if (outside) break; out.add(sq); } while (slides && at(sq) == null);', m: ['Board', 'what is reached?', 'pawn attacks'] },
    { tag: 'PROBLEM', n: 'Pinned piece', h: 'The knight may jump there, but the king would die',
      p: ['White king e1, white knight e2, black rook e8. The knight on e2 has several squares by its movement, yet **no** legal move: as soon as it leaves the e-file, the rook attacks the king. The knight cannot know this. If you put this test into the class `Knight`, you must put it into every piece, and each needs to know the king, the opponent and the whole board.',
        'Attempts to calculate it directly become complicated: pins, double check, blocking, capturing the attacker, and the rare case in which en passant removes *two* pieces from one rank and uncovers the king. Each special case is another place for a mistake. You want one rule that covers them all.'],
      c: ['warn', 'Do not teach every piece about the king. Legality is not a property of movement.'], on: ['game'], bad: ['piece'], o: { mem: { l: 'e-FILE', c: ['e8: black rook', 'e7 … e3 empty', 'e2: white knight (pinned)', 'e1: white king'], hl: [2] } }, note: 'knight e2 → c3 ?   by movement yes, by the rules no', m: ['Kind', 'where can it go?', 'pins'] },
    { tag: 'SOLUTION', n: 'Try and look', h: 'Legal = make the move, look at the king, take it back',
      p: ['One rule covers all cases: carry out the move on the board, ask `attacked(king, opponent)`, take the move back. If the king is attacked, the move is illegal. Pins, double check, blocking, capturing, king moves next to the other king and the curious en passant case all fall out of this without extra code.',
        'The price is time: about 30 to 40 candidate moves per position, each with one attack check. That is a few microseconds and irrelevant for a game between people. Only an engine that examines millions of positions calculates pins in advance. In the interview say exactly that: correct and simple first, fast only when a number demands it.'],
      c: ['key', 'make(move) → is my king attacked? → undo(). One rule instead of ten special cases.'], on: ['game', 'board', 'hist'], f: [['game', 'board', 'good', 'make / undo']], o: { mem: { l: 'legalMoves()', c: ['candidates', '→ make', '→ king attacked?', '→ undo', '→ keep or drop'], hl: [2] } }, note: 'make(m); if (!inCheck(mover)) legal.add(m); undo();', m: ['Game', 'is it legal?', 'cost: ~35 trials'] },
    { tag: 'THEORY', n: 'Mate', h: 'Check, mate and stalemate are two yes/no questions',
      p: ['With `legalMoves()` the end of the game needs no further rules. Question one: is my king attacked? Question two: do I have a legal move? Attacked and no move: **checkmate**. Not attacked and no move: **stalemate**, a draw. Attacked and a move: check. Neither: go on. You never have to look for “can the king flee, can someone block, can someone capture”.',
        'Many solutions compute mate by testing only the squares around the king. That reports mate when a bishop could step between, and it is the first thing an interviewer will try. The table of two booleans is complete, because `legalMoves()` contains all ways out at once.'],
      table: [['King attacked', 'Legal move exists', 'Status'], ['yes', 'no', 'CHECKMATE'], ['no', 'no', 'STALEMATE'], ['yes', 'yes', 'CHECK'], ['no', 'yes', 'RUNNING']],
      c: ['warn', 'No squares left for the king is not mate: somebody may block or capture.'], on: ['game'], f: [['game', 'board', 'data', 'attacked?']], note: 'legalMoves().isEmpty() ? (inCheck ? CHECKMATE : STALEMATE) : (inCheck ? CHECK : RUNNING)', m: ['Game', 'is it over?', 'blocking forgotten'] },
    { tag: 'CASE', n: 'Special moves', h: 'Castling, en passant, promotion',
      p: ['**Castling** moves two pieces and depends on the past: neither the king nor that rook may have moved, the squares between are empty, the king is not in check and does not cross an attacked square. **En passant** captures a piece that is not on the target square, and only directly after the double step. **Promotion** replaces the pawn by a piece the player chooses.',
        'All three share one consequence: “clear `from`, fill `to`” is no longer the whole move. Keep the move object simple and let `make` handle the extras. The past needs just two values: which squares were ever touched (a `long` with 64 bits), and which square may be captured en passant right now. Castling then asks: are the bits of the king’s and the rook’s home still 0?'],
      c: ['key', 'A position is more than 64 cells: also turn, castling rights and the en passant square.'], on: ['move', 'hist', 'game'], o: { mem: { l: 'HIDDEN STATE', c: ['turn', 'touched: 64 bits', 'en passant: e3 or none'], hl: [1, 2] } }, note: '(touched & (bit(kingHome) | bit(rookHome))) == 0', m: ['Game', 'what happened before?', 'rights forgotten'] },
    { tag: 'SOLUTION', n: 'Undo', h: 'Undo: remember what cannot be calculated backwards',
      p: ['In tic-tac-toe the move alone was enough for undo. Here a move destroys information: the captured piece, the castling rights and the old en passant square. So `make` pushes a record `Done(move, moved, captured, capturedAt, touched, ep)`. `undo` puts back exactly these values. This is the command pattern in its compact form.',
        'The alternative is copying the whole board for every trial. It is simpler and immune to undo mistakes, at 64 references per trial; for an interview this is acceptable too. Decide knowingly: copying means safe and slower, undoing means fast and demanding a test. The test is easy: make and undo every legal move, and compare the position with the one before.'],
      c: ['tip', 'Store in the history precisely what the move destroys.'], on: ['hist', 'move'], f: [['hist', 'board', 'good', 'restores']], o: { mem: { l: 'Done', c: ['e5×d6 e.p.', 'moved: ♙', 'captured: ♟ on d5', 'touched, ep before'], hl: [2, 3] } }, note: 'record Done(Move move, Piece moved, Piece captured, Square capturedAt, long touched, Square ep) {}', m: ['History', 'how was it before?', 'lost rights'] },
    { tag: 'CONCEPT', n: 'API', h: 'What the outside sees: play, legalMoves, status',
      p: ['A user interface needs little: `legalMoves()` to highlight the targets, `play("e2e4")` to move, `status()` and `turn()` for display, `undo()`. `play` looks the text up among the legal moves and throws an `IllegalArgumentException` if it is not there. So there is exactly **one** definition of “legal”, used by the display, by the check and by a computer player.',
        'A separate `isValid(move)` with its own logic next to `legalMoves()` is a trap: two implementations of the same rule drift apart. Also do not hand out the mutable `Board`. Return pieces through `at(square)`, and lists as unmodifiable copies. Whoever wants to show the board does not need the right to change it.'],
      c: ['key', 'play() accepts exactly what legalMoves() lists. One rule, one place.'], on: ['game', 'move'], o: { mem: { l: 'PUBLIC API', c: ['legalMoves()', 'play("e2e4")', 'undo()', 'status()', 'turn()'], hl: [0] } }, note: 'legalMoves().stream().filter(m -> m.toString().equals(text)).findFirst().orElseThrow(…)', m: ['Game', 'may I?', 'rule twice'] },
    { tag: 'CASE', n: 'Perft', h: 'Perft: the test that finds every mistake in the rules',
      p: ['How do you prove that all rules are right? Count. *Perft(n)* is the number of all sequences of `n` legal moves from a position, and for well-known positions the numbers are published: from the start 20, 400, 8 902, 197 281. If your program gives 8 902 at depth 3, movement, captures and checks are very probably right. If it gives 8 901, one rule is missing somewhere.',
        'The start position hardly tests the special moves, so there are positions full of them: one famous position gives 48 and 2 039, because both sides can castle on both wings. The code tab checks four positions. In an interview you will not get that far, but the sentence “I would verify the move generator with perft” shows that you know how the profession does it.'],
      c: ['tip', 'Look for a number that somebody else has calculated. It is the strongest test there is.'], on: ['test', 'game'], f: [['test', 'game', 'good', 'counts']], o: { mem: { l: 'PERFT, START POSITION', c: ['1: 20', '2: 400', '3: 8 902', '4: 197 281'], hl: [2] } }, note: 'perft(d) = d == 0 ? 1 : sum over legal moves of perft(d - 1)', m: ['Perft', 'all rules right?', '±1 = a bug'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'Extensions and where they go',
      p: ['Nearly every follow-up adds a class or a field in `Game` and leaves movement alone. Practise naming the place at once: that is what the structure was made for.',
        'For online play the server is the only authority. The client may show legal moves, but the server checks again, because clients can be modified. The clock also runs on the server: with every move it subtracts the elapsed time, and it needs no thread per game, only one scheduled check at the time when the flag would fall.'],
      table: [['Follow-up', 'Where'], ['Clock', '`Clock` next to `Game`, time injected; flag fall = a further status'], ['Threefold repetition', '`Map<PositionKey, Integer>` in `Game`; the key includes turn, rights, e.p.'], ['Fifty-move rule', 'counter, reset by pawn moves and captures, saved in `Done`'], ['Computer player', '`Player.choose(game)` with minimax and alpha-beta on `legalMoves()`'], ['Save game', 'start position plus list of moves'], ['Other pieces', 'one more entry in `Kind`'], ['Millions of games', 'a game per actor or lock; the state is small']],
      c: ['tip', 'The key for a repetition is the whole position, not just the 64 cells.'], on: ['game', 'hist'], dim: ['piece'], note: '“new class Clock, Game gets one more status, Kind stays as it is”', m: ['Game', 'what is added?', '—'] },
    { tag: 'RECAP', n: 'Rules', h: 'Chess on one page',
      p: ['The core is a sentence: movement gives candidates, the game tries each one and keeps those after which its own king is safe. Everything else follows.',
        'Next comes snake and ladders, where the design work is in the opposite place: nearly no rules, but randomness that has to be testable.'],
      table: [['Decision', 'Reason'], ['piece without position', 'one truth: the board'], ['`Kind` with steps', 'five pieces, one loop'], ['pawn attacks ≠ pawn moves', 'king and check are right'], ['make – look – undo', 'all pins and special cases'], ['two questions for the end', 'mate and stalemate without extra rules'], ['`Done` record', 'restores what the move destroyed'], ['perft', 'proof by published numbers']],
      c: ['key', 'Reach is geometry, legality is the king’s safety. Never mix the two.'], on: ['game', 'board', 'piece', 'move', 'hist', 'test'], note: 'candidates → make → king safe? → undo → legal', m: ['6 types', '—', '—'] },
  ],
  code: { title: 'JAVA', name: 'PieceMoves.java', noviz: true, note: 'Step one of the interview: movement as data. Five kinds share one loop, the pawn has its own two methods.', src: `import java.util.*;

enum Color { WHITE, BLACK }

record Square(int file, int rank) {
    static Square of(String s) { return new Square(s.charAt(0) - 'a', s.charAt(1) - '1'); }
    boolean onBoard() { return file >= 0 && file < 8 && rank >= 0 && rank < 8; }
    Square plus(int df, int dr) { return new Square(file + df, rank + dr); }
    @Override public String toString() { return "" + (char) ('a' + file) + (rank + 1); }
}

enum Kind {
    KING(false, Steps.ALL), QUEEN(true, Steps.ALL), ROOK(true, Steps.STRAIGHT),
    BISHOP(true, Steps.DIAGONAL), KNIGHT(false, Steps.JUMPS), PAWN(false, new int[0][]);

    final boolean slides;
    final int[][] steps;
    Kind(boolean slides, int[][] steps) { this.slides = slides; this.steps = steps; }

    private static class Steps {
        static final int[][] STRAIGHT = {{0, 1}, {1, 0}, {0, -1}, {-1, 0}};
        static final int[][] DIAGONAL = {{1, 1}, {1, -1}, {-1, -1}, {-1, 1}};
        static final int[][] ALL = {{0, 1}, {1, 0}, {0, -1}, {-1, 0}, {1, 1}, {1, -1}, {-1, -1}, {-1, 1}};
        static final int[][] JUMPS = {{1, 2}, {2, 1}, {2, -1}, {1, -2}, {-1, -2}, {-2, -1}, {-2, 1}, {-1, 2}};
    }
}
record Piece(Color color, Kind kind) {}

class Board {
    private final Piece[][] cells = new Piece[8][8];
    Piece at(Square s) { return cells[s.file()][s.rank()]; }
    Board put(String square, Color c, Kind k) {
        Square s = Square.of(square);
        cells[s.file()][s.rank()] = new Piece(c, k);
        return this;
    }

    /** Squares the piece attacks: own pieces are included, since they are protected. */
    Set<String> attacks(String from) {
        Square start = Square.of(from);
        Piece p = at(start);
        Set<String> out = new TreeSet<>();
        if (p.kind() == Kind.PAWN) {
            int dir = p.color() == Color.WHITE ? 1 : -1;
            for (int df : new int[] {-1, 1}) if (start.plus(df, dir).onBoard()) out.add(start.plus(df, dir).toString());
            return out;
        }
        for (int[] step : p.kind().steps) {
            Square s = start;
            do {
                s = s.plus(step[0], step[1]);
                if (!s.onBoard()) break;
                out.add(s.toString());
            } while (p.kind().slides && at(s) == null);
        }
        return out;
    }

    /** Candidate moves: by geometry only, the king's safety is not considered here. */
    Set<String> moves(String from) {
        Square start = Square.of(from);
        Piece p = at(start);
        Set<String> out = new TreeSet<>();
        for (String s : attacks(from)) {
            Piece target = at(Square.of(s));
            boolean enemy = target != null && target.color() != p.color();
            if (p.kind() == Kind.PAWN ? enemy : target == null || enemy) out.add(s);
        }
        if (p.kind() == Kind.PAWN) {                       // forward: only onto empty squares
            int dir = p.color() == Color.WHITE ? 1 : -1, home = p.color() == Color.WHITE ? 1 : 6;
            Square one = start.plus(0, dir), two = start.plus(0, 2 * dir);
            if (one.onBoard() && at(one) == null) {
                out.add(one.toString());
                if (start.rank() == home && at(two) == null) out.add(two.toString());
            }
        }
        return out;
    }
}

public class PieceMoves {
    public static void main(String[] args) {
        Board b = new Board()
                .put("a1", Color.WHITE, Kind.ROOK).put("a3", Color.WHITE, Kind.PAWN)
                .put("e2", Color.WHITE, Kind.PAWN).put("d3", Color.BLACK, Kind.BISHOP)
                .put("e1", Color.WHITE, Kind.KING).put("g1", Color.WHITE, Kind.KNIGHT);

        System.out.println("rook a1   " + b.moves("a1"));
        System.out.println("knight g1 " + b.moves("g1"));
        System.out.println("king e1   " + b.moves("e1"));
        System.out.println("bishop d3 " + b.moves("d3"));
        System.out.println("pawn e2 moves   " + b.moves("e2"));
        System.out.println("pawn e2 attacks " + b.attacks("e2"));

        Board empty = new Board().put("d4", Color.WHITE, Kind.QUEEN);
        System.out.println("queen on an empty board: " + empty.moves("d4").size());
        Board corner = new Board().put("a1", Color.WHITE, Kind.KNIGHT);
        System.out.println("knight in the corner:    " + corner.moves("a1"));
    }
}
`, out: `rook a1   [a2, b1, c1, d1]
knight g1 [f3, h3]
king e1   [d1, d2, f1, f2]
bishop d3 [a6, b1, b5, c2, c4, e2, e4, f5, g6, h7]
pawn e2 moves   [d3, e3, e4]
pawn e2 attacks [d3, f3]
queen on an empty board: 27
knight in the corner:    [b3, c2]` },
  codes: [
    { title: 'JAVA', name: 'ChessGame.java', noviz: true, note: 'All rules of movement: legality by trial, castling, en passant, promotion, mate and stalemate, undo. Verified against published perft numbers.', src: `import java.util.*;

enum Color { WHITE, BLACK; Color other() { return this == WHITE ? BLACK : WHITE; } }
enum Status { RUNNING, CHECK, CHECKMATE, STALEMATE }

record Square(int file, int rank) {
    boolean onBoard() { return file >= 0 && file < 8 && rank >= 0 && rank < 8; }
    Square plus(int df, int dr) { return new Square(file + df, rank + dr); }
    long bit() { return 1L << (rank * 8 + file); }
    @Override public String toString() { return "" + (char) ('a' + file) + (rank + 1); }
}

enum Kind {
    KING('k', false, "0 1,1 0,0 -1,-1 0,1 1,1 -1,-1 -1,-1 1"), QUEEN('q', true, KING.text),
    ROOK('r', true, "0 1,1 0,0 -1,-1 0"), BISHOP('b', true, "1 1,1 -1,-1 -1,-1 1"),
    KNIGHT('n', false, "1 2,2 1,2 -1,1 -2,-1 -2,-2 -1,-2 1,-1 2"), PAWN('p', false, "");

    final char letter; final boolean slides; final String text; final int[][] steps;
    Kind(char letter, boolean slides, String text) {
        this.letter = letter; this.slides = slides; this.text = text;
        this.steps = text.isEmpty() ? new int[0][] : Arrays.stream(text.split(","))
                .map(s -> Arrays.stream(s.split(" ")).mapToInt(Integer::parseInt).toArray()).toArray(int[][]::new);
    }
    static Kind of(char c) { for (Kind k : values()) if (k.letter == c) return k; throw new IllegalArgumentException("" + c); }
}
record Piece(Color color, Kind kind) {}
record Move(Square from, Square to, Kind promotion) {
    @Override public String toString() { return "" + from + to + (promotion == null ? "" : promotion.letter); }
}

class Board {
    private final Piece[][] cells = new Piece[8][8];
    Piece at(Square s) { return cells[s.file()][s.rank()]; }
    void set(Square s, Piece p) { cells[s.file()][s.rank()] = p; }

    List<Square> squaresOf(Color c) {
        List<Square> out = new ArrayList<>(16);
        for (int f = 0; f < 8; f++) for (int r = 0; r < 8; r++)
            if (cells[f][r] != null && cells[f][r].color() == c) out.add(new Square(f, r));
        return out;
    }
    List<Square> attacksFrom(Square from) {
        Piece p = at(from);
        List<Square> out = new ArrayList<>();
        if (p.kind() == Kind.PAWN) {
            int dir = p.color() == Color.WHITE ? 1 : -1;
            for (int df = -1; df <= 1; df += 2) if (from.plus(df, dir).onBoard()) out.add(from.plus(df, dir));
            return out;
        }
        for (int[] step : p.kind().steps) {
            Square s = from;
            do {
                s = s.plus(step[0], step[1]);
                if (!s.onBoard()) break;
                out.add(s);
            } while (p.kind().slides && at(s) == null);
        }
        return out;
    }
    boolean attacked(Square target, Color by) {
        for (Square s : squaresOf(by)) if (attacksFrom(s).contains(target)) return true;
        return false;
    }
    Square kingOf(Color c) {
        for (Square s : squaresOf(c)) if (at(s).kind() == Kind.KING) return s;
        throw new IllegalStateException("no king");
    }
}

class Game {
    static final String START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";
    private record Done(Move move, Piece moved, Piece captured, Square capturedAt, long touched, Square ep) {}

    private final Board board = new Board();
    private final Deque<Done> done = new ArrayDeque<>();
    private Color turn;
    private long touched;              // squares any move started from or went to: castling rights
    private Square ep;                 // square behind a pawn that has just moved two squares

    Game(String placement, Color turn) {
        this.turn = turn;
        int f = 0, r = 7;
        for (char c : placement.toCharArray()) {
            if (c == '/') { r--; f = 0; }
            else if (Character.isDigit(c)) f += c - '0';
            else board.set(new Square(f++, r), new Piece(Character.isUpperCase(c) ? Color.WHITE : Color.BLACK, Kind.of(Character.toLowerCase(c))));
        }
    }
    Color turn() { return turn; }
    private boolean inCheck(Color c) { return board.attacked(board.kingOf(c), c.other()); }

    /** Candidates by movement, filtered by one rule: my king must be safe afterwards. */
    List<Move> legalMoves() {
        Color mover = turn;
        List<Move> legal = new ArrayList<>();
        for (Square from : board.squaresOf(mover))
            for (Move m : candidates(from)) {
                make(m);
                if (!inCheck(mover)) legal.add(m);
                undo();
            }
        return legal;
    }
    Status status() {
        boolean check = inCheck(turn), stuck = legalMoves().isEmpty();
        return stuck ? (check ? Status.CHECKMATE : Status.STALEMATE) : (check ? Status.CHECK : Status.RUNNING);
    }
    Game play(String... texts) {
        for (String t : texts)
            make(legalMoves().stream().filter(m -> m.toString().equals(t)).findFirst()
                    .orElseThrow(() -> new IllegalArgumentException("illegal move " + t + " for " + turn)));
        return this;
    }

    private List<Move> candidates(Square from) {
        Piece p = board.at(from);
        List<Move> out = new ArrayList<>();
        for (Square to : board.attacksFrom(from)) {
            Piece t = board.at(to);
            boolean enemy = t != null && t.color() != p.color();
            if (p.kind() == Kind.PAWN) { if (enemy || to.equals(ep)) pawnMove(out, from, to); }
            else if (t == null || enemy) out.add(new Move(from, to, null));
        }
        if (p.kind() == Kind.PAWN) {
            int dir = p.color() == Color.WHITE ? 1 : -1;
            Square one = from.plus(0, dir), two = from.plus(0, 2 * dir);
            if (board.at(one) == null) {
                pawnMove(out, from, one);
                if (from.rank() == (dir == 1 ? 1 : 6) && board.at(two) == null) out.add(new Move(from, two, null));
            }
        }
        if (p.kind() == Kind.KING) { castle(out, from, p.color(), 7, 1); castle(out, from, p.color(), 0, -1); }
        return out;
    }
    private void pawnMove(List<Move> out, Square from, Square to) {
        if (to.rank() != 0 && to.rank() != 7) out.add(new Move(from, to, null));
        else for (Kind k : List.of(Kind.QUEEN, Kind.ROOK, Kind.BISHOP, Kind.KNIGHT)) out.add(new Move(from, to, k));
    }
    private void castle(List<Move> out, Square king, Color c, int rookFile, int dir) {
        Square rook = new Square(rookFile, king.rank());
        if (king.file() != 4 || king.rank() != (c == Color.WHITE ? 0 : 7)) return;
        if ((touched & (king.bit() | rook.bit())) != 0 || !new Piece(c, Kind.ROOK).equals(board.at(rook))) return;
        for (int f = 4 + dir; f != rookFile; f += dir) if (board.at(new Square(f, king.rank())) != null) return;
        if (inCheck(c) || board.attacked(king.plus(dir, 0), c.other())) return;
        out.add(new Move(king, king.plus(2 * dir, 0), null));          // the target square is checked by the trial
    }

    private void make(Move m) {
        Piece p = board.at(m.from());
        boolean pawn = p.kind() == Kind.PAWN;
        Square victim = pawn && m.to().equals(ep) ? new Square(m.to().file(), m.from().rank()) : m.to();
        done.push(new Done(m, p, board.at(victim), victim, touched, ep));
        board.set(victim, null);
        board.set(m.from(), null);
        board.set(m.to(), m.promotion() == null ? p : new Piece(p.color(), m.promotion()));
        if (castling(p, m)) moveRook(m, false);
        touched |= m.from().bit() | m.to().bit();
        ep = pawn && Math.abs(m.to().rank() - m.from().rank()) == 2 ? new Square(m.from().file(), (m.from().rank() + m.to().rank()) / 2) : null;
        turn = turn.other();
    }
    void undo() {
        Done d = done.pop();
        if (castling(d.moved(), d.move())) moveRook(d.move(), true);
        board.set(d.move().to(), null);
        board.set(d.move().from(), d.moved());
        board.set(d.capturedAt(), d.captured());
        touched = d.touched();
        ep = d.ep();
        turn = turn.other();
    }
    private boolean castling(Piece p, Move m) { return p.kind() == Kind.KING && Math.abs(m.to().file() - m.from().file()) == 2; }
    private void moveRook(Move m, boolean back) {
        boolean kingSide = m.to().file() == 6;
        Square corner = new Square(kingSide ? 7 : 0, m.to().rank()), inner = new Square(kingSide ? 5 : 3, m.to().rank());
        board.set(back ? corner : inner, board.at(back ? inner : corner));
        board.set(back ? inner : corner, null);
    }

    /** Number of all sequences of legal moves of this length. */
    long perft(int depth) {
        if (depth == 0) return 1;
        long n = 0;
        for (Move m : legalMoves()) { make(m); n += perft(depth - 1); undo(); }
        return n;
    }
}

public class ChessGame {
    static void check(String name, long want, long got) {
        System.out.println((want == got ? "ok   " : "FAIL ") + name + " = " + got);
    }
    public static void main(String[] args) {
        Game g = new Game(Game.START, Color.WHITE);
        System.out.println("first moves: " + g.legalMoves().size() + ", status " + g.status());
        g.play("f2f3", "e7e5", "g2g4", "d8h4");
        System.out.println("fool's mate: " + g.status() + ", " + g.turn() + " is lost");
        g.undo();
        System.out.println("after undo:  " + g.status() + ", turn " + g.turn());

        Game pinned = new Game("4r2k/8/8/8/8/8/4N3/4K3", Color.WHITE);
        try { pinned.play("e2c3"); } catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
        System.out.println("stalemate:   " + new Game("7k/5Q2/6K1/8/8/8/8/8", Color.BLACK).status());

        Game castle = new Game("4k3/8/8/8/8/8/8/R3K2R", Color.WHITE);
        System.out.println("castling:    " + castle.legalMoves().stream().map(Move::toString).filter(m -> m.equals("e1g1") || m.equals("e1c1")).sorted().toList());
        castle.play("h1h2", "e8d8", "h2h1", "d8e8");
        System.out.println("rook moved:  " + castle.legalMoves().stream().map(Move::toString).filter(m -> m.equals("e1g1") || m.equals("e1c1")).toList());

        check("start, depth 1", 20, new Game(Game.START, Color.WHITE).perft(1));
        check("start, depth 2", 400, new Game(Game.START, Color.WHITE).perft(2));
        check("start, depth 3", 8902, new Game(Game.START, Color.WHITE).perft(3));
        check("castling and captures, depth 2", 2039, new Game("r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R", Color.WHITE).perft(2));
        check("en passant and pins, depth 3", 2812, new Game("8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8", Color.WHITE).perft(3));
        check("promotions, depth 2", 1486, new Game("rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R", Color.WHITE).perft(2));
    }
}
`, out: `first moves: 20, status RUNNING
fool's mate: CHECKMATE, WHITE is lost
after undo:  RUNNING, turn BLACK
illegal move e2c3 for WHITE
stalemate:   STALEMATE
castling:    [e1c1, e1g1]
rook moved:  [e1c1]
ok   start, depth 1 = 20
ok   start, depth 2 = 400
ok   start, depth 3 = 8902
ok   castling and captures, depth 2 = 2039
ok   en passant and pins, depth 3 = 2812
ok   promotions, depth 2 = 1486` },
  ],
  quiz: [
    ['Where does the rule “my king must not be in check after the move” belong?', ['In every piece', 'In Square', 'In Game, as one test by trial', 'In the user interface'], 2, 'One rule in one place covers pins, blocks and all special moves.'],
    ['The player has no legal move and the king is not attacked. What is it?', ['Checkmate', 'Stalemate', 'Check', 'The opponent moves again'], 1, 'No move without check is a draw by stalemate.'],
    ['What must undo know beyond the move itself?', ['The captured piece, castling rights and the en passant square before', 'Nothing', 'Only the time', 'All previous boards'], 0, 'The move destroys this information; it cannot be calculated backwards.'],
  ],
  cheat: ['`Kind` = steps + slides; only the pawn needs its own code.', 'A piece has no position: the board is the only truth.', 'Pawn: attack squares ≠ move squares.', 'Legal = make → own king attacked? → undo.', 'No legal move: in check = mate, otherwise stalemate.', 'Position = 64 cells + turn + castling rights + en passant square.', '`Done` stores captured piece, its square and the old rights.', 'Perft from the start: 20, 400, 8 902, 197 281.'],
}),
'lld-snake-and-ladders': lesson({
  min: 25,
  learn: ['Model snakes and ladders as one concept: a jump', 'Validate a board once, so the game loop needs no special cases', 'Inject the die, so every game can be replayed in a test', 'Express house rules as data instead of ifs', 'Rotate players with a queue and produce a ranking', 'Compute the fewest throws with BFS and the average with probabilities'],
  met: ['Class', 'Knows', 'Risk'],
  boxes: [['game', 'Game', 'play', 'turns, ranking'], ['board', 'Board', 'grid', 'size and jumps'], ['dice', 'Dice', 'sparkle', 'interface: roll()'], ['rules', 'Rules', 'scale', 'exact finish, sixes']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 760, l: 'STATE', c: ['all players on 0'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Design snake and ladders”: nearly no rules, but randomness',
      p: ['Players take turns throwing a die and move from 1 to 100. A ladder takes them up, a snake down; whoever reaches 100 first wins. No decisions, no strategy, hence hardly any logic. That is why this question tests something else: can you deal with **chance** so that the code remains testable, and with the many **house rules** without a tangle of `if`s?',
        'Typical follow-ups: two dice, an exact throw to finish, another turn after a six, three sixes in a row, several winners, a board of any size, crocodiles and mines as new obstacles. In the end there is often an algorithmic question: what is the smallest number of throws? This lesson prepares a place for each of them.'],
      c: ['key', 'The die is a dependency like a database. Inject it.'], on: ['game', 'board', 'dice', 'rules'], note: 'Game(Board, Dice, Rules, players)', m: ['4 types', '?', '?'], hub: [['sys', 'lld-snake-ladder']] },
    { tag: 'CONCEPT', n: 'Scope', h: 'Settle the rules, because everyone knows different ones',
      p: ['Ask instead of assuming. Do players start on 0 (outside) or on 1? Must 100 be reached exactly, and what happens with a throw that is too high: stay, or bounce back? Is there another turn after a six? Does the game end with the first winner or go on for a ranking? May two players stand on the same square?',
        'Write the answers down as a small table of **rules** and separate it from the course of the game. The course is always the same: next player, throw, move, jump, finished? The rules are what changes from family to family. This separation is the entire design idea of the exercise, and it can be said in one sentence.'],
      table: [['Question', 'Our answer'], ['start', '0, outside the board'], ['finish', 'exact throw, otherwise stay (switchable)'], ['six', 'another throw (switchable)'], ['three sixes', 'the turn is void, back to its start'], ['end', 'ranking until one player is left'], ['same square', 'allowed']],
      c: ['tip', 'Ask about the exact finish first. Half of all test cases depend on it.'], on: ['rules'], note: 'record Rules(boolean exactFinish, boolean extraTurnOnSix) {}', m: ['Rules', 'the variants', 'silent assumption'] },
    { tag: 'CONCEPT', n: 'One jump', h: 'Snake and ladder are the same class',
      p: ['Beginners write `class Snake` with `head` and `tail` and `class Ladder` with `bottom` and `top`, two lists and two loops. But both do the same: whoever lands on `from` goes to `to`. The only difference is the sign. So there is `record Jump(int from, int to)`, and “snake” is a question about it: `to < from`.',
        'In the board the jumps become a `Map<Integer, Integer>`: O(1) per move, and at most one jump per square is guaranteed by the key. If later there are obstacles that behave *differently*, for example a mine that makes the player miss two turns, then a type with behaviour is justified. Up to then subclasses would be names without a difference.'],
      c: ['key', 'Two nouns with the same behaviour are one class.'], on: ['board'], o: { mem: { l: 'jumps', c: ['4 → 14', '9 → 31', '17 → 7', '62 → 19', '99 → 78'], hl: [2, 3, 4] } }, note: 'int land(int cell) { return jumps.getOrDefault(cell, cell); }', m: ['Board', 'where do I end up?', 'twin classes'] },
    { tag: 'PROBLEM', n: 'Bad boards', h: 'A board can be impossible, and then the game never ends',
      p: ['What if a snake begins on 100? Nobody can win. What if two jumps start on the same square? Then the second one silently overwrites the first in the map. What if a ladder ends where a snake begins, and that snake ends at the foot of the ladder? Then a loop `while (jumps.containsKey(cell))` runs forever. And six snakes in a row before the finish are a wall that no die can cross.',
        'All this can be checked **once, in the constructor**. After that a `Board` is valid by construction, and the game loop needs no precautions. For the wall there is a neat test: a breadth-first search from the start must reach the finish. The same search later answers the question about the fewest throws.'],
      c: ['warn', 'An unreachable finish is an endless loop in production, not a funny board.'], bad: ['board'], on: [], o: { mem: { l: 'INVALID', c: ['100 → 5', '4 → 14 and 4 → 30', '4 → 14 and 14 → 4', 'snakes on 94 … 99'], hl: [0, 1, 2, 3] } }, note: 'if (from == size) throw new IllegalArgumentException("jump on the finish");', m: ['Board', 'am I playable?', 'endless game'] },
    { tag: 'SOLUTION', n: 'Valid board', h: 'Validate in the constructor, forbid chains',
      p: ['`Board.of(size, jumps)` checks: `from` between 1 and `size − 1`, `to` between 1 and `size`, `from ≠ to`, no `from` twice, and no jump ends on the start of another. The last rule forbids **chains**, so one map lookup per move suffices and cycles are impossible. If the interviewer wants chains, resolve them in the constructor and store the final target.',
        'The map is copied with `Map.copyOf` and is immutable afterwards. So one board can be used by thousands of games at once without a lock. The exceptions carry the square in their text, `two jumps start on 4`, because whoever configures boards has to find the mistake in a file with fifty lines.'],
      c: ['key', 'Valid by construction: check once at the door, never again inside.'], on: ['board'], o: { mem: { l: 'Board (IMMUTABLE)', c: ['size = 100', 'jumps: Map.copyOf(…)', 'shared by all games'], hl: [2] } }, note: 'if (map.putIfAbsent(j.from(), j.to()) != null) throw …("two jumps start on " + j.from());', m: ['Board', 'valid or exception', '—'] },
    { tag: 'SOLUTION', n: 'Injected die', h: 'Dice is an interface with one method',
      p: ['`new Random()` inside `Game` makes every test a lottery. Instead `Game` receives a `Dice`: `interface Dice { int roll(); }`. In production this is `() -> random.nextInt(1, 7)`, in the test a queue of prepared throws. Now you can write down exactly the game you want to see: “6, 6, 6: the turn is void”.',
        'Two dice, a loaded die or a die with eight faces are further lambdas; `Game` notices nothing. For real play use one `Random` per game or `ThreadLocalRandom`; if money is involved, `SecureRandom`, whose numbers cannot be predicted from earlier ones. A stored **seed** makes a game repeatable: useful when a player complains and you want to see the same course again.'],
      c: ['key', 'Everything that differs from run to run comes from outside: die, clock, ids.'], on: ['dice', 'game'], f: [['dice', 'game', 'good', 'roll()']], o: { mem: { l: 'IMPLEMENTATIONS', c: ['random.nextInt(1, 7)', 'two dice: sum', 'scripted: 6, 6, 6', 'seeded: replay'], hl: [2] } }, note: 'Dice two = () -> r.nextInt(1, 7) + r.nextInt(1, 7);', m: ['Dice', 'the next number', 'flaky tests'] },
    { tag: 'CONCEPT', n: 'One turn', h: 'The course of a turn',
      p: ['The player at the head of the queue throws. New square = old square + throw. Beyond the finish? Under the exact rule the player stays. Otherwise look up the jump. Reached the finish? Into the ranking, and out of the queue. If not, the player goes to the end of the queue. With a six the same player goes on before the queue moves.',
        'The turn returns a value: `record Turn(String player, List<Integer> rolls, int from, int to)`. It contains everything a display needs, and `Game` prints nothing itself. The same record serves as a log, as a message to spectators and as a result in the tests. A game that writes to `System.out` can only be tested by reading text.'],
      c: ['tip', 'Return a Turn record instead of printing. Display, log and test use the same value.'], on: ['game', 'board'], f: [['game', 'board', 'good', 'land()']], o: { mem: { l: 'TURN OF ASHA', c: ['at 7', 'throw 2', '9 → ladder', '31'], hl: [2, 3] } }, note: 'Turn[player=Asha, rolls=[2], from=7, to=31]', m: ['Game', 'who is next?', 'println inside'] },
    { tag: 'CONCEPT', n: 'Turn queue', h: 'Players in a queue, not in an array with an index',
      p: ['With an index and `(i + 1) % n` you get into trouble as soon as a player finishes and leaves the list: the index then points to the wrong person, or beyond the end. An `ArrayDeque<Player>` rotates naturally: `poll()` at the front, `add()` at the back. Whoever has finished is simply not added again.',
        'The queue also expresses other rules easily. “Miss a turn”: a counter in the player; when it is their turn, reduce it and put them back. “Reverse the direction”: take from the other end. The game is over when only one player is left; this last one is added to the ranking, so that the result names everybody.'],
      c: ['key', 'poll at the front, add at the back. Finished players are just not put back.'], on: ['game'], o: { mem: { l: 'QUEUE', c: ['Ravi (front)', 'Meera', 'Asha (back)'], hl: [0] } }, note: 'Player p = queue.poll(); … if (won) ranking.add(p); else queue.add(p);', m: ['Game', 'the order', 'index after removal'] },
    { tag: 'CASE', n: 'Three sixes', h: 'The house rule that shows whether state is clean',
      p: ['“A six gives another throw, but three sixes in a row void the entire turn.” Void means: back to the square where the **turn** began, not where the third throw began. If you change the player’s position with every throw, you have to remember the old one. Cleaner: calculate with a local variable `pos` and write it to the player only at the end.',
        'This is a small transaction: work on a copy, then commit or throw it away. A second trap: can a player win with the second six? Yes; then the turn ends at once and there is no third throw. And a throw that cannot be used because of the exact rule still counts as a six. Say such cases aloud; they are exactly the tests you need.'],
      c: ['warn', 'Void means the start of the turn. Keep it in a local variable and commit at the end.'], on: ['rules', 'game'], o: { mem: { l: 'TURN FROM 20', c: ['6 → 26', '6 → 32', '6 → void', 'back to 20'], hl: [3] } }, note: 'int pos = player.position; … if (sixes == 3) { pos = start; break; } … player.position = pos;', m: ['Rules', 'when is it void?', 'half a turn'] },
    { tag: 'THEORY', n: 'Fewest throws', h: 'Fewest throws: breadth-first search on squares',
      p: ['The classic follow-up: with the best possible luck, how many throws does it take? Every square is a node, and from it six edges lead to `land(square + 1)` … `land(square + 6)`. All edges cost one throw, so **BFS** finds the shortest path: O(size × 6). Dijkstra would be correct but unnecessary, since no edge costs more than another.',
        'The usual mistake is to mark the square before the jump instead of the one after it, or to stand still on the foot of a ladder. In this model you never *stand* on a square with a jump, except if another jump ends there, which our board forbids. The same search in the constructor proves that the finish can be reached.'],
      c: ['key', 'Equal costs per edge: BFS. The node is the square after the jump.'], on: ['board'], o: { mem: { l: 'LEVELS OF THE BFS', c: ['0: {0}', '1: {1 … 6}', '2: …', '7: {100}'], hl: [3] } }, note: 'for (int d = 1; d <= 6; d++) { int next = board.land(cur + d); if (dist[next] < 0) … }', m: ['Board', 'shortest path', 'wrong node'] },
    { tag: 'THEORY', n: 'Average length', h: 'How long does a game last on average?',
      p: ['Let `E(s)` be the expected number of further throws from square `s`. Then `E(s) = 1 + average of E(next)` over the six results, and `E(100) = 0`. Since snakes lead backwards, the equations depend on each other in a circle, and a single pass from the back is not enough. Repeat the calculation until nothing changes any more; it converges quickly.',
        'For the well-known commercial board the literature gives about 39 throws for one player. What is this good for in a design interview? As a test: simulate 100 000 games with the real classes, compare the mean with the calculated value, and you have checked die, board and turn logic at once. The second tab does exactly that with a fixed seed.'],
      c: ['tip', 'Calculated expectation against simulated mean: an independent test for the whole engine.'], on: ['board', 'dice'], f: [['dice', 'board', 'data', '100 000 games']], note: 'E[s] = 1 + (E[land(s+1)] + … + E[land(s+6)]) / 6', m: ['Board', 'expected value', 'circular'] },
    { tag: 'TRADE-OFF', n: 'New obstacles', h: 'When a map of jumps is no longer enough',
      p: ['“A crocodile sends you back five squares, a mine makes you miss two turns.” The crocodile is still a jump: `from → from − 5`. The mine is not, because it changes the player and not only the square. Now the map gets another value type: `Map<Integer, Effect>` with `interface Effect { void apply(Player p); }`; jump and mine are two implementations.',
        'Introduce this interface **when the mine is asked for**, not before. A design that already contains `AbstractObstacle`, `ObstacleFactory` and a visitor for snakes and ladders answers questions nobody asked, and costs you fifteen minutes. Say instead: “If obstacles with other effects are added, the value of this map becomes an interface; nothing else changes.”'],
      table: [['Requirement', 'Enough'], ['snakes, ladders, crocodile', '`Map<Integer, Integer>`'], ['mine, extra turn, swap places', '`Map<Integer, Effect>`'], ['effect depends on other players', '`Effect.apply(Player, Game)`']],
      c: ['key', 'Introduce the interface with the second behaviour, not with the second noun.'], on: ['board', 'rules'], note: 'interface Effect { void apply(Player p); }', m: ['Effect', 'what happens here?', 'factory for nothing'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked at the end',
      p: ['Concurrency hardly matters inside one game: players take turns, so one lock per game is enough. Across games nothing is shared except the immutable board.',
        'Online the server throws the die, never the client. The client sends “throw” with the number of the turn, and the server answers with the `Turn` record. A repeated request with an old number receives the stored answer; otherwise a bad connection would give a player two throws.'],
      table: [['Question', 'Short answer'], ['How do you test chance?', 'scripted die; for the real die a frequency test with a seed'], ['Who throws online?', 'the server; turn number against double throws'], ['Player leaves?', 'take them out of the queue, the order of the others stays'], ['Save the game?', 'board id, seed or list of throws, then replay'], ['1 000 parallel games?', 'one shared immutable board, one lock per game'], ['Fair die?', '`nextInt(1, 7)`, not `nextInt() % 6`, which can be negative']],
      c: ['warn', '`random.nextInt() % 6 + 1` gives values from −4 to 6. Use nextInt(1, 7).'], on: ['game', 'dice'], note: 'POST /games/42/turns { "turnNo": 17 }', m: ['Game', '—', 'client throws'] },
    { tag: 'RECAP', n: 'Rules', h: 'Snake and ladders on one page',
      p: ['Little logic, many variants: the course is fixed, the rules are data, chance comes from outside, and the board is valid or does not exist.',
        'In the parking lot, next, several people want the same thing at the same time. From there on nearly every case study has a race condition in its centre.'],
      table: [['Decision', 'Reason'], ['`Jump(from, to)`', 'snake and ladder behave the same'], ['checks in the constructor', 'no special cases in the game loop'], ['`Dice` injected', 'every game can be replayed'], ['`Rules` as a record', 'house rules without new classes'], ['`ArrayDeque` of players', 'leaving the game is harmless'], ['local `pos`, commit at the end', 'a void turn leaves no trace'], ['BFS', 'fewest throws, and proof that the finish is reachable']],
      c: ['key', 'Inject the chance, validate the board, make rules data.'], on: ['game', 'board', 'dice', 'rules'], note: 'poll → throw → land → won? → add', m: ['4 types', '—', '—'] },
  ],
  code: { title: 'JAVA', name: 'SnakeAndLadders.java', noviz: true, note: 'Validated board, injected die, rules as data, turn queue with ranking. All games below are scripted, so the output is always the same.', src: `import java.util.*;

record Jump(int from, int to) { boolean isSnake() { return to < from; } }

/** Immutable and valid by construction: can be shared by any number of games. */
class Board {
    final int size;
    private final Map<Integer, Integer> jumps;

    Board(int size, Jump... list) {
        this.size = size;
        Map<Integer, Integer> map = new HashMap<>();
        for (Jump j : list) {
            if (j.from() < 1 || j.from() >= size) throw new IllegalArgumentException("no jump may start on " + j.from());
            if (j.to() < 1 || j.to() > size || j.to() == j.from()) throw new IllegalArgumentException("bad target " + j.to());
            if (map.putIfAbsent(j.from(), j.to()) != null) throw new IllegalArgumentException("two jumps start on " + j.from());
        }
        for (Jump j : list) if (map.containsKey(j.to())) throw new IllegalArgumentException("chain at " + j.to());
        this.jumps = Map.copyOf(map);
    }
    int land(int cell) { return jumps.getOrDefault(cell, cell); }
}

interface Dice {
    int roll();
    static Dice fair(Random r) { return () -> r.nextInt(1, 7); }
    static Dice scripted(int... rolls) {
        Iterator<Integer> it = Arrays.stream(rolls).iterator();
        return it::next;
    }
}
record Rules(boolean exactFinish, boolean extraTurnOnSix) {
    static final Rules STANDARD = new Rules(true, true);
}
record Turn(String player, List<Integer> rolls, int from, int to) {}

class Game {
    private static class Player {
        final String name; int position;
        Player(String name) { this.name = name; }
    }
    private final Board board;
    private final Dice dice;
    private final Rules rules;
    private final Deque<Player> queue = new ArrayDeque<>();
    private final List<String> ranking = new ArrayList<>();

    Game(Board board, Dice dice, Rules rules, String... names) {
        if (names.length < 2) throw new IllegalArgumentException("at least two players");
        this.board = board; this.dice = dice; this.rules = rules;
        for (String n : names) queue.add(new Player(n));
    }
    boolean isOver() { return queue.isEmpty(); }
    List<String> ranking() { return List.copyOf(ranking); }

    Turn playTurn() {
        if (isOver()) throw new IllegalStateException("game is over");
        Player p = queue.poll();
        int pos = p.position, sixes = 0, roll;      // work on a copy, commit at the end
        List<Integer> rolls = new ArrayList<>();
        do {
            roll = dice.roll();
            rolls.add(roll);
            if (roll == 6 && rules.extraTurnOnSix() && ++sixes == 3) { pos = p.position; break; }
            pos = advance(pos, roll);
        } while (roll == 6 && rules.extraTurnOnSix() && pos != board.size);
        Turn t = new Turn(p.name, List.copyOf(rolls), p.position, pos);
        p.position = pos;
        if (pos == board.size) ranking.add(p.name); else queue.add(p);
        if (queue.size() == 1) ranking.add(queue.poll().name);
        return t;
    }
    private int advance(int pos, int roll) {
        int next = pos + roll;
        if (next > board.size) return rules.exactFinish() ? pos : board.size;
        return board.land(next);
    }
}

public class SnakeAndLadders {
    static String error(Runnable r) {
        try { r.run(); return "none"; } catch (RuntimeException e) { return e.getMessage(); }
    }
    static void playAll(Game g) {
        while (!g.isOver()) System.out.println("  " + g.playTurn());
        System.out.println("  ranking " + g.ranking());
    }

    public static void main(String[] args) {
        Board b = new Board(30, new Jump(4, 14), new Jump(9, 21), new Jump(17, 7), new Jump(28, 2));

        System.out.println("ladder, snake, exact finish:");
        playAll(new Game(b, Dice.scripted(4, 3, 3, 6, 2, 6, 5, 2, 5, 6, 5), Rules.STANDARD, "Asha", "Ravi"));

        System.out.println("three sixes void the whole turn:");
        Game g = new Game(b, Dice.scripted(5, 1, 6, 6, 6, 2), Rules.STANDARD, "Asha", "Ravi");
        for (int i = 0; i < 4; i++) System.out.println("  " + g.playTurn());

        System.out.println("no exact finish, three players:");
        playAll(new Game(new Board(10), Dice.scripted(5, 5, 4, 6, 4, 3, 5, 3), new Rules(false, false), "A", "B", "C"));

        System.out.println("impossible boards:");
        System.out.println("  " + error(() -> new Board(30, new Jump(30, 5))));
        System.out.println("  " + error(() -> new Board(30, new Jump(4, 14), new Jump(4, 20))));
        System.out.println("  " + error(() -> new Board(30, new Jump(4, 14), new Jump(14, 4))));
    }
}
`, out: `ladder, snake, exact finish:
  Turn[player=Asha, rolls=[4], from=0, to=14]
  Turn[player=Ravi, rolls=[3], from=0, to=3]
  Turn[player=Asha, rolls=[3], from=14, to=7]
  Turn[player=Ravi, rolls=[6, 2], from=3, to=23]
  Turn[player=Asha, rolls=[6, 5], from=7, to=18]
  Turn[player=Ravi, rolls=[2], from=23, to=25]
  Turn[player=Asha, rolls=[5], from=18, to=23]
  Turn[player=Ravi, rolls=[6, 5], from=25, to=30]
  ranking [Ravi, Asha]
three sixes void the whole turn:
  Turn[player=Asha, rolls=[5], from=0, to=5]
  Turn[player=Ravi, rolls=[1], from=0, to=1]
  Turn[player=Asha, rolls=[6, 6, 6], from=5, to=5]
  Turn[player=Ravi, rolls=[2], from=1, to=3]
no exact finish, three players:
  Turn[player=A, rolls=[5], from=0, to=5]
  Turn[player=B, rolls=[5], from=0, to=5]
  Turn[player=C, rolls=[4], from=0, to=4]
  Turn[player=A, rolls=[6], from=5, to=10]
  Turn[player=B, rolls=[4], from=5, to=9]
  Turn[player=C, rolls=[3], from=4, to=7]
  Turn[player=B, rolls=[5], from=9, to=10]
  ranking [A, B, C]
impossible boards:
  no jump may start on 30
  two jumps start on 4
  chain at 14` },
  codes: [
    { title: 'JAVA', name: 'BoardMath.java', noviz: true, note: 'Fewest throws by BFS, the average length by repeated averaging, and a seeded simulation that confirms it. The board is the classic one with 100 squares.', src: `import java.util.*;

public class BoardMath {
    static final int SIZE = 100;
    static final int[][] JUMPS = {
        {1, 38}, {4, 14}, {9, 31}, {21, 42}, {28, 84}, {36, 44}, {51, 67}, {71, 91}, {80, 100},
        {16, 6}, {47, 26}, {49, 11}, {56, 53}, {62, 19}, {64, 60}, {87, 24}, {93, 73}, {95, 75}, {98, 78}};

    static int[] landing(int[][] jumps) {
        int[] land = new int[SIZE + 1];
        for (int i = 0; i <= SIZE; i++) land[i] = i;
        for (int[] j : jumps) land[j[0]] = j[1];
        return land;
    }

    /** Fewest throws, or -1 if the finish cannot be reached. */
    static List<Integer> shortest(int[] land) {
        int[] before = new int[SIZE + 1];
        Arrays.fill(before, -1);
        before[0] = 0;
        Deque<Integer> queue = new ArrayDeque<>(List.of(0));
        while (!queue.isEmpty()) {
            int cur = queue.poll();
            if (cur == SIZE) break;
            for (int d = 1; d <= 6 && cur + d <= SIZE; d++) {
                int next = land[cur + d];                    // the node is the square after the jump
                if (before[next] < 0) { before[next] = cur; queue.add(next); }
            }
        }
        if (before[SIZE] < 0) return List.of();
        LinkedList<Integer> path = new LinkedList<>(List.of(SIZE));
        while (path.getFirst() != 0) path.addFirst(before[path.getFirst()]);
        return path;
    }

    /** E(s) = 1 + average of E(next); snakes make it circular, so repeat until it is stable. */
    static double expected(int[] land) {
        double[] e = new double[SIZE + 1];
        for (double change = 1; change > 1e-9; ) {
            change = 0;
            for (int s = SIZE - 1; s >= 0; s--) {
                double sum = 0;
                for (int d = 1; d <= 6; d++) sum += e[s + d > SIZE ? s : land[s + d]];   // exact finish: stay
                double now = 1 + sum / 6;
                change = Math.max(change, Math.abs(now - e[s]));
                e[s] = now;
            }
        }
        return e[0];
    }

    static double simulate(int[] land, int games, Random r) {
        long throwsTotal = 0;
        for (int g = 0; g < games; g++)
            for (int pos = 0; pos != SIZE; throwsTotal++) {
                int next = pos + r.nextInt(1, 7);
                if (next <= SIZE) pos = land[next];
            }
        return (double) throwsTotal / games;
    }

    public static void main(String[] args) {
        int[] land = landing(JUMPS);
        List<Integer> path = shortest(land);
        System.out.println("fewest throws: " + (path.size() - 1) + " via " + path);
        System.out.println("without jumps: " + (shortest(landing(new int[0][])).size() - 1));

        double exact = expected(land), mean = simulate(land, 100_000, new Random(42));
        System.out.printf(Locale.ROOT, "expected throws: %.2f%n", exact);
        System.out.println("simulation within 1 %: " + (Math.abs(mean - exact) / exact < 0.01));

        int[][] wall = {{94, 1}, {95, 2}, {96, 3}, {97, 4}, {98, 5}, {99, 6}};
        System.out.println("six snakes in a row, path: " + shortest(landing(wall)));
    }
}
`, out: `fewest throws: 7 via [0, 38, 39, 45, 67, 68, 74, 100]
without jumps: 17
expected throws: 39.23
simulation within 1 %: true
six snakes in a row, path: []` },
  ],
  quiz: [
    ['Why does `Game` get a `Dice` object passed in?', ['It is faster', 'Tests can then prescribe the throws', 'Random is not thread-safe', 'Interfaces save memory'], 1, 'Chance is a dependency; a scripted die makes every game repeatable.'],
    ['What is the simplest model for snakes and ladders?', ['Two classes with a common superclass', 'One jump from → to in a map', 'Two lists', 'An enum'], 1, 'Both do the same thing: from one square to another.'],
    ['Which algorithm gives the fewest throws?', ['BFS over the squares after the jump', 'DFS', 'Sorting the ladders', 'Dijkstra is required'], 0, 'Every throw costs the same, so BFS suffices.'],
  ],
  cheat: ['`Jump(from, to)`; snake means `to < from`; stored as a map.', 'Constructor: no jump on the finish, no double start, no chains.', '`interface Dice { int roll(); }`: random, two dice, scripted.', 'House rules in `record Rules`, the course of the turn stays fixed.', 'Players in an `ArrayDeque`; finished ones are not added again.', 'Three sixes: back to the start of the turn, commit at the end.', 'BFS for the fewest throws; an empty path = an unplayable board.', '`nextInt(1, 7)`, never `nextInt() % 6 + 1`.'],
}),
'lld-parking-lot': lesson({
  min: 29,
  learn: ['Ask the questions that decide the design: sizes, gates, tariffs, payment', 'Find the hidden entity: the ticket that connects car, spot and time', 'Allocate the nearest fitting spot in O(log n)', 'Make tariffs interchangeable and compute with whole cents', 'Prevent two cars from getting the same spot', 'Handle grace period, lost ticket and full lot'],
  met: ['Class', 'Invariant', 'Risk'],
  boxes: [['gate', 'Entry / Exit', 'route', 'several at once'], ['lot', 'ParkingLot', 'server', 'coordinates'], ['alloc', 'SpotPool', 'grid', 'free spots, sorted'], ['ticket', 'Ticket', 'doc', 'car + spot + time'], ['fee', 'FeePolicy', 'dollar', 'time → amount'], ['clock', 'Clock', 'clock', 'injected']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'STATE', c: ['all spots free'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Design a parking lot”: the most frequently asked LLD question',
      p: ['Cars, motorbikes and vans drive in, get a ticket and a spot, pay by duration and drive out. It sounds like CRUD, and exactly there lies the danger: many candidates draw fifteen classes with getters, from `ParkingFloor` to `DisplayBoard`, and have no answer when asked “two cars arrive at two gates at the same moment, one spot is left: what happens?”.',
        'Three things carry this exercise: **allocation** (which spot, and how quickly do you find it), **pricing** (which must be changeable, since tariffs change every year) and **concurrency** at the gates. Everything else is data around it. In this lesson we build these three properly and keep the rest small.'],
      c: ['key', 'Allocation, pricing, race at the last spot. The class diagram is secondary.'], on: ['gate', 'lot', 'alloc', 'ticket', 'fee'], note: 'enter(plate, type) → Ticket      pay(ticket) → amount      exit(ticket)', m: ['5 types', '?', '?'], hub: [['sys', 'lld-parking-lot']] },
    { tag: 'CONCEPT', n: 'Scope', h: 'Requirements as testable sentences',
      p: ['Ask: several floors and gates? Which vehicle types, and may a motorbike use a car’s spot? Is the spot assigned, or does the driver look for one? How is the fee calculated: per started hour, with a daily cap, free minutes at the beginning? Does one pay at a machine and then have a few minutes to leave? What happens with a lost ticket?',
        'From the answers come sentences: “A vehicle gets the nearest free spot into which it fits; if none is free, it is refused at the gate.” “Each started hour costs 2.00, at most 12.00 per 24 hours, the first 15 minutes are free.” “After payment there are 15 minutes to leave, then a further amount is due.” Each of these sentences becomes a test.'],
      table: [['Question', 'Our answer'], ['Who chooses the spot?', 'the system: nearest that fits'], ['Bigger spot allowed?', 'yes, if no smaller one is free'], ['Tariff', 'per started hour, daily cap, 15 min free'], ['Payment', 'at a machine, then 15 min to leave'], ['Out of scope', 'reservation, season tickets, e-charging']],
      c: ['tip', 'Ask whether the system assigns the spot. That decides whether you need an allocation at all.'], on: ['gate', 'fee'], note: '“nearest free spot into which it fits”', m: ['—', '—', 'guessed tariff'] },
    { tag: 'CONCEPT', n: 'The ticket', h: 'The central entity is not in the question',
      p: ['Vehicle and spot are obvious. But where does the entry time belong? Not in `Vehicle`: the same car comes a hundred times. Not in `Spot`: it has a hundred cars a week. It belongs to the **event** that connects both: the `Ticket` with id, plate, spot, entry time and payments so far. Such a connecting entity is found in every booking system.',
        '`Vehicle` shrinks to a plate and a `VehicleType`, two values. `record Spot(String id, Size size, int distance)` never changes; whether it is free is not a field of the spot but its **membership** in the set of free spots. Then “spot says free, but a ticket exists” cannot arise, because there is just one place where the fact is stored.'],
      c: ['key', 'Time, price and payment belong to the event “parked”, not to the car or the spot.'], on: ['ticket'], f: [['lot', 'ticket', 'good', 'creates']], o: { mem: { l: 'TICKET 17', c: ['KA-01-1234', 'spot 1-07', 'in 09:05', 'paid 0'], hl: [2] } }, note: 'class Ticket { id, plate, spot, entry; long paid; Instant paidAt; }', m: ['Ticket', 'one per stay', 'time in the car'] },
    { tag: 'CONCEPT', n: 'Sizes', h: 'Who fits where: an enum, not subclasses',
      p: ['`class Car extends Vehicle`, `class Van extends Vehicle` have no behaviour of their own; they are labels. `enum Size { SMALL, MEDIUM, LARGE }` is ordered, and “fits” is a comparison: `spot.size().compareTo(needed) >= 0`. The vehicle type refers to the size required: motorbike `SMALL`, car `MEDIUM`, van `LARGE`.',
        'Not every property is a size, however. A charging point or a disabled bay is an *additional feature* that a small or a large spot can have. If you add it to the size enum, the order becomes meaningless. For this a `Set<Feature>` in the spot is right, and allocation filters by “contains all requested features”. Mention this limit before the interviewer asks about electric cars.'],
      c: ['warn', 'Charging point is a feature, not a size. Do not press it into the same enum.'], on: ['alloc'], o: { mem: { l: 'ORDER', c: ['SMALL < MEDIUM < LARGE', 'bike → S', 'car → M', 'van → L'], hl: [0] } }, note: 'enum VehicleType { MOTORBIKE(Size.SMALL), CAR(Size.MEDIUM), VAN(Size.LARGE); … }', m: ['Size', 'spot ≥ need', 'label classes'] },
    { tag: 'SOLUTION', n: 'Allocation', h: 'The nearest free spot in O(log n)',
      p: ['Searching all spots for each car costs O(n) and is even acceptable at 500 spots. Better, and hardly longer: one **sorted set of free spots per size**. `TreeSet` with a comparator by distance, then id. Take: `pollFirst()`. Give back: `add(spot)`. Both O(log n), and the sets themselves are the truth about which spots are free.',
        'For a car look first in `MEDIUM`, then in `LARGE`: `for (Size s : sizes from need upwards)`. So large spots stay free for vans as long as possible. The comparator needs the id as a second criterion; otherwise a `TreeSet` regards two spots at the same distance as **the same** element and silently loses one. That is a real error that many first versions contain.'],
      c: ['warn', 'A comparator without a tie-break makes a TreeSet swallow spots.'], on: ['alloc', 'lot'], f: [['lot', 'alloc', 'good', 'pollFirst()']], o: { mem: { l: 'FREE, SORTED BY DISTANCE', c: ['S: 1-01', 'M: 1-02, 1-05, 2-01', 'L: 1-09'], hl: [1] } }, note: 'Comparator.comparingInt(Spot::distance).thenComparing(Spot::id)', m: ['SpotPool', 'free = in the set', 'lost spots'] },
    { tag: 'TRADE-OFF', n: 'Strategies', h: 'Several gates and other allocation rules',
      p: ['“Nearest” depends on the gate. With two gates there are two orders: a `TreeSet` per gate and size, and each spot must be removed from **all** of them when it is taken. Simpler for the interview: a strategy `Spot choose(Gate, List<Spot> free)` with an O(n) search. Name both and justify: 500 spots and one car every two seconds need no index per gate.',
        'Other rules may be wanted: fill floor by floor so that the others can stay closed, distribute evenly, keep spots near the exit for short stays. That is the real reason for an interface `AllocationPolicy`. The pool keeps the free spots and guarantees that each is handed out once; the policy only determines the order. Do not mix these two tasks.'],
      table: [['Rule', 'Data structure'], ['nearest to one gate', '`TreeSet` by distance'], ['nearest to several gates', 'one set per gate, or search'], ['floor by floor', 'comparator floor, then distance'], ['anywhere', '`ArrayDeque`, O(1)']],
      c: ['key', 'The pool guarantees “only once”, the policy decides “which one”.'], on: ['alloc'], note: 'new SpotPool(spots, byFloorThenDistance)', m: ['Policy', 'order only', 'n indexes'] },
    { tag: 'PROBLEM', n: 'The last spot', h: 'Two gates, one spot: check-then-act',
      p: ['The naive version: `Spot s = findFree(); s.setOccupied(true);`. Gate A finds 1-05. Before A sets the flag, gate B looks too and also finds 1-05. Both print a ticket for the same spot. The second tab forces precisely this interleaving with a barrier, so it can be seen every time and not only once a month.',
        'Making the field `volatile` does not help: both reads happen before both writes. Making `findFree` alone `synchronized` does not help either, because the gap lies **between** the two calls. What is required is a single atomic step “find and take”. This gap has the name *check-then-act*, and you will meet it again in every booking case study of this module.'],
      c: ['warn', 'volatile gives visibility, not atomicity. Find and take must be one step.'], bad: ['alloc'], on: ['gate'], f: [['gate', 'alloc', 'bad', '2 × 1-05']], o: { mem: { l: 'INTERLEAVING', c: ['A: 1-05 free?', 'B: 1-05 free?', 'A: takes 1-05', 'B: takes 1-05 ✗'], hl: [3] } }, note: 'if (spot.isFree()) { /* ← B is here too */ spot.take(); }', m: ['SpotPool', 'violated', 'double spot'] },
    { tag: 'SOLUTION', n: 'Atomic take', h: 'Take the spot out of the set: whoever gets it, has it',
      p: ['`ConcurrentSkipListSet.pollFirst()` finds and removes the smallest element in one atomic step. If two threads call it at the same time, they receive different spots or `null`. There is no moment at which a spot is “found but still there”. The free set *is* the lock. Equally right: a `TreeSet` with `synchronized` around `take` and `release`; 100 ns under the lock are nothing for a gate.',
        'A second invariant: a plate is inside at most once. `active.putIfAbsent(plate, …)` before the allocation claims the plate atomically. If no spot is found afterwards, the claim must be **taken back**, otherwise the car is locked out forever. Such compensation paths are where bugs live; write a test “full, then a spot becomes free, then the same car again”.'],
      c: ['key', 'Do not check a flag. Remove from a shared set in one atomic operation.'], on: ['alloc', 'lot'], f: [['gate', 'lot', 'good', 'enter'], ['lot', 'alloc', 'good', 'pollFirst']], o: { mem: { l: 'pollFirst()', c: ['A → 1-05', 'B → 2-01', 'C → null: full'], hl: [0, 1] } }, note: 'Spot s = free.get(size).pollFirst();   // atomic: one spot, one thread', m: ['SpotPool', 'spot handed out once', 'forgotten undo'] },
    { tag: 'CONCEPT', n: 'Fees', h: 'FeePolicy: a pure function from time to cents',
      p: ['`interface FeePolicy { long cents(VehicleType type, Instant in, Instant out); }`. No access to the ticket, no clock inside, no state. So the tariff can be checked with a table of examples, and next year’s tariff is one more object. Several rules are combined by **wrapping**: `new DailyCap(1200, new PerStartedHour(200))`.',
        'Always compute money in whole **cents** as `long`, or with `BigDecimal`. `0.1 + 0.2` as a `double` gives 0.30000000000000004, and in a sum of thousands of tickets this is a difference that somebody has to explain. Rounding up “per started hour” is integer arithmetic: `(minutes + 59) / 60`. The boundaries 60 and 61 minutes are the two most important test cases.'],
      c: ['key', 'A tariff is a pure function. Money is a long in cents.'], on: ['fee'], f: [['lot', 'fee', 'good', 'asks']], o: { mem: { l: 'STARTED HOURS × 2.00', c: ['15 min → 0', '16 min → 2.00', '60 → 2.00', '61 → 4.00', '10 h → 12.00 cap'], hl: [2, 3] } }, note: 'long hours = (minutes + 59) / 60;', m: ['FeePolicy', 'same input, same price', 'double'] },
    { tag: 'CASE', n: 'Grace period', h: 'Pay at the machine, leave ten minutes too late',
      p: ['Payment and exit are two events. After paying, a driver has 15 minutes. If they stay longer, a further amount is due. Do not calculate “the additional time from the payment”, because then every payment would start a new free quarter of an hour. Always calculate the **total** for the entire stay and subtract what has been paid: `due = fee(entry, now) − paid`.',
        'This formula is correct for any number of payments, needs no special cases, and gives 0 if nothing is owed. The exit gate checks: something was paid, or the fee is 0, and the payment is not older than 15 minutes; otherwise it asks for the difference. If due is 0 although the grace period is over, the car may leave, since there is nothing to pay.'],
      c: ['tip', 'due = total for the entire stay − already paid. It is right for every sequence of payments.'], on: ['ticket', 'fee', 'clock'], o: { mem: { l: 'TICKET', c: ['in 09:00', 'paid 4.00 at 10:50', 'exit 11:20: total 6.00', 'due 2.00'], hl: [3] } }, note: 'long due = policy.cents(type, entry, now) - ticket.paid;', m: ['Ticket', 'paid ≤ total', 'free quarters'] },
    { tag: 'SOLUTION', n: 'Exit', h: 'Leaving: the order of the steps matters',
      p: ['At the exit: check the ticket, check payment, remove the ticket, **then** release the spot. If the spot is released first and the check then fails, another car gets a spot that is still occupied. As with a move in a game: all checks before all changes. And `active.remove(id)` must return the ticket exactly once, so that a double scan does not release the spot twice.',
        'A **lost ticket** is found via the plate: the index `plate → ticket` exists anyway. The house rule is usually a flat fee, and this is another `FeePolicy`, not an `if` in the exit. If the gate fails, a person opens it by hand; then an administrative method `release(ticketId, reason)` is needed, with a log entry. Mention it, do not build it.'],
      c: ['warn', 'Release the spot last, and exactly once.'], on: ['gate', 'ticket', 'alloc'], f: [['gate', 'lot', 'good', 'exit'], ['lot', 'alloc', 'good', 'add(spot)']], o: { mem: { l: 'ORDER IN exit()', c: ['ticket known?', 'paid?', 'within 15 min?', '→ remove ticket', '→ release spot'], hl: [4] } }, note: 'if (tickets.remove(id, t)) pool.release(t.spot);', m: ['ParkingLot', 'free + used = total', 'released twice'] },
    { tag: 'CASE', n: 'Tests', h: 'Tests: boundaries, the full lot, the race',
      p: ['Tariff as a table: 0, 15, 16, 60, 61 minutes, 10 hours, 25 hours. Allocation: nearest first, bigger spot as a reserve, van refused although small spots are free. Full lot: refuse, free one spot, admit the same car. Exit: without payment, within the grace period, after it, twice with the same ticket. The clock is a variable in the test, so ten hours pass in no time.',
        'For the race: 8 threads try to park 500 cars on 50 spots. Afterwards exactly 50 must have a ticket, the 50 spot ids must all be different, and `free + occupied = total` must hold. If at the end all leave, the pool must be full again. These invariants are what you check in any allocation system, whether it is about spots, seats or drivers.'],
      c: ['key', 'After the storm: number of tickets, distinct spots, sum of free and occupied.'], on: ['alloc', 'clock'], note: 'assert tickets == 50 && distinct(spots) == 50 && free == 0', m: ['all', 'free + used = total', 'only one thread'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'Extensions and their place',
      p: ['Do not present the parking lot as a **singleton**, although many sample solutions do. “There is only one” is a statement about configuration, not about the class. A test wants a new lot per case, and an operator has several. Create one object at the start and pass it on.',
        'If the lot runs in several processes, the free set moves to a shared store: a database row per spot with a conditional update, or a Redis sorted set with `ZPOPMIN`, which is the same atomic “find and take” over the network. The interface `SpotPool` stays.'],
      table: [['Follow-up', 'Place'], ['Display of free spots', 'counter per size, observer of the pool'], ['Weekend tariff', 'a further `FeePolicy`, chosen by date'], ['Reservation', 'pool with holds that expire, as with cinema seats'], ['Electric cars', '`Set<Feature>` in the spot'], ['Season ticket', 'policy with price 0 for these plates'], ['Several servers', 'atomic update in the database or `ZPOPMIN`'], ['Licence-plate camera', 'different gate, same `enter(plate, type)`']],
      c: ['warn', 'No singleton. One instance is a decision of main(), not of the class.'], on: ['lot', 'fee', 'alloc'], note: 'UPDATE spot SET taken_by = ? WHERE id = ? AND taken_by IS NULL', m: ['—', 'stay the same', 'singleton'] },
    { tag: 'RECAP', n: 'Rules', h: 'The parking lot on one page',
      p: ['The ticket is the heart, the free set is the lock, and the tariff is a function. With these three sentences you can design the exercise from memory.',
        'BookMyShow, next, has the same race, but with an important addition: the user holds the seat for some minutes while paying, and may never come back.'],
      table: [['Decision', 'Reason'], ['`Ticket` as an entity', 'time and payment belong to the stay'], ['free = in the set', 'one place for the fact'], ['`pollFirst()`', 'find and take in one step'], ['tie-break in the comparator', 'no lost spots'], ['`FeePolicy` as a pure function', 'tariffs can be tested and combined'], ['due = total − paid', 'right for any number of payments'], ['spot released last', 'no double occupancy']],
      c: ['key', 'Ticket, free set, tariff function. Everything else hangs on these.'], on: ['gate', 'lot', 'alloc', 'ticket', 'fee', 'clock'], note: 'claim plate → pollFirst → ticket … pay → remove ticket → release', m: ['5 types', 'free + used = total', '—'] },
  ],
  code: { title: 'JAVA', name: 'ParkingLotApp.java', noviz: true, note: 'Allocation, tickets, combined tariffs, grace period and compensation when the lot is full. The clock is a variable.', src: `import java.time.*;
import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

enum Size { SMALL, MEDIUM, LARGE }
enum VehicleType {
    MOTORBIKE(Size.SMALL), CAR(Size.MEDIUM), VAN(Size.LARGE);
    final Size needs;
    VehicleType(Size needs) { this.needs = needs; }
}
record Spot(String id, Size size, int distance) {}

/** Free spots only. Membership in the set is the only record of "free". */
class SpotPool {
    private static final Comparator<Spot> NEAREST = Comparator.comparingInt(Spot::distance).thenComparing(Spot::id);
    private final Map<Size, NavigableSet<Spot>> free = new EnumMap<>(Size.class);

    SpotPool(List<Spot> spots) {
        for (Size s : Size.values()) free.put(s, new ConcurrentSkipListSet<>(NEAREST));
        for (Spot s : spots) free.get(s.size()).add(s);
    }
    /** Smallest size that fits, nearest first. pollFirst() finds and takes in one atomic step. */
    Optional<Spot> take(Size needs) {
        for (Size s : Size.values()) {
            if (s.compareTo(needs) < 0) continue;
            Spot spot = free.get(s).pollFirst();
            if (spot != null) return Optional.of(spot);
        }
        return Optional.empty();
    }
    void release(Spot s) { free.get(s.size()).add(s); }
    int free() { return free.values().stream().mapToInt(Set::size).sum(); }
}

/** Pure function: no clock, no state. Policies are combined by wrapping. */
interface FeePolicy { long cents(VehicleType type, Duration stay); }

record PerStartedHour(Map<VehicleType, Long> rates) implements FeePolicy {
    public long cents(VehicleType t, Duration d) { return (d.toMinutes() + 59) / 60 * rates.get(t); }
}
record DailyCap(long cap, FeePolicy base) implements FeePolicy {
    public long cents(VehicleType t, Duration d) {
        long days = d.toDays();
        return days * cap + Math.min(cap, base.cents(t, d.minusDays(days)));
    }
}
record FreeMinutes(long minutes, FeePolicy base) implements FeePolicy {
    public long cents(VehicleType t, Duration d) { return d.toMinutes() <= minutes ? 0 : base.cents(t, d); }
}

class Ticket {
    final int id; final String plate; final VehicleType type; final Spot spot; final Instant entry;
    long paid;
    Instant paidAt;
    Ticket(int id, String plate, VehicleType type, Spot spot, Instant entry) {
        this.id = id; this.plate = plate; this.type = type; this.spot = spot; this.entry = entry;
    }
}

class ParkingLot {
    private static final Duration GRACE = Duration.ofMinutes(15);
    private final SpotPool pool;
    private final FeePolicy fees;
    private final InstantSource clock;
    private final Set<String> inside = ConcurrentHashMap.newKeySet();
    private final Map<Integer, Ticket> tickets = new ConcurrentHashMap<>();
    private final AtomicInteger ids = new AtomicInteger();

    ParkingLot(List<Spot> spots, FeePolicy fees, InstantSource clock) {
        this.pool = new SpotPool(spots); this.fees = fees; this.clock = clock;
    }
    Optional<Ticket> enter(String plate, VehicleType type) {
        if (!inside.add(plate)) throw new IllegalStateException(plate + " is already inside");
        Optional<Spot> spot = pool.take(type.needs);
        if (spot.isEmpty()) { inside.remove(plate); return Optional.empty(); }     // take the claim back
        Ticket t = new Ticket(ids.incrementAndGet(), plate, type, spot.get(), clock.instant());
        tickets.put(t.id, t);
        return Optional.of(t);
    }
    long due(int id) {
        Ticket t = find(id);
        synchronized (t) { return total(t) - t.paid; }
    }
    long pay(int id) {
        Ticket t = find(id);
        synchronized (t) {
            long due = total(t) - t.paid;
            t.paid += due;
            t.paidAt = clock.instant();
            return due;
        }
    }
    void exit(int id) {
        Ticket t = find(id);
        synchronized (t) {
            boolean inGrace = t.paidAt != null && !clock.instant().isAfter(t.paidAt.plus(GRACE));
            long due = total(t) - t.paid;
            if (due > 0 && !inGrace) throw new IllegalStateException("due: " + due);
            if (!tickets.remove(id, t)) throw new IllegalStateException("ticket already used");
        }
        inside.remove(t.plate);
        pool.release(t.spot);                       // last step, exactly once
    }
    int free() { return pool.free(); }
    private long total(Ticket t) { return fees.cents(t.type, Duration.between(t.entry, clock.instant())); }
    private Ticket find(int id) {
        Ticket t = tickets.get(id);
        if (t == null) throw new IllegalArgumentException("unknown ticket " + id);
        return t;
    }
}

public class ParkingLotApp {
    static Instant now = Instant.parse("2026-12-22T09:00:00Z");
    static void minutes(long m) { now = now.plus(Duration.ofMinutes(m)); }
    static String error(Runnable r) {
        try { r.run(); return "ok"; } catch (RuntimeException e) { return e.getMessage(); }
    }

    public static void main(String[] args) {
        FeePolicy tariff = new FreeMinutes(15, new DailyCap(1200, new PerStartedHour(
                Map.of(VehicleType.MOTORBIKE, 100L, VehicleType.CAR, 200L, VehicleType.VAN, 300L))));
        System.out.println("-- tariff for a car");
        for (int m : new int[] {15, 16, 60, 61, 600, 1500})
            System.out.println("  " + m + " min -> " + tariff.cents(VehicleType.CAR, Duration.ofMinutes(m)));

        ParkingLot lot = new ParkingLot(List.of(new Spot("1-01", Size.SMALL, 5), new Spot("1-02", Size.MEDIUM, 10),
                new Spot("1-03", Size.MEDIUM, 10), new Spot("1-09", Size.LARGE, 40)), tariff, () -> now);

        System.out.println("-- allocation");
        for (String p : List.of("CAR-1", "CAR-2", "CAR-3", "CAR-4"))
            System.out.println("  " + p + " -> " + lot.enter(p, VehicleType.CAR).map(t -> t.spot.id()).orElse("full"));
        System.out.println("  VAN-1 -> " + lot.enter("VAN-1", VehicleType.VAN).map(t -> t.spot.id()).orElse("full") + ", free spots: " + lot.free());
        System.out.println("  CAR-1 again -> " + error(() -> lot.enter("CAR-1", VehicleType.CAR)));

        System.out.println("-- payment and exit");
        minutes(110);
        System.out.println("  leave unpaid: " + error(() -> lot.exit(1)));
        System.out.println("  CAR-1 pays " + lot.pay(1));
        minutes(14);
        System.out.println("  14 min later, new hour has begun: due " + lot.due(1) + ", exit " + error(() -> lot.exit(1)));
        System.out.println("  same ticket again: " + error(() -> lot.exit(1)));

        System.out.println("  CAR-2 pays " + lot.pay(2));
        minutes(60);
        System.out.println("  60 min later: exit " + error(() -> lot.exit(2)) + ", pays " + lot.pay(2) + ", exit " + error(() -> lot.exit(2)));

        System.out.println("-- the refused car comes back");
        System.out.println("  CAR-4 -> " + lot.enter("CAR-4", VehicleType.CAR).map(t -> t.spot.id()).orElse("full") + ", free spots: " + lot.free());
    }
}
`, out: `-- tariff for a car
  15 min -> 0
  16 min -> 200
  60 min -> 200
  61 min -> 400
  600 min -> 1200
  1500 min -> 1400
-- allocation
  CAR-1 -> 1-02
  CAR-2 -> 1-03
  CAR-3 -> 1-09
  CAR-4 -> full
  VAN-1 -> full, free spots: 1
  CAR-1 again -> CAR-1 is already inside
-- payment and exit
  leave unpaid: due: 400
  CAR-1 pays 400
  14 min later, new hour has begun: due 200, exit ok
  same ticket again: unknown ticket 1
  CAR-2 pays 600
  60 min later: exit due: 200, pays 200, exit ok
-- the refused car comes back
  CAR-4 -> 1-02, free spots: 2` },
  codes: [
    { title: 'JAVA', name: 'LastSpot.java', noviz: true, local: 'Uses real parallel threads.', note: 'The race made visible: a barrier forces both gates into the gap between check and act. Then the atomic version under load.', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

/** Check, then act: the gap between the two steps is the bug. */
class NaiveLot {
    private final Map<String, Boolean> occupied = new ConcurrentHashMap<>();
    private final Runnable gap;
    NaiveLot(List<String> spots, Runnable gap) { spots.forEach(s -> occupied.put(s, false)); this.gap = gap; }
    String park() {
        for (String s : new TreeSet<>(occupied.keySet()))
            if (!occupied.get(s)) {
                gap.run();                          // here the second gate looks as well
                occupied.put(s, true);
                return s;
            }
        return null;
    }
}
class SafeLot {
    private final NavigableSet<String> free;
    SafeLot(Collection<String> spots) { free = new ConcurrentSkipListSet<>(spots); }
    String park() { return free.pollFirst(); }      // find and take: one atomic step
    void leave(String s) { free.add(s); }
    int free() { return free.size(); }
}

public class LastSpot {
    static void await(CyclicBarrier b) {
        try { b.await(5, TimeUnit.SECONDS); } catch (Exception e) { throw new IllegalStateException(e); }
    }

    public static void main(String[] args) throws Exception {
        ExecutorService gates = Executors.newFixedThreadPool(8);
        try {
            CyclicBarrier both = new CyclicBarrier(2);
            NaiveLot naive = new NaiveLot(List.of("1-05"), () -> await(both));
            Future<String> a = gates.submit(naive::park), b = gates.submit(naive::park);
            System.out.println("naive: gate A got " + a.get() + ", gate B got " + b.get());

            List<String> spots = new ArrayList<>();
            for (int i = 0; i < 50; i++) spots.add("S" + (100 + i));
            SafeLot lot = new SafeLot(spots);
            CountDownLatch start = new CountDownLatch(1);
            List<Future<String>> cars = new ArrayList<>();
            for (int i = 0; i < 500; i++) cars.add(gates.submit(() -> { start.await(); return lot.park(); }));
            start.countDown();

            List<String> got = new ArrayList<>();
            int refused = 0;
            for (Future<String> f : cars) if (f.get() != null) got.add(f.get()); else refused++;
            System.out.println("safe: " + got.size() + " parked, " + new HashSet<>(got).size() + " different spots, " + refused + " refused, " + lot.free() + " free");

            // cars come and go: nobody may ever share a spot
            Map<String, AtomicInteger> users = new ConcurrentHashMap<>();
            got.forEach(lot::leave);
            AtomicInteger shared = new AtomicInteger();
            List<Future<?>> all = new ArrayList<>();
            for (int t = 0; t < 8; t++) all.add(gates.submit(() -> {
                for (int i = 0; i < 5_000; i++) {
                    String s = lot.park();
                    if (s == null) continue;
                    AtomicInteger n = users.computeIfAbsent(s, k -> new AtomicInteger());
                    if (n.incrementAndGet() > 1) shared.incrementAndGet();
                    n.decrementAndGet();
                    lot.leave(s);
                }
            }));
            for (Future<?> f : all) f.get();
            System.out.println("40000 visits: " + shared.get() + " shared spots, free again: " + lot.free());
        } finally {
            gates.shutdown();
        }
    }
}
`, out: `naive: gate A got 1-05, gate B got 1-05
safe: 50 parked, 50 different spots, 450 refused, 0 free
40000 visits: 0 shared spots, free again: 50` },
  ],
  quiz: [
    ['Where does the entry time belong?', ['In Vehicle', 'In Spot', 'In Ticket', 'In ParkingLot'], 2, 'It belongs to the event that connects car and spot.'],
    ['Which operation prevents double allocation?', ['`volatile` on the flag', '`pollFirst()` on a concurrent sorted set', '`isFree()` twice', 'A longer sleep'], 1, 'Find and take happen in one atomic step.'],
    ['How is the amount calculated if somebody leaves too late after paying?', ['Time since payment', 'Total for the entire stay minus what was paid', 'Always the flat rate', 'Zero'], 1, 'This is right for any number of payments.'],
  ],
  cheat: ['Entities: `Spot` (value), `Ticket` (event), `ParkingLot` (coordinator).', 'Free = in the sorted set; take = `pollFirst()`.', 'Comparator: distance, then id; otherwise the `TreeSet` loses spots.', 'Smallest fitting size first, bigger spots as a reserve.', '`FeePolicy` is a pure function; wrap for cap and free minutes.', 'Started hours: `(minutes + 59) / 60`; money in cents.', 'due = total − paid; 15 minutes to leave.', 'Exit: check, remove ticket, release the spot last.'],
}),
'lld-bookmyshow': lesson({
  min: 31,
  learn: ['Separate the seat of a hall from the seat of a show', 'Hold several seats all-or-nothing for a limited time', 'Let holds expire without a timer per seat', 'Order hold, payment and confirmation so that no money is lost', 'Compare a lock per seat, per show and a conditional update in SQL', 'Make confirmation idempotent'],
  met: ['State of the seat', 'Who may change it', 'Risk'],
  boxes: [['cat', 'Catalogue', 'folder', 'movie, cinema, hall'], ['show', 'Show', 'clock', 'hall + movie + time'], ['seats', 'SeatMap', 'grid', 'one per show'], ['hold', 'Hold', 'lock', 'seats for 5 minutes'], ['pay', 'Payment', 'dollar', 'outside the lock'], ['book', 'Booking', 'check', 'final']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'SEATS OF THE SHOW', c: ['A1 free', 'A2 free', 'A3 free'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Design BookMyShow”: nobody may sit on two laps',
      p: ['Users look for a film in their city, choose a show, tap seats on a plan, pay, and receive a ticket. The largest part of this is reading. The interview turns on the few seconds in which **two people want the same seat**, and on the minutes in which one of them pays while the other waits.',
        'Compared with the parking lot, two things are new. The customer picks the seat, so there is no “any other one will do”. And between choosing and buying lies the payment with an external provider: it takes minutes, may fail, may arrive twice or too late. So the seat needs a state between free and sold, and this state must end by itself.'],
      c: ['key', 'Three states: free, held until a point in time, booked. The middle one is the design.'], on: ['show', 'seats', 'hold', 'pay', 'book'], note: 'FREE → HELD (5 min) → BOOKED', m: ['free', '?', '?'], hub: [['sys', 'lld-movie-booking']] },
    { tag: 'CONCEPT', n: 'Scope', h: 'What belongs to the core and what is catalogue',
      p: ['Searching for films by city, language and time is important for the product, yet simple for the design: read-only data, cacheable, no conflicts. Say in one sentence that this is a separate service with an index, and go to the core. Ask for it: how many seats per booking, how long is a seat held, do prices vary by category and show, can one cancel?',
        'Our core: `hold(show, user, seats)` reserves up to 6 seats for 5 minutes, all or none. `confirm(hold, payment)` makes a booking out of it. `cancel(hold)` returns the seats. `available(show)` shows the plan. These four methods with their failure cases are the interface that you write on the board before any class.'],
      table: [['Method', 'Fails if'], ['`hold(show, user, seats)`', 'one seat is not free, more than 6, unknown seat'], ['`confirm(hold, payment)`', 'the hold has expired → refund'], ['`cancel(hold)`', 'already booked'], ['`available(show)`', '—']],
      c: ['tip', 'Write down the methods with their failure cases first. The classes follow from them.'], on: ['cat', 'hold'], dim: ['cat'], note: 'hold · confirm · cancel · available', m: ['—', '—', 'search first'] },
    { tag: 'CONCEPT', n: 'Seat twice', h: 'A seat of the hall is not a seat of the show',
      p: ['Seat F7 in hall 2 exists once and has a row, a number and a category. “F7 is booked” is a statement about **one show**: at 18:00 it is booked, at 21:00 free. If you put `boolean booked` into the class `Seat`, the seat is taken for all shows for ever. This is the modelling trap of the exercise, and it is often set on purpose.',
        'So: `Hall` contains the seats (master data, unchangeable), `Show` connects film, hall, time and prices, and every show has its own **seat map** with the state. In the database this is the table `show_seat (show_id, seat, status, …)` with the primary key of both columns. The connecting entity again, like the ticket in the parking lot.'],
      c: ['warn', '`seat.booked` is wrong. Booked is a property of seat and show together.'], on: ['cat', 'show', 'seats'], f: [['cat', 'show', 'good', 'hall'], ['show', 'seats', 'good', 'state']], o: { mem: { l: 'F7 IN HALL 2', c: ['18:00 booked', '21:00 free', '23:30 held'], hl: [0, 1, 2] } }, note: 'PRIMARY KEY (show_id, seat)', m: ['per show', 'SeatMap', 'seat.booked'] },
    { tag: 'PROBLEM', n: 'Pay first?', h: 'Neither pay first nor book first',
      p: ['Variant one: pay, then take the seat. Two users pay for F7, one gets it, the other has to get the money back and is annoyed. Variant two: take the seat for good, then pay. If the payment is broken off or the browser closed, the seat stays taken and empty, and the cinema loses revenue. Variant three: keep a lock during the payment. Then one lock or one database transaction stays open for minutes.',
        'All three fail for the same reason: they lack a state for “somebody is about to buy this”. The **hold** is that state: exclusive like a booking, but with an end time. The user has five minutes; if nothing happens, the seat becomes free by itself. The lock itself is only needed for the microseconds in which the state changes.'],
      c: ['warn', 'Never keep a lock or a transaction open while a person or a payment provider thinks.'], on: ['pay'], bad: ['book', 'seats'], o: { mem: { l: 'VARIANTS', c: ['pay → seat gone', 'book → never paid', 'lock for 5 minutes', 'hold with an end ✓'], hl: [3] } }, note: 'BEGIN; … wait for the payment page … COMMIT;   // never', m: ['held', 'only the holder', 'lock for minutes'] },
    { tag: 'SOLUTION', n: 'Hold', h: 'Hold several seats: check all, then take all',
      p: ['A family wants F7, F8, F9. If F9 is gone, they do not want F7 and F8 either: **all or nothing**. So under the lock of the show, check all seats first and only then change them. If you take one after the other and stop at the third, you have to give two back, and in the meantime other users saw them as taken.',
        'The hold is an object: id, user, set of seats, end time, status. The seat map refers to it: `Map<String, Hold>`. A seat is free if no hold is entered, or if the entered one has expired without a booking. So the state is stored in one place, and all seats of a hold always have the same state, because they share the object.'],
      c: ['key', 'Two passes under one lock: first check all seats, then enter all.'], on: ['hold', 'seats'], f: [['hold', 'seats', 'good', 'F7 F8 F9']], o: { mem: { l: 'SEAT MAP', c: ['F7 → Hold 12', 'F8 → Hold 12', 'F9 → Hold 12', 'F10 free'], hl: [0, 1, 2] } }, note: 'for (s : seats) if (!isFree(s)) throw …;   for (s : seats) map.put(s, hold);', m: ['held', 'all or none', 'half a family'] },
    { tag: 'SOLUTION', n: 'Expiry', h: 'Expiry: the time is compared, not awaited',
      p: ['Do you need a timer that releases each seat after five minutes? No. A hold has `expiresAt`, and whoever looks at the seat compares it with the clock: expired means free. That is **lazy expiry**: no thread, no missed event, correct even after a restart. A cleaning job may delete old holds from time to time, but correctness does not depend on it.',
        'Note the direction of the comparison and use the same function everywhere: `isActive(now) = status == HELD && now.isBefore(expiresAt)`. If `hold` uses `<` and `confirm` uses `<=`, there is an instant in which both believe they are right. And take the time from **one** clock, that of the server or database, never from the user’s browser. The countdown there is only decoration.'],
      c: ['key', 'Expiry is a comparison at the time of reading. The clean-up job is only housekeeping.'], on: ['hold', 'seats'], o: { mem: { l: 'HOLD 12', c: ['status HELD', 'expires 18:05:00', 'now 18:05:01 → free'], hl: [2] } }, note: 'boolean isActive(Instant now) { return status == HELD && now.isBefore(expiresAt); }', m: ['held → free', 'nobody, time does it', 'timer lost'] },
    { tag: 'THEORY', n: 'Which lock', h: 'A lock per seat, per show, or none',
      p: ['**A lock per seat** sounds fine-grained, but a hold needs several: user 1 takes F7 then F8, user 2 F8 then F7, and both wait forever. It works only if everybody locks in the same order, that is, sorted. **A lock per show** is simple: the change takes microseconds, a hall has a few hundred seats, and different shows do not disturb each other.',
        'Calculate it: 300 seats, with a rush of 10 000 attempts in the first second, at 5 µs each: 50 ms of lock time. A lock per show is therefore enough even for the big premiere. The bottleneck is elsewhere: the reads of the seat plan. A **global** lock for all shows, however, would be wrong without need, since shows are independent of each other.'],
      table: [['Granularity', 'Advantage', 'Danger'], ['global', 'simple', 'all cinemas wait for one'], ['per show', 'simple, all-or-nothing free of charge', 'fine for some thousand attempts per second'], ['per seat', 'most parallel', 'deadlock without sorting'], ['CAS per seat', 'no waiting', 'taking back half a hold']],
      c: ['key', 'The lock should have the size of the invariant: “no seat twice in this show”.'], on: ['seats', 'show'], o: { mem: { l: 'DEADLOCK WITH SEAT LOCKS', c: ['U1 has F7, wants F8', 'U2 has F8, wants F7', 'cure: sort'], hl: [0, 1] } }, note: 'synchronized (show) { … }      // microseconds, no I/O inside', m: ['any', 'holder of the show lock', 'deadlock'] },
    { tag: 'CONCEPT', n: 'Confirm', h: 'Confirm: the payment arrives too late',
      p: ['The user pays at 18:04:58, the message from the provider arrives at 18:05:03. In between someone else may have taken the seat. So `confirm` checks under the lock: is the hold still active? Then book. Has it expired, but are the seats still untouched? A friendly system books nevertheless. Has someone else got them? Then the money goes **back**: the result is `REFUND`, not an exception that nobody handles.',
        'To make this case rare, the hold lasts longer than the payment page: five minutes for paying, seven for the hold. Or `confirm` is split into two: before the payment is captured, the provider only authorises the amount; the seats are booked; then the amount is captured. This is the cleanest order if the provider supports it.'],
      c: ['warn', 'Money received and seat gone is a normal case. The method needs a result for it.'], on: ['pay', 'hold', 'book'], f: [['pay', 'hold', 'data', 'paid'], ['hold', 'book', 'good', 'if active']], o: { mem: { l: 'confirm()', c: ['active → BOOKED', 'expired, seats untouched → BOOKED', 'expired, seats gone → REFUND'], hl: [2] } }, note: 'enum Result { BOOKED, REFUND }', m: ['held → booked', 'the holder', 'money without seat'] },
    { tag: 'SOLUTION', n: 'Idempotency', h: 'The same message comes twice',
      p: ['Payment providers send their notification again until you confirm it. And users press the button twice. So `confirm(hold 12, payment P9)` must do the same as once when called twice: the second call finds the status `BOOKED` with the same payment id and returns the same booking. No second ticket, no second e-mail, and above all no refund.',
        'And if a *different* payment arrives for a hold that is already booked? Then the user has paid twice, for example in two tabs. That one goes back. So compare the payment id and do not just look at the status. The rule for every interface with money: the caller supplies a key, the server stores key and result, and a repetition receives the stored result.'],
      c: ['key', 'Same payment id again: same answer. Different payment id: refund.'], on: ['pay', 'book'], f: [['pay', 'book', 'data', 'P9, P9']], o: { mem: { l: 'BOOKING OF HOLD 12', c: ['P9 → BOOKED', 'P9 again → BOOKED', 'P10 → REFUND'], hl: [1, 2] } }, note: 'if (hold.status == BOOKED) return paymentId.equals(hold.paymentId) ? BOOKED : REFUND;', m: ['booked', 'nobody', 'charged twice'] },
    { tag: 'CASE', n: 'In the database', h: 'With several servers the row decides',
      p: ['With two servers, a `synchronized` on each protects nothing. The state lies in `show_seat`, and the atomic step is an `UPDATE` with a condition: set `HELD` where the seat is free **or** its hold has expired. The database reports how many rows were changed. Three wanted, three changed: `COMMIT`. Fewer: `ROLLBACK`, and no seat is touched.',
        'You need neither `SELECT` beforehand nor a distributed lock. Under it, the row locks of the database work, for the duration of a millisecond. Two transactions with several seats can block each other here too; the database notices the deadlock and aborts one, so be ready to retry, or lock first with `SELECT … ORDER BY seat FOR UPDATE`. The third tab runs this in H2.'],
      c: ['key', 'UPDATE … WHERE free, then compare the row count with the number of seats.'], on: ['seats', 'hold'], f: [['hold', 'seats', 'good', '3 rows']], o: { mem: { l: 'ROW COUNT', c: ['wanted 3', 'changed 3 → COMMIT', 'changed 2 → ROLLBACK'], hl: [2] } }, note: "UPDATE show_seat SET … WHERE seat IN (…) AND (status = 'FREE' OR status = 'HELD' AND held_until <= ?)", m: ['row', 'the transaction', 'SELECT before'] },
    { tag: 'TRADE-OFF', n: 'Prices', h: 'Prices, discounts, fees: calculated once, stored for good',
      p: ['The price depends on seat category, show (weekend, evening) and offers. This is the same construction as the parking tariff: `PricePolicy` as a pure function, wrapped by discounts. What is important is the **moment**: the price is calculated at the hold and stored in it. If the tariff changes while the user is paying, the price displayed counts.',
        'The booking stores the amounts line by line: seat, base price, discount, fee, tax. A booking that calculates its price anew from today’s tariff shows other numbers after a price change, and the bill no longer matches the payment. The general rule: transactions copy the values that were valid at that time; they do not refer to master data that change.'],
      c: ['warn', 'Store the price in the hold. Never calculate a completed booking again.'], on: ['hold', 'pay'], o: { mem: { l: 'HOLD 12', c: ['F7 gold 300', 'F8 gold 300', 'fee 40', 'total 640'], hl: [3] } }, note: 'record Line(String seat, long baseCents, long discountCents) {}', m: ['held', 'price fixed', 'tariff changes'] },
    { tag: 'CASE', n: 'Tests', h: 'Tests: the clock and the crowd',
      p: ['With an injected clock: hold, move forward by five minutes, now somebody else gets the seat; confirming the old hold gives `REFUND`. One second before the end: `BOOKED`. All or nothing: after a failed attempt on three seats, all others are still free. Double confirmation with the same payment, and with another one.',
        'With threads: 400 users want two neighbouring seats each out of 100 at the same moment. Afterwards no seat may belong to two holds, the number of seats sold must be even, and every winner must have both seats. Let the pairs overlap (A1+A2, A2+A3), and let half the users ask in reverse order; otherwise you will never see a deadlock.'],
      c: ['tip', 'Overlapping pairs in both orders: only then does the test find deadlocks and half holds.'], on: ['hold', 'seats', 'book'], note: 'users: {A1,A2} {A3,A2} {A3,A4} {A5,A4} …', m: ['all', '—', 'too friendly test'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What comes after the core',
      p: ['Many follow-ups concern scale. Keep both halves apart: reading (search, seat plan) can be cached and may be a few seconds old; writing (hold, confirm) must be exact and always goes to the truth. An outdated seat plan is not an error, since the hold decides.',
        'For the premiere of the year a **waiting room** goes in front: users get a number and are let in at the pace the system can bear. This protects the database better than any lock optimisation.'],
      table: [['Question', 'Answer'], ['Cancel a booking?', 'status CANCELLED, refund rule by time, seats free again'], ['One single seat left between two groups?', 'a rule at the hold: `SeatPolicy.check(plan, seats)`'], ['Assign seats automatically?', '`SeatFinder`: best contiguous block per row'], ['Seat plan live?', 'push changes, or poll every few seconds'], ['Redis for holds?', '`SET show:42:F7 user NX PX 300000`; all-or-nothing with a script'], ['Bots?', 'limit per user, waiting room, captcha'], ['Notification?', 'event “booked” after commit, by an outbox']],
      c: ['key', 'Reading may be old, holding must be exact. Separate the two paths.'], on: ['cat', 'seats'], note: 'cache the plan for 2 s · the UPDATE decides', m: ['—', '—', 'cache as truth'] },
    { tag: 'RECAP', n: 'Rules', h: 'Ticket booking on one page',
      p: ['The hold with an end time is the invention of this case study. You will use it again for hotel rooms, flights, stock in a shop, and drivers.',
        'Next is the elevator, a change of subject: hardly any competition for data, but a state machine and an algorithm for the order of the stops.'],
      table: [['Decision', 'Reason'], ['state per show and seat', 'the hall seat has no state'], ['hold with `expiresAt`', 'paying takes minutes, locks microseconds'], ['lazy expiry', 'no timer, correct after a restart'], ['check all, then take all', 'all or nothing'], ['lock per show, or row count', 'one atomic step'], ['`REFUND` as a result', 'late payment is normal'], ['payment id compared', 'idempotent confirmation']],
      c: ['key', 'Short lock, long hold, exact confirmation.'], on: ['cat', 'show', 'seats', 'hold', 'pay', 'book'], note: 'hold (lock µs) → pay (minutes, no lock) → confirm (lock µs)', m: ['3 states', '—', '—'] },
  ],
  code: { title: 'JAVA', name: 'TicketBooking.java', noviz: true, note: 'Holds with lazy expiry, all-or-nothing, late and repeated payments. The clock is a variable.', src: `import java.time.*;
import java.util.*;

record Seat(String id, String category) {}
record Show(int id, String movie, Instant start, List<Seat> seats, Map<String, Long> prices) {}

class Hold {
    enum Status { HELD, BOOKED, CANCELLED }
    final int id; final String user; final Set<String> seats; final long cents; final Instant expiresAt;
    Status status = Status.HELD;
    String paymentId;
    Hold(int id, String user, Set<String> seats, long cents, Instant expiresAt) {
        this.id = id; this.user = user; this.seats = seats; this.cents = cents; this.expiresAt = expiresAt;
    }
    /** The only place that decides whether a hold still blocks its seats. */
    boolean blocks(Instant now) {
        return status == Status.BOOKED || status == Status.HELD && now.isBefore(expiresAt);
    }
}

/** State of all seats of ONE show. The lock is as large as the invariant: no seat twice in this show. */
class SeatMap {
    enum Result { BOOKED, REFUND }
    static final int MAX = 6;
    private static final Duration HOLD_TIME = Duration.ofMinutes(5);
    private final Map<String, Long> price = new LinkedHashMap<>();
    private final Map<String, Hold> bySeat = new HashMap<>();
    private final Map<Integer, Hold> holds = new HashMap<>();
    private final InstantSource clock;

    SeatMap(Show show, InstantSource clock) {
        for (Seat s : show.seats()) price.put(s.id(), show.prices().get(s.category()));
        this.clock = clock;
    }
    synchronized List<String> available() {
        return price.keySet().stream().filter(this::isFree).toList();
    }
    synchronized Hold hold(String user, Collection<String> wanted) {
        Set<String> seats = new TreeSet<>(wanted);
        if (seats.isEmpty() || seats.size() > MAX) throw new IllegalArgumentException("1 to " + MAX + " seats");
        for (String s : seats) {                                    // first pass: check everything
            if (!price.containsKey(s)) throw new IllegalArgumentException("no seat " + s);
            if (!isFree(s)) throw new IllegalStateException(s + " is not available");
        }
        long cents = seats.stream().mapToLong(price::get).sum();     // the price is fixed now
        Hold h = new Hold(holds.size() + 1, user, seats, cents, clock.instant().plus(HOLD_TIME));
        holds.put(h.id, h);
        for (String s : seats) bySeat.put(s, h);                     // second pass: take everything
        return h;
    }
    /** Called by the payment provider: maybe late, maybe twice. */
    synchronized Result confirm(int holdId, String paymentId) {
        Hold h = find(holdId);
        if (h.status == Hold.Status.BOOKED) return paymentId.equals(h.paymentId) ? Result.BOOKED : Result.REFUND;
        if (h.status == Hold.Status.CANCELLED) return Result.REFUND;
        boolean untouched = h.seats.stream().allMatch(s -> bySeat.get(s) == h);
        if (!h.blocks(clock.instant()) && !untouched) return Result.REFUND;
        h.status = Hold.Status.BOOKED;
        h.paymentId = paymentId;
        return Result.BOOKED;
    }
    synchronized void cancel(int holdId) {
        Hold h = find(holdId);
        if (h.status == Hold.Status.BOOKED) throw new IllegalStateException("already booked");
        h.status = Hold.Status.CANCELLED;
    }
    private boolean isFree(String seat) {
        Hold h = bySeat.get(seat);
        return h == null || !h.blocks(clock.instant());             // lazy expiry: compare, do not wait
    }
    private Hold find(int id) {
        Hold h = holds.get(id);
        if (h == null) throw new IllegalArgumentException("no hold " + id);
        return h;
    }
}

public class TicketBooking {
    static Instant now = Instant.parse("2026-12-22T18:00:00Z");
    static void seconds(long s) { now = now.plusSeconds(s); }
    static String error(Runnable r) {
        try { r.run(); return "ok"; } catch (RuntimeException e) { return e.getMessage(); }
    }

    public static void main(String[] args) {
        List<Seat> hall = List.of(new Seat("A1", "gold"), new Seat("A2", "gold"), new Seat("B1", "silver"), new Seat("B2", "silver"), new Seat("B3", "silver"));
        Show evening = new Show(1, "Interstellar", now.plusSeconds(7200), hall, Map.of("gold", 30000L, "silver", 18000L));
        Show late = new Show(2, "Interstellar", now.plusSeconds(18000), hall, Map.of("gold", 25000L, "silver", 15000L));
        SeatMap map = new SeatMap(evening, () -> now), lateMap = new SeatMap(late, () -> now);

        Hold asha = map.hold("Asha", List.of("A1", "A2", "B1"));
        System.out.println("Asha holds " + asha.seats + " for " + asha.cents);
        System.out.println("free at 20:00 " + map.available() + ", free at 23:00 " + lateMap.available());

        System.out.println("Ravi wants B1 + B2: " + error(() -> map.hold("Ravi", List.of("B2", "B1"))));
        System.out.println("nothing half taken: " + map.available());
        System.out.println("seven seats: " + error(() -> map.hold("Ravi", List.of("1", "2", "3", "4", "5", "6", "7"))));

        System.out.println("payment P1: " + map.confirm(asha.id, "P1") + ", repeated: " + map.confirm(asha.id, "P1") + ", second card P2: " + map.confirm(asha.id, "P2"));
        System.out.println("cancel a booking: " + error(() -> map.cancel(asha.id)));

        Hold ravi = map.hold("Ravi", List.of("B2"));
        Hold meera = map.hold("Meera", List.of("B3"));
        seconds(299);
        System.out.println("after 4:59 " + map.available());
        seconds(1);
        System.out.println("after 5:00 " + map.available());
        map.hold("Kiran", List.of("B2"));
        System.out.println("Ravi pays too late, seat gone:       " + map.confirm(ravi.id, "P3"));
        System.out.println("Meera pays too late, seat untouched: " + map.confirm(meera.id, "P4"));
        System.out.println("free " + map.available());
    }
}
`, out: `Asha holds [A1, A2, B1] for 78000
free at 20:00 [B2, B3], free at 23:00 [A1, A2, B1, B2, B3]
Ravi wants B1 + B2: B1 is not available
nothing half taken: [B2, B3]
seven seats: 1 to 6 seats
payment P1: BOOKED, repeated: BOOKED, second card P2: REFUND
cancel a booking: already booked
after 4:59 []
after 5:00 [B2, B3]
Ravi pays too late, seat gone:       REFUND
Meera pays too late, seat untouched: BOOKED
free []` },
  codes: [
    { title: 'JAVA', name: 'OnSale.java', noviz: true, local: 'Uses real parallel threads.', note: '400 users, overlapping pairs in both orders, one lock per show against sorted locks per seat. The invariants are checked, not the winners.', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.locks.ReentrantLock;

interface Seats { boolean take(String user, List<Integer> seats); String[] owners(); }

class LockPerShow implements Seats {
    private final String[] owner;
    LockPerShow(int n) { owner = new String[n]; }
    public synchronized boolean take(String user, List<Integer> seats) {
        for (int s : seats) if (owner[s] != null) return false;
        for (int s : seats) owner[s] = user;
        return true;
    }
    public synchronized String[] owners() { return owner.clone(); }
}

/** More parallel, but only free of deadlocks because everybody locks in ascending order. */
class LockPerSeat implements Seats {
    private final String[] owner;
    private final ReentrantLock[] locks;
    LockPerSeat(int n) {
        owner = new String[n];
        locks = new ReentrantLock[n];
        Arrays.setAll(locks, i -> new ReentrantLock());
    }
    public boolean take(String user, List<Integer> seats) {
        List<Integer> sorted = new ArrayList<>(new TreeSet<>(seats));
        sorted.forEach(s -> locks[s].lock());
        try {
            for (int s : sorted) if (owner[s] != null) return false;
            for (int s : sorted) owner[s] = user;
            return true;
        } finally {
            sorted.forEach(s -> locks[s].unlock());
        }
    }
    public String[] owners() { return owner.clone(); }   // called when all users are done
}

public class OnSale {
    static void rush(String name, Seats seats, int n) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(16);
        CountDownLatch start = new CountDownLatch(1);
        Map<String, List<Integer>> won = new ConcurrentHashMap<>();
        List<Future<?>> all = new ArrayList<>();
        for (int u = 0; u < 400; u++) {
            String user = "U" + u;
            int s = u % (n - 1);
            List<Integer> pair = u % 2 == 0 ? List.of(s, s + 1) : List.of(s + 1, s);   // both orders
            all.add(pool.submit(() -> {
                start.await();
                if (seats.take(user, pair)) won.put(user, pair);
                return null;
            }));
        }
        start.countDown();
        for (Future<?> f : all) f.get(10, TimeUnit.SECONDS);       // a deadlock would end here
        pool.shutdown();

        String[] owner = seats.owners();
        long sold = Arrays.stream(owner).filter(Objects::nonNull).count();
        boolean complete = won.entrySet().stream().allMatch(e -> e.getValue().stream().allMatch(s -> e.getKey().equals(owner[s])));
        boolean noGap = true;                                      // two free neighbours would mean a wrongly refused user
        for (int i = 0; i + 1 < n; i++) noGap &= owner[i] != null || owner[i + 1] != null;
        System.out.println(name + ": sold = 2 x winners " + (sold == 2L * won.size()) + ", winners have both seats " + complete + ", no free pair left " + noGap);
    }
    public static void main(String[] args) throws Exception {
        rush("lock per show", new LockPerShow(100), 100);
        rush("lock per seat", new LockPerSeat(100), 100);
    }
}
`, out: `lock per show: sold = 2 x winners true, winners have both seats true, no free pair left true
lock per seat: sold = 2 x winners true, winners have both seats true, no free pair left true` },
    { title: 'JAVA', name: 'SeatsInSql.java', noviz: true, lib: 'Spring JDBC 7.1 (spring-tx, H2)', note: 'For several servers: a conditional UPDATE, and the row count decides between commit and rollback. Plain JDBC, run on H2.', src: `import java.sql.*;
import java.util.*;

public class SeatsInSql {
    static Connection open() throws SQLException {
        Connection c = DriverManager.getConnection("jdbc:h2:mem:cinema;DB_CLOSE_DELAY=-1");
        c.setAutoCommit(false);
        return c;
    }

    /** All or nothing: every wanted row must have been free at this moment. */
    static boolean hold(int show, String holdId, List<String> seats, long now) throws SQLException {
        String marks = String.join(",", Collections.nCopies(seats.size(), "?"));
        String sql = "UPDATE show_seat SET status = 'HELD', hold_id = ?, held_until = ? "
                   + "WHERE show_id = ? AND seat IN (" + marks + ") "
                   + "AND (status = 'FREE' OR status = 'HELD' AND held_until <= ?)";
        try (Connection c = open(); PreparedStatement ps = c.prepareStatement(sql)) {
            int i = 1;
            ps.setString(i++, holdId);
            ps.setLong(i++, now + 300);
            ps.setInt(i++, show);
            for (String s : seats) ps.setString(i++, s);
            ps.setLong(i, now);
            int rows = ps.executeUpdate();
            if (rows == seats.size()) c.commit(); else c.rollback();
            System.out.println("  " + holdId + " " + seats + ": " + rows + " of " + seats.size() + " rows -> " + (rows == seats.size() ? "COMMIT" : "ROLLBACK"));
            return rows == seats.size();
        }
    }
    static boolean confirm(String holdId, int count, long now) throws SQLException {
        String sql = "UPDATE show_seat SET status = 'SOLD' WHERE hold_id = ? AND status = 'HELD' AND held_until > ?";
        try (Connection c = open(); PreparedStatement ps = c.prepareStatement(sql)) {
            ps.setString(1, holdId);
            ps.setLong(2, now);
            boolean ok = ps.executeUpdate() == count;
            if (ok) c.commit(); else c.rollback();
            return ok;
        }
    }
    static String plan(int show) throws SQLException {
        StringBuilder sb = new StringBuilder();
        try (Connection c = open(); Statement st = c.createStatement();
             ResultSet rs = st.executeQuery("SELECT seat, status, hold_id FROM show_seat WHERE show_id = " + show + " ORDER BY seat")) {
            while (rs.next()) sb.append(rs.getString(1)).append('=').append(rs.getString(2)).append(rs.getString(3) == null ? "" : ":" + rs.getString(3)).append(' ');
        }
        return sb.toString().trim();
    }

    public static void main(String[] args) throws SQLException {
        try (Connection c = open(); Statement st = c.createStatement()) {
            st.execute("CREATE TABLE show_seat (show_id INT, seat VARCHAR(4), status VARCHAR(4) DEFAULT 'FREE' NOT NULL, "
                     + "hold_id VARCHAR(10), held_until BIGINT, PRIMARY KEY (show_id, seat))");
            for (String s : List.of("F7", "F8", "F9")) st.execute("INSERT INTO show_seat (show_id, seat) VALUES (1, '" + s + "')");
            c.commit();
        }
        long t = 1000;                                              // seconds
        hold(1, "H1", List.of("F7", "F8"), t);
        hold(1, "H2", List.of("F8", "F9"), t + 10);
        System.out.println(plan(1));
        System.out.println("H1 confirmed in time: " + confirm("H1", 2, t + 299));
        hold(1, "H3", List.of("F9"), t + 300);
        System.out.println("H3 confirmed too late: " + confirm("H3", 1, t + 600));
        hold(1, "H4", List.of("F9"), t + 600);
        System.out.println(plan(1));
    }
}
`, out: `  H1 [F7, F8]: 2 of 2 rows -> COMMIT
  H2 [F8, F9]: 1 of 2 rows -> ROLLBACK
F7=HELD:H1 F8=HELD:H1 F9=FREE
H1 confirmed in time: true
  H3 [F9]: 1 of 1 rows -> COMMIT
H3 confirmed too late: false
  H4 [F9]: 1 of 1 rows -> COMMIT
F7=SOLD:H1 F8=SOLD:H1 F9=HELD:H4` },
  ],
  quiz: [
    ['Where is “booked” stored?', ['In the seat of the hall', 'For the pair of show and seat', 'In the film', 'In the user'], 1, 'The same seat is booked at 18:00 and free at 21:00.'],
    ['Why is there no lock during the payment?', ['Payments are fast', 'The provider forbids it', 'It would be held for minutes and block others', 'Locks cost money'], 2, 'The hold with an end time replaces the long lock.'],
    ['A hold expired, the seat has a new holder, now the old payment arrives. What does confirm return?', ['BOOKED', 'REFUND', 'null', 'An exception and nothing else'], 1, 'The money has to go back; this is a normal result.'],
  ],
  cheat: ['State per `(show, seat)`, never in the hall’s seat.', '`FREE → HELD(expiresAt) → BOOKED`.', 'Hold: check all seats, then take all, under the lock of the show.', 'Lazy expiry: `now.isBefore(expiresAt)`; no timer needed.', 'No lock and no transaction during the payment.', '`confirm`: same payment id = same answer; too late and gone = `REFUND`.', 'SQL: conditional `UPDATE`, row count = number of seats, else rollback.', 'Locks per seat only in sorted order.'],
}),
'lld-elevator': lesson({
  min: 30,
  learn: ['Tell hall calls from car calls', 'Model the car as a state machine with a tick', 'Implement LOOK: serve everything on the way, then turn', 'Compare FCFS, nearest first and LOOK by distance and fairness', 'Choose a car with a cost function', 'Test the system with a simulation and invariants'],
  met: ['Decision', 'Rule', 'Risk'],
  boxes: [['hall', 'Hall call', 'flag', 'floor + direction'], ['disp', 'Dispatcher', 'route', 'which car?'], ['car', 'Elevator', 'server', 'floor, direction, door'], ['stops', 'Stops', 'layers', 'car, up, down'], ['sched', 'LOOK', 'chart', 'where next?'], ['sim', 'Simulation', 'clock', 'tick by tick']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'CAR', c: ['floor 0', 'IDLE', 'doors closed'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Design an elevator”: a state machine and an algorithm',
      p: ['Someone presses “up” on the 3rd floor, the car comes, the person presses “9”. On the way others get in. Everybody has used an elevator, and that is why the interviewer expects precise answers: does the car stop at floor 5 for someone who wants to go **down** while it is going up? What is next if people are waiting above and below?',
        'The exercise has three layers that must not be mixed: **one car** as a state machine (move, open, close), the **order of the stops** within a car, and the **distribution** of calls among several cars. If each layer has its own class, a new strategy is one more class. If all is in a `while (true)` with `Thread.sleep`, nothing can be tested.'],
      c: ['key', 'Three layers: the car moves, the scheduler orders, the dispatcher distributes.'], on: ['car', 'sched', 'disp'], note: 'call(3, UP) → Dispatcher → Elevator → step() step() step()', m: ['3 layers', '?', '?'], hub: [['sys', 'lld-elevator']] },
    { tag: 'CONCEPT', n: 'Two calls', h: 'Hall call and car call are different things',
      p: ['A **hall call** comes from the corridor: floor and *direction*, `(3, UP)`. The destination is unknown. A **car call** comes from inside: only the destination floor. The direction in the hall call is information: a car going up may take the person along on the way, a car going down should not stop for them, since they would have to travel in the wrong direction or block the others.',
        'If you represent both as `List<Integer> floors`, this information is lost, and the car stops for the wrong people. So the car has three sets: `carCalls`, `upCalls`, `downCalls`. Sets, because pressing a button five times is one wish. Modern systems with destination selection in the corridor have only one kind of call, `(from, to)`; ask which kind is meant.'],
      c: ['warn', 'A hall call without direction makes the car stop for people who want to go the other way.'], on: ['hall', 'stops'], f: [['hall', 'stops', 'good', '(3, UP)']], o: { mem: { l: 'STOPS OF A CAR', c: ['car: {9}', 'up: {3, 5}', 'down: {7}'], hl: [2] } }, note: 'Set<Integer> car, up, down;   // five presses = one stop', m: ['stop here?', 'only in my direction', 'one list for all'] },
    { tag: 'CONCEPT', n: 'State machine', h: 'State of the car and permitted transitions',
      p: ['The car has a floor, a direction (`UP`, `DOWN`, `IDLE`) and a door. Permitted: idle → move, move → open door, open → closed, closed → move or idle. **Forbidden**: moving with an open door, changing direction between floors. These two sentences are the safety rules, and they belong in the class `Elevator`, not in the scheduler; no strategy, however bad, can then violate them.',
        'Write a single method `step()` that carries out exactly **one** transition per unit of time: one floor further, or open the door, or close it. Real time comes from outside: in the simulation a loop calls `step()`, in the real system a timer or the motor control. So a test over an hour runs in a millisecond.'],
      table: [['State', 'Event', 'Next'], ['IDLE', 'call arrives', 'MOVING or DOOR_OPEN'], ['MOVING', 'floor with a stop reached', 'DOOR_OPEN'], ['DOOR_OPEN', 'time is up', 'door closes'], ['door closed', 'stops left', 'MOVING'], ['door closed', 'no stops', 'IDLE']],
      c: ['key', 'step() does one transition. No Thread.sleep in the model.'], on: ['car', 'sim'], f: [['sim', 'car', 'good', 'step()']], o: { mem: { l: 'ONE TICK EACH', c: ['3 ↑', '4 ↑', '5 door open', '5 door closed', '6 ↑'], hl: [2] } }, note: 'if (doorOpen) { doorOpen = false; return; }', m: ['which transition?', 'one per tick', 'sleep in the model'] },
    { tag: 'PROBLEM', n: 'FCFS', h: 'Serving calls in the order of arrival',
      p: ['The simplest rule: a queue, first come, first served. The car is on floor 5, and the calls are 1, 9, 2, 8. It goes 5 → 1 → 9 → 2 → 8: 4 + 8 + 7 + 6 = **25 floors**, passing 8 and 2 several times without stopping. People inside see their floor go by. Nobody would accept this elevator.',
        'Next idea: always the **nearest** call. From 5 that gives short distances, but it is unfair: if new calls keep coming in around the ground floor, the car stays there, and the person on floor 20 waits forever. This is *starvation*, the same problem as with the scheduling of disk heads, and it was solved there: SCAN and LOOK are borrowed from operating systems.'],
      c: ['warn', 'Nearest first can let a distant floor wait without limit.'], bad: ['sched'], o: { mem: { l: 'FCFS FROM 5: 1, 9, 2, 8', c: ['5→1: 4', '1→9: 8', '9→2: 7', '2→8: 6', '= 25'], hl: [4] } }, note: '25 floors for 4 calls', m: ['who is next?', 'arrival order', 'starvation'] },
    { tag: 'SOLUTION', n: 'LOOK', h: 'LOOK: keep the direction until nothing is left ahead',
      p: ['The car keeps its direction and stops wherever somebody wants to get out or in **in this direction**. If there is no request ahead, it turns. For the same calls: up from 5 to 8 and 9, then down to 2 and 1: 4 + 8 = **12 floors** instead of 25. No call waits longer than about one full round trip, so there is no starvation.',
        'SCAN always goes to the end of the building, LOOK only as far as the last request. For the turn there is one rule that many forget: at the topmost request the car also takes in the person who wants to go **down**, although it arrived going up. In code: if nothing is ahead and nobody here wants to go in my direction, change the direction *first*, then ask again whether to stop.'],
      c: ['key', 'Keep the direction while there is a request ahead. Then turn.'], on: ['sched', 'car'], f: [['sched', 'car', 'good', 'direction']], o: { mem: { l: 'LOOK FROM 5, GOING UP', c: ['8', '9 turn', '2', '1', '= 12'], hl: [1, 4] } }, note: 'if (!hasAhead(dir) && !stopHere(dir)) dir = dir.opposite();', m: ['who is next?', 'same direction first', 'turning floor'] },
    { tag: 'THEORY', n: 'When to stop', h: 'The stop rule in one line, and its edge cases',
      p: ['The car stops at a floor if someone wants to get out there, or if there is a hall call in the **direction of travel**. In code: `car.contains(floor) || hall(dir).contains(floor)`. A down call on floor 5 is passed by a car going up, as long as there is something above 5. It is served on the way back.',
        'Edge cases to say aloud. A call on the floor where the car stands idle: the door opens without moving. A car call for the current floor with the door open: ignore it or open again. A car call against the direction (someone gets in for “up” and presses 1): keep it, it is served after the turn. Calls outside the building: refuse in the constructor of the call or in `press`.'],
      table: [['Car goes', 'Stop on this floor', 'Stops?'], ['up', 'car call', 'yes'], ['up', 'hall call up', 'yes'], ['up', 'hall call down, more above', 'no'], ['up', 'hall call down, nothing above', 'yes, after turning'], ['idle', 'any', 'yes, at once']],
      c: ['tip', 'Four of five answers follow from one line; the fifth is the turning floor.'], on: ['stops', 'sched'], o: { mem: { l: 'GOING UP, AT 5', c: ['car {9}', 'up {5} → stop', 'down {5} → later'], hl: [1] } }, note: 'boolean stopHere(Dir d) { return car.contains(floor) || hall(d).contains(floor); }', m: ['stop here?', 'exit or same direction', 'floor 0 / top'] },
    { tag: 'CASE', n: 'A trip', h: 'A trip tick by tick',
      p: ['The car is at 0. Asha on 3 presses “up”, Ravi on 5 “down”. The car goes up, stops on 3; Asha gets in and presses 8. On 5 it does **not** stop: Ravi wants to go down, and there is still the 8 above. On 8 Asha gets out. Nothing ahead, so turn; down to 5, Ravi gets in, presses 0, and it goes to the ground floor.',
        'Follow this in the first code tab; the log prints one line per stop, with the number of the tick. This is also how you explain it at the whiteboard: a table with the columns tick, floor, direction, sets. Whoever plays through one example like this notices the error at the turning floor before the interviewer points it out.'],
      c: ['tip', 'Play through one trip with a call against the direction before writing code.'], on: ['car', 'stops', 'hall'], o: { mem: { l: 'STOPS', c: ['3 in', '(5 passed)', '8 out, turn', '5 in', '0 out'], hl: [1] } }, note: '0 ↑ 3 ⎕ ↑ 8 ⎕ ↓ 5 ⎕ ↓ 0 ⎕', m: ['trip', 'LOOK', '—'] },
    { tag: 'CONCEPT', n: 'Dispatcher', h: 'Several cars: a cost function chooses',
      p: ['With three cars, somebody has to decide who takes a hall call. `interface Dispatcher { Elevator choose(List<Elevator> cars, int floor, Dir dir); }`. Round robin distributes evenly and stupidly. Better is a **cost function**: how many ticks until the car would be there? If it is coming towards the floor in the right direction: the distance. If it is going away: the way to its turning point and back. In addition 2 ticks per stop on the way.',
        'The call then belongs to exactly **one** car, otherwise all three arrive and two of them in vain. A car call never goes through the dispatcher, since the person is already sitting in a particular car. Could one reassign a waiting call if another car becomes free in the meantime? Yes, that is a good improvement, as long as the call is moved and not copied.'],
      c: ['key', 'Estimated arrival time as cost. The call goes to exactly one car.'], on: ['disp', 'hall', 'car'], f: [['hall', 'disp', 'good', '(6, UP)'], ['disp', 'car', 'good', 'min cost']], o: { mem: { l: 'CALL (6, UP)', c: ['A: 2 ↑ → 4', 'B: 7 ↑ to 10 → 7+', 'C: idle on 8 → 2 ✓'], hl: [2] } }, note: 'cars.stream().min(comparingInt(c -> c.cost(floor, dir)))', m: ['which car?', 'earliest arrival', 'three for one'] },
    { tag: 'TRADE-OFF', n: 'Goals', h: 'Which goal does the strategy pursue?',
      p: ['Average waiting time, maximum waiting time, energy and crowding contradict each other. In the morning everybody is on the ground floor and wants to go up; then idle cars should drive **back down** before anyone calls. In the evening it is reversed. At night one car is enough. One strategy does not suit all times, so it is exchangeable at run time.',
        'In the interview state which goal you choose: “I minimise the average waiting time and use LOOK, which limits the maximum.” Then you may mention refinements: zones per car in high buildings, express cars, penalty for full cars, destination selection. Implement one, name the rest. A half-finished machine-learning dispatcher impresses nobody.'],
      table: [['Strategy', 'Good', 'Weak'], ['round robin', 'trivial', 'ignores position'], ['nearest car', 'short ways', 'ignores direction and stops'], ['estimated arrival', 'good average', 'needs a cost model'], ['zones', 'tall buildings', 'uneven load'], ['destination selection', 'groups passengers', 'different buttons needed']],
      c: ['tip', 'Name the goal first, then the strategy.'], on: ['disp'], note: 'morning: idle cars return to floor 0', m: ['what is good?', 'average wait', 'goals conflict'] },
    { tag: 'CONCEPT', n: 'Concurrency', h: 'Buttons come from many threads, the car moves in one',
      p: ['Buttons are pressed at any time, while the control moves the cars. Both use the same sets. The simplest safe solution: **one thread owns the cars**. Buttons only put an event into a `BlockingQueue`; the control loop empties the queue at the start of each tick and then calls `step()`. The state of the cars needs no lock, because no second thread touches it. This is *confinement* from the previous module.',
        'The alternative is `synchronized` on `press` and `step`. That is correct as long as the dispatcher does not read several cars while they move: then the cost would be calculated with values from different moments. With a queue this question does not arise. And the display outside? It receives an immutable snapshot after each tick, `record View(int floor, Dir dir, boolean open)`.'],
      c: ['key', 'One control thread, a queue for button events. No locks on the cars.'], on: ['hall', 'disp', 'car'], f: [['hall', 'disp', 'data', 'BlockingQueue']], o: { mem: { l: 'LOOP', c: ['1 drain the queue', '2 dispatch', '3 step() for all cars', '4 publish the view'], hl: [0] } }, note: 'for (;;) { events.drainTo(batch); batch.forEach(this::dispatch); cars.forEach(Elevator::step); }', m: ['who may write?', 'one thread', 'mixed moments'] },
    { tag: 'CASE', n: 'Special modes', h: 'Overload, maintenance, fire alarm',
      p: ['**Overload**: the door does not close until someone gets out; a condition in the transition “close”. A full car should not stop for hall calls either, as nobody can get in. **Maintenance**: the car accepts no new calls, its hall calls go back to the dispatcher and are distributed again. **Fire**: delete all calls, go to the ground floor without stopping, open and stay open.',
        'Whether these are `if`s or the *State* pattern depends on the number. With three modes that treat nearly every event differently, a class per mode is clearer: `NormalMode`, `FireMode`, `MaintenanceMode`, each with `onCall` and `next`. The safety rule “never move with an open door” stays in the car and applies in every mode.'],
      c: ['warn', 'If a car goes out of service, its hall calls must return to the dispatcher. Otherwise people wait forever.'], on: ['car', 'disp'], f: [['car', 'disp', 'data', 'give calls back']], o: { mem: { l: 'MODES', c: ['NORMAL', 'FULL: no hall stops', 'MAINTENANCE: calls back', 'FIRE: to 0, open'], hl: [2] } }, note: 'for (Call c : car.drainHallCalls()) dispatcher.assign(c);', m: ['which mode?', 'state pattern', 'lost calls'] },
    { tag: 'CASE', n: 'Simulation', h: 'Test: 300 passengers and a few laws',
      p: ['A single trip is tested with an expected log. For the whole system you need a **simulation**: passengers with time, start and destination from a random generator with a fixed seed; per tick new calls come in, all cars step, people get in and out. At the end you check laws, not details: everybody has arrived; nobody travelled in the wrong direction; no car left the building; it never moved with an open door.',
        'And you get numbers to compare strategies: average and maximum waiting time. The second tab lets round robin compete with the cost function, on the same passengers. This is the point at which a design discussion becomes measurable. “I would measure it with a simulation” is one of the best sentences in this round.'],
      c: ['key', 'Same passengers, same seed, two strategies: only then is the comparison fair.'], on: ['sim', 'disp', 'car'], f: [['sim', 'car', 'good', '300 people']], note: 'arrived == 300 && maxFloor <= top && everyone rides in one direction', m: ['is it better?', 'measure', 'gut feeling'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'What is asked next',
      p: ['The follow-ups go in two directions: more reality (doors, weight, failure) or more scale (30 cars, 80 floors). Both hit one of the three layers. Say which one before you answer.',
        'Also be ready for the opposite question: “Isn’t this over-designed for one car?” With a single car the dispatcher disappears, the rest stays. The separation of `step()` and scheduling is worthwhile even then, because it is what makes the code testable.'],
      table: [['Question', 'Layer and answer'], ['80 floors, 30 cars?', 'dispatcher: zones, express cars, destination selection'], ['Door blocked?', 'car: door timer starts again; after 3 times a buzzer'], ['Car broken?', 'car reports a failure, dispatcher redistributes'], ['VIP mode?', 'a call with priority, only served in idle or by one reserved car'], ['Someone presses all floors?', 'with few people on board, cancel after two empty stops'], ['Energy?', 'cost function with a surcharge for starting an idle car'], ['Real motor?', 'interface `Motor`, the state machine reacts to sensor events']],
      c: ['tip', 'First name the layer, then the change.'], on: ['disp', 'car', 'sched'], note: '“That is a question for the dispatcher. The car does not change.”', m: ['—', '—', '—'] },
    { tag: 'RECAP', n: 'Rules', h: 'The elevator on one page',
      p: ['Three layers, one line for stopping, one rule for turning, one cost function. The rest is reality that you add as needed.',
        'Next comes hotel booking. There time itself becomes the resource: not one seat, but every single night of a stay.'],
      table: [['Decision', 'Reason'], ['hall call with direction', 'no stops for the wrong people'], ['three sets', 'repeated presses count once'], ['`step()` = one transition', 'testable without time'], ['LOOK', 'short ways, no starvation'], ['turn first, then ask again', 'the topmost down call is served'], ['cost = estimated arrival', 'one car per call'], ['one control thread + queue', 'no locks on the cars'], ['simulation with laws', 'strategies become comparable']],
      c: ['key', 'Car moves safely, LOOK orders, dispatcher distributes.'], on: ['hall', 'disp', 'car', 'stops', 'sched', 'sim'], note: 'stop = exit here or hall call in my direction', m: ['3 layers', '—', '—'] },
  ],
  code: { title: 'JAVA', name: 'OneElevator.java', noviz: true, note: 'One car as a state machine with LOOK, printed tick by tick, and the distance compared with FCFS.', src: `import java.util.*;

enum Dir {
    UP(1), DOWN(-1), IDLE(0);
    final int delta;
    Dir(int delta) { this.delta = delta; }
    Dir opposite() { return this == UP ? DOWN : this == DOWN ? UP : IDLE; }
}

class Elevator {
    private final int top;
    private final TreeSet<Integer> car = new TreeSet<>();                      // destinations of people inside
    private final Map<Dir, TreeSet<Integer>> hall = new EnumMap<>(Map.of(Dir.UP, new TreeSet<>(), Dir.DOWN, new TreeSet<>()));
    private int floor;
    private Dir dir = Dir.IDLE;
    private boolean open;

    Elevator(int top, int floor) { this.top = top; this.floor = floor; }
    int floor() { return floor; }
    Dir dir() { return dir; }
    boolean isOpen() { return open; }

    void press(int target) { check(target); if (!(open && target == floor)) car.add(target); }
    void call(int from, Dir d) {
        check(from);
        if (d == Dir.IDLE) throw new IllegalArgumentException("a hall call needs a direction");
        hall.get(d).add(from);
    }
    private void check(int f) { if (f < 0 || f > top) throw new IllegalArgumentException("no floor " + f); }

    /** Exactly one transition: close the door, open the door, or move one floor. */
    void step() {
        if (open) { open = false; return; }
        chooseDirection();
        if (stopHere(dir)) {
            open = true;
            car.remove(floor);
            if (dir != Dir.IDLE) hall.get(dir).remove(floor);
        } else floor += dir.delta;                                             // the door is certainly closed here
    }
    private void chooseDirection() {
        if (dir == Dir.IDLE) {
            if (hall.get(Dir.DOWN).contains(floor) && !hall.get(Dir.UP).contains(floor)) dir = Dir.DOWN;
            else if (stopHere(Dir.UP)) dir = Dir.UP;
            else if (ahead(Dir.UP) || ahead(Dir.DOWN)) dir = distance(Dir.UP) <= distance(Dir.DOWN) ? Dir.UP : Dir.DOWN;
        } else if (!ahead(dir) && !stopHere(dir)) {                            // LOOK: nothing left in this direction
            Dir back = dir.opposite();
            dir = ahead(back) || stopHere(back) ? back : Dir.IDLE;
        }
    }
    private boolean stopHere(Dir d) { return car.contains(floor) || d != Dir.IDLE && hall.get(d).contains(floor); }
    private boolean ahead(Dir d) { return distance(d) < Integer.MAX_VALUE; }

    /** Floors to the nearest request of any kind in this direction. */
    private int distance(Dir d) {
        int best = Integer.MAX_VALUE;
        for (TreeSet<Integer> s : List.of(car, hall.get(Dir.UP), hall.get(Dir.DOWN))) {
            Integer f = d == Dir.UP ? s.higher(floor) : s.lower(floor);
            if (f != null) best = Math.min(best, Math.abs(f - floor));
        }
        return best;
    }
}

public class OneElevator {
    static final Map<Dir, String> ARROW = Map.of(Dir.UP, "up", Dir.DOWN, "down", Dir.IDLE, "idle");

    static int fcfs(int from, int... calls) {
        int way = 0;
        for (int c : calls) { way += Math.abs(c - from); from = c; }
        return way;
    }
    static int look(int from, int... calls) {
        Elevator e = new Elevator(10, from);
        for (int c : calls) e.press(c);
        int way = 0;
        do {
            int before = e.floor();
            e.step();
            way += Math.abs(e.floor() - before);
        } while (e.dir() != Dir.IDLE);
        return way;
    }

    public static void main(String[] args) {
        Elevator e = new Elevator(10, 0);
        e.call(3, Dir.UP);                 // Asha wants to go up
        e.call(5, Dir.DOWN);               // Ravi wants to go down
        for (int t = 1; t <= 40; t++) {
            e.step();
            if (e.isOpen()) {
                String who = switch (e.floor()) { case 3 -> "Asha gets in, presses 8"; case 5 -> "Ravi gets in, presses 0"; case 8 -> "Asha gets out"; default -> "Ravi gets out"; };
                System.out.println("tick " + t + ": floor " + e.floor() + ", " + ARROW.get(e.dir()) + ", " + who);
                if (e.floor() == 3) e.press(8);
                if (e.floor() == 5) e.press(0);
            }
            if (e.dir() == Dir.IDLE) { System.out.println("tick " + t + ": idle on floor " + e.floor()); break; }
        }

        System.out.println("calls 1, 9, 2, 8 from floor 5: FCFS " + fcfs(5, 1, 9, 2, 8) + " floors, LOOK " + look(5, 1, 9, 2, 8) + " floors");

        Elevator top = new Elevator(10, 0);
        top.call(10, Dir.DOWN);
        for (int i = 0; i < 11; i++) top.step();
        System.out.println("down call on the top floor: floor " + top.floor() + ", open " + top.isOpen() + ", now going " + ARROW.get(top.dir()));
        try { top.press(11); } catch (IllegalArgumentException x) { System.out.println(x.getMessage()); }
    }
}
`, out: `tick 4: floor 3, up, Asha gets in, presses 8
tick 11: floor 8, up, Asha gets out
tick 16: floor 5, down, Ravi gets in, presses 0
tick 23: floor 0, down, Ravi gets out
tick 25: idle on floor 0
calls 1, 9, 2, 8 from floor 5: FCFS 25 floors, LOOK 12 floors
down call on the top floor: floor 10, open true, now going down
no floor 11` },
  codes: [
    { title: 'JAVA', name: 'ElevatorBank.java', noviz: true, note: 'Three cars, 300 passengers from a fixed seed, two dispatchers. The laws are checked in every tick, the waiting times are compared.', src: `import java.util.*;
import java.util.function.IntSupplier;

enum Dir { UP, DOWN, IDLE }
record Passenger(int time, int from, int to) { Dir dir() { return to > from ? Dir.UP : Dir.DOWN; } }

class Car {
    final TreeSet<Integer> car = new TreeSet<>(), up = new TreeSet<>(), down = new TreeSet<>();
    final List<Passenger> inside = new ArrayList<>();
    int floor; Dir dir = Dir.IDLE; boolean open;

    TreeSet<Integer> hall(Dir d) { return d == Dir.UP ? up : down; }
    boolean stopHere(Dir d) { return car.contains(floor) || d != Dir.IDLE && hall(d).contains(floor); }
    boolean ahead(Dir d) {
        for (TreeSet<Integer> s : List.of(car, up, down)) if ((d == Dir.UP ? s.higher(floor) : s.lower(floor)) != null) return true;
        return false;
    }
    void step() {
        if (open) { open = false; return; }
        if (dir == Dir.IDLE) dir = up.contains(floor) || ahead(Dir.UP) ? Dir.UP : down.contains(floor) || ahead(Dir.DOWN) ? Dir.DOWN : Dir.IDLE;
        if (dir != Dir.IDLE && !ahead(dir) && !stopHere(dir)) {
            Dir back = dir == Dir.UP ? Dir.DOWN : Dir.UP;
            dir = ahead(back) || stopHere(back) ? back : Dir.IDLE;
        }
        if (dir == Dir.IDLE) return;
        if (stopHere(dir)) { open = true; car.remove(floor); hall(dir).remove(floor); }
        else floor += dir == Dir.UP ? 1 : -1;
    }
    /** Estimated ticks until this car could pick somebody up: way plus 2 per stop. */
    int cost(int target, Dir want) {
        int stops = car.size() + up.size() + down.size();
        if (dir == Dir.IDLE) return Math.abs(target - floor);
        boolean towards = dir == Dir.UP ? target >= floor : target <= floor;
        if (towards && want == dir) return Math.abs(target - floor) + 2 * stops;
        int turn = floor;                                                  // last request in the present direction
        for (TreeSet<Integer> s : List.of(car, up, down)) for (int f : s) turn = dir == Dir.UP ? Math.max(turn, f) : Math.min(turn, f);
        if (towards) turn = dir == Dir.UP ? Math.max(turn, target) : Math.min(turn, target);
        return Math.abs(turn - floor) + Math.abs(turn - target) + 2 * stops;
    }
}
interface Dispatcher { Car choose(List<Car> cars, int floor, Dir dir); }

public class ElevatorBank {
    static final int TOP = 15;

    static String simulate(List<Passenger> people, Dispatcher dispatcher) {
        List<Car> cars = List.of(new Car(), new Car(), new Car());
        Map<Car, List<Passenger>> waiting = new LinkedHashMap<>();
        for (Car c : cars) waiting.put(c, new ArrayList<>());
        long waitSum = 0; int waitMax = 0, arrived = 0, next = 0, tick = 0;

        for (; arrived < people.size(); tick++) {
            if (tick > 20_000) throw new AssertionError("somebody never arrives");
            for (; next < people.size() && people.get(next).time() == tick; next++) {
                Passenger p = people.get(next);
                Car c = dispatcher.choose(cars, p.from(), p.dir());
                c.hall(p.dir()).add(p.from());                             // the call belongs to exactly one car
                waiting.get(c).add(p);
            }
            for (Car c : cars) {
                int before = c.floor; boolean wasOpen = c.open;
                c.step();
                if (c.floor < 0 || c.floor > TOP) throw new AssertionError("left the building");
                if (c.floor != before && (wasOpen || c.open)) throw new AssertionError("moved with an open door");
                if (!c.open) continue;
                for (Iterator<Passenger> it = c.inside.iterator(); it.hasNext(); )
                    if (it.next().to() == c.floor) { it.remove(); arrived++; }
                for (Iterator<Passenger> it = waiting.get(c).iterator(); it.hasNext(); ) {
                    Passenger p = it.next();
                    if (p.from() != c.floor || p.dir() != c.dir) continue;  // wrong direction: keep waiting
                    it.remove();
                    c.inside.add(p);
                    c.car.add(p.to());
                    waitSum += tick - p.time();
                    waitMax = Math.max(waitMax, tick - p.time());
                }
            }
        }
        return String.format(Locale.ROOT, "all %d arrived, average wait %.1f, longest %d", arrived, (double) waitSum / arrived, waitMax);
    }

    public static void main(String[] args) {
        Random r = new Random(7);
        IntSupplier floor = () -> r.nextInt(TOP + 1);
        List<Passenger> people = new ArrayList<>();
        for (int i = 0, t = 0; i < 300; i++) {
            t += r.nextInt(8);
            int from = r.nextInt(3) == 0 ? 0 : floor.getAsInt(), to;
            do to = floor.getAsInt(); while (to == from);
            people.add(new Passenger(t, from, to));
        }
        int[] turn = {0};
        System.out.println("round robin:       " + simulate(people, (cars, f, d) -> cars.get(turn[0]++ % cars.size())));
        System.out.println("estimated arrival: " + simulate(people, (cars, f, d) -> Collections.min(cars, Comparator.comparingInt(c -> c.cost(f, d)))));
    }
}
`, out: `round robin:       all 300 arrived, average wait 16.3, longest 44
estimated arrival: all 300 arrived, average wait 7.8, longest 43` },
  ],
  quiz: [
    ['The car goes up and passes floor 5, where somebody pressed “down”. There is still a request for floor 8. What does it do?', ['Stop at 5', 'Go on, and stop at 5 on the way back', 'Delete the call', 'Turn at once'], 1, 'Only calls in the direction of travel are served on the way.'],
    ['Why does LOOK avoid starvation?', ['It always serves the nearest call', 'It sorts by arrival', 'Each floor is passed at the latest after one round trip', 'It uses more cars'], 2, 'The direction is kept until nothing is left ahead, then the other side comes.'],
    ['Who assigns a car call from inside the car?', ['The dispatcher', 'Nobody, it belongs to this car', 'All cars together', 'The next free car'], 1, 'The person is already inside.'],
  ],
  cheat: ['Hall call = floor + direction; car call = destination.', 'Three sets per car: `car`, `up`, `down`.', '`step()`: close, open, or one floor; never move with an open door.', 'Stop = `car.contains(f) || hall(dir).contains(f)`.', 'LOOK: keep the direction while something is ahead, then turn and ask again.', 'Dispatcher: smallest estimated arrival, one car per call.', 'Button events into a queue, one thread moves the cars.', 'Simulation: everybody arrives, nobody rides backwards; compare with the same seed.'],
}),
'lld-hotel-booking': lesson({
  min: 29,
  learn: ['Model a stay as a half-open date range', 'Sell room types per night, not room numbers', 'Compute availability as a minimum over nights', 'Know why counting is enough: rooms can always be assigned', 'Price each night and freeze the quote', 'Cancel, change and overbook with clear rules'],
  met: ['Resource', 'Unit', 'Risk'],
  boxes: [['search', 'Search', 'search', 'city, dates, guests'], ['stay', 'Stay', 'clock', '[check-in, check-out)'], ['inv', 'Inventory', 'grid', 'sold per type and night'], ['rate', 'RatePlan', 'dollar', 'price per night'], ['res', 'Reservation', 'doc', 'type, nights, price'], ['room', 'Room', 'key', 'only at check-in']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'DELUXE, 3 ROOMS: SOLD PER NIGHT', c: ['Mon 0', 'Tue 0', 'Wed 0', 'Thu 0'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Design OYO”: the resource is a night, not a room',
      p: ['Guests search for a city, dates and number of people, see hotels with prices, book, pay, come, get a key, leave. At first it looks like cinema seats. But a stay covers **several nights**, and each night is a separate resource. A room can be free on Monday and Wednesday and still be useless for someone who wants to stay from Monday to Thursday.',
        'And there is a second difference: the guest does not choose room 204 but “a deluxe room”. This freedom is worth money, since the hotel can decide until check-in who gets which room. Whoever overlooks it and books room numbers right from the start creates gaps that nobody can fill. Both points together make up the design.'],
      c: ['key', 'You sell “a deluxe room for the night of the 24th”. The number comes with the key.'], on: ['stay', 'inv', 'res'], note: 'reserve(DELUXE, 24 Dec → 27 Dec) = 3 nights', m: ['room type', 'one night', 'number too early'] },
    { tag: 'CONCEPT', n: 'Scope', h: 'Questions, scope and the four operations',
      p: ['Ask: do guests choose a room type or a certain room? Does the price vary from night to night? Pay now or at the hotel? Until when is cancellation free? May the hotel overbook? One hotel or a marketplace with thousands? For each answer, decide whether it changes a class or only a rule. “Thousands of hotels” changes nearly nothing in the core, because hotels do not compete with each other.',
        'The core: `available(type, stay)`, `quote(type, stay)`, `reserve(quote, guest)`, `cancel(reservation)`, and at the front desk `checkIn(reservation) → room number`. Search by city and stars is a read model over many hotels, as with the cinema catalogue. We leave out reviews, photographs and the channel to other portals, but mention the last one: it is the reason why availability must be exact.'],
      table: [['Question', 'Our answer'], ['choice', 'room type'], ['price', 'per night, weekends dearer'], ['cancellation', 'free until 48 h before, then one night'], ['overbooking', 'a rule, default 0'], ['check-in', 'assigns the number']],
      c: ['tip', 'Ask first whether a type or a room is booked. It decides the entire data model.'], on: ['search', 'res'], note: 'available · quote · reserve · cancel · checkIn', m: ['type', 'night', '—'] },
    { tag: 'CONCEPT', n: 'Half-open', h: 'Check-out day is not a night',
      p: ['A stay from 24 to 27 December has three nights: 24, 25, 26. On the 27th another guest can move in. So a stay is the **half-open** interval `[checkIn, checkOut)`. The number of nights is simply the difference in days, and two stays that touch do not overlap. Closed intervals would need `+1` and `−1` everywhere, and one of them is always wrong.',
        'The overlap test is one line: `a.in < b.out && b.in < a.out`. Learn it by heart; the usual attempt with four cases (“starts within, ends within, surrounds, is surrounded”) is long and often incomplete. Use `LocalDate`, not `Instant`: a hotel night is a calendar day at the hotel’s location, without time zone and without a time of day.'],
      c: ['key', 'Overlap: a.in < b.out && b.in < a.out. Touching stays do not overlap.'], on: ['stay'], o: { mem: { l: '24 → 27 DECEMBER', c: ['24 night', '25 night', '26 night', '27 leaves'], hl: [0, 1, 2] } }, note: 'long nights = ChronoUnit.DAYS.between(in, out);   in.datesUntil(out)', m: ['time', 'LocalDate', '±1 errors'] },
    { tag: 'PROBLEM', n: 'Rooms too early', h: 'Whoever assigns numbers at once refuses guests without need',
      p: ['Two rooms, 1 and 2. A books Monday–Wednesday and gets room 1. B books Wednesday–Friday; the system sees room 2 free and enters it there. Now C asks for Monday–Friday. Room 1 is taken at the beginning, room 2 at the end: **refused**. Yet A and B could both stay in room 1, one after the other, and room 2 would be free for the entire week.',
        'The early decision has broken the free time into pieces. It could be repaired by moving reservations around, but that is laborious and must be exact. If instead you only count, “on each night at most 2 sold”, C is accepted: Monday 1 sold, Tuesday 1, Wednesday 1, Thursday 1. The question is only whether a room assignment can *always* be found later. It can, and the reason follows.'],
      c: ['warn', 'An early room number is a decision without necessity, and it costs revenue.'], bad: ['room'], on: [], o: { mem: { l: 'WITH ROOM NUMBERS', c: ['R1: A Mon–Wed', 'R2: B Wed–Fri', 'C Mon–Fri ✗'], hl: [2] } }, note: 'R1: A then B   R2: C   ← possible, but no longer reachable', m: ['room number', 'whole stay', 'gaps'] },
    { tag: 'SOLUTION', n: 'Inventory', h: 'Per type and night one number: how many are sold',
      p: ['`Map<LocalDate, Integer> sold` per room type, plus the capacity. A stay is available if on **every** night `sold < capacity`; the number of rooms available is the **minimum** over the nights of `capacity − sold`. Booking means +1 on each night, cancelling −1. For a stay of three nights these are three accesses, no matter how many reservations exist.',
        'In the database it is the table `inventory (hotel, type, night, total, sold)`, one row per night; 20 types × 365 nights are only 7 300 rows per hotel and year. The total per night is also variable: if a room is being renovated in January, the total falls for those nights. And with “sold” being a number, a stay over several nights becomes a small transaction over several rows.'],
      c: ['key', 'Available = minimum over all nights. One full night is enough to make the stay impossible.'], on: ['inv', 'stay'], f: [['stay', 'inv', 'good', '3 nights']], o: { mem: { l: 'DELUXE, 3 ROOMS: SOLD', c: ['24: 1', '25: 3 full', '26: 0', '→ min = 0'], hl: [1, 3] } }, note: 'in.datesUntil(out).mapToInt(d -> total - sold(d)).min()', m: ['type', 'night', 'looking at the first night only'] },
    { tag: 'THEORY', n: 'Why counting works', h: 'At most n per night: then n rooms are sufficient',
      p: ['Claim: if on no night more than n stays are booked, n rooms suffice, without anyone changing rooms. Proof by a procedure: sort the stays by check-in and give each the first room that is free on that day. Assume none is free; then n stays that began earlier are still running, and with the new one there would be n + 1 on this night. Contradiction.',
        'This is a theorem about interval graphs (number of colours = largest overlap), the same as with meeting rooms. It holds as long as **all** stays may be reassigned. Once guests have moved in, their room is fixed; new arrivals later in the sorted order do not disturb this, so assigning on the day of arrival works. The second tab checks it with 2 000 random hotels.'],
      c: ['key', 'Largest overlap = number of rooms needed. That is why a counter per night is enough.'], on: ['inv', 'room'], f: [['inv', 'room', 'good', 'always assignable']], o: { mem: { l: 'SORTED BY CHECK-IN', c: ['A Mon–Wed → R1', 'C Mon–Fri → R2', 'B Wed–Fri → R1'], hl: [2] } }, note: 'max overlap ≤ n   ⇒   greedy assignment needs ≤ n rooms', m: ['room', 'interval', 'guest wants to change'] },
    { tag: 'CONCEPT', n: 'Prices', h: 'A price per night, a quote for the stay',
      p: ['Hotels do not have one price: weekends are dearer, New Year’s Eve much dearer, long stays cheaper. `interface RatePlan { long cents(RoomType type, LocalDate night); }` gives the price of one night, and the stay is the sum. Discounts for the entire stay (“7 nights, pay 6”) come afterwards, on the list of nights. Again pure functions, again whole cents.',
        'The guest must pay the price they were shown. So search and booking are connected by a **quote**: `Quote(type, stay, List<Line>, total, validUntil)`. `reserve(quote)` takes the price from the quote, not from today’s rate plan. If the quote has expired, there is a new one, and the guest must agree. Availability, on the other hand, is always checked anew at `reserve`; a quote is not a hold.'],
      c: ['warn', 'A quote guarantees the price, not the room. A hold guarantees the room.'], on: ['rate', 'res'], f: [['rate', 'res', 'good', 'quote']], o: { mem: { l: 'QUOTE', c: ['Thu 24: 80', 'Fri 25: 100', 'Sat 26: 100', '= 280, valid 15 min'], hl: [3] } }, note: 'record Quote(RoomType type, Stay stay, List<Line> lines, Instant validUntil) {}', m: ['price', 'night', 'price changes at the click'] },
    { tag: 'SOLUTION', n: 'Race', h: 'Two guests, the last room for one of three nights',
      p: ['Guest 1 wants 24–27, guest 2 wants 26–28, and on the 26th one room is left. Check and increment must happen in one step **for all nights**: under a lock per hotel and room type, first check all, then increment all. The critical section is short, and types do not compete with each other.',
        'In the database: `UPDATE inventory SET sold = sold + 1 WHERE type = ? AND night >= ? AND night < ? AND sold < total`, then compare the row count with the number of nights. If it is smaller, roll back. The same trick as with the seats. Two stays with overlapping nights may lock rows in a different order; lock them in ascending order of the night, or let the database abort one transaction and repeat it.'],
      c: ['key', 'Row count = number of nights, otherwise roll back. All nights or none.'], on: ['inv', 'res'], f: [['res', 'inv', 'good', '+1 on 3 rows']], o: { mem: { l: 'ROWS', c: ['24 ✓', '25 ✓', '26 full ✗', '2 of 3 → rollback'], hl: [2, 3] } }, note: 'UPDATE inventory SET sold = sold + 1 WHERE … AND sold < total   -- rows == nights ?', m: ['type', 'all nights', 'half a stay'] },
    { tag: 'CONCEPT', n: 'Life cycle', h: 'States of a reservation',
      p: ['`HELD` (payment is running, with an end time as with cinema seats) → `CONFIRMED` → `CHECKED_IN` → `CHECKED_OUT`. Branches: `CANCELLED` from the first two, `NO_SHOW` if nobody appears. The state decides which operations are allowed: a guest who has moved in cannot cancel, only leave early. Write the transitions down as a table in the enum, instead of an `if` in each method.',
        'Which states occupy inventory? `HELD` (until the end time), `CONFIRMED`, `CHECKED_IN`. With early departure the remaining nights are released, with a no-show the nights from the second onwards. Every transition that releases nights must do this **exactly once**. Therefore state change and counter change belong in the same transaction; a repeated cancellation finds the state `CANCELLED` and changes nothing.'],
      table: [['From', 'To', 'Nights released'], ['HELD', 'CONFIRMED', 'none'], ['HELD, CONFIRMED', 'CANCELLED', 'all'], ['CONFIRMED', 'NO_SHOW', 'from the second'], ['CHECKED_IN', 'CHECKED_OUT', 'not used ones']],
      c: ['warn', 'Cancelling twice must not release a night twice, or the hotel sells a room it does not have.'], on: ['res', 'inv'], f: [['res', 'inv', 'data', '−1 once']], note: 'if (!state.canBecome(CANCELLED)) throw …;', m: ['reservation', 'state', 'released twice'] },
    { tag: 'CASE', n: 'Cancellation', h: 'Refunds are a rule with a clock',
      p: ['“Free until 48 hours before 15:00 on the day of arrival, afterwards the first night is charged, after arrival time the whole amount.” That is `interface CancellationPolicy { long refund(Reservation r, Instant now); }`. The policy belongs to the **reservation**, not to the hotel: whoever booked the cheap non-refundable rate keeps it, even if the hotel changes its rules tomorrow.',
        'Here a time zone is needed for the first time. “48 hours before 15:00” is an instant, calculated from the date, the time and the **zone of the hotel**: `stay.in().atTime(15, 0).atZone(hotelZone)`. A guest in New York who cancels a hotel in Delhi otherwise misses the deadline by ten hours or more. The nights remain `LocalDate`, deadlines become `Instant`.'],
      c: ['tip', 'Nights are LocalDate, deadlines are Instants calculated in the hotel’s zone.'], on: ['res', 'rate'], o: { mem: { l: 'ARRIVAL 24 DEC, 15:00', c: ['until 22 Dec 15:00: all back', 'until 24 Dec 15:00: minus 1 night', 'then: nothing'], hl: [1] } }, note: 'Instant arrival = in.atTime(15, 0).atZone(hotelZone).toInstant();', m: ['money', 'deadline', 'wrong time zone'] },
    { tag: 'SOLUTION', n: 'Check-in', h: 'Check-in: now the number is chosen',
      p: ['On arrival the front desk chooses a room of the type which is clean and free for the **entire** stay. Every room has a calendar of its assigned stays: `TreeMap<LocalDate, Stay>`, sorted by check-in. Whether a new stay fits is decided by two neighbours: the one before must have ended, the one after must not have begun. `floorEntry` and `ceilingEntry` deliver both in O(log n).',
        'If no room of this type is ready, there is an **upgrade** to a better type: the guest is moved in the inventory of the types, the price stays. And which of several suitable rooms? Best the one with the smallest gap before the next stay, so that long free stretches remain. This is a strategy again; the default is the first one that fits.'],
      c: ['key', 'A free interval is checked with two neighbours in the TreeMap, not with a loop over all stays.'], on: ['room', 'stay'], f: [['stay', 'room', 'good', 'floor / ceiling']], o: { mem: { l: 'ROOM 204', c: ['20–24', 'new 24–27 ✓', '28–30'], hl: [1] } }, note: 'Entry<LocalDate, Stay> before = cal.lowerEntry(out); free = before == null || !before.getValue().out().isAfter(in);', m: ['room', 'stay', 'loop over all'] },
    { tag: 'TRADE-OFF', n: 'Overbooking', h: 'Overbooking and changing a booking',
      p: ['Some guests never come. Hotels therefore sell more than they have: 100 rooms, 103 sold. In the model this is a number per night, `total + allowance`, and the check stays the same. Make it an explicit rule with a default of 0, not a race condition that produces it by accident. If everybody does come, someone is brought to another hotel at the hotel’s expense.',
        'Changing a booking (one day longer) is a trap: “cancel, then book anew” may lose the room between the two steps. Correct: calculate the difference, occupy the **additional** nights first, and then release those no longer needed, all in one transaction. If the new nights are not available, the old booking remains untouched. The price: old nights at the old price, new ones at today’s.'],
      c: ['warn', 'Never cancel before the change has succeeded. First take the new nights, then release the old ones.'], on: ['inv', 'res'], o: { mem: { l: 'FROM 24–27 TO 25–29', c: ['take 27, 28', 'keep 25, 26', 'release 24'], hl: [0] } }, note: 'added = new \\ old;   removed = old \\ new;', m: ['type', 'difference in nights', 'lost room'] },
    { tag: 'INTERVIEW', n: 'Follow-ups', h: 'Tests and follow-up questions',
      p: ['Tests: touching stays, one full night in the middle, two guests for the last night, cancelling twice, the refund one second before and after the deadline, a change that fails. A random test with a simple comparison model finds counting errors that no single example shows.',
        'For a marketplace with 100 000 hotels, search is a separate system: an index over city, stars and roughly calculated availability, updated by events. It may be slightly outdated; the booking checks the exact inventory. Partition by hotel, because no transaction touches two hotels.'],
      table: [['Question', 'Answer'], ['Several rooms in one booking?', '`+n` instead of `+1`, `sold + n <= total`'], ['Other portals sell too?', 'one inventory, a channel manager distributes it'], ['Dynamic prices?', 'a `RatePlan` that looks at the occupancy'], ['Search by city and date?', 'index, filled by events; the exact check at booking'], ['Hourly rooms (OYO)?', 'the slot is an hour instead of a night, same code'], ['Double click?', 'idempotency key per booking attempt'], ['Guest leaves early?', 'release remaining nights, refund by the policy']],
      c: ['tip', 'Search may be approximate, the inventory may not.'], on: ['search', 'inv'], note: 'partition key = hotelId', m: ['—', '—', 'cache as truth'] },
    { tag: 'RECAP', n: 'Rules', h: 'Hotel booking on one page',
      p: ['Nights are the resource, half-open intervals the notation, a counter per type and night the heart, and the room number a matter for the front desk.',
        'With flights, next, a booking spans several companies. Then a single transaction no longer helps, and you need a plan for taking back what has already succeeded.'],
      table: [['Decision', 'Reason'], ['`[in, out)` with `LocalDate`', 'no ±1, touching is allowed'], ['`sold` per type and night', 'no gaps, fast check'], ['minimum over the nights', 'one full night blocks the stay'], ['number at check-in', 'rooms can always be assigned'], ['quote with an end time', 'the price shown counts'], ['policy in the reservation', 'later rule changes do not matter'], ['change: take first, then release', 'the old room is not lost']],
      c: ['key', 'Count nights, not rooms.'], on: ['stay', 'inv', 'rate', 'res', 'room', 'search'], note: 'available = min over nights (total − sold)', m: ['room type', 'night', '—'] },
  ],
  code: { title: 'JAVA', name: 'HotelBooking.java', noviz: true, note: 'Inventory per type and night, quotes with a price per night, cancellation deadlines in the zone of the hotel, and changing a stay without losing it.', src: `import java.time.*;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.*;

/** Half-open: the day of departure is not a night. */
record Stay(LocalDate in, LocalDate out) {
    Stay { if (!in.isBefore(out)) throw new IllegalArgumentException("at least one night"); }
    Set<LocalDate> nights() { return in.datesUntil(out).collect(Collectors.toCollection(TreeSet::new)); }
    boolean overlaps(Stay o) { return in.isBefore(o.out) && o.in.isBefore(out); }
}
enum RoomType { STANDARD, DELUXE }

/** One counter per type and night. Each method is one atomic step. */
class Inventory {
    private final Map<RoomType, Integer> total;
    private final Map<RoomType, Map<LocalDate, Integer>> sold = new EnumMap<>(RoomType.class);
    Inventory(Map<RoomType, Integer> total) {
        this.total = total;
        for (RoomType t : RoomType.values()) sold.put(t, new HashMap<>());
    }
    synchronized int available(RoomType t, Collection<LocalDate> nights) {
        return nights.stream().mapToInt(n -> total.get(t) - sold.get(t).getOrDefault(n, 0)).min().orElseThrow();
    }
    /** Takes all new nights, then releases the old ones; if one is missing, nothing changes. */
    synchronized boolean swap(RoomType t, Set<LocalDate> take, Set<LocalDate> release) {
        if (!take.isEmpty() && available(t, take) < 1) return false;
        take.forEach(n -> sold.get(t).merge(n, 1, Integer::sum));
        release.forEach(n -> sold.get(t).merge(n, -1, Integer::sum));
        return true;
    }
}
interface RatePlan { long cents(RoomType type, LocalDate night); }
interface CancellationPolicy { long refund(Reservation r, Instant now); }

record Quote(RoomType type, Stay stay, SortedMap<LocalDate, Long> perNight, Instant validUntil) {
    long total() { return perNight.values().stream().mapToLong(Long::longValue).sum(); }
}
class Reservation {
    enum State { CONFIRMED, CANCELLED }
    final int id; final RoomType type; final CancellationPolicy policy;
    Stay stay; SortedMap<LocalDate, Long> perNight; State state = State.CONFIRMED;
    Reservation(int id, Quote q, CancellationPolicy policy) {
        this.id = id; this.type = q.type(); this.stay = q.stay(); this.perNight = q.perNight(); this.policy = policy;
    }
    long total() { return perNight.values().stream().mapToLong(Long::longValue).sum(); }
}

class Hotel {
    static final ZoneId ZONE = ZoneId.of("Asia/Kolkata");
    static final CancellationPolicy FLEXIBLE = (r, now) -> {
        Instant arrival = r.stay.in().atTime(15, 0).atZone(ZONE).toInstant();     // deadline in the hotel's zone
        if (now.isBefore(arrival.minus(48, ChronoUnit.HOURS))) return r.total();
        return now.isBefore(arrival) ? r.total() - r.perNight.get(r.stay.in()) : 0;
    };
    final Inventory inventory;
    private final RatePlan rates;
    private final InstantSource clock;
    private int ids;

    Hotel(Inventory inventory, RatePlan rates, InstantSource clock) { this.inventory = inventory; this.rates = rates; this.clock = clock; }

    Quote quote(RoomType t, Stay stay) { return new Quote(t, stay, price(t, stay.nights()), clock.instant().plus(15, ChronoUnit.MINUTES)); }
    private SortedMap<LocalDate, Long> price(RoomType t, Set<LocalDate> nights) {
        SortedMap<LocalDate, Long> m = new TreeMap<>();
        for (LocalDate n : nights) m.put(n, rates.cents(t, n));
        return m;
    }
    synchronized Reservation reserve(Quote q, CancellationPolicy policy) {
        if (!clock.instant().isBefore(q.validUntil())) throw new IllegalStateException("quote has expired");
        if (!inventory.swap(q.type(), q.stay().nights(), Set.of())) throw new IllegalStateException("sold out");
        return new Reservation(++ids, q, policy);                                 // the price comes from the quote
    }
    synchronized long cancel(Reservation r) {
        if (r.state == Reservation.State.CANCELLED) throw new IllegalStateException("already cancelled");
        r.state = Reservation.State.CANCELLED;
        inventory.swap(r.type, Set.of(), r.stay.nights());                       // exactly once
        return r.policy.refund(r, clock.instant());
    }
    /** First take the additional nights, then release the others: the old stay is never lost. */
    synchronized boolean change(Reservation r, Stay to) {
        Set<LocalDate> added = to.nights(), removed = r.stay.nights();
        added.removeAll(r.stay.nights());
        removed.removeAll(to.nights());
        if (!inventory.swap(r.type, added, removed)) return false;
        SortedMap<LocalDate, Long> p = new TreeMap<>(r.perNight);
        p.keySet().removeAll(removed);
        p.putAll(price(r.type, added));
        r.stay = to;
        r.perNight = p;
        return true;
    }
}

public class HotelBooking {
    static LocalDate dec(int d) { return LocalDate.of(2026, 12, d); }
    static Instant now = Instant.parse("2026-12-20T10:00:00Z");
    static String error(Runnable r) {
        try { r.run(); return "ok"; } catch (RuntimeException e) { return e.getMessage(); }
    }

    public static void main(String[] args) {
        RatePlan weekend = (t, n) -> (t == RoomType.DELUXE ? 8000L : 5000L) * (n.getDayOfWeek().getValue() >= 5 && n.getDayOfWeek() != DayOfWeek.SUNDAY ? 125 : 100) / 100;
        Hotel h = new Hotel(new Inventory(Map.of(RoomType.STANDARD, 5, RoomType.DELUXE, 2)), weekend, () -> now);

        Stay xmas = new Stay(dec(24), dec(27));
        Quote q = h.quote(RoomType.DELUXE, xmas);
        System.out.println(q.perNight() + " total " + q.total());
        Reservation asha = h.reserve(q, Hotel.FLEXIBLE);
        Reservation ravi = h.reserve(h.quote(RoomType.DELUXE, new Stay(dec(26), dec(28))), Hotel.FLEXIBLE);

        System.out.println("23-26: " + h.inventory.available(RoomType.DELUXE, new Stay(dec(23), dec(26)).nights())
                + " left, 26-27: " + h.inventory.available(RoomType.DELUXE, new Stay(dec(26), dec(27)).nights()) + " left");
        System.out.println("25-29: " + error(() -> h.reserve(h.quote(RoomType.DELUXE, new Stay(dec(25), dec(29))), Hotel.FLEXIBLE)));
        System.out.println("touching stays overlap: " + xmas.overlaps(new Stay(dec(27), dec(28))));

        System.out.println("Ravi 26-28 -> 27-30: " + h.change(ravi, new Stay(dec(27), dec(30))) + ", total " + ravi.total());
        h.reserve(h.quote(RoomType.DELUXE, new Stay(dec(26), dec(27))), Hotel.FLEXIBLE);
        System.out.println("Ravi back to 26-28: " + h.change(ravi, new Stay(dec(26), dec(28))) + ", still " + ravi.stay.in() + " to " + ravi.stay.out());

        now = Instant.parse("2026-12-22T09:29:59Z");       // 14:59:59 in Kolkata, 48 h and 1 s before arrival
        Reservation copy = new Reservation(99, q, Hotel.FLEXIBLE);
        System.out.println("one second before the deadline: " + copy.policy.refund(copy, now));
        now = now.plusSeconds(1);
        System.out.println("Asha cancels at the deadline:   " + h.cancel(asha));
        System.out.println("twice: " + error(() -> h.cancel(asha)));
        System.out.println("old quote: " + error(() -> h.reserve(q, Hotel.FLEXIBLE)));
    }
}
`, out: `{2026-12-24=8000, 2026-12-25=10000, 2026-12-26=10000} total 28000
23-26: 1 left, 26-27: 0 left
25-29: sold out
touching stays overlap: false
Ravi 26-28 -> 27-30: true, total 24000
Ravi back to 26-28: false, still 2026-12-27 to 2026-12-30
one second before the deadline: 28000
Asha cancels at the deadline:   20000
twice: already cancelled
old quote: quote has expired` },
  codes: [
    { title: 'JAVA', name: 'RoomAssignment.java', noviz: true, note: 'Why counting is enough: a room calendar with two neighbour checks, the example with early numbers, and 2 000 random hotels.', src: `import java.util.*;

record Span(String guest, int in, int out) {}

/** Stays of one room, never overlapping. Only two neighbours have to be checked. */
class RoomCalendar {
    private final TreeMap<Integer, Span> byStart = new TreeMap<>();
    boolean fits(Span s) {
        Map.Entry<Integer, Span> before = byStart.lowerEntry(s.out());      // last stay that starts before our end
        return before == null || before.getValue().out() <= s.in();
    }
    boolean add(Span s) {
        if (!fits(s)) return false;
        byStart.put(s.in(), s);
        return true;
    }
}

public class RoomAssignment {
    /** Room number for each guest in the given order, 0 = no room found. */
    static Map<String, Integer> assign(List<Span> stays, int rooms) {
        List<RoomCalendar> cal = new ArrayList<>();
        for (int i = 0; i < rooms; i++) cal.add(new RoomCalendar());
        Map<String, Integer> out = new LinkedHashMap<>();
        for (Span s : stays) {
            int room = 0;
            for (int i = 0; i < rooms && room == 0; i++) if (cal.get(i).add(s)) room = i + 1;
            out.put(s.guest(), room);
        }
        return out;
    }
    static List<Span> byArrival(List<Span> stays) {
        return stays.stream().sorted(Comparator.comparingInt(Span::in)).toList();
    }

    public static void main(String[] args) {
        RoomCalendar r = new RoomCalendar();
        r.add(new Span("x", 20, 24));
        r.add(new Span("y", 28, 30));
        System.out.println("24-27 " + r.fits(new Span("n", 24, 27)) + ", 24-28 " + r.fits(new Span("n", 24, 28))
                + ", 24-29 " + r.fits(new Span("n", 24, 29)) + ", 23-25 " + r.fits(new Span("n", 23, 25)) + ", 18-31 " + r.fits(new Span("n", 18, 31)));

        // the hotel hands out "the emptiest room" at booking time: A -> 1, B -> 2, and C finds none
        RoomCalendar one = new RoomCalendar(), two = new RoomCalendar();
        one.add(new Span("A", 1, 3));
        two.add(new Span("B", 3, 5));
        Span c = new Span("C", 1, 5);
        System.out.println("numbers at booking: C fits " + (one.fits(c) || two.fits(c)));
        List<Span> all = List.of(new Span("A", 1, 3), new Span("B", 3, 5), c);
        System.out.println("numbers at check-in: " + assign(byArrival(all), 2));

        Random rnd = new Random(3);
        int hotels = 2000, refusedSorted = 0, refusedUnsorted = 0;
        for (int h = 0; h < hotels; h++) {
            int rooms = 2 + rnd.nextInt(5);
            int[] sold = new int[31];
            List<Span> stays = new ArrayList<>();
            for (int g = 0; g < 60; g++) {                                   // accept by counting only
                int in = rnd.nextInt(28), out = Math.min(30, in + 1 + rnd.nextInt(6));
                boolean ok = true;
                for (int n = in; n < out; n++) ok &= sold[n] < rooms;
                if (!ok) continue;
                for (int n = in; n < out; n++) sold[n]++;
                stays.add(new Span("g" + g, in, out));
            }
            if (assign(byArrival(stays), rooms).containsValue(0)) refusedSorted++;
            if (assign(stays, rooms).containsValue(0)) refusedUnsorted++;
        }
        System.out.println(hotels + " hotels, assigned by arrival: " + refusedSorted + " with a guest without a room");
        System.out.println("assigned in booking order: more than half fail: " + (refusedUnsorted > hotels / 2));
    }
}
`, out: `24-27 true, 24-28 true, 24-29 false, 23-25 false, 18-31 false
numbers at booking: C fits false
numbers at check-in: {A=1, C=2, B=1}
2000 hotels, assigned by arrival: 0 with a guest without a room
assigned in booking order: more than half fail: true` },
  ],
  quiz: [
    ['How many nights does a stay from 24 to 27 December have?', ['Two', 'Three', 'Four', 'It depends on the time zone'], 1, 'The interval is half-open: 24, 25 and 26.'],
    ['When does the guest get a room number in a good design?', ['At the search', 'At the booking', 'At check-in', 'At the payment'], 2, 'An early number breaks the free time into gaps.'],
    ['How is the availability of a type for a stay calculated?', ['Minimum of the free rooms over all nights', 'Free rooms on the first night', 'Average', 'Sum of the free rooms'], 0, 'One full night makes the stay impossible.'],
  ],
  cheat: ['`[checkIn, checkOut)` with `LocalDate`; nights = difference in days.', 'Overlap: `a.in < b.out && b.in < a.out`.', 'Inventory: `sold` per type and night; available = minimum.', 'Largest overlap ≤ n ⇒ n rooms suffice (assign by arrival).', 'SQL: `sold = sold + 1 … AND sold < total`, row count = nights.', 'A quote fixes the price, a hold fixes the room.', 'Deadlines: `Instant` in the zone of the hotel.', 'Change: take the added nights first, then release.'],
}),
'lld-flight-booking': lesson({
  min: 31,
  learn: ['Tell flight number, scheduled flight and leg apart', 'Search connections with minimum and maximum transfer time', 'Calculate journey times across time zones', 'Explain fare classes, quotes and why prices jump', 'Book several legs as a saga with compensation', 'Generate a PNR and keep bookings idempotent'],
  met: ['Owner of the truth', 'May fail', 'Answer'],
  boxes: [['search', 'Search', 'search', 'direct, 1 stop, 2 stops'], ['flight', 'Flight', 'route', 'number + date'], ['fare', 'Fare / Quote', 'dollar', 'bucket, end time'], ['saga', 'BookingSaga', 'layers', 'steps + undo'], ['air', 'Airline', 'globe', 'external system'], ['pnr', 'PNR', 'doc', 'one per trip']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'TRIP', c: ['BLR → DXB → FRA'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Design MakeMyTrip”: the seat does not belong to you',
      p: ['A traveller looks for Bangalore to Frankfurt on the 5th of March, sees direct flights and connections, filters by price and duration, chooses, enters names, pays, and receives a booking code. Cinema and hotel had one owner of the seats: your database. Here the seats belong to **airlines**, each with a system of its own, and a trip with two airlines needs both.',
        'That leads to two tasks of different kinds. The **search** is a graph algorithm with times, transfers and time zones. The **booking** consists of several steps in foreign systems that cannot be put into one transaction: the first leg is confirmed, the second one fails. What now? The answer to this question is what separates a good solution from a data model.'],
      c: ['key', 'Search is a graph problem, booking is a saga. Two halves, two designs.'], on: ['search', 'saga', 'air'], note: 'hold leg 1 → hold leg 2 → pay → issue ticket', m: ['airline', 'any step', '?'] },
    { tag: 'CONCEPT', n: 'Scope', h: 'What a travel portal is and what it is not',
      p: ['Ask: are we the airline or an intermediary? One way, return, several cities? How many stops at most? One or more passengers in a booking? Seat selection, baggage, meals? Changes and refunds? The first question decides everything: an airline manages an inventory, a portal has **adapters** to foreign inventories and must live with their failures.',
        'We build a portal: search with up to two stops, a quote with an end time, a booking for several passengers across several legs, payment, cancellation. Each airline is behind an interface `AirlineGateway` with `hold`, `confirm`, `release`. Seat maps, baggage and meals are extras to a leg and change nothing in the structure; we mention them as further lines in the booking.'],
      table: [['Requirement', 'Place'], ['search with stops', '`RouteFinder`, own data copy'], ['price of now', '`Quote`, valid for minutes'], ['booking', '`BookingSaga` over `AirlineGateway`'], ['several passengers', 'list in the booking, same seats count per leg'], ['extras', 'lines per leg and passenger']],
      c: ['tip', 'Ask first: airline or portal? It decides who owns the truth.'], on: ['air', 'saga'], note: 'interface AirlineGateway { String hold(…); void confirm(String); void release(String); }', m: ['airline', 'the gateway', 'adapter'] },
    { tag: 'CONCEPT', n: 'Flight', h: 'Three things are called “flight”',
      p: ['**LH 755** is a flight number, a plan: daily, Bangalore to Frankfurt. **LH 755 on 5 March** is a scheduled flight with aircraft, times and seats; only this can be booked. And a **leg** is the use of such a flight in someone’s trip. Mixing the first two leads to the error of the cinema seat: a seat booked once would be taken every day.',
        'So: `record Flight(String number, String from, String to, ZonedDateTime departure, ZonedDateTime arrival)`, with number and date as the key. A trip is `record Itinerary(List<Flight> legs)`, a value that calculates its duration, number of stops and transfers. The booking connects itinerary, passengers, prices and the references of the airlines. Here again: the event has a class of its own.'],
      c: ['warn', 'The flight number is not the key. Number and departure date together are.'], on: ['flight', 'pnr'], o: { mem: { l: 'LEVELS', c: ['LH 755: plan', 'LH 755 / 5 Mar: bookable', 'leg 2 of trip K7QX2M'], hl: [1] } }, note: 'record FlightKey(String number, LocalDate departureDate) {}', m: ['airline', '—', 'number as key'] },
    { tag: 'THEORY', n: 'Time zones', h: 'Landing before take-off',
      p: ['Departure Bangalore 03:20, arrival Frankfurt 09:05 on the same day. Duration? Not 5:45, but 10:15, because Frankfurt is four and a half hours behind in winter. Flying east to west one can even land “before” departure. The tickets always show **local time**; calculations are done with instants. `ZonedDateTime` contains both, and `Duration.between(departure, arrival)` is correct.',
        'Do not store the offset (`+01:00`) but the zone (`Europe/Berlin`), since the offset depends on the date: at the end of March the clocks change. For a flight in half a year the airline fixes the local time; if a country changes its rules in the meantime, the instant moves, not the time on the ticket. Thus local time plus zone is the truth, and the instant is derived.'],
      c: ['key', 'Show local times, calculate with Duration.between on ZonedDateTime.'], on: ['flight', 'search'], o: { mem: { l: 'BLR → FRA', c: ['03:20 Asia/Kolkata', '09:05 Europe/Berlin', '= 10 h 15'], hl: [2] } }, note: 'Duration.between(dep, arr)      // not LocalDateTime', m: ['airline', '—', 'LocalDateTime'] },
    { tag: 'SOLUTION', n: 'Search', h: 'Connections: a graph whose edges have departure times',
      p: ['Airports are nodes, flights are edges, and an edge is usable only if you are there **in time**: arrival + minimum transfer ≤ departure ≤ arrival + maximum waiting time. With at most two stops a depth-first search with a limit suffices: from the start all flights of the day, then from each destination the next ones. The index `Map<String, NavigableMap<Instant, List<Flight>>>` per departure airport makes “flights between 10:15 and 16:00” a range query.',
        'Two rules prevent nonsense: no airport twice (otherwise BLR → DXB → BLR → FRA appears) and an upper limit for the entire duration. The transfer time depends on the airport and on whether one changes the airline or terminal; it is a function `minTransfer(airport, in, out)`, not a constant. Classic shortest path with Dijkstra only answers “the earliest arrival”; users want a **selection** by price, duration and stops.'],
      c: ['key', 'Depth-first search with limit: next flight within [arrival + min, arrival + max], no airport twice.'], on: ['search', 'flight'], f: [['search', 'flight', 'good', 'range query']], o: { mem: { l: 'FROM DXB, LANDED 05:45', c: ['06:10 too short', '08:30 ✓', '14:15 ✓', '23:00 too long'], hl: [1, 2] } }, note: 'byAirport.get(at).subMap(arrival.plus(min), true, arrival.plus(max), true)', m: ['own copy', 'outdated data', 'range query'] },
    { tag: 'TRADE-OFF', n: 'Results', h: 'Sorting is easy, pruning is the art',
      p: ['A search may find thousands of connections. Sorting by price, duration or departure is a `Comparator` each, that is, a strategy the user chooses. But who wants to see a connection which is dearer **and** longer **and** has more stops than another? One removes *dominated* results: A dominates B if A is not worse in any criterion and better in at least one. What remains is the Pareto front.',
        'Where do the flights come from? Asking 200 airlines for each search takes seconds, so portals keep a **copy** of the schedules and cached prices. That makes search quick and slightly wrong. Therefore the price is confirmed with the airline when the user selects a connection. Say it openly: search shows candidates, the quote is the truth.'],
      table: [['Data', 'Source', 'Age allowed'], ['schedule', 'own copy', 'hours'], ['price in the list', 'cache', 'minutes'], ['price of the quote', 'airline', 'now'], ['seat', 'airline', 'only the hold counts']],
      c: ['tip', 'Remove dominated connections before sorting. The list becomes short and honest.'], on: ['search', 'fare'], note: 'dominates(a, b) = a ≤ b in price, duration, stops, and not equal', m: ['portal', 'stale price', 're-check'] },
    { tag: 'CONCEPT', n: 'Fares', h: 'Why the price jumps while you look',
      p: ['An aircraft with 180 economy seats sells them in **buckets**: 20 at 199, 40 at 249, 60 at 329, the rest at 449. All seats are the same; the price depends on the bucket from which it is taken. If the cheap one is empty, the next applies. This is a list of (price, remaining) and a walk through it; a policy may open or close buckets depending on demand and time to departure.',
        'For three passengers, does one take two at 199 and one at 249, or all three from the same bucket? Usually the latter: all at 249. This surprises customers and is a good test case. The quote records bucket, amount per passenger, tax, and `validUntil`. If the price rises before the hold, the portal must ask again: “the price has changed, continue?”. Never charge a higher amount silently.'],
      c: ['warn', 'All passengers of one booking come from the same bucket: 2 left at 199 means 3 × 249.'], on: ['fare'], f: [['air', 'fare', 'data', 'price now']], o: { mem: { l: 'BUCKETS', c: ['199: 2 left', '249: 40 left', '329: 60', '3 people → 3 × 249'], hl: [3] } }, note: 'buckets.stream().filter(b -> b.left() >= n).findFirst()', m: ['airline', 'price rises', 'ask again'] },
    { tag: 'PROBLEM', n: 'Two airlines', h: 'The first leg is booked, the second is full',
      p: ['Emirates confirms Bangalore–Dubai. Lufthansa answers for Dubai–Frankfurt: sold out. The customer now owns a ticket to Dubai that nobody wants. A database transaction does not help, because two companies do not share one. A distributed transaction with two-phase commit does not either: no airline lets a portal hold its locks.',
        'It gets worse with **no answer**. The request to Lufthansa runs into a timeout. Was the seat booked or not? Both are possible. Trying again blindly may book twice; giving up may leave a paid seat that nobody uses. In every remote call there are three outcomes, not two: success, failure, *unknown*. A design that only knows two is wrong.'],
      c: ['warn', 'A timeout is not a failure. It means: I do not know.'], bad: ['saga'], on: ['air'], f: [['saga', 'air', 'bad', 'timeout']], o: { mem: { l: 'AFTER STEP 2', c: ['EK 569: held', 'LH 631: ???', 'money: not yet'], hl: [1] } }, note: 'success · failure · unknown', m: ['two airlines', 'step 2', 'no common transaction'] },
    { tag: 'SOLUTION', n: 'Saga', h: 'Saga: every step has a way back',
      p: ['Order the steps by how easily they can be taken back. First **hold** all legs: airlines keep a seat for minutes or hours without charge, and the hold ends by itself. Then **authorise** the payment, that is, reserve the amount. Then **confirm** the legs; from here on it becomes expensive. Finally capture the money. If a step fails, the completed ones are compensated in **reverse order**: release holds, cancel the authorisation.',
        'The code is a list of pairs `Step(name, action, compensation)` and a stack of completed steps. Two rules: compensations must be idempotent, as they may run twice, and they may not simply fail; they are repeated until they succeed or a person takes over. And the state of the saga is **stored** after each step; otherwise nobody knows after a crash what has to be taken back.'],
      c: ['key', 'First everything that can be taken back for free, then the money, then the final steps.'], on: ['saga', 'air', 'pnr'], f: [['saga', 'air', 'good', 'hold × 2']], o: { mem: { l: 'STACK OF COMPENSATIONS', c: ['release EK hold', 'release LH hold', 'void authorisation'], hl: [2] } }, note: 'try { s.run(); done.push(s); } catch (…) { while (!done.isEmpty()) done.pop().undo(); }', m: ['saga log', 'any step', 'compensate'] },
    { tag: 'SOLUTION', n: 'Unknown', h: 'Timeouts: ask with the same key',
      p: ['Give each call a key that you generate **before** it and store: `hold(key = "K7QX2M-leg2", …)`. If no answer arrives, repeat with the same key. If the airline knows it, it returns the earlier result instead of booking again. If it does not support keys, ask: `findByReference(key)`. Only when that also remains unanswered does the booking go into the state `PENDING`, and a background job clarifies it.',
        'The customer sees “we are confirming your booking” and not “error, please try again”; the latter leads to double bookings. The deadline of the hold helps here: at the latest after its end you know that no seat is blocked any more. The order is worth memorising: store the intention, call, store the result. Whoever calls first and stores afterwards loses the key in a crash.'],
      c: ['key', 'Store the key, call, store the result. Repeat only with the same key.'], on: ['saga', 'air', 'pnr'], f: [['saga', 'air', 'good', 'same key']], o: { mem: { l: 'SAGA LOG', c: ['leg2: SENT key …-leg2', '(timeout)', 'leg2: SENT again', 'leg2: HELD #LH77'], hl: [0, 2] } }, note: 'log.save(step, SENT, key); ref = gateway.hold(key, …); log.save(step, DONE, ref);', m: ['airline', 'answer lost', 'idempotency key'] },
    { tag: 'CONCEPT', n: 'PNR', h: 'The booking code: short, unique, not guessable',
      p: ['Travellers read their code to someone on the phone. So six characters, without `0/O` and `1/I`: with 32 characters there are 32⁶ ≈ 1.07 billion codes. A consecutive number would be unique but guessable: whoever has K7QX2M would try K7QX2N, and since code and surname are often enough to see a booking, that is a security hole. So take random characters from `SecureRandom`.',
        'Random codes collide. By the birthday paradox, among only 40 000 codes there is already a collision with a probability of about 50 %. This is not a problem if the database has a **unique index** and the program generates a new code upon a conflict. Do not check first and then insert: that is check-then-act. Insert, and react to the violation. The code is a name for people; internally the booking has an id of its own.'],
      c: ['tip', 'Random code, unique index, new attempt on conflict. Do not ask beforehand whether it is free.'], on: ['pnr'], o: { mem: { l: 'ALPHABET, 32 CHARACTERS', c: ['A–Z without I, O', '2–9', '32⁶ ≈ 1.07 · 10⁹'], hl: [2] } }, note: 'while (bookings.putIfAbsent(code = random6(), booking) != null) { }', m: ['portal', 'collision', 'retry'] },
    { tag: 'CASE', n: 'Cancel', h: 'Cancelling part of a trip',
      p: ['A booking has several legs and several passengers, and in reality one person cancels, or only the return flight. So the state is not in the booking but in the smallest unit that can change by itself: `Coupon(passenger, leg, state)` with `OPEN`, `FLOWN`, `REFUNDED`, `EXCHANGED`. The state of the booking is *derived* from it, not stored a second time.',
        'Refund rules come from the fare conditions of the moment of purchase, as with the hotel. Refunds are asynchronous: the airline credits after days. So `REFUND_REQUESTED` and `REFUNDED` are two states. And if the airline cancels a flight itself, an **event** arrives from outside, concerning thousands of bookings: find the coupons by flight key, inform, offer alternatives. For that you need the index flight → bookings.'],
      c: ['key', 'State belongs to the smallest unit that can change independently: passenger × leg.'], on: ['pnr', 'flight'], o: { mem: { l: 'K7QX2M', c: ['Asha/leg1 FLOWN', 'Asha/leg2 OPEN', 'Ravi/leg1 REFUNDED', 'Ravi/leg2 REFUNDED'], hl: [1] } }, note: 'record Coupon(int passenger, FlightKey leg, State state) {}', m: ['airline', 'partial cancel', 'coupon'] },
    { tag: 'INTERVIEW', n: 'Tests, questions', h: 'Tests and follow-up questions',
      p: ['Test the search with a small invented flight plan: transfer one minute too short, exactly enough, too long, a circle, an arrival on the next day, two zones. The saga is tested with a fake gateway that fails at step k: for **every** k, afterwards there must be no hold and no charge. This loop over all failure points is short and finds nearly everything.',
        'If you are asked for names of patterns: `AirlineGateway` is an adapter, sorting a strategy, the saga a chain of commands with undo, the notification an observer.'],
      table: [['Question', 'Answer'], ['An airline is slow?', 'time limit per gateway, show the others first; circuit breaker'], ['Price rises before payment?', 'new quote, the user agrees again'], ['Return flight?', 'two itineraries in one booking, one saga'], ['Seat selection?', 'a further hold per leg, may fail without ending the booking'], ['Crash in the middle?', 'read the saga log at start-up, continue or compensate'], ['Cheapest date in the month?', 'precalculated price calendar per route'], ['Double click on “pay”?', 'key per booking attempt']],
      c: ['tip', 'Fail step k for all k, then check: no hold, no money.'], on: ['saga', 'search'], note: 'for (int k = 1; k <= steps; k++) assertClean(runWithFailureAt(k));', m: ['—', 'every step', 'loop over k'] },
    { tag: 'RECAP', n: 'Rules', h: 'Flight booking on one page',
      p: ['New in this case study are foreign systems. The tools for it (key, log, compensation, state “unknown”) are the same as in microservices; there you will meet the saga again.',
        'Next is food ordering, where a single order passes through many hands: customer, restaurant, rider. The state machine then becomes the centre.'],
      table: [['Decision', 'Reason'], ['key = number + date', 'the number flies every day'], ['`ZonedDateTime`', 'durations across zones'], ['DFS with a transfer window', 'few stops, many choices'], ['quote with an end time', 'search prices are only a cache'], ['hold → authorise → confirm → capture', 'cheap to undo first'], ['key stored before the call', 'timeout = unknown'], ['PNR random + unique index', 'readable, not guessable'], ['coupon per passenger and leg', 'partial changes']],
      c: ['key', 'Each remote step: stored key, three outcomes, a way back.'], on: ['search', 'flight', 'fare', 'saga', 'air', 'pnr'], note: 'success · failure · unknown', m: ['airlines', 'always', 'saga'] },
  ],
  code: { title: 'JAVA', name: 'FlightSearch.java', noviz: true, note: 'Connections with a transfer window, durations across time zones, removal of dominated results, and fare buckets.', src: `import java.time.*;
import java.util.*;

record Flight(String number, String from, String to, ZonedDateTime dep, ZonedDateTime arr, int cents) {}

/** A value that calculates; nothing here is stored twice. */
record Itinerary(List<Flight> legs) {
    int stops() { return legs.size() - 1; }
    int cents() { return legs.stream().mapToInt(Flight::cents).sum(); }
    Duration duration() { return Duration.between(legs.getFirst().dep(), legs.getLast().arr()); }
    boolean dominates(Itinerary o) {
        boolean notWorse = cents() <= o.cents() && duration().compareTo(o.duration()) <= 0 && stops() <= o.stops();
        return notWorse && (cents() < o.cents() || duration().compareTo(o.duration()) < 0 || stops() < o.stops());
    }
    @Override public String toString() {
        StringBuilder sb = new StringBuilder();
        for (Flight f : legs) sb.append(f.number()).append(' ');
        return String.format(Locale.ROOT, "%-13s %d stop(s) %2d:%02d h  %d.00", sb.toString().trim(), stops(), duration().toHours(), duration().toMinutesPart(), cents() / 100);
    }
}

class RouteFinder {
    private final Map<String, TreeMap<Instant, List<Flight>>> byAirport = new HashMap<>();
    private final Duration min, max;

    RouteFinder(List<Flight> flights, Duration minTransfer, Duration maxTransfer) {
        this.min = minTransfer; this.max = maxTransfer;
        for (Flight f : flights)
            byAirport.computeIfAbsent(f.from(), k -> new TreeMap<>()).computeIfAbsent(f.dep().toInstant(), k -> new ArrayList<>()).add(f);
    }
    List<Itinerary> find(String from, String to, LocalDate day, ZoneId zone, int maxStops) {
        List<Itinerary> out = new ArrayList<>();
        Instant start = day.atStartOfDay(zone).toInstant(), end = day.plusDays(1).atStartOfDay(zone).toInstant();
        search(from, to, start, end.minusNanos(1), maxStops, new ArrayDeque<>(), new HashSet<>(Set.of(from)), out);
        return out;
    }
    private void search(String at, String to, Instant earliest, Instant latest, int stopsLeft, Deque<Flight> path, Set<String> seen, List<Itinerary> out) {
        for (List<Flight> list : byAirport.getOrDefault(at, new TreeMap<>()).subMap(earliest, true, latest, true).values())
            for (Flight f : list) {
                if (f.to().equals(to)) {
                    List<Flight> legs = new ArrayList<>(path);
                    legs.add(f);
                    out.add(new Itinerary(legs));
                } else if (stopsLeft > 0 && seen.add(f.to())) {             // no airport twice
                    path.addLast(f);
                    Instant landed = f.arr().toInstant();
                    search(f.to(), to, landed.plus(min), landed.plus(max), stopsLeft - 1, path, seen, out);
                    path.removeLast();
                    seen.remove(f.to());
                }
            }
    }
    static List<Itinerary> withoutDominated(List<Itinerary> all) {
        return all.stream().filter(x -> all.stream().noneMatch(o -> o.dominates(x))).toList();
    }
}

record Bucket(int cents, int left) {}

public class FlightSearch {
    static final Map<String, ZoneId> ZONES = Map.of("BLR", ZoneId.of("Asia/Kolkata"), "DEL", ZoneId.of("Asia/Kolkata"), "DXB", ZoneId.of("Asia/Dubai"), "FRA", ZoneId.of("Europe/Berlin"));

    static Flight flight(String no, String from, String to, String dep, String arr, int price) {
        return new Flight(no, from, to, LocalDateTime.parse("2027-03-" + dep).atZone(ZONES.get(from)), LocalDateTime.parse("2027-03-" + arr).atZone(ZONES.get(to)), price * 100);
    }
    /** All passengers of a booking come from the same bucket. */
    static OptionalInt price(List<Bucket> buckets, int passengers) {
        return buckets.stream().filter(b -> b.left() >= passengers).mapToInt(b -> b.cents() * passengers).findFirst();
    }

    public static void main(String[] args) {
        List<Flight> plan = List.of(
                flight("LH755", "BLR", "FRA", "05T03:20", "05T09:05", 720),
                flight("EK569", "BLR", "DXB", "05T04:15", "05T06:45", 210),
                flight("LH631", "DXB", "FRA", "05T07:30", "05T11:40", 280),     // 45 min after landing
                flight("EK045", "DXB", "FRA", "05T08:25", "05T12:35", 300),
                flight("EK047", "DXB", "FRA", "05T14:20", "05T18:30", 260),
                flight("LH633", "DXB", "FRA", "06T01:30", "06T05:40", 150),     // waiting too long
                flight("AI506", "BLR", "DEL", "05T06:00", "05T08:50", 60),
                flight("AI120", "DEL", "FRA", "05T13:40", "05T18:05", 500),
                flight("AI995", "DEL", "DXB", "05T10:30", "05T12:45", 90),
                flight("EK568", "DXB", "BLR", "05T08:00", "05T13:10", 200));

        RouteFinder finder = new RouteFinder(plan, Duration.ofMinutes(60), Duration.ofHours(12));
        List<Itinerary> all = finder.find("BLR", "FRA", LocalDate.of(2027, 3, 5), ZONES.get("BLR"), 2);
        System.out.println("found:");
        all.stream().sorted(Comparator.comparingInt(Itinerary::cents)).forEach(i -> System.out.println("  " + i));
        System.out.println("without dominated, fastest first:");
        RouteFinder.withoutDominated(all).stream().sorted(Comparator.comparing(Itinerary::duration)).forEach(i -> System.out.println("  " + i));

        Flight f = plan.getFirst();
        System.out.println("local clocks say " + Duration.between(f.dep().toLocalDateTime(), f.arr().toLocalDateTime()) + ", the flight takes " + Duration.between(f.dep(), f.arr()));

        List<Bucket> economy = List.of(new Bucket(19900, 2), new Bucket(24900, 40), new Bucket(32900, 60));
        for (int n : new int[] {2, 3, 61}) System.out.println(n + " passengers: " + price(economy, n));
    }
}
`, out: `found:
  AI506 AI995 EK047 2 stop(s) 17:00 h  410.00
  EK569 EK047   1 stop(s) 18:45 h  470.00
  EK569 EK045   1 stop(s) 12:50 h  510.00
  AI506 AI120   1 stop(s) 16:35 h  560.00
  LH755         0 stop(s) 10:15 h  720.00
without dominated, fastest first:
  LH755         0 stop(s) 10:15 h  720.00
  EK569 EK045   1 stop(s) 12:50 h  510.00
  AI506 AI995 EK047 2 stop(s) 17:00 h  410.00
  EK569 EK047   1 stop(s) 18:45 h  470.00
local clocks say PT5H45M, the flight takes PT10H15M
2 passengers: OptionalInt[39800]
3 passengers: OptionalInt[74700]
61 passengers: OptionalInt.empty` },
  codes: [
    { title: 'JAVA', name: 'BookingSaga.java', noviz: true, note: 'Two airlines, a payment, compensation in reverse order, and an answer that gets lost. A failure is injected at every step.', src: `import java.util.*;

class SoldOut extends RuntimeException { SoldOut(String m) { super(m); } }
class NoAnswer extends RuntimeException { NoAnswer(String m) { super(m); } }

/** A foreign system: remembers keys, so that a repeated request does nothing twice. */
class Airline {
    final String name;
    final Map<String, String> state = new TreeMap<>();     // key -> HELD, CONFIRMED
    int seats, failConfirm, loseAnswers;
    Airline(String name, int seats) { this.name = name; this.seats = seats; }

    void hold(String key) {
        if (!state.containsKey(key)) {
            if (seats == 0) throw new SoldOut(name + " is sold out");
            seats--;
            state.put(key, "HELD");
        }
        if (loseAnswers-- > 0) throw new NoAnswer(name + " did not answer");     // but the seat IS held
    }
    void confirm(String key) {
        if (failConfirm-- > 0) throw new IllegalStateException(name + " cannot confirm");
        state.replace(key, "CONFIRMED");
    }
    void release(String key) { if (state.remove(key) != null) seats++; }         // idempotent
}
class Bank {
    long authorised, captured;
    boolean refuse;
    void authorise(long cents) { if (refuse) throw new IllegalStateException("card refused"); authorised += cents; }
    void voidAuthorisation(long cents) { authorised -= cents; }
    void capture(long cents) { authorised -= cents; captured += cents; }
}

class Saga {
    private record Undo(String name, Runnable action) {}
    private final Deque<Undo> done = new ArrayDeque<>();
    final List<String> log = new ArrayList<>();             // in production: a table, written before and after each call

    void step(String name, Runnable action, Runnable undo) {
        log.add(name);
        done.push(new Undo(name, undo));                    // pushed BEFORE the call: the result may stay unknown
        for (int attempt = 1; ; attempt++) {
            try { action.run(); return; }
            catch (NoAnswer e) {
                if (attempt == 3) throw e;
                log.add(name + " again, same key");
            }
        }
    }
    void compensate() {
        while (!done.isEmpty()) {
            Undo u = done.pop();
            log.add("undo " + u.name());
            u.action().run();
        }
    }
}

public class BookingSaga {
    static String book(String pnr, Airline a, Airline b, Bank bank, long cents, List<String> logOut) {
        Saga s = new Saga();
        String k1 = pnr + "-1", k2 = pnr + "-2";
        boolean[] paid = {false};
        String result;
        try {
            s.step("hold " + a.name, () -> a.hold(k1), () -> a.release(k1));
            s.step("hold " + b.name, () -> b.hold(k2), () -> b.release(k2));
            s.step("authorise", () -> { bank.authorise(cents); paid[0] = true; }, () -> { if (paid[0]) bank.voidAuthorisation(cents); });
            s.step("confirm " + a.name, () -> a.confirm(k1), () -> { });          // release() of the hold cancels it
            s.step("confirm " + b.name, () -> b.confirm(k2), () -> { });
            bank.capture(cents);                                                  // last: nothing can fail after it
            result = "BOOKED";
        } catch (RuntimeException e) {
            s.compensate();
            result = "FAILED (" + e.getMessage() + ")";
        }
        logOut.addAll(s.log);
        return result;
    }

    public static void main(String[] args) {
        List<String> log = new ArrayList<>();
        Airline ek = new Airline("EK", 5), lh = new Airline("LH", 5);
        Bank bank = new Bank();
        System.out.println(book("K7QX2M", ek, lh, bank, 51000, log) + " " + ek.state + " " + lh.state + ", captured " + bank.captured);

        System.out.println("-- the answer is lost once");
        log.clear();
        lh.loseAnswers = 1;
        System.out.println(book("P3RT9A", ek, lh, bank, 51000, log) + ", seats left at LH: " + lh.seats);
        System.out.println(log);

        System.out.println("-- second airline sold out");
        log.clear();
        Airline full = new Airline("LH", 0);
        System.out.println(book("X8YZ4C", ek, full, bank, 51000, log) + ", seats left at EK: " + ek.seats);
        System.out.println(log);

        System.out.println("-- a failure at every step leaves nothing behind");
        for (int k = 1; k <= 6; k++) {
            Airline a = new Airline("EK", k == 1 ? 0 : 3), b = new Airline("LH", k == 2 ? 0 : 3);
            Bank card = new Bank();
            card.refuse = k == 3;
            if (k == 4) a.failConfirm = 1;
            if (k == 5) b.failConfirm = 1;
            if (k == 6) b.loseAnswers = 9;
            int before = a.seats + b.seats;
            String r = book("T" + k, a, b, card, 100, new ArrayList<>());
            boolean clean = a.seats + b.seats == before && a.state.isEmpty() && b.state.isEmpty() && card.authorised == 0 && card.captured == 0;
            System.out.println("  " + r + ": clean " + clean);
        }
    }
}
`, out: `BOOKED {K7QX2M-1=CONFIRMED} {K7QX2M-2=CONFIRMED}, captured 51000
-- the answer is lost once
BOOKED, seats left at LH: 3
[hold EK, hold LH, hold LH again, same key, authorise, confirm EK, confirm LH]
-- second airline sold out
FAILED (LH is sold out), seats left at EK: 3
[hold EK, hold LH, undo hold LH, undo hold EK]
-- a failure at every step leaves nothing behind
  FAILED (EK is sold out): clean true
  FAILED (LH is sold out): clean true
  FAILED (card refused): clean true
  FAILED (EK cannot confirm): clean true
  FAILED (LH cannot confirm): clean true
  FAILED (LH did not answer): clean true` },
  ],
  quiz: [
    ['What identifies a bookable flight?', ['The flight number', 'Flight number and departure date', 'Start and destination', 'The aircraft'], 1, 'The same number flies every day.'],
    ['A request to an airline ends in a timeout. What do you know?', ['It failed', 'It succeeded', 'Nothing certain; ask or repeat with the same key', 'The airline is closed'], 2, 'Success, failure and unknown are three different outcomes.'],
    ['Which step comes last in the booking saga?', ['Hold', 'Authorise the payment', 'Capture the money', 'Search'], 2, 'First everything that can be undone without cost.'],
  ],
  cheat: ['Key of a flight: number + departure date.', 'Duration: `Duration.between` on `ZonedDateTime`, never local times.', 'Search: DFS, window `[arrival + min, arrival + max]`, no airport twice.', 'Remove dominated results, then sort by the user’s choice.', 'Fare: first bucket with enough seats for **all** passengers.', 'Saga: hold all → authorise → confirm → capture; compensate in reverse.', 'Timeout = unknown: repeat with the same key, stored before the call.', 'PNR: random, 32 characters, unique index, retry on conflict.'],
}),
'lld-food-ordering': lesson({
  min: 30,
  learn: ['Separate cart, order and delivery', 'Freeze prices and names at the moment of ordering', 'Model the order as a table of transitions with the permitted actor', 'Keep kitchen and rider as two state machines', 'Calculate an itemised price with whole cents and ordered rules', 'Choose a rider and combine two orders without spoiling either'],
  met: ['Who acts', 'State', 'Risk'],
  boxes: [['menu', 'Menu', 'folder', 'changes at any time'], ['cart', 'Cart', 'user', 'one restaurant'], ['price', 'Pricing', 'dollar', 'rules in order'], ['order', 'Order', 'doc', 'snapshot + state'], ['rider', 'Delivery', 'route', 'its own states'], ['event', 'Events', 'chat', 'inform everybody']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'ORDER 71', c: ['not placed yet'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Design Swiggy”: one order, four parties',
      p: ['A customer picks dishes, orders and pays. The restaurant accepts and cooks. A rider collects the food and brings it. Support intervenes if something goes wrong. The order passes through many hands within forty minutes, everybody sees a different view of it, and everybody can press a button at the wrong moment: the customer cancels while the rider is standing at the counter.',
        'There is hardly any competition for a scarce item as with a cinema seat; a kitchen cooks many portions. The core here is the **course of the order**: which states exist, who may change them, what happens to the money. Then come two smaller themes: a price made of many rules, and the choice of a rider at the right time.'],
      c: ['key', 'The state machine of the order is the centre: state × actor → permitted?'], on: ['cart', 'order', 'rider'], note: 'cart → place → accept → cook → pick up → deliver', m: ['4 parties', '?', '?'] },
    { tag: 'CONCEPT', n: 'Scope', h: 'What is in, what is out',
      p: ['Ask: may one order from several restaurants at once? Do restaurants deliver themselves? Can one cancel, and until when without cost? Are there scheduled orders? Coupons? What is shown to the customer: only the state or the rider on a map? Our scope: one restaurant per order, platform riders, cancelling with rules, coupons, estimated arrival.',
        'The search for restaurants is, as in the earlier studies, a read model: location, cuisine, rating, open now. It is a large system, but no difficult class design. Say this in a sentence and draw the main flow. Then ask the interviewer whether the focus should be the order, the price or the choice of riders; in 45 minutes all three in depth are impossible.'],
      table: [['Service', 'Owns'], ['`Cart`', 'choice of the customer, may change'], ['`Pricing`', 'the calculation, no state'], ['`Order`', 'what was agreed, course of events'], ['`Delivery`', 'rider, route, times'], ['Out of scope', 'search, ratings, chat']],
      c: ['tip', 'Offer a choice of focus. It shows an overview and saves time.'], on: ['cart', 'price', 'order', 'rider'], dim: ['menu'], note: '“Order, price or rider: where shall I go deep?”', m: ['—', '—', 'everything at once'] },
    { tag: 'CONCEPT', n: 'Cart', h: 'The cart refers, the order copies',
      p: ['The cart contains references to dishes: `(dishId, options, quantity)`. If the price of a dish changes, the cart shows the new one, and that is right. The **order** on the other hand is an agreement at a point in time. It copies name, price, options and tax rate. If the restaurant changes the price tomorrow or deletes the dish, yesterday’s bill remains the same.',
        'The rule “only one restaurant” lives in the cart: with a dish from another one there is a question to the user, not a silent deletion. So `add` returns a result or throws, and `clear` is a separate decision. When ordering, the cart is compared with the menu again: is the dish still available, and is the price still what the customer saw? If not: show the difference and let them confirm.'],
      c: ['warn', 'An order that only stores dish ids changes its total when the menu changes.'], on: ['cart', 'menu', 'order'], f: [['menu', 'cart', 'data', 'live price'], ['cart', 'order', 'good', 'copy']], o: { mem: { l: 'ORDER LINE', c: ['“Masala Dosa”', '120.00', '× 2', 'extra chutney 10.00'], hl: [1] } }, note: 'record Line(String name, long unitCents, int quantity) {}   // copied, not referenced', m: ['customer', 'cart', 'price changes'] },
    { tag: 'SOLUTION', n: 'Price', h: 'Price: a list of lines, not a number',
      p: ['Dishes, packing, delivery by distance, surcharge for rain, coupon, tax. If `total()` returns only a number, support cannot explain it. So the calculation delivers a **list of lines** with label and amount, and the total is the sum. Each rule is an object: `interface PriceRule { void apply(Bill bill, Context c); }` that sees the lines so far and adds one.',
        'The order of the rules has an effect: 20 % before or after the delivery fee are different amounts, and tax on the price before or after the coupon is a legal question. So the order is a visible list in one place. A coupon has conditions: minimum value, maximum discount, once per user. The latter is a scarce resource and is reserved when ordering, like a seat, and released again upon cancellation.'],
      c: ['key', 'Rules in a fixed, visible order; each adds a line. The total is always the sum of the lines.'], on: ['price', 'order'], o: { mem: { l: 'BILL', c: ['dishes 500', 'packing 20', 'WELCOME20 −100', 'delivery 40', 'tax 23', '= 483'], hl: [2] } }, note: 'List.of(new Items(), new Packing(), new Coupon(20, 100_00), new DeliveryFee(), new Tax(5))', m: ['nobody', 'pure calculation', 'order of rules'] },
    { tag: 'CASE', n: 'Rounding', h: 'Percentages and cents that go missing',
      p: ['5 % of 333 cents are 16.65 cents. Rounded per line or on the total? With three lines the results differ by a cent, and someone will ask about it. Decide on one rule: calculate with `BigDecimal` or in whole cents, round **once per tax rate** with `HALF_UP` (or as the law requires), and never use `double`.',
        'The reverse problem: a discount of 100 is to be distributed over three dishes, because one of them is refunded later. 33.33 each gives 99.99. The method of the largest remainder distributes whole cents and gives the rest to the first lines, so the sum is exact. A test with the statement “the sum of the parts equals the whole” belongs to every such function.'],
      c: ['tip', 'Splitting money: calculate whole cents and hand out the remainder cent by cent. Sum of the parts = whole.'], on: ['price'], o: { mem: { l: '100.00 OVER 3 LINES', c: ['33.34', '33.33', '33.33', 'sum 100.00'], hl: [0] } }, note: 'long base = total / n, rest = total % n;   // the first `rest` parts get +1', m: ['nobody', '—', 'lost cent'] },
    { tag: 'SOLUTION', n: 'States', h: 'Transitions as a table: from, action, to, who',
      p: ['`PLACED → ACCEPTED → COOKING → READY → PICKED_UP → DELIVERED`, plus `REJECTED` and `CANCELLED`. For every transition write down **who** may trigger it: accepting only the restaurant, collecting only the rider. With an `if` in every method this knowledge is scattered. As a table in one place it can be read, tested and shown to the interviewer: `Map<State, Map<Action, Rule>>`.',
        'One method `apply(action, actor)` looks up the rule, refuses if there is none or the actor does not fit, sets the state, writes the history and announces an event. A new state is a new line. The *State* pattern with a class per state is the alternative if each state has a lot of behaviour of its own; here the difference is only “allowed or not”, and for that data are better than classes.'],
      table: [['State', 'Action', 'Who', 'Next'], ['PLACED', 'accept', 'restaurant', 'ACCEPTED'], ['PLACED', 'reject', 'restaurant, system', 'REJECTED'], ['ACCEPTED', 'cook', 'restaurant', 'COOKING'], ['COOKING', 'ready', 'restaurant', 'READY'], ['READY', 'pick up', 'rider', 'PICKED_UP'], ['PICKED_UP', 'deliver', 'rider', 'DELIVERED']],
      c: ['key', 'Who may do what in which state: one table, one method.'], on: ['order'], f: [['order', 'event', 'data', 'after each step']], note: 'Rule r = TABLE.get(state).get(action); if (r == null || !r.actors().contains(actor)) throw …', m: ['per transition', 'table', 'ifs everywhere'] },
    { tag: 'PROBLEM', n: 'Two machines', h: 'Why “rider assigned” is not a state of the order',
      p: ['Tempting: `… COOKING → RIDER_ASSIGNED → READY …`. But the rider is assigned sometimes before cooking begins, sometimes after the food is ready, and sometimes twice, because the first one has a flat tyre. If you put both courses into one chain, you need states like `COOKING_WITH_RIDER`, `COOKING_WITHOUT_RIDER`, `READY_WITH_RIDER` … The number multiplies.',
        'Kitchen and rider are **parallel**. So there are two state machines: the order (kitchen) and the `Delivery` with `SEARCHING → ASSIGNED → AT_RESTAURANT → ON_THE_WAY → DONE`, which can also go back to `SEARCHING`. They meet at a single point: picking up requires `READY` *and* `AT_RESTAURANT`. What the customer sees is calculated from both states and is a third, derived thing.'],
      c: ['warn', 'Two independent courses in one enum multiply the states. Use two machines.'], on: ['order', 'rider'], bad: [], f: [['order', 'rider', 'data', 'meet at pick-up']], o: { mem: { l: 'IN PARALLEL', c: ['order: COOKING', 'delivery: ASSIGNED', 'view: “being prepared, Ravi is on the way”'], hl: [2] } }, note: 'READY && AT_RESTAURANT → pick up', m: ['kitchen and rider', '6 + 5 instead of 6 × 5', 'state explosion'] },
    { tag: 'CASE', n: 'Cancel', h: 'Cancelling: state and money belong together',
      p: ['Before acceptance: free, all the money back. During cooking: the restaurant has already used ingredients, so the food is charged, and only the delivery fee with its tax comes back. After pick-up: not possible, contact support. If the **restaurant** cancels: everything back, and maybe a voucher. So the refund depends on state **and** actor: another column in the table.',
        'The race: the customer presses “cancel” in the same second as the restaurant presses “accept”. Both read `PLACED`. Without protection the later one overwrites the earlier. Remedy: a lock per order, or in the database a version: `UPDATE … SET state = ?, version = version + 1 WHERE id = ? AND version = ?`. The second one changes 0 rows, reads the new state and gets the correct answer: “already accepted, cancelling now costs …”.'],
      c: ['key', 'Compare the version when writing. The loser reads again and decides anew.'], on: ['order'], bad: [], f: [], o: { mem: { l: 'VERSION 3', c: ['restaurant: accept (v3) ✓ → v4', 'customer: cancel (v3) ✗', 'reads v4: ACCEPTED'], hl: [1] } }, note: 'UPDATE orders SET state = ?, version = 4 WHERE id = 71 AND version = 3', m: ['customer × restaurant', 'version', 'last one wins'] },
    { tag: 'CONCEPT', n: 'Nobody answers', h: 'Every waiting state needs a time limit',
      p: ['The restaurant does not see the order. The customer stares at “waiting for confirmation” for half an hour. Every state in which one waits for somebody else needs an answer to “what if nobody comes?”: `PLACED` after 5 minutes → `REJECTED` by the *system*, with a refund. No rider after 10 minutes → widen the circle, raise the pay, inform support.',
        'Implementation: a scheduled task per order that sends an ordinary action: `apply(REJECT, SYSTEM)`. If the restaurant has accepted in the meantime, the table refuses the action, and nothing happens. So the timer need not be cancelled exactly; it may even come twice. In production it is a delayed message or a job that looks for orders in `PLACED` with an old timestamp, because a timer in memory does not survive a restart.'],
      c: ['key', 'The timer only sends an action. The state machine decides whether it still fits.'], on: ['order', 'event'], o: { mem: { l: '12:05', c: ['timer: reject(SYSTEM)', 'state ACCEPTED', '→ refused, harmless'], hl: [2] } }, note: 'SELECT id FROM orders WHERE state = \'PLACED\' AND placed_at < now() - INTERVAL \'5 minutes\'', m: ['system', 'time limit', 'waits forever'] },
    { tag: 'CONCEPT', n: 'Events', h: 'Informing without the order knowing whom',
      p: ['When the state changes, the customer’s app wants to know, the kitchen display, the rider, billing, statistics. If `Order` called them all, every new recipient would change the most important class, and a failed push message would end the cooking. So the order publishes `OrderEvent(id, from, to, actor, time)`, and recipients register: *Observer*, or a topic in Kafka.',
        'Two rules from practice. The event is written **in the same transaction** as the new state (outbox table) and sent afterwards; otherwise there are events for orders that were rolled back, or the reverse. And recipients must tolerate duplicates and check the order, for instance by the version number: a delayed “cooking” after “delivered” must not turn back the display.'],
      c: ['tip', 'State and event in one transaction, sending afterwards. Recipients check the version.'], on: ['event', 'order'], f: [['order', 'event', 'good', 'v4 ACCEPTED']], o: { mem: { l: 'RECIPIENTS', c: ['app', 'kitchen', 'rider', 'billing', 'statistics'], hl: [] } }, note: 'INSERT INTO outbox … ;  UPDATE orders … ;  COMMIT', m: ['everybody', 'observer', 'lost event'] },
    { tag: 'THEORY', n: 'Which rider', h: 'Not the nearest rider, but the one who arrives at the right time',
      p: ['The food needs 20 more minutes. The nearest rider is 2 minutes away and would then wait for 18 minutes, unpaid and lost for other orders. Someone 12 minutes away who first finishes a delivery fits better. The arrival at the customer is `max(ready, rider at restaurant) + ride`. So first minimise lateness, then waiting time, and only then the distance.',
        'From this follows **when** to search: not when ordering, but `ready − typical way − reserve`. The cooking time is an estimate from earlier orders, by dish and time of day. The assignment itself is a race as with the last parking spot: a rider may get only one offer at a time, and the acceptance is an atomic change `FREE → BUSY`. The cab lesson shows this part in detail.'],
      c: ['key', 'Delivery time = max(food ready, rider there) + ride. Assign as late as possible, as early as necessary.'], on: ['rider'], o: { mem: { l: 'READY IN 20 MIN', c: ['A: there in 2, waits 18', 'B: there in 12, waits 8', 'C: there in 19, waits 1 ✓'], hl: [2] } }, note: 'comparingInt(late).thenComparingInt(idle).thenComparingInt(distance)', m: ['dispatcher', 'just in time', 'waiting riders'] },
    { tag: 'TRADE-OFF', n: 'Two orders', h: 'Two orders on one trip',
      p: ['A rider with order 1 in the box could take order 2 along. That saves a trip but makes the first customer wait and the food get cold. Model it as a **route**: a sequence of stops `P1 D1 P2 D2`, with each pick-up before its delivery. For two orders there are only 6 valid sequences: try all, take the quickest, and accept the combination only if **no** customer gets their food more than, say, 10 minutes later than alone.',
        'With three orders there are already 90 sequences, with five 113 400. Then one does not try everything but **inserts**: keep the present route and test each position for the new pick-up and the new delivery. This gives O(n²) positions and is good enough in practice. The second code tab shows the exhaustive variant with the delay limit, as it is short and provably best.'],
      table: [['Orders', 'Valid sequences'], ['1', '1'], ['2', '6'], ['3', '90'], ['n', '(2n)! / 2ⁿ']],
      c: ['warn', 'Combining needs a limit per customer, not only a shorter total distance.'], on: ['rider'], note: 'P1 P2 D1 D2 · P1 P2 D2 D1 · P1 D1 P2 D2 · …', m: ['dispatcher', 'route', 'cold food'] },
    { tag: 'INTERVIEW', n: 'Tests, questions', h: 'Tests and follow-up questions',
      p: ['The state machine is small enough for a **complete** test: 8 states × 7 actions × 4 actors = 224 combinations, all in one loop. Compare with a list of permitted ones, everything else must be refused. For the price: sum of the lines = total, coupon limits, order of the rules. For time limits: the timer comes too late, twice, or not at all.',
        'When asked about scale, name the natural division: by city. An order never touches two cities, and the riders neither. The peak is at 1 pm and 8 pm, so ordering must keep working even if the search for riders is delayed; a queue lies in between.'],
      table: [['Question', 'Answer'], ['Dish sold out after ordering?', 'action “partly available”: customer confirms or cancels'], ['Rider disappears?', '`Delivery` back to `SEARCHING`, the order stays as it is'], ['Order for tomorrow?', 'state `SCHEDULED`, placed by a timer'], ['Several restaurants?', 'one payment, several orders'], ['Tip?', 'its own line, after delivery, goes to the rider'], ['Live map?', 'positions over WebSocket, not in the order'], ['Double click?', 'idempotency key per cart']],
      c: ['tip', '224 combinations are one loop. Test the state machine completely.'], on: ['order', 'price', 'rider'], note: 'for (State s) for (Action a) for (Actor w) check(allowed(s, a, w) == expected)', m: ['—', 'complete test', '—'] },
    { tag: 'RECAP', n: 'Rules', h: 'Food ordering on one page',
      p: ['A cart that refers, an order that copies, a table that decides, two machines that meet at the counter, and rules for the price in a visible order.',
        'The last case study of this session is cab booking. There the search for a person nearby is the main subject, and it has to be fast and unique.'],
      table: [['Decision', 'Reason'], ['order copies name and price', 'bill independent of the menu'], ['price as lines', 'explainable, refundable'], ['transition table with actor', 'one place, completely testable'], ['order and delivery apart', 'no multiplied states'], ['version when writing', 'cancel against accept'], ['time limit per waiting state', 'nobody waits forever'], ['rider by lateness, then idle time', 'just in time'], ['combining with a limit', 'nobody pays for it with cold food']],
      c: ['key', 'state × action × actor → next state, refund, event.'], on: ['menu', 'cart', 'price', 'order', 'rider', 'event'], note: 'apply(action, actor)', m: ['4 parties', 'table', '—'] },
  ],
  code: { title: 'JAVA', name: 'FoodOrder.java', noviz: true, note: 'Cart, itemised price with ordered rules, the transition table with actors and refunds, a time limit, and events.', src: `import java.util.*;
import java.util.function.Consumer;

record Dish(String id, String restaurant, String name, long cents) {}
record Line(String label, long cents) {}

class Cart {
    private String restaurant;
    private final Map<Dish, Integer> items = new LinkedHashMap<>();
    void add(Dish d, int n) {
        if (restaurant != null && !restaurant.equals(d.restaurant())) throw new IllegalStateException("cart contains dishes from " + restaurant);
        restaurant = d.restaurant();
        items.merge(d, n, Integer::sum);
    }
    Map<Dish, Integer> items() { return Collections.unmodifiableMap(items); }
}

/** Each rule adds lines and may look at the lines before it. The total is always their sum. */
interface PriceRule { void apply(List<Line> bill); }

class Pricing {
    static long sum(List<Line> bill) { return bill.stream().mapToLong(Line::cents).sum(); }

    static PriceRule fixed(String label, long cents) { return b -> b.add(new Line(label, cents)); }
    static PriceRule coupon(String code, int percent, long max, long minValue) {
        return b -> { if (sum(b) >= minValue) b.add(new Line(code, -Math.min(max, sum(b) * percent / 100))); };
    }
    static PriceRule tax(int percent) {
        return b -> b.add(new Line("tax " + percent + " %", (sum(b) * percent + 50) / 100));       // rounded once, half up
    }
    static List<Line> bill(Cart cart, List<PriceRule> rules) {
        List<Line> bill = new ArrayList<>();
        cart.items().forEach((d, n) -> bill.add(new Line(n + " x " + d.name(), n * d.cents())));  // copied from the menu
        rules.forEach(r -> r.apply(bill));
        return List.copyOf(bill);
    }
}

enum State { PLACED, ACCEPTED, COOKING, READY, PICKED_UP, DELIVERED, REJECTED, CANCELLED }
enum Action { ACCEPT, REJECT, COOK, FINISH, PICK_UP, DELIVER, CANCEL }
enum Actor { CUSTOMER, RESTAURANT, RIDER, SYSTEM }

record OrderEvent(int order, State from, State to, Actor by) {}

class Order {
    /** What happens to the money when this transition is taken. */
    enum Refund { NONE, ALL, DELIVERY_ONLY }
    private record Rule(State to, Refund refund) {}
    private static final Map<State, Map<Action, Map<Actor, Rule>>> TABLE = new EnumMap<>(State.class);

    private static void allow(State from, Action a, State to, Refund refund, Actor... who) {
        for (Actor w : who)
            TABLE.computeIfAbsent(from, k -> new EnumMap<>(Action.class)).computeIfAbsent(a, k -> new EnumMap<>(Actor.class)).put(w, new Rule(to, refund));
    }
    static {
        allow(State.PLACED, Action.ACCEPT, State.ACCEPTED, Refund.NONE, Actor.RESTAURANT);
        allow(State.PLACED, Action.REJECT, State.REJECTED, Refund.ALL, Actor.RESTAURANT, Actor.SYSTEM);
        allow(State.PLACED, Action.CANCEL, State.CANCELLED, Refund.ALL, Actor.CUSTOMER);
        allow(State.ACCEPTED, Action.COOK, State.COOKING, Refund.NONE, Actor.RESTAURANT);
        allow(State.ACCEPTED, Action.CANCEL, State.CANCELLED, Refund.ALL, Actor.CUSTOMER, Actor.RESTAURANT);
        allow(State.COOKING, Action.FINISH, State.READY, Refund.NONE, Actor.RESTAURANT);
        allow(State.COOKING, Action.CANCEL, State.CANCELLED, Refund.DELIVERY_ONLY, Actor.CUSTOMER);
        allow(State.COOKING, Action.CANCEL, State.CANCELLED, Refund.ALL, Actor.RESTAURANT);
        allow(State.READY, Action.PICK_UP, State.PICKED_UP, Refund.NONE, Actor.RIDER);
        allow(State.PICKED_UP, Action.DELIVER, State.DELIVERED, Refund.NONE, Actor.RIDER);
    }
    static boolean allowed(State s, Action a, Actor w) {
        return TABLE.getOrDefault(s, Map.of()).getOrDefault(a, Map.of()).containsKey(w);
    }

    final int id;
    final List<Line> bill;
    private final long delivery;                             // delivery fee including its tax
    private final List<Consumer<OrderEvent>> listeners = new ArrayList<>();
    private State state = State.PLACED;
    private int version;
    long refunded;

    Order(int id, List<Line> bill, long delivery) { this.id = id; this.bill = bill; this.delivery = delivery; }
    synchronized State state() { return state; }
    synchronized int version() { return version; }
    void onEvent(Consumer<OrderEvent> l) { listeners.add(l); }

    /** The caller says which version it has seen; an outdated view is refused. */
    void apply(Action a, Actor who, int seenVersion) {
        OrderEvent e;
        synchronized (this) {
            if (seenVersion != version) throw new IllegalStateException("outdated view, order is " + state);
            if (!allowed(state, a, who)) throw new IllegalStateException(who + " cannot " + a + " in " + state);
            Rule r = TABLE.get(state).get(a).get(who);
            refunded = switch (r.refund()) { case NONE -> 0; case ALL -> Pricing.sum(bill); case DELIVERY_ONLY -> delivery; };
            e = new OrderEvent(id, state, r.to(), who);
            state = r.to();
            version++;
        }
        listeners.forEach(l -> l.accept(e));                 // foreign code outside the lock
    }
    void apply(Action a, Actor who) { apply(a, who, version()); }
}

public class FoodOrder {
    static String error(Runnable r) { try { r.run(); return "ok"; } catch (RuntimeException e) { return e.getMessage(); } }

    public static void main(String[] args) {
        Dish dosa = new Dish("d1", "Udupi", "Masala Dosa", 12000), idli = new Dish("d2", "Udupi", "Idli", 6500), pizza = new Dish("p1", "Roma", "Pizza", 30000);
        Cart cart = new Cart();
        cart.add(dosa, 2);
        cart.add(idli, 1);
        System.out.println(error(() -> cart.add(pizza, 1)));

        PriceRule packing = Pricing.fixed("packing", 2000), delivery = Pricing.fixed("delivery", 4000), coupon = Pricing.coupon("WELCOME20", 20, 10000, 25000), tax = Pricing.tax(5);
        List<Line> bill = Pricing.bill(cart, List.of(coupon, packing, delivery, tax));
        bill.forEach(l -> System.out.printf("  %-18s %7d%n", l.label(), l.cents()));
        System.out.println("  total " + Pricing.sum(bill) + ", with the coupon after the fees " + Pricing.sum(Pricing.bill(cart, List.of(packing, delivery, coupon, tax))));

        Order o = new Order(71, bill, 4200);
        o.onEvent(e -> System.out.println("  event " + e.from() + " -> " + e.to() + " by " + e.by()));
        int seen = o.version();
        o.apply(Action.ACCEPT, Actor.RESTAURANT);
        System.out.println("customer cancels with an old view: " + error(() -> o.apply(Action.CANCEL, Actor.CUSTOMER, seen)));
        System.out.println("time limit comes too late: " + error(() -> o.apply(Action.REJECT, Actor.SYSTEM)));
        o.apply(Action.COOK, Actor.RESTAURANT);
        System.out.println("rider too early: " + error(() -> o.apply(Action.PICK_UP, Actor.RIDER)));
        o.apply(Action.CANCEL, Actor.CUSTOMER);
        System.out.println("refund while cooking: " + o.refunded + " of " + Pricing.sum(bill));

        int allowed = 0, all = 0;
        for (State s : State.values()) for (Action a : Action.values()) for (Actor w : Actor.values()) { all++; if (Order.allowed(s, a, w)) allowed++; }
        System.out.println(allowed + " of " + all + " combinations are allowed");
    }
}
`, out: `cart contains dishes from Udupi
  2 x Masala Dosa      24000
  1 x Idli              6500
  WELCOME20            -6100
  packing               2000
  delivery              4000
  tax 5 %               1520
  total 31920, with the coupon after the fees 30660
  event PLACED -> ACCEPTED by RESTAURANT
customer cancels with an old view: outdated view, order is ACCEPTED
time limit comes too late: SYSTEM cannot REJECT in ACCEPTED
  event ACCEPTED -> COOKING by RESTAURANT
rider too early: RIDER cannot PICK_UP in COOKING
  event COOKING -> CANCELLED by CUSTOMER
refund while cooking: 4200 of 31920
12 of 224 combinations are allowed` },
  codes: [
    { title: 'JAVA', name: 'RiderPlanner.java', noviz: true, note: 'Choosing a rider by lateness and idle time, and combining two orders by trying all valid routes with a limit per customer.', src: `import java.util.*;

record Point(int x, int y) { int to(Point p) { return Math.abs(x - p.x) + Math.abs(y - p.y); } }     // minutes
record Rider(String name, Point at, int freeIn) {}
record Job(String id, Point restaurant, Point customer, int readyIn) {}
record Stop(Job job, boolean pickUp) { Point at() { return pickUp ? job.restaurant() : job.customer(); } }
record Plan(List<Stop> stops, Map<String, Integer> deliveredAt, int finished) {
    @Override public String toString() {
        StringBuilder sb = new StringBuilder();
        for (Stop s : stops) sb.append(s.pickUp() ? "P" : "D").append(s.job().id()).append(' ');
        return sb + "" + deliveredAt;
    }
}

public class RiderPlanner {
    /** First: customer late as little as possible. Then: rider idle as little as possible. Then: short way. */
    static Rider choose(List<Rider> riders, Job j) {
        return Collections.min(riders, Comparator.comparingInt((Rider r) -> Math.max(0, arrival(r, j) - j.readyIn()))
                .thenComparingInt(r -> Math.max(0, j.readyIn() - arrival(r, j)))
                .thenComparingInt(r -> r.at().to(j.restaurant())));
    }
    static int arrival(Rider r, Job j) { return r.freeIn() + r.at().to(j.restaurant()); }

    static Plan drive(Point from, List<Stop> stops) {
        int time = 0;
        Map<String, Integer> delivered = new TreeMap<>();
        for (Stop s : stops) {
            time += from.to(s.at());
            if (s.pickUp()) time = Math.max(time, s.job().readyIn());        // wait for the kitchen
            else delivered.put(s.job().id(), time);
            from = s.at();
        }
        return new Plan(List.copyOf(stops), delivered, time);
    }
    /** All sequences in which every pick-up comes before its delivery. */
    static void routes(List<Stop> path, List<Stop> left, List<List<Stop>> out) {
        if (left.isEmpty()) { out.add(List.copyOf(path)); return; }
        for (Stop s : left) {
            if (!s.pickUp() && left.contains(new Stop(s.job(), true))) continue;
            path.add(s);
            List<Stop> rest = new ArrayList<>(left);
            rest.remove(s);
            routes(path, rest, out);
            path.removeLast();
        }
    }
    static List<List<Stop>> routes(Job... jobs) {
        List<Stop> stops = new ArrayList<>();
        for (Job j : jobs) { stops.add(new Stop(j, true)); stops.add(new Stop(j, false)); }
        List<List<Stop>> out = new ArrayList<>();
        routes(new ArrayList<>(), stops, out);
        return out;
    }
    static Optional<Plan> combine(Point rider, Job a, Job b, int maxDelay) {
        int aloneA = drive(rider, routes(a).getFirst()).deliveredAt().get(a.id());
        int aloneB = drive(rider, routes(b).getFirst()).deliveredAt().get(b.id());
        return routes(a, b).stream().map(r -> drive(rider, r))
                .filter(p -> p.deliveredAt().get(a.id()) <= aloneA + maxDelay && p.deliveredAt().get(b.id()) <= aloneB + maxDelay)
                .min(Comparator.comparingInt(Plan::finished));
    }

    public static void main(String[] args) {
        Point udupi = new Point(0, 0);
        Job j = new Job("1", udupi, new Point(6, 4), 20);
        List<Rider> riders = List.of(new Rider("A (near)", new Point(1, 1), 0), new Rider("B", new Point(6, 6), 0), new Rider("C (busy)", new Point(5, 4), 10), new Rider("D (far)", new Point(15, 9), 0));
        for (Rider r : riders) {
            int there = arrival(r, j);
            System.out.println(r.name() + ": there in " + there + ", waits " + Math.max(0, 20 - there) + ", food at " + (Math.max(20, there) + 10));
        }
        System.out.println("chosen: " + choose(riders, j).name());

        System.out.println("routes for 1, 2, 3 orders: " + routes(j).size() + ", " + routes(j, new Job("2", udupi, udupi, 0)).size()
                + ", " + routes(j, new Job("2", udupi, udupi, 0), new Job("3", udupi, udupi, 0)).size());

        Point rider = new Point(0, 2);
        Job one = new Job("1", new Point(0, 0), new Point(10, 0), 5);
        Job sameWay = new Job("2", new Point(2, 0), new Point(12, 1), 6), otherWay = new Job("3", new Point(-8, 0), new Point(-8, 6), 6);
        System.out.println("same direction:  " + combine(rider, one, sameWay, 10).map(Plan::toString).orElse("not together"));
        System.out.println("other direction: " + combine(rider, one, otherWay, 10).map(Plan::toString).orElse("not together"));
        System.out.println("without a limit: " + combine(rider, one, otherWay, 999).map(Plan::toString).orElse("not together"));
    }
}
`, out: `A (near): there in 2, waits 18, food at 30
B: there in 12, waits 8, food at 30
C (busy): there in 19, waits 1, food at 30
D (far): there in 24, waits 0, food at 34
chosen: C (busy)
routes for 1, 2, 3 orders: 1, 6, 90
same direction:  P1 P2 D1 D2 {1=15, 2=18}
other direction: not together
without a limit: P1 D1 P3 D3 {1=15, 3=39}` },
  ],
  quiz: [
    ['Why does the order copy the price of each dish?', ['For speed', 'The agreement must not change when the menu changes', 'The menu is secret', 'Records require it'], 1, 'Bill and refund refer to the prices at the time of ordering.'],
    ['Why is “rider assigned” not a state of the order?', ['Riders have no state', 'It runs in parallel to the kitchen; one chain would multiply the states', 'Enums are limited', 'The customer must not see it'], 1, 'Two machines meet at pick-up.'],
    ['The timer rejects an order that was accepted a moment ago. What happens?', ['The order is lost', 'The table refuses the action, nothing changes', 'It is refunded', 'The restaurant is blocked'], 1, 'The timer only sends an action; the state decides.'],
  ],
  cheat: ['Cart refers to dishes, order copies name, price, options.', 'Price = ordered rules → lines; total = sum of the lines.', 'Transition table: state × action × actor → next state + refund.', 'Order (kitchen) and delivery (rider): two machines, meeting at pick-up.', 'Version check against “cancel” and “accept” at once.', 'Every waiting state has a time limit that sends an action.', 'Rider: least lateness, then least idle time, then distance.', 'Combine orders only within a delay limit per customer.'],
}),
'lld-cab-booking': lesson({
  min: 31,
  learn: ['Find the nearest free driver with a grid instead of a full scan', 'Know when a ring search may stop', 'Claim a driver atomically: one driver, one trip', 'Offer a trip with a time limit and pass it on', 'Model the trip with states, PIN and cancellation fee', 'Calculate fares with surge and a price that was promised'],
  met: ['Question', 'Answer in', 'Risk'],
  boxes: [['req', 'Ride request', 'user', 'from, to, car type'], ['index', 'DriverIndex', 'grid', 'who is nearby?'], ['match', 'Matcher', 'route', 'offer, time limit'], ['driver', 'Driver', 'lock', 'FREE → OFFERED → BUSY'], ['trip', 'Trip', 'flag', 'states'], ['fare', 'Fare', 'dollar', 'base, km, min, surge']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'DRIVERS NEARBY', c: ['Ravi 400 m', 'Meera 650 m', 'Kiran 1.2 km'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Design Uber”: find somebody nearby, and only once',
      p: ['A rider asks for a car. Among 50 000 drivers in the city the system finds a free one nearby within a second, offers the trip, gets a yes, shows the approach, starts the ride, measures it and charges for it. In the high-level round one talks about location updates and servers. In the **low-level** round the interviewer wants the classes and three pieces of real code.',
        'These three are: the **search nearby** (a data structure), the **assignment** (a race: two riders, one driver), and the **course of the trip** (a state machine with money). You know the last two from this module; here they come together. What is new is the space: a `TreeSet` sorts by one number, but a position has two.'],
      c: ['key', 'Spatial index, atomic claim, state machine. The rest is data.'], on: ['req', 'index', 'match', 'driver', 'trip'], note: 'request → nearby(5) → offer → accept → trip', m: ['who?', 'under 1 s', '?'], hub: [['sys', 'lld-ride-sharing']] },
    { tag: 'CONCEPT', n: 'Scope', h: 'Limits and assumptions',
      p: ['Ask: which kinds of cars? Shared rides? Booking in advance? Is the price fixed before the trip or calculated afterwards? May a driver refuse? Is the nearest one enough, or does the arrival time by road count? Our scope: one city, immediate rides, one rider per car, a promised price, drivers may refuse, straight-line distance with an exchangeable cost function.',
        'Draw the boundary to the map service: `interface Roads { Duration eta(Point from, Point to); }`. In the test it is a formula, in production a call to a routing engine. The search uses the straight line to get a few candidates cheaply, and asks the expensive service only for these. This two-stage procedure, rough and cheap first, exact afterwards, is worth stating explicitly.'],
      table: [['Part', 'Interface'], ['positions', '`DriverIndex.move(driver, point)`, `nearest(point, n)`'], ['assignment', '`Matcher.request(ride)`'], ['trip', '`Trip.apply(action, actor)`'], ['price', '`FarePolicy.quote(…)`'], ['road', '`Roads.eta(a, b)`, external']],
      c: ['tip', 'Rough and cheap for all, exact and expensive for five candidates.'], on: ['index', 'match', 'fare'], note: 'nearest(p, 5) → eta() for 5 → best', m: ['what is asked?', '—', 'map service per driver'] },
    { tag: 'CONCEPT', n: 'Entities', h: 'Driver, ride request, trip',
      p: ['`Driver` has a master record (name, car, rating) and a very lively part: position every 4 seconds and status. Keep the two apart; otherwise every position update rewrites the profile. `Trip` is the connecting entity: rider, driver, start, destination, promised price, times, state. A **request** exists before a trip does, because there may be no driver; whether it is a class of its own or the first state of the trip is a matter of taste.',
        'The driver’s status is `OFFLINE`, `FREE`, `OFFERED`, `BUSY`. The middle one is the counterpart of the *hold* on a cinema seat: a driver who is looking at an offer must not get a second one. Only drivers with `FREE` are in the spatial index as candidates; whoever is busy is taken out, or is filtered out by the claim.'],
      c: ['key', 'OFFERED is a hold with a time limit, only on a person instead of a seat.'], on: ['driver', 'trip', 'req'], f: [['req', 'trip', 'good', 'becomes'], ['driver', 'trip', 'good', 'drives']], o: { mem: { l: 'DRIVER STATUS', c: ['OFFLINE', 'FREE', 'OFFERED (15 s)', 'BUSY'], hl: [2] } }, note: 'AtomicReference<Status> status = new AtomicReference<>(FREE);', m: ['who with whom?', 'Trip', 'profile rewritten'] },
    { tag: 'PROBLEM', n: 'Nearby', h: 'Why sorting does not help with two dimensions',
      p: ['The simplest search calculates the distance to all drivers: O(n). With 50 000 drivers and 100 requests per second these are 5 million distances per second; that is possible, but wasteful, and in the interview the follow-up comes for certain. Sort by longitude? Then the neighbours on the list may be 30 km apart in latitude. One order cannot represent two dimensions.',
        'The idea of all solutions: divide the **area** and look only at the parts nearby. A uniform grid, a quadtree that divides dense cells further, geohash strings, or hexagons (Uber’s H3). They differ in how they deal with uneven density, but the interface is the same: `move`, `remove`, `nearest`. For the interview choose the grid: thirty lines, quick, easy to update.'],
      table: [['Structure', 'Good', 'Weak'], ['full scan', 'trivial, always right', 'O(n) per request'], ['grid', 'move in O(1)', 'cell size must fit'], ['quadtree', 'adapts to the density', 'moving is laborious'], ['geohash', 'works as a database key', 'neighbours across borders'], ['H3', 'equal distances to neighbours', 'library needed']],
      c: ['warn', 'A sorted list knows one direction. A position has two.'], on: ['index'], bad: ['index'], o: { mem: { l: 'SORTED BY LONGITUDE', c: ['77.590 / 12.97', '77.591 / 13.24', '77.592 / 12.96'], hl: [1] } }, note: '50 000 drivers × 100 requests/s = 5 M distances/s', m: ['who is near?', 'O(n)', 'one dimension'] },
    { tag: 'SOLUTION', n: 'Grid', h: 'The grid: cell = position divided by size',
      p: ['`cell = (floor(x / size), floor(y / size))`, and `Map<Cell, Set<Driver>>`. When a driver moves, calculate the new cell; mostly it is the same one, and only the position changes. Otherwise remove from the old one and add to the new one. The search looks at the rider’s cell, then at the ring of 8 cells around it, then the next ring with 16, and so on.',
        'Two details. `Math.floor` and not a cast to `int`: `(int) -0.3` is 0, so the cells left and right of zero would merge. And the cell size: if it is too large, each contains hundreds of drivers; if it is too small, you walk through many empty rings. A rule of thumb: about the distance at which one usually finds somebody, in a city 500 m to 1 km.'],
      c: ['tip', 'Math.floor(x / size), not (int) (x / size): negative coordinates otherwise land in the wrong cell.'], on: ['index'], f: [['driver', 'index', 'good', 'move']], o: { mem: { l: 'RINGS', c: ['ring 0: 1 cell', 'ring 1: 8', 'ring 2: 16', 'ring r: 8r'], hl: [1] } }, note: 'cells.computeIfAbsent(cellOf(p), k -> new HashSet<>()).add(driver)', m: ['who is near?', 'a few cells', 'cell size'] },
    { tag: 'THEORY', n: 'When to stop', h: 'The first hit is not the nearest',
      p: ['The rider stands at the right edge of their cell. In their own cell there is a driver at the far left, 900 m away. In the neighbouring cell stands one 50 m away. Whoever stops at the first ring with a hit chooses the wrong one. This is the classic error of this exercise, and it only shows occasionally, therefore hardly any example finds it.',
        'The correct condition: after searching rings 0 to r, the area up to distance `r × size` is **certainly** covered, no matter where in the cell the rider stands. So stop as soon as the best (or the n-th best) driver found is at most `r × size` away. The code tab compares the grid with the full scan for 500 random requests, and also counts how often the hasty version is wrong.'],
      c: ['key', 'After ring r everything up to r × size is certain. Only then stop.'], on: ['index'], bad: [], o: { mem: { l: 'SIZE 1 000 m', c: ['ring 0: A 900 m', 'certain up to 0 m → go on', 'ring 1: B 50 m ✓', 'certain up to 1 000 m → stop'], hl: [1, 3] } }, note: 'if (best.size() == n && worst(best) <= r * size) break;', m: ['nearest?', 'one ring more', 'hasty stop'] },
    { tag: 'SOLUTION', n: 'Claim', h: 'One driver, two riders: compare-and-set',
      p: ['Two requests find Ravi at the same time; the index only says “was free just now”. Then the claim decides: `ravi.status.compareAndSet(FREE, OFFERED)`. Exactly one thread gets `true`, the other goes on to the next candidate. No lock on the index is needed; it may be slightly outdated, since the claim is exact. It is the same division of labour as between seat plan and hold.',
        'With `compareAndSet` nothing waits and nothing can deadlock, because only one object is claimed at a time. Every way out of `OFFERED` is also a CAS: acceptance `OFFERED → BUSY`, refusal and timeout `OFFERED → FREE`. If acceptance and timeout arrive at the same moment, only one of them succeeds. In the database: `UPDATE driver SET status = \'OFFERED\' WHERE id = ? AND status = \'FREE\'`.'],
      c: ['key', 'The index proposes, compareAndSet decides. The index may be outdated, the claim may not.'], on: ['driver', 'match'], f: [['match', 'driver', 'good', 'CAS']], o: { mem: { l: 'RAVI: FREE', c: ['ride 1: CAS → true', 'ride 2: CAS → false', 'ride 2 → Meera'], hl: [0] } }, note: 'for (Driver d : index.nearest(from, 5)) if (d.status.compareAndSet(FREE, OFFERED)) return d;', m: ['mine?', 'one CAS', 'get, then set'] },
    { tag: 'CONCEPT', n: 'Offer', h: 'Offers: one after the other, with a time limit',
      p: ['The driver has 15 seconds. Refusal or silence: next candidate. After three attempts the circle gets bigger, after two minutes the request ends with `NO_DRIVER`. Remember who has already refused **this** request, otherwise the nearest driver gets it again immediately. The offer has a number; an acceptance for an old offer is refused.',
        'Alternatively offer to several drivers **at the same time**: the first to accept gets it. That is quicker, but annoys the others, who pressed “accept” in vain and learn to ignore offers. Or gather requests for two seconds and solve the assignment for all of them together: the total waiting time falls, because the nearest driver for one rider is sometimes the only one for another. In the design all three are implementations of `MatchingStrategy`.'],
      table: [['Strategy', 'Good', 'Weak'], ['one by one', 'simple, clear', 'slow with refusals'], ['to several', 'quick', 'frustrated drivers'], ['batch of 2 s', 'best overall', 'delay, more complex']],
      c: ['warn', 'Remember refusals per request, or the same driver is asked in a circle.'], on: ['match', 'driver'], f: [['match', 'driver', 'data', 'offer 15 s']], o: { mem: { l: 'REQUEST 9', c: ['Ravi: no', 'Meera: 15 s silence', 'Kiran: yes'], hl: [2] } }, note: 'OFFERED → BUSY (accept) | FREE (refuse, timeout)', m: ['who takes it?', '15 s each', 'circle'] },
    { tag: 'CONCEPT', n: 'Trip', h: 'The states of the trip',
      p: ['`ASSIGNED → ARRIVED → STARTED → COMPLETED`, plus `CANCELLED`. As with the food order: a table with the permitted actor. To start, the driver enters the **PIN** that the rider sees in the app. This proves that the right person is in the car and prevents a trip from being started without a passenger. The state `STARTED` can no longer be cancelled, only ended early.',
        'Trip and driver have to change **together**: when the trip ends, the driver becomes free. If the program crashes in between, the driver is `BUSY` without a trip and gets no more orders. So put both into one transaction, or derive the status: a driver is busy if an open trip with them exists. A regular comparison finds the remaining cases. This is the most frequent operational error of such systems.'],
      c: ['warn', 'End of the trip and release of the driver belong in one transaction.'], on: ['trip', 'driver'], f: [['trip', 'driver', 'good', 'release']], o: { mem: { l: 'TRIP 9', c: ['ASSIGNED', 'ARRIVED', 'PIN 4711 ✓', 'STARTED', 'COMPLETED'], hl: [2] } }, note: 'start(pin): if (!pin.equals(expected)) throw …; state = STARTED;', m: ['where are we?', 'table', 'driver stuck'] },
    { tag: 'CONCEPT', n: 'Fare', h: 'Fare: base + distance + time, at least the minimum',
      p: ['`fare = max(minimum, base + perKm × km + perMinute × min) × surge + fees`. Each car type has a tariff record `Tariff(base, perKm, perMinute, minimum)`; the function is the same. In whole cents, with metres and seconds as whole numbers, and rounded **once** at the end. Whether the surge applies to the minimum too, and whether tolls are multiplied (no), are questions for the interviewer.',
        'The price is shown before the trip and is promised: the estimate is stored in the trip as `quotedCents` with the surge that was valid then. At the end the promise applies, unless the route has changed considerably, for example because the rider chose a new destination. A tolerance decides: up to 20 % more distance, the promise holds; above it, the calculation is made with the actual values but with the **old** surge.'],
      c: ['key', 'The surge is part of the promise. It is stored when booking and not looked up at the end.'], on: ['fare', 'trip'], f: [['fare', 'trip', 'good', 'quote']], o: { mem: { l: '8.4 KM, 22 MIN, SURGE 1.5', c: ['base 50', '+ 8.4 × 14 = 117.60', '+ 22 × 1.5 = 33', '= 200.60 × 1.5 = 300.90'], hl: [3] } }, note: 'long raw = base + perKm * metres / 1000 + perMin * seconds / 60;', m: ['what does it cost?', 'pure function', 'surge at the end'] },
    { tag: 'TRADE-OFF', n: 'Surge', h: 'Surge: supply and demand per area',
      p: ['More requests than free drivers in an area: the price rises, some riders wait, drivers come over. The simplest rule: `ratio = open requests / free drivers` per area over the last five minutes, translated by a step table: under 1 → 1.0, up to 1.5 → 1.2, up to 2 → 1.5, above → 2.0, never more than an upper limit. The steps prevent the price from changing with every request.',
        'If the areas are small, the price jumps from one street to the next; so smooth it with the neighbours. If it is updated every second, it flickers; so use a window and change by at most one step at a time. And an upper limit is often required by law. In the design this is an interface `SurgePolicy.factor(area, now)`. Nobody expects more than the interface, a step table and these three remarks.'],
      table: [['Requests per free driver', 'Factor'], ['< 1', '1.0'], ['1 – 1.5', '1.2'], ['1.5 – 2', '1.5'], ['> 2 or no driver', '2.0 (limit)']],
      c: ['tip', 'Steps, a time window and an upper limit keep the price calm.'], on: ['fare', 'index'], note: 'factor = table.floorEntry(ratio).getValue()', m: ['demand?', 'every minute', 'flickering price'] },
    { tag: 'CASE', n: 'Concurrency', h: 'Positions every 4 seconds: what needs a lock?',
      p: ['50 000 drivers report every 4 seconds: 12 500 updates per second, mostly within the same cell. The position of a driver is a single reference to an immutable `Point`; `volatile` is sufficient. A change of cells touches two sets. With `ConcurrentHashMap<Cell, Set<Driver>>` and concurrent sets it is possible that a driver is briefly in both cells or in none. Is that bad? No: found twice is filtered out, found not at all means one candidate fewer for a millisecond.',
        'Here is the difference from money or seats: the index is allowed to be **approximate**, because the claim is exact. Whoever locks the entire index with every position update buys an accuracy that is out of date after 4 seconds anyway. But order matters: if updates of a driver are processed by two threads, an older position may overwrite a newer one; so compare the time stamp or process each driver in one thread.'],
      c: ['key', 'Decide per date how exact it must be: position approximate, claim exact.'], on: ['index', 'driver'], f: [['driver', 'index', 'data', '12 500 / s']], o: { mem: { l: 'ACCURACY', c: ['position: ± 4 s', 'cell: briefly double', 'status: exact (CAS)', 'fare: exact'], hl: [2, 3] } }, note: 'volatile Point at;      AtomicReference<Status> status;', m: ['how exact?', 'per value', 'global lock'] },
    { tag: 'INTERVIEW', n: 'Tests, questions', h: 'Tests and follow-up questions',
      p: ['Test the search against the full scan with random points; this finds the hasty stop, the negative coordinates and drivers forgotten when changing cells, all with one test. For the assignment let 200 riders compete for 50 drivers: exactly 50 trips, 50 different drivers. For the course use an injected clock: timeout, refusal, late acceptance, wrong PIN.',
        'If the interviewer goes towards scale: positions remain in memory, divided by city or region, and only trips are stored in the database. A failure of the index is harmless, as it is filled again within 4 seconds.'],
      table: [['Question', 'Answer'], ['Rider cancels after the driver has set off?', 'fee after 2 minutes, driver becomes `FREE` again'], ['Driver finishes nearby soon?', 'candidates with remaining time, as with the food riders'], ['Shared rides?', 'route with stops, insertion with a detour limit'], ['Book for tomorrow?', 'request starts some minutes before by a timer'], ['Driver loses the network?', 'no position for 30 s: out of the index; the trip goes on'], ['Fraud with positions?', 'check speed between two reports'], ['Several cities?', 'one index per city, partition by region']],
      c: ['tip', 'Random points against the full scan: one test, three typical bugs.'], on: ['index', 'driver', 'trip'], note: 'checkEq(scan(p, 5), grid.nearest(p, 5))', m: ['—', 'compare', 'friendly examples'] },
    { tag: 'RECAP', n: 'Rules', h: 'Cab booking on one page',
      p: ['Ten case studies lie behind you, and the pieces repeat: a connecting entity, a hold with a time limit, one atomic step, a table of transitions, a pure function for the price, an injected clock. Whoever recognises them designs an unknown system from known parts.',
        'The next lessons apply them to notifications, shared expenses, tickets for customer issues, stock and more. Before you go on: choose one of the ten, set a timer to 45 minutes, and write it from memory.'],
      table: [['Decision', 'Reason'], ['grid with `Math.floor`', 'moving in O(1), few cells per search'], ['stop only at `worst ≤ r × size`', 'the first hit may be wrong'], ['index proposes, CAS decides', 'one driver, one trip'], ['offer with a time limit', 'the driver is held, not lost'], ['PIN at the start', 'right person, right car'], ['quote with surge stored', 'the promise counts'], ['driver and trip change together', 'nobody remains stuck'], ['exactness per value', 'position ±, claim exact']],
      c: ['key', 'Rough index, exact claim, promised price.'], on: ['req', 'index', 'match', 'driver', 'trip', 'fare'], note: 'nearest → CAS → offer → accept → PIN → complete', m: ['3 cores', '—', '—'] },
  ],
  code: { title: 'JAVA', name: 'DriverIndex.java', noviz: true, note: 'Grid with ring search and the right stop condition, checked against a full scan; the hasty version is counted too. Plus the claim by compare-and-set.', src: `import java.util.*;
import java.util.concurrent.atomic.AtomicReference;

record Point(double x, double y) {
    double to(Point p) { double dx = x - p.x, dy = y - p.y; return Math.sqrt(dx * dx + dy * dy); }
}
enum Status { OFFLINE, FREE, OFFERED, BUSY }

class Driver {
    final String name;
    final AtomicReference<Status> status = new AtomicReference<>(Status.FREE);
    volatile Point at;
    Driver(String name, Point at) { this.name = name; this.at = at; }
    @Override public String toString() { return name; }
}

/** Proposes drivers nearby. May be slightly outdated: the claim on the driver is what counts. */
class DriverIndex {
    private record Cell(int cx, int cy) {}
    private final double size;
    private final Map<Cell, Set<Driver>> cells = new HashMap<>();
    int looked;                                            // drivers examined, to show the effect

    DriverIndex(double size) { this.size = size; }
    private Cell cellOf(Point p) { return new Cell((int) Math.floor(p.x() / size), (int) Math.floor(p.y() / size)); }

    void add(Driver d) { cells.computeIfAbsent(cellOf(d.at), k -> new LinkedHashSet<>()).add(d); }
    void move(Driver d, Point to) {
        Cell old = cellOf(d.at), now = cellOf(to);
        d.at = to;
        if (old.equals(now)) return;                        // the usual case: same cell
        cells.getOrDefault(old, Set.of()).remove(d);
        cells.computeIfAbsent(now, k -> new LinkedHashSet<>()).add(d);
    }
    List<Driver> nearest(Point p, int n, int maxRings, boolean hasty) {
        Cell c = cellOf(p);
        List<Driver> found = new ArrayList<>();
        Comparator<Driver> byDistance = Comparator.comparingDouble(d -> d.at.to(p));
        for (int r = 0; r <= maxRings; r++) {
            for (int dx = -r; dx <= r; dx++)
                for (int dy = -r; dy <= r; dy++) {
                    if (Math.max(Math.abs(dx), Math.abs(dy)) != r) continue;       // only the border of the square
                    for (Driver d : cells.getOrDefault(new Cell(c.cx() + dx, c.cy() + dy), Set.of())) {
                        looked++;
                        if (d.status.get() == Status.FREE) found.add(d);
                    }
                }
            if (found.size() < n) continue;
            found.sort(byDistance);
            if (hasty || found.get(n - 1).at.to(p) <= r * size) break;            // certain only up to r * size
        }
        found.sort(byDistance);
        return List.copyOf(found.subList(0, Math.min(n, found.size())));
    }
    /** The first candidate that really is still free. */
    Optional<Driver> claim(Point p) {
        for (Driver d : nearest(p, 5, 10, false))
            if (d.status.compareAndSet(Status.FREE, Status.OFFERED)) return Optional.of(d);
        return Optional.empty();
    }
}

public class DriverIndexDemo {
    static List<Driver> scan(List<Driver> all, Point p, int n) {
        return all.stream().sorted(Comparator.comparingDouble(d -> d.at.to(p))).limit(n).toList();
    }
    public static void main(String[] args) {
        DriverIndex idx = new DriverIndex(1000);
        Driver far = new Driver("far in my cell", new Point(100, 500)), near = new Driver("near, next cell", new Point(1040, 500));
        idx.add(far);
        idx.add(near);
        Point me = new Point(990, 500);
        System.out.println("hasty:   " + idx.nearest(me, 1, 10, true) + "\\ncorrect: " + idx.nearest(me, 1, 10, false));

        System.out.println("first rider gets  " + idx.claim(me).orElseThrow());
        System.out.println("second rider gets " + idx.claim(me).orElseThrow());
        System.out.println("third rider gets  " + idx.claim(me));
        near.status.set(Status.FREE);
        idx.move(near, new Point(-300, -300));
        System.out.println("after moving to negative coordinates: " + idx.nearest(new Point(-10, -10), 1, 3, false));

        Random r = new Random(5);
        DriverIndex city = new DriverIndex(1000);
        List<Driver> all = new ArrayList<>();
        for (int i = 0; i < 5000; i++) {
            Driver d = new Driver("d" + i, new Point(r.nextDouble(-15000, 15000), r.nextDouble(-15000, 15000)));
            all.add(d);
            city.add(d);
        }
        for (Driver d : all) if (r.nextBoolean()) city.move(d, new Point(d.at.x() + r.nextDouble(-800, 800), d.at.y() + r.nextDouble(-800, 800)));
        int wrong = 0, wrongHasty = 0, queries = 500;
        for (int q = 0; q < queries; q++) {
            Point p = new Point(r.nextDouble(-14000, 14000), r.nextDouble(-14000, 14000));
            List<Driver> truth = scan(all, p, 3);
            if (!city.nearest(p, 3, 40, false).equals(truth)) wrong++;
        }
        int perQuery = city.looked / queries;
        for (int q = 0; q < queries; q++) {
            Point p = new Point(r.nextDouble(-14000, 14000), r.nextDouble(-14000, 14000));
            if (!city.nearest(p, 3, 40, true).equals(scan(all, p, 3))) wrongHasty++;
        }
        System.out.println("grid against full scan, " + queries + " requests: " + wrong + " wrong, drivers examined per request: " + perQuery + " of 5000");
        System.out.println("hasty version: more than a quarter wrong: " + (wrongHasty > queries / 4));
    }
}
`, out: `hasty:   [far in my cell]
correct: [near, next cell]
first rider gets  near, next cell
second rider gets far in my cell
third rider gets  Optional.empty
after moving to negative coordinates: [near, next cell]
grid against full scan, 500 requests: 0 wrong, drivers examined per request: 49 of 5000
hasty version: more than a quarter wrong: true` },
  codes: [
    { title: 'JAVA', name: 'TripFlow.java', noviz: true, note: 'Offers with a time limit, refusals, PIN, cancellation fee, and a fare that keeps its promise. The clock is a variable.', src: `import java.util.*;

enum DriverStatus { FREE, OFFERED, BUSY }
class Driver {
    final String name; DriverStatus status = DriverStatus.FREE;
    Driver(String name) { this.name = name; }
}
record Tariff(long base, long perKm, long perMinute, long minimum) {
    /** Whole cents, rounded once at the end. surgePercent: 100 = no surge. */
    long fare(long metres, long seconds, int surgePercent) {
        long raw = base * 60_000 + perKm * metres * 60 + perMinute * seconds * 1000;       // cents x 60 000
        raw = Math.max(minimum * 60_000, raw);
        return (raw * surgePercent + 3_000_000) / 6_000_000;                               // half up
    }
}
class Surge {
    private static final NavigableMap<Double, Integer> STEPS = new TreeMap<>(Map.of(0.0, 100, 1.0, 120, 1.5, 150, 2.0, 200));
    static int percent(int requests, int freeDrivers) {
        return freeDrivers == 0 ? (requests == 0 ? 100 : 200) : STEPS.floorEntry((double) requests / freeDrivers).getValue();
    }
}

class Trip {
    enum State { SEARCHING, OFFERED, ASSIGNED, ARRIVED, STARTED, COMPLETED, CANCELLED, NO_DRIVER }
    static final long OFFER_SECONDS = 15, FREE_CANCEL_SECONDS = 120, CANCEL_FEE = 3000;
    final long quoted, quotedMetres; final Tariff tariff; final int surge; final String pin;
    private final Iterator<Driver> candidates;              // nearest first; nobody is asked twice
    State state = State.SEARCHING;
    Driver driver;
    private long since;

    Trip(List<Driver> candidates, Tariff tariff, long metres, long seconds, int surge, String pin, long now) {
        this.candidates = candidates.iterator(); this.tariff = tariff; this.surge = surge; this.pin = pin;
        this.quotedMetres = metres;
        this.quoted = tariff.fare(metres, seconds, surge);
        offerNext(now);
    }
    private void offerNext(long now) {
        driver = null;
        while (candidates.hasNext()) {
            Driver d = candidates.next();
            if (d.status != DriverStatus.FREE) continue;    // with threads: compareAndSet(FREE, OFFERED)
            d.status = DriverStatus.OFFERED;
            driver = d; since = now; state = State.OFFERED;
            return;
        }
        state = State.NO_DRIVER;
    }
    void refuse(Driver d, long now) { expect(State.OFFERED, d); d.status = DriverStatus.FREE; offerNext(now); }
    /** Called by a timer, maybe too late or twice: it only acts if the offer really has expired. */
    void tick(long now) {
        if (state == State.OFFERED && now - since >= OFFER_SECONDS) { driver.status = DriverStatus.FREE; offerNext(now); }
    }
    void accept(Driver d, long now) {
        tick(now);
        expect(State.OFFERED, d);
        d.status = DriverStatus.BUSY; state = State.ASSIGNED; since = now;
    }
    void arrive(Driver d) { expect(State.ASSIGNED, d); state = State.ARRIVED; }
    void start(Driver d, String enteredPin) {
        expect(State.ARRIVED, d);
        if (!pin.equals(enteredPin)) throw new IllegalArgumentException("wrong PIN");
        state = State.STARTED;
    }
    /** The promise holds up to 20 % more distance; beyond it the actual values count, but with the promised surge. */
    long complete(Driver d, long metres, long seconds) {
        expect(State.STARTED, d);
        state = State.COMPLETED;
        d.status = DriverStatus.FREE;                       // trip and driver change together
        return metres * 10 <= quotedMetres * 12 ? quoted : tariff.fare(metres, seconds, surge);
    }
    long cancel(long now) {
        if (state.compareTo(State.STARTED) >= 0) throw new IllegalStateException("cannot cancel in " + state);
        boolean fee = (state == State.ASSIGNED || state == State.ARRIVED) && now - since > FREE_CANCEL_SECONDS;
        if (driver != null) driver.status = DriverStatus.FREE;
        state = State.CANCELLED;
        return fee ? CANCEL_FEE : 0;
    }
    private void expect(State s, Driver d) {
        if (state != s || driver != d) throw new IllegalStateException(d.name + ": not possible, trip is " + state + (driver == null ? "" : " with " + driver.name));
    }
}

public class TripFlow {
    static String error(Runnable r) { try { r.run(); return "ok"; } catch (RuntimeException e) { return e.getMessage(); } }

    public static void main(String[] args) {
        Tariff mini = new Tariff(5000, 1400, 150, 9000);
        System.out.println("8.4 km, 22 min: " + mini.fare(8400, 1320, 100) + ", with surge 1.5: " + mini.fare(8400, 1320, 150) + ", 900 m: " + mini.fare(900, 180, 100));
        System.out.println("surge for 3/4, 5/4, 7/4, 9/4, 1/0: " + Surge.percent(3, 4) + " " + Surge.percent(5, 4) + " " + Surge.percent(7, 4) + " " + Surge.percent(9, 4) + " " + Surge.percent(1, 0));

        Driver ravi = new Driver("Ravi"), meera = new Driver("Meera"), kiran = new Driver("Kiran");
        List<Driver> near = List.of(ravi, meera, kiran);
        Trip t = new Trip(near, mini, 8400, 1320, 150, "4711", 0);
        System.out.println("offer to " + t.driver.name);
        t.refuse(ravi, 5);
        System.out.println("offer to " + t.driver.name);
        System.out.println("accept after 15 s: " + error(() -> t.accept(meera, 20)));
        t.accept(kiran, 25);
        System.out.println(t.state + " " + t.driver.name + ", Meera is " + meera.status);
        t.arrive(kiran);
        System.out.println("wrong PIN: " + error(() -> t.start(kiran, "0000")));
        t.start(kiran, "4711");
        System.out.println("cancel now: " + error(() -> t.cancel(500)));
        System.out.println("9.9 km instead of 8.4: " + t.complete(kiran, 9900, 2000) + " as promised, Kiran is " + kiran.status);

        Trip longer = new Trip(near, mini, 8400, 1320, 150, "1", 0);
        longer.accept(ravi, 5); longer.arrive(ravi); longer.start(ravi, "1");
        System.out.println("new destination, 15 km: " + longer.complete(ravi, 15000, 2400));

        Trip late = new Trip(near, mini, 3000, 600, 100, "2", 0);
        late.accept(ravi, 10);
        System.out.println("cancelled after 121 s: fee " + late.cancel(131) + ", Ravi is " + ravi.status);
        near.forEach(d -> d.status = DriverStatus.BUSY);
        System.out.println("nobody free: " + new Trip(near, mini, 3000, 600, 100, "3", 0).state);
    }
}
`, out: `8.4 km, 22 min: 20060, with surge 1.5: 30090, 900 m: 9000
surge for 3/4, 5/4, 7/4, 9/4, 1/0: 100 120 150 200 200
offer to Ravi
offer to Meera
accept after 15 s: Meera: not possible, trip is OFFERED with Kiran
ASSIGNED Kiran, Meera is FREE
wrong PIN: wrong PIN
cancel now: cannot cancel in STARTED
9.9 km instead of 8.4: 30090 as promised, Kiran is FREE
new destination, 15 km: 48000
cancelled after 121 s: fee 3000, Ravi is FREE
nobody free: NO_DRIVER` },
    { title: 'JAVA', name: 'Rush.java', noviz: true, local: 'Uses real parallel threads.', note: '200 riders, 50 drivers, 8 threads: the claim by compareAndSet. Then acceptance and timeout compete for the same offer.', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public class Rush {
    enum Status { FREE, OFFERED, BUSY }

    public static void main(String[] args) throws Exception {
        List<AtomicReference<Status>> drivers = new ArrayList<>();
        for (int i = 0; i < 50; i++) drivers.add(new AtomicReference<>(Status.FREE));
        ExecutorService pool = Executors.newFixedThreadPool(8);
        try {
            CountDownLatch start = new CountDownLatch(1);
            List<Future<Integer>> riders = new ArrayList<>();
            for (int r = 0; r < 200; r++) riders.add(pool.submit(() -> {
                start.await();
                for (int d = 0; d < drivers.size(); d++)            // everybody prefers the same "nearest" drivers
                    if (drivers.get(d).compareAndSet(Status.FREE, Status.OFFERED)) return d;
                return -1;
            }));
            start.countDown();
            List<Integer> got = new ArrayList<>();
            for (Future<Integer> f : riders) if (f.get() >= 0) got.add(f.get());
            System.out.println("riders with a driver: " + got.size() + ", different drivers: " + new HashSet<>(got).size());

            int both = 0, none = 0;
            for (int i = 0; i < 2000; i++) {
                AtomicReference<Status> d = new AtomicReference<>(Status.OFFERED);
                CyclicBarrier go = new CyclicBarrier(2);
                Future<Boolean> accept = pool.submit(() -> { go.await(); return d.compareAndSet(Status.OFFERED, Status.BUSY); });
                Future<Boolean> timeout = pool.submit(() -> { go.await(); return d.compareAndSet(Status.OFFERED, Status.FREE); });
                boolean a = accept.get(), t = timeout.get();
                if (a && t) both++;
                if (!a && !t) none++;
            }
            System.out.println("acceptance against timeout, 2000 times: both won " + both + ", nobody won " + none);
        } finally {
            pool.shutdown();
        }
    }
}
`, out: `riders with a driver: 50, different drivers: 50
acceptance against timeout, 2000 times: both won 0, nobody won 0` },
  ],
  quiz: [
    ['In the rider’s cell a driver is found 900 m away (cell size 1 000 m). May the search stop?', ['Yes, the own cell is always nearest', 'No, a driver in the next cell may be nearer', 'Yes, if the driver is free', 'Only with an even number of drivers'], 1, 'After ring 0 no distance is certain; after ring 1 everything up to 1 000 m is.'],
    ['Two requests choose the same driver. What decides?', ['The index', 'compareAndSet on the status of the driver', 'The rider with the longer trip', 'The clock'], 1, 'Exactly one of the two changes FREE to OFFERED.'],
    ['Which surge applies at the end of the trip?', ['The present one', 'The one stored when the price was promised', 'The highest of the day', 'None'], 1, 'The price shown at booking is an agreement.'],
  ],
  cheat: ['Grid: `Math.floor(x / size)`; `Map<Cell, Set<Driver>>`; move in O(1).', 'Ring search: stop when the n-th best ≤ `r × size`.', 'The index proposes, `compareAndSet(FREE, OFFERED)` decides.', 'Offer: 15 s; accept and timeout are both CAS from `OFFERED`.', 'Remember refusals per request.', 'Trip: ASSIGNED → ARRIVED → (PIN) STARTED → COMPLETED.', 'Fare: max(minimum, base + km + min) × surge, rounded once.', 'Free the driver in the same transaction that ends the trip.'],
}),
'lld-notification-service': lesson({
  min: 29,
  learn: ['Turn one business event into messages on several channels', 'Hide each provider behind one small interface', 'Apply user preferences, quiet hours and priorities in the right order', 'Retry only what is worth retrying, with backoff and a dead-letter list', 'Send the same message once although the event arrives twice', 'Limit how much one user receives'],
  met: ['Question', 'Answer in', 'Risk'],
  boxes: [['event', 'Event', 'bolt', 'order shipped, OTP …'], ['router', 'Router', 'route', 'who, which channels?'], ['tpl', 'Templates', 'layers', 'text per channel'], ['queue', 'Queue', 'clock', 'priority, due time'], ['send', 'Sender', 'server', 'email, SMS, push'], ['log', 'Delivery log', 'db', 'status per message']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'ONE EVENT, THREE MESSAGES', c: ['email → ana@…', 'SMS → +91…', 'push → phone'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Design a notification service”: small interface, many rules',
      p: ['Other teams call one method: “tell user 42 that order A-17 has shipped”. The service finds out how this user wants to be told, writes the text for each channel, hands it to a provider, tries again if the provider is down, and can say later what happened. The caller knows nothing about email servers or SMS gateways, and that is the whole point of the service.',
        'The trap in this question is that a first version is ten lines long: a `Map<Channel, Sender>` and a loop. The interviewer then adds requirements one at a time: preferences, quiet hours, an OTP that must not wait behind a newsletter, a provider that times out, an event that is delivered twice. A good design takes each of them without touching the previous classes.'],
      c: ['key', 'The caller names the event and the user. Everything else is the business of this service.'], on: ['event', 'router'], note: 'notifications.publish(new Event("e-1", "ORDER_SHIPPED", "ana", Map.of("order", "A-17")));', m: ['who is told, and how?', '—', 'a loop over senders'], hub: [['sys', 'lld-notification-lld']] },
    { tag: 'CONCEPT', n: 'Scope', h: 'Five questions before the first class',
      p: ['Ask: which channels, and will more follow? Can users switch off a kind of message? Are there urgent messages, such as a one-time password? What may happen if a provider fails: retry, use another provider, use another channel? Is it acceptable that a message arrives twice? The last question matters most, because no design can promise “exactly once” once a network lies in between.',
        'Our scope: email, SMS and push; preferences per category; quiet hours at night; three priorities; retries with growing pauses; no duplicate for the same event as long as our own memory is intact. Out of scope: writing the marketing text, tracking clicks, and the servers. Say aloud what you leave out, then the interviewer can bring it back if it is the part they care about.'],
      table: [['Part', 'Interface'], ['entry', '`publish(Event)`'], ['channel', '`Sender.send(Message)`'], ['rules', '`Policy.decide(user, category, now)`'], ['text', '`Templates.render(type, channel, data)`'], ['result', '`status(messageId)`']],
      c: ['tip', 'Ask “may it arrive twice?” early. The answer shapes the whole send path.'], on: ['event', 'router', 'send'], note: 'publish(event) → Decision → Message → Attempt', m: ['what is in?', 'one entry method', 'silent assumptions'] },
    { tag: 'CONCEPT', n: 'Entities', h: 'Event, message, attempt: three different things',
      p: ['An **event** is something that happened in the business: order A-17 shipped. One event becomes zero, one or several **messages**, each for exactly one user and one channel with finished text. One message has one or more **attempts**, each with a time and a result. If you put all of this into one class `Notification`, you cannot say “the email arrived, but the SMS failed twice”.',
        'The message carries the state: `QUEUED`, `SENT`, `FAILED`, `SUPPRESSED`. The last one is easily forgotten. When a user asks “why did I not get anything?”, support needs the answer “because you switched off marketing” and not an empty log. So a decision against sending is written down exactly like a sent message.'],
      c: ['key', 'One event, several messages, several attempts per message.'], on: ['event', 'log'], f: [['event', 'log', 'good', '1 : n']], o: { mem: { l: 'EVENT e-1', c: ['e-1/EMAIL SENT', 'e-1/SMS FAILED ×2', 'e-1/PUSH SUPPRESSED'], hl: [1] } }, note: 'record Message(String id, String user, Channel channel, Priority priority, String text) {}', m: ['what has a state?', 'the message', 'one class for all'] },
    { tag: 'SOLUTION', n: 'Senders', h: 'One interface per channel, one adapter per provider',
      p: ['`interface Sender { Channel channel(); void send(Message m) throws SendException; }` is the strategy pattern. Every provider gets an **adapter** that translates our message into its API and, just as important, its errors into ours: `TemporaryFailure` for a timeout or a 503, `PermanentFailure` for an address that does not exist. The rest of the service only knows these two kinds.',
        'The senders are collected in an `EnumMap<Channel, Sender>`. A new channel is a new class and one entry, no `switch` has to be edited. In Spring you would inject `List<Sender>` and build the map in the constructor. A second SMS provider as a fallback is a **decorator**: a sender that contains two others and asks the second if the first one fails temporarily.'],
      c: ['tip', 'The adapter translates errors as well as data. Retry logic needs only two kinds of failure.'], on: ['send'], f: [['queue', 'send', 'good', 'send(message)']], note: 'Sender sms = new Fallback(new ProviderA(), new ProviderB());', m: ['which provider?', 'EnumMap', 'switch in five places'] },
    { tag: 'CONCEPT', n: 'Templates', h: 'Text belongs to the pair (type, channel)',
      p: ['An SMS has 160 characters in the basic alphabet, an email has a subject and a body, a push message has a title and a link. So the key of a template is the **pair** of event type and channel, plus the language. The data comes from the event as a `Map<String, String>`, and the template contains placeholders such as `{order}`.',
        'Decide what happens with a missing value. Printing “Hello {name}” to a customer is embarrassing, so rendering must fail loudly, before anything is queued. A test that renders every template with sample data finds this at build time. Render **when the message is created**, not when it is sent: a retry two hours later must send the same text, even if somebody has edited the template in between.'],
      c: ['warn', 'A missing placeholder value is an error at render time, never text for the customer.'], on: ['tpl'], bad: [], f: [['router', 'tpl', 'good', 'render']], o: { mem: { l: 'ORDER_SHIPPED', c: ['EMAIL: subject + body', 'SMS: “{order} is on its way”', 'PUSH: title + link'], hl: [1] } }, note: 'templates.render("ORDER_SHIPPED", SMS, Map.of("order", "A-17"))', m: ['which text?', 'type + channel', '“Hello {name}”'] },
    { tag: 'CONCEPT', n: 'Preferences', h: 'Preferences: per category, not per event',
      p: ['Nobody wants to tick forty boxes. Event types are grouped into a few **categories**: security, orders, marketing. The user chooses channels per category. The router asks: which channels does the category allow, which of these did the user keep, and does an address exist and is it verified? What remains is the list of messages.',
        'Some messages must not be switched off: a one-time password, a warning about a changed password. This is a property of the category (`mandatory`), not an `if` in the router. For marketing the rule is the other way round in many countries: without consent nothing is sent. So the default for a missing entry differs per category, and it is better to store it there explicitly.'],
      table: [['Category', 'Default', 'Can be switched off?'], ['SECURITY', 'SMS and email', 'no'], ['ORDERS', 'email and push', 'yes'], ['MARKETING', 'nothing (needs consent)', 'yes']],
      c: ['key', 'Default and “mandatory” are data of the category, not special cases in the code.'], on: ['router'], note: 'channels = category.mandatory() ? category.defaults() : prefs.getOrDefault(category, category.defaults())', m: ['may I send?', 'category + user', 'marketing without consent'] },
    { tag: 'PROBLEM', n: 'Quiet hours', h: 'Quiet hours: midnight in the middle',
      p: ['Between 22:00 and 07:00 the phone stays silent. The obvious check `!t.isBefore(from) && t.isBefore(to)` is **never** true for this interval, since no time is after 22:00 and before 07:00 on the same clock. If `from` is later than `to`, the interval passes midnight, and the condition becomes “after from **or** before to”. This is a favourite bug, because tests with 13:00 to 14:00 pass.',
        'The time is that of the **user**, so the zone belongs to the profile and not to the server. A quiet message is not dropped but postponed: its due time becomes the next 07:00 in the zone of the user. Urgent messages ignore quiet hours; an OTP that comes at breakfast is worthless. For the same reason an OTP has an expiry time and is thrown away when it is too late.'],
      c: ['warn', 'If from > to, the interval passes midnight: t ≥ from OR t < to.'], on: ['queue'], bad: ['queue'], o: { mem: { l: 'QUIET 22:00–07:00', c: ['21:59 send', '23:30 → 07:00', '06:59 → 07:00', '07:00 send'], hl: [1, 2] } }, note: 'boolean quiet = from.isBefore(to) ? !t.isBefore(from) && t.isBefore(to) : !t.isBefore(from) || t.isBefore(to);', m: ['send now?', 'due time', 'AND over midnight'] },
    { tag: 'SOLUTION', n: 'Queue', h: 'Queue: priority first, then due time, then order',
      p: ['`publish` must return quickly, so it only stores messages; workers send them. An OTP must not wait behind 200 000 newsletters. One `PriorityQueue` ordered by priority works on one machine, but messages that are **not due yet** must not block it. Clean solution: a delayed heap by due time, and a ready queue by priority. Whatever has become due moves from the first to the second.',
        'With real brokers you use **separate queues** per priority with their own workers, because a broker such as Kafka does not sort. This has another advantage: a slow email provider does not use up the threads that send OTPs. The name for this is *bulkhead*. Within the same priority add a running number as the last criterion, since a `PriorityQueue` gives no promise about the order of equal elements.'],
      c: ['key', 'Two structures: waiting by due time, ready by priority.'], on: ['queue'], f: [['router', 'queue', 'good', 'enqueue']], o: { mem: { l: 'READY', c: ['URGENT otp #9', 'NORMAL shipped #3', 'LOW sale #1', 'LOW sale #2'], hl: [0] } }, note: 'Comparator.comparing(Message::priority).thenComparingLong(Message::seq)', m: ['what is next?', 'heap O(log n)', 'OTP behind newsletter'] },
    { tag: 'SOLUTION', n: 'Retries', h: 'Retry: only temporary errors, with growing pauses',
      p: ['A timeout may be gone in a minute; an unknown address will still be unknown tomorrow. Therefore the sender’s two exceptions lead to two paths. Temporary: put the message back with a later due time, for example 1, 2, 4, 8 minutes, up to a maximum number of attempts. Permanent: `FAILED` at once. After the last attempt the message goes to a **dead-letter list**, where a person or an alarm looks at it.',
        'Add **jitter**, a random part of the pause. Without it, 10 000 messages that failed together come back together and knock the provider down again. Do not wait inside the worker with `Thread.sleep`: the thread would be blocked for minutes. The due time in the queue is the waiting. And if one provider fails constantly, a circuit breaker stops the attempts for a while.'],
      c: ['tip', 'Waiting happens in the queue, not in the thread.'], on: ['send', 'queue'], f: [['send', 'queue', 'bad', 'again in 2 min']], o: { mem: { l: 'ATTEMPTS', c: ['#1 timeout → +1 min', '#2 timeout → +2 min', '#3 timeout → +4 min', '#4 → dead letter'], hl: [3] } }, note: 'due = now + min(cap, base * 2^(attempt - 1)) + jitter', m: ['try again?', 'kind of failure', 'sleep in the worker'] },
    { tag: 'THEORY', n: 'Twice', h: 'Exactly once does not exist, but idempotent does',
      p: ['The event comes from a queue that delivers **at least once**. So `e-1` may arrive twice, perhaps on two machines at the same moment. The message id is therefore not random but computed: `eventId + "/" + user + "/" + channel`. Inserting it is atomic (`putIfAbsent`, or a unique index in the database). Whoever inserts first creates the message; the other one does nothing.',
        'One gap remains. The worker calls the provider, the SMS is sent, and the process dies before it writes `SENT`. After the restart it does not know. Then you choose: send again (possibly twice) or not (possibly never). For an OTP twice is better. Many providers accept an **idempotency key**; hand them the message id, and they ignore the repetition. Say this in the interview, it is what separates candidates.'],
      c: ['key', 'Compute the id from the event. Then the second delivery meets the first.'], on: ['event', 'log'], f: [['event', 'log', 'good', 'putIfAbsent']], o: { mem: { l: 'IDS', c: ['e-1/ana/EMAIL', 'e-1/ana/SMS', 'e-1/ana/EMAIL (again) → ignored'], hl: [2] } }, note: 'if (log.putIfAbsent(id, message) != null) return;   // seen before', m: ['seen before?', 'computed id', 'random UUID'] },
    { tag: 'CONCEPT', n: 'Limits', h: 'Not more than three a day',
      p: ['A bug in another team sends the same reminder in a loop. Or five teams each send “only one” message a day. The service is the only place that sees everything, so the limit belongs here: at most n messages per user, category and time window. The structure is a deque of time stamps per key: remove those older than the window, count the rest, add the new one.',
        'What happens to the surplus? Drop it with the status `SUPPRESSED`, or collect it into a **digest**: “7 people liked your photo”. The digest is a small class with a map per user and a timer. Urgent messages do not count towards the marketing limit, but they need their own: an attacker who has 1 000 OTPs sent costs you real money for SMS.'],
      c: ['warn', 'Limit OTPs too: per number and per hour. Every SMS costs money.'], on: ['router'], dim: ['send'], o: { mem: { l: 'ana / MARKETING, 24 h', c: ['09:00', '12:00', '18:00', '19:30 → suppressed'], hl: [3] } }, note: 'while (!times.isEmpty() && times.peekFirst() <= now - window) times.pollFirst();', m: ['too many?', 'sliding window', 'no limit on OTP'] },
    { tag: 'THEORY', n: 'The order', h: 'The order of the checks is part of the design',
      p: ['Duplicate, preference, limit, quiet hours: in this order. If the limit came before the duplicate check, a repeated event would use up a place. If quiet hours came before the preference, you would store a message overnight that nobody wants. Each rule is a small object that answers `ALLOW`, `SUPPRESS(reason)` or `DELAY(until)`, and the first answer other than `ALLOW` counts. This is a **chain of responsibility**.',
        'The advantage is visible in the test: every rule is tested alone, without queue and without provider, with a user and a time. A new rule (“nothing for blocked accounts”) is one class and one entry in a list. The result type is a sealed interface with records; the `switch` in the router is then complete without a `default`, and the compiler reports it when somebody adds a fourth answer.'],
      table: [['#', 'Rule', 'Answer'], ['1', 'known id', 'ignore'], ['2', 'preference, address', 'suppress'], ['3', 'limit', 'suppress or digest'], ['4', 'quiet hours', 'delay'], ['5', '—', 'enqueue']],
      c: ['key', 'Rules are objects in a list. Their order is a decision, so write it down in one place.'], on: ['router', 'queue'], note: 'sealed interface Decision permits Allow, Suppress, Delay {}', m: ['which rule first?', 'one list', 'nested ifs'] },
    { tag: 'INTERVIEW', n: 'Tests, questions', h: 'Tests and follow-up questions',
      p: ['Everything is testable with a fake sender that records messages and fails on command, and with a clock that is a variable. The important tests: the same event twice gives one message; an address error is not retried; three timeouts then success gives exactly one `SENT`; 23:30 becomes 07:00; an OTP overtakes a newsletter; a missing placeholder stops the event before anything is queued.',
        'When the talk turns to scale: the queue becomes a broker with one topic per priority, the log a table partitioned by day, the limiter a counter in Redis. The classes stay, since they only knew interfaces.'],
      table: [['Question', 'Answer'], ['New channel WhatsApp?', 'one `Sender`, templates, one entry in the preferences'], ['Provider is down?', 'fallback decorator; circuit breaker'], ['Send at 9 o’clock on Monday?', 'due time in the event'], ['Cancel a planned message?', 'state `CANCELLED`, checked by CAS before sending'], ['Did it arrive?', 'webhook of the provider updates the log: `DELIVERED`, `BOUNCED`'], ['Message to 5 million users?', 'one job splits the list into pieces, low priority'], ['Order of messages for one user?', 'partition by user id; retries break the order']],
      c: ['tip', 'A sender that fails on command is the most valuable class in the tests.'], on: ['router', 'queue', 'send', 'log'], note: 'new FlakySender(2)   // fails twice, then works', m: ['—', 'fake sender, fake clock', 'sleep in tests'] },
    { tag: 'RECAP', n: 'Rules', h: 'Notification service on one page',
      p: ['Small interfaces for the parts that change (channels, rules, texts), and one strict path for the parts that must not fail (id, state, retry). The patterns have names, and naming them saves time: strategy and adapter for the senders, decorator for the fallback, chain of responsibility for the rules.',
        'The next case study, Splitwise, has hardly any infrastructure and instead much arithmetic. But the first question is the same: which things have an identity and a state, and which are only calculated?'],
      table: [['Decision', 'Reason'], ['event ≠ message ≠ attempt', 'status per channel'], ['id computed from the event', 'second delivery is ignored'], ['text rendered on creation', 'the retry sends the same'], ['two kinds of failure', 'retry only what can work'], ['waiting in the queue', 'no blocked threads'], ['rules in a fixed order', 'testable one by one'], ['SUPPRESSED is stored', 'support can explain'], ['queues per priority', 'OTP before newsletter']],
      c: ['key', 'Computed id, two kinds of failure, waiting in the queue.'], on: ['event', 'router', 'tpl', 'queue', 'send', 'log'], note: 'event → rules → render → queue → send → log', m: ['3 cores', '—', '—'] },
  ],
  code: { title: 'JAVA', name: 'NotificationDemo.java', noviz: true, note: 'The whole path: rules, templates, priority queue with due times, retries, dead letters and duplicate events. The clock is a number of minutes since midnight.', src: `import java.util.*;

enum Channel { EMAIL, SMS, PUSH }
enum Priority { URGENT, NORMAL, LOW }
enum Status { QUEUED, SENT, FAILED, SUPPRESSED }
enum Category {
    SECURITY(true, Priority.URGENT, Set.of(Channel.SMS)),
    ORDERS(false, Priority.NORMAL, Set.of(Channel.EMAIL, Channel.PUSH)),
    MARKETING(false, Priority.LOW, Set.of());                      // needs consent
    final boolean mandatory; final Priority priority; final Set<Channel> defaults;
    Category(boolean mandatory, Priority priority, Set<Channel> defaults) { this.mandatory = mandatory; this.priority = priority; this.defaults = defaults; }
}
record Event(String id, String type, Category category, String user, Map<String, String> data) {}

class TemporaryFailure extends Exception { TemporaryFailure(String m) { super(m); } }
class PermanentFailure extends Exception { PermanentFailure(String m) { super(m); } }
interface Sender { void send(Message m) throws TemporaryFailure, PermanentFailure; }

class Message {
    final String id, user, text; final Channel channel; final Priority priority; final long seq;
    Status status = Status.QUEUED; int attempts; long due; String reason = "";
    Message(String id, String user, Channel channel, Priority priority, String text, long seq, long due) {
        this.id = id; this.user = user; this.channel = channel; this.priority = priority; this.text = text; this.seq = seq; this.due = due;
    }
    @Override public String toString() { return id + " " + status + (attempts > 0 ? " after " + attempts : "") + (reason.isEmpty() ? "" : " (" + reason + ")"); }
}

class Templates {
    private final Map<String, String> texts = new HashMap<>();
    Templates add(String type, Channel c, String text) { texts.put(type + "/" + c, text); return this; }
    String render(String type, Channel c, Map<String, String> data) {
        String text = texts.get(type + "/" + c);
        if (text == null) throw new IllegalStateException("no template " + type + "/" + c);
        for (var e : data.entrySet()) text = text.replace("{" + e.getKey() + "}", e.getValue());
        if (text.contains("{")) throw new IllegalStateException("missing value in: " + text);
        return text;
    }
}

class NotificationService {
    static final int MAX_ATTEMPTS = 4;
    private static final int QUIET_FROM = 22 * 60, QUIET_TO = 7 * 60, DAY = 24 * 60;
    private final Map<Channel, Sender> senders; private final Templates templates;
    private final Map<String, Map<Category, Set<Channel>>> prefs = new HashMap<>();
    private final Map<String, Message> log = new LinkedHashMap<>();
    private final PriorityQueue<Message> waiting = new PriorityQueue<>(Comparator.<Message>comparingLong(m -> m.due).thenComparingLong(m -> m.seq));
    private final PriorityQueue<Message> ready = new PriorityQueue<>(Comparator.<Message, Priority>comparing(m -> m.priority).thenComparingLong(m -> m.seq));
    private long seq;

    NotificationService(Map<Channel, Sender> senders, Templates templates) { this.senders = new EnumMap<>(senders); this.templates = templates; }
    void prefer(String user, Category c, Channel... channels) { prefs.computeIfAbsent(user, k -> new EnumMap<>(Category.class)).put(c, Set.of(channels)); }

    void publish(Event e, long now) {
        Set<Channel> wanted = e.category().mandatory ? e.category().defaults
            : prefs.getOrDefault(e.user(), Map.of()).getOrDefault(e.category(), e.category().defaults);
        Map<Channel, String> texts = new EnumMap<>(Channel.class);          // render everything first: all or nothing
        for (Channel c : wanted) texts.put(c, templates.render(e.type(), c, e.data()));
        if (texts.isEmpty()) {
            Message none = new Message(e.id() + "/" + e.user(), e.user(), null, e.category().priority, "", seq++, now);
            none.status = Status.SUPPRESSED; none.reason = "no channel for " + e.category();
            log.putIfAbsent(none.id, none);
        }
        texts.forEach((c, text) -> {
            long due = e.category().priority == Priority.URGENT ? now : afterQuiet(now);
            Message m = new Message(e.id() + "/" + e.user() + "/" + c, e.user(), c, e.category().priority, text, seq++, due);
            if (log.putIfAbsent(m.id, m) == null) waiting.add(m);           // the same event again: nothing happens
        });
    }
    static long afterQuiet(long now) {
        long t = now % DAY;
        if (t >= QUIET_FROM) return now - t + DAY + QUIET_TO;               // passes midnight: OR, not AND
        return t < QUIET_TO ? now - t + QUIET_TO : now;
    }
    /** What a worker does, for everything that is due. */
    void work(long now) {
        while (!waiting.isEmpty() && waiting.peek().due <= now) ready.add(waiting.poll());
        for (Message m; (m = ready.poll()) != null; ) {
            m.attempts++;
            try {
                senders.get(m.channel).send(m);
                m.status = Status.SENT; m.reason = "";
            } catch (PermanentFailure x) {
                m.status = Status.FAILED; m.reason = x.getMessage();
            } catch (TemporaryFailure x) {
                m.reason = x.getMessage();
                if (m.attempts == MAX_ATTEMPTS) m.status = Status.FAILED;   // dead letter
                else { m.due = now + (1L << (m.attempts - 1)); waiting.add(m); }
            }
        }
    }
    Collection<Message> log() { return log.values(); }
}

public class NotificationDemo {
    public static void main(String[] args) {
        long[] now = {12 * 60};
        int[] smsDown = {2};
        Map<Channel, Sender> senders = Map.of(
            Channel.EMAIL, m -> { if (m.user.equals("bob")) throw new PermanentFailure("unknown address"); print(now[0], m); },
            Channel.PUSH, m -> { throw new TemporaryFailure("push gateway down"); },
            Channel.SMS, m -> { if (smsDown[0]-- > 0) throw new TemporaryFailure("timeout"); print(now[0], m); });
        Templates t = new Templates().add("SHIPPED", Channel.EMAIL, "Order {order} is on its way").add("SHIPPED", Channel.PUSH, "{order} shipped")
            .add("OTP", Channel.SMS, "Your code: {code}").add("SALE", Channel.EMAIL, "Everything {percent} off");
        NotificationService s = new NotificationService(senders, t);
        s.prefer("ana", Category.MARKETING, Channel.EMAIL);
        s.prefer("bob", Category.ORDERS, Channel.EMAIL);

        s.publish(new Event("e1", "SALE", Category.MARKETING, "ana", Map.of("percent", "20 %")), now[0]);
        s.publish(new Event("e2", "SHIPPED", Category.ORDERS, "ana", Map.of("order", "A-17")), now[0]);
        s.publish(new Event("e3", "OTP", Category.SECURITY, "ana", Map.of("code", "4711")), now[0]);
        s.publish(new Event("e2", "SHIPPED", Category.ORDERS, "ana", Map.of("order", "A-17")), now[0]);   // delivered twice
        s.publish(new Event("e4", "SHIPPED", Category.ORDERS, "bob", Map.of("order", "B-2")), now[0]);
        s.publish(new Event("e5", "SALE", Category.MARKETING, "bob", Map.of("percent", "20 %")), now[0]);
        try { s.publish(new Event("e6", "SHIPPED", Category.ORDERS, "ana", Map.of()), now[0]); }
        catch (IllegalStateException x) { System.out.println("refused: " + (x.getMessage().startsWith("missing value"))); }
        for (int i = 0; i < 10; i++, now[0]++) s.work(now[0]);

        now[0] = 23 * 60 + 30;
        s.publish(new Event("e7", "SALE", Category.MARKETING, "ana", Map.of("percent", "50 %")), now[0]);
        s.publish(new Event("e8", "OTP", Category.SECURITY, "ana", Map.of("code", "9000")), now[0]);
        for (; now[0] <= 32 * 60; now[0]++) s.work(now[0]);
        System.out.println("--- log");
        s.log().forEach(System.out::println);
    }
    static void print(long now, Message m) { System.out.printf("%02d:%02d %s to %s: %s%n", now / 60 % 24, now % 60, m.channel, m.user, m.text); }
}
`, out: `refused: true
12:00 EMAIL to ana: Order A-17 is on its way
12:00 EMAIL to ana: Everything 20 % off
12:03 SMS to ana: Your code: 4711
23:30 SMS to ana: Your code: 9000
07:00 EMAIL to ana: Everything 50 % off
--- log
e1/ana/EMAIL SENT after 1
e2/ana/EMAIL SENT after 1
e2/ana/PUSH FAILED after 4 (push gateway down)
e3/ana/SMS SENT after 3
e4/bob/EMAIL FAILED after 1 (unknown address)
e5/bob SUPPRESSED (no channel for MARKETING)
e7/ana/EMAIL SENT after 1
e8/ana/SMS SENT after 1` },
  codes: [
    { title: 'JAVA', name: 'Rules.java', noviz: true, note: 'The rules as a chain: each answers Allow, Suppress or Delay, and the first answer other than Allow counts. The order decides who uses up the limit.', src: `import java.util.*;

sealed interface Decision {
    record Allow() implements Decision {}
    record Suppress(String why) implements Decision {}
    record Delay(int until) implements Decision {}
}
record Request(String id, String user, String category, int hour) {}
interface Rule { Decision check(Request r); }

class NoDuplicates implements Rule {
    private final Set<String> seen = new HashSet<>();
    public Decision check(Request r) { return seen.add(r.id()) ? new Decision.Allow() : new Decision.Suppress("duplicate"); }
}
class Consent implements Rule {
    private final Set<String> yes;
    Consent(Set<String> yes) { this.yes = yes; }
    public Decision check(Request r) {
        return !r.category().equals("MARKETING") || yes.contains(r.user()) ? new Decision.Allow() : new Decision.Suppress("no consent");
    }
}
class Limit implements Rule {
    private final int max, window;
    private final Map<String, Deque<Integer>> sent = new HashMap<>();
    Limit(int max, int window) { this.max = max; this.window = window; }
    public Decision check(Request r) {
        Deque<Integer> times = sent.computeIfAbsent(r.user() + "/" + r.category(), k -> new ArrayDeque<>());
        while (!times.isEmpty() && times.peekFirst() <= r.hour() - window) times.pollFirst();
        if (times.size() == max) return new Decision.Suppress("limit " + max);
        times.addLast(r.hour());
        return new Decision.Allow();
    }
}
class Quiet implements Rule {
    public Decision check(Request r) {
        int h = r.hour() % 24, day = r.hour() - h;
        if (h >= 22) return new Decision.Delay(day + 24 + 7);
        return h < 7 ? new Decision.Delay(day + 7) : new Decision.Allow();
    }
}

public class Rules {
    static Decision decide(List<Rule> rules, Request r) {
        for (Rule rule : rules) {
            Decision d = rule.check(r);
            if (!(d instanceof Decision.Allow)) return d;
        }
        return new Decision.Allow();
    }
    static String run(List<Rule> rules) {
        StringBuilder sb = new StringBuilder();
        for (Request r : List.of(new Request("e1", "ana", "MARKETING", 9), new Request("e1", "ana", "MARKETING", 9),
                new Request("e2", "ana", "MARKETING", 10), new Request("e3", "ana", "MARKETING", 11),
                new Request("e4", "bob", "MARKETING", 11), new Request("e5", "ana", "ORDERS", 23), new Request("e6", "ana", "MARKETING", 33)))
            sb.append("  ").append(r.id()).append(' ').append(switch (decide(rules, r)) {
                case Decision.Allow a -> "send";
                case Decision.Suppress s -> "drop: " + s.why();
                case Decision.Delay d -> "wait until hour " + d.until();
            }).append('\\n');
        return sb.toString();
    }
    public static void main(String[] args) {
        System.out.println("duplicate check first:\\n" + run(List.of(new NoDuplicates(), new Consent(Set.of("ana")), new Limit(2, 24), new Quiet())));
        System.out.print("limit first (e1 counts twice):\\n" + run(List.of(new Limit(2, 24), new NoDuplicates(), new Consent(Set.of("ana")), new Quiet())));
    }
}
`, out: `duplicate check first:
  e1 send
  e1 drop: duplicate
  e2 send
  e3 drop: limit 2
  e4 drop: no consent
  e5 wait until hour 31
  e6 send

limit first (e1 counts twice):
  e1 send
  e1 drop: duplicate
  e2 drop: limit 2
  e3 drop: limit 2
  e4 drop: no consent
  e5 wait until hour 31
  e6 send` },
    { title: 'JAVA', name: 'Fallback.java', note: 'Decorators around a sender: a second provider, and an idempotency key so that a repetition after a lost answer does not send twice.', src: `import java.util.*;

public class Fallback {
    static class Temporary extends RuntimeException { Temporary(String m) { super(m); } }
    static class Permanent extends RuntimeException { Permanent(String m) { super(m); } }
    interface Sender { String send(String id, String text); }

    /** Asks the second one only after a temporary failure of the first. */
    static Sender withFallback(Sender first, Sender second) {
        return (id, text) -> {
            try { return first.send(id, text); }
            catch (Temporary t) { return second.send(id, text) + " (fallback after " + t.getMessage() + ")"; }
        };
    }
    /** A provider that knows idempotency keys, and whose answer may get lost. */
    static class Provider implements Sender {
        private final Map<String, String> done = new HashMap<>();
        int delivered, loseAnswers;
        public String send(String id, String text) {
            String old = done.get(id);
            if (old != null) return old + " (known)";
            delivered++;
            done.put(id, "receipt-" + delivered);
            if (loseAnswers-- > 0) throw new Temporary("answer lost");
            return done.get(id);
        }
    }
    public static void main(String[] args) {
        Sender broken = (id, text) -> { throw new Temporary("503"); };
        Sender strict = (id, text) -> { throw new Permanent("bad number"); };
        Provider good = new Provider();
        System.out.println(withFallback(broken, good).send("m1", "hello"));
        try { withFallback(strict, good).send("m2", "hello"); }
        catch (Permanent p) { System.out.println("no fallback for: " + p.getMessage()); }

        good.loseAnswers = 1;
        for (int attempt = 1; attempt <= 2; attempt++) {
            try { System.out.println("attempt " + attempt + ": " + good.send("m3", "code 4711")); }
            catch (Temporary t) { System.out.println("attempt " + attempt + ": " + t.getMessage()); }
        }
        System.out.println("really delivered: " + good.delivered);
    }
}
`, out: `receipt-1 (fallback after 503)
no fallback for: bad number
attempt 1: answer lost
attempt 2: receipt-2 (known)
really delivered: 2` },
  ],
  quiz: [
    ['The same event arrives twice. What prevents two emails?', ['A lock on the sender', 'A message id computed from event, user and channel, inserted atomically', 'A random UUID per message', 'A pause between two events'], 1, 'The second insert meets the first one and does nothing.'],
    ['The provider answers “address unknown”. What do you do?', ['Retry with backoff', 'Fail at once and record it', 'Ask the fallback provider for ever', 'Put it at the front of the queue'], 1, 'Permanent errors do not get better by repeating.'],
    ['Quiet hours 22:00–07:00: which condition is right?', ['t ≥ 22 and t < 7', 't > 7 and t < 22', 't ≥ 22 or t < 7', 't ≤ 22 or t ≥ 7'], 2, 'The interval passes midnight, therefore OR.'],
  ],
  cheat: ['Event → 0..n messages (user + channel) → 1..n attempts.', 'Id = `event/user/channel`; `putIfAbsent` or a unique index.', 'Rules in order: duplicate, preference, limit, quiet hours.', 'Quiet hours over midnight: `t >= from || t < to`; delay, do not drop.', '`TemporaryFailure` → later due time with backoff + jitter; `PermanentFailure` → FAILED.', 'Two heaps: waiting by due time, ready by priority.', 'Render on creation; a missing value is an error.', 'Provider: adapter; second provider: decorator; hand over an idempotency key.'],
}),
'lld-splitwise': lesson({
  min: 29,
  learn: ['Model an expense as “who paid” and “who owes”, both adding up to the same total', 'Split equally, exactly, by percent and by shares without losing a cent', 'Derive balances from the ledger instead of storing them twice', 'Simplify debts with at most n − 1 payments', 'Say what the true minimum costs, and when greedy misses it', 'Handle edits, deletions, settlements and currencies'],
  met: ['Question', 'Answer in', 'Risk'],
  boxes: [['user', 'Member', 'user', 'Ana, Bob, Cem'], ['exp', 'Expense', 'doc', 'paid by, split into'], ['split', 'SplitRule', 'scale', 'equal, exact, %, shares'], ['ledger', 'Ledger', 'db', 'append only'], ['net', 'Net balance', 'dollar', 'sum is always 0'], ['settle', 'Settlement', 'route', 'who pays whom?']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'NET BALANCES', c: ['Ana +60', 'Bob −20', 'Cem −40'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Design Splitwise”: a case study about sums',
      p: ['Four friends travel together. Ana pays the hotel, Bob the dinner, and in the end nobody wants to calculate. The app records who paid how much and for whom, shows each person a balance, and proposes a few payments after which everybody is even. There is no hardware, no concurrency drama and no state machine; the core is arithmetic that must be right **to the cent**.',
        'The interviewer looks at three things. Is the split extensible (equal, exact, percent) without a growing `if`? Do the parts add up to the total, even for 100 divided by 3? And can you explain how debts are simplified, with the complexity and the limits of your algorithm? Many candidates write the third part from memory and stumble over the second.'],
      c: ['key', 'The parts of a split must add up to the total exactly. Everything else builds on this.'], on: ['exp', 'split'], note: '100.00 / 3 = 33.33 + 33.33 + 33.33 = 99.99 ✗', m: ['who owes whom?', '—', 'the lost cent'], hub: [['sys', 'lld-splitwise']] },
    { tag: 'CONCEPT', n: 'Scope', h: 'What belongs to the first version',
      p: ['Ask: only groups, or also expenses between two friends? Can several people pay one bill? Which kinds of split? One currency? May an expense be edited later, and by whom? Should the app move money, or only record that somebody paid? Our scope: groups, one or several payers, four kinds of split, one currency per expense, editing with history, and recorded payments but no real ones.',
        'Two of these answers shape the model. “Several payers” means that `paidBy` is a **map** and not a single user; adding this later changes every signature. “Editing” means that a balance stored as a number must be corrected backwards, which is exactly where the bugs live. Both are cheap if you decide at the start, and expensive afterwards.'],
      table: [['Part', 'Interface'], ['expense', '`add(Expense)`, `delete(id)`, `replace(id, Expense)`'], ['split', '`SplitRule.split(total, members)`'], ['balance', '`net(group)`: member → amount'], ['settle', '`simplify(net)`: list of payments']],
      c: ['tip', 'Make paidBy a map at once. A single payer is a map with one entry.'], on: ['exp', 'user'], note: 'record Expense(String id, Map<String, Long> paid, Map<String, Long> owed) {}', m: ['what is in?', 'four methods', 'one payer hard-coded'] },
    { tag: 'CONCEPT', n: 'Money', h: 'Whole cents in a long',
      p: ['`0.1 + 0.2` is `0.30000000000000004` in `double`. In an app that only adds and compares amounts, such errors grow until a balance shows `-0.00` and nobody is ever “even”. Therefore amounts are `long` in the smallest unit: 100.00 is 10 000 cents. Comparing with zero is then exact, and a `long` is large enough for any group trip.',
        '`BigDecimal` is the alternative; it is needed for exchange rates and interest, but it brings its own trap: `equals` distinguishes 1.0 and 1.00. For splitting, cents are better, since the question “who gets the remaining cent?” has to be answered explicitly in any case. Wrap amount and currency in a record `Money` as soon as there is more than one currency, so that nobody adds euros to rupees.'],
      c: ['warn', 'With double no balance ever becomes exactly 0.'], on: ['net'], bad: ['net'], o: { mem: { l: 'BALANCE OF ANA', c: ['double: -1.1102230246251565E-16', 'long: 0'], hl: [0] } }, note: 'long cents = 10_000;   // 100.00', m: ['which type?', 'long', 'double'] },
    { tag: 'SOLUTION', n: 'Equal split', h: 'Three people, 100.00: who takes the last cent?',
      p: ['`10000 / 3` is 3333, and the remainder `10000 % 3` is 1. So the first `remainder` people pay one cent more: 3334, 3333, 3333. The sum is right for every total and every number of people, since `q * n + r` is the total by definition of division. No rounding is involved at all.',
        'Who is “first”? If it is always the order of the list, Ana pays the extra cent every time. Nobody gets poor from that, but users notice it and write to support. Some apps rotate by the id of the expense, or give the cent to the payer. What matters is that the rule is **deterministic**: if the expense is calculated again tomorrow, the result must be the same, otherwise balances change by themselves.'],
      c: ['key', 'share = total / n; the first total % n members pay one cent more.'], on: ['split'], f: [['exp', 'split', 'good', '10 000, 3 people']], o: { mem: { l: 'SPLIT', c: ['3334', '3333', '3333', 'sum 10 000 ✓'], hl: [0, 3] } }, note: 'long part = total / n + (i < total % n ? 1 : 0);', m: ['sum right?', 'remainder', '99.99'] },
    { tag: 'SOLUTION', n: 'Percent, shares', h: 'Percent and shares: largest remainder',
      p: ['With 33.3 %, 33.3 % and 33.4 % of 100.00 it works out; with 12.5 % of 9.99 it does not. If each part is rounded separately, the sum may be off by a few cents. The method of the **largest remainder**: round everything down, count the missing cents, and give them to those whose cut-off fraction was largest. The error per person is less than one cent, and the sum is exact.',
        'Shares (“2 adults, 1 child” as 2 : 2 : 1) and percent are the same calculation with different weights: `total * weight / sumOfWeights`. An equal split is the case where all weights are 1. So one function covers three rules, and only “exact amounts” differs, because there is nothing to calculate, only to check: the amounts must add up to the total. Percentages must add up to 100, and this is validated before anything is stored.'],
      table: [['Rule', 'Input', 'Check'], ['equal', 'members', 'at least one'], ['exact', 'amount per member', 'sum = total'], ['percent', 'percent per member', 'sum = 100'], ['shares', 'weight per member', 'sum > 0']],
      c: ['tip', 'Equal, percent and shares are one function with weights.'], on: ['split'], o: { mem: { l: '9.99 AS 1 : 1 : 2', c: ['249.75 → 249', '249.75 → 249', '499.5 → 499', 'missing 2 → largest fractions'], hl: [0, 1] } }, note: 'floor(total * w / sum), then +1 for the largest remainders', m: ['who gets the cents?', 'largest remainder', 'rounding each part'] },
    { tag: 'CONCEPT', n: 'Extensible', h: 'Split rules as a sealed type or as a strategy',
      p: ['The rule must be stored with the expense, so that the user can edit “12.5 %” later and does not see only the resulting amounts. Two designs fit. A **strategy** interface `SplitRule` with `split(total)` lets others add rules. A **sealed interface** with records `Equal`, `Exact`, `Percent`, `Shares` and one `switch` keeps the calculation in one place, and is easy to serialise.',
        'For this closed set of four I prefer the sealed type, because the compiler reports a forgotten case and the records carry only data. If the interviewer says “customers write their own rules”, change to the interface. Either way the **result** is the same simple thing: a map from member to cents. The rest of the program never asks which rule produced it.'],
      c: ['key', 'Store the rule and the result: the rule for editing, the result for the balance.'], on: ['split', 'exp'], f: [['split', 'exp', 'good', 'member → cents']], note: 'sealed interface Rule permits Equal, Exact, Weighted {}', m: ['new rule?', 'one record', 'if (type == 3)'] },
    { tag: 'CONCEPT', n: 'Ledger', h: 'Balances are calculated, not stored',
      p: ['The net balance of a member is what they paid minus what they owe, over all expenses. If Ana pays 90 for three, her balance is +60, Bob and Cem have −30 each. The sum over the group is **always zero**; check this in every test, since it reveals almost every error immediately. A payment from Bob to Ana is nothing special: an entry where Bob pays and Ana owes.',
        'If you store balances as numbers and change them with each expense, then deleting an expense means applying its opposite, and an edit is a deletion plus an insertion. One forgotten path, and the balance is wrong for ever, without a trace. Better: the list of entries is the truth, the balance is derived. If this becomes too slow for 10 000 entries, keep the sum as a **cache** that can be rebuilt.'],
      c: ['key', 'The ledger is the truth, the balance is a sum. The balances of a group add up to 0.'], on: ['ledger', 'net'], f: [['ledger', 'net', 'good', 'sum up']], o: { mem: { l: 'HOTEL 90, PAID BY ANA', c: ['Ana +90 −30 = +60', 'Bob −30', 'Cem −30', 'Σ = 0'], hl: [3] } }, note: 'paid.forEach((m, c) -> net.merge(m, c, Long::sum)); owed.forEach((m, c) -> net.merge(m, -c, Long::sum));', m: ['what do I owe?', 'one sum', 'balance corrected by hand'] },
    { tag: 'PROBLEM', n: 'Pairwise', h: 'Who owes whom? Two honest answers',
      p: ['Dinner costs 60, Ana pays 40, Bob 20, three people ate. Cem owes 20, but to whom? The net view says: Ana +20, Bob 0, Cem −20, so Cem pays Ana. The pairwise view would distribute Cem’s debt over the payers in proportion. Both are correct, they answer different questions, and with several payers the pairwise version needs a rule that somebody has to invent.',
        'Therefore calculate with **net balances** per group, and derive the payments from them. If the product demands “Bob owes you 12”, keep a map per pair, `debt(a, b) = -debt(b, a)`, stored only once with the smaller name first. Say clearly which of the two you show. Simplified debts may tell Cem to pay somebody with whom he never shared a bill, which surprises people, so real apps make it an option.'],
      c: ['warn', 'Simplifying may let Cem pay somebody he never ate with. Make it an option.'], on: ['net'], bad: ['settle'], o: { mem: { l: 'DINNER 60', c: ['Ana 40 − 20 = +20', 'Bob 20 − 20 = 0', 'Cem 0 − 20 = −20'], hl: [2] } }, note: 'net per group, not n² pairs', m: ['to whom?', 'net balance', 'invented rule'] },
    { tag: 'SOLUTION', n: 'Simplify', h: 'Greedy: the largest debtor pays the largest creditor',
      p: ['Put all members with a positive balance into one heap, those with a negative one into another. Take the two largest, let `min(debt, credit)` flow, and put back whoever is not yet at zero. Each payment brings **at least one** person to zero, and the last one brings two. So there are at most n − 1 payments for n people with a balance other than zero. With two heaps this takes O(n log n).',
        'The proof is short, so give it: every step finishes one person, the sum remains zero, therefore the last step finishes both. Without simplification there can be n(n − 1)/2 debts. For equal amounts add the name as the second criterion, otherwise the proposal may differ from call to call, and a user who refreshes the page sees a different plan.'],
      c: ['key', 'Every payment brings at least one person to 0: at most n − 1 payments.'], on: ['settle', 'net'], f: [['net', 'settle', 'good', 'two heaps']], o: { mem: { l: '+60 / −20, −40', c: ['Cem → Ana 40', 'Bob → Ana 20', 'all 0 ✓'], hl: [2] } }, note: 'long pay = Math.min(debtor.amount, creditor.amount);', m: ['who pays?', '≤ n − 1 payments', 'random order'] },
    { tag: 'THEORY', n: 'True minimum', h: 'Greedy is good, but not always minimal',
      p: ['Balances +4, +3, −2, −2, −3. Greedy lets the 3 flow to the 4, then 2 to the 3, and the last debtor must pay two people: 4 payments. Better: 3 pays 3, and both 2s pay the 4, which makes only 3. If the people can be divided into **groups that each add up to zero**, each group of size k needs only k − 1 payments. The minimum is therefore n minus the largest number of zero-sum groups. Finding that number is NP-hard, as it contains the subset-sum problem.',
        'For a group trip this is no obstacle: with up to about 20 people dynamic programming over bit masks works, O(2ⁿ · n). The code tab compares it with greedy for thousands of random groups. In production almost everyone uses greedy, since one payment more is harmless, and the result is easy to explain. A cheap improvement: first match pairs with exactly opposite amounts.'],
      c: ['key', 'Minimum = n − (number of zero-sum groups). Exact is NP-hard, greedy gives ≤ n − 1.'], on: ['settle'], dim: ['exp', 'split'], o: { mem: { l: 'ZERO-SUM GROUPS', c: ['{+3, −3}', '{+4, −2, −2}', '5 people − 2 groups = 3 payments'], hl: [2] } }, note: 'best[mask] = max over i in mask of best[mask without i] + (sum[mask] == 0 ? 1 : 0)', m: ['fewest payments?', 'bit-mask DP', '“greedy is optimal”'] },
    { tag: 'SOLUTION', n: 'Edit, delete', h: 'Changing an expense: version instead of overwriting',
      p: ['Bob corrects the dinner from 60 to 66. In a shared ledger everybody wants to see **who changed what**. So an edit replaces the active version, but the old one remains in the history. The balance only counts active versions. With derived balances there is nothing else to do: no counter-booking, no special case for a changed member list.',
        'If two people edit at the same time, the second one must not silently overwrite the first. A version number in the expense solves this: `replace(id, expectedVersion, newExpense)` fails if the version has moved on. In a database this is `@Version`. And deletion is a mark, not a `DELETE`; restoring is then trivial. An edit after a settlement is allowed, the balance simply is not zero any more.'],
      c: ['tip', 'replace(id, expectedVersion, …): the second editor gets an error instead of destroying a change.'], on: ['ledger', 'exp'], o: { mem: { l: 'EXPENSE x7', c: ['v1: 60 (Ana)', 'v2: 66 (Bob) ← active', 'deleted? flag'], hl: [1] } }, note: 'if (current.version() != expected) throw new ConcurrentModificationException(id);', m: ['who changed it?', 'versions', 'lost update'] },
    { tag: 'CONCEPT', n: 'Settling up', h: 'A payment is an expense in reverse',
      p: ['“Bob gave Ana 20 in cash” becomes an entry with `paid = {Bob: 20}` and `owed = {Ana: 20}`. The formula for the balance does not change, and there is no second table that has to be added. Mark it with a type so that the statistics “we spent 1 200” do not count payments. Partial payments and overpayments need no special case either: the balance changes its sign, that is all.',
        'Leaving a group is allowed only with balance zero. Several currencies: calculate a net balance **per currency** and do not convert silently. If the group wants one currency, store the exchange rate with the expense at the time of entry. With a daily rate at display time, the balances would change overnight although nobody bought anything.'],
      c: ['key', 'Payment = the payer paid, the receiver owes. One formula for everything.'], on: ['settle', 'ledger'], f: [['settle', 'ledger', 'good', 'Bob → Ana 20']], note: 'Expense payment = new Expense("p1", Map.of("Bob", 2000L), Map.of("Ana", 2000L));', m: ['how to settle?', 'one more entry', 'conversion at display time'] },
    { tag: 'INTERVIEW', n: 'Tests, questions', h: 'Tests and follow-up questions',
      p: ['Three invariants find nearly everything, best with random data: the parts of each split add up to the total; the balances of a group add up to zero; after applying the proposed payments everybody is at zero, with at most n − 1 payments. In addition fixed examples: 100.00 for three, 0.01 for three, percentages that do not reach 100, a member who paid but did not eat.',
        'For scale: a group is the natural partition. All expenses of a group live together, balances over all groups of a user are the sum of small numbers and can be cached. Notifications go through the service of the previous lesson.'],
      table: [['Question', 'Answer'], ['0.01 for three people?', '1, 0, 0: allowed, zero parts are dropped'], ['Payer did not eat?', 'in `paid`, not in `owed`'], ['Monthly rent?', 'template plus scheduler; creates normal expenses'], ['Refund?', 'negative total: split the absolute value, turn the sign'], ['Items on a bill?', 'each item its own split; tax by weights'], ['10 000 expenses?', 'balance as cache or snapshot plus later entries'], ['Two edits at once?', 'version number']],
      c: ['tip', 'Three invariants with random data are worth more than thirty examples.'], on: ['exp', 'split', 'net', 'settle'], note: 'sum(parts) == total   ·   sum(net) == 0   ·   after settling: all 0', m: ['—', 'three invariants', 'friendly examples'] },
    { tag: 'RECAP', n: 'Rules', h: 'Splitwise on one page',
      p: ['A small model with strong invariants: whole cents, parts that add up, balances that are calculated, a settlement that is an ordinary entry. The algorithm at the end is a page of code; the arguments around it (why at most n − 1, why not always minimal) are what the interviewer remembers.',
        'Next comes the customer issue desk: again a list of entries, but now with agents, queues and a state machine.'],
      table: [['Decision', 'Reason'], ['`long` cents', 'comparison with 0 is exact'], ['remainder distributed by rule', 'sum = total, repeatable'], ['one weighted split', 'equal, percent, shares together'], ['`paid` and `owed` as maps', 'several payers for free'], ['ledger is the truth', 'edits need no counter-booking'], ['payment = entry', 'one formula'], ['greedy with two heaps', '≤ n − 1 payments, O(n log n)'], ['version number', 'no lost edit']],
      c: ['key', 'Σ parts = total, Σ net = 0, ≤ n − 1 payments.'], on: ['user', 'exp', 'split', 'ledger', 'net', 'settle'], note: 'expense → split → ledger → net → payments', m: ['3 invariants', '—', '—'] },
  ],
  code: { title: 'JAVA', name: 'Splitwise.java', noviz: true, note: 'Rules as a sealed type, a ledger with versions, derived balances, greedy settlement, and the invariants checked with 2 000 random groups.', src: `import java.util.*;
import java.util.stream.*;

sealed interface Rule {
    record Equal(List<String> members) implements Rule {}
    record Exact(Map<String, Long> cents) implements Rule {}
    record Percent(Map<String, Integer> basisPoints) implements Rule {}      // 12.5 % = 1250
    record Shares(Map<String, Integer> weights) implements Rule {}

    static Map<String, Long> split(long total, Rule rule) {
        return switch (rule) {
            case Equal(List<String> members) -> weighted(total, members.stream().collect(Collectors.toMap(m -> m, m -> 1, Integer::sum, LinkedHashMap::new)));
            case Shares(Map<String, Integer> w) -> weighted(total, w);
            case Percent(Map<String, Integer> p) -> {
                int sum = p.values().stream().mapToInt(i -> i).sum();
                if (sum != 10_000) throw new IllegalArgumentException("percentages add up to " + sum / 100.0);
                yield weighted(total, p);
            }
            case Exact(Map<String, Long> c) -> {
                long sum = c.values().stream().mapToLong(l -> l).sum();
                if (sum != total) throw new IllegalArgumentException("parts add up to " + sum + ", not " + total);
                yield new TreeMap<>(c);
            }
        };
    }
    /** Round down, then give the missing cents to the largest remainders (ties: by name). */
    private static Map<String, Long> weighted(long total, Map<String, Integer> weights) {
        long sum = weights.values().stream().mapToLong(i -> i).sum();
        if (sum <= 0) throw new IllegalArgumentException("nobody to split between");
        Map<String, Long> parts = new TreeMap<>();
        weights.forEach((m, w) -> parts.put(m, total * w / sum));
        long missing = total - parts.values().stream().mapToLong(l -> l).sum();
        weights.keySet().stream()
            .sorted(Comparator.<String>comparingLong(m -> -(total * weights.get(m) % sum)).thenComparing(m -> m))
            .limit(missing).forEach(m -> parts.merge(m, 1L, Long::sum));
        return parts;
    }
}
record Expense(String id, int version, String what, Map<String, Long> paid, Map<String, Long> owed) {}
record Payment(String from, String to, long cents) {
    @Override public String toString() { return from + " -> " + to + " " + cents; }
}

class Group {
    private final Map<String, Expense> active = new LinkedHashMap<>();
    private final List<Expense> history = new ArrayList<>();

    void add(String id, String what, Map<String, Long> paid, Rule rule) { store(new Expense(id, 1, what, paid, Rule.split(total(paid), rule))); }
    void replace(String id, int expected, String what, Map<String, Long> paid, Rule rule) {
        int now = active.get(id).version();
        if (now != expected) throw new ConcurrentModificationException(id + " is already version " + now);
        store(new Expense(id, now + 1, what, paid, Rule.split(total(paid), rule)));
    }
    void pay(String id, Payment p) { store(new Expense(id, 1, "payment", Map.of(p.from(), p.cents()), Map.of(p.to(), p.cents()))); }
    void delete(String id) { active.remove(id); }                            // the history keeps it
    private void store(Expense e) { active.put(e.id(), e); history.add(e); }
    private static long total(Map<String, Long> paid) { return paid.values().stream().mapToLong(l -> l).sum(); }
    int versions() { return history.size(); }

    Map<String, Long> net() {
        Map<String, Long> net = new TreeMap<>();
        for (Expense e : active.values()) {
            e.paid().forEach((m, c) -> net.merge(m, c, Long::sum));
            e.owed().forEach((m, c) -> net.merge(m, -c, Long::sum));
        }
        return net;
    }
    static List<Payment> simplify(Map<String, Long> net) {
        record Side(String name, long cents) {}
        Comparator<Side> largest = Comparator.comparingLong(Side::cents).reversed().thenComparing(Side::name);
        PriorityQueue<Side> plus = new PriorityQueue<>(largest), minus = new PriorityQueue<>(largest);
        net.forEach((m, c) -> { if (c > 0) plus.add(new Side(m, c)); else if (c < 0) minus.add(new Side(m, -c)); });
        List<Payment> plan = new ArrayList<>();
        while (!minus.isEmpty()) {
            Side d = minus.poll(), c = plus.poll();
            long pay = Math.min(d.cents(), c.cents());
            plan.add(new Payment(d.name(), c.name(), pay));
            if (d.cents() > pay) minus.add(new Side(d.name(), d.cents() - pay));
            if (c.cents() > pay) plus.add(new Side(c.name(), c.cents() - pay));
        }
        return plan;
    }
}

public class Splitwise {
    public static void main(String[] args) {
        System.out.println("100.00 for three: " + Rule.split(10_000, new Rule.Equal(List.of("Ana", "Bob", "Cem"))));
        System.out.println("9.99 as 1:1:2:    " + Rule.split(999, new Rule.Shares(Map.of("Ana", 1, "Bob", 1, "Cem", 2))));
        System.out.println("0.01 for three:   " + Rule.split(1, new Rule.Equal(List.of("Ana", "Bob", "Cem"))));
        try { Rule.split(1000, new Rule.Percent(Map.of("Ana", 5000, "Bob", 4900))); }
        catch (IllegalArgumentException e) { System.out.println("refused: " + e.getMessage()); }

        Group g = new Group();
        List<String> all = List.of("Ana", "Bob", "Cem");
        g.add("hotel", "Hotel", Map.of("Ana", 9000L), new Rule.Equal(all));
        g.add("dinner", "Dinner", Map.of("Ana", 4000L, "Bob", 2000L), new Rule.Equal(all));
        System.out.println("net " + g.net() + ", plan " + Group.simplify(g.net()));
        g.replace("dinner", 1, "Dinner + tip", Map.of("Ana", 4000L, "Bob", 2600L), new Rule.Equal(all));
        try { g.replace("dinner", 1, "Dinner", Map.of("Ana", 6000L), new Rule.Equal(all)); }
        catch (ConcurrentModificationException e) { System.out.println("second editor: " + e.getMessage()); }
        System.out.println("net " + g.net() + ", plan " + Group.simplify(g.net()));
        int n = 0;
        for (Payment p : Group.simplify(g.net())) g.pay("pay" + ++n, p);
        System.out.println("after paying: " + g.net() + ", entries in the history: " + g.versions());

        Random r = new Random(7);
        int worst = 0, broken = 0;
        for (int round = 0; round < 2000; round++) {
            Group x = new Group();
            List<String> m = IntStream.range(0, 2 + r.nextInt(9)).mapToObj(i -> "m" + i).toList();
            for (int e = 0; e < 12; e++) {
                Map<String, Integer> w = new HashMap<>();
                for (String s : m) w.put(s, r.nextInt(4));
                w.merge(m.get(0), 1, Integer::sum);
                x.add("e" + e, "", Map.of(m.get(r.nextInt(m.size())), 1L + r.nextInt(100_000)), new Rule.Shares(w));
            }
            if (x.net().values().stream().mapToLong(l -> l).sum() != 0) broken++;
            List<Payment> plan = Group.simplify(x.net());
            if (plan.size() > m.size() - 1) broken++;
            worst = Math.max(worst, plan.size() - (m.size() - 1));
            int k = 0;
            for (Payment p : plan) x.pay("p" + k++, p);
            if (x.net().values().stream().anyMatch(c -> c != 0)) broken++;
        }
        System.out.println("2000 random groups: " + broken + " broken invariants, never more than n - 1 payments: " + (worst <= 0));
    }
}
`, out: `100.00 for three: {Ana=3334, Bob=3333, Cem=3333}
9.99 as 1:1:2:    {Ana=250, Bob=250, Cem=499}
0.01 for three:   {Ana=1, Bob=0, Cem=0}
refused: percentages add up to 99.0
net {Ana=8000, Bob=-3000, Cem=-5000}, plan [Cem -> Ana 5000, Bob -> Ana 3000]
second editor: dinner is already version 2
net {Ana=7800, Bob=-2600, Cem=-5200}, plan [Cem -> Ana 5200, Bob -> Ana 2600]
after paying: {Ana=0, Bob=0, Cem=0}, entries in the history: 5
2000 random groups: 0 broken invariants, never more than n - 1 payments: true` },
  codes: [
    { title: 'JAVA', name: 'Minimum.java', noviz: true, note: 'The true minimum with a bit-mask DP (n minus the number of zero-sum groups), compared with greedy.', src: `import java.util.*;

public class Minimum {
    /** O(2^n * n): the largest number of groups with sum 0, best[mask] built by adding one person at a time. */
    static int minimum(long[] net) {
        long[] a = Arrays.stream(net).filter(x -> x != 0).toArray();
        int n = a.length;
        long[] sum = new long[1 << n];
        int[] best = new int[1 << n];
        for (int mask = 1; mask < 1 << n; mask++) {
            int low = Integer.numberOfTrailingZeros(mask);
            sum[mask] = sum[mask & (mask - 1)] + a[low];
            for (int i = 0; i < n; i++) if ((mask >> i & 1) == 1) best[mask] = Math.max(best[mask], best[mask ^ 1 << i]);
            if (sum[mask] == 0) best[mask]++;
        }
        return n - best[(1 << n) - 1];
    }
    static int greedy(long[] net) {
        long[] a = net.clone();
        for (int count = 0; ; count++) {
            int lo = 0, hi = 0;
            for (int i = 1; i < a.length; i++) { if (a[i] < a[lo]) lo = i; if (a[i] > a[hi]) hi = i; }
            if (a[lo] == 0) return count;
            long pay = Math.min(-a[lo], a[hi]);
            a[lo] += pay;
            a[hi] -= pay;
        }
    }
    public static void main(String[] args) {
        for (long[] net : new long[][] {{60, -20, -40}, {4, 3, -2, -2, -3}, {7, 5, -7, -3, -2}, {6, 5, 5, -4, -4, -8}})
            System.out.println(Arrays.toString(net) + " greedy " + greedy(net) + ", minimum " + minimum(net));

        Random r = new Random(1);
        int[] extra = new int[6];
        for (int round = 0; round < 3000; round++) {
            long[] net = new long[8];
            for (int i = 0; i < 7; i++) { net[i] = r.nextInt(-10, 11); net[7] -= net[i]; }
            extra[greedy(net) - minimum(net)]++;
        }
        System.out.println("8 people, 3000 random groups, payments more than necessary: 0 -> " + extra[0] + ", 1 -> " + extra[1] + ", 2+ -> " + (extra[2] + extra[3] + extra[4] + extra[5]));
    }
}
`, out: `[60, -20, -40] greedy 2, minimum 2
[4, 3, -2, -2, -3] greedy 4, minimum 3
[7, 5, -7, -3, -2] greedy 3, minimum 3
[6, 5, 5, -4, -4, -8] greedy 5, minimum 5
8 people, 3000 random groups, payments more than necessary: 0 -> 2383, 1 -> 597, 2+ -> 20` },
    { title: 'JAVA', name: 'LostCent.java', note: 'What goes wrong with double and with rounding each part on its own.', src: `double[] parts = {33.33, 33.33, 33.33};
System.out.println("sum of rounded parts: " + Math.round(Arrays.stream(parts).sum() * 100) + " cents of 10000");

double balance = 0;
for (int i = 0; i < 10; i++) balance += 0.1;            // ten times 0.10 lent
balance -= 1.0;                                         // 1.00 paid back
System.out.println("double: even? " + (balance == 0) + ", balance " + balance);

long cents = 0;
for (int i = 0; i < 10; i++) cents += 10;
cents -= 100;
System.out.println("long:   even? " + (cents == 0));

long total = 999;
int[] weights = {1, 1, 2};
long rounded = 0, floored = 0;
for (int w : weights) { rounded += Math.round(total * w / 4.0); floored += total * w / 4; }
System.out.println("9.99 as 1:1:2, each part rounded: " + rounded + ", rounded down: " + floored + " (2 cents to hand out)");`, out: `sum of rounded parts: 9999 cents of 10000
double: even? false, balance -1.1102230246251565E-16
long:   even? true
9.99 as 1:1:2, each part rounded: 1000, rounded down: 997 (2 cents to hand out)` },
  ],
  quiz: [
    ['How are 100.00 split between three people?', ['33.33 each', '3334, 3333, 3333 cents', '33.34 each', 'with double, rounding at display time'], 1, 'Quotient plus one cent for the first `total % n` members.'],
    ['How many payments does greedy need at most for n people?', ['n(n − 1)/2', 'n', 'n − 1', '2n'], 2, 'Every payment brings at least one person to zero, the last one two.'],
    ['An expense is edited. What happens to the balances?', ['They are corrected by the difference', 'Nothing special: they are derived from the active entries', 'They are reset to zero', 'All payments are cancelled'], 1, 'The ledger is the truth, the balance is a sum.'],
  ],
  cheat: ['Amounts: `long` cents; never `double`.', 'Equal: `total / n`, first `total % n` get +1.', 'Weighted: round down, missing cents to the largest remainders.', 'Expense: `paid` map and `owed` map with the same sum.', 'net = Σ paid − Σ owed; the group adds up to 0.', 'Payment: the payer in `paid`, the receiver in `owed`.', 'Greedy, two heaps: ≤ n − 1 payments, O(n log n).', 'True minimum: n − zero-sum groups, bit-mask DP, NP-hard in general.'],
}),
'lld-customer-issue': lesson({
  min: 28,
  learn: ['Scope a help desk: customer, issue, agent, assignment', 'Assign an issue to a free agent with the right skill, or let it wait', 'Keep the assignment strategy exchangeable', 'Model the life of an issue as a table of transitions', 'Measure deadlines (SLA) with pauses and escalate on time', 'Give each agent one issue at a time, even with parallel requests'],
  met: ['Question', 'Answer in', 'Risk'],
  boxes: [['cust', 'Customer', 'user', 'reports a problem'], ['issue', 'Issue', 'doc', 'type, state, history'], ['desk', 'IssueDesk', 'server', 'the entry point'], ['assign', 'Assignment', 'route', 'skill, load, order'], ['agent', 'Agent', 'user', 'skills, current issue'], ['sla', 'SLA timer', 'clock', 'pause, escalate']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'WAITING ISSUES', c: ['I3 PAYMENT', 'I4 MUTUAL_FUND', 'I5 PAYMENT'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Design a customer issue resolution system”',
      p: ['A customer’s payment failed, but the money is gone. They report it with the transaction id. The system creates an issue, gives it to an agent who knows payments, and the agent writes updates until it is solved. If every suitable agent is busy, the issue waits. This is a popular machine-coding question in India (PhonePe and others use a version of it), with 90 minutes for running code.',
        'The typical list of methods is prescribed: `createIssue`, `addAgent`, `assignIssue`, `getIssues(filter)`, `updateIssue`, `resolveIssue`, `viewAgentsWorkHistory`. So the interviewer does not test whether you find the interface, but how clean the inside is: who chooses the agent, who protects the states, and what happens at the moment when an agent becomes free.'],
      c: ['key', 'The interface is given. What counts is assignment, states and the moment an agent becomes free.'], on: ['cust', 'desk'], note: 'desk.createIssue("T1", PAYMENT, "Payment failed", "money debited", "ana@…")', m: ['who solves it?', '—', 'one class with 400 lines'] },
    { tag: 'CONCEPT', n: 'Scope', h: 'The questions that change the design',
      p: ['Ask: can an agent work on several issues at once, or on one? Can they have several skills? Is there a priority? May a customer reopen a solved issue? Are there deadlines? What if no agent has the skill at all: is that an error or does the issue wait? Our scope: one active issue per agent, several skills, waiting lists per type, reopening within a time limit, and a deadline per priority.',
        'The answer about “no agent has the skill” deserves a sentence. If nobody can ever solve the type, waiting is wrong, because nobody notices. So distinguish: *all busy* means waiting, *nobody qualified* means a warning to the supervisor. In code this is one additional check, in reality it is the difference between a delay and a lost customer.'],
      table: [['Part', 'Interface'], ['customer', '`create(…)`, `reopen(id)`, `reply(id, text)`'], ['agent', '`update(id, state, note)`, `resolve(id, solution)`'], ['assignment', '`Strategy.choose(issue, freeAgents)`'], ['search', '`find(Filter)`'], ['time', '`Clock`']],
      c: ['tip', 'All busy = wait. Nobody qualified = raise the alarm.'], on: ['desk', 'assign'], note: 'interface AssignmentStrategy { Optional<Agent> choose(Issue i, Collection<Agent> free); }', m: ['how many per agent?', 'one', 'silent waiting for ever'] },
    { tag: 'CONCEPT', n: 'Entities', h: 'Issue, agent, and the record of the assignment',
      p: ['`Issue` has an id, transaction id, type, subject, description, customer, state, and a history. `Agent` has a name, email, a set of skills and at most one current issue. Who worked on what, and when, is not a field of either one: an issue may pass through several hands, and an agent has many issues over time. That is an entity of its own, `Assignment(issue, agent, from, to)`.',
        'From this list everything else can be derived. “Work history of an agent” is a filter by agent, “who had this issue before?” a filter by issue, and the average handling time a sum. Without it you end up with `agent.history` and `issue.previousAgents`, two lists which must always be changed together. That is the same mistake as storing a balance.'],
      c: ['key', 'n : m over time is an entity: Assignment(issue, agent, from, to).'], on: ['issue', 'agent', 'assign'], f: [['issue', 'assign', 'good', '1 : n'], ['agent', 'assign', 'good', '1 : n']], note: 'record Assignment(String issue, String agent, long from, Long to) {}', m: ['who had it?', 'Assignment', 'two lists'] },
    { tag: 'SOLUTION', n: 'States', h: 'The life of an issue as a table',
      p: ['`OPEN` (waiting) → `IN_PROGRESS` → `RESOLVED` → `CLOSED`. In between: `WAITING_CUSTOMER`, when the agent needs an answer; and back from `RESOLVED` to `OPEN`, when the customer disagrees. The allowed steps stand in an `EnumMap<State, Set<State>>`. A single method `move(issue, to)` checks the table, writes the history and is the only one that changes the state.',
        'What is **not** in the table is as important: `CLOSED` leads nowhere, so a customer with an old problem creates a new issue with a reference to the old one. And `OPEN → RESOLVED` is missing, because nobody has worked on it. If a chat bot solves simple cases, this is a decision to change the table, visible in one line and not hidden in a method.'],
      table: [['From', 'To'], ['OPEN', 'IN_PROGRESS'], ['IN_PROGRESS', 'WAITING_CUSTOMER, RESOLVED, OPEN (handed back)'], ['WAITING_CUSTOMER', 'IN_PROGRESS, RESOLVED'], ['RESOLVED', 'CLOSED, OPEN (reopened)'], ['CLOSED', '—']],
      c: ['key', 'One table, one method that changes the state, one history entry per change.'], on: ['issue'], o: { mem: { l: 'ISSUE I3', c: ['OPEN', 'IN_PROGRESS', 'WAITING_CUSTOMER', 'RESOLVED', 'CLOSED'], hl: [1] } }, note: 'if (!NEXT.get(state).contains(to)) throw new IllegalStateException(state + " -> " + to);', m: ['is it allowed?', 'table', 'setState from outside'] },
    { tag: 'SOLUTION', n: 'Assignment', h: 'The strategy: first free, least busy, best rated',
      p: ['“First free agent with the skill” is the version for the demo. But then the first one in the list works all day, and the last one drinks coffee. Better criteria: whoever has been free the longest (fair), whoever has handled the fewest today, or whoever solves this type fastest. All of them are a `Comparator<Agent>` over the qualified free agents: `free.stream().filter(skill).min(order)`.',
        'So the strategy does not need a class hierarchy; a comparator is enough, as long as no other information is required. One rule stays outside the strategy: **qualification**. If every strategy filtered the skill itself, one of them would forget it some day. The desk filters, the strategy only orders. A common follow-up, “the same agent again if the customer reopens”, is a comparator too: known agents first.'],
      c: ['tip', 'The desk filters by skill, the strategy only orders. A Comparator is often enough.'], on: ['assign', 'agent'], f: [['desk', 'assign', 'good', 'free + skilled']], o: { mem: { l: 'FREE WITH SKILL PAYMENT', c: ['Ravi: 5 today', 'Meera: 2 today', 'Kiran: 2, free since 9:00'], hl: [2] } }, note: 'Comparator.comparingInt(Agent::handledToday).thenComparingLong(Agent::freeSince)', m: ['which agent?', 'comparator', 'always the first'] },
    { tag: 'PROBLEM', n: 'The waiting list', h: 'The moment when an agent becomes free',
      p: ['Many solutions put an issue on a waiting list and then never look at it again. Assignment has **two** triggers: a new issue looks for an agent, and an agent who becomes free looks for an issue. The second happens on resolving, on handing back, on waiting for the customer, and when an agent signs in or learns a new skill. Write one method `next(agent)`, and call it in all these places.',
        'Which issue does the agent get? The oldest one with the highest priority that matches **one of** their skills. With one queue per type you compare the heads of the queues for the agent’s skills, O(skills). With one large queue you must walk through it, since the head may need a different skill. That is why a queue per type is the natural structure.'],
      c: ['warn', 'Two triggers: new issue looks for an agent, free agent looks for an issue. The second is often forgotten.'], on: ['agent', 'assign'], bad: ['issue'], f: [['agent', 'assign', 'good', 'free: next?']], o: { mem: { l: 'QUEUES', c: ['PAYMENT: I3, I5', 'GOLD: —', 'MUTUAL_FUND: I4'], hl: [0] } }, note: 'skills.stream().map(queues::get).map(Queue::peek).filter(Objects::nonNull).min(BY_PRIORITY_AND_AGE)', m: ['what next?', 'heads of the queues', 'issue waits for ever'] },
    { tag: 'CONCEPT', n: 'Priority', h: 'Priority without starvation',
      p: ['If a `HIGH` always overtakes, a `LOW` waits for ever on busy days. The remedy is **ageing**: the value grows with the waiting time, for example `weight + minutesWaiting / 30`. After some hours each issue has overtaken the new urgent ones. Note that a heap ordered by a value that changes with time breaks its own rule, since it only compares when inserting and removing.',
        'The trick: ageing grows at the same speed for all, so the **order** between two issues never changes. Instead of a value that changes, sort by a fixed number: `createdAt − weight × 30 min`, a virtual creation time. `HIGH` behaves as if it had been reported two hours earlier. A constant key, a normal heap, and nobody starves.'],
      c: ['key', 'Virtual creation time: createdAt − bonus(priority). A constant key gives ageing for free.'], on: ['issue', 'assign'], o: { mem: { l: 'KEY = CREATED − BONUS', c: ['LOW 09:00 → 09:00', 'HIGH 10:30 → 08:30', 'HIGH 11:30 → 09:30'], hl: [1] } }, note: 'long key = createdAt - priority.bonusMinutes();', m: ['who first?', 'fixed key', 'LOW starves'] },
    { tag: 'SOLUTION', n: 'One at a time', h: 'Two issues, one agent: the assignment must be atomic',
      p: ['Two customers report at the same time, two threads find Meera free, both assign her. “One issue per agent” is an invariant over **three** things: the agent’s current issue, the state of the issue and the queue. If each has its own lock or is a concurrent collection, gaps remain between the steps. The simple solution is one lock in the desk around assigning and releasing; it is held for microseconds.',
        'Is that enough? A desk with 1 000 agents has perhaps ten assignments a second, so a lock is never a bottleneck. In a database the same is an `UPDATE agent SET issue = ? WHERE id = ? AND issue IS NULL`, or a unique index on `assignment(agent) WHERE to IS NULL`. What does not belong under the lock: sending the email to the customer. Collect events and send them afterwards.'],
      c: ['key', 'Agent, issue and queue change together under one lock. Send emails after releasing it.'], on: ['desk', 'agent'], f: [['desk', 'agent', 'good', 'assign']], note: 'synchronized (lock) { choose → agent.issue = i → i.move(IN_PROGRESS) }  then publish(event)', m: ['mine?', 'one short lock', 'ConcurrentHashMap alone'] },
    { tag: 'THEORY', n: 'Lost wake-up', h: 'Why check-then-queue needs the same lock',
      p: ['Thread A creates an issue, looks for a free agent, finds none and is about to put the issue into the queue. At this moment thread B resolves another issue, looks into the queue, finds it empty and marks Meera as free. Now A inserts. Result: an issue is waiting, an agent is free, and nothing will bring them together until the next event. This is the **lost wake-up**, known from `wait` and `notify`.',
        'With thread-safe collections alone it remains possible, because each step is correct on its own. Only if “look for an agent, otherwise queue” and “look for an issue, otherwise become free” exclude each other is the invariant kept: **never a waiting issue and a free qualified agent at the same time**. Write this sentence as a test: after 10 000 random parallel operations, check it.'],
      c: ['warn', 'Invariant: never a waiting issue and a free agent with its skill at the same time.'], on: ['desk'], bad: ['agent', 'issue'], o: { mem: { l: 'WITHOUT A COMMON LOCK', c: ['A: no free agent', 'B: queue empty → free', 'A: into the queue', 'both wait'], hl: [3] } }, note: 'check(queues.isEmpty() || no free agent matches)', m: ['who waits for whom?', 'one lock for both', 'gap between check and insert'] },
    { tag: 'SOLUTION', n: 'SLA', h: 'Deadlines: a clock that can stop',
      p: ['The promise says “payment problems within 4 hours”. But when the agent waits for the customer’s bank statement, the clock should stop. So do not store a deadline only; store the **time already used** plus the moment since when the clock has been running. Entering `WAITING_CUSTOMER` adds the running part to the used time; returning to `IN_PROGRESS` starts it again.',
        'The current deadline while running is `runningSince + (limit − used)`. A scheduler does not look at all issues every second, but at a heap by deadline. If the clock was stopped in the meantime, the entry in the heap is out of date: check on removal and ignore it (**lazy deletion**). Business hours are a different function that adds minutes to a time; hide it behind an interface `WorkingTime`.'],
      c: ['tip', 'used + runningSince instead of a fixed deadline. Then pausing is two lines.'], on: ['sla', 'issue'], f: [['sla', 'issue', 'good', 'deadline?']], o: { mem: { l: 'LIMIT 240 MIN', c: ['0–60 running: used 60', '60–500 customer: paused', '500 → deadline 680'], hl: [2] } }, note: 'long deadline = runningSince + (limit - used);', m: ['too late?', 'used + since', 'clock runs at the customer'] },
    { tag: 'CONCEPT', n: 'Escalation', h: 'Escalation: levels, not exceptions',
      p: ['When 75 % of the time is used, the agent gets a reminder; at 100 % the issue goes to level 2. An escalation is an ordinary reassignment with a higher required level: `level(agent) ≥ level(issue)`. In the textbook this is a **chain of responsibility** (agent → senior → manager). In code a number in the issue is simpler than objects that know each other, and it can be stored.',
        'An escalation must happen exactly once per level, although the scheduler may run twice. Make the step conditional: `if (issue.level == expected) issue.level++`. And the one who escalates needs an answer to “what if no senior is free?”: the issue goes to the **front** of the queue, since its virtual creation time gets another bonus. All mechanisms are already there, nothing new is needed.'],
      c: ['key', 'Escalating = required level + 1 and an ordinary new assignment.'], on: ['sla', 'assign'], f: [['sla', 'assign', 'good', 'level 2']], note: 'boolean fits(Agent a) { return a.skills().contains(type) && a.level() >= level; }', m: ['who helps?', 'level in the issue', 'escalated twice'] },
    { tag: 'CONCEPT', n: 'Search', h: 'getIssues(filter): predicates instead of ten methods',
      p: ['The task demands a search by customer, type, state, agent. Instead of `findByTypeAndState…` in all combinations take a `Predicate<Issue>`, or a record `Filter` with optional fields that builds one. `Predicate.and` connects them. The advantage of the record: it can come from a web request and can be translated into SQL later, while a lambda can only be run in memory.',
        'Return **copies**, not the living issues: otherwise the caller can call `move` past the desk. A record `IssueView` with the visible fields is enough. This also decides what the customer may see, as the internal notes of the agents do not belong in the view for the customer. An unknown filter key should be an error; ignoring it returns everything, which looks like a result.'],
      c: ['warn', 'Return views, not living objects. Internal notes do not belong in the customer’s view.'], on: ['desk', 'issue'], note: 'filter.toPredicate() = byType.and(byState).and(byCustomer)', m: ['which ones?', 'Filter → Predicate', 'findByAAndBAndC'] },
    { tag: 'INTERVIEW', n: 'Tests, questions', h: 'Tests and follow-up questions',
      p: ['Test the course with a variable as clock: create three payment issues with one agent, resolve the first, and the second is assigned by itself. Test forbidden steps, the pause of the SLA, and that a reopened issue goes to its previous agent if they are free. With threads test the two invariants: one issue per agent, and nobody idle while a suitable issue waits.',
        'With 90 minutes, a sensible order is: classes and creation (20), assignment with queue (25), states (15), search and history (15), then SLA or priority as an extra. A working small version beats a large one that does not compile.'],
      table: [['Question', 'Answer'], ['Several issues per agent?', 'capacity instead of a boolean; order by free capacity'], ['Agent goes on holiday?', 'state `OFFLINE`; hand the issue back to the front'], ['Same problem from 5 000 customers?', 'parent issue, children are resolved with it'], ['Customer writes a second time?', 'same transaction id and open: add to the existing issue'], ['Rating?', 'event on `CLOSED`; the strategy reads the average'], ['Several desks?', 'queue per region, overflow to others'], ['Chat bot first?', 'an agent of level 0']],
      c: ['tip', 'Small and running first, then SLA and priority as extensions.'], on: ['cust', 'issue', 'agent'], note: 'resolve(I1) → I2 is IN_PROGRESS without any further call', m: ['—', 'fake clock', 'extras before the core'] },
    { tag: 'RECAP', n: 'Rules', h: 'Issue resolution on one page',
      p: ['Two sides look for each other, and both must do it under the same lock. The rest is known material: a table of transitions, a comparator as strategy, an entity for n : m over time, a clock from outside. If you can explain the lost wake-up here, you can explain every pool: taxis, connections, threads.',
        'The next case, orders and inventory, turns the picture round: there the scarce thing is not a person but a number, the stock.'],
      table: [['Decision', 'Reason'], ['`Assignment` as an entity', 'history from both sides'], ['transitions in a table', 'one place for the rules'], ['desk filters, strategy orders', 'skill is never forgotten'], ['queue per type', 'the head always fits'], ['`next(agent)` at every release', 'no waiting for ever'], ['one lock for both searches', 'no lost wake-up'], ['virtual creation time', 'priority without starving'], ['used + since', 'SLA can pause']],
      c: ['key', 'Issue looks for agent, agent looks for issue, both under one lock.'], on: ['cust', 'issue', 'desk', 'assign', 'agent', 'sla'], note: 'create → assign or queue → resolve → next', m: ['2 triggers', '—', '—'] },
  ],
  code: { title: 'JAVA', name: 'IssueDesk.java', noviz: true, note: 'Creation, assignment by skill, queues per type with a virtual creation time, transitions, reopening and history. Time is a number of minutes.', src: `import java.util.*;
import java.util.function.Predicate;

enum Type { PAYMENT, MUTUAL_FUND, GOLD }
enum Priority { LOW(0), NORMAL(60), HIGH(120); final int bonus; Priority(int minutes) { bonus = minutes; } }
enum State {
    OPEN, IN_PROGRESS, WAITING_CUSTOMER, RESOLVED, CLOSED;
    private static final Map<State, Set<State>> NEXT = new EnumMap<>(Map.of(
        OPEN, EnumSet.of(IN_PROGRESS), IN_PROGRESS, EnumSet.of(WAITING_CUSTOMER, RESOLVED, OPEN),
        WAITING_CUSTOMER, EnumSet.of(IN_PROGRESS, RESOLVED), RESOLVED, EnumSet.of(CLOSED, OPEN), CLOSED, EnumSet.noneOf(State.class)));
    boolean canBecome(State to) { return NEXT.get(this).contains(to); }
}
class Issue {
    final String id, customer, subject; final Type type; final Priority priority; final long key;
    private State state = State.OPEN; final List<String> history = new ArrayList<>(); String lastAgent;
    Issue(String id, String customer, Type type, Priority p, String subject, long now) {
        this.id = id; this.customer = customer; this.type = type; this.priority = p; this.subject = subject;
        this.key = now - p.bonus;                                    // virtual creation time: priority with ageing
    }
    State state() { return state; }
    void move(State to, String note, long now) {
        if (!state.canBecome(to)) throw new IllegalStateException(id + ": " + state + " -> " + to);
        state = to;
        history.add(now + " " + to + (note.isEmpty() ? "" : " (" + note + ")"));
    }
}
class Agent {
    final String name; final Set<Type> skills; Issue current; int handled; long freeSince;
    Agent(String name, Set<Type> skills, long now) { this.name = name; this.skills = skills; this.freeSince = now; }
}
record Assignment(String issue, String agent, long from) {}
record IssueView(String id, Type type, State state, String agent) {}

class IssueDesk {
    private static final Comparator<Issue> URGENT_FIRST = Comparator.<Issue>comparingLong(i -> i.key).thenComparing(i -> i.id);
    private final Map<Type, PriorityQueue<Issue>> waiting = new EnumMap<>(Type.class);
    private final Map<String, Issue> issues = new LinkedHashMap<>();
    private final Map<String, Agent> agents = new LinkedHashMap<>();
    private final List<Assignment> assignments = new ArrayList<>();
    private final Comparator<Agent> strategy;

    IssueDesk(Comparator<Agent> strategy) {
        this.strategy = strategy;
        for (Type t : Type.values()) waiting.put(t, new PriorityQueue<>(URGENT_FIRST));
    }
    // Every public method takes the same lock: an issue looking for an agent and an agent looking for an issue exclude each other.
    synchronized void addAgent(String name, Set<Type> skills, long now) {
        Agent a = new Agent(name, skills, now);
        agents.put(name, a);
        next(a, now);
    }
    synchronized String create(String customer, Type type, Priority p, String subject, long now) {
        Issue i = new Issue("I" + (issues.size() + 1), customer, type, p, subject, now);
        issues.put(i.id, i);
        assignOrQueue(i, now);
        return i.id;
    }
    private void assignOrQueue(Issue i, long now) {
        agents.values().stream().filter(a -> a.current == null && a.skills.contains(i.type))
            .min(Comparator.<Agent, Boolean>comparing(a -> !a.name.equals(i.lastAgent)).thenComparing(strategy))   // known agent first
            .ifPresentOrElse(a -> start(a, i, now), () -> waiting.get(i.type).add(i));
    }
    private void start(Agent a, Issue i, long now) {
        i.move(State.IN_PROGRESS, a.name, now);
        i.lastAgent = a.name;
        a.current = i;
        a.handled++;
        assignments.add(new Assignment(i.id, a.name, now));
    }
    /** The second trigger: called whenever an agent becomes free. */
    private void next(Agent a, long now) {
        a.current = null;
        a.freeSince = now;
        a.skills.stream().map(t -> waiting.get(t).peek()).filter(Objects::nonNull).min(URGENT_FIRST).ifPresent(i -> {
            waiting.get(i.type).poll();
            start(a, i, now);
        });
    }
    synchronized void resolve(String id, String solution, long now) {
        Issue i = issues.get(id);
        i.move(State.RESOLVED, solution, now);
        next(agents.get(i.lastAgent), now);
    }
    synchronized void reopen(String id, String why, long now) {
        Issue i = issues.get(id);
        i.move(State.OPEN, why, now);
        assignOrQueue(i, now);
    }
    synchronized List<IssueView> find(Predicate<Issue> filter) {
        return issues.values().stream().filter(filter).map(i -> new IssueView(i.id, i.type, i.state(), i.lastAgent)).toList();
    }
    synchronized List<String> work(String agent) { return assignments.stream().filter(a -> a.agent().equals(agent)).map(a -> a.issue() + "@" + a.from()).toList(); }
    synchronized List<String> history(String id) { return List.copyOf(issues.get(id).history); }
}

public class IssueDeskDemo {
    public static void main(String[] args) {
        IssueDesk desk = new IssueDesk(Comparator.<Agent>comparingInt(a -> a.handled).thenComparingLong(a -> a.freeSince));
        desk.addAgent("Ravi", EnumSet.of(Type.PAYMENT), 0);
        desk.addAgent("Meera", EnumSet.of(Type.PAYMENT, Type.GOLD), 0);
        desk.create("ana", Type.PAYMENT, Priority.NORMAL, "Payment failed", 10);
        desk.create("bob", Type.GOLD, Priority.NORMAL, "Gold not shown", 11);
        desk.create("cem", Type.PAYMENT, Priority.LOW, "Receipt missing", 12);
        desk.create("dia", Type.PAYMENT, Priority.HIGH, "Paid twice", 60);
        desk.create("eli", Type.MUTUAL_FUND, Priority.HIGH, "Units missing", 61);
        desk.find(i -> true).forEach(System.out::println);

        desk.resolve("I1", "refund started", 70);
        System.out.println("Ravi is free, takes: " + desk.find(i -> i.state() == State.IN_PROGRESS && "Ravi".equals(i.lastAgent)));
        desk.resolve("I2", "cache cleared", 80);
        System.out.println("Meera takes the old LOW: " + desk.find(i -> i.id.equals("I3")));
        try { desk.resolve("I5", "done", 81); } catch (IllegalStateException e) { System.out.println("refused: " + e.getMessage()); }

        desk.addAgent("Kiran", EnumSet.of(Type.MUTUAL_FUND), 90);
        System.out.println("Kiran signs in: " + desk.find(i -> i.type == Type.MUTUAL_FUND));
        desk.resolve("I3", "receipt sent", 100);
        desk.reopen("I1", "money still missing", 101);
        System.out.println("I1 again: " + desk.find(i -> i.id.equals("I1")));
        System.out.println("work of Meera: " + desk.work("Meera") + "\\nhistory of I1: " + desk.history("I1"));
    }
}
`, out: `IssueView[id=I1, type=PAYMENT, state=IN_PROGRESS, agent=Ravi]
IssueView[id=I2, type=GOLD, state=IN_PROGRESS, agent=Meera]
IssueView[id=I3, type=PAYMENT, state=OPEN, agent=null]
IssueView[id=I4, type=PAYMENT, state=OPEN, agent=null]
IssueView[id=I5, type=MUTUAL_FUND, state=OPEN, agent=null]
Ravi is free, takes: [IssueView[id=I4, type=PAYMENT, state=IN_PROGRESS, agent=Ravi]]
Meera takes the old LOW: [IssueView[id=I3, type=PAYMENT, state=IN_PROGRESS, agent=Meera]]
refused: I5: OPEN -> RESOLVED
Kiran signs in: [IssueView[id=I5, type=MUTUAL_FUND, state=IN_PROGRESS, agent=Kiran]]
I1 again: [IssueView[id=I1, type=PAYMENT, state=IN_PROGRESS, agent=Meera]]
work of Meera: [I2@11, I3@80, I1@101]
history of I1: [10 IN_PROGRESS (Ravi), 70 RESOLVED (refund started), 101 OPEN (money still missing), 101 IN_PROGRESS (Meera)]` },
  codes: [
    { title: 'JAVA', name: 'SlaClock.java', noviz: true, note: 'A deadline with pauses, and a scheduler that looks at a heap and ignores outdated entries.', src: `import java.util.*;

public class SlaClock {
    static class Sla {
        final String id; final long limit; private long used; private Long since; int level = 1;
        Sla(String id, long limit) { this.id = id; this.limit = limit; }
        void start(long now) { if (since == null) since = now; }
        void pause(long now) { if (since != null) { used += now - since; since = null; } }
        OptionalLong deadline() { return since == null ? OptionalLong.empty() : OptionalLong.of(since + limit - used); }
    }
    record Entry(long at, Sla sla) {}
    static class Watch {
        private final PriorityQueue<Entry> heap = new PriorityQueue<>(Comparator.comparingLong(Entry::at));
        int looked;
        void track(Sla s) { s.deadline().ifPresent(d -> heap.add(new Entry(d, s))); }
        List<String> tick(long now) {
            List<String> late = new ArrayList<>();
            while (!heap.isEmpty() && heap.peek().at() <= now) {
                Entry e = heap.poll();
                looked++;
                OptionalLong d = e.sla().deadline();
                if (d.isEmpty() || d.getAsLong() != e.at()) continue;       // paused or moved: outdated entry
                late.add(e.sla().id + " to level " + ++e.sla().level + " at " + e.at());
            }
            return late;
        }
    }
    public static void main(String[] args) {
        Watch watch = new Watch();
        Sla a = new Sla("I1", 240), b = new Sla("I2", 240);
        a.start(0); watch.track(a);
        b.start(0); watch.track(b);
        System.out.println("I1 deadline " + a.deadline());
        a.pause(60);                                                        // waiting for the customer
        System.out.println("paused:     " + a.deadline() + ", at 240: " + watch.tick(240));
        a.start(500); watch.track(a);
        System.out.println("continued:  " + a.deadline() + ", at 679: " + watch.tick(679) + ", at 680: " + watch.tick(680));
        System.out.println("again:      " + watch.tick(10_000) + ", heap entries looked at: " + watch.looked);
    }
}
`, out: `I1 deadline OptionalLong[240]
paused:     OptionalLong.empty, at 240: [I2 to level 2 at 240]
continued:  OptionalLong[680], at 679: [], at 680: [I1 to level 2 at 680]
again:      [], heap entries looked at: 3` },
    { title: 'JAVA', name: 'NobodyIdle.java', noviz: true, local: 'Uses real parallel threads.', note: '8 threads create and resolve. The invariants: one issue per agent, nobody idle while a suitable issue waits, everything solved once.', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;

public class NobodyIdle {
    /** The core only: agents are numbers, issues too, one skill. */
    static class Pool {
        private final Deque<Integer> issues = new ArrayDeque<>(), free = new ArrayDeque<>();
        private final int[] current;
        int violations;
        Pool(int agents) { current = new int[agents]; for (int a = 0; a < agents; a++) free.add(a); }
        synchronized void create(int issue) {
            Integer a = free.poll();
            if (a == null) issues.add(issue); else take(a, issue);
            check();
        }
        /** The agent's issue is done; returns it, or 0 if the agent had none. */
        synchronized int resolve(int agent) {
            int done = current[agent];
            if (done == 0) return 0;
            current[agent] = 0;
            Integer next = issues.poll();
            if (next == null) free.add(agent); else take(agent, next);
            check();
            return done;
        }
        private void take(int agent, int issue) { if (current[agent] != 0) violations++; current[agent] = issue; }
        private void check() { if (!issues.isEmpty() && !free.isEmpty()) violations++; }
        synchronized int open() { return issues.size(); }
    }
    public static void main(String[] args) throws Exception {
        int agents = 5, total = 20_000;
        Pool pool = new Pool(agents);
        Set<Integer> solved = ConcurrentHashMap.newKeySet();
        AtomicInteger ids = new AtomicInteger(), twice = new AtomicInteger();
        ExecutorService ex = Executors.newFixedThreadPool(8);
        try {
            List<Future<?>> fs = new ArrayList<>();
            for (int t = 0; t < 8; t++) {
                int agent = t % agents;
                boolean creates = t % 2 == 0;
                fs.add(ex.submit(() -> {
                    while (solved.size() < total) {
                        int id;
                        if (creates && (id = ids.incrementAndGet()) <= total) pool.create(id);
                        int done = pool.resolve(agent);
                        if (done != 0 && !solved.add(done)) twice.incrementAndGet();
                    }
                }));
            }
            for (Future<?> f : fs) f.get();
        } finally { ex.shutdown(); }
        System.out.println("solved " + solved.size() + ", solved twice " + twice + ", still open " + pool.open() + ", violations " + pool.violations);
    }
}
`, out: `solved 20000, solved twice 0, still open 0, violations 0` },
  ],
  quiz: [
    ['An agent resolves an issue. What must happen next?', ['Nothing, new issues will come', 'The agent looks for the most urgent waiting issue with one of their skills', 'All waiting issues are reassigned', 'The queue is emptied'], 1, 'The second trigger: without it an issue can wait although an agent is free.'],
    ['How do you prevent LOW issues from waiting for ever?', ['Sort by priority only', 'A fixed key: creation time minus a bonus per priority', 'Delete LOW issues', 'A random choice'], 1, 'All issues age at the same speed, so the order between two never changes.'],
    ['The agent waits for the customer. What does the SLA clock do?', ['It runs on', 'It is reset to zero', 'It adds the used time and pauses', 'It escalates at once'], 2, 'Deadline = since + (limit − used) once it runs again.'],
  ],
  cheat: ['Entities: Issue, Agent, Assignment(issue, agent, from, to).', 'Transitions in an `EnumMap`; one method changes the state.', 'Desk filters by skill, `Comparator<Agent>` orders.', 'Two triggers: new issue → agent; free agent → issue.', 'One queue per type; compare the heads for all skills.', 'Priority with ageing: key = created − bonus.', 'SLA: `used` + `since`; heap with lazy deletion.', 'Invariant: never a waiting issue and a free suitable agent.'],
}),
'lld-order-and-inventory-management': lesson({
  min: 29,
  learn: ['Separate on hand, reserved and available stock', 'Reserve several products for one order: all or nothing', 'Prevent overselling with a conditional update instead of a check', 'Drive the order with a state machine and undo steps in reverse', 'Choose a warehouse and split shipments only when needed', 'Keep the stock explainable with a movement log'],
  met: ['Question', 'Answer in', 'Risk'],
  boxes: [['order', 'Order', 'doc', 'lines, state'], ['service', 'OrderService', 'server', 'the sequence'], ['stock', 'Stock', 'db', 'on hand, reserved'], ['res', 'Reservation', 'lock', 'with an end time'], ['pay', 'Payment', 'dollar', 'external'], ['wh', 'Warehouse', 'layers', 'pick, pack, ship']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'STOCK OF “CUP”', c: ['on hand 10', 'reserved 3', 'available 7'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Design order and inventory management”',
      p: ['A shop has 10 cups. Twelve customers press “buy” in the same second. Two of them must hear “sold out” **before** they pay, and none of the ten may be sold twice. In addition an order consists of several products, the payment takes seconds and may fail, and the goods lie in three warehouses. That is the whole exercise, and most of it is about the word *reserved*.',
        'This case is the cinema and the hotel in a different form: something scarce, a hold with a time limit, a payment, a confirmation. The new part: stock is a **number** and not a list of individual seats, one order needs several numbers at once, and at the end physical goods move, so the number in the database may simply be wrong.'],
      c: ['key', 'Stock is a number. A sale is decided by one conditional change of this number.'], on: ['order', 'stock'], note: '10 cups, 12 buyers, 0 oversold', m: ['who gets one?', '—', 'overselling'] },
    { tag: 'CONCEPT', n: 'Scope', h: 'Which questions change the model',
      p: ['Ask: one warehouse or several? May an order be delivered in parts? When is stock reserved: in the cart, at checkout, or after the payment? Is overselling allowed at all (some shops accept back-orders)? Are there bundles? Returns? Our scope: several warehouses, reservation at checkout for 15 minutes, all or nothing per order, cancellation before shipping, returns as a new movement.',
        'The question about the moment of reservation is a business decision with a price. Reserving in the **cart** blocks goods for people who are only looking. Reserving only **after payment** means refunds and disappointed customers. Checkout is the usual compromise: whoever has entered an address is serious, and 15 minutes are enough for a card payment. Say this reasoning aloud.'],
      table: [['Moment', 'Good', 'Weak'], ['in the cart', 'customer is sure', 'goods blocked for hours'], ['at checkout', 'short hold, serious buyer', 'needs an end time'], ['after payment', 'no holds', 'paid but sold out']],
      c: ['tip', 'Reserve at checkout, for a limited time. Explain why not in the cart.'], on: ['service', 'res'], note: 'checkout → reserve(15 min) → pay → commit | release', m: ['when to reserve?', 'at checkout', 'a cart that blocks'] },
    { tag: 'CONCEPT', n: 'Three numbers', h: 'On hand, reserved, available',
      p: ['`onHand` is what lies on the shelf. `reserved` is what has been promised but is still there. `available = onHand − reserved` is what may still be sold, and it is **calculated**, not stored. Reserving raises `reserved`; shipping lowers both; releasing lowers `reserved`; a delivery from the supplier raises `onHand`. With these four operations the invariant `0 ≤ reserved ≤ onHand` holds.',
        'With only one number `stock`, which is lowered at checkout, the warehouse sees 7 cups in the system and 10 on the shelf, and every stock count finds “errors”. Two numbers separate the promise from the thing. The object `Stock` has no setters, only these four methods; each checks its condition and refuses if it is violated.'],
      table: [['Operation', 'on hand', 'reserved', 'Condition'], ['`receive(n)`', '+n', '', 'n > 0'], ['`reserve(n)`', '', '+n', 'n ≤ available'], ['`release(n)`', '', '−n', 'n ≤ reserved'], ['`ship(n)`', '−n', '−n', 'n ≤ reserved']],
      c: ['key', 'reserved is a promise, onHand is a thing. available is calculated.'], on: ['stock'], o: { mem: { l: 'STOCK OF “CUP”', c: ['on hand 10', 'reserved 3', 'available 7'], hl: [2] } }, note: 'int available() { return onHand - reserved; }', m: ['how many can I sell?', 'onHand − reserved', 'a single number'] },
    { tag: 'PROBLEM', n: 'Overselling', h: 'Check, then act: how the eleventh cup is sold',
      p: ['`if (stock.available() >= 1) stock.reserve(1);` looks right and is wrong. Two threads read “1 available”, both reserve, and one cup is sold twice. Between the check and the change there is a gap, and at a sale thousands of requests push into it. The error does not appear in the test with one user, but on the day with the most customers.',
        'The repair is to make check and change **one step**. In Java: a `synchronized` method on the stock object, or a loop with `compareAndSet`. In SQL: `UPDATE stock SET reserved = reserved + ? WHERE sku = ? AND on_hand - reserved >= ?`, and then look at the number of changed rows: 1 means reserved, 0 means sold out. The database locks the row itself; no `SELECT … FOR UPDATE` is necessary.'],
      c: ['warn', 'Never “SELECT, then UPDATE”. The condition belongs in the UPDATE.'], on: ['stock'], bad: ['stock'], o: { mem: { l: 'AVAILABLE 1', c: ['A reads 1', 'B reads 1', 'A reserves → 0', 'B reserves → −1'], hl: [3] } }, note: 'UPDATE … WHERE on_hand - reserved >= 1   → rows: 1 or 0', m: ['still there?', 'one conditional step', 'gap after the check'], hub: [['sql', 'locking-deadlocks']] },
    { tag: 'SOLUTION', n: 'All or nothing', h: 'Several lines: reserve all or none',
      p: ['An order contains two cups and a kettle. The cups are there, the kettle is not. If you have already reserved the cups, they must be released. Three ways: one lock for the whole inventory (simple, enough for a single process), a lock per product taken in a **fixed order** (more parallel), or reserving one after the other and **undoing** in reverse on failure (works across databases and services).',
        'The fixed order prevents a deadlock: order A locks cup, then kettle; order B locks kettle, then cup; each waits for the other. If both sort by the SKU first, the second one waits at the first lock. In a database the same applies to `UPDATE` statements in a transaction, since each locks its row until commit. So sort the lines before you touch them, always and everywhere.'],
      c: ['key', 'Sort the lines by SKU before locking. Then two orders cannot block each other.'], on: ['stock', 'res'], f: [['service', 'stock', 'good', 'cup, kettle']], o: { mem: { l: 'ORDER: 2 CUPS, 1 KETTLE', c: ['cup ✓ reserved', 'kettle ✗', 'cup released'], hl: [1, 2] } }, note: 'new TreeMap<>(lines).forEach((sku, n) -> …);', m: ['all there?', 'sorted locks', 'deadlock'] },
    { tag: 'SOLUTION', n: 'Reservation', h: 'The reservation as an object with an end',
      p: ['Raising the number `reserved` is not enough: somebody must know **for whom** and **until when**. `Reservation(id, orderId, lines, expiresAt, state)` with the states `ACTIVE`, `COMMITTED`, `RELEASED`. Every end is a change starting from `ACTIVE`, and only the first wins: payment confirmed → `COMMITTED`, time over or cancelled → `RELEASED`. That is the same construction as seats in the cinema.',
        'Who clears up? A job looks for expired reservations in a heap by end time, or with an index on `(state, expires_at)`. Between expiry and the next run of the job the goods are blocked a little longer, which is harmless. The reverse case is the interesting one: the payment is confirmed one second **after** the expiry. Then try to reserve again; if that fails, refund the money.'],
      c: ['key', 'A reservation ends exactly once: commit or release, decided by the change from ACTIVE.'], on: ['res'], f: [['res', 'stock', 'good', 'release(n)']], o: { mem: { l: 'RESERVATION R1', c: ['ACTIVE until 10:15', '→ COMMITTED (paid)', '→ RELEASED (time over)'], hl: [0] } }, note: 'if (r.state != ACTIVE) return false; r.state = COMMITTED;', m: ['for whom, until when?', 'Reservation', 'released twice'] },
    { tag: 'CONCEPT', n: 'Order states', h: 'The order: states and who may change them',
      p: ['`NEW → RESERVED → PAID → PACKED → SHIPPED → DELIVERED`, with exits to `CANCELLED` until packing and to `RETURNED` after delivery. A table of transitions as in the last lesson. What is new is that every transition has an **effect** on the stock: cancelling in `RESERVED` releases, cancelling in `PAID` releases and refunds, shipping lowers both numbers. Write the effect next to the transition, not in the controller.',
        'The price belongs to the order **line**, copied at the moment of the order: `OrderLine(sku, name, quantity, unitPrice)`. If you only refer to the product, an old invoice changes when the price changes. The order is therefore a document; the product is a living object. This is one of the few places where copying data is right.'],
      c: ['warn', 'Copy the price into the line. An invoice from March must not show April’s prices.'], on: ['order', 'service'], o: { mem: { l: 'ORDER O1', c: ['NEW', 'RESERVED', 'PAID', 'PACKED', 'SHIPPED'], hl: [1] } }, note: 'record OrderLine(String sku, int quantity, long unitPrice) {}', m: ['what may happen now?', 'table with effects', 'price from the product'] },
    { tag: 'SOLUTION', n: 'Placing it', h: 'placeOrder: steps with an undo for each',
      p: ['Reserve, pay, commit: three steps on three systems, and a common transaction does not exist, because the payment provider will not take part in ours. So each step gets a **compensation**: reserve ↔ release, pay ↔ refund. If a step fails, the compensations of the completed steps run in reverse order. This pattern is called a **saga**; in one process it is a stack of `Runnable`.',
        'The order of the steps matters too: first what can fail cheaply and be undone without trace (reserving), then the expensive one (money). Reversed, every sold-out product would cause a refund that the customer sees on their statement. Do **not** hold a lock or a database transaction while waiting for the payment. That is what the reservation is for: it is the lock that survives several seconds and a restart.'],
      c: ['key', 'First what can be undone without trace, then the money. No transaction during the payment.'], on: ['service', 'res', 'pay'], f: [['service', 'res', 'good', '1 reserve'], ['service', 'pay', 'good', '2 charge']], o: { mem: { l: 'UNDO STACK', c: ['release(R1)', 'refund(P1)'], hl: [0] } }, note: 'undo.push(() -> inventory.release(r)); … catch → while (!undo.isEmpty()) undo.pop().run();', m: ['what if it fails?', 'compensation', 'lock while paying'] },
    { tag: 'PROBLEM', n: 'Unknown result', h: 'Timeout: did the customer pay or not?',
      p: ['The payment call ends with a timeout. That is **not** a failure, it is “unknown”. If you release and the money was taken, the customer has paid for nothing. If you repeat the call without precautions, they may pay twice. So there are three results: `SUCCEEDED`, `DECLINED`, `UNKNOWN`, and the third gets its own path: the order stays in `PAYMENT_PENDING`, a job asks the provider, or its webhook answers.',
        'Repetition is safe with an **idempotency key**: the id of the order (plus the attempt) goes along, and the provider answers a known key with the old result. The same applies inward: “place order” from the browser also carries a key, since impatient customers click twice. A `Map<String, Order>` with `computeIfAbsent`, or a unique index, answers the second click with the first order.'],
      c: ['warn', 'A timeout is not a refusal. It is a third result with a path of its own.'], on: ['pay', 'service'], bad: ['pay'], o: { mem: { l: 'RESULTS', c: ['SUCCEEDED → commit', 'DECLINED → release', 'UNKNOWN → ask again'], hl: [2] } }, note: 'provider.charge(key = orderId, amount)', m: ['paid?', 'idempotency key', 'timeout = failure'], hub: [['kafka', 'sagas']] },
    { tag: 'SOLUTION', n: 'Warehouses', h: 'Which warehouse? One parcel if possible',
      p: ['Stock now has the key `(sku, warehouse)`. First look for a warehouse that has **all** lines, and among these the nearest: one parcel, one postage. Only if none exists, split. The optimal split with the fewest parcels is a set-cover problem and therefore NP-hard; with five warehouses you can simply try all 31 combinations, with hundreds a greedy choice (“which one covers the most open lines?”) is enough.',
        'The choice is a strategy `Allocation.plan(lines, stock)`, which returns a **plan** and changes nothing. Then the plan is reserved with the conditional updates; if somebody was faster, plan again. Proposal and claim are separated, like the driver index and `compareAndSet` in the cab lesson. In this way the planning may be slow and slightly out of date without ever overselling.'],
      c: ['key', 'Plan without changing, then reserve conditionally. If that fails: plan again.'], on: ['wh', 'stock'], f: [['wh', 'stock', 'good', 'plan']], o: { mem: { l: 'CUP 2, KETTLE 1', c: ['Pune: cup 5', 'Delhi: cup 2, kettle 3 ← all', 'Goa: kettle 1'], hl: [1] } }, note: 'warehouses.filter(hasAll).min(distance).or(this::greedySplit)', m: ['from where?', 'one parcel first', 'NP-hard in general'] },
    { tag: 'CONCEPT', n: 'Movements', h: 'A log of movements explains the number',
      p: ['“Why does the system say 7 and the shelf 6?” A bare number cannot answer. So every change is recorded as a movement: `Movement(sku, delta, reason, reference, time)`, with reasons such as `RECEIVED`, `SHIPPED`, `RETURNED`, `CORRECTION`. The stock on hand is the sum of all movements. It is still stored, as a fast cache, and a nightly job compares both. It is the ledger from the Splitwise lesson.',
        'Stocktaking is then no special case: counted 6, expected 7, so a movement `CORRECTION −1`. Nobody overwrites a number. Goods that are broken or lost can become fewer than reserved; then the invariant is violated by **reality**, and the design needs a path for it: find the youngest reservations that can no longer be fulfilled and inform those customers.'],
      c: ['tip', 'Never overwrite stock. Record why it changed.'], on: ['stock', 'wh'], o: { mem: { l: 'MOVEMENTS OF “CUP”', c: ['+10 RECEIVED', '−2 SHIPPED O1', '−1 CORRECTION', '= 7'], hl: [3] } }, note: 'onHand == movements.stream().mapToInt(Movement::delta).sum()', m: ['why 7?', 'sum of movements', 'UPDATE stock = 6'] },
    { tag: 'TRADE-OFF', n: 'A hot product', h: 'One product, 50 000 buyers',
      p: ['At a flash sale all requests change the same row. The conditional update is right, but the database executes the changes one after the other, perhaps 1 000 per second. The others wait and use up connections. First measure: reject early. A counter in memory or in Redis lets only about as many through as there are goods, and tells the rest “sold out” in a millisecond.',
        'Second: divide the stock into **buckets**, ten rows of 100 instead of one with 1 000. A request takes a random bucket and tries the others if it is empty. That gives ten times the throughput, at the price of a more complicated count at the end. Third: a queue in front that processes orders one by one and answers later. Say what it costs: the customer only learns after seconds whether they were lucky.'],
      table: [['Means', 'Effect', 'Price'], ['counter in front', 'refuses early', 'two truths; the row decides'], ['buckets', 'n times parallel', 'remainders spread out'], ['queue', 'steady load', 'late answer']],
      c: ['tip', 'Whoever cannot get anything should not reach the database at all.'], on: ['stock'], bad: [], note: 'bucket = random(10); UPDATE … WHERE sku = ? AND bucket = ? AND …', m: ['how many per second?', 'reject early', 'hot row'] },
    { tag: 'INTERVIEW', n: 'Tests, questions', h: 'Tests and follow-up questions',
      p: ['The most important test: 10 pieces, 100 threads, exactly 10 successes and `reserved == 10`. The second: random orders over several products in random line order, with a time limit on the test that reveals a deadlock. The third: payment refused, timeout, confirmation after the expiry; after each case the stock must be as before or sold exactly once. The invariant `0 ≤ reserved ≤ onHand` is checked after every operation.',
        'The interviewer often asks “and how does this look with two services?”. Then the reservation becomes a message, the undo stack becomes stored state, and you are talking about sagas and the outbox, which has its own lesson in the microservices module.'],
      table: [['Question', 'Answer'], ['Customer changes the quantity?', 'reserve the difference, or release and reserve anew'], ['Bundles?', 'expand into components before reserving'], ['Back-orders?', 'negative available up to a limit per product'], ['Return?', 'movement `RETURNED` after inspection; not automatically sellable'], ['Reorder?', 'event when available < threshold'], ['Expiry dates?', 'stock per batch, oldest first (FEFO)'], ['Price changes during checkout?', 'quote with an end time, copied into the line']],
      c: ['tip', '10 pieces, 100 threads, exactly 10 successes.'], on: ['order', 'stock', 'pay'], note: 'checkEq(10, wins); checkEq(0, stock.available());', m: ['—', 'invariant after each step', 'one-user tests'] },
    { tag: 'RECAP', n: 'Rules', h: 'Orders and inventory on one page',
      p: ['Two numbers instead of one, one conditional change instead of check and act, a reservation with an end instead of a long transaction, and a compensation per step. With these four sentences you can design any shop, and most of it carries over to tickets, rooms and appointments.',
        'Appointments come next: in the meeting scheduler the scarce thing is time itself, and the data structure decides.'],
      table: [['Decision', 'Reason'], ['`onHand` and `reserved`', 'promise ≠ thing'], ['condition in the UPDATE', 'no gap, no overselling'], ['lines sorted by SKU', 'no deadlock'], ['reservation with end time', 'no lock during the payment'], ['reserve before charging', 'cheap to undo'], ['three payment results', 'timeout ≠ refusal'], ['price copied into the line', 'document, not a reference'], ['movement log', 'the number is explainable']],
      c: ['key', 'Reserve conditionally, pay, commit; undo in reverse.'], on: ['order', 'service', 'stock', 'res', 'pay', 'wh'], note: 'reserve → charge → commit → ship', m: ['4 rules', '—', '—'] },
  ],
  code: { title: 'JAVA', name: 'Shop.java', noviz: true, note: 'Stock with two numbers, reservations with an end, placeOrder with compensations, the three payment results, idempotent orders and the movement log.', src: `import java.util.*;

record Movement(String sku, int delta, String reason) {}
class Stock {
    private int onHand, reserved;
    void receive(int n) { onHand += n; }
    boolean reserve(int n) { if (onHand - reserved < n) return false; reserved += n; return true; }
    void release(int n) { require(n <= reserved); reserved -= n; }
    void ship(int n) { require(n <= reserved); reserved -= n; onHand -= n; }
    int available() { return onHand - reserved; }
    private static void require(boolean ok) { if (!ok) throw new IllegalStateException("more than reserved"); }
    @Override public String toString() { return onHand + "-" + reserved + "=" + available(); }
}
class Reservation {
    enum State { ACTIVE, COMMITTED, RELEASED }
    final String id; final SortedMap<String, Integer> lines; final long expiresAt; State state = State.ACTIVE;
    Reservation(String id, Map<String, Integer> lines, long expiresAt) { this.id = id; this.lines = new TreeMap<>(lines); this.expiresAt = expiresAt; }
}
/** One lock for the inventory: enough for one process. Nothing slow happens inside. */
class Inventory {
    private final Map<String, Stock> stock = new TreeMap<>();
    private final List<Movement> log = new ArrayList<>();
    private final PriorityQueue<Reservation> byEnd = new PriorityQueue<>(Comparator.comparingLong(r -> r.expiresAt));

    synchronized void receive(String sku, int n) {
        stock.computeIfAbsent(sku, k -> new Stock()).receive(n);
        log.add(new Movement(sku, n, "RECEIVED"));
    }
    synchronized Reservation reserve(String id, Map<String, Integer> lines, long until) {
        Reservation r = new Reservation(id, lines, until);
        Deque<Map.Entry<String, Integer>> done = new ArrayDeque<>();
        for (var line : r.lines.entrySet()) {
            Stock s = stock.get(line.getKey());
            if (s == null || !s.reserve(line.getValue())) {
                for (var d : done) stock.get(d.getKey()).release(d.getValue());         // all or nothing
                throw new IllegalStateException("sold out: " + line.getKey());
            }
            done.push(line);
        }
        byEnd.add(r);
        return r;
    }
    /** Only the first end of a reservation counts. */
    synchronized boolean commit(Reservation r) {
        if (r.state != Reservation.State.ACTIVE) return false;
        r.state = Reservation.State.COMMITTED;
        r.lines.forEach((sku, n) -> { stock.get(sku).ship(n); log.add(new Movement(sku, -n, "SHIPPED " + r.id)); });
        return true;
    }
    synchronized boolean release(Reservation r) {
        if (r.state != Reservation.State.ACTIVE) return false;
        r.state = Reservation.State.RELEASED;
        r.lines.forEach((sku, n) -> stock.get(sku).release(n));
        return true;
    }
    synchronized int expire(long now) {
        int n = 0;
        while (!byEnd.isEmpty() && byEnd.peek().expiresAt <= now) if (release(byEnd.poll())) n++;
        return n;
    }
    synchronized boolean logMatches() {
        Map<String, Integer> sum = new TreeMap<>();
        for (Movement m : log) sum.merge(m.sku(), m.delta(), Integer::sum);
        return stock.entrySet().stream().allMatch(e -> e.getValue().toString().startsWith(sum.get(e.getKey()) + "-"));
    }
    @Override public synchronized String toString() { return stock.toString(); }
}

enum PayResult { SUCCEEDED, DECLINED, UNKNOWN }
interface Payments { PayResult charge(String key, long cents); void refund(String key); }

class Order {
    enum State { NEW, PAYMENT_PENDING, CONFIRMED, CANCELLED }
    final String id; final long total; State state = State.NEW; Reservation reservation; String why = "";
    Order(String id, long total) { this.id = id; this.total = total; }
    @Override public String toString() { return id + " " + state + (why.isEmpty() ? "" : " (" + why + ")"); }
}
class OrderService {
    static final long HOLD = 15;
    private final Inventory inventory; private final Payments payments;
    private final Map<String, Order> byKey = new HashMap<>();              // idempotency: a second click gets the first order

    OrderService(Inventory i, Payments p) { inventory = i; payments = p; }

    Order place(String key, Map<String, Integer> lines, long total, long now) {
        Order known = byKey.get(key);
        if (known != null) return known;
        Order o = new Order(key, total);
        byKey.put(key, o);
        try { o.reservation = inventory.reserve(o.id, lines, now + HOLD); }   // first what can be undone without trace
        catch (IllegalStateException e) { return cancel(o, e.getMessage()); }
        return paid(o, payments.charge(o.id, total), now);
    }
    /** Also called later: by the webhook or by a job that asks the provider. */
    Order paid(Order o, PayResult r, long now) {
        switch (r) {
            case UNKNOWN -> o.state = Order.State.PAYMENT_PENDING;
            case DECLINED -> { inventory.release(o.reservation); cancel(o, "payment declined"); }
            case SUCCEEDED -> {
                inventory.expire(now);
                if (!inventory.commit(o.reservation)) {                    // too late: try once more, otherwise give the money back
                    try { inventory.commit(o.reservation = inventory.reserve(o.id, o.reservation.lines, now + HOLD)); }
                    catch (IllegalStateException e) { payments.refund(o.id); return cancel(o, "refunded, " + e.getMessage()); }
                }
                o.state = Order.State.CONFIRMED;
                o.why = "";
            }
        }
        return o;
    }
    private Order cancel(Order o, String why) { o.state = Order.State.CANCELLED; o.why = why; return o; }
}

public class Shop {
    public static void main(String[] args) {
        Inventory inv = new Inventory();
        inv.receive("cup", 10);
        inv.receive("kettle", 1);
        Deque<PayResult> script = new ArrayDeque<>(List.of(PayResult.SUCCEEDED, PayResult.DECLINED, PayResult.UNKNOWN, PayResult.UNKNOWN, PayResult.SUCCEEDED));
        OrderService shop = new OrderService(inv, new Payments() {
            public PayResult charge(String key, long cents) { return script.poll(); }
            public void refund(String key) { System.out.println("  refund for " + key); }
        });
        System.out.println(shop.place("o1", Map.of("cup", 2), 1000, 0) + "   " + inv);
        System.out.println(shop.place("o1", Map.of("cup", 2), 1000, 0) + " again, second click   " + inv);
        System.out.println(shop.place("o2", Map.of("cup", 1, "kettle", 1), 5000, 1) + "   " + inv);
        System.out.println(shop.place("o3", Map.of("cup", 3, "kettle", 2), 9000, 2) + "   " + inv);

        Order o4 = shop.place("o4", Map.of("cup", 1, "kettle", 1), 5000, 10);
        System.out.println(o4 + "   " + inv);
        Order o5 = shop.place("o5", Map.of("cup", 7), 3500, 11);
        System.out.println(o5 + "   " + inv);
        System.out.println("minute 25: expired " + inv.expire(25) + "   " + inv);
        System.out.println(shop.place("o6", Map.of("kettle", 1), 4000, 25) + "   " + inv);
        System.out.println(shop.paid(o4, PayResult.SUCCEEDED, 25) + "   " + inv);
        System.out.println(shop.paid(o5, PayResult.SUCCEEDED, 30) + "   " + inv);
        System.out.println("stock equals the sum of the movements: " + inv.logMatches());
    }
}
`, out: `o1 CONFIRMED   {cup=8-0=8, kettle=1-0=1}
o1 CONFIRMED again, second click   {cup=8-0=8, kettle=1-0=1}
o2 CANCELLED (payment declined)   {cup=8-0=8, kettle=1-0=1}
o3 CANCELLED (sold out: kettle)   {cup=8-0=8, kettle=1-0=1}
o4 PAYMENT_PENDING   {cup=8-1=7, kettle=1-1=0}
o5 PAYMENT_PENDING   {cup=8-8=0, kettle=1-1=0}
minute 25: expired 1   {cup=8-7=1, kettle=1-0=1}
o6 CONFIRMED   {cup=8-7=1, kettle=0-0=0}
  refund for o4
o4 CANCELLED (refunded, sold out: kettle)   {cup=8-7=1, kettle=0-0=0}
o5 CONFIRMED   {cup=1-0=1, kettle=0-0=0}
stock equals the sum of the movements: true` },
  codes: [
    { title: 'JAVA', name: 'Oversell.java', noviz: true, local: 'Uses real parallel threads.', note: 'Check-then-act against one conditional step, then orders over several products with sorted locks.', src: `import java.util.*;
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
import java.util.concurrent.locks.ReentrantLock;

public class Oversell {
    static int naive = 1;
    /** What an "if, then change" does when both have read before one writes: forced here with a barrier. */
    static int checkThenAct() throws Exception {
        CyclicBarrier bothHaveRead = new CyclicBarrier(2);
        AtomicInteger sold = new AtomicInteger();
        Runnable buyer = () -> {
            int seen = naive;
            try { bothHaveRead.await(); } catch (Exception e) { throw new IllegalStateException(e); }
            if (seen >= 1) { naive = seen - 1; sold.incrementAndGet(); }
        };
        Thread a = new Thread(buyer), b = new Thread(buyer);
        a.start(); b.start(); a.join(); b.join();
        return sold.get();
    }
    /** The same idea as UPDATE ... WHERE available >= n. */
    static boolean reserve(AtomicInteger available, int n) {
        for (int seen; (seen = available.get()) >= n; ) if (available.compareAndSet(seen, seen - n)) return true;
        return false;
    }
    public static void main(String[] args) throws Exception {
        System.out.println("check then act: 1 cup, sold " + checkThenAct() + " times");
        ExecutorService pool = Executors.newFixedThreadPool(8);
        try {
            AtomicInteger cups = new AtomicInteger(10), wins = new AtomicInteger();
            List<Future<?>> fs = new ArrayList<>();
            for (int i = 0; i < 1000; i++) fs.add(pool.submit(() -> { if (reserve(cups, 1)) wins.incrementAndGet(); }));
            for (Future<?> f : fs) f.get();
            System.out.println("one conditional step: 10 cups, 1000 buyers, sold " + wins + ", left " + cups);

            int products = 5;
            int[] stock = {400, 400, 400, 400, 400};
            ReentrantLock[] locks = new ReentrantLock[products];
            Arrays.setAll(locks, i -> new ReentrantLock());
            AtomicInteger orders = new AtomicInteger(), refused = new AtomicInteger();
            fs.clear();
            for (int i = 0; i < 4000; i++) {
                Random r = new Random(i);
                int a = r.nextInt(products), b = (a + 1 + r.nextInt(products - 1)) % products;
                fs.add(pool.submit(() -> {
                    int first = Math.min(a, b), second = Math.max(a, b);          // fixed order: no deadlock
                    locks[first].lock();
                    locks[second].lock();
                    try {
                        if (stock[a] < 1 || stock[b] < 1) { refused.incrementAndGet(); return; }
                        stock[a]--;
                        stock[b]--;
                        orders.incrementAndGet();
                    } finally { locks[second].unlock(); locks[first].unlock(); }
                }));
            }
            for (Future<?> f : fs) f.get(20, TimeUnit.SECONDS);
            int left = Arrays.stream(stock).sum();
            System.out.println("4000 orders of two products: all answered " + (orders.get() + refused.get() == 4000)
                + ", sold + left = " + (2 * orders.get() + left) + ", nothing negative " + (Arrays.stream(stock).min().getAsInt() >= 0));
        } finally { pool.shutdownNow(); }
    }
}
`, out: `check then act: 1 cup, sold 2 times
one conditional step: 10 cups, 1000 buyers, sold 10, left 0
4000 orders of two products: all answered true, sold + left = 2000, nothing negative true` },
    { title: 'JAVA', name: 'Allocation.java', noviz: true, note: 'Which warehouse ships? One that has everything, the nearest first; otherwise the fewest parcels by trying all combinations.', src: `import java.util.*;

record Warehouse(String name, int km, Map<String, Integer> stock) {}

public class Allocation {
    /** Smallest combination that covers the order; ties: fewer kilometres. Trying all 2^n is fine for a handful of warehouses. */
    static Map<String, Map<String, Integer>> plan(Map<String, Integer> order, List<Warehouse> all) {
        int best = -1, bestKm = 0;
        for (int mask = 1; mask < 1 << all.size(); mask++) {
            int km = 0;
            Map<String, Integer> sum = new HashMap<>();
            for (int i = 0; i < all.size(); i++) if ((mask >> i & 1) == 1) {
                km += all.get(i).km();
                all.get(i).stock().forEach((sku, n) -> sum.merge(sku, n, Integer::sum));
            }
            if (!order.entrySet().stream().allMatch(l -> sum.getOrDefault(l.getKey(), 0) >= l.getValue())) continue;
            int parcels = Integer.bitCount(mask), bestParcels = best < 0 ? Integer.MAX_VALUE : Integer.bitCount(best);
            if (parcels < bestParcels || parcels == bestParcels && km < bestKm) { best = mask; bestKm = km; }
        }
        Map<String, Map<String, Integer>> plan = new LinkedHashMap<>();
        if (best < 0) return plan;                                    // not enough anywhere
        Map<String, Integer> open = new TreeMap<>(order);
        for (int i = 0; i < all.size(); i++) if ((best >> i & 1) == 1) {
            Map<String, Integer> parcel = new TreeMap<>();
            for (var line : open.entrySet()) {
                int n = Math.min(line.getValue(), all.get(i).stock().getOrDefault(line.getKey(), 0));
                if (n > 0) { parcel.put(line.getKey(), n); line.setValue(line.getValue() - n); }
            }
            plan.put(all.get(i).name(), parcel);
        }
        return plan;                                                  // only a proposal: reserving it may still fail
    }
    public static void main(String[] args) {
        List<Warehouse> all = List.of(new Warehouse("Pune", 10, Map.of("cup", 5)), new Warehouse("Delhi", 900, Map.of("cup", 2, "kettle", 3)),
            new Warehouse("Goa", 400, Map.of("kettle", 1, "lamp", 1)));
        System.out.println("2 cups:                  " + plan(Map.of("cup", 2), all));
        System.out.println("2 cups, 1 kettle:        " + plan(Map.of("cup", 2, "kettle", 1), all));
        System.out.println("4 cups, 1 kettle:        " + plan(Map.of("cup", 4, "kettle", 1), all));
        System.out.println("6 cups, 4 kettles, lamp: " + plan(Map.of("cup", 6, "kettle", 4, "lamp", 1), all));
        System.out.println("8 cups:                  " + plan(Map.of("cup", 8), all));
    }
}
`, out: `2 cups:                  {Pune={cup=2}}
2 cups, 1 kettle:        {Delhi={cup=2, kettle=1}}
4 cups, 1 kettle:        {Pune={cup=4}, Goa={kettle=1}}
6 cups, 4 kettles, lamp: {Pune={cup=5}, Delhi={cup=1, kettle=3}, Goa={kettle=1, lamp=1}}
8 cups:                  {}` },
  ],
  quiz: [
    ['10 on hand, 3 reserved. An order of 8 arrives. What happens?', ['It is accepted, 10 ≥ 8', 'It is refused, only 7 are available', '3 reservations are deleted', 'It is accepted with −1'], 1, 'available = onHand − reserved = 7.'],
    ['Which SQL prevents overselling without a gap?', ['SELECT, then UPDATE', 'UPDATE … SET reserved = reserved + 1 WHERE on_hand − reserved >= 1', 'UPDATE … SET stock = 9', 'DELETE and INSERT'], 1, 'Check and change are one statement; the number of rows tells the result.'],
    ['The payment call ends with a timeout. What now?', ['Release at once', 'Charge again without a key', 'State PAYMENT_PENDING and ask the provider', 'Confirm the order'], 2, 'Unknown is a third result; the money may have been taken.'],
  ],
  cheat: ['`available = onHand − reserved`; invariant `0 ≤ reserved ≤ onHand`.', 'Reserve: `UPDATE … WHERE on_hand - reserved >= ?`; rows 1 or 0.', 'Several lines: sort by SKU, all or nothing.', 'Reservation: ACTIVE → COMMITTED | RELEASED, first one wins.', 'Order: reserve → charge → commit; compensate in reverse.', 'Payment: SUCCEEDED, DECLINED, **UNKNOWN**; idempotency key.', 'Copy the price into the order line.', 'Stock = sum of movements; corrections are movements.'],
}),
'lld-meeting-scheduler': lesson({
  min: 29,
  learn: ['Test two time ranges for overlap with one line', 'Find a conflict in O(log n) with a TreeMap', 'Choose the smallest free room, atomically', 'Find a common free slot for several people', 'Store repeating meetings as a rule, not as 500 rows', 'Handle time zones and the change to summer time'],
  met: ['Question', 'Answer in', 'Risk'],
  boxes: [['user', 'Organiser', 'user', 'who, how long, when'], ['sched', 'Scheduler', 'server', 'the entry point'], ['cal', 'Calendar', 'layers', 'one per room, person'], ['room', 'Room', 'grid', 'capacity, equipment'], ['meet', 'Meeting', 'doc', 'range, guests, state'], ['rule', 'Recurrence', 'clock', 'every Monday']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'ROOM “OAK”', c: ['09:00–10:00', '10:00–11:30', '14:00–15:00'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Design a meeting scheduler”: rooms, people and time',
      p: ['Somebody wants a room for six people on Tuesday from 10 to 11. The system finds a free room, books it, invites the guests and says who already has another appointment. The smallest version of the question has n rooms and one method `book(start, end)`; the larger ones add common free slots, repetition and time zones. Clarify at the start how far it should go.',
        'It is a favourite question because the core is an **algorithm on intervals** and the shell is ordinary object design. Whoever stores a list and compares every meeting with every other passes the demo but not the follow-up. Whoever knows a sorted map finds a conflict in O(log n) and can explain why two comparisons with the neighbours are enough.'],
      c: ['key', 'The scarce thing is a range of time. The data structure decides about the design.'], on: ['user', 'sched'], note: 'scheduler.book("Review", 10:00, 11:00, guests, needs: 6 seats)', m: ['which room is free?', '—', 'O(n) comparisons'] },
    { tag: 'CONCEPT', n: 'Scope', h: 'Rooms are exclusive, people are not',
      p: ['An important distinction: a room can hold **one** meeting at a time, and that is a hard rule. A person can have two invitations at the same time and decides for themselves; an overlap is a warning there. So the room calendar refuses, the personal calendar accepts and reports. Whoever treats both alike either blocks the boss’s diary or books a room twice.',
        'Our scope: one building, rooms with capacity and equipment, booking with a given or an automatically chosen room, cancelling and moving, guests with answers, search for a common slot, weekly repetition, several time zones. Out of scope: sending the invitations (the notification service does that), video links, and rights such as “only managers may book the big room”, which would be one more rule in the filter.'],
      table: [['Part', 'Interface'], ['calendar', '`isFree(range)`, `add(meeting)`, `remove(id)`'], ['room choice', '`Strategy: Comparator<Room>`'], ['search', '`commonSlot(people, duration, window)`'], ['repetition', '`Rule.occurrences(window)`']],
      c: ['tip', 'Room: conflict = refusal. Person: conflict = warning.'], on: ['room', 'user'], note: 'room.calendar.tryBook(range) → boolean   ·   person.calendar.conflicts(range) → List', m: ['hard or soft?', 'room hard, person soft', 'treating both alike'] },
    { tag: 'SOLUTION', n: 'Overlap', h: 'Two ranges overlap when each starts before the other ends',
      p: ['`a.start < b.end && b.start < a.end`. This one line covers all cases: partly left, partly right, inside, around, equal. Many write four conditions and forget the case in which one meeting contains the other. The derivation is easy to remember: they do **not** overlap when one is completely before the other, `a.end <= b.start || b.end <= a.start`; the negation gives the line.',
        'Ranges are **half-open**: `[10:00, 11:00)` contains the start and not the end. So a meeting from 11:00 follows without a gap and without a conflict, `<` is right and `<=` wrong. With “until 10:59” instead, there is a hole of a minute, and with seconds the trouble starts again. Put start and end into a record `Range` that refuses `end <= start` in its constructor.'],
      c: ['key', 'a.start < b.end && b.start < a.end, with half-open ranges.'], on: ['meet'], o: { mem: { l: 'AGAINST 10:00–11:00', c: ['09:00–10:00 ok', '09:30–10:15 ✗', '09:00–12:00 ✗', '11:00–12:00 ok'], hl: [1, 2] } }, note: 'boolean overlaps(Range o) { return start < o.end && o.start < end; }', m: ['conflict?', 'one line', '<= at the border'] },
    { tag: 'SOLUTION', n: 'Calendar', h: 'A TreeMap by start: only two neighbours count',
      p: ['The meetings of one room do not overlap **among each other**. Sorted by start they are therefore also sorted by end. For a new range two are enough: the last one that starts at or before the new start (`floorEntry`) must be over, and the next one (`ceilingEntry`) must not have begun before the new end. Everything further left ends earlier, everything further right begins later.',
        'It is even shorter: `lowerEntry(end)` is the last meeting that begins before the new end. If it ends at or before the new start, everything is free. One access, O(log n). This only works because the invariant “no overlaps” holds. For personal calendars, where overlaps are allowed, one long meeting far to the left can still reach in; there you need an interval tree or simply the meetings of the day.'],
      c: ['key', 'lowerEntry(end): if this one is over by start, the range is free.'], on: ['cal', 'room'], f: [['sched', 'cal', 'good', 'free?']], o: { mem: { l: 'NEW: 11:30–12:30', c: ['09:00–10:00', '10:00–11:30 ← lowerEntry(12:30)', '14:00–15:00'], hl: [1] } }, note: 'var e = byStart.lowerEntry(end); return e == null || e.getValue() <= start;', m: ['free?', 'O(log n)', 'needs: no overlaps'] },
    { tag: 'CONCEPT', n: 'Which room?', h: 'Choosing a room: the smallest that fits',
      p: ['Filter first: capacity ≥ guests, the required equipment present (`room.features().containsAll(needs)`), calendar free. Then order: the **smallest** suitable room, so that the hall is not blocked by a talk between two people. With equal size the nearer one, then the name, so that the result is repeatable. Filter and comparator are the same division as in the issue desk.',
        'With 50 rooms and O(log n) per calendar, walking through all rooms sorted by size costs a few hundred comparisons; the first free one wins. A cleverer structure is unnecessary, and saying so is a plus. If nothing is free, a good system does not answer “no”, it proposes: the same room later, another building, or two smaller rooms with a video link. This is a second search with looser conditions.'],
      c: ['tip', 'Best fit: the smallest free room that is large enough.'], on: ['room', 'sched'], o: { mem: { l: '6 GUESTS, PROJECTOR', c: ['Elm 4 ✗', 'Oak 8, projector ✓', 'Hall 80 ✓ (too large)'], hl: [1] } }, note: 'rooms.stream().filter(fits).sorted(comparingInt(Room::capacity)).filter(r -> r.tryBook(range)).findFirst()', m: ['which room?', 'best fit', 'two people in the hall'] },
    { tag: 'PROBLEM', n: 'Double booking', h: 'Checking and booking in one step, per room',
      p: ['Two people see that Oak is free at 10 and click at the same moment. `if (isFree(r)) add(r)` books it twice. So the calendar has a method `tryBook(range)`, which checks and inserts under **its own lock** and returns `true` or `false`. A lock per room is enough, because only one room is claimed at a time; bookings in different rooms do not disturb each other.',
        'The search across the rooms does not need a lock: it is a proposal, and `tryBook` decides. In PostgreSQL the rule can be handed to the database: an **exclusion constraint** `EXCLUDE USING gist (room WITH =, during WITH &&)` refuses overlapping ranges for the same room. Without such a feature: lock the row of the room, check, insert. A unique index on the start time alone is not enough, since 10:00–11:00 and 10:30–11:30 have different starts.'],
      c: ['warn', 'A unique index on (room, start) does not prevent overlaps with different start times.'], on: ['cal', 'room'], bad: ['cal'], o: { mem: { l: 'UNIQUE (ROOM, START)', c: ['Oak 10:00–11:00', 'Oak 10:30–11:30 → accepted!'], hl: [1] } }, note: 'synchronized boolean tryBook(Range r) { … }', m: ['both booked?', 'lock per room', 'check, then add'] },
    { tag: 'SOLUTION', n: 'Common slot', h: 'When does everybody have time? Merge and look for gaps',
      p: ['Collect the busy ranges of all participants within the window, sort them by start, and walk through them with one variable `freeFrom`. If the next range starts at least `duration` after `freeFrom`, you have found a gap. Otherwise `freeFrom = max(freeFrom, range.end)`. The `max` is essential: a short meeting inside a long one would otherwise move the free time backwards.',
        'The cost is O(n log n) for sorting n ranges, independent of the number of people and of the length of the window. The naive way, testing every quarter of an hour for each person, works too, but only for a grid and only for short windows. Working hours are simply **busy** ranges from evening to morning, one list per person in their time zone. In this way holidays and lunch breaks need no code of their own.'],
      c: ['key', 'Sort, then freeFrom = max(freeFrom, end). A gap ≥ duration is the answer.'], on: ['cal', 'sched'], f: [['cal', 'sched', 'good', 'busy ranges']], o: { mem: { l: '30 MIN FROM 09:00', c: ['Ana 09:00–12:00', 'Bob 09:30–10:00 (inside!)', 'Cem 12:15–13:00', 'free 13:00'], hl: [3] } }, note: 'if (r.start() - freeFrom >= duration) return freeFrom; freeFrom = Math.max(freeFrom, r.end());', m: ['when can all?', 'O(n log n)', 'without max'] },
    { tag: 'THEORY', n: 'How many rooms?', h: 'The minimum number of rooms: a sweep over events',
      p: ['A known follow-up: given all meetings of a day, how many rooms are needed at least? The answer is the **largest number of simultaneous** meetings. Turn each meeting into two events, start +1 and end −1, sort by time, and keep a running sum; its maximum is the result. At equal times the end must come **first**, because of the half-open ranges, otherwise 9–10 and 10–11 would need two rooms.',
        'A second way: sort by start and keep a min-heap of end times. If the smallest end is ≤ the new start, that room becomes free and is used again, otherwise a new one is added. The size of the heap at the end is the answer, and in addition you know which meeting goes into which room. Both take O(n log n). The heap version is an algorithm for assigning, the sweep only counts.'],
      c: ['tip', 'Ends before starts at equal times. Otherwise back-to-back meetings need two rooms.'], on: ['room'], dim: ['user'], o: { mem: { l: 'EVENTS', c: ['09:00 +1 → 1', '09:30 +1 → 2', '10:00 −1 → 1', '10:00 +1 → 2'], hl: [1, 3] } }, note: 'heap of ends: if (!ends.isEmpty() && ends.peek() <= start) ends.poll(); ends.add(end);', m: ['how many rooms?', 'max. at once', 'order at equal times'] },
    { tag: 'CONCEPT', n: 'Moving', h: 'Moving a meeting: reserve the new, then release the old',
      p: ['“Same meeting, one hour later.” Whoever first deletes and then books can lose both: the old place is gone, and the new one was taken meanwhile. The other way round there is a trap: if the new range overlaps the **old one of the same meeting** (10–11 becomes 10:30–11:30), the meeting is in conflict with itself. So `move` is a method of the calendar: under one lock remove, check, insert, and on refusal put the old one back.',
        'When the move leads to another room, two calendars are involved. Book the new room first, then release the old one; if the first fails, nothing has happened. For guests a move is a new question: their answers are reset to “open”, and the version number of the meeting rises. The version also prevents an answer to the old time from counting for the new one.'],
      c: ['warn', 'When moving, the meeting must not collide with itself.'], on: ['meet', 'cal'], bad: ['meet'], o: { mem: { l: '10:00–11:00 → 10:30–11:30', c: ['take out the old one', 'free? yes', 'put in the new one'], hl: [1] } }, note: 'remove(old); if (!tryBook(next)) { add(old); return false; }', m: ['what if refused?', 'old one stays', 'both lost'] },
    { tag: 'SOLUTION', n: 'Repetition', h: 'Every Monday: store the rule, calculate the dates',
      p: ['A weekly meeting without an end cannot be stored as single rows. So store the **rule**: start, interval, days, end date or number, and a list of exceptions. `occurrences(from, to)` calculates the dates in a window. The standard is called RRULE (`FREQ=WEEKLY;BYDAY=MO`), from the iCalendar format; knowing the name is enough. For the window, jump directly to the first date by division instead of adding week by week from 2019 on.',
        '“Only this one time on Tuesday” is an exception: the date is removed from the series, and an independent meeting with a reference to the series is created. “This and all following” divides the series: the old one gets an end date, a new one starts. For rooms, the dates of a series must be **booked**, usually for a limited time in advance, for example six months, since a rule without an end cannot be checked for conflicts.'],
      c: ['key', 'Rule + exceptions. “This and all following” = end the old series, start a new one.'], on: ['rule'], f: [['rule', 'cal', 'good', 'dates in the window']], o: { mem: { l: 'SERIES “STAND-UP”', c: ['rule: MO, 09:00', 'except 2026-12-28', 'moved: → own meeting'], hl: [1] } }, note: 'record Weekly(LocalDate first, int everyWeeks, LocalDate last, Set<LocalDate> except) {}', m: ['which dates?', 'calculated', '500 rows'] },
    { tag: 'PROBLEM', n: 'Time zones', h: '09:00 is not a moment, but a rule',
      p: ['A single meeting is stored as an `Instant` (or with UTC): it happens once, everywhere at the same moment. A **series** is different. “Every Monday at 09:00 in Berlin” must stay at 09:00 when summer time begins. In UTC this is 08:00 in winter and 07:00 in summer. If you store the first instant and add seven days of 24 hours, everybody arrives an hour late from the end of March on.',
        'So a series needs `LocalTime` plus `ZoneId`, and each date is converted on its own: `date.atTime(time).atZone(zone).toInstant()`. For participants in India, who have no summer time, the meeting then moves by an hour twice a year; that is right, as the organiser’s zone leads. Watch out for 02:30 in the night of the change: this time does not exist, and `atZone` moves it forward by an hour without a message.'],
      c: ['warn', 'Series: LocalTime + ZoneId. Convert each date individually, never add 24 hours.'], on: ['rule', 'meet'], bad: [], o: { mem: { l: '09:00 BERLIN', c: ['23 March → 08:00 UTC', '30 March → 07:00 UTC', 'Delhi: 13:30 → 12:30'], hl: [1] } }, note: 'date.atTime(LocalTime.of(9, 0)).atZone(ZoneId.of("Europe/Berlin")).toInstant()', m: ['which instant?', 'zone of the organiser', '+ 7 × 24 h'], hub: [] },
    { tag: 'CONCEPT', n: 'Guests', h: 'Invitations, answers and no-shows',
      p: ['Between meeting and person there is an entity `Invitation(meeting, person, answer, required)`. The answers `OPEN`, `YES`, `NO`, `MAYBE` belong there, not into the person. If all refuse, the room should become free: an event after each answer, and a rule that checks. The search for a common slot distinguishes: required people must be free, for optional ones you count how many can come and take the slot with the most.',
        'Rooms are often booked and then stay empty. A **check-in** solves this: whoever has not confirmed at the door ten minutes after the start loses the room. In the model this is the hold with an end time again. For a series, repeated no-shows end the whole series, which in many offices frees more rooms than any algorithm.'],
      c: ['tip', 'Check-in is a hold: no confirmation within ten minutes, and the room is free again.'], on: ['user', 'meet'], f: [['user', 'meet', 'good', 'answer']], note: 'record Invitation(String meeting, String person, boolean required, Answer answer, int version) {}', m: ['who comes?', 'Invitation', 'answer in the person'] },
    { tag: 'INTERVIEW', n: 'Tests, questions', h: 'Tests and follow-up questions',
      p: ['Test the borders: directly adjacent, one minute overlap, inside, around, equal. Then compare the TreeMap with a simple list for thousands of random bookings; both must accept and refuse the same. For the common slot use the same trick: test each minute of the window by brute force. Threads: 50 clicks for the same room and time give exactly one booking, and after a storm of random bookings no two meetings in a room overlap.',
        'For scale: one calendar is a small independent unit, so divide by room or person. The search over many people needs their busy ranges only, which can be cached per day.'],
      table: [['Question', 'Answer'], ['Ten minutes for cleaning?', 'extend the range in the room calendar, not the meeting'], ['All rooms full?', 'waiting list per range; cancellation is the trigger'], ['Boss overrides?', 'priority: cancel, inform, propose a new slot'], ['Private meetings?', 'show others only “busy”'], ['Many people, one slot?', 'sweep: count the free ones, take the maximum'], ['Different buildings?', 'filter by location, distance in the comparator'], ['Calendar of 10 years?', '`subMap` for the window; old years into an archive']],
      c: ['tip', 'Compare with a simple list and random bookings: it finds every border error.'], on: ['cal', 'room', 'meet'], note: 'checkEq(naive.book(r), tree.book(r))', m: ['—', 'brute force as a judge', 'only friendly examples'] },
    { tag: 'RECAP', n: 'Rules', h: 'Meeting scheduler on one page',
      p: ['One line for the overlap, one map access for the conflict, one walk for the common slot, one rule for the series. These four pieces also solve hotel nights, doctor’s appointments, shifts and rented cars, only with other names.',
        'The library comes next: lending is a booking without a fixed end, and that changes more than you would think.'],
      table: [['Decision', 'Reason'], ['half-open ranges', 'adjacent meetings do not collide'], ['TreeMap per room', 'conflict in O(log n)'], ['room hard, person soft', 'people decide for themselves'], ['`tryBook` under a lock per room', 'no double booking'], ['`freeFrom = max(…)`', 'nested meetings'], ['move = one method', 'no loss, no self-conflict'], ['series as a rule', 'dates are calculated'], ['LocalTime + ZoneId', '09:00 stays 09:00']],
      c: ['key', 'Overlap, neighbour, gap, rule: four small pieces.'], on: ['user', 'sched', 'cal', 'room', 'meet', 'rule'], note: 'filter rooms → smallest first → tryBook → invite', m: ['4 pieces', '—', '—'] },
  ],
  code: { title: 'JAVA', name: 'Scheduler.java', noviz: true, note: 'Calendar on a TreeMap, best-fit room, moving without self-conflict, common slot. Times are minutes of the day; the TreeMap and the slot search are checked against brute force.', src: `import java.util.*;

record Range(int start, int end) {
    Range { if (end <= start) throw new IllegalArgumentException("empty range"); }
    boolean overlaps(Range o) { return start < o.end && o.start < end; }
    static Range of(String text) {                                      // "10:00-11:30"
        String[] p = text.split("[:-]");
        return new Range(Integer.parseInt(p[0]) * 60 + Integer.parseInt(p[1]), Integer.parseInt(p[2]) * 60 + Integer.parseInt(p[3]));
    }
    static String clock(int m) { return String.format("%02d:%02d", m / 60, m % 60); }
    @Override public String toString() { return clock(start) + "-" + clock(end); }
}
/** Meetings of one room. Invariant: no overlaps, therefore one neighbour decides. */
class RoomCalendar {
    private final TreeMap<Integer, Range> byStart = new TreeMap<>();
    synchronized boolean tryBook(Range r) {
        var last = byStart.lowerEntry(r.end());                         // the last one that begins before our end
        if (last != null && last.getValue().end() > r.start()) return false;
        byStart.put(r.start(), r);
        return true;
    }
    synchronized boolean cancel(Range r) { return byStart.remove(r.start(), r); }
    synchronized boolean move(Range from, Range to) {
        if (!cancel(from)) return false;                                // take it out first: no conflict with itself
        if (tryBook(to)) return true;
        byStart.put(from.start(), from);
        return false;
    }
    synchronized List<Range> all() { return List.copyOf(byStart.values()); }
}
record Room(String name, int capacity, Set<String> features, RoomCalendar calendar) {
    Room(String name, int capacity, String... features) { this(name, capacity, Set.of(features), new RoomCalendar()); }
}
class Scheduler {
    private final List<Room> rooms;
    Scheduler(Room... rooms) { this.rooms = Arrays.stream(rooms).sorted(Comparator.comparingInt(Room::capacity).thenComparing(Room::name)).toList(); }
    /** Smallest room that fits. tryBook decides, so two threads never get the same one. */
    Optional<String> book(Range r, int guests, String... needs) {
        for (Room room : rooms)
            if (room.capacity() >= guests && room.features().containsAll(List.of(needs)) && room.calendar().tryBook(r)) return Optional.of(room.name());
        return Optional.empty();
    }
    static OptionalInt commonSlot(Collection<List<Range>> calendars, int duration, Range window) {
        List<Range> busy = calendars.stream().flatMap(List::stream).filter(window::overlaps).sorted(Comparator.comparingInt(Range::start)).toList();
        int freeFrom = window.start();
        for (Range r : busy) {
            if (r.start() - freeFrom >= duration) break;
            freeFrom = Math.max(freeFrom, r.end());                     // max: a short meeting may lie inside a long one
        }
        return freeFrom + duration <= window.end() ? OptionalInt.of(freeFrom) : OptionalInt.empty();
    }
}

public class SchedulerDemo {
    public static void main(String[] args) {
        Range ten = Range.of("10:00-11:00");
        for (String s : List.of("09:00-10:00", "09:30-10:15", "10:15-10:30", "09:00-12:00", "11:00-12:00"))
            System.out.print(s + (ten.overlaps(Range.of(s)) ? " conflict  " : " ok  "));
        System.out.println();

        Room elm = new Room("Elm", 4), oak = new Room("Oak", 8, "projector"), hall = new Room("Hall", 80, "projector", "stage");
        Scheduler s = new Scheduler(hall, oak, elm);
        System.out.println("2 guests:            " + s.book(ten, 2));
        System.out.println("6 with projector:    " + s.book(ten, 6, "projector"));
        System.out.println("3, Elm is occupied:  " + s.book(Range.of("10:30-11:30"), 3));
        System.out.println("5, everything full:  " + s.book(Range.of("10:59-11:01"), 5));
        System.out.println("5, right afterwards: " + s.book(Range.of("11:30-12:00"), 5));

        RoomCalendar c = elm.calendar();
        System.out.println("move by 30 minutes:  " + c.move(ten, Range.of("10:30-11:30")) + " " + c.all());
        c.tryBook(Range.of("12:00-13:00"));
        System.out.println("move into another:   " + c.move(Range.of("10:30-11:30"), Range.of("12:30-13:30")) + " " + c.all());

        List<Range> ana = List.of(Range.of("09:00-12:00")), bob = List.of(Range.of("09:30-10:00")), cem = List.of(Range.of("12:15-13:00"), Range.of("16:00-17:00"));
        OptionalInt slot = Scheduler.commonSlot(List.of(ana, bob, cem), 30, Range.of("09:00-17:00"));
        System.out.println("30 minutes for all:  " + Range.clock(slot.getAsInt()));
        System.out.println("4 hours for all:     " + Scheduler.commonSlot(List.of(ana, bob, cem), 240, Range.of("09:00-17:00")));

        Random r = new Random(4);
        int wrong = 0, wrongSlot = 0;
        for (int round = 0; round < 300; round++) {
            RoomCalendar tree = new RoomCalendar();
            List<Range> list = new ArrayList<>(), busy = new ArrayList<>();
            for (int i = 0; i < 40; i++) {
                int a = r.nextInt(600);
                Range x = new Range(a, a + 1 + r.nextInt(60));
                boolean free = list.stream().noneMatch(x::overlaps);
                if (free) list.add(x);
                if (tree.tryBook(x) != free) wrong++;
                if (i < 12) busy.add(x);
            }
            int d = 5 + r.nextInt(60), expected = -1;
            for (int t = 0; t + d <= 600 && expected < 0; t++) if (busy.stream().noneMatch(new Range(t, t + d)::overlaps)) expected = t;
            if (Scheduler.commonSlot(List.of(busy), d, new Range(0, 600)).orElse(-1) != expected) wrongSlot++;
        }
        System.out.println("12000 random bookings against a list: " + wrong + " differ, 300 slot searches: " + wrongSlot + " differ");
    }
}
`, out: `09:00-10:00 ok  09:30-10:15 conflict  10:15-10:30 conflict  09:00-12:00 conflict  11:00-12:00 ok  
2 guests:            Optional[Elm]
6 with projector:    Optional[Oak]
3, Elm is occupied:  Optional[Hall]
5, everything full:  Optional.empty
5, right afterwards: Optional[Oak]
move by 30 minutes:  true [10:30-11:30]
move into another:   false [10:30-11:30, 12:00-13:00]
30 minutes for all:  13:00
4 hours for all:     OptionalInt.empty
12000 random bookings against a list: 0 differ, 300 slot searches: 0 differ` },
  codes: [
    { title: 'JAVA', name: 'Series.java', note: 'A weekly series as a rule with exceptions, jumping straight into the window, and the change to summer time.', src: `import java.time.*;
import java.time.temporal.ChronoUnit;
import java.util.*;

record Weekly(LocalDate first, int everyWeeks, LocalTime time, ZoneId zone, LocalDate last, Set<LocalDate> except) {
    List<ZonedDateTime> occurrences(LocalDate from, LocalDate to) {          // to is exclusive
        long step = 7L * everyWeeks;
        long skip = Math.max(0, Math.ceilDiv(ChronoUnit.DAYS.between(first, from), step));   // no walk through past years
        List<ZonedDateTime> out = new ArrayList<>();
        for (LocalDate d = first.plusDays(skip * step); d.isBefore(to) && !d.isAfter(last); d = d.plusDays(step))
            if (!except.contains(d)) out.add(d.atTime(time).atZone(zone));    // every date is converted on its own
        return out;
    }
    /** "This and all following": the old series ends, a new one begins. */
    List<Weekly> splitAt(LocalDate d, LocalTime newTime) {
        return List.of(new Weekly(first, everyWeeks, time, zone, d.minusDays(1), except), new Weekly(d, everyWeeks, newTime, zone, last, except));
    }
}

public class Series {
    public static void main(String[] args) {
        ZoneId berlin = ZoneId.of("Europe/Berlin"), delhi = ZoneId.of("Asia/Kolkata");
        LocalDate monday = LocalDate.of(2020, 1, 6);
        Weekly standup = new Weekly(monday, 1, LocalTime.of(9, 0), berlin, LocalDate.of(2030, 12, 31), Set.of(LocalDate.of(2026, 4, 6)));
        for (ZonedDateTime z : standup.occurrences(LocalDate.of(2026, 3, 20), LocalDate.of(2026, 4, 15)))
            System.out.println(z.toLocalDate() + "  Berlin " + z.toLocalTime() + "  UTC " + z.toInstant().toString().substring(11, 16)
                + "  Delhi " + z.withZoneSameInstant(delhi).toLocalTime());

        Instant wrong = standup.occurrences(LocalDate.of(2026, 3, 23), LocalDate.of(2026, 3, 24)).get(0).toInstant().plus(Duration.ofDays(7));
        System.out.println("first instant + 7 x 24 h: Berlin " + wrong.atZone(berlin).toLocalTime());
        System.out.println("02:30 in the night of the change: " + LocalDate.of(2026, 3, 29).atTime(2, 30).atZone(berlin).toLocalTime());

        var parts = standup.splitAt(LocalDate.of(2026, 5, 11), LocalTime.of(10, 30));
        System.out.println("this and all following: " + parts.stream().flatMap(w -> w.occurrences(LocalDate.of(2026, 5, 4), LocalDate.of(2026, 5, 19)).stream())
            .map(z -> z.toLocalDateTime().toString()).toList());
    }
}
`, out: `2026-03-23  Berlin 09:00  UTC 08:00  Delhi 13:30
2026-03-30  Berlin 09:00  UTC 07:00  Delhi 12:30
2026-04-13  Berlin 09:00  UTC 07:00  Delhi 12:30
first instant + 7 x 24 h: Berlin 10:00
02:30 in the night of the change: 03:30
this and all following: [2026-05-04T09:00, 2026-05-11T10:30, 2026-05-18T10:30]` },
    { title: 'JAVA', name: 'RoomsNeeded.java', noviz: true, note: 'How many rooms? Counting with a sweep and assigning with a heap; the order of events at equal times matters.', src: `int[][] meetings = {{540, 600}, {570, 660}, {600, 630}, {600, 720}, {660, 700}};

int[][] events = Arrays.stream(meetings).flatMap(m -> Stream.of(new int[] {m[0], 1}, new int[] {m[1], -1})).toArray(int[][]::new);
int right = sweep(events, Comparator.<int[]>comparingInt(e -> e[0]).thenComparingInt(e -> e[1]));      // -1 before +1
int wrong = sweep(events, Comparator.<int[]>comparingInt(e -> e[0]).thenComparingInt(e -> -e[1]));     // +1 before -1
System.out.println("rooms needed: " + right + ", with starts before ends: " + wrong);

int[][] sorted = meetings.clone();
Arrays.sort(sorted, Comparator.<int[]>comparingInt(m -> m[0]).thenComparingInt(m -> m[1]));
PriorityQueue<int[]> ends = new PriorityQueue<>(Comparator.<int[]>comparingInt(e -> e[0]).thenComparingInt(e -> e[1]));   // {end, room}
int rooms = 0;
for (int[] m : sorted) {
    int room = !ends.isEmpty() && ends.peek()[0] <= m[0] ? ends.poll()[1] : ++rooms;
    ends.add(new int[] {m[1], room});
    System.out.println(m[0] / 60 + ":" + String.format("%02d", m[0] % 60) + " for " + (m[1] - m[0]) + " min -> room " + room);
}
System.out.println("rooms used: " + rooms);
static int sweep(int[][] events, Comparator<int[]> order) {
    int now = 0, max = 0;
    for (int[] e : Arrays.stream(events).sorted(order).toList()) max = Math.max(max, now += e[1]);
    return max;
}`, out: `rooms needed: 3, with starts before ends: 4
9:00 for 60 min -> room 1
9:30 for 90 min -> room 2
10:00 for 30 min -> room 1
10:00 for 120 min -> room 3
11:00 for 40 min -> room 1
rooms used: 3` },
  ],
  quiz: [
    ['When do the half-open ranges a and b overlap?', ['a.start <= b.end && b.start <= a.end', 'a.start < b.end && b.start < a.end', 'a.start == b.start', 'a.end > b.end'], 1, 'With < adjacent meetings are allowed.'],
    ['Why is one neighbour in the TreeMap enough to find a conflict in a room?', ['TreeMap checks overlaps', 'Because the stored meetings do not overlap, ends are sorted like starts', 'Because there is one room', 'It is not enough'], 1, 'All further left are over even earlier.'],
    ['A weekly meeting at 09:00 in Berlin: how is it stored?', ['As the first Instant plus 7 days each', 'As LocalTime with ZoneId and a rule', 'In UTC as 08:00', 'As milliseconds'], 1, 'Then it stays at 09:00 when summer time begins.'],
  ],
  cheat: ['Overlap: `a.start < b.end && b.start < a.end`, half-open.', 'Room free: `lowerEntry(end)` is null or over by `start`.', 'Room: hard rule; person: warning.', 'Best fit: filter by size and features, smallest first, `tryBook`.', 'Common slot: sort, `freeFrom = max(freeFrom, end)`.', 'Rooms needed: sweep (−1 before +1) or heap of ends.', 'Move: remove, check, insert, on refusal put back.', 'Series: rule + exceptions; `LocalTime` + `ZoneId`.'],
}),
'lld-library': lesson({
  min: 28,
  learn: ['Tell a book (title) from a copy (thing on the shelf)', 'Keep loans as history instead of a flag in the book', 'Run a fair waiting list with a pick-up time limit', 'Calculate fines as a pure function with cap and closed days', 'Search a catalogue with an inverted index', 'Put borrowing rules into data per member type'],
  met: ['Question', 'Answer in', 'Risk'],
  boxes: [['member', 'Member', 'user', 'type, limit, fines'], ['book', 'Book', 'doc', 'ISBN, title, authors'], ['copy', 'Copy', 'layers', 'barcode, state'], ['loan', 'Loan', 'clock', 'from, due, returned'], ['hold', 'Hold', 'filter', 'waiting list per book'], ['cat', 'Catalogue', 'search', 'words → books']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: '“EFFECTIVE JAVA”: 3 COPIES', c: ['C1 on loan', 'C2 on loan', 'C3 reserved for Bob'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Design a library system”: the classic with a hidden trap',
      p: ['Members search for books, borrow them, return them, reserve what is out, and pay a fine when they are late. It sounds like the easiest case of all, and that is exactly why it is asked: most candidates write `class Book { boolean borrowed; }` in the first minute, and with it they have already lost, because a library owns **five** copies of the same book.',
        'The case is about modelling: what is a title, what is a thing, what is an event? The rest follows. Compared with the meeting room there is a new difficulty: a loan has a planned end but nobody knows the real one. So you cannot plan ahead with ranges; you need a waiting list and a reaction to the return.'],
      c: ['key', 'A title is not a thing. Five copies need five states.'], on: ['book', 'copy'], note: 'class Book { boolean borrowed; }   // which of the five?', m: ['who has the book?', '—', 'one flag for five'], hub: [['sys', 'lld-library']] },
    { tag: 'CONCEPT', n: 'Scope', h: 'Questions that decide the model',
      p: ['Ask: several copies per title? Several branches? How many books may a member have, for how long, and does it depend on the kind of member? Can one extend a loan, and also when others are waiting? Is a reservation for a title or for a specific copy? How is the fine calculated? Our scope: several copies, one building, two member types, reservations per title with a pick-up limit, extension, fines with a cap.',
        'Reservation per **title** is the important answer. A reader does not care whether they get copy 1 or 3; whoever reserves a specific copy waits although another one is on the shelf. For a museum archive with annotated originals it may be the other way round. This is the same distinction as room type and room in the hotel case: reserve the type, assign the thing as late as possible.'],
      table: [['Part', 'Interface'], ['search', '`catalogue.search("java concurrency")`'], ['lending', '`checkout(member, barcode)`, `giveBack(barcode)`'], ['extension', '`renew(barcode)`'], ['waiting', '`hold(member, isbn)`'], ['money', '`FinePolicy.fine(due, returned)`']],
      c: ['tip', 'Reserve the title, assign the copy as late as possible.'], on: ['member', 'hold'], note: 'hold(member, isbn)   not   hold(member, barcode)', m: ['title or copy?', 'title', 'waiting beside a free copy'] },
    { tag: 'CONCEPT', n: 'Four entities', h: 'Book, copy, member, loan',
      p: ['`Book` (ISBN, title, authors) is an immutable description, a record. `Copy` (barcode, ISBN, state) is a thing that gets older and lost. `Loan` (copy, member, from, due, returned) is an event with a duration and connects the two sides. Who has borrowed a copy now? The loan with `returned == null`. Who had it before? All the others. Without the loan as an entity, history, fine and statistics have no place.',
        'Beginners often draw inheritance here: `Book` ← `ReferenceBook`, `Member` ← `Student`, `Teacher`. Ask what the **behaviour** is that differs. Students may have 3 books for 14 days, teachers 10 for 30 days: that is different data, not different behaviour. One record `Rules(maxLoans, days)` per type is enough, and a new type of member is a line in a table instead of a class.'],
      c: ['key', 'Different numbers are data. Only different behaviour deserves a subclass.'], on: ['book', 'copy', 'loan', 'member'], f: [['book', 'copy', 'good', '1 : n'], ['copy', 'loan', 'good', '1 : n'], ['member', 'loan', 'good', '1 : n']], note: 'enum MemberType { STUDENT(3, 14), TEACHER(10, 30); … }', m: ['what are the things?', '4 entities', 'class Student extends Member'] },
    { tag: 'SOLUTION', n: 'State of a copy', h: 'The copy: five states, few transitions',
      p: ['`AVAILABLE` (on the shelf) → `ON_LOAN` → back, or → `ON_HOLD_SHELF` when somebody is waiting for the title; from there to `ON_LOAN` for exactly this person, or back to `AVAILABLE` after the time limit. In addition `LOST` and `REPAIR`. As before: a table of transitions, one method that changes, no setter.',
        'Should the state be stored at all? `ON_LOAN` can be derived: there is an open loan. Two truths can contradict each other. For five states, two of which (`LOST`, `REPAIR`) cannot be derived, storing is reasonable, **if** loan and state change in the same method and transaction. State the decision and its price; the interviewer wants to hear that you noticed the redundancy.'],
      table: [['From', 'Event', 'To'], ['AVAILABLE', 'checkout', 'ON_LOAN'], ['ON_LOAN', 'return, nobody waiting', 'AVAILABLE'], ['ON_LOAN', 'return, somebody waiting', 'ON_HOLD_SHELF'], ['ON_HOLD_SHELF', 'picked up', 'ON_LOAN'], ['ON_HOLD_SHELF', 'limit passed', 'next person or AVAILABLE']],
      c: ['warn', 'State and open loan are two truths. Change them only together.'], on: ['copy'], o: { mem: { l: 'COPY C3', c: ['AVAILABLE', 'ON_LOAN', 'ON_HOLD_SHELF', 'LOST', 'REPAIR'], hl: [2] } }, note: 'loan open ⇔ state == ON_LOAN', m: ['what may happen?', 'table', 'setState'] },
    { tag: 'SOLUTION', n: 'Borrowing', h: 'checkout: check everything, then change everything',
      p: ['The rules: the member is active, has fewer than `max` open loans, owes less than a limit in fines, and the copy is available, or it is on the hold shelf **for this member**. Check all of them first, then change: open the loan, set the state, remove the hold. If a check fails in the middle, nothing has been changed yet, so there is nothing to undo.',
        'What does the method return on refusal? An exception is defensible, but “limit reached” is an expected answer at the counter and not a failure. A sealed result `Checkout.Ok(loan) | Checkout.Refused(reason)` forces the caller to handle both. The due date comes from the type of member and an injected `Clock`. If it falls on a closed day, it moves to the next open one; otherwise people pay for a day on which they could not return anything.'],
      c: ['key', 'First all checks, then all changes. Then there is never half a loan.'], on: ['member', 'copy', 'loan'], f: [['member', 'loan', 'good', 'open'], ['loan', 'copy', 'good', 'ON_LOAN']], note: 'sealed interface Checkout { record Ok(Loan l)…; record Refused(String why)…; }', m: ['may they?', 'checks first', 'half a loan'] },
    { tag: 'SOLUTION', n: 'Returning', h: 'giveBack: three questions at once',
      p: ['At the return: 1. close the loan and calculate the fine; 2. is anybody waiting for this **title**? then put the copy on the hold shelf for the first one, with a pick-up limit, and inform them; 3. otherwise make it available. Question 2 is the second trigger from the issue desk: a new hold looks for a copy, and a returned copy looks for a hold. Whoever forgets it lets the copy go back to the shelf and the waiting person waits for ever.',
        'Notice that the member is **not** a parameter: the barcode is enough, because the open loan knows who had the copy. Anyone may bring the book back. If there is no open loan for the barcode, a copy has turned up that was thought to be lost or was never checked out; that is a message for the staff, not a crash.'],
      c: ['warn', 'On return ask first: is anybody waiting? Only then back to the shelf.'], on: ['loan', 'hold', 'copy'], f: [['copy', 'hold', 'good', 'next?']], o: { mem: { l: 'WAITING FOR THE TITLE', c: ['Bob', 'Cem', 'Dia'], hl: [0] } }, note: 'Loan l = openLoans.remove(barcode); fine = policy.fine(l.due(), today);', m: ['who gets it?', 'first in the queue', 'back to the shelf'] },
    { tag: 'SOLUTION', n: 'Waiting list', h: 'Holds: first come, first served, but with a limit',
      p: ['One queue per ISBN. If a copy becomes free, the first one gets it and has three days. If they do not come, the hold expires, and the copy goes to the next one; that is the hold with an end time from the cinema. `Hold(member, isbn, placedAt, copy?, pickUpUntil?)`: as long as `copy` is empty, the person is waiting; afterwards the copy is waiting for the person.',
        'Can one reserve a book when a copy is on the shelf? In our design yes, then the copy moves to the hold shelf at once. Refuse a hold if the member already has the title or is already in the queue. A `LinkedHashMap<Member, Hold>` per ISBN gives the order, the check for duplicates and cancelling, all in O(1). The position in the queue, which everyone wants to see, is a walk through the list and is allowed to be.'],
      c: ['key', 'A hold first waits for a copy, then the copy waits for the person, with an end.'], on: ['hold', 'member'], f: [['hold', 'member', 'good', '3 days']], o: { mem: { l: 'QUEUE FOR 978-0134685991', c: ['Bob: C3 until Friday', 'Cem: waiting', 'Dia: waiting'], hl: [0] } }, note: 'Map<String, LinkedHashMap<String, Hold>> holds;   // ISBN → member → hold', m: ['who is next?', 'LinkedHashMap', 'copy on hold for ever'] },
    { tag: 'CONCEPT', n: 'Extending', h: 'Renewing: allowed until somebody waits',
      p: ['Extending is a new due date for the open loan, not a new loan; otherwise the statistics count twice. Rules: at most two renewals, not when somebody is waiting for the title, not when already overdue. Is the new date counted from today or from the old due date? Read the requirement: from today means that whoever extends early loses days; from the old date is more pleasant.',
        '“Somebody is waiting” needs care when several copies exist. With one person waiting and three copies on loan, must **all** three readers be refused? The strict version says yes, which is simple and explainable. The precise one refuses only as many as there are people waiting. The first one is what most libraries do; mention the second and leave it out.'],
      c: ['tip', 'Renewal changes the due date of the same loan. No second loan.'], on: ['loan'], dim: ['cat'], o: { mem: { l: 'LOAN OF ANA', c: ['due 14 May', 'renewed 1 → 28 May', 'renewed 2 → 11 June', '3rd refused'], hl: [3] } }, note: 'if (hasWaiting(isbn) || loan.renewals() == 2 || today.isAfter(loan.due())) refuse', m: ['may I keep it?', '3 conditions', 'new loan'] },
    { tag: 'SOLUTION', n: 'Fine', h: 'The fine: a pure function with borders',
      p: ['`fine(due, returned)`: 0 if returned on the due date or before, otherwise the late days times the rate, at most the cap. Three details decide: the due date itself is **not** late; days are counted with `ChronoUnit.DAYS.between(due, returned)` on `LocalDate`, not with milliseconds, because a day with a clock change has 23 hours; and the cap, since nobody should pay more than the book is worth.',
        'Should closed days count? If not, walk over the days or subtract the number of Sundays. Put it into a `FinePolicy`, as rules differ and change. The fine is created at the **return** and stored as an amount. For an open loan the current state is only shown. If the rate is raised next year, old fines must not change: again a document and not a reference, as with the price in the order line.'],
      c: ['key', 'LocalDate and DAYS.between. On the due date itself the fine is 0.'], on: ['loan'], o: { mem: { l: 'DUE 14 MAY, 5 PER DAY, CAP 100', c: ['14 May → 0', '15 May → 5', '20 May → 30', '30 June → 100'], hl: [0, 3] } }, note: 'Math.min(cap, rate * Math.max(0, DAYS.between(due, returned)))', m: ['how much?', 'pure function', 'milliseconds / 86 400 000'] },
    { tag: 'SOLUTION', n: 'Search', h: 'The catalogue: an inverted index',
      p: ['Searching with `title.contains(query)` walks through 200 000 books. The structure of every search engine is the reverse: from the **word** to the set of books, `Map<String, Set<String>>`. When adding a book, split title and authors into words, lower case, and enter the ISBN under each one. A query with two words takes both sets and builds the intersection, starting with the smaller one.',
        'For input while typing (“conc…”) use a `TreeMap` instead of a `HashMap`: `subMap(prefix, prefix + Character.MAX_VALUE)` gives all words with this beginning. Normalise accents, so that “Müller” is found with “muller”. More than this is the task of Lucene or Elasticsearch, and that is the right answer to “and ranking, typing errors, synonyms?”. The catalogue is an interface, so the exchange is possible.'],
      c: ['key', 'Inverted index: word → set of ISBNs. Two words = intersection.'], on: ['cat', 'book'], f: [['book', 'cat', 'good', 'words']], o: { mem: { l: 'INDEX', c: ['java → {1, 2, 4}', 'concurrency → {2, 3}', 'both → {2}'], hl: [2] } }, note: 'result.retainAll(index.getOrDefault(word, Set.of()))', m: ['which books?', 'intersection', 'contains() on all'] },
    { tag: 'PROBLEM', n: 'Two counters', h: 'The last copy and the third book',
      p: ['Two races exist. Two people take the same copy: at a counter with barcodes physically impossible, but with online reservations it happens. And one member borrows at two machines at the same time: each sees 2 open loans of 3 allowed, and in the end there are 4. The first concerns a **copy**, the second a **member**, so a lock per copy does not protect the limit.',
        'For one library one lock around the methods is right; there are a few loans per minute. In the database: the state of the copy with a conditional update, and for the limit lock the row of the member (`SELECT … FOR UPDATE`) or keep a counter `open_loans` with `UPDATE member SET open_loans = open_loans + 1 WHERE id = ? AND open_loans < max`. A count without a lock is **write skew**: both read, both write something different, and the rule is broken.'],
      c: ['warn', 'The loan limit belongs to the member. A lock on the copy does not protect it.'], on: ['member', 'copy'], bad: ['member'], o: { mem: { l: 'ANA: 2 OF 3', c: ['machine 1: 2 < 3 ok', 'machine 2: 2 < 3 ok', 'open loans: 4'], hl: [2] } }, note: 'UPDATE member SET open_loans = open_loans + 1 WHERE id = ? AND open_loans < 3', m: ['still allowed?', 'conditional counter', 'write skew'], hub: [['sys', 'lost-updates-write-skew']] },
    { tag: 'CONCEPT', n: 'Reminders', h: 'Reminders and expired holds: one daily job',
      p: ['Two days before the due date a reminder, on the day after a warning, and holds that were not picked up go to the next person. None of this needs a timer per loan. A job runs each morning and asks: which loans are due in two days, which holds ended yesterday? With an index on the due date (`TreeMap<LocalDate, Set<Loan>>` or a database index) this is a range query.',
        'The job must be **repeatable**: if it crashes in the middle and is started again, nobody should receive two reminders. So the message id contains loan, kind and date, as in the notification service. And it catches up: it processes “everything up to today that has not been done”, not “exactly today”, since the server may have been off yesterday.'],
      c: ['tip', '“Everything up to today that is still open”, not “exactly today”. Then a failed day is caught up.'], on: ['loan', 'hold'], note: 'dueIndex.headMap(today.plusDays(2), true)', m: ['who is late?', 'range query', 'job skipped a day'] },
    { tag: 'INTERVIEW', n: 'Tests, questions', h: 'Tests and follow-up questions',
      p: ['Go through one story with a fixed clock: three copies, four members, the last one waits; a return leads to the hold shelf; somebody else is refused this copy; the limit passes and the next one gets it. Then the borders: returned on the due date, one day later, far beyond the cap, third renewal, fourth book. Invariants after every step: an open loan exactly when `ON_LOAN`, and never an available copy while somebody is waiting for the title.',
        'The follow-ups mostly check whether book and copy are really separated.'],
      table: [['Question', 'Answer'], ['Several branches?', 'branch in the copy; hold with pick-up place; transport as a state'], ['Copy lost?', 'state `LOST`, close the loan, charge the price'], ['E-books?', 'n licences instead of n copies; end by itself, no fine'], ['DVDs, games?', '`Item` with type; rules per (member type, item type)'], ['Reference book?', 'flag in the **copy**: not for loan'], ['Most popular titles?', 'count loans by ISBN; ratio of holds to copies → buy'], ['Data protection?', 'remove the member from old loans, keep the count']],
      c: ['tip', 'Invariant: never an AVAILABLE copy while somebody is waiting for the title.'], on: ['book', 'copy', 'hold'], note: 'check(!(hasAvailable(isbn) && hasWaiting(isbn)))', m: ['—', 'one story, fixed clock', 'LocalDate.now() in the code'] },
    { tag: 'RECAP', n: 'Rules', h: 'The library on one page',
      p: ['Separate the title from the thing, record the event as an entity, and look for the next person at every return. Then all the rest is small functions: due date, fine, search. The same model carries car rental, tools in a workshop and laptops in a company.',
        'The last three cases of the module are machines: the cash machine, the vending machine, and then the shopping cart with payments as the finale.'],
      table: [['Decision', 'Reason'], ['`Book` ≠ `Copy`', 'five copies, five states'], ['`Loan` as an entity', 'history, fine, statistics'], ['rules as data per type', 'no class `Student`'], ['hold on the title', 'any copy will do'], ['return asks the queue first', 'nobody is forgotten'], ['pick-up limit', 'the copy does not wait for ever'], ['`LocalDate`, not milliseconds', 'days with 23 hours'], ['inverted index', 'search without a full scan']],
      c: ['key', 'Title, thing, event: three classes instead of one flag.'], on: ['member', 'book', 'copy', 'loan', 'hold', 'cat'], note: 'checkout → return → fine → next in the queue', m: ['3 distinctions', '—', '—'] },
  ],
  code: { title: 'JAVA', name: 'Library.java', noviz: true, note: 'Copies, loans, waiting list with a pick-up limit, renewal, fines and refusals as values. The date is a parameter.', src: `import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;

enum MemberType { STUDENT(2, 14), TEACHER(10, 30); final int max, days; MemberType(int max, int days) { this.max = max; this.days = days; } }
record Book(String isbn, String title) {}
record Member(String name, MemberType type) {}
enum State { AVAILABLE, ON_LOAN, ON_HOLD_SHELF }
class Copy { final String barcode, isbn; State state = State.AVAILABLE; Copy(String barcode, String isbn) { this.barcode = barcode; this.isbn = isbn; } }
class Loan {
    final Copy copy; final Member member; LocalDate due; LocalDate returned; int renewals;
    Loan(Copy copy, Member member, LocalDate due) { this.copy = copy; this.member = member; this.due = due; }
}
/** Without a copy the person waits; with a copy the copy waits for the person, until a date. */
class Hold { final Member member; Copy copy; LocalDate until; Hold(Member member) { this.member = member; } }

sealed interface Result {
    record Ok(String text) implements Result {}
    record Refused(String why) implements Result {}
}
interface FinePolicy { long fine(LocalDate due, LocalDate returned); }

class Library {
    static final int PICK_UP_DAYS = 3, MAX_RENEWALS = 2;
    private final Map<String, Copy> copies = new TreeMap<>();
    private final Map<String, Loan> open = new HashMap<>();                                  // barcode -> open loan
    private final List<Loan> history = new ArrayList<>();
    private final Map<String, LinkedHashMap<Member, Hold>> holds = new HashMap<>();          // ISBN -> queue
    private final FinePolicy policy;
    Library(FinePolicy policy) { this.policy = policy; }

    void add(Book b, String... barcodes) { for (String c : barcodes) copies.put(c, new Copy(c, b.isbn())); }
    private LinkedHashMap<Member, Hold> queue(String isbn) { return holds.computeIfAbsent(isbn, k -> new LinkedHashMap<>()); }
    private long loansOf(Member m) { return open.values().stream().filter(l -> l.member.equals(m)).count(); }

    synchronized Result checkout(Member m, String barcode, LocalDate today) {
        Copy c = copies.get(barcode);
        Hold h = queue(c.isbn).get(m);
        // all checks first ...
        if (c.state == State.ON_LOAN) return new Result.Refused("already on loan");
        if (c.state == State.ON_HOLD_SHELF && (h == null || h.copy != c)) return new Result.Refused("reserved for somebody else");
        if (loansOf(m) >= m.type().max) return new Result.Refused("limit of " + m.type().max + " reached");
        // ... then all changes
        Loan l = new Loan(c, m, today.plusDays(m.type().days));
        open.put(barcode, l);
        history.add(l);
        c.state = State.ON_LOAN;
        queue(c.isbn).remove(m);
        return new Result.Ok(m.name() + " has " + barcode + " until " + l.due);
    }
    synchronized Result giveBack(String barcode, LocalDate today) {
        Loan l = open.remove(barcode);
        if (l == null) return new Result.Refused("no open loan for " + barcode);
        l.returned = today;
        long fine = policy.fine(l.due, today);
        return new Result.Ok(l.member.name() + " returned " + barcode + ", fine " + fine + ", " + pass(l.copy, today));
    }
    /** A copy has become free: first ask the queue, only then back to the shelf. */
    private String pass(Copy c, LocalDate today) {
        for (Hold h : queue(c.isbn).values()) if (h.copy == null) {
            h.copy = c;
            h.until = today.plusDays(PICK_UP_DAYS);
            c.state = State.ON_HOLD_SHELF;
            return "held for " + h.member.name() + " until " + h.until;
        }
        c.state = State.AVAILABLE;
        return "back on the shelf";
    }
    synchronized Result hold(Member m, String isbn, LocalDate today) {
        if (open.values().stream().anyMatch(l -> l.member.equals(m) && l.copy.isbn.equals(isbn))) return new Result.Refused("has the book already");
        if (queue(isbn).putIfAbsent(m, new Hold(m)) != null) return new Result.Refused("is already waiting");
        Optional<Copy> free = copies.values().stream().filter(c -> c.isbn.equals(isbn) && c.state == State.AVAILABLE).findFirst();
        return new Result.Ok(free.map(c -> pass(c, today)).orElse(m.name() + " waits, position " + queue(isbn).size()));
    }
    synchronized Result renew(String barcode, LocalDate today) {
        Loan l = open.get(barcode);
        if (queue(l.copy.isbn).values().stream().anyMatch(h -> h.copy == null)) return new Result.Refused("somebody is waiting");
        if (today.isAfter(l.due)) return new Result.Refused("already overdue");
        if (l.renewals == MAX_RENEWALS) return new Result.Refused("renewed " + MAX_RENEWALS + " times already");
        l.renewals++;
        l.due = l.due.plusDays(l.member.type().days);
        return new Result.Ok("new date " + l.due);
    }
    /** Daily job: everything up to today, so a missed day is caught up. */
    synchronized List<String> expireHolds(LocalDate today) {
        List<String> out = new ArrayList<>();
        for (var q : holds.values()) {
            for (Hold h : List.copyOf(q.values())) if (h.copy != null && h.until.isBefore(today)) {
                q.remove(h.member);
                out.add(h.member.name() + " did not come: " + pass(h.copy, today));
            }
        }
        return out;
    }
    synchronized long timesLent(String isbn) { return history.stream().filter(l -> l.copy.isbn.equals(isbn)).count(); }
}

public class LibraryDemo {
    public static void main(String[] args) {
        Library lib = new Library((due, back) -> Math.min(100, 5 * Math.max(0, ChronoUnit.DAYS.between(due, back))));
        Book ej = new Book("978-0134685991", "Effective Java"), jcip = new Book("978-0321349606", "Java Concurrency in Practice");
        lib.add(ej, "E1", "E2");
        lib.add(jcip, "J1");
        Member ana = new Member("Ana", MemberType.STUDENT), bob = new Member("Bob", MemberType.STUDENT), cem = new Member("Cem", MemberType.TEACHER), dia = new Member("Dia", MemberType.STUDENT);
        LocalDate d = LocalDate.of(2026, 5, 1);
        show(lib.checkout(ana, "E1", d), lib.checkout(cem, "E2", d), lib.checkout(ana, "J1", d));
        show(lib.checkout(bob, "E1", d), lib.hold(bob, ej.isbn(), d), lib.hold(dia, ej.isbn(), d), lib.hold(bob, ej.isbn(), d), lib.hold(ana, ej.isbn(), d));
        show(lib.renew("E1", d.plusDays(10)), lib.renew("J1", d.plusDays(10)), lib.renew("J1", d.plusDays(12)), lib.renew("J1", d.plusDays(13)));
        show(lib.giveBack("E1", d.plusDays(14)), lib.checkout(cem, "E1", d.plusDays(15)));
        System.out.println("   job, 18 May: " + lib.expireHolds(LocalDate.of(2026, 5, 18)));
        System.out.println("   job, 20 May: " + lib.expireHolds(LocalDate.of(2026, 5, 20)));
        show(lib.checkout(dia, "E1", LocalDate.of(2026, 5, 20)), lib.giveBack("E2", LocalDate.of(2026, 6, 3)), lib.giveBack("E1", LocalDate.of(2026, 12, 1)), lib.giveBack("E1", LocalDate.of(2026, 12, 1)));
        System.out.println("   Effective Java was lent " + lib.timesLent(ej.isbn()) + " times");
    }
    static void show(Result... results) {
        for (Result r : results) System.out.println(switch (r) { case Result.Ok ok -> "ok " + ok.text(); case Result.Refused no -> "-- " + no.why(); });
    }
}
`, out: `ok Ana has E1 until 2026-05-15
ok Cem has E2 until 2026-05-31
ok Ana has J1 until 2026-05-15
-- already on loan
ok Bob waits, position 1
ok Dia waits, position 2
-- is already waiting
-- has the book already
-- somebody is waiting
ok new date 2026-05-29
ok new date 2026-06-12
-- renewed 2 times already
ok Ana returned E1, fine 0, held for Bob until 2026-05-18
-- reserved for somebody else
   job, 18 May: []
   job, 20 May: [Bob did not come: held for Dia until 2026-05-23]
ok Dia has E1 until 2026-06-03
ok Cem returned E2, fine 15, back on the shelf
ok Dia returned E1, fine 100, back on the shelf
-- no open loan for E1
   Effective Java was lent 3 times` },
  codes: [
    { title: 'JAVA', name: 'Catalogue.java', note: 'An inverted index: words to books, intersection for several words, prefix search with a TreeMap, accents removed.', src: `import java.text.Normalizer;
import java.util.*;

public class Catalogue {
    private final TreeMap<String, TreeSet<String>> index = new TreeMap<>();

    static List<String> words(String text) {
        String plain = Normalizer.normalize(text, Normalizer.Form.NFD).replaceAll("\\\\p{M}", "");      // ü -> u
        return Arrays.stream(plain.toLowerCase(Locale.ROOT).split("[^\\\\p{L}\\\\p{N}]+")).filter(w -> !w.isEmpty()).toList();
    }
    void add(String title, String author) {
        for (String w : words(title + " " + author)) index.computeIfAbsent(w, k -> new TreeSet<>()).add(title);
    }
    /** All words must occur; the last one may be unfinished. */
    Set<String> search(String query) {
        List<String> words = words(query);
        Set<String> result = null;
        for (int i = 0; i < words.size(); i++) {
            Set<String> hits = new TreeSet<>();
            if (i < words.size() - 1) hits.addAll(index.getOrDefault(words.get(i), new TreeSet<>()));
            else index.subMap(words.get(i), words.get(i) + Character.MAX_VALUE).values().forEach(hits::addAll);
            if (result == null) result = hits; else result.retainAll(hits);
        }
        return result == null ? Set.of() : result;
    }
    public static void main(String[] args) {
        Catalogue c = new Catalogue();
        c.add("Effective Java", "Joshua Bloch");
        c.add("Java Concurrency in Practice", "Brian Goetz");
        c.add("Concurrent Programming in Java", "Doug Lea");
        c.add("Clean Code", "Robert C. Martin");
        c.add("Java für Anfänger", "Jürgen Müller");
        for (String q : List.of("java", "java conc", "JAVA muller", "goetz", "clean java", "")) System.out.println("'" + q + "' -> " + c.search(q));
    }
}
`, out: `'java' -> [Concurrent Programming in Java, Effective Java, Java Concurrency in Practice, Java für Anfänger]
'java conc' -> [Concurrent Programming in Java, Java Concurrency in Practice]
'JAVA muller' -> [Java für Anfänger]
'goetz' -> [Java Concurrency in Practice]
'clean java' -> []
'' -> []` },
    { title: 'JAVA', name: 'Fines.java', note: 'Fines: the due date is free, days are calendar days, closed days can be left out, and a day with a clock change has 23 hours.', src: `import java.time.*;
import java.time.temporal.ChronoUnit;

public class Fines {
    static long simple(LocalDate due, LocalDate back) { return Math.min(100, 5 * Math.max(0, ChronoUnit.DAYS.between(due, back))); }
    static long openDaysOnly(LocalDate due, LocalDate back) {
        long days = due.isBefore(back) ? due.plusDays(1).datesUntil(back.plusDays(1)).filter(d -> d.getDayOfWeek() != DayOfWeek.SUNDAY).count() : 0;
        return Math.min(100, 5 * days);
    }
    static LocalDate nextOpen(LocalDate due) { return due.getDayOfWeek() == DayOfWeek.SUNDAY ? due.plusDays(1) : due; }

    public static void main(String[] args) {
        LocalDate due = LocalDate.of(2026, 5, 14);
        for (int late : new int[] {-3, 0, 1, 6, 47}) {
            LocalDate back = due.plusDays(late);
            System.out.println(back + ": " + simple(due, back) + ", without Sundays " + openDaysOnly(due, back));
        }
        System.out.println("due on a Sunday becomes " + nextOpen(LocalDate.of(2026, 5, 17)) + " (" + nextOpen(LocalDate.of(2026, 5, 17)).getDayOfWeek() + ")");

        ZoneId berlin = ZoneId.of("Europe/Berlin");
        LocalDate a = LocalDate.of(2026, 3, 28), b = LocalDate.of(2026, 3, 30);
        long millis = b.atStartOfDay(berlin).toInstant().toEpochMilli() - a.atStartOfDay(berlin).toInstant().toEpochMilli();
        System.out.println("over the clock change: DAYS.between " + ChronoUnit.DAYS.between(a, b) + ", milliseconds / 86400000 " + millis / 86_400_000);
    }
}
`, out: `2026-05-11: 0, without Sundays 0
2026-05-14: 0, without Sundays 0
2026-05-15: 5, without Sundays 5
2026-05-20: 30, without Sundays 25
2026-06-30: 100, without Sundays 100
due on a Sunday becomes 2026-05-18 (MONDAY)
over the clock change: DAYS.between 2, milliseconds / 86400000 1` },
  ],
  quiz: [
    ['Why is `boolean borrowed` in the class `Book` wrong?', ['boolean is too small', 'A library has several copies of one book', 'Books are immutable by law', 'It should be an int'], 1, 'The state belongs to the copy, the description to the book.'],
    ['A copy is returned. What is checked before it goes back to the shelf?', ['Whether somebody is waiting for the title', 'Whether the book is popular', 'Whether the member has more books', 'Nothing'], 0, 'Otherwise the first in the queue waits for ever.'],
    ['Students may borrow 3 books, teachers 10. How is this modelled?', ['With subclasses Student and Teacher', 'As data per member type', 'With if in checkout', 'With two libraries'], 1, 'Different numbers are not different behaviour.'],
  ],
  cheat: ['Book (ISBN) 1 : n Copy (barcode) 1 : n Loan.', 'Open loan: `returned == null`; it knows the member.', 'checkout: all checks, then all changes; result as a sealed type.', 'Return: close, fine, **queue first**, then the shelf.', 'Hold per ISBN: `LinkedHashMap`; pick-up limit.', 'Fine: `min(cap, rate × max(0, DAYS.between(due, back)))`.', 'Search: word → set of books; intersection; `TreeMap` for prefixes.', 'Loan limit: conditional counter on the member (write skew).'],
}),
'lld-atm': lesson({
  min: 28,
  learn: ['Model the session as a state machine that refuses wrong steps', 'Find banknotes for an amount, and know when greedy fails', 'Order the steps of a withdrawal so that no money disappears', 'Recover after a power cut with a journal', 'Protect the PIN and block the card after three attempts', 'Separate hardware, bank and logic by interfaces'],
  met: ['Question', 'Answer in', 'Risk'],
  boxes: [['card', 'Card + PIN', 'user', 'who is it?'], ['atm', 'Atm', 'server', 'state machine'], ['cash', 'Cassettes', 'layers', '2000, 500, 200, 100'], ['bank', 'Bank', 'db', 'balance, holds'], ['hw', 'Dispenser', 'cut', 'hardware'], ['log', 'Journal', 'doc', 'every step']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'CASSETTES', c: ['500 × 1', '200 × 4', '100 × 0'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Design an ATM”: two systems that must agree',
      p: ['Insert the card, enter the PIN, choose an amount, take the money. Behind it are two worlds: the **account** in a computer far away, and **paper** in a box that can jam. If the account is debited and no money comes out, the customer calls. If money comes out and the account is not debited, the bank pays. There is no common transaction between a database and a stack of banknotes.',
        'So the exercise has three cores: a **state machine** for the dialogue, an **algorithm** for the banknotes, and the **order of the steps** with recovery after a failure. Many candidates spend 30 minutes on the first one because it is in every book on the state pattern. Plan your time so that the third gets some, because that is where the interviewer hears whether you have thought about real systems.'],
      c: ['key', 'Account and paper cannot be changed in one transaction. The order of the steps decides who loses.'], on: ['atm', 'bank', 'hw'], note: 'debit → dispense   or   dispense → debit ?', m: ['what if the power fails?', '—', 'money lost'], hub: [['sys', 'lld-atm']] },
    { tag: 'CONCEPT', n: 'Scope', h: 'Scope and the three interfaces to the outside',
      p: ['Ask: only withdrawals, or also balance and deposits? Which notes? May the customer choose the notes? Daily limit? Several accounts per card? Our scope: withdrawal and balance, notes of 2000, 500, 200 and 100, a daily limit per card, three PIN attempts. Deposits are the same thing mirrored, with a counter for notes as additional hardware; mention that and leave it out.',
        'Three interfaces separate the logic from the outside: `Bank` (check PIN, reserve, commit, release), `Dispenser` (give out notes, reports how many really came out), `Journal` (append a line that survives a power cut). With fakes for these three, the whole machine can be tested in milliseconds, including a jam in the middle of a payout. Without them you would need a machine in the test.'],
      table: [['Interface', 'Methods'], ['`Bank`', '`verify(card, pin)`, `hold(card, amount)`, `commit(id)`, `release(id)`'], ['`Dispenser`', '`dispense(notes)` → really given'], ['`Journal`', '`append(entry)`, `unfinished()`'], ['`Atm`', '`insert`, `pin`, `withdraw`, `cancel`']],
      c: ['tip', 'Bank, dispenser and journal are interfaces. A fake dispenser may jam on command.'], on: ['bank', 'hw', 'log'], note: 'new Atm(bank, dispenser, journal, clock)', m: ['what is outside?', '3 interfaces', 'hardware in the logic'] },
    { tag: 'SOLUTION', n: 'States', h: 'Which button may do what, and when',
      p: ['`IDLE` → card → `PIN_ENTRY` → right PIN → `MENU` → amount → `DISPENSING` → `IDLE`. In each state only certain events are permitted: whoever presses “withdraw” without a card gets an error, not a `NullPointerException`. `cancel` is allowed everywhere except during `DISPENSING`. The card comes back **before** the money, because otherwise people take the cash and forget the card.',
        'Two ways to write it. An `enum State` with a check at the beginning of each method: short, everything visible in one file. Or the **state pattern**: an interface with a method per event and one class per state; each class only contains what is allowed there. With four states and five events the enum is easier to read. Say which one you would choose and when you would change: when states carry a lot of behaviour of their own.'],
      c: ['key', 'State × event is a table. Everything that is not in it is refused.'], on: ['card', 'atm'], f: [['card', 'atm', 'good', 'insert']], o: { mem: { l: 'SESSION', c: ['IDLE', 'PIN_ENTRY', 'MENU', 'DISPENSING'], hl: [1] } }, note: 'expect(State.MENU);   // first line of withdraw()', m: ['is it allowed?', 'state × event', 'if (card != null)'] },
    { tag: 'CONCEPT', n: 'PIN', h: 'The PIN: checked by the bank, counted by the bank',
      p: ['The machine never knows the right PIN. It encrypts the input inside the keypad hardware and sends it to the bank, which answers yes or no. The **counter** of wrong attempts is at the bank too: if the machine counted, a thief would have three attempts at every machine in the city. After the third the card is blocked; the machine may keep it.',
        'In Java: the PIN is a `char[]`, not a `String`, as an array can be overwritten after use while a `String` stays in memory until the garbage collector comes, and can appear in a heap dump. It must never be in a log, nor in `toString()` of a record. This is a small detail, but the interviewer notices it. Compare hashes with `MessageDigest.isEqual`, which always takes equally long.'],
      c: ['warn', 'The bank counts the wrong attempts. Otherwise every machine offers three new ones.'], on: ['card', 'bank'], f: [['atm', 'bank', 'good', 'verify']], o: { mem: { l: 'WRONG ATTEMPTS (AT THE BANK)', c: ['machine A: 1', 'machine B: 2', 'machine A: 3 → blocked'], hl: [2] } }, note: 'try { bank.verify(card, pin); } finally { Arrays.fill(pin, \'0\'); }', m: ['is it you?', 'bank counts', 'PIN in the log'] },
    { tag: 'PROBLEM', n: 'Greedy fails', h: '800 from one 500 and four 200s',
      p: ['Largest note first is the usual answer: 800 = 500 + 200 + … and 100 is missing, because that cassette is empty. Greedy says “impossible”, although 4 × 200 would do. With full cassettes and notes of 100, 200, 500, 2000 greedy is always right; with **limited** notes, or without the smallest one, it is not. The same holds for unusual sets: 6 from {1, 3, 4} is 4 + 1 + 1 for greedy and 3 + 3 in truth.',
        'Many solutions use the **chain of responsibility** here: a handler for 2000 passes the rest on to the one for 500, and so on. It looks nice and contains exactly this error, because no handler can take back its decision. The pattern describes the structure, not the correctness. If the interviewer asks for the chain, show it, and say the example with 800.'],
      c: ['warn', 'Limited notes: greedy may say “impossible” although a combination exists.'], on: ['cash'], bad: ['cash'], o: { mem: { l: 'WANTED 800', c: ['500 × 1 → rest 300', '200 × 1 → rest 100', '100 × 0 → stuck', 'better: 200 × 4'], hl: [2, 3] } }, note: 'greedy: 500 + 200 + ? ✗      right: 200 + 200 + 200 + 200 ✓', m: ['which notes?', 'not greedy', 'chain cannot go back'] },
    { tag: 'SOLUTION', n: 'Notes', h: 'Dynamic programming with limited notes',
      p: ['Divide everything by 100: the amount becomes at most a few hundred units. `best[a]` is the smallest number of notes for the amount `a`. For each denomination go through the amounts and try 0 to `count` notes of it, remembering how many were used. The cost is amount × total number of possible notes per step, here some ten thousand operations; for a machine that is nothing.',
        'Alternatively backtracking: take as many of the largest as possible, then one fewer, and so on, until the rest works out. With four denominations it is quick and only ten lines, and the first solution found is the one closest to greedy, though not always the one with the fewest notes. “Fewest notes” is moreover only **one** goal: a machine that is running out of 100s would rather keep them. Therefore the choice is a strategy.'],
      c: ['key', 'Small units, limited counts: DP over the amount, with the number of notes used.'], on: ['cash', 'atm'], f: [['atm', 'cash', 'good', 'plan(800)']], o: { mem: { l: 'PLAN(800)', c: ['500 × 0', '200 × 4', '4 notes'], hl: [1] } }, note: 'best[a] = min over k ≤ count of best[a - k * note] + k', m: ['fewest notes?', 'bounded DP', 'amount not / 100'] },
    { tag: 'SOLUTION', n: 'The order', h: 'Hold, dispense, commit',
      p: ['Debit first, then pay out: if the notes jam, the customer has lost money until somebody corrects it. Pay out first, then debit: if the connection breaks, the bank has lost it, and people discover this trick quickly. The solution is the third step from the last lessons: **reserve** the amount (`hold`), pay out, then `commit` the hold. If the payout fails, `release`.',
        'Before the hold, plan the notes: an amount that the machine cannot pay should never reach the bank. After the hold the amount is no longer available to a second machine, so nobody can withdraw the same balance twice at the same time. The hold has an end at the bank, such as 10 minutes; if the machine disappears from the network for ever, somebody has to decide, and that is what the journal is for.'],
      table: [['Step', 'Failure afterwards', 'Consequence'], ['1 plan notes', '—', 'nothing has happened'], ['2 hold', 'machine dies', 'hold ends or is released'], ['3 dispense', 'jam', '`release`, or commit the part'], ['4 commit', 'network gone', 'journal: repeat later']],
      c: ['key', 'Plan → hold → dispense → commit. Repeat the commit until it has arrived.'], on: ['bank', 'hw', 'atm'], f: [['atm', 'bank', 'good', 'hold'], ['atm', 'hw', 'good', 'notes']], note: 'String id = bank.hold(card, amount); int given = dispenser.dispense(plan); bank.commit(id, given);', m: ['who loses?', 'nobody', 'debit first'] },
    { tag: 'PROBLEM', n: 'Power cut', h: 'The light goes out in the middle: the journal',
      p: ['The machine restarts. Was the money paid out? Nobody knows any more, unless it was written down. So **before** each step with an effect, an entry goes into a file that survives: `HELD id amount`, `DISPENSING id`, `DISPENSED id given`, `COMMITTED id`. This is a write-ahead log, as in every database. After the start the machine reads the unfinished entries and completes them.',
        '`HELD` without `DISPENSING`: nothing came out, release. `DISPENSED` without `COMMITTED`: repeat the commit, with the same id, so that a second time does no harm. The only unclear case is `DISPENSING` without an answer: the hardware was at work. Here no program helps; the notes in the cassettes are counted against the journal. So the design makes the unclear window as small as possible and **visible**.'],
      c: ['key', 'Write before you act. After the restart the last entry says what is still to be done.'], on: ['log', 'atm'], bad: ['hw'], o: { mem: { l: 'LAST ENTRY → ACTION', c: ['HELD → release', 'DISPENSING → count by hand', 'DISPENSED → commit again'], hl: [1] } }, note: 'journal.append("DISPENSING " + id); dispenser.dispense(plan); journal.append("DISPENSED " + id);', m: ['what was the last step?', 'write-ahead log', 'state only in memory'] },
    { tag: 'CONCEPT', n: 'Part of it', h: 'Three of four notes: commit what was given',
      p: ['Hardware has more than “yes” and “no”: of four notes three came out, then a jam. Sensors count what has passed. So `dispense` does not return a `boolean` but the **number actually given**, and the commit gets this amount: `commit(id, 600)` debits 600 and releases 200. The machine then goes out of service, because the next customer would meet the same jam.',
        'And if the customer does not take the notes? After 30 seconds the machine pulls them in again, into a separate box, since nobody can be sure how many are still there. The account is **not** credited automatically; the bank counts first. If it were credited, one could take two notes from the middle of the bundle and get the full amount back. This was a real fraud, and the example shows why “undo” in the physical world is not a method call.'],
      c: ['warn', 'dispense() reports how much came out. A boolean cannot describe a jam.'], on: ['hw', 'bank'], bad: ['cash'], o: { mem: { l: 'PLAN 200 × 4', c: ['given 3 = 600', 'commit(id, 600)', 'machine: OUT_OF_SERVICE'], hl: [0] } }, note: 'long given = dispenser.dispense(plan);   // 0 … amount', m: ['how much came out?', 'a number', 'boolean success'] },
    { tag: 'CONCEPT', n: 'Limits', h: 'Limits: at the bank, not at the machine',
      p: ['The daily limit applies to the card, not to the machine; so the bank checks it together with the balance in **one** atomic step: `UPDATE account SET held = held + ? WHERE id = ? AND balance - held >= ?`. This is `available = onHand − reserved` from the inventory lesson with other names. The machine has only its own limits: 40 notes per payout because the slot is not wider, and multiples of 100.',
        'Errors have an order, too: first check what the machine knows itself (multiple of 100, notes there), and only then ask the bank. Error messages must not reveal too much: “card blocked” is fine for the owner, but the balance does not belong on a receipt that lies around. And whoever types the amount wrong gets the alternatives: “500 or 700 is possible” comes straight out of the DP table.'],
      c: ['tip', 'The DP table also knows the nearest payable amounts. Offer them instead of “not possible”.'], on: ['bank', 'atm'], note: 'balance - held >= amount && today + amount <= dailyLimit', m: ['how much may I?', 'bank decides', 'limit per machine'] },
    { tag: 'TRADE-OFF', n: 'Patterns', h: 'Which patterns, and which ones not',
      p: ['State (dialogue), strategy (choice of notes), adapter (hardware), and command, if each transaction becomes an object with `execute` and an entry in the journal: `Withdraw`, `Balance`, `Deposit`, `Transfer`. The command earns its place as soon as there are several types of transaction, as the session then only knows `Transaction` and not a method for each. With one type it is an empty shell.',
        'Do not use a **singleton** for the `Atm`: one machine per program is right, but `Atm.getInstance()` makes tests impossible that need a fresh machine with other cassettes. The constructor with its interfaces is enough; the `main` method creates exactly one. In an interview it is a good sign when you leave a pattern out and can say why.'],
      table: [['Pattern', 'Where', 'Verdict'], ['State', 'dialogue', 'enum is enough here'], ['Strategy', 'choice of notes', 'yes, goals differ'], ['Chain', 'notes', 'cannot go back'], ['Command', 'transactions', 'from two types on'], ['Singleton', '`Atm`', 'no, hinders tests']],
      c: ['tip', 'One machine per program: create it once in main, no getInstance().'], on: ['atm', 'cash'], dim: ['log'], note: 'sealed interface Transaction permits Withdraw, Balance, Transfer {}', m: ['which one?', 'with a reason', 'pattern for its own sake'] },
    { tag: 'INTERVIEW', n: 'Tests, questions', h: 'Tests and follow-up questions',
      p: ['Notes: compare the DP with trying everything for random cassettes; the sum must be right, no cassette negative, and the number minimal. Session: each event in each state, a small table with 4 × 5 entries. Failures: a fake dispenser that jams after k notes, and a “crash” after each journal entry, followed by a restart with the same journal. After that must hold: **money given = money debited**, and no hold remains.',
        'This last sentence is the invariant of the whole machine. If you test it with a crash at each point, you have shown more than most candidates.'],
      table: [['Question', 'Answer'], ['Two cards, one account, two machines?', 'the hold at the bank is atomic'], ['Machine offline?', 'no withdrawals, or a small limit with a later booking'], ['Refill?', 'mode `MAINTENANCE`, count, entry in the journal'], ['Contactless?', 'another `CardReader`; the session stays the same'], ['Foreign currency?', 'rate fixed at the hold, shown before confirming'], ['Notes almost gone?', 'event below a threshold; strategy spares the 100s'], ['Many machines?', 'each one independent; journals are sent to the centre']],
      c: ['tip', 'Crash after every journal entry, restart, check: given = debited.'], on: ['atm', 'hw', 'log', 'bank'], note: 'for (int crashAt = 0; crashAt < steps; crashAt++) { run until crash; restart; checkEq(given, debited); }', m: ['—', 'crash at each point', 'only the good case'] },
    { tag: 'RECAP', n: 'Rules', h: 'The ATM on one page',
      p: ['The dialogue is a table, the notes are a small DP, and the money is a hold with a journal. You have now seen the triple “reserve, act, confirm” for seats, stock, drivers and money; the machine adds the honest treatment of the moment at which nobody knows what has happened.',
        'The vending machine, next, looks like the little brother of this one, but turns the money around: there the customer pays in, and the change becomes the problem.'],
      table: [['Decision', 'Reason'], ['state × event table', 'wrong steps are refused'], ['bank counts PIN attempts', 'not three per machine'], ['bounded DP instead of greedy', '800 = 4 × 200'], ['plan → hold → dispense → commit', 'nobody loses'], ['journal before the act', 'restart knows the last step'], ['`dispense` returns an amount', 'jam in the middle'], ['same id on repetition', 'commit twice does no harm'], ['interfaces for the hardware', 'jam on command']],
      c: ['key', 'Hold, journal, dispense, journal, commit.'], on: ['card', 'atm', 'cash', 'bank', 'hw', 'log'], note: 'given == debited, whatever happens', m: ['3 cores', '—', '—'] },
  ],
  code: { title: 'JAVA', name: 'AtmDemo.java', noviz: true, note: 'State machine, note planning with a bounded DP, hold/commit and a journal. At the end the machine “crashes” after every possible step and restarts: what was given always equals what was debited, or the case is reported for counting.', src: `import java.util.*;

interface Bank { boolean verify(String card, char[] pin); String hold(String card, long amount); void commit(String id, long given); void release(String id); }
interface Dispenser { long dispense(SortedMap<Integer, Integer> notes); }          // returns what really came out
class Refused extends RuntimeException { Refused(String why) { super(why); } }

class NotePlanner {
    /** Fewest notes with limited counts; empty if impossible. best[a] = notes needed for a units of 100. */
    static Optional<SortedMap<Integer, Integer>> plan(long amount, Map<Integer, Integer> cassettes) {
        if (amount <= 0 || amount % 100 != 0) return Optional.empty();
        int units = (int) (amount / 100), none = Integer.MAX_VALUE / 2;
        List<Integer> notes = new ArrayList<>(new TreeMap<>(cassettes).descendingKeySet());
        int[] best = new int[units + 1];
        Arrays.fill(best, none);
        best[0] = 0;
        int[][] used = new int[notes.size()][units + 1];
        for (int n = 0; n < notes.size(); n++) {
            int size = notes.get(n) / 100, count = cassettes.get(notes.get(n));
            int[] next = best.clone();
            for (int a = size; a <= units; a++)
                for (int k = 1; k <= count && k * size <= a; k++)
                    if (best[a - k * size] + k < next[a]) { next[a] = best[a - k * size] + k; used[n][a] = k; }
            best = next;
        }
        if (best[units] >= none) return Optional.empty();
        SortedMap<Integer, Integer> plan = new TreeMap<>(Comparator.reverseOrder());
        for (int n = notes.size() - 1, a = units; n >= 0; n--) {
            if (used[n][a] > 0) plan.put(notes.get(n), used[n][a]);
            a -= used[n][a] * notes.get(n) / 100;
        }
        return Optional.of(plan);
    }
}
class Atm {
    enum State { IDLE, PIN_ENTRY, MENU, OUT_OF_SERVICE }
    private final Bank bank; private final Dispenser dispenser; private final List<String> journal; private final Map<Integer, Integer> cassettes;
    private State state = State.IDLE; private String card;
    Atm(Bank bank, Dispenser dispenser, List<String> journal, Map<Integer, Integer> cassettes) {
        this.bank = bank; this.dispenser = dispenser; this.journal = journal; this.cassettes = new TreeMap<>(cassettes);
    }
    private void expect(State s) { if (state != s) throw new Refused("not possible in " + state); }
    State state() { return state; }
    void insert(String card) { expect(State.IDLE); this.card = card; state = State.PIN_ENTRY; }
    boolean pin(char[] pin) {
        expect(State.PIN_ENTRY);
        try {
            boolean ok = bank.verify(card, pin);
            if (ok) state = State.MENU;
            return ok;
        } finally { Arrays.fill(pin, '0'); }
    }
    void eject() { if (state != State.OUT_OF_SERVICE) state = State.IDLE; card = null; }
    String withdraw(long amount) {
        expect(State.MENU);
        var plan = NotePlanner.plan(amount, cassettes).orElseThrow(() -> new Refused("cannot pay " + amount));   // before asking the bank
        String id = bank.hold(card, amount);
        journal.add("HELD " + id);
        journal.add("DISPENSING " + id);                                   // written before acting
        long given = dispenser.dispense(plan);
        journal.add("DISPENSED " + id + " " + given);
        bank.commit(id, given);
        journal.add("COMMITTED " + id);
        plan.forEach((note, n) -> cassettes.merge(note, -n, Integer::sum));
        eject();
        if (given < amount) state = State.OUT_OF_SERVICE;
        return plan + (given < amount ? " but only " + given + " came out" : "");
    }
    /** After a restart: the last entry of each transaction says what is left to do. */
    static List<String> recover(List<String> journal, Bank bank) {
        Map<String, String[]> last = new LinkedHashMap<>();
        for (String line : journal) { String[] p = line.split(" "); last.put(p[1], p); }
        List<String> manual = new ArrayList<>();
        last.forEach((id, p) -> {
            switch (p[0]) {
                case "HELD" -> { bank.release(id); journal.add("COMMITTED " + id); }
                case "DISPENSED" -> { bank.commit(id, Long.parseLong(p[2])); journal.add("COMMITTED " + id); }
                case "DISPENSING" -> manual.add(id);                      // the hardware was at work: count the notes
                default -> { }
            }
        });
        return manual;
    }
}
class FakeBank implements Bank {
    long balance = 5000, held; int wrong, n; boolean blocked;
    private final Map<String, Long> holds = new HashMap<>();
    public boolean verify(String card, char[] pin) {
        if (blocked) throw new Refused("card is blocked");
        if (Arrays.equals(pin, "4711".toCharArray())) { wrong = 0; return true; }
        if (++wrong == 3) blocked = true;                                  // counted here, not in the machine
        return false;
    }
    public String hold(String card, long amount) {
        if (balance - held < amount) throw new Refused("not enough money");
        held += amount;
        holds.put("T" + ++n, amount);
        return "T" + n;
    }
    public void commit(String id, long given) { Long h = holds.remove(id); if (h != null) { held -= h; balance -= given; } }   // twice does no harm
    public void release(String id) { commit(id, 0); }
}

public class AtmDemo {
    public static void main(String[] args) {
        System.out.println("800:  " + NotePlanner.plan(800, Map.of(500, 1, 200, 4, 100, 0)) + "\\n600:  " + NotePlanner.plan(600, Map.of(500, 1, 200, 4, 100, 0))
            + "\\n900:  " + NotePlanner.plan(900, Map.of(500, 1, 200, 4, 100, 0)) + "\\n300:  " + NotePlanner.plan(300, Map.of(500, 1, 200, 4, 100, 0)));

        FakeBank bank = new FakeBank();
        long[] jamAfter = {Long.MAX_VALUE};
        Dispenser d = notes -> Math.min(jamAfter[0], notes.entrySet().stream().mapToLong(e -> (long) e.getKey() * e.getValue()).sum());
        Atm atm = new Atm(bank, d, new ArrayList<>(), Map.of(2000, 1, 500, 1, 200, 10, 100, 0));
        attempt(() -> atm.withdraw(100));
        atm.insert("ana");
        System.out.println("PIN 1234: " + atm.pin("1234".toCharArray()) + ", PIN 4711: " + atm.pin("4711".toCharArray()));
        attempt(() -> atm.withdraw(100));
        attempt(() -> atm.withdraw(800));
        login(atm);
        attempt(() -> atm.withdraw(4000));
        jamAfter[0] = 400;
        attempt(() -> atm.withdraw(1000));
        System.out.println("machine " + atm.state() + ", balance " + bank.balance + ", held " + bank.held);

        int right = 0, count = 0, points = 6;
        for (int crashAt = 0; crashAt < points; crashAt++) {
            FakeBank b = new FakeBank();
            List<String> journal = new ArrayList<>();
            long[] given = {0};
            int[] step = {0};
            int stop = crashAt;
            Runnable tick = () -> { if (step[0]++ == stop) throw new Error("power cut"); };
            Bank slow = new Bank() {
                public boolean verify(String c, char[] p) { return b.verify(c, p); }
                public String hold(String c, long a) { return b.hold(c, a); }
                public void commit(String id, long g) { tick.run(); b.commit(id, g); tick.run(); }
                public void release(String id) { b.release(id); }
            };
            List<String> disk = new AbstractList<>() {
                public String get(int i) { return journal.get(i); }
                public int size() { return journal.size(); }
                public boolean add(String s) { journal.add(s); if (!s.startsWith("COMMITTED")) tick.run(); return true; }
            };
            Atm m = new Atm(slow, plan -> { given[0] = 800; return 800; }, disk, Map.of(200, 10));
            login(m);
            try { m.withdraw(800); } catch (Error e) { /* everything in memory is gone, journal and bank remain */ }
            List<String> manual = Atm.recover(journal, b);
            if (!manual.isEmpty()) count++; else if (5000 - b.balance == given[0] && b.held == 0) right++;
        }
        System.out.println("crash at " + points + " points: given = debited " + right + ", to be counted by hand " + count);
    }
    static void login(Atm atm) { atm.insert("ana"); atm.pin("4711".toCharArray()); }
    static void attempt(java.util.function.Supplier<String> s) {
        try { System.out.println("ok " + s.get()); } catch (Refused r) { System.out.println("-- " + r.getMessage()); }
    }
}
`, out: `800:  Optional[{200=4}]
600:  Optional[{200=3}]
900:  Optional[{500=1, 200=2}]
300:  Optional.empty
-- not possible in IDLE
PIN 1234: false, PIN 4711: true
-- cannot pay 100
ok {200=4}
-- cannot pay 4000
ok {200=5} but only 400 came out
machine OUT_OF_SERVICE, balance 3800, held 0
crash at 6 points: given = debited 5, to be counted by hand 1` },
  codes: [
    { title: 'JAVA', name: 'Greedy.java', noviz: true, note: 'How often does greedy fail with limited notes? Compared with trying all combinations.', src: `import java.util.*;

public class Greedy {
    static final int[] NOTES = {2000, 500, 200, 100};
    /** The chain of responsibility in one loop: each handler takes what it can and passes on the rest. */
    static int greedy(int amount, int[] count) {
        int used = 0;
        for (int i = 0; i < NOTES.length; i++) {
            int k = Math.min(count[i], amount / NOTES[i]);
            amount -= k * NOTES[i];
            used += k;
        }
        return amount == 0 ? used : -1;
    }
    /** Backtracking: one note fewer of the large ones if the rest does not work out. */
    static int fewest(int amount, int[] count, int i) {
        if (amount == 0) return 0;
        if (i == NOTES.length) return -1;
        int best = -1;
        for (int k = Math.min(count[i], amount / NOTES[i]); k >= 0; k--) {
            int rest = fewest(amount - k * NOTES[i], count, i + 1);
            if (rest >= 0 && (best < 0 || rest + k < best)) best = rest + k;
        }
        return best;
    }
    public static void main(String[] args) {
        System.out.println("800 from 1x500, 4x200, 0x100: greedy " + greedy(800, new int[] {0, 1, 4, 0}) + ", right " + fewest(800, new int[] {0, 1, 4, 0}, 0));
        System.out.println("800 with full cassettes:      greedy " + greedy(800, new int[] {9, 9, 9, 9}) + ", right " + fewest(800, new int[] {9, 9, 9, 9}, 0));
        for (int hundreds : new int[] {5, 1, 0}) {
            int possible = 0, missed = 0;
            for (int amount = 100; amount <= 3000; amount += 100) {
                int[] c = {1, 3, 6, hundreds};
                int right = fewest(amount, c, 0);
                if (right < 0) continue;
                possible++;
                if (greedy(amount, c) != right) missed++;
            }
            System.out.println(hundreds + " notes of 100: " + possible + " amounts possible, greedy fails for " + missed);
        }
    }
}
`, out: `800 from 1x500, 4x200, 0x100: greedy -1, right 4
800 with full cassettes:      greedy 3, right 3
5 notes of 100: 30 amounts possible, greedy fails for 0
1 notes of 100: 30 amounts possible, greedy fails for 0
0 notes of 100: 28 amounts possible, greedy fails for 10` },
    { title: 'JAVA', name: 'StatePattern.java', note: 'The dialogue as a state pattern with an enum whose constants override only what is allowed. Everything else is refused in one place.', src: `import java.util.*;

public class StatePattern {
    enum State {
        IDLE { State insert(Session s, String card) { s.card = card; return PIN_ENTRY; } },
        PIN_ENTRY {
            State pin(Session s, String pin) { return pin.equals("4711") ? MENU : ++s.wrong == 3 ? SWALLOWED : PIN_ENTRY; }
            State cancel(Session s) { return s.end(); }
        },
        MENU {
            State withdraw(Session s, int amount) { s.log.add("card back, then " + amount); return s.end(); }
            State cancel(Session s) { return s.end(); }
        },
        SWALLOWED;
        State insert(Session s, String card) { return no("insert"); }
        State pin(Session s, String pin) { return no("pin"); }
        State withdraw(Session s, int amount) { return no("withdraw"); }
        State cancel(Session s) { return no("cancel"); }
        private State no(String event) { throw new IllegalStateException(event + " in " + this); }
    }
    static class Session {
        String card; int wrong; final List<String> log = new ArrayList<>();
        State end() { card = null; wrong = 0; return State.IDLE; }
    }
    public static void main(String[] args) {
        Session s = new Session();
        State now = State.IDLE;
        now = now.insert(s, "ana"); System.out.print(now + " ");
        now = now.pin(s, "0000");   System.out.print(now + " ");
        now = now.pin(s, "4711");   System.out.print(now + " ");
        now = now.withdraw(s, 800); System.out.println(now + " " + s.log);
        try { now.withdraw(s, 100); } catch (IllegalStateException e) { System.out.println("refused: " + e.getMessage()); }

        now = now.insert(s, "thief");
        for (String guess : List.of("1111", "2222", "3333")) now = now.pin(s, guess);
        System.out.println("after three guesses: " + now);
        int allowed = 0;
        for (State st : State.values()) {
            List<Runnable> events = List.of(() -> st.insert(new Session(), "x"), () -> st.pin(new Session(), "4711"), () -> st.withdraw(new Session(), 1), () -> st.cancel(new Session()));
            for (Runnable e : events) try { e.run(); allowed++; } catch (IllegalStateException x) { /* refused */ }
        }
        System.out.println("state x event: " + allowed + " of " + State.values().length * 4 + " combinations are allowed");
    }
}
`, out: `PIN_ENTRY PIN_ENTRY MENU IDLE [card back, then 800]
refused: withdraw in IDLE
after three guesses: SWALLOWED
state x event: 5 of 16 combinations are allowed` },
  ],
  quiz: [
    ['One 500, four 200s, no 100. Can the machine pay 800?', ['No, greedy ends with a rest of 100', 'Yes, with four 200s', 'Only 700', 'Only with a 2000'], 1, 'Greedy takes the 500 first and cannot go back; the DP finds 4 × 200.'],
    ['In which order are the steps of a withdrawal?', ['Debit, dispense', 'Dispense, debit', 'Plan notes, hold, dispense, commit', 'Hold, plan, commit, dispense'], 2, 'The hold can be released if nothing comes out.'],
    ['After a restart the last journal entry is DISPENSED T7 800. What is to be done?', ['Release the hold', 'Commit T7 again', 'Pay out again', 'Nothing'], 1, 'The money is out; the commit with the same id does no harm if repeated.'],
  ],
  cheat: ['Session: IDLE → PIN_ENTRY → MENU → IDLE; card before money.', 'The bank checks the PIN and counts attempts; PIN as `char[]`, overwrite it.', 'Notes: DP over amount / 100 with limited counts; greedy misses 800 = 4 × 200.', 'Plan → hold → journal → dispense → journal → commit.', '`dispense` returns the amount that came out.', 'Restart: HELD → release, DISPENSED → commit, DISPENSING → count.', 'Commit is idempotent by transaction id.', 'Invariant: given = debited, tested with a crash at each step.'],
}),
'lld-vending-machine': lesson({
  min: 27,
  learn: ['Turn the machine into states and events, and draw the table', 'Compare enum, state pattern and sealed types for the same machine', 'Give change from the coins that are really there', 'Refuse a sale before the coin drops if change is impossible', 'Handle a product that gets stuck, a power cut and a cancelled purchase', 'Keep the money invariant: in = sales + change + credit'],
  met: ['Question', 'Answer in', 'Risk'],
  boxes: [['cust', 'Customer', 'user', 'coins, choice'], ['vm', 'VendingMachine', 'server', 'state machine'], ['slots', 'Slots', 'grid', 'A1 … C4: price, count'], ['coins', 'Coin store', 'dollar', 'tubes per coin'], ['motor', 'Motor + sensor', 'cut', 'did it fall?'], ['admin', 'Service', 'key', 'refill, prices']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'COIN TUBES', c: ['200 × 0', '100 × 2', '50 × 1', '20 × 3', '10 × 0'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Design a vending machine”: small, therefore precise',
      p: ['Insert coins, press A3, a bar of chocolate falls, change comes out. Everybody has used one, so the interviewer hardly has to explain anything and can watch **how** you work: do you list states and events before you write code? Do you ask what happens when there is no change? Do you notice that the coins inserted become part of the change?',
        'It is the standard question about the state pattern, and many answers consist only of that: five classes with `throw new UnsupportedOperationException()`. The pattern is the frame. The content is a machine whose money must be right even if the chocolate gets stuck. Compared with the cash machine there is no bank and no journal at a third party: all truth lies in the box itself.'],
      c: ['key', 'List states and events first. The code is then the transcript of a table.'], on: ['cust', 'vm'], note: 'coin(100) → select("A3") → product + change 20', m: ['what may happen when?', '—', 'five empty classes'], hub: [['sys', 'lld-vending-machine']] },
    { tag: 'CONCEPT', n: 'Scope', h: 'Questions and the events of the machine',
      p: ['Ask: only coins, or also notes and cards? Which coins? Choose first or pay first? May one buy a second product with the rest of the credit? Does the machine give change, and what if it cannot? Who refills? Our scope: coins of 10, 20, 50, 100, 200; pay first, then choose; the rest comes back at once; refilling through a service mode; card as an extension at the end.',
        'Now collect the **events**: `coin(c)`, `select(slot)`, `cancel()`, from the inside `dropped()` and `stuck()`, and for the service `open()`, `close()`. The inner events are the ones usually forgotten. They exist because the motor takes two seconds, and in these two seconds the customer presses other buttons. If your `select` does everything in one method call, you have assumed that hardware is infinitely fast.'],
      table: [['Event', 'From', 'Meaning'], ['`coin(c)`', 'customer', 'credit rises'], ['`select(slot)`', 'customer', 'check, start the motor'], ['`cancel()`', 'customer', 'coins back'], ['`dropped()`', 'sensor', 'sale completed'], ['`stuck()`', 'sensor (time over)', 'refund'], ['`open()`, `close()`', 'service', 'refill']],
      c: ['tip', 'The sensor sends events too: dropped and stuck. The motor takes time.'], on: ['cust', 'motor', 'admin'], note: 'select → motor.start()  …  2 s …  dropped()', m: ['who triggers what?', '7 events', 'infinitely fast hardware'] },
    { tag: 'SOLUTION', n: 'States', h: 'Four states are enough',
      p: ['`IDLE` (no credit), `CREDIT` (coins inserted), `VENDING` (motor running), `SERVICE` (door open). Do not make a state “sold out”: that is a property of a **slot**, since A3 can be empty while B1 is full. A state is what changes the reaction to *all* events. A good check: if two states react identically to every event, they are one; `NO_CHANGE` is a hint on the display, not a state.',
        '`CREDIT` differs from `IDLE` only through credit > 0. One could derive it, and for a program with a few lines that would be fine. I keep it, because the table is then complete and readable. For every empty cell of the table one decides: ignore, refuse with a message, or give the coin back. A coin inserted during `VENDING` must not disappear: it falls through into the return tray.'],
      table: [['', 'coin', 'select', 'cancel', 'dropped / stuck'], ['IDLE', '→ CREDIT', 'show price', '—', '—'], ['CREDIT', 'credit + c', '→ VENDING or refuse', '→ IDLE, coins back', '—'], ['VENDING', 'coin falls through', 'ignore', 'ignore', '→ IDLE'], ['SERVICE', 'falls through', 'ignore', 'ignore', '—']],
      c: ['key', '“Sold out” belongs to the slot, not to the machine.'], on: ['vm'], o: { mem: { l: 'STATES', c: ['IDLE', 'CREDIT', 'VENDING', 'SERVICE'], hl: [1] } }, note: 'every cell of the table has an answer, even “ignore”', m: ['which states?', '4 × 7 table', 'SOLD_OUT as a state'] },
    { tag: 'TRADE-OFF', n: 'Three ways', h: 'Enum, state pattern, or sealed types',
      p: ['**Enum + switch**: `switch (state)` in each method; short, all together; it becomes confusing with many states. **State pattern**: an interface `State` with all events, one class per state, refusing by default; a new state is a new class, but the transitions are spread out. **Sealed types**: states are records with *their* data, `Credit(int cents)`, `Vending(Slot s, int change)`, and one function `State next(State, Event)` handles everything.',
        'The third way fits modern Java well: the credit exists only in `Credit`, so “vending without a product” cannot even be written down. The function is **pure**: it returns the new state plus a list of actions (`StartMotor`, `ReturnCoins`), and the shell executes them. It can be tested without a machine. In an interview offer the state pattern if they ask for it by name, and mention the other two with one advantage each.'],
      c: ['tip', 'Sealed states carry their own data. An impossible state then cannot be written.'], on: ['vm'], dim: ['admin'], note: 'sealed interface State { record Idle()… record Credit(int cents)… record Vending(String slot, int change)… }', m: ['which form?', 'data in the state', 'nullable fields'] },
    { tag: 'CONCEPT', n: 'Slots', h: 'Slots and products: price at the slot',
      p: ['`Slot(code, product, price, count)`. The price belongs to the slot, not to the product: the same water costs more in the airport, and two slots may contain the same product. The count is a normal number, without reservation, since only one customer stands in front of the machine; concurrency exists only between customer and hardware events. Nevertheless the methods must not overlap, therefore all events go through **one** queue or one lock.',
        'Reduce the count when? If you do it at `select` and the bar gets stuck, the number is wrong. So at `dropped()`. During the two seconds the machine is in `VENDING` and does not accept another selection, thus nobody can sell the same bar again. The state itself is the reservation. This is the elegant part of a machine that serves one customer at a time.'],
      c: ['key', 'Reduce the count at dropped(), not at select(). The state VENDING is the reservation.'], on: ['slots', 'motor'], f: [['motor', 'slots', 'good', 'dropped: −1']], o: { mem: { l: 'SLOTS', c: ['A1 water 100 × 5', 'A2 water 100 × 0', 'A3 bar 130 × 2'], hl: [2] } }, note: 'record Slot(String code, String product, int price, int count) {}', m: ['what is in it?', 'slot', 'count changed too early'] },
    { tag: 'PROBLEM', n: 'Change', h: 'Change comes from the coins inserted, too',
      p: ['The bar costs 130, the customer inserts 200. Change 70: with tubes 100 × 2, 50 × 1, 20 × 3, 10 × 0 it is 50 + 20. If the bar costs 140, 60 is needed: greedy takes 50 and is stuck, because there are no 10s; 3 × 20 is right. That is the problem from the cash machine once more, and the same bounded dynamic programming solves it. The difference: here the store **grows** with each customer.',
        'The coins just inserted may be used at once: whoever pays 130 with 100 + 50 + 20 needs 40 back, and their own 20 can be one of the coins returned. So calculate with *store + inserted coins*. For the refund on `cancel` it is simplest to return an equal **amount**; many machines return the same coins, since these are still in an intermediate tray.'],
      c: ['warn', 'Change from “store + inserted coins”, with limited counts: greedy is not enough.'], on: ['coins'], bad: ['coins'], o: { mem: { l: 'CHANGE 60', c: ['50 → rest 10 ✗', '20 + 20 + 20 ✓'], hl: [1] } }, note: 'change.plan(credit - price, store.plus(inserted))', m: ['which coins?', 'bounded DP', 'greedy 50, then stuck'] },
    { tag: 'SOLUTION', n: 'Check before', h: 'Everything that can fail, before the motor starts',
      p: ['Order in `select`: slot known? something in it? credit sufficient? change possible? Only then `VENDING`. If the change is not possible, the customer has to hear this **now**, while the bar is still behind the glass: “please pay exactly”. A sale that has begun and cannot give change can no longer be repaired.',
        'The change is planned at this moment and **stored in the state** `Vending(slot, change)`. At `dropped()` nothing is calculated any more, only executed. This avoids the situation that between planning and paying out something differs. When does the machine light up “exact change only”? When there is a price in the machine for which some usual overpayment cannot be returned. This is a calculation after each sale, and a nice small function with the same DP.'],
      c: ['key', 'Four checks, then the motor. The planned change travels in the state.'], on: ['vm', 'slots', 'coins'], f: [['vm', 'slots', 'good', 'there?'], ['vm', 'coins', 'good', 'change?']], o: { mem: { l: 'select("A3")', c: ['known ✓', 'count 2 ✓', '200 ≥ 130 ✓', 'change 70 = 50 + 20 ✓'], hl: [3] } }, note: 'state = new Vending(slot, plan);  motor.start(slot);', m: ['may I sell?', '4 checks', 'no change after the drop'] },
    { tag: 'CONCEPT', n: 'Stuck', h: 'The bar hangs: a light barrier decides',
      p: ['The motor turns the spiral, and a light barrier below reports `dropped()`. If nothing comes for three seconds, the machine turns once more; if nothing comes again, `stuck()`: slot out of order, **whole credit back**, not just the change. Without a sensor the machine would believe the motor, and the customer would shake it. So the interface is `Motor.start(slot)` and later an event, never `boolean vend()`.',
        'The time limit is an event too: a scheduler sends `timeout(saleId)`. The sale number is necessary, since an old timeout could otherwise hit the next customer: the bar falls after 2.9 seconds, the next customer selects, and then the timeout of the first arrives. Events with a number that does not fit are ignored. The same pattern appears with elevator doors, session timeouts and offers to drivers.'],
      c: ['warn', 'Give the timeout the number of the sale. An old one must not hit the next customer.'], on: ['motor', 'vm'], bad: ['slots'], f: [['motor', 'vm', 'bad', 'stuck(17)']], o: { mem: { l: 'SALE 17', c: ['motor on', '3 s: again', '6 s: stuck(17)', 'refund 200, A3 blocked'], hl: [2, 3] } }, note: 'if (!(state instanceof Vending v) || v.sale() != sale) return;   // outdated event', m: ['did it fall?', 'event with a number', 'trusting the motor'] },
    { tag: 'THEORY', n: 'Money', h: 'The invariant of the cash box',
      p: ['`coins in the machine = start + sales + current credit − withdrawals by the service`. Every event keeps it: a coin raises box and credit by the same amount; a cancellation lowers both; a sale turns credit into sales and returns the rest. Check it after each event in the tests with random sequences of events, and forgotten cases such as “coin during vending” are found within a second.',
        'If your design keeps the credit in one variable and the coins in another without this check, sooner or later they will diverge, and nobody will notice until the operator counts. That is the same idea as `Σ net = 0` for Splitwise and `given = debited` for the cash machine: **find one equation that must always hold**, write it down, let random tests attack it. It is the most convincing sentence about testing in any LLD round.'],
      c: ['key', 'box = start + sales + credit. One equation, checked after every event.'], on: ['coins', 'vm'], o: { mem: { l: 'BOX', c: ['start 500', '+ sales 130', '+ credit 0', '= 630 ✓'], hl: [3] } }, note: 'checkEq(start + sales + credit, box.total())', m: ['is the money right?', 'one equation', 'two variables drift apart'] },
    { tag: 'PROBLEM', n: 'At the same time', h: 'Buttons, sensor and timer: one thread for all events',
      p: ['Three sources send events: the customer’s fingers, the light barrier, the timer. If each calls the machine from its own thread, `dropped` and `timeout` may run at once, and the customer gets bar **and** refund. A lock around every method solves it. The cleaner way is an **event loop**: all sources put events into a `BlockingQueue`, one single thread takes them out and processes one after the other.',
        'With one thread there are no locks, no visibility problems and a fixed order that can be logged and **replayed**: a list of events is a perfect bug report. User interfaces, game loops, Netty and Redis work like this. The condition is that no processing blocks: `motor.start()` returns immediately, waiting happens through the timer. The `next(state, event)` function from before is exactly the body of this loop.'],
      c: ['tip', 'One queue, one thread, no locks. The list of events is a bug report that can be replayed.'], on: ['vm', 'motor', 'cust'], f: [['cust', 'vm', 'good', 'queue'], ['motor', 'vm', 'good', 'queue']], note: 'while (true) { var r = next(state, queue.take()); state = r.state(); r.actions().forEach(this::run); }', m: ['who comes first?', 'event loop', 'bar and refund'] },
    { tag: 'CONCEPT', n: 'Service', h: 'Refilling, prices, takings: a door with a key',
      p: ['The operator opens the door: `SERVICE`. Now they may fill slots, change prices, empty the box and release blocked slots. Allowed only from `IDLE`, or credit is returned first. Put these methods into an interface of their own, `ServicePanel`, that only the holder of the key receives: `machine.open(key)` returns it, `close()` invalidates it. Then customer code cannot call `setPrice`, and the compiler watches over it.',
        'After a power cut the machine restarts. Credit, counts and the box must be in non-volatile memory, and for the state `VENDING` the question is as with the ATM: did the bar fall? Here one decides in favour of the customer: refund, block the slot, let the operator check. The amount is small, trust is worth more. For a machine with cards the open authorisation is cancelled.'],
      c: ['tip', 'open(key) returns the service interface. Customer code never sees setPrice.'], on: ['admin', 'slots'], f: [['admin', 'slots', 'good', 'refill']], note: 'interface ServicePanel { void refill(String slot, int n); void price(String slot, int p); int collect(); }', m: ['who may do this?', 'own interface', 'public setPrice'] },
    { tag: 'CONCEPT', n: 'Paying by card', h: 'Card and phone: authorise, drop, capture',
      p: ['With a card there is no credit from coins; the amount is **authorised** at `select`, and only after `dropped()` **captured**; with `stuck()` the authorisation is cancelled. That is hold and commit from the last lesson. The state gets the kind of payment: `Vending(slot, payment)` with a sealed `Payment`: `Coins(change)` or `Card(authId)`. At the end each knows how to complete and how to undo.',
        'So the seam for this extension is a small interface: `complete()` and `undo()`. For coins `complete` gives the change, `undo` the whole credit. The state machine remains unchanged apart from one new state `AUTHORISING`, since the terminal needs a few seconds for its answer. If you had written the coin logic straight into `dropped()`, you would now have to touch every method.'],
      c: ['key', 'A payment knows two things: complete and undo. The machine does not care which kind.'], on: ['vm', 'cust'], note: 'interface Payment { void complete(); void undo(); }', m: ['how is it paid?', 'complete / undo', 'if (card) everywhere'] },
    { tag: 'INTERVIEW', n: 'Tests, questions', h: 'Tests and follow-up questions',
      p: ['Three groups. Table: every event in every state has the defined answer. Money: random events, and the equation of the cash box after each one. Change: the DP against trying everything for random stores, as with the ATM. Then the special cases by name: exact payment, no change possible, stuck, coin during vending, outdated timeout, cancel without credit.',
        'In a 45-minute round, draw the table (5 minutes), write the machine with `coin`, `select`, `cancel` (15), the change (10), then discuss stuck and power cut. The table on the board is worth more than a sixth class.'],
      table: [['Question', 'Answer'], ['Buy two items?', 'credit stays after the sale; `Vending` returns to `CREDIT`'], ['Discount for two?', 'price policy over a basket, not in the slot'], ['Expiry date?', 'batch in the slot; a job blocks it'], ['Report to the centre?', 'publish events: sold, empty, stuck'], ['False coin?', 'the coin tester never sends the event `coin`'], ['Temperature too high?', 'health check blocks the slots'], ['100 machines?', 'each with its own loop; the centre collects events']],
      c: ['tip', 'The table on the board first. Then code almost writes itself.'], on: ['vm', 'coins', 'slots'], note: 'for (State s : …) for (Event e : …) check(expected[s][e], next(s, e))', m: ['—', 'table, money, change', 'only the happy path'] },
    { tag: 'RECAP', n: 'Rules', h: 'The vending machine on one page',
      p: ['Four states, seven events, one equation. The state pattern is one way of writing down the table; the sealed variant with a pure function is another, and it is easier to test. What remains is honesty towards the hardware: it takes time, and it fails.',
        'The last case, the shopping cart with payments, brings the parts of the whole module together: prices, discounts, stock, money and states.'],
      table: [['Decision', 'Reason'], ['4 states, no SOLD_OUT', 'belongs to the slot'], ['inner events `dropped`, `stuck`', 'the motor takes time'], ['checks before the motor', 'change problem in time'], ['change planned and kept in the state', 'later only executed'], ['count reduced at `dropped`', 'right even when stuck'], ['sale number in the timeout', 'old events are ignored'], ['one queue, one thread', 'no locks, replayable'], ['box = start + sales + credit', 'random tests']],
      c: ['key', 'Table, checks before the motor, one equation for the money.'], on: ['cust', 'vm', 'slots', 'coins', 'motor', 'admin'], note: 'coin → select → (motor) → dropped → change', m: ['4 states', '—', '—'] },
  ],
  code: { title: 'JAVA', name: 'VendingMachine.java', noviz: true, note: 'Sealed states with their own data, one pure function next(state, event), change from the coins that are really there, and random events against the equation of the cash box.', src: `import java.util.*;

sealed interface State {
    record Idle() implements State {}
    record Credit(int cents) implements State {}
    record Vending(int sale, String slot, int credit, SortedMap<Integer, Integer> change) implements State {}
}
sealed interface Event {
    record Coin(int value) implements Event {}
    record Select(String slot) implements Event {}
    record Cancel() implements Event {}
    record Dropped(int sale) implements Event {}
    record Stuck(int sale) implements Event {}
}
class CoinBox {
    private final SortedMap<Integer, Integer> tubes = new TreeMap<>(Comparator.reverseOrder());
    CoinBox(Map<Integer, Integer> start) { tubes.putAll(start); }
    int total() { return tubes.entrySet().stream().mapToInt(e -> e.getKey() * e.getValue()).sum(); }
    void add(int coin) { tubes.merge(coin, 1, Integer::sum); }
    void take(Map<Integer, Integer> coins) { coins.forEach((c, n) -> tubes.merge(c, -n, Integer::sum)); }
    /** Largest coins first, but able to go back: one coin fewer if the rest does not work out. */
    Optional<SortedMap<Integer, Integer>> plan(int amount) {
        SortedMap<Integer, Integer> out = new TreeMap<>(Comparator.reverseOrder());
        return search(amount, new ArrayList<>(tubes.keySet()), 0, out) ? Optional.of(out) : Optional.empty();
    }
    private boolean search(int rest, List<Integer> coins, int i, SortedMap<Integer, Integer> out) {
        if (rest == 0) return true;
        if (i == coins.size()) return false;
        int c = coins.get(i);
        for (int n = Math.min(tubes.get(c), rest / c); n >= 0; n--) {
            if (n > 0) out.put(c, n); else out.remove(c);
            if (search(rest - n * c, coins, i + 1, out)) return true;
        }
        return false;
    }
}
class VendingMachine {
    static class Slot { final String product; final int price; int count; boolean blocked; Slot(String p, int price, int count) { product = p; this.price = price; this.count = count; } }
    private final Map<String, Slot> slots; private final CoinBox box; private final int start;
    private State state = new State.Idle();
    private int sales, lastSale;

    VendingMachine(Map<String, Slot> slots, CoinBox box) { this.slots = slots; this.box = box; this.start = box.total(); }
    State state() { return state; }

    /** The whole table: state x event. Returns what the customer sees. */
    String on(Event event) {
        return switch (state) {
            case State.Idle s -> switch (event) {
                case Event.Coin(int c) -> credit(c, 0);
                case Event.Select(String slot) -> slots.containsKey(slot) ? "price " + slots.get(slot).price : "unknown";
                default -> "ignored";
            };
            case State.Credit(int cents) -> switch (event) {
                case Event.Coin(int c) -> credit(c, cents);
                case Event.Select(String slot) -> select(slot, cents);
                case Event.Cancel c -> refund(cents, "cancelled");
                default -> "ignored";
            };
            case State.Vending v -> switch (event) {
                case Event.Coin(int c) -> "coin " + c + " falls through";
                case Event.Dropped(int sale) when sale == v.sale() -> dropped(v);
                case Event.Stuck(int sale) when sale == v.sale() -> { slots.get(v.slot()).blocked = true; yield refund(v.credit(), "stuck"); }
                default -> "ignored";
            };
        };
    }
    private String credit(int coin, int before) {
        box.add(coin);                                                     // may be used as change at once
        state = new State.Credit(before + coin);
        return "credit " + (before + coin);
    }
    private String select(String code, int credit) {
        Slot s = slots.get(code);
        if (s == null || s.blocked || s.count == 0) return code + " not available";
        if (credit < s.price) return (s.price - credit) + " missing";
        var change = box.plan(credit - s.price);
        if (change.isEmpty()) return "no change, please pay exactly";      // said while the product is still behind the glass
        state = new State.Vending(++lastSale, code, credit, change.get());
        return "motor " + code + ", sale " + lastSale;
    }
    private String dropped(State.Vending v) {
        Slot s = slots.get(v.slot());
        s.count--;
        sales += s.price;
        box.take(v.change());
        state = new State.Idle();
        return s.product + ", change " + v.change();
    }
    private String refund(int cents, String why) {
        var coins = box.plan(cents).orElseThrow();                         // always possible: the inserted coins are in the box
        box.take(coins);
        state = new State.Idle();
        return why + ", back " + coins;
    }
    boolean moneyIsRight() {
        int credit = switch (state) { case State.Idle i -> 0; case State.Credit c -> c.cents(); case State.Vending v -> v.credit(); };
        return box.total() == start + sales + credit;
    }
}

public class VendingDemo {
    static VendingMachine machine() {
        return new VendingMachine(new TreeMap<>(Map.of("A1", new VendingMachine.Slot("water", 100, 5), "A3", new VendingMachine.Slot("bar", 130, 2), "B1", new VendingMachine.Slot("nuts", 140, 1))),
            new CoinBox(Map.of(200, 0, 100, 2, 50, 1, 20, 3, 10, 0)));
    }
    public static void main(String[] args) {
        VendingMachine vm = machine();
        for (Event e : List.of(new Event.Select("A3"), new Event.Coin(100), new Event.Select("A3"), new Event.Coin(100), new Event.Select("B1"), new Event.Coin(50), new Event.Dropped(1),
                new Event.Coin(100), new Event.Select("A1"), new Event.Stuck(1), new Event.Stuck(2), new Event.Coin(200), new Event.Select("A3"), new Event.Select("A1"), new Event.Cancel(), new Event.Cancel()))
            System.out.println(String.format("%-20s", text(e)) + vm.on(e));

        Random r = new Random(3);
        int wrong = 0, sold = 0, noChange = 0;
        for (int round = 0; round < 300; round++) {
            VendingMachine x = machine();
            for (int i = 0; i < 60; i++) {
                int sale = x.state() instanceof State.Vending v && r.nextInt(4) > 0 ? v.sale() : r.nextInt(5);
                String answer = x.on(switch (r.nextInt(8)) {
                    case 0, 1, 2 -> new Event.Coin(new int[] {10, 20, 50, 100, 200}[r.nextInt(5)]);
                    case 3, 4 -> new Event.Select(List.of("A1", "A3", "B1", "Z9").get(r.nextInt(4)));
                    case 5 -> new Event.Cancel();
                    case 6 -> new Event.Dropped(sale);
                    default -> r.nextInt(5) == 0 ? new Event.Stuck(sale) : new Event.Dropped(sale);
                });
                if (!x.moneyIsRight()) wrong++;
                if (answer.contains("change {")) sold++;
                if (answer.startsWith("no change")) noChange++;
            }
        }
        System.out.println("18000 random events: money wrong " + wrong + " times; sales happened: " + (sold > 500) + ", refused for lack of change: " + (noChange > 0));
    }
    static String text(Event e) {
        return switch (e) { case Event.Coin(int c) -> "coin " + c; case Event.Select(String s) -> "select " + s; case Event.Cancel c -> "cancel"; case Event.Dropped(int s) -> "dropped " + s; case Event.Stuck(int s) -> "stuck " + s; };
    }
}
`, out: `select A3           price 130
coin 100            credit 100
select A3           30 missing
coin 100            credit 200
select B1           motor B1, sale 1
coin 50             coin 50 falls through
dropped 1           nuts, change {20=3}
coin 100            credit 100
select A1           motor A1, sale 2
stuck 1             ignored
stuck 2             stuck, back {100=1}
coin 200            credit 200
select A3           no change, please pay exactly
select A1           A1 not available
cancel              cancelled, back {200=1}
cancel              ignored
18000 random events: money wrong 0 times; sales happened: true, refused for lack of change: true` },
  codes: [
    { title: 'JAVA', name: 'WithClasses.java', note: 'The same core as the classic state pattern: one class per state, refusing by default. Compare how the credit must live in the machine.', src: `import java.util.*;

interface VmState {
    default VmState coin(Machine m, int c) { return m.refuse(this, "coin"); }
    default VmState select(Machine m, String slot) { return m.refuse(this, "select"); }
    default VmState dropped(Machine m) { return m.refuse(this, "dropped"); }
    default VmState cancel(Machine m) { return m.refuse(this, "cancel"); }
}
class Idle implements VmState {
    @Override public VmState coin(Machine m, int c) { m.credit += c; return new HasCredit(); }
}
class HasCredit implements VmState {
    @Override public VmState coin(Machine m, int c) { m.credit += c; return this; }
    @Override public VmState select(Machine m, String slot) {
        if (m.credit < Machine.PRICE) { m.say((Machine.PRICE - m.credit) + " missing"); return this; }
        m.say("motor on");
        return new Vending();
    }
    @Override public VmState cancel(Machine m) { m.say("back " + m.credit); m.credit = 0; return new Idle(); }
}
class Vending implements VmState {
    @Override public VmState dropped(Machine m) { m.say("change " + (m.credit - Machine.PRICE)); m.credit = 0; return new Idle(); }
}
class Machine {
    static final int PRICE = 130;
    private VmState state = new Idle();
    int credit;                                   // shared by all states: also visible where it makes no sense
    void say(String s) { System.out.println("  " + s); }
    VmState refuse(VmState s, String event) { say(event + " refused in " + s.getClass().getSimpleName()); return s; }
    void coin(int c) { state = state.coin(this, c); }
    void select(String slot) { state = state.select(this, slot); }
    void dropped() { state = state.dropped(this); }
    void cancel() { state = state.cancel(this); }
    @Override public String toString() { return state.getClass().getSimpleName() + " " + credit; }
}

public class WithClasses {
    public static void main(String[] args) {
        Machine m = new Machine();
        m.select("A3");
        m.coin(100);
        m.select("A3");
        m.coin(50);
        System.out.println(m);
        m.select("A3");
        m.cancel();
        m.coin(20);
        System.out.println(m);
        m.dropped();
        System.out.println(m);
    }
}
`, out: `  select refused in Idle
  30 missing
HasCredit 150
  motor on
  cancel refused in Vending
  coin refused in Vending
Vending 150
  change 20
Idle 0` },
    { title: 'JAVA', name: 'EventLoop.java', noviz: true, local: 'Uses real threads.', note: 'Sensor and timer fire at almost the same time, 2 000 times. One queue and one consumer thread: never product and refund together.', src: `import java.util.*;
import java.util.concurrent.*;

public class EventLoop {
    record Event(String name, int sale) {}

    public static void main(String[] args) throws Exception {
        BlockingQueue<Event> queue = new LinkedBlockingQueue<>();
        int sales = 2000;
        int[] outcome = new int[sales + 1];                       // written by the loop thread only
        CountDownLatch done = new CountDownLatch(sales);
        Semaphore nextCustomer = new Semaphore(1);
        int[] ignored = {0};

        Thread loop = Thread.ofPlatform().daemon().start(() -> {
            int vending = 0;                                       // the state: number of the current sale, 0 = idle
            try {
                while (true) {
                    Event e = queue.take();
                    if (e.name().equals("select")) { vending = e.sale(); continue; }
                    if (e.sale() != vending) { ignored[0]++; if (ignored[0] == sales) done.countDown(); continue; }   // too late
                    outcome[e.sale()] += e.name().equals("dropped") ? 1 : 10;
                    vending = 0;
                    if (e.sale() < sales) done.countDown();
                    nextCustomer.release();
                }
            } catch (InterruptedException x) { /* end */ }
        });
        ExecutorService hardware = Executors.newFixedThreadPool(2);
        for (int s = 1; s <= sales; s++) {
            int sale = s;
            nextCustomer.acquire();
            queue.put(new Event("select", sale));
            hardware.execute(() -> queue.add(new Event("dropped", sale)));
            hardware.execute(() -> queue.add(new Event("timeout", sale)));
        }
        done.await(20, TimeUnit.SECONDS);
        hardware.shutdown();
        int both = 0, none = 0;
        for (int s = 1; s <= sales; s++) { if (outcome[s] == 11) both++; if (outcome[s] == 0) none++; }
        System.out.println("product and refund: " + both + ", neither: " + none + ", late events ignored: " + ignored[0]);
    }
}
`, out: `product and refund: 0, neither: 0, late events ignored: 2000` },
  ],
  quiz: [
    ['Why is SOLD_OUT not a good state of the machine?', ['It never happens', 'It concerns one slot, the others can still be sold', 'Enums are limited to four values', 'It is an event'], 1, 'A state changes the reaction to all events; here only one slot is concerned.'],
    ['When is it checked whether change can be given?', ['After the product has dropped', 'Before the motor starts', 'At the next refill', 'Never'], 1, 'As long as the product is behind the glass, the sale can still be refused.'],
    ['Why does the timeout event carry the number of the sale?', ['For the statistics', 'So that a late one does not refund the next customer', 'To sort events', 'Because records need a field'], 1, 'Events that do not belong to the current sale are ignored.'],
  ],
  cheat: ['States: Idle, Credit(cents), Vending(sale, slot, change), Service.', 'Events: coin, select, cancel, dropped, stuck, open, close.', 'Checks before the motor: known, there, paid, change possible.', 'Change from store + inserted coins, limited counts, able to go back.', 'Count −1 at `dropped`; `stuck` → full refund, block the slot.', 'Timeout with sale number; outdated events are ignored.', 'One queue + one thread instead of locks.', 'box = start + sales + credit, checked with random events.'],
}),
'lld-shopping-cart': lesson({
  min: 31,
  learn: ['Model a cart that knows quantities but not final prices', 'Apply discounts as a pipeline with a defined order', 'Distribute a discount over the lines without losing a cent', 'Hide payment methods and providers behind one interface', 'Drive a payment with states, webhooks and idempotency', 'Merge a guest cart with an account cart'],
  met: ['Question', 'Answer in', 'Risk'],
  boxes: [['cart', 'Cart', 'user', 'SKU → quantity'], ['price', 'Pricing', 'scale', 'rules in order'], ['quote', 'Quote', 'doc', 'frozen prices, expiry'], ['order', 'Order', 'flag', 'lines, state'], ['pay', 'Payment', 'dollar', 'states, attempts'], ['psp', 'Provider', 'globe', 'card, UPI, wallet']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'PRICE OF THE CART', c: ['items 1 500', '3 for 2: −300', 'SAVE10: −120', 'delivery +50', 'total 1 130'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: '“Design a shopping cart with payments”: the finale',
      p: ['Put products into the cart, see the total with discounts, pay by card or UPI, get an order. All parts of the module meet here: rules as strategies (cab fares), copied prices and reservations (inventory), hold and confirm (cash machine), states (nearly everywhere) and whole cents (Splitwise). That is why it is a good last exercise: there is little new in the parts, and much in how they fit together.',
        'Two places deserve depth. The **price calculation**, because the marketing department invents a new kind of discount every month and the order in which they are applied changes the result. And the **payment**, since a third party is involved whose answer may come late, twice or never. The cart itself is a map with a few methods; do not spend twenty minutes on `addItem`.'],
      c: ['key', 'The cart is a map. The depth lies in the price rules and the payment.'], on: ['cart', 'price', 'pay'], note: 'cart → quote → order → payment → confirmed', m: ['what does it cost?', '—', '20 minutes on addItem'], hub: [['sys', 'lld-shopping-cart']] },
    { tag: 'CONCEPT', n: 'Scope', h: 'Questions about discounts and money',
      p: ['Ask: may several discounts be combined? Is there tax, and is it included in the prices? Are there guests without an account? Which means of payment, and may one pay with two at once (voucher and card)? Refunds in part? Our scope: percentage and fixed coupons, “3 for 2”, free delivery from a certain amount, one coupon per order, guests, card, UPI and wallet, full and partial refunds.',
        'Reservation of stock and shipping belong to the inventory lesson; here one line `inventory.reserve(lines)` at checkout is enough. Draw this border on the board. The interviewer sees that you know where the topic goes on, and you keep the time for the two hard parts.'],
      table: [['Part', 'Interface'], ['cart', '`set(sku, n)`, `remove(sku)`, `lines()`'], ['price', '`Pricing.quote(cart, coupon, now)`'], ['rule', '`PriceRule.apply(Draft)`'], ['order', '`checkout(quoteId, key)`'], ['payment', '`PaymentProvider.charge`, `refund`, webhook']],
      c: ['tip', 'Ask whether discounts may be combined. It decides about the whole price model.'], on: ['cart', 'psp'], note: 'interface PriceRule { void apply(Draft d); }', m: ['what is in?', '5 parts', 'stock again'] },
    { tag: 'SOLUTION', n: 'Cart', h: 'The cart stores quantities, not prices',
      p: ['`Map<String, Integer>` from SKU to quantity, in the order of adding (`LinkedHashMap`). `set(sku, n)` instead of `add(sku, 1)` for the web interface: whoever sends the same request twice because of a bad connection still has 3 and not 4. `set` is **idempotent**, `add` is not. Zero removes the line, negative numbers and more than 99 are refused.',
        'No price in the cart, since it may lie there for weeks. The price is calculated on each view from the current product. If it has changed since the last visit, the customer should be told: for this the cart remembers the **last price seen** as a hint, not as a basis for calculation. If a product is no longer sold, the line stays visible as “not available” instead of disappearing without a word.'],
      c: ['key', 'set(sku, 3) can be repeated, add(sku) cannot.'], on: ['cart'], o: { mem: { l: 'CART', c: ['cup × 3', 'kettle × 1', 'no prices'], hl: [2] } }, note: 'void set(String sku, int n) { if (n == 0) lines.remove(sku); else lines.put(sku, n); }', m: ['what is in it?', 'SKU → quantity', 'old prices'] },
    { tag: 'CONCEPT', n: 'Guest cart', h: 'Signing in: two carts become one',
      p: ['A guest fills a cart; its id is in a cookie. Then they sign in, and in the account there is still a cart from last week. Three rules are possible: replace, add up, or take the **larger** quantity per product. Adding looks natural but doubles everything when the merge runs twice, or when the customer had put the same things into both. Maximum is repeatable: merging twice changes nothing.',
        'After merging, the guest cart is deleted, and the cookie gets the id of the account cart. If both happen in one transaction, adding would be safe as well; but with two stores, such as Redis and a database, that is not given. Ask the interviewer which rule is wanted, name yours with the reason, and mention that limits per product must be checked again after merging.'],
      c: ['tip', 'max(a, b) per product can be merged twice. a + b cannot.'], on: ['cart'], o: { mem: { l: 'GUEST + ACCOUNT', c: ['cup 2 | 3 → 3', 'kettle 1 | – → 1', 'lamp – | 1 → 1'], hl: [0] } }, note: 'guest.forEach((sku, n) -> account.merge(sku, n, Math::max));', m: ['which quantity?', 'maximum', 'doubled cart'] },
    { tag: 'SOLUTION', n: 'Price pipeline', h: 'Discounts as a pipeline of rules',
      p: ['A `Draft` contains the lines with unit prices and a list of **adjustments** `Adjustment(label, cents)`. Each rule reads the draft and adds adjustments: `ThreeForTwo("cup")`, `PercentCoupon("SAVE10", 10, min 1000)`, `Delivery(50, free from 2000)`. The total is the sum of everything. Nobody changes a price in place, so the invoice can show each line: “3 for 2: −300”. A customer who can check the calculation does not write to support.',
        'New kinds of discount are new classes, the pipeline stays: strategy plus pipeline. In textbooks you often find the **decorator** here (`new CouponDecorator(new CartPrice())`). It works, but the order is hidden in the nesting, and showing the individual amounts is laborious. A list of rules is flatter, can be stored in a database, and can be sorted.'],
      c: ['key', 'Rules add labelled adjustments. The invoice explains itself.'], on: ['price', 'cart'], f: [['cart', 'price', 'good', 'draft']], o: { mem: { l: 'DRAFT', c: ['cup 3 × 300 = 900', 'kettle 600', '3 for 2: −300', 'SAVE10: −120', 'delivery +50'], hl: [2, 3, 4] } }, note: 'for (PriceRule r : rules) r.apply(draft);', m: ['what does it cost?', 'list of rules', 'price overwritten'] },
    { tag: 'PROBLEM', n: 'The order', h: '10 % off, then 100 off, or the other way round?',
      p: ['1 000 minus 10 % is 900, minus 100 is 800. The other way: 1 000 minus 100 is 900, minus 10 % is 810. So the order is a **business rule** and must be fixed: usually first product offers, then percentages, then fixed amounts, then delivery and tax. It is part of the rule: `phase()`, an enum, and the pipeline sorts by it. Whoever only relies on the order in a configuration file has it changed some day by accident.',
        'Further questions with the same effect: does “free delivery from 2 000” count before or after the coupon? Does the coupon also apply to reduced goods? May the total become negative? Never: each discount is limited to what is left, `min(discount, remaining)`. If only the **best** offer counts, calculate each alternative as a complete quote and take the lowest; do not try to compare rules with each other.'],
      c: ['warn', 'The order of the discounts changes the total. Fix it as phases, not by chance.'], on: ['price'], bad: ['price'], o: { mem: { l: '1 000, −10 %, −100', c: ['percent first: 800', 'fixed first: 810'], hl: [0, 1] } }, note: 'enum Phase { PRODUCT, PERCENT, FIXED, DELIVERY, TAX }', m: ['which first?', 'phases', 'order by chance'] },
    { tag: 'SOLUTION', n: 'Spreading', h: 'Spreading the coupon over the lines: refund and tax need it',
      p: ['The customer pays 1 080 instead of 1 200 for a cup and a kettle and returns the cup. How much do they get back? Not its full price, since then they would have received the discount for nothing. So the discount must be **distributed over the lines** in proportion to their value and stored. Tax needs it as well when products have different rates.',
        'Distributing means rounding, and rounding loses cents. The solution is known from Splitwise: round down, and give the missing cents to the lines with the largest remainder. The invariant: the sum of the line discounts equals the discount exactly. With several partial refunds the sum then also works out, and the last refund does not need a correction. Store the result in the order line, do not calculate it again when the refund comes.'],
      c: ['key', 'Store the discount per line at the time of the order. A refund then only reads it.'], on: ['price', 'order'], f: [['price', 'order', 'good', 'per line']], o: { mem: { l: '−100 OVER 3 LINES', c: ['333 → 33', '333 → 33', '334 → 34', 'Σ = 100 ✓'], hl: [3] } }, note: 'long[] share = Split.weighted(discount, lineTotals);', m: ['refund of one line?', 'largest remainder', 'calculated again later'] },
    { tag: 'CONCEPT', n: 'Quote', h: 'The quote: this price is valid for 15 minutes',
      p: ['Between the view and the click on “pay” minutes pass. If the price is raised meanwhile, the customer sees 1 130 and is charged 1 210; they will never come back. So checkout creates a **quote**: frozen lines, adjustments, total and an end time. The order takes the numbers from the quote. If it has expired, a new one is calculated, and if the total differs, the customer has to confirm again.',
        'The quote is also the place where the coupon is claimed. “Once per customer” and “only the first 1 000” are scarce things like stock: a conditional update, a reservation with an end, given back when the order is not paid. In the interview this parallel is worth a sentence; it shows that you recognise the pattern behind different words.'],
      c: ['tip', 'A limited coupon is stock. Reserve it, commit it, release it.'], on: ['quote', 'price'], f: [['price', 'quote', 'good', 'freeze'], ['quote', 'order', 'good', 'take over']], o: { mem: { l: 'QUOTE Q7', c: ['total 1 130', 'valid until 10:15', 'coupon reserved'], hl: [1] } }, note: 'record Quote(String id, List<Line> lines, long total, long validUntil) {}', m: ['which price counts?', 'the quote', 'new price at payment'] },
    { tag: 'SOLUTION', n: 'Payment methods', h: 'Card, UPI, wallet: one interface, different courses',
      p: ['The naive interface `boolean pay(amount)` only fits the wallet. A card may need a confirmation in the banking app (3-D Secure), UPI sends a request to the phone and answers after a minute. So `charge` returns a **sealed result**: `Succeeded(id)`, `Declined(reason)`, `ActionNeeded(url)`, `Pending(id)`. The caller has to handle all four, and the compiler checks it.',
        'A provider (Stripe, Razorpay, Adyen) is an **adapter**, the choice by method a map or a **router**: card to A, UPI to B, A down → B. Our code never sees card numbers, only a **token** that the provider issues in the browser; otherwise the whole system falls under the PCI DSS rules. That is a point many forget and every payment team wants to hear.'],
      table: [['Method', 'Answer', 'Course'], ['wallet', 'at once', '`Succeeded` / `Declined`'], ['card', 'at once or with a step', '`ActionNeeded(url)`'], ['UPI', 'after seconds to minutes', '`Pending`, then webhook'], ['cash on delivery', 'days', '`Pending` until delivery']],
      c: ['warn', 'boolean pay() only fits the simplest case. Results are a sealed type.'], on: ['pay', 'psp'], f: [['pay', 'psp', 'good', 'charge(key)']], note: 'sealed interface Result permits Succeeded, Declined, ActionNeeded, Pending {}', m: ['how is it paid?', 'adapter + sealed result', 'boolean'] },
    { tag: 'CONCEPT', n: 'States', h: 'Order and payment are two machines',
      p: ['A customer’s card is refused, they try again with UPI: one order, **two** payments. So `Payment` is an entity of its own with an attempt number: `CREATED → PENDING → SUCCEEDED | FAILED`, later `REFUNDED`. The order has `AWAITING_PAYMENT → PAID → …`. If you put `paymentStatus` into the order, the first attempt is overwritten, and with it the reference needed for a refund.',
        'The link between the two: if a payment succeeds, the order becomes `PAID`, **if** it is still waiting. If a second payment succeeds later (the customer had paid in both windows), the order is already `PAID`, and the second payment is refunded automatically. This is no exotic case; it happens daily when the first attempt “hangs” and the customer loses patience.'],
      c: ['key', 'One order, several payments. A second success is refunded.'], on: ['order', 'pay'], f: [['order', 'pay', 'good', '1 : n']], o: { mem: { l: 'ORDER O1', c: ['P1 card: PENDING…', 'P2 UPI: SUCCEEDED → PAID', 'P1: SUCCEEDED → refund'], hl: [2] } }, note: 'if (order.state != AWAITING_PAYMENT) provider.refund(payment);', m: ['paid?', 'two machines', 'status in the order'] },
    { tag: 'PROBLEM', n: 'Webhooks', h: 'Webhooks: late, twice, in the wrong order, forged',
      p: ['The provider reports the result by a call to our server. The answer of the browser is **not** reliable, since the customer closes the window. Four traps: the call comes twice (at least once, as always), so remember the event id and ignore known ones; `succeeded` comes before `pending`, so states only move forward; it comes before our own `charge` has returned; and anyone can call the address, so check the **signature** (HMAC over the raw body, `MessageDigest.isEqual`).',
        'Answer quickly with 200 and process afterwards, otherwise the provider sends it again. And do not rely on it alone: a job asks for payments that have been `PENDING` for more than ten minutes. In addition a daily **reconciliation** compares the provider’s list with ours. Three ways lead to the same method `apply(paymentId, result)`, which is idempotent. This is the sentence to remember.'],
      c: ['key', 'Answer, webhook and polling lead into one idempotent method.'], on: ['psp', 'pay'], bad: ['psp'], f: [['psp', 'pay', 'good', 'webhook']], o: { mem: { l: 'EVENTS', c: ['e1 succeeded(P2) ✓', 'e1 again → ignored', 'e0 pending(P2) → too old', 'wrong signature → 400'], hl: [1, 2, 3] } }, note: 'if (!seen.add(event.id())) return; if (payment.rank() >= event.rank()) return;', m: ['what happened?', 'one method', 'trusting the browser'], hub: [['rest', 'webhooks']] },
    { tag: 'CONCEPT', n: 'Refund', h: 'Refunds: never more than was paid',
      p: ['A refund is an entity too, with its own id, amount and state, and it belongs to a **payment**, not to the order, since the money goes back the way it came. The rule: `Σ refunds ≤ amount paid`, checked atomically. Two employees who click “refund 600” at the same time on an order of 1 000 must not pay out 1 200. It is the condition from the inventory once again: `refunded + x <= paid`.',
        'Partial refunds take the stored amount per line: price minus its share of the discount. A refund can fail or take days, so there is `PENDING` here too. If the customer paid with a voucher and a card, a rule says which one gets its money first; usually the card last or first, depending on the contract. Ask, do not guess.'],
      c: ['warn', 'refunded + x ≤ paid, checked in one atomic step.'], on: ['pay', 'order'], f: [['order', 'pay', 'good', 'refund line']], o: { mem: { l: 'PAID 1 130', c: ['refund cup 270', 'refund 600', 'refund 300 ✗ (870 + 300 > 1 130)'], hl: [2] } }, note: 'UPDATE payment SET refunded = refunded + ? WHERE id = ? AND refunded + ? <= amount', m: ['how much back?', 'stored per line', 'twice 600'] },
    { tag: 'INTERVIEW', n: 'Tests, questions', h: 'Tests and follow-up questions',
      p: ['Price: examples with a pocket calculator, and random carts for the invariants: total = sum of the lines plus adjustments, never negative, the shares add up to the discount, the order of adding products does not matter. Payment: a scripted provider that answers `Pending`, then sends the webhook twice and out of order. Every sequence of events must end with: order paid exactly once, money kept exactly once.',
        'Mutation helps here: swap the webhook order randomly and check the end state. If it is always the same, the method is really idempotent and independent of order.'],
      table: [['Question', 'Answer'], ['Discount only for new customers?', 'the rule gets a context with the customer'], ['Best combination of offers?', 'calculate each allowed one completely, take the minimum'], ['Subscription?', 'scheduler creates orders with a stored token'], ['Foreign currency?', '`Money` with currency; quote fixes the rate'], ['Pay in two parts?', 'several payments, `PAID` when the sum is reached'], ['Cart with 1 000 lines?', 'limit; load prices in one query'], ['Abandoned cart?', 'event after 24 h → notification service']],
      c: ['tip', 'Shuffle the webhooks at random: the end state must always be the same.'], on: ['price', 'pay', 'psp'], note: 'Collections.shuffle(events, random); events.forEach(service::apply);', m: ['—', 'invariants + shuffled events', 'only Succeeded'] },
    { tag: 'RECAP', n: 'Rules', h: 'Cart and payments, and the module, on one page',
      p: ['Nineteen systems, and you keep meeting the same eight ideas: separate description, thing and event; the connecting entity; a table of transitions; reservation with an end; the condition in the write; idempotency by a computed id; the pure function for money with an exact sum; time and the outside world as parameters. A new question in an interview is a new combination of them.',
        'Practise with the clock: 5 minutes of questions, 5 for the entities, 20 for code, 10 for one hard part, 5 for tests. The next module, reactive Spring, leaves design behind and returns to the machine room.'],
      table: [['Idea', 'Seen in'], ['title ≠ thing ≠ event', 'library, hotel, inventory'], ['hold with an end', 'cinema, cab, stock, ATM'], ['condition in the write', 'stock, limit, refund'], ['table of transitions', 'issue, order, vending'], ['exact distribution', 'Splitwise, discount'], ['idempotent by id', 'notification, payment, journal'], ['strategy as data or comparator', 'agent, room, warehouse'], ['clock from outside', 'everywhere']],
      c: ['key', 'Eight ideas, nineteen systems. Learn the ideas.'], on: ['cart', 'price', 'quote', 'order', 'pay', 'psp'], note: 'cart → rules → quote → order → payment(s) → refund(s)', m: ['8 ideas', '—', '—'] },
  ],
  code: { title: 'JAVA', name: 'CartPricing.java', noviz: true, note: 'A cart of quantities, a pipeline of rules sorted by phase, labelled adjustments, and the discount spread over the lines for later refunds.', src: `import java.util.*;

record Product(String sku, long price) {}
class Cart {
    private final Map<String, Integer> lines = new LinkedHashMap<>();
    Cart set(String sku, int n) {
        if (n < 0 || n > 99) throw new IllegalArgumentException("quantity " + n);
        if (n == 0) lines.remove(sku); else lines.put(sku, n);                  // repeating the call changes nothing
        return this;
    }
    void mergeGuest(Cart guest) { guest.lines.forEach((sku, n) -> lines.merge(sku, n, Math::max)); }
    Map<String, Integer> lines() { return Collections.unmodifiableMap(lines); }
}
record Line(String sku, int quantity, long unitPrice) { long total() { return quantity * unitPrice; } }
record Adjustment(String label, long cents) {}

class Draft {
    final List<Line> lines; final List<Adjustment> adjustments = new ArrayList<>(); final long[] discountOf; private long delivery;
    Draft(List<Line> lines) { this.lines = lines; this.discountOf = new long[lines.size()]; }
    long goods() { return lines.stream().mapToLong(Line::total).sum() - Arrays.stream(discountOf).sum(); }
    long total() { return goods() + delivery; }
    private long left(int i) { return lines.get(i).total() - discountOf[i]; }
    void discountLine(String label, int i, long cents) { book(label, i, Math.min(cents, left(i))); }
    private void book(String label, int i, long cents) { if (cents > 0) { discountOf[i] += cents; adjustments.add(new Adjustment(label, -cents)); } }
    /** A discount on the whole cart is spread over the lines by value; the shares add up exactly. */
    void discountCart(String label, long cents) {
        long sum = goods(), amount = Math.min(cents, sum);                      // never below zero
        if (amount <= 0) return;
        long[] left = new long[lines.size()], rest = new long[lines.size()];
        long missing = amount;
        for (int i = 0; i < left.length; i++) left[i] = left(i);
        for (int i = 0; i < left.length; i++) {
            long share = amount * left[i] / sum;
            rest[i] = amount * left[i] % sum;
            discountOf[i] += share;
            missing -= share;
        }
        Integer[] order = new Integer[left.length];
        Arrays.setAll(order, i -> i);
        Arrays.sort(order, Comparator.<Integer>comparingLong(i -> -rest[i]).thenComparing(i -> i));
        for (int k = 0; k < missing; k++) discountOf[order[k]]++;
        adjustments.add(new Adjustment(label, -amount));
    }
    void delivery(long cents) { delivery = cents; adjustments.add(new Adjustment(cents == 0 ? "free delivery" : "delivery", cents)); }
}

enum Phase { PRODUCT, PERCENT, FIXED, DELIVERY }
interface PriceRule { Phase phase(); void apply(Draft d); }
record BuyNGetOneFree(String sku, int n) implements PriceRule {
    public Phase phase() { return Phase.PRODUCT; }
    public void apply(Draft d) {
        for (int i = 0; i < d.lines.size(); i++) {
            Line l = d.lines.get(i);
            if (l.sku().equals(sku)) d.discountLine((n + 1) + " for " + n + " " + sku, i, l.quantity() / (n + 1) * l.unitPrice());
        }
    }
}
record Percent(String code, int percent, long min) implements PriceRule {
    public Phase phase() { return Phase.PERCENT; }
    public void apply(Draft d) { if (d.goods() >= min) d.discountCart(code, (d.goods() * percent + 50) / 100); }
}
record Fixed(String code, long cents) implements PriceRule {
    public Phase phase() { return Phase.FIXED; }
    public void apply(Draft d) { d.discountCart(code, cents); }
}
record Delivery(long cents, long freeFrom) implements PriceRule {
    public Phase phase() { return Phase.DELIVERY; }
    public void apply(Draft d) { d.delivery(d.goods() >= freeFrom ? 0 : cents); }
}
class Pricing {
    private final Map<String, Product> catalogue = new HashMap<>();
    Pricing(Product... products) { for (Product p : products) catalogue.put(p.sku(), p); }
    Draft quote(Cart cart, PriceRule... rules) {
        Draft d = new Draft(cart.lines().entrySet().stream().map(e -> new Line(e.getKey(), e.getValue(), catalogue.get(e.getKey()).price())).toList());
        Arrays.stream(rules).sorted(Comparator.comparing(PriceRule::phase)).forEach(r -> r.apply(d));     // phases, not the order of the list
        return d;
    }
}

public class CartPricing {
    public static void main(String[] args) {
        Pricing p = new Pricing(new Product("cup", 300), new Product("kettle", 600), new Product("spoon", 33));
        Cart guest = new Cart().set("cup", 3).set("cup", 3).set("kettle", 1), account = new Cart().set("cup", 1).set("lamp", 0);
        account.mergeGuest(guest);
        account.mergeGuest(guest);
        System.out.println("merged twice: " + account.lines());
        PriceRule offer = new BuyNGetOneFree("cup", 2), ten = new Percent("SAVE10", 10, 1000), delivery = new Delivery(50, 2000), hundred = new Fixed("HUNDRED", 100);
        print(p.quote(account, delivery, ten, offer));
        print(p.quote(account, hundred, ten));
        print(p.quote(new Cart().set("spoon", 1), new Fixed("HUNDRED", 100), delivery));

        Draft d = p.quote(new Cart().set("cup", 1).set("kettle", 1).set("spoon", 1), new Fixed("GIFT", 100));
        System.out.println("100 spread over 300, 600, 33: " + Arrays.toString(d.discountOf) + "; refund for the kettle: " + (d.lines.get(1).total() - d.discountOf[1]));

        Random r = new Random(5);
        int broken = 0;
        for (int i = 0; i < 5000; i++) {
            Cart c = new Cart();
            for (String sku : List.of("cup", "kettle", "spoon")) c.set(sku, r.nextInt(8));
            List<PriceRule> rules = new ArrayList<>(List.of(offer, delivery, new Percent("P", r.nextInt(101), 0), new Fixed("F", r.nextInt(3000))));
            long first = p.quote(c, rules.toArray(PriceRule[]::new)).total();
            Collections.shuffle(rules, r);
            Draft x = p.quote(c, rules.toArray(PriceRule[]::new));
            long items = x.lines.stream().mapToLong(Line::total).sum(), adj = x.adjustments.stream().mapToLong(Adjustment::cents).sum();
            boolean ok = x.total() == first && x.goods() >= 0 && x.total() == items + adj;
            for (int k = 0; k < x.discountOf.length; k++) ok &= x.discountOf[k] <= x.lines.get(k).total();
            if (!ok) broken++;
        }
        System.out.println("5000 random carts, rules in random order: " + broken + " broken");
    }
    static void print(Draft d) {
        StringBuilder sb = new StringBuilder("items " + d.lines.stream().mapToLong(Line::total).sum());
        for (Adjustment a : d.adjustments) sb.append(" | ").append(a.label()).append(' ').append(a.cents());
        System.out.println(sb + " | total " + d.total());
    }
}
`, out: `merged twice: {cup=3, kettle=1}
items 1500 | 3 for 2 cup -300 | SAVE10 -120 | delivery 50 | total 1130
items 1500 | SAVE10 -150 | HUNDRED -100 | total 1250
items 33 | HUNDRED -33 | delivery 50 | total 50
100 spread over 300, 600, 33: [32, 64, 4]; refund for the kettle: 536
5000 random carts, rules in random order: 0 broken` },
  codes: [
    { title: 'JAVA', name: 'Payments.java', noviz: true, note: 'One order, several payments; answer, webhook and polling lead into one idempotent method. Shuffled and doubled events always end the same way: paid once, the surplus refunded.', src: `import java.util.*;

sealed interface Result {
    record Succeeded() implements Result {}
    record Declined(String why) implements Result {}
    record ActionNeeded(String url) implements Result {}
    record Pending() implements Result {}
}
interface Provider { Result charge(String paymentId, long cents); void refund(String paymentId, long cents); }
record Webhook(String eventId, String paymentId, Result result) {}

class Payment {
    enum State { CREATED, PENDING, SUCCEEDED, FAILED }
    final String id; final long cents; State state = State.CREATED; long refunded;
    Payment(String id, long cents) { this.id = id; this.cents = cents; }
    boolean finished() { return state == State.SUCCEEDED || state == State.FAILED; }
}
class Checkout {
    enum State { AWAITING_PAYMENT, PAID }
    final long total; State state = State.AWAITING_PAYMENT; String paidBy;
    private final Map<String, Payment> payments = new LinkedHashMap<>();
    private final Set<String> seen = new HashSet<>();
    private final Map<String, Provider> providers;
    Checkout(long total, Map<String, Provider> providers) { this.total = total; this.providers = providers; }

    Payment pay(String method) {
        Payment p = new Payment(method + "-" + (payments.size() + 1), total);
        payments.put(p.id, p);                                               // stored before the call: the webhook may be faster
        apply(p.id, provider(p).charge(p.id, total));
        return p;
    }
    private Provider provider(Payment p) { return providers.get(p.id.split("-")[0]); }
    void webhook(Webhook w) { if (seen.add(w.eventId())) apply(w.paymentId(), w.result()); }
    /** The only place where a result changes anything. May be called often and in any order. */
    void apply(String paymentId, Result r) {
        Payment p = payments.get(paymentId);
        if (p.finished()) return;                                            // states only move forward
        switch (r) {
            case Result.Pending x -> p.state = Payment.State.PENDING;
            case Result.ActionNeeded a -> p.state = Payment.State.PENDING;
            case Result.Declined d -> p.state = Payment.State.FAILED;
            case Result.Succeeded s -> {
                p.state = Payment.State.SUCCEEDED;
                if (state == State.AWAITING_PAYMENT) { state = State.PAID; paidBy = p.id; }
                else refund(p.id, p.cents);                                  // the order was paid already
            }
        }
    }
    boolean refund(String paymentId, long cents) {
        Payment p = payments.get(paymentId);
        if (p.state != Payment.State.SUCCEEDED || cents <= 0 || p.refunded + cents > p.cents) return false;
        p.refunded += cents;
        provider(p).refund(p.id, cents);
        return true;
    }
    long kept() { return payments.values().stream().filter(p -> p.state == Payment.State.SUCCEEDED).mapToLong(p -> p.cents - p.refunded).sum(); }
    @Override public String toString() {
        StringBuilder sb = new StringBuilder(state + (paidBy == null ? "" : " by " + paidBy));
        payments.values().forEach(p -> sb.append(", ").append(p.id).append(' ').append(p.state).append(p.refunded > 0 ? " refunded " + p.refunded : ""));
        return sb.toString();
    }
}

public class Payments {
    static Provider answering(Result r) {
        return new Provider() {
            public Result charge(String id, long cents) { return r; }
            public void refund(String id, long cents) { }
        };
    }
    public static void main(String[] args) {
        Map<String, Provider> providers = Map.of("card", answering(new Result.ActionNeeded("https://bank.example/3ds")), "upi", answering(new Result.Pending()), "wallet", answering(new Result.Declined("balance too low")));
        Checkout c = new Checkout(1130, providers);
        c.pay("wallet");
        c.pay("card");
        c.pay("upi");                                                        // the customer lost patience with the card
        System.out.println(c);
        c.webhook(new Webhook("e1", "upi-3", new Result.Succeeded()));
        c.webhook(new Webhook("e1", "upi-3", new Result.Succeeded()));
        c.webhook(new Webhook("e0", "upi-3", new Result.Pending()));
        System.out.println(c);
        c.webhook(new Webhook("e2", "card-2", new Result.Succeeded()));
        System.out.println(c + ", kept " + c.kept());
        System.out.println("refund 270: " + c.refund("upi-3", 270) + ", 600: " + c.refund("upi-3", 600) + ", 300: " + c.refund("upi-3", 300) + ", kept " + c.kept());

        Random r = new Random(9);
        int wrong = 0;
        for (int round = 0; round < 3000; round++) {
            Checkout x = new Checkout(500, providers);
            x.pay("card");
            x.pay("upi");
            List<Webhook> events = new ArrayList<>(List.of(new Webhook("a", "card-1", new Result.Succeeded()), new Webhook("b", "card-1", new Result.Pending()),
                new Webhook("c", "upi-2", new Result.Succeeded()), new Webhook("d", "upi-2", new Result.Pending()), new Webhook("a", "card-1", new Result.Succeeded())));
            Collections.shuffle(events, r);
            events.forEach(x::webhook);
            if (x.state != Checkout.State.PAID || x.kept() != 500) wrong++;
        }
        System.out.println("3000 shuffled deliveries: " + wrong + " end differently from: paid once, 500 kept");
    }
}
`, out: `AWAITING_PAYMENT, wallet-1 FAILED, card-2 PENDING, upi-3 PENDING
PAID by upi-3, wallet-1 FAILED, card-2 PENDING, upi-3 SUCCEEDED
PAID by upi-3, wallet-1 FAILED, card-2 SUCCEEDED refunded 1130, upi-3 SUCCEEDED, kept 1130
refund 270: true, 600: true, 300: false, kept 260
3000 shuffled deliveries: 0 end differently from: paid once, 500 kept` },
    { title: 'JAVA', name: 'Signature.java', note: 'Checking a webhook signature: HMAC over the raw body with a time stamp, compared in constant time, old messages refused.', src: `import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.HexFormat;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

public class Signature {
    static String sign(String secret, long time, String body) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        return HexFormat.of().formatHex(mac.doFinal((time + "." + body).getBytes(StandardCharsets.UTF_8)));
    }
    static String check(String secret, long time, String body, String signature, long now) throws Exception {
        if (Math.abs(now - time) > 300) return "refused: too old";                     // a recorded message sent again
        boolean ok = MessageDigest.isEqual(sign(secret, time, body).getBytes(StandardCharsets.UTF_8), signature.getBytes(StandardCharsets.UTF_8));
        return ok ? "accepted" : "refused: wrong signature";
    }
    public static void main(String[] args) throws Exception {
        String secret = "demo-secret", body = "{\\"event\\":\\"succeeded\\",\\"payment\\":\\"upi-3\\",\\"amount\\":1130}";
        String sig = sign(secret, 1000, body);
        System.out.println("signature has " + sig.length() + " hex digits");
        System.out.println("original:        " + check(secret, 1000, body, sig, 1010));
        System.out.println("amount changed:  " + check(secret, 1000, body.replace("1130", "1"), sig, 1010));
        System.out.println("one space more:  " + check(secret, 1000, body.replace(",", ", "), sig, 1010));
        System.out.println("sent an hour later: " + check(secret, 1000, body, sig, 4600));
        System.out.println("time changed:    " + check(secret, 4600, body, sig, 4600));
    }
}
`, out: `signature has 64 hex digits
original:        accepted
amount changed:  refused: wrong signature
one space more:  refused: wrong signature
sent an hour later: refused: too old
time changed:    refused: wrong signature` },
  ],
  quiz: [
    ['Why does the cart store no prices?', ['Prices are secret', 'It may lie there for weeks; the price is calculated on each view and frozen in a quote', 'Maps cannot store two values', 'To save memory'], 1, 'Only the quote and the order contain fixed prices.'],
    ['10 % and 100 off on 1 000. What is true?', ['The order does not matter', 'Percent first gives 800, fixed first 810', 'Both give 810', 'Only one is ever allowed'], 1, 'Therefore the order is fixed as phases.'],
    ['A second payment for the same order succeeds. What happens?', ['The order is delivered twice', 'It is ignored and the money kept', 'It is refunded automatically', 'The first one is deleted'], 2, 'The order is already PAID; the customer paid in two windows.'],
  ],
  cheat: ['Cart: SKU → quantity; `set` is idempotent, `add` is not.', 'Merge guest and account: `max` per product.', 'Rules add labelled adjustments; order by `Phase`.', 'Discount per line: largest remainder, stored for refunds.', 'Quote: frozen price with an end; limited coupon = stock.', 'Payment result: Succeeded, Declined, ActionNeeded, Pending.', 'Order 1 : n payments; answer, webhook, polling → one idempotent `apply`.', 'Webhook: signature over the raw body, event id, states only forward.', 'Refund: `refunded + x <= paid` in one step.'],
}),
};
