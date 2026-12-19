<callout icon="" color="blue_bg">
<b>In one line.</b> AWS is a huge set of rented building blocks. Learn how it is organised (regions and zones), how its private network works (VPC, subnets), who may do what (IAM), and the 15 services that appear in nearly every architecture.
</callout>

## The problem

In a meeting someone says: "The API is in a private subnet behind the ALB. The Lambda reads from SQS and writes to DynamoDB, and the role needs access to the bucket." Everyone nods. You understand almost every word separately, and none of the sentence.

This module is the map. Earlier modules taught the ideas; this one attaches the AWS names and shows how they fit together.

## How AWS is organised

| Level | What it is | Why it matters |
| --- | --- | --- |
| Account | Your container for resources and bills | Companies use many accounts to separate production from testing |
| Region | A geographic area, such as Mumbai (`ap-south-1`) | Choose near your users; data stays in the region unless you move it |
| Availability Zone (AZ) | One or more data centres inside a region, named like `ap-south-1a` | Spread across at least two for availability |
| Edge location | A small site used by CloudFront and Route 53 | Serves content near users |

Services are mostly <b>regional</b> (an RDS database lives in one region), while a few are <b>global</b> (IAM, Route 53, CloudFront).

## Networking without fear

A <b>VPC</b> (Virtual Private Cloud) is your own private network inside AWS, with an address range you choose. Nothing gets in or out unless you allow it. Inside it:

| Piece | In plain words |
| --- | --- |
| Subnet | A section of the network, living in one AZ |
| Public subnet | Has a route to the internet. Holds things users reach: load balancers |
| Private subnet | No direct route from the internet. Holds app servers and databases |
| Internet gateway | The door between the VPC and the internet |
| NAT gateway | A one-way door: private servers can call out (for updates, outside APIs), but nobody can call in |
| Route table | The signpost list that says where traffic for each address goes |
| Security group | A firewall around one resource: which ports and sources are allowed |
| Network ACL | A coarse firewall around a whole subnet. Rarely needed |

A standard safe layout, the <b>three-tier</b> design:

1. <b>Public subnets</b> contain the load balancer.
2. <b>Private subnets</b> contain the app servers. Only the load balancer may talk to them.
3. <b>Private (data) subnets</b> contain the database. Only the app servers may talk to it.

The database has no public address at all. An attacker cannot even try to reach it.

<div class="billu-visual" data-name="vpc-map"></div>

Security groups are the detail to remember. Rules say things like "allow port 5432 only from the app servers' security group". They are <b>stateful</b>: if a request is allowed in, its reply is allowed out automatically.

## IAM: who may do what

<b>IAM</b> (Identity and Access Management) controls access to AWS itself.

- <b>User</b>: a person (today, people usually sign in through single sign-on rather than separate users).
- <b>Role</b>: an identity that a service or a person <b>assumes</b> temporarily. A server or Lambda "wears" a role to get permissions.
- <b>Policy</b>: a JSON document listing allowed or denied actions on resources.

Two principles to say aloud in interviews: <b>least privilege</b> (give only the permissions needed), and <b>roles, not keys</b> (an EC2 instance or Lambda gets a role with short-lived credentials automatically, so no secret keys sit in code or files).

A policy, at reading level:

```json
{
  "Effect": "Allow",
  "Action": ["s3:GetObject", "s3:PutObject"],
  "Resource": "arn:aws:s3:::billu-uploads/*"
}
```

It says: allow reading and writing objects, but only inside the `billu-uploads` bucket. An <b>ARN</b> is just the full unique name of any AWS resource. The usual access-denied error means the role lacks an action like this, or a resource is named wrongly.

## The service map

Here are about 30 services by job. The ones in bold are the 15 that matter most.

