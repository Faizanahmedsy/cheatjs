<callout icon="" color="blue_bg">
<b>In one line.</b> Authentication proves who you are; authorisation decides what you may do. Sessions or tokens carry your identity, OAuth lets another service vouch for you, and RBAC maps roles to permissions. Every check must happen on the server.
</callout>

## The problem

Billu Class has three kinds of people: students, teachers and admins. Teachers must edit lessons, students must see only their own progress, and admins can do everything. Last month a student changed the number in the URL, from `/api/progress/42` to `/api/progress/43`, and saw someone else's data.

Who are you, and what are you allowed to do? Two different questions, and mixing them up causes most security bugs.

## Authentication and authorisation

| | Authentication (authn) | Authorisation (authz) |
| --- | --- | --- |
| Question | Who are you? | What may you do? |
| Example | Log in with a password, or Google | May this user edit this lesson? |
| Failure code | 401 | 403 |
| Happens | Once per session | On every protected action |

At work you will hear "that's an authz bug, not an authn bug". It means login works fine, but the permission check is missing or wrong.

## Passwords, done right

- <b>Never store a password.</b> Store a <b>hash</b>: a one-way scramble. At login, hash what the user typed and compare. Even you cannot read the original.
- Use a slow, purpose-built hash such as <b>bcrypt</b> or <b>argon2</b>, with a unique random <b>salt</b> per user. The salt stops attackers from using one prepared table of hashes against everyone. You use a library for this; never write your own.
- "Forgot password" sends a one-time link, never the password itself, because you do not have it.
- Prefer letting someone else handle it: "Login with Google" or a managed service, so you never hold passwords at all.

## Sessions or tokens: how the server remembers you

After you log in, you should not send your password with every request. The server gives you a small proof, and your browser sends it each time. There are two main designs.

### Server-side session

1. You log in. The server creates a random <b>session id</b> and stores "session abc123 means user 42" in a shared store (Redis or the database).
2. It sends the id as a cookie. Your browser returns it on every request.
3. On each request, the server looks up the id.

Easy to log someone out (delete the entry). Costs one lookup per request.

### Token (JWT)

A <b>JWT</b> (JSON Web Token) is a signed note containing the facts about you, so the server does not need to look anything up. It has three parts, separated by dots:

| Part | Contains |
| --- | --- |
| Header | Which signing method was used |
| Payload | Claims: user id, role, expiry time |
| Signature | A stamp made with a secret key the server holds |

The payload is only encoded, not secret: anyone can read it. But nobody can change it without breaking the signature, which the server checks. So a JWT is <b>readable but not forgeable</b>. Never put passwords or private data in it.

<div class="billu-visual" data-name="session-vs-jwt"></div>

| | Session | JWT |
| --- | --- | --- |
| Server stores | An entry per session | Nothing |
| Each request | Looks up the session | Verifies the signature |
| Log out or revoke | Delete the entry, instant | Hard until it expires |
| Scales across servers | Needs a shared store | Naturally stateless |
| Good for | Normal web apps | APIs, service-to-service, mobile |

Because a JWT cannot be revoked easily, give it a short life (say 15 minutes) and pair it with a <b>refresh token</b>: a longer-lived credential, stored more carefully, that can be exchanged for a new short JWT and can be revoked on the server.

### Where does the frontend keep it

This is a common interview question, most of all for frontend roles.

| Place | Risk | Notes |
| --- | --- | --- |
| localStorage | Any script on the page can read it, so an XSS bug leaks the token | Easy, but exposed |
| httpOnly cookie | JavaScript cannot read it, so XSS cannot steal it | Browsers send it automatically, so you need CSRF protection (`SameSite`, CSRF tokens) |

The common recommendation is an <b>httpOnly, Secure, SameSite cookie</b>, because XSS is the more common threat and CSRF has good standard defences. Be ready to explain both risks, not just pick one.

## OAuth 2.0 and "Login with Google"

You click "Continue with Google". Billu Class never sees your Google password. How?

<b>OAuth 2.0</b> is a protocol that lets one service act or vouch for you at another, without sharing passwords. The four roles:

| Role | In our example |
| --- | --- |
| User | You |
| Client app | Billu Class |
| Authorisation server | Google's login |
| Resource server | Google's user-info API |

The flow, called the <b>authorisation code flow</b>:

1. Billu Class sends your browser to Google with: who I am (client id), what I want (scopes: email, name), and where to send you back.
2. You log in at Google and approve.
3. Google redirects you back to Billu Class with a short-lived <b>code</b>.
4. The Billu Class server swaps that code (plus its client secret) for an <b>access token</b> directly with Google.
5. It calls Google with the token to fetch your email and name, and creates its own session for you.

<div class="billu-visual" data-name="oauth-flow"></div>

For public apps and single-page apps, the code exchange also uses <b>PKCE</b> (a one-time secret created by the app, proving the same app that started the flow finishes it), because they cannot keep a client secret safe.

<b>OpenID Connect (OIDC)</b> sits on top of OAuth and adds the missing piece: an <b>ID token</b> saying who the user is. OAuth alone is about permission to access things; OIDC is about identity. "Login with Google" is OIDC.

## RBAC: roles and permissions

<b>Role-based access control</b> gives people roles, and roles carry permissions. You do not give permissions to each person, which would be unmanageable.

| Table | Example rows |
| --- | --- |
| roles | student, teacher, admin |
| permissions | lesson.read, lesson.edit, user.delete |
| role_permissions | teacher has lesson.read and lesson.edit |
| user_roles | user 42 is a teacher |

A check in middleware: load the user's roles, collect permissions, and verify `lesson.edit` is among them. If not, answer 403.

