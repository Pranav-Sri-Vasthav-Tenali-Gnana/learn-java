import { sc, qa, lesson } from './sc.js';
import second from './m56b.js';
const Qn = 'The question', R = 'Rules';

const found = [
  sc(`j shop.jar /g || l laptop /v || a AWS /h
      w whose computer? /h || n which network? /h || p who may do what? /h`, [
    ['The jar stays the same.', '-w,n,p,a, j>l'],
    ['Now somewhere else.', '+a, j>a'],
    ['On what does it run?', '+w, a~w'],
    ['Who can reach it?', '+n, a~n'],
    ['And what is it allowed to do?', '+p, a~p'],
    ['Three questions. Everything on AWS answers one of them.', 'w,n,p:g'],
  ]),
  sc(`box r region eu-central-1 /v : a b c
      a <server> AZ a /g || b <server> AZ b /g || c <server> AZ c /g
      m another region: Mumbai /d || u load balancer /h`, [
    ['A region: a place on the map.', '-m,u, ^a,b,c'],
    ['Inside it separate data centres, a few kilometres apart.', 'a~b, b~c'],
    ['Spread over them.', '+u, u>a, u>b, u>c'],
    ['One burns down.', 'a:b, u>a!'],
    ['The others carry on.', 'u>b, u>c, a:d'],
    ['Another region knows nothing of it. Only if you copy it there.', '+m, ^m'],
  ]),
  sc(`o Organization /v
      p account: production /g || t account: test /h || s account: tools /v
      x mistake in test /b || c SCP: “never outside Europe” /h`, [
    ['One account for everything? Then one mistake hits everything.', '-x,c, ^p,t,s'],
    ['So several, under one roof.', 'o~p, o~t, o~s'],
    ['Something goes wrong in test.', '+x, x>t!, t:b'],
    ['Production does not even notice.', 'x>p!, p:g'],
    ['And from above: rules that apply to all.', '+c, c>o, L0'],
    ['Each account has its own bill as well.', '^p,t,s'],
  ], 'aws organizations attach-policy --policy-id p-europe-only'),
  sc(`w who: role shop /v || a does what: s3:GetObject /h || r with what: invoices/2026/7.pdf /g || c when: only by TLS /v
      y sentence /g`, [
    ['Every call is a sentence.', '-a,r,c,y, ^w'],
    ['Who.', '^w'],
    ['Does what.', '+a, w>a'],
    ['With which thing.', '+r, a>r, L0'],
    ['Under which condition.', '+c, r>c'],
    ['A policy says to which sentences the answer is yes.', '+y, c>y, L1'],
  ], 'arn:aws:s3:::invoices/2026/7.pdf\n{ "Effect": "Allow", "Action": "s3:GetObject", "Resource": "arn:aws:s3:::invoices/*" }'),
  sc(`q call /v || d explicit Deny? /b || l inside the limits? (SCP; boundary) /h || a an Allow somewhere? /g || y yes /g
      n1 no; final /b || n2 no /b || n3 no: nobody said yes /b`, [
    ['The order is always the same.', '-n1,n2,n3,y, q>d'],
    ['A Deny anywhere? Finished.', 'd>>n1!'],
    ['Then: do the outer limits permit it?', 'd>l, l>>n2!'],
    ['Then: does anybody say yes?', 'l>a'],
    ['Nobody? Silence means no.', 'a>>n3!'],
    ['Yes only when all three fit.', 'a>>y'],
  ]),
  sc(`s service /v || r %role shop;trusts=ecs-tasks;may=read S3 /g || t STS /h || k %temporary key;valid=1 h /g || b S3 /v || x key in the code /b`, [
    ['A key in the code? Found some day.', '-k,t, x:b, ^x'],
    ['A role has no password.', 'x:d, ^r'],
    ['Whoever may put it on asks.', '+t, s>r, r>t'],
    ['Gets a key that runs out.', 't>>k, k>s, L0'],
    ['Works with it.', 's>b'],
    ['Stolen? After an hour worthless.', 'k.valid=over:b'],
  ], 'aws sts assume-role --role-arn arn:aws:iam::123456789012:role/shop --role-session-name shop'),
  sc(`d AccessDenied; 23:40 /b || a AdministratorAccess /b || r runs ✓ /h
      y three years later: still there /b || l library with a hole /b || e everything open /b
      m s3:GetObject on invoices/* /g`, [
    ['Late in the evening. It does not work.', '-a,r,y,l,e,m, ^d'],
    ['Everything allowed: works.', 'd>>a, a>>r'],
    ['And stays that way.', 'r>>y'],
    ['A hole in a library.', '+l'],
    ['The attacker may do what the program may: everything.', 'l>>e!'],
    ['Only this one thing.', '-a,r,y, +m, e=one folder readable:h, L0'],
  ], 'aws accessanalyzer start-policy-generation …'),
  sc(`box v VPC 10.0.0.0/16: 65 536 addresses /v : a b c
      a public 10.0.1.0/24 /g || b private 10.0.11.0/24 /h || c data 10.0.21.0/24 /v
      z AZ a || y AZ b: the same again || f 256 − 5 = 251 /b`, [
    ['Your own piece of network.', '-a,b,c,z,y,f'],
    ['Cut into pieces.', '+a, +b, +c'],
    ['Each piece lies in exactly ONE zone.', '+z, z~a'],
    ['So the same again in the second.', '+y'],
    ['Five addresses AWS keeps for itself.', '+f'],
    ['Plan generously: you cannot enlarge a subnet later.', '^b'],
  ]),
  sc(`i internet /v || g internet gateway /h || n NAT gateway /h
      p subnet A: 0.0.0.0/0 → igw /g || q subnet B: 0.0.0.0/0 → nat /v || d subnet C: no way out /b
      l load balancer /g || j your JVM /v || b <db> database /b`, [
    ['Which one is public?', '-n,l,j,b, ^p,q,d'],
    ['The one whose route leads to the gateway. Nothing else.', 'i>g, g>p'],
    ['There stands the load balancer.', '+l, p~l'],
    ['Your JVM: may go out, nobody comes in.', '+j, q~j, +n, q>n, n>g'],
    ['The database: neither.', '+b, d~b, i>d!'],
    ['There is no box to tick for “public”.', '^p,q,d'],
  ]),
  sc(`u internet /v || l ALB; sg-alb: 443 from everywhere /g || j shop; sg-shop: 8080 from sg-alb /g || d db; sg-db: 5432 from sg-shop /g
      x thief /b`, [
    ['A wall around each thing.', '-x, ^l,j,d'],
    ['443: may come in.', 'u>l'],
    ['8080 only from whoever wears “sg-alb”.', 'l>j, L0'],
    ['5432 only from the shop.', 'j>d'],
    ['Directly to the database? Nothing happens. Not even a no.', '+x, x>d!'],
    ['The answer is allowed back by itself.', 'd>j, j>l, l>u'],
  ], 'aws ec2 authorize-security-group-ingress --group-id sg-db --port 5432 --source-group sg-shop'),
  sc(`a AccessDenied: at once /b || t timeout: after 30 s /h
      i IAM: identity; policy /b || n network: security group; route; DNS /h
      w aws sts get-caller-identity /v || r reachability analyzer /v`, [
    ['Two errors, two worlds.', '-i,n,w,r, ^a,t'],
    ['An answer came: “no”. So the network is fine.', 'a>>i'],
    ['Who am I at all?', 'i>>w, L0'],
    ['No answer at all: nobody opened.', 't>>n'],
    ['Security group, route, DNS.', 'n>>r'],
    ['Whoever changes IAM because of a timeout searches for a long time.', 't>i!'],
  ], 'aws sts get-caller-identity'),
  sc(`c console: 60 clicks /h || o second account: 60 clicks again /b || g Git: code /g || r review /g || a account 1 /v || b account 2 /v`, [
    ['For learning: click.', '-o,g,r,a,b, ^c'],
    ['The same again in the second account?', 'c>>o!'],
    ['Nobody can review a click.', 'o:b'],
    ['What stays goes into code.', '-c,o, +g, +r, g>r, L0'],
    ['Twice the same.', '+a,b, r>a, r>b'],
    ['Terraform, CDK, CloudFormation: which one is second. That is first.', '^g'],
  ], 'new Bucket(this, "Invoices", BucketProps.builder().versioned(true).build());'),
  sc(`j JVM on EC2 /v || m 169.254.169.254 /h || k key of the role /g
      x thief: “load this picture” /b || t IMDSv2: first a token /g`, [
    ['Who am I? A special address knows.', '-x,t, j>m'],
    ['And hands out the key.', 'm>k, k>j'],
    ['Somebody gets your server to ask there for them.', '+x, x>j!, j>m!'],
    ['Then they have the key. 2019, a hundred million customers.', 'k:b, k>x!'],
    ['Version 2: first fetch a token with PUT.', '+t, t~m, k:g, L0'],
    ['A forged GET cannot do that.', 'x>j!, x:d'],
  ], 'aws ec2 modify-instance-metadata-options --http-tokens required'),
  qa('What everything stands on.', [['zones', 'at least two', 'Better three.'], ['keys', 'none; roles', 'They run out.'], ['who wins?', 'Deny', 'Silence is no.'], ['public?', 'the route', 'No tick box.'], ['timeout', 'network', 'Not IAM.']], 'ALB outside, JVM inside, database right at the back.'),
];

