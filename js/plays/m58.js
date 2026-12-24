import { sc, qa, lesson } from './sc.js';

const secure = [
  sc(`d data from outside /h
      a SQL /v || b HTML /v || c path /v || e URL /v || f object bytes /v
      x understood as an INSTRUCTION /b || s data stay data /g`, [
    ['Something comes in from outside.', '-a,b,c,e,f,x,s, ^d'],
    ['And goes to five different places.', '+a,b,c,e,f, d>a, d>b, d>c, d>e, d>f'],
    ['Five names of attacks. One cause.', 'a,b,c,e,f:b, +x'],
    ['Data become an instruction.', '^x'],
    ['Separate the two, at each of these places.', '-x, +s, a,b,c,e,f:g'],
  ]),
  sc(`a 1 broken access control /b || b 2 misconfiguration /b || c 3 supply chain /h || d …
      q GET /invoices/4711 /v || r GET /invoices/4712 /b || i invoice of somebody else /b || s findByIdAndOwner /g`, [
    ['What goes wrong most often?', '-q,r,i,s, ^a,b,c'],
    ['My invoice.', '+q'],
    ['Count one up.', '+r, q>r'],
    ['And there it is. No trick at all.', 'r>>i!, a:b'],
    ['Logged in was not the question. Is it MINE?', '+s, r>s, L0'],
    ['Nothing found. Not even “forbidden”.', '-i, s>r!, r=404:g'],
  ], 'repo.findByIdAndOwner(id, currentUser).orElseThrow(NotFound::new)'),
  sc(`b block list: < > script ../ /b || u %2e%2e/ ＜script＞ /b
      w allow list: ORD- + 8 digits /g || i ORD-20261224 ✓ /g || x ORD-1; DROP … ✗ /b || t type OrderId /g`, [
    ['Forbid everything bad?', '-u,w,i,x,t, ^b'],
    ['There is always another way of writing it.', '+u, u>b!, b:b'],
    ['Say what is RIGHT.', '-b,u, +w, L0'],
    ['Fits.', '+i, i>w'],
    ['Does not fit. Whatever it is.', '+x, x>w!'],
    ['Make a type of it. Then nobody can forget it.', '+t, w>t, L1'],
  ], 'Pattern.compile("ORD-\\\\d{8}")\nrecord OrderId(String value) { OrderId { if (!P.matcher(value).matches()) throw … } }'),
  sc(`i ' OR 1=1 -- /b || g glued: WHERE name = '' OR 1=1 -- ' /b || a ALL rows /b
      p text with ? /g || v value separately /g || n no row /g || o ORDER BY ?: only from a list /h`, [
    ['Somebody types this as a name.', '-g,a,p,v,n,o, ^i'],
    ['Glued in.', '+g, i>g!, L0!'],
    ['The text has become SQL.', 'g>>a!'],
    ['First the question, then the value.', '-g,a, +p,v, i>v, v>p, L1'],
    ['It is only a strange name.', 'p>>n'],
    ['Column names cannot be a value. Choose them from a list.', '+o'],
  ], '"SELECT * FROM users WHERE name = \'" + name + "\'"\n"SELECT * FROM users WHERE name = ?"'),
  sc(`c <script>steal()</script> /b || d <db> stored as typed /v || p page: runs it /b || k cookie gone /b
      e &lt;script&gt; /g || s shown as text /g || h CSP: only own scripts /g`, [
    ['A comment.', '-p,k,e,s,h, c>d'],
    ['Put into the page as it is.', '+p, d>p!'],
    ['It runs in the browser of EVERY reader.', 'p>>k!'],
    ['Translate it when OUTPUTTING.', '-p,k, +e, d>e, L0'],
    ['Now it is a text.', 'e>>s'],
    ['And as a second bolt: foreign scripts never run.', '+h, L1'],
  ], 'th:text="${comment}"      (never th:utext)\nContent-Security-Policy: script-src \'self\''),
  sc(`n ../../etc/passwd /b || b base: /data /v || r /etc/passwd /b
      z normalize: /etc/passwd /h || c startsWith /data? No /b || o own number instead of a name /g`, [
    ['Which file, please?', '-r,z,c,o, ^n'],
    ['Put together.', 'b>r!, n>r!, L0!'],
    ['Out of the house.', 'r:b'],
    ['First tidy up the path.', '-r, +z, n>z, L1'],
    ['Then look whether it is still inside.', '+c, z>c, L2'],
    ['Even better: the user never sees a file name.', '+o, n:d, L3'],
  ], 'Path.of("/data", name)\nPath p = base.resolve(name).normalize();\nif (!p.startsWith(base)) throw …;\nfiles.findById(uuid)'),
  sc(`u user: a picture from this URL /v || s your server /g || w a website /v
      m 169.254.169.254: keys of the cloud /b || i internal admin page /b
      a only these hosts /g || p check the ADDRESS; then connect to it /g`, [
    ['Your server fetches a picture.', '-m,i,a,p, u>s, s>w'],
    ['And now this one, please.', '+m, u>s!, s>m!'],
    ['It stands inside. It gets in everywhere.', '+i, s>i!, m,i:b'],
    ['Hands over the keys.', 'm>s!, s>u!'],
    ['Only known addresses.', '+a, s>a, m,i:d'],
    ['If it must be any: check the IP itself, no redirects.', '+p'],
  ]),
  sc(`b bytes from outside /b || o readObject() /b || c chain of harmless classes /b || r calc.exe runs /b || k cast (Order) /d
      j JSON → record /g || f ObjectInputFilter /h`, [
    ['Bytes become objects.', '-c,r,j,f, b>o, L0!'],
    ['ANY class from the class path.', 'o>>c!'],
    ['Cleverly combined: a command runs.', 'c>>r!'],
    ['Your cast comes only AFTER that.', '^k, k:b'],
    ['Use JSON into a fixed type.', '-c,r,k, o:d, +j, b>j, L1'],
    ['Must it stay? Then a filter.', '+f, o:h, f>o, L2'],
  ], 'Order o = (Order) in.readObject();\nmapper.readValue(json, Order.class)\nin.setObjectInputFilter(ObjectInputFilter.Config.createFilter("shop.*;!*"));'),
  sc(`p policy service: down /b || c catch: return true /b || d door open for all /b
      f return false /g || g nobody in; error 503 /g || a alarm /h`, [
    ['May this user do that?', '-c,d,f,g,a, ^p'],
    ['No answer.', 'p:b'],
    ['“So that the shop goes on.”', '+c, p>c!, L0!'],
    ['Now anybody may do anything.', 'c>>d!'],
    ['An error is not a yes.', '-c,d, +f, p>f, L1'],
    ['And somebody has to notice.', 'f>>g, +a, g>a'],
  ], 'catch (Exception e) { return true; }\ncatch (Exception e) { log.error("policy", e); return false; }'),
  sc(`r (a+)+$ with aaaa…! /b || t $steps=2 /b
      z zip: 42 KB /b || z1 petabytes /b || d new BigDecimal("1e999999999") /b
      l limit: size; time; depth /g || q RE2/J: linear /g`, [
    ['Small thing in, great effect.', '-z,z1,d,l,q, ^r'],
    ['Each letter more doubles it.', 't=1 024:h, t=1 048 576:b, L0'],
    ['A tiny file …', '+z, z>>z1!'],
    ['A harmless-looking number.', '+d'],
    ['Limit everything that comes from outside.', '+l, L1'],
    ['And build patterns without a repetition in a repetition.', '+q, r:d, t=20:g'],
  ], 'Pattern.compile("(a+)+$")\nspring.servlet.multipart.max-file-size=5MB'),
  sc(`v %voucher;redeemed=no /h || a request 1 /v || b request 2 /v || c request 20 /v || n $worth=20 €
      u UPDATE … WHERE redeemed = false /g || r rows: 1 or 0 /g`, [
    ['May be used once.', '-u,r, ^v'],
    ['Twenty at the same moment. All read: no.', 'v>a, v>b, v>c'],
    ['All write: yes.', 'a>v!, b>v!, c>v!, v.redeemed=yes:b, n=400 €:b'],
    ['Check AND change in one.', 'v.redeemed=no, n=20 €, +u, a>u, u>v, v.redeemed=yes:g, L0'],
    ['The first: 1 row.', '+r, r=1 row:g'],
    ['The others: 0. Too late.', 'b>u, c>u!, r=0 rows:b'],
  ], "UPDATE voucher SET redeemed = true WHERE code = ? AND redeemed = false"),
  sc(`l link in the chat /v || s server: preview /g || c check: not localhost; not 10. ✓ /h
      e page of the attacker /b || m 169.254.169.254 /b || k keys /b || a cloud account /b
      f no redirects; check the IP; own network /g`, [
    ['Preview for a link.', '-e,m,k,a,f, l>s, s>c'],
    ['The address is harmless.', '+e, c>e'],
    ['It answers: “please go there”.', '+m, e>m!'],
    ['Nobody checks the second one.', 'm>>k!'],
    ['And with that into the whole account.', 'k>>a!'],
    ['Four bolts. Each alone would have been enough.', '+f, m,k,a:d, e:d'],
  ]),
  qa('When reviewing.', [['SQL', 'parameters', 'Never glue.'], ['HTML', 'at the output', 'CSP too.'], ['path', 'normalize; startsWith', 'Own number.'], ['URL', 'allow list', 'No redirects.'], ['whose is it?', 'findByIdAndOwner', 'The most frequent one.'], ['error', 'means no', 'Fail closed.']], 'Data stay data.'),
];