| Job | Service | In plain words |
| --- | --- | --- |
| Compute | <b>EC2</b> | A rented server |
| | <b>Lambda</b> | Run a function per event, no server to manage |
| | <b>ECS and Fargate</b> | Run containers, with Fargate removing server management |
| | EKS | Managed Kubernetes |
| | Elastic Beanstalk | A wrapper for easy app hosting |
| Storage | <b>S3</b> | Object storage |
| | EBS, EFS | A disk for one server, a shared folder |
| | Glacier | Cheap archive |
| Database | <b>RDS and Aurora</b> | Managed SQL databases |
| | <b>DynamoDB</b> | Key-value database that scales on its own |
| | <b>ElastiCache</b> | Managed Redis or Memcached |
| | OpenSearch, Redshift | Search; data warehouse for analytics |
| Networking | <b>VPC</b> | Your private network |
| | <b>Route 53</b> | DNS |
| | <b>CloudFront</b> | CDN |
| | <b>ALB and NLB</b> | Load balancers |
| | API Gateway | A managed front door for APIs, with throttling |
| Messaging | <b>SQS</b> | Queue |
| | <b>SNS</b> | Topics, fan-out |
| | EventBridge, Kinesis | Event bus, streams |
| Deploy | CodePipeline, CodeBuild, CodeDeploy | The pipeline pieces (Module 10) |
| | ECR | Container image registry |
| | CloudFormation, CDK | Infrastructure as code |
| Monitoring | <b>CloudWatch</b> | Logs, metrics and alarms |
| | CloudTrail, X-Ray | Who did what; request tracing |
| Security | <b>IAM</b> | Permissions |
| | KMS, Secrets Manager | Encryption keys; stored secrets |
| | WAF, Shield | Web firewall; DDoS protection |
| | Cognito | Sign-up and login |
| AI | Bedrock | Managed access to foundation models |

You do not need to memorise this. You need to know that for each job there is one obvious default: for a queue say SQS, for a cache say ElastiCache, for DNS say Route 53.

## Three reference architectures

### A. The classic web app

Route 53 points the domain at <b>CloudFront</b>. Static files come from S3. Dynamic requests go to an <b>ALB</b> in public subnets, which spreads them across app servers (EC2 or ECS) in private subnets in two AZs, managed by an Auto Scaling group. The app uses <b>RDS Multi-AZ</b> for data and <b>ElastiCache</b> for caching. Secrets sit in Secrets Manager, logs in CloudWatch.

<div class="billu-visual" data-name="three-tier"></div>

### B. Serverless

API Gateway receives requests and calls <b>Lambda</b> functions. They read and write <b>DynamoDB</b> and store files in S3. Slow work goes onto <b>SQS</b>, and another Lambda consumes it. You manage no servers and pay per use. Trade-off: limits on run time, cold starts (the first call after idle is slower), and harder local debugging.

### C. The 200 GB upload pipeline

The browser asks an API (Lambda or ECS) for presigned multipart URLs, uploads to S3, and an S3 event goes to SQS. A worker processes the file and updates DynamoDB or RDS. CloudFront delivers the results.

## What costs money

| Cost | Detail |
| --- | --- |
| Compute | Per second or hour while servers run. Stop what you do not need |
| Storage | Per GB per month |
| Data transfer out | Per GB leaving AWS or crossing regions. Data in is free |
| Requests | Per million calls on many services |
| Managed extras | Load balancers and NAT gateways bill by the hour <b>even when idle</b> |

A well-known surprise: the <b>NAT gateway</b>. It costs per hour plus per GB processed, so a chatty private app can create a large bill. Free tier and credits exist for learning, but set a budget alarm on day one.

## Go deeper

This lesson is the map. For exam-depth coverage, use the [AWS SAA notes](/aws-saa-v2) and the hands-on [AWS Lab](/aws-lab).

## What you'll hear at work

Decode the meeting sentence from the start of the module:

> "The API is in a private subnet behind the ALB. The Lambda reads from SQS and writes to DynamoDB, and the role needs access to the bucket."

