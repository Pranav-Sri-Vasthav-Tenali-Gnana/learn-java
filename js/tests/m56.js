export default {
'aws-foundations': [
  ['m', 'What is an availability zone?', ['A country', 'One or more data centres with own power and cooling inside a region', 'A subnet', 'A cache location'], 1, 'Several of them form a region.'],
  ['m', 'What happens to data in `eu-central-1` if you do nothing special?', ['It is copied worldwide', 'It moves to the cheapest region', 'It stays in that region', 'It is deleted after a year'], 2, 'Regions are independent of each other.'],
  ['m', 'Which decision has the highest priority in IAM?', ['An explicit Deny', 'The newest policy', 'An Allow of an administrator', 'A resource policy'], 0, 'It cannot be overruled by any Allow.'],
  ['m', 'No policy mentions the action. What is the result?', ['Allowed with a warning', 'Allowed for reading', 'A question to the owner', 'Denied (implicit deny)'], 3, 'Silence means no.'],
  ['m', 'What does a permissions boundary do?', ['It grants rights', 'It limits what other policies can grant', 'It encrypts policies', 'It names the region'], 1, 'Like an SCP it only cuts.'],
  ['m', 'What is needed for access from account A to a bucket in account B?', ['Only a policy in A', 'Only a bucket policy in B', 'An Allow on both sides', 'A VPC peering'], 2, 'Inside one account a single Allow would do.'],
  ['m', 'What does assuming a role give you?', ['Temporary credentials from STS', 'A password', 'A new user', 'A permanent access key'], 0, 'With a session token and an expiry.'],
  ['m', 'What does the trust policy of a role define?', ['What the role may do', 'Its price', 'Which network it uses', 'Who may assume it'], 3, 'The permissions stand in other policies.'],
  ['m', 'How should a Java service on ECS get its AWS credentials?', ['From application.yml', 'From its task role, found by the SDK', 'From a constant', 'From the image'], 1, '`S3Client.create()` needs no key.'],
  ['m', 'Why is `iam:PassRole` on `*` dangerous?', ['It deletes roles', 'It is slow', 'One can give a strong role to a machine one controls', 'It disables MFA'], 2, 'That is a way to become administrator.'],
  ['m', 'In how many AZs does a subnet lie?', ['Exactly one', 'Two', 'All of the region', 'As many as you like'], 0, 'So you create one subnet per zone and purpose.'],
  ['m', 'How many addresses of a `/24` subnet can you use in AWS?', ['256', '254', '250', '251'], 3, 'Five are reserved.'],
  ['m', 'What makes a subnet public?', ['Its name', 'A route for `0.0.0.0/0` to an internet gateway', 'A NAT gateway', 'A security group without rules'], 1, 'The route table alone decides.'],
  ['m', 'What does a NAT gateway allow?', ['Connections from the internet to private machines', 'Encryption', 'Connections from private subnets to the internet, not the reverse', 'DNS'], 2, 'It costs per hour and per gigabyte.'],
  ['m', 'How do you avoid NAT costs for traffic to S3 in the same region?', ['With a gateway endpoint', 'With a second NAT gateway', 'With compression', 'It is impossible'], 0, 'It is free and is an entry in the route table.'],
  ['m', 'What does “stateful” mean for a security group?', ['It stores passwords', 'It survives restarts', 'It counts packets', 'The answer to an allowed request may pass without its own rule'], 3, 'A network ACL needs a rule for the way back.'],
  ['m', 'What is the best source for the rule “5432 may come in” at the database?', ['0.0.0.0/0', 'The security group of the application', 'The address of the first instance', 'The internet gateway'], 1, 'Then new instances need no change.'],
  ['m', 'The SDK reports 403 AccessDenied. What do you already know?', ['The network is broken', 'The bucket does not exist', 'The request reached AWS, and IAM refused it', 'The JVM is too old'], 2, 'So look at identity and policies.'],
  ['m', 'What does IMDSv2 change?', ['It asks for a token by PUT first, so simple SSRF fails', 'It is faster', 'It encrypts disks', 'It needs an access key'], 0, 'A GET alone no longer gives the role credentials.'],
  ['m', 'What is the strongest border between production and test?', ['Different names', 'Different subnets', 'Different tags', 'Different AWS accounts'], 3, 'Rights in one mean nothing in the other.'],
  ['o', `boolean deny = true, allow = true;
System.out.println(deny ? "denied" : allow ? "allowed" : "denied");`, ['allowed', 'denied', 'true', 'nothing'], 1, 'The explicit deny is checked first.'],
  ['o', `for (int bits : new int[] {16, 24, 28})
    System.out.print((1 << (32 - bits)) - 5 + " ");`, ['65536 256 16 ', '65534 254 14 ', '65531 251 11 ', '65531 250 11 '], 2, 'Five addresses per subnet are reserved.'],
  ['o', `String arn = "arn:aws:s3:::invoices/2026/7.pdf";
String[] p = arn.split(":", 6);
System.out.println(p[2] + "|" + p[3] + "|" + p[5]);`, ['s3||invoices/2026/7.pdf', 's3|aws|invoices', 'aws|s3|invoices/2026/7.pdf', 's3|invoices/2026/7.pdf|'], 0, 'S3 ARNs have neither region nor account.'],
  ['o', `Set<String> policy = Set.of("s3:GetObject", "sqs:SendMessage");
Set<String> boundary = Set.of("s3:GetObject", "s3:PutObject");
Set<String> effective = new TreeSet<>(policy);
effective.retainAll(boundary);
System.out.println(effective);`, ['[s3:GetObject, s3:PutObject]', '[s3:GetObject, sqs:SendMessage]', '[]', '[s3:GetObject]'], 3, 'Only what both contain is effective: the boundary grants nothing.'],
  ['o', `String pattern = "s3:Get*";
for (String a : List.of("s3:GetObject", "s3:PutObject", "s3:GetBucketAcl"))
    System.out.print(a.matches(pattern.replace("*", ".*")) + " ");`, ['true false false ', 'true false true ', 'true true true ', 'false false false '], 1, 'The star also covers GetBucketAcl.'],
  ['o', `Map<String, String> routes = new LinkedHashMap<>();
routes.put("10.0.0.0/16", "local");
routes.put("0.0.0.0/0", "nat-1");
System.out.println(routes.get("0.0.0.0/0").startsWith("igw") ? "public" : "private");`, ['public', 'local', 'private', 'null'], 2, 'The default route goes to a NAT gateway, not an internet gateway.'],
  ['o', `Instant expires = Instant.parse("2026-12-23T10:00:00Z");
Instant now = Instant.parse("2026-12-23T09:57:00Z");
boolean renew = Duration.between(now, expires).compareTo(Duration.ofMinutes(5)) < 0;
System.out.println(renew);`, ['true', 'false', 'PT3M', 'an exception'], 0, 'Three minutes remain, less than the safety margin of five.'],
  ['o', `String[] instances = {"a", "a", "a"};
String failed = "a";
System.out.println(Arrays.stream(instances).filter(z -> !z.equals(failed)).count() + " of " + instances.length + " left");`, ['3 of 3 left', '2 of 3 left', '1 of 3 left', '0 of 3 left'], 3, 'Three copies in one zone are not highly available.'],
  ['o', `Map<String, String> error = Map.of("403", "IAM", "timed out", "network", "refused", "process");
System.out.println(error.get("timed out") + " " + error.getOrDefault("404", "?"));`, ['IAM ?', 'network ?', 'network null', 'process ?'], 1, 'A timeout points to security groups and routes.'],
  ['o', `double perGb = 0.045;
int gb = 20_000;
System.out.printf(Locale.ROOT, "NAT %.0f, endpoint %.0f%n", gb * perGb, gb * 0.0);`, ['NAT 90, endpoint 0', 'NAT 9000, endpoint 0', 'NAT 900, endpoint 0', 'NAT 900, endpoint 900'], 2, 'The gateway endpoint for S3 costs nothing per gigabyte.'],
  ['o', `long base = 10L << 24 | 0 << 16 | 16 << 8;
System.out.println((base >> 24 & 255) + "." + (base >> 16 & 255) + "." + (base >> 8 & 255) + "." + (base & 255));`, ['10.0.16.0', '10.16.0.0', '16.0.10.0', '10.0.0.16'], 0, 'Each part takes eight bits.'],
  ['o', `List<String> keys = List.of("AKIAEXAMPLE", "ASIAEXAMPLE");
for (String k : keys) System.out.print(k.startsWith("ASIA") ? "temporary " : "long-lived ");`, ['temporary long-lived ', 'temporary temporary ', 'long-lived long-lived ', 'long-lived temporary '], 3, 'ASIA marks credentials from STS, AKIA permanent ones.'],
  ['t', 'Design the network for a three-tier web application on AWS.', 'One VPC, for example 10.0.0.0/16, that overlaps with no other network of the company, spread over three availability zones. Per zone three subnets: public for the load balancer and the NAT gateway, private and large (/20) for the services, isolated for databases without a route to the internet.\nSecurity groups refer to each other: 443 from outside to the balancer, 8080 from its group to the services, 5432 from their group to the database. Gateway endpoints bring S3 and DynamoDB traffic past the NAT gateway. If a zone fails, the balancer uses the instances of the two others, and the database switches to its standby; so two zones must be able to carry the full load.'],
  ['t', 'How does IAM decide whether a call is allowed?', 'All policies that apply are collected: those of the identity, of the resource, and the outer limits (service control policies, permissions boundary, session policy). If any contains a matching explicit Deny, the answer is no. Then the outer limits must permit the action; they grant nothing themselves. After that one matching Allow is enough. If there is none, the implicit deny applies.\nFor access from another account, both the identity policy there and the resource policy here must allow the call. Conditions such as source network or MFA are part of the matching. So a Deny is suited to guard rails and cannot be cancelled by anybody with more Allows.'],
  ['t', 'Why roles instead of access keys?', 'An access key is a permanent password. It ends up in configuration files, Git histories, laptops and logs, nobody knows who uses it, and rotation is postponed. If it leaks, it works from anywhere until somebody notices.\nA role has no password. Whoever is named in its trust policy receives temporary credentials from STS, which expire after some hours. On EC2, ECS, EKS and Lambda, the platform provides them and the SDK renews them, so code and configuration contain nothing secret. Even a pipeline outside AWS gets a role through OIDC, limited to repository and branch. CloudTrail shows which role did what. What remains is to keep the rights of each role small.'],
  ['t', 'A new service gets AccessDenied from S3. How do you proceed?', 'First I read the full message: it names the principal, the action, the resource and usually the kind of policy that is missing or denies. Then I check who the service really is, with sts get-caller-identity from the same environment, because a forgotten environment variable or another profile often supplies a different identity.\nNext come the policies: is the action in the role’s policy, and does the resource fit (objects need `bucket/*`, listing needs the bucket itself)? Is there a Deny in the bucket policy or an SCP? With another account, both sides. With encryption by KMS, also `kms:Decrypt` on the key. I grant exactly the missing right instead of `*`, by a change in the infrastructure code.'],
  ['t', 'Compare security groups and network ACLs.', 'A security group is attached to a network interface, contains only allow rules and is stateful: the answer to an allowed connection passes automatically. Its source can be another group, so the rules describe the architecture independent of addresses. A network ACL applies to a whole subnet, has numbered allow and deny rules evaluated in order, and is stateless: you must also allow the way back on the high ports.\nIn practice I use groups for everything and leave the ACL at its default. ACLs are useful as a second wall, for example to block an address range quickly, or if a rule should apply to every machine in the subnet regardless of its groups.'],
  ['t', 'What is the difference between region, availability zone and edge location, and how do you use them for availability?', 'A region is an independent location with its own service endpoints and data. It consists of at least three availability zones: data centres that are separate in power, cooling and network but so near that synchronous replication works. Edge locations are many small sites near users for CloudFront and DNS.\nNormal high availability means several zones: at least two instances behind a load balancer, database with a standby in another zone, and enough capacity if one is missing. A second region protects against rare large failures or helps with latency on other continents, but costs money and brings asynchronous replication and conflicts. I decide on it by the required recovery time and loss of data, not by habit.'],
  ['t', 'What does least privilege mean in practice, and how do you get there?', 'Each identity gets just the actions on just the resources it needs. In reality you rarely know them in advance. I start with what the code does (read this bucket, send to this queue), run the tests and add what the error messages name. IAM Access Analyzer can generate a policy from CloudTrail records and shows rights that were not used for 90 days.\nEach service has its own role, not one for all. Wildcards for actions are avoided, and for resources limited by prefix or tag. Special care is needed for rights that lead to more rights: PassRole, creating policies, changing Lambda code. Boundaries and SCPs limit the damage from mistakes. And the policies are code, with reviews.'],
  ['t', 'How do you choose the address ranges of a VPC?', 'They must not overlap with networks that may be connected later: office, VPN, other VPCs, partner networks. So a company keeps a central list or uses IPAM. I choose a /16 per environment if there is enough space, and give the subnets of the applications /20, because containers on EKS usually take one address per pod.\nSubnets lie in one zone each, so I plan three equal blocks per purpose and leave space for a fourth. Load balancers and databases need little, a /24 is enough. A subnet cannot be enlarged later; you can only add another range to the VPC. If addresses are scarce, IPv6 or a separate range for pods helps.'],
  ['t', 'Explain how an SSRF hole can lead to stolen cloud data and how to prevent it.', 'With SSRF an attacker makes my server call a URL of their choice. On EC2 the metadata service at 169.254.169.254 answers such calls and gives out the temporary credentials of the instance role. With them, the attacker calls S3 from outside with all rights of the role. This happened to Capital One in 2019.\nSeveral layers help. In the code: allow only known target hosts, resolve and check addresses, no redirects to internal ones. On the machine: require IMDSv2, which needs a PUT and a header, and a hop limit of 1. In IAM: a role that may read only one bucket, with a condition on the VPC endpoint, so that the credentials are worthless outside. And GuardDuty reports role credentials used from foreign addresses.'],
  ['t', 'What do you set up first in a new AWS account?', 'The root user gets MFA and no access keys, and its mail address belongs to a group and not to one person. People sign in through IAM Identity Center with temporary credentials. A budget with an alarm protects from surprises, and CloudTrail records all API calls into a bucket in a separate account.\nThen come guard rails: block public access to S3 for the whole account, encryption of volumes by default, permitted regions through an SCP, IMDSv2 required. The default VPC is removed or left unused, and the network comes from code. Tags for service, team and environment are mandatory, so that costs can be assigned. With several accounts, Control Tower or an own Terraform module does all this in the same way everywhere.'],
  ['c', 'IAM decision', 'Write `class Iam` with a `record Rule(boolean allow, String action, String resource)` inside it and `static boolean allowed(List<Rule> rules, String action, String resource)`. In a rule, a `*` at the **end** of action or resource matches any rest; otherwise the text must be equal. A matching deny rule wins; without a matching allow rule the answer is false.', `import java.util.*;
class Iam {
    record Rule(boolean allow, String action, String resource) { }
    static boolean allowed(List<Rule> rules, String action, String resource) {
        for (Rule r : rules) if (r.action().equals(action) && r.resource().equals(resource)) return r.allow();
        return false;
    }
}`, `List<Iam.Rule> r = List.of(new Iam.Rule(true, "s3:*", "bucket/*"), new Iam.Rule(false, "s3:Delete*", "*"), new Iam.Rule(true, "sqs:Send", "orders"));
check(Iam.allowed(r, "s3:Get", "bucket/a"), "wildcard allow");
check(!Iam.allowed(r, "s3:DeleteObject", "bucket/a"), "deny wins although allow stands first");
check(!Iam.allowed(r, "s3:Get", "other/a"), "implicit deny for another resource");
check(Iam.allowed(r, "sqs:Send", "orders"), "exact match");
check(!Iam.allowed(r, "sqs:SendMessage", "orders"), "no star, no prefix match");
check(!Iam.allowed(List.of(), "a", "b"), "no rules");`, `import java.util.*;
class Iam {
    record Rule(boolean allow, String action, String resource) { }
    static boolean allowed(List<Rule> rules, String action, String resource) {
        boolean ok = false;
        for (Rule r : rules) {
            if (!like(r.action(), action) || !like(r.resource(), resource)) continue;
            if (!r.allow()) return false;
            ok = true;
        }
        return ok;
    }
    private static boolean like(String p, String s) {
        return p.endsWith("*") ? s.startsWith(p.substring(0, p.length() - 1)) : p.equals(s);
    }
}`],
  ['c', 'Is the address in the range?', 'Write `class Cidr` with `static boolean contains(String cidr, String ip)` for IPv4, e.g. `contains("10.0.16.0/20", "10.0.31.255")` → true. `/0` contains everything, `/32` exactly one address.', `class Cidr {
    static boolean contains(String cidr, String ip) {
        return ip.startsWith(cidr.substring(0, cidr.lastIndexOf('.')));
    }
}`, `check(Cidr.contains("10.0.16.0/20", "10.0.31.255"), "last address of the /20");
check(!Cidr.contains("10.0.16.0/20", "10.0.32.0"), "first address after it");
check(Cidr.contains("0.0.0.0/0", "203.0.113.9"), "everything");
check(Cidr.contains("192.168.1.7/32", "192.168.1.7"), "one address");
check(!Cidr.contains("192.168.1.7/32", "192.168.1.8"), "only one address");
check(Cidr.contains("200.0.0.0/8", "200.255.1.1"), "first part above 127");`, `class Cidr {
    static boolean contains(String cidr, String ip) {
        String[] p = cidr.split("/");
        int free = 32 - Integer.parseInt(p[1]);
        return num(p[0]) >> free == num(ip) >> free;
    }
    private static long num(String ip) {
        long v = 0;
        for (String s : ip.split("\\\\.")) v = v << 8 | Integer.parseInt(s);
        return v;
    }
}`],
  ['c', 'Which subnet is exposed?', 'Write `class Exposure` with a `record Subnet(String name, String defaultRoute, List<String> contents)` inside it and `static List<String> findings(List<Subnet> subnets)`: for every subnet whose `defaultRoute` starts with `igw-`, report each content except `alb` and `nat` as `name: content`, sorted. `defaultRoute` may be null (isolated).', `import java.util.*;
class Exposure {
    record Subnet(String name, String defaultRoute, List<String> contents) { }
    static List<String> findings(List<Subnet> subnets) {
        List<String> out = new ArrayList<>();
        for (Subnet s : subnets) if (s.name().startsWith("public")) for (String c : s.contents()) out.add(s.name() + ": " + c);
        return out;
    }
}`, `List<Exposure.Subnet> nets = List.of(
    new Exposure.Subnet("web", "igw-1", List.of("nat", "db", "alb")),
    new Exposure.Subnet("public-old", "nat-1", List.of("app")),
    new Exposure.Subnet("data", null, List.of("db")),
    new Exposure.Subnet("a", "igw-1", List.of("app")));
checkEq(List.of("a: app", "web: db"), Exposure.findings(nets), "the route counts, not the name");
checkEq(List.of(), Exposure.findings(List.of()), "nothing");`, `import java.util.*;
class Exposure {
    record Subnet(String name, String defaultRoute, List<String> contents) { }
    static List<String> findings(List<Subnet> subnets) {
        List<String> out = new ArrayList<>();
        for (Subnet s : subnets) {
            if (s.defaultRoute() == null || !s.defaultRoute().startsWith("igw-")) continue;
            for (String c : s.contents()) if (!c.equals("alb") && !c.equals("nat")) out.add(s.name() + ": " + c);
        }
        Collections.sort(out);
        return out;
    }
}`],
],
'aws-compute': [
  ['m', 'What do you still have to patch yourself with plain EC2?', ['The hypervisor', 'The operating system', 'The data centre', 'Nothing'], 1, 'With Fargate and Lambda, AWS takes care of it.'],
  ['m', 'What does the `g` in `m8g.large` mean?', ['GPU', 'General purpose', 'Graviton, an ARM processor', 'Gigabit network'], 2, 'Java bytecode runs there unchanged.'],
  ['m', 'Why are `t` instances risky for a loaded JVM?', ['They are throttled when their CPU credits run out', 'They have no network', 'Java does not start', 'They cannot be stopped'], 0, 'They are made for short bursts.'],
  ['m', 'How long before does AWS announce the end of a Spot instance?', ['A day', 'An hour', 'Not at all', 'Two minutes'], 3, 'Enough to finish a message and stop cleanly.'],
  ['m', 'What does an ECS **service** do?', ['It builds images', 'It keeps a number of tasks alive and replaces them on updates', 'It stores secrets', 'It is a firewall'], 1, 'A task alone is not restarted.'],
  ['m', 'What is the execution role of an ECS task for?', ['For the Java code', 'For the users', 'Pulling the image, reading secrets, writing logs', 'For autoscaling'], 2, 'The code itself uses the task role.'],
  ['m', 'What do you pay for with Fargate?', ['The requested CPU and memory per second', 'The CPU actually used', 'The number of requests', 'The size of the image'], 0, 'A task sized too big is paid in full.'],
  ['m', 'What is true of AWS App Runner since 30 April 2026?', ['It was renamed Lambda', 'It is free', 'It replaces ECS', 'It accepts no new customers'], 3, 'AWS recommends ECS Express Mode instead.'],
  ['m', 'Default heap of a JVM in a container with 2 GB and no options?', ['2 GB', 'About 512 MB', '1.5 GB', '64 MB'], 1, 'A quarter; set MaxRAMPercentage.'],
  ['m', 'Why does SIGTERM not reach Java with the shell form of ENTRYPOINT?', ['Docker filters it', 'Java ignores it', 'The shell is process 1 and does not pass it on', 'ECS sends SIGKILL at once'], 2, 'The JSON form makes Java process 1.'],
  ['m', 'When is EKS a good choice?', ['Many services and a team for the platform', 'One small service', 'For a nightly script', 'If nobody knows Kubernetes'], 0, 'Otherwise the effort for upgrades outweighs the benefit.'],
  ['m', 'How many events does one normal Lambda environment process at the same time?', ['As many as threads', '10', '1,000', 'One'], 3, 'Parallelism arises from more environments.'],
  ['m', 'Where does an SDK client belong in a Lambda class?', ['In handleRequest', 'In a field, created in the constructor', 'In the event', 'In /tmp'], 1, 'So it is reused by all calls of the environment.'],
  ['m', 'How do you get more CPU for a Lambda function?', ['A setting for CPU', 'A larger jar', 'More memory', 'More threads'], 2, 'CPU grows with memory: one vCPU at 1,769 MB.'],
  ['m', 'When does SnapStart run the init phase?', ['When a version is published', 'At each call', 'Every night', 'At the first call of a day'], 0, 'New environments start from the snapshot.'],
  ['m', 'What is a risk of SnapStart?', ['Higher latency', 'No Java 21', 'Longer deployments only', 'All environments share values created before the snapshot'], 3, 'Seeds, IDs and tokens must be renewed after the restore.'],
  ['m', 'What does reserved concurrency do?', ['It starts environments in advance', 'It limits and guarantees the parallelism of a function', 'It reserves EC2 machines', 'It reduces the price'], 1, 'Starting in advance is provisioned concurrency.'],
  ['m', 'A service waits mostly for a database. By which value should it **not** be scaled?', ['Latency', 'Requests per task', 'CPU', 'Waiting requests'], 2, 'CPU stays low although the service is overloaded.'],
  ['m', 'Which load fits Lambda best?', ['Irregular events that take seconds', 'Steady 500 requests per second', 'A job of three hours', 'A service with an 8 GB cache'], 0, 'Idle time costs nothing.'],
  ['m', 'What does RDS Proxy solve for Lambda?', ['Slow queries', 'Cold starts', 'Missing backups', 'Too many database connections'], 3, 'Many environments share few real connections.'],
  ['o', `int requests = 50, busy = 0, environments = 0;
for (int i = 0; i < requests; i++) { busy++; if (busy > environments) environments++; }
System.out.println(environments);`, ['1', '50', '49', '5'], 1, 'All are busy at the same time, so each request needs its own.'],
  ['o', `public class Main {
    private int calls;
    String handle(String e) { calls++; return e + calls; }
    public static void main(String[] args) {
        Main warm = new Main();
        System.out.println(warm.handle("a") + " " + warm.handle("b") + " " + new Main().handle("c"));
    }
}`, ['a1 b2 c1', 'a1 b1 c1', 'a1 b2 c3', 'a0 b1 c0'], 0, 'Fields survive in the same environment, a new one starts afresh.'],
  ['o', `Random snapshot = new Random(42);
long seed = 42;
int first = new Random(seed).nextInt(1000), second = new Random(seed).nextInt(1000);
System.out.println(first == second);`, ['false', 'depends on the run', 'true', 'an exception'], 2, 'Two environments restored with the same seed produce the same “random” numbers.'],
  ['o', `long memoryMb = 2048;
System.out.println(memoryMb / 4 + " " + memoryMb * 75 / 100);`, ['512 1024', '1024 1536', '2048 2048', '512 1536'], 3, 'Default heap a quarter, with MaxRAMPercentage=75 three quarters.'],
  ['o', `int waiting = 9_000, perSecond = 5, allowedSeconds = 300;
System.out.println((int) Math.ceil(waiting / (double) (perSecond * allowedSeconds)));`, ['5', '6', '30', '1800'], 1, 'Each task manages 1,500 messages in five minutes.'],
  ['o', `double perCall = 0.1 * 1 * 0.0000166667 + 0.0000002;
System.out.printf(Locale.ROOT, "%.2f%n", perCall * 1_000_000);`, ['1.87', '0.19', '18.67', '1.67'], 0, '1.67 dollars for time and 0.20 for a million requests.'],
  ['o', `String[] type = "m8g.2xlarge".split("\\\\.");
System.out.println(type[0].charAt(0) + " " + type[0].endsWith("g") + " " + type[1]);`, ['m false 2xlarge', 'm8g true 2xlarge', 'm true 2xlarge', '8 true xlarge'], 2, 'Family m, Graviton, size after the dot.'],
  ['o', `int max = 10;
int desired = 2;
for (int load : new int[] {4, 40, 400}) desired = Math.min(max, load / 4);
System.out.println(desired);`, ['100', '2', '1', '10'], 3, 'The maximum protects you from a runaway bill.'],
  ['o', `Map<String, Integer> limit = new TreeMap<>(Map.of("lambda", 15, "nightly job", 180));
System.out.println(limit.get("nightly job") <= limit.get("lambda") ? "Lambda" : "Fargate task");`, ['Lambda', 'Fargate task', 'null', '165'], 1, 'Lambda ends after 15 minutes.'],
  ['o', `List<String> failed = new ArrayList<>();
for (String id : List.of("m1", "m2", "m3"))
    try { if (id.equals("m2")) throw new IllegalStateException(); }
    catch (IllegalStateException e) { failed.add(id); }
System.out.println(failed);`, ['[m2]', '[m1, m2, m3]', '[m2, m3]', '[]'], 0, 'With the partial batch response only m2 comes back.'],
  ['o', `int environments = 1000, dbConnections = 200;
int reserved = Math.min(environments, dbConnections - 20);
System.out.println(reserved);`, ['1000', '200', '180', '820'], 2, 'Some connections are left for others.'],
  ['o', `int stopTimeout = 30, longestRequest = 45;
System.out.println(longestRequest > stopTimeout ? "killed" : "finished");`, ['finished', '15', 'true', 'killed'], 3, 'Raise stopTimeout (up to 120) or shorten the requests.'],
  ['t', 'Compare EC2, ECS on Fargate, EKS and Lambda for a Java team.', 'They differ in how much you look after. On EC2 you have full control and also patch the system, build images and replace machines. ECS on Fargate takes containers: a task definition, a service, no machines; it is simple and fits most REST services. EKS offers the whole Kubernetes ecosystem, but needs people for cluster upgrades, add-ons and nodes. Lambda runs a method per event and costs nothing when idle.\nI choose Lambda for irregular short events, Fargate for constantly running services, EKS if many teams share a platform, and EC2 for special requirements such as GPUs, kernel settings or licences. Cost follows load: steady load favours containers with a savings plan.'],
  ['t', 'What is a cold start and how do you reduce it for Java?', 'If no environment is free, Lambda creates one: get the code, start the JVM, load classes, run the constructor and possibly build the Spring context. This takes from one to several seconds; later calls reuse the environment. It occurs after deployments, after pauses and whenever parallelism grows.\nFirst I reduce work: small jar, few dependencies, no classpath scanning, a light HTTP client, clients created once. More memory also gives more CPU. SnapStart brings the most: it restores a snapshot of the initialised environment, provided nothing unique was created before. If even that is too slow, provisioned concurrency keeps environments ready for money. And I ask whether a constantly used service is better off in a container.'],
  ['t', 'Which pitfalls does SnapStart have, and how do you handle them?', 'All environments start with the same memory from the snapshot. Anything unique created in the init phase is then identical everywhere: seeds of java.util.Random, UUIDs, instance names. I create such things in the handler or use SecureRandom, which Lambda reseeds. Data also ages: tokens, passwords, cached configuration and DNS answers may be days old.\nNetwork connections opened before are dead after the restore. The CRaC hooks help: beforeCheckpoint closes them, afterRestore opens new ones and refreshes secrets. You can also use beforeCheckpoint to call important code paths, so that classes are loaded and compiled. SnapStart only applies to published versions, so the event source must point to an alias, and publishing takes minutes longer.'],
  ['t', 'How do you run a Spring Boot service on ECS Fargate properly?', 'The image contains a JRE and layers for dependencies and application, starts with the JSON form of ENTRYPOINT and does not run as root. The task gets at least 1 vCPU and memory by measurement, with MaxRAMPercentage at about 75. Secrets come from Secrets Manager through the task definition, rights through the task role.\nThe service runs at least two tasks in different zones behind a load balancer. The health check uses the readiness endpoint, with a grace period longer than the start. A deployment replaces tasks step by step, with the circuit breaker that rolls back automatically. On SIGTERM Spring finishes open requests; stopTimeout is longer than the slowest of them. Logs go to stdout, scaling follows requests per task or CPU, with a maximum.'],
  ['t', 'A Lambda function overloads the database at peak times. What do you do?', 'Lambda creates an environment per simultaneous event, and each opens a connection. A thousand events mean a thousand connections, which PostgreSQL cannot take. A larger pool in the function is pointless, because each environment handles only one event.\nI limit the parallelism: reserved concurrency, or the maximum concurrency of the SQS trigger, so that work waits in the queue instead of in the database. For synchronous calls RDS Proxy shares a small number of real connections; long transactions and session settings must be avoided there. I also check whether writes can be collected in batches. If the load is permanent, a container with a normal pool is simpler. DynamoDB would be an alternative, since it has no connections, but that is a decision about the data model.'],
  ['t', 'How do you scale workers that read from a queue?', 'CPU is a poor signal, since workers mostly wait for other systems. What matters is how long a message waits. I calculate the backlog per task: visible messages divided by running tasks. If a task manages five messages per second and five minutes of waiting are acceptable, it may have 1,500 waiting messages; this is the target value for target tracking.\nScaling out may be fast, scaling in slow, so that tasks do not come and go. The minimum may be 0 for rare work. The maximum follows from what the systems behind can take, for example the database. On scale-in, the worker receives SIGTERM, takes no new messages and finishes the current one within the stop timeout. In Kubernetes, KEDA does the same.'],
  ['t', 'How do you calculate whether Lambda or a container is cheaper?', 'Lambda costs per call: duration times memory in GB times the price per GB-second, plus a small price per request. A container costs per hour, whether used or not, and I need at least two for availability. So I set calls per month times price per call against the fixed amount and get a break-even point. With 1 GB and 100 ms it is at around 20 million calls per month, about seven per second.\nThe number depends strongly on duration and memory, so I measure both. Then come the additional costs: load balancer, NAT gateway, API Gateway, logs. And finally the working time: patches, scaling, on-call. For small and irregular loads Lambda nearly always wins, for steady ones the container, especially with a savings plan.'],
  ['t', 'Would you put an existing Spring Boot application into Lambda?', 'Usually not unchanged. It works with an adapter such as the AWS Serverless Java Container or Spring Cloud Function, and SnapStart brings the start below a second. But the application was built for long life: connection pools, caches, scheduled jobs and background threads. In Lambda, an environment is frozen between two calls, so background threads stand still, and caches exist once per environment.\nIt fits if the load is small and irregular, for instance an internal tool, and the application is stateless. Then I remove unnecessary starters and check the 15-minute and 6 MB limits. For steady load the container is cheaper and simpler. For new event functions I would write a plain handler with few dependencies, without a full Spring context.'],
  ['t', 'What are Savings Plans and Spot, and how do you combine them?', 'With a savings plan you commit to a certain spending per hour for one or three years and get a considerable discount on the usage up to this amount. The compute plan applies to EC2, Fargate and Lambda and regardless of region or instance type. Spot instances use free capacity at up to 90 % discount, but may be withdrawn with two minutes’ warning.\nI look at the usage of the last weeks: the part that is always there is covered by a savings plan, not more, as unused commitment is lost. Everything that can be interrupted runs on Spot, spread over several instance types and zones: queue workers, batch, CI. Peaks of the important services stay on demand. First, however, I reduce size and switch off unused things, otherwise I buy a discount on waste.'],
  ['t', 'What does the JVM have to know about its container, and what do you set?', 'It reads the limits of the cgroup: memory determines the default heap (a quarter) and the number of processors determines the collector, the GC threads, the JIT threads and the size of the common pool. With one processor JDK 25 chooses Serial, and availableProcessors returns 1, which surprises code with parallel streams.\nI set MaxRAMPercentage to about 75, since metaspace, thread stacks, code cache and direct buffers need the rest; if the container exceeds its memory it is killed without any Java exception. With less than one vCPU the start is slow because the JIT competes with the application. I choose the GC explicitly if it matters, watch RSS and not only heap, and check with a load test instead of copying values from another service.'],
  ['c', 'Decode the instance type', 'Write `class InstanceType` with `static String describe(String type)`: for `m8g.large` → `family=m generation=8 arm=true size=large`. The part before the dot has a family of one or more letters, a number, then optional letters; `arm` is true if these letters contain `g`. An invalid name → `IllegalArgumentException`.', `class InstanceType {
    static String describe(String type) {
        return "family=" + type.charAt(0) + " generation=" + type.charAt(1) + " arm=" + type.contains("g") + " size=" + type.substring(type.indexOf('.') + 1);
    }
}`, `checkEq("family=m generation=8 arm=true size=large", InstanceType.describe("m8g.large"), "Graviton");
checkEq("family=m generation=7 arm=false size=large", InstanceType.describe("m7i.large"), "the g in large does not count");
checkEq("family=r generation=8 arm=true size=4xlarge", InstanceType.describe("r8gd.4xlarge"), "with local disk");
checkEq("family=hpc generation=7 arm=false size=96xlarge", InstanceType.describe("hpc7a.96xlarge"), "long family");
boolean refused = false; try { InstanceType.describe("large"); } catch (IllegalArgumentException e) { refused = true; }
check(refused, "invalid name");`, `import java.util.regex.*;
class InstanceType {
    private static final Pattern P = Pattern.compile("([a-z]+)(\\\\d+)([a-z-]*)\\\\.(\\\\w+(?:-\\\\w+)?)");
    static String describe(String type) {
        Matcher m = P.matcher(type);
        if (!m.matches()) throw new IllegalArgumentException("not an instance type: " + type);
        return "family=" + m.group(1) + " generation=" + m.group(2) + " arm=" + m.group(3).contains("g") + " size=" + m.group(4);
    }
}`],
  ['c', 'Count the cold starts', 'Write `class Cold` with `static int starts(List<Integer> arrivals, int initMs, int callMs)`: arrival times in ms, sorted. An environment handles one event at a time and stays for ever. If none is free at the arrival, a new one starts (busy for `initMs + callMs`), otherwise a free one is used (busy for `callMs`). An environment whose work ends exactly at the arrival is free.', `import java.util.*;
class Cold {
    static int starts(List<Integer> arrivals, int initMs, int callMs) { return arrivals.isEmpty() ? 0 : 1; }
}`, `checkEq(0, Cold.starts(List.of(), 1000, 100), "no events");
checkEq(1, Cold.starts(List.of(0, 5000, 10000), 1000, 100), "one after another");
checkEq(3, Cold.starts(List.of(0, 1, 2), 1000, 100), "a rush");
checkEq(1, Cold.starts(List.of(0, 1100), 1000, 100), "free exactly in time");
checkEq(2, Cold.starts(List.of(0, 1099, 2300, 2301), 1000, 100), "two environments are reused");`, `import java.util.*;
class Cold {
    static int starts(List<Integer> arrivals, int initMs, int callMs) {
        PriorityQueue<Long> freeAt = new PriorityQueue<>();
        int cold = 0;
        for (int t : arrivals) {
            if (!freeAt.isEmpty() && freeAt.peek() <= t) { freeAt.poll(); freeAt.add((long) t + callMs); }
            else { cold++; freeAt.add((long) t + initMs + callMs); }
        }
        return cold;
    }
}`],
  ['c', 'How many tasks?', 'Write `class Scaler` with `static int desired(int waiting, int perSecondAndTask, int allowedWaitSeconds, int min, int max)`: tasks needed to work off `waiting` messages within the allowed time, rounded up, limited to `min`…`max`. If `perSecondAndTask` or `allowedWaitSeconds` is not positive → `IllegalArgumentException`. Beware of overflow.', `class Scaler {
    static int desired(int waiting, int perSecondAndTask, int allowedWaitSeconds, int min, int max) {
        return waiting / (perSecondAndTask * allowedWaitSeconds);
    }
}`, `checkEq(6, Scaler.desired(9000, 5, 300, 1, 20), "exact");
checkEq(7, Scaler.desired(9001, 5, 300, 1, 20), "rounded up");
checkEq(1, Scaler.desired(0, 5, 300, 1, 20), "minimum");
checkEq(20, Scaler.desired(1_000_000, 5, 300, 1, 20), "maximum");
checkEq(1, Scaler.desired(2_000_000_000, 100_000, 100_000, 1, 20), "no overflow");
boolean refused = false; try { Scaler.desired(1, 0, 300, 1, 20); } catch (IllegalArgumentException e) { refused = true; }
check(refused, "capacity 0");`, `class Scaler {
    static int desired(int waiting, int perSecondAndTask, int allowedWaitSeconds, int min, int max) {
        if (perSecondAndTask <= 0 || allowedWaitSeconds <= 0) throw new IllegalArgumentException("capacity must be positive");
        long perTask = (long) perSecondAndTask * allowedWaitSeconds;
        long need = (waiting + perTask - 1) / perTask;
        return (int) Math.max(min, Math.min(max, need));
    }
}`],
],
'aws-data': [
  ['m', 'What is a “folder” in S3?', ['A directory with rights', 'Only a common prefix of keys', 'A bucket', 'A disk'], 1, 'The slash is an ordinary character of the key.'],
  ['m', 'What happens when you “rename” an S3 object with the SDK?', ['Only the name changes', 'It is impossible to do in any way', 'You copy it and delete the old one', 'The bucket is copied'], 2, 'For a million objects that is a million copies.'],
  ['m', 'You overwrite an object and read it at once. What do you get?', ['The new content', 'The old content for some seconds', 'An error', 'Either, at random'], 0, 'S3 has been strongly consistent since December 2020.'],
  ['m', 'What does creating a presigned URL need?', ['A call to S3', 'A public bucket', 'A password from the user', 'Only a calculation with the credentials of the service'], 3, 'The rights of the signer apply when it is used.'],
  ['m', 'Who can use a presigned URL?', ['Only the user who asked for it', 'Anyone who has it, until it expires', 'Only administrators', 'Only your server'], 1, 'So keep the validity short.'],
  ['m', 'What often stays invisible in a bucket and costs money?', ['The bucket name', 'Tags', 'Incomplete multipart uploads', 'Listings'], 2, 'A lifecycle rule should abort them after some days.'],
  ['m', 'What does RDS **not** take over for you?', ['Optimising queries', 'Backups', 'Patches', 'Failover'], 0, 'A missing index stays missing.'],
  ['m', 'What characterises the classic Multi-AZ standby?', ['It answers read queries', 'It lags behind', 'It is in another region', 'It is updated synchronously and takes over on failure'], 3, 'For reading there are replicas.'],
  ['m', 'A user saves their address and sees the old one. The likely cause?', ['S3 is slow', 'The query went to a lagging read replica', 'The JVM is too old', 'The index is missing'], 1, 'Read your own writes from the primary.'],
  ['m', 'Why should the JVM not cache DNS names for ever?', ['It costs memory', 'DNS is insecure', 'After a failover the database name points to another address', 'JDBC forbids it'], 2, 'Set `networkaddress.cache.ttl` to a few seconds.'],
  ['m', 'What is special about Aurora’s architecture?', ['Replicas and primary share one distributed storage', 'It has no SQL', 'It stores data in S3 only', 'It needs no network'], 0, 'So replicas hardly lag, and failover is fast.'],
  ['m', 'What does DynamoDB use the partition key for?', ['Sorting the whole table', 'Encryption', 'As the name of the table', 'Its hash decides on which partition the item lies'], 3, 'So a query needs it.'],
  ['m', 'What do you pay for in a DynamoDB scan with a filter?', ['For the returned items', 'For all items read', 'Nothing', 'For the filter expression'], 1, 'The filter works only after the reading.'],
  ['m', 'What is a global secondary index?', ['A primary key', 'A backup in another region', 'A copy with other keys, updated asynchronously', 'A cache'], 2, 'Reading from it is always eventually consistent.'],
  ['m', 'Why is the date a bad partition key for events?', ['All writes of today hit one partition', 'Dates are too long', 'They cannot be sorted', 'It needs an index'], 0, 'One partition manages 1,000 write units per second.'],
  ['m', 'What does `attribute_not_exists(PK)` as a condition of a put achieve?', ['It deletes the item', 'It creates an index', 'It checks the schema', 'The item is only created if there is none with this key'], 3, 'That makes creation idempotent.'],
  ['m', 'What does DynamoDB’s TTL guarantee?', ['Deletion to the second', 'Deletion some time after the expiry, without write costs', 'A backup', 'A notification'], 1, 'Filter expired items when reading.'],
  ['m', 'What is Valkey?', ['A new SQL database', 'A client library', 'An open-source fork of Redis with the same protocol', 'A storage class'], 2, 'Lettuce and Jedis work without a change.'],
  ['m', 'Two Redis keys must be changed together in cluster mode. How?', ['A common hash tag such as `{cart:7}`', 'With a join', 'It works always', 'With a longer TTL'], 0, 'The tag puts them in the same slot.'],
  ['m', 'Which data does **not** belong in DynamoDB?', ['Sessions', 'Baskets', 'Device states', 'Data for free combinations of filters and reports'], 3, 'There are neither joins nor ad-hoc queries.'],
  ['o', `NavigableMap<String, Integer> p = new TreeMap<>(Map.of("ORDER#2026-01", 1, "ORDER#2026-02", 2, "PROFILE", 0));
System.out.println(p.subMap("ORDER#", "ORDER#~").size());`, ['3', '2', '1', '0'], 1, 'begins_with on the sort key is a range in a sorted partition.'],
  ['o', `NavigableSet<String> sk = new TreeSet<>(List.of("ORDER#9", "ORDER#10", "ORDER#11"));
System.out.println(sk.last());`, ['ORDER#9', 'ORDER#11', 'ORDER#10', 'an exception'], 0, 'Sort keys are compared as text: 9 is greater than 1. Pad with zeros.'],
  ['o', `int itemBytes = 9_000;
int strong = (int) Math.ceil(itemBytes / 4096.0);
System.out.println(strong + " " + strong / 2.0);`, ['2 1.0', '9 4.5', '3 1.5', '3 1'], 2, 'Rounded up to 4 KB blocks; eventually consistent reading costs half.'],
  ['o', `int stock = 1;
int a = stock, b = stock;
stock = a - 1;
stock = b - 1;
System.out.println(stock + ", sold 2");`, ['-1, sold 2', '1, sold 2', 'an exception', '0, sold 2'], 3, 'The lost update: two sold although only one was there.'],
  ['o', `int stock = 1, sold = 0;
for (int i = 0; i < 2; i++) if (stock >= 1) { stock -= 1; sold++; }
System.out.println(stock + " " + sold);`, ['-1 2', '0 1', '0 2', '1 0'], 1, 'With the condition inside the write the second one is refused.'],
  ['o', `Map<String, String> bucket = new TreeMap<>(Map.of("a/1", "x", "a/b/2", "y", "ab", "z"));
System.out.println(bucket.keySet().stream().filter(k -> k.startsWith("a/")).toList());`, ['[a/1, a/b/2]', '[a/1]', '[a/1, a/b/2, ab]', '[a/b/2]'], 0, 'A prefix finds “subfolders” too.'],
  ['o', `Map<String, Integer> writes = new TreeMap<>();
for (int i = 0; i < 1000; i++) writes.merge("day#" + i % 4, 1, Integer::sum);
System.out.println(writes);`, ['{day=1000}', '{day#0=1000, day#1=1000, day#2=1000, day#3=1000}', '{day#0=250, day#1=250, day#2=250, day#3=250}', '{day#0=4, day#1=4, day#2=4, day#3=4}'], 2, 'Four shards carry a quarter each.'],
  ['o', `long expires = Instant.parse("2026-12-23T00:00:00Z").getEpochSecond();
long now = Instant.parse("2026-12-23T00:00:01Z").getEpochSecond();
boolean stillStored = true;
System.out.println(stillStored && expires > now ? "valid" : "expired");`, ['valid', 'true', '1', 'expired'], 3, 'TTL deletes late, so the reader checks as well.'],
  ['o', `double gb = 1000;
System.out.printf(Locale.ROOT, "%.0f vs %.0f%n", gb * 0.023, gb * 0.00099);`, ['23 vs 10', '23 vs 1', '230 vs 1', '2 vs 0'], 1, 'Standard against Deep Archive, dollars per month for a terabyte.'],
  ['o', `List<Integer> primary = new ArrayList<>(List.of(1, 2)), replica = new ArrayList<>(primary);
primary.add(3);                 // not yet replicated
System.out.println(replica.contains(3) + " " + primary.contains(3));`, ['false true', 'true true', 'false false', 'true false'], 0, 'An asynchronous copy lags behind.'],
  ['o', `Map<String, Integer> cache = new HashMap<>();
int dbCalls = 0;
for (int i = 0; i < 5; i++) { if (!cache.containsKey("p")) { dbCalls++; cache.put("p", 10); } if (i == 2) cache.clear(); }
System.out.println(dbCalls);`, ['1', '5', '2', '3'], 2, 'The cache was emptied once, so there is one more call.'],
  ['o', `Map<String, Integer> version = new HashMap<>(Map.of("item", 5));
int read = 5;
version.put("item", 6);        // somebody else was faster
System.out.println(version.replace("item", read, read + 1));`, ['true', '6', 'null', 'false'], 3, 'replace(key, old, new) works like a condition on the version.'],
  ['t', 'When do you choose DynamoDB, when PostgreSQL?', 'DynamoDB fits when the access patterns are known and go through keys: sessions, baskets, devices, orders of a customer. It then has constant latency of a few milliseconds at any size, needs no connections, no patches, and scales by itself. The price is modelling: the keys are built from the queries, there are no joins, aggregations or free filters, and a new kind of question may need an index and a migration.\nPostgreSQL fits if data is related, reports are needed, requirements still change or transactions over many rows occur. One instance carries far more than most services ever need. So I start relational, and move single areas to DynamoDB if load, growth or operation speak for it. I would not use DynamoDB as an “easier SQL”.'],
  ['t', 'What is the difference between Multi-AZ and read replicas?', 'Multi-AZ serves availability. The standby in another zone receives every change synchronously; a commit is confirmed only when both have it. If the primary fails, the DNS name switches to the standby within one to two minutes, without loss of confirmed data. In the classic form it answers no queries.\nRead replicas serve performance. They receive changes asynchronously, take read queries, and can lie in other regions. They lag behind, so a user may not see their own change. Promoting one to primary is possible but can lose data. In the application I direct read-only transactions to replicas where stale data is acceptable, and after writing I read from the primary. Aurora combines both, as its replicas use the same storage and also serve as failover targets.'],
  ['t', 'How do you design a DynamoDB table?', 'I begin with a list of the access patterns with frequency and size: profile by customer, orders of a customer by date, order with items, open orders per shop. From this come the keys: partition key for what is always known, sort key for order and ranges, for example CUST#7 and ORDER#2026-12-23#991. Things read together lie under the same partition key, so that one query is enough.\nPatterns that do not fit get a global secondary index, as few as possible. I check whether keys distribute the load; date or status alone create hot partitions. Dates are ISO text and numbers have leading zeros, because sorting is by characters. For consistency I use conditions, versions and transactions. If the list of patterns is open-ended, I choose another database.'],
  ['t', 'What is a hot partition, and what helps?', 'DynamoDB distributes items by the hash of the partition key. One partition can take 1,000 write units and 3,000 read units per second. If most requests go to one key, for example today’s date or a very popular product, this partition is throttled although the table as a whole has capacity.\nThe first remedy is a better key with many evenly used values. If it must be this one, I divide it: a suffix from 0 to 9 spreads the writes over ten keys, and reading asks all ten and adds them up. For hot reads a cache helps. Adaptive capacity in DynamoDB isolates hot items automatically, but cannot exceed the limit for a single one. Contributor Insights shows which keys are affected. In the client, retries with backoff and jitter bridge short peaks.'],
  ['t', 'How do you implement the upload of large files?', 'The browser asks my service for permission. The service checks the user, type and size, chooses a key itself (a UUID, not the file name) and signs a PUT for a few minutes. The browser uploads directly to S3, so my JVM neither holds bytes nor threads. From about 100 MB I use multipart upload: parts in parallel, and only failed parts are repeated.\nThe size cannot be limited reliably with a simple PUT URL unless the length is signed; a presigned POST with a policy can do it. After the upload an S3 event starts the processing: check the content type by the bytes, virus scan, then move it from the quarantine prefix to the final one. The bucket is private; downloads get presigned URLs or go through CloudFront. A lifecycle rule removes abandoned uploads.'],
  ['t', 'What happens in your application during a database failover, and how do you prepare?', 'The primary disappears, open connections break or hang, and after some seconds up to two minutes the DNS name points to the new one. Running transactions are lost and must be repeated by the application. Problems arise if the JVM caches the old address, if sockets wait without a timeout, or if the pool keeps handing out dead connections.\nSo I set connect and socket timeouts in the driver, a short DNS cache, and maxLifetime and validation in HikariCP. Requests fail quickly with 503 instead of blocking all threads; idempotent operations are retried with backoff. The AWS JDBC wrapper recognises the new primary from the cluster topology without waiting for DNS. The liveness probe must not check the database, or all instances restart at the same time. And I trigger a failover in the test environment regularly.'],
  ['t', 'How do you prevent overselling the last item?', 'The error arises from read, check, write as separate steps: two requests read stock 1 and both write 0. The check has to be part of the write. In DynamoDB this is an UpdateItem with SET stock = stock - :n and the condition stock >= :n; the second one receives ConditionalCheckFailedException, and I answer “sold out”. In SQL it is UPDATE … SET stock = stock - 1 WHERE id = ? AND stock >= 1 and a look at the number of changed rows.\nIf order and stock have to change together, I use a transaction (TransactWriteItems or a database transaction). For retries, the request also needs an idempotency key, so that a repeated call does not deduct twice. For very popular items, reservations with an expiry or a queue per item reduce the conflicts.'],
  ['t', 'The S3 bill grows although the amount of data hardly changes. What do you check?', 'First Cost Explorer by usage type: is it storage, requests or data transfer? With storage I look at S3 Storage Lens for old versions and incomplete multipart uploads; both do not show up in a normal listing. A lifecycle rule for noncurrent versions and aborted uploads solves this.\nMany requests often come from tiny objects, frequent listings or a service that polls. Then I combine small files, use events instead of listing and cache metadata. With transfer, the question is where to: to the internet, CloudFront is cheaper; through a NAT gateway, a gateway endpoint removes the fee; into another region, processing should move to the data. Also check whether small objects were moved to a cheaper class: there is a minimum size and a minimum duration, so it can become more expensive.'],
  ['t', 'How do you use ElastiCache correctly from a Spring application?', 'As a cache-aside: look in the cache, otherwise database, then store with a TTL. With Spring Cache this is @Cacheable with a RedisCacheManager; the TTL is set per cache with some random spread, so that not all entries expire together. I store JSON instead of Java serialisation and put a version into the key prefix, so that a deployment does not read incompatible data.\nTimeouts are short, about 200 ms, and a CacheErrorHandler turns failures into misses, so that the page works slowly without the cache. Replicas lie in another zone with automatic failover. I watch hit rate, evictions, memory and connections. In cluster mode, keys used together need a hash tag. And I check with an empty cache whether the database survives; if not, I need request collapsing or warming up.'],
  ['t', 'How do you get changes from DynamoDB or RDS to other systems reliably?', 'Writing to the database and then sending a message can fail in between, so that one of the two is missing. With DynamoDB, Streams solve it: each change is recorded in order per key for 24 hours, and a Lambda function or EventBridge Pipes passes it on. Only one write is made, and the event follows from it.\nWith RDS or Aurora I use an outbox table: change and event are stored in the same transaction, and a poller or Debezium reads the log and publishes to SNS or Kafka. In both cases delivery is at least once, so consumers must recognise duplicates by an event ID. I send my own event format, not the raw row, so that the table can change. Failed records go to a dead-letter queue, otherwise one bad record blocks its shard.'],
  ['c', 'Sort keys that sort', 'Write `class Keys` with `static String order(java.time.LocalDate date, int number)`: `ORDER#2026-03-07#000042` (number with six digits), so that the order of the texts is by date and then by number. Negative numbers or more than six digits → `IllegalArgumentException`.', `class Keys {
    static String order(java.time.LocalDate date, int number) { return "ORDER#" + date + "#" + number; }
}`, `LocalDate d = LocalDate.of(2026, 3, 7);
checkEq("ORDER#2026-03-07#000042", Keys.order(d, 42), "format");
check(Keys.order(d, 9).compareTo(Keys.order(d, 10)) < 0, "9 before 10");
check(Keys.order(d, 999_999).compareTo(Keys.order(d.plusDays(1), 0)) < 0, "date first");
int refused = 0;
for (int n : new int[] {-1, 1_000_000}) try { Keys.order(d, n); } catch (IllegalArgumentException e) { refused++; }
checkEq(2, refused, "outside the range");`, `class Keys {
    static String order(java.time.LocalDate date, int number) {
        if (number < 0 || number > 999_999) throw new IllegalArgumentException("number: " + number);
        return "ORDER#%s#%06d".formatted(date, number);
    }
}`],
  ['c', 'Counter with shards', 'Write `class ShardedCounter` with the constructor `ShardedCounter(int shards)`, `void add(String day, int random)` (writes to the key `day#s` with `s` = random modulo shards, never negative), `long total(String day)` (sum over all shards) and `int hottest(String day)` (writes on the fullest shard, 0 if none).', `import java.util.*;
class ShardedCounter {
    final Map<String, Integer> table = new HashMap<>();
    ShardedCounter(int shards) { }
    void add(String day, int random) { table.merge(day, 1, Integer::sum); }
    long total(String day) { return table.getOrDefault(day, 0); }
    int hottest(String day) { return table.getOrDefault(day, 0); }
}`, `ShardedCounter c = new ShardedCounter(4);
for (int i = 0; i < 100; i++) c.add("mon", i);
checkEq(100L, c.total("mon"), "nothing is lost");
checkEq(25, c.hottest("mon"), "spread over four");
c.add("tue", -7);
checkEq(1L, c.total("tue"), "negative random number");
checkEq(0L, c.total("wed"), "no writes");
checkEq(0, c.hottest("wed"), "no writes, no hot shard");`, `import java.util.*;
class ShardedCounter {
    private final Map<String, Integer> table = new HashMap<>();
    private final int shards;
    ShardedCounter(int shards) { this.shards = shards; }
    void add(String day, int random) { table.merge(day + "#" + Math.floorMod(random, shards), 1, Integer::sum); }
    long total(String day) {
        long sum = 0;
        for (int s = 0; s < shards; s++) sum += table.getOrDefault(day + "#" + s, 0);
        return sum;
    }
    int hottest(String day) {
        int max = 0;
        for (int s = 0; s < shards; s++) max = Math.max(max, table.getOrDefault(day + "#" + s, 0));
        return max;
    }
}`],
  ['c', 'Read capacity', 'Write `class Capacity` with `static double readUnits(int itemBytes, boolean strong)`: DynamoDB reads in blocks of 4,096 bytes, rounded up, at least one block. A strongly consistent read costs 1 unit per block, an eventually consistent one 0.5. And `static double scanUnits(List<Integer> itemBytes, boolean strong)`: a scan adds up the sizes **first** and rounds up once (0 for an empty list).', `import java.util.*;
class Capacity {
    static double readUnits(int itemBytes, boolean strong) { return itemBytes / 4096; }
    static double scanUnits(List<Integer> itemBytes, boolean strong) { return itemBytes.stream().mapToDouble(b -> readUnits(b, strong)).sum(); }
}`, `checkEq(1.0, Capacity.readUnits(100, true), "one block at least");
checkEq(1.0, Capacity.readUnits(4096, true), "exactly one block");
checkEq(1.5, Capacity.readUnits(9000, false), "three blocks, half the price");
checkEq(1.0, Capacity.scanUnits(Collections.nCopies(40, 100), true), "40 small items fit into one block");
checkEq(1.0, Capacity.scanUnits(List.of(4000, 4000), false), "two blocks, half the price");
checkEq(0.0, Capacity.scanUnits(List.of(), true), "nothing read");`, `import java.util.*;
class Capacity {
    static double readUnits(int itemBytes, boolean strong) { return units(Math.max(1, itemBytes), strong); }
    static double scanUnits(List<Integer> itemBytes, boolean strong) {
        long sum = 0;
        for (int b : itemBytes) sum += b;
        return units(sum, strong);
    }
    private static double units(long bytes, boolean strong) {
        long blocks = (bytes + 4095) / 4096;
        return strong ? blocks : blocks / 2.0;
    }
}`],
],
'aws-messaging': [
  ['m', 'What happens to an SQS message when a worker receives it?', ['It is deleted', 'It becomes invisible for the visibility timeout', 'It is copied to S3', 'It is locked for ever'], 1, 'It comes back if it is not deleted in time.'],
  ['m', 'What delivery does a standard queue promise?', ['Exactly once', 'At most once', 'At least once', 'In order'], 2, 'So duplicates have to be harmless.'],
  ['m', 'How large can an SQS message be?', ['1 MiB', '64 KB', '10 MB', 'Unlimited'], 0, 'Larger payloads go to S3, the message holds the key.'],
  ['m', 'What does long polling save?', ['Memory', 'Duplicates', 'The DLQ', 'Empty requests, and thus cost and latency'], 3, 'The request waits up to 20 seconds for a message.'],
  ['m', 'Work takes up to 90 seconds, the visibility timeout is 30. What happens?', ['The message is lost', 'Several workers process the same message', 'SQS waits', 'The worker is stopped'], 1, 'It becomes visible again after 30 seconds.'],
  ['m', 'What does `maxReceiveCount` control?', ['Messages per call', 'Number of workers', 'After how many attempts a message goes to the dead-letter queue', 'Retention'], 2, 'It is part of the redrive policy.'],
  ['m', 'What does a dead-letter queue need at the very least?', ['An alarm', 'A Lambda function', 'FIFO order', 'Encryption with an own key'], 0, 'Otherwise nobody learns of the lost work.'],
  ['m', 'What is a good key for recognising duplicates?', ['The SQS MessageId', 'The time of receipt', 'The receipt handle', 'A business ID set by the producer, such as the event ID'], 3, 'If the producer sends twice, the MessageIds differ.'],
  ['m', 'What does a FIFO queue keep in order?', ['All messages world-wide', 'Messages of the same message group', 'Messages of one worker', 'Only messages under 1 KB'], 1, 'Different groups run in parallel.'],
  ['m', 'What if all messages of a FIFO queue have the same group?', ['Higher throughput', 'An error', 'Only one batch is processed at a time', 'Duplicates'], 2, 'The next ones wait until the previous ones are finished.'],
  ['m', 'What does SNS do with a message if nobody is subscribed?', ['It is gone', 'It keeps it for 4 days', 'It sends it to a DLQ', 'It returns an error'], 0, 'A topic stores nothing.'],
  ['m', 'Why put an SQS queue between SNS and each service?', ['SNS can only do SQS', 'It is cheaper than nothing', 'For encryption', 'Each service has its own buffer, speed and retries'], 3, 'If one is down, its messages wait without disturbing the others.'],
  ['m', 'What does “raw message delivery” do?', ['It disables filters', 'The original body arrives without the SNS envelope', 'It compresses', 'It sends binary data'], 1, 'Otherwise your JSON sits as text inside another JSON.'],
  ['m', 'Which feature does EventBridge have that SNS lacks?', ['Several recipients', 'Encryption', 'Archive and replay of events', 'SQS as a target'], 2, 'Also the scheduler and a schema registry.'],
  ['m', 'When do you prefer Kafka (MSK) to SQS?', ['If several consumers need the same history with replay', 'If mails are to be sent', 'If there is little traffic', 'If each message needs its own retry'], 0, 'A log keeps messages, a queue deletes them after the work.'],
  ['m', 'Which figure is the best alarm for a queue?', ['Messages sent', 'Average message size', 'Number of queues', 'Age of the oldest message'], 3, 'It says directly how late you are.'],
  ['m', 'A Lambda with an SQS trigger throws an exception for one of ten messages. What happens without partial batch response?', ['Only that one returns', 'All ten return', 'None returns', 'The queue is stopped'], 1, 'Return `batchItemFailures` to avoid it.'],
  ['m', 'What does deduplication of a FIFO queue protect from?', ['A crash of the worker', 'Double processing in general', 'The producer sending the same thing twice within five minutes', 'Old messages'], 2, 'The worker must still be idempotent.'],
  ['m', 'What does the transactional outbox solve?', ['Saving data and sending an event together', 'Slow queries', 'The order of a queue', 'Large messages'], 0, 'Both are written in one database transaction.'],
  ['m', 'The queue grows because the database behind the workers is overloaded. What is wrong?', ['Fixing the database', 'Limiting workers', 'Waiting', 'Starting many more workers'], 3, 'That makes the overload worse.'],
  ['o', `int timeout = 30, work = 45;
System.out.println(work > timeout ? (work - 1) / timeout + 1 + " workers" : "1 worker");`, ['1 worker', '2 workers', '3 workers', '45 workers'], 1, 'After 30 seconds a second one takes the still unfinished message.'],
  ['o', `Deque<String> q = new ArrayDeque<>(List.of("a", "bad", "c"));
List<String> dlq = new ArrayList<>();
Map<String, Integer> n = new HashMap<>();
while (!q.isEmpty()) {
    String m = q.poll();
    if (!m.equals("bad")) continue;
    if (n.merge(m, 1, Integer::sum) == 3) dlq.add(m); else q.add(m);
}
System.out.println(dlq + " after " + n.get("bad"));`, ['[bad] after 3', '[] after 3', '[bad] after 1', '[a, bad, c] after 3'], 0, 'Three attempts, then the dead-letter queue.'],
  ['o', `Set<String> done = new HashSet<>();
int mails = 0;
for (String id : List.of("e1", "e2", "e1", "e1")) if (done.add(id)) mails++;
System.out.println(mails);`, ['4', '1', '2', '3'], 2, 'add returns false for known IDs.'],
  ['o', `int balance = 100;
for (int delivery = 0; delivery < 2; delivery++) balance -= 10;
String status = "NEW";
for (int delivery = 0; delivery < 2; delivery++) status = "PAID";
System.out.println(balance + " " + status);`, ['90 PAID', '80 NEW', '100 PAID', '80 PAID'], 3, 'Setting is idempotent, subtracting is not.'],
  ['o', `Map<String, List<String>> groups = new TreeMap<>();
for (String m : List.of("o1:placed", "o2:placed", "o1:paid", "o2:cancelled"))
    groups.computeIfAbsent(m.split(":")[0], k -> new ArrayList<>()).add(m.split(":")[1]);
System.out.println(groups);`, ['{o1=[placed, placed], o2=[paid, cancelled]}', '{o1=[placed, paid], o2=[placed, cancelled]}', '{o1=[paid, placed], o2=[cancelled, placed]}', '{o1=[placed], o2=[placed]}'], 1, 'Order is kept within each message group.'],
  ['o', `int requestsPerDayShort = 86_400 * 10, requestsPerDayLong = 86_400 / 20;
System.out.println(requestsPerDayShort + " vs " + requestsPerDayLong);`, ['864000 vs 4320', '86400 vs 4320', '864000 vs 20', '4320 vs 864000'], 0, 'An empty queue: polling every 100 ms against long polling of 20 s.'],
  ['o', `List<String> queues = List.of("mail", "stock", "stats");
int published = 5, delivered = 0;
for (int i = 0; i < published; i++) for (String q : queues) delivered++;
System.out.println(delivered);`, ['5', '3', '15', '8'], 2, 'A fan-out creates one copy per queue.'],
  ['o', `List<String> readers = List.of("mail", "stock");
Map<String, Integer> got = new TreeMap<>();
for (int i = 0; i < 4; i++) got.merge(readers.get(i % 2), 1, Integer::sum);
System.out.println(got);`, ['{mail=4, stock=4}', '{mail=4}', '{mail=1, stock=1}', '{mail=2, stock=2}'], 3, 'Two different services on one queue each get only a part.'],
  ['o', `Map<String, Object> event = Map.of("type", "placed", "total", 800);
boolean fraud = "placed".equals(event.get("type")) && (int) event.get("total") > 1000;
System.out.println(fraud ? "delivered" : "filtered");`, ['delivered', 'filtered', 'an exception', 'null'], 1, 'All conditions of a filter policy must be met.'],
  ['o', `Instant sent = Instant.parse("2026-12-23T08:00:00Z"), now = Instant.parse("2026-12-23T08:07:00Z");
long age = Duration.between(sent, now).toSeconds();
System.out.println(age > 300 ? "ALARM " + age : "ok");`, ['ALARM 420', 'ok', 'ALARM 7', 'ALARM 300'], 0, 'Seven minutes are 420 seconds.'],
  ['o', `List<Integer> batch = List.of(1, 2, 3, 4);
List<Integer> failed = List.of(3);
List<Integer> delete = new ArrayList<>(batch);
delete.removeAll(failed);
System.out.println(delete);`, ['[1, 2, 3, 4]', '[3]', '[1, 2, 4]', '[]'], 2, 'Only successful messages are deleted.'],
  ['o', `List<String> log = List.of("e0", "e1", "e2", "e3");
Map<String, Integer> offset = new TreeMap<>(Map.of("mail", 4, "stats", 1));
System.out.println(log.subList(offset.get("stats"), log.size()));`, ['[e0, e1, e2, e3]', '[]', '[e1]', '[e1, e2, e3]'], 3, 'In a log each consumer has its own position; nothing is deleted.'],
  ['t', 'SQS or Kafka: how do you decide?', 'I look at what a message is. If it is a task that somebody has to do once, a queue fits: any number of workers, retry and dead-letter queue per message, no partitions, nothing to operate and no costs when idle. If it is an event in a history that several consumers read independently, perhaps again from last week, a log such as Kafka fits.\nFurther criteria: order per key at high throughput and stream processing speak for Kafka; very uneven processing times speak for SQS, because one slow message does not block a partition. Operation and price matter: MSK costs a few hundred dollars a month even without traffic and needs knowledge. For three services that send notifications, SNS with SQS is enough. Both deliver at least once in practice, so consumers must be idempotent in either case.'],
  ['t', 'Explain the visibility timeout and how to choose it.', 'When a worker receives a message, SQS hides it from others for the duration of the visibility timeout. If the worker deletes it in time, it is gone. If the worker crashes, the message becomes visible again after the timeout, and another one takes it over. So this is the mechanism for repeating work without a connection between queue and worker.\nIf the timeout is too short, two workers process the same message. If it is too long, repetition after a crash takes a long time. I choose it clearly above the 99.9th percentile of the processing time, including time in a local batch, since the clock runs from receiving. For work of very different length, the worker extends it regularly. With Lambda, six times the function timeout is recommended. And because duplicates remain possible, processing is idempotent.'],
  ['t', 'How do you achieve “exactly once”?', 'Exactly-once delivery over a network does not exist in general: the confirmation can be lost, and then the sender has to choose between repeating and giving up. Queues choose repeating, so at least once. What I can achieve is that the effect occurs once.\nFor that every event has a business ID. In the same database transaction as the change, the worker inserts this ID into a table with a unique constraint. If it exists already, the change is skipped and the message deleted. For external calls I pass the ID on as an idempotency key, for example to the payment provider. Where possible I choose operations that are idempotent by nature: set a state instead of changing by a difference. FIFO queues filter duplicates from the producer for five minutes, which is a help but does not replace this.'],
  ['t', 'What belongs to a properly configured SQS queue?', 'A visibility timeout longer than the slowest processing; long polling of 20 seconds; a dead-letter queue with maxReceiveCount of 3 to 5 and a retention of 14 days. Alarms on the age of the oldest message and on any message in the DLQ. Encryption is on by default, and the policy only allows the topic and the producer’s role to send.\nThen the code: idempotent processing with a business ID, deletion after success only, failed messages individually. On SIGTERM no new messages are fetched. The number of workers is limited to what the systems behind can take, and scaling follows the backlog. There is a described way for the DLQ: who looks, how the cause is found, how redrive works. All of this is in the infrastructure code, because a manually created queue has the defaults, and those do not fit.'],
  ['t', 'How do SNS, SQS and EventBridge work together?', 'SNS distributes a message to many subscribers at once but stores nothing. SQS stores messages for one consumer until it has worked them off. Combined, they give the fan-out: the producer publishes once, each consumer has its own queue with its own speed, retries and DLQ. Filter policies on the subscription keep unwanted messages away.\nEventBridge is also a distributor, but with rules on the content, many kinds of targets, events of AWS services themselves, archive with replay and a scheduler. I use it between teams, accounts or with SaaS providers, where the envelope and the schema registry help. For fast fan-out with large numbers inside a system I take SNS, as it is quicker and cheaper. Behind both I put a queue as soon as the consumer may fail or be slow.'],
  ['t', 'The DLQ contains 3,000 messages this morning. What do you do?', 'First I check whether it is still growing and what is affected for the customers. Then I take samples: is it always the same exception? I look for the logs by message ID or trace ID. Usually it is one of three things: a system behind was down for longer than the retries lasted, the producer changed the format, or our last deployment has an error.\nI repair the cause first. Before the redrive I ask whether processing is idempotent, because some messages may have been half done, and whether they are still useful, since a reminder from yesterday should perhaps be dropped. Then I let them flow back slowly, with a limited rate, so that the system is not overloaded. Afterwards comes the improvement: longer backoff, a tolerant reader, a contract test, or an earlier alarm.'],
  ['t', 'When do you need a FIFO queue, and which alternatives are there?', 'If later messages would be wrong without the earlier ones, for example “account opened” before “amount booked”. The order applies per message group, so I choose the ID of the object as the group; then thousands of groups run in parallel. If one message fails, its group waits until it succeeds or goes to the DLQ, and then the order has a gap. That has to be considered.\nOften order can be avoided. Each event carries a version or a time, and the consumer ignores older ones; this suits “current state” events. Or the event contains only the ID, and the consumer fetches the current state. Or the workflow is one state machine, with Step Functions for instance. These variants work with standard queues, which are cheaper and scale without thinking about it.'],
  ['t', 'How do you publish an event reliably after saving an order?', 'Two separate calls are not safe: after the commit the process may die before the event is sent, or the event is sent and the transaction is rolled back afterwards. A distributed transaction between PostgreSQL and SNS does not exist.\nI use the outbox pattern. The event is written to an outbox table in the same transaction as the order. A relay reads unsent rows, publishes them and marks them. Several instances use SELECT … FOR UPDATE SKIP LOCKED, or Debezium reads the transaction log. If the relay crashes after publishing, it publishes again, so consumers must recognise duplicates by the event ID. With DynamoDB, Streams take the role of the outbox. For Spring, Modulith offers an event publication registry. Unimportant events, such as statistics, may be sent directly.'],
  ['t', 'How do you test and develop code with SQS and SNS locally?', 'The business logic does not know the queue: a method takes an event object and returns a result, so that unit tests need no AWS. The thin layer around it is tested against a real implementation: LocalStack or a similar emulator in a container with Testcontainers, with the queue, DLQ and subscription created like in production. Since SqsClient is an interface, a small in-memory version is enough for simple cases.\nI test especially the unpleasant cases: the same message twice, invalid JSON, an exception in the middle of a batch, stopping during processing. Emulators do not check IAM properly, so there is also a test environment in a real account, in which a smoke test sends a message through the whole chain. And contract tests ensure that producer and consumer understand the same format.'],
  ['t', 'One big customer fills the shared queue with a million messages. How do you protect the others?', 'In a simple queue all others wait behind the million: the “noisy neighbour”. The simplest remedy at AWS is fair queues: if the producer sets MessageGroupId to the customer on a standard queue, SQS recognises customers with many messages in progress and prefers those of the others, without the strict order of FIFO.\nOther options are separate queues per class of customers, for instance normal and bulk imports, with their own workers; a limit at the entrance, so that an import is divided or delayed; or a quota per customer in the worker. A completely separate queue per customer isolates best but means many queues and polling. I also measure the waiting time per customer, not just overall, since an average hides exactly this problem. And the maximum size of an import is worth a conversation.'],
  ['c', 'A queue with visibility timeout', 'Write `class MiniSqs` with constructor `MiniSqs(int timeout, int maxReceive)`, `void send(String id)`, `String receive(int now)` (first visible message or null; hides it until `now + timeout`), `void delete(String id)` and `List<String> deadLetters()`. If a visible message has already been received `maxReceive` times, `receive` moves it to the dead letters and goes on with the next.', `import java.util.*;
class MiniSqs {
    private final Deque<String> q = new ArrayDeque<>();
    MiniSqs(int timeout, int maxReceive) { }
    void send(String id) { q.add(id); }
    String receive(int now) { return q.poll(); }
    void delete(String id) { q.remove(id); }
    List<String> deadLetters() { return List.of(); }
}`, `MiniSqs s = new MiniSqs(30, 2);
s.send("a"); s.send("b");
checkEq("a", s.receive(0), "first");
checkEq("b", s.receive(1), "a is hidden");
checkEq(null, s.receive(2), "both hidden");
s.delete("b");
checkEq("a", s.receive(30), "visible again exactly after the timeout");
checkEq(null, s.receive(59), "still hidden, b is deleted");
checkEq(null, s.receive(60), "third attempt: dead letter");
checkEq(List.of("a"), s.deadLetters(), "in the DLQ");`, `import java.util.*;
class MiniSqs {
    private static class M { final String id; int from, count; M(String id) { this.id = id; } }
    private final List<M> q = new ArrayList<>();
    private final List<String> dead = new ArrayList<>();
    private final int timeout, max;
    MiniSqs(int timeout, int maxReceive) { this.timeout = timeout; this.max = maxReceive; }
    void send(String id) { q.add(new M(id)); }
    String receive(int now) {
        for (Iterator<M> it = q.iterator(); it.hasNext(); ) {
            M m = it.next();
            if (m.from > now) continue;
            if (m.count == max) { it.remove(); dead.add(m.id); continue; }
            m.count++;
            m.from = now + timeout;
            return m.id;
        }
        return null;
    }
    void delete(String id) { q.removeIf(m -> m.id.equals(id)); }
    List<String> deadLetters() { return List.copyOf(dead); }
}`],
  ['c', 'Batches of ten', 'SQS takes at most 10 messages and 1,048,576 bytes per batch. Write `class Batches` with `static List<List<String>> split(List<String> bodies, int maxBytes)`: groups in the given order, each with at most 10 entries and at most `maxBytes` bytes in **UTF-8**. A single message larger than `maxBytes` → `IllegalArgumentException`.', `import java.util.*;
class Batches {
    static List<List<String>> split(List<String> bodies, int maxBytes) {
        List<List<String>> out = new ArrayList<>();
        for (int i = 0; i < bodies.size(); i += 10) out.add(bodies.subList(i, Math.min(i + 10, bodies.size())));
        return out;
    }
}`, `checkEq(List.of(10, 10, 3), Batches.split(Collections.nCopies(23, "x"), 1000).stream().map(List::size).toList(), "at most ten");
checkEq(List.of(List.of("aaa", "bbb"), List.of("ccc")), Batches.split(List.of("aaa", "bbb", "ccc"), 6), "at most six bytes");
checkEq(List.of(List.of("éé"), List.of("éé")), Batches.split(List.of("éé", "éé"), 7), "bytes, not characters");
checkEq(List.of(), Batches.split(List.of(), 10), "nothing");
boolean refused = false; try { Batches.split(List.of("12345"), 4); } catch (IllegalArgumentException e) { refused = true; }
check(refused, "a message that is too large");`, `import java.util.*;
class Batches {
    static List<List<String>> split(List<String> bodies, int maxBytes) {
        List<List<String>> out = new ArrayList<>();
        List<String> now = new ArrayList<>();
        int size = 0;
        for (String b : bodies) {
            int n = b.getBytes(java.nio.charset.StandardCharsets.UTF_8).length;
            if (n > maxBytes) throw new IllegalArgumentException("message too large: " + n);
            if (now.size() == 10 || size + n > maxBytes) { out.add(now); now = new ArrayList<>(); size = 0; }
            now.add(b);
            size += n;
        }
        if (!now.isEmpty()) out.add(now);
        return out;
    }
}`],
  ['c', 'Idempotent booking', 'Write `class Booking` with `boolean apply(String eventId, String account, long amount)` (adds the amount, returns true; an event ID already seen changes nothing and returns false) and `long balance(String account)`. If the balance would become negative, throw `IllegalStateException`, and the event must **not** count as seen, so that a later repetition can succeed.', `import java.util.*;
class Booking {
    private final Map<String, Long> accounts = new HashMap<>();
    private final Set<String> seen = new HashSet<>();
    boolean apply(String eventId, String account, long amount) {
        if (!seen.add(eventId)) return false;
        long now = balance(account) + amount;
        if (now < 0) throw new IllegalStateException("not covered");
        accounts.put(account, now);
        return true;
    }
    long balance(String account) { return accounts.getOrDefault(account, 0L); }
}`, `Booking b = new Booking();
check(b.apply("e1", "ana", 100), "new");
check(!b.apply("e1", "ana", 100), "duplicate");
checkEq(100L, b.balance("ana"), "booked once");
boolean refused = false; try { b.apply("e2", "ana", -150); } catch (IllegalStateException e) { refused = true; }
check(refused, "not covered");
checkEq(100L, b.balance("ana"), "nothing changed");
b.apply("e3", "ana", 100);
check(b.apply("e2", "ana", -150), "the repetition succeeds now");
checkEq(50L, b.balance("ana"), "final balance");`, `import java.util.*;
class Booking {
    private final Map<String, Long> accounts = new HashMap<>();
    private final Set<String> seen = new HashSet<>();
    boolean apply(String eventId, String account, long amount) {
        if (seen.contains(eventId)) return false;
        long now = balance(account) + amount;
        if (now < 0) throw new IllegalStateException("not covered");
        accounts.put(account, now);          // both changes belong to one transaction
        seen.add(eventId);
        return true;
    }
    long balance(String account) { return accounts.getOrDefault(account, 0L); }
}`],
],
'aws-ops-security': [
  ['m', 'What does CloudTrail record?', ['Log lines of your program', 'Calls to the AWS API with identity, time and parameters', 'CPU usage', 'SQL statements'], 1, 'It answers “who did what in the account”.'],
  ['m', 'How long does CloudWatch Logs keep data by default?', ['7 days', '30 days', 'For ever', '1 year'], 2, 'Set the retention for each log group.'],
  ['m', 'What usually costs most in CloudWatch Logs?', ['Taking in the data', 'Storing', 'Deleting', 'The number of streams'], 0, 'About 0.50 dollars per gigabyte, whether read or not.'],
  ['m', 'Why log in JSON?', ['It is shorter', 'CloudWatch refuses text', 'It is encrypted', 'Fields can be searched and counted'], 3, 'Logs Insights recognises the fields by itself.'],
  ['m', 'Why is `customerId` a bad dimension of a metric?', ['It is too long', 'Each value makes a new paid metric', 'It is not a number', 'Dimensions are secret'], 1, 'Such details belong in logs or traces.'],
  ['m', 'What does “3 out of 5” mean for an alarm?', ['Three alarms at five o’clock', 'Three people confirm', 'Three of the last five periods must exceed the threshold', 'Five alarms are combined to three'], 2, 'So a single outlier wakes nobody.'],
  ['m', 'Which alarm is about a symptom?', ['Error rate for users above 1 %', 'CPU above 80 %', 'Many threads', 'GC runs often'], 0, 'The others are possible causes and often harmless.'],
  ['m', 'What do you use for tracing in a new Java project on AWS?', ['The X-Ray SDK', 'Log4j', 'CloudTrail', 'OpenTelemetry'], 3, 'The X-Ray SDKs are in maintenance mode.'],
  ['m', 'Which events must be switched on separately in CloudTrail?', ['Creation of roles', 'Data events, such as reading an S3 object', 'Changes to security groups', 'Sign-ins to the console'], 1, 'They are numerous and cost extra.'],
  ['m', 'What does Secrets Manager have that Parameter Store lacks?', ['Encryption', 'IAM control', 'Built-in rotation', 'An API'], 2, 'For this it costs 0.40 dollars per secret and month.'],
  ['m', 'Which label marks the valid version of a secret?', ['`AWSCURRENT`', '`AWSPENDING`', '`LATEST`', '`AWSPREVIOUS`'], 0, 'During the rotation it moves to the new version.'],
  ['m', 'After a rotation new connections fail. What should the application do?', ['Restart every night', 'Try for ever', 'Use the old password', 'Read the secret again and try once more'], 3, 'If it fails again, the cause is another one.'],
  ['m', 'How much data does KMS encrypt per call at most?', ['1 MB', '4 KB', '64 KB', '5 GB'], 1, 'Enough for a data key, not for files.'],
  ['m', 'What is stored next to the data in envelope encryption?', ['The master key', 'The clear data key', 'The encrypted data key', 'The password of the user'], 2, 'KMS decrypts it when reading.'],
  ['m', 'What does the encryption context do?', ['It binds the ciphertext to a purpose; a different context fails', 'It makes it faster', 'It encrypts itself', 'It chooses the region'], 0, 'It goes into the check as additional authenticated data.'],
  ['m', 'A role has `s3:GetObject` but gets AccessDenied for an object with a customer-managed key. What is missing?', ['A VPC', 'MFA', 'A public bucket', '`kms:Decrypt` on the key'], 3, 'Both rights are needed.'],
  ['m', 'Why does KMS wait 7 to 30 days before deleting a key?', ['Because of the bill', 'Everything encrypted with it would be lost irretrievably', 'Because hardware is slow', 'Because of time zones'], 1, 'In this time you can cancel the deletion.'],
  ['m', 'What does GuardDuty do?', ['It blocks all traffic', 'It rotates passwords', 'It detects suspicious behaviour from logs', 'It scans source code'], 2, 'For example role credentials used from outside.'],
  ['m', 'What is the best way to deal with a secret?', ['Not needing one: roles and IAM login', 'Encrypting it in Git', 'Putting it in an environment file', 'Telling only two people'], 0, 'What does not exist cannot be stolen.'],
  ['m', 'The average is 80 ms, but users complain. What do you look at?', ['The minimum', 'The number of metrics', 'The median only', 'High percentiles such as p99'], 3, 'An average hides few very slow requests.'],
  ['o', `List<Integer> ms = new ArrayList<>(Collections.nCopies(98, 50));
ms.add(5050); ms.add(5050);
System.out.println((int) ms.stream().mapToInt(i -> i).average().orElse(0));`, ['50', '150', '5050', '100'], 1, '98 × 50 plus 2 × 5050, divided by 100: harmless looking.'],
  ['o', `double[] last = {0.4, 1.8, 1.2, 0.9, 2.1};
long bad = Arrays.stream(last).filter(v -> v > 1).count();
System.out.println(bad >= 3 ? "ALARM" : "OK");`, ['ALARM', 'OK', 'INSUFFICIENT_DATA', '3'], 0, 'Three of five values are above 1.'],
  ['o', `int services = 5, status = 3, customers = 50_000;
System.out.println(services * status + " " + services * status * customers);`, ['8 50008', '15 150000', '15 750000', '15 50015'], 2, 'Each combination is a metric of its own.'],
  ['o', `Map<String, String> labels = new TreeMap<>(Map.of("AWSCURRENT", "v1", "AWSPENDING", "v2"));
labels.put("AWSPREVIOUS", labels.get("AWSCURRENT"));
labels.put("AWSCURRENT", labels.remove("AWSPENDING"));
System.out.println(labels);`, ['{AWSCURRENT=v1, AWSPREVIOUS=v2}', '{AWSCURRENT=v2, AWSPENDING=v2, AWSPREVIOUS=v1}', '{AWSCURRENT=v2}', '{AWSCURRENT=v2, AWSPREVIOUS=v1}'], 3, 'Finishing a rotation only moves labels.'],
  ['o', `String cached = "alpha", database = "beta";
int attempts = 0;
boolean ok = false;
while (!ok && attempts < 2) { attempts++; ok = cached.equals(database); if (!ok) cached = "beta"; }
System.out.println(ok + " " + attempts);`, ['false 2', 'true 2', 'true 1', 'false 1'], 1, 'The second attempt uses the refreshed password.'],
  ['o', `double gb = 12_000;
System.out.printf(Locale.ROOT, "%.0f%n", gb * 0.50);`, ['6000', '600', '60', '24000'], 0, 'Twelve terabytes of logs cost about 6,000 dollars for the intake alone.'],
  ['o', `byte[] plain = new byte[1000];
int tag = 16, iv = 12;
System.out.println(plain.length + tag + iv);`, ['1000', '1016', '1028', '2000'], 2, 'AES-GCM adds a tag of 16 bytes, and the IV is stored too.'],
  ['o', `javax.crypto.KeyGenerator g = javax.crypto.KeyGenerator.getInstance("AES");
g.init(256);
System.out.println(g.generateKey().getEncoded().length);`, ['256', '16', '64', '32'], 3, '256 bits are 32 bytes.'],
  ['o', `Set<String> have = Set.of("s3:GetObject"), need = Set.of("s3:GetObject", "kms:Decrypt");
System.out.println(have.containsAll(need) ? "200" : "403");`, ['200', '403', '404', '500'], 1, 'Without the right to the key the object cannot be read.'],
  ['o', `Double[] heartbeat = {1.0, null, null};
long missing = Arrays.stream(heartbeat).filter(Objects::isNull).count();
System.out.println(missing >= 2 ? "breaching" : "fine");`, ['breaching', 'fine', 'an exception', '2'], 0, 'With a heartbeat, silence is the alarm.'],
  ['o', `String line = "{\\"level\\":\\"ERROR\\",\\"password\\":\\"abc\\"}";
System.out.println(line.replaceAll("(\\"password\\":\\")[^\\"]*", "$1***"));`, ['{"level":"ERROR","password":"abc"}', '{"level":"***","password":"***"}', '{"level":"ERROR","password":"***"}', '{"level":"ERROR"}'], 2, 'Masking is the last net; better not to log it at all.'],
  ['o', `LocalDate scheduled = LocalDate.of(2026, 12, 23);
System.out.println(scheduled.plusDays(7) + " " + scheduled.plusDays(30));`, ['2026-12-30 2027-01-23', '2026-12-23 2027-01-22', '2026-12-31 2027-01-22', '2026-12-30 2027-01-22'], 3, 'The shortest and longest waiting time before a key is deleted.'],
  ['t', 'What is the difference between CloudWatch and CloudTrail?', 'CloudWatch deals with the behaviour of systems: metrics such as latency and CPU, logs of the applications, alarms and dashboards. It answers “what is happening and since when?”. CloudTrail records the calls to the AWS API: which identity carried out which action on which resource, from which address, with success or not. It answers “who changed something?”.\nIn an incident I use both: CloudWatch shows that errors rose at 2:48, and CloudTrail shows that at 2:47 a role changed the parameter group of the database. CloudTrail keeps management events for 90 days in the history; for longer, a trail writes to S3 in a separate account. Data events, such as reading single objects, must be switched on additionally.'],
  ['t', 'How do you handle secrets of a Java service on AWS?', 'First I avoid them: the service has a role, the database accepts IAM login where the load allows it, and pipelines use OIDC. What remains, such as API keys of a partner, lies in Secrets Manager, encrypted with a KMS key. The role may read exactly this secret, and CloudTrail records each access.\nThe service reads the secret at the start or via Spring Cloud AWS, keeps it in memory with an expiry and never logs it. Secrets are rotated automatically. For that the program must be able to deal with a change: on a login error it fetches the secret again and tries once more; with alternating users the old one remains valid for a while. In Git, a scanner searches for secrets before each commit, and anything that ever got there is replaced, not just deleted.'],
  ['t', 'Explain envelope encryption.', 'KMS holds the main key in hardware and never gives it out. It only encrypts small amounts, up to 4 KB. For larger data the program requests a data key and receives it in clear and in encrypted form. It encrypts the data locally with AES-GCM and the clear key, deletes this from memory, and stores the encrypted data key together with the data.\nTo read, it sends the encrypted data key to KMS, which checks the rights and returns the clear one. Advantages: large data does not leave the process, KMS is only called once per object, each object has its own key, and rotating the main key needs no re-encryption. An encryption context, such as the ID of the record, prevents ciphertexts from being swapped. S3 and EBS work like this internally; for own code there is the AWS Encryption SDK.'],
  ['t', 'How do you rotate a database password without an outage?', 'With a single user there is always a moment in which the database already has the new password while the application still has the old one. Open connections continue, new ones fail. The application must therefore catch login errors, load the secret again and retry once, guarded so that a hundred threads do not load it at the same time.\nThe strategy with alternating users is smoother: there are two users with the same rights. The rotation changes the password of the one currently not in use and then makes it the current one. The old one stays valid until the next rotation, so there is a period of weeks in which both work. Secrets Manager provides the function for RDS. The pool’s maxLifetime ensures that connections are renewed. I test it by triggering a rotation during a load test.'],
  ['t', 'Which alarms do you set for a typical web service?', 'Few, and on what users notice: rate of 5xx answers, p99 latency at the load balancer, and for asynchronous parts the age of the oldest message and any message in the dead-letter queue. In addition a synthetic check from outside that places a test order, since without traffic there are no errors either.\nThen some that warn before damage arises: free disk space of the database, share of used connections, expiry of certificates, budget. These go to a channel and do not wake anybody. Each alarm has a threshold over several periods, a rule for missing data and a link to a runbook. If an alarm goes off and nobody has to act, it is changed or deleted. CPU and memory belong on the dashboard for finding the cause, not on the phone at night.'],
  ['t', 'The CloudWatch bill is too high. How do you proceed?', 'I look at the usage by type: intake of logs, storage, custom metrics, queries. Usually intake dominates. The metric IncomingBytes per log group shows which services are responsible, often just two or three. There I check the level, repeated messages, complete request bodies, stack traces in expected cases and health checks.\nThen: INFO as standard, details by sampling, DEBUG only temporarily and for one package, retention for all groups, rarely used logs into the cheaper class or directly to S3. With metrics I look for dimensions with many values, which arise easily through tags like user or URL with an ID. Traces are sampled. I agree on a limit per team and an alarm on the daily amount, so that a forgotten DEBUG is noticed on the first day and not on the bill.'],
  ['t', 'How do you get logs, metrics and traces out of a Spring Boot service on ECS?', 'Logs go to stdout as JSON; Spring Boot has structured logging built in. The awslogs driver or FireLens passes them on to CloudWatch or another system. Each line contains trace ID, service and version. Metrics come from Micrometer: JVM, HTTP, pool and own business figures, exported by OTLP to a collector running as a sidecar, or by EMF as log lines.\nTraces are created by Micrometer Tracing or the OpenTelemetry agent, with the W3C header passed on to other services and messages. I sample about 5 percent and keep errors. In the user interface I can then go from an alarm to the graph, from there to an example trace and from it to the log lines. Because everything speaks OpenTelemetry, changing the provider is a question of configuration.'],
  ['t', 'Access keys of a colleague were committed to a public repository. What do you do?', 'Speed counts: bots find such keys within minutes. I deactivate the key at once in IAM; deactivating is reversible and works immediately. Temporary sessions derived from it may still be valid, so I add a deny policy for older sessions. Removing the commit helps nothing, since it has already been copied.\nThen I examine with CloudTrail what the key did since the commit: new users, roles, keys, machines in unusual regions, access to data. GuardDuty often shows it too. Everything the attacker created is removed; if data was read, the data protection officer is informed. Finally the cause: there should be no permanent keys for people at all, but sign-in through Identity Center with temporary ones. A scanner for secrets before the commit and push protection on the platform prevent a repetition.'],
  ['t', 'AWS-managed or customer-managed KMS keys?', 'AWS-managed keys are created by the services themselves, cost nothing per month and need no care. But their policy cannot be changed: I can neither restrict who uses them nor share data with another account. For ordinary data without special demands they are enough, or the default encryption of S3 without KMS.\nCustomer-managed keys cost a dollar per month plus calls and give me control: an own key policy, separate keys per kind of data, an additional barrier beside the rights to the bucket, sharing with other accounts, and disabling as an emergency brake. I use them for personal and payment data, backups in another account, and where auditors demand it. For S3, bucket keys reduce the number of calls drastically. Deletion is guarded, since with the key all data is lost.'],
  ['t', 'How do you secure the audit logs themselves?', 'An attacker with administrator rights will try to delete traces. So an organisation trail writes the events of all accounts and regions into a bucket of a separate log account to which production has no access except writing. There, versioning and Object Lock in compliance mode prevent deletion until the period has expired. An SCP forbids stopping the trail in the member accounts.\nCloudTrail can create digest files with signatures; with them it can be checked whether a file was changed or is missing. An alarm reports attempts such as StopLogging or DeleteTrail. Few people have read access, since the logs also contain sensitive information. The retention follows the legal requirements, moving to cheaper classes after some months. And it must be usable: I test regularly that a question like “who read this object?” can be answered in minutes.'],
  ['c', 'M out of N', 'Write `class Alarm` with constructor `Alarm(double threshold, int m, int n)` and `boolean add(double value)`: records a value and returns whether at least `m` of the last `n` values are **above** the threshold. Older values are forgotten.', `class Alarm {
    private final double threshold;
    Alarm(double threshold, int m, int n) { this.threshold = threshold; }
    boolean add(double value) { return value > threshold; }
}`, `Alarm a = new Alarm(1.0, 3, 5);
check(!a.add(9), "one outlier");
check(!a.add(0.5), "ok");
check(!a.add(2), "two of three");
check(a.add(1.5), "three of four");
check(a.add(1.0), "exactly the threshold is not above, but three of five remain");
check(!a.add(0.1), "the first outlier has left the window");
check(a.add(3), "three of five again: 2, 1.5, 3");`, `import java.util.*;
class Alarm {
    private final double threshold;
    private final int m, n;
    private final Deque<Boolean> last = new ArrayDeque<>();
    Alarm(double threshold, int m, int n) { this.threshold = threshold; this.m = m; this.n = n; }
    boolean add(double value) {
        last.addLast(value > threshold);
        if (last.size() > n) last.removeFirst();
        return last.stream().filter(b -> b).count() >= m;
    }
}`],
  ['c', 'Mask secrets in log lines', 'Write `class Mask` with `static String mask(String line)`: replace (1) the values of the JSON fields `password`, `token` and `secret` (upper or lower case of the name does not matter) by `***`, and (2) every AWS access key ID (`AKIA` or `ASIA` followed by 16 capital letters or digits) by its first four characters plus `****`. The rest stays unchanged.', `class Mask {
    static String mask(String line) { return line.replace("password", "***"); }
}`, `checkEq("{\\"user\\":\\"ana\\",\\"password\\":\\"***\\"}", Mask.mask("{\\"user\\":\\"ana\\",\\"password\\":\\"x1!\\"}"), "password");
checkEq("{\\"Token\\": \\"***\\",\\"n\\":1}", Mask.mask("{\\"Token\\": \\"abc.def\\",\\"n\\":1}"), "case and space");
checkEq("key AKIA**** used", Mask.mask("key AKIAIOSFODNN7EXAMPLE used"), "access key");
checkEq("ASIA is a continent", Mask.mask("ASIA is a continent"), "no key");
checkEq("{\\"secret\\":\\"***\\",\\"token\\":\\"***\\"}", Mask.mask("{\\"secret\\":\\"a\\",\\"token\\":\\"b\\"}"), "several");`, `import java.util.regex.*;
class Mask {
    private static final Pattern FIELD = Pattern.compile("(\\"(?:password|token|secret)\\"\\\\s*:\\\\s*\\")[^\\"]*", Pattern.CASE_INSENSITIVE);
    private static final Pattern KEY = Pattern.compile("\\\\b(AKIA|ASIA)[A-Z0-9]{16}\\\\b");
    static String mask(String line) {
        String s = FIELD.matcher(line).replaceAll("$1***");
        return KEY.matcher(s).replaceAll("$1****");
    }
}`],
  ['c', 'Rotation with labels', 'Write `class Secret` with constructor `Secret(String first)`, `void propose(String value)` (new version as PENDING; replaces an older pending one), `void finish()` (PENDING becomes CURRENT, the old CURRENT becomes PREVIOUS; without PENDING → `IllegalStateException`), `String current()`, `String previous()` (null at first) and `boolean accepts(String value)` (true for current and previous).', `class Secret {
    private String current;
    Secret(String first) { current = first; }
    void propose(String value) { current = value; }
    void finish() { }
    String current() { return current; }
    String previous() { return null; }
    boolean accepts(String value) { return current.equals(value); }
}`, `Secret s = new Secret("a");
s.propose("b");
checkEq("a", s.current(), "pending is not yet valid");
check(!s.accepts("b"), "pending is not accepted");
s.finish();
checkEq("b", s.current(), "moved");
checkEq("a", s.previous(), "old one kept");
check(s.accepts("a") && s.accepts("b"), "both work during the change");
s.propose("x"); s.propose("c"); s.finish();
check(!s.accepts("a") && !s.accepts("x"), "too old, and replaced proposal");
boolean refused = false; try { s.finish(); } catch (IllegalStateException e) { refused = true; }
check(refused, "nothing pending");`, `class Secret {
    private String current, previous, pending;
    Secret(String first) { current = first; }
    void propose(String value) { pending = value; }
    void finish() {
        if (pending == null) throw new IllegalStateException("nothing pending");
        previous = current;
        current = pending;
        pending = null;
    }
    String current() { return current; }
    String previous() { return previous; }
    boolean accepts(String value) { return value.equals(current) || value.equals(previous); }
}`],
],
'aws-sdk-spring-cloud-aws': [
  ['m', 'Which package belongs to the current AWS SDK for Java?', ['`com.amazonaws`', '`software.amazon.awssdk`', '`org.aws.sdk`', '`io.awspring.cloud`'], 1, 'com.amazonaws is version 1, without support since the end of 2025.'],
  ['m', 'Is an `S3Client` thread-safe?', ['No, one per thread', 'Only the async one', 'Yes, share one instance', 'Only with synchronized'], 2, 'It also owns the connection pool.'],
  ['m', 'What happens with `S3Client.create()` in every request?', ['New pools and TLS handshakes, finally no sockets', 'Nothing, it is cached', 'A compile error', 'Better performance'], 0, 'Create it once as a bean.'],
  ['m', 'On a server an old `AWS_ACCESS_KEY_ID` is set as an environment variable. Which identity is used?', ['The role of the instance', 'Both', 'None', 'The key from the variable'], 3, 'Environment variables come earlier in the chain.'],
  ['m', 'Where do credentials in an ECS task come from?', ['From `~/.aws`', 'From the container credentials endpoint', 'From the image', 'From S3'], 1, 'It supplies the task role.'],
  ['m', 'What does `apiCallTimeout` limit?', ['One attempt', 'Only the connection set-up', 'The whole call including all retries', 'The life of the client'], 2, 'For one attempt there is `apiCallAttemptTimeout`.'],
  ['m', 'What is the default of `apiCallTimeout`?', ['Not set', '1 second', '30 seconds', '5 minutes'], 0, 'So set it yourself.'],
  ['m', 'How many attempts does the standard retry strategy make at most?', ['1', '10', 'Unlimited', '3'], 3, 'The first call and two repetitions.'],
  ['m', 'What is jitter good for?', ['It shortens each pause', 'It prevents many clients from retrying at the same moment', 'It encrypts', 'It orders the requests'], 1, 'The pauses get a random part.'],
  ['m', 'What does the token bucket of the SDK prevent?', ['Expensive requests', 'Two clients', 'Endless extra load by retries during an outage', 'Long URLs'], 2, 'If it is empty, errors come back at once.'],
  ['m', 'Your own `@Retryable` with 3 attempts surrounds an SDK call. How many calls happen at most?', ['9', '3', '6', '4'], 0, 'Retries multiply: 3 × 3.'],
  ['m', 'What does an `SdkClientException` say?', ['AWS answered 500', 'The request was too large', 'The bucket does not exist', 'There was no usable answer from AWS'], 3, 'For example missing credentials, network or timeout.'],
  ['m', 'What does AWS support ask for first?', ['The source code', 'The request ID', 'The heap dump', 'The password'], 1, 'It is in each service exception.'],
  ['m', 'S3 answers 403 for an object that does not exist. Why?', ['A bug', 'The object was deleted today', 'The right `s3:ListBucket` is missing', 'The region is wrong'], 2, 'Without it, S3 does not reveal whether the object exists.'],
  ['m', 'How do you process all objects of a bucket?', ['With `listObjectsV2Paginator`', 'With `maxKeys(1000000)`', 'With one `listObjectsV2`', 'With a waiter'], 0, 'One answer contains at most 1,000 keys.'],
  ['m', '“Timeout waiting for connection from pool” never goes away again. The likely cause?', ['AWS is down', 'DNS', 'Too little heap', 'Unclosed `ResponseInputStream`s'], 3, 'Each one keeps a connection.'],
  ['m', 'Which Maven group has the maintained Spring Cloud AWS?', ['`org.springframework.cloud`', '`io.awspring.cloud`', '`com.amazonaws.spring`', '`org.springframework.aws`'], 1, 'The old group ended in 2020.'],
  ['m', 'A method with `@SqsListener` throws an exception. What happens to the message?', ['It is deleted', 'It goes to SNS', 'It is not confirmed and comes back after the visibility timeout', 'The container stops'], 2, 'After several attempts it goes to the DLQ.'],
  ['m', 'Why can a successfully processed SQS message come again with Spring Cloud AWS?', ['Confirmations are sent in batches, a crash in between loses them', 'SQS forgets', 'The listener reads twice', 'JSON is ambiguous'], 0, 'Another reason for idempotent processing.'],
  ['m', 'What does an emulator such as LocalStack not check reliably?', ['Queue names', 'Message formats', 'Keys in S3', 'IAM rights and limits'], 3, 'So a smoke test in a real account is needed.'],
  ['o', `int attempts = 0, max = 3;
int[] answers = {503, 503, 200};
int code;
do { code = answers[attempts++]; } while (code >= 500 && attempts < max);
System.out.println(code + " after " + attempts);`, ['503 after 1', '200 after 3', '503 after 3', '200 after 2'], 1, 'Two repetitions, the third attempt succeeds.'],
  ['o', `Set<Integer> retry = Set.of(429, 500, 502, 503, 504);
for (int c : new int[] {403, 429, 503, 400}) System.out.print(retry.contains(c) ? "again " : "fail ");`, ['fail again again fail ', 'again again again again ', 'fail fail again fail ', 'again again again fail '], 0, 'Own mistakes are not repeated.'],
  ['o', `Map<String, String> env = new HashMap<>(Map.of("AWS_ACCESS_KEY_ID", "old-test-key"));
String fromEnv = env.get("AWS_ACCESS_KEY_ID"), fromRole = "task-role";
System.out.println(Stream.of(fromEnv, fromRole).filter(Objects::nonNull).findFirst().get());`, ['task-role', 'null', 'old-test-key', 'an exception'], 2, 'The first source that delivers wins.'],
  ['o', `StringBuilder s = new StringBuilder();
for (int n = 0; n < 6; n++) s.append(Math.min(1000, 100L << n)).append(' ');
System.out.println(s.toString().trim());`, ['100 200 300 400 500 600', '100 200 400 800 1600 3200', '1000 1000 1000 1000 1000 1000', '100 200 400 800 1000 1000'], 3, 'Doubling with an upper limit.'],
  ['o', `List<Integer> all = IntStream.range(0, 2500).boxed().toList();
int page = 1000, pages = 0, seen = 0;
for (int from = 0; from < all.size(); from += page) { pages++; seen += Math.min(page, all.size() - from); }
System.out.println(pages + " " + seen);`, ['1 1000', '3 2500', '2 2000', '3 3000'], 1, 'Three requests are needed for 2,500 keys.'],
  ['o', `int pool = 50, open = 0, calls = 0;
while (open < pool) { calls++; open++; }   // stream never closed
System.out.println("call " + (calls + 1) + " waits");`, ['call 51 waits', 'call 50 waits', 'call 1 waits', 'never'], 0, 'After 50 leaked connections the pool is empty.'],
  ['o', `int perAttempt = 500, attempts = 3, total = 1200;
System.out.println(Math.min(perAttempt * attempts, total));`, ['1500', '500', '1200', '3600'], 2, 'The total limit ends the call during the third attempt.'],
  ['o', `public class Main {
    interface Store { default String get(String k) { throw new UnsupportedOperationException(); }
                      default void put(String k, String v) { throw new UnsupportedOperationException(); } }
    public static void main(String[] args) {
        Store fake = new Store() { @Override public String get(String k) { return "fake " + k; } };
        System.out.print(fake.get("a") + " ");
        try { fake.put("a", "b"); } catch (UnsupportedOperationException e) { System.out.println("not needed"); }
    }
}`, ['fake a ', 'not needed', 'a compile error', 'fake a not needed'], 3, 'SDK clients are interfaces of this kind, so fakes stay small.'],
  ['o', `int tokens = 10, calls = 0;
for (int request = 0; request < 5; request++) {
    calls++;
    for (int retry = 0; retry < 2 && tokens >= 5; retry++) { tokens -= 5; calls++; }
}
System.out.println(calls);`, ['15', '7', '5', '10'], 1, 'Two retries empty the bucket, afterwards each request fails at once.'],
  ['o', `java.net.URI u = java.net.URI.create("s3://invoices/2026/7.pdf");
System.out.println(u.getHost() + " " + u.getPath().substring(1));`, ['invoices 2026/7.pdf', 's3 invoices/2026/7.pdf', 'invoices /2026/7.pdf', '2026 7.pdf'], 0, 'The host part is the bucket, the path the key.'],
  ['o', `List<String> done = new ArrayList<>(), confirmed = new ArrayList<>(), waiting = new ArrayList<>();
for (int i = 1; i <= 12; i++) {
    done.add("m" + i); waiting.add("m" + i);
    if (waiting.size() == 10) { confirmed.addAll(waiting); waiting.clear(); }
}
System.out.println(done.size() - confirmed.size() + " come again after a crash");`, ['0 come again after a crash', '12 come again after a crash', '2 come again after a crash', '10 come again after a crash'], 2, 'The last two were not yet confirmed.'],
  ['o', `Duration connect = Duration.ofSeconds(2), read = Duration.ofSeconds(30);
System.out.println(connect.plus(read).multipliedBy(3).toSeconds() + " s");`, ['32 s', '90 s', '30 s', '96 s'], 3, 'So long can three attempts take in the worst case without an own limit.'],
  ['t', 'How does your Java program find its AWS credentials?', 'Through the default credentials provider chain of the SDK. It asks in a fixed order: system properties, environment variables, web identity token, the profile in the user’s directory, the container endpoint and the metadata service of EC2. The first source that delivers something is used. So the same artefact works on a laptop with an SSO profile and in ECS with the task role, without a setting.\nThe credentials are temporary; the SDK renews them in the background before they expire. In case of surprising errors I first look at which identity is active, with getCallerIdentity, because forgotten environment variables take precedence over the role. In a production program I can also name a certain provider to avoid the search. What never happens: keys in code, properties or images.'],
  ['t', 'Which settings do you make for an SDK client in production?', 'One client per service as a singleton. An API call attempt timeout and a total API call timeout appropriate to the operation, since by default neither is set. The standard retry strategy with three attempts and no further retry layer above it. The size of the connection pool fits the number of threads that use the client at the same time; with virtual threads it needs a deliberate limit.\nThe region is configured explicitly. Metrics of the SDK (attempts, waiting time for connections, throttling) go to Micrometer or CloudWatch. In logs I record error code and request ID. For S3 with large objects I use the transfer manager or the CRT client. And the client is closed on shutdown; as a Spring bean this happens by itself, because it implements AutoCloseable.'],
  ['t', 'What does the SDK do on throttling, and what do you have to do?', 'It recognises 429 and throttling codes, waits exponentially longer with a random part and repeats, up to three attempts by default. A token bucket limits the total number of retries, so that in a real outage requests fail quickly instead of multiplying the load. After that I get the exception.\nThen repeating at a higher level is only useful with a longer distance, for example by leaving the message in the queue. If throttling is frequent, I look for the cause: a hot partition in DynamoDB, too many small calls instead of batch calls, missing caching of parameters, or simply a quota that can be raised. A client-side limit, such as a semaphore or a rate limiter, protects better than waiting for rejections. The metrics show throttling even when the retries succeed, so I observe it.'],
  ['t', 'What is the difference between SdkServiceException and SdkClientException?', 'A service exception means that the request reached AWS and was answered with an error. It has a status, an error code, a message and the request ID. Whether repeating makes sense depends on the status: 4xx is usually my fault, except throttling; 5xx is worth another attempt. For many cases there are specific subclasses, such as NoSuchKeyException.\nA client exception arises on my side: no credentials found, no region, DNS or connection errors, timeout, or an answer that cannot be read. The important consequence with a timeout: I do not know whether the action was carried out. Creating an order again could double it, so I need idempotent operations or client tokens, which many AWS operations accept. In my own code I translate both into domain exceptions at the adapter.'],
  ['t', 'What does Spring Cloud AWS offer compared with the plain SDK?', 'It creates the clients as beans with common configuration, so region, endpoint and credentials stand in one place. S3 objects can be used as Spring Resources, and S3Template covers upload, download and presigned URLs. For SQS there is the template and above all @SqsListener with a container that polls, converts to objects, limits parallelism, confirms and shuts down cleanly. Secrets Manager, Parameter Store and S3 can be included as configuration sources through spring.config.import.\nI use it for SQS nearly always, because a correct polling loop is more work than it seems. For DynamoDB or S3 with special features I use the SDK clients that it provides. It is a community project under io.awspring.cloud; I check that its version fits Spring Boot. It hides nothing important: rights, timeouts and idempotency remain my task.'],
  ['t', 'How do you test code that uses AWS?', 'I separate first: domain logic talks to an interface such as InvoiceStore and is tested with an in-memory version. The adapter with the SDK is thin. For simple cases I write a fake that implements the client interface, because all methods have a default that throws. Mocking chains of builders I avoid, since such tests only repeat the code.\nThe adapter runs against an emulator in Testcontainers: create queue or table as in production, call, check result, including error cases such as a missing key. This does not find missing rights, wrong bucket policies or limits. So after each deployment to the test account a smoke test runs with the real role: one upload, one message through the chain, one read. And in production, metrics for errors per operation show what tests did not.'],
  ['t', 'A service reports “Timeout waiting for connection from pool”. How do you investigate?', 'The message says that all connections of the HTTP client are in use. There are two possible reasons. Either there are too many simultaneous calls or calls take too long; or connections are never returned. I look at the metrics of the SDK: leased connections, waiting requests, concurrency. If the number of leased ones rises like stairs and never falls, it is a leak.\nThe usual leak is getObject without closing the ResponseInputStream, often in an error path. I search for it and use try-with-resources, or getObjectAsBytes for small objects, and abort if the rest is not needed. If there is no leak, I compare threads with maxConnections, raise it or limit the callers, and check why calls became slower. A longer acquisition timeout only hides it. A second client for bulk work prevents exports from blocking normal requests.'],
  ['t', 'Sync or async client: what do you choose?', 'The sync client is the normal case: simple code, readable stack traces, and it works well with virtual threads, which wait cheaply. The number of simultaneous calls is limited by the connection pool, which I size on purpose. The async client returns CompletableFutures and is based on Netty or the CRT; it suits when I have to start very many calls at once and combine them, in reactive applications with WebFlux, or when a library such as Spring Cloud AWS needs it.\nThe disadvantages of async: errors come wrapped in CompletionException, context such as MDC and transactions is lost, and blocking in a callback stops the event loop. For fast transfers of large S3 objects, the CRT-based async client with the transfer manager is the best choice, no matter how the rest is written. I would not convert an application for the sake of async alone.'],
  ['t', 'How do you migrate from SDK 1.x to 2.x?', 'Version 1 no longer receives security fixes, so there is a reason. Both can run side by side, since packages and artifact names differ; I therefore migrate service by service, not everything at once. The OpenRewrite recipe from AWS converts clients, builders and many calls. By hand remain special things: the transfer manager, DynamoDBMapper to the enhanced client, own metrics and handlers.\nImportant differences: requests are immutable and built with builders, getters have no “get” prefix, exceptions have other names, clients must be closed, and pagination is explicit through paginators. S3 streams must be closed as before. Default timeouts and retries differ, so I set them explicitly. Tests against an emulator secure every step. At the end, a rule in ArchUnit or the enforcer plugin forbids com.amazonaws from returning.'],
  ['t', 'How do you keep your application independent of AWS without exaggerating?', 'I look at where a dependence hurts. Domain classes know no SDK types; they talk to small interfaces in the language of the domain. The adapters implement them with the SDK and use the special features of the service fully. That costs hardly anything and pays off immediately in tests.\nA general cloud abstraction for all providers I do not build: it knows only the common minimum, and data models, rights and operation differ anyway. Where standards exist, I use them: JDBC, Kafka protocol, OpenTelemetry, containers, OIDC. The most expensive part of a move would be data and operational knowledge rather than code. So I decide consciously per service: S3 is imitated by many providers, SQS is easily replaced, while a DynamoDB model with many indexes is a stronger commitment. I write this down in an ADR.'],
  ['c', 'All pages', 'A list operation returns pages. Write `class Pages` with a `record Page(List<String> items, String next)` inside it and `static List<String> all(Function<String, Page> fetch)`: call `fetch` first with null, then with the token of the last page until `next` is null. If a token repeats, throw `IllegalStateException` (endless loop).', `import java.util.*;
import java.util.function.*;
class Pages {
    record Page(List<String> items, String next) { }
    static List<String> all(Function<String, Page> fetch) { return fetch.apply(null).items(); }
}`, `List<String> asked = new ArrayList<>();
Function<String, Pages.Page> f = t -> { asked.add(t); return t == null ? new Pages.Page(List.of("a", "b"), "p2") : t.equals("p2") ? new Pages.Page(List.of(), "p3") : new Pages.Page(List.of("c"), null); };
checkEq(List.of("a", "b", "c"), Pages.all(f), "an empty page is not the end");
checkEq(Arrays.asList(null, "p2", "p3"), asked, "one call per page");
boolean refused = false; try { Pages.all(t -> new Pages.Page(List.of("x"), "same")); } catch (IllegalStateException e) { refused = true; }
check(refused, "repeated token");`, `import java.util.*;
import java.util.function.*;
class Pages {
    record Page(List<String> items, String next) { }
    static List<String> all(Function<String, Page> fetch) {
        List<String> out = new ArrayList<>();
        Set<String> seen = new HashSet<>();
        String token = null;
        do {
            Page p = fetch.apply(token);
            out.addAll(p.items());
            token = p.next();
            if (token != null && !seen.add(token)) throw new IllegalStateException("token repeats: " + token);
        } while (token != null);
        return out;
    }
}`],
  ['c', 'Retry properly', 'Write `class Retry` with `static int call(IntSupplier request, int maxAttempts, List<Long> pauses)`: calls `request` (returns a status). 429 and 500–599 are repeated until `maxAttempts` calls were made; everything else is returned at once. Before each repetition add the pause to `pauses`: 100, 200, 400 … ms, at most 1000. Return the last status.', `import java.util.*;
import java.util.function.*;
class Retry {
    static int call(IntSupplier request, int maxAttempts, List<Long> pauses) {
        int s = request.getAsInt();
        while (s != 200) { pauses.add(100L); s = request.getAsInt(); if (pauses.size() > maxAttempts) break; }
        return s;
    }
}`, `Function<int[], IntSupplier> script = a -> { int[] i = {0}; return () -> a[Math.min(i[0]++, a.length - 1)]; };
List<Long> p = new ArrayList<>();
checkEq(200, Retry.call(script.apply(new int[] {503, 429, 200}), 3, p), "third attempt");
checkEq(List.of(100L, 200L), p, "two pauses");
p = new ArrayList<>();
checkEq(403, Retry.call(script.apply(new int[] {403, 200}), 3, p), "403 is final");
checkEq(List.of(), p, "no pause");
p = new ArrayList<>();
checkEq(503, Retry.call(script.apply(new int[] {503}), 6, p), "gives up");
checkEq(List.of(100L, 200L, 400L, 800L, 1000L), p, "limit of the pause, none after the last attempt");`, `import java.util.*;
import java.util.function.*;
class Retry {
    static int call(IntSupplier request, int maxAttempts, List<Long> pauses) {
        long pause = 100;
        for (int a = 1; ; a++) {
            int s = request.getAsInt();
            boolean again = s == 429 || s >= 500 && s <= 599;
            if (!again || a >= maxAttempts) return s;
            pauses.add(pause);
            pause = Math.min(1000, pause * 2);
        }
    }
}`],
  ['c', 'The first source wins', 'Write `class Chain` with `static String resolve(LinkedHashMap<String, Supplier<String>> sources)`: ask the sources in order; the first that returns a non-null value wins, returned as `name: value`. A source that throws a `RuntimeException` counts as empty. Later sources must not be asked. If none delivers → `IllegalStateException` whose message contains all names, separated by `, `.', `import java.util.*;
import java.util.function.*;
class Chain {
    static String resolve(LinkedHashMap<String, Supplier<String>> sources) {
        String r = null;
        for (var e : sources.entrySet()) r = e.getKey() + ": " + e.getValue().get();
        return r;
    }
}`, `List<String> asked = new ArrayList<>();
LinkedHashMap<String, Supplier<String>> s = new LinkedHashMap<>();
s.put("env", () -> { asked.add("env"); return null; });
s.put("profile", () -> { asked.add("profile"); throw new RuntimeException("no file"); });
s.put("container", () -> { asked.add("container"); return "task-role"; });
s.put("imds", () -> { asked.add("imds"); return "instance-role"; });
checkEq("container: task-role", Chain.resolve(s), "first that delivers");
checkEq(List.of("env", "profile", "container"), asked, "the rest is not asked");
s.remove("container"); s.remove("imds");
String msg = ""; try { Chain.resolve(s); } catch (IllegalStateException e) { msg = e.getMessage(); }
check(msg.contains("env, profile"), "names in the message");`, `import java.util.*;
import java.util.function.*;
class Chain {
    static String resolve(LinkedHashMap<String, Supplier<String>> sources) {
        for (var e : sources.entrySet()) {
            try {
                String v = e.getValue().get();
                if (v != null) return e.getKey() + ": " + v;
            } catch (RuntimeException ignored) {
                // this source has nothing for us, ask the next one
            }
        }
        throw new IllegalStateException("no credentials from " + String.join(", ", sources.keySet()));
    }
}`],
],
'multi-cloud-awareness': [
  ['m', 'What corresponds to ECS on Fargate in Google Cloud?', ['BigQuery', 'Cloud Run', 'Compute Engine', 'Pub/Sub'], 1, 'Containers without own machines; Azure has Container Apps.'],
  ['m', 'What is the identity of a program called in Azure?', ['IAM role', 'Service account', 'Managed identity', 'Access key'], 2, 'It is an object in Entra ID.'],
  ['m', 'What is special about a VPC in Google Cloud?', ['It is global, with regional subnets', 'It has no firewall', 'It lies in one zone', 'It costs extra'], 0, 'Machines in different regions reach each other internally.'],
  ['m', 'To what does a subnet belong in AWS?', ['The whole region', 'An account group', 'The whole world', 'One availability zone'], 3, 'In Azure and Google it spans the region.'],
  ['m', 'Which Azure service is closest to a classic JMS broker?', ['Event Grid', 'Service Bus', 'Blob Storage', 'Event Hubs'], 1, 'Queues, topics, sessions and transactions over AMQP.'],
  ['m', 'You are Owner of an Azure storage account but may not read the blobs. Why?', ['A bug', 'The account is full', 'Managing and reading data are separate roles', 'Blobs are always public'], 2, 'You need a data role such as Storage Blob Data Reader.'],
  ['m', 'How long may a service with 99.9 % fail per year?', ['About 8.8 hours', '53 minutes', '3.65 days', '5 minutes'], 0, 'One thousandth of 8,760 hours.'],
  ['m', 'How do you calculate the availability of parts that are all needed?', ['Take the average', 'Take the best', 'Add them', 'Multiply them'], 3, 'So a long chain is worse than each part.'],
  ['m', 'Why do two copies in practice not reach the calculated value?', ['Rounding', 'Failures have common causes', 'Copies are slower', 'The formula is wrong'], 1, 'For example the same faulty deployment.'],
  ['m', 'What does the RTO describe?', ['The amount of lost data', 'The number of copies', 'The permitted time until operation resumes', 'The cost of a failure'], 2, 'The lost data is described by the RPO.'],
  ['m', 'Who determines RTO and RPO?', ['The business, knowing the price', 'The cloud provider', 'The database', 'The tester'], 0, 'IT names options and costs.'],
  ['m', 'What is a “pilot light”?', ['A complete second region with users', 'A monthly backup', 'A test environment', 'Replicated data, but applications switched off'], 3, 'They are started in an emergency.'],
  ['m', 'What is the RPO of a nightly backup in the worst case?', ['Zero', 'About 24 hours', '1 hour', 'It has none'], 1, 'Everything since the last backup is lost.'],
  ['m', 'What does an SLA of 99.99 % guarantee in practice?', ['That there is no failure', 'A second region', 'A credit if it is missed', 'Fast support'], 2, 'It is an agreement about money, not physics.'],
  ['m', 'What did GitLab’s incident of 2017 teach?', ['Backups must be restored regularly as a test', 'Databases are unsafe', 'Replication replaces backups', 'Scripts are forbidden'], 0, 'None of five methods worked as expected.'],
  ['m', 'Why does replication not replace a backup?', ['It is slower', 'It needs a VPN', 'It costs more', 'A mistaken DELETE is replicated too'], 3, 'A backup lets you go back in time.'],
  ['m', 'Which step comes first when saving costs?', ['Three-year commitment', 'Switching off what is not needed', 'Changing the cloud', 'Buying larger machines'], 1, 'Then reduce the size, then commit.'],
  ['m', 'Which figure shows best whether spending is healthy?', ['Total per month', 'Number of machines', 'Cost per business unit, such as per order', 'Price per vCPU'], 2, 'The total may grow with the business.'],
  ['m', 'When is a second cloud provider sensible?', ['For one system with a specific reason', 'Always, for safety', 'For each service twice', 'To save knowledge'], 0, 'Two active providers for the same system cost more than they bring.'],
  ['m', 'What helps most to keep a later move affordable?', ['An own cloud framework', 'Avoiding all managed services', 'Using three clouds', 'Containers, PostgreSQL, open standards and adapters'], 3, 'And a written exit plan.'],
  ['o', `double a = 0.999 * 0.999 * 0.999 * 0.999;
System.out.printf(Locale.ROOT, "%.3f%n", a);`, ['0.999', '0.996', '0.960', '1.000'], 1, 'Four parts in series.'],
  ['o', `double one = 0.99;
System.out.printf(Locale.ROOT, "%.4f%n", 1 - Math.pow(1 - one, 2));`, ['0.9999', '0.9801', '0.9900', '1.9800'], 0, 'Both must fail: 0.01 × 0.01.'],
  ['o', `double a = 0.9999;
System.out.println(Math.round((1 - a) * 365 * 24 * 60) + " min");`, ['5 min', '526 min', '53 min', '1 min'], 2, 'Four nines are 53 minutes per year.'],
  ['o', `LocalTime backup = LocalTime.of(2, 0), disaster = LocalTime.of(14, 0), running = LocalTime.of(18, 0);
System.out.println(Duration.between(backup, disaster).toHours() + " " + Duration.between(disaster, running).toHours());`, ['4 12', '16 4', '12 16', '12 4'], 3, 'Twelve hours of data lost, four hours of standstill.'],
  ['o', `int hoursOn = 5 * 12;
System.out.println(100 - hoursOn * 100 / 168 + " % saved");`, ['36 % saved', '65 % saved', '50 % saved', '64 % saved'], 1, '60 of 168 hours; integer division gives 35.'],
  ['o', `Map<String, String> dict = Map.of("S3", "Cloud Storage", "SQS", "Pub/Sub", "ECS", "Cloud Run");
System.out.println(dict.get("SQS") + ", " + dict.getOrDefault("RDS", "look it up"));`, ['Pub/Sub, look it up', 'Pub/Sub, null', 'Cloud Run, look it up', 'SQS, RDS'], 0, 'The dictionary has no entry for RDS (Cloud SQL).'],
  ['o', `List<Integer> primary = new ArrayList<>(List.of(1, 2, 3));
List<Integer> backup = List.copyOf(primary), replica = primary;
primary.clear();
System.out.println(replica.size() + " " + backup.size());`, ['3 3', '0 0', '0 3', '3 0'], 2, 'The mistake reaches the replica at once, not the backup.'],
  ['o', `double commit = 1000 * 0.6, used = 500;
System.out.println(commit > used ? "paid for nothing: " + (int) (commit - used) : "fine");`, ['fine', 'paid for nothing: 400', 'paid for nothing: 500', 'paid for nothing: 100'], 3, 'Whoever commits before reducing pays for unused capacity.'],
  ['o', `int cents = 420_000, orders = 1_400_000;
System.out.println(cents / orders + " " + (double) cents / orders);`, ['0.3 0.3', '0 0.3', '3 0.3', '0 0'], 1, 'Integer division hides the 0.3 cents per order.'],
  ['o', `double lb = 0.9999, app = 0.9999, pay = 0.999;
System.out.println(lb * app * pay < pay);`, ['true', 'false', 'equal', 'an exception'], 0, 'A chain is never better than its weakest part.'],
  ['o', `Duration need = Duration.parse("PT1H"), pilot = Duration.ofMinutes(45), restore = Duration.ofHours(8);
System.out.println((pilot.compareTo(need) <= 0) + " " + (restore.compareTo(need) <= 0));`, ['true true', 'false true', 'true false', 'false false'], 2, 'A pilot light meets an RTO of one hour, a restore of eight hours does not.'],
  ['o', `int incidents = 14, ownDeployments = 11;
System.out.println(ownDeployments * 100 / incidents + " %");`, ['11 %', '21 %', '14 %', '78 %'], 3, 'So canary releases bring more than a second region here.'],
  ['t', 'You know AWS, the new project runs on Azure. How do you proceed?', 'I transfer the concepts and look up the names: accounts become subscriptions with resource groups, roles become managed identities with role assignments on a scope, ECS becomes Container Apps, S3 Blob Storage, SQS Service Bus, Secrets Manager Key Vault, CloudWatch Azure Monitor. With containers, PostgreSQL and OpenTelemetry the application hardly changes.\nThen I look specifically at the differences: identity through Entra ID, separate roles for managing and reading data, subnets across zones, guarantees and limits of Service Bus such as lock duration and sessions. For the first week I take a small service completely through: pipeline with OIDC, identity, secret, network, logs, alarm. Architecture rules such as several zones, no keys and infrastructure as code remain the same, only the Terraform provider is another one.'],
  ['t', 'How do you calculate and improve the availability of a system?', 'If a request needs several parts, their availabilities multiply; with four parts of 99.9 percent only 99.6 remain. With redundant parts the failure probabilities multiply, provided the failures are independent. This condition is the weak point: common deployments, configurations, certificates and regions make copies fail together.\nTo improve, I look at the incidents of the past year first. Often most are home-made, so canary releases, automatic rollback and expiry alarms bring most. Then I shorten the chain: what need not be answered at once goes through a queue, and optional parts get a fallback, so that they no longer count. Next comes redundancy over zones. A second region follows only if the calculation demands it. The target itself is an SLO that fits the business, since every additional nine costs a multiple.'],
  ['t', 'Explain RTO and RPO with an example.', 'RPO says how much data may be lost, measured in time. RTO says how long recovery may take. Example: backup at 2 a.m., failure at 2 p.m., operation again at 6 p.m. Then twelve hours of data are lost and the standstill was four hours. If an RPO of five minutes and an RTO of one hour were agreed, the plan was not sufficient.\nFor the RPO the kind of copy is decisive: nightly backup up to 24 hours, log archiving some minutes, asynchronous replication seconds, synchronous zero. For the RTO the degree of preparation counts: building everything anew takes hours, starting a prepared environment minutes. The values come from the business: what does an hour cost? Then I offer plans with prices. Different systems get different targets, and practice tests show whether the values are really reached.'],
  ['t', 'Which strategies for disaster recovery are there, and when do you choose which?', 'Backup and restore: copies of data and images in another region and the infrastructure as code. It is cheap and takes hours; suitable for internal systems. Pilot light: the database is replicated permanently, everything else is prepared but switched off; tens of minutes. Warm standby: a reduced complete copy runs constantly and is scaled up; minutes. Active/active: several regions serve users at the same time; practically no standstill, but more than double the cost, and simultaneous changes to the same data have to be resolved.\nI take the cheapest one that meets RTO and RPO, per system. Several zones in one region cover most failures already. For every variant one has to consider DNS switching, quotas, secrets and images in the second region, and the way back. Without regular practice all of them are just theory.'],
  ['t', 'The cloud bill has doubled in two months. What do you do?', 'I look at Cost Explorer or its equivalent by service, then by tag and by day. A doubling usually has a date: on that day something was deployed, switched on or grew. Typical causes are DEBUG logs, a job in an endless loop, traffic through NAT or between regions, a forgotten test environment, or an autoscaling without a maximum.\nThe acute cause is stopped. Then the systematic part: switch off idle resources, stop test environments at night, reduce machines and databases to the measured need, set lifecycle rules for storage and logs, use ARM. Only then do I commit for the base load. To prevent it from happening again: tags are mandatory, each team sees its costs weekly, budgets with alarms and anomaly detection. I compare with the business, because if orders doubled as well, the cost per order is unchanged.'],
  ['t', 'What do you think of multi-cloud?', 'For a single system, active operation in two clouds rarely pays off. You can only use the common minimum, need knowledge and tools twice, pay for traffic between them, and the added complexity causes more failures than the rare outage of a provider. Against outages, several zones and possibly a second region of the same provider help better.\nIt is sensible per system: analysis in BigQuery, the shop on AWS, or because a customer or law prescribes it. Often it simply arises through acquisitions; then common identity, monitoring and infrastructure code are important. What I always do is to keep an exit affordable: containers, PostgreSQL, open protocols, adapters around special services, and a written plan with an estimate of data and time. Regulated industries demand such a plan anyway. This costs little and gives negotiating power.'],
  ['t', 'How do the identity models of the three clouds differ?', 'All want the same: temporary credentials for programs without a stored key. AWS has roles with policies as JSON, which I often write myself, very fine-grained, including conditions; resources can carry their own policies, and the account is the border. Azure uses Entra ID, the same directory as for employees; a program receives a managed identity, and roles are assigned on a scope from management group to single resource. Managing a resource and reading its data are separate roles.\nGoogle has service accounts within projects, and roles are inherited downwards from the organisation. Key files for service accounts are possible but should be blocked. For outside programs all three support federation by OIDC, for example from GitHub Actions. In Java, each SDK has a default chain that finds the identity, so the code remains nearly the same.'],
  ['t', 'How do you test a recovery plan?', 'Not by reading it. Each quarter I restore the backup into an empty environment that is created from the infrastructure code, start the application, and check with prepared queries whether numbers and latest records are right. The time is measured from the alarm to the first successful test order; this is the real RTO, and the age of the latest record the real RPO.\nIn addition there are smaller exercises: trigger a database failover in the test environment, remove a zone from the load balancer, block a dependency. The runbook is followed by someone who did not write it, since that shows the gaps. Typical findings are missing rights, quotas in the second region, secrets that exist only in the first, long DNS TTLs, or that the runbook lies on the failed system. The findings become tickets with dates. And the way back is practised, too.'],
  ['t', 'Which hidden costs are often forgotten in cloud architectures?', 'Data transfer first: traffic to the internet, between zones and regions, and through NAT gateways is charged per gigabyte and does not appear in any diagram. A chatty microservice landscape across zones can become expensive. Then observability: logs, metrics with many dimensions, and traces sometimes cost more than the computing.\nThen small things that add up: public IPv4 addresses, snapshots and old versions, idle load balancers, KMS calls, minimum durations of storage classes. Managed services charge for provisioned size, even at night. And finally people: upgrades of Kubernetes, on-call, security patches. A cluster for three services costs more in working time than in dollars. So I estimate with the pricing calculator including transfer, compare after a month with reality, and correct the assumptions.'],
  ['t', 'A manager demands 99.999 percent for a web shop. How do you react?', 'I translate the number: five minutes of failure per year, including deployments, mistakes and all suppliers. Then I calculate the current chain. If an order waits for a payment provider with 99.9 percent, the target is mathematically impossible, no matter what I build. So first the process has to change, for example accepting orders and charging later.\nNext I ask what a minute of failure costs, and present steps with price and effect: better deployments, several zones, fallback for optional parts, second region. From our incident list I show which step would have prevented how many failures. Usually the conversation ends with a target such as 99.95 percent for ordering and less for the rest, measured as an SLO from the user’s view with an error budget. That is honest, affordable and can be checked.'],
  ['c', 'Availability of a system', 'Write `class Sla` with `static double system(List<double[]> parts)`: each part is `{availability, copies}`; a part works if at least one of its (independent) copies works, and the system needs all parts. Empty list → 1.0. And `static long minutesPerYear(double availability)`: failure in minutes, rounded, with 365 days.', `import java.util.*;
class Sla {
    static double system(List<double[]> parts) { return parts.stream().mapToDouble(p -> p[0]).average().orElse(1); }
    static long minutesPerYear(double availability) { return Math.round(availability * 525600); }
}`, `check(Math.abs(Sla.system(List.of(new double[] {0.99, 2})) - 0.9999) < 1e-9, "two copies");
check(Math.abs(Sla.system(List.of(new double[] {0.999, 1}, new double[] {0.999, 1})) - 0.998001) < 1e-9, "two in series");
check(Math.abs(Sla.system(List.of(new double[] {0.9, 3}, new double[] {0.5, 1})) - 0.4995) < 1e-9, "mixed");
checkEq(1.0, Sla.system(List.of()), "nothing needed");
checkEq(53L, Sla.minutesPerYear(0.9999), "four nines");
checkEq(0L, Sla.minutesPerYear(1.0), "never");`, `import java.util.*;
class Sla {
    static double system(List<double[]> parts) {
        double a = 1;
        for (double[] p : parts) a *= 1 - Math.pow(1 - p[0], p[1]);
        return a;
    }
    static long minutesPerYear(double availability) { return Math.round((1 - availability) * 365 * 24 * 60); }
}`],
  ['c', 'The cheapest plan', 'Write `class Recovery` with a `record Plan(String name, int rtoMinutes, int rpoMinutes, int cost)` inside it and `static String choose(List<Plan> plans, int maxRto, int maxRpo)`: the name of the cheapest plan that meets both limits (equal is enough); with equal cost the one with the smaller RTO; if none fits, `"none"`.', `import java.util.*;
class Recovery {
    record Plan(String name, int rtoMinutes, int rpoMinutes, int cost) { }
    static String choose(List<Plan> plans, int maxRto, int maxRpo) {
        return plans.stream().filter(p -> p.rtoMinutes() < maxRto).findFirst().map(Plan::name).orElse("none");
    }
}`, `List<Recovery.Plan> p = List.of(new Recovery.Plan("active", 1, 0, 110), new Recovery.Plan("warm", 5, 1, 50), new Recovery.Plan("backup", 480, 1440, 5), new Recovery.Plan("pilot", 45, 1, 20), new Recovery.Plan("pilot2", 30, 1, 20));
checkEq("backup", Recovery.choose(p, 480, 1440), "limits are inclusive");
checkEq("pilot2", Recovery.choose(p, 60, 5), "same cost, faster");
checkEq("warm", Recovery.choose(p, 10, 5), "minutes");
checkEq("active", Recovery.choose(p, 480, 0), "no data loss allowed");
checkEq("none", Recovery.choose(p, 0, 0), "impossible");`, `import java.util.*;
class Recovery {
    record Plan(String name, int rtoMinutes, int rpoMinutes, int cost) { }
    static String choose(List<Plan> plans, int maxRto, int maxRpo) {
        return plans.stream()
            .filter(p -> p.rtoMinutes() <= maxRto && p.rpoMinutes() <= maxRpo)
            .min(Comparator.comparingInt(Plan::cost).thenComparingInt(Plan::rtoMinutes))
            .map(Plan::name).orElse("none");
    }
}`],
  ['c', 'Costs by team', 'Write `class Bill` with a `record Item(String team, String service, double cost)` inside it (`team` may be null) and `static List<String> report(List<Item> items)`: one line per team, `team: sum (biggest service)`, highest sum first (same sum: by name), sums rounded to whole numbers. Items without a team go under `untagged`. The biggest service is the one with the highest sum within the team.', `import java.util.*;
class Bill {
    record Item(String team, String service, double cost) { }
    static List<String> report(List<Item> items) {
        List<String> out = new ArrayList<>();
        for (Item i : items) out.add(i.team() + ": " + Math.round(i.cost()) + " (" + i.service() + ")");
        return out;
    }
}`, `List<Bill.Item> items = List.of(new Bill.Item("orders", "logs", 300), new Bill.Item("orders", "db", 250.4), new Bill.Item("orders", "db", 100),
    new Bill.Item(null, "vm", 900), new Bill.Item("mail", "sqs", 2.5), new Bill.Item("auth", "vm", 2.6));
checkEq(List.of("untagged: 900 (vm)", "orders: 650 (db)", "auth: 3 (vm)", "mail: 3 (sqs)"), Bill.report(items), "grouped and sorted");
checkEq(List.of(), Bill.report(List.of()), "nothing");`, `import java.util.*;
class Bill {
    record Item(String team, String service, double cost) { }
    static List<String> report(List<Item> items) {
        Map<String, Map<String, Double>> t = new TreeMap<>();
        for (Item i : items)
            t.computeIfAbsent(i.team() == null ? "untagged" : i.team(), k -> new TreeMap<>()).merge(i.service(), i.cost(), Double::sum);
        Map<String, Double> sum = new HashMap<>();
        t.forEach((k, m) -> sum.put(k, m.values().stream().mapToDouble(d -> d).sum()));
        List<String> names = new ArrayList<>(t.keySet());
        names.sort(Comparator.comparingDouble((String n) -> -sum.get(n)).thenComparing(n -> n));
        List<String> out = new ArrayList<>();
        for (String n : names) {
            String top = Collections.max(t.get(n).entrySet(), Map.Entry.comparingByValue()).getKey();
            out.add(n + ": " + Math.round(sum.get(n)) + " (" + top + ")");
        }
        return out;
    }
}`],
],
};
