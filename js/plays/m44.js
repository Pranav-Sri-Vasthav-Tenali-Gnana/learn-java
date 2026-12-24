import { sc, qa, lesson } from './sc.js';
import second from './m44b.js';
const Qn = 'The question', R = 'Rules';

const arch = [
  sc(`b browser /v || s security /h || a your application /g
      l login page /h || p random password in the log /h`, [
    ['The application answers everybody.', '-s,l,p, b>a, a>b'],
    ['You add ONE dependency.', '+s, L0'],
    ['Next start: nobody gets in any more.', 'b>s!, a:d'],
    ['There is a login page. You never wrote it.', 's>>l, l>b'],
    ['And a password, only in the log.', 's>>p'],
    ['Who has pushed in there? And where exactly?', '^s'],
  ], 'spring-boot-starter-security'),
  sc(`t Tomcat /v || d DelegatingFilterProxy /h || b bean: springSecurityFilterChain /g
      c Spring context /d`, [
    ['Tomcat knows filters. It has never heard of beans.', '-d, t~c, t/c'],
    ['So a bridge.', '+d, t>d'],
    ['An ordinary filter that can do nothing itself.', '^d'],
    ['It fetches a bean by its name …', 'd>c, c>b'],
    ['… and hands every request over.', 't>d, d>b, L0'],
    ['On the other side everything is Spring.', 'b:g'],
  ], 'getBean("springSecurityFilterChain", Filter.class)'),
  sc(`r GET /api/orders /h || f FilterChainProxy /v
      a chain 1: /api/** /g || b chain 2: everything else /v
      x filters of 1 /g || y filters of 2 /v`, [
    ['Behind the name: one distributor and several chains.', '-x,y, r>f'],
    ['“Are you responsible?” Chain 1: yes.', 'f>a, a:g'],
    ['Only its filters run.', 'a>>x'],
    ['Chain 2 is not even asked.', 'b:d'],
    ['Another address: 1 says no, 2 takes it.', 'r=GET /home, f>a!, a:d, f>b, b:g, b>>y'],
    ['Never two at once. The first one that fits.', '^f'],
  ]),
  sc(`h HttpSecurity /h
      a authorizeHttpRequests /v || b formLogin /v || c csrf /v
      s SecurityFilterChain /g
      w WebSecurityConfigurerAdapter /d`, [
    ['A chain is a bean. A builder makes it.', '-s,w,a,b,c'],
    ['Each call adds filters.', '+a, a>h'],
    ['Login.', '+b, b>h'],
    ['Protection.', '+c, c>h'],
    ['Build.', 'h>>s, L0'],
    ['Old instructions inherit from this class. It no longer exists.', '+w, w:b'],
  ], '@Bean SecurityFilterChain web(HttpSecurity http) { … return http.build(); }'),
  sc(`r request /h
      a SecurityContextHolderFilter /v || b HeaderWriterFilter /v || c CsrfFilter /v
      d login filters /v || e ExceptionTranslationFilter /h || f AuthorizationFilter /g
      z controller /g`, [
    ['The order is a story.', 'r>a'],
    ['Who is it? Look in the session.', '^a'],
    ['Write protective headers.', 'a>b'],
    ['Is it a forged form?', 'b>c'],
    ['Does somebody want to log in just now?', 'c>d'],
    ['Catch what is thrown further inside.', 'd>e'],
    ['Last: may they?', 'e>f'],
    ['Only now your code.', 'f>z'],
  ]),
  sc(`e ExceptionTranslationFilter /h || f AuthorizationFilter: no! /b
      q anonymous? /v
      a AuthenticationEntryPoint /v || d AccessDeniedHandler /v
      x 401 or login page /h || y 403 /b`, [
    ['The last filter says no. It only throws.', '-q,a,d,x,y, f>e! AccessDenied'],
    ['One further out catches it. One question.', '+q, e>q'],
    ['Do I not know you at all?', 'q>>a'],
    ['Then first log in.', 'a>>x'],
    ['Do I know you?', 'a,x:d, q>>d'],
    ['Then: not for you. Logging in again does not help.', 'd>>y'],
  ]),
  sc(`t %thread 7;context=– /v
      a %Authentication;principal=ana;credentials=[erased];authorities=ROLE_USER /g
      c controller /h || s service /h`, [
    ['After the login there is an object.', '-a,c,s, +a'],
    ['Who, the proof, what they may do.', '^a'],
    ['It hangs on the thread.', 'a>t, t.context=ana'],
    ['Everybody on this thread can ask.', '+c,s, t>c ana, t>s ana, L0'],
    ['At the end: clear it. The thread is used again!', 't.context=–:h'],
  ], 'SecurityContextHolder.getContext().getAuthentication()'),
  sc(`a %request thread;context=ana /g || b %pool thread;context=– /b
      d DelegatingSecurityContextExecutor /h`, [
    ['The controller gives a job away.', '-d, a>b'],
    ['Another thread. Nobody is logged in there.', 'b.context=null:b, L0!'],
    ['Put a cover round the executor.', '+d'],
    ['It takes the context along …', 'a>d ana, d>b, b.context=ana:g, L1'],
    ['… and clears up afterwards.', 'b.context=– :h'],
    ['With @Async likewise.', '^d'],
  ], 'getAuthentication() → null\nnew DelegatingSecurityContextExecutorService(pool)'),
  sc(`b browser /v || p program /h
      x chain: /api/** @Order(1) /g || y chain: the rest @Order(2) /v
      m 401; no session; no CSRF /g || n login page; session; CSRF /v`, [
    ['Two kinds of visitor, opposite wishes.', '-x,y,m,n, ^b,p'],
    ['One chain for both? Contradiction.', 'b,p:b'],
    ['So two.', '+x,y, b:v, p:h'],
    ['The program.', 'p>x, x>>m'],
    ['The browser.', 'b>y, y>>n'],
    ['The narrower one FIRST. Otherwise the wide one takes everything.', '^x, L0'],
  ], 'http.securityMatcher("/api/**")'),
  sc(`r X-Api-Key: k42 /h || f ApiKeyFilter /v || t %keys;k42=till 3 /g
      c %context;who=– /v || n next filter /g`, [
    ['A filter of your own: thirty lines.', 'r>f'],
    ['Look up the key.', 'f>t, t.k42=till 3:h'],
    ['Known: enter who it is.', 't>f till 3, f>c, c.who=till 3'],
    ['Go on.', 'f>n, L0'],
    ['No key? Do nothing, simply go on.', 'r=(no key):d, c.who=–, f>n'],
    ['Whether that is enough the last filter decides.', '^n'],
  ], 'chain.doFilter(request, response);'),
  sc(`t Tomcat: all URLs /b || s security chain /g || f ApiKeyFilter @Component /h
      n $runs=0`, [
    ['Your filter is in the chain.', 's>f, n=1'],
    ['And it is a @Component. Boot registers it with Tomcat as well!', 't>f!, n=2:b'],
    ['Now it runs everywhere, even where it should not.', 't:b'],
    ['Do not make it a bean: new, in the configuration.', 'f=new ApiKeyFilter(…):g, t:d, n=1:g, L0'],
    ['Or switch off the registration.', 'L1'],
  ], 'http.addFilterBefore(new ApiKeyFilter(keys), AuthorizationFilter.class)\nregistration.setEnabled(false)'),
  sc(`a permitAll() /g || b web.ignoring() /b
      x all filters; then: come in /g || y no filter at all /b
      h headers ✓ /g || n headers ✗ /b`, [
    ['Public pages. Two ways.', '-x,y,h,n'],
    ['ignoring: past everything.', 'b>>y'],
    ['No protective headers, nobody known.', 'y>>n!'],
    ['permitAll: through the chain, and at the end the door is open.', 'a>>x'],
    ['With everything that belongs to it.', 'x>>h'],
    ['ignoring saves microseconds. Not worth it.', 'b:d, L0'],
  ], '.requestMatchers("/css/**", "/js/**").permitAll()'),
  sc(`q 403. Why? /b
      a CSRF token? /h || b role? /h || c another chain? /h || d CORS? /h || e /error locked? /h
      l >log:2:560`, [
    ['A 403 without a word.', '-a,b,c,d,e,l'],
    ['Five possible reasons. Guess?', '+a,b,c,d,e'],
    ['Switch the log on.', '+l, L0'],
    ['Which chain, which filters.', 'l+=Securing POST /books'],
    ['And there it says it.', 'l+=Invalid CSRF token found, a:b, b,c,d,e:d'],
    ['One line, instead of an hour.', '^a'],
  ], 'logging.level.org.springframework.security=TRACE'),
  qa('What do you see, where do you look?', [['302 for an API', 'own chain', 'With Basic or bearer.'], ['null in another thread', 'delegating executor', 'Takes it along.'], ['filter runs twice', 'not a @Component', 'new.'], ['silent 403', 'TRACE', 'First CSRF.'], ['wrong chain', '@Order', 'Narrow first.']], 'Bridge → distributor → one chain → may they? → you.'),
];

