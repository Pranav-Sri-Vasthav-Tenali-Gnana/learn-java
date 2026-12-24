import { sc, qa, lesson } from './sc.js';
const Qn = 'The question', R = 'Rules';

const docker = [
  sc(`l laptop: java -jar ✓ /g || p production /b
      j JDK 25? /b || z time zone? /b || o locale? /b || f fonts? /b
      i image: everything inside /g`, [
    ['On the laptop it runs.', '-j,z,o,f,i, ^l'],
    ['There: another JDK.', '+j, l>p!'],
    ['Another clock, another language.', '+z,o'],
    ['And the PDF without fonts.', '+f'],
    ['Pack the machine in as well.', '+i, j,z,o,f:d, l>i, i>p, p:g'],
    ['The same bytes everywhere.', '^i'],
  ]),
  sc(`d4 4 app.jar: 60 MB~420 /h
      d3 3 user~300 /v
      d2 2 JRE: 180 MB~420 /v
      d1 1 base: 70 MB~420 /v
      c cache /g`, [
    ['Each instruction puts a layer on top.', '-d2,d3,d4,c, ^d1'],
    ['Layer by layer.', '+d2, +d3, +d4'],
    ['Its name is the fingerprint of its content.', 'L0, ^d4'],
    ['Built again, nothing changed: all from the cache.', '+c, d1,d2,d3,d4:g'],
    ['Change something at the top: only this one is new.', 'd4:b, d1,d2,d3:g'],
    ['Change something at the bottom: everything above it too.', 'd1:b, d2:b, d3:b'],
  ], 'sha256:3f9c1ab…'),
  sc(`j app.jar: 60 MB~420 /h
      l libraries: 59 MB~400 /v || c your classes: 1 MB~90 /g
      n $per deployment=60 MB`, [
    ['One file. In it 59 MB of foreign things.', '-l,c, ^j'],
    ['And 1 MB of your own.', '+l,c'],
    ['You change ONE line.', 'c:h'],
    ['Fingerprint of the whole file: different.', 'j:b, n=60 MB:b'],
    ['60 MB up, 60 MB down onto each machine.', 'n=60 MB × 20 nodes:b'],
    ['Take it apart: then only one.', 'j:d, l:g, c:h, n=1 MB:g'],
  ]),
  sc(`j app.jar /h || t java -Djarmode=tools … extract --layers /v
      a dependencies: 58 MB /v || b spring-boot-loader /v || c snapshot-dependencies /v || d application: 1 MB /g`, [
    ['Every Boot jar can take itself apart.', '-a,b,c,d, j>t, L0'],
    ['Rarely changes.', 't>>a'],
    ['Hardly ever.', 't>>b, t>>c'],
    ['Always.', 't>>d'],
    ['Copy in exactly this order: rare ones first.', 'a,b,c:g, d:h, L1'],
    ['Then the cache ends only at the last one.', '^d'],
  ], 'java -Djarmode=tools -jar app.jar extract --layers --destination extracted\nCOPY extracted/dependencies/ ./\nCOPY extracted/application/ ./'),
  sc(`b build: JDK + Maven + sources: 900 MB /h || a extracted/ /g || r JRE only: 180 MB /g || o image: 240 MB /g || x left behind /d`, [
    ['For building you need a lot.', '-a,r,o,x, ^b, L0'],
    ['The result is small.', 'b>>a'],
    ['Begin anew, with only the JRE.', '+r, L1'],
    ['Fetch only the result across.', 'a>r, r>>o, L2'],
    ['Compiler, sources, Maven: stay behind.', '+x, b:d, x:d'],
    ['Smaller, and nothing for an attacker to use.', '^o'],
  ], 'FROM eclipse-temurin:25-jdk AS build\nFROM eclipse-temurin:25-jre\nCOPY --from=build /app/extracted/dependencies/ ./'),
  sc(`u temurin on Ubuntu /g || a Alpine: small; musl /h || d distroless: no shell /g || l latest /b
      x library needs glibc /b || s how do I look inside? kubectl debug /v`, [
    ['What does it stand on?', '-x,s,l, ^u,a,d'],
    ['Uncomplicated.', 'u:g'],
    ['Smaller, but another C library.', '^a'],
    ['Then sometimes something does not load.', '+x, x>a!, a:b'],
    ['Nothing in it but Java. Safer.', '^d, +s'],
    ['And never “latest”: tomorrow something else.', '+l, l:b, L0'],
  ], 'FROM eclipse-temurin:25-jre-noble@sha256:…'),
  sc(`k Kubernetes: SIGTERM /h || s PID 1: sh /b || j java /v || x after 30 s: SIGKILL /b
      e PID 1: java /g || g requests finished ✓ /g`, [
    ['As a line of text: a shell starts Java.', '-x,e,g, s~j, L0!'],
    ['“Please stop.” Goes to number 1.', 'k>s'],
    ['The shell passes nothing on.', 's>j!, j:h'],
    ['After 30 seconds: killed. Customers in the middle.', '+x, x>j!, j:b'],
    ['With square brackets Java itself is number 1.', '-s,j,x, +e, L1'],
    ['It hears it and finishes in peace.', 'k>e, e>>g'],
  ], 'ENTRYPOINT java -jar app.jar\nENTRYPOINT ["java", "-jar", "app.jar"]'),
  sc(`r USER missing: root /b || h hole in a library /b || m machine /b
      u USER 10001 /g || o read-only /g || t /tmp as a volume /v || s password in a layer /b`, [
    ['Say nothing and it runs as root.', '-u,o,t,s, ^r'],
    ['Somebody gets in through a library.', 'h>r!'],
    ['Is root. One more hole: the whole machine.', 'r>m!'],
    ['An ordinary number.', '+u, r:d, m:g, L0'],
    ['Nothing writable except /tmp.', '+o,t'],
    ['And a deleted password stays in the layer below!', '+s, s:b, L1'],
  ], 'USER 10001\nRUN --mount=type=secret,id=token …'),
  sc(`j jar /v || b build-image /h || r JRE /g || c memory calculator /g || l layers ✓ /g || u not root ✓ /g || i image /g`, [
    ['Without a Dockerfile at all.', '-r,c,l,u,i, j>b, L0'],
    ['It looks: ah, Spring Boot.', '^b'],
    ['JRE, layers, user: all by itself.', 'b>>r, b>>l, b>>u'],
    ['Even the memory gets calculated.', 'b>>c'],
    ['Finished.', 'l>>i'],
    ['Needs Docker, and takes a while the first time.', '^b'],
  ], './mvnw spring-boot:build-image'),
  sc(`m Maven /v || j Jib /g || r registry /g || d Docker daemon /d || f Dockerfile /d || p PDF fonts; apt-get /b`, [
    ['No Dockerfile, no Docker.', '-p, d,f:d, m>j'],
    ['It knows the project: libraries, classes.', '^j, L0'],
    ['And pushes the layers straight up.', 'j>r'],
    ['Second time: a few seconds.', 'j>r, r:g'],
    ['Need something from the system? Not possible here: another base.', '+p, p>j!'],
  ], './mvnw jib:build'),
  sc(`s0 load 10 000 classes~420 /b || s1 start Spring~200 /h
      t training run in the build /v || c app.aot: +80 MB /g
      f0 from the cache~140 /g || f1 start Spring~160 /g`, [
    ['What does it do for so long at the start?', '-t,c,f0,f1, ^s0'],
    ['Load and check classes. Each time the same.', '^s0'],
    ['Do it once while building …', '+t, L0'],
    ['… and keep the result.', 't>>c'],
    ['Next start: about half.', '+f0,f1, c>f0, s0,s1:d'],
    ['Exactly the same JVM and the same jar, otherwise it is ignored.', '^c, L1'],
  ], 'java -XX:AOTCacheOutput=app.aot -Dspring.context.exit=onRefresh -jar app.jar\njava -XX:AOTCache=app.aot -jar app.jar'),
  sc(`t shop:1.4 /h || a sha256:ab12 /v || b sha256:cd34 /b || n node 1 /v || m node 2 /v || d shop@sha256:ab12 /g`, [
    ['A tag is a label.', '-b,d, t>a, n>t'],
    ['Somebody sticks it on something else.', '+b, t>b!'],
    ['Node 2 fetches it today: another content!', 'm>t, m:b'],
    ['The same version, two programs.', '^n,m'],
    ['The fingerprint always means exactly one.', '+d, d>a, n>d, m>d, m:g, b:d, L0'],
    ['Tag: one per build, never overwritten.', '^d'],
  ], 'image: registry/shop@sha256:ab12…'),
  sc(`a COPY . . → mvn package /b || d download everything: 4 min /b || i 780 MB with the JDK /b || t $duration=9 min
      p pom first /g || l layers /g || r JRE /g`, [
    ['14 services, each with these four lines.', '-d,i,p,l,r, ^a, L0!'],
    ['Any changed file: all libraries again.', '+d, a>d!'],
    ['And the whole JDK along with it.', '+i, t=9 min:b'],
    ['First only the POM, then the libraries, then the code.', '+p, d:d, t=3 min:h, L1'],
    ['Jar in layers.', '+l, t=100 s:h'],
    ['And only the JRE.', '+r, i=240 MB:g, t=70 s:g'],
  ], 'COPY . .\nCOPY pom.xml .   RUN mvn dependency:go-offline   COPY src src'),
  qa('What to remember.', [['order', 'rare ones first', 'The cache ends at the change.'], ['jar', 'take it apart', '1 MB instead of 60.'], ['start', 'square brackets', 'Hears SIGTERM.'], ['user', '10001', 'Not root.'], ['name', 'digest', 'Tags move.']], 'Order, jarmode, JRE, exec form, user, digest.'),
];

