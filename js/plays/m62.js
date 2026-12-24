import { sc, qa, lesson } from './sc.js';
import second from './m62b.js';
import third from './m62c.js';
const Qn = 'The question', S = 'Scope', E = 'Entities', F = 'Follow-ups', R = 'Rules', T = 'Tests';

const ttt = [
  sc(`a0 X|O|X || m one main with everything /b
      a1 ·|X|O || g Game /g
      a2 O|·|X || p Board · WinRule · Player /g`, [
    ['Everybody knows the rules. So nothing can hide a weak design.', '-m,g,p, a00:h, a11:h, a22:h'],
    ['All of it in one main?', '+m, a00>m!'],
    ['Then each “what if” tears everything open.', 'm:b'],
    ['Better: one that conducts.', '-m, +g, a10>g'],
    ['And small ones, each with ONE job.', '+p, g>p'],
  ]),
  sc(`q1 other sizes? /v || a1 new Board(n) /g
      q2 how many in a row? /v || a2 new LineRule(k) /g
      q3 who plays? /v || a3 interface Player /g
      q4 undo? /v || a4 Deque of moves /g`, [
    ['Ask what can change.', '-a1,a2,a3,a4, ^q1,q2,q3,q4'],
    ['Each yes becomes a place in the design.', 'q1>>a1'],
    ['Not the number 3 anywhere.', 'q2>>a2'],
    ['A person, a script, a bot.', 'q3>>a3'],
    ['And back again.', 'q4>>a4'],
  ]),
  sc(`g Game: whose turn? /g || b Board: what lies where? /v || w WinRule: is that a line? /h || p Player: where to? /v
      x Mark: X O /d || y Move(row col mark) /d || z Status: 4 values /d`, [
    ['Four with a mind of their own.', '-x,y,z, ^g'],
    ['The board does not know whose turn it is.', '^b'],
    ['Nor what winning means. That one does.', '^w'],
    ['And the player only names a cell.', '^p'],
    ['Three small values between them.', '+x,y,z'],
    ['The game brings them together.', 'g>p, g>b, g>w, L0'],
  ], 'enum Status { RUNNING, X_WINS, O_WINS, DRAW }'),
  sc(`t class TicTacToe /b
      a char[3][3] /b || b Scanner /b || c 8 × if /b || d println /b || e turn /b
      q1 “five in a row?” /v || q2 “against the computer?” /v || q3 “a test?” /v`, [
    ['Quick, and it runs.', '-q1,q2,q3, ^t'],
    ['Everything is in there.', 't>a, t>b, t>c, t>d, t>e'],
    ['Five in a row?', '+q1, q1>c!, q1>a!, L0!'],
    ['A bot?', '+q2, q2>b!'],
    ['A test, without a keyboard?', '+q3, q3>b!, q3>d!'],
    ['Each question hits the same class.', '^t'],
  ], 'if (b[0][0] == b[0][1] && b[0][1] == b[0][2]) …   // eight times'),
  sc(`m play(1 1) /v || g1 running? /h || g2 on the board? /h || g3 empty? /h
      p place /g || h history.push /g || s status /g || t other turn /g`, [
    ['A move.', '-p,h,s,t, ^m, L0'],
    ['First only ASK. Three times.', 'm>g1, g1>g2, g2>g3'],
    ['One no: out, and nothing has been changed.', 'g3>m!, g3:b'],
    ['All yes: now change.', 'g3:g, g1,g2:g, g3>>p, L1'],
    ['Write it down.', 'p>>h'],
    ['Look who has won. Then the other one.', 'h>>s, s>>t'],
  ], 'if (status != RUNNING || !board.isFree(r, c)) throw …;\nboard.place(m); history.push(m); status = …; turn = turn.other();'),
  sc(`a0 X|O|· || d1 ↔ 0 1 /v
      a1 ·|X|O || d2 ↕ 1 0 /v
      a2 O|·|X || d3 ⤡ 1 1 /g
      n $in a row=1 || d4 ⤢ 1 -1 /v`, [
    ['This one was just placed.', 'a22:h, ^d1'],
    ['Only a line THROUGH it can be new.', '^a2'],
    ['Go one way along …', 'a11:g, n=2, ^d3'],
    ['… until something else comes. Then the other way.', 'a00:g, n=3:g'],
    ['Three!', 'a22:g'],
    ['Four directions. Not the whole board.', '^d1,d2,d3,d4, L0'],
  ], '1 + count(b, m, dr, dc) + count(b, m, -dr, -dc) >= k'),
  sc(`a0 X|·|O || r0 $row 0=0
      a1 ·|X|· || r1 $row 1=1
      a2 ·|·|· || r2 $row 2=0
      d $diagonal=2 || k only if k equals n /b`, [
    ['No counting at all: remember sums.', '-k, ^r0,r1,r2,d'],
    ['X counts plus 1, O minus 1.', '^a0, L0'],
    ['X down on the right: row 2 …', 'a22=X:h, r2=1:h'],
    ['… and the diagonal.', 'd=3:g'],
    ['When one reaches 3: won. Without a loop.', 'a00:g, a11:g, a22:g'],
    ['But “4 in a row on 10 × 10” it cannot do.', '+k'],
  ], 'Math.abs(diag += d) == n'),
  sc(`a0 X|O|X || f full? → draw /b
      a1 O|X|O || w won? → X wins /g
      a2 O|X|· || o 1 won?  2 full?  3 go on /g`, [
    ['One cell left.', '-f,w,o, a22:h'],
    ['X takes it.', 'a22=X:h'],
    ['Asked first: full? Draw!', '+f, a22>f!'],
    ['Wrong. Look at the diagonal.', 'a00:g, a11:g, a22:g'],
    ['So first: won?', '-f, +w, a22>w'],
    ['Then full, then go on.', '+o, L0'],
  ], 'if (rule.wins(board, m)) … else if (board.isFull()) DRAW else RUNNING'),
  sc(`a0 X|·|· || h3 X (2 2) /h
      a1 ·|·|O || h2 O (1 2) /v
      a2 ·|·|X || h1 X (0 0) /v
      t $turn=O || s $status=RUNNING`, [
    ['The moves lie on a pile.', '^h1,h2,h3'],
    ['Undo: take the top one.', 'h3:b, L0'],
    ['Empty the cell.', 'h3>a2, a22=·:b, L1'],
    ['It is X’s turn again.', '-h3, t=X:g, a22:n'],
    ['And the game is running again, even if it was won.', 's=RUNNING:g'],
    ['No copy of the board. The pile knows enough.', '^h2'],
  ], 'Move m = history.pop();\nboard.clear(m.row(), m.col()); turn = m.mark(); status = RUNNING;'),
  sc(`g game loop /g || p Player: next(board mark) /h
      a keyboard /v || b script (test) /g || c first free cell /v || d minimax /h`, [
    ['“Where to?”', '-a,b,c,d, g>p, L0'],
    ['Somebody at the keyboard.', '+a, p>a, a>p'],
    ['Or a list, for the test.', '+b, p>b, b>p'],
    ['Or a very simple bot.', '+c, p>c, c>p'],
    ['Or one that never loses.', '+d, p>d, d>p'],
    ['The loop does not notice.', 'p>g, ^g'],
  ], 'int[] cell = players.get(turn).next(board, turn); game.play(cell[0], cell[1]);'),
  sc(`n my turn: take the largest /g
      a move A /v || b move B /v || c move C /v
      a1 −1 /b || a2 +1 /g || b1 0 /h || b2 +1 /g || c1 −1 /b || c2 0 /h`, [
    ['Try each move.', '-a1,a2,b1,b2,c1,c2, n>a, n>b, n>c'],
    ['And each answer to it. Down to the end.', '+a1,a2,b1,b2,c1,c2, a>a1, a>a2, b>b1, b>b2, c>c1, c>c2'],
    ['The other one picks the worst for me.', 'a=move A: −1:b, b=move B: 0:g, c=move C: −1:b'],
    ['I take the best of these.', 'b>n, b:g'],
    ['Nothing is hoped for. So it never loses.', '^b'],
    ['Positions come again and again: remember them. 5,478 are enough.', 'L0'],
  ], 'best = Math.max(best, -value(boardAfterMove, otherMark))'),
  sc(`a row; column; both diagonals /g || b draw with a full board /g || c won with the NINTH move /g
      d cell taken: exception; same player /g || e after the end: refused /g || f undo a winning move /g || h five in a row on 10 × 10 /g`, [
    ['One test per RULE.', '-b,c,d,e,f,h, ^a'],
    ['Full, nobody.', '+b'],
    ['This one catches the wrong order.', '+c, L0'],
    ['Taken: the turn must not change.', '+d'],
    ['Over is over.', '+e'],
    ['Back, and play on. And another size.', '+f, +h'],
  ], 'checkEq(Status.X_WINS, play(3, 3, "00 11 01 22 02").status())'),
  qa('What comes when it runs?', [['Connect Four?', 'other move rule', 'Column instead of cell.'], ['three players?', 'a list of marks', '(i + 1) % size.'], ['online?', 'server owns it', 'One lock per game.'], ['save?', 'the list of moves', 'Play it again.']], 'Open for new rules. Game and Board stay closed.'),
  qa('What to remember.', [['n and k', 'handed in', 'Never a 3.'], ['check', 'then change', 'All or nothing.'], ['won?', 'from the last move', 'Four directions.'], ['order', 'won before full', 'Ninth move.'], ['undo', 'pile of moves', 'No copies.']], 'Check → place → won? → full? → next one.'),
];

