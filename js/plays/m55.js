import { sc, qa, lesson } from './sc.js';
const Qn = 'The question', R = 'Rules';

const ci = [
  sc(`a Ana: 2 weeks /v || b Ben: 2 weeks /v || c … 5 people /v || f Friday: merge /b
      k 180 commits: which one? /b || s small; daily /g || p checks each /g`, [
    ['Five people, two weeks each on their own.', '-f,k,s,p, ^a,b,c'],
    ['Friday: all together.', '+f, a>f!, b>f!, c>f!'],
    ['Red. Which of the 180 was it?', '+k, f>k!'],
    ['Small pieces, every day.', '-f,k, +s, a>s, b>s, c>s'],
    ['And after each one somebody checks.', '+p, s>p'],
    ['Red? Then it was the last one.', '^p'],
  ]),
  sc(`a compile; unit: 2 min~90 /g || b analysis: 1 min~60 /g || c integration: 6 min~220 /h || d image~70 /v || e deployment~110 /v`, [
    ['Cheap and quick first.', '-b,c,d,e, ^a'],
    ['Most mistakes show here already.', 'a:b, a:g'],
    ['Then the dearer ones.', '+b, +c'],
    ['Then the image.', '+d'],
    ['And out.', '+e'],
    ['The dear one first? Then you wait 6 minutes for a missing semicolon.', '^c'],
  ]),
  sc(`e event: pull_request /v || w workflow: .github/workflows/ci.yml /h
      j1 job: test /g || j2 job: analyse /g || j3 job: image (needs test) /v
      r fresh machine each /v || s steps: checkout; setup-java; mvnw verify /g`, [
    ['Something happens.', '-w,j1,j2,j3,r,s, ^e'],
    ['A file says what is to be done.', 'e>>w'],
    ['Jobs run at the same time.', 'w>>j1, w>>j2, L0'],
    ['Each on a fresh, empty machine.', '+r, j1~r'],
    ['In it steps, one after another.', 'j1>>s, L1'],
    ['Wait for each other? Say so.', '+j3, j1>j3, L2'],
  ], 'jobs: { test: …, analyse: … }\nsteps: [ checkout, setup-java, run: ./mvnw -B verify ]\nneeds: test'),
  sc(`g GitHub Actions /v || l GitLab CI /h || j Jenkins /g
      a job · step || b stage · job · script || c stage · step · Jenkinsfile
      s ./mvnw verify /g`, [
    ['Three words for the same thing.', '-a,b,c,s, ^g,l,j'],
    ['GitHub.', 'g>>a'],
    ['GitLab: stage after stage, or earlier with needs.', 'l>>b'],
    ['Jenkins: the oldest, on your own servers.', 'j>>c'],
    ['Keep the logic in the BUILD, then it does not matter who calls.', '+s, a>s, b>s, c>s'],
  ]),
  sc(`m ./mvnw -B -ntp verify /g || w wrapper: the right Maven /v || s Surefire: unit /v || f Failsafe: *IT /v
      i install /d || x -DskipTests /b`, [
    ['One command.', '-w,s,f,i,x, ^m'],
    ['The right version comes along.', '+w, m~w'],
    ['Unit tests.', 'm>>s'],
    ['And the slow ones. test alone leaves those out!', 'm>>f, L0'],
    ['install? Not needed.', '+i'],
    ['And tests left out “just for now” stay left out.', '+x, x:b'],
  ], 'test → package → integration-test → verify'),
  sc(`p pom.xml /v || k key: hash 8f3a /h || c %cache;8f3a=400 MB /g || t $download=4 min || n new hash cd34 /h || o restore-keys: the last one /g`, [
    ['The machine is empty. 400 MB, every time.', '-n,o, t=4 min:b'],
    ['Fingerprint of all POMs.', 'p>k, L0'],
    ['There? Take it.', 'k>c, t=12 s:g'],
    ['POM changed: another key.', '+n, p>n, n>c!, t=4 min:h'],
    ['Then at least the last similar one.', '+o, o>c, t=30 s:g'],
    ['Never cache target/: old classes cause puzzles.', 'L1!'],
  ], 'uses: actions/setup-java   with: { cache: maven }\npath: target/'),
  sc(`a analysis 2~100 /v
      b unit 3~150 /v
      c integration 6~300 /b || d image 2~100 /h
      t $duration=8 min || c1 integration A 3~150 /g || c2 integration B 3~150 /g`, [
    ['Three at the same time.', '-d,c1,c2, ^a,b,c'],
    ['Then the image.', '+d, c>d'],
    ['The longest chain decides: 6 + 2.', '^c,d, t=8 min:h'],
    ['Halve the analysis? Brings NOTHING.', 'a=analysis 1:g, a*50, t=8 min:b'],
    ['Divide the longest one.', '-c, +c1,c2, t=5 min:g'],
    ['Then look again: which is the longest now?', '^c1,d'],
  ]),
  sc(`l log: 14 000 lines /b || x TEST-OrderTest.xml /v || p in the pull request /g
      m OrderTest.total: expected 42 but was 41 /g || a trace; screenshots; dump /h`, [
    ['Red. Why?', '-x,p,m,a, ^l'],
    ['Scroll? No.', 'l:b'],
    ['Surefire writes files that every platform understands.', '+x, L0'],
    ['Show them there.', 'x>>p, l:d'],
    ['Ten seconds, and you know it.', 'p>>m'],
    ['Keep the rest, even when red.', '+a, L1'],
  ], 'target/surefire-reports/TEST-*.xml\nif: always()'),
  sc(`c commit 3f9c1ab /v || i <box> image 3f9c1ab /g || t test ✓ /g || p production /g
      j build again for production /b || o other bytes! /b`, [
    ['Merged: build ONCE.', '-t,p,j,o, c>i'],
    ['To the test.', 'i>>t'],
    ['The same one into production.', 't>>p'],
    ['Build again “for production”?', '+j, c>j!'],
    ['Other libraries, another day: untested bytes.', 'j>>o!'],
    ['What is different comes from the settings.', 'j,o:d, ^i, L0'],
  ], 'registry/shop:git-3f9c1ab'),
  sc(`p pipeline: may do everything /h || a uses: some/action@v3 /b || t tag moved: thief /b || k keys /b
      s @sha: 3f9c… /g || r permissions: read /g || o OIDC: valid for 1 h /g`, [
    ['It has more rights than you.', '-t,s,r,o, p~k'],
    ['And runs foreign code.', 'a>p'],
    ['Somebody moves the label onto something evil. March 2025.', '+t, t>a!, a>k!'],
    ['Pin it: exactly this content.', '+s, t:d, a:g, L0'],
    ['As few rights as possible.', '+r, L1'],
    ['And no stored keys: a ticket for one hour.', '+o, k:d, L2'],
  ], 'uses: actions/checkout@11bd71901bbe5b1630ceea73d27597364c9af683\npermissions: { contents: read }\npermissions: { id-token: write }'),
  sc(`m main /g || a PR A ✓ /v || b PR B ✓ /v || x together ✗ /b || q merge queue /g`, [
    ['No direct push. Green, and somebody has looked.', '-x,q, a>m, L0'],
    ['A was green. B was green.', '^a,b'],
    ['Both in: red! A renamed what B uses.', 'b>m!, m:b, +x'],
    ['A queue tests each one WITH those before it.', '-x, m:g, +q, a>q, b>q'],
    ['Only then in.', 'q>m, b:h'],
    ['Rules apply to admins as well.', '^m'],
  ], 'branch protection: required checks · 1 review · no force push'),
  sc(`d download 6~90 /b || u unit 4~60 /g || i integration 21~310 /b || g image 7~105 /b
      t $total=38 min`, [
    ['38 minutes. So people merge only twice a week.', '^t'],
    ['Look first where the time goes.', '^d,u,i,g'],
    ['Cache.', 'd=0.5:g, d*20, t=32 min:h'],
    ['Integration: one container for all, divided in three.', 'i=integration 5:g, i*75, t=16 min:h'],
    ['Image: in layers, at the same time as the tests.', 'g=image 1.5:g, g*30, t=9 min:g'],
    ['Now they merge eight times a day.', '^t'],
  ]),
  qa('A good pipeline.', [['how long?', 'under 10 min', 'Otherwise people go around it.'], ['the same locally?', './mvnw verify', 'One command.'], ['built how often?', 'once', 'Per commit.'], ['foreign code', 'pinned', 'By SHA.'], ['red', 'visible at once', 'In the PR.']], 'Push → 9 min → image → test → production.'),
];