<div class="billu-visual" data-name="rbac-check"></div>

### When roles are not enough

"Teachers can edit lessons" is a role rule. "A teacher can edit only <b>their own</b> lessons" depends on the relationship between the user and the item. Options:

- <b>ABAC</b> (attribute-based): decide using attributes such as `lesson.ownerId == user.id` or department.
- <b>ReBAC</b> (relationship-based): decide from a graph of relationships ("is a member of the org that owns this").

In practice: RBAC for coarse rules, plus ownership checks in code.

### The URL bug has a name: IDOR

The student who changed `42` to `43` found an <b>Insecure Direct Object Reference</b>. The server found the data by id and returned it without asking "does this belong to you?". The fix is not hiding the id. It is checking <b>on the server, for every request</b>, that the logged-in user may access that object. The frontend hiding a button protects nothing, because anyone can call the API directly.

## Machines talking to machines

Services also need identity. Rules of thumb:

- Give each service its own credential and the minimum permissions it needs.
- Prefer short-lived credentials issued automatically (roles in AWS) to long-lived keys.
- Never put keys in code or in the frontend. Rotate them on a schedule and when someone leaves.

## SSO and MFA, briefly

- <b>SSO</b> (single sign-on): log in once with your company identity, and every app trusts that. Built on OIDC or SAML.
- <b>MFA</b> (multi-factor authentication): something you know plus something you have, such as a code from an app. It stops stolen passwords from being enough.

## The AWS names

| In plain words | AWS service | What you will hear |
| --- | --- | --- |
| User sign-up, login, tokens, Google login | Cognito | "Auth is handled by Cognito" |
| Permissions for people and machines in AWS | IAM | "Attach a role to the Lambda" (Module 11) |
| Create and guard encryption keys | KMS | "Encrypted with a KMS key" |

## What you'll hear at work

| Someone says | It means |
| --- | --- |
| "The token expired, refresh it." | Exchange the refresh token for a new short-lived access token. |
| "That's an authz bug, not authn." | The login is fine; the permission check is missing or wrong. |
| "Add a permission check." | Verify the user may perform this action, in the backend. |
| "Use the role from the JWT claims." | Read the role from the signed payload without a database call. |
| "Rotate the key." | Replace a secret and retire the old one. |
| "Is it an IDOR?" | Can I read someone else's data by changing an id? |

## The interview question

<callout icon="" color="green_bg">
<b>Model answer: "Design RBAC for a multi-tenant SaaS (companies, admins, members)."</b>

1. <b>Clarify.</b> Is a user in one company or many? Are roles fixed or created by customers? Do some resources have owners?
2. <b>Tenant isolation first.</b> Every row has a `tenant_id`, and every query filters on it, enforced in one place (a data-access layer or database row-level security). This prevents cross-company leaks.
3. <b>Tables.</b> `users`, `tenants`, `memberships(user_id, tenant_id, role_id)`, `roles`, `permissions`, `role_permissions`. A user can have a different role per tenant.
4. <b>Checks.</b> A middleware loads the user's membership for the tenant in the request, resolves permissions, and checks the needed one. Return 403 if missing.
5. <b>Speed.</b> Cache permissions per user and tenant in Redis with a short TTL, and invalidate when roles change.
6. <b>Finer rules.</b> Add ownership or attribute checks for "only your own records".
7. <b>Audit.</b> Log who changed roles and who did sensitive actions.
8. <b>Trade-offs.</b> Custom roles add flexibility and complexity; start with fixed roles and add custom ones when customers ask.
</callout>

## Explain it back

<details>
<summary>1. What is the difference between authentication and authorisation?</summary>

Authentication proves who you are. Authorisation decides what you may do. Failing them returns 401 and 403 respectively.
</details>

<details>
<summary>2. Why hash passwords with a salt?</summary>

A hash is one-way, so a leaked database does not reveal passwords. A per-user salt stops precomputed tables and makes identical passwords hash differently.
</details>

<details>
<summary>3. Session or JWT: what is the main trade-off?</summary>

A session needs a server-side lookup but is easy to revoke. A JWT needs no lookup and scales easily but is hard to revoke before it expires, so keep it short-lived.
</details>

<details>
<summary>4. Where should the frontend store a token?</summary>

Preferably in an httpOnly, Secure, SameSite cookie, which JavaScript cannot read. localStorage is exposed to XSS. Cookies need CSRF protection.
</details>

<details>
<summary>5. Explain Login with Google in four sentences.</summary>

The app redirects you to Google. You log in and approve there. Google sends you back with a short code. The app's server swaps the code for a token and fetches your profile, so it never sees your password.
</details>

<details>
<summary>6. What is an IDOR and how do you fix it?</summary>

Reading another user's object by changing an id. Fix it by checking on the server, on every request, that the user owns or may access that object.
</details>

## Cheat card

| Word | Plain meaning |
| --- | --- |
| Authn / authz | Who you are / what you may do |
| Hash, salt | One-way scramble / random extra added per user |
| Session | A server-side record found by a cookie id |
| JWT | A signed token holding claims, readable but not forgeable |
| Claim | One fact inside a token, like role or user id |
| Refresh token | A long-lived credential to get new short tokens |
| OAuth | Letting one service vouch for you at another |
| OIDC | OAuth plus identity (who the user is) |
| PKCE | A one-time secret that protects the code flow |
| RBAC | Permissions through roles |
| IDOR | Accessing others' data by changing an id |
| SSO / MFA | One login for many apps / more than one proof |

Next: <b>Module 9</b> deals with bots, slow partners and everything else that can overload your system.
