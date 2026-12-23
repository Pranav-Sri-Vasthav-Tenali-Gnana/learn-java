import { lesson } from '../mk.js';
export default {
'aws-foundations': lesson({
  min: 26,
  learn: ['Place an application in regions and availability zones', 'Read an IAM policy and predict the decision', 'Use roles instead of stored access keys', 'Lay out a VPC with public and private subnets', 'Tell security groups from network ACLs', 'Find the reason for “AccessDenied” and for a timeout'],
  met: ['Question', 'Means', 'Trap'],
  boxes: [['iam', 'IAM', 'key', 'who may do what'], ['pub', 'Public subnet', 'globe', 'load balancer'], ['app', 'Private subnet', 'server', 'your JVMs'], ['db', 'Data subnet', 'db', 'no way out']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'ACCOUNT', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The same jar, but whose computer, whose network, whose permission?',
      p: ['A Spring Boot service runs on your laptop. It reads files, talks to PostgreSQL and sends messages. On AWS the jar stays the same, but three questions are new: **where** does it run (region, availability zone), **who can reach it** (VPC, subnets, security groups) and **what may it do** (IAM). Almost every first evening with AWS is lost on one of these three.',
          'This lesson gives you the ground for all others. You do not need to know 200 services. You need the model behind them: every service is an HTTP API, every call is signed, every call is checked by IAM, and everything with an IP address sits in a network you design.'],
      c: ['key', 'Where (region), who reaches it (network), what may it do (IAM): three separate questions.'], on: ['app'], note: 'java -jar shop.jar   → where? reachable by whom? allowed to do what?', m: ['what is new?', 'place, network, rights', 'learning 200 services'] },
    { tag: 'CONCEPT', n: 'Regions, AZs', h: 'Region = a place on the map, AZ = a separate data centre',
      p: ['A **region** such as `ap-south-1` (Mumbai) or `eu-central-1` (Frankfurt) is independent of the others: own APIs, own data. Nothing is copied to another region unless you arrange it. A region has at least three **availability zones** (AZs): one or more data centres with their own power and cooling, up to about 100 km apart, connected by fibre with a latency of roughly a millisecond.',
          'From this follows the basic layout: run at least two copies in different AZs, since a zone can fail as a whole. Choose the region by the law (where must the data stay?), distance to the users, available services and price. AZ names are a trap: `ap-south-1a` can be a different building in your account than in mine; the stable name is the **AZ ID** (`aps1-az1`).'],
      c: ['key', 'High availability starts with two AZs; a second region is a decision about disasters.'], on: ['pub', 'app', 'db'], o: { mem: { l: 'ap-south-1', c: ['AZ a: app 1, DB primary', 'AZ b: app 2, DB standby', 'AZ c: app 3'], hl: [0, 1] } }, note: 'region → 3+ AZs → subnets → instances', m: ['what fails together?', 'one AZ', 'all copies in one AZ'], hub: [['sys', 'availability-slos']] },
    { tag: 'CONCEPT', n: 'Accounts', h: 'The account is the strongest wall',
      p: ['An AWS **account** is the border for permissions, limits and bills. Companies use many: at least one each for production, test and shared tools, tied together by **AWS Organizations**. A mistake in the test account cannot delete the production database, whatever rights the person has there. **Service control policies** (SCPs) set outer limits, for instance “no region except Frankfurt”.',
          'The **root user** (the e-mail address of the registration) can do everything and cannot be restricted by IAM. Give it MFA, no access keys, and use it only for the few things that need it. People sign in through **IAM Identity Center** with the company login and get temporary credentials, never a personal IAM user with a password that lives for ever.'],
      c: ['warn', 'Never create access keys for the root user.'], on: ['iam'], o: { mem: { l: 'ORGANIZATION', c: ['prod', 'test', 'shared tools', 'log archive'], hl: [0] } }, note: 'prod ≠ test: two accounts, not two name prefixes', m: ['strongest border?', 'the account', 'names like prod-*'] },
    { tag: 'CONCEPT', n: 'IAM words', h: 'Principal, action, resource, condition',
      p: ['Each API call is a sentence: **principal** (who) wants to do an **action** (`s3:GetObject`) on a **resource** (an ARN such as `arn:aws:s3:::invoices/2026/7.pdf`) under certain **conditions** (from this network, with MFA). A **policy** is a JSON document with statements that allow or deny such sentences.',
          'Policies hang in two places. **Identity-based** ones are attached to a user, group or role: “this role may read that bucket”. **Resource-based** ones hang on the thing itself: a bucket policy, a queue policy, a key policy. Inside one account it is enough if either allows. Across accounts both sides must agree: the visitor’s policy and the owner’s policy. That is why a cross-account call fails although “the role has all rights”.'],
      table: [['Word', 'Example'], ['principal', 'role/shop-service'], ['action', 's3:GetObject'], ['resource', 'arn:aws:s3:::invoices/*'], ['condition', 'aws:SourceVpce = vpce-1a2b'], ['effect', 'Allow or Deny']],
      c: ['key', 'Same account: one Allow is enough. Another account: both sides must allow.'], on: ['iam'], note: '{"Effect":"Allow","Action":"s3:GetObject","Resource":"arn:aws:s3:::invoices/*"}', m: ['who may what?', 'policy sentences', 'forgetting the owner side'] },
    { tag: 'THEORY', n: 'Evaluation', h: 'Deny beats allow, and silence means no',
      p: ['The decision follows a fixed order. (1) Is there an explicit `Deny` anywhere? Then no, finally. (2) Is the call within the outer limits: SCP of the organisation, **permissions boundary** of the role, session policy? These never grant anything; they only cut. (3) Does some policy `Allow` it? Then yes. (4) Otherwise no: the **implicit deny**.',
          'The first code tab contains this algorithm in 30 lines. Try it: a role with `s3:*` and a statement `Deny s3:DeleteObject` can do everything but delete. No second Allow, wherever it hangs, brings the right back. So use Deny for guard rails (“nobody deletes backups”) and Allow for daily work.'],
      c: ['key', 'Explicit deny > allow > implicit deny.'], on: ['iam'], bad: ['db'], o: { mem: { l: 'DECISION', c: ['1 explicit Deny? → no', '2 within SCP / boundary?', '3 any Allow? → yes', '4 nothing → no'], hl: [0, 3] } }, note: 'Allow s3:*  +  Deny s3:DeleteObject  →  delete is denied', m: ['who wins?', 'explicit Deny', 'a second Allow'] },
    { tag: 'CONCEPT', n: 'Roles', h: 'Roles: rights without a password',
      p: ['A **role** has permissions but no password. Whoever may **assume** it gets temporary credentials from STS: access key, secret key and session token, valid from 15 minutes to 12 hours. Its **trust policy** says who may assume it: a service (`ec2.amazonaws.com`, `lambda.amazonaws.com`), another account, or an outside identity provider such as GitHub (OIDC).',
          'Your Java service gets a role from where it runs: instance profile on EC2, task role on ECS, Pod Identity or IRSA on EKS, execution role on Lambda. The SDK finds the credentials by itself and renews them before they expire. So the code contains no key at all: `S3Client.create()` is enough. If you ever see `AKIA…` in a properties file, that is a long-lived key and a finding for the next audit.'],
      c: ['key', 'In AWS, no code and no configuration contains an access key.'], on: ['iam', 'app'], f: [['iam', 'app', 'good', 'temporary keys']], note: 'S3Client.create()   // the credentials come from the role', m: ['where are the keys?', 'role + STS', 'AKIA… in a file'] },
    { tag: 'PROBLEM', n: 'Least privilege', h: '`"Action": "*"` works at once, and that is the problem',
      p: ['Late in the evening the deployment fails with `AccessDenied`. Somebody attaches `AdministratorAccess`, it runs, and it stays for three years. Then a library with a hole lets an attacker execute one HTTP request inside your service, and that service may delete every database in the account.',
          'Start from the error message instead: it names the action, the resource and which kind of policy is missing. Grant exactly that. **IAM Access Analyzer** can generate a policy from the calls recorded in CloudTrail, and shows unused rights. A dangerous single right is `iam:PassRole` on `*`: whoever may give any role to a new machine owns the rights of the strongest role.'],
      c: ['warn', '`iam:PassRole` with Resource `*` is administrator by a detour.'], bad: ['iam'], on: ['app'], note: 'not authorized to perform: s3:PutObject on arn:aws:s3:::invoices/… because no identity-based policy allows', m: ['which rights?', 'those from the message', '"Action": "*"'] },
    { tag: 'CONCEPT', n: 'VPC', h: 'A VPC is your own address range',
      p: ['A **VPC** is a private network in one region with a range of addresses, for example `10.0.0.0/16`: 65,536 addresses. You cut it into **subnets**, and each subnet lies in exactly **one** AZ. AWS keeps five addresses per subnet for itself, so a `/24` has 251 usable ones. The second code tab calculates this.',
          'Choose the size with care. Ranges must not overlap with those of networks you want to connect later (office, other VPCs), or no route is possible. On EKS each pod normally takes an address of the subnet, and a `/26` (59 addresses) is full after a few nodes. A subnet can’t be enlarged afterwards; you would add a second range to the VPC. Plan `/20` or larger for the subnets with your applications.'],
      c: ['warn', 'Two VPCs with the same range can never be connected directly.'], on: ['pub', 'app', 'db'], o: { mem: { l: '10.0.0.0/16', c: ['10.0.0.0/20 app a', '10.0.16.0/20 app b', '10.0.32.0/20 app c', '10.0.48.0/24 public a'], hl: [0, 1, 2] } }, note: '/16 = 65,536   ·   /20 = 4,096 (4,091 usable)   ·   /24 = 256 (251 usable)', m: ['how large?', '/16, subnets /20', 'overlapping ranges'] },
    { tag: 'CONCEPT', n: 'Routes', h: 'Public or private is decided by the route table',
      p: ['A subnet is called **public** if its route table sends `0.0.0.0/0` to an **internet gateway**. It is **private** if it does not. There is no checkbox for it. The usual layout: load balancers in public subnets, your JVMs in private ones, databases in a third group with no way out at all.',
          'Private machines still want to reach out, for updates or a payment provider. A **NAT gateway** makes this possible: out yes, in no. It costs per hour and per gigabyte, and large bills often come from traffic to S3 through NAT. The remedy is free: a **gateway endpoint** for S3 and DynamoDB, one entry in the route table. For other services there are interface endpoints (PrivateLink), which cost money but keep the traffic in the AWS network.'],
      table: [['Subnet', '0.0.0.0/0 goes to', 'Contains'], ['public', 'internet gateway', 'load balancer, NAT gateway'], ['private', 'NAT gateway', 'your services'], ['isolated', 'no route', 'databases, caches']],
      c: ['tip', 'Add the free gateway endpoints for S3 and DynamoDB to every VPC.'], on: ['pub', 'app'], f: [['app', 'pub', 'good', 'out via NAT']], note: 'S3 through NAT: paid per GB   ·   through a gateway endpoint: free', m: ['public or private?', 'the route', 'JVMs with a public IP'], hub: [['docker', 'container-networking']] },
    { tag: 'CONCEPT', n: 'Security groups', h: 'Security groups: the firewall around each thing',
      p: ['A **security group** is a list of what may come in and go out at a network interface. It only knows allow rules, everything else is blocked. It is **stateful**: if a request may come in, the answer may go out without another rule. The source can be another security group instead of an address, and that is its best feature.',
          'So the rules read like the architecture: `sg-alb` accepts 443 from everywhere; `sg-app` accepts 8080 **from sg-alb**; `sg-db` accepts 5432 **from sg-app**. New instances need no change, since membership counts, not the address. A **network ACL** works at the subnet, is **stateless** (answers need their own rule for ports 1024–65535) and also knows deny. Most teams leave it at “allow all” and work with groups.'],
      table: [['', 'Security group', 'Network ACL'], ['applies to', 'network interface', 'subnet'], ['state', 'stateful', 'stateless'], ['rules', 'allow only', 'allow and deny, in order'], ['source', 'address or group', 'address only']],
      c: ['key', 'Use groups as the source: “5432 from sg-app”, never “5432 from 0.0.0.0/0”.'], on: ['pub', 'app', 'db'], f: [['pub', 'app', 'good', '8080'], ['app', 'db', 'good', '5432']], note: 'sg-db: 5432 from sg-app', m: ['who may connect?', 'group to group', '0.0.0.0/0 on 5432'] },
    { tag: 'CASE', n: 'Two errors', h: 'Case: `AccessDenied` or timeout? Two different worlds',
      p: ['The error tells you where to look. **AccessDenied** (HTTP 403) means: the request arrived, IAM said no. The network is fine. Read the message, check the identity with `aws sts get-caller-identity` (often it is not the role you believe), then the policies on both sides, also the KMS key if the data is encrypted.',
          'A **timeout** means: packets disappear. IAM is not involved at all. Security groups drop silently, so `connect timed out` points to a group, a route or a missing NAT gateway or endpoint. **Connection refused** is something else again: the machine was reached, but nobody listens on the port, for instance because Spring Boot binds to another one. Three messages, three places. People who change policies because of a timeout search for hours.'],
      table: [['Symptom', 'Look at'], ['403 AccessDenied', 'IAM: identity, policy, key policy'], ['connect timed out', 'security group, route, NAT, endpoint'], ['connection refused', 'process, port, bind address'], ['UnknownHostException', 'DNS settings of the VPC']],
      c: ['key', '403 = IAM. Timeout = network. Refused = your process.'], bad: ['iam', 'app'], note: 'aws sts get-caller-identity   # who am I really?', m: ['where to look?', 'the kind of error', 'IAM for a timeout'] },
    { tag: 'TRADE-OFF', n: 'By code', h: 'Click for learning, code for everything that stays',
      p: ['In the console you see quickly how things hang together. But nobody can review a click, and nobody can repeat 60 of them in the second account. What stays belongs in **infrastructure as code**: Terraform or OpenTofu, CloudFormation, or the **CDK**, where you describe the infrastructure in Java and it generates CloudFormation.',
          'Put **tags** on everything from the first day: `service`, `team`, `environment`. Without them, the bill at the end of the month is a number nobody can divide. And set a **budget** with an alarm before you start anything: the classic beginner’s bill comes from a NAT gateway and a forgotten database that ran for three months.'],
      c: ['tip', 'First thing in a new account: MFA for root, a budget alarm, CloudTrail.'], on: ['iam', 'pub', 'app', 'db'], note: 'tags: service=shop, team=orders, environment=prod', m: ['repeatable?', 'IaC, tags, budget', '60 clicks'] },
    { tag: 'BRIDGE', n: 'Metadata', h: 'How the JVM finds out who it is',
      p: ['On EC2, a machine can ask a special address for facts about itself and for its role credentials: `169.254.169.254`, the **instance metadata service**. In 2019 an attacker used an SSRF hole in a web application to call exactly this address and copied data of 100 million people from Capital One’s buckets.',
          'Since then there is **IMDSv2**: first a `PUT` for a token, then the request with that token in a header. A simple SSRF can only do `GET`, so it fails. Enforce it (`HttpTokens: required`; it is the default for new instance types). ECS uses `169.254.170.2` instead, and Lambda provides environment variables. The SDK handles all of this, but you should know that whoever can make your service call any URL may get its role.'],
      c: ['warn', 'SSRF plus a powerful role is a data breach: require IMDSv2 and keep roles small.'], bad: ['app'], on: ['iam'], note: 'PUT /latest/api/token → GET /latest/meta-data/… with X-aws-ec2-metadata-token', m: ['where do keys come from?', 'metadata service', 'IMDSv1'] },
    { tag: 'RECAP', n: 'Rules', h: 'The ground on which everything stands',
      p: ['Go through the table for a service you know. If you can fill in the right-hand column, you understand its place in AWS, even if you have never clicked it together yourself.',
          'In interviews, the question is often “design the network for a three-tier application”. Draw one VPC over three AZs, three kinds of subnets, load balancer in public, applications in private, database isolated with a standby in another AZ, security groups that refer to each other, endpoints for S3, roles per service. Then say what happens when one AZ fails. This one picture answers half of the follow-up questions.'],
      table: [['Question', 'Good answer'], ['how many AZs?', 'at least two, better three'], ['access keys?', 'none; roles'], ['who wins?', 'explicit Deny'], ['subnet public?', 'route to an internet gateway'], ['database reachable from?', 'sg-app only'], ['traffic to S3?', 'gateway endpoint'], ['timeout?', 'network, not IAM']],
      c: ['key', 'Roles, three kinds of subnets, groups that refer to groups, two or more AZs.'], on: ['iam', 'pub', 'app', 'db'], note: 'ALB (public) → JVMs (private) → DB (isolated), × 3 AZs', m: ['solid ground?', '7 answers', 'default VPC, admin role'] },
  ],
  code: { title: 'JAVA', name: 'IamDecision.java', noviz: true, src: `import java.util.*;

public class IamDecision {
    enum Effect { ALLOW, DENY }
    record Statement(Effect effect, List<String> actions, List<String> resources) {
        boolean matches(String action, String resource) {
            return actions.stream().anyMatch(p -> like(p.toLowerCase(), action.toLowerCase()))
                && resources.stream().anyMatch(p -> like(p, resource));
        }
    }
    // * stands for any text, ? for one character
    static boolean like(String pattern, String text) {
        return text.matches(("\\\\Q" + pattern + "\\\\E").replace("*", "\\\\E.*\\\\Q").replace("?", "\\\\E.\\\\Q"));
    }

    // boundary = null: no outer limit. A boundary never grants anything, it only cuts.
    static String decide(List<Statement> policies, List<Statement> boundary, String action, String resource) {
        for (Statement s : policies)
            if (s.effect() == Effect.DENY && s.matches(action, resource)) return "DENIED (explicit deny)";
        if (boundary != null && boundary.stream().noneMatch(s -> s.effect() == Effect.ALLOW && s.matches(action, resource)))
            return "DENIED (outside the boundary)";
        for (Statement s : policies)
            if (s.effect() == Effect.ALLOW && s.matches(action, resource)) return "ALLOWED";
        return "DENIED (implicit: nobody allowed it)";
    }

    public static void main(String[] args) {
        String bucket = "arn:aws:s3:::invoices/";
        List<Statement> role = List.of(
            new Statement(Effect.ALLOW, List.of("s3:*"), List.of(bucket + "*")),
            new Statement(Effect.ALLOW, List.of("sqs:SendMessage"), List.of("arn:aws:sqs:*:*:orders")),
            new Statement(Effect.DENY, List.of("s3:Delete*"), List.of("*")));

        String[][] calls = {
            {"s3:GetObject", bucket + "2026/7.pdf"},
            {"s3:DeleteObject", bucket + "2026/7.pdf"},
            {"s3:GetObject", "arn:aws:s3:::salaries/2026.csv"},
            {"sqs:SendMessage", "arn:aws:sqs:ap-south-1:111122223333:orders"},
            {"sqs:PurgeQueue", "arn:aws:sqs:ap-south-1:111122223333:orders"}};
        for (String[] c : calls) System.out.printf("%-16s %s%n", c[0], decide(role, null, c[0], c[1]));

        System.out.println("-- with a boundary that only knows S3");
        List<Statement> boundary = List.of(new Statement(Effect.ALLOW, List.of("s3:*"), List.of("*")));
        for (String[] c : calls) System.out.printf("%-16s %s%n", c[0], decide(role, boundary, c[0], c[1]));
    }
}`, out: `s3:GetObject     ALLOWED
s3:DeleteObject  DENIED (explicit deny)
s3:GetObject     DENIED (implicit: nobody allowed it)
sqs:SendMessage  ALLOWED
sqs:PurgeQueue   DENIED (implicit: nobody allowed it)
-- with a boundary that only knows S3
s3:GetObject     ALLOWED
s3:DeleteObject  DENIED (explicit deny)
s3:GetObject     DENIED (implicit: nobody allowed it)
sqs:SendMessage  DENIED (outside the boundary)
sqs:PurgeQueue   DENIED (outside the boundary)`, note: 'The evaluation order of IAM inside one account, reduced to its core.' },
  codes: [
    { title: 'JAVA', name: 'Subnets.java', src: `import java.util.*;

public class Subnets {
    static long toLong(String ip) { long v = 0; for (String p : ip.split("\\\\.")) v = v << 8 | Integer.parseInt(p); return v; }
    static String toIp(long v) { return (v >> 24 & 255) + "." + (v >> 16 & 255) + "." + (v >> 8 & 255) + "." + (v & 255); }

    record Cidr(long base, int bits) {
        static Cidr of(String s) {
            String[] p = s.split("/"); int bits = Integer.parseInt(p[1]);
            long size = 1L << (32 - bits);
            return new Cidr(toLong(p[0]) / size * size, bits);
        }
        long size() { return 1L << (32 - bits); }
        boolean overlaps(Cidr o) { return base < o.base + o.size() && o.base < base + size(); }
        @Override public String toString() { return toIp(base) + "/" + bits; }
    }

    // cuts ranges one after another out of the VPC, each aligned to its own size
    static List<Cidr> cut(Cidr vpc, int... bits) {
        List<Cidr> out = new ArrayList<>(); long next = vpc.base();
        for (int b : bits) {
            long size = 1L << (32 - b);
            next = (next + size - 1) / size * size;
            if (next + size > vpc.base() + vpc.size()) throw new IllegalArgumentException("VPC is full at /" + b);
            out.add(new Cidr(next, b)); next += size;
        }
        return out;
    }

    public static void main(String[] args) {
        Cidr vpc = Cidr.of("10.0.0.0/16");
        System.out.println("VPC " + vpc + ": " + vpc.size() + " addresses");
        String[] names = {"app a", "app b", "app c", "public a", "public b", "public c", "data a", "data b", "data c"};
        List<Cidr> nets = cut(vpc, 20, 20, 20, 24, 24, 24, 24, 24, 24);
        for (int i = 0; i < names.length; i++)
            System.out.printf("%-9s %-15s %5d usable%n", names[i], nets.get(i), nets.get(i).size() - 5);

        System.out.println("office 10.0.40.0/22 overlaps app c: " + Cidr.of("10.0.40.0/22").overlaps(nets.get(2)));
        System.out.println("other VPC 10.1.0.0/16 overlaps:     " + Cidr.of("10.1.0.0/16").overlaps(vpc));
        try { cut(Cidr.of("10.0.0.0/24"), 26, 26, 26, 26, 28); }
        catch (IllegalArgumentException e) { System.out.println(e.getMessage()); }
    }
}`, out: `VPC 10.0.0.0/16: 65536 addresses
app a     10.0.0.0/20      4091 usable
app b     10.0.16.0/20     4091 usable
app c     10.0.32.0/20     4091 usable
public a  10.0.48.0/24      251 usable
public b  10.0.49.0/24      251 usable
public c  10.0.50.0/24      251 usable
data a    10.0.51.0/24      251 usable
data b    10.0.52.0/24      251 usable
data c    10.0.53.0/24      251 usable
office 10.0.40.0/22 overlaps app c: true
other VPC 10.1.0.0/16 overlaps:     false
VPC is full at /28`, note: 'AWS reserves the first four addresses and the last one of each subnet.' },
    { title: 'HCL', name: 'network.tf', src: `resource "aws_security_group" "app" {
  name   = "shop-app"
  vpc_id = aws_vpc.main.id
}

# 8080 only from the load balancer, by group and not by address
resource "aws_vpc_security_group_ingress_rule" "app_from_alb" {
  security_group_id            = aws_security_group.app.id
  referenced_security_group_id = aws_security_group.alb.id
  ip_protocol                  = "tcp"
  from_port                    = 8080
  to_port                      = 8080
}

# S3 without NAT costs: free gateway endpoint
resource "aws_vpc_endpoint" "s3" {
  vpc_id          = aws_vpc.main.id
  service_name    = "com.amazonaws.ap-south-1.s3"
  route_table_ids = [for t in aws_route_table.private : t.id]
}

# the role of the service: trusted by ECS tasks, allowed to read one bucket
resource "aws_iam_role" "shop" {
  name = "shop-service"
  assume_role_policy = jsonencode({
    Version   = "2012-10-17"
    Statement = [{ Effect = "Allow", Action = "sts:AssumeRole", Principal = { Service = "ecs-tasks.amazonaws.com" } }]
  })
}` },
  ],
  quiz: [
    ['A role has `Allow s3:*` and `Deny s3:DeleteObject`. May it delete?', ['Yes, Allow comes first', 'No, an explicit Deny always wins', 'Only with MFA', 'Only its own objects'], 1, 'No other Allow can bring the right back.'],
    ['What makes a subnet public?', ['A checkbox', 'A public security group', 'A route to an internet gateway', 'Its size'], 2, 'The route table decides.'],
    ['Your service gets `connect timed out` when calling the database. Where do you look?', ['Security group and routes', 'IAM policy', 'KMS key', 'The SQL statement'], 0, 'IAM would answer with 403, not with silence.'],
  ],
  cheat: ['Region = independent place; AZ = separate data centre; run in 2–3 AZs.', 'IAM: explicit Deny > Allow > implicit Deny; SCP and boundary only cut.', 'Cross-account: both the caller’s and the owner’s policy must allow.', 'Roles + STS instead of access keys; the SDK finds and renews them.', 'Public subnet = route to an internet gateway; private = NAT; data = no route.', 'Security group: stateful, allow only, source can be a group. NACL: stateless.', 'Gateway endpoints for S3 and DynamoDB are free.', '403 = IAM; timeout = network; refused = process.'],
}),
'aws-compute': lesson({
  min: 26,
  learn: ['Choose between EC2, ECS, EKS and Lambda with reasons', 'Run a Spring Boot container on Fargate', 'Write a Lambda handler in Java', 'Explain cold starts and what SnapStart changes', 'Scale by the right metric', 'Calculate when Lambda is cheaper than a container'],
  met: ['Question', 'Means', 'Trap'],
  boxes: [['ec2', 'EC2', 'server', 'a virtual machine'], ['ecs', 'ECS + Fargate', 'layers', 'containers, no machines'], ['eks', 'EKS', 'grid', 'Kubernetes'], ['fn', 'Lambda', 'bolt', 'a method per event']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'WHO DOES WHAT', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'Four places for one jar',
      p: ['You have a Spring Boot service and a small job that shrinks every uploaded picture. Both are Java, both could run on a virtual machine, in a container or as a function. AWS offers more than ten ways to run code, but nearly all of them are built from four: **EC2** (machine), **ECS** (containers), **EKS** (Kubernetes) and **Lambda** (functions).',
          'The question that sorts them is: how much do you want to look after yourself? With EC2 you patch the operating system. With Fargate you deliver an image. With Lambda you deliver a method. The more AWS takes over, the less you can adjust, and the more the price follows the use instead of the time.'],
      c: ['key', 'You choose a level of responsibility, not a logo.'], on: ['ec2', 'ecs', 'eks', 'fn'], note: 'machine → container → cluster → function', m: ['where does it run?', 'who maintains what?', 'the fashionable one'] },
    { tag: 'CONCEPT', n: 'EC2', h: 'EC2: a machine with everything that belongs to it',
      p: ['An **instance type** such as `m8g.large` tells you the family (m = balanced, c = computing, r = memory, t = burstable), the generation (8), the processor (g = Graviton, ARM) and the size. Java runs on ARM without a change, usually for about 20 % less money; only native libraries need an ARM version.',
          'The **t** types are a trap for the JVM: they earn CPU credits and are throttled when these run out, for example during the JIT phase after a start. An **Auto Scaling group** keeps the desired number of machines alive over several AZs and replaces broken ones. Such machines must be replaceable: start from an image (AMI) with a launch template, no hand-made changes, logs go elsewhere.'],
      c: ['tip', 'Try Graviton first for Java: same jar, lower price.'], on: ['ec2'], o: { mem: { l: 'm8g.large', c: ['m = balanced', '8 = generation', 'g = ARM', 'large = 2 vCPU, 8 GB'], hl: [2] } }, note: 'Auto Scaling group: min 2, desired 2, max 10, over 3 AZs', m: ['which machine?', 'family + size', 't types under load'] },
    { tag: 'CONCEPT', n: 'Buying', h: 'Three ways to pay for the same machine',
      p: ['**On demand**: per second, no commitment. **Savings Plans**: you promise a certain spending per hour for one or three years and pay up to about 70 % less; they also apply to Fargate and Lambda. **Spot**: spare capacity with up to 90 % discount, but AWS can take it back with two minutes’ notice.',
          'Cover the base load, which is there day and night, with a savings plan, and the peaks on demand. Spot fits everything that can be interrupted: batch jobs, CI machines, stateless workers that read from a queue. A worker that stops on SIGTERM, finishes its message and deletes only what is done can live on Spot without anyone noticing. A database cannot.'],
      table: [['Model', 'Discount', 'Good for'], ['on demand', '0 %', 'unknown load'], ['Savings Plan', 'up to about 70 %', 'base load'], ['Spot', 'up to 90 %', 'interruptible work']],
      c: ['key', 'Spot is fine for everything that can lose a machine in two minutes.'], on: ['ec2'], note: 'base load: savings plan   ·   peaks: on demand   ·   workers: Spot', m: ['what does it cost?', 'mix of three', 'all on demand'] },
    { tag: 'CONCEPT', n: 'ECS', h: 'ECS: task definition, task, service',
      p: ['**ECS** is Amazon’s own container manager, simpler than Kubernetes. A **task definition** describes one or more containers: image, CPU, memory, environment, secrets, log target. A **task** is a running copy of it. A **service** keeps N tasks alive, registers them at the load balancer and replaces them step by step on a new version.',
          'Two roles are often confused. The **execution role** is used by ECS itself: pull the image, read secrets, write logs. The **task role** is what your Java code gets. If S3 says AccessDenied, look at the task role; if the container does not even start because of a secret, look at the execution role.'],
      c: ['key', 'Execution role = for starting. Task role = for your code.'], on: ['ecs'], o: { mem: { l: 'ECS', c: ['cluster', 'service: 3 tasks', 'task: container shop', 'task definition :42'], hl: [1] } }, note: 'service → keeps 3 × task (definition :42) alive behind the ALB', m: ['who restarts it?', 'the service', 'mixing the roles'] },
    { tag: 'CONCEPT', n: 'Fargate', h: 'Fargate: containers without machines',
      p: ['ECS needs something to run tasks on. That can be your own EC2 instances, instances managed by AWS, or **Fargate**: you state CPU and memory per task (0.25 to 16 vCPU) and never see a machine. Billing is per second for the size **requested**, not used. A JVM with 2 GB that needs 600 MB is paid for as 2 GB.',
          'For most Java teams, ECS on Fargate is the calmest choice for normal services. **ECS Express Mode** goes a step further: image and port are enough, and it creates service, load balancer, HTTPS and scaling. It is also the recommended successor for **App Runner**, which has accepted no new customers since 30 April 2026. **Elastic Beanstalk**, the oldest variant (“give me your jar”), still exists and creates EC2 instances and a balancer for you.'],
      c: ['tip', 'No strong reason for something else? ECS on Fargate.'], on: ['ecs'], note: 'cpu: 1024 (1 vCPU), memory: 2048   → you pay for this, used or not', m: ['who owns machines?', 'AWS', 'sized 4× too big'] },
    { tag: 'CONCEPT', n: 'JVM in a task', h: 'The JVM sees the limits of the task',
      p: ['The JVM reads the container limits: with 2 GB memory the default heap is a quarter, 512 MB. Set `-XX:MaxRAMPercentage=75` and leave the rest for metaspace, threads and buffers. With less than 2 processors or under 1,792 MB, JDK 25 chooses the Serial collector; with 0.25 vCPU a Spring Boot start takes a minute instead of five seconds, and the health check kills it before it is ready.',
          'So give a start-up grace period (`healthCheckGracePeriodSeconds`) and at least 1 vCPU. On stopping, ECS sends **SIGTERM**, waits 30 seconds (up to 120) and then kills. Spring Boot shuts down gracefully by default, but only if the JVM receives the signal: with `ENTRYPOINT java -jar` in the shell form, the shell gets it, not Java. Use the JSON form.'],
      c: ['warn', '`ENTRYPOINT ["java", …]` in JSON form, or SIGTERM never arrives.'], on: ['ecs'], bad: ['fn'], note: '-XX:MaxRAMPercentage=75   ·   ≥ 1 vCPU   ·   grace period 60 s', m: ['how big?', 'measure, then size', '0.25 vCPU for Spring'], hub: [['docker', 'container-lifecycle']] },
    { tag: 'CONCEPT', n: 'EKS', h: 'EKS: Kubernetes, if you really want Kubernetes',
      p: ['**EKS** runs the control plane of Kubernetes over three AZs for about 0.10 dollars per hour. The nodes are your business, or that of **Auto Mode**, which chooses, starts and patches machines itself. Pods receive AWS rights through **EKS Pod Identity** or the older IRSA: a service account linked to a role.',
          'Good reasons: several teams with many services, a need for operators and Helm charts from the ecosystem, or the same platform in other clouds and in your own data centre. A bad reason: it looks good in a CV. Three services and four developers do not need a cluster whose version must be raised at least once a year. Standard support for a version lasts 14 months; after that it becomes six times as expensive.'],
      c: ['key', 'EKS pays off from many services and a team that looks after the platform.'], on: ['eks'], dim: ['ec2'], note: 'control plane ≈ 73 $ per month + nodes + somebody who does the upgrades', m: ['Kubernetes needed?', 'ecosystem, many teams', '3 services'], hub: [['docker', 'intro-kubernetes']] },
    { tag: 'CONCEPT', n: 'Lambda', h: 'Lambda: one method, called per event',
      p: ['With **Lambda** you upload a jar with a class that implements `RequestHandler<I, O>`. An event calls it: an HTTP request, a message in SQS, a file in S3, a schedule. Lambda starts an **execution environment**, creates your class once and calls `handleRequest` again and again. One environment handles **one event at a time**; for 100 simultaneous events there are 100 JVMs.',
          'So everything expensive belongs in the constructor or in static fields: SDK clients, connections, configuration. They live from call to call. But never keep data of one request there, since the next one sees it. The limits: 15 minutes per call, 128 MB to 10 GB memory, 6 MB payload for synchronous calls. CPU grows with memory: one full vCPU at 1,769 MB.'],
      c: ['key', 'Create clients once in the constructor; handle data only in the method.'], on: ['fn'], o: { mem: { l: 'ENVIRONMENT', c: ['init: constructor (once)', 'call 1', 'call 2', 'call 3 …', 'frozen between calls'], hl: [0] } }, note: 'class ResizeHandler implements RequestHandler<S3Event, String>', m: ['what lives on?', 'fields', 'request data in fields'] },
    { tag: 'PROBLEM', n: 'Cold start', h: 'The first call pays for JVM, classes and Spring',
      p: ['If no environment is free, a new one is created: load the jar, start the JVM, load classes, build the Spring context. For a plain handler with one SDK client that is about a second, for a full Spring Boot application five or more. The user waits. All later calls take milliseconds.',
          'When does it happen? After a deployment, after a pause, and with **every increase in parallelism**: 50 requests at the same moment mean 50 cold starts. The second code tab simulates it. Remedies without special features: a small jar, few dependencies, no classpath scanning, more memory (more CPU at the start), `url-connection-client` or the CRT client instead of heavier HTTP clients.'],
      c: ['warn', 'A sudden rush means as many cold starts as simultaneous requests.'], bad: ['fn'], note: 'no free environment → init (1–6 s) → call (20 ms)', m: ['why slow?', 'init phase', 'pinging it “warm”'] },
    { tag: 'SOLUTION', n: 'SnapStart', h: 'SnapStart: start once, then copy the memory',
      p: ['With **SnapStart** Lambda runs the init phase when you **publish a version**, takes a snapshot of memory and disk of the finished environment and starts new ones from this image. Six seconds become typically less than one. For Java (11 and later) there is no extra charge. It works with published versions and aliases, not with `$LATEST`, and not together with provisioned concurrency.',
          'The price is thinking: a thousand environments wake up with the **same** memory. Random numbers from a seed created in init are the same everywhere, tokens and DNS answers are old, connections are dead. `SecureRandom` is safe. The hooks of **CRaC** help: `beforeCheckpoint` closes connections, `afterRestore` opens them again. The first code tab uses them.'],
      c: ['warn', 'Nothing unique (IDs, seeds, tokens) may be created before the snapshot.'], on: ['fn'], v: 'Java 11+', o: { mem: { l: 'SNAPSTART', c: ['publish: init + snapshot', 'restore 1', 'restore 2', 'same memory!'], hl: [0, 3] } }, note: 'Core.getGlobalContext().register(this)   // beforeCheckpoint, afterRestore', m: ['faster start?', 'snapshot', 'UUID in a static field'] },
    { tag: 'TRADE-OFF', n: 'Databases', h: 'A thousand Lambdas and one PostgreSQL',
      p: ['Each environment has its own connection. If Lambda grows to 1,000 environments, 1,000 connections hit a database that allows 200. A pool inside the function does not help, since every environment only ever needs one. **RDS Proxy** sits between them and shares a few real connections. Or limit the function with **reserved concurrency**, so that the rest waits in the queue.',
          'Lambda is excellent for events: files, messages, schedules, webhooks, irregular load. It is a poor home for a chatty service with constant load, long connections or big caches. **Lambda Managed Instances** (since the end of 2025) run functions on EC2 instances that you choose, with several requests per environment; that blurs the border, but then your handler must be thread-safe.'],
      c: ['key', 'Limit the parallelism to what the database behind it can take.'], on: ['fn'], bad: ['ec2'], note: 'reserved concurrency 50   → at most 50 connections', m: ['what breaks first?', 'the database', 'unlimited scaling'] },
    { tag: 'CONCEPT', n: 'Scaling', h: 'Scale by what really is scarce',
      p: ['The simplest rule is **target tracking**: “keep the average CPU at 60 %”. That is right for services that compute. A service that mostly waits for a database stays at 15 % CPU while the queue in front of it grows; there, requests per target or latency fit better. For workers reading from SQS, use the **backlog per task**: messages waiting divided by tasks.',
          'Scaling out takes a few minutes: detect, start, warm up. So the target must leave some room, and known peaks (8 a.m., a campaign) are scheduled in advance. Scaling in goes more slowly than out on purpose. And do set the maximum: without it, an endless loop scales along with your bill.'],
      c: ['tip', 'Queue workers: scale by waiting messages per task, not by CPU.'], on: ['ecs', 'eks'], note: 'desired = ceil(waiting / (messages per second and task × allowed wait))', m: ['scale by what?', 'the scarce resource', 'CPU for I/O services'], hub: [['sys', 'autoscaling-multi-dc']] },
    { tag: 'CASE', n: 'What is cheaper?', h: 'Case: from which load does the container win?',
      p: ['A function with 1 GB memory runs for 100 ms. A million calls cost about 1.67 dollars for time plus 0.20 for requests. A Fargate task with 0.5 vCPU and 1 GB costs about 18 dollars per month, two of them for availability 36. So the break-even is at roughly 19 million calls per month, about 7 per second on average.',
          'Below that, Lambda is cheaper, and far cheaper at night when nothing happens. Above it the containers win, by a factor of ten at 100 requests per second. The third tab does the calculation, so that you can put in your own numbers. The most expensive item is missing in it: working hours. An unpatched machine or a cluster nobody understands costs more than any difference here.'],
      table: [['Load', 'Lambda', '2 × Fargate'], ['1 million / month', '≈ 2 $', '≈ 36 $'], ['19 million', '≈ 36 $', '≈ 36 $'], ['260 million (100/s)', '≈ 485 $', '≈ 36–70 $']],
      c: ['key', 'Irregular and small: Lambda. Steady and large: containers.'], on: ['fn', 'ecs'], note: 'break-even ≈ 7 requests per second (100 ms, 1 GB)', m: ['which is cheaper?', 'calculate', 'a gut feeling'] },
    { tag: 'RECAP', n: 'Decision', h: 'Four questions, one choice',
      p: ['Ask in this order: is it an **event** that takes seconds and comes irregularly? Lambda. Is it a **service** that always runs? ECS on Fargate. Do many teams need a common **platform**, or do you use Kubernetes already? EKS. Do you need a certain kernel, a GPU, licences per machine or a product that wants to be installed? EC2.',
          'In interviews, name a second candidate and why you reject it: “Lambda would work, but the load is steady and the service holds a cache of 4 GB”. That shows judgement. And add how it scales, how it gets its rights and what happens on SIGTERM, since these three questions follow in any case.'],
      table: [['Situation', 'Choice'], ['picture uploaded, resize', 'Lambda'], ['REST service, steady load', 'ECS on Fargate'], ['40 services, platform team', 'EKS'], ['nightly job, 3 hours', 'Fargate task or AWS Batch, on Spot'], ['special kernel, GPU', 'EC2'], ['Spring Boot in Lambda', 'with SnapStart, or better a container']],
      c: ['key', 'Event → Lambda, service → Fargate, platform → EKS, special case → EC2.'], on: ['ec2', 'ecs', 'eks', 'fn'], note: 'who patches? who scales? what does an idle hour cost?', m: ['where to?', '4 questions', 'one answer for all'] },
  ],
  code: { title: 'JAVA', name: 'OrderHandler.java', lib: 'AWS Lambda Java libraries (core 1.4, events 3.16, CRaC)', src: `import com.amazonaws.services.lambda.runtime.*;
import com.amazonaws.services.lambda.runtime.events.*;
import java.util.*;
import org.crac.*;

public class OrderHandler implements RequestHandler<SQSEvent, SQSBatchResponse>, Resource {
    private String connection;                 // lives as long as the environment
    private int calls;

    public OrderHandler() {                    // init phase: once per environment, before the snapshot
        System.out.println("init: load configuration, open connection");
        connection = "connection-1";
        Core.getGlobalContext().register(this);
    }

    @Override public void beforeCheckpoint(org.crac.Context<? extends Resource> c) {
        System.out.println("before snapshot: close " + connection);
        connection = null;
    }
    @Override public void afterRestore(org.crac.Context<? extends Resource> c) {
        connection = "connection-2";
        System.out.println("after restore: opened " + connection);
    }

    @Override public SQSBatchResponse handleRequest(SQSEvent event, com.amazonaws.services.lambda.runtime.Context ctx) {
        calls++;
        List<SQSBatchResponse.BatchItemFailure> failed = new ArrayList<>();
        for (SQSEvent.SQSMessage m : event.getRecords()) {
            try {
                if (m.getBody().isBlank()) throw new IllegalArgumentException("empty order");
                System.out.println("  call " + calls + " over " + connection + ": " + m.getBody());
            } catch (RuntimeException e) {     // only this message comes back, not the whole batch
                System.out.println("  call " + calls + " failed " + m.getMessageId() + ": " + e.getMessage());
                failed.add(new SQSBatchResponse.BatchItemFailure(m.getMessageId()));
            }
        }
        return new SQSBatchResponse(failed);
    }

    static SQSEvent event(String... bodies) {
        List<SQSEvent.SQSMessage> list = new ArrayList<>();
        for (String b : bodies) {
            SQSEvent.SQSMessage m = new SQSEvent.SQSMessage();
            m.setMessageId("m" + (list.size() + 1)); m.setBody(b); list.add(m);
        }
        SQSEvent e = new SQSEvent(); e.setRecords(list); return e;
    }

    // What the Lambda service does, played on the laptop
    public static void main(String[] args) throws Exception {
        OrderHandler h = new OrderHandler();
        h.beforeCheckpoint(null);
        h.afterRestore(null);
        System.out.println("failures: " + h.handleRequest(event("order 1", "", "order 3"), null).getBatchItemFailures().size());
        System.out.println("failures: " + h.handleRequest(event("order 4"), null).getBatchItemFailures().size());
    }
}`, out: `init: load configuration, open connection
before snapshot: close connection-1
after restore: opened connection-2
  call 1 over connection-2: order 1
  call 1 failed m2: empty order
  call 1 over connection-2: order 3
failures: 1
  call 2 over connection-2: order 4
failures: 0`, note: 'A real handler with SnapStart hooks; `main` only plays the part of the Lambda service.' },
  codes: [
    { title: 'JAVA', name: 'ColdStarts.java', src: `import java.util.*;

public class ColdStarts {
    // One environment handles one event at a time. arrivals in ms, sorted.
    static String run(List<Integer> arrivals, int initMs, int callMs, int prepared) {
        List<Long> freeAt = new ArrayList<>(Collections.nCopies(prepared, 0L));
        int cold = 0; long worst = 0;
        for (int t : arrivals) {
            int free = -1;
            for (int i = 0; i < freeAt.size(); i++) if (freeAt.get(i) <= t) { free = i; break; }
            long latency = callMs;
            if (free < 0) { cold++; latency += initMs; freeAt.add(t + latency); }
            else freeAt.set(free, t + latency);
            worst = Math.max(worst, latency);
        }
        return "%2d cold of %2d, environments %2d, slowest %4d ms".formatted(cold, arrivals.size(), freeAt.size(), worst);
    }

    public static void main(String[] args) {
        List<Integer> steady = new ArrayList<>(), rush = new ArrayList<>();
        for (int i = 0; i < 12; i++) { steady.add(i * 5000); rush.add(60_000 + i); }
        System.out.println("steady:               " + run(steady, 4000, 100, 0));
        System.out.println("rush:                 " + run(rush, 4000, 100, 0));
        System.out.println("rush, SnapStart:      " + run(rush, 400, 100, 0));
        System.out.println("rush, 10 provisioned: " + run(rush, 4000, 100, 10));
    }
}`, out: `steady:                1 cold of 12, environments  1, slowest 4100 ms
rush:                 12 cold of 12, environments 12, slowest 4100 ms
rush, SnapStart:      12 cold of 12, environments 12, slowest  500 ms
rush, 10 provisioned:  2 cold of 12, environments 12, slowest 4100 ms`, note: 'Times are typical values: 4 s init for a Spring context, 0.4 s for a restore.' },
    { title: 'JAVA', name: 'BreakEven.java', src: `import java.util.*;

public class BreakEven {
    // Prices of us-east-1 for x86, in dollars; look up the current ones for your region.
    static final double GB_SECOND = 0.0000166667, REQUEST = 0.20 / 1_000_000;
    static final double VCPU_HOUR = 0.04048, GB_HOUR = 0.004445;

    static double lambda(double calls, double seconds, double gb) { return calls * (seconds * gb * GB_SECOND + REQUEST); }
    static double fargate(int tasks, double vcpu, double gb) { return tasks * 730 * (vcpu * VCPU_HOUR + gb * GB_HOUR); }

    public static void main(String[] args) {
        double box = fargate(2, 0.5, 1);
        for (double millions : new double[] {1, 5, 20, 100, 260}) {
            double fn = lambda(millions * 1e6, 0.1, 1);
            System.out.printf(Locale.ROOT, "%4.0f million: Lambda %6.0f $   Fargate %3.0f $   -> %s%n", millions, fn, box, fn < box ? "Lambda" : "Fargate");
        }
        double even = box / lambda(1, 0.1, 1);
        System.out.printf(Locale.ROOT, "break-even: %.1f million calls = %.1f per second%n", even / 1e6, even / (730 * 3600));
    }
}`, out: `   1 million: Lambda      2 $   Fargate  36 $   -> Lambda
   5 million: Lambda      9 $   Fargate  36 $   -> Lambda
  20 million: Lambda     37 $   Fargate  36 $   -> Fargate
 100 million: Lambda    187 $   Fargate  36 $   -> Fargate
 260 million: Lambda    485 $   Fargate  36 $   -> Fargate
break-even: 19.3 million calls = 7.3 per second` },
    { title: 'JSON', name: 'task-definition.json', src: `{
  "family": "shop",
  "requiresCompatibilities": ["FARGATE"],
  "networkMode": "awsvpc",
  "cpu": "1024",
  "memory": "2048",
  "runtimePlatform": { "cpuArchitecture": "ARM64", "operatingSystemFamily": "LINUX" },
  "executionRoleArn": "arn:aws:iam::111122223333:role/shop-execution",
  "taskRoleArn": "arn:aws:iam::111122223333:role/shop-service",
  "containerDefinitions": [{
    "name": "shop",
    "image": "111122223333.dkr.ecr.ap-south-1.amazonaws.com/shop@sha256:…",
    "portMappings": [{ "containerPort": 8080 }],
    "environment": [{ "name": "JAVA_TOOL_OPTIONS", "value": "-XX:MaxRAMPercentage=75" }],
    "secrets": [{ "name": "DB_PASSWORD", "valueFrom": "arn:aws:secretsmanager:…:secret:shop/db:password::" }],
    "stopTimeout": 60
  }]
}` },
  ],
  quiz: [
    ['Which role does your Java code use in an ECS task?', ['The execution role', 'The task role', 'The role of the developer', 'The root user'], 1, 'The execution role serves ECS for starting the task.'],
    ['50 requests arrive at the same moment at an idle function. How many environments start?', ['1', '5', '50', '2 per AZ'], 2, 'One environment handles one event at a time.'],
    ['What must not be created before a SnapStart snapshot?', ['Random seeds and unique IDs', 'SDK clients', 'The Spring context', 'Constants'], 0, 'All restored environments would have the same ones.'],
  ],
  cheat: ['Event → Lambda; service → ECS/Fargate; platform → EKS; special case → EC2.', 'ECS: execution role for starting, task role for your code.', 'Fargate bills the requested size: measure, then set CPU and memory.', 'Lambda: 1 event per environment, 15 min, clients in the constructor.', 'Cold start = JVM + classes + context; SnapStart restores a snapshot.', 'After a restore: new seeds, new connections (CRaC hooks).', 'Limit concurrency to what the database can take, or use RDS Proxy.', 'Scale workers by backlog per task; always set a maximum.'],
}),
'aws-data': lesson({
  min: 26,
  learn: ['Match data to S3, RDS/Aurora, DynamoDB and ElastiCache', 'Let clients upload with presigned URLs', 'Tell a standby from a read replica', 'Design DynamoDB keys from the queries', 'Avoid lost updates with conditional writes', 'Find what makes the storage bill grow'],
  met: ['Question', 'Means', 'Trap'],
  boxes: [['s3', 'S3', 'folder', 'files of any size'], ['rds', 'RDS / Aurora', 'db', 'SQL, transactions'], ['ddb', 'DynamoDB', 'key', 'known queries, any scale'], ['cache', 'ElastiCache', 'bolt', 'copies in memory']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'DATA', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'One shop, four kinds of data',
      p: ['A shop has invoices as PDF, orders with items and payments, shopping baskets of a million visitors, and a price list that every page needs. You could push all of it into one PostgreSQL. It would even work, until the PDFs make every backup take hours and the price list alone produces half the load.',
          'AWS offers a service for each shape: **S3** for files, **RDS** or **Aurora** for relational data, **DynamoDB** for key access at any scale, **ElastiCache** for copies in memory. This lesson shows what each does well, what it refuses, and what the Java code looks like. Rule for the start: relational unless you have a reason, files never in the database.'],
      c: ['key', 'Files to S3, relations to SQL, known key access to DynamoDB, copies to the cache.'], on: ['s3', 'rds', 'ddb', 'cache'], note: 'invoice.pdf → S3   ·   orders → Aurora   ·   baskets → DynamoDB   ·   prices → cache', m: ['where to?', 'shape + access', 'everything in one DB'] },
    { tag: 'CONCEPT', n: 'S3 basics', h: 'S3 is not a file system but a huge map',
      p: ['A **bucket** maps a **key** (`invoices/2026/7.pdf`) to an **object** (bytes plus metadata). There are no folders; the slash is an ordinary character, and “listing a folder” is a search by prefix. You can’t change a byte in the middle: an object is replaced as a whole. Renaming means copy and delete, for every single object.',
          'S3 stores each object in at least three zones and promises 99.999999999 % durability (“eleven nines”). Since December 2020 reading is **strongly consistent**: after a successful PUT, every GET sees the new version. One object can have up to 50 TB. Each prefix takes at least 3,500 writes and 5,500 reads per second, and S3 divides busy prefixes further by itself.'],
      c: ['key', 'Key → object. No folders, no partial update, no rename.'], on: ['s3'], o: { mem: { l: 'BUCKET', c: ['invoices/2026/7.pdf', 'invoices/2026/8.pdf', 'img/cat.png'], hl: [0, 1] } }, note: 'list(prefix = "invoices/2026/")', m: ['what is it?', 'a map', 'File.renameTo'], hub: [['sys', 'design-object-storage']] },
    { tag: 'CONCEPT', n: 'Presigned URL', h: 'Uploads do not have to go through your JVM',
      p: ['A user uploads a video of 2 GB. If it passes through your service, a thread and bandwidth are occupied for minutes, and you pay for the traffic twice. A **presigned URL** avoids this: your service signs a request (“PUT to this key, valid for 10 minutes”) with its own rights and gives the address to the browser, which uploads directly to S3.',
          'Signing is pure calculation without a network call. The third code tab shows what the address contains: algorithm, credential scope, date, expiry, signature. The signature covers method, key and signed headers, so nobody can turn it into another upload. Anyone who has the URL can use it until it expires, so keep the time short, and choose the key on the server, never from the file name of the user.'],
      c: ['tip', 'Large up- and downloads: presigned URL, 5–15 minutes, key chosen by the server.'], on: ['s3'], note: 'presigner.presignPutObject(…)  → https://bucket.s3.…?X-Amz-Expires=600&X-Amz-Signature=…', m: ['who uploads?', 'the browser directly', 'byte[] in the controller'] },
    { tag: 'CONCEPT', n: 'S3 in practice', h: 'Classes, versions, lifecycle, and closed by default',
      p: ['**Storage classes** trade price for access: Standard, Infrequent Access (cheaper to keep, dearer to read), Glacier (archive, minutes to hours for the deep variant). A **lifecycle rule** moves or deletes objects by age. If you don’t know the access pattern, **Intelligent-Tiering** does it alone. **Versioning** protects from overwriting and deleting, but old versions cost money until a rule removes them.',
          'New buckets are private, encrypted, and block public access. Leave it so and put CloudFront in front for public content. Two forgotten cost items: incomplete **multipart uploads**, which stay invisible until a rule aborts them, and millions of tiny objects, where requests cost more than space. S3 can also do **conditional writes**: `If-None-Match: *` creates an object only if it does not exist yet.'],
      table: [['Class', 'Storage', 'Reading', 'For'], ['Standard', '100 %', 'cheap', 'daily use'], ['Infrequent Access', '≈ 55 %', 'fee per GB', 'monthly'], ['Glacier Instant', '≈ 17 %', 'higher fee', 'quarterly'], ['Deep Archive', '≈ 4 %', '12 hours', 'legal retention']],
      c: ['warn', 'Set a rule for incomplete multipart uploads and old versions on day one.'], on: ['s3'], note: 'lifecycle: 30 days → IA, 365 → Glacier, abort multipart after 7 days', m: ['what costs?', 'versions, requests', 'forgotten uploads'] },
    { tag: 'CONCEPT', n: 'RDS', h: 'RDS: your PostgreSQL, looked after by somebody else',
      p: ['**RDS** runs PostgreSQL, MySQL, MariaDB, Oracle, SQL Server and Db2. AWS takes over installation, patches, backups with **point-in-time recovery** (to any second of the last up to 35 days) and failover. You keep the schema, indexes, queries and the size of the machine. Your Java code notices nothing: the JDBC URL points to a DNS name.',
          'What you give up: no superuser, no access to the machine, only permitted extensions. What stays your problem: a slow query is just as slow, and `max_connections` is still limited. Take storage type gp3 and measure, because an undersized disk throttles quietly. Test the restore once a quarter; a backup nobody has ever restored is a hope.'],
      c: ['key', 'RDS takes over the operation, not the thinking about queries.'], on: ['rds'], note: 'jdbc:postgresql://shop.abc123.ap-south-1.rds.amazonaws.com:5432/shop', m: ['who does what?', 'AWS: operation', '“managed = tuned”'] },
    { tag: 'THEORY', n: 'Standby or replica', h: 'Standby for failure, replica for reading',
      p: ['Two features that sound alike. **Multi-AZ** keeps a synchronous copy in another zone. It takes no queries in the classic form; if the primary fails, the DNS name points to the copy after 60–120 seconds, and no confirmed transaction is lost. A **read replica** receives the changes **asynchronously** and answers queries, but it lags behind by milliseconds to minutes.',
          'So a replica is not a backup against failure, and a standby brings no more speed. If you read from replicas, plan for stale data: after saving, the user reads their own change from the primary. In Spring, an `AbstractRoutingDataSource` with `@Transactional(readOnly = true)` directs the queries. During a failover connections break: the pool must drop dead ones, and the JVM must not cache DNS for ever (`networkaddress.cache.ttl`).'],
      table: [['', 'Multi-AZ standby', 'Read replica'], ['copy', 'synchronous', 'asynchronous'], ['answers queries', 'no (classic)', 'yes'], ['purpose', 'failover', 'read load'], ['data loss', 'none', 'possible']],
      c: ['key', 'Multi-AZ = availability. Read replica = reading speed.'], on: ['rds'], o: { mem: { l: 'RDS', c: ['primary AZ a', '⇒ standby AZ b (sync)', '→ replica (async, lag)'], hl: [1] } }, note: 'failover 60–120 s: retry, do not crash', m: ['why a copy?', 'failure or load', 'reading own writes from a replica'], hub: [['sys', 'replication-lag']] },
    { tag: 'CONCEPT', n: 'Aurora', h: 'Aurora: compute and storage separated',
      p: ['**Aurora** speaks PostgreSQL or MySQL, but underneath lies a storage layer of its own: six copies of each block in three zones, growing by itself. Replicas read from the **same** storage, so their lag is usually under 100 ms, and a failover takes about 30 seconds or less because no data has to be moved. There are two addresses: the **writer** and the **reader endpoint**.',
          '**Serverless v2** adjusts the capacity in steps of half a unit within seconds and can go down to zero, ideal for test systems. Mind the price model: with the standard variant you pay per I/O, and a query without an index shows up on the bill; **I/O-Optimized** has a fixed price and pays off from about a quarter of the costs being I/O. For several active regions there is **Aurora DSQL** with its own limits. For a small service, plain RDS is cheaper.'],
      c: ['tip', 'Use the AWS Advanced JDBC Wrapper for fast failover without waiting for DNS.'], on: ['rds'], note: 'writer: shop.cluster-…   ·   reader: shop.cluster-ro-…', m: ['when Aurora?', 'fast failover, many readers', 'for 5 GB of data'] },
    { tag: 'CONCEPT', n: 'DynamoDB', h: 'DynamoDB: keys first, then everything is fast',
      p: ['An item in **DynamoDB** has a **partition key** and optionally a **sort key**. The hash of the partition key decides on which partition it lies; inside a partition the items are sorted by the sort key. `GetItem` with the full key and `Query` for one partition with a condition on the sort key take a few milliseconds, with a thousand items or a billion.',
          'Everything else is a **Scan**: read the whole table and throw most away; you pay for what was read, not for what is returned. There are no joins and no `GROUP BY`. An item has at most 400 KB. In return there are no connections, no patches, no size to choose (on-demand mode), and three zones by default. The first code tab rebuilds the idea in 40 lines.'],
      c: ['key', 'Query needs the partition key. Without it, it is a scan.'], on: ['ddb'], o: { mem: { l: 'PK → sorted SK', c: ['CUST#7 | ORDER#2026-01', 'CUST#7 | ORDER#2026-02', 'CUST#7 | PROFILE'], hl: [0, 1] } }, note: 'Query PK = CUST#7 AND begins_with(SK, "ORDER#2026")', m: ['which access?', 'by key', 'filter = scan'] },
    { tag: 'THEORY', n: 'Key design', h: 'Write down the queries, then the keys',
      p: ['With SQL you model the data and ask later. With DynamoDB you first list the **access patterns**: profile of a customer; their orders, newest first; one order with its items; open orders of a shop. Then you build keys so that each pattern is one `Query`. Different types of items share a table and lie together under one partition key: customer and orders come back in a single call.',
          'For the questions that do not fit, there are **global secondary indexes** (GSI): a copy of the table with other keys, updated asynchronously, so always a little behind. Every index costs writes and space. If during design you need a sixth index or “any filter the user clicks together”, then it is not a job for DynamoDB. Then PostgreSQL or a search engine is right.'],
      c: ['warn', 'Unknown or changing queries? Then not DynamoDB.'], on: ['ddb'], bad: ['cache'], note: 'patterns → keys → table, never the other way round', m: ['how to model?', 'from the queries', 'one table per class'], hub: [['sys', 'access-patterns']] },
    { tag: 'PROBLEM', n: 'Hot partition', h: 'One key that everybody wants',
      p: ['A partition manages 3,000 read units and 1,000 write units per second. A read unit is 4 KB strongly consistent (or 8 KB eventually), a write unit 1 KB. If all events of a day go to the partition key `2026-12-23`, the table as a whole may be idle and you still get `ThrottlingException`, since all writes meet one partition.',
          'Choose keys with many different values: customer, order, device. If a counter or a day has to be the key, divide it into **shards**: `2026-12-23#0` to `#9`, chosen at random, and add them up when reading. For hot reads, a cache in front helps (DAX or ElastiCache). The second coding task lets you build such a counter.'],
      c: ['warn', 'Date or status as partition key = one hot partition.'], bad: ['ddb'], o: { mem: { l: '1,000 WRITES/s PER KEY', c: ['2026-12-23 ✗', '2026-12-23#0', '2026-12-23#1', '…#9'], hl: [1, 2, 3] } }, note: 'pk = day + "#" + random(0..9)   → 10 × the write limit', m: ['why throttled?', 'one hot key', 'raising the table limit'], hub: [['sys', 'rebalancing-hotspots']] },
    { tag: 'SOLUTION', n: 'Conditions', h: 'Conditional writes instead of locks',
      p: ['Two requests read stock 1 and both write 0: two books sold, one there. In DynamoDB you make the change itself conditional: `UPDATE … SET stock = stock - 1` with the condition `stock > 0`. Whoever comes second gets a `ConditionalCheckFailedException`, which is not a fault but an answer. The first tab shows it.',
          'The same tool gives **idempotency** (`attribute_not_exists(PK)`: create only if new) and **optimistic locking** (`version = :v`; the enhanced client does it with `@DynamoDbVersionAttribute`). For several items there is `TransactWriteItems`: up to 100, all or none, at double the price. And **Streams** deliver every change in order per item to a Lambda function, which solves the outbox problem elegantly.'],
      c: ['key', 'Read, calculate, write back loses updates. Put the condition into the write.'], on: ['ddb'], v: 'SDK 2.x', note: 'UpdateExpression: SET stock = stock - :n   ·   Condition: stock >= :n', m: ['two at once?', 'condition in the write', 'read-then-write'], hub: [['sys', 'lost-updates-write-skew']] },
    { tag: 'CONCEPT', n: 'ElastiCache', h: 'ElastiCache: Valkey or Redis without your own servers',
      p: ['**ElastiCache** runs **Valkey** (the free successor of the Redis code after the licence change of 2024), Redis OSS and Memcached. Valkey is cheaper on AWS and understands the same commands, so Lettuce, Jedis and Spring Data Redis work without a change. There is a serverless variant and one with nodes: a primary with replicas in other zones, with or without sharding.',
          'It is still only a cache. If the application stops working when it is empty, you have a second database without a backup. Set a TTL everywhere, short timeouts (200 ms) and a way without the cache. With **cluster mode** commands over several keys only work if they lie in one slot: `{cart:7}:items` and `{cart:7}:total`. If you want Redis as a durable store, there is **MemoryDB**.'],
      c: ['tip', 'New cache? Valkey: same protocol, lower price.'], on: ['cache'], note: 'spring.data.redis.timeout=200ms   ·   TTL on every key', m: ['cache or store?', 'may be empty', 'no TTL, no timeout'], hub: [['sys', 'cache-patterns']] },
    { tag: 'CASE', n: 'Choice', h: 'Case: the shop, sorted',
      p: ['**Orders and payments**: relations, reports, transactions over several tables, moderate load. Aurora PostgreSQL. **Baskets**: one key (visitor), large peaks, expiry after 30 days. DynamoDB with **TTL**, which deletes expired items for free, though up to a few days late, so filter when reading. **Invoices and images**: S3, with the key stored in the order. **Price list**: ElastiCache in front of Aurora, TTL 60 seconds.',
          'What did not happen is just as important. Nobody put reports on DynamoDB, and nobody stored a PDF as `bytea`. If the team consists of three people and has 200 orders a day, one RDS PostgreSQL plus S3 is enough for years; baskets are a table then. Every additional kind of storage must be monitored, backed up and understood at night.'],
      table: [['Data', 'Access', 'Choice'], ['orders', 'joins, reports', 'Aurora / RDS'], ['baskets', 'one key, peaks', 'DynamoDB + TTL'], ['PDFs, images', 'whole files', 'S3'], ['prices', 'read constantly', 'cache, 60 s'], ['small shop', '200 orders a day', 'one PostgreSQL + S3']],
      c: ['key', 'Start with PostgreSQL and S3. Add a store only for a measured reason.'], on: ['s3', 'rds'], dim: ['ddb', 'cache'], note: 'every new store = one more thing that breaks at 3 a.m.', m: ['how many stores?', 'as few as possible', 'one of each'] },
    { tag: 'RECAP', n: 'Rules', h: 'Four stores and their first question',
      p: ['For each kind of data ask: how is it found, how large is it, may it be lost, may it be stale? The answers lead to the row in the table almost by themselves.',
          'Typical interview questions: “Multi-AZ or read replica?” (failure or load). “Why DynamoDB and not PostgreSQL?” (known key access, unlimited growth, no connections; but no joins). “How do you upload large files?” (presigned URL, multipart). “What happens on failover?” (connections break, retry, DNS cache). Give the mechanism with a number, then the limit; that convinces more than “because it scales”.'],
      table: [['Store', 'Strong at', 'Refuses'], ['S3', 'any size, cheap, durable', 'partial update, rename'], ['RDS / Aurora', 'joins, transactions, SQL', 'endless writes on one node'], ['DynamoDB', 'key access, any scale', 'joins, ad-hoc queries'], ['ElastiCache', 'under 1 ms', 'being the only copy']],
      c: ['key', 'Name the access pattern before you name the database.'], on: ['s3', 'rds', 'ddb', 'cache'], note: 'found how? how large? may it be lost? may it be stale?', m: ['which store?', '4 questions', '“it scales”'] },
  ],
  code: { title: 'JAVA', name: 'KeyTable.java', noviz: true, src: `import java.util.*;

public class KeyTable {
    // partition key → items sorted by sort key: the idea of DynamoDB
    private final Map<String, NavigableMap<String, Map<String, Object>>> partitions = new HashMap<>();
    int read;                                               // items touched = what you pay for

    void put(String pk, String sk, Map<String, Object> item, boolean onlyIfNew) {
        var p = partitions.computeIfAbsent(pk, k -> new TreeMap<>());
        if (onlyIfNew && p.containsKey(sk)) throw new IllegalStateException("ConditionalCheckFailed: " + pk + " " + sk);
        p.put(sk, new HashMap<>(item));
    }
    // Query: one partition, a range of sort keys. Newest first if asked for.
    List<String> query(String pk, String prefix, boolean newestFirst) {
        read = 0;
        var part = partitions.getOrDefault(pk, new TreeMap<>()).subMap(prefix, true, prefix + '\\uffff', false);
        List<String> out = new ArrayList<>();
        for (var e : (newestFirst ? part.descendingMap() : part).entrySet()) { read++; out.add(e.getKey()); }
        return out;
    }
    // Scan: every item of every partition is read, the filter comes afterwards.
    long scan(String attribute, Object value) {
        read = 0; long hits = 0;
        for (var p : partitions.values()) for (var i : p.values()) { read++; if (value.equals(i.get(attribute))) hits++; }
        return hits;
    }
    // Condition and change are one step, no other write comes between.
    void take(String pk, String sk, int n) {
        partitions.get(pk).compute(sk, (k, item) -> {
            int stock = (int) item.get("stock");
            if (stock < n) throw new IllegalStateException("ConditionalCheckFailed: stock " + stock + " < " + n);
            item.put("stock", stock - n); return item;
        });
    }

    public static void main(String[] args) {
        KeyTable t = new KeyTable();
        for (int c = 1; c <= 100; c++) {
            t.put("CUST#" + c, "PROFILE", Map.of("city", c % 10 == 0 ? "Pune" : "Delhi"), true);
            for (int m = 1; m <= 6; m++) t.put("CUST#" + c, "ORDER#2026-0" + m, Map.of("total", 100 * m), true);
        }
        System.out.println("query orders: " + t.query("CUST#7", "ORDER#", true).subList(0, 3) + " …, read " + t.read);
        System.out.println("query all of customer 7: read " + t.query("CUST#7", "", false).size());
        System.out.println("scan city = Pune: " + t.scan("city", "Pune") + " hits, read " + t.read);

        try { t.put("CUST#7", "ORDER#2026-01", Map.of(), true); } catch (IllegalStateException e) { System.out.println(e.getMessage()); }
        t.put("BOOK#1", "STOCK", Map.of("stock", 1), true);
        for (String who : List.of("Ana", "Ben"))
            try { t.take("BOOK#1", "STOCK", 1); System.out.println(who + " gets the book"); }
            catch (IllegalStateException e) { System.out.println(who + ": " + e.getMessage()); }
    }
}`, out: `query orders: [ORDER#2026-06, ORDER#2026-05, ORDER#2026-04] …, read 6
query all of customer 7: read 7
scan city = Pune: 10 hits, read 700
ConditionalCheckFailed: CUST#7 ORDER#2026-01
Ana gets the book
Ben: ConditionalCheckFailed: stock 0 < 1` },
  codes: [
    { title: 'JAVA', name: 'DynamoClient.java', lib: 'AWS SDK for Java 2.61', src: `import java.io.*;
import java.net.URI;
import java.util.*;
import software.amazon.awssdk.auth.credentials.*;
import software.amazon.awssdk.http.*;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.dynamodb.DynamoDbClient;
import software.amazon.awssdk.services.dynamodb.model.*;

public class DynamoClient {
    // Stands in for AWS: prints what the SDK would send and gives a prepared answer.
    record FakeAws(Deque<Object[]> answers) implements SdkHttpClient {
        public ExecutableHttpRequest prepareRequest(HttpExecuteRequest r) {
            return new ExecutableHttpRequest() {
                public HttpExecuteResponse call() throws IOException {
                    SdkHttpRequest h = r.httpRequest();
                    System.out.println("  → " + h.method() + " " + h.host() + " " + h.firstMatchingHeader("X-Amz-Target").orElse(""));
                    System.out.println("    " + new String(r.contentStreamProvider().get().newStream().readAllBytes()));
                    Object[] a = answers.poll();
                    return HttpExecuteResponse.builder()
                        .response(SdkHttpResponse.builder().statusCode((int) a[0]).putHeader("Content-Type", "application/x-amz-json-1.0").build())
                        .responseBody(AbortableInputStream.create(new ByteArrayInputStream(((String) a[1]).getBytes()))).build();
                }
                public void abort() { }
            };
        }
        public void close() { }
    }
    static AttributeValue s(String v) { return AttributeValue.fromS(v); }
    static AttributeValue n(int v) { return AttributeValue.fromN("" + v); }

    public static void main(String[] args) {
        FakeAws aws = new FakeAws(new ArrayDeque<>(List.of(
            new Object[] {200, "{\\"Items\\":[{\\"SK\\":{\\"S\\":\\"ORDER#2026-06\\"},\\"total\\":{\\"N\\":\\"600\\"}}],\\"Count\\":1}"},
            new Object[] {400, "{\\"__type\\":\\"com.amazonaws.dynamodb.v20120810#ConditionalCheckFailedException\\",\\"message\\":\\"The conditional request failed\\"}"})));
        try (DynamoDbClient db = DynamoDbClient.builder().httpClient(aws).region(Region.AP_SOUTH_1)
                .credentialsProvider(StaticCredentialsProvider.create(AwsBasicCredentials.create("test", "test"))).build()) {

            QueryResponse q = db.query(b -> b.tableName("shop")
                .keyConditionExpression("PK = :c AND begins_with(SK, :o)")
                .scanIndexForward(false).limit(1)
                .expressionAttributeValues(new TreeMap<>(Map.of(":c", s("CUST#7"), ":o", s("ORDER#")))));
            System.out.println("newest: " + q.items().getFirst().get("SK").s() + ", " + q.items().getFirst().get("total").n());

            try {
                db.updateItem(b -> b.tableName("shop").key(new TreeMap<>(Map.of("PK", s("BOOK#1"), "SK", s("STOCK"))))
                    .updateExpression("SET stock = stock - :n").conditionExpression("stock >= :n")
                    .expressionAttributeValues(Map.of(":n", n(1))));
            } catch (ConditionalCheckFailedException e) {
                System.out.println("sold out (" + e.statusCode() + ", " + e.awsErrorDetails().errorCode() + ")");
            }
        }
    }
}`, out: `  → POST dynamodb.ap-south-1.amazonaws.com DynamoDB_20120810.Query
    {"TableName":"shop","Limit":1,"ScanIndexForward":false,"KeyConditionExpression":"PK = :c AND begins_with(SK, :o)","ExpressionAttributeValues":{":c":{"S":"CUST#7"},":o":{"S":"ORDER#"}}}
newest: ORDER#2026-06, 600
  → POST dynamodb.ap-south-1.amazonaws.com DynamoDB_20120810.UpdateItem
    {"TableName":"shop","Key":{"PK":{"S":"BOOK#1"},"SK":{"S":"STOCK"}},"UpdateExpression":"SET stock = stock - :n","ConditionExpression":"stock >= :n","ExpressionAttributeValues":{":n":{"N":"1"}}}
sold out (400, ConditionalCheckFailedException)`, note: 'The real SDK against a fake HTTP client: you see the requests without an account.' },
    { title: 'JAVA', name: 'Presigned.java', lib: 'AWS SDK for Java 2.61', src: `import java.net.*;
import java.time.Duration;
import java.util.*;
import software.amazon.awssdk.auth.credentials.*;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;

public class Presigned {
    public static void main(String[] args) {
        var keys = StaticCredentialsProvider.create(AwsBasicCredentials.create("test", "test"));
        try (S3Presigner signer = S3Presigner.builder().region(Region.AP_SOUTH_1).credentialsProvider(keys).build()) {
            // the key comes from the server, not from the user's file name; no network call happens here
            String key = "uploads/" + UUID.nameUUIDFromBytes("order 7".getBytes()) + ".pdf";
            var put = signer.presignPutObject(p -> p.signatureDuration(Duration.ofMinutes(10))
                .putObjectRequest(o -> o.bucket("shop-invoices").key(key).contentType("application/pdf")));

            URL url = put.url();
            System.out.println(put.httpRequest().method() + " " + url.getHost());
            System.out.println(url.getPath());
            for (String p : new TreeSet<>(Arrays.asList(url.getQuery().split("&")))) {
                String[] kv = p.split("=", 2);
                boolean fixed = kv[0].matches("X-Amz-(Algorithm|Expires|SignedHeaders)");
                System.out.println("  " + kv[0] + (fixed ? " = " + URLDecoder.decode(kv[1], java.nio.charset.StandardCharsets.UTF_8) : ""));
            }
        }
    }
}`, out: `PUT shop-invoices.s3.ap-south-1.amazonaws.com
/uploads/9df6642e-afe2-3eac-8bcd-21690bb60119.pdf
  X-Amz-Algorithm = AWS4-HMAC-SHA256
  X-Amz-Credential
  X-Amz-Date
  X-Amz-Expires = 600
  X-Amz-Signature
  X-Amz-SignedHeaders = content-type;host`, note: 'The browser must send exactly the signed headers, here also the content type.' },
  ],
  quiz: [
    ['Which feature protects from the failure of a zone without losing confirmed data?', ['Read replica', 'Multi-AZ standby', 'A larger instance', 'A snapshot per week'], 1, 'The standby is kept synchronously.'],
    ['What does a DynamoDB `Query` always need?', ['An index', 'A filter', 'The partition key', 'A transaction'], 2, 'Without it only a scan remains.'],
    ['How does a 2 GB file best reach S3 from a browser?', ['Directly with a presigned URL', 'As byte[] through the controller', 'Through the database', 'By e-mail'], 0, 'Your service only signs.'],
  ],
  cheat: ['S3: key → object, strong consistency, no rename; presigned URLs for big files.', 'Lifecycle: abort multipart uploads, expire old versions.', 'Multi-AZ = failover (sync); read replica = read load (async).', 'Aurora: shared storage, writer and reader endpoint, fast failover.', 'DynamoDB: access patterns first; Query needs the partition key.', '1,000 WCU / 3,000 RCU per partition: spread hot keys over shards.', 'Conditional writes for stock, idempotency and versions.', 'Cache may be empty at any time: TTL, 200 ms timeout, a way without it.'],
}),
'aws-messaging': lesson({
  min: 25,
  learn: ['Choose between SQS, SNS, EventBridge, Kinesis and MSK', 'Explain visibility timeout, retries and dead-letter queue', 'Build a fan-out with SNS and SQS', 'Use FIFO queues only where order counts', 'Write a worker that loses and doubles nothing important', 'Operate a queue: alarms, redrive, poison messages'],
  met: ['Question', 'Means', 'Trap'],
  boxes: [['prod', 'Producer', 'server', 'order placed'], ['topic', 'SNS / EventBridge', 'route', 'who is interested?'], ['queue', 'SQS', 'layers', 'waits patiently'], ['work', 'Worker', 'gear', 'receive, do, delete']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'QUEUE', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'The mail server is slow, and therefore nobody can order',
      p: ['Placing an order saves it, sends an e-mail, informs the warehouse and updates statistics. All of it in one HTTP request: 2.5 seconds, and if the mail server hangs, orders fail. Yet the customer only needs one of the four steps at once. The others may happen a few seconds later.',
          'A message in between separates them: the order service notes “order placed” and answers. Workers do the rest at their own speed, and if one is down, its messages wait. AWS has several services for this, which look alike at first: **SQS** (queue), **SNS** (distributor), **EventBridge** (router with rules), **Kinesis** and **MSK** (logs, Kafka). This lesson sorts them out.'],
      c: ['key', 'The caller only waits for what it needs at once.'], on: ['prod', 'queue', 'work'], note: 'POST /orders → save + one message → 201 in 40 ms', m: ['what may be later?', 'mail, statistics', 'everything in one request'] },
    { tag: 'CONCEPT', n: 'SQS', h: 'SQS: receive, process, delete',
      p: ['**SQS** is a queue without servers: you create it, and it takes practically any number of messages, stored in several zones. A worker **asks** for messages (pull), up to ten at once. Receiving does not remove a message. It becomes invisible for a while, and the worker must **delete** it after the work. If it does not, because it crashed, the message comes back.',
          'That is the whole principle, and it gives **at least once**: nothing is lost, but a message can come twice. A message has up to 1 MiB of text; larger things go to S3 with only the key in the message. It is kept for 4 days by default, 14 at most. Always use **long polling** (`WaitTimeSeconds = 20`): the request waits until something is there, instead of asking emptily every 100 ms and paying each time.'],
      c: ['key', 'Receiving hides, deleting removes. First work, then delete.'], on: ['queue', 'work'], o: { mem: { l: 'MESSAGE', c: ['visible', '→ in flight (hidden)', '→ deleted', 'or → visible again'], hl: [1] } }, note: 'receive(max 10, wait 20 s) → work → delete', m: ['when is it gone?', 'after delete', 'after receive'] },
    { tag: 'THEORY', n: 'Visibility', h: 'The visibility timeout: a promise with a clock',
      p: ['When a worker receives a message, the **visibility timeout** starts: 30 seconds by default, 12 hours at most. During this time nobody else sees it. If processing takes 45 seconds, the message appears again after 30, a second worker takes it, and now two are doing the same. The first one deletes afterwards with an old **receipt handle**, which may have no effect.',
          'So choose the timeout clearly longer than the slowest processing, AWS recommends six times the function timeout for Lambda. For work of very different length, extend it while working (`ChangeMessageVisibility`, a “heartbeat”). The first code tab simulates it: with a timeout of 30 and work of 45 seconds the same order is processed twice.'],
      c: ['warn', 'Timeout shorter than the work = the same message at two workers.'], on: ['queue'], bad: ['work'], o: { mem: { l: 'TIMEOUT 30 s, WORK 45 s', c: ['0 s: worker A', '30 s: visible again', '31 s: worker B too', '45 s: A finished'], hl: [1, 2] } }, note: 'visibility timeout > slowest processing × safety', m: ['how long?', 'longer than the work', '30 s by default'] },
    { tag: 'PROBLEM', n: 'Poison', h: 'One broken message and the dead-letter queue',
      p: ['A message with invalid JSON fails. It comes back, fails, comes back, for four days. Every attempt costs time, and with a few hundred of them the workers do nothing else. Such a message is called a **poison message**.',
          'The remedy is a **redrive policy**: after `maxReceiveCount` attempts (3 to 5 is common) SQS moves the message to a **dead-letter queue**, a normal second queue. There it lies for a person to look at. So the DLQ needs an alarm at more than zero messages, a longer retention (14 days) and a way back: **redrive** in the console or by API returns the messages after the fix. A DLQ nobody looks at is a waste bin with a delay.'],
      c: ['key', 'Every queue gets a DLQ, every DLQ an alarm.'], on: ['queue'], bad: ['work'], o: { mem: { l: 'RECEIVE COUNT', c: ['1 ✗', '2 ✗', '3 ✗', '→ DLQ + alarm'], hl: [3] } }, note: 'maxReceiveCount: 3  →  orders-dlq  →  alarm  →  fix  →  redrive', m: ['fails for ever?', 'DLQ after 3', 'retrying for 4 days'], hub: [['sys', 'delivery-semantics']] },
    { tag: 'SOLUTION', n: 'Idempotent', h: 'Twice must be the same as once',
      p: ['Standard queues deliver at least once. Even without mistakes on your side, a message may come twice. So the work must be **idempotent**. Sometimes it is by nature: “set status to PAID” may run ten times. “Subtract 10 euros” may not.',
          'For the second kind, remember what is done: insert the message’s business ID (order number, event ID) into a table with a unique key **in the same transaction** as the change. If the insert fails, it was done already: just delete the message. Do not use the SQS `MessageId` if the producer may send twice; then two messages have different IDs but mean the same thing. With external calls (payment), pass the ID on as an idempotency key.'],
      c: ['key', 'Business ID + unique key + same transaction = no double effect.'], on: ['work'], note: 'INSERT INTO done(event_id) … ; UPDATE … ; COMMIT   → duplicate? skip', m: ['came twice?', 'recognise it', '“never happens”'], hub: [['sys', 'sagas-outbox']] },
    { tag: 'CONCEPT', n: 'FIFO', h: 'FIFO queues: order per group, at a price',
      p: ['A standard queue does not promise order. A **FIFO queue** (its name ends in `.fifo`) does, but per **message group**: all messages with the group `order-42` come one after the other, and different groups run in parallel. If one message of a group is being processed, or fails, the following ones of that group wait.',
          'It also removes duplicates that the **producer** sends within five minutes with the same deduplication ID. That is not a guarantee for your processing: if the worker crashes before deleting, the message comes again. The group is the main decision. One single group for everything makes the queue strictly sequential, with one worker. Use the ID of the thing whose order counts: order, account, device. Often “no order needed, but a version number in the event” is the simpler answer.'],
      table: [['', 'Standard', 'FIFO'], ['order', 'no promise', 'within a group'], ['duplicates', 'possible', 'filtered on sending (5 min)'], ['throughput', 'practically unlimited', '300/s per action; far more in high-throughput mode'], ['price', '0.40 $ per million', '0.50 $ per million']],
      c: ['warn', 'One message group for everything = one worker at a time.'], on: ['queue'], o: { mem: { l: 'GROUPS', c: ['order-1: a → b → c', 'order-2: a → b', 'parallel'], hl: [2] } }, note: 'MessageGroupId = orderId', m: ['order needed?', 'per ID', 'one global group'] },
    { tag: 'CONCEPT', n: 'SNS', h: 'SNS: one message, many recipients',
      p: ['**SNS** is a topic. Publishers send to it, and it pushes a copy to every subscriber: SQS queues, Lambda, HTTPS endpoints, e-mail, mobile. It stores nothing: whoever is not subscribed gets nothing. So one combines them: **SNS → one SQS queue per consumer** (fan-out). Mail service, warehouse and statistics each have their own queue, speed and DLQ.',
          'A **filter policy** on the subscription decides which messages arrive, by attributes or by the content: the fraud check only wants orders above 1,000 euros. The producer does not know about it, and a new consumer is just a new subscription. Switch on **raw message delivery**, or your JSON is wrapped in another JSON as text. And the queue policy must allow the topic to send, otherwise nothing arrives and there is no error in your code.'],
      c: ['key', 'SNS + one SQS queue per consumer: nobody waits for anybody.'], on: ['prod', 'topic', 'queue'], f: [['prod', 'topic', 'good', 'publish'], ['topic', 'queue', 'good', 'copy per queue']], note: 'orders-topic → mail-queue, warehouse-queue, statistics-queue', m: ['many recipients?', 'fan-out', 'one queue for all'] },
    { tag: 'CONCEPT', n: 'EventBridge', h: 'EventBridge: rules look into the event',
      p: ['**EventBridge** is an event bus. Events have a fixed envelope (`source`, `detail-type`, `detail`), and **rules** compare their content with a pattern: “source = shop.orders, detail.total greater than 1000”. Targets are more than twenty kinds of AWS services, HTTP APIs of others and buses in other accounts. AWS services themselves report there: “ECS task stopped”, “object created”.',
          'It can do things SNS cannot: an **archive with replay**, a schema registry, transformation of input, and with **Scheduler** single and recurring appointments (millions of “remind this customer on Thursday at 9 a.m.”). **Pipes** connect a queue or stream with a target, with filter and enrichment, without a Lambda in between. In return it has a latency of about half a second, and costs 1 dollar per million events, twice as much as SNS.'],
      c: ['tip', 'Between teams and accounts: EventBridge. Fast fan-out within a system: SNS.'], on: ['topic'], note: '{"source":["shop.orders"],"detail":{"total":[{"numeric":[">",1000]}]}}', m: ['routing by content?', 'EventBridge', 'if-chains in a consumer'] },
    { tag: 'CONCEPT', n: 'Streams', h: 'Kinesis and MSK: a log instead of a queue',
      p: ['With a queue, a message is gone after the work. In a **log** it stays for days, and each consumer remembers its own position. So several can read the same data independently, and one can start again from yesterday. AWS offers **MSK** (real Kafka, with your usual client, Kafka Streams and Connect) and **Kinesis Data Streams** (own API, less operation).',
          'Take a log if you need replay, high throughput with order per key, or stream processing. Take a queue if tasks are to be distributed: it scales to any number of workers without partitions, has a visibility timeout and a DLQ per message, and costs nothing when idle. An MSK cluster costs several hundred dollars a month even if no message flows. If you only want to send mails, Kafka is the wrong reflex.'],
      table: [['Need', 'Service'], ['distribute tasks', 'SQS'], ['one event, many recipients', 'SNS → SQS'], ['rules, other accounts, schedules', 'EventBridge'], ['replay, order, millions per second', 'MSK or Kinesis'], ['existing JMS or AMQP', 'Amazon MQ']],
      c: ['key', 'Task → queue. History that several read → log.'], on: ['topic', 'queue'], note: 'SQS: deleted after work   ·   Kafka: kept, consumers move their offset', m: ['queue or log?', 'task or history', 'Kafka for e-mails'], hub: [['sys', 'log-based-brokers']] },
    { tag: 'CODE', n: 'Worker', h: 'A worker in Java: loop, batch, partial success',
      p: ['The second code tab shows a worker with the SDK: receive with long polling, process each message separately, delete **only the successful ones** in one batch call. Look at the answer of `deleteMessageBatch`: it can fail for single entries although the call returns 200. And after an exception, simply do not delete: the timeout takes care of the retry.',
          'In production you add: several messages in parallel (virtual threads and a semaphore), a stop flag on SIGTERM so that no new ones are fetched, and an extended timeout for long work. That is exactly what `@SqsListener` of Spring Cloud AWS does for you, which the lesson on the SDK shows. With Lambda, AWS runs the loop itself; there you return the IDs of failed messages (`ReportBatchItemFailures`), or the **whole** batch comes again.'],
      c: ['warn', 'Lambda without partial batch response: one failure repeats all ten.'], on: ['queue', 'work'], f: [['queue', 'work', 'good', 'max 10'], ['work', 'queue', 'good', 'delete']], note: 'delete only what succeeded', m: ['what to delete?', 'successful ones', 'the whole batch'] },
    { tag: 'TRADE-OFF', n: 'Backlog', h: 'A growing queue is a message to you',
      p: ['The best figure is `ApproximateAgeOfOldestMessage`: how long has the oldest one been waiting? The number of messages alone says little: 50,000 are worked off in a minute or in a week. If the age rises, either the workers are too slow, or something behind them is broken. Scaling out only helps in the first case; in the second you overload an already ailing database.',
          'A queue also hides problems: the front page is green, while mails arrive five hours late. After a long failure, old messages may be worthless (a one-time password from yesterday), so put a valid-until time into the message. In a queue shared by several customers, one of them can block all others with a million messages. **Fair queues** (a `MessageGroupId` on a standard queue) give the quiet ones priority.'],
      c: ['key', 'Alarm on the age of the oldest message, not on the number.'], on: ['queue'], bad: ['work'], note: 'ApproximateAgeOfOldestMessage > 300 s → alarm', m: ['is it healthy?', 'age', 'count only'], hub: [['sys', 'backpressure']] },
    { tag: 'CASE', n: 'Case', h: 'Case: 4,000 customers receive the invoice twice',
      p: ['A worker creates PDFs and sends them by mail. Usually it takes 5 seconds. On the first of the month the PDF service is slow, and one invoice takes 50 seconds. The visibility timeout is 30. So after 30 seconds the message is visible again, the next worker starts the same invoice, and both send a mail. More workers are started because the queue grows, and it gets worse.',
          'Three corrections, all needed. The timeout goes to 5 minutes with a heartbeat. The worker inserts `invoice_id` into a table before sending and skips known ones, so a repetition no longer matters. The number of workers is limited to what the PDF service can take. Note the order: the timeout reduces duplicates, but only the check in the table makes them harmless.'],
      c: ['warn', 'Slowness turns into duplicates, duplicates into more load.'], bad: ['work'], on: ['queue'], o: { mem: { l: 'SPIRAL', c: ['PDF slow', 'timeout expires', 'second worker', 'PDF even slower'], hl: [1, 2] } }, note: 'timeout 300 s + heartbeat + invoice_id UNIQUE + max workers', m: ['why twice?', 'timeout < work', 'more workers'] },
    { tag: 'BRIDGE', n: 'Publishing', h: 'Save and send: one of the two can fail',
      p: ['`repository.save(order); sns.publish(event);` If the process dies in between, the order exists and nobody knows. The other way round, an event refers to an order that was rolled back. There is no common transaction for PostgreSQL and SNS.',
          'The solution is the **outbox**: write the event into a table in the same transaction, and a second process sends it and marks it as sent. If it crashes after sending, it sends again, hence once more: consumers must recognise duplicates. With DynamoDB, **Streams** do this without your own table. For less important events (statistics) you may accept the gap knowingly. For payments and orders you may not.'],
      c: ['key', 'Same transaction for data and event: outbox or DynamoDB Streams.'], on: ['prod', 'topic'], note: 'BEGIN; INSERT order; INSERT outbox; COMMIT;   → relay → SNS', m: ['save + send?', 'outbox', 'hoping'], hub: [['sys', 'sagas-outbox']] },
    { tag: 'RECAP', n: 'Checklist', h: 'Before the first message flows',
      p: ['Go through the table for each queue. Most incidents with queues come from the first three lines. The configuration takes ten minutes; finding out afterwards which 4,000 customers got two invoices takes a day.',
          'In interviews: “SQS or Kafka?” Answer with the task: distribute work (SQS) or keep history for several readers (Kafka), then name throughput, order, replay and operation. “How do you get exactly once?” Honest answer: delivery at least once plus idempotent processing gives an **effect** of exactly once. “What happens if the worker dies?” Visibility timeout, message returns, DLQ after three attempts.'],
      table: [['Question', 'Good answer'], ['visibility timeout?', 'longer than the slowest work'], ['DLQ with alarm?', 'yes, after 3–5 attempts'], ['processed twice?', 'harmless, unique business ID'], ['order needed?', 'FIFO with the ID as the group'], ['long polling?', '20 s'], ['alarm on?', 'age of the oldest message'], ['save + send?', 'outbox']],
      c: ['key', 'Timeout, DLQ, idempotency, age: four words for every queue.'], on: ['prod', 'topic', 'queue', 'work'], note: 'SNS → SQS (+ DLQ) → idempotent worker', m: ['ready?', '7 answers', 'default values'] },
  ],
  code: { title: 'JAVA', name: 'VisibilityDemo.java', noviz: true, src: `import java.util.*;

public class VisibilityDemo {
    static class Msg { final String id; int visibleFrom, received; Msg(String id) { this.id = id; } }

    // Workers take the first visible message. Time is simulated in seconds.
    static void run(String title, int timeout, int workSeconds, int maxReceive, Set<String> broken, boolean idempotent) {
        System.out.println(title);
        List<Msg> queue = new ArrayList<>(List.of(new Msg("order-1"), new Msg("order-2")));
        List<String> dlq = new ArrayList<>(), effects = new ArrayList<>();
        Set<String> done = new HashSet<>();
        TreeMap<Integer, List<Runnable>> later = new TreeMap<>();
        for (int now = 0; now <= 200; now++) {
            for (Runnable r : Objects.requireNonNullElse(later.remove(now), List.<Runnable>of())) r.run();
            for (Msg m : List.copyOf(queue)) {
                if (m.visibleFrom > now) continue;
                if (m.received == maxReceive) { queue.remove(m); dlq.add(m.id); continue; }
                m.received++; m.visibleFrom = now + timeout;
                later.computeIfAbsent(now + workSeconds, k -> new ArrayList<>()).add(() -> {
                    if (broken.contains(m.id)) return;               // exception: do not delete
                    if (!idempotent || done.add(m.id)) effects.add(m.id);
                    queue.remove(m);                                 // delete after the work
                });
            }
        }
        System.out.println("  processed " + effects + ", dead letters " + dlq);
    }

    public static void main(String[] args) {
        run("timeout 60 s, work 10 s", 60, 10, 3, Set.of(), false);
        run("timeout 30 s, work 45 s", 30, 45, 3, Set.of(), false);
        run("the same, but idempotent", 30, 45, 3, Set.of(), true);
        run("order-2 is broken", 30, 5, 3, Set.of("order-2"), false);
    }
}`, out: `timeout 60 s, work 10 s
  processed [order-1, order-2], dead letters []
timeout 30 s, work 45 s
  processed [order-1, order-2, order-1, order-2], dead letters []
the same, but idempotent
  processed [order-1, order-2], dead letters []
order-2 is broken
  processed [order-1], dead letters [order-2]` },
  codes: [
    { title: 'JAVA', name: 'SqsWorker.java', lib: 'AWS SDK for Java 2.61', src: `import java.util.*;
import java.util.function.Consumer;
import software.amazon.awssdk.services.sqs.SqsClient;
import software.amazon.awssdk.services.sqs.model.*;

public class SqsWorker {
    // One round of the loop. Returns the number of deleted messages.
    static int poll(SqsClient sqs, String url, Consumer<String> work) {
        List<Message> batch = sqs.receiveMessage(ReceiveMessageRequest.builder().queueUrl(url)
            .maxNumberOfMessages(10).waitTimeSeconds(20)
            .messageSystemAttributeNames(MessageSystemAttributeName.APPROXIMATE_RECEIVE_COUNT).build()).messages();
        List<DeleteMessageBatchRequestEntry> ok = new ArrayList<>();
        for (Message m : batch) {
            try {
                work.accept(m.body());
                ok.add(DeleteMessageBatchRequestEntry.builder().id("e" + ok.size()).receiptHandle(m.receiptHandle()).build());
            } catch (RuntimeException e) {          // not deleted: it comes back after the timeout
                System.out.println("  attempt " + m.attributes().get(MessageSystemAttributeName.APPROXIMATE_RECEIVE_COUNT) + " failed: " + e.getMessage());
            }
        }
        if (ok.isEmpty()) return 0;                 // an empty batch would be an error
        DeleteMessageBatchResponse r = sqs.deleteMessageBatch(b -> b.queueUrl(url).entries(ok));
        r.failed().forEach(f -> System.out.println("  not deleted: " + f.id() + " " + f.code()));
        return r.successful().size();
    }

    // SqsClient is an interface: for a test, three methods are enough.
    static class QueueInMemory implements SqsClient {
        final Map<String, String> bodies = new LinkedHashMap<>(); final Map<String, Integer> count = new HashMap<>();
        QueueInMemory(String... all) { for (String b : all) bodies.put("rh-" + b.hashCode(), b); }
        public ReceiveMessageResponse receiveMessage(ReceiveMessageRequest r) {
            return ReceiveMessageResponse.builder().messages(bodies.entrySet().stream().limit(r.maxNumberOfMessages()).map(e -> Message.builder()
                .receiptHandle(e.getKey()).body(e.getValue())
                .attributes(Map.of(MessageSystemAttributeName.APPROXIMATE_RECEIVE_COUNT, "" + count.merge(e.getKey(), 1, Integer::sum))).build()).toList()).build();
        }
        public DeleteMessageBatchResponse deleteMessageBatch(DeleteMessageBatchRequest r) {
            r.entries().forEach(e -> bodies.remove(e.receiptHandle()));
            return DeleteMessageBatchResponse.builder().successful(r.entries().stream()
                .map(e -> DeleteMessageBatchResultEntry.builder().id(e.id()).build()).toList()).failed(List.of()).build();
        }
        public String serviceName() { return "sqs"; }
        public void close() { }
    }

    public static void main(String[] args) {
        QueueInMemory sqs = new QueueInMemory("order 1", "???", "order 3");
        for (int round = 1; round <= 2; round++) {
            System.out.println("round " + round);
            int n = poll(sqs, "https://sqs…/orders", body -> {
                if (!body.startsWith("order")) throw new IllegalArgumentException("cannot read " + body);
                System.out.println("  done: " + body);
            });
            System.out.println("  deleted " + n + ", left " + sqs.bodies.values());
        }
    }
}`, out: `round 1
  done: order 1
  attempt 1 failed: cannot read ???
  done: order 3
  deleted 2, left [???]
round 2
  attempt 2 failed: cannot read ???
  deleted 0, left [???]` },
    { title: 'JAVA', name: 'FanOut.java', src: `import java.util.*;
import java.util.function.Predicate;

public class FanOut {
    // Filter policy as in SNS: every named attribute must match one of the allowed values or conditions.
    record Subscription(String queue, Map<String, List<Predicate<Object>>> filter) {
        boolean wants(Map<String, Object> event) {
            return filter.entrySet().stream().allMatch(f -> event.containsKey(f.getKey())
                && f.getValue().stream().anyMatch(p -> p.test(event.get(f.getKey()))));
        }
    }
    static Predicate<Object> is(Object v) { return v::equals; }
    static Predicate<Object> above(int n) { return v -> v instanceof Integer i && i > n; }

    public static void main(String[] args) {
        List<Subscription> topic = List.of(
            new Subscription("mail", Map.of()),
            new Subscription("fraud-check", Map.of("type", List.of(is("placed")), "total", List.of(above(1000)))),
            new Subscription("warehouse", Map.of("type", List.of(is("placed"), is("cancelled")))));
        Map<String, List<Object>> queues = new TreeMap<>();
        List<Map<String, Object>> events = List.of(
            Map.of("id", 1, "type", "placed", "total", 50),
            Map.of("id", 2, "type", "placed", "total", 4000),
            Map.of("id", 3, "type", "paid", "total", 4000),
            Map.of("id", 4, "type", "cancelled"));
        for (var e : events) for (Subscription s : topic)
            if (s.wants(e)) queues.computeIfAbsent(s.queue(), k -> new ArrayList<>()).add(e.get("id"));
        queues.forEach((q, ids) -> System.out.println(q + " ← events " + ids));
    }
}`, out: `fraud-check ← events [2]
mail ← events [1, 2, 3, 4]
warehouse ← events [1, 2, 4]`, note: 'AND between attributes, OR between the values of one attribute.' },
    { title: 'HCL', name: 'messaging.tf', src: `resource "aws_sqs_queue" "mail" {
  name                       = "shop-mail"
  visibility_timeout_seconds = 300
  receive_wait_time_seconds  = 20
  redrive_policy = jsonencode({
    deadLetterTargetArn = aws_sqs_queue.mail_dlq.arn
    maxReceiveCount     = 3
  })
}

resource "aws_sqs_queue" "mail_dlq" {
  name                      = "shop-mail-dlq"
  message_retention_seconds = 1209600 # 14 days
}

resource "aws_sns_topic_subscription" "mail" {
  topic_arn            = aws_sns_topic.orders.arn
  protocol             = "sqs"
  endpoint             = aws_sqs_queue.mail.arn
  raw_message_delivery = true
  filter_policy        = jsonencode({ type = ["placed", "shipped"] })
}

resource "aws_cloudwatch_metric_alarm" "dlq" {
  alarm_name          = "shop-mail-dlq-not-empty"
  namespace           = "AWS/SQS"
  metric_name         = "ApproximateNumberOfMessagesVisible"
  dimensions          = { QueueName = aws_sqs_queue.mail_dlq.name }
  statistic           = "Maximum"
  comparison_operator = "GreaterThanThreshold"
  threshold           = 0
  period              = 60
  evaluation_periods  = 1
}` },
  ],
  quiz: [
    ['When does a message disappear from SQS?', ['When it is received', 'When the worker deletes it', 'After 30 seconds', 'When it has been read twice'], 1, 'Receiving only hides it for the visibility timeout.'],
    ['Three services must each get every order event. What do you build?', ['One queue, three readers', 'Three topics', 'A topic with one queue per service', 'A FIFO queue'], 2, 'With one common queue each event would reach only one of them.'],
    ['Which alarm shows best that a queue is not being worked off?', ['Age of the oldest message', 'Number of messages sent', 'CPU of the producer', 'Size of the messages'], 0, 'Numbers alone say nothing about the waiting time.'],
  ],
  cheat: ['SQS: receive (hide) → work → delete; at least once.', 'Visibility timeout > slowest work; extend it for long work.', 'DLQ after 3–5 attempts, 14 days, alarm at > 0, redrive after the fix.', 'Idempotent: unique business ID in the same transaction.', 'FIFO: order per MessageGroupId, dedup on sending for 5 minutes.', 'Fan-out: SNS → one queue per consumer, filter policy, raw delivery.', 'EventBridge: rules on content, archive, scheduler, other accounts.', 'Replay and several readers: MSK or Kinesis. Save + send: outbox.'],
}),
'aws-ops-security': lesson({
  min: 25,
  learn: ['Get logs, metrics and traces of a JVM into CloudWatch', 'Set alarms that wake the right person', 'Answer “who did that?” with CloudTrail', 'Keep and rotate secrets without a restart', 'Explain envelope encryption with KMS', 'Lower the cost of observability'],
  met: ['Question', 'Means', 'Trap'],
  boxes: [['jvm', 'Your service', 'server', 'logs, metrics'], ['cw', 'CloudWatch', 'chart', 'what is happening?'], ['trail', 'CloudTrail', 'eye', 'who did it?'], ['sec', 'Secrets + KMS', 'lock', 'keys and passwords']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'OPERATION', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'It is 3 a.m. and three questions are open',
      p: ['An alarm goes off: orders fail. First question: **what** is happening? Logs and metrics answer it, in **CloudWatch**. Second: **who changed something**? A setting of the database was altered at 2:47; **CloudTrail** knows by whom. Third: can the attacker, if it was one, read our data? That depends on **Secrets Manager** and **KMS**.',
          'These services are dull until the night you need them, and then they can’t be switched on for the past. So they belong to the first day of an account. This lesson shows what each records, what your Java code has to contribute, and where the money goes, since logs are often one of the five largest items on an AWS bill.'],
      c: ['key', 'CloudWatch: what happens. CloudTrail: who did it. Secrets + KMS: who may read it.'], on: ['cw', 'trail', 'sec'], note: '3:00 alarm → what? who? how bad?', m: ['three questions?', 'three services', 'switched on too late'] },
    { tag: 'CONCEPT', n: 'Logs', h: 'CloudWatch Logs: write to stdout, structured',
      p: ['A container writes to stdout; the `awslogs` driver of ECS or an agent brings the lines into a **log group**, with one **stream** per container. Write **JSON**, one object per line, then **Logs Insights** can search the fields: “count errors by exception in the last hour”. In Spring Boot, `logging.structured.format.console=ecs` is enough. Put the trace ID into each line, so that one request can be followed through all services.',
          'Two things to do at once. Set the **retention**: by default logs are kept **for ever**. And watch the amount: taking in one gigabyte costs about 0.50 dollars, twenty times the monthly storage. A service that logs every request body at DEBUG level can easily cost more than the machine it runs on. Passwords, tokens and personal data do not belong in logs at all.'],
      c: ['warn', 'Retention is “never expire” by default. Set 30 or 90 days in the code.'], on: ['jvm', 'cw'], f: [['jvm', 'cw', 'good', 'JSON lines']], note: 'fields @timestamp, message | filter level = "ERROR" | stats count() by exception', m: ['how to search?', 'JSON + Insights', 'text and grep'] },
    { tag: 'CONCEPT', n: 'Metrics', h: 'Metrics: namespace, name, dimensions',
      p: ['A **metric** is a series of numbers with a name in a namespace, split up by **dimensions**: `AWS/ApplicationELB`, `TargetResponseTime`, `LoadBalancer=shop`. AWS services deliver theirs by themselves. Your own (orders per minute, waiting time in the pool) come from Micrometer with the CloudWatch or OTLP registry, or by **EMF**: a log line in a fixed JSON format, from which CloudWatch makes metrics.',
          'Each combination of name and dimensions counts as a metric of its own and costs about 0.30 dollars per month. With `customerId` as a dimension and 50,000 customers, that is 15,000 dollars. So: few values as dimensions (service, region, status class), everything else into the log. And look at **percentiles**: an average of 80 ms can hide 2 % of requests that take five seconds.'],
      c: ['warn', 'Never use IDs as dimensions: every value is a new, paid metric.'], on: ['cw'], bad: ['jvm'], o: { mem: { l: 'COST = COMBINATIONS', c: ['service × 5', 'status × 3', '= 15 metrics', 'customerId × 50,000 ✗'], hl: [2] } }, note: 'orders{service, status}   ✓     orders{customerId}   ✗', m: ['which dimensions?', 'few values', 'customerId'], hub: [['sys', 'observability']] },
    { tag: 'CONCEPT', n: 'Alarms', h: 'An alarm is a question with a time window',
      p: ['An **alarm** compares a metric with a threshold over a number of periods: “p99 above 1 second in 3 of 5 minutes”. **M out of N** prevents one outlier from waking somebody. It has three states: OK, ALARM and **INSUFFICIENT_DATA**. What missing data means is up to you: for the error counter “no data” is good, for a heartbeat it is the alarm itself. The third code tab evaluates such a rule.',
          'Alarm on **symptoms** the user feels: error rate, latency, age of the oldest message. High CPU is a cause at best, and often harmless. A **composite alarm** combines several and avoids 40 messages for one failure. An action goes via SNS to the on-call tool, or stops a deployment: CodeDeploy and ECS roll back if an alarm goes off.'],
      c: ['key', 'Alarm on what users notice, 3 of 5 periods, with a rule for missing data.'], on: ['cw'], o: { mem: { l: '3 OF 5 MINUTES > 1 s', c: ['0.4', '1.8', '1.2', '0.9', '2.1'], hl: [1, 2, 4] } }, note: 'threshold 1 s, datapointsToAlarm 3, evaluationPeriods 5', m: ['when to wake?', 'users suffer', 'CPU > 80 %'] },
    { tag: 'VERSION', n: 'Traces', h: 'Traces: OpenTelemetry instead of the X-Ray SDK',
      p: ['A **trace** shows where the time of one request goes: 20 ms in the gateway, 300 in the database, 900 waiting for the payment service. AWS shows them in CloudWatch, formerly X-Ray. For the instrumentation use **OpenTelemetry**: the X-Ray SDKs and the daemon have been in maintenance mode since February 2026 and only get security fixes.',
          'In Java that means the OpenTelemetry agent (`-javaagent`) or Spring Boot with Micrometer Tracing and OTLP export, to a collector or directly to the OTLP endpoint of CloudWatch. **Application Signals** builds a map of the services with latency, errors and SLOs from it. Record only a part (5 % and all errors); a full recording costs a lot and shows nothing more.'],
      c: ['tip', 'New projects: OpenTelemetry. Changing the provider then only means another endpoint.'], on: ['jvm', 'cw'], v: 'OTel', note: 'management.tracing.sampling.probability=0.05', m: ['where is the time?', 'traces', 'X-Ray SDK in new code'], hub: [['rest', 'logging-tracing']] },
    { tag: 'CONCEPT', n: 'CloudTrail', h: 'CloudTrail: the diary of the account',
      p: ['Every call to an AWS API is recorded: who (role, session name), when, from which address, which action, with which parameters, allowed or not. The **event history** shows management events of the last 90 days without any set-up. For longer you create a **trail** that writes to an S3 bucket, best in a separate account in which nobody from production may delete anything.',
          '**Management events** (security group changed, role created) are included in the first trail for free. **Data events** (which object was read from S3, which function called) cost extra and must be switched on for sensitive buckets. A good session name helps: if all roles are assumed as `botocore-session-17…`, the diary shows nothing. With Identity Center and OIDC, the person or the repository stands there.'],
      table: [['Question', 'Where'], ['who opened port 22?', 'management event AuthorizeSecurityGroupIngress'], ['who read salaries.csv?', 'data event GetObject (must be on)'], ['which rights does the role use?', 'Access Analyzer from CloudTrail'], ['does a stolen key work?', 'errorCode AccessDenied, foreign address']],
      c: ['key', 'CloudWatch = what your program says. CloudTrail = what somebody did to AWS.'], on: ['trail'], note: 'eventName, userIdentity.arn, sourceIPAddress, errorCode', m: ['who was it?', 'CloudTrail', 'CloudWatch Logs'] },
    { tag: 'CONCEPT', n: 'Where to put it', h: 'Parameter Store or Secrets Manager?',
      p: ['**Parameter Store** (part of Systems Manager) holds configuration as a tree: `/shop/prod/db/url`. Standard parameters up to 4 KB are free, and as a `SecureString` they are encrypted. **Secrets Manager** is made for secrets: 0.40 dollars each per month, up to 64 KB, with **automatic rotation**, versions, access from other accounts and copies in other regions.',
          'A simple rule: configuration and rarely changed values into Parameter Store, database passwords and API keys that are to be rotated into Secrets Manager. Both check IAM for every access, and CloudTrail records it. Better than any well-kept secret is **none**: IAM login for RDS and ElastiCache, roles instead of keys, OIDC instead of deployment passwords.'],
      table: [['', 'Parameter Store', 'Secrets Manager'], ['price', 'standard: free', '0.40 $ per secret and month'], ['size', '4 KB (8 KB advanced)', '64 KB'], ['rotation', 'no', 'built in'], ['for', 'URLs, flags, simple secrets', 'passwords, API keys']],
      c: ['tip', 'The best secret is one that does not exist: roles, IAM login, OIDC.'], on: ['sec'], note: 'spring.config.import=aws-secretsmanager:/shop/prod/db', m: ['where?', 'rotate? → Secrets Manager', 'in the Git repository'] },
    { tag: 'THEORY', n: 'Rotation', h: 'Changing a password while a hundred connections are open',
      p: ['Secrets Manager calls a function in four steps: create a new version (`AWSPENDING`), set it in the database, test it, then move the label `AWSCURRENT` to it. The old one stays readable as `AWSPREVIOUS`. For RDS this is ready to use. The delicate point is your application, which has read the password at the start and knows nothing of the change.',
          'Open connections survive, but every new one fails with “password authentication failed”. Two remedies, best together: **alternating users** (`shop_a` and `shop_b`, so the old password remains valid until the next rotation) and a cache with an expiry that reads **again on a login error**. The second code tab shows such a cache; the AWS JDBC wrapper and the library `aws-secretsmanager-jdbc` do the same.'],
      c: ['key', 'On a login error: fetch the secret again and try once more.'], on: ['sec', 'jvm'], o: { mem: { l: 'LABELS', c: ['v1 AWSPREVIOUS', 'v2 AWSCURRENT', 'v3 AWSPENDING'], hl: [1] } }, note: 'create → set → test → finish', m: ['new password?', 'cache with refresh', 'read once at the start'] },
    { tag: 'THEORY', n: 'KMS', h: 'KMS: the key never leaves the building',
      p: ['**KMS** manages keys inside hardware modules. You can’t read a key, only ask the service to calculate with it: encrypt, decrypt, sign. That solves the old question “where do I put the key for the key?”. Access is controlled by the **key policy** together with IAM, and each use appears in CloudTrail. A key costs 1 dollar a month, 10,000 calls 0.03.',
          'Almost all services use it at the press of a button: S3, RDS, EBS, SQS. **AWS-managed** keys are free but can’t be shared with other accounts; **customer-managed** ones have your own policy and yearly rotation. The effect in daily life: whoever wants to read an object in S3 encrypted this way needs `s3:GetObject` **and** `kms:Decrypt`. A missing second right is one of the most frequent puzzles behind AccessDenied.'],
      c: ['key', 'Encrypted with your own key = two rights needed: the data and the key.'], on: ['sec'], note: 's3:GetObject ✓ + kms:Decrypt ✗  →  AccessDenied', m: ['where is the key?', 'in the HSM', 'in application.yml'] },
    { tag: 'SOLUTION', n: 'Envelope', h: 'Envelope encryption: a small key for large data',
      p: ['KMS encrypts at most 4 KB per call, and sending a gigabyte through it would be slow anyway. So one uses an **envelope**. Your program asks for a **data key** (`GenerateDataKey`) and gets it twice: in clear and encrypted by the KMS key. With the clear one it encrypts the file locally using AES-GCM, then forgets it. The encrypted data key is stored **beside** the data.',
          'For reading, KMS decrypts the small key and your program the file. The first code tab contains the whole procedure with a make-believe KMS. Two advantages: large data stays local, and rotating the main key does not require re-encrypting terabytes. With the **encryption context** (`order=42`) you bind the result to its purpose; if someone swaps two records in the database, decryption fails. In production use the AWS Encryption SDK instead of writing it yourself.'],
      c: ['key', 'KMS protects the data key, the data key protects the data.'], on: ['jvm', 'sec'], f: [['sec', 'jvm', 'good', 'data key'], ['jvm', 'sec', 'good', 'decrypt']], o: { mem: { l: 'STORED TOGETHER', c: ['encrypted data key', 'IV', 'encrypted data + tag'], hl: [0] } }, note: 'GenerateDataKey → AES-GCM locally → store {encryptedKey, iv, data}', m: ['1 GB with KMS?', 'envelope', 'Encrypt per block'] },
    { tag: 'PROBLEM', n: 'Deleted key', h: 'A deleted key is a shredder for data',
      p: ['Someone tidies up and deletes the KMS key “old-shop-key”. With it every backup, every volume and every object encrypted with it is lost, for good. Not even AWS can help. That is why KMS does not delete at once but after a **waiting period of 7 to 30 days**, during which each attempt to use the key can trigger an alarm.',
          'Rule: first **disable** (reversible), wait a few weeks, look in CloudTrail for calls, then delete, or simply leave it: a dollar a month is a cheap insurance. A second trap is a key policy in which you lock yourself out; keep the statement for the account’s root principal, so that IAM policies continue to work.'],
      c: ['warn', 'Disable a key, do not delete it. Backups may need it for years.'], bad: ['sec'], note: 'ScheduleKeyDeletion: 7–30 days   ·   alarm on use of a disabled key', m: ['tidy up keys?', 'disable + wait', 'delete at once'] },
    { tag: 'CONCEPT', n: 'Watchers', h: 'The services that look over your shoulder',
      p: ['**GuardDuty** reads CloudTrail, network and DNS logs and reports suspicious things: role credentials used from a foreign country, a machine that talks to a mining pool. It takes one click per account and a few dollars per month for a small one. **AWS Config** records the state of all resources and checks rules: “no bucket is public”. **Inspector** looks for known holes in images and Lambda functions.',
          '**Security Hub** collects the findings of all of them. For developers the important part is small: findings must reach the team that owns the resource, which needs the `team` tag from the first lesson. And they must be few. A list of 4,000 findings is ignored; start with the class “critical and reachable from the internet”.'],
      c: ['tip', 'GuardDuty: switch it on in every region and account, from the first day.'], on: ['trail', 'cw'], note: 'finding → EventBridge → ticket for the owner (tag team=orders)', m: ['who notices attacks?', 'GuardDuty', '4,000 findings nobody reads'] },
    { tag: 'CASE', n: 'Case', h: 'Case: 6,200 dollars for logs',
      p: ['A team of six pays 9,000 dollars a month, 6,200 of it for CloudWatch. The usage report shows 12 TB of logs taken in. Two services produce 85 %: one runs with `DEBUG` since a search for a bug in March, the other writes each response of the product search completely. In addition 60 dimensions per metric and a retention of “never”.',
          'The measures take an afternoon. INFO as the default, DEBUG only for one package for a limited time. Response bodies out, sampled 1 in 1,000. Health check requests are not logged. Retention 30 days, audit logs in S3 for a year. Rarely searched logs move to the **Infrequent Access** class at half the intake price. Result: 1.1 TB, 540 dollars. Nobody has missed anything, since nobody ever looked at the 11 TB.'],
      table: [['Cause', 'GB per month', 'Measure'], ['DEBUG in production', '6,000', 'INFO, temporary exceptions'], ['response bodies', '4,300', 'sample 1 : 1,000'], ['health checks', '600', 'filter'], ['useful rest', '1,100', 'retention 30 days']],
      c: ['key', 'You pay for writing logs, not for reading them.'], on: ['cw'], bad: ['jvm'], note: '12 TB × 0.50 $ ≈ 6,000 $', m: ['why so dear?', 'two services', 'sampling errors away'] },
    { tag: 'RECAP', n: 'First day', h: 'What has to be on before something happens',
      p: ['The table is a checklist for a new account and service. None of these points can be made up for afterwards: missing logs of the past stay missing, and a password that was in Git counts as known.',
          'In interviews the question “how do you handle secrets on AWS?” is a favourite. Structure: avoid (roles, IAM login), store (Secrets Manager, encrypted by KMS), restrict (one role, one secret), rotate (with a cache that can refresh), record (CloudTrail). The second favourite is “CloudWatch or CloudTrail?”: behaviour of the program versus actions on the account. Whoever can explain envelope encryption in three sentences stands out.'],
      table: [['Day 1', 'Setting'], ['logs', 'JSON, retention 30–90 days'], ['alarms', 'error rate, p99, age of the queue'], ['traces', 'OpenTelemetry, 5 %'], ['audit', 'trail to a separate account'], ['secrets', 'Secrets Manager, rotation, refresh in code'], ['keys', 'customer-managed for sensitive data'], ['watch', 'GuardDuty in all regions']],
      c: ['key', 'What is not recorded today cannot be investigated tomorrow.'], on: ['jvm', 'cw', 'trail', 'sec'], note: 'observe, record, encrypt, rotate', m: ['ready for 3 a.m.?', '7 settings', 'after the incident'] },
  ],
  code: { title: 'JAVA', name: 'Envelope.java', noviz: true, src: `import java.nio.charset.StandardCharsets;
import java.security.*;
import java.util.*;
import javax.crypto.*;
import javax.crypto.spec.*;

public class Envelope {
    static final SecureRandom RND = new SecureRandom();

    static byte[] aes(int mode, byte[] key, byte[] iv, byte[] in, String context) throws GeneralSecurityException {
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(mode, new SecretKeySpec(key, "AES"), new GCMParameterSpec(128, iv));
        c.updateAAD(context.getBytes(StandardCharsets.UTF_8));      // checked, but not encrypted
        return c.doFinal(in);
    }
    static byte[] random(int n) { byte[] b = new byte[n]; RND.nextBytes(b); return b; }

    // Plays KMS: the master key never leaves this object, and only small things go in.
    static class Kms {
        private final byte[] master = random(32); int calls;
        record DataKey(byte[] clear, byte[] encrypted) { }
        DataKey generateDataKey(String context) throws GeneralSecurityException {
            calls++; byte[] k = random(32), iv = random(12), e = aes(Cipher.ENCRYPT_MODE, master, iv, k, context);
            byte[] blob = Arrays.copyOf(iv, 12 + e.length); System.arraycopy(e, 0, blob, 12, e.length);
            return new DataKey(k, blob);
        }
        byte[] decrypt(byte[] blob, String context) throws GeneralSecurityException {
            calls++; return aes(Cipher.DECRYPT_MODE, master, Arrays.copyOf(blob, 12), Arrays.copyOfRange(blob, 12, blob.length), context);
        }
    }
    record Stored(byte[] encryptedKey, byte[] iv, byte[] data) { }

    static Stored encrypt(Kms kms, byte[] plain, String context) throws GeneralSecurityException {
        Kms.DataKey k = kms.generateDataKey(context);
        byte[] iv = random(12), data = aes(Cipher.ENCRYPT_MODE, k.clear(), iv, plain, context);
        Arrays.fill(k.clear(), (byte) 0);                           // forget the clear key
        return new Stored(k.encrypted(), iv, data);
    }
    static byte[] decrypt(Kms kms, Stored s, String context) throws GeneralSecurityException {
        return aes(Cipher.DECRYPT_MODE, kms.decrypt(s.encryptedKey(), context), s.iv(), s.data(), context);
    }

    public static void main(String[] args) throws GeneralSecurityException {
        Kms kms = new Kms();
        byte[] file = "invoice ".repeat(131_072).getBytes(StandardCharsets.UTF_8);
        Stored s = encrypt(kms, file, "order=42");
        System.out.println("plain " + file.length + " bytes, stored " + s.data().length + " + key " + s.encryptedKey().length + " + iv " + s.iv().length);
        System.out.println("sent to KMS: only the small key, calls " + kms.calls);
        System.out.println("round trip ok: " + Arrays.equals(file, decrypt(kms, s, "order=42")));
        try { decrypt(kms, s, "order=43"); } catch (AEADBadTagException e) { System.out.println("other context: refused"); }
        s.data()[100] ^= 1;
        try { decrypt(kms, s, "order=42"); } catch (AEADBadTagException e) { System.out.println("one bit changed: refused"); }
    }
}`, out: `plain 1048576 bytes, stored 1048592 + key 60 + iv 12
sent to KMS: only the small key, calls 1
round trip ok: true
other context: refused
one bit changed: refused`, note: 'To understand the idea. In production: AWS Encryption SDK for Java.' },
  codes: [
    { title: 'JAVA', name: 'SecretCache.java', src: `import java.util.*;
import java.util.function.*;

public class SecretCache {
    private final Supplier<String> source; private final LongSupplier clock; private final long ttl;
    private String value; private long loadedAt;
    int calls;
    SecretCache(Supplier<String> source, long ttlSeconds, LongSupplier clock) { this.source = source; this.ttl = ttlSeconds; this.clock = clock; }

    synchronized String get() {
        if (value == null || clock.getAsLong() - loadedAt >= ttl) load();
        return value;
    }
    // Only reload if nobody else has done it since: 100 failing threads cause one call, not 100.
    synchronized String refresh(String rejected) {
        if (Objects.equals(value, rejected)) load();
        return value;
    }
    private void load() { calls++; value = source.get(); loadedAt = clock.getAsLong(); }

    static class Database {
        String password = "alpha";
        String connect(String pw) { if (!pw.equals(password)) throw new SecurityException("password authentication failed"); return "connected"; }
    }
    static String connect(Database db, SecretCache cache) {
        String pw = cache.get();
        try { return db.connect(pw); }
        catch (SecurityException e) { return db.connect(cache.refresh(pw)) + " after refresh"; }   // once, then give up
    }

    public static void main(String[] args) {
        long[] now = {0};
        String[] manager = {"alpha"};
        Database db = new Database();
        SecretCache cache = new SecretCache(() -> manager[0], 3600, () -> now[0]);

        System.out.println(connect(db, cache) + ", calls " + cache.calls);
        now[0] = 600;
        System.out.println(connect(db, cache) + ", calls " + cache.calls);

        manager[0] = "beta"; db.password = "beta";                    // rotation
        for (int i = 0; i < 3; i++) System.out.println(connect(db, cache) + ", calls " + cache.calls);

        db.password = "gamma";                                        // somebody changed it by hand
        try { connect(db, cache); } catch (SecurityException e) { System.out.println(e.getMessage() + ", calls " + cache.calls); }
    }
}`, out: `connected, calls 1
connected, calls 1
connected after refresh, calls 2
connected, calls 2
connected, calls 2
password authentication failed, calls 3` },
    { title: 'JAVA', name: 'AlarmRule.java', src: `import java.util.*;

public class AlarmRule {
    enum Missing { BREACHING, NOT_BREACHING, IGNORE }

    // M out of N periods above the threshold. null = no data in this period.
    static String state(List<Double> last, double threshold, int m, Missing missing) {
        int bad = 0, known = 0;
        for (Double v : last) {
            if (v == null) { if (missing == Missing.BREACHING) bad++; if (missing != Missing.IGNORE) known++; continue; }
            known++; if (v > threshold) bad++;
        }
        return known == 0 ? "INSUFFICIENT_DATA" : bad >= m ? "ALARM" : "OK";
    }

    static double percentile(List<Integer> ms, double p) {
        List<Integer> s = ms.stream().sorted().toList();
        return s.get((int) Math.ceil(p / 100 * s.size()) - 1);
    }

    public static void main(String[] args) {
        System.out.println("one outlier:       " + state(Arrays.asList(0.2, 0.3, 4.0, 0.2, 0.3), 1, 3, Missing.IGNORE));
        System.out.println("3 of 5:            " + state(Arrays.asList(0.4, 1.8, 1.2, 0.9, 2.1), 1, 3, Missing.IGNORE));
        List<Double> silent = Arrays.asList(null, null, null);
        for (Missing how : Missing.values()) System.out.println("no data, " + how + ": " + state(silent, 1, 2, how));

        List<Integer> ms = new ArrayList<>(Collections.nCopies(98, 60));
        ms.addAll(List.of(5000, 5000));
        System.out.printf(Locale.ROOT, "average %.0f ms, p50 %.0f, p99 %.0f%n", ms.stream().mapToInt(i -> i).average().orElse(0), percentile(ms, 50), percentile(ms, 99));
    }
}`, out: `one outlier:       OK
3 of 5:            ALARM
no data, BREACHING: ALARM
no data, NOT_BREACHING: OK
no data, IGNORE: INSUFFICIENT_DATA
average 159 ms, p50 60, p99 5000` },
    { title: 'SHELL', name: 'investigate.sh', src: `# Who changed the database parameters last night?
aws cloudtrail lookup-events \\
  --lookup-attributes AttributeKey=EventName,AttributeValue=ModifyDBParameterGroup \\
  --start-time 2026-12-23T01:00:00Z --query 'Events[].[EventTime,Username]' --output table

# Which errors, how often? (Logs Insights)
aws logs start-query --log-group-name /ecs/shop --start-time $(date -d '-1 hour' +%s) --end-time $(date +%s) \\
  --query-string 'filter log.level = "ERROR" | stats count() as n by error.type | sort n desc | limit 10'

# Retention for all groups that have none
aws logs describe-log-groups --query 'logGroups[?!retentionInDays].logGroupName' --output text | tr '\\t' '\\n' \\
  | xargs -I{} aws logs put-retention-policy --log-group-name {} --retention-in-days 30` },
  ],
  quiz: [
    ['Somebody opened port 22 to the world. Where do you find out who?', ['CloudWatch metrics', 'CloudTrail', 'Secrets Manager', 'In the log of the JVM'], 1, 'It records every call of the AWS API.'],
    ['Why is a file of 1 GB not sent to KMS for encryption?', ['KMS only knows text', 'It would be free', 'KMS takes at most 4 KB; it protects a data key instead', 'S3 forbids it'], 2, 'That is envelope encryption.'],
    ['What happens to a running application when the database password is rotated?', ['New connections fail unless it reads the secret again', 'All connections break at once', 'Nothing ever', 'The JVM restarts'], 0, 'So refresh on a login error, or use alternating users.'],
  ],
  cheat: ['CloudWatch = behaviour of programs; CloudTrail = actions on the account.', 'Logs: JSON to stdout, trace ID, retention 30–90 days, no DEBUG.', 'Metrics: few dimension values, never IDs; look at p99.', 'Alarm: symptoms, M of N, rule for missing data.', 'Tracing: OpenTelemetry; X-Ray SDKs are in maintenance.', 'Secrets Manager with rotation; Parameter Store for configuration.', 'Refresh the secret on a login error, once.', 'KMS: data key + AES-GCM locally; needs kms:Decrypt; never delete keys rashly.'],
}),
'aws-sdk-spring-cloud-aws': lesson({
  min: 26,
  learn: ['Create and share SDK 2.x clients correctly', 'Know where credentials and region come from', 'Set timeouts and retries on purpose', 'Read exceptions, pages and waiters', 'Use Spring Cloud AWS for S3, SQS and secrets', 'Test AWS code without AWS'],
  met: ['Question', 'Means', 'Trap'],
  boxes: [['code', 'Your code', 'code', 'calls an interface'], ['sdk', 'SDK client', 'gear', 'signs, retries'], ['http', 'HTTP client', 'globe', 'connections'], ['aws', 'AWS API', 'server', 'answers or throttles']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'CALL', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'One line of code, and six things happen',
      p: ['`s3.getObject(r -> r.bucket("invoices").key("7.pdf"))` looks like a method call. In truth the SDK finds credentials, builds an HTTP request, signs it with SigV4, takes a connection from a pool, sends, evaluates the answer, and repeats it if AWS said “too fast”. Each of these six steps has settings, and each has caused somebody a long night.',
          'This lesson shows the **AWS SDK for Java 2.x** from the inside: what a client is, where its credentials come from, how it repeats and when it gives up. After that comes **Spring Cloud AWS**, which wraps the most common things in Spring style. The code runs here without an account: a fake HTTP client plays AWS.'],
      c: ['key', 'An SDK call is a signed HTTP request with retries. Everything follows from that.'], on: ['code', 'sdk', 'http', 'aws'], note: 'credentials → build → sign → send → evaluate → repeat?', m: ['what happens?', '6 steps', '“just a method”'] },
    { tag: 'VERSION', n: 'Version 1 or 2', h: '`com.amazonaws` is over, `software.amazon.awssdk` it is',
      p: ['Two SDKs circulate on the net. Version 1 has the package `com.amazonaws`, classes such as `AmazonS3Client`, and has received **no support since 31 December 2025**. Version 2 has the package `software.amazon.awssdk`: immutable requests with builders, sync and async clients, a pluggable HTTP client, faster start.',
          'If you find `AmazonS3ClientBuilder.defaultClient()` in an answer, it is old. For the migration there is an OpenRewrite recipe that converts most of it; both versions can live side by side in one program, since packages and artifacts differ. Take the versions from the **BOM** (`software.amazon.awssdk:bom`) and add only the modules you need (`s3`, `sqs`). The complete bundle has more than 600 MB.'],
      c: ['warn', 'Package `com.amazonaws.services…` = SDK 1, no security fixes any more.'], on: ['sdk'], v: 'SDK 2.x', note: 'software.amazon.awssdk:bom:2.61.6 + s3 + sqs', m: ['which package?', 'software.amazon.awssdk', 'com.amazonaws'] },
    { tag: 'CONCEPT', n: 'Clients', h: 'One client per service, for the whole life of the program',
      p: ['A client such as `S3Client` is **thread-safe** and expensive: it owns a connection pool and possibly threads. So create it once, as a bean, and close it at the end. The most common mistake is `S3Client.create()` in a method: each call builds a new pool and does a new TLS handshake, and after some hours the machine has no sockets left.',
          'You choose the HTTP client by what is on the classpath: **Apache 5** (default for sync: pool of 50 connections), **URLConnection** (tiny, good for Lambda), **Netty** (async) and the **CRT** client in C, which makes S3 transfers fast. If two are on the classpath, the SDK throws an exception at the start, unless you name one explicitly. With virtual threads the sync client is usually enough.'],
      c: ['key', 'Client = bean, created once. Never per request.'], on: ['sdk', 'http'], o: { mem: { l: 'ONE S3Client', c: ['pool: 50 connections', 'credentials cache', 'retry budget'], hl: [0] } }, note: '@Bean S3Client s3() { return S3Client.create(); }', m: ['how many?', 'one per service', 'new per call'] },
    { tag: 'CONCEPT', n: 'Credentials', h: 'The chain: six places, always in the same order',
      p: ['Without any setting the client asks the **default credentials chain**: (1) system properties, (2) environment variables, (3) web identity token (EKS with IRSA, OIDC), (4) the profile in `~/.aws`, (5) the container address (ECS, EKS Pod Identity), (6) the metadata service of EC2. The first that delivers something wins. The same jar therefore works on the laptop and on ECS without a change.',
          'The order explains strange errors. If `AWS_ACCESS_KEY_ID` of a test is still set on the server, it beats the role. If you get “Unable to load credentials from any of the providers in the chain”, the message lists every place and why it failed; read it to the end. On the laptop use `aws sso login` or `aws login`: temporary credentials in the profile instead of a key that lives for ever.'],
      table: [['#', 'Source', 'Typical place'], ['1–2', 'system property, environment', 'test, Lambda'], ['3', 'web identity token', 'EKS (IRSA), CI'], ['4', 'profile in ~/.aws', 'laptop'], ['5', 'container endpoint', 'ECS, Pod Identity'], ['6', 'IMDS', 'EC2']],
      c: ['tip', 'In doubt, log `sts.getCallerIdentity().arn()` at the start.'], on: ['sdk'], note: 'the first source that delivers wins', m: ['who am I?', 'chain of 6', 'keys in the code'] },
    { tag: 'CONCEPT', n: 'Timeouts', h: 'Without a timeout your thread waits longer than your user',
      p: ['Three clocks matter. The **connection and socket timeout** of the HTTP client (2 and 30 seconds by default with Apache). `apiCallAttemptTimeout`: for one attempt. `apiCallTimeout`: for everything together including retries. The last two are **not set** by default. If a partner hangs, three attempts of 30 seconds each and pauses make a minute and a half, while the browser gave up long ago.',
          'Set both, fitting the operation: for DynamoDB 500 ms per attempt and 2 seconds overall, for an upload to S3 much more. A single request can have its own values with `overrideConfiguration`. The code tab shows `ApiCallTimeoutException`. Remember what a timeout means: you do **not know** whether AWS carried out the action. So a repeated call must do no damage.'],
      c: ['warn', '`apiCallTimeout` is not set by default. Set it for every client.'], bad: ['aws'], on: ['sdk'], o: { mem: { l: 'apiCallTimeout 2 s', c: ['attempt 1: 500 ms', 'pause', 'attempt 2: 500 ms', 'pause', 'attempt 3'], hl: [0, 2, 4] } }, note: 'overrideConfiguration(o -> o.apiCallAttemptTimeout(…).apiCallTimeout(…))', m: ['how long?', 'attempt + total', 'the default'], hub: [['sys', 'timeouts-retries']] },
    { tag: 'THEORY', n: 'Retries', h: 'The SDK repeats for you, but not for ever',
      p: ['Throttling (429, `ThrottlingException`), 5xx and network errors are repeated: up to **three attempts** in the standard strategy, with exponentially growing pauses and **jitter** (a random part, so that a thousand clients do not come back at the same moment). A 403 or 400 is not repeated: the second time the answer would be the same. The first code tab counts the calls.',
          'There is also a budget: a **token bucket** per client. Every retry takes tokens, successes return some. If AWS is really down, the bucket is empty soon and errors come back immediately, instead of multiplying the load by three. The second tab rebuilds that. If you put your own `@Retryable` around it, you get 3 × 3 = 9 calls; so repeat at **one** level only.'],
      c: ['warn', 'SDK 3 × your own 3 = 9 attempts. Retry at one level only.'], on: ['sdk', 'aws'], f: [['sdk', 'aws', 'bad', '503'], ['sdk', 'aws', 'good', 'again']], note: '503 → pause → 503 → pause → 200   ·   403 → exception at once', m: ['what is repeated?', '429, 5xx, network', '403, 400'], hub: [['sys', 'timeouts-retries']] },
    { tag: 'CONCEPT', n: 'Exceptions', h: 'Two families: AWS said no, or nobody answered',
      p: ['`SdkServiceException` (for each service, such as `S3Exception`): AWS **answered**, with status, error code and a request ID. `SdkClientException`: no usable answer came, because of credentials, network or timeout. For frequent cases there are own classes: `NoSuchKeyException`, `ConditionalCheckFailedException`, `QueueDoesNotExistException`.',
          'Log the **request ID** (`e.requestId()`): AWS support asks for it first. All exceptions are unchecked, so the compiler does not remind you. And translate at the border: your domain should know `InvoiceNotFound`, not `NoSuchKeyException`. A detail with S3: if you lack the right `s3:ListBucket`, a missing object gives **403 instead of 404**, so that strangers cannot find out what exists.'],
      table: [['Exception', 'Meaning', 'Reaction'], ['S3Exception 403', 'IAM said no', 'fix the rights, never retry'], ['NoSuchKeyException', 'does not exist', 'domain answer'], ['ThrottlingException', 'too fast', 'already retried; reduce load'], ['ApiCallTimeoutException', 'result unknown', 'idempotent repetition']],
      c: ['key', 'Service exception = an answer. Client exception = no answer.'], on: ['code', 'sdk'], note: 'catch (SqsException e) { log.warn("{} {}", e.statusCode(), e.requestId()); }', m: ['what went wrong?', 'which family?', 'catch (Exception e)'] },
    { tag: 'CONCEPT', n: 'Pages, waiters', h: 'Lists come in pages, and some things take time',
      p: ['`listObjectsV2` returns at most 1,000 keys. Whoever forgets this has a program that works in the test and in production misses everything from the 1,001st object. Use the **paginator**: `s3.listObjectsV2Paginator(r).contents()` looks like one long collection and fetches pages when needed. Every list and query operation has this variant.',
          '**Waiters** poll until a state is reached: `sqs`, `dynamodb` or `ec2` “until the table exists”, with a sensible pause and a maximum. That replaces home-made `while` loops with `sleep`. For large files there is the `S3TransferManager`: it splits into parts, sends them in parallel and repeats only failed parts. With `getObject` close the stream, or the connection never returns to the pool.'],
      c: ['warn', 'Lists end after one page (S3: 1,000). Always use the paginator.'], on: ['sdk'], note: 's3.listObjectsV2Paginator(r -> r.bucket("invoices")).contents().stream()…', m: ['all of them?', 'paginator', 'only page one'] },
    { tag: 'SOLUTION', n: 'Spring Cloud AWS', h: 'Spring Cloud AWS: the same clients, already wired',
      p: ['**Spring Cloud AWS** (project `io.awspring.cloud`, maintained by the community) creates clients as beans, configured with `spring.cloud.aws.*`: region, endpoint, credentials. Version 4 belongs to Spring Boot 4 and Framework 7, version 3 to Boot 3. Mind the group: `org.springframework.cloud:spring-cloud-aws` is the dead predecessor from 2020.',
          'On top come helpers: `S3Template` and `s3://bucket/key` as a Spring `Resource`, `SqsTemplate` and `@SqsListener`, `SnsTemplate`, `DynamoDbTemplate`, and secrets as a source of configuration: `spring.config.import=aws-secretsmanager:/shop/prod/db`. If you want something special, inject the plain `S3Client` that is also there. Nothing is hidden from you.'],
      c: ['key', 'Group `io.awspring.cloud`, starters per service, clients as beans.'], on: ['code', 'sdk'], v: 'Spring Cloud AWS 4', note: 'io.awspring.cloud:spring-cloud-aws-starter-sqs', m: ['less glue?', 'starters', 'the old group'] },
    { tag: 'CODE', n: '@SqsListener', h: '`@SqsListener`: the loop you no longer write',
      p: ['A method with `@SqsListener("orders")` receives messages as Java objects. The container does long polling, processes up to **ten messages at the same time per queue** (`maxConcurrentMessages`), confirms after success and stops cleanly on shutdown. If the method throws, nothing is confirmed and the message comes back after the visibility timeout. The third code tab runs with a queue in memory: order B fails and stays.',
          'Two details. **Acknowledgements are collected** by default (after one second or ten messages) and sent as a batch; if the program dies in this second, finished messages come again. That is one more reason for idempotent processing. And the listener does not know your database pool: ten messages at once per queue and per instance need ten connections.'],
      c: ['warn', 'Finished is not yet deleted: confirmations go out in batches.'], on: ['code', 'aws'], f: [['aws', 'code', 'good', 'message'], ['code', 'aws', 'good', 'delete']], o: { mem: { l: 'LISTENER', c: ['poll 10', 'run in parallel', 'success → delete', 'exception → comes back'], hl: [2, 3] } }, note: '@SqsListener(queueNames = "orders", maxConcurrentMessages = "10")', m: ['who polls?', 'the container', 'try/catch that swallows'] },
    { tag: 'CONCEPT', n: 'Testing', h: 'Test on three levels without surprises',
      p: ['**Unit**: SDK clients are interfaces whose methods all have a default implementation that throws. For a test you write a class with the two methods you need, as the worker in the messaging lesson does. Better still, hide AWS behind an interface of your own (`InvoiceStore`) and test your logic with a map.',
          '**Integration**: an emulator in a container with Testcontainers, for instance LocalStack; Spring Cloud AWS supports `@ServiceConnection` for it. Set `endpointOverride` and, for S3, path style. That checks queues, keys, formats. What an emulator does **not** check reliably are IAM rights, limits and throttling. **Real AWS**: therefore a smoke test in a test account, after the deployment, with the same role as in production.'],
      c: ['key', 'An emulator proves your code, only real AWS proves your rights.'], on: ['code'], dim: ['aws'], note: 'class FakeSqs implements SqsClient { … only what you need … }', m: ['how to test?', 'fake, emulator, account', 'mocking the builder'] },
    { tag: 'PROBLEM', n: 'Pool empty', h: '“Timeout waiting for connection from pool”',
      p: ['A service reads images from S3. After an hour under load every call fails with `Unable to execute HTTP request: Timeout waiting for connection from pool`. AWS is fine, the network too. The code reads the header of the picture and returns, without closing the `ResponseInputStream`. Each such call keeps one of 50 connections for ever.',
          'The fix is try-with-resources, or `getObjectAsBytes` for small objects. If you do not want the rest, call `abort()`, since `close()` may read the remaining gigabyte. The same message also appears without a leak, when more than 50 threads use one client; then raise `maxConnections`. The difference: a leak never recovers, overload does.'],
      c: ['warn', 'Close every ResponseInputStream, or the pool is empty after 50 calls.'], bad: ['http'], on: ['code'], o: { mem: { l: 'POOL OF 50', c: ['leaked', 'leaked', 'leaked', '… 50 ×', 'waiting …'], hl: [4] } }, note: 'try (var in = s3.getObject(r)) { … }', m: ['pool empty?', 'leak or overload', 'raising the timeout'] },
    { tag: 'TRADE-OFF', n: 'Coupling', h: 'How deep may AWS go into your code?',
      p: ['“We hide everything, in case we change the cloud” leads to an own framework that knows the smallest common part of S3 and Azure Blob. “AWS everywhere” leads to `AttributeValue` in the domain class. Both are expensive. The middle: **ports** in the language of the domain (`InvoiceStore.save(invoice)`), with one adapter each for AWS. This is cheap and helps every day in tests, even if you never move.',
          'Libraries that already offer a neutral interface are worth using: JDBC, Kafka clients, Redis clients, Spring’s `Resource`. For special features such as conditional writes of DynamoDB, use them directly in the adapter without a bad conscience. The next lesson looks at other clouds and shows how often one really moves.'],
      c: ['key', 'One interface in domain language, one adapter with the SDK.'], on: ['code'], note: 'interface InvoiceStore { void save(Invoice i); }   ←   S3InvoiceStore', m: ['how close?', 'port + adapter', 'own cloud framework'] },
    { tag: 'RECAP', n: 'Checklist', h: 'An SDK client fit for production',
      p: ['Eight lines of configuration decide whether your service survives a bad hour at AWS. Compare yours with the table.',
          'Interview questions in this area aim at experience: “How does your program get its credentials?” (chain, role, temporary), “What happens on throttling?” (retry with jitter and budget, then an exception), “Why did the pool run dry?” (unclosed stream), “How do you test it?” (fake, emulator, smoke test). If you can also say why retries at two levels are harmful, you have operated it.'],
      table: [['Point', 'Setting'], ['client', 'one bean per service, closed at the end'], ['credentials', 'default chain, role'], ['timeouts', 'apiCallAttemptTimeout + apiCallTimeout'], ['retries', 'standard, 3 attempts, one level'], ['lists', 'paginator'], ['streams', 'try-with-resources'], ['errors', 'request ID in the log'], ['tests', 'fake → emulator → account']],
      c: ['key', 'Share the client, set timeouts, trust the retries, close the streams.'], on: ['code', 'sdk', 'http', 'aws'], note: 'defaults are a start, not a configuration', m: ['ready?', '8 lines', 'S3Client.create() per call'] },
  ],
  code: { title: 'JAVA', name: 'SdkCalls.java', lib: 'AWS SDK for Java 2.61', src: `import java.io.*;
import java.time.Duration;
import java.util.*;
import software.amazon.awssdk.auth.credentials.*;
import software.amazon.awssdk.awscore.retry.AwsRetryStrategy;
import software.amazon.awssdk.core.exception.SdkClientException;
import software.amazon.awssdk.http.*;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.sqs.SqsClient;
import software.amazon.awssdk.services.sqs.model.SqsException;

public class SdkCalls {
    // Plays AWS: answers with the given status codes one after another, the last one stays.
    static class FakeAws implements SdkHttpClient {
        final Deque<Integer> codes; final int delayMs; int calls;
        FakeAws(int delayMs, Integer... codes) { this.delayMs = delayMs; this.codes = new ArrayDeque<>(List.of(codes)); }
        public ExecutableHttpRequest prepareRequest(HttpExecuteRequest r) {
            return new ExecutableHttpRequest() {
                public HttpExecuteResponse call() throws IOException {
                    calls++;
                    try { Thread.sleep(delayMs); } catch (InterruptedException e) { throw new InterruptedIOException(); }
                    int code = codes.size() > 1 ? codes.poll() : codes.peek();
                    String body = switch (code) {
                        case 200 -> "{\\"QueueUrls\\":[\\"https://sqs/orders\\"]}";
                        case 403 -> "{\\"__type\\":\\"AccessDenied\\",\\"message\\":\\"not authorized to perform: sqs:ListQueues\\"}";
                        default -> "{\\"__type\\":\\"ServiceUnavailable\\",\\"message\\":\\"try later\\"}";
                    };
                    return HttpExecuteResponse.builder().response(SdkHttpResponse.builder().statusCode(code).build())
                        .responseBody(AbortableInputStream.create(new ByteArrayInputStream(body.getBytes()))).build();
                }
                public void abort() { }
            };
        }
        public void close() { }
    }

    static void run(String title, FakeAws aws, int attempts, Duration total) {
        try (SqsClient sqs = SqsClient.builder().httpClient(aws).region(Region.EU_CENTRAL_1)
                .credentialsProvider(StaticCredentialsProvider.create(AwsBasicCredentials.create("test", "test")))
                .overrideConfiguration(o -> o.apiCallTimeout(total)
                    .retryStrategy(AwsRetryStrategy.standardRetryStrategy().toBuilder().maxAttempts(attempts).build()))
                .build()) {
            System.out.println(title + ": " + sqs.listQueues().queueUrls() + " after " + aws.calls + " calls");
        } catch (SqsException e) {                      // AWS answered
            System.out.println(title + ": " + e.statusCode() + " " + e.awsErrorDetails().errorCode() + " after " + aws.calls + " calls");
        } catch (SdkClientException e) {                // no usable answer
            System.out.println(title + ": " + e.getClass().getSimpleName() + " after " + aws.calls + " calls");
        }
    }

    public static void main(String[] args) {
        run("503, 503, 200   ", new FakeAws(0, 503, 503, 200), 3, Duration.ofSeconds(15));
        run("always 503      ", new FakeAws(0, 503), 3, Duration.ofSeconds(15));
        run("always 503, max 1", new FakeAws(0, 503), 1, Duration.ofSeconds(15));
        run("403             ", new FakeAws(0, 403), 3, Duration.ofSeconds(15));
        run("hangs           ", new FakeAws(8000, 200), 3, Duration.ofMillis(1500));
    }
}`, out: `503, 503, 200   : [https://sqs/orders] after 3 calls
always 503      : 503 ServiceUnavailable after 3 calls
always 503, max 1: 503 ServiceUnavailable after 1 calls
403             : 403 AccessDenied after 1 calls
hangs           : ApiCallTimeoutException after 1 calls` },
  codes: [
    { title: 'JAVA', name: 'RetryBudget.java', noviz: true, src: `import java.util.*;
import java.util.function.IntPredicate;

public class RetryBudget {
    // Idea of the SDK: a bucket of tokens. A retry takes 5, a success gives back 1.
    private int tokens; private final int max;
    int calls;
    RetryBudget(int max) { this.max = max; this.tokens = max; }

    boolean call(int request, IntPredicate serverUp, int attempts) {
        for (int a = 1; ; a++) {
            calls++;
            if (serverUp.test(request)) { tokens = Math.min(max, tokens + 1); return true; }
            if (a == attempts || tokens < 5) return false;           // give up at once if the bucket is empty
            tokens -= 5;
        }
    }
    // Pause before attempt n: random between 0 and base * 2^n, with an upper limit ("full jitter").
    static long pause(int n, long baseMs, long maxMs, Random r) { return r.nextLong(Math.min(maxMs, baseMs << n) + 1); }

    public static void main(String[] args) {
        for (int size : new int[] {Integer.MAX_VALUE - 10, 100}) {
            RetryBudget b = new RetryBudget(size);
            for (int i = 0; i < 100; i++) b.call(i, r -> false, 3);
            System.out.println((size == 100 ? "bucket of 100: " : "no budget:     ") + "100 requests → " + b.calls + " calls");
        }
        RetryBudget b = new RetryBudget(100);
        int ok = 0;
        for (int i = 0; i < 100; i++) { int[] tries = {0}; if (b.call(i, r -> r % 20 != 0 || tries[0]++ > 0, 3)) ok++; }
        System.out.println("5 % short errors: " + ok + " of 100 succeed with " + b.calls + " calls");

        long limit = 0; StringBuilder s = new StringBuilder("upper limit of the pause:");
        for (int n = 1; n <= 8; n++) { limit = Math.min(20_000, 100L << n); s.append(' ').append(limit); }
        System.out.println(s + " ms");
        long p = pause(3, 100, 20_000, new Random());
        System.out.println("pause 3 within 0…800: " + (p >= 0 && p <= 800));
    }
}`, out: `no budget:     100 requests → 300 calls
bucket of 100: 100 requests → 120 calls
5 % short errors: 100 of 100 succeed with 105 calls
upper limit of the pause: 200 400 800 1600 3200 6400 12800 20000 ms
pause 3 within 0…800: true` },
    { title: 'JAVA', name: 'OrderListener.java', lib: 'Spring Cloud AWS 4.2 (SQS), Spring Boot 4.2, AWS SDK 2.61', src: `import io.awspring.cloud.sqs.annotation.SqsListener;
import io.awspring.cloud.sqs.config.*;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.*;
import org.springframework.context.annotation.*;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.stereotype.Component;
import software.amazon.awssdk.services.sqs.SqsAsyncClient;
import software.amazon.awssdk.services.sqs.model.*;

public class OrderListener {
    record Order(String id, int total) { }

    @Component
    static class Orders {
        final List<String> log = Collections.synchronizedList(new ArrayList<>());

        @SqsListener(queueNames = "orders", maxConcurrentMessages = "10")
        void on(Order o, @Header("Sqs_Msa_ApproximateReceiveCount") String attempt) {
            log.add(o.id() + " attempt " + attempt);
            if (o.total() < 0) throw new IllegalArgumentException("negative total");   // not confirmed, comes back
        }
    }

    // A queue in memory: SqsAsyncClient is an interface, five methods are enough.
    static class MemoryQueue implements SqsAsyncClient {
        final Map<String, String> bodies = new ConcurrentSkipListMap<>();
        final Map<String, Integer> count = new ConcurrentHashMap<>();
        public CompletableFuture<GetQueueUrlResponse> getQueueUrl(GetQueueUrlRequest r) {
            return CompletableFuture.completedFuture(GetQueueUrlResponse.builder().queueUrl("https://sqs/" + r.queueName()).build());
        }
        public CompletableFuture<GetQueueAttributesResponse> getQueueAttributes(GetQueueAttributesRequest r) {
            return CompletableFuture.completedFuture(GetQueueAttributesResponse.builder().build());
        }
        public CompletableFuture<ReceiveMessageResponse> receiveMessage(ReceiveMessageRequest r) {
            List<Message> m = new ArrayList<>();
            bodies.forEach((handle, body) -> { if (count.putIfAbsent(handle, 1) == null) m.add(Message.builder()   // hidden after the first time
                .messageId(UUID.randomUUID().toString()).receiptHandle(handle).body(body)
                .attributes(Map.of(MessageSystemAttributeName.APPROXIMATE_RECEIVE_COUNT, "1")).build()); });
            return CompletableFuture.supplyAsync(() -> ReceiveMessageResponse.builder().messages(m).build(),
                CompletableFuture.delayedExecutor(m.isEmpty() ? 50 : 0, TimeUnit.MILLISECONDS));
        }
        public CompletableFuture<DeleteMessageBatchResponse> deleteMessageBatch(DeleteMessageBatchRequest r) {
            r.entries().forEach(e -> bodies.remove(e.receiptHandle()));
            return CompletableFuture.completedFuture(DeleteMessageBatchResponse.builder().failed(List.of()).successful(r.entries().stream()
                .map(e -> DeleteMessageBatchResultEntry.builder().id(e.id()).build()).toList()).build());
        }
        public String serviceName() { return "sqs"; }
        public void close() { }
    }

    @Configuration @Import({SqsBootstrapConfiguration.class, Orders.class})
    static class Config {
        @Bean MemoryQueue sqs() {
            MemoryQueue q = new MemoryQueue();
            q.bodies.putAll(Map.of("r1", "{\\"id\\":\\"A\\",\\"total\\":10}", "r2", "{\\"id\\":\\"B\\",\\"total\\":-5}", "r3", "{\\"id\\":\\"C\\",\\"total\\":7}"));
            return q;
        }
        @Bean SqsMessageListenerContainerFactory<Object> defaultSqsListenerContainerFactory(SqsAsyncClient c) {   // Boot's starter does this for you
            return SqsMessageListenerContainerFactory.builder().sqsAsyncClient(c)
                .configure(o -> o.acknowledgementInterval(Duration.ZERO).acknowledgementThreshold(0)).build();     // confirm at once
        }
    }

    public static void main(String[] args) throws Exception {
        try (var ctx = new AnnotationConfigApplicationContext(Config.class)) {
            MemoryQueue q = ctx.getBean(MemoryQueue.class);
            Orders orders = ctx.getBean(Orders.class);
            for (int i = 0; i < 160 && (q.bodies.size() > 1 || orders.log.size() < 3); i++) Thread.sleep(50);
            System.out.println("handled: " + new TreeSet<>(orders.log));
            System.out.println("still in the queue: " + q.bodies.values());
        }
        System.exit(0);
    }
}`, out: `handled: [A attempt 1, B attempt 1, C attempt 1]
still in the queue: [{"id":"B","total":-5}]`, note: 'In a Boot application only the class `Orders` would be yours.' },
    { title: 'YAML', name: 'application.yml', src: `spring:
  config:
    import: aws-secretsmanager:/shop/prod/db     # its JSON fields become properties
  cloud:
    aws:
      region:
        static: ap-south-1
      # no credentials here: the default chain finds the role
      sqs:
        listener:
          max-concurrent-messages: 20
          poll-timeout: 20s
---
spring:
  config:
    activate:
      on-profile: local
  cloud:
    aws:
      endpoint: http://localhost:4566            # emulator
      credentials: { access-key: test, secret-key: test }
      s3:
        path-style-access-enabled: true` },
  ],
  quiz: [
    ['Where do you create an `S3Client`?', ['In each method', 'Once as a bean, shared by all threads', 'Per user', 'Per bucket and request'], 1, 'It is thread-safe and owns the connection pool.'],
    ['Which answer does the SDK **not** repeat by itself?', ['503', 'Throttling', '403 AccessDenied', 'A broken connection'], 2, 'The second time the answer would be the same.'],
    ['`listObjectsV2` finds 1,000 objects although there are 5,000. Why?', ['The answer is only one page', 'S3 is slow', 'Rights are missing', 'The bucket is full'], 0, 'The paginator fetches all pages.'],
  ],
  cheat: ['SDK 2: software.amazon.awssdk + BOM; SDK 1 (com.amazonaws) is out of support.', 'One thread-safe client per service, as a bean.', 'Credentials: properties, env, web identity, profile, container, IMDS.', 'Set apiCallAttemptTimeout and apiCallTimeout.', 'Standard retry: 3 attempts, jitter, token bucket; no second retry layer.', 'ServiceException = answer with request ID; ClientException = no answer.', 'Paginators, waiters, S3TransferManager; close streams.', 'Spring Cloud AWS: io.awspring.cloud, @SqsListener, S3Template, config import.'],
}),
'multi-cloud-awareness': lesson({
  min: 24,
  learn: ['Translate AWS terms into Azure and Google Cloud', 'Explain the real differences, not just names', 'Calculate availability of a chain and of copies', 'Choose a disaster recovery plan from RTO and RPO', 'Find the five largest cost items', 'Judge when several clouds are worthwhile'],
  met: ['Question', 'Means', 'Trap'],
  boxes: [['aws', 'AWS', 'server', 'accounts, IAM roles'], ['az', 'Azure', 'server', 'subscriptions, Entra ID'], ['gcp', 'Google Cloud', 'server', 'projects, service accounts'], ['dr', 'Recovery', 'shield', 'RTO, RPO, cost']],
  extra: { mem: { k: 'chips', x: 500, y: 330, w: 860, l: 'COMPARISON', c: ['—'] } },
  steps: [
    { tag: 'SETUP', n: 'The question', h: 'New job, other cloud: do you start from zero?',
      p: ['You know AWS, and the new project runs on Azure. The menus look foreign, the names too. But below it lies the same: machines, containers, functions, object storage, managed databases, queues, identities, networks. Nine out of ten concepts can be translated one to one; you have to learn the tenth properly.',
          'This lesson gives you the dictionary, and then the three topics that are the same in every cloud and come up in every architecture discussion: **availability** (how much failure is permitted?), **disaster recovery** (what if a whole region is gone?) and **cost** (why is the bill so high?). For all three there is simple arithmetic, and you can run it here.'],
      c: ['key', 'Learn the concept once, the names three times.'], on: ['aws', 'az', 'gcp'], note: 'S3 = Blob Storage = Cloud Storage', m: ['start again?', 'translate', 'learning menus'] },
    { tag: 'CONCEPT', n: 'Computing', h: 'Computing: four levels, three names each',
      p: ['The sequence machine, container, Kubernetes, function exists everywhere. For a normal Spring Boot service the simplest places are **ECS on Fargate** (AWS), **Container Apps** (Azure) and **Cloud Run** (Google). The last two can scale down to **zero** instances, and one instance handles many requests at the same time, unlike a classic Lambda.',
          '**Azure App Service** takes a jar without an image and suits companies with a Microsoft background. **Azure Spring Apps**, once a special service for Spring, is being shut down (the end is March 2028); Container Apps is the recommended successor. That is a good example of a general point: the closer a service is to a framework, the more often it disappears. Containers survive.'],
      table: [['Level', 'AWS', 'Azure', 'Google Cloud'], ['machine', 'EC2', 'Virtual Machines', 'Compute Engine'], ['container', 'ECS / Fargate', 'Container Apps', 'Cloud Run'], ['Kubernetes', 'EKS', 'AKS', 'GKE'], ['function', 'Lambda', 'Functions', 'Cloud Run functions'], ['jar', 'Elastic Beanstalk', 'App Service', 'App Engine']],
      c: ['tip', 'Deliver an OCI image: it runs in all three.'], on: ['aws', 'az', 'gcp'], note: 'same image: Fargate · Container Apps · Cloud Run', m: ['where does it run?', 'image everywhere', 'framework service'] },
    { tag: 'CONCEPT', n: 'Data', h: 'Data and messages: similar names, different promises',
      p: ['Object storage and managed PostgreSQL are practically interchangeable. It becomes different with NoSQL: **Cosmos DB** offers five levels of consistency and indexes all fields by default; **Firestore** pushes changes to clients; **Bigtable** resembles HBase. **Spanner** is a relational database with strong consistency across regions, for which AWS now has Aurora DSQL.',
          'Messages are the biggest trap. **Azure Service Bus** speaks AMQP and knows queues, topics, sessions (order), and transactions: closer to a classic JMS broker than SQS. **Google Pub/Sub** is one service for both: a topic with subscriptions, each of which behaves like a queue. **Event Hubs** understands the Kafka protocol. So always ask: is order guaranteed? How long is a message locked? How large may it be?'],
      table: [['Task', 'AWS', 'Azure', 'Google Cloud'], ['files', 'S3', 'Blob Storage', 'Cloud Storage'], ['PostgreSQL', 'RDS, Aurora', 'Database for PostgreSQL', 'Cloud SQL, AlloyDB'], ['key-value', 'DynamoDB', 'Cosmos DB', 'Firestore, Bigtable'], ['queue', 'SQS', 'Service Bus', 'Pub/Sub'], ['events', 'EventBridge', 'Event Grid', 'Eventarc'], ['stream', 'Kinesis, MSK', 'Event Hubs', 'Pub/Sub, Managed Kafka'], ['analysis', 'Redshift, Athena', 'Fabric', 'BigQuery']],
      c: ['warn', 'Same box in the diagram, other guarantees: read the limits before you translate.'], on: ['aws', 'az', 'gcp'], note: 'SQS visibility timeout = Service Bus lock duration = Pub/Sub ack deadline', m: ['equivalent?', 'check the guarantees', 'equating names'] },
    { tag: 'CONCEPT', n: 'Identity', h: 'Identity: where the clouds really differ',
      p: ['The aim is the same everywhere: the program gets temporary credentials without a stored key. In AWS that is the **role**. In Azure it is the **managed identity**, an object in **Entra ID** (the company directory, formerly Azure AD), to which you assign ready-made roles on a **scope**: subscription, resource group or single resource. In Google it is the **service account**, and rights are inherited from the organisation down to the project.',
          'Consequences for daily work: AWS policies are JSON sentences that you write yourself, whereas in Azure and Google you mostly assign predefined roles (“Storage Blob Data Reader”). A classic in Azure: whoever is **Owner** of a storage account can manage it, but not read the data; that is a separate role. In Java, `DefaultAzureCredential` and Google’s Application Default Credentials play the part of the credentials chain.'],
      table: [['', 'AWS', 'Azure', 'Google Cloud'], ['border', 'account', 'subscription + resource group', 'project'], ['identity of a program', 'role', 'managed identity', 'service account'], ['rights', 'JSON policies', 'roles on a scope', 'roles, inherited'], ['secrets', 'Secrets Manager, KMS', 'Key Vault', 'Secret Manager, Cloud KMS']],
      c: ['key', 'No keys in code: role, managed identity, service account.'], on: ['aws', 'az', 'gcp'], note: 'new DefaultAzureCredentialBuilder().build()', m: ['who is the program?', 'identity of the platform', 'JSON key file'] },
    { tag: 'CONCEPT', n: 'Network', h: 'Network: zonal, regional, global',
      p: ['In AWS a subnet belongs to **one** availability zone. In Azure a subnet spans the zones of the region, and you choose the zone at the machine. In Google a **VPC is global**: its subnets lie in regions, and machines in Mumbai and Frankfurt reach each other internally without peering. The global load balancer there has one address for the whole world.',
          'If you transfer an AWS plan literally, you get too many subnets in Azure and unnecessary connections in Google. Firewalls are similar: network security groups in Azure know allow and deny with priorities, Google works with tags or service accounts at the machine. Private access to platform services exists everywhere under other names: PrivateLink, Private Endpoint, Private Service Connect.'],
      table: [['', 'AWS', 'Azure', 'Google Cloud'], ['network', 'VPC, regional', 'VNet, regional', 'VPC, global'], ['subnet', 'one zone', 'whole region', 'whole region'], ['firewall', 'security group', 'NSG', 'firewall rules']],
      c: ['tip', 'Redraw the network for the new cloud, do not translate it.'], on: ['gcp', 'az'], note: 'subnet: AWS = zone, Azure and Google = region', m: ['same plan?', 'redraw', '9 subnets in Azure'] },
    { tag: 'THEORY', n: 'Availability', h: 'Chains get worse, copies get better',
      p: ['99.9 % sounds like a lot and means 8.8 hours of failure a year; 99.99 % means 53 minutes. If a request needs **all** parts, the values multiply: load balancer 99.99 %, service 99.9 %, database 99.95 %, payment 99.9 % give 99.74 %, that is 23 hours. No part is bad, but the chain is.',
          '**Copies** help the other way round: both must fail. Two independent instances with 99 % each give 1 − 0.01² = 99.99 %. The word “independent” carries the whole calculation: the same region, the same faulty deployment, the same expired certificate, and the copies fail together. The first code tab calculates your own chain. An **SLA**, by the way, is not a promise of availability but of money back.'],
      table: [['Availability', 'Failure per year', 'Per month'], ['99 %', '3.65 days', '7.3 h'], ['99.9 %', '8.8 h', '44 min'], ['99.95 %', '4.4 h', '22 min'], ['99.99 %', '53 min', '4.4 min'], ['99.999 %', '5.3 min', '26 s']],
      c: ['key', 'In series: multiply. In parallel: multiply the failures.'], on: ['dr'], o: { mem: { l: 'IN SERIES', c: ['99.99', '99.9', '99.95', '99.9', '= 99.74 %'], hl: [4] } }, note: '0.9999 × 0.999 × 0.9995 × 0.999 = 0.9974', m: ['how available?', 'calculate', 'the best part counts'], hub: [['sys', 'availability-slos']] },
    { tag: 'CONCEPT', n: 'RTO, RPO', h: 'Two numbers that decide everything about recovery',
      p: ['**RTO** (recovery time objective): how long may it take until things work again? **RPO** (recovery point objective): how much data, measured in time, may be lost? A nightly backup has an RPO of up to 24 hours. Asynchronous replication: seconds. Synchronous: zero, at the price of latency for every write.',
          'These numbers come from the **business**, not from IT. Ask what an hour of standstill and an hour of lost orders costs. “Zero, of course” is the first answer, until the price is on the table. For the internal holiday planner 24 hours are fine, for payments maybe 15 minutes. Different systems of one company get different values, and that saves the most money.'],
      c: ['key', 'RTO = time until it runs. RPO = data you may lose. Both belong to the business.'], on: ['dr'], o: { mem: { l: 'TIME', c: ['last backup', '← RPO →', 'disaster', '← RTO →', 'runs again'], hl: [1, 3] } }, note: 'backup 02:00, disaster 14:00, running 18:00 → loss 12 h, standstill 4 h', m: ['how bad?', 'RTO and RPO', '“zero, of course”'] },
    { tag: 'CONCEPT', n: 'Four plans', h: 'Four plans for the loss of a region',
      p: ['**Backup & restore**: copies in another region, infrastructure as code; if needed, everything is built up. Cheap, hours. **Pilot light**: the database is replicated constantly, the application is switched off. Tens of minutes. **Warm standby**: a small complete copy is running and is enlarged. Minutes. **Active/active**: both regions serve users. Seconds, more than double the cost, and conflicts in the data that somebody has to resolve.',
          'The second code tab chooses the cheapest plan that meets RTO and RPO. In most cases the result is one of the first two. And do not forget what usually fails first: DNS with a long TTL, quotas in the second region (“you may start 5 machines”), missing secrets there, images that lie only in the failed region.'],
      table: [['Plan', 'RTO', 'RPO', 'Extra cost'], ['backup & restore', 'hours', 'hours', '≈ 5 %'], ['pilot light', '10–60 min', 'seconds', '≈ 20 %'], ['warm standby', 'minutes', 'seconds', '≈ 50 %'], ['active/active', '≈ 0', '≈ 0', '> 100 %']],
      c: ['tip', 'First several zones, then backups in another region. That is enough for most.'], on: ['dr', 'aws'], note: 'zones protect daily, regions protect once in ten years', m: ['which plan?', 'the cheapest that fits', 'active/active for all'], hub: [['sys', 'multi-region']] },
    { tag: 'PROBLEM', n: 'Untested', h: 'A plan nobody has tried is a text file',
      p: ['In February 2017 GitLab lost its production database by a typing error. Of five backup and replication methods, none had worked properly: one was never configured, one produced empty files because of a wrong version, and error mails were rejected. The team only noticed when it needed them. In the end a copy made by chance six hours earlier saved it.',
          'So practise. Every quarter: restore the backup into an empty account, start the application, compare numbers, and stop the time. That measured time is your real RTO. A few minutes of failover in the test environment, triggered on purpose, show more than any document. And protect backups against yourself: another account, deletion protection, since ransomware attacks backups first.'],
      c: ['warn', 'You do not have a backup until you have restored it.'], bad: ['dr'], note: 'quarterly: restore → start → compare → note the time', m: ['does it work?', 'tried it', 'green tick in the console'] },
    { tag: 'CONCEPT', n: 'Cost', h: 'Where the money goes: five suspects',
      p: ['In nearly every cloud bill the same things stand at the top. (1) **Machines too large or idle**: CPU at 8 %, test systems running at night. (2) **Databases** with twice the needed size. (3) **Data transfer**: to the internet, between zones and through NAT. (4) **Logs and metrics**. (5) **Forgotten things**: volumes without a machine, old snapshots, load balancers without targets.',
          'The order of the measures counts. First **switch off** what nobody needs (test at night and on weekends: minus 65 %). Then **reduce** to the measured size. Only then **commit** for one or three years, because whoever commits first buys a discount on waste. ARM processors bring 20 % almost for free. The third code tab does this calculation in the right and in the wrong order.'],
      c: ['key', 'Switch off → reduce → commit. In this order.'], on: ['aws', 'az', 'gcp'], o: { mem: { l: 'BILL', c: ['idle machines', 'databases', 'transfer', 'logs', 'forgotten'], hl: [0, 2] } }, note: 'test systems only 8–20 h on weekdays: 60 of 168 hours', m: ['where to save?', 'switch off first', 'savings plan first'] },
    { tag: 'CONCEPT', n: 'FinOps', h: 'A bill needs an owner',
      p: ['A total of 48,000 dollars tells nobody anything. “Order service, production: 6,200, of which 4,000 for logs” does. For this you need **tags** (or resource groups and projects) from the start, and a weekly look by the team that caused it. A budget with an alarm at 80 % and an anomaly detection find the runaway job on day one.',
          'Better than the absolute sum is the **price per unit**: cents per order. If it falls while the bill grows, you are doing well. And think about working hours: two developers who save 200 dollars a month in three weeks have burnt money. Worthwhile optimisation begins where a single line amounts to more than about 10 % of the bill.'],
      c: ['tip', 'Watch cents per order, not dollars per month.'], on: ['dr'], note: '4,200 $ / 1.4 million orders = 0.3 cents per order', m: ['who feels it?', 'the team', 'the finance department'] },
    { tag: 'TRADE-OFF', n: 'Several clouds?', h: 'Several clouds: rarely a strategy, often a fact',
      p: ['“Multi-cloud, so that we are independent” means in practice: only the common minimum of features, two sets of knowledge, two networks, two security concepts, and expensive traffic between them. The failure of a whole provider is so rare that the added complexity causes more outages than it prevents.',
          'There are good reasons: a customer demands Azure, an acquired company uses Google, BigQuery is better for analysis, or a regulator wants a written **exit plan**. Then separate by **system**, not within one: shop on AWS, analysis on Google. And keep leaving affordable: containers, PostgreSQL, OpenTelemetry, OIDC, Terraform, ports and adapters. In the EU the Data Act limits what providers may charge for switching.'],
      c: ['key', 'One cloud, used well, plus a cheap exit plan.'], on: ['aws'], dim: ['az', 'gcp'], note: 'exit plan: images + PostgreSQL dump + IaC + where is data? how long?', m: ['multi-cloud?', 'per system, with reason', 'every service on two'] },
    { tag: 'CASE', n: 'Case', h: 'Case: a shop is to get “five nines”',
      p: ['The management wants 99.999 %: five minutes a year. The calculation: the payment provider promises 99.9 %. As long as an order **waits** for it, 99.9 % is the ceiling, whatever else you build. So the first measure is not a second region but a change of the process: accept the order, charge later through a queue. With that, the provider is out of the chain.',
          'Next: the largest cause of failure of the last year was not AWS but own deployments (11 of 14 incidents). Canary releases and automatic rollback cost two weeks of work. Then two zones for the database. Result: 99.95 % at 4 % more cost. The second region with active/active would have cost 110 % more, and would have prevented one of the 14 incidents.'],
      table: [['Measure', 'Prevents', 'Extra cost'], ['payment through a queue', 'waiting for others', 'little'], ['canary + rollback', '11 of 14 incidents', '2 weeks'], ['database over 2 zones', '1 of 14', '4 %'], ['second region active', '1 of 14', '110 %']],
      c: ['key', 'Look at your own incidents before you buy a second region.'], on: ['dr', 'aws'], bad: ['gcp'], note: 'most failures are deployed by ourselves', m: ['five nines?', 'causes first', 'second region first'] },
    { tag: 'RECAP', n: 'For the interview', h: 'What you should be able to say about each cloud',
      p: ['You need not know all three. It is enough to master one and to be able to translate. Say it openly: “I have used SQS; on Azure I would use Service Bus and check lock duration, message size and sessions”. That is better than half knowledge of a product.',
          'Recurring questions: “How would you design for failure?” (zones, then region by RTO and RPO, then test it). “What is the availability of this chain?” (multiply). “Your bill doubled, what do you do?” (by service and tag, find the change, switch off, reduce, commit). “Would you go multi-cloud?” (per system and with a reason, otherwise an exit plan). For each one, a number from your own project beats any theory.'],
      table: [['Topic', 'Sentence to remember'], ['translate', 'concept once, names three times'], ['identity', 'role, managed identity, service account'], ['subnet', 'AWS per zone, others per region'], ['chain', 'multiply availabilities'], ['recovery', 'RTO and RPO from the business'], ['backup', 'only counts when restored'], ['cost', 'switch off, reduce, commit']],
      c: ['key', 'Concept, guarantee, number: then the logo does not matter.'], on: ['aws', 'az', 'gcp', 'dr'], note: 'one cloud in depth, two in translation', m: ['do I know Azure?', 'I can translate', 'learning all three'] },
  ],
  code: { title: 'JAVA', name: 'Availability.java', src: `import java.util.*;

public class Availability {
    static double series(double... parts) { double a = 1; for (double p : parts) a *= p; return a; }           // all are needed
    static double parallel(double one, int copies) { return 1 - Math.pow(1 - one, copies); }                    // one is enough
    // c = share of failures that hit all copies together (deployment, certificate, region)
    static double parallelReal(double one, int copies, double common) {
        double down = 1 - one;
        return 1 - (common * down + (1 - common) * Math.pow(down, copies));
    }
    static String perYear(double a) {
        double min = (1 - a) * 365 * 24 * 60;
        return min >= 1440 ? "%.1f days".formatted(min / 1440) : min >= 120 ? "%.1f h".formatted(min / 60) : "%.1f min".formatted(min);
    }
    static void show(String what, double a) { System.out.printf("%-34s %8.4f %%  %s%n", what, a * 100, perYear(a)); }

    public static void main(String[] args) {
        Locale.setDefault(Locale.ROOT);
        for (double a : new double[] {0.99, 0.999, 0.9999}) show("one part", a);
        System.out.println();
        double lb = 0.9999, app = 0.99, db = 0.9995, pay = 0.999;
        show("balancer, 1 app, db, payment", series(lb, app, db, pay));
        show("  with 2 independent apps", series(lb, parallel(app, 2), db, pay));
        show("  payment through a queue", series(lb, parallel(app, 2), db));
        System.out.println();
        show("2 copies, independent", parallel(app, 2));
        show("2 copies, 10 % common causes", parallelReal(app, 2, 0.10));
        show("5 copies, 10 % common causes", parallelReal(app, 5, 0.10));
    }
}`, out: `one part                            99.0000 %  3.7 days
one part                            99.9000 %  8.8 h
one part                            99.9900 %  52.6 min

balancer, 1 app, db, payment        98.8417 %  4.2 days
  with 2 independent apps           99.8301 %  14.9 h
  payment through a queue           99.9300 %  6.1 h

2 copies, independent               99.9900 %  52.6 min
2 copies, 10 % common causes        99.8910 %  9.5 h
5 copies, 10 % common causes        99.9000 %  8.8 h`, note: 'Look at the last three lines: common causes set the limit, not the number of copies.' },
  codes: [
    { title: 'JAVA', name: 'RecoveryPlan.java', src: `import java.time.Duration;
import java.util.*;

public class RecoveryPlan {
    record Plan(String name, Duration rto, Duration rpo, int extraPercent) { }
    static final List<Plan> PLANS = List.of(
        new Plan("backup & restore", Duration.ofHours(8), Duration.ofHours(24), 5),
        new Plan("pilot light", Duration.ofMinutes(45), Duration.ofSeconds(10), 20),
        new Plan("warm standby", Duration.ofMinutes(5), Duration.ofSeconds(10), 50),
        new Plan("active/active", Duration.ofSeconds(30), Duration.ZERO, 110));

    static Optional<Plan> cheapest(Duration rto, Duration rpo) {
        return PLANS.stream().filter(p -> p.rto().compareTo(rto) <= 0 && p.rpo().compareTo(rpo) <= 0)
            .min(Comparator.comparingInt(Plan::extraPercent));
    }

    public static void main(String[] args) {
        record Need(String system, String rto, String rpo, int monthly) { }
        int total = 0, all = 0;
        for (Need n : List.of(new Need("holiday planner", "PT24H", "PT24H", 300), new Need("shop", "PT1H", "PT1M", 9000),
                new Need("payment", "PT10M", "PT1M", 3000), new Need("reports", "PT72H", "PT48H", 5000))) {
            Plan p = cheapest(Duration.parse(n.rto()), Duration.parse(n.rpo())).orElseThrow();
            int extra = n.monthly() * p.extraPercent() / 100;
            total += extra; all += n.monthly() * 110 / 100;
            System.out.printf("%-16s RTO %-5s RPO %-5s → %-17s + %5d $%n", n.system(), n.rto().substring(2), n.rpo().substring(2), p.name(), extra);
        }
        System.out.println("together " + total + " $ instead of " + all + " $ with active/active for everything");
        System.out.println("RTO 1 s: " + cheapest(Duration.ofSeconds(1), Duration.ZERO).map(Plan::name).orElse("no plan offers that"));
    }
}`, out: `holiday planner  RTO 24H   RPO 24H   → backup & restore  +    15 $
shop             RTO 1H    RPO 1M    → pilot light       +  1800 $
payment          RTO 10M   RPO 1M    → warm standby      +  1500 $
reports          RTO 72H   RPO 48H   → backup & restore  +   250 $
together 3565 $ instead of 19030 $ with active/active for everything
RTO 1 s: no plan offers that` },
    { title: 'JAVA', name: 'SavingOrder.java', src: `import java.util.*;

public class SavingOrder {
    static final double HOUR = 0.40, WEEK = 168;           // price per machine and hour

    public static void main(String[] args) {
        Locale.setDefault(Locale.ROOT);
        int prod = 10, test = 10;
        double before = (prod + test) * WEEK * HOUR;
        System.out.printf("before:                          %6.0f $ per week%n", before);

        // Wrong: commit first. 20 machines are paid for, whatever is done afterwards.
        double committed = before * 0.60;
        System.out.printf("40 %% discount on everything:     %6.0f $%n", committed);

        // Right: switch off, reduce, then commit to what is left all the time.
        double testOff = prod * WEEK * HOUR + test * 60 * HOUR;
        System.out.printf("1 test only 60 h a week:         %6.0f $%n", testOff);
        double half = testOff / 2;
        System.out.printf("2 half the size (CPU was 15 %%):  %6.0f $%n", half);
        double base = prod * WEEK * HOUR / 2, rest = half - base;
        System.out.printf("3 commit to the base load only:  %6.0f $%n", base * 0.60 + rest);
    }
}`, out: `before:                            1344 $ per week
40 % discount on everything:        806 $
1 test only 60 h a week:            912 $
2 half the size (CPU was 15 %):     456 $
3 commit to the base load only:     322 $` },
  ],
  quiz: [
    ['Four parts with 99.9 % each are all needed. About how available is the whole?', ['99.9 %', '99.6 %', '99.99 %', '96 %'], 1, 'Multiply: 0.999⁴ ≈ 0.996.'],
    ['What does an RPO of 5 minutes mean?', ['Running again after 5 minutes', 'Backup takes 5 minutes', 'At most the data of the last 5 minutes may be lost', 'An alarm after 5 minutes'], 2, 'The time until it runs again is the RTO.'],
    ['What is the right order for lowering costs?', ['Switch off, reduce, commit', 'Commit, reduce, switch off', 'Commit only', 'Change the provider'], 0, 'Otherwise you commit to waste.'],
  ],
  cheat: ['ECS = Container Apps = Cloud Run; S3 = Blob = Cloud Storage; SQS ≈ Service Bus ≈ Pub/Sub.', 'Program identity: role / managed identity / service account.', 'Subnet: AWS per zone; Azure and Google per region; Google VPC is global.', 'In series multiply availabilities; in parallel multiply failures.', '99.9 % = 8.8 h a year; 99.99 % = 53 min.', 'RTO = until it runs; RPO = data lost. Backup, pilot light, warm standby, active/active.', 'A backup counts only once it has been restored.', 'Cost: switch off → reduce → commit; tags; cents per order.'],
}),
};