const quality = [
  sc(`p pull request /v || c 23 comments /h || a 19: brackets; names /b || b 3: questions /v || d 1: logic /g
      x Integer == Integer /b || m machine: brackets /g`, [
    ['23 comments.', '-a,b,d,x,m, p>c'],
    ['19 about brackets.', 'c>>a'],
    ['One about the logic.', 'c>>b, c>>d'],
    ['And nobody saw this.', '+x, x:b, L0!'],
    ['Brackets are for machines.', '+m, a:d, m>a'],
    ['Then people have eyes for the rest.', 'd=20: logic:g, x:g'],
  ], 'if (order.getId() == other.getId())'),
  sc(`f Spotless: changes it itself /g || b nobody argues
      c Checkstyle: conventions /v || p PMD: suspicious patterns /v || t source text
      s SpotBugs: bytecode /h || u what really runs
      e Error Prone: in the compiler /g || w red while typing`, [
    ['Five tools look at different things.', '-b,t,u,w, ^f,c,p,s,e'],
    ['Does not complain: does it.', 'f>>b, L0'],
    ['Reads the source text.', 'c>>t, p>t'],
    ['Reads the finished bytecode.', 's>>u'],
    ['Sits in the compiler. Earliest.', 'e>>w, L1'],
    ['Begin with the first and the last.', '^f,e'],
  ], './mvnw spotless:apply\n[EqualsIncompatibleType] …'),
  sc(`t tests: walk some paths /v || a analysis: sees all paths /g || w what SHOULD it do? /b
      f false alarm /h || m missed /b`, [
    ['A test walks one path.', '-a,w,f,m, ^t'],
    ['A tool sees all of them.', '+a'],
    ['But it does not know what you wanted.', '+w, a>w!'],
    ['It has to guess: sometimes too much …', '+f'],
    ['… sometimes too little.', '+m'],
    ['So both: tests for “is it right”, analysis for “is it clean”.', '^t,a'],
  ]),
  sc(`a Integer 127 == 127: true /g || b Integer 128 == 128: false /b
      c name.trim() /b || d nobody takes the result || e Math.abs(hashCode()) /b || f −2147483648 stays negative || g HashMap: 2 threads /b`, [
    ['Eight small methods. All compile.', '-b,c,d,e,f,g, ^a'],
    ['Up to 127 from the cache. After that not.', '+b'],
    ['Result thrown away. Strings do not change.', '+c, c>>d, L0'],
    ['The smallest number has no positive counterpart.', '+e, e>>f, L1'],
    ['And a map without protection.', '+g'],
    ['A tool finds all that in seconds.', 'a,b,c,e,g:g'],
  ], 'name.trim();   // → name = name.strip();\nMath.floorMod(hash, buckets)'),
  sc(`j javac /v || w 214 warnings /h || n nobody reads /d || e -Werror /g || s one module after another /g`, [
    ['The compiler has been warning all along.', '-n,e,s, j>w'],
    ['Rushes past.', 'w>>n'],
    ['Say: warnings are errors.', '+e, L0, j:b'],
    ['All at once? Then nothing goes any more.', '^w'],
    ['One kind, one module, then the next.', '+s, w=0 warnings:g, j:g, n:d'],
  ], '<arg>-Xlint:all</arg> <arg>-Werror</arg>'),
  sc(`c code /v || a own analysis /v || j JaCoCo: coverage /v || b SpotBugs /v
      s SonarQube /g || g quality gate /h || p PR: ✓ or ✗ /g`, [
    ['A place where everything comes together.', '-g,p, c>a, a>s'],
    ['It reads the others too.', 'j>s, b>s'],
    ['Then one question.', 's>>g'],
    ['Good enough? The answer stands in the pull request.', 'g>>p, L0'],
    ['Reliable, safe, easy to maintain: three kinds.', '^s'],
  ], 'sonar.qualitygate.wait=true'),
  sc(`o old code: 6 000 findings~520 /d || n new lines~80 /g
      a gate over everything: red for ever /b || b gate only over the new /g`, [
    ['An old project.', '-n,a,b, ^o'],
    ['A gate over everything?', '+a, a>o!'],
    ['Red. For ever. After a week it is switched off.', 'a:b'],
    ['Only what is new or changed must be clean.', '+n, a:d, +b, b>n'],
    ['Possible from the first day.', 'b:g'],
    ['And whoever touches old code cleans it a bit.', 'o=old code: 4 800:h, o*430'],
  ]),
  sc(`t test without assert /b || l line runs ✓ /g || c $coverage=80 % || b bug inside /b || r red: never run /h || m mutation: change + → − /g`, [
    ['80 percent. Sounds good.', '-b,r,m, t>l'],
    ['It was RUN. Did anybody check it?', '^t'],
    ['No. The bug is in there, covered.', '+b, b:b'],
    ['Useful is the other side: what nobody ever ran.', '+r, r:h'],
    ['And the harder test: break the code, does a test notice?', '+m, m>l, L0'],
    ['As a goal the number only gets cheated.', '^c'],
  ], './mvnw org.pitest:pitest-maven:mutationCoverage'),
  sc(`f finding /h || x whole rule off /b || s @SuppressWarnings at the place /g || w why /g`, [
    ['False alarm.', '-x,s,w, ^f'],
    ['Switch off the rule? Then the real ones are gone too.', '+x, x:b'],
    ['Only here.', 'x:d, +s, f>s, L0'],
    ['And say why.', '+w, w~s, L1'],
    ['Next year somebody reads that. Perhaps you.', '^w'],
  ], '@SuppressWarnings("java:S2077")\n@SuppressFBWarnings(value = "SQL_INJECTION", justification = "column name comes from an enum")'),
  sc(`m Maven /v || g group: one address /h
      h hosted: ours /g || p proxy: copy of Central /g || c Central /v
      a attacker: shop-core 99.0 /b`, [
    ['One address for everything.', '-a, m>g'],
    ['Own things: releases never change again.', 'g>h'],
    ['Foreign ones: a copy.', 'g>p, p>c'],
    ['Central is away? We go on building.', 'c:b, g>p, p:g'],
    ['Somebody publishes OUR name outside, with a higher number.', '+a, c:v, a>c'],
    ['Own names only from hosted. Never ask outside.', 'a:b, g>h, L0'],
  ], 'routing rule: shop.* → hosted only'),
  sc(`e editor: 1 s~120 /g
      c commit: 1 min~160 /g
      p pipeline: 10 min~240 /h
      r review: 1 h~360 /b
      n night in production~560 /b`, [
    ['The same mistake, found in different places.', '-c,p,r,n, ^e'],
    ['At the commit.', '+c'],
    ['In the pipeline.', '+p'],
    ['By a person.', '+r'],
    ['By a customer.', '+n'],
    ['As early as possible. But binding only in the pipeline: hooks can be skipped.', '^e,p, L0'],
  ], 'git commit --no-verify'),
  sc(`m Monday: 85 % for all; 0 findings /b || a 31 of 40: exemption /b || b tests without assert /b || q quality: worse /b
      n only new code /g || t teams help to decide /g`, [
    ['From Monday on, for all 40 services.', '-a,b,q,n,t, ^m'],
    ['Four weeks later.', '+a, m>a!'],
    ['And seven teams “fulfil” it.', '+b, m>b!'],
    ['The number is right, the code is worse.', '+q, b>q!'],
    ['Again: only the new, few rules.', '-m,a,b, +n, q=quality: rises:g, n>q'],
    ['And whoever has to live with it helps to decide.', '+t'],
  ]),
  qa('In five steps.', [['1 format', 'Spotless', 'Once over everything.'], ['2 compiler', 'Error Prone', 'Few rules.'], ['3 gate', 'only new code', 'Attainable.'], ['4 ratchet', 'never worse', 'Slowly better.'], ['5 learn', 'throw rules out', 'Too many false ones.']], 'What a machine can check no person should.'),
];