const authn = [
  sc(`u Ana: password /v || f filter /h || m manager /h || p provider /h || d database /v
      h Hello Ana /g`, [
    ['She presses the button.', '-m,p,d,h, u>f'],
    ['Somebody makes a question of it.', 'f>>m'],
    ['Somebody passes it on.', 'm>>p'],
    ['Somebody loads and compares.', 'p>>d, d>p'],
    ['Back, and remember it for next time.', 'p>m, m>f'],
    ['Hello Ana.', 'f>>h'],
  ]),
  sc(`q %question;who=ana;proof=pw;may=–;checked=false /h
      a %answer;who=ana;proof=[erased];may=ROLE_USER;checked=true /g
      m authenticate() /v`, [
    ['The same type twice.', '-a'],
    ['As a question: somebody claims to be ana.', '^q'],
    ['Check.', 'q>m'],
    ['As an answer: it is ana.', 'm>>a'],
    ['The proof is erased, the rights are there.', '^a'],
    ['Nobody sets “checked” to true by hand. Two factory methods.', 'L0'],
  ], 'unauthenticated("ana", "pw")   →   authenticated(user, null, authorities)'),
  sc(`q question: API key /h || m ProviderManager /v
      a password provider /h || b LDAP provider /h || c key provider /h
      r answer /g`, [
    ['The manager can do nothing itself. It asks round.', '-r, q>m'],
    ['Can you deal with that? No.', 'm>a!, a:d'],
    ['You? No.', 'm>b!, b:d'],
    ['You? Yes.', 'm>c, c:g'],
    ['Then check.', 'c>>r, L0'],
    ['Nobody at all: exception.', '^m'],
  ], 'boolean supports(Class<?> authentication)'),
  sc(`p DaoAuthenticationProvider /h
      s UserDetailsService /v || e PasswordEncoder /v
      d your table /g || u %UserDetails;name=ana;hash=$2a$10$…;locked=no /g
      r matches ✓ /g`, [
    ['For passwords there are two helpers.', '-u,r,d'],
    ['One loads. That one you write: one method.', 'p>s, s>>d, L0'],
    ['Back come name, hash, rights.', 'd>>u'],
    ['The other compares.', 'u>e, p>e pw'],
    ['Fits.', 'e>>r'],
    ['Locked, expired: that gets asked as well.', 'u.locked=yes:b, r:b'],
  ], 'UserDetails loadUserByUsername(String name)'),
  sc(`t stolen table /b
      a hunter2 /b || b encrypted /b || c SHA-256 /b || d bcrypt /g
      x readable at once /b || y key was on the same server /b || z billions per second /h || w a few per second /g`, [
    ['One day the table gets stolen. Reckon with it.', '-x,y,z,w'],
    ['Clear text.', 'a>>x!'],
    ['Encrypted: the key lay next to it.', 'b>>y!'],
    ['A fast hash: the attacker tries out everything.', 'c>>z!'],
    ['A slow one, with a different salt for each.', 'd>>w'],
    ['Slow is the purpose here.', '^d,w'],
  ]),
  sc(`h $2a /v || c 10 /h || s salt: 22 characters /v || r hash: 31 characters /g
      t $time per check=100 ms || m $memory=4 KB`, [
    ['60 characters. Everything is inside.', ''],
    ['Which variant.', '^h'],
    ['Cost 10: 2¹⁰ rounds.', '^c, t=100 ms:g'],
    ['Each step doubles.', 'c=12:h, t=400 ms:h'],
    ['Salt: the same password, another hash.', '^s'],
    ['Argon2 needs a lot of memory too: that hurts graphics cards.', 'm=64 MB:g'],
    ['Measure on YOUR server.', 'L0'],
  ], 'new BCryptPasswordEncoder(12)'),
  sc(`a {bcrypt}$2a$10… /v || b {argon2}$argon2id… /g
      d DelegatingPasswordEncoder /h
      x bcrypt /v || y argon2 /g`, [
    ['In ten years another method is better.', '-b'],
    ['In front of each hash stands its method.', '^a'],
    ['So everybody knows how to check it.', 'a>d, d>x'],
    ['New ones are made with the new one.', '+b, b>d, d>y'],
    ['Ana logs in: password known for a moment. Make it new!', 'a={argon2}$argon2id…:g, a>d, d>y, L0'],
    ['Nobody had to change a password.', '^a,b'],
  ], 'UserDetailsPasswordService.updatePassword(user, newHash)'),
  sc(`z zoe (does not exist) /b || a ana (wrong password) /b
      s login /h
      m Bad credentials /g || t $time=100 ms`, [
    ['Two mistakes. What do you tell them?', '-m'],
    ['“User unknown”? Then the attacker knows who is a customer.', 'z>s, s:b'],
    ['Both times the same sentence.', 's:h, z>s, a>s, s>>m'],
    ['And the time? Unknown: no hash calculated. Quicker!', 't=2 ms:b'],
    ['Spring calculates one anyway, for the bin.', 't=100 ms:g'],
    ['The same with “forgot password” and with registering.', '^m'],
  ]),
  sc(`f login right /g
      a new session id /v || b into the context /v || c save in the session /h || d event /h || e go on to the page /g`, [
    ['Password correct. Now four more things.', '-a,b,c,d,e'],
    ['A new session number, against planted ones.', 'f>>a'],
    ['Enter who it is.', 'a>>b'],
    ['Save it, otherwise it is forgotten at the next click.', 'b>>c'],
    ['Tell everybody who wants to know.', 'c>>d, L0'],
    ['And to where she actually wanted to go.', 'd>>e'],
  ], '@EventListener void on(AuthenticationSuccessEvent e)'),
  sc(`c cash register: device + PIN /v || p DeviceProvider /h || t %devices;till 3=4711 /g
      a %answer;who=till 3;may=ROLE_TILL /g || x BadCredentialsException /b`, [
    ['The proof is not a password.', '-a,x, c>p'],
    ['A provider of your own: look up …', 'p>t'],
    ['… and compare.', 't>p, t.till 3=4711:h'],
    ['Right: a checked answer.', 'p>>a'],
    ['Wrong: an exception of the right kind.', 'p>>x!, L0'],
    ['Sessions, events, context: the rest does it all as before.', '^p'],
  ], 'class DeviceProvider implements AuthenticationProvider'),
  sc(`m your bean AuthenticationManager /h || c configuration.getAuthenticationManager() /v
      l endless circle /b || s StackOverflowError /b
      n new ProviderManager(provider) /g`, [
    ['For a JSON login you need the manager.', '-l,s,n, L0'],
    ['The usual line asks the configuration …', 'm>c'],
    ['… which finds YOUR bean and asks it.', 'c>m!'],
    ['And so on.', 'm>>l!, l>>s'],
    ['It only bangs at the first login.', 's:b'],
    ['Build it directly. Then nobody asks in a circle.', '-l,s, +n, m,c:d, L1'],
  ], '@Bean AuthenticationManager m(AuthenticationConfiguration c) { return c.getAuthenticationManager(); }\nreturn new ProviderManager(new DaoAuthenticationProvider(users));'),
  sc(`a attacker: 1000 a second /b || l limit per account and IP /g || h bcrypt: 100 ms /h || c $CPU=5 %`, [
    ['The slow hash protects the TABLE.', '-l, ^h'],
    ['At the door it is a weapon against yourself.', 'a>h, c=100 %:b'],
    ['Each attempt costs you, not them.', 'h:b'],
    ['Count BEFORE calculating.', '+l, a>l!, h:h, c=6 %:g'],
    ['Wait longer each time. Never lock for good: otherwise anybody locks out Ana.', '^l, L0'],
  ], '429 Too Many Requests   Retry-After: 30'),
  sc(`m MD5 5f4dcc… /b || b bcrypt( MD5 ) /h || n bcrypt(password) /g
      u Ana logs in /v || i inactive users /d`, [
    ['200,000 old hashes. Without a salt.', '-b,n,u, ^m'],
    ['Nobody knows the passwords. Wait until all have logged in?', 'i:b'],
    ['Those who never come stay unprotected.', '^i'],
    ['Wrap up all of them tonight: bcrypt over the MD5.', 'm>>b, m:d, i:g, L0'],
    ['Ana logs in: now the password is known for a moment.', '+u, u>b'],
    ['Make a proper one of it.', 'b>>n'],
  ], '{bcrypt-md5}$2a$10$…'),
  qa('What do you write yourself?', [['own user table', 'UserDetailsService', 'One method.'], ['other proof', 'AuthenticationProvider', 'Check it yourself.'], ['better hash', '{prefix}', 'New at login.'], ['many attempts', 'limit before the hash', 'Saves CPU.'], ['JSON login', 'save the context', 'Otherwise forgotten.']], 'Load, compare, save.'),
];