const crypto = [
  sc(`a nobody reads it /h || b nobody changes it /h || c it is really from you /h || d you cannot deny it /h
      a1 AES-GCM /g || b1 hash /g || c1 HMAC /g || d1 signature /g`, [
    ['Four different things.', '-a1,b1,c1,d1, ^a,b,c,d'],
    ['Secret.', 'a>>a1'],
    ['Unchanged.', 'b>>b1'],
    ['Genuine: we both have the key.', 'c>>c1'],
    ['Provable to others: only one person has it.', 'd>>d1'],
    ['First the question, then the algorithm.', '^a,b,c,d'],
  ]),
  sc(`y your code /v || g getInstance("SHA-256") /h || p1 provider SUN /v || p2 Bouncy Castle /v || h hardware module /v
      x getInstance("AES") = ECB! /b || s say everything /g`, [
    ['You say a name.', '-x,s, y>g, L0'],
    ['The first one that can do it supplies it.', 'g>p1'],
    ['Another one? The code stays.', 'g>p2'],
    ['Even a box in the cellar.', 'g>h'],
    ['But: say half and you get old defaults.', '+x, x:b, L1!'],
    ['Way, mode, padding.', '+s, x:d, L2'],
  ], 'MessageDigest.getInstance("SHA-256")\nCipher.getInstance("AES")\nCipher.getInstance("AES/GCM/NoPadding")'),
  sc(`a book: 2 MB /v || h SHA-256 /h || r 9f86d081… /g || b book; one comma different /b || r2 3a7bd3e2… /b || x back? /d || t thief: new hash too /b`, [
    ['Anything in.', '-r,b,r2,x,t, a>h, L0'],
    ['Always 32 bytes out.', 'h>>r'],
    ['One comma.', '+b, b>h'],
    ['Completely different.', 'h>>r2!'],
    ['No way back.', '+x, r>x!'],
    ['But anybody can calculate it. It proves nothing about WHO.', '+t'],
  ], 'MessageDigest.getInstance("SHA-256").digest(bytes)'),
  sc(`s partner /v || m message + HMAC /g || y you /v || k1 <key> key /g || k2 <key> key /g
      t thief: changed /b || e equals: stops at the first difference /b || i isEqual /g`, [
    ['Both have the same key.', '-t,e,i, s~k1, y~k2'],
    ['Message and key: a value.', 'k1>m, m>y'],
    ['You calculate too. The same? Genuine.', 'k2>y, y:g, L0'],
    ['The thief has no key.', '+t, t>y!'],
    ['Compare with equals? The time tells how many characters were right.', '+e, e:b'],
    ['This one always takes the same time.', '-e, +i, L1'],
  ], 'mac.init(new SecretKeySpec(key, "HmacSHA256")); mac.doFinal(body)\nMessageDigest.isEqual(expected, given)'),
  sc(`p text /v || k <key> key /g || n nonce: never twice /h || c ciphertext + tag /g || o text again /g
      b one bit turned /b || x AEADBadTagException /b`, [
    ['Text, key, and a number that is new each time.', '-c,o,b,x, ^p,k,n'],
    ['Out comes: secret, plus a seal.', 'p>>c, k>c, n>c, L0'],
    ['Back.', 'c>>o'],
    ['Somebody turns one bit.', '-o, +b, b>c!'],
    ['Refused. No half text.', 'c>>x!, c:b'],
    ['The same number twice with the same key: everything open. NEVER.', '-b,x, c:g, n:b'],
  ], 'Cipher.getInstance("AES/GCM/NoPadding"); init(ENCRYPT_MODE, key, new GCMParameterSpec(128, nonce))'),
  sc(`r Random /b || a 1st number /v || b 2nd number /v || c 3rd: known beforehand! /b || s SecureRandom /g || t token: 32 bytes /g`, [
    ['A reset link with Random.', '-c,s,t, r>a, r>b, L0!'],
    ['It has only 48 bits of memory.', '^r'],
    ['Whoever sees two calculates the third.', 'b>>c!'],
    ['And has the link of somebody else.', 'c:b'],
    ['This one draws from the system.', '-a,b,c, r:d, +s, s>>t, L1'],
    ['Keys, nonces, sessions, links: always.', '^s'],
  ], 'new Random().nextLong()\nbyte[] b = new byte[32]; new SecureRandom().nextBytes(b);'),
  sc(`p summer2026 /v || h SHA-256 /b || g graphics card: billions per s /b
      s salt: different for each /g || a Argon2id: 19 MB; 50 ms /g || g2 graphics card: a few thousand per s /g || o old ones: rehash at login /h`, [
    ['Table stolen. In it hashes.', '-g,s,a,g2,o, p>h'],
    ['SHA-256 is quick. That is the problem.', 'h>>g!'],
    ['Through before breakfast.', 'g:b'],
    ['Slow on purpose, and needs memory.', '-g, h:d, +a, p>a, L0'],
    ['Plus salt: the same password looks different each time.', '+s, s>a, a>>g2'],
    ['Raise it later? At the next login.', '+o, L1'],
  ], 'new Argon2PasswordEncoder(16, 32, 1, 19456, 2)\nif (encoder.upgradeEncoding(hash)) save(encoder.encode(raw));'),
  sc(`o owner /v || k <key> private /b || d document /v || s signature /g || p <key> public: for everybody /g || a Ana ✓ /g || b Ben ✓ /g || f forged /b`, [
    ['Two keys that belong together.', '-s,a,b,f, o~k, o~p'],
    ['Signing: only with the private one.', 'd>s, k>s, +s, L0'],
    ['Checking: anybody.', '+a,b, p>a, p>b, s>a, s>b'],
    ['Can Ben forge one? No. With HMAC they could.', '+f, b>f!, f:b'],
    ['JWT, packages, certificates: all this.', '^s'],
    ['Today: Ed25519.', 'L1'],
  ], 'Signature s = Signature.getInstance("Ed25519"); s.initSign(privateKey);\nKeyPairGenerator.getInstance("Ed25519").generateKeyPair()'),
  sc(`a AES: unbroken /g || k <key> key /h || g in Git /b || l in the log /b || b in the backup; next to the data /b
      m KMS /g || i key id in the data: v3 /g || r change it: old ones only read /h`, [
    ['Nobody breaks this.', '-g,l,b,m,i,r, ^a'],
    ['One FINDS the key.', '^k'],
    ['Here. Or here. Or here.', '+g,l,b, k>g!, k>l!, k>b!'],
    ['It belongs into a house of its own.', 'g,l,b:d, +m, k>m, k:g'],
    ['Write down with which one it was done.', '+i'],
    ['Then you can change it: new writes with v4, v3 still reads.', '+r'],
  ]),
  sc(`s one secret /h || x same key for everything /b || h HKDF /g
      a “encrypt” → key 1 /g || b “hmac” → key 2 /g || c “session” → key 3 /g || p password? No /b`, [
    ['One secret, two purposes.', '-h,a,b,c,p, s>x!'],
    ['Never the same for both. Nor cut in half.', 'x:b'],
    ['Derive.', '-x, +h, s>h, L0'],
    ['Another word, another key.', 'h>>a, h>>b'],
    ['As many as you like. None tells anything about the others.', 'h>>c'],
    ['Not for passwords: this is quick.', '+p'],
  ], 'KDF.getInstance("HKDF-SHA256").deriveKey("AES", HKDFParameterSpec.ofExtract().addIKM(secret).thenExpand(info, 32))'),
  sc(`q quantum computer: some day /b || r RSA; ECDH; ECDSA /b || a AES-256; SHA-256 /g
      t thief: records today … /h || l … reads in 2038 /b || m ML-KEM; ML-DSA /g || i list: where do we use what? /g`, [
    ['Some day there may be one.', '-t,l,m,i, ^q'],
    ['Breaks these.', 'q>r!, r:b'],
    ['Not these.', 'q>a, a:g'],
    ['Why today already? Somebody records.', '+t, t>>l!'],
    ['New methods are in Java since 24.', '+m, L0'],
    ['First step: know where you use what at all.', '+i'],
  ], 'KeyPairGenerator.getInstance("ML-KEM")'),
  sc(`c salaries: “encrypted” /v || e ECB /b || s1 5 000 → a1f3 /b || s2 5 000 → a1f3 /b || k <key> key in application.yml /b || t nobody notices changes /b
      g GCM + KMS + person as extra data /g`, [
    ['An auditor looks at a column.', '-e,s1,s2,k,t,g, ^c'],
    ['getInstance("AES").', '+e, c>e, L0!'],
    ['The same salary, the same text. So one can see who earns what I earn.', '+s1,s2, s1~s2!'],
    ['The key lies next to it.', '+k'],
    ['And values can be swapped from one row to the other.', '+t'],
    ['Three words different, everything different.', '+g, e,s1,s2,k,t:d, c=salaries: encrypted:g, L1'],
  ], 'Cipher.getInstance("AES")\nCipher.getInstance("AES/GCM/NoPadding"); cipher.updateAAD(personId)'),
  qa('What to remember.', [['encrypting', 'AES/GCM/NoPadding', 'New nonce.'], ['passwords', 'Argon2id', 'Slow.'], ['chance', 'SecureRandom', 'Always.'], ['comparing', 'isEqual', 'Same time.'], ['key', 'in the KMS', 'Not beside the data.']], 'Encoding is not encrypting is not hashing.'),
];

