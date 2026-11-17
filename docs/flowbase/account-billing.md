# Flowbase account and billing

This document covers personal account settings, workspace administration,
billing, cancellation, refunds, and data retention.

## Account versus workspace

A **personal account** is the sign-in identity: name, email, password, and
two-factor settings. A **workspace** is the team container: members, projects,
tasks, plan, and billing.

One person can belong to several workspaces with the same account. Roles,
billing, and settings are separate per workspace.

Deleting a personal account does not delete a workspace if other Admins remain.
Deleting a workspace does not delete the personal accounts of its members.

## Personal account settings

Open **Settings → Account** to manage:

### Name

Displayed on tasks, comments, and activity. Changing it updates historical
activity to show the new name; it does not rewrite the record of who performed
the action.

### Email address

Changing the sign-in email requires:

1. The current password.
2. A verification link sent to the new address.
3. A security notice sent to the old address.

The change takes effect only after the new address is verified. The old address
continues to work until then. If the old address is inaccessible, contact
support; additional verification may be required.

### Password

Passwords must be at least 8 characters. Changing a password signs out all other
sessions. Password reset links are valid for 1 hour, single-use, and sent only to
the verified account email.

### Two-factor authentication

Authenticator-app two-factor authentication is available on every plan. Flowbase
provides recovery codes when two-factor authentication is enabled. Store them
securely. An Admin can reset two-factor authentication for a Member, but not for
themselves. A user who loses both the authenticator and recovery codes must
contact support.

### Sessions

Sessions last 12 hours by default. **Keep me signed in** extends the session to
30 days on that device. Changing a password, deactivation, or SSO session expiry
ends sessions immediately.

### Display preferences

Individual members can override their display time zone and week-start
preference. These preferences affect only their own view. Due dates and Friday
summaries use the workspace time zone.

## Workspace settings

Admins can manage workspace details under **Settings → Workspace**:

- Workspace name (up to 60 characters).
- Workspace URL slug.
- Default time zone.
- Week start: Monday or Sunday.
- Notification defaults for new members.

### Changing the workspace URL

The slug must be 3–40 characters, use lowercase letters, numbers, and hyphens,
and be unique. Reserved slugs are not available. After a change:

- New links use the new URL.
- Old links redirect for 30 days.
- Bookmarks and integrations that use the old URL should be updated within that
  window.
- The workspace name and slug are separate; changing the name does not change
  the URL.

## Roles and permissions

### Admin

Admins can:

- View and change billing, plan, and payment method.
- Invite, remove, deactivate, and change the role of members.
- Edit workspace settings.
- Create and delete projects.
- See all projects and tasks.
- Access the audit log on Scale.
- Delete the workspace.

### Member

Members can:

- Create projects.
- Create, edit, and delete tasks.
- Invite Members and Guests.
- View all projects in the workspace.
- Edit their own notification and account settings.

Members cannot view billing, change the plan, change workspace settings, delete
projects, or remove members.

### Guest

Guests can:

- View only invited projects.
- Update the status of tasks assigned to them.
- Comment on tasks in invited projects.
- Edit their own account settings.

Guests cannot create projects or tasks, invite anyone, view the member directory,
or access billing or workspace settings.

### Last Admin

Every workspace must have at least one Admin. The last Admin cannot leave or be
removed. Promote another member to Admin first.

### Transferring Admin

Any Admin can promote another member to Admin from **Team → Member → Role**.
There is no separate ownership transfer and no single "owner" account. All Admins
have equal billing and workspace authority.

### Leaving a workspace

A Member or Guest can leave from **Settings → Account → Leave workspace**. An
Admin must promote another Admin before leaving if they are the last one.

Leaving removes access immediately. Tasks assigned to the person remain in the
workspace and show as assigned to a deactivated member until reassigned.

## Members, seats, and guests

### Inviting

Admins can invite Admins, Members, and Guests. Members can invite Members and
Guests. Invites are valid for 7 days and can be resent.

### Deactivating versus removing