const jvm = [
  sc(`l laptop: 16 cores; 64 GB /g || a heap 16 GB; G1 /g
      p pod: 1 CPU; 512 MB /b || b heap 128 MB; Serial /b
      j the same jar /v`, [
    ['The JVM looks round when it starts.', '-a,b,p, j>l'],
    ['A lot there: makes itself comfortable.', 'l>>a'],
    ['The same jar in a small container.', '+p, j>p'],
    ['It sees: little. Decides differently.', 'p>>b!'],
    ['A quarter of the memory, another collector, one thread.', '^b'],
    ['You did not say anything. So it decided.', '^j'],
  ]),
  sc(`k Linux /v
      n namespaces: what I see /h || c cgroups: what I may /g || f free: 64 GB /b || m memory.max: 512 MB /g || j JVM /g`, [
    ['A container is no small machine. It is a process with limits.', '-f,m,j, k>n, k>c'],
    ['Ask free: 64 GB! The whole machine.', '+f, n>f!'],
    ['The limit stands elsewhere.', '+m, c>m, L0'],
    ['The JVM reads there. It knows.', '+j, m>j'],
    ['Some native libraries do not.', '^f'],
  ], 'cat /sys/fs/cgroup/memory.max      cat /sys/fs/cgroup/cpu.max'),
  sc(`h heap 256~160 /h || e empty: 768 MB~480 /d
      o OutOfMemoryError /b || h2 heap 716~450 /g || r rest~190 /v`, [
    ['Limit 1 GB. You say nothing.', '-o,h2,r, ^h'],
    ['Heap: a quarter.', 'h:h, L0'],
    ['Three quarters are empty, and paid for.', '^e'],
    ['And yet: heap full!', '+o, h>o!, h:b'],
    ['Say how much.', '-h,e,o, +h2,r, L1'],
  ], '-XX:MaxRAMPercentage=25 (default)\n-XX:MaxRAMPercentage=70'),
  sc(`a -Xmx768m /h || l $limit=1 GB || b MaxRAMPercentage=75 /g || h $heap=768 MB`, [
    ['Fixed number: clear.', '-b, a>h'],
    ['Somebody raises the limit to 2 GB.', 'l=2 GB:h'],
    ['Heap: still 768. Nobody thought of it.', 'h=768 MB:b'],
    ['Lowers it to 512?', 'l=512 MB:b, h=768 MB:b'],
    ['Percentage: moves along.', 'a:d, +b, b>h, h=384 MB:g'],
    ['Small containers need a smaller percentage: the rest does not shrink.', 'L0'],
  ], '512 MB → 60 %      1–2 GB → 70–75 %      from 4 GB → 80 %'),
  sc(`l limit 1 GB~700 /d
      h heap 700~400 /g || m metaspace 120~80 /v || c code 60~45 /v || t threads 60~45 /h || d direct 64~50 /h || g GC~35 /v`, [
    ['The limit counts the WHOLE process.', '-m,c,t,d,g, ^l,h'],
    ['Classes.', '+m'],
    ['Compiled code. Stacks of the threads.', '+c, +t'],
    ['Buffers of the network.', '+d'],
    ['The collector itself.', '+g'],
    ['How much? Have it told to you.', 'L0'],
  ], '-XX:NativeMemoryTracking=summary   jcmd 1 VM.native_memory summary'),
  sc(`h heap full /h || e OutOfMemoryError /h || d message; heap dump /g
      p process over the limit /b || k kernel: SIGKILL /b || x exit 137; not a word /b`, [
    ['Two ways to die. The first: heap full.', '-p,k,x,e,d, h>>e'],
    ['Java says it. With a trace, with a dump.', 'e>>d, L0'],
    ['The second: the process is over the limit.', '+p'],
    ['The kernel does not discuss.', 'p>>k!'],
    ['137. The log simply stops.', 'k>>x!, L1'],
    ['More heap? Makes the second one WORSE.', '^h,p'],
  ], 'java.lang.OutOfMemoryError: Java heap space\nReason: OOMKilled   Exit Code: 137'),
  sc(`t1 thread: renews connections /b || t2 thread: answers health /g || o OutOfMemoryError /b
      z zombie: “UP” /b || e ExitOnOutOfMemoryError /g || n new pod /g`, [
    ['It hits whoever asks for memory next.', '-z,e,n, o>t1!'],
    ['This one is dead now. The process goes on.', 't1:d'],
    ['Health? “I am fine.”', '+z, t2>z'],
    ['Nothing works, and nobody restarts it.', 'z:b'],
    ['Better: end at once.', '-z, +e, o>e, L0'],
    ['Kubernetes brings a fresh one.', 'e>>n'],
  ], '-XX:+ExitOnOutOfMemoryError -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps'),
  sc(`p0 0–25 ms: 4 threads calculate~160 /g || b0 25–100: standing~480 /b
      p1 100–125~160 /g || b1 125–200: standing~480 /b
      q $budget per 100 ms=100 ms || l $answer=+75 ms`, [
    ['Limit 1 CPU: 100 ms of calculating per 100 ms.', '-p0,b0,p1,b1'],
    ['Four threads at once: used up after 25 ms.', '+p0, q=0 ms:b'],
    ['Then EVERYBODY stands. 75 ms.', '+b0, l=+75 ms:b'],
    ['New slice, new budget.', '+p1, q=100 ms, q=0 ms:b, +b1'],
    ['On average 30 percent CPU, and yet slow.', '^b0,b1, L0'],
  ], 'nr_throttled   throttled_usec      # /sys/fs/cgroup/cpu.stat'),
  sc(`l $cpu limit=500m || n $availableProcessors=1
      g GC threads /v || f common pool /v || v virtual thread carriers /v || c compiler threads /v`, [
    ['The limit becomes a number, rounded up.', 'l>n'],
    ['And from it follows a lot.', 'n>g, n>f, n>v, n>c'],
    ['1: one GC thread, no parallel streams.', 'g=GC: 1:b, f=common pool: 1:b'],
    ['1500m: 2.', 'l=1500m, n=2:g, g=GC: 2:g, f=common pool: 1:h'],
    ['Without a limit: all the cores of the machine.', 'l=–, n=64:b'],
    ['Say it yourself if it does not fit.', 'n=2:g, L0'],
  ], '-XX:ActiveProcessorCount=2'),
  sc(`q fewer than 2 CPUs or under 1792 MB? /h || s Serial: one thread; all stop /b || g G1 /g
      h heap 1.5 GB /v || p $pause=900 ms`, [
    ['It chooses the collector itself, silently.', '-p,h, ^q'],
    ['Small container: Serial.', 'q>s, L0'],
    ['Good for 200 MB.', 's:h'],
    ['With 1.5 GB of heap: everybody stands for nearly a second.', '+h,p, h>s, s:b, p=900 ms:b'],
    ['Say which one you want.', 'q>g, s:d, p=60 ms:g, L1'],
  ], 'Using Serial\n-XX:+UseG1GC'),
  sc(`m memory: cannot be taken back /b || r request = limit /g
      c CPU: can be shared /g || n no limit: uses what is free /g || l limit: predictable /h || q request always /g`, [
    ['Memory: whoever has it, has it.', '-r,c,n,l,q, ^m'],
    ['Promise no more than is there.', '+r, m>r, L0'],
    ['CPU: whoever needs it more gets it, whoever needs less gives it up.', '+c'],
    ['Request always: that is your share when it gets tight.', '+q, c>q'],
    ['Limit? Without: quick at the start. With: equal every day.', '+n,l, c>n, c>l'],
    ['At the start a JVM likes to have three times as much.', '^n'],
  ], 'resources: { requests: { memory: 1Gi, cpu: 500m }, limits: { memory: 1Gi } }'),
  sc(`k SIGTERM /h || h shutdown hooks: all at once /v || s Spring: finish requests; close pool /g || e exit 143 /g
      y 30 s: SIGKILL /b || t thread that never ends /b`, [
    ['“Please stop.”', '-h,s,e,y,t, ^k'],
    ['The JVM starts its hooks. In no particular order.', 'k>>h'],
    ['One of them belongs to Spring.', 'h>>s'],
    ['Everything done: 143. That is all right.', 's>>e, L0'],
    ['Somebody never finishes?', '+t, t>s!, e:d'],
    ['After 30 seconds from outside.', '+y, y>s!, s:b, L1'],
  ], '143 = 128 + 15\nspring.lifecycle.timeout-per-shutdown-phase=20s   <   terminationGracePeriodSeconds: 30'),
  sc(`l limit 1 GB~560 /d
      h heap 85 % = 870~480 /h || m metaspace; threads 150~80 /v || d export: buffers 90~70 /b
      o 02:00 OOMKilled /b`, [
    ['Runs for weeks.', '-d,o, ^h,m'],
    ['870 + 150: already just over the edge, but the heap was never full.', '^l'],
    ['New: an export at night.', '+d'],
    ['Heap grows, buffers too.', 'h:b, m:b'],
    ['137. Every night at two.', '+o, d>o!'],
    ['70 percent. And limit the buffers.', 'h=heap 70 % = 716:g, h*395, m:v, d:g, o:d, L0'],
  ], '-XX:MaxRAMPercentage=70 -XX:MaxDirectMemorySize=64m'),
  qa('A beginning.', [['memory', 'request = limit', '1 GB.'], ['heap', '60 · 70–75 · 80 %', 'By size.'], ['collector', 'say which', 'Not by chance.'], ['full', 'end; dump', 'No zombies.'], ['137 or 1?', 'kernel or Java', 'Look at the code.']], '137 killed, 143 asked, 1 exception.'),
];