const supply = [
  sc(`y your code: 10 000 lines~20 /g || l libraries: 1–2 million~560 /h
      b base image /v || p plugins /v || a actions /v || r registry /v || k production /g
      x one link broken: all broken /b`, [
    ['That is yours.', '-l,b,p,a,r,k,x, ^y'],
    ['And that is what you deliver.', '+l'],
    ['Plus everything that helps to build it.', '+b,p,a,r'],
    ['Off to production.', '+k, r>k'],
    ['An attacker needs only ONE of them.', '+x, a:b, a>r!, r>k!'],
    ['So look after the whole chain.', '^l,b,p,a,r'],
  ]),
  sc(`s <key> secret /h || c code /b || y application.yml /b || i image /b || g build log /b || t ticket; chat /b
      v secret store /g || r at runtime: as a file /g || o best: none; role + short ticket /g`, [
    ['Where may it be?', '-v,r,o, s>c!, s>y!'],
    ['Not here. Here neither.', 's>i!, s>g!, s>t!'],
    ['Here.', '+v, c,y,i,g,t:d, s>v'],
    ['Handed over only when it runs.', '+r, v>r'],
    ['Best is one that does not exist.', '+o, s:d'],
  ]),
  sc(`l pushed: 14:02 /b || b bot finds it: 14:03 /b || u used: 14:06 /b
      r 1 revoke; new one /g || k 2 used? look /h || d 3 out of the history /v || s 4 scanner before the commit /g
      x only delete the commit /b`, [
    ['A key in Git.', '-b,u,r,k,d,s,x, ^l'],
    ['Quickly delete the commit!', '+x'],
    ['Too late. Bots need minutes.', '+b, l>b!, +u, b>u!, x:d'],
    ['FIRST make it invalid.', '+r, u:d'],
    ['Then: was it used?', '+k'],
    ['Then tidy up. And make sure it cannot happen again.', '+d, +s, L0'],
  ], 'gitleaks git --pre-commit --staged'),
  sc(`n a small library: 5 lines /h || t brings 14 others /b || m one maintainer; 2019 /b || s spring-bot-starter /b
      q do I need it at all? /g || l lock versions /g || c cooldown: 7 days /g`, [
    ['Just quickly …', '-t,m,s,q,l,c, ^n'],
    ['It brings its friends along.', 'n>>t'],
    ['Who looks after it?', '+m, n>m'],
    ['Look at the name exactly!', '+s, s:b'],
    ['Five lines: write them yourself.', '+q, n:d'],
    ['Otherwise: fixed version, and not on the first day.', '+l,c'],
  ], './mvnw dependency:tree'),
  sc(`f 200 findings~600 /b
      e reachable? EPSS~160 /h || o the rest~420 /d
      k KEV: being attacked now~40 /b
      d1 today /b || d2 this week /h || d3 next update /v`, [
    ['200! After two weeks nobody looks any more.', '-e,o,k,d1,d2,d3, ^f'],
    ['Which are being exploited right now?', '+k, L0'],
    ['Those today.', 'k>>d1'],
    ['Which are likely, and do we use that part at all?', '+e, e>>d2'],
    ['The rest with the next update.', '+o, o>>d3'],
    ['Small updates every week, then the list stays short.', 'f=12 findings:g, f*40'],
  ], 'KEV > EPSS + reachable > CVSS'),
  sc(`b build /v || s %SBOM;log4j=2.14.1;jackson=2.19.0;spring=7.0 /g || q new hole in log4j! /b || a which services? /h || r 14 of 60: in a minute /g`, [
    ['A list of ingredients, made while building.', '-q,a,r, b>s, L0'],
    ['Each part, exact name, exact version.', '^s, L1'],
    ['News: a hole.', '+q'],
    ['Where do we have that? Without a list: days.', '+a, q>a'],
    ['With it: a query.', 'a>s, s.log4j=2.14.1:b, a>>r'],
    ['Of what was DELIVERED, not of the code.', '^s'],
  ], './mvnw org.cyclonedx:cyclonedx-maven-plugin:makeAggregateBom\npkg:maven/org.apache.logging.log4j/log4j-core@2.14.1'),
  sc(`p pipeline /v || i <box> shop@sha256:ab12 /g || s signature /g || r registry /v || c cluster: signed by us? /h || k runs ✓ /g || t swapped image /b || x refused /b`, [
    ['The registry says what it is called. Not who made it.', '-s,k,t,x, p>i, i>r'],
    ['Sign, over the content.', 'p>>s, s>r, L0'],
    ['Without a key that could be stolen: with the identity of the pipeline.', '^s'],
    ['The cluster asks before starting.', 'r>c, L1'],
    ['Fits.', 'c>>k'],
    ['Somebody swaps it.', '+t, t>c!, c>>x!'],
  ], 'cosign sign registry/shop@sha256:ab12…\ncosign verify --certificate-identity=…/ci.yml@refs/heads/main …'),
  sc(`i <box> image /g || q from which code? /h || p %provenance;commit=3f9c1ab;workflow=ci.yml;builder=GitHub /g || l built on a laptop /b || x no proof; no start /b
      s1 SLSA 1: there is one /v || s2 2: signed /v || s3 3: cannot be forged /g`, [
    ['Signed. But built from WHAT?', '-p,l,x,s1,s2,s3, i>q'],
    ['A certificate along with it.', '+p, q>p, L0'],
    ['Somebody builds quickly on the laptop.', '+l'],
    ['No certificate.', 'l>>x!'],
    ['Three steps, each more certain.', '-l,x, +s1, +s2, +s3'],
  ], 'actions/attest-build-provenance'),
  sc(`p pipeline: sees code; keys; registry /h || f pull request from outside /b || a foreign action @v3 /b
      r permissions: read /g || s action @sha /g || o OIDC: 1 h /g || t two people for ci.yml /g`, [
    ['Whoever has it needs no hole in your shop.', '-f,a,r,s,o,t, ^p'],
    ['Foreign code runs in it.', '+f, +a, f>p!, a>p!'],
    ['Few rights.', '+r, L0'],
    ['Fixed content.', '+s, a:d, L1'],
    ['No stored keys.', '+o'],
    ['And whoever changes the pipeline itself needs a second person.', '+t, f:d, p:g'],
  ], 'permissions: { contents: read }\nuses: actions/checkout@11bd719…'),
  sc(`a user blue: password 1 /v || b user green: – /g || d <db> database /v || s service /g || n night shift /b`, [
    ['Change the password. Everybody off?', '^n, s~a, a~d'],
    ['Two users.', 'n:d, ^a,b'],
    ['Green gets a new one, while blue is working.', 'b=user green: password 2:g, b~d'],
    ['The services change over, one after another.', 's>b, s/a'],
    ['Nobody on blue any more: lock it.', 'a:d'],
    ['Next time the other way round. By itself.', 'a=user blue: password 3:v'],
  ]),
  sc(`t text in a log: \${jndi:ldap://…} /b || l Log4j evaluates it /b || x foreign code /b
      a company A: list ready /g || a1 14 services; done on Friday /g || b company B: searches /b || b1 three weeks /b`, [
    ['December 2021. A user name is enough.', '-l,x,a,a1,b,b1, ^t'],
    ['The log library executes it.', '+l, t>l!, l>>x!'],
    ['Who has it? Mostly somewhere deep inside.', '+a,b'],
    ['A: one look at the list.', 'a>>a1'],
    ['B: ask everybody.', 'b>>b1!'],
    ['Not luck. Prepared.', '^a'],
  ]),
  sc(`a 1 secret scanner /g || b 2 updates by themselves /g || c 3 pin actions; few rights /g || d 4 SBOM /v || e 5 sign /v || f SLSA 3 /d`, [
    ['Where to begin? Not here.', '-a,b,c,d,e, ^f'],
    ['An afternoon.', '+a'],
    ['One hour. Brings the most.', '+b'],
    ['One day.', '+c'],
    ['Then know what is in it.', '+d'],
    ['Then prove it.', '+e'],
  ]),
  qa('What to remember.', [['key in Git', 'revoke first', 'Then tidy up.'], ['known hole', 'attacked now?', 'Those today.'], ['what is in it?', 'SBOM', 'A minute.'], ['ours?', 'signature', 'Without a key.'], ['pipeline', 'is production', 'Few rights.']], 'Know → limit → update → prove.'),
];