const deploy = [
  sc(`n new version ✓ /g || a all at once /b || b nobody yet /d || c 5 %; then look /h || u users /v`, [
    ['Tested. And now?', '-a,b,c, ^n'],
    ['With real customers, real data? Nobody knows.', '^u'],
    ['All at once: if it is wrong, for everybody.', '+a, n>a, a>u!, u:b'],
    ['A few first, and look.', 'a:d, u:v, +c, n>c, c>u'],
    ['Then more.', 'c=50 %:h, c=100 %:g, u:g'],
    ['Whom first, and how do you notice? That is the lesson.', '^c'],
  ]),
  sc(`a v1 /v || b v1 /v || c v1 /v
      g gap: nobody there /b
      x v2 /g || y v2 /g || z v2 /g`, [
    ['Recreate: old off …', '-g,x,y,z, a,b,c:d'],
    ['… gap …', '+g'],
    ['… new on.', '-g, +x,y,z'],
    ['For tools in-house: fine. Never two versions at once.', '^x,y,z'],
    ['Rolling: one after another.', '-x,y,z, a,b,c:v, a=v2:g, b=v2:g, c=v2:g'],
    ['No gap. But for minutes both are there.', '^a,b,c'],
  ]),
  sc(`u users /v || r router /h || b blue: v1 /v || g green: v2 /g || d <db> one database /h || t test /v`, [
    ['Blue works.', '-g,t, u>r, r>b, b>d'],
    ['Beside it green, full size, without customers.', '+g, g>d'],
    ['Try it out in peace.', '+t, t>g'],
    ['Turn the switch.', 'r>g, u>r, b:d'],
    ['Bad? Turn back. In a second.', 'g:b, r>b, b:v'],
    ['Costs double. And the database is the same!', '^d'],
  ]),
  sc(`u 1000 users~620 /v
      o old: 950~560 /v
      n new: 50~70 /g
      e1 $errors old=0.5 % || e2 $errors new=0.5 % || a automatic: compare /h`, [
    ['5 percent get the new one.', '-a, u>o, u>n'],
    ['Compare.', '+a, e1>a, e2>a'],
    ['The same: more.', 'n*300, o*320, n=new: 500, o=old: 500'],
    ['Worse!', 'e2=4 %:b, n:b'],
    ['Back. By itself.', 'n*20, o*580, n=new: 0:d, o=old: 1000, e2=–'],
    ['50 have noticed something, not 1,000.', '^o'],
  ]),
  sc(`a old: 100 of 20 000 = 0.5 %~40 /v || b canary: 6 of 1 000 = 0.6 %~48 /h || q worse? /h
      c canary: 15 of 1 000 = 1.5 %~120 /b || t wait: enough requests /g`, [
    ['0.5 against 0.6. Worse?', '-c,t, ^a,b'],
    ['Six instead of five. That can be chance.', 'q=nobody can say:h'],
    ['15 instead of five?', '-b, +c'],
    ['Hardly chance any more.', 'q=yes:b'],
    ['So decide beforehand: how many requests, which limit.', '+t, L0'],
    ['And compare with the old one AT THE SAME TIME, not with yesterday.', '^a,c'],
  ], 'minimum 1000 requests · errors ≤ 2 × baseline'),
  sc(`u user /v || o old /g || n new /h || x thrown away /d || c compare /g || m sends a mail /b`, [
    ['The user asks the old one.', '-n,x,c,m, u>o, o>u'],
    ['A copy goes to the new one.', '+n, u>o, o>n'],
    ['Its answer nobody gets.', 'n>>x'],
    ['But one can compare: same? As quick?', '+c, o>c, n>c'],
    ['Attention: it must not DO anything.', '+m, n>m!, m:b'],
    ['Only for reading, or with false partners.', 'm:d'],
  ]),
  sc(`c if (flags.isOn("new-checkout" user)) /h || f %flag;new checkout=off /v || a old path /v || b new path /g
      t team /g || x flag from 2022: still there /b`, [
    ['The code is there. Nobody sees it.', '-t,x, c>f, c>a, L0'],
    ['Delivering is not switching on.', '^f'],
    ['First for the team.', '+t, f.new checkout=team:h, t>c, c>b'],
    ['Then for all.', 'f.new checkout=on:g, c>b, a:d'],
    ['Something wrong? Off. In ten seconds, without a deployment.', 'f.new checkout=off:b, c>a, a:v'],
    ['And afterwards throw the flag out!', '+x, x:b'],
  ], 'if (flags.isOn("new-checkout", user)) return newCheckout(); else return oldCheckout();'),
  sc(`r Math.random() < 0.05 /b || a click 1: new /g || b click 2: old /v || c click 3: old /v
      h hash(flag + user) → 0 … 99 /g || n ana → 3 /g || m ben → 71 /v || p $percent=5`, [
    ['Rolled anew at each click?', '-a,b,c,h,n,m,p, ^r, L0!'],
    ['Now new, now old. Confusing.', 'r>>a, r>>b, r>>c'],
    ['Calculate from the user: always the same.', '-r,a,b,c, +h, L1'],
    ['Ana: 3. Below 5: new. Always.', 'h>>n, +p'],
    ['Ben: 71.', 'h>>m'],
    ['Raise to 80: Ana stays in, Ben joins.', 'p=80:h, m:g'],
  ], 'if (Math.random() < 0.05)\nint bucket = Math.floorMod(hash(flag + ":" + userId), 100);'),
  sc(`o old code /v || n new code /g || d %customer;name=Ana;full_name= /h`, [
    ['For a while both work on ONE table.', 'o>d, n>d'],
    ['Rename? The old one breaks at once.', 'd.name=✗:b, o>d!, o:b'],
    ['And the way back is cut off as well.', '^o'],
    ['Step 1: ADD a column.', 'd.name=Ana, o:v, d.full_name=(new):g'],
    ['Step 2: write both, fill up the old rows, read the new one.', 'd.full_name=Ana:g, n>d'],
    ['Step 3: only when nobody uses the old one any more, away with it.', 'o:d, d.name=–, L0'],
  ], 'expand → migrate → contract'),
  sc(`i 14:02 errors rise /b || q changed something lately? /h || b back: 1 min /g || f “two minutes” /b || m 40 min later … /b`, [
    ['The numbers get worse.', '-q,b,f,m, ^i'],
    ['Did we change something?', '+q, i>q'],
    ['“I know what it is. Two minutes.”', '+f, q>f'],
    ['It becomes forty.', 'f>>m!'],
    ['So: first back. Without discussion.', '-f,m, +b, q>b, i=14:03 ✓:g'],
    ['Then look for it in peace. Forward only if there is no way back.', '^b'],
  ]),
  sc(`a internal tool /v || b most services /v || c a lot of traffic; dear mistakes /v || d must switch in a second /v
      w recreate /d || x rolling + flags /g || y canary /g || z blue-green /g`, [
    ['The simplest one that suits the risk.', '-w,x,y,z'],
    ['Off, on.', 'a>>w'],
    ['Enough.', 'b>>x'],
    ['Here it is worth looking exactly.', 'c>>y'],
    ['Or like this.', 'd>>z'],
    ['A canary with ten requests an hour says nothing.', '^y'],
  ]),
  sc(`c canary 10 % /h || e errors ✓ /g || l latency ✓ /g || a automatic: 100 % /b || o orders: −2 % /b
      m measure orders too /g || h hold for a day /g`, [
    ['New checkout for 10 percent.', '-a,o,m,h, ^c'],
    ['No errors, quick.', '^e,l'],
    ['After an hour: for everybody.', '+a, c>a'],
    ['Two days later in controlling: two percent fewer orders.', '+o, a>o!'],
    ['No technical number showed it. A field was harder to find.', '^e,l'],
    ['Measure what matters. And give it time.', '+m,h, a:d, o:g'],
  ]),
  qa('Six lines beforehand.', [['what changes?', 'new checkout', ''], ['who first?', 'team → 5 → 50 → all', ''], ['signal', 'errors; p99; orders', 'Per version.'], ['way back', 'flag off', '10 seconds.'], ['data', 'only added', 'Both can live.']].map((r) => [r[0], r[1], r[2] || 'Written down.']), 'And: when does the flag go away?'),
];

