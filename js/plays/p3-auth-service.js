// Hand-made scenes for project P3. Steps with a task show the problem in motion and stop at the question, never at the answer.
import { sc, lesson } from './sc.js';

const s = [
  // Who is calling?
  sc(`x somebody /b || a Employee API /v || y all salaries /h
      p payroll service /v || r report service /v
      t1 passwords /b || t2 passwords again /b || t3 and again /b
      c one auth service /g`, [
    ['Somebody asks. The API answers. It trusts everybody.', '-t1,t2,t3,c,p,r, x>a, a>>y'],
    ['An if does not help: the request does not say who it is from.', '^x'],
    ['Then a table of passwords in here?', '-y, +t1, t1>a'],
    ['The next service needs one too. And the next.', '+p, +r, +t2, +t3, t2>p, t3>r'],
    ['Three places from which passwords can be stolen.', '^t1,t2,t3'],
    ['So: one service does only this. The others trust it.', '-t1,t2,t3, +c, c>a, c>p, c>r'],
  ]),
  // Two questions
  sc(`p Ravi /v || n who are you? /h || z may you do this? /h || d the door is open /g
      x1 401: I do not know you /b || x2 403: I know you; and no /b
      q next request: all forgotten /d || t bring a proof each time /g`, [
    ['Two questions. In this order.', '-x1,x2,d,q,t, ^n,z'],
    ['Who are you?', 'p>n'],
    ['Do not know: 401.', '+x1, n>x1!'],
    ['Known. May you do this? No: 403.', 'n>z, +x2, z>x2!'],
    ['Yes? Then in.', '+d, z>d'],
    ['HTTP forgets everything at once. So a proof comes along every time.', '+q, +t, q>t, t>n'],
  ]),
  // Build or buy (task)
  sc(`c company: 2 000 people /v || m each has a Microsoft account /g
      a1 app 1 /v || a2 app 2 /v || a3 … /v || a10 app 10 /v
      o write our own /h || p use a finished product /h
      w forever: updates; attacks; second factor; night calls /b`, [
    ['Ten internal applications need a login.', '-o,p,w, ^c,a1,a2,a3,a10'],
    ['The people have an account already.', '^m'],
    ['One could write a service. You will soon know how.', '+o, o>a1, o>a2, o>a3, o>a10'],
    ['And who looks after it for ten years?', '+w, w>o'],
    ['Or something finished.', '+p, p>a1, p>a2, p>a3, p>a10'],
    ['What do you recommend to THIS company? Your turn.', '^o,p,m'],
  ]),
  // Roadmap
  sc(`a think like an attacker /b || b passwords /v || c accounts; login /v || d access tokens /v
      e refresh tokens /h || f Spring Security /h || g sign in with Google /h || h run it /g
      u what somebody does with it: account → login → session /d
      j five tasks run here in the browser /g`, [
    ['First: how would somebody break in?', '-b,c,d,e,f,g,h,u,j, ^a'],
    ['Then in the order in which people use it.', '+u, +b, +c, a>b, b>c'],
    ['Tokens: a short one …', '+d, c>d'],
    ['… and a long one.', '+e, d>e'],
    ['The way through Spring Security, and Google at last.', '+f, +g, +h, e>f, f>g, g>h'],
    ['Again and again it is your turn.', '+j'],
  ]),
  // Think like a thief (task)
  sc(`l login page /v || s auth service /g || d <db> accounts /v
      r robots: from the first day /b
      a stolen passwords from elsewhere /h || b a copy of the database /h
      c a foreign script in the page /h || e finding out who has an account /h || f a colleague reads over your shoulder /h`, [
    ['The page is one day old.', '-a,b,c,e,f, l>s, s>d'],
    ['And already somebody is trying. Not people: programs.', 'r>l!, r>l!, r>l!'],
    ['They have lists from other websites.', '+a, a>l'],
    ['Or a lost backup.', '+b, b>d'],
    ['Or they come by another way.', '+c, +e, +f, c>l, e>s, f>l'],
    ['Which of them must our service have an answer to? Your turn.', '^a,b,c,e,f'],
  ]),
  // Session or JWT (task)
  sc(`t token: valid for 24 hours /v || s any service /g || c our auth service /g
      q0 10:00|11:00|15:00|09:59
      l laptop stolen /b || o “sign out everywhere” /h || z what does the service hear of it? /h`, [
    ['A signed statement: this is Ravi, valid until tomorrow.', '-l,o,z, t>s'],
    ['The service checks only signature and date. It asks nobody.', '^s, s=any service: signature ok'],
    ['Ten o’clock. The laptop is gone.', '+l, q00:b'],
    ['Ravi presses the button.', '+o, o>c'],
    ['Eleven o’clock. The thief sends the token.', 'q01:h, t>s, +z'],
    ['What happens? Follow the arrows. Your turn.', '^z,c,s'],
  ]),
  // Two tokens
  sc(`c browser /v || s1 Employee API /g || s2 other services /g
      a access token: 10 minutes /h || r refresh token: days /v
      u auth service /g || d <db> one row per login /v`, [
    ['Two tokens, two jobs.', '-d, ^a,r'],
    ['The short one goes along with every request.', 'c>s1, c>s2, c>s1'],
    ['Nobody asks us about it. Quick.', '^s1,s2'],
    ['After 10 minutes it is over.', 'a:d'],
    ['Then the long one comes to us. Only to us.', 'c>u, ^r'],
    ['And here we look: is this login still wanted? So it can be ended.', '+d, u>d, u>c, a:h'],
  ]),
  // The gap (task)
  sc(`t0 12:00|12:02|12:04|12:06|12:08|12:10|?
      a token: role ADMIN; 10 minutes /v || r role removed /b
      c clocks may differ: one minute allowed /h
      s services: only signature and date /g`, [
    ['Noon. Ravi gets a fresh token.', '-r,c, t00:g'],
    ['One second later his role is taken away.', '+r, r>t0'],
    ['The services do not hear of it.', '^s'],
    ['The token goes on being valid.', 't01:g, t02:g, t03:g, t04:g'],
    ['And a clock may be a little off.', '+c, c>s'],
    ['For how many minutes at most? Your turn.', 't05:h, t06:h'],
  ]),
  // Where to keep them (task)
  sc(`p our page in the browser /v || x foreign script /b
      l localStorage /v || c1 cookie: readable by scripts /v || c2 cookie: HttpOnly /v || j a variable in memory /v
      r refresh token /h || a access token /h`, [
    ['Two tokens. Where to put them?', '-x, ^r,a'],
    ['The page offers several places.', '^l,c1,c2,j'],
    ['Now imagine a foreign script gets into the page.', '+x, x>p!'],
    ['What can it read, and take away?', 'x>l, x>c1, x>c2, x>j'],
    ['After a reload the variable is empty.', 'j:d'],
    ['One of the tokens lives for days. Which goes where? Your turn.', 'j:v, ^r,a'],
  ]),
  // The contract
  sc(`a POST /auth/register /v || b POST /auth/login /v || c POST /auth/refresh /v || d POST /auth/logout /v
      r 202: always the same /g || l JWT + cookie /g || n 401; 403; 429 /b
      m <doc> the mail says what is true /h || i a picture with GET /logout in a foreign page /b`, [
    ['The service on one page.', '-r,l,n,m,i, ^a,b,c,d'],
    ['Register: the answer never says whether the address is known.', '+r, a>r'],
    ['Only the owner of the mailbox gets to know.', '+m, a>m'],
    ['Login: a token, and a cookie.', '+l, b>l'],
    ['The refusals matter just as much.', '+n, b>n!'],
    ['And why POST even for the logout? So that a picture cannot do it.', '+i, i>d!'],
  ]),
  // Fast is bad (task)
  sc(`d <db> account: copied /b || h only hashes in it /v || g one graphics card: 20 billion a second /h
      k0 aaaaaaaa|aaaaaaab|aaaaaaac|…|zzzzzzzz
      n $combinations=26 × 26 × … (8 times)
      t $seconds=?`, [
    ['The table has been copied.', '-g,n,t,k0, ^d'],
    ['There is no password in it. A hash cannot be turned back.', '^h'],
    ['But one can try! Guess, hash, compare.', '+k0, k0>h, k00:d'],
    ['Next. Next. Next.', 'k0>h, k01:d, k0>h, k02:d'],
    ['A fast hash, a fast card.', '+g, g>h'],
    ['So many there are. Divide. How long? Your turn.', '+n, +t, n>t'],
  ]),
  // What is stored
  sc(`p the same password twice /v
      a0 {bcrypt}|$2a$|10|salt: k9Xw…|hash: 7Qp…
      b0 {bcrypt}|$2a$|10|salt: Zm3e…|hash: aL2…
      l login: hash again with this salt /g || n later: another method /h`, [
    ['Two people have the same password.', '-l,n, p>a0, p>b0'],
    ['In front stands the method.', 'a00:h, b00:h'],
    ['Then how much work it should be.', 'a02:h, b02:h'],
    ['Then a random salt. Different for each.', 'a03:g, b03:g'],
    ['So the hash is different too. Nobody sees that they are the same.', 'a04:g, b04:g'],
    ['When logging in everything needed stands right here.', '+l, l>a0'],
    ['And tomorrow another method? At the next login, one by one.', '+n, n>b0'],
  ]),
  // A policy (task)
  sc(`a Password1! /b || b correct horse battery staple /v || c asha@corp.in /b || d 🙂🙂🙂… /h
      p problems(password; email) /g
      q1 long enough? /h || q2 more than 72 bytes? /h || q3 on the list? /h || q4 contains the email? /h
      o >all problems; in this order:2:400`, [
    ['Passwords come in.', '-q1,q2,q3,q4,o, a>p, b>p, c>p, d>p'],
    ['Capital, digit, sign: this one fulfils every old rule. And stands on every list.', '^a'],
    ['Four questions instead.', '+q1, +q2, +q3, +q4'],
    ['How long is this for a person, and how many bytes is it?', '^d,q1,q2'],
    ['Not stop at the first one: say everything at once.', '+o, p>o'],
    ['Write problems.', '^p,o'],
  ]),
  // Same answer, same time (task)
  sc(`k known address /v || u unknown address /v
      a look up /v || h bcrypt: check /h || o “email or password wrong” /g
      t1 ms known~300 /h
      t2 ms unknown~60 /h`, [
    ['Two addresses, one with an account, one without.', '-t1,t2, ^k,u'],
    ['With: look up, then check. That takes a while.', 'k>a, a>h, h>o'],
    ['Without: look up, nothing there, answer.', 'u>a, a>o'],
    ['The text is now the same for both. Well done!', '^o'],
    ['But look here.', '+t1, +t2'],
    ['What does the attacker learn, and how? Your turn.', '^t1,t2'],
  ]),
  // Random tokens (task)
  sc(`g newToken() /g || t a text nobody can guess /v || m <doc> into the mail /v
      h hash(token) /g || d <db> only the hash /v
      r Random /b || n next one: calculated /b
      x a copy of the database: useless /g`, [
    ['A link in a mail. Whoever has it gets in.', '-r,n,h,d,x, g>t, t>m'],
    ['Then it must not be guessed.', '^t'],
    ['With Random? Two numbers are enough, and one knows all the next.', '+r, +n, r>n'],
    ['And in the database? As a plain text it would be a key under the mat.', '-r,n, +d, t>d, d:b'],
    ['So only what cannot be turned back.', '+h, t>h, h>d, d:v, +x'],
    ['Write newToken and hash.', '^g,h'],
  ]),
  // Locked by default (task)
  sc(`p <file> pom.xml /v || s + starter-security /h
      a Employee API: not one line changed /g
      c GET /employees /v || q ? /h`, [
    ['Your project from P2. It works.', '-s,q, c>a, a>c 200'],
    ['One more line here.', '+s, s>p'],
    ['Start again.', 'p>a, ^a'],
    ['The same request.', 'c>a'],
    ['Does something stand in front of it now? What comes back? Your turn.', '+q, a>q'],
  ]),
  // Five tables
  sc(`a %account;uuid=;email=;password_hash= /g || i %identity;provider=google;subject=1078 /v || m %mail_link;token_hash=;used_at= /v
      s %login_session;account=;revoked_at= /h || r %refresh_token;token_hash=;session=;used_at= /h
      x a thief with this copy: gets in nowhere /g`, [
    ['The account. With a random id.', '-i,m,s,r,x, ^a'],
    ['A login is a row.', '+s, s~a, s>a'],
    ['Its refresh tokens belong to it.', '+r, r~s, r>s'],
    ['End it? Fill in ONE field.', 's.revoked_at=now:b, r:d'],
    ['Links from mails, and who it is at Google.', '+m, +i, m~a, i~a'],
    ['Look for something that opens a door. Only hashes.', '+x, a.password_hash=#:g, m.token_hash=#:g, r.token_hash=#:g'],
  ]),
  // Links that work once (task)
  sc(`c1 click /v || c2 the same click /v
      q is it unused? /h || u mark as used /v
      d %mail_link;purpose=reset;used_at=null;expires=in 1 hour /g
      p1 new password A /v || p2 new password B /b`, [
    ['A link for one purpose, for a short time. And once.', '-c1,c2,p1,p2, ^d'],
    ['Two clicks at the same time.', '+c1, +c2, c1>q, c2>q'],
    ['Both ask: is it still unused?', 'q>d, q>d'],
    ['Both hear: yes.', 'd>q, d>q, q:b'],
    ['Then both mark it. And both have used it.', 'q>u, q>u, u>d, +p1, +p2, d.used_at=now:h'],
    ['How do you make question and decision into one? Write consume.', '-p1,p2, d.used_at=null, ^q,u'],
  ]),
  // Register
  sc(`n new address /v || k address already taken /v
      c create: insert … on conflict do nothing /g || d <db> account /v
      h hash a password: in both cases /h || a 202 /g
      m1 “please confirm” /g || m2 “you already have an account” /h`, [
    ['Two people register.', '-h,a,m1,m2, n>c, k>c'],
    ['Do not ask first. Insert, and see whether it worked.', 'c>d, d>c yes, d>c no'],
    ['For both the same work, so both take the same time.', '+h, c>h, c>h'],
    ['For both the same answer.', '+a, h>a, h>a'],
    ['The truth stands in the mail. Only the owner reads it.', '+m1, +m2, c>m1, c>m2'],
    ['And the mail goes only after the commit.', '^d'],
  ]),
  // Lock the account? (task)
  sc(`r robot /b || a account of Asha /v || n $wrong attempts=0
      l five wrong: locked until support comes /h
      b account of Ravi /v || c … of everybody /v || s support /d`, [
    ['A program tries.', '-l,b,c,s, r>a, n=1'],
    ['Again and again.', 'r>a, r>a, n=3'],
    ['Suggestion: after five it is locked.', '+l, r>a, r>a, n=5:b, a:b'],
    ['The robot is locked out. Good!', 'r>a!'],
    ['Then Asha comes along.', '+s, a>s'],
    ['Now imagine the robot knows all the addresses. What is the problem? Your turn.', '+b, +c, ^r,b,c'],
  ]),
  // Throttle (task)
  sc(`k key: address + network /v || n $wrong in a row=0 || w $wait=0
      b waiting time~60 /g
      s succeeded /g || c Clock /v || m one new address each time: memory? /h`, [
    ['A key: which address, from where.', '-s,m, ^k'],
    ['Four times wrong costs nothing. Everybody mistypes.', 'k>n, n=4:g'],
    ['From the fifth: one minute.', 'k>n, n=5:h, w=1 min, b*160, b:h'],
    ['It grows each time.', 'n=6:h, w=2 min, b*300, n=7:b'],
    ['Right password: everything forgotten.', '+s, s>n, n=0:n, w=0, b*60, b:g'],
    ['And how large can this map get? Write the three methods.', '+m, ^m'],
  ]),
  // Login (task)
  sc(`a throttle /v || b accounts /v || c encoder /h || d sessions.start /v || e ticket /g
      x1 blocked /b || x2 no such address /b || x3 wrong password /b
      s the caller must not see which it was /h
      p <db> pool: 10 connections /v`, [
    ['All the parts are lying here.', '-x1,x2,x3,s,p, ^a,b,c,d,e'],
    ['Things can go wrong in three places.', '+x1, +x2, +x3, a>x1!, b>x2!, c>x3!'],
    ['Two of them have to look the same.', '+s, x2>s, x3>s'],
    ['Same text, same time, and each one counts.', '^x2,x3,a'],
    ['And bcrypt takes a tenth of a second. Hold a connection all that time?', '+p, c>p'],
    ['Write login. The order is what matters.', '^a,b,c,d,e'],
  ]),
  // From outside
  sc(`p program /v || s the real service /g || m <doc> mailbox /v
      o >answers:4:420`, [
    ['Somebody new registers.', '-o, p>s, +o, o+=202'],
    ['Somebody registers with a taken address.', 'p>s, o+=202'],
    ['No difference to be seen here. But here.', 's>m, s>m, ^m'],
    ['Click on the link in the mail.', 'm>p, p>s, o+=204 confirmed'],
    ['Log in.', 'p>s, s>p, o+=200 + a JWT + a cookie'],
    ['And the cookie says it all in one line.', '^o, L0'],
  ], '__Secure-refresh=…; HttpOnly; Secure; SameSite=Strict; Path=/auth'),
  // Inside a JWT
  sc(`a header /v || b payload /h || c signature /g
      h %header;alg=RS256;kid=k1 /v || p %payload;sub=4f1c…;iss=our service;aud=our API;exp=12:10 /h || g covers both /g
      x sub=somebody else /b || r everybody can read this /b`, [
    ['Three parts, a dot between them.', '-h,p,g,x,r, ^a,b,c'],
    ['How it is signed.', '+h, a>h'],
    ['Who, from whom, for whom, until when.', '+p, b>p'],
    ['The signature stretches over both.', '+g, c>g, g>h, g>p'],
    ['Change one letter: it no longer fits.', '+x, p.sub=somebody else:b, x>p!, g:b'],
    ['But read it anybody can. This is not encryption.', '-x, p.sub=4f1c…, g:g, +r, r>p'],
  ]),
  // Verify by hand (task)
  sc(`t0 header|payload|signature
      s secret /h || m HMAC-SHA-256 /g || o a signature of our own /v
      q the same? /h
      x1 alg: none /b || x2 only two parts /b || x3 not Base64 at all /b`, [
    ['A token arrives.', '-m,o,q,x1,x2,x3,s, ^t0'],
    ['Take the first two parts and the secret.', '+s, +m, t0>m, s>m, t00:h, t01:h'],
    ['Calculate it yourself.', '+o, m>o'],
    ['And compare with the third part.', '+q, o>q, t0>q, t02:h'],
    ['But all sorts of things may arrive. And one says: I need no signature.', '+x1, +x2, +x3, x1>t0!, x2>t0!, x3>t0!'],
    ['Never an exception, only yes or no. Write verify.', '^q'],
  ]),
  // Who may sign? (task)
  sc(`a auth service: signs /g
      s1 service 1 /v || s2 service 2 /v || s3 … /v || s20 service 20 /v
      k one shared secret /h
      w the weakest of them is broken into /b
      x token: ADMIN; for anybody /b`, [
    ['One signs. Twenty check.', '-k,w,x, a>s1, a>s2, a>s3, a>s20'],
    ['With HS256 both need the same secret.', '+k, a>k, k>s1, k>s2, k>s3, k>s20'],
    ['Now there are twenty-one copies.', '^s1,s2,s3,s20,a'],
    ['One of the twenty is careless.', '+w, w>s3!, s3:b'],
    ['What can the thief do with what lies there?', '+x, s3>x'],
    ['Why is HS256 the wrong choice here? Your turn.', '^k'],
  ]),
  // Issue
  sc(`c Clock: 12:00 /v || k private key: k1 /h || e JwtEncoder /g || t0 header|payload|signature
      p %claims;sub=;role=;sid=;iat=;exp= /v
      x email as sub? /b || y given to somebody else next year /b`, [
    ['The library does what you did by hand.', '-t0,x,y, ^e'],
    ['We decide what goes in. Who?', 'p.sub=4f1c…:h'],
    ['Why not the email?', '+x, x>p!'],
    ['It can change, and later belong to another person.', '+y, x>y'],
    ['Role, session, and the times from our clock.', '-x,y, p.role=USER, p.sid=77, c>p, p.iat=12:00, p.exp=12:10:h'],
    ['Sign. And note which key it was.', 'p>e, k>e, +t0, e>t0'],
  ]),
  // What goes in (task)
  sc(`t token: readable; 10 minutes; cannot be corrected /g
      a the role /v || b id of the session /v || c balance of the account /v
      d password hash /v || e all 400 projects /v
      q1 may everybody read it? /h || q2 still true in ten minutes? /h || q3 small enough? /h`, [
    ['Other teams have wishes. “Then we need not ask you.”', '-q1,q2,q3, a>t, b>t, c>t'],
    ['And more wishes.', 'd>t, e>t'],
    ['It travels with every request. And is readable.', '^t'],
    ['Three questions to each wish.', '+q1, +q2, +q3'],
    ['Go through them one by one.', '^a,b,c,d,e'],
    ['Which ones do you accept? Your turn.', '^q1,q2,q3'],
  ]),
  // The other side
  sc(`a auth service /v || j <file> jwks.json: public keys /g || e Employee API: decoder /g
      h0 token|answer
      r0 genuine|200
      r1 expired|401
      r2 genuine; for another service|401
      r3 one letter changed|401
      r4 signed by somebody else|401`, [
    ['What does the other side need? One address.', '-h0,r0,r1,r2,r3,r4, a>j, j>e'],
    ['It keeps the keys. From now on it asks nobody.', '^e'],
    ['The first token.', '+h0, +r0, r0>e, r01:g'],
    ['Too late.', '+r1, r1>e!, r11:b'],
    ['Genuine! But meant for somebody else. That counts as well.', '+r2, r2>e!, r21:b'],
    ['Changed. Foreign. All refused, without one call to us.', '+r3, +r4, r3>e!, r4>e!, r31:b, r41:b'],
  ]),
  // Change the key (task)
  sc(`o old key k1 /v || n new key k2 /h
      j <file> jwks.json: k1 /g || s twenty services: know only k1 /v
      t1 token by k1; valid for a while yet /v || t2 token by k2 /h`, [
    ['The key is to be replaced.', '-n,t2, ^o'],
    ['Twenty services have the old one in memory.', 'j>s, ^s'],
    ['And there are still tokens on their way.', 't1>s'],
    ['If one now simply signs with the new one …', '+n, +t2, n>t2, t2>s!, s:b'],
    ['… or throws the old one away at once?', 's:v, t2:d, o:d, t1>s!'],
    ['Nobody must notice anything. In which order? Your turn.', 'o:v, t2:h, ^o,n,j,s'],
  ]),
  // The stolen key
  sc(`r Ravi: token 1 /v || x thief: a copy of token 1 /b
      a auth service /g
      n new access token /v || m new access token /b
      q who is who? /h || k every token works only once /g`, [
    ['Ravi has a token for days.', '-x,n,m,q,k, ^r'],
    ['Somebody copies it.', '+x, r>x'],
    ['The thief can use it. Again and again.', '+m, x>a, a>m'],
    ['Ravi’s goes on working too. He notices nothing.', '+n, r>a, a>n'],
    ['We cannot see it either: a copy is as good as the original.', '+q, ^r,x'],
    ['So change the rule: once. Then for a new one.', '+k, ^k'],
    ['Now the second one to come stands out.', 'x>a, r>a!, q=somebody comes twice!:g'],
  ]),
  // Caught (task)
  sc(`r Ravi: token 1 /v || s auth service /g || x thief: token 1 /b
      t0 token 1: unused|token 2|session: open
      e1 the session is ended /v || e2 thief sends token 1 /v || e3 Ravi must sign in /v || e4 Ravi sends token 1 /v`, [
    ['Two have the same token.', '-e1,e2,e3,e4, ^r,x'],
    ['The thief is faster.', 'x>s, t00=token 1: used:h'],
    ['And receives the next one.', 's>x, t01:b'],
    ['Then Ravi comes. With number 1.', 'r>s'],
    ['Used already! What does the service conclude from that?', '^t00,s'],
    ['Put the events in order. Your turn.', '+e1, +e2, +e3, +e4'],
  ]),
  // Rotate (task)
  sc(`t token /v || f find(hash) /v
      c1 session ended? expired? /h || c2 used before? /h
      n mark; add the next one /g || k ticket /g
      e exception /b || d <db> session: ended /b || b rollback /h`, [
    ['A token arrives. Look it up.', '-e,d,b, t>f'],
    ['Ended or expired? Out.', 'f>c1, +e, c1>e!'],
    ['Good? Mark it, and give out the next.', 'c1>c2, c2>n, n>k'],
    ['Used before? End the session, and refuse.', '+d, c2>d, c2>e!'],
    ['But an exception makes a transaction do something.', '+b, e>b, b>d, d=session: open again!:b'],
    ['How do you prevent that? Write rotate.', '^e,b,d'],
  ]),
  // Two tabs (task)
  sc(`a tab A /v || c one cookie: token 1 /h || b tab B /v
      s auth service /g
      x $session=open || l lunch break: access token expired /d`, [
    ['One browser, two tabs. They share the cookie.', '-l, a>c, b>c'],
    ['After lunch both access tokens have expired.', '+l, a:d, b:d'],
    ['Both want to refresh. At the same moment.', 'a:v, b:v, a>s, b>s'],
    ['A was first.', 's>a, a:g'],
    ['And B?', 's>b!, ^b'],
    ['Signed out. Why? Name two ways out and what they cost. Your turn.', 'x=ended:b, ^s'],
  ]),
  // The theft, live
  sc(`r Ravi /v || s service /g || x thief /b
      o >the story over HTTP:5:480`, [
    ['The thief copies the cookie and is faster.', '-o, r>x, x>s, +o, o+=thief refreshes: 200'],
    ['He is in.', 's>x, o+=thief reads /me: 200'],
    ['Ravi comes with the same token.', 'r>s!, o+=Ravi refreshes: 401'],
    ['Now the thief’s newer one is worth nothing either.', 'x>s!, o+=thief refreshes again: 401'],
    ['But the access token he already has?', 'x>s, o+=thief reads /me: still 200'],
    ['Still valid. For a few minutes: the gap you calculated.', '^o'],
  ]),
  // Password reset (task)
  sc(`l link from the mail /v || r reset: a second front door /h || p new password /g
      s1 session: laptop /v || s2 session: phone /v || s3 session: somebody else /b
      w why did Ravi do this at all? /h`, [
    ['“Forgot password” is a second door.', '-s1,s2,s3,w,p, l>r'],
    ['A new password is set.', '+p, r>p'],
    ['And these are still open.', '+s1, +s2, +s3'],
    ['Why do people change their password in a hurry?', '+w, ^w'],
    ['Does a session ask for the new password?', 's3>p'],
    ['Why must ALL of them be ended? Your turn.', '^s1,s2,s3'],
  ]),
  // The way in
  sc(`r request /v || m which chain fits first? /h
      a 1 open: /auth/** /g || b 2 social: /oauth2/** /h || c 3 api: everything else /v
      f1 filter: read token /v || f2 filter: rules /v || d DispatcherServlet /g`, [
    ['Before your controller there is a row of filters.', '-m,a,b,c, r>f1, f1>f2, f2>d'],
    ['Each does one small job.', '^f1,f2'],
    ['There can be several rows. Three kinds of requests want different things.', '+m, +a, +b, +c, r>m'],
    ['Login: the first one fits. Only that one is used.', 'm>a, b:d, c:d'],
    ['Google: the second.', 'm>b, a:d, b:h'],
    ['Everything else: the third, with a token.', 'm>c, b:d, c:v, c>f1, f1>f2, f2>d'],
  ]),
  // One request (task)
  sc(`r Ravi; role USER: GET /admin/accounts /v
      a the rule: ADMIN only /v || b which chain? /v || c signature and date /v || d read the header /v || e 403 /b || f claims → roles /v`, [
    ['Ravi has a valid token. He is not an administrator.', '-a,b,c,d,e,f, ^r'],
    ['There are six stations on the way.', '+a, +b, +c, +d, +e, +f'],
    ['Before one can ask WHETHER he may …', '^a'],
    ['… one has to know WHO he is.', '^c,d,f'],
    ['Put them in order. Your turn.', '^a,b,c,d,e,f'],
  ]),
  // The rules (task)
  sc(`k chain 3: anyRequest().permitAll() /b
      u1 /admin/accounts /v || u2 /employees /v || u3 /error /v
      w1 only ADMIN /h || w2 a valid token /h || w3 reachable /h
      t token says: role=ADMIN /v || s Spring wants: ROLE_ADMIN /h`, [
    ['The most dangerous line in the project.', '-w1,w2,w3,t,s, ^k'],
    ['Everybody gets in everywhere.', 'k>u1, k>u2, k>u3, u1:b, u2:b'],
    ['This is how it should be.', '+w1, +w2, +w3, w1>u1, w2>u2, w3>u3, u1:v, u2:v'],
    ['And one small thing: the names have to fit.', '+t, +s, t>s'],
    ['The first rule that fits wins. In which order, then?', '^w1,w2,w3'],
    ['Write api and roles.', '^k'],
  ]),
  // permitAll, and yet 401 (task)
  sc(`w web app /v || t expired access token /b || f bearer filter /h || p rule: permitAll() /g || r /auth/refresh /g
      x 401 /b`, [
    ['The access token has expired. So: refresh.', '-t,x, w>r'],
    ['The app hangs its token onto EVERY request.', '+t, w>t'],
    ['The way goes through here.', 't>f'],
    ['And the rule says clearly: everybody may.', '^p'],
    ['And yet.', '+x, f>x!'],
    ['Who said no, and before what? Your turn.', '^f,p'],
  ]),
  // Foreign pages (task)
  sc(`e evil.example /b || b your browser /v || s our service /g
      c cookie: added by itself /h || h Authorization header /v
      a1 API: token in the header /v || a2 cookie: SameSite=Strict /v || a3 we use JSON /v || a4 we have HTTPS /v || a5 the Origin is checked /v`, [
    ['A foreign page lets your browser send something.', '-c,h,a1,a2,a3,a4,a5, e>b, b>s'],
    ['The browser is helpful and adds the cookie.', '+c, b>c, c>s'],
    ['Then it looks as if you had done it.', 's:b'],
    ['Does it also add this by itself?', 's:g, +h, ^h'],
    ['The team has five arguments why we need no extra protection.', '+a1, +a2, +a3, +a4, +a5'],
    ['Which ones hold? Your turn.', '^a1,a2,a3,a4,a5'],
  ]),
  // Not only roles (task)
  sc(`r Ravi: valid token /v || k rule: authenticated() /g || p GET /payslips/{id} /v
      a0 4710|4711: Ravi|4712: Asha|4713
      q ? /h`, [
    ['Ravi reads his payslip. Number 4711.', '-q, r>k, k>p, p>a0, a01:g'],
    ['The rule asks only: is he signed in?', '^k'],
    ['He is.', 'k:g'],
    ['Now he changes one digit in the address.', 'r>k, k>p, a02:h'],
    ['Who notices anything here?', '^k,p'],
    ['What does he see, and how do you repair it? Your turn.', '+q, p>q'],
  ]),
  // A trip and back
  sc(`b browser /v || a our service /g || g Google /h
      p password: only there /b || i %ID token;sub=1078;email=ravi@…;email_verified=true /h
      t our own two tokens /g`, [
    ['“Sign in with Google.” Off you go.', '-p,i,t, b>a, a>g'],
    ['The password is entered THERE. We never see it.', '+p, p>g'],
    ['Back comes a signed statement.', '+i, g>i, i>a'],
    ['A number that never changes. An address. And whether it is confirmed.', 'i.sub=1078:g, i.email_verified=true:g'],
    ['That says WHO it is. Not what they may do.', '^i'],
    ['From here everything is as before: our tokens, our roles.', '+t, a>t, t>b'],
  ]),
  // The flow (task)
  sc(`b browser /v || a our service /g || g Google /h
      e1 code → tokens; server to server /v || e2 redirect with state; nonce; challenge /v || e3 our session begins /v
      e4 the person signs in /v || e5 back with a code /v || e6 browser: /oauth2/authorization/google /v`, [
    ['Three take part.', '-e1,e2,e3,e4,e5,e6, ^b,a,g'],
    ['Some things travel through the browser. There one can read along.', 'a>b, b>g, g>b, b>a'],
    ['Others go directly from server to server.', 'a>g, g>a'],
    ['What is seen up here must be worthless on its own.', '^b'],
    ['Six steps. In which order? Your turn.', '+e1, +e2, +e3, +e4, +e5, +e6'],
  ]),
  // PKCE (task)
  sc(`c client: invents a verifier /v || h SHA-256 /h || p provider /g
      k0 verifier|challenge
      x thief: has seen the code /b || q ? /h`, [
    ['Before leaving, the client thinks up a secret.', '-x,q, ^c, k00:h'],
    ['It sends only the hash ahead.', 'c>h, h>p, k01:h'],
    ['A code comes back. Somebody has seen it.', 'p>c, +x, p>x'],
    ['The thief wants to redeem it.', 'x>p, +q, p>q'],
    ['“Then show me what belongs to this hash.”', 'q=the verifier; please:h, x>p!, x:d'],
    ['Only one of them can. Write challenge and matches.', 'c>p, p:g'],
  ]),
  // The redirect
  sc(`y configuration: client id; secret /v || b Boot: knows Google’s addresses /g
      u %302 to accounts.google.com;response_type=code;scope=openid email;state=?;nonce=?;code_challenge=? /h
      n1 a foreign answer? /b || n2 an old ID token? /b || n3 a stolen code? /b`, [
    ['Two values are enough.', '-u,n1,n2,n3, y>b'],
    ['The browser is sent away. With this in its luggage.', '+u, b>u'],
    ['Three random values. Each guards against something.', 'u.state=43 characters:h, u.nonce=43 characters:h, u.code_challenge=43 characters:h'],
    ['state: is this the answer to MY question?', '+n1, n1>u!, u.state=✓:g'],
    ['nonce: does this ID token belong to this login?', '+n2, n2>u!, u.nonce=✓:g'],
    ['And the challenge you know already.', '+n3, n3>u!, u.code_challenge=✓:g'],
  ]),
  // Same person? (task)
  sc(`x thief /b || a %account;email=victim@gmail.com;password=the thief’s;confirmed=no /h || v victim /v
      g Google: confirmed /g || c code: connect; mark as confirmed /v`, [
    ['The thief registers with somebody else’s address.', '-v,g,c, x>a'],
    ['Cannot confirm it. So the account just sits there.', 'a.confirmed=no:g'],
    ['Weeks later the real owner comes. Through Google.', '+v, +g, v>g'],
    ['The code finds an account with this address …', '+c, g>c, c>a'],
    ['… connects them and sets a tick.', 'a.confirmed=yes:g'],
    ['Look closely at the three lines. What happens now? Your turn.', 'a.password=the thief’s:h, ^a'],
  ]),
  // Link accounts (task)
  sc(`g %from Google;sub=1078;email=ravi@…;confirmed=? /h || f accountFor /g
      q1 is 1078 known? /h || q2 address confirmed? /h || q3 is there an account with it? /h
      r1 that account /g || r2 NotVerifiedException /b || r3 a new one; or the existing one … /v`, [
    ['Somebody comes from Google.', '-q1,q2,q3,r1,r2,r3, g>f'],
    ['Have we seen this number before?', '+q1, f>q1'],
    ['Then it is clear, whatever the address is today.', '+r1, q1>r1'],
    ['New, and the address not confirmed? No.', '+q2, q1>q2, +r2, q2>r2!'],
    ['Confirmed: is there already an account?', '+q3, q2>q3, +r3, q3>r3'],
    ['And if that one was never confirmed? Think of the thief. Write it.', '^r3'],
  ]),
  // Secrets
  sc(`s1 password of the database /h || s2 client secret /h || s3 private key /b
      g <file> Git /v || c1 commit 1: with the key /b || c2 commit 2: deleted /g || c3 the history keeps it /b
      v secret store /g || a service /g`, [
    ['Three secrets.', '-g,c1,c2,c3,v,a, ^s1,s2,s3'],
    ['Whoever has the last one can be anybody.', '^s3'],
    ['In the repository?', '+g, +c1, s3>g, g>c1'],
    ['“Quickly delete it.” But Git forgets nothing.', '+c2, +c3, c1>c2, c2>c3'],
    ['So never in there. They come from here …', '-c1,c2,c3,g, +v, s1>v, s2>v, s3>v'],
    ['… when the service starts.', '+a, v>a'],
  ]),
  // What to log (task)
  sc(`l <file> the log /v || r many people and programs read it /h
      a “refresh token reused”: session 77 /v || b “login failed”: account; address /v || c the Authorization header /v
      d the wrong password somebody typed /v || e “role changed”: by whom /v`, [
    ['After a break-in the log is all you have.', '-r,a,b,c,d,e, ^l'],
    ['But others read it too, and backups lie around.', '+r, r>l'],
    ['Five things one could write into it.', '+a, +b, +c, +d, +e'],
    ['Ask for each one: does it help me afterwards?', '^a,b,c,d,e'],
    ['And: what could a thief do with it?', '^a,b,c,d,e'],
    ['Which ones do you write? Your turn.', '^a,b,c,d,e'],
  ]),
  // The emergency (task)
  sc(`k private key: public since this morning /b || x anybody: any token /b
      s1 service /v || s2 service /v || s3 service /v
      n a new key /h || m they still have the old one in memory /h
      r $refresh tokens=random; not signed`, [
    ['Friday, 17:40. The telephone rings.', '-x,n,m,r, ^k'],
    ['Whoever finds it can make a token for anybody.', '+x, k>x, x>s1, x>s2, x>s3'],
    ['A new key. Is that enough?', '+n, n>s1, n>s2, n>s3'],
    ['The services still know the old one!', '+m, m>s2'],
    ['And who has to sign in again? Look at how these are made.', '+r, ^r'],
    ['What in the first ten minutes, what after that? Your turn.', '^k,n,m'],
  ]),
  // Tests that attack
  sc(`h0 attack|expected
      r0 sixth attempt; right password|429
      r1 unknown address|same status; same time
      r2 token used twice|session ended
      r3 token for another service|401
      d somebody removes a protection by accident /b || t test: red /g`, [
    ['A login that works: everybody notices.', '-r0,r1,r2,r3,d,t, ^h0'],
    ['A protection that no longer works: nobody notices.', '+d, ^d'],
    ['So the tests attack.', '-d, +r0, r01:g'],
    ['Each attack from the beginning has one.', '+r1, r11:g, +r2, r21:g'],
    ['And carries its name.', '+r3, r31:g'],
    ['Now somebody notices it.', '+d, d>r2!, r21:b, +t, r2>t'],
  ]),
  // What is missing (task)
  sc(`s our auth service /g || b a bank behind it? /h
      a a stolen password is still enough /v || c thousands of reset mails /v
      d encrypt tokens twice /v || e sign out one single device /v || f rewrite it without Spring /v`, [
    ['Good enough to learn from. For a bank?', '-a,c,d,e,f, ^s,b'],
    ['Somebody has a password. Just a password.', '+a, a>s'],
    ['Somebody presses “forgot password” a thousand times.', '+c, c>s'],
    ['The colleagues have ideas too.', '+d, +e, +f, d>s, e>s, f>s'],
    ['Which of them stops a real attack?', '^a,c,d,e,f'],
    ['What matters most? Your turn.', '^b'],
  ]),
  // Design review (task)
  sc(`q “a session id in Redis would be simpler.” /b
      u one person: 100 requests in ten minutes /v
      a services: JWT; ask nobody /g || b services: ask Redis each time /h
      r <db> Redis /v || n1 $questions to us=0 || n2 $questions to Redis=0`, [
    ['The question in the interview.', '-u,a,b,r,n1,n2, ^q'],
    ['Count. One person, ten minutes.', '+u, +a, +n1, u>a'],
    ['With JWT: one refresh.', 'n1=1:g'],
    ['With session ids: each time.', '+b, +r, +n2, u>b, b>r, b>r, b>r, n2=100:h'],
    ['And if there is only ONE application?', '^b,r'],
    ['Defend it. And say when the other side is right. Your turn.', '^q'],
  ]),
  // What next
  sc(`a stores nothing a thief could use /g || b tells nobody what they need not know /g || c notices when a token was copied /g
      l the cryptography: from the library /v || y the decisions: yours /g
      n P4: a shop /h || q who gets the last one? /h`, [
    ['Your service. A copy of the database? Useless.', '-b,c,l,y,n,q, ^a'],
    ['Curious questions? The same answer each time.', '+b, a>b'],
    ['A stolen token? It stands out.', '+c, b>c'],
    ['You wrote no cryptography yourself.', '+l'],
    ['But the decisions. And that is where most holes are.', '+y, l>y'],
    ['On to the shop.', '+n, +q, y>n, n>q'],
  ]),
];

export default { 'p3-auth-service': lesson(['Who is calling?', 'Two questions', 'Build or buy', 'Roadmap', 'Think like a thief', 'Session or JWT', 'Two tokens', 'The gap', 'Where to keep them', 'The contract', 'Fast is bad', 'What is stored', 'A policy', 'Same answer, same time', 'Random tokens', 'Locked by default', 'Five tables', 'Links that work once', 'Register', 'Lock the account?', 'Throttle', 'Login', 'From outside', 'Inside a JWT', 'Verify by hand', 'Who may sign?', 'Issue', 'What goes in', 'The other side', 'Change the key', 'The stolen key', 'Caught', 'Rotate', 'Two tabs', 'The theft, live', 'Password reset', 'The way in', 'One request', 'The rules', 'permitAll, and yet 401', 'Foreign pages', 'Not only roles', 'A trip and back', 'The flow', 'PKCE', 'The redirect', 'Same person?', 'Link accounts', 'Secrets', 'What to log', 'The emergency', 'Tests that attack', 'What is missing', 'Design review', 'What next'], s) };