const authz = [
  sc(`a Ana: logged in /g || o order 17: Ana /g || p order 18: Bob /h`, [
    ['The login has said WHO she is.', '^a'],
    ['She opens 17. Hers.', 'a>o'],
    ['Now she types 18 into the address.', 'a>p'],
    ['Logged in, right role, order there. So: here you are!', 'p>a!, p:b'],
    ['No password was cracked.', 'L0!'],
    ['The question is: MAY she?', '^a,p'],
  ], 'GET /orders/18   200 OK'),
  sc(`r DELETE /books/1 /h
      a /books/**: permitAll /v
      b DELETE /books/**: STAFF /v
      c anyRequest: authenticated /v`, [
    ['Rules: from top to bottom.', '^a,b,c'],
    ['The first one that fits counts.', 'r>a, a:g'],
    ['permitAll. Anybody may delete!', 'a:b, b,c:d'],
    ['The rule below is never reached.', '^b, L0!'],
    ['Exact things to the top.', 'a=DELETE /books/**: STAFF:g, b=/books/**: permitAll:v, c:v, r>a!'],
    ['Now it stops.', 'r:b'],
  ], '// the order decides'),
  sc(`n new endpoint /admin/export /h
      a anyRequest().permitAll() /b || b anyRequest().authenticated() /h || c anyRequest().denyAll() /g
      w the world /b || x every customer /h || y nobody: you notice at once /g`, [
    ['Somebody writes a new endpoint. And forgets the rule.', '-w,x,y'],
    ['Then the last line decides.', 'n>a, a>>w!'],
    ['Open to the world, until somebody notices.', 'w:b'],
    ['The usual one: any logged-in person. Admin export too!', 'n>b, b>>x'],
    ['Strictest: nobody. You notice in the first test.', 'n>c, c>>y'],
  ]),
  sc(`h hasRole("STAFF") /h || r ROLE_STAFF /g
      a hasAuthority("STAFF") /v || s STAFF /v
      u %user;authorities=ROLE_STAFF /g`, [
    ['There is only one thing: a text.', '^u'],
    ['hasRole puts ROLE_ in front.', 'h>r'],
    ['Fits.', 'r>u, h:g'],
    ['hasAuthority compares exactly.', 'a>s, s>u!, a:b'],
    ['The most frequent puzzling 403.', '^r,s'],
    ['roles(…) adds it, authorities(…) does not.', 'L0'],
  ], 'roles("STAFF")  →  ROLE_STAFF        authorities("STAFF")  →  STAFF'),
  sc(`a ADMIN /b || s STAFF /h || u USER /g
      x hasAnyRole(USER STAFF ADMIN) /d || p page for USER /g`, [
    ['An admin may do everything a user may.', '^a,s,u'],
    ['So list all three everywhere? One gets forgotten.', 'x:b'],
    ['Say it once: ADMIN contains STAFF …', 'x:d, a>s, L0'],
    ['… and STAFF contains USER.', 's>u, L1'],
    ['Now hasRole("USER") is enough. The admin gets in.', 'u>p, p:g'],
    ['Method rules need it handed over too.', '^x'],
  ], 'role("ADMIN").implies("STAFF")\nrole("STAFF").implies("USER")'),
  sc(`h hasRole /v || a authenticated /v || m own: only at office hours /h
      i AuthorizationManager /g
      y yes /g || n no /b`, [
    ['Behind all of them stands one interface.', '-y,n,m, h>i, a>i'],
    ['Who, and what? Yes or no.', 'i>>y, i>>n, L0'],
    ['Then you can write one yourself.', '+m, m>i'],
    ['As a lambda, with everything your code can do.', '^m'],
    ['And combine: allOf, anyOf.', '^i'],
  ], 'AuthorizationDecision authorize(Supplier<Authentication> who, T what)'),
  sc(`w web /v || j nightly job /v || q message /v
      u URL rule /h || p proxy @PreAuthorize /g || s delete() /g`, [
    ['A URL rule guards only one door.', '-p, w>u, u>s'],
    ['The job and the message come in from behind.', 'j>s!, q>s!, s:b'],
    ['Put the guard in front of the method itself.', '+p, L0, s:g'],
    ['Now everybody has to go past it.', 'w>p, j>p, q>p, p>s'],
    ['Switch it on! Otherwise the annotations do nothing at all.', '^p, L1!'],
  ], '@PreAuthorize("hasAuthority(\'book:delete\')")\n@EnableMethodSecurity'),
  sc(`x @PreAuthorize("#owner == authentication.name or hasRole(\'ADMIN\')") /b
      a method 1 /v || b method 2 /v || c method 3 /v
      o @OwnerOrAdmin /g`, [
    ['A long expression as text. Three times copied.', '-o, x>a, x>b, x>c'],
    ['In one of them a typing error. Nobody notices.', 'c:b'],
    ['Give the rule a name.', '+o, x>o'],
    ['Write it down once, use it everywhere.', 'x:d, o>a, o>b, o>c, c:v'],
    ['It reads like a sentence.', '^o, L0'],
  ], '@OwnerOrAdmin Order read(String owner, long id)'),
  sc(`c ana reads 2 /v || m method: load row 2 /h || p @PostAuthorize /g
      x mail sent /b || r exception /b`, [
    ['Who the owner is you only know after loading.', '-x,r, c>m'],
    ['So check AFTERWARDS.', 'm>p, L0'],
    ['Not hers. Exception, she sees nothing.', 'p>>r'],
    ['But the method has run!', '^m'],
    ['Whatever it did has happened.', 'm>>x!'],
    ['So only for reading. For changing: check first.', 'x:b'],
  ], '@PostAuthorize("returnObject.owner == authentication.name")'),
  sc(`u user /v || p proxy: guard /g || o %object;shortcut=;secret=@PreAuthorize denyAll /h`, [
    ['secret(): nobody may.', 'u>p secret(), p>u!'],
    ['The guard does its job.', '^p'],
    ['shortcut() is allowed …', 'u>p shortcut(), p>o, o.shortcut=running'],
    ['… and calls this.secret().', 'o.secret=running:b'],
    ['Inside the object there is no guard.', 'p:d, L0!'],
    ['Put it into another bean.', '^o'],
  ], '> top secret'),
  sc(`a Ana /v || q findById(18) /b || z findByIdAndOwner(18 ana) /g
      t 17|ana /g
      s 18|bob /h
      r nothing: 404 /g`, [
    ['Roles do not help: she may see orders. Only not this one.', '-z,r'],
    ['Without an owner in the question:', 'a>q, q>s!, s:b'],
    ['Put it into the query.', 'q:d, s:h, +z, a>z'],
    ['18 AND ana? There is no such row.', 'z>s!, z>>r'],
    ['404: she does not even learn that it exists.', '^r, L0'],
    ['And nobody can forget the check afterwards.', '^z'],
  ], 'orders.findByIdAndOwner(id, user).orElseThrow(NotFound::new)'),
  sc(`r RBAC: role /g || a ABAC: attributes /h || c ACL: list per object /v
      x staff may approve || y … under 1000 € in their own department || z this document: Ana and Bob`, [
    ['How finely?', '-x,y,z'],
    ['Roles: easy to explain.', 'r>>x'],
    ['Amount, department, time: attributes.', 'a>>y'],
    ['Sharing single things: a list for each.', 'c>>z'],
    ['Start with roles plus owner. More only if necessary.', '^r'],
  ]),
  sc(`b page: Delete button /h || u Bob /v || t developer tools /b || s server /g`, [
    ['Bob may not delete. So hide the button.', 'b:d'],
    ['Safe?', '^b'],
    ['He opens the developer tools …', 'u>t'],
    ['… and sends it himself.', 't>s! DELETE /books/1, L0'],
    ['Only the server can forbid.', 's>t 403, s:g'],
    ['Hiding is politeness. Forbidding is protection.', '^b,s'],
  ], "fetch('/api/books/1', { method: 'DELETE' })"),
  qa('Where does the check go?', [['this area?', 'URL rule', 'Coarse.'], ['this action?', '@PreAuthorize', 'On the method.'], ['this row?', 'where owner = ?', 'In the query.'], ['the rest', 'denyAll', 'Or authenticated.']], 'Area, action, row. Three layers.'),
];