| Fragment | Meaning |
| --- | --- |
| The API is in a private subnet | The app servers have no public address. Nobody can reach them directly from the internet. |
| behind the ALB | Users reach them only through the load balancer. |
| The Lambda reads from SQS | A function runs for each queued message. |
| writes to DynamoDB | It saves results in the key-value database. |
| the role needs access to the bucket | The Lambda's IAM role lacks permission for S3. Add the right policy. |

More phrases:

| Someone says | It means |
| --- | --- |
| "Put it in a private subnet." | Remove its direct internet access. |
| "Open port 5432 to the app security group." | Let only the app servers connect to the database. |
| "It's an IAM issue." | Access is denied because the role lacks a permission. |
| "Which region?" | Which geographic location, which affects latency, law and cost. |
| "It's multi-AZ." | A standby exists in another data centre. |
| "Check the NAT." | Outbound internet from private servers goes through it. |

## The interview question

<callout icon="" color="green_bg">
<b>Model answer: "Draw the AWS architecture for a typical web application and explain each piece."</b>

1. <b>Entry.</b> Route 53 resolves the domain to CloudFront, which caches static content from S3 and forwards dynamic requests.
2. <b>Load balancing.</b> An Application Load Balancer in public subnets, across two AZs, terminates TLS using an ACM certificate and checks health.
3. <b>Compute.</b> App servers (containers on ECS Fargate or EC2 in an Auto Scaling group) in private subnets, stateless, scaling on load.
4. <b>Data.</b> RDS in Multi-AZ configuration in private data subnets, with read replicas if needed; ElastiCache for caching; S3 for files.
5. <b>Async.</b> SQS and workers for slow tasks, SNS or EventBridge for events.
6. <b>Network and security.</b> Security groups allow only the necessary flows (ALB to app, app to database). Outbound calls go via a NAT gateway. IAM roles instead of keys. WAF in front. Secrets in Secrets Manager.
7. <b>Operations.</b> CloudWatch logs, metrics and alarms, a CodePipeline deploying through staging, and infrastructure defined as code.
8. <b>Trade-offs.</b> Managed services cost more than raw servers but remove work; I would choose them first and optimise later.
</callout>

## Explain it back

<details>
<summary>1. What is the difference between a region and an Availability Zone?</summary>

A region is a geographic area; an AZ is a separate data centre (or group) inside it. Spreading across AZs protects against one building failing.
</details>

<details>
<summary>2. What makes a subnet public or private?</summary>

A public subnet has a route to the internet gateway. A private subnet does not; it can reach out only through a NAT gateway.
</details>

<details>
<summary>3. Why should the database sit in a private subnet?</summary>

It has no public address, so it cannot be attacked directly. Only the app servers, through security group rules, can connect.
</details>

<details>
<summary>4. What is an IAM role, and why use roles instead of access keys?</summary>

A role is a temporary identity a service assumes to get permissions. Credentials are short-lived and automatic, so no long-lived secret sits in code.
</details>

<details>
<summary>5. Pick the AWS service for: a queue, a CDN, DNS, a managed SQL database, object storage.</summary>

SQS, CloudFront, Route 53, RDS or Aurora, S3.
</details>

<details>
<summary>6. Name a common surprise cost on AWS.</summary>

The NAT gateway, which bills hourly plus per GB. Data transfer out and idle load balancers also add up.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Region / AZ | A geographic area / a data centre inside it |
| VPC | Your private network on AWS |
| Subnet | A section of the VPC in one AZ |
| Internet gateway | The VPC's door to the internet |
| NAT gateway | One-way door for outbound traffic |
| Security group | A firewall around one resource |
| IAM role | A temporary identity with permissions |
| Policy | A JSON list of allowed actions |
| ARN | The unique name of an AWS resource |
| Least privilege | Give only the permissions needed |
| Multi-AZ | A standby copy in another zone |
| Serverless | AWS runs the servers; you pay per use |

Next: <b>Module 12</b> is about finding out what went wrong when things break.