const chess = [
  sc(`q “Design chess” /v || t 45 minutes /b
      a 6 kinds /h || b 3 special moves /h || c check; mate; stalemate /h || d draws /h
      w Can you cut it so that the rest FITS in? /g`, [
    ['Very many rules.', '-w, ^q'],
    ['Six ways of moving, and special ones.', '^a,b'],
    ['And several ways to end.', '^c,d'],
    ['In 45 minutes? Nobody can.', '^t'],
    ['They know that. They look at this.', '+w, q>w'],
  ]),
  sc(`a now /g || b prepare a place /h || c not today /d
      a1 board; moving; capturing; turns /g || a2 check; mate; stalemate /g
      b1 castling; en passant; promotion /h || c1 clocks; repetition; online /d`, [
    ['Three heaps.', '-a1,a2,b1,c1, ^a,b,c'],
    ['This gets built.', 'a>>a1, a>>a2'],
    ['For this you only leave room.', 'b>>b1'],
    ['And this you say aloud: not now.', 'c>>c1'],
    ['15 minutes moving, 25 turns, 35 mate.', '^a1,a2'],
  ]),
  sc(`a Square(4 1) = e2 /h || b Piece(WHITE KNIGHT) /h || c Move(e2 c3) /h
      d Board: which piece where? /g || e Game: whose turn? what is allowed? /g
      x piece knows its square /b`, [
    ['Three values. Never change.', '-d,e,x, ^a,b,c'],
    ['Two that have a state.', '+d, +e'],
    ['Where does the knight stand? The BOARD knows.', 'd~b, L0'],
    ['The piece as well?', '+x, x>b!'],
    ['Then two truths. One day they differ.', 'x:b'],
    ['One place is enough.', '-x, ^d'],
  ], 'Piece[][] cells = new Piece[8][8];   // null = empty'),
  sc(`p abstract Piece /v
      a Rook /d || b Bishop /d || c Queen /d || d King /d || e Knight /d || f Pawn /h
      k enum Kind: directions + slides? /g`, [
    ['Six subclasses. That is how it stands in the book.', '-k, p~a, p~b, p~c, p~d, p~e, p~f'],
    ['Look inside.', '^a,b,c,d,e'],
    ['Five times the same loop, only other directions.', 'a,b,c,d,e:b'],
    ['Then the difference is DATA.', '-a,b,c,d,e, p:d, +k, L0'],
    ['Only the pawn is really different.', '^f'],
    ['Both are right. Say why you chose.', '^k'],
  ], 'QUEEN(true, ALL)   KING(false, ALL)   KNIGHT(false, JUMPS)'),
  sc(`a0 ·|·|·|·|· || r ♜ rook: slides /g
      a1 ♟|·|·|·|· || k ♞ knight: one jump /h
      a2 ·|·|·|·|· || _
      a3 ♜|·|·|♟|· || _`, [
    ['The rook goes.', 'a30:g, ^r'],
    ['Upwards: free, go on.', 'a20:h'],
    ['Somebody of the other colour: take, and stop.', 'a10:b'],
    ['To the right: free, free …', 'a31:h, a32:h'],
    ['… taken. Behind it nothing more.', 'a33:b, L0'],
    ['The knight does the same, only it stops after ONE.', '^k'],
  ], 'do { sq = sq.plus(step); if (outside) break; out.add(sq); } while (slides && at(sq) == null);'),
  sc(`a0 ·|·|♜|·|· || r e8: black rook /b
      a1 ·|·|·|·|· || _
      a2 ·|·|·|·|· || n may the knight go? /h
      a3 ·|·|♘|·|· || w e2: white knight /v
      a4 ·|·|♔|·|· || k e1: white king /g`, [
    ['The knight stands between them.', 'a02:b, a32:v, a42:g'],
    ['By its way of moving it may jump.', 'a21=○:h, a23=○:h'],
    ['It does …', 'a32=·, a21=♘:h'],
    ['… and the way is free.', 'a12:b, a22:b, a32:b, r>k!'],
    ['The king would be taken.', 'a42:b'],
    ['So: not allowed. Way of moving is not yet a legal move.', 'a21=·:n, a32=♘:v, a12:n, a22:n, a42:g, n=no: pinned:b'],
  ]),
  sc(`c candidates /v || m make /h || k king attacked? /h || u take back /v || l legal ✓ /g || x away /b`, [
    ['How do you find all of these? Try it!', '-l,x, ^c'],
    ['Really make the move.', 'c>m, L0'],
    ['Look: is my king attacked?', 'm>k, L1'],
    ['Take it back. In any case.', 'k>u, L2'],
    ['Not attacked: legal.', 'u>>l'],
    ['Attacked: away. Pinned, blocked, double check: all solved by this one rule.', 'u>>x!'],
  ], 'make(move);\nif (!inCheck(mover)) legal.add(move);\nundo();'),
  sc(`q1 king attacked? /h || q2 a legal move? /h
      a yes; no: CHECKMATE /b || b no; no: STALEMATE /d || c yes; yes: CHECK /h || d no; yes: goes on /g`, [
    ['The end: only two questions.', '-a,b,c,d, ^q1,q2'],
    ['Attacked, and nothing helps.', '+a, q1>a, q2>a'],
    ['Not attacked, but cannot move: a draw!', '+b, q1>b, q2>b'],
    ['Attacked, but there is a way.', '+c, q2>c'],
    ['Otherwise simply on.', '+d'],
    ['No extra rules for mate.', 'L0'],
  ], 'legalMoves().isEmpty() ? (inCheck ? CHECKMATE : STALEMATE) : (inCheck ? CHECK : RUNNING)'),
  sc(`a0 ♔|·|·|♖|· || c castling: two pieces move /h
      a1 ·|·|·|·|· || _
      b0 ♟|♙|·|·|· || e en passant: taken NEXT to the target /h
      b1 ·|·|·|·|· || p promotion: becomes another one /h
      m so a move is more than “from → to” /g`, [
    ['Three exceptions.', '-c,e,p,m, ^a0'],
    ['King and rook at once.', '+c, a00=·, a02=♔:g, a03=·, a01=♖:g'],
    ['Only if neither has ever moved. So one needs the PAST.', 'L0'],
    ['Taken, though it does not stand on the target.', '+e, b00=·:b, b01:h'],
    ['The pawn at the end becomes a queen.', '+p'],
    ['All three say: from and to are not enough.', '+m'],
  ], '(touched & (bit(kingHome) | bit(rookHome))) == 0'),
  sc(`b board /v || p %Done;move=e5 d6;moved=♙;captured=♟ from d5;touched=…;en passant=before /g || s pile /h || x only the move: what was taken? /b`, [
    ['In tic-tac-toe the move was enough.', '-p,s, ^x'],
    ['Here something disappears: the taken piece.', 'b>x!'],
    ['So put down everything that cannot be calculated back.', '-x, +p, b>p, L0'],
    ['On the pile.', 'p>>s'],
    ['Undo: take it off, put everything back.', 's>p, p>b'],
    ['It runs thousands of times, when trying moves too.', '^s'],
  ], 'record Done(Move move, Piece moved, Piece captured, Square capturedAt, long touched, Square ep) {}'),
  sc(`u interface /v || l legalMoves() /g || p play("e2e4") /g || s status() /g || g Game /h || x e2e5: not in the list ✗ /b`, [
    ['What does the outside need?', '-x,p,s, u>l'],
    ['To light up the targets.', 'l>g, g>l'],
    ['To move.', '+p, u>p'],
    ['Looked up in the list of legal ones.', 'p>l, L0'],
    ['Not in there: refused. No second check.', '+x, p>x!'],
    ['And how it stands.', '+s, u>s'],
  ], 'legalMoves().stream().filter(m -> m.toString().equals(text)).findFirst().orElseThrow(…)'),
  sc(`a $depth 1=20 || b $depth 2=400 || c $depth 3=8 902 || d $depth 4=197 281
      x mine: 8 901 /b || y one rule is missing /b || z mine: 8 902 ✓ /g`, [
    ['Are ALL rules right?', '-x,y,z, ^a'],
    ['Count: 20 first moves.', 'a:g, L0'],
    ['20 answers each.', 'b:g'],
    ['After three. The world knows this number.', 'c:g'],
    ['One less?', '+x, x>c!, +y'],
    ['The same: very probably everything is right.', '-x,y, +z, z>c, d:g'],
  ], 'perft(d) = d == 0 ? 1 : sum over legal moves of perft(d - 1)'),
  qa('Where does the new go?', [['clock', 'class Clock', 'Beside Game.'], ['three times the same', 'map in Game', 'Position → how often.'], ['50 moves', 'a counter', 'Back to 0 at a capture.'], ['computer', 'Player', 'Plays by legalMoves.']], 'One class more. Kind stays as it is.'),
  qa('What to remember.', [['where?', 'the board knows', 'Not the piece.'], ['five kinds', 'one loop', 'Data, not classes.'], ['legal?', 'make; look; undo', 'All cases.'], ['end', 'two questions', 'Attacked? Any move?'], ['proof', 'count', '20; 400; 8 902.']], 'Candidates → make → king safe? → undo → legal.'),
];