- **Deactivate** immediately removes access but keeps the person in the member
  list and preserves their task history. The seat is freed.
- **Remove** removes access and the member record from the active team list. The
  seat is freed. Historical activity still shows the person's name.

Reassign open tasks before deactivating or removing a member. Flowbase does not
reassign tasks automatically.

### Changing a member to a guest

Converting a Member to Guest frees the paid seat and limits their access to
invited projects. Their existing tasks remain assigned to them, but they can
only update tasks in projects they can still access. Reassign any tasks in other
projects first.

### Seat billing

- Seats are billed per Admin and Member.
- Guests are free.
- Invited members do not consume a seat until they accept.
- Adding a member mid-cycle creates a prorated charge.
- Removing or deactivating a member frees the seat immediately.
- Monthly plans receive a credit on the next invoice for unused time.
- Annual plans receive the credit at renewal, not as a mid-term refund.

## Billing ownership

Every Admin can view and manage billing. Flowbase recommends at least two Admins
so billing access is not lost when one person leaves.

The **billing contact** receives receipts, invoices, renewal reminders, and
failed-payment notices. The billing contact can be different from the person who
manages the card. Admins can change it under billing settings.

## Payment methods

Team and Scale accept:

- Visa
- Mastercard
- American Express
- Discover

The card is charged one day before each renewal. Flowbase does not accept PayPal,
cryptocurrency, or cash.

Enterprise supports annual invoicing, ACH, and wire transfer under the
agreement.

### Updating a card

Open **Settings → Billing → Payment method**, enter the new card, and save. The
new card is used for the next charge. Updating a card does not retry a failed
charge automatically; use the retry action or wait for the next scheduled retry.

### Card security

Flowbase does not store full card numbers. Card data is handled by a PCI
DSS-compliant payment processor. Flowbase stores only the card brand, last four
digits, and expiry.

## Plans, trials, and changes

### Starting a paid plan

An Admin chooses the plan and billing cycle under billing settings. The first
charge occurs immediately. A 14-day Team trial converts only when an Admin
selects a paid plan; Flowbase does not charge automatically at trial end because
no card is required to start.

### Upgrades

Upgrades take effect immediately. Flowbase charges the prorated difference for
the rest of the current period. New features are available as soon as payment
succeeds.

### Downgrades

Downgrades take effect at the end of the current billing period. The workspace
keeps the higher plan until then.

Before the downgrade, Flowbase shows projects and members that exceed the lower
plan's limits. Nothing is deleted:

- The first three non-Completed projects remain editable on Free.
- Additional projects become read-only.
- Existing members keep access, but no new members can be added until the
  workspace is at or below 5.
- Guests lose access on Free because guest access is not included.

Flowbase recommends removing guest access and completing or archiving projects
before the downgrade date.

### Trial expiry

When a Team trial ends without a paid plan, the same downgrade rules apply. The
workspace moves to Free at the start of the next day in the workspace time zone.

### Price changes

Flowbase may change prices with at least 30 days' notice before renewal. Annual
contracts keep their price until the paid term ends. Price changes are never
retroactive.

## Invoices, receipts, and taxes

- A receipt is emailed after every successful charge.
- Invoices are available under billing settings and by email to the billing
  contact.
- Invoices show the workspace name, billing address, plan, seat count, period,
  tax, and total.
- Prices are in USD and exclude taxes. Flowbase adds applicable sales tax, VAT,
  or GST based on the billing country and tax ID.
- Business customers can add a VAT or GST ID under billing settings. Where local
  rules allow, the tax is reversed.
- To correct a billing address or tax ID, update billing settings before the next
  renewal. Contact support within 30 days to request a corrected invoice for a
  past charge.
- Currency conversion fees charged by the card issuer are not controlled by
  Flowbase.

## Cancellation

Admins can cancel from billing settings at any time.

### What happens when you cancel

- The subscription stops renewing.
- Access continues until the end of the paid period.
- The workspace then moves to Free.
- Data is retained. Projects and members over the Free limits become read-only as
  described above.