const csrf = [
  sc(`a Ana: logged in /v || b browser + bank cookie /h || k bank /g
      c cat pictures: hidden form /b
      m $account=1000`, [
    ['Ana is logged in at her bank.', '-c, a>b, b~k'],
    ['In another tab: cat pictures.', '+c, a>c'],
    ['A hidden form sends itself off. To the bank.', 'c>b transfer 500'],
    ['The browser helpfully adds the cookie.', 'b>k! + cookie'],
    ['For the bank it looks like Ana.', 'm=500:b, k:b'],
    ['The browser is helpful. To the wrong people as well.', '^b'],
  ]),
  sc(`b browser: JSESSIONID=8f3a /h || s %sessions;8f3a=ana;77b1=bob /g || c controller /v`, [
    ['After the login the server keeps a note.', '-c, s.8f3a=ana:h'],
    ['The browser gets only a number.', 's>b 8f3a'],
    ['Each time it brings it along.', 'b>s 8f3a'],
    ['Ah, ana.', 's>>c ana'],
    ['Whoever has the number IS Ana. So protect it.', 'b:b, L0'],
  ], 'Set-Cookie: JSESSIONID=8f3a; HttpOnly; Secure; SameSite=Lax'),
  sc(`e attacker /b || a Ana /v || s %session S1;who=– /h || n %session S2;who=– /g`, [
    ['The attacker fetches a number: S1.', '-n, s>e S1'],
    ['And plants it on Ana.', 'e>a! S1'],
    ['Ana logs in. With S1.', 'a>s, s.who=ana'],
    ['The attacker knows S1. He is inside!', 'e>s!, s:b, L0!'],
    ['So: at login ALWAYS a new number.', 's.who=–, s:d, +n, n.who=ana, n>a S2, L1'],
    ['S1 is worthless. Spring does it by itself.', 'e>s!'],
  ], 'same id before and after login\nchangeSessionId()'),
  sc(`p bank’s own form: token x7 /g || c cat page: no token /b || f CsrfFilter /h || k bank /g`, [
    ['What does the bank’s page know that the cat page does not?', '-f'],
    ['A random token, one for each session.', 'k>p x7'],
    ['The form brings it back.', '+f, p>f x7, f>k'],
    ['The cat page may SEND, but it cannot read.', '^c'],
    ['So it does not know the token.', 'c>f!, f>c! 403, L0'],
    ['The cookie alone is no longer enough.', '^f'],
  ], '<input type="hidden" name="_csrf" value="x7…">'),
  sc(`t secret /v || r random /h || x page 1: K9f… /g || y page 2: Tz3… /g
      s server: takes random out again /v`, [
    ['The token looks different on every page. Mistake?', '^x,y'],
    ['With compressed pages one can guess a constant text bit by bit.', 't:b'],
    ['So mix in chance each time.', 'r>x, t>x'],
    ['And again.', 'r>y, t>y'],
    ['The server takes it out: the same secret both times.', 'x>s, y>s, s:g'],
  ]),
  sc(`s server /g || c cookie XSRF-TOKEN: readable /h || j React page /v || h header X-XSRF-TOKEN /g
      e foreign page /b`, [
    ['React has no forms with hidden fields.', '-c,h,e, ^j'],
    ['So the token comes as a second cookie. Readable.', 's>>c'],
    ['The page reads it …', 'c>j'],
    ['… and copies it into a header.', 'j>>h, h>s'],
    ['A foreign page may not read your cookies. So no header.', '+e, e>c!'],
    ['One line in Spring.', 'L0'],
  ], 'http.csrf(c -> c.spa())'),
  sc(`a session cookie /b || b Basic login /b || c Authorization: Bearer … /g
      x browser adds it by itself /b || y only your code adds it /g
      m protection needed /b || n may be off /g`, [
    ['csrf(c -> c.disable()) stands in every tutorial. When is it right?', '-x,y,m,n'],
    ['Cookies: the browser adds them by itself.', 'a>>x'],
    ['Basic login: too!', 'b>x, x>>m'],
    ['A bearer header: only your own code can do that.', 'c>>y'],
    ['A foreign page cannot. Then: off.', 'y>>n'],
    ['The question is not “API or not”.', '^x,y, L0'],
  ], 'http.csrf(c -> c.disable())   // only without automatic proof'),
  sc(`a shop.example: script /v || b browser /h || c api.example /g`, [
    ['By default a script may not read answers from elsewhere.', 'a>b, b>c, c>b, b>a!'],
    ['The browser holds it back.', '^b'],
    ['CORS: the server allows an exception.', 'c>b allow: shop, L0'],
    ['Now it gets through.', 'b>a, a:g'],
    ['So CORS makes things LOOSER, not safer.', '^c'],
    ['Sent the request has been in any case. That is what CSRF protection is for.', '^b'],
  ], 'Access-Control-Allow-Origin: https://shop.example'),
  sc(`b browser: OPTIONS /h || s security: no login! /b || m MVC with @CrossOrigin /g
      c CorsFilter /g`, [
    ['The question beforehand carries no cookies and no token.', '-c, b>s'],
    ['Security: “I do not know you.” 401.', 's>b!, b:b, L0!'],
    ['It never gets to @CrossOrigin.', 'm:d'],
    ['The browser reports a CORS error. Everybody looks in the wrong place.', '^b'],
    ['Put CORS into security: it answers before the login.', '+c, s:v, b>c, c>b ok, b:g, L1'],
  ], 'OPTIONS → 401\nhttp.cors(withDefaults())   + CorsConfigurationSource'),
  sc(`c client: token /v || a <server> server 1 /g || b <server> server 2 /g
      s sessions /h`, [
    ['With sessions the server remembers you.', 'c>a, a~s'],
    ['Server 2 does not know you.', 'c>b!, b:b'],
    ['STATELESS: nobody remembers anything.', 's:d, a/s, b:g, L0'],
    ['Each request brings everything along.', 'c>a token, c>b token'],
    ['Any server will do.', '^a,b'],
    ['In exchange you cannot simply log anybody out.', 'c:h'],
  ], 'http.sessionManagement(s -> s.sessionCreationPolicy(STATELESS))'),
  sc(`l own login endpoint /v || t %thread;who=– /h || s %session;who=– /g || n next request /v`, [
    ['Password checked. Set the context.', 'l>t, t.who=ana'],
    ['“Logged in!”', 'l:g'],
    ['Request over: the thread is cleared.', 't.who=–, l:d'],
    ['Next request: who are you?', 'n>s, s>n! anonymous, n:b, L0!'],
    ['Nobody has put it into the session.', '^s'],
    ['Save it explicitly.', 'l:g, l>s, s.who=ana, n:v, n>s, s>n ana, L1'],
  ], 'SecurityContextHolder.setContext(context);\nrepository.saveContext(context, request, response);'),
  sc(`r answer /v
      a nosniff /g || b X-Frame-Options: DENY /g || c HSTS /g || d Content-Security-Policy /h
      x does not guess file types || y not invisible in a frame || z only HTTPS || w which scripts may run`, [
    ['Spring writes these into every answer.', '-x,y,z,w,d, r>a, r>b, r>c'],
    ['Do not guess the type.', 'a>>x'],
    ['Nobody lays your page invisibly under their button.', 'b>>y'],
    ['From now on only encrypted.', 'c>>z'],
    ['One is missing: only you know which scripts belong to you.', '+d, d>>w, L0'],
  ], "Content-Security-Policy: default-src 'self'"),
  sc(`p POST /login without a token /h || c CsrfFilter: 403 /b || t Tomcat: /error /v || a chain again: anonymous! /h
      r 302 to /login /b`, [
    ['No token. You expect 403.', '-r, p>c'],
    ['The filter reports 403 …', 'c>t! sendError(403)'],
    ['… and Tomcat fetches the error page.', 't>a'],
    ['That goes through the chain too. And it needs a login!', '^a'],
    ['So: off to the login page. 302.', 'a>>r!'],
    ['Allow the error page.', '-r, a=chain again: ok:g, a>p 403, L0'],
  ], '.dispatcherTypeMatchers(DispatcherType.ERROR).permitAll()'),
  qa('Session, CSRF, CORS: what do you need?', [['Thymeleaf pages', 'session + CSRF', 'No CORS.'], ['React, same address', 'session + spa()', 'No CORS.'], ['React, elsewhere', 'CORS in security', 'Exact origins.'], ['program with a token', 'STATELESS; CSRF off', 'Nothing automatic.']], 'Does the browser add it by itself? Then CSRF.'),
];