const snake = [
  sc(`p player /v || d die: 4 /h || a0 1|2|3|4|5|6|7|8 || g nothing to decide. Only chance /b || t how do you TEST chance? /g`, [
    ['Throw.', '-g,t, p>d'],
    ['Go.', 'd>a0, a03:h'],
    ['A ladder: up. A snake: down.', 'a03:n, a07:g'],
    ['Nobody decides anything here.', '+g'],
    ['So the interesting question is this one.', '+t'],
  ]),
  sc(`q1 start on 0 or 1? /v || q2 100 exactly? /v || q3 a six: again? /v || q4 three sixes? /v
      r %Rules;exactFinish=true;extraTurnOnSix=true /g`, [
    ['Everybody knows OTHER rules.', '-r, ^q1'],
    ['Too far: stay, or bounce back?', '^q2'],
    ['And the six?', '^q3,q4'],
    ['Do not guess. Ask.', 'q1,q2,q3,q4:h'],
    ['And make switches of the answers.', '+r, q2>r, q3>r, L0'],
  ], 'record Rules(boolean exactFinish, boolean extraTurnOnSix) {}'),
  sc(`s Snake: head; tail /b || l Ladder: bottom; top /b
      j Jump: from → to /g
      m %jumps;4=14;9=31;17=7;99=78 /g || r land(17) = 7 /h || r2 land(18) = 18 /v`, [
    ['Two classes.', '-j,m,r,r2, ^s,l'],
    ['What do they DO? Whoever lands here goes there.', 's>l'],
    ['Both. Then it is one.', 's,l:d, +j, s>j, l>j'],
    ['One map.', '+m, j>m, L0'],
    ['On 17: down to 7.', '+r, m>r'],
    ['On 18: nothing. Stays.', '+r2'],
  ], 'int land(int cell) { return jumps.getOrDefault(cell, cell); }'),
  sc(`a 100 → 5 /b || b 4 → 14 and 4 → 30 /b || c 4 → 14 and 14 → 4 /b || d snakes on 94 … 99 /b
      a1 nobody wins /b || b1 which one? /b || c1 round in circles /b || d1 nobody gets past /b`, [
    ['A board can be broken.', '-a1,b1,c1,d1, ^a,b,c,d'],
    ['A snake on the finish.', 'a>>a1'],
    ['Two from the same square.', 'b>>b1'],
    ['Up, down, up, down …', 'c>>c1'],
    ['Six snakes in front of the finish: no throw jumps over them.', 'd>>d1, L0'],
  ], 'if (from == size) throw new IllegalArgumentException("jump on the finish");'),
  sc(`o Board.of(size jumps) /g
      a from: 1 … 99 /h || b to: 1 … 100 /h || c from ≠ to /h || d no from twice /h || e no chain /h
      b1 Board: right, for ever /g || x exception /b`, [
    ['Check at the door.', '-b1,x, ^o'],
    ['Everything in range?', 'o>a, o>b, a,b:g'],
    ['Leads somewhere? Only one per square?', 'o>c, o>d, c,d:g, L0'],
    ['Does one end where another begins?', 'o>e, e:g'],
    ['One no: no board comes into being.', 'o>>x!'],
    ['Otherwise it can never be wrong again. All games may share it.', '-x, o>>b1'],
  ], 'if (map.putIfAbsent(j.from(), j.to()) != null) throw …("two jumps start on " + j.from());'),
  sc(`g Game /g || d interface Dice: roll() /h
      a random 1–6 /v || b two dice: sum /v || c 6 6 6 (test) /g || x new Random() in Game: test = lottery /b`, [
    ['The random number inside the game?', '-d,a,b,c, g>x!'],
    ['Then nobody can test three sixes.', '^x'],
    ['Hand the die in.', '-x, +d, g>d'],
    ['Real.', '+a, d>a'],
    ['Two.', '+b, d>b, L0'],
    ['Or one that always shows 6. Now it can be tested.', '+c, d>c'],
  ], 'Dice two = () -> r.nextInt(1, 7) + r.nextInt(1, 7);'),
  sc(`a0 5|6|7|8|9|…|31 || d $throw=2 || r %Turn;from=7;rolls=2;to=31 /g`, [
    ['Asha stands on 7.', '-r, a02:h'],
    ['Throws 2.', '^d'],
    ['7 + 2 = 9.', 'a02:n, a04:h'],
    ['A ladder starts on 9.', 'a04>a0 ladder, a04:g'],
    ['31.', 'a04:n, a06:g'],
    ['Give back what happened. Do not print it.', '+r, L0'],
  ], 'Turn[player=Asha, rolls=[2], from=7, to=31]'),
  sc(`f front || a Ravi /g || b Meera /v || c Asha /v
      r finished: ranking /h || x index (i + 1) % n: points to the wrong one /b`, [
    ['A queue at the bus stop.', '-x, ^a, L0'],
    ['Ravi plays, and goes to the back.', 'a=Meera:g, b=Asha, c=Ravi'],
    ['Meera plays, and wins.', '^a'],
    ['She simply does not come back.', 'a>r, r=finished: Meera:g, a=Asha:g, b=Ravi, c=–:d'],
    ['With a number instead of a queue …', '+x'],
    ['… somebody is skipped as soon as one leaves.', 'x:b'],
  ], 'Player p = queue.poll(); … if (won) ranking.add(p); else queue.add(p);'),
  sc(`p %player;position=20 /v || c $pos (only here)=20 || d1 6 /h || d2 6 /h || d3 6 /b || x all void: back to 20 /g`, [
    ['The turn begins on 20.', '-d1,d2,d3,x, ^p,c'],
    ['A six. Go on in the COPY.', '+d1, c=26:h'],
    ['Again.', '+d2, c=32:h'],
    ['Third six: everything void!', '+d3, c=–:d'],
    ['The player never moved. Nothing to repair.', '+x, ^p'],
    ['Only at the end write it to the player. A small transaction.', 'L0'],
  ], 'int pos = player.position;  …  if (sixes == 3) return void;  player.position = pos;'),
  sc(`a 0 /h || q queue /v
      b0 1|2|3|4→14|5|6
      c0 15|16|17→7|18|…
      n $throws=0`, [
    ['With the best luck: how many throws?', '-b0,c0, ^a'],
    ['One throw: these six.', '+b0, a>b0, n=1:h'],
    ['The ladder counts at once: 14.', 'b03:g'],
    ['Two throws: everything one can reach from there.', '+c0, b0>c0, n=2:h'],
    ['Wave after wave. Each square only the FIRST time.', '^q, L0'],
    ['The wave that touches 100 has the answer.', 'n=7:g'],
  ], 'for (int d = 1; d <= 6; d++) { int next = board.land(cur + d); if (dist[next] < 0) … }'),
  sc(`s square 99 /v || t six throws /h || a five times: too far; stay /d || b once: 100 /g || e $E(99)=6 || l all squares: 100 equations /v`, [
    ['How long on average?', '-a,b,e,l, ^s'],
    ['One throw, six possibilities.', 's>t'],
    ['Five times nothing.', '+a, t>a, a>s'],
    ['Once done. So on average six throws.', '+b, t>b, +e, e=6:g'],
    ['For the others: one plus the average of the next ones.', '+l, L0'],
    ['Snakes lead back, so it goes in circles. Repeat until nothing moves any more.', '^l'],
  ], 'E[s] = 1 + (E[land(s+1)] + … + E[land(s+6)]) / 6'),
  sc(`c crocodile: 5 back /v || m mine: miss two turns /h
      j jumps: from → to /g || e interface Effect: apply(player) /g || x if … else if … /b`, [
    ['New things on the board.', '-j,e,x, ^c,m'],
    ['The crocodile? 40 → 35. An ordinary jump!', 'c>>j'],
    ['The mine changes the PLAYER, not the square.', '^m'],
    ['An if for each new thing?', '+x, m>x!'],
    ['Now an interface is worth it. Not before.', '-x, m>>e, L0'],
  ], 'interface Effect { void apply(Player p); }'),
  qa('What is asked at the end?', [['test chance?', 'die from a list', 'Seed for the rest.'], ['who throws online?', 'the server', 'Turn number.'], ['one leaves?', 'out of the queue', 'Order stays.']], 'Throwing on the phone? Then everybody throws a six.'),
  qa('What to remember.', [['snake; ladder', 'one Jump', 'Same behaviour.'], ['bad board', 'constructor', 'Never comes to be.'], ['die', 'handed in', 'Can be replayed.'], ['whose turn', 'queue', 'Not an index.'], ['turn', 'work on a copy', 'Then write.']], 'Take → throw → land → won? → to the back.'),
];

