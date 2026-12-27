<callout icon="" color="blue_bg">
<b>In one line.</b> Shipping code safely means building it once into an artifact, testing it automatically, deploying it gradually, checking health, and being able to roll back fast. AWS CodeDeploy is one tool that does the deploy step on servers.
</callout>

## The problem

Ten developers push code every day. Someone deploys straight from their laptop on a Friday afternoon, the site breaks, and nobody knows which change caused it or how to go back. The team lead says "we need a proper pipeline".

This module explains phrases you will hear in every software team: "the pipeline is red", "the AfterInstall hook timed out", "roll back to the last green build". Each is one piece of the path from your keyboard to production.

## The path from commit to production

<div class="billu-visual" data-name="pipeline"></div>

1. <b>Commit and push</b> to git, usually into a pull request.
2. <b>CI (continuous integration)</b> starts automatically on a clean machine: install dependencies, run the linter, run the tests, build the app. If any step fails, the pipeline is <b>red</b> and the change cannot be merged.
3. <b>Artifact</b>: the build produces one package, such as a zip, a bundle or a Docker image.
4. <b>Deploy</b> that artifact to an environment, first staging, then production.
5. <b>Verify</b>: health checks and monitoring confirm the new version works.

The key rule: <b>build once, deploy the same artifact everywhere</b>. If you rebuild for production, the thing you tested is not the thing you shipped.

## Docker in plain words

"It works on my machine" happens because machines differ: Node version, system libraries, settings. <b>Docker</b> solves this by packing the app together with everything it needs.

- A <b>Dockerfile</b> is the recipe: start from a base (for example Node 22), copy the code, install dependencies, say how to start it.
- An <b>image</b> is the result of following that recipe: a packed lunchbox with the app and its environment inside. It is read-only and can be copied anywhere.
- A <b>container</b> is an image that is running: the lunchbox opened and eaten. You can start many containers from one image.
- A <b>registry</b> is where images are stored and fetched, like a warehouse. Docker Hub is public; AWS ECR is private.

| | Container | Virtual machine |
| --- | --- | --- |
| What it contains | The app and its libraries | A whole operating system plus the app |
| Size and start time | Megabytes, starts in seconds | Gigabytes, starts in minutes |
| Isolation | Shares the host's operating system kernel | Fully separate |
| Use it for | Packing and running apps | Strong isolation, running different operating systems |

Same image in staging and production means the same behaviour. That is the point.

## Environments

| Environment | Purpose | Data |
| --- | --- | --- |
| Dev | Your laptop, quick experiments | Fake |
| Staging | A copy of production for final checks | Fake or copied and cleaned |
| Production | Real users | Real |

The <b>artifact stays the same</b>; only the configuration changes (database address, keys, feature switches), supplied through environment variables (Module 2). Vercel gives a good example: it makes a <b>preview deployment</b> for every pull request, a temporary environment where you check the change before merging.

## CI/CD

Three similar terms:

| Term | Meaning |
| --- | --- |
| Continuous integration | Every change is merged often and automatically built and tested |
| Continuous delivery | Every passing change is ready to deploy; a human presses the button |
| Continuous deployment | Every passing change goes to production automatically |

A <b>pipeline</b> is the automated sequence of these stages. It is usually described in a file kept with the code. Here is a small GitHub Actions file at reading level:

```yaml
name: ci
on:
  pull_request:          # run when a pull request is opened or updated
jobs:
  test:
    runs-on: ubuntu-latest      # a clean machine
    steps:
      - uses: actions/checkout@v4     # get the code
      - uses: actions/setup-node@v4   # install Node
        with:
          node-version: 22
      - run: pnpm install --frozen-lockfile   # exact dependencies
      - run: pnpm lint
      - run: pnpm test
      - run: pnpm build
```

Read it top to bottom: when a pull request is opened, start a clean machine, fetch the code, install Node, install dependencies, then lint, test and build. If a line fails, the job stops and the pull request shows a red cross.

## Deployment strategies

How do you put a new version on running servers without users noticing?

| Strategy | How it works | Risk | Rollback |
| --- | --- | --- | --- |
| In-place (all at once) | Stop the old version, install the new one, start it | Downtime; if broken, everyone is hit | Redeploy the old version: slow |
| Rolling | Update servers one (or a few) at a time while the others serve traffic | Capacity drops briefly; mixed versions for a while | Stop, and roll the old version back |
| Blue/green | Build a full second environment (green) with the new version, then switch traffic from blue to green | Costs double capacity during the switch | Switch traffic back: instant |
| Canary | Send 5% of traffic to the new version, watch, then increase | Low: few users affected | Send the 5% back |

