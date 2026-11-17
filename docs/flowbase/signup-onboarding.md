# Signup and onboarding

This guide covers creating a Flowbase account, setting up a workspace, inviting
the team, and running the first week. The Flowbase demo in this repository is
UI-only; the flows below describe the real product.

## Before you start

You need:

- A work email address you can access.
- A password of at least 8 characters.
- A workspace name and URL slug.
- Optional: a list of teammates' work emails.
- Optional: a CSV of existing tasks.

No credit card is required for the Free plan or the 14-day Team trial.

## Create an account

1. Go to `flowbase.app` and choose **Start free**.
2. Enter your full name, work email, company (optional), and password.
3. Confirm the password.
4. Accept the terms and privacy notice.
5. Choose **Create account**.

Validation rules:

- Full name must be at least 2 characters.
- Email must be a valid address in the form `name@company.com`.
- Password must be at least 8 characters.
- The confirmation password must match exactly.
- The terms checkbox must be selected.

Flowbase does not reveal whether an email is already registered during signup.
If the address already has an account, Flowbase sends a message to that address
with a link to log in or reset the password instead of creating a duplicate.

## Verify your email

Flowbase sends a verification email immediately after signup.

- The verification link is valid for 24 hours.
- The link can be used once.
- If it expires, choose **Resend verification email** on the sign-in screen.
- Check spam, promotions, and any quarantine folder before contacting support.
- Verification emails come from `no-reply@flowbase.app`. Add this address to the
  allowlist if your organization filters external mail.

You can start setting up the workspace before verifying, but you cannot invite
members until the account email is verified.

## Create the workspace

After verification, Flowbase asks for workspace details.

### Workspace name

This is the display name members see in the sidebar and on invites, for example
`Northwind Studio`. It can be up to 60 characters and can be changed later.

### Workspace URL

The URL slug appears in shared links:

`flowbase.app/northwind-studio`

Rules:

- 3–40 characters.
- Lowercase letters, numbers, and hyphens only.
- Must start and end with a letter or number.
- Cannot contain two hyphens in a row.
- Must be unique across Flowbase.
- Reserved slugs such as `app`, `admin`, `api`, `support`, `billing`, `help`,
  `status`, and `www` are not available.

If the slug is taken, Flowbase suggests alternatives such as
`northwind-studio-hq` or `northwindstudio`. Admins can change the slug later;
old links redirect for 30 days.

### Time zone and week start

Choose the default time zone for due dates and Friday summaries, and whether the
week starts on Monday or Sunday. The default is the time zone detected from your
browser and a Monday week start.

Individual members can override their display time zone, but due dates remain
calendar dates in the workspace time zone.

## Invite your team

After workspace creation, invite Admins and Members by email.

1. Open **Team → Invite a teammate**.
2. Enter the work email.
3. Choose **Admin** or **Member**.
4. Choose **Send invite**.

Invite rules:

- Invitations are valid for 7 days.
- The invitee must use the email address the invite was sent to.
- If the invite expires, an Admin or Member can resend it.
- Inviting an address that already belongs to the workspace has no effect and
  shows a notice.
- New members appear in the team list as **Invited** until they accept.
- Invited members do not consume a paid seat until they accept.

To add a client or contractor to a single project, use **Guest** access instead.
Guests are available on Team and above and do not consume a paid seat.

## Choose a starting point

Flowbase offers five starting points:

| Template | What it creates |
| --- | --- |
| Product launch | A launch project with design, engineering, marketing, and QA tasks |
| Client project | A client-facing project with discovery, delivery, and review stages |
| Weekly sprint | A two-week board with planning, build, review, and done columns |
| Content calendar | A publishing project organized by draft, edit, review, and published |
| Blank project | An empty board with the four default statuses |

Templates create sample tasks that can be renamed or deleted. They do not create
members or invite guests.

## Import existing work

If the team already keeps tasks in a spreadsheet, an Admin or Member can import
them with a CSV.

Required columns:

```csv
Task,Project,Assignee,Status,Priority,Due date
Finalize navigation IA,Website refresh,jonas@northwind.studio,In progress,High,2026-11-18
```

Rules:

- UTF-8 encoding, maximum 5 MB and 2,000 rows.
- Dates use `YYYY-MM-DD`.
- The project must already exist.
- The assignee must already be a workspace member.
- The status must exist in that project.
- Priority must be Low, Medium, or High.

Invalid rows are skipped and listed after the import. Importing the same file
again does not duplicate rows with the same task title in the same project.

## Start the trial

The 14-day Team trial starts when the workspace is created, not when the first
teammate accepts an invite.

During the trial:

- All Team features are available.
- No card is required.
- The sidebar shows the number of days remaining.
- Admins receive a reminder email 3 days before the trial ends.
- Choosing a paid plan at any point ends the trial and starts the paid term.

If no plan is chosen, the workspace moves to Free at the end of day 14. Nothing
is deleted. See [pricing.md](pricing.md) for how over-limit projects and members
are handled.

## Your first week

A practical setup sequence:

### Day 1

- Create the workspace and invite the core team.
- Add one real project, not a test project.
- Give every task an assignee and a due date.
- Agree on what each status means for this project.

### Day 2–3

- Move work through the board as it actually happens.
- Add a review step if work waits for feedback.
- Use filters to check each person's open tasks.

### Day 4–5

- Review the board together for 15 minutes.
- Mark completed work as Done.
- Move anything that will not happen this week back to To do or Paused.
- Check that every open task still has a realistic due date.

### Friday

- Review the Friday summary if the workspace is on Team or above.
- Edit anything that is misleading before sharing it.
- Use next week's due dates to spot overload.

## Inviting guests

Guests are available on Team and above.

1. Open the project.
2. Choose **Share** or **Guests**.
3. Enter the guest's email.
4. Choose **Invite to project**.

Guests can see only the projects they are invited to. They can update tasks
assigned to them and comment. They cannot browse the full workspace, see billing,
or invite other people.

## SSO and SCIM onboarding

SSO and SCIM are available on Scale and Enterprise.

### SSO

1. An Admin verifies the company domain with a DNS TXT record.
2. The Admin adds the identity provider metadata (SAML 2.0) in workspace
   settings.
3. Flowbase provides the ACS URL and entity ID for the identity provider.
4. Test with one account before enforcing SSO.
5. Enforce SSO for the verified domain.

Once enforced, members with that domain must sign in through the identity
provider. Guests can continue with email and password unless the workspace
requires SSO for guests as well.

### SCIM

SCIM requires SSO to be configured first. Flowbase provides a SCIM base URL and
bearer token. Use SCIM to create, update, and deactivate members automatically.
Deactivating a user through SCIM frees their paid seat.

## Multiple workspaces

A person can belong to more than one workspace with the same email address. Use
the workspace menu at the top of the sidebar to switch. Roles and billing are
separate per workspace.

## Mobile and browser support

Flowbase is a responsive web app. Signup, invites, and task updates work in
mobile browsers. Board, list, and timeline views are best on a desktop or tablet.
There are no native mobile apps in the current release.

## Related documentation

- [Product overview](product-overview.md)
- [Features](features.md)
- [Pricing and plans](pricing.md)
- [Common questions](faq.md)
- [Troubleshooting](troubleshooting.md)