const parking = [
  sc(`c car /v || i enter → ticket /g || p pay → amount /h || o exit /g || x fifteen empty classes /b`, [
    ['The question asked most often.', '-x, ^c'],
    ['In.', 'c>i'],
    ['Pay.', 'i>p'],
    ['Out.', 'p>o'],
    ['Many paint classes for everything in sight.', '+x, x:b'],
    ['Three methods. Begin with what HAPPENS.', '-x, ^i,p,o, L0'],
  ], 'enter(plate, type) → Ticket      pay(ticket) → amount      exit(ticket)'),
  sc(`a the system chooses: nearest that fits /g || b larger one only if no small one is free /g
      c per started hour; day cap; 15 min free /g || d pay at the machine; then 15 min to leave /g
      x reservations; subscriptions: not now /d`, [
    ['Make sentences one can test.', '-b,c,d,x, ^a'],
    ['A motorbike on a car’s place? Only then.', '+b'],
    ['What does it cost?', '+c'],
    ['Where?', '+d'],
    ['And what not.', '+x'],
  ]),
  sc(`v Vehicle: a hundred visits /v || s Spot: a hundred cars /v || e entry time: where? /h
      t %Ticket;plate=KA-01-1234;spot=1-07;entry=09:05;paid=0 /g`, [
    ['When did it come in? Where does that belong?', '-t, ^e'],
    ['To the car? It comes again and again.', 'e>v!'],
    ['To the place? Others stand there tomorrow.', 'e>s!'],
    ['It belongs to THIS stay.', '+t, e>t'],
    ['The most important thing was not in the question.', 'v~t, s~t, L0'],
  ], 'class Ticket { id, plate, spot, entry; long paid; Instant paidAt; }'),
  sc(`a motorbike~100 /v || b car~160 /v || c van~230 /v
      s SMALL~100 /g || m MEDIUM~160 /g || l LARGE~230 /g
      x class Car extends Vehicle {}  — empty /b`, [
    ['Subclasses? What do they do differently?', '-s,m,l, ^x'],
    ['Nothing. They are only names.', 'x:d'],
    ['An order: small, medium, large.', '+s, +m, +l'],
    ['Fits?', 'a>s, b>m, c>l, L0'],
    ['A car also fits into the large one.', 'b>l'],
    ['The van not into the middle one.', 'c>m!'],
  ], 'boolean fits(VehicleType t) { return size.compareTo(t.needed) >= 0; }'),
  sc(`s small: 1-01 /v
      m0 1-02|1-05|2-01 || c1 car /h
      l large: 1-09 /v || c2 car /h`, [
    ['For each size the free ones, sorted by distance.', '-c1,c2, ^s,m0,l, L0'],
    ['A car.', '+c1'],
    ['Take the first. No searching.', 'c1>m0, m00:g'],
    ['Gone from the row.', 'm00=1-05, m01=2-01, m02=–'],
    ['The middle ones are all gone?', 'm00=–, m01=–, +c2, c2>m0!'],
    ['Then the next size.', 'c2>l, l=large: –:h'],
  ], 'new TreeSet<>(comparingInt(Spot::distance).thenComparing(Spot::id))'),
  sc(`g1 gate A /v || g2 gate B /v
      s1 spot 1-05: near A /g || s2 spot 1-40: near B /g
      p SpotPool with a Comparator /h || x “anywhere”: simple queue /d`, [
    ['Nearest. To which gate?', '-p,x, ^g1,g2'],
    ['For A this one.', 'g1>s1'],
    ['For B that one.', 'g2>s2'],
    ['Two orders. Taken in one means: out of BOTH.', 's1:d'],
    ['Hand the order in from outside.', '+p, L0'],
    ['And sometimes it does not matter. Then simple.', '+x'],
  ], 'new SpotPool(spots, byFloorThenDistance)'),
  sc(`a gate A /v || s 1-05: free /g || b gate B /v
      t1 ticket: 1-05 /b || t2 ticket: 1-05 /b`, [
    ['The last one. Two gates.', '-t1,t2, ^s'],
    ['A looks: free.', 'a>s, L0'],
    ['B looks: free too!', 'b>s'],
    ['A takes it.', 's=1-05: taken:h, a>>t1, L1'],
    ['B as well.', 'b>>t2!, s:b, L1!'],
    ['Two tickets, one place. Between looking and taking there was a gap.', '^t1,t2'],
  ], 'if (spot.isFree()) {      // B is in here too\n  spot.take(); }'),
  sc(`a gate A /v || s0 1-05|2-01 || b gate B /v || c gate C /v
      a1 1-05 /g || b1 2-01 /g || c1 null: full /h`, [
    ['Free means: lies in the set.', '-a1,b1,c1, ^s0'],
    ['A pulls the first out.', 'a>s0, s00=2-01, s01=–, a>>a1, L0'],
    ['Finding and taking are ONE movement.', '^a1'],
    ['B pulls: another one.', 'b>s0, s00=–, b>>b1'],
    ['C: nothing there.', 'c>s0, c>>c1!'],
    ['What is not in there nobody can take twice.', '^s0'],
  ], 'Spot s = free.get(size).pollFirst();   // ConcurrentSkipListSet: atomic'),
  sc(`p FeePolicy: type; in; out → cents /g
      a 15 min → 0 /v || b 16 min → 2.00 /h || c 60 min → 2.00 /v || d 61 min → 4.00 /h || e 10 h → 12.00 cap /g`, [
    ['Time in, money out. Nothing else.', '-a,b,c,d,e, ^p'],
    ['A quarter of an hour: free.', '+a, p>a'],
    ['One minute more.', '+b, p>b'],
    ['Up to an hour the same. Then the next one.', '+c, +d, p>c, p>d, L0'],
    ['Never above the cap.', '+e, p>e'],
    ['No clock inside. So one can test it with a table.', '^p'],
  ], 'long hours = (minutes + 59) / 60;'),
  sc(`e in 09:00 /v || p paid 10:00: 2.00 /g || x out 10:40: too late /b
      a wrong: count anew from 10:00 → free /b || b right: whole stay − paid = 4.00 − 2.00 /g`, [
    ['Paid.', '-x,a,b, e>p'],
    ['Then had a coffee.', '+x, p>x'],
    ['Only count from the payment? Another free quarter each time!', '+a, a:b'],
    ['The whole stay, minus what has been paid.', '-a, +b, L0'],
    ['Works after three payments too.', '^b'],
  ], 'long due = policy.cents(type, entry, now) - paid;'),
  sc(`t ticket known? /h || p paid? /h || m within 15 min? /h || r remove the ticket /g || f give the place back /g || x first give back: two cars /b`, [
    ['At the barrier. Three questions.', '-r,f,x, t>p, p>m'],
    ['All right.', 't,p,m:g'],
    ['First the ticket away.', 'm>>r, L0'],
    ['Whoever succeeds in that gives the place back. Only one can.', 'r>>f'],
    ['The other way round?', '+x, x>f!'],
    ['Then another car drives in, though this one is still standing there.', '^x'],
  ], 'if (tickets.remove(id, t)) pool.release(t.spot);'),
  sc(`a borders: 15 16 60 61 minutes /g || b nearest first; then larger /g || c full; one out; in /g || d out without paying: no /g
      r 8 threads; 50 places /h || s 50 tickets; 50 different places /g`, [
    ['The borders of the tariff.', '-b,c,d,r,s, ^a'],
    ['Which place?', '+b'],
    ['Full, one drives out, the same car again.', '+c'],
    ['Not paid. Too late. Twice with one ticket.', '+d'],
    ['And the race.', '+r, L0'],
    ['Exactly 50, no place twice.', 'r>>s'],
  ], 'assert tickets == 50 && distinct(spots) == 50 && free == 0'),
  qa('What comes next?', [['weekend tariff', 'another FeePolicy', 'By date.'], ['reserve', 'hold with an end', 'Like in the cinema.'], ['electric cars', 'features at the spot', 'A set.'], ['free places', 'counter', 'Per size.'], ['several servers', 'row in the database', 'taken_by IS NULL.']], 'Always one new piece. The rest stays.'),
  qa('What to remember.', [['the main thing', 'the ticket', 'The stay.'], ['kinds', 'an enum', 'With an order.'], ['take', 'pollFirst()', 'One movement.'], ['price', 'pure function', 'No clock.'], ['exit', 'ticket; then spot', 'Never the other way.']], 'In → pay → out.'),
];