const terraform = [
  sc(`w web console: 40 clicks /b || k colleague: gone /d || p production database /g || t test: “exactly the same” /b
      c code /g || a apply /h`, [
    ['Two years ago somebody clicked it together.', '-t,c,a, w>p'],
    ['Has left.', 'k:b'],
    ['Now one exactly like it.', '+t, t:b'],
    ['Which 40 options? Nobody knows.', 'w:b'],
    ['Write it down as code.', '-w,k, +c, L0'],
    ['Then twice the same is no work.', '+a, c>a, a>p, a>t, t:g'],
  ], 'resource "aws_db_instance" "shop" { engine = "postgres"  instance_class = var.size }'),
  sc(`p provider: aws /v || r resource: create and look after /g || d data: only look up /h || v variable /v || o output /v`, [
    ['A plug-in that speaks the language of the cloud.', '-r,d,v,o, ^p, L0'],
    ['Something Terraform makes. And deletes!', 'p>>r, L1'],
    ['Something others made: only read.', 'p>>d, L2'],
    ['Handed in from outside.', '+v, v>r'],
    ['And passed out.', '+o, r>o'],
  ], 'provider "aws" { region = "eu-central-1" }\nresource "aws_db_instance" "shop" { … }\ndata "aws_vpc" "main" { … }'),
  sc(`v vpc /v
      s subnet /v || g security group /v
      d database /g
      a service /h`, [
    ['The database mentions the subnet, that mentions the network.', 'd>s, s>v'],
    ['From the mentions comes the order.', 'g>v, d>g, a>d'],
    ['First what depends on nobody.', 'v:g'],
    ['Then two at the same time.', 's:g, g:g'],
    ['Then the database. Then the service.', 'd:g, a:g'],
    ['Deleting: exactly the other way round.', '^a,d'],
  ]),
  sc(`c code: aws_db_instance.shop /g || s %state;shop=db-7f3a;password=in plain text! /h || w db-7f3a /v
      x two apply at once /b || r remote + lock /g`, [
    ['How does it know which one is meant?', '-x,r, c>s'],
    ['It has a memory.', 's>w, ^s'],
    ['Lost? Then it would make everything anew.', 's:b'],
    ['Passwords stand in it. Readable.', 's.password=in plain text!:b, s:h'],
    ['Two at once: the memory breaks.', '+x, x>s!'],
    ['So: in a common place, with a lock, not in Git.', '-x, +r, r~s, s:g, L0'],
  ], 'backend "s3" { bucket = "tf-state"  use_lockfile = true }'),
  sc(`a + create /g || b ~ change /h || c - delete /b || d -/+ REPLACE /b
      n new subnet || o tag || p old rule || q identifier: forces replacement → data gone /b`, [
    ['plan: shows, does nothing.', '-n,o,p,q, ^a,b,c,d'],
    ['New.', 'a>>n'],
    ['Changed in place.', 'b>>o'],
    ['Gone.', 'c>>p'],
    ['And the dangerous one: delete AND create.', 'd>>q!, L0'],
    ['Always read the last line first.', '^q, L1'],
  ], '-/+ resource "aws_db_instance" "shop" { ~ identifier = "db1" -> "shop-prod" # forces replacement\nPlan: 1 to add, 3 to change, 1 to destroy.'),
  sc(`p plan 14:00 /v || r you read it /g || c somebody changes something 14:05 /b || a apply 14:10: calculates anew /b || f tf.plan /g || x refused /h`, [
    ['You read the plan.', '-c,a,f,x, p>r'],
    ['In the meantime something changes.', '+c'],
    ['apply calculates again: ANOTHER plan.', '+a, r>a!, a:b'],
    ['Save the plan, carry out exactly this one.', '-a, +f, p>f, L0'],
    ['No longer fits? Refused.', 'c>f!, +x, f>x'],
  ], 'terraform plan -out=tf.plan\nterraform apply tf.plan'),
  sc(`c code: medium /g || w reality: medium /v || i incident; console: large /b || a apply weeks later: medium /b || d daily plan /g`, [
    ['Code and reality agree.', '-i,a,d, c~w'],
    ['At night somebody enlarges it by hand.', '+i, i>w, w=reality: large:h'],
    ['The code does not know.', 'c:b'],
    ['Weeks later somebody applies something quite different.', '+a, a>w!, w=reality: medium:b'],
    ['Small again. In the middle of the day!', 'w:b'],
    ['Look every night whether something differs. Then put it into the code.', '+d, d>w, c=code: large:g, w=reality: large:g, L0'],
  ], 'terraform plan -detailed-exitcode     # 2 = differs'),
  sc(`a aws_db_instance.db /v || b aws_db_instance.shop /v || x delete + create /b || m moved /g
      i import: clicked → code /g || r removed: let go; leave alive /h`, [
    ['Only rename it in the code.', '-x,m,i,r, a>b'],
    ['Terraform sees: one gone, one new.', '+x, b>x!, L0!'],
    ['Say that it is the same.', '-x, +m, a>m, m>b, b:g, L1'],
    ['Take over something that already exists.', '+i, L2'],
    ['Or let go of it without destroying it.', '+r, L3'],
  ], '-/+ destroy and then create\nmoved { from = aws_db_instance.db  to = aws_db_instance.shop }\nimport { to = aws_db_instance.shop  id = "shop-prod" }\nremoved { from = aws_db_instance.old  lifecycle { destroy = false } }'),
  sc(`m module db /g || i size = medium /v || o %inside;encrypted=yes;backup=14 days;public=no /g
      a shop /v || b stock /v || c invoice /v`, [
    ['A folder, called like a function.', '-o,a,b,c, i>m, L0'],
    ['Inside: decisions of your company.', '+o, m~o'],
    ['Encrypted, saved, not public. Nobody has to think of it.', '^o'],
    ['Used by all.', '+a,b,c, a>m, b>m, c>m'],
    ['With 60 parameters it decides nothing any more.', '^i'],
    ['Pin the version.', 'L1'],
  ], 'module "db" { source = "./modules/db"  size = "medium" }\nsource = "git::…//db?ref=v1.4.0"'),
  sc(`c password = "s3cret" /b || g Git: for ever /b || s state: readable /b || v variable sensitive: only hidden in the output /h
      m Secrets Manager makes it itself /g || e ephemeral; write only /g`, [
    ['In the code?', '-g,s,v,m,e, ^c'],
    ['Then in Git. For ever.', 'c>>g!'],
    ['sensitive only hides it on the screen.', '+v, v>>s!'],
    ['In the memory it stands in plain text.', 's:b'],
    ['Best: the database makes its own password.', '+m, c,g:d, L0'],
    ['Or values that never get stored.', '+e, s:g, L1'],
  ], 'manage_master_user_password = true\npassword_wo = ephemeral.random_password.db.result'),
  sc(`p pull request /v || f fmt; validate; lint /g || t Trivy: 0.0.0.0/0? /g || l plan as a comment /h
      r review: destroy? /h || m merge /v || a apply tf.plan /g`, [
    ['A change.', '-f,t,l,r,m,a, ^p'],
    ['Form. Holes.', 'p>>f, f>>t'],
    ['The plan under it, for everybody to read.', 't>>l'],
    ['Somebody reads. Above all: is something being deleted?', 'l>>r'],
    ['Then in, and carry out exactly this one.', 'r>>m, m>>a'],
    ['Nobody applies from the laptop any more.', '^a'],
  ]),
  sc(`t Terraform: BUSL since 2023 /h || o OpenTofu: open /g || p Pulumi: real languages /v || c CDK: only AWS /v || h HCL: the same /g`, [
    ['Four ways.', '-h, ^t,o,p,c'],
    ['A changed licence.', '^t'],
    ['The open continuation. Nearly everything the same.', 't~o, +h'],
    ['Java instead of HCL.', '^p, L0'],
    ['Amazon’s own.', '^c'],
    ['State, plan, drift: the same thoughts everywhere.', '^t,o,p'],
  ], 'new Instance("shop", InstanceArgs.builder().engine("postgres").build());'),
  sc(`i db1 → shop-prod /h || p plan: 180 lines /b || t 178 × tags /d || x 1 to destroy /b || r review: “looks good” /b || d database gone /b
      l prevent_destroy /g || b backup: 40 min /g`, [
    ['Only a nicer name.', '-p,t,x,r,d,l,b, ^i'],
    ['A long plan. Nearly all of it: labels.', '+p, i>p, +t'],
    ['One line in it.', '+x, x:b, L0!'],
    ['Overlooked.', '+r, p>r'],
    ['The database is deleted. And created anew, empty.', '+d, r>d!'],
    ['A bolt that refuses. And a backup that somebody has tried.', '+l,b, d=database back:g, L1'],
  ], 'Plan: 1 to add, 178 to change, 1 to destroy.\nlifecycle { prevent_destroy = true }   deletion_protection = true'),
  qa('What to remember.', [['memory', 'remote + lock', 'And secret.'], ['plan', 'first: destroy?', 'Then the rest.'], ['apply', 'exactly the saved one', 'In the pipeline.'], ['renaming', 'moved', 'Otherwise gone.'], ['data', 'prevent_destroy', 'And a backup.']], 'Code ↔ memory ↔ reality.'),
];