const jwt = [
  sc(`a Ana /v
      s1 orders /g || s2 stock /g || s3 invoices /g || s4 mail /g
      c session store /b || k signed identity card /h`, [
    ['Ten services. How does each know who is asking?', '-c,k, a>s1, a>s2'],
    ['Look it up in a common store, each time?', '+c, s1>c, s2>c, s3>c, s4>c'],
    ['If it falls over, everything stands still.', 'c:b, s1,s2,s3,s4:b'],
    ['Or Ana carries a card along that cannot be forged.', '-c, +k, k>a, s1,s2,s3,s4:g'],
    ['Each checks it for itself. Without asking.', 'a>s1, a>s2, a>s3, a>s4'],
  ]),
  sc(`h eyJhbGci… /v || p eyJzdWIi… /h || s Kx7f9… /g
      a %header;alg=RS256;kid=k1 /v || b %payload;sub=ana;exp=10:15;aud=orders /h || c signature over both /g`, [
    ['Three parts with a full stop between.', '-a,b,c'],
    ['How it was signed.', 'h>>a'],
    ['What is claimed.', 'p>>b'],
    ['The seal.', 's>>c'],
    ['Anybody can READ it. It is only wrapped. No secrets in there!', '^b'],
    ['But changing: then the seal no longer fits.', 'b.sub=admin:b, b>c!, c:b, L0'],
  ], 'base64url(header) . base64url(payload) . signature'),
  sc(`i issuer /v || a service A /h || b service B /h
      k one secret /b || p private /b || q public /g`, [
    ['HS256: one secret for everybody.', '-p,q, k~i, k~a, k~b'],
    ['Whoever can check can also ISSUE.', 'a:b, ^k'],
    ['One is broken into: all are lost.', 'k:b'],
    ['RS256: a pair of keys.', '-k, a:h, +p,q, i~p'],
    ['Only the issuer has the private one.', '^p'],
    ['Everybody may have the public one. With it you can only check.', 'q~a, q~b, L0'],
  ], 'HS256: one application     ·     RS256: several'),
  sc(`y issuer-uri /h || m /.well-known/openid-configuration /v || k JWKS: public keys /g || d JwtDecoder /g
      t token kid=k2 /v`, [
    ['One line.', '-m,k,d,t, L0'],
    ['There stands a description of the issuer.', 'y>>m'],
    ['In it: where the keys are.', 'm>>k'],
    ['The decoder is finished.', 'k>>d'],
    ['A token with a new key number? It fetches the list again.', '+t, t>d, d>k, k>d'],
    ['So the keys can change without you noticing.', '^k'],
  ], 'spring.security.oauth2.resourceserver.jwt.issuer-uri=https://auth.example'),
  sc(`t token for the billing service /h
      a signature ✓ /v || b exp ✓ /v || c iss ✓ /v || d aud: billing ≠ orders /b
      o orders /g`, [
    ['A genuine token. Not expired.', '-a,b,c,d, t>o'],
    ['Seal: right.', '+a, a:g'],
    ['Time: right.', '+b, b:g'],
    ['Issuer: right.', '+c, c:g'],
    ['For whom? For the billing service, not for us!', '+d, d>o!'],
    ['Not checked by default. One more line.', '^d, L0'],
  ], 'spring.security.oauth2.resourceserver.jwt.audiences=orders'),
  sc(`t %token;alg=RS256;sub=ana;seal=Kx7f… /h || v old library: does what the token says /b || d decoder: RS256; full stop /g`, [
    ['The token says itself how to check it. Hm.', '-v,d, ^t'],
    ['The attacker writes: alg none.', 't.alg=none:b, t.sub=admin:b, t.seal=(empty):b'],
    ['Early libraries: “none, all right”.', '+v, t>v, v:b, L0!'],
    ['Admin, without any seal.', '^v'],
    ['The receiver decides, never the token.', '-v, +d, t>d!, d:g, L1'],
  ], '{"alg":"none"}\nNimbusJwtDecoder.withJwkSetUri(uri).jwsAlgorithm(RS256)'),
  sc(`t %token;scope=orders:read;roles=STAFF /h || c converter /v
      a SCOPE_orders:read /g || b ROLE_STAFF /g`, [
    ['What may Ana do? It stands in the token.', '-a,b, t>c'],
    ['scope is read, with SCOPE_ in front.', 'c>>a'],
    ['roles? Ignored! Your hasRole fails.', 't.roles=STAFF:b'],
    ['A converter of your own.', 'c:g, L0'],
    ['Now the roles are there too.', 'c>>b, t.roles=STAFF:g'],
  ], 'JwtGrantedAuthoritiesConverter: setAuthoritiesClaimName("roles"), setAuthorityPrefix("ROLE_")'),
  sc(`a no token /b || b expired /b || c valid; scope missing /h
      x 401  Bearer /b || y 401  invalid_token /b || z 403  insufficient_scope /h`, [
    ['The answer explains itself, in the header.', '-x,y,z'],
    ['Nothing there: please bring one.', 'a>>x'],
    ['Out of date: fetch a new one.', 'b>>y'],
    ['Genuine, but not enough.', 'c>>z'],
    ['A new token of the same kind does not help with 403.', '^z, L0'],
  ], 'WWW-Authenticate: Bearer error="insufficient_scope", scope="orders:write"'),
  sc(`t token: valid until 10:15 /h || l 10:00 account locked /b || s services: never ask anyone /g
      a live only 5 min /g || b blocklist of jti /h || c introspection /v`, [
    ['10:00: Ana’s account is locked.', '-a,b,c, ^l'],
    ['Her token is still valid. Nobody asks!', 't>s, s:b'],
    ['An identity card you cannot call back.', '^t'],
    ['Let it live only briefly. Usually enough.', '+a'],
    ['A list of blocked numbers: everybody has to look again.', '+b'],
    ['Or ask the issuer each time.', '+c'],
    ['Independent or revocable. Both is not possible.', '^a,b,c'],
  ]),
  sc(`c client /v || a access: 10 min /g || r refresh R1: days /h || n refresh R2 /h
      i issuer /g || t thief: R1 /b`, [
    ['A short one for all services …', '-n,t, i>c, ^a'],
    ['… and a long one, only for the issuer.', '^r'],
    ['Expired: exchange. You get a NEW long one as well.', 'a:d, r>i, i>>n, r:d, a:g'],
    ['Each works only once.', '^r'],
    ['Somebody has stolen R1 and tries it.', '+t, t>i!'],
    ['Used already! The whole family is blocked.', 'n:b, a:b, L0'],
  ], 'reuse detected → revoke all'),
  sc(`l localStorage /b || c HttpOnly cookie /h || b BFF: not in the browser /g
      x any script can read it /b || y needs CSRF protection /h || z only a session cookie /g`, [
    ['Where does the token go in the browser?', '-x,y,z'],
    ['Convenient. One hijacked npm package reads it.', 'l>>x!'],
    ['No script can get at it. But the browser sends it by itself.', 'c>>y'],
    ['Best: the server keeps it.', 'b>>z'],
    ['The browser knows only a number.', '^b,z'],
  ]),
  sc(`a Ana /v || o orders /g || s stock /g
      t Ana’s token /h || m own token: orders /v || x token exchange /g`, [
    ['Orders has to ask stock.', '-m,x, a>o, o>s'],
    ['Pass on Ana’s? Stock then knows for whom.', 't>s'],
    ['But it must then be able to do EVERYTHING everywhere.', 't:b'],
    ['An own one: “I am the order service”. But for whom?', '+m, t:d, m>s'],
    ['Exchange: a new one, for Ana, only for stock.', '+x, x>s, s:g, L0'],
  ], 'grant_type=urn:ietf:params:oauth:grant-type:token-exchange'),
  sc(`y /auth/login; own filter; own secret /b
      a algorithm? /b || b key exchange? /b || c refresh? /b || d blocking? /b
      s NimbusJwtEncoder + resource server /h || g ready-made issuer /g`, [
    ['Thousands of tutorials build it themselves.', '-a,b,c,d,s,g, ^y'],
    ['What is missing?', 'y>>a, y>>b'],
    ['Quite a lot.', 'y>>c, y>>d'],
    ['One application: at least use the ready-made parts.', '+s, y:d'],
    ['Several: a proper issuer.', '+g'],
    ['Or simply a session. For one web page often the best.', '^s, L0'],
  ], 'http.oauth2ResourceServer(o -> o.jwt(withDefaults()))'),
  qa('What is wrong?', [['401 for every token', 'issuer or clock', 'Look in the header.'], ['403 with the right role', 'converter', 'roles are ignored.'], ['foreign token accepted', 'aud', 'Check the audience.'], ['cannot log out', 'short life', 'Plus refresh.']], 'alg, signature, exp, iss, aud, scope.'),
];