const cinema = [
  sc(`a0 F7|F8|F9 || u1 Ana /v || u2 Ben /v || r reading: easy /d`, [
    ['Look for films, look at the plan.', '^r'],
    ['Nearly everything is only reading.', 'u1>a0, u2>a0'],
    ['But then …', 'r:d, ^a0'],
    ['… both want F7.', 'u1>a0, u2>a0!, a00:b'],
    ['Those few seconds are the whole question.', '^a0'],
    ['Free, held for 5 minutes, booked.', 'a00=F7 held:h, L0'],
  ], 'FREE → HELD (5 min) → BOOKED'),
  sc(`k films; cinemas; search: another service /d
      h hold(show user seats) /g || c confirm(hold payment) /g || x cancel(hold) /v || a available(show) /v`, [
    ['Two halves.', '-h,c,x,a, ^k'],
    ['That one is only read. Say so, and leave it.', 'k:d'],
    ['The core has four methods.', '+h, +c, +x, +a'],
    ['Hold: one is taken, or more than 6: no.', '^h'],
    ['Confirm: too late? Money back.', '^c'],
  ]),
  sc(`h Seat F7 in hall 2 /v
      s1 18:00 · F7 booked /b || s2 21:00 · F7 free /g || s3 23:30 · F7 held /h
      x boolean booked in Seat /b`, [
    ['The chair exists once.', '-s1,s2,s3, ^h'],
    ['“Booked”: write it on the chair?', 'h>x!'],
    ['For which film then?', 'x:b'],
    ['At six yes, at nine no.', '-x, +s1, +s2, h~s1, h~s2'],
    ['The state belongs to chair AND show.', '+s3, h~s3, L0'],
  ], 'PRIMARY KEY (show_id, seat)'),
  sc(`a pay first /b || b seat first /b || c hold with an end /g
      a1 two pay; one gets it /b || b1 never paid: blocked for ever /b || c1 5 minutes; then free again /g || d lock for 5 minutes /b`, [
    ['What first?', '-a1,b1,c1,c,d, ^a,b'],
    ['Pay: then one has paid for nothing.', 'a>>a1'],
    ['Take the seat: and he goes to lunch.', 'b>>b1'],
    ['Keep the database locked meanwhile?', '+d, d:b, L0!'],
    ['No. A reservation that ends by itself.', '-d, +c, c>>c1'],
  ], 'BEGIN; … wait for the payment page … COMMIT;   // never'),
  sc(`a0 F7|F8|F9|F10 || h Hold 12 /h || x F9 taken: nothing at all /b`, [
    ['A family: three seats.', '-x,h, ^a0'],
    ['First ONLY look.', 'a00:h, a01:h, a02:h, L0'],
    ['All free. Now take all.', '+h, a00=F7 ·12:g, a01=F8 ·12:g, a02=F9 ·12:g, L1'],
    ['And if F9 had been taken?', 'a00=F7:n, a01=F8:n, a02=F9:b, -h'],
    ['Then none. Nobody wants two of three.', '+x'],
    ['Take one after another, and you have to give back.', '^x'],
  ], 'for (s : seats) if (!isFree(s)) throw …;\nfor (s : seats) map.put(s, hold);'),
  sc(`h %Hold 12;status=HELD;expires=18:05:00 /h || n $now=18:03 || q still active? yes /g || t a timer for each seat /b`, [
    ['Who gives the seat back?', '-q, ^h'],
    ['A timer for each one? And after a restart?', '^t'],
    ['Not needed. Whoever looks compares.', '-t, +q, h>q, n>q, L0'],
    ['18:05:01.', 'n=18:05 +1 s:h'],
    ['Over. So the seat IS free.', 'q=still active? no:b'],
    ['Nobody had to do anything.', '^n,h'],
  ], 'boolean isActive(Instant now) { return status == HELD && now.isBefore(expiresAt); }'),
  sc(`u1 Ana: has F7 /v || f7 F7 /h || f8 F8 /h || u2 Ben: has F8 /v || s one lock per show /g`, [
    ['A lock for each seat?', '-s, u1~f7, u2~f8'],
    ['Ana now wants F8.', 'u1>f8!'],
    ['Ben now wants F7.', 'u2>f7!'],
    ['Both wait. For ever.', 'f7,f8:b'],
    ['Sort, or simply one lock per show.', '+s, u1/f7, u2/f8, f7,f8:g, L0'],
    ['Held for microseconds. No payment inside!', '^s'],
  ], 'synchronized (show) { … }      // microseconds, no I/O inside'),
  sc(`p money arrives: 18:05:03 /h || h hold: until 18:05:00 /b || q seats untouched? /h || a BOOKED /g || b REFUND /b`, [
    ['Paid at 18:04:58. The message takes 5 seconds.', '-q,a,b, ^p'],
    ['The hold is over.', 'p>h!'],
    ['Simply book? Perhaps somebody sits there.', '+q, h>q'],
    ['Nobody has taken them: fine, book.', 'q>>a'],
    ['Taken: money back.', 'q>>b!'],
    ['Look again, inside the lock.', '^q, L0'],
  ], 'enum Result { BOOKED, REFUND }'),
  sc(`m1 confirm(12 P9) /v || m2 confirm(12 P9) again /v || m3 confirm(12 P10) /h || h %Hold 12;status=HELD;payment= /g || a BOOKED /g || b REFUND /b`, [
    ['The payment service reports.', '-m2,m3,a,b, m1>h, h.status=BOOKED, h.payment=P9'],
    ['Booked.', 'h>>a'],
    ['It reports once more. It always does.', '+m2, m2>h'],
    ['The same payment: the same answer.', 'h>a, L0'],
    ['ANOTHER payment for it?', '+m3, m3>h'],
    ['Paid twice: give this one back.', 'h>>b!'],
  ], 'if (hold.status == BOOKED) return paymentId.equals(hold.paymentId) ? BOOKED : REFUND;'),
  sc(`s1 server 1 /v || s2 server 2 /v
      t0 F7|FREE|–
      t1 F8|FREE|–
      n $rows changed=– || o COMMIT /g || x ROLLBACK /b`, [
    ['Two servers. A lock in Java holds only on one.', '-o,x, ^s1,s2'],
    ['So let the ROW decide.', 's1>t0, L0'],
    ['Wanted two, got two.', 't01=HELD:h, t11=HELD:h, t02=s1, t12=s1, n=2:g'],
    ['Right.', '+o'],
    ['Server 2: F8 and F9. F8 no longer fits the condition.', '-o, s2>t1!, n=1:b'],
    ['One of two: everything back.', '+x'],
  ], "UPDATE show_seat SET … WHERE seat IN (…) AND (status = 'FREE' OR expires_at < now())"),
  sc(`a F7 gold 300 /v || b F8 gold 300 /v || f fee 40 /h || p PricePolicy /g || s $total=640 || w weekend; discount: put round it /h || k stored: stays /g`, [
    ['What does it cost?', '-s,w,k, ^p'],
    ['Seat by seat.', 'a>p, b>p'],
    ['Plus the fee.', 'f>p, +s'],
    ['Weekend? A shell around it.', '+w, w>p'],
    ['Store the result.', '+k, s>k, L0'],
    ['Tomorrow’s new price does not touch this booking.', '^k'],
  ], 'record Line(String seat, long baseCents, long discountCents) {}'),
  sc(`c clock: + 5 min /h || a another one gets the seat /g || b old one pays: REFUND /g || d one second before: BOOKED /g
      u 400 users; each two neighbours; 100 seats /h || s no seat twice; no half pair /g`, [
    ['Turn the clock forward. In the test one can.', '-a,b,d,u,s, ^c'],
    ['Free again.', 'c>>a'],
    ['Whoever pays now gets the money back.', 'c>>b'],
    ['One second before: still good.', 'c>>d'],
    ['And 400 at once.', '+u'],
    ['What must hold.', 'u>>s, L0'],
  ], 'A1+A2   A3+A2   A3+A4   A5+A4 …'),
  qa('What comes after the core?', [['cancel?', 'status CANCELLED', 'Refund by time.'], ['one lonely seat left?', 'a rule when holding', 'SeatPolicy.'], ['choose for me', 'SeatFinder', 'Best block.'], ['a rush', 'plan from the cache', 'The UPDATE decides.']], 'The plan may be 2 seconds old. The booking may not.'),
  qa('What to remember.', [['state', 'show + seat', 'Not the chair.'], ['hold', 'with an end', 'No timer.'], ['several', 'check all; take all', 'Or nothing.'], ['lock', 'per show', 'Microseconds.'], ['late money', 'look again', 'Book or refund.']], 'Hold (µs) → pay (minutes; no lock) → confirm (µs).'),
];