const compute = [
  sc(`j service: always on /g || p shrink a picture: now and then /v
      a EC2 /h || b ECS /g || c EKS /v || d Lambda /g`, [
    ['Two jars.', '-a,b,c,d, ^j,p'],
    ['Four places.', '+a,b,c,d'],
    ['The further right, the less you see of the machine.', 'a>b, b>c, c>d'],
    ['The service: a container.', 'j>b'],
    ['The picture: a function.', 'p>d'],
    ['The question is: who looks after what?', '^a,d'],
  ]),
  sc(`t m8g.large /h || m m: balanced /v || g 8: generation /v || a g: Graviton; ARM /g || s large: size /v
      i AMI: picture of the disk /v || o you: patches; Java; everything /b`, [
    ['A name that can be read.', '-m,g,a,s,i,o, ^t'],
    ['What for? c calculates, r has memory, m half and half.', 't>>m'],
    ['How new? Which chip?', 't>>g, t>>a'],
    ['How large?', 't>>s'],
    ['Java does not mind the chip. Often 20 percent cheaper.', '^a'],
    ['And everything on it is your business.', '+i,o'],
  ]),
  sc(`o on demand: 100 %~400 /h
      s Savings Plan: from 30 %~120 /g || y one or three years /v
      p Spot: from 10 %~50 /g || x may be taken away: 2 min /b`, [
    ['By the second, without a promise.', '-s,y,p,x, ^o'],
    ['Promise something for a year: up to 70 percent less.', '+s,y'],
    ['Leftovers: up to 90 percent less.', '+p'],
    ['But gone in two minutes when somebody pays more.', '+x, x>p!'],
    ['The base load by plan, peaks on demand, batch on Spot.', '^s,o,p'],
  ]),
  sc(`d %task definition;image=shop:3f9c;cpu=1;memory=2 GB /v || s service: wanted 3 /h
      a task /g || b task /g || c task /g || l load balancer /v || n task new /g`, [
    ['What is to run? A form.', '-s,a,b,c,l,n, ^d'],
    ['How many of it?', '+s, d>s, L0'],
    ['Running.', '+a,b,c, s>a, s>b, s>c'],
    ['Registered at the entrance.', '+l, l~a, l~b, l~c'],
    ['One dies. A new one.', 'b:d, l/b, +n, s>n, l~n'],
    ['Like Kubernetes, with fewer words.', '^s'],
  ], 'aws ecs update-service --service shop --desired-count 3'),
  sc(`t task: 1 vCPU; 2 GB /g || e <server> your machines: patch; fill /b || f Fargate: no machine /g || m $cost=more per hour /h || n nights: none /v`, [
    ['The task has to stand somewhere.', '-f,m,n, t>e'],
    ['Your own machines: work.', 'e:b'],
    ['Or: “here, 1 CPU and 2 GB, please.”', 'e:d, +f, t>f, L0'],
    ['Dearer per hour. But no empty half machine.', '+m'],
    ['And you pay only while something is running.', '+n, t:d'],
    ['Starts in half a minute, not in seconds.', '^f'],
  ], 'launchType: FARGATE   cpu: 1024   memory: 2048'),
  sc(`l 2 GB~560 /d
      h heap 512 MB~145 /h || r unused~400 /d
      h2 heap 1.5 GB~400 /g || o rest~130 /v
      c 0.25 vCPU: start 90 s /b`, [
    ['The JVM sees the limits of the task.', '-h2,o,c, ^l'],
    ['A quarter heap, as always.', '^h'],
    ['75 percent.', '-h,r, +h2,o, L0'],
    ['A quarter of a CPU? The start takes for ever.', '+c'],
    ['And the health check gives up before.', 'c:b'],
    ['Give it one while starting, and a grace period.', 'c=1 vCPU: start 15 s:g, L1'],
  ], '-XX:MaxRAMPercentage=75\nhealthCheckGracePeriodSeconds: 90'),
  sc(`c control plane: AWS; $0.10 per hour /g || n nodes: you /h || a Auto Mode: AWS too /g || p your pods /v
      w add-ons; versions; updates /b || t a team that likes it /g`, [
    ['Kubernetes, the brain looked after.', '-n,a,p,w,t, ^c'],
    ['The machines are yours …', '+n, c~n'],
    ['… or AWS chooses them as well.', '+a, n:d, c~a'],
    ['And yet much remains.', '+w, +p'],
    ['Worth it if you already know Kubernetes, or need it.', '+t, t>w'],
    ['Otherwise: ECS.', '^t'],
  ]),
  sc(`e event: picture in S3 /v || l Lambda: handleRequest /g || r result /g
      x1 environment 1 /h || x2 environment 2 /h || x3 environment 3 /h || n nobody there: $0 /g`, [
    ['No server. One method.', '-r,x1,x2,x3,n, ^l, L0'],
    ['Something happens: it gets called.', 'e>l, +x1, l~x1'],
    ['Finished.', 'x1>>r'],
    ['Three at once: three environments. Each does ONE at a time.', '+x2,x3, l~x2, l~x3'],
    ['Nothing to do: costs nothing.', 'x1,x2,x3:d, +n'],
    ['At most 15 minutes.', '^l'],
  ], 'public class Resize implements RequestHandler<S3Event, String> { public String handleRequest(S3Event e, Context c) { … } }'),
  sc(`d load~50 /v || j JVM~60 /h || k classes~110 /h || s Spring context~330 /b || w work~30 /g
      w2 second call: only the work~210 /g`, [
    ['Nobody was there. First a new environment.', '-j,k,s,w,w2, ^d'],
    ['Start the JVM.', '+j'],
    ['Load the classes.', '+k'],
    ['Build all of Spring.', '+s'],
    ['And only then your three lines.', '+w'],
    ['The second one finds everything finished.', '+w2, d,j,k,s:d'],
  ]),
  sc(`i init: 6 s~360 /b || s <disk> snapshot /g || a restored: 0.3 s~60 /g || b restored: 0.3 s~60 /g
      r same random number twice! /b || c old connection /b || h afterRestore() /g`, [
    ['Start once, when publishing …', '-s,a,b,r,c,h, ^i'],
    ['… and photograph the memory.', 'i>>s, L0'],
    ['New ones begin from the photo.', 's>>a, s>>b, i:d'],
    ['But everything in the photo is THE SAME.', '+r, r:b'],
    ['And connections are long dead.', '+c, c:b'],
    ['Fetch those things anew after waking up.', '+h, r,c:g, L1'],
  ], 'SnapStart: { ApplyOn: PublishedVersions }\npublic void afterRestore(Context<? extends Resource> c) { pool.refresh(); }'),
  sc(`l Lambda × 1 /g || c $connections=1 || d <db> PostgreSQL: 200 /g || p RDS Proxy /g || y DynamoDB: HTTP /g || m at most 50 /h`, [
    ['Each environment holds a connection.', '-p,y,m, l>d'],
    ['A rush.', 'l=Lambda × 1000:h, c=1000:b'],
    ['200 are allowed.', 'l>d!, d:b'],
    ['Somebody in between who shares them out.', '+p, l>p, p>d, c=80:g, d:g'],
    ['Or cap the function.', '+m, m>l, L0'],
    ['Or a store without connections.', '+y, l>y'],
  ], 'ReservedConcurrentExecutions: 50'),
  sc(`c CPU 15 % ✓ /g || q queue: 200 000 /b || a autoscaler /h || t tasks: 2 /v || m messages per task /g`, [
    ['Keep the CPU at 60 percent?', '-m, c>a'],
    ['The service waits for a database. CPU: 15.', '^c'],
    ['The autoscaler: all quiet. The queue grows.', 'q:b, a:d'],
    ['Measure what is really waiting.', '+m, q>m, m>a, a:g, L0'],
    ['Ten tasks.', 'a>t, t=tasks: 10:g'],
    ['Queue empty.', 'q=queue: 0:g'],
  ], 'target tracking: ApproximateNumberOfMessagesVisible ÷ running tasks = 100'),
  sc(`l $Lambda per month=2 /g || f $Fargate per month=18 /h || n $calls=1 million
      x about 10 million /h`, [
    ['A million calls: two dollars.', '-x, ^l'],
    ['The task runs all the time: 18, no matter what.', '^f'],
    ['Five million.', 'n=5 million, l=9'],
    ['Ten million: the same.', 'n=10 million, l=19:h, +x'],
    ['A hundred million?', 'n=100 million, l=187:b, f=36:g'],
    ['Rare and jerky: function. Steady: container.', '^l,f'],
  ], '1M × 0.1 s × 1 GB × $0.0000167 = $1.67 + $0.20'),
  qa('Which place?', [['picture uploaded', 'Lambda', 'Now and then.'], ['REST; steady', 'ECS + Fargate', 'The usual one.'], ['40 services; own team', 'EKS', 'If you like it.'], ['3 h of calculating', 'Batch on Spot', 'May be interrupted.'], ['special things', 'EC2', 'All yours.']], 'Who patches? Who scales? What does an idle hour cost?'),
];