<div class="billu-visual" data-name="rolling-vs-bluegreen"></div>

Two practical points. First, during a rolling or canary deploy, <b>old and new versions run together</b>, so a database migration must work with both (Module 3). Second, a deploy that changes the database is the usual reason a rollback is not as simple as "put the old code back".

## How AWS CodeDeploy works

CodeDeploy copies a new version of your app onto servers and runs your commands at set moments. Here are its pieces:

- <b>Application</b>: the name of your app in CodeDeploy.
- <b>Deployment group</b>: the set of servers to deploy to (for example, an Auto Scaling group), plus the strategy (in-place or blue/green) and a link to the load balancer.
- <b>Revision</b>: the artifact, a zip with your code and a file called `appspec.yml`, stored in S3.
- <b>CodeDeploy agent</b>: a small program running on every EC2 instance. It talks to the CodeDeploy service, downloads the revision, and runs your scripts. If the agent is not running, deployments to that server fail.
- <b>appspec.yml</b>: tells the agent which files go where and which scripts run at which hook.

### Lifecycle hooks

On each instance, a deployment moves through fixed steps, called <b>lifecycle hooks</b>. You attach scripts to them.

| Hook | What it is for |
| --- | --- |
| ApplicationStop | Stop the old version of the app |
| BeforeInstall | Prepare: clean old files, back up, install a system package |
| (Install) | CodeDeploy copies the new files into place |
| AfterInstall | Configure: install dependencies, set permissions, build |
| ApplicationStart | Start the new version |
| ValidateService | Check that it really works: call the health endpoint |

```yaml
version: 0.0
os: linux
files:
  - source: /
    destination: /var/www/billu
hooks:
  ApplicationStop:
    - location: scripts/stop.sh
      timeout: 60
  AfterInstall:
    - location: scripts/install-deps.sh
      timeout: 300
  ApplicationStart:
    - location: scripts/start.sh
      timeout: 60
  ValidateService:
    - location: scripts/health-check.sh
      timeout: 120
```

<div class="billu-visual" data-name="codedeploy-hooks"></div>

### Reading a failure

The message "deployment failed on instance 2" means one hook script returned an error, or ran longer than its `timeout`, on that instance. To find out which:

1. Open the deployment in the console and see which hook failed on which instance.
2. Read the logs on that instance. The agent logs under `/var/log/aws/codedeploy-agent/`, and each script's output is in the deployment folder's log.
3. Typical causes: a script returned a non-zero exit code, a timeout that is too short, `ApplicationStop` failing because the old version never started, a missing permission, or the agent being down.
4. Remember that in a rolling deploy, a failure on one instance stops the rollout, so the remaining instances stay on the old version.

## Health checks and rollback

The last hook, ValidateService, and the load balancer's health check (Module 4) answer one question: is the new version really serving? If not, CodeDeploy can <b>roll back automatically</b>, redeploying the last good revision. You can also trigger alarms (for example error rate) to cancel a deployment.

## Feature flags

A <b>feature flag</b> is a switch in code or configuration that turns a feature on or off without deploying. The code ships "dark", turned off, and you enable it later for 1% of users, then everyone. This <b>separates deploy from release</b>: deploying is a technical act; releasing is a product decision. If the feature misbehaves, you flip the flag instead of rolling back the code.

## Who runs the containers

Once you have many containers, someone must start them, restart crashed ones, spread them over machines and scale them. That is called <b>orchestration</b>.

| Tool | In plain words |
| --- | --- |
| ECS | AWS's own container manager. Simpler |
| Fargate | Runs your containers without you managing servers |
| Kubernetes (EKS on AWS) | The most common, most flexible and most complex orchestrator |
| Lambda | Not a container you manage: upload code and AWS runs it per request |
| Vercel, Netlify | Someone else runs the servers; you push git and get a URL |

Know the picture: you describe what you want ("three copies of this image"), and the orchestrator makes it so and keeps it so.

## The AWS names

| In plain words | AWS service | What you will hear |
| --- | --- | --- |
| The pipeline that links stages | CodePipeline | "The CodePipeline is red at the build stage" |
| The build machine | CodeBuild | "CodeBuild runs the tests" |
| Deploy to servers | CodeDeploy | "A CodeDeploy hook failed" |
| Where Docker images live | ECR | "Push the image to ECR" |
| Run containers | ECS, Fargate, EKS | "It runs on Fargate" |
| Easy app hosting wrapper | Elastic Beanstalk | "It was set up on Beanstalk" |
| Describe infrastructure as code | CloudFormation, CDK | "It's defined in CDK" |