const lift = [
  sc(`b floor 3: “up” /v || c lift /g || i inside: “9” /v || n $people=1 || w which next? /h`, [
    ['Somebody presses.', 'b>c, -w'],
    ['Gets in, presses 9.', 'i>c'],
    ['On the way others press.', 'n=4:h'],
    ['Where to first?', '+w, c>w'],
    ['Everybody knows lifts. So one hears a wrong answer at once.', '^w, L0'],
  ], 'call(3, UP) → Dispatcher → Elevator → step() step() step()'),
  sc(`a corridor: (3 UP) /v || b inside: 9 /h
      u up: 3 5 /v || d down: 7 /v || c car: 9 /h`, [
    ['Two kinds of buttons.', '-u,d,c, ^a,b'],
    ['Outside: floor and DIRECTION. Where to? Unknown.', 'a>>u'],
    ['Downwards: another heap.', '+d'],
    ['Inside: only where to.', 'b>>c'],
    ['Sets. Pressed five times is one stop.', '^u,d,c, L0'],
  ], 'Set<Integer> car, up, down;'),
  sc(`i IDLE /d || m MOVING /v || o DOOR OPEN /g || x move with an open door /b`, [
    ['Stands still.', '-x, ^i'],
    ['A call: goes.', 'i>m'],
    ['There: opens.', 'm>o'],
    ['Closes, goes on.', 'o>m'],
    ['Nothing left: rests.', 'm>i'],
    ['No arrow for this. Then it cannot happen.', '+x, o>x!, L0'],
  ], 'if (doorOpen) { doorOpen = false; return; }'),
  sc(`f0 0|1|2|3|4|5|6|7|8|9
      q calls: 1 9 2 8 /v || n $floors travelled=0`, [
    ['It stands on 5. Four calls.', 'f05:h'],
    ['In turn: first to 1.', 'f05:n, f01:g, n=4'],
    ['All the way up to 9. Past 8 and 2!', 'f01:n, f09:g, f02:b, f08:b, n=12:h'],
    ['Down to 2.', 'f09:n, f02:g, n=19:h'],
    ['And up to 8.', 'f02:n, f08:g, n=25:b'],
    ['25 floors for four people.', '^n'],
  ]),
  sc(`f0 0|1|2|3|4|5|6|7|8|9
      d $direction=UP || n $floors travelled=0`, [
    ['The same calls. But: keep the direction.', 'f05:h, f01:v, f02:v, f08:v, f09:v'],
    ['Up: 8.', 'f05:n, f08:g, n=3'],
    ['9. Nothing more above.', 'f08:n, f09:g, n=4'],
    ['Turn.', 'd=DOWN:h, L0'],
    ['2, on the way.', 'f09:n, f02:g, n=11'],
    ['1. Twelve instead of 25.', 'f02:n, f01:g, n=12:g'],
  ], 'if (!hasAhead(dir) && !stopHere(dir)) dir = dir.opposite();'),
  sc(`d $direction=UP || f $floor=5
      a car: 5 /v || b up: 5 /v || c down: 5 /h
      r stop /g || l later: on the way down /h`, [
    ['Going up, floor 5. Stop?', '-r,l, ^d,f'],
    ['Somebody wants to get out: yes.', 'a>>r, L0'],
    ['Somebody wants up: yes.', 'b>r'],
    ['Somebody wants DOWN: go past.', 'c>>l!'],
    ['Otherwise the person rides up with you, annoyed.', '^c'],
    ['Exception: nothing more above. Then turn, and take them.', 'd=DOWN:h, c>r'],
  ], 'return car.contains(floor) || hall(dir).contains(floor);'),
  sc(`f0 0|1|2|3|4|5|6|7|8
      a Asha: 3 → 8 /v || r Ravi: 5 ↓ 0 /h || d $direction=UP`, [
    ['It stands below. Two people are waiting.', 'f00:h, f03:v, f05:h'],
    ['3: Asha gets in.', 'f00:n, f03:g, a:g'],
    ['Past 5! Ravi wants down.', 'f03:n, f05:b, ^r'],
    ['8: Asha gets out. Turn.', 'f05:h, f08:g, a:d, d=DOWN:h'],
    ['5: now Ravi.', 'f08:n, f05:g, r:g'],
    ['0. Everybody is there.', 'f05:n, f00:g, r:d'],
  ]),
  sc(`c call: 6 DOWN /v || d Dispatcher /g
      a A: on 2 going up /v || b B: on 7 going up to 10 /v || i C: standing on 8 /v
      a1 4 /h || b1 7 /b || c1 2 /g`, [
    ['Three lifts, one call.', '-a1,b1,c1, c>d'],
    ['“What would it cost you?”', 'd>a, d>b, d>i'],
    ['A comes from 2.', 'a>>a1'],
    ['B looks near. But it goes up first!', 'b>>b1'],
    ['C: two floors.', 'i>>c1'],
    ['The cheapest gets it.', 'c1>d, i:g, L0'],
  ], 'cars.stream().min(comparingInt(c -> c.cost(floor, dir)))'),
  sc(`a average waiting /v || b longest waiting /v || c electricity /v || d crowded /v
      m morning: all at the bottom /h || e evening: from everywhere down /h || s Dispatcher: exchangeable /g`, [
    ['What is a GOOD lift?', '-m,e,s, ^a'],
    ['Good average, and one waits ten minutes?', '^b'],
    ['They pull in different directions.', 'a>b!, c>d!'],
    ['Morning: empty lifts go back down.', '+m, L0'],
    ['Evening: spread out.', '+e'],
    ['So ask for the goal, and make it exchangeable.', '+s, m>s, e>s'],
  ], 'morning: idle cars return to floor 0'),
  sc(`b1 button /v || b2 button /v || b3 button /v || q BlockingQueue /h || t ONE thread /g || a cars /g || v view: read only /v`, [
    ['Buttons are pressed at any time, by many.', '^b1,b2,b3'],
    ['Do not touch the lifts! Only throw a note in.', 'b1>q, b2>q, b3>q'],
    ['One takes the notes out.', 'q>t, L0'],
    ['Distributes, moves every lift by one.', 't>a, L1'],
    ['Nobody else touches them. No lock.', '^t,a'],
    ['For the display: a finished copy.', 't>v'],
  ], 'events.drainTo(batch); batch.forEach(this::dispatch);\ncars.forEach(Elevator::step);'),
  sc(`o overload /h || m maintenance /v || f fire /b
      o1 door stays open /h || m1 calls back to the dispatcher /v || f1 all calls away; down; open; stay /b`, [
    ['What else can happen?', '-o1,m1,f1, ^o,m,f'],
    ['Too heavy: does not close. And do not stop for others.', 'o>>o1'],
    ['Repair: the waiting people must not be forgotten.', 'm>>m1, L0'],
    ['Fire: everything else no longer counts.', 'f>>f1'],
    ['An if is enough for one. For three: classes per state.', '^o1,m1,f1'],
  ], 'for (Call c : car.drainHallCalls()) dispatcher.assign(c);'),
  sc(`g 300 people; seed 42 /v || s simulation: tick; tick; tick /h
      a all arrived /g || b nobody rode the wrong way /g || c never left the building /g || d never moved with an open door /g`, [
    ['One ride: a list you expect.', '-a,b,c,d, ^s'],
    ['The whole building: 300 by chance, but always the same ones.', 'g>s'],
    ['What do you check? Not the details.', '^s'],
    ['Laws.', '+a, +b, s>a, s>b, L0'],
    ['Things that must NEVER happen.', '+c, +d, s>c, s>d'],
  ], 'arrived == 300 && maxFloor <= top && everyone rides in one direction'),
  qa('What is asked next?', [['80 floors; 30 lifts', 'zones', 'The dispatcher.'], ['door blocked', 'timer anew', '3 times: buzzer.'], ['lift broken', 'hand over the calls', 'Dispatcher.'], ['VIP', 'call with priority', 'Dispatcher.']], '“That is a question for the dispatcher. The car does not change.”'),
  qa('What to remember.', [['call', 'floor + direction', 'Outside.'], ['pressed 5 times', 'a set', 'Once.'], ['way', 'keep the direction', 'Then turn.'], ['time', 'step()', 'Testable.'], ['threads', 'one', 'And a queue.']], 'Stop = gets out here, or wants my direction.'),
];