const core = [
  sc(`r $wanted=3 || a <server> machine 1 /g || b <server> machine 2 /g || c <server> machine 3 /g
      p1 shop /g || p2 shop /g || p3 shop /g || p4 shop /g`, [
    ['Three copies, three machines.', '-p4, p1~a, p2~b, p3~c'],
    ['At three in the morning one dies.', 'c:b, p3:b'],
    ['Somebody has to notice, find a place, start, register.', 'r=3:h'],
    ['Kubernetes does it. You sleep.', '+p4, p4~a, p3:d'],
    ['You only said: three.', '^r'],
  ]),
  sc(`w %wanted;shop=3 /h || c controller /g || i %is;shop=0 /v || p pods /g`, [
    ['You only write down what you WANT.', '-p, ^w, L0'],
    ['Somebody compares. Again and again.', 'c>w, c>i'],
    ['3 wanted, 0 there. So start.', 'c>>p, i.shop=3:g'],
    ['One dies: 2.', 'i.shop=2:b, c>i'],
    ['One more.', 'c>p, i.shop=3:g'],
    ['Nobody gives orders. There is only a difference that has to go.', '^w,i'],
  ], 'kubectl apply -f shop.yaml'),
  sc(`k kubectl /v || a API server /h || e etcd /g || s scheduler /v || m controllers /v
      n1 kubelet node 1 /g || n2 kubelet node 2 /g || c containers /g`, [
    ['Everything goes through one door.', '-c, k>a'],
    ['Only it talks to the memory.', 'a>e'],
    ['Controllers: there should be a pod.', 'm>a'],
    ['The scheduler: to node 2.', 's>a, a>n2'],
    ['The kubelet there starts it.', 'n2>>c'],
    ['The brain fails? What is running goes on running.', 'a,e,s,m:b, c:g'],
  ]),
  sc(`box p pod 10.1.2.3 /v : a b
      a shop:8080 /g || b sidecar:9000 /h
      q new pod 10.1.7.9 /g`, [
    ['One or a few containers that always live together.', '-q, ^a'],
    ['The same address. They talk by localhost.', 'a>b localhost:9000'],
    ['Nearly always there is only one in it.', 'b:d, ^a'],
    ['Pods are throwaway goods.', 'a:b, ^a'],
    ['It does not come back. A NEW one comes, with another address.', '+q'],
    ['So never remember the address of a pod.', '^q'],
  ]),
  sc(`d Deployment: shop /h
      r1 ReplicaSet v1 /v || r2 ReplicaSet v2 /g
      a pod v1 /v || b pod v1 /v || c pod v2 /g || e pod v2 /g`, [
    ['You write a Deployment.', '-r2,c,e, d>r1'],
    ['It makes a ReplicaSet. That makes pods.', 'r1>a, r1>b'],
    ['New version: a second ReplicaSet.', '+r2, d>r2'],
    ['One up …', '+c, r2>c'],
    ['… one down.', '-a, +e, r2>e, -b'],
    ['The old one stays, empty. For the way back.', 'r1=ReplicaSet v1: 0:d, L0'],
  ], 'kubectl rollout undo deployment/shop'),
  sc(`s Service: app=shop /h || a pod app=shop /g || b pod app=shop /g || c pod app=shpo /b || e endpoints: 2 /v`, [
    ['They do not know each other by name.', '^s'],
    ['Whoever carries the label belongs to it.', 's>a, s>b'],
    ['A typing mistake.', '^c, s>c!'],
    ['No error message. Simply no traffic.', 'c:b'],
    ['Look at it: how many are there?', 's>e, L0'],
    ['Zero? Nearly always the label.', 'e=endpoints: 0:b'],
  ], 'kubectl get endpointslices -l kubernetes.io/service-name=shop'),
  sc(`c caller /v || d DNS: shop /h || s Service 10.96.0.7 /g || a pod 10.1.2.3 /g || b pod 10.1.7.9 /g || n pod: not ready /h`, [
    ['Pods come and go. The name stays.', 'c>d'],
    ['A fixed address.', 'd>s'],
    ['Behind it: any pod that is READY.', 's>a, s>b'],
    ['Not ready? Gets nothing.', 's>n!'],
    ['Now.', 'n=pod: ready:g, s>n'],
    ['It distributes connections, not requests!', '^s, L0'],
  ], 'http://shop      http://shop.prod.svc.cluster.local'),
  sc(`i internet /v || g Gateway: 443 /h || r1 /api → shop /g || r2 / → web /g || o Ingress /d
      x a load balancer for each service /b`, [
    ['One entrance for each service? Expensive.', '-g,r1,r2,o, i>x, x:b'],
    ['ONE for all.', '-x, +g, i>g'],
    ['By host and path.', 'g>>r1, g>>r2'],
    ['Yesterday it was called Ingress.', '+o'],
    ['Today Gateway API: the platform owns the door, you your path.', '^g,r1, L0'],
  ], 'kind: HTTPRoute   parentRefs: [gateway]   rules: - matches: [path /api]   backendRefs: [shop]'),
  sc(`box t test /h : a q
      a shop /h || q quota: 8 GB /h
      box p prod /g : b
      b shop /g`, [
    ['Folders. The same name in both: allowed.', '^a,b'],
    ['Rights and quotas per folder.', 'q:h'],
    ['Delete a folder: everything in it gone.', 'a,q:d'],
    ['A wall? No! Test reaches prod.', 'a:h, q:h, a>b!'],
    ['For that you need a network rule.', 'a>b!, b:g, L0'],
  ], 'http://shop.prod.svc.cluster.local'),
  sc(`a Pending /h || b ImagePullBackOff /h || c CrashLoopBackOff /b || d Running 0/1 /h
      w no node with space || x name or permission || y starts; dies || z not ready`, [
    ['The word says who has the problem.', '-w,x,y,z, ^a,b,c,d'],
    ['Nobody has room. Request too large?', 'a>>w, L0'],
    ['Cannot fetch the image.', 'b>>x'],
    ['Your program dies. Look at the log of the PREVIOUS one.', 'c>>y, L1'],
    ['Running, but readiness says no.', 'd>>z'],
    ['describe, then logs. In this order.', '^a,c'],
  ], 'kubectl describe pod shop-7c9…\nkubectl logs shop-7c9… --previous'),
  sc(`s session in memory /b || f file on the disk /b || g stops cleanly /g || h health /g || c settings from outside /g || o log to stdout /g`, [
    ['What must your service be able to do?', '-g,h,c,o, ^s'],
    ['The next request goes to another pod.', 's:b'],
    ['And the disk is gone tomorrow.', 'f:b'],
    ['So: remember nothing yourself.', 's=session in Redis:g, f=file in S3:g'],
    ['Stop when asked. Say how you are.', '+g,h'],
    ['Settings and log: from outside, to outside.', '+c,o'],
  ]),
  sc(`a 1 service + database /v || b 30 services; 6 teams /v || x managed container service /g || y Kubernetes /g || w who updates it? /b`, [
    ['Do you need it at all?', '-x,y,w'],
    ['For one service: no.', 'a>>x'],
    ['For many on many machines: yes.', 'b>>y'],
    ['A new version every four months. Somebody has to do that.', '+w, y>w'],
    ['Begin small.', '^x'],
  ]),
  sc(`o order service: keeps connections open /v || s Service stock /h
      a 3 old pods: 95 % /b || b 9 new pods: 2 % /d || l list lives 30 s /g`, [
    ['From 3 to 12, before the sale.', '-l, ^b'],
    ['The three old ones glow, the new ones idle.', 'o>s, s>a'],
    ['The Service is right. Labels too.', '^s'],
    ['The caller holds its connections open. For ever, to the old ones.', 'o~a, o:b'],
    ['Let them live for at most 30 seconds.', '+l, o/a, o:v, L0'],
    ['Then they distribute themselves anew.', 's>a, s>b, a=3 old pods: 28 %:g, b=9 new pods: 26 %:g'],
  ], 'ConnectionConfig.custom().setTimeToLive(TimeValue.ofSeconds(30))'),
  qa('The map.', [['Pod', 'lives together', 'Throwaway.'], ['Deployment', 'versions', 'Makes ReplicaSets.'], ['Service', 'name + address', 'By label.'], ['Gateway', 'the door', 'Host and path.'], ['controller', 'wanted = is?', 'Everywhere.']], 'YAML → API server → controller → scheduler → kubelet → container.'),
];