const data = [
  sc(`s shop /v
      a invoices: PDF /h || b orders + payments /h || c a million baskets /h || d price list /h
      a1 S3 /g || b1 PostgreSQL /g || c1 DynamoDB /g || d1 Valkey /g`, [
    ['Four kinds of data.', '-a1,b1,c1,d1, s~a, s~b, s~c, s~d'],
    ['Large files, written once.', 'a>>a1'],
    ['Things that belong together, with sums.', 'b>>b1'],
    ['One key, huge crowds.', 'c>>c1'],
    ['Read all the time, may be lost.', 'd>>d1'],
    ['One for everything works for a while. Then it does not.', '^b1'],
  ]),
  sc(`k key: invoices/2026/7.pdf /h || o %object;bytes=84 KB;type=pdf /g || f folders? /b || r rename = copy + delete /b || n change a part? No /b
      z three zones: 11 nines /g`, [
    ['A huge map: name to bytes.', '-f,r,n,z, k>o, L0'],
    ['Folders?', '+f'],
    ['There are none. The slash is just a character.', 'f:d, ^k'],
    ['Rename, or change in the middle: not possible.', '+r,n'],
    ['Write completely, read completely.', 'k>o'],
    ['In exchange it practically never gets lost.', '+z, o>z'],
  ], 's3.putObject(r -> r.bucket("invoices").key("2026/7.pdf"), RequestBody.fromFile(path));'),
  sc(`u user: 2 GB video /v || j your JVM /g || s S3 /g || p presigned URL: 10 min /h`, [
    ['Through your service: minutes, a thread, twice the traffic.', '-p, u>j!, j>s!, j:b'],
    ['Better: “May I upload?”', 'j:g, u>j'],
    ['Your service signs an address.', 'j>>p, L0'],
    ['Straight there.', 'p>u, u>s'],
    ['Only this file, only for ten minutes.', '^p'],
    ['Your JVM has seen not one byte of it.', '^j'],
  ], 'presigner.presignPutObject(b -> b.signatureDuration(ofMinutes(10)).putObjectRequest(r -> r.bucket("videos").key(id)))'),
  sc(`a Standard /g || b Infrequent Access: after 30 days /h || c Glacier: after 90 days /v || d deleted: after 10 years /d
      v versions: 3 2 1 /g || x public? closed /b || l old versions cost too /b`, [
    ['New: often read.', '-b,c,d,v,x,l, ^a'],
    ['Older: cheaper to keep.', 'a>>b, L0'],
    ['Archive: takes hours, costs almost nothing.', 'b>>c'],
    ['Gone.', 'c>>d'],
    ['Overwritten by mistake? The old version is still there.', '+v'],
    ['But keep an eye on it: they cost. And nothing is public by default.', '+l, +x'],
  ], 'lifecycle: 30 d → STANDARD_IA → 90 d → GLACIER → 3650 d → expire'),
  sc(`a AWS: patches; backup; replacement /g || y you: tables; indexes; queries /v || d <db> PostgreSQL /g
      p any second of the last 35 days /h || n new instance /g || x no shell; no superuser /b`, [
    ['The same PostgreSQL.', '-p,n,x, a>d, y>d'],
    ['Somebody else gets up at night.', '^a'],
    ['A slow query is still yours.', '^y'],
    ['Deleted something at 14:03?', 'd:b, +p'],
    ['Back to 14:02, on a NEW instance.', 'p>>n, L0'],
    ['In exchange you do not get onto the machine.', '+x'],
  ], 'aws rds restore-db-instance-to-point-in-time --restore-time 2026-12-24T14:02:00Z'),
  sc(`w writing /v || p <db> primary; AZ a /g || s <db> standby; AZ b /h || r <db> replica /v || q reports /v`, [
    ['Two that sound alike.', '-q, w>p'],
    ['Standby: every write waits for it.', 'p>s'],
    ['Primary dead: it takes over. About a minute.', 'p:b, w>s, s:g'],
    ['Reading from it? Normally not.', 'p:g, s:h'],
    ['Replica: follows a bit later, may be read.', 'p>r, +q, q>r'],
    ['Failure: standby. Load: replica.', '^s,r'],
  ]),
  sc(`w <cpu> writer /g || r1 <cpu> reader /v || r2 <cpu> reader /v
      a AZ a: 2 copies /g || b AZ b: 2 copies /g || c AZ c: 2 copies /g`, [
    ['Calculating and storing separated.', '-r1,r2, ^w'],
    ['Each block six times, in three zones.', 'w>a, w>b, w>c'],
    ['A reader: no copy of its own. It reads the same.', '+r1, r1>a'],
    ['Another one, in minutes.', '+r2, r2>b'],
    ['Writer dead: a reader becomes one, in half a minute.', 'w:b, r1:g, r1>a, r1>b'],
    ['Costs more. Worth it for large ones.', '^a,b,c'],
  ]),
  sc(`k partition key: ana /h || h hash /v
      p1 partition 1 /v || p2 partition 2 /g || p3 partition 3 /v
      i1 ana|12-20|42 €
      i2 ana|12-23|18 €
      x WHERE total > 40? reads EVERYTHING /b`, [
    ['The key decides where it lies.', '-i1,i2,x, k>h'],
    ['Always the same.', 'h>p2'],
    ['In there sorted.', '+i1,i2, L0'],
    ['“Ana, newest first”: one look. With a billion rows too.', 'k>h, h>p2, i20:g'],
    ['By something else?', '+x'],
    ['Then it has to go through everything. So keys first.', 'x:b'],
  ], 'PK = CUSTOMER#ana   SK = ORDER#2026-12-23'),
  sc(`q1 profile of ana /v || q2 her orders; newest first /v || q3 open orders of all /v
      t1 CUSTOMER#ana|PROFILE
      t2 CUSTOMER#ana|ORDER#2026-12-23
      t3 CUSTOMER#ana|ORDER#2026-12-20
      g second index: STATUS#OPEN /g`, [
    ['First write down the questions.', '-t1,t2,t3,g, ^q1,q2,q3'],
    ['Profile: one row.', '+t1, t11:g'],
    ['Orders under the SAME key, sorted by date.', '+t2,t3'],
    ['One question, one trip.', 't21,t31:g, L0'],
    ['The third goes across all customers.', '^q3'],
    ['For that a second index.', '+g, q3>g'],
  ], 'query: PK = CUSTOMER#ana AND begins_with(SK, "ORDER#")  ScanIndexForward = false'),
  sc(`e events of today /h || a partition 2026-12-24 /g || b partition 2 /d || c partition 3 /d
      l 1 000 writes per s per partition /b || s key: 2026-12-24#7 /g`, [
    ['The day as a key?', '-l,s, e>a'],
    ['Everybody writes to the same place.', 'e>a!, e>a!, a:b'],
    ['A partition can only take so much.', '+l, l>a!'],
    ['The others are bored.', '^b,c'],
    ['Add a number, 0 to 9.', '+s, l:d, e>a, e>b, e>c, a,b,c:g'],
    ['Reading: ask ten times and put together.', '^s'],
  ], '2026-12-24#0 … 2026-12-24#9'),
  sc(`a Ana /v || b Ben /v || s $stock=1 || c UPDATE … if stock > 0 /g || x ConditionalCheckFailed /b`, [
    ['One book. Both read: 1.', '-c,x, s>a, s>b'],
    ['Both write 0. Two sold!', 'a>s!, b>s!, s=0:b'],
    ['Put the condition into the change.', 's=1, +c, L0'],
    ['Ana: fulfilled.', 'a>c, c>s, s=0:g'],
    ['Ben: no longer.', 'b>c, c>>x!'],
    ['Without a lock.', '^c'],
  ], 'SET stock = stock - :one   ConditionExpression: stock > :zero'),
  sc(`j service /v || v Valkey: 0.3 ms /g || d <db> Aurora: 4 ms /h || x node away: empty /b || t TTL 5 min /h || s in the same VPC /v`, [
    ['Look here first.', '-x,t,s, j>v'],
    ['Not there: fetch it and put it in.', 'j>d, j>v'],
    ['Next one: 0.3 milliseconds.', 'j>v, v:g'],
    ['With an end.', '+t, t~v'],
    ['One day it is empty. Does the database survive that?', '+x, v:b, j>d!, d:b'],
    ['Never the only place for something important.', '^d'],
  ]),
  sc(`o orders /h || b baskets /h || p PDF /h || l price list /h || q search: “red shoe” /h
      o1 Aurora /g || b1 DynamoDB + TTL /g || p1 S3 /g || l1 in the JVM: 60 s /g || q1 OpenSearch /g`, [
    ['The shop, sorted.', '-o1,b1,p1,l1,q1, ^o,b,p,l,q'],
    ['Belongs together, moderate load.', 'o>>o1'],
    ['One key, peaks, gone after 30 days by itself.', 'b>>b1'],
    ['Files.', 'p>>p1'],
    ['Small and rarely changed: needs no server at all!', 'l>>l1'],
    ['Searching in text. Only when it is really needed.', 'q>>q1'],
  ]),
  qa('First question for each.', [['S3', 'any size', 'No part changed.'], ['Aurora', 'joins; sums', 'One node writes.'], ['DynamoDB', 'key known?', 'Otherwise no.'], ['Valkey', 'may it be lost?', 'Then yes.'], ['not sure?', 'PostgreSQL', 'Can do a lot.']], 'How is it found, how large, may it be lost, may it be old?'),
];

export default {
  'aws-foundations': lesson([Qn, 'Regions, AZs', 'Accounts', 'IAM words', 'Evaluation', 'Roles', 'Least privilege', 'VPC', 'Routes', 'Security groups', 'Two errors', 'By code', 'Metadata', R], found),
  'aws-compute': lesson([Qn, 'EC2', 'Buying', 'ECS', 'Fargate', 'JVM in a task', 'EKS', 'Lambda', 'Cold start', 'SnapStart', 'Databases', 'Scaling', 'What is cheaper?', 'Decision'], compute),
  'aws-data': lesson([Qn, 'S3 basics', 'Presigned URL', 'S3 in practice', 'RDS', 'Standby or replica', 'Aurora', 'DynamoDB', 'Key design', 'Hot partition', 'Conditions', 'ElastiCache', 'Choice', R], data),
  ...second,
};