const hotel = [
  sc(`g guest: 24 → 27 /v || n0 24|25|26|27 || x like a cinema seat? /b`, [
    ['Looks like seats in the cinema.', '^x'],
    ['But a stay covers several nights.', 'g>n0'],
    ['One …', '-x, n00:g'],
    ['… two, three.', 'n01:g, n02:g'],
    ['And EACH of them must be free.', '^n0, L0'],
    ['The thing one sells is the night.', '^n0'],
  ], 'reserve(DELUXE, 24 Dec → 27 Dec) = 3 nights'),
  sc(`q1 a kind of room or THIS room? /v || a1 kind /g
      q2 same price every night? /v || a2 no: per night /g
      q3 cancel until when? /v || a3 48 h before /g
      q4 sell more than there is? /v || a4 a number; 0 at first /g`, [
    ['Four questions, and each changes the design.', '-a1,a2,a3,a4, ^q1,q2,q3,q4'],
    ['The most important one.', 'q1>>a1'],
    ['Weekends are dearer.', 'q2>>a2'],
    ['A rule with a clock.', 'q3>>a3'],
    ['Hotels really do that.', 'q4>>a4'],
  ]),
  sc(`a0 24|25|26|27|28 || a A: 24 → 27 /g || b B: 27 → 29 /v || n $nights of A=3`, [
    ['From the 24th to the 27th. How many nights?', '-b, ^a'],
    ['24, 25, 26.', 'a00:g, a01:g, a02:g, n=3:g'],
    ['On the 27th A leaves in the morning.', 'a03:h'],
    ['And in the afternoon B moves in!', '+b, a03:v, a04:v'],
    ['So: with the first, WITHOUT the last. Then nothing collides.', '^a,b, L0'],
  ], 'long nights = ChronoUnit.DAYS.between(in, out);'),
  sc(`h0 room|Mo|Tu|We|Th
      r1 1|·|·|·|·
      r2 2|·|·|·|·
      c C: Mo → Fr /v || x no room /b || y swap B: then it fits /g`, [
    ['Two rooms. A: Monday to Wednesday.', '-c,x,y, r11=A:g, r12=A:g'],
    ['B: Wednesday to Friday. The system takes room 2.', 'r23=B:v, r24=B:v'],
    ['C wants the whole week.', '+c, r13:h, r21:h'],
    ['1 is taken at the front, 2 at the back.', '+x, c>x!'],
    ['But B would have fitted behind A!', '-x, r13=B:v, r14=B:v, r23=·:n, r24=·:n, +y'],
    ['Whoever gives out numbers too early sends guests away for nothing.', 'r21=C:g, r22=C:g, r23=C:g, r24=C:g'],
  ]),
  sc(`t0 night|24|25|26
      t1 sold|2|0|3
      t2 of|3|3|3
      m $free=0 || r stay 24 → 26 /v`, [
    ['No rooms. Only a number per night.', '-r, ^t1'],
    ['Free: three minus sold.', 't11:g, t12:g'],
    ['The 26th is full.', 't13:b, m=0:b'],
    ['The WORST night decides.', '^m, L0'],
    ['Only 24 and 25? One free.', '+r, r>t1, m=1:g'],
    ['Reserve: plus one on each night.', 't11=3:h, t12=1:h, m=0'],
  ], 'in.datesUntil(out).mapToInt(d -> total - sold(d)).min()'),
  sc(`h0 room|Mo|Tu|We|Th
      r1 1|·|·|·|·
      r2 2|·|·|·|·
      a A: Mo–We /g || c C: Mo–Fr /v || b B: We–Fr /h || n never more than 2 a night /g`, [
    ['Only numbers. Will there really be a ROOM for each?', '^n'],
    ['Go through them by arrival.', '^a,c,b'],
    ['A: first free room, 1.', 'r11=A:g, r12=A:g'],
    ['C: 1 is taken, so 2.', 'r21=C:v, r22=C:v, r23=C:v, r24=C:v'],
    ['B: 1 is free again.', 'r13=B:h, r14=B:h'],
    ['At most two a night: then two rooms are always enough. That can be proved.', '^n, L0'],
  ], 'max overlap ≤ n   ⇒   greedy assignment needs ≤ n rooms'),
  sc(`a Th 24: 80 /v || b Fr 25: 100 /h || c Sa 26: 100 /h || s $together=280 || q %Quote;total=280;valid=15 min /g || x new price tomorrow /b`, [
    ['Each night its own price.', '-s,q,x, ^a,b,c'],
    ['Weekend.', '^b,c'],
    ['Together.', '+s, a>s, b>s, c>s'],
    ['An offer, with its lines, valid for a while.', 's>>q, L0'],
    ['The hotel raises the price?', '+x, x>q!'],
    ['Your offer stays. And so does the booking.', 'x:d, q:g'],
  ], 'record Quote(RoomType type, Stay stay, List<Line> lines, Instant validUntil) {}'),
  sc(`g1 guest 1: 24 → 27 /v || g2 guest 2: 26 → 28 /h
      t0 24|25|26|27
      t1 1|1|1|1
      n $rows changed=– || o COMMIT /g || x ROLLBACK /b`, [
    ['One room left each night. Both want the 26th.', '-o,x, ^g1,g2'],
    ['Guest 2 is quicker.', 'g2>t1, t12=0:b, t13=0:b, n=2 of 2:g, +o'],
    ['Guest 1: 24 yes, 25 yes …', '-o, g1>t1, t10:g, t11:g'],
    ['… 26 no longer.', 'n=2 of 3:b, L0'],
    ['Two of three nights: worth nothing. Everything back.', '+x, t10:n, t11:n'],
    ['Condition and change in ONE command.', '^n'],
  ], 'UPDATE inventory SET sold = sold + 1 WHERE … AND sold < total   -- rows == nights ?'),
  sc(`h HELD /h || c CONFIRMED /g || i CHECKED IN /g || o CHECKED OUT /v
      x CANCELLED /b || n NO SHOW /b || r nights back into the number? /h`, [
    ['Held while paying.', '-x,n,r, ^h'],
    ['Paid.', 'h>c'],
    ['There. Gone.', 'c>i, i>o'],
    ['Cancelled: only from the first two.', '+x, h>x, c>x, i>x!, L0'],
    ['Never came.', '+n, c>n'],
    ['And each time ask: which nights become free again?', '+r'],
  ], 'if (!state.canBecome(CANCELLED)) throw …;'),
  sc(`a until 48 h before~330 /g || b then~230 /h || c after 15:00~200 /b
      a1 all back /g || b1 first night is charged /h || c1 nothing back /b
      p %Reservation;policy=flexible /v || h hotel changes its rule /d`, [
    ['When do you cancel?', '-a1,b1,c1,p,h, ^a,b,c'],
    ['Early.', 'a>>a1'],
    ['Late.', 'b>>b1'],
    ['Too late.', 'c>>c1'],
    ['Which rule? The one you BOOKED with.', '+p'],
    ['Not the one of today. And 15:00 at the hotel, not where you are.', '+h, h>p!, L0'],
  ], 'Instant arrival = in.atTime(15, 0).atZone(hotelZone).toInstant();'),
  sc(`g guest is here: 24 → 27 /v || r1 room 1: 20–24; 28–30 /g || r2 room 2: 22–26 /b || r3 room 3: being cleaned /d || k key for 1 /g`, [
    ['Only now a number.', '-k, ^g'],
    ['Room 2: somebody until the 26th.', 'g>r2!'],
    ['Room 3: dirty.', 'g>r3!'],
    ['Room 1: free until the 24th … and again from the 28th.', 'g>r1'],
    ['Look only at the neighbour in time.', '^r1, L0'],
    ['Fits. The key.', 'r1>>k'],
  ], 'Entry<LocalDate, Stay> before = cal.lowerEntry(out); free = before == null || !before.getValue().out().isAfter(in);'),
  sc(`t $rooms=100 || a $sold more=3 || s $sold=103 || c 97 come /g || d 101 come: one goes to the hotel next door /b
      o0 24|25|26| || w new: 25 → 28 /v`, [
    ['Some never come.', '-c,d,w,o0, ^t'],
    ['So sell a little more.', '^a,s, L0'],
    ['Mostly it works out.', '+c'],
    ['Sometimes not. Then it costs. Whoever decides that, not you.', '+d'],
    ['Changing a stay: keep 25 and 26.', '-c,d, +o0, +w, o01:g, o02:g'],
    ['Take 27, give back 24. In one step.', 'o00:b, o03=27:h, L1'],
  ], 'sold < total + allowance\nadded = new \\ old;   removed = old \\ new;'),
  qa('What is asked?', [['three rooms at once?', 'plus n', 'sold + n ≤ total.'], ['other portals', 'one number', 'It distributes.'], ['price by demand', 'RatePlan', 'Looks at how full it is.'], ['millions of hotels', 'split by hotel', 'Never across two.']], 'Partition key: hotelId.'),
  qa('What to remember.', [['stay', 'in; not out', 'Nothing collides.'], ['sell', 'number per night', 'Not rooms.'], ['free', 'the worst night', 'min.'], ['room number', 'at check-in', 'Always works out.'], ['price; rule', 'stored along', 'As booked.']], 'Free = the smallest over the nights of (total − sold).'),
];