<b>Infrastructure as code</b> means servers, networks and databases are described in files kept in git, so environments are repeatable and changes are reviewed like code.

## What you'll hear at work

| Someone says | It means |
| --- | --- |
| "The pipeline is red." | A stage failed (tests, build or deploy). Fix it before merging or shipping. |
| "The AfterInstall hook timed out." | The script after copying files ran longer than its timeout, often a slow install. |
| "Roll back to the last green build." | Redeploy the most recent version that passed everything. |
| "It's in staging." | It is on the test environment, not live. |
| "Bump the image tag." | Point the deployment at the newly built image version. |
| "Canary is at 10%." | One tenth of traffic is on the new version. |
| "Ship it dark." | Deploy with the feature flag off. |
| "Is the agent running on that box?" | CodeDeploy cannot deploy to an instance whose agent is down. |

## The interview question

<callout icon="" color="green_bg">
<b>Model answer: "How would you set up deployments so a bad release cannot take down production?"</b>

1. <b>Gate the code.</b> Pull requests run CI: lint, unit tests and build. Branch rules require green checks and a review.
2. <b>Build once.</b> CI creates a versioned artifact (a Docker image tagged with the commit), stored in a registry. The same one moves through every environment.
3. <b>Deploy to staging first</b> and run smoke or end-to-end tests automatically.
4. <b>Release gradually.</b> Use rolling, blue/green or canary deployment: start with a small share of traffic, watch error rate and latency, and expand only if healthy.
5. <b>Automatic safety net.</b> Health checks and alarms trigger an automatic rollback to the previous version.
6. <b>Handle the database.</b> Migrations are backward compatible (expand, then contract) so old and new code both work and rollback is safe.
7. <b>Separate deploy from release</b> with feature flags, so risky features can be switched off instantly.
8. <b>Operate it.</b> Infrastructure as code, deploy logs, and a practised rollback procedure. Trade-off: more pipeline to maintain, in return for far fewer incidents.
</callout>

## Try it yourself

1. If you have a project on Vercel, Netlify or a similar service, open one deployment and read its build log: find install, build and the final "Ready" line. That is CI/CD in a single page.
2. Open any public GitHub repository, go to `.github/workflows`, and read one file using the example above as a guide.
3. Optional, if you have Docker installed: `docker run hello-world`. It pulls an image from a registry and runs a container.

## Explain it back

<details>
<summary>1. What is the difference between CI and CD?</summary>

CI automatically builds and tests every change. CD (delivery or deployment) automatically gets passing builds to environments, with a human button (delivery) or fully automatic (deployment).
</details>

<details>
<summary>2. Why build one artifact and deploy it everywhere?</summary>

So what you tested is exactly what runs in production. Rebuilding could produce something different.
</details>

<details>
<summary>3. Explain image, container and registry.</summary>

An image is a packed, read-only copy of the app and its environment. A container is a running image. A registry stores and serves images.
</details>

<details>
<summary>4. Compare rolling, blue/green and canary.</summary>

Rolling updates servers a few at a time. Blue/green builds a second full environment and switches traffic, with instant rollback. Canary sends a small share to the new version first.
</details>

<details>
<summary>5. A CodeDeploy deployment failed on one instance. What do you check?</summary>

Which lifecycle hook failed, the script's output and exit code, the timeout, whether the agent is running, and permissions on that instance.
</details>

<details>
<summary>6. What does a feature flag give you?</summary>

It separates deploying code from releasing a feature, so you can ship it off, turn it on gradually, and switch it off without a rollback.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| CI | Automatic build and test of every change |
| CD | Automatic delivery or deployment to environments |
| Pipeline | The automated sequence of stages |
| Artifact | The built package that gets deployed |
| Docker image | A packed, read-only app plus its environment |
| Container | A running image |
| Registry | Storage for images (ECR) |
| Staging | The test copy of production |
| Rolling | Update a few servers at a time |
| Blue/green | Two environments, switch traffic |
| Canary | A small share of traffic first |
| appspec.yml | CodeDeploy's file of copy rules and hooks |
| Hook | A scripted step in a deploy |
| Feature flag | A switch that turns a feature on or off |
| Orchestration | Software that runs and heals containers |

Next: <b>Module 11</b> puts names on the whole AWS map so meeting sentences stop sounding like a foreign language.