const gitops = [
  sc(`a A: kubectl /b || b B: Helm /b || c C: by hand /b || k cluster /h || q what is running? /h
      g Git /g`, [
    ['Everybody does it differently.', '-q,g, a>k, b>k, c>k'],
    ['What exactly is running there?', '+q, q>k!'],
    ['You have to look. And who did it, when?', 'k:b'],
    ['One place that says what SHOULD be running.', '-a,b,c, +g, g>k, k:g'],
    ['Then this question is a git log.', 'q>g, q:g'],
  ]),
  sc(`a 1 described /g || b 2 versioned /g || c 3 fetched by itself /g || d 4 compared again and again /g`, [
    ['Four principles.', '-b,c,d, ^a'],
    ['WHAT should be, not how to get there.', '^a'],
    ['Each version is kept, nobody changes it afterwards.', '+b'],
    ['An agent fetches. Nobody pushes.', '+c'],
    ['And it never stops comparing.', '+d'],
    ['The fourth is the difference from an ordinary pipeline.', '^d'],
  ]),
  sc(`p pipeline: has the key /b || k cluster /h || h thief /b
      g Git /g || a agent inside /g`, [
    ['Push: the pipeline has the key.', '-h,g,a, p>k'],
    ['Whoever has the pipeline has production.', '+h, h>p!, p>k!, k:b'],
    ['Pull: the agent sits inside.', '-p,h, +a,g, k:g, a~k'],
    ['It looks outwards. No door inwards is needed.', 'a>g'],
    ['And applies what it finds.', 'a>k'],
    ['The key never leaves the house.', '^a'],
  ]),
  sc(`g %Application;from=config/shop @ main;to=prod / shop /v || r render Helm or Kustomize /h || c compare /h || s Synced ✓ /g || o OutOfSync /b`, [
    ['From where, and to where.', '-r,c,s,o, ^g, L0'],
    ['Make finished YAML.', 'g>>r'],
    ['Compare with what is there.', 'r>>c'],
    ['The same.', 'c>>s'],
    ['Different? Shows exactly what.', 's:d, c>>o!'],
    ['With a picture for everybody: the most popular one.', '^g'],
  ], 'kind: Application   source: { repoURL, path, targetRevision }   destination: { server, namespace }'),
  sc(`s GitRepository /v || k Kustomization /g || h HelmRelease /g || d dependsOn /h || g changed in Git /h || c cluster /g`, [
    ['The other one: small building blocks, no interface.', '-g,c, ^s,k,h'],
    ['Where from.', '^s'],
    ['What of it.', 's>k, s>h'],
    ['And who waits for whom.', 'd>k'],
    ['Changed: seen after a minute.', '+g, g>s, s>k, +c, k>c, L0'],
  ], 'flux get kustomizations'),
  sc(`g %Git;replicas=3;job=there /g || k %cluster;replicas=3;job=there /v || p somebody: kubectl scale 10 /b
      a automatic /g || s selfHeal /g || x prune /h`, [
    ['New commit: applied by itself.', '-p,a,s,x, +a, g>k'],
    ['Somebody turns by hand.', '+p, p>k, k.replicas=10:b'],
    ['Self-heal: back after seconds.', '+s, g>k, k.replicas=3:g'],
    ['Something deleted in Git?', 'g.job=–'],
    ['Without prune it stays for ever.', 'k.job=there:b'],
    ['With it: gone too. So first try it out.', '+x, k.job=– :n, L0'],
  ], 'syncPolicy: { automated: { selfHeal: true, prune: true } }'),
  sc(`c shop: code /v || i <box> image /g || k shop-config: YAML /h || a agent /g
      x one repository: commit → build → commit → build … /b`, [
    ['Both in one?', '-c,i,k,a, ^x'],
    ['The pipeline writes the new tag in. That starts the pipeline …', 'x:b'],
    ['Separate.', '-x, +c, c>>i'],
    ['Here code. There what is to run.', '+k, i>k tag'],
    ['The agent looks only there.', '+a, a>k'],
    ['And who may go to production is decided in ONE place.', '^k'],
  ]),
  sc(`i image 3f9c1ab /g || t env/test: 3f9c1ab /g || p env/prod: 77c10de /v || r pull request: tag /h || o approval /g`, [
    ['A new image.', '-r,o, p:v, ^i'],
    ['Into the test by itself.', 'i>t'],
    ['Good? A pull request with ONE line.', '+r, t>r, L0'],
    ['Somebody nods.', '+o, o>r'],
    ['The same image in production.', 'r>p, p=env/prod: 3f9c1ab:g'],
    ['Directories, not branches, for the environments.', '^t,p'],
  ], '-  newTag: git-77c10de\n+  newTag: git-3f9c1ab'),
  sc(`m wave −1: migration /h || a wave 0: pods /g || s wave 1: smoke test /g || x all at once /b`, [
    ['Normally everything together.', '-m,a,s, ^x'],
    ['New pods, old table!', 'x:b'],
    ['Lower numbers first.', '-x, +m, L0'],
    ['Finished and healthy? Then the next.', 'm:g, +a, m>a'],
    ['And at the end a look.', '+s, a>s'],
    ['The migration must still suit the OLD pods.', '^m'],
  ], 'argocd.argoproj.io/sync-wave: "-1"'),
  sc(`g Git /g || p password; base64 /b
      a External Secrets: only where it stands /g || b Sealed Secrets: encrypted /h || c SOPS: encrypted /h
      v Vault /g`, [
    ['Everything in Git. This too?', '-a,b,c,v, p>g!'],
    ['No.', 'p:d'],
    ['Only the reference; somebody fetches the value.', '+a,v, a>g, a>v, L0'],
    ['Or encrypted, only the cluster can open it.', '+b, b>g'],
    ['Or with a KMS key.', '+c, c>g'],
    ['The first is easiest to change later.', '^a'],
  ], 'remoteRef: { key: shop/db, property: password }'),
  sc(`g Git: v2 ✗ /b || k cluster: v2 /b || u rollout undo → v1 /h || a agent /g || r git revert → v1 /g`, [
    ['Broken.', '-u,r, ^g,k'],
    ['As usual by hand back?', '+u, u>k, k=cluster: v1:h'],
    ['The agent: “that is not in Git!” And puts v2 back.', 'a>g, a>k!, k=cluster: v2:b'],
    ['So back IN GIT.', '-u, +r, r>g, g=Git: v1:g'],
    ['A minute later it is running.', 'a>k, k=cluster: v1:g, L0'],
    ['Every emergency stands in the history.', '^g'],
  ], 'git revert 3f9c1ab && git push'),
  sc(`c cluster: destroyed /b
      a Terraform: empty cluster 22 min~260 /v || b Argo CD 3 min~60 /h || d 14 services 25 min~290 /g
      p clicked by hand: missing /b`, [
    ['A failed upgrade. Everything gone.', '-a,b,d,p, ^c'],
    ['A new empty one.', '+a'],
    ['The agent goes in.', '+b'],
    ['It reads Git, and builds everything up.', '+d'],
    ['50 minutes.', 'c=cluster: running:g'],
    ['Only what somebody had once clicked was missing. Now it is in there too.', '+p, p:g'],
  ]),
  qa('The whole way.', [['deliver', 'a commit with the tag', 'No key.'], ['back', 'git revert', 'Not by hand.'], ['who was it?', 'git log', 'With a reason.'], ['turned by hand', 'OutOfSync', 'Heals itself.'], ['deleted in Git', 'prune', 'With care.']], 'Build once → commit → fetched → compared. For ever.'),
];

export default {
  'ci-pipelines': lesson([Qn, 'Stages', 'Actions', 'The others', 'Maven right', 'Caches', 'Critical path', 'Reports', 'Artifact once', 'Security', 'Merge', 'Case', 'Checklist'], ci),
  'quality-gates': lesson([Qn, 'Tools', 'Limits', 'Real bugs', 'Compiler', 'SonarQube', 'New code', 'Coverage', 'False alarms', 'Artifact repo', 'Where', 'Case', 'Plan'], quality),
  'deployment-strategies': lesson([Qn, 'Recreate', 'Blue-green', 'Canary', 'Evaluation', 'Shadow', 'Flags', 'Percentage', 'Database', 'Back or forward', 'Which one?', 'Case', 'Plan'], deploy),
  'terraform': lesson([Qn, 'Language', 'Graph', 'State', 'Plan', 'Apply', 'Drift', 'Refactoring', 'Modules', 'Secrets', 'Pipeline', 'Alternatives', 'Case', R], terraform),
  'gitops': lesson([Qn, 'Principles', 'Push or pull', 'Argo CD', 'Flux', 'Self-heal, prune', 'Repositories', 'Promotion', 'Order', 'Secrets', 'Back', 'Case', 'Overview'], gitops),
};