const config = [
  sc(`i <box> image: the same everywhere /g || t test /v || p production /h
      a DB=test-db /v || b DB=prod-db /h || s password /b || g Git /d`, [
    ['One image.', '-a,b,s,g, i>t, i>p'],
    ['Different settings.', '+a,b, a>t, b>p'],
    ['Built in? Then two images. No!', '^i'],
    ['And the password?', '+s, s>p'],
    ['Must not get in here.', '+g, s>g!'],
    ['So from outside, in two kinds.', '^a,b,s'],
  ]),
  sc(`c %ConfigMap shop;LOG_LEVEL=info;application.yaml=(whole file) /g || p pod /v || m at most 1 MB /h || x password /b`, [
    ['A small map of texts.', '-m,x, ^c'],
    ['Short values or whole files.', 'c.application.yaml=(whole file):h'],
    ['Goes into the pod.', 'c>p, L0'],
    ['No pictures, no database.', '+m'],
    ['And nothing secret: everybody can read it.', '+x, x>c!'],
  ], 'envFrom: [ configMapRef: { name: shop } ]'),
  sc(`c ConfigMap /g || e as a variable: SHOP_MAX_ITEMS /v || f as a file: /config/application.yaml /h
      s shop.max-items /g || o old until the restart /b || n new after a minute /g`, [
    ['Two ways in.', '-s,o,n, c>e, c>f'],
    ['Boot translates the name.', 'e>>s, L0'],
    ['Files under /config it finds by itself.', 'f>s, L1'],
    ['Changed? The variable is fixed.', 'e>>o'],
    ['The file is replaced after a while.', 'f>>n'],
    ['But Spring has only read it once.', 'n:h'],
  ], 'SHOP_MAX_ITEMS=50 → shop.max-items\nspring.config.import=optional:file:/config/'),
  sc(`a 1 command line /g || b 2 -D system property /v || c 3 environment /v || d 4 file outside the jar /v || e 5 file inside the jar /d
      v $shop.max=10`, [
    ['The same setting in several places. Who wins?', '-a,b,c,d, ^e'],
    ['Outside beats inside.', '+d, v=20, d>v'],
    ['Environment beats file.', '+c, v=30, c>v'],
    ['Then -D.', '+b, v=40, b>v'],
    ['And the command line above all.', '+a, v=50:g, a>v'],
    ['Puzzled? Boot tells you where it is from.', 'L0'],
  ], '/actuator/env/shop.max'),
  sc(`c ConfigMap: limit 20 /h || p pods: 10 /b || t pod template: unchanged /d || h checksum/config: 8f3a /g || r rolling restart /g`, [
    ['Changed. “configured”.', '-h,r, c>p!'],
    ['The pods? Go on with 10.', 'p:b'],
    ['Right: their template did not change.', '^t'],
    ['Write the fingerprint of the settings into it.', '+h, c>h, h>t, t:g, L0'],
    ['New content, new template, new pods.', 't>>r, p=pods: 20:g'],
    ['With all the safety of a deployment.', '^r'],
  ], 'annotations: { checksum/config: {{ include "shop/configmap.yaml" . | sha256sum }} }'),
  sc(`s cGFzcw== /h || d base64 -d → pass /b || g Git /b || e etcd: encrypted? /h || r rights /g || f as a file; not as a variable /g`, [
    ['Looks secret.', '-d,g,e,r,f, ^s'],
    ['Is only written differently.', 's>>d!, L0'],
    ['In Git? Then everybody has it.', '+g, s>g!'],
    ['Even in the cluster: only encrypted if switched on.', '+e, s>e'],
    ['And who may read Secrets?', '+r'],
    ['Give it as a file: variables show up in every dump.', '+f, d,g:d'],
  ], "echo cGFzcw== | base64 -d"),
  sc(`v Vault: the truth /g || o External Secrets Operator /h || r %reference;in Git=shop/db /v || s Secret /v || p pod /g`, [
    ['The password lives here. Only here.', '-o,r,s,p, ^v'],
    ['In Git only: where it stands.', '+r, r~v'],
    ['Somebody in the cluster fetches it.', '+o, r>o, o>v'],
    ['Makes an ordinary Secret of it.', 'o>>s'],
    ['Into the pod.', 's>>p'],
    ['Changed there? After an hour here too. The pod must notice.', 'v:h, o>s, L0'],
  ], 'refreshInterval: 1h'),
  sc(`c file system of the container /b || e emptyDir /h || p PersistentVolumeClaim /g || d <db> disk 20 GB /g || n pod: new /v`, [
    ['Container restarts: everything gone.', '-e,p,d,n, c:b'],
    ['Lives as long as the pod. For /tmp.', '+e'],
    ['A real disk: order one.', '+p, p>>d, L0'],
    ['Pod dies, a new one comes.', '+n, c,e:d'],
    ['Same disk, same data.', 'n>d, d:g'],
    ['Mostly only ONE machine may use it.', '^d, L1'],
  ], 'kind: PersistentVolumeClaim   storage: 20Gi\naccessModes: [ReadWriteOnce]'),
  sc(`a db-0 /g || b db-1 /g || c db-2 /g
      da <db> disk 0 /g || db <db> disk 1 /g || dc <db> disk 2 /g
      d Deployment: shop-7c9f; shop-x2k1 /d`, [
    ['Pods of a Deployment: any name, no disk.', '-a,b,c,da,db,dc, ^d'],
    ['Here: fixed names, one after another.', '+a, +b, +c'],
    ['Each with its own disk.', '+da,db,dc, a~da, b~db, c~dc'],
    ['db-1 dies.', 'b:b'],
    ['Comes back as db-1, with disk 1.', 'b:g, b>db'],
    ['Database yourself? With an operator, or better buy it.', '^a,b,c'],
  ]),
  sc(`j Job: 1 success wanted /h || a pod 1 ✗ /b || b pod 2 ✓ /g || x a node vanishes: twice /b || i idempotent /g`, [
    ['Runs until it has worked.', '-a,b,x,i, ^j'],
    ['Failed.', '+a, j>a!'],
    ['Again, after a pause.', '+b, j>b, L0'],
    ['Exit code 0: finished.', 'j:g'],
    ['But: perhaps it ran twice.', '+x, x:b'],
    ['So it must do no harm.', '+i, x:d'],
  ], 'backoffLimit: 3   activeDeadlineSeconds: 3600   ttlSecondsAfterFinished: 86400'),
  sc(`c 0 2 * * *: five fields /h || z timeZone: Europe/Berlin /g
      a run 1: takes long /b || b run 2 /v || f Forbid /g || s startingDeadlineSeconds: 600 /g`, [
    ['Every night at two.', '-z,a,b,f,s, ^c'],
    ['Where two? Say it.', '+z, c>z'],
    ['It is not finished yet, and the next one comes.', '+a, +b, a>b!'],
    ['By default both. So: Forbid.', '+f, b:d, L0'],
    ['Missed? May still start within 10 minutes.', '+s'],
    ['Spring has six fields, here there are five!', '^c'],
  ], 'concurrencyPolicy: Forbid'),
  sc(`a <server> node 1 /v || b <server> node 2 /v || c <server> node 3 /v
      da log agent /g || db log agent /g || dc log agent /g
      n <server> node 4: new /h || dn log agent /g`, [
    ['One on EACH machine.', '-n,dn, a~da, b~db, c~dc'],
    ['Collect logs, measure.', '^da,db,dc'],
    ['A new machine joins.', '+n'],
    ['Has one too, at once.', '+dn, n~dn'],
    ['Tool of the platform. You hardly ever write one.', '^da,db,dc,dn'],
  ]),
  sc(`a run Monday: 2:00 to 3:40~420 /b || b run Tuesday … /v
      x run 2 starts at 3:00~300 /b || m customers: invoice twice /b
      f Forbid /g || k unique (customer month) /g`, [
    ['Normally twenty minutes.', '-b,x,m,f,k, ^a'],
    ['End of the quarter: ten times as many. It takes over an hour.', 'a:b'],
    ['The hourly check starts another one.', '+x'],
    ['Both send.', '+m, a>m, x>m!'],
    ['Forbid: only one at a time.', '+f, x:d, L0'],
    ['But only the database makes sure that nobody gets two.', '+k, m:g, L1'],
  ], 'concurrencyPolicy: Forbid\nunique index on invoice(customer_id, period)'),
  qa('Which for what?', [['web service', 'Deployment', 'Any number.'], ['needs its disk', 'StatefulSet', 'With an operator.'], ['once', 'Job', 'Perhaps twice.'], ['every night', 'CronJob', 'Zone + Forbid.'], ['on each machine', 'DaemonSet', 'Platform.']], 'Settings from outside, secrets from the store.'),
];