- Guests lose access when the workspace moves to Free.

### Cancellation timing

Cancel before the renewal date to avoid the next charge. Cancelling on the
renewal date may be too late if the charge has already been submitted. Contact
support if a cancellation and a charge occur on the same day.

## Refunds

### First paid subscription

A full refund is available within 30 days of the first paid charge, whether
monthly or annual. The 14-day Team trial is separate and free.

### Renewals

Renewal charges are non-refundable. Cancel before the renewal date to avoid the
next charge.

### Exceptions

Flowbase refunds in full when:

- A duplicate charge occurs.
- The seat count on an invoice is incorrect and was not caused by delayed member
  removal.
- A charge occurs after a confirmed cancellation.
- A technical fault prevents access for a sustained period and support cannot
  resolve it.

### Refund timing

Refunds return to the original payment method within 5–10 business days,
depending on the card issuer. Flowbase cannot refund to a different card or
account.

### Chargebacks

Contact support before opening a chargeback. Most billing issues can be resolved
faster directly. A chargeback may suspend the workspace while the dispute is
investigated.

## Failed payments

1. Flowbase retries the card on days 1, 3, and 7 and emails the billing contact.
2. The workspace remains fully usable during the 7-day grace period.
3. If payment still fails, the workspace becomes read-only. Members can view data
   but cannot create or edit.
4. If payment remains unresolved, the workspace moves to Free.
5. Data is retained. Updating the payment method and paying the outstanding
   balance restores the paid plan.

Flowbase does not delete a workspace because of a failed payment.

## Workspace deletion and recovery

Only an Admin can delete a workspace. Deletion requires typing the workspace name
to confirm.

### What happens

- All members lose access immediately.
- The subscription is cancelled. The current paid period is not refunded except
  under the refund policy above.
- The workspace enters a 30-day recovery window.
- An Admin can request restoration by contacting support@flowbase.app from the
  workspace's verified domain.
- After 30 days, the workspace, projects, tasks, activity, and settings are
  permanently deleted. Backups containing the workspace expire within 30 days
  after that.

Deleting a workspace cannot be undone after the recovery window. Export any data
you need before deleting.

### Data export before deletion

- Every plan can export a project as CSV.
- Scale and Enterprise can request a full workspace export; it is delivered
  within five business days.
- Request the export before starting deletion. A deleted workspace cannot be
  exported during the recovery window.

## Data retention

- Active workspaces retain data for as long as the workspace exists.
- Free workspaces are not deleted automatically for inactivity.
- Activity history visibility follows the plan: 7 days on Free, 1 year on Team,
  3 years on Scale. Older activity is hidden, not immediately deleted.
- Deleted tasks are removed immediately and are not recoverable.
- Deleted projects are recoverable for 30 days, then permanently removed.
- Deleted workspaces are recoverable for 30 days, then permanently removed.
- Backups are retained for 30 days and are used for disaster recovery, not
  self-serve restore.

## Security and compliance

- TLS 1.2 or later in transit.
- AES-256 encryption at rest.
- Hashed passwords; full card numbers are never stored by Flowbase.
- Two-factor authentication on all plans.
- SSO (SAML 2.0) and SCIM on Scale and Enterprise.
- Audit log on Scale.
- SOC 2 Type II report available under NDA for Scale and Enterprise.
- Data processing addendum available for Scale and Enterprise.
- US data region by default; EU region available on Enterprise.

Report a security issue to security@flowbase.app. Do not include sensitive data
in the first message.

## Contact

- Billing and account support: support@flowbase.app
- Sales and Enterprise contracts: sales@flowbase.app
- Security reports: security@flowbase.app
- System status: status.flowbase.app

## Related documentation

- [Product overview](product-overview.md)
- [Features](features.md)
- [Pricing and plans](pricing.md)
- [Signup and onboarding](signup-onboarding.md)
- [Common questions](faq.md)
- [Troubleshooting](troubleshooting.md)
