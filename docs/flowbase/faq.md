# Flowbase common questions

Answers below match the plans and policies in [pricing.md](pricing.md) and
[account-billing.md](account-billing.md).

## Plans and trials

### Is there really a free plan?

Yes. Free is $0 forever and includes up to 5 members, 3 active projects,
unlimited tasks, board and list views, custom statuses, CSV import, and 7-day
activity history. No credit card is required.

### What happens when my 14-day Team trial ends?

The workspace moves to Free unless an Admin selects a paid plan. Flowbase does
not charge a card automatically because no card is required to start the trial.
Nothing is deleted. If the workspace is over the Free limits, the first three
non-Completed projects stay editable, additional projects become read-only, and
no new members can be invited until the workspace is back within limits.

### Do I need a credit card to start?

No. Neither the Free plan nor the Team trial requires a card. A card is required
only when an Admin chooses a paid plan.

### Can I extend the trial?

Trial length cannot be extended by support. If the workspace upgrades before the
first trial ends and later returns to Free, it is eligible for one additional
trial. Repeated trials for the same workspace are not granted.

### What is the difference between Team and Scale?

Team adds unlimited projects, guests, timeline view, Friday summaries, 1-year
history, and 24-hour email support. Scale adds SSO, SCIM, custom roles,
project-level permissions, an audit log, 3-year history, 4-business-hour priority
support, and a 99.9% uptime SLA.

### Do you offer nonprofit or education discounts?

Flowbase does not currently publish a nonprofit or education discount. Enterprise
and volume agreements are scoped individually by sales@flowbase.app.

## Billing

### How does per-user pricing work?

Team and Scale are billed per Admin and Member account. Guests are free and do
not consume a paid seat.

- Adding a member mid-cycle creates a prorated charge.
- Removing a member frees the seat immediately. Monthly plans receive a credit on
  the next invoice; annual plans receive the credit at renewal.
- Changing a member to Guest removes the paid seat.

### Can I switch between monthly and annual billing?

Yes.

- Monthly to annual takes effect immediately, with a prorated adjustment.
- Annual to monthly takes effect at renewal, not mid-term.

### Can I cancel at any time?

Yes. Admins can cancel from billing settings. Access continues until the end of
the paid period. Cancellation stops the next renewal. Monthly plans are not
refunded for partial months, and annual plans are not automatically refunded for
the remaining term.

### What is the refund policy?

The first paid subscription, monthly or annual, can be refunded in full within 30
days of the charge. Renewal charges are non-refundable, but you can cancel before
the renewal date. Duplicate charges, incorrect seat counts, and charges after a
confirmed cancellation are refunded in full. Refunds return to the original
payment method within 5–10 business days.

### What happens if a payment fails?

Flowbase retries on days 1, 3, and 7 and emails the billing contact. The workspace
enters a 7-day grace period. If payment still fails, the workspace becomes
read-only and then moves to Free. Data is retained.

### Are prices tax-inclusive?

No. Prices are in USD and exclude sales tax, VAT, and GST. Flowbase adds
applicable taxes at checkout based on the billing address and tax ID.

### Can I get an invoice or purchase order?

Team and Scale issue receipts and invoices by email to the billing contact.
Enterprise supports annual invoicing, ACH, and wire transfer under the agreement.
Team and Scale do not support purchase orders or invoice-based payment.

## Projects, tasks, and limits

### What counts as an active project on Free?

Any project that is not marked **Completed** counts toward the Free limit of 3.
Paused and Planning projects count. Marking a project Completed frees a slot.

### What happens if I downgrade below my current usage?

Nothing is deleted. Flowbase shows which projects and members exceed the lower
plan's limits before the change. Over-limit projects become read-only, and no new
members can be added until the workspace is within limits or upgrades again.

### Can more than one person be assigned to a task?

No. Every task has exactly one assignee. For work that needs two owners, create
two tasks or assign one owner and add the other person as a commenter.

### Does Flowbase support sub-tasks or recurring tasks?

Not in the current release. A piece of work that needs its own owner or due date
should be its own task. Recurring tasks are not supported; duplicate a task
manually or import a new CSV each cycle.