const probes = [
  sc(`t 9:00: load × 5~320 /b || h HPA: more pods~120 /h || s JVM starts: 40 s~300 /h
      a pod 1 /b || b pod 2 /b || c pod 3 /b || n new pods /d`, [
    ['Nine o’clock. Everybody comes.', '-h,s,n, ^t'],
    ['More pods, please!', '+h'],
    ['They need 40 seconds.', '+s, +n'],
    ['So long the old ones carry everything. One falls.', 'a:b, a:d'],
    ['The others get its share. And fall.', 'b:d, c:d'],
    ['Before that: enough reserve, and let nobody in who is not ready.', 'a,b,c:g, n=new pods: ready:g'],
  ]),
  sc(`s startup: finished starting? /h || r readiness: may traffic come? /g || l liveness: is it beyond hope? /b
      x the others wait || y out of the list || z RESTART /b`, [
    ['Three questions, three consequences.', '-x,y,z, ^s,r,l'],
    ['As long as this says no, the others are silent.', 's>>x'],
    ['No: simply no traffic. The pod lives.', 'r>>y'],
    ['No: killed and started again.', 'l>>z'],
    ['So be careful with the third one.', '^l'],
  ]),
  sc(`v /health/liveness /b || r /health/readiness /g
      a ApplicationAvailability /v || g SIGTERM: readiness = no /h || p other port? /b`, [
    ['Boot has two addresses ready.', '-g,p, a>v, a>r, L0'],
    ['Both say only how it is ITSELF.', '^v,r'],
    ['Starting: not ready yet. Finished: ready.', 'r=/health/readiness: UP:g'],
    ['When stopping it says no at once.', '+g, g>r, r=/health/readiness: OUT:b'],
    ['Management on its own port? Then it can be fine while the shop hangs.', '+p, p>v!, L1'],
  ], 'management.endpoint.health.probes.enabled=true\nmanagement.endpoint.health.probes.add-additional-paths=true'),
  sc(`p0 ✗ 0 s /b || p1 ✗ 10 s /b || p2 ✗ 20 s /b || r restart /b
      f $noticed after=20–30 s || g $GC pause=1.5 s || t timeout 1 s /h`, [
    ['Every 10 seconds. Three times wrong.', '-p1,p2,r, ^p0'],
    ['Once more.', '+p1'],
    ['Three: now.', '+p2, p2>>r'],
    ['Shorter? Then it reacts sooner, also wrongly.', '^f'],
    ['Timeout 1 second. A pause takes 1.5.', 'g=1.5 s:b, t:b'],
    ['Living ones get killed. Under load of all times!', 'r:b, L0'],
  ], 'periodSeconds: 10  failureThreshold: 3  timeoutSeconds: 1'),
  sc(`d <db> database: 20 s away /b || a pod 1 /g || b pod 2 /g || c pod 3 /g || u user /v
      x nobody there: 503 without a word /b || y the shop answers what it can /g`, [
    ['Readiness asks the database as well?', '-x,y, a~d, b~d, c~d'],
    ['It is away for 20 seconds.', 'd:b'],
    ['ALL pods say no at once.', 'a,b,c:b'],
    ['The user reaches nobody at all.', 'u>>x!'],
    ['Without this question: shop there, from the cache or a decent message.', '-x, a,b,c:g, u>>y'],
    ['In liveness? Then they all restart too. Never.', '^d'],
  ]),
  sc(`n node: 4 CPU~560 /d
      a request 1~130 /g || b request 1~130 /g || c request 1~130 /g || d request 1~130 /g
      u $really used=0.8 || x fifth pod: Pending /b || h HPA counts in % of the request /h`, [
    ['A request is a reservation.', '-b,c,d,x,h, ^a'],
    ['The scheduler only adds up reservations.', '+b, +c, +d'],
    ['The fifth: no room.', '+x, x>n!'],
    ['Although hardly anything is used!', '^u'],
    ['And the autoscaler calculates with it too.', '+h, L0'],
    ['Too small: everybody is slow. Too large: paid for air.', '^a'],
  ], '60 % of a request of 500m = 300m'),
  sc(`n $pods=4 || m $measured=90 % || t $target=60 %
      f 4 × 90 ÷ 60 = 6 /g || w scale down: wait 5 min /h || x at most 20 /v`, [
    ['Every 15 seconds one calculation.', '-f,w,x, ^n,m,t'],
    ['Four at 90, wanted 60.', '+f, L0'],
    ['Six.', 'n=6:g, m=60 %:g'],
    ['Measured 20? Two would do.', 'm=20 %, n=2'],
    ['But downwards only slowly, otherwise it swings.', '+w, n=6'],
    ['And an upper limit. The database cannot take a thousand.', '+x'],
  ], 'desired = ceil(current × measured ÷ target)'),
  sc(`a measure 15 s~90 /h || b calculate 15 s~90 /h || c image 5–60 s~170 /h || d start 10–40 s~150 /h || e warm up 30 s~120 /h
      s $sum=1–3 min || r reserve: target 60 % /g || p clock: 8:45 /g`, [
    ['How long until help arrives?', '-b,c,d,e,r,p, ^a'],
    ['Then calculate. Then fetch.', '+b, +c, s=45 s'],
    ['Then start. Then get warm.', '+d, +e, s=1–3 min:b'],
    ['Autoscaling is ALWAYS late.', '^s'],
    ['So keep air: 60 percent, not 90.', '+r'],
    ['And if you know that it comes: by the clock.', '+p, L0'],
  ], 'minReplicas: 12   from 8:45 (KEDA cron)'),
  sc(`s service: waits for a partner /v || c CPU 20 % ✓ /g || t threads: 200 of 200 /b || h HPA: all well /b
      m requests in progress /g || q length of the queue /g`, [
    ['It hardly calculates. It waits.', '-h,m,q, ^s'],
    ['All threads occupied. CPU: 20 percent.', 't:b'],
    ['The autoscaler looks at the CPU.', '+h, c>h, h:b'],
    ['Does nothing. Users wait.', 's:b'],
    ['Measure what is really scarce.', '+m,q, m>h, h=HPA: more!:g, s:g'],
  ]),
  sc(`k Kafka lag: 0 /h || e KEDA /g || w worker × 0 /d || p partitions: 12 /v`, [
    ['Nothing to do: zero workers. Costs nothing.', '-p, k>e, L0'],
    ['Messages arrive.', 'k=Kafka lag: 6 000:b, k>e'],
    ['One per 500.', 'e>w, w=worker × 12:g'],
    ['More than 12? Pointless: only as many as partitions.', '+p'],
    ['Worked off. Back to zero.', 'k=Kafka lag: 0:g, w=worker × 0:d'],
    ['For web services zero is bad: the first one waits for the JVM.', '^w'],
  ], 'triggers: - type: kafka   lagThreshold: "500"      minReplicaCount: 0'),
  sc(`v VPA: Off = only advice /g || r request 2 CPU → 0.6 /g
      h HPA on the same number /b || p pod: Pending /h || c cluster autoscaler /g || n <server> new node: 1–3 min /h`, [
    ['It watches how much you really need.', '-r,h,p,c,n, ^v'],
    ['And gives advice.', 'v>>r, L0'],
    ['Never together with HPA on the CPU: they pull against each other.', '+h, h>v!'],
    ['No room for a pod?', '-h, +p'],
    ['Then somebody orders a machine.', '+c, p>c, c>>n'],
    ['That takes minutes. Keep a placeholder ready.', '^n'],
  ], 'updateMode: "Off"'),
  sc(`p pods: 5 /g || c $connections=100 || d <db> PostgreSQL: 100 at most /g || s slow query /b`, [
    ['5 pods with 20 connections each.', 'p>d'],
    ['More load. More pods!', 'p=pods: 20:h, c=400:b'],
    ['The database allows 100.', 'p>d!, d:b'],
    ['Now it is even slower than before.', '^d'],
    ['First find what is really the bottleneck.', '^s, s>d'],
    ['Then perhaps no more pods are needed.', 's=query with index:g, p=pods: 5:g, c=100:g, d:g'],
  ]),
  sc(`a 4 /g || b 8 /h || c 16 /b || d 4 /g || e 8 /h || f 16 /b
      s start burns CPU /b || u startup probe + warm up /g || w stabilise 5 min /g`, [
    ['4, 8, 16, 4, 8, 16. Like a saw.', '-b,c,d,e,f,s,u,w, ^a'],
    ['A bit more load: four more.', '+b'],
    ['Their JVMs start, and that costs CPU.', '+s, b>s'],
    ['HPA sees: even more CPU! Even more pods.', '+c, s>c!'],
    ['All warm: far too many. Away. And from the front.', '+d, +e, +f'],
    ['Do not count those that are starting, and go down slowly.', '+u,w, b,c,e,f:d, s:d, L0'],
  ], 'behavior: { scaleDown: { stabilizationWindowSeconds: 300 } }'),
  qa('Numbers to begin with.', [['startup', '5 s × 30', 'Up to 150 s.'], ['readiness', '5 s × 2', 'Only itself.'], ['liveness', '10 s × 3–6', 'Never the database.'], ['HPA', '60 %', 'Upper limit.'], ['Monday', 'by the clock', 'At 8:45.']], 'Not ready: no traffic. Dead: restart. Late: reserve.'),
];