const oauth = [
  sc(`a Ana /v || p printing service /h || c cloud: photos /g
      m mails /v || d delete everything /b
      k only photos; only reading; one hour /g`, [
    ['The printing service wants your photos.', '-k,m,d, p>c'],
    ['In 2007 it asked for your cloud password.', 'a>p! password'],
    ['With it, it could do EVERYTHING.', '+m,d, p>m!, p>d!, p:b'],
    ['Take it back? Only with a new password for everybody.', '^a'],
    ['Better a valet key.', '-m,d, +k, p:h, k>p'],
    ['Only photos, only reading, only for now. That is OAuth.', 'p>c, c>p, ^k'],
  ]),
  sc(`o Ana: resource owner /v || c shop: client /h
      a authorization server /g || r API: resource server /g`, [
    ['Four roles.', '-c,a,r'],
    ['It is about HER things.', '^o'],
    ['The application that wants something. Not the browser!', '+c, c>o'],
    ['Knows the users and issues the tickets.', '+a, o>a, a>c'],
    ['Has the data and checks the tickets.', '+r, c>r'],
    ['Only a sees the password.', '^a'],
  ]),
  sc(`b browser /v || s shop server /h || a authorization server /g
      k code: x9 /h || t access token /g`, [
    ['The shop sends the browser away.', '-k,t, s>b, b>a /authorize'],
    ['There Ana logs in. The shop sees nothing of it.', '^a'],
    ['Back with a code. In the address bar, visible!', 'a>>k, k>b'],
    ['The browser hands it to the shop.', 'b>s x9'],
    ['Behind the scenes: code plus secret.', 's>a x9 + secret'],
    ['Now the token. The browser has never seen it.', 'a>>t, t>s, L0'],
  ], 'front channel: only the code     back channel: the token'),
  sc(`c client /v || v verifier (secret) /h || h hash = challenge /v || a authorization server /g
      e other app: code stolen /b`, [
    ['On a phone another app can catch the code.', '-e,v,h, c~a'],
    ['So the client thinks up a secret …', '+v'],
    ['… and sends only its hash at the start.', 'v>>h, h>a, L0'],
    ['The other app catches the code.', '+e, e>a! code'],
    ['“And the secret for it?” It does not know it.', 'a>e!, e:b'],
    ['The real one can show it.', 'c>a code + verifier, a:g, L1'],
  ], 'code_challenge = base64url(sha256(verifier))\ncode_verifier=…'),
  sc(`s state /v || n nonce /h || p verifier /g
      x foreign code foisted on you /b || y old ID token used again /b || z code intercepted /b`, [
    ['Three random values. They look the same.', '-x,y,z'],
    ['state: does this answer belong to MY request?', 's>>x!'],
    ['Otherwise Ana works in the attacker’s account without noticing.', '^x'],
    ['nonce: is this ID token made for my login?', 'n>>y!'],
    ['verifier: did I begin it?', 'p>>z!'],
    ['Spring does all three.', '^s,n,p'],
  ]),
  sc(`o OAuth 2: access token /h || i OIDC: ID token /g
      a API /v || s shop /v
      p %ID token;sub=248289;email=ana@x;aud=shop /g`, [
    ['The access token says: may read photos.', '-i,p, o>a'],
    ['WHO is sitting there? It does not say.', 'o>s!'],
    ['OpenID Connect adds one: the ID token.', '+i, i>>p, L0'],
    ['It is meant for the shop. Proof of a login.', 'p>s, s:g'],
    ['Never send it to an API.', 'p>a!'],
    ['Remember people by sub, not by e-mail: that changes.', 'p.sub=248289:h'],
  ], 'scope=openid profile email'),
  sc(`y client-id secret scope issuer-uri /h || s Spring /g
      a /oauth2/authorization/google /v || g Google /v || c /login/oauth2/code/google /v || u OidcUser /g`, [
    ['Four properties.', '-a,g,c,u, y>s'],
    ['Spring makes a link …', 's>>a'],
    ['… sends you there …', 'a>>g'],
    ['… receives the code …', 'g>>c'],
    ['… exchanges it, checks it and creates a session.', 'c>>u, L0'],
    ['The whole flow. You write nothing.', '^s'],
  ], 'http.oauth2Login(withDefaults())'),
  sc(`j nightly job /v || a authorization server /g || t token: 5 min /h || s stock API /g`, [
    ['At three in the morning. Nobody there to click “Allow”.', '-t, ^j'],
    ['The service itself is the subject.', 'j>a id + secret, L0'],
    ['Token.', 'a>>t, t>j'],
    ['Use it.', 'j>s, s>j'],
    ['Keep it until it expires, do not fetch one per call.', '^t'],
    ['In the token there is no user. Reckon with it.', 't:h'],
  ], 'grant_type=client_credentials'),
  sc(`a device: TV shows WDJB-MJHT /g || b refresh token /g || c token exchange /g
      d password grant /b || e implicit /b`, [
    ['A television has no keyboard.', '^a'],
    ['It shows a code, you confirm on the phone.', 'a:g'],
    ['Old for new.', '^b'],
    ['From service to service.', '^c'],
    ['Give the password to the application? That was the problem!', 'd:b, d:d'],
    ['Token in the address bar? Dead as well.', 'e:b, e:d, L0'],
  ], 'OAuth 2.1: password and implicit removed'),
  sc(`s shop wants: openid profile orders:read /h || a consent page /g || u Ana /v
      t %token;scope=openid profile /g`, [
    ['The shop says what it would like.', 's>a'],
    ['Ana sees it and may refuse something.', 'a>u, u>a yes no'],
    ['In the token stands what was granted.', 'a>t, t.scope=openid profile:h'],
    ['Scope: what the APPLICATION may do.', '^t'],
    ['What ANA may do is another question. Both must be checked.', '^u'],
    ['With your own applications you leave the page out.', 'a:d, L0'],
  ], 'require-authorization-consent=false'),
  sc(`w https://*.shop.example/* /b || o old.shop.example (forgotten) /b || e attacker /b
      x https://shop.example/login/oauth2/code/shop /g`, [
    ['Where may the code be sent? “Anywhere with us.”', '-o,e,x, ^w'],
    ['Somewhere there is a forgotten subdomain.', '+o, w>o'],
    ['It passes the code on. To him.', '+e, o>e! code'],
    ['He is Ana.', 'e:b, L0!'],
    ['So: exactly one address, letter by letter.', 'w:d, o:d, +x, x:g'],
    ['One for each environment. No stars.', '^x'],
  ], 'redirect_uri=https://old.shop.example/out?to=https://evil.example'),
  sc(`b browser /v || t tokens in JavaScript /b || a APIs /g
      f BFF server /g || k only a session cookie /h`, [
    ['The page fetches the tokens itself. Possible.', '-f,k, b~t, t>a'],
    ['But then they lie where every script runs.', 't:b'],
    ['Alternative: a small server in front.', '-t, +f, b>f'],
    ['It does the flow and keeps the tokens.', 'f~a'],
    ['The browser gets a cookie.', '+k, k>b'],
    ['It attaches the token when passing on.', 'b>f, f>a token, L0'],
  ], 'backend for frontend = oauth2Login + gateway with TokenRelay'),
  sc(`a Ana /v || s %shop;session=ana /h || p %provider;session=ana /g`, [
    ['Ana clicks “Log out”.', 'a>s, s.session=–'],
    ['And then “Log in” again.', 'a>s, s>p'],
    ['Inside. Without a password!', 'p>s, s.session=ana:b'],
    ['The provider still has its own session.', 'p.session=ana:h'],
    ['Log out there as well.', 'a>s, s.session=–, s>p logout, p.session=–, L0'],
    ['Now she is asked.', 'a>p password?'],
  ], 'OidcClientInitiatedLogoutSuccessHandler'),
  qa('What is what?', [['OAuth 2', 'permission', 'Without a password.'], ['OIDC', 'login', 'ID token.'], ['PKCE', 'protects the code', 'Always.'], ['scope', 'the application may', 'Not the user.'], ['no user there', 'client_credentials', 'At night.']], 'Authorization Code + PKCE. Everything else is a special case.'),
];