const threat = [
  sc(`a 1 what are we building? /v || b 2 what can go wrong? /b || c 3 what do we do about it? /g || d 4 was it enough? /h
      s scanner: mistakes IN the code /v || m what is MISSING: a limit for refunds /b`, [
    ['A scanner finds mistakes.', '-a,b,c,d,m, ^s'],
    ['Not what is missing.', '+m, s>m!'],
    ['For that four questions. First.', '+a'],
    ['Second.', '+b, a>b'],
    ['Third.', '+c, b>c'],
    ['And fourth. One hour, one drawing.', '+d, c>d, m:g'],
  ]),
  sc(`box i internet /b : u
      u app /v
      box o ours /g : g s d
      g gateway /g || s refund service /g || d <db> orders /g
      p payment partner /h`, [
    ['Boxes for what works, a cylinder for what is stored.', '^g,s,d'],
    ['Arrows for data.', 'u>g, g>s, s>d, s>p'],
    ['Now the borders: where does trust change?', '^u,g'],
    ['Here something comes from outside.', 'u>g!, g:h'],
    ['And here.', 'p>s!, s:h'],
    ['At each crossing: check. That is where the attacks are.', 'g,s:g'],
  ]),
  sc(`s S pretends to be somebody /b || t T changes data /b || r R denies it /b || i I reads too much /b || d D paralyses /b || e E gets more rights /b
      s1 login || t1 signature || r1 audit || i1 encrypt || d1 limits || e1 check rights`, [
    ['Six letters, so that you forget nothing.', '-s1,t1,r1,i1,d1,e1, ^s'],
    ['Somebody else? Changed?', 's>>s1, t>>t1'],
    ['“It wasn’t me.”', 'r>>r1'],
    ['Read too much?', 'i>>i1'],
    ['Overloaded?', 'd>>d1'],
    ['Allowed more than they should be?', 'e>>e1'],
  ]),
  sc(`_~120 || h1 small damage || h2 great damage
      a likely|soon|NOW
      b unlikely|leave it|soon
      w1 reduce /g || w2 avoid /g || w3 transfer /v || w4 accept; in writing /h`, [
    ['Twenty threats. Which first?', '-w1,w2,w3,w4, ^h1,h2'],
    ['How likely? How bad?', '^a0,b0'],
    ['Both: now.', 'a2:b'],
    ['One of them: soon.', 'a1,b2:h'],
    ['Neither: leave it.', 'b1:d'],
    ['Four answers. The last one too, but with a name under it.', '+w1, +w2, +w3, +w4'],
  ]),
  sc(`u1 ana /v || u2 ben /v || r1 SUPPORT /h || r2 ACCOUNTING /h || p1 invoice:read /g || p2 invoice:refund /g
      x hasRole('ADMIN') everywhere /b || y role SUPPORT_NORTH_2 … /b`, [
    ['Person, role, right.', '-x,y, u1>r1, u2>r2'],
    ['The role has rights.', 'r1>p1, r2>p1, r2>p2'],
    ['In the code ask for the ROLE?', '+x, x:b, L0!'],
    ['Then each change is a change to the code.', '^x'],
    ['Ask for the RIGHT.', '-x, L1, ^p2'],
    ['Ever more roles? Then something else is needed.', '+y'],
  ], "@PreAuthorize(\"hasRole('ADMIN')\")\n@PreAuthorize(\"hasAuthority('invoice:refund')\")"),
  sc(`s %who;role=SUPPORT;branch=north /v || o %what;branch=north;amount=180 /h || e %when;hour=14 /v || r same branch and under 200? /g || y yes /g
      z relationship: may see what is shared with their team /h`, [
    ['The role alone is not enough here.', '-r,y,z, ^s'],
    ['It depends on the thing.', '^o'],
    ['And the time.', '^e'],
    ['One rule instead of forty roles.', '+r, s>r, o>r, e>r, L0'],
    ['Allowed.', 'r>>y'],
    ['Amount 900?', 'o.amount=900:b, r>y!, y=no:b, +z'],
  ], 'permit if subject.branch == object.branch && object.amount < 200'),
  sc(`u user: ben /v || g gateway: logged in? ✓ /g || s service: may they do THIS? /g
      d <db> invoice 4711: Ana’s /v || q WHERE owner = ? /g || b hidden button /b`, [
    ['Logged in.', '-q,b, u>g'],
    ['But is this one theirs? The gateway cannot know.', 'g>s'],
    ['The service knows the thing.', 's>d'],
    ['No.', 'd>s!, s>u!'],
    ['Best already in the query. Then nobody can forget it.', '+q, q~d, L0'],
    ['A hidden button is not a check.', '+b, b:b'],
  ], '@PostAuthorize("returnObject.owner == authentication.name")   or   findByIdAndOwner(…)'),
  sc(`w wall /h || l laptop hacked /b || a shop /g || b invoices /g || c salaries /g
      z each asks: who are you? may you? /g || m mTLS /g || t token; 5 min /g`, [
    ['Outside dangerous, inside trusted.', '-z,m,t, ^w'],
    ['Somebody is inside.', 'l>w!, w:b'],
    ['Now they may go anywhere.', 'l>a!, l>b!, l>c!, a,b,c:b'],
    ['Cross out the word “inside”.', 'w:d, +z, a,b,c:g'],
    ['Services show each other their identity card.', '+m, l>b!'],
    ['And each request carries who it is for.', '+t'],
  ]),
  sc(`l %log;may=have gaps;kept=30 days;for=finding errors /v || a %audit;may=never have gaps;kept=years;for=proving /g
      e %entry;who=ana;what=refund;object=4711;result=refused;when=14:03 /h || t in the same transaction /g`, [
    ['Two things that look alike.', '-e,t, ^l,a'],
    ['One helps with searching.', '^l'],
    ['The other answers: who was it?', '^a'],
    ['Who, what, on which thing, when, with what result.', '+e, a>e, L0'],
    ['Refused ones too!', 'e.result=refused:b'],
    ['And together with the change: both or neither.', '+t'],
  ], '{"actor":"ana","action":"invoice.refund","object":"4711","result":"DENIED","at":"…"}'),
  sc(`a %1;before=0000;hash=a3f1 /g || b %2;before=a3f1;hash=7c02 /g || c %3;before=7c02;hash=e94b /g || d %4;before=e94b;hash=51d8 /g
      x administrator changes no. 2 /b || p last hash: daily to another place /g`, [
    ['Each entry contains the fingerprint of the one before.', '-x,p, a>b, b>c, c>d'],
    ['Somebody changes number 2.', '+x, x>b!, b.hash=ffff:b'],
    ['Then 3 no longer fits.', 'c.before=7c02:b, b>c!'],
    ['Everybody can see that.', 'b,c:b'],
    ['Calculate everything anew from there?', 'c.hash=1111:b, d.hash=2222:b'],
    ['Then the last one is no longer the one that lies elsewhere.', '+p, d>p!'],
  ]),
  sc(`v voucher for new customers /g || k 1 000 new accounts /b || p “this address is unknown” /b || b book all seats; never pay /b
      l limits per person; device; card /g || s always the same answer /g || t reserved: 10 min /g`, [
    ['Everything works as built.', '-k,p,b,l,s,t, ^v'],
    ['Only a thousand times.', '+k, k>v!'],
    ['Here one learns who is a customer.', '+p'],
    ['And here nobody else gets a seat.', '+b'],
    ['Ask of each function: what if somebody does this a thousand times?', '+l, k:g'],
    ['No hole, no scanner. Only thinking helps.', '+s,t, p,b:g'],
  ]),
  sc(`f “refund” button /v || p 4 people; 1 sketch; 60 min /h || n $threats=11
      a refunds their own order /b || b double click: twice /b || c somebody else’s order /b || d nobody knows who /b
      r done before the first line of code /g`, [
    ['Planned: one click, money back.', '-p,a,b,c,d,r, n=0'],
    ['Four people, one hour.', '+p, n=11:h'],
    ['To themselves!', '+a'],
    ['Twice! For strangers!', '+b,c'],
    ['And no record of it.', '+d'],
    ['Limit, key, second person, audit.', 'a,b,c,d:g, +r, n=0 open:g'],
  ]),
  qa('What to remember.', [['draw', 'arrows + borders', 'One page.'], ['ask', 'STRIDE', 'At each border.'], ['order', 'likely × bad', 'Not everything.'], ['rights', 'at the thing', 'In the service.'], ['proof', 'audit ≠ log', 'Both or neither.']], 'Sketch → STRIDE → decide → test → again.'),
];

export default {
  'secure-coding': lesson(['One cause', 'OWASP', 'Validate', 'Injection', 'Output', 'Paths', 'SSRF', 'Deserialize', 'Fail closed', 'Resources', 'Races', 'Case', 'Overview'], secure),
  'jca-crypto': lesson(['What for?', 'JCA', 'Hash', 'HMAC', 'AES-GCM', 'Randomness', 'Passwords', 'Signatures', 'Keys', 'Derive', 'Quantum', 'Case', 'Overview'], crypto),
  'secrets-supply-chain': lesson(['The chain', 'Secrets', 'Leaked', 'Dependencies', 'Scanning', 'SBOM', 'Signing', 'Provenance', 'Pipeline', 'Rotation', 'Case', 'Start', 'Overview'], supply),
  'threat-modelling': lesson(['Four questions', 'Data flow', 'STRIDE', 'Rate', 'RBAC', 'ABAC', 'Where', 'Zero Trust', 'Audit', 'Tamper-proof', 'Abuse', 'Case', 'Overview'], threat),
};