const helm = [
  sc(`a 14 services /v || b 4 environments /v || c 6 files each /v || n $YAML files=6
      x changed in 335 of 336 /b || t one template /g || v small values /g`, [
    ['Six files for one service.', '-x,t,v, ^c'],
    ['Times 14. Times 4.', 'n=84, n=336:b'],
    ['Something new for all? Copy, copy.', '^n'],
    ['One forgotten.', '+x'],
    ['One template, with small differences.', '-x, +t,v, n=1 + 56:g, v>t'],
  ]),
  sc(`c Chart.yaml: name; version /v || v values.yaml: defaults /g || t templates/: YAML with gaps /h
      h helm upgrade --install /v || k cluster /g || r release “shop”; revision 3 /g`, [
    ['A folder.', '-h,k,r, ^c'],
    ['Defaults.', '^v'],
    ['And templates.', '^t'],
    ['Put together and sent off.', '+h, v>h, t>h, L0'],
    ['Something is running.', '+k, h>k'],
    ['And Helm remembers each version.', 'k>>r, L1'],
  ], 'helm upgrade --install shop ./chart -f values-prod.yaml\nhelm history shop'),
  sc(`a %values.yaml;replicas=2;cpu=500m;hosts=a b /v || b %-f prod.yaml;replicas=6;hosts=c /h || s --set replicas=8 /b
      r %result;replicas=2;cpu=500m;hosts=a b /g`, [
    ['The defaults.', '-b,s, a>r'],
    ['Then your file on top: only what stands in it.', '+b, b>r, r.replicas=6:h'],
    ['cpu stays.', 'r.cpu=500m:g'],
    ['But LISTS are replaced completely!', 'r.hosts=c:b'],
    ['--set beats everything. And nobody remembers it tomorrow.', '+s, s>r, r.replicas=8:b'],
    ['Better in a file, in Git.', 's:d, r.replicas=6:g, L0'],
  ], 'helm get values shop --all'),
  sc(`t {{ toYaml .Values.resources }} /h || a wrong indentation /b || n nindent 12 /g || y correct YAML /g || h helm template · lint /v`, [
    ['Helm knows nothing of YAML. For it that is text.', '-a,n,y,h, ^t'],
    ['Inserted at the wrong place: broken.', 't>>a!, L0!'],
    ['Twelve spaces, please.', '-a, +n, t>n, L1'],
    ['Fits.', 'n>>y'],
    ['Look at it BEFORE it goes to the cluster.', '+h, h>y, L2'],
  ], 'resources: {{ toYaml .Values.resources }}\nresources: {{- toYaml .Values.resources | nindent 12 }}\nhelm template ./chart -f values-prod.yaml | kubeconform'),
  sc(`h Helm: gaps /h || g image: {{ .Values.tag }} /h
      k Kustomize: patches /g || b base: complete YAML /g || o overlay prod: replicas 6 /g
      f foreign software /v || e own services /v`, [
    ['Helm: text with gaps.', '-k,b,o,f,e, h~g'],
    ['Kustomize: ordinary YAML …', '+k,b, k~b'],
    ['… and a note with what is different.', '+o, o>b, L0'],
    ['Passed on to others: Helm.', '+f, f~h'],
    ['Own services with few differences: Kustomize.', '+e, e~k'],
    ['Both together also works.', '^h,k'],
  ], 'kubectl apply -k overlays/prod'),
  sc(`a v1 /v || b v1 /v || c v1 /v || d v1 /v || n v2 /g
      s maxSurge: 1 /h || u maxUnavailable: 0 /h || r $ready=4`, [
    ['Four are running. At most one more, never fewer than four.', '-n, ^s,u'],
    ['A new one.', '+n, n:h'],
    ['Only when it is READY …', 'n:g, r=5:g'],
    ['… does an old one go.', 'a:d, r=4'],
    ['And so on.', 'a=v2:g, r=5, b:d, r=4, b=v2:g'],
    ['Until all are new. For a while both answer at the same time!', 'c=v2:g, d=v2:g, -n, r=4:g'],
  ]),
  sc(`a v1 /g || b v1 /g || c v1 /g || d v1 /g || n v2: never ready /b
      p progressDeadline: 600 s /h || u rollout undo /g || x database already changed /b`, [
    ['The new one does not become ready.', '-p,u,x, ^n'],
    ['The rollout stops. The old ones go on working!', 'a,b,c,d:g'],
    ['After ten minutes: “failed”. But nothing goes back by itself.', '+p, L0'],
    ['You go back.', '+u, u>n, n:d, L1'],
    ['Only the program goes back. Not the database.', '+x, u>x!'],
    ['So the old version must be able to live with the new table.', '^x'],
  ], 'error: deployment "shop" exceeded its progress deadline\nkubectl rollout undo deployment/shop    helm rollback shop 2'),
  sc(`w who: ana /v || r %Role;pods=get list;logs=get /g || b RoleBinding /h || a API server /h || y yes /g || n no /b`, [
    ['Who are you?', '-r,b,y,n, w>a'],
    ['May you? A role: what may one do with which things.', '+r, L0'],
    ['A binding: who has it.', '+b, b~w, b~r'],
    ['Look at pods: yes.', 'a>r, a>>y'],
    ['Delete: stands nowhere. So no.', 'a>>n!, L1'],
    ['There is no “forbidden”. Only allowed or nothing.', '^r'],
  ], 'rules: - resources: [pods]  verbs: [get, list]\nError from server (Forbidden): pods "shop" is forbidden'),
  sc(`c may create pods /h || p a pod of my own /b || s all Secrets of the namespace /b || a other ServiceAccounts /b
      e exec: into any pod /b || w verbs: ["*"] /b`, [
    ['Sounds harmless.', '-p,s,a,e,w, ^c'],
    ['I create one …', 'c>>p'],
    ['… and have every Secret mounted into it.', 'p>>s!'],
    ['Or let it run as somebody else.', 'p>>a!'],
    ['exec: I am sitting inside your shop.', '+e'],
    ['Star: everything, including what comes later.', '+w, L0'],
  ], 'kubectl auth can-i --list --as=ana'),
  sc(`p your pod /v || t token as a file /b || a API server /h || h hole /b
      o automountServiceAccountToken: false /g || c cloud role: S3 /g`, [
    ['Each pod gets a ticket for the API. Unasked.', '-h,o,c, p~t'],
    ['Does your shop ever talk to it? Hardly.', 't>a'],
    ['But whoever breaks in has it.', '+h, h>t!, t>a!'],
    ['Leave it out.', '+o, t:d, L0'],
    ['Sensible use: rights in the cloud, without a password.', '+c, p>c, L1'],
  ], 'automountServiceAccountToken: false\neks.amazonaws.com/role-arn: arn:aws:iam::…:role/shop'),
  sc(`t test tool /b || s shop /g || d <db> production database /g || n policy: only shop → db /h || dn DNS /v`, [
    ['By default everybody may talk to everybody.', '-n,dn, s>d, t>d'],
    ['The test tool to the production database!', 't>d!, d:b'],
    ['First rule for this pod: from now on only what is allowed.', '+n, L0'],
    ['Shop: yes. Test: no.', 's>d, t>d!, d:g'],
    ['Outgoing too? Then do not forget DNS.', '+dn, s>dn, L1'],
    ['And the network of the cluster must be able to do it, otherwise: no effect, no message.', '^n'],
  ], 'podSelector: { app: db }   ingress: - from: [ podSelector: { app: shop } ]\negress: port 53'),
  sc(`d developer /v || c context: prod! /b || x delete deployment --all /b || s 14 services gone /b
      g GitOps: back in 6 min /g || r read only in prod /g || p coloured prompt /g`, [
    ['Clear up the test environment.', '-s,g,r,p, d>x'],
    ['The window still points to production.', '^c, x>c!'],
    ['Fourteen services gone.', 'c>>s!'],
    ['Everything lay in Git: back after six minutes.', '+g, g>s, s=14 services ✓:g'],
    ['Why was it possible at all?', '+r, d:h, L0'],
    ['Reading: yes. Deleting: only the pipeline.', '+p, c:g'],
  ], 'kubectl config current-context'),
  qa('Is asked with pleasure.', [['upgrade stopped halfway?', 'rollback', '--rollback-on-failure.'], ['may I?', 'auth can-i', 'Ask it.'], ['why no traffic?', 'labels; readiness; policy', 'In this order.'], ['who changed it?', 'Git', 'Otherwise nobody knows.']], 'history, can-i, rollout status, describe.'),
  qa('What to remember.', [['many services', 'one template', 'Small values.'], ['without a gap', 'maxUnavailable: 0', 'And readiness.'], ['rights', 'only what is needed', 'No star.'], ['pod', 'without a token', 'Cloud by role.'], ['network', 'first close', 'Then open.']], 'Template → release → rollout → rights → network.'),
];