export default {
  'lld-tic-tac-toe': lesson([Qn, S, E, 'God class', 'One move', 'Win check', 'Counters', 'Draw', 'Undo', 'Players', 'Minimax', T, F, R], ttt),
  'lld-chess': lesson([Qn, S, E, 'Inheritance?', 'Reach', 'Pinned piece', 'Try and look', 'Mate', 'Special moves', 'Undo', 'API', 'Perft', F, R], chess),
  'lld-snake-and-ladders': lesson([Qn, S, 'One jump', 'Bad boards', 'Valid board', 'Injected die', 'One turn', 'Turn queue', 'Three sixes', 'Fewest throws', 'Average length', 'New obstacles', F, R], snake),
  'lld-parking-lot': lesson([Qn, S, 'The ticket', 'Sizes', 'Allocation', 'Strategies', 'The last spot', 'Atomic take', 'Fees', 'Grace period', 'Exit', T, F, R], parking),
  'lld-bookmyshow': lesson([Qn, S, 'Seat twice', 'Pay first?', 'Hold', 'Expiry', 'Which lock', 'Confirm', 'Idempotency', 'In the database', 'Prices', T, F, R], cinema),
  'lld-elevator': lesson([Qn, 'Two calls', 'State machine', 'FCFS', 'LOOK', 'When to stop', 'A trip', 'Dispatcher', 'Goals', 'Concurrency', 'Special modes', 'Simulation', F, R], lift),
  'lld-hotel-booking': lesson([Qn, S, 'Half-open', 'Rooms too early', 'Inventory', 'Why counting works', 'Prices', 'Race', 'Life cycle', 'Cancellation', 'Check-in', 'Overbooking', F, R], hotel),
  ...second, ...third,
};