### Can I customize statuses?

Yes. Every project starts with To do, In progress, In review, and Done. Admins
and Members can rename, reorder, add, or delete statuses, up to six per project.
A status cannot be deleted while tasks are in it.

### What happens to overdue tasks?

They stay open and are labelled **Overdue by N days**. Flowbase does not change
the status automatically. Overdue tasks appear in the Friday summary and in the
overdue filter. Completed tasks are never labelled overdue.

### Can I delete a project or task?

Task deletion is permanent after confirmation; the task content is removed and
the activity log keeps a record of the deletion.

Admins can delete a project from project settings. A deleted project is
soft-deleted for 30 days and can be restored by support. After 30 days it is
permanently removed along with its tasks. Members cannot delete projects.

### Why can't I see a project?

Members can see every project in the workspace. Guests see only projects they
were invited to. If a project is missing, check whether you are signed in to the
right workspace or whether your guest access was removed.

### Can I export my data?

Yes. Every plan can export a project as a CSV. Scale and Enterprise can request a
full workspace export from support; it is delivered within five business days.
See [features.md](features.md) for CSV details.

## Team and access

### Who can invite people?

Admins can invite Admins, Members, and Guests. Members can invite Members and
Guests. Guests cannot invite anyone.

### Do guests count as paid users?

No. Guests are free on Team and above. They can see only invited projects, update
tasks assigned to them, and comment. They cannot see billing, workspace settings,
or the member directory.

### Does Flowbase support SSO and SCIM?

SSO (SAML 2.0) and SCIM are available on Scale and Enterprise. A workspace must
verify its domain before enforcing SSO. SCIM requires SSO to be configured first.
Team and Free do not include SSO or SCIM.

### Does Flowbase have two-factor authentication?

Yes. Authenticator-app two-factor authentication is available on every plan. SSO
users may rely on their identity provider's multi-factor policy instead.

### How do I change my email or password?

Open **Settings → Account**. Changing an email requires your current password and
verification of the new address. The old address receives a security notice.
Password reset links are valid for 1 hour and can be used once.

## Product behavior

### How is project progress calculated?

Progress is the percentage of tasks in the project that are in the complete
status, which is **Done** by default. Adding a task can lower progress because it
increases the total. Deleted tasks do not count.

### How do Friday summaries work?

On Team and above, Flowbase prepares a summary every Friday at 4:00pm in the
workspace time zone. It lists completed tasks, work moved into review, overdue
tasks, and work due next week. Recipients can opt out under notification settings.
Guests do not receive summaries.

### Do status changes send email notifications?

No. Status changes appear in project activity. Email is sent for assignments,
due-date changes, comments, and the Friday summary, depending on each person's
preferences.

### Does Flowbase integrate with Slack, GitHub, or Jira?

Flowbase does not offer native integrations with Slack, GitHub, or Jira in the
current release. Teams typically paste a task link into their chat tool. CSV
import is the supported way to bring in work from another tool.

### Is there a public API?

There is no public API in the current release. CSV import and export are the
supported ways to move data in and out.

### Is there a mobile app?

No native iOS or Android app is available. Flowbase is a responsive web app;
tasks and statuses can be updated from a mobile browser, but board and timeline
work is best on a larger screen.

## Security and support

### Is my data encrypted?

Yes. Traffic uses TLS 1.2 or later and workspace data is encrypted at rest with
AES-256. Passwords are hashed and never stored in plain text. Scale and Enterprise
customers can request a SOC 2 Type II report under NDA.

### Where is data hosted?

Workspaces are hosted in the US by default. An EU data region is available on
Enterprise. Data residency details are confirmed in the Enterprise agreement.

### What are support hours?

Support is available Monday–Friday, 9:00am–6:00pm US Eastern, excluding US
holidays. Response targets are best effort on Free, 24 hours on Team, and 4
business hours on Scale. Enterprise response times are contracted.

### How do I check for an outage?

Visit status.flowbase.app. If the status page shows an active incident, support
already has the report and you do not need to open a duplicate ticket.