export default {
  'security-architecture': lesson([Qn, 'Bridge', 'FilterChainProxy', 'Configuration', 'The filters', '401 or 403', 'The context', 'Other threads', 'Several chains', 'Own filter', 'Filter as bean', 'permitAll or none', 'Debugging', R], arch),
  'authentication': lesson([Qn, 'The token', 'The manager', 'Loading users', 'Why hashing', 'bcrypt, Argon2', 'Prefix', 'Error messages', 'After success', 'Own provider', 'The bean trap', 'Brute force', 'Migration', R], authn),
  'authorization': lesson([Qn, 'URL rules', 'Close by default', 'Role, authority', 'Hierarchy', 'Manager', 'Method security', 'Own annotation', 'After the call', 'Self-invocation', 'The object', 'Models', 'Hidden button', R], authz),
  'sessions-csrf-cors': lesson([Qn, 'Session', 'Fixation', 'CSRF token', 'Masked token', 'SPA', 'CSRF off?', 'CORS', 'Preflight 401', 'Stateless', 'Forgotten save', 'Headers', 'A puzzling 302', R], csrf),
  'jwt-resource-server': lesson([Qn, 'Three parts', 'HS256 or RS256', 'Configuration', 'Validation', 'alg none', 'Authorities', '401 and 403', 'Revocation', 'Refresh tokens', 'Where in the browser?', 'Between services', 'Own issuer', R], jwt),
  'oauth2-oidc': lesson([Qn, 'Four roles', 'Code flow', 'PKCE', 'state, nonce', 'OIDC', 'oauth2Login', 'Client credentials', 'Other grants', 'Scope, consent', 'Redirect URI', 'SPA or BFF', 'Logout', R], oauth),
  ...second,
};