export default {
  'dockerize-spring': lesson([Qn, 'Layers', 'Fat jar', 'jarmode', 'Multi-stage', 'Base image', 'ENTRYPOINT', 'Non-root', 'Buildpacks', 'Jib', 'AOT cache', 'Tags', 'Case', R], docker),
  'jvm-in-containers': lesson([Qn, 'cgroups', '25 percent', 'Percentage', 'The rest', 'OOMKilled', 'After OOM', 'CPU limit', 'Processors', 'Collector', 'Limit or not', 'Stopping', 'Case', 'Settings'], jvm),
  'kubernetes-core': lesson([Qn, 'Control loop', 'Cluster', 'Pod', 'Deployment', 'Labels', 'Service', 'Way in', 'Namespace', 'It fails', 'Java view', 'Needed?', 'Case', 'Map'], core),
  'kubernetes-config': lesson([Qn, 'ConfigMap', 'Env or file', 'Order', 'No restart', 'Secret', 'Secret store', 'Volumes', 'StatefulSet', 'Job', 'CronJob', 'DaemonSet', 'Case', 'Which one?'], config),
  'probes-scaling': lesson([Qn, 'Three probes', 'Actuator', 'Reaction time', 'Dependencies', 'Requests', 'HPA', 'Delay', 'Right metric', 'KEDA', 'VPA and nodes', 'Limits of it', 'Case', 'Numbers'], probes),
  'helm-rbac': lesson([Qn, 'Chart', 'Values', 'Template', 'Kustomize', 'Rolling update', 'Rollback', 'RBAC', 'Too many rights', 'ServiceAccount', 'NetworkPolicy', 'Case', 'Questions', R], helm),
};
