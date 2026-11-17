# Flowbase troubleshooting

Use this guide to diagnose common issues before contacting support. Each section
lists the likely causes and the steps that resolve most cases.

## Sign-in and account access

### "Email or password is incorrect"

1. Confirm you are using the email address that accepted the workspace invite,
   not a personal address or an alias.
2. Check that Caps Lock is off. Passwords are case-sensitive.
3. Try the password reset flow from the sign-in page.
4. If the workspace enforces SSO, password sign-in will not work. Choose
   **Continue with SSO** and use your company identity provider.

Flowbase does not confirm whether a specific email exists. This is intentional
and is not an error.

### Password reset email does not arrive

- Reset emails come from `no-reply@flowbase.app`. Check spam, promotions, and
  quarantine.
- The link is valid for 1 hour and can be used once. Request a new link if it has
  expired.
- If your organization blocks external links, ask IT to allow `flowbase.app`.
- If the address is managed by SSO, reset the password with your identity
  provider instead.
- After five requests in an hour, Flowbase rate-limits reset emails. Wait 60
  minutes before trying again.

### Verification email does not arrive

- You can resend it from the sign-in screen.
- Verification links are valid for 24 hours.
- Check that the address was typed correctly. Flowbase cannot resend to a
  different address without changing the account email first.
- If the account was created with a typo, contact support@flowbase.app from the
  same domain and include the workspace URL.

### "Your session has expired"

Sessions last 12 hours by default. Selecting **Keep me signed in** extends the
session to 30 days on a trusted device.

Sessions also end when:

- An Admin deactivates the member.
- The member changes their password.
- The workspace enforces SSO and the identity provider session ends.
- A browser clears cookies or blocks third-party storage.

Sign in again. If the problem repeats every few minutes, confirm the browser's
clock is correct and allow cookies for `flowbase.app`.

### Lost access to the two-factor authenticator

Use a saved recovery code if one was generated. If no recovery code is
available, an Admin can reset two-factor authentication for a Member from
**Team → Member → Security**. Admins cannot reset their own two-factor
authentication; contact support with workspace verification.

### SSO redirect loop

1. Confirm the identity provider is sending the email address in the expected
   attribute.
2. Confirm the ACS URL and entity ID in the identity provider match the values in
   Flowbase workspace settings.
3. Check that the user's email domain matches the verified domain.
4. Ask the identity provider administrator to review the SAML assertion for a
   `NameID` or email attribute mismatch.

Do not enforce SSO until a test account has signed in successfully.

## Invites and access

### Invitation email did not arrive

- Invites come from `no-reply@flowbase.app` and are valid for 7 days.
- Check spam and quarantine.
- Confirm the invite was sent to the exact address the person can access.
- An Admin or Member can resend the invite from **Team**.
- If the workspace requires SSO, the invitee must sign in through the identity
  provider, not with a new password.

### "This invitation has expired"

Ask an Admin or Member to resend the invite. Expired invitations cannot be
reactivated. The new invite is valid for another 7 days.

### Invite opens the wrong workspace

The invite link contains the workspace it belongs to. If the person is already
signed in to a different workspace, Flowbase asks them to switch. Use the
workspace menu in the sidebar, or sign out and open the invite link again.

### Guest cannot see a project

Guests see only projects they are invited to. Check:

1. The guest was invited to the specific project, not just the workspace.
2. The invite was accepted.
3. The guest was not removed from the project.
4. The guest is not trying to open a different project from a shared link. A
   guest who opens a link to a project they cannot access sees a permission
   message, not the project.

### Member cannot edit a project

Possible causes:

- The member is a Guest and the project is not shared with them.
- The workspace downgraded or the trial ended while over the Free project limit.
  Additional projects become read-only.
- The project is marked Completed. Reopen it to edit tasks.
- The member was deactivated or removed.

Admins can review role and plan status under **Settings → Members** and
**Settings → Plan**.

### Cannot invite a new member

- The workspace may have reached the Free limit of 5 members.
- The workspace may be in a read-only state after a failed payment.
- The invitee may already belong to the workspace.
- An email domain may be blocked by the workspace's SSO policy.

Guests are free and can be invited to individual projects on Team and above.

## Projects, tasks, and statuses

### A status change does not save

1. Confirm you have permission. Guests can change only tasks assigned to them.
2. Confirm the project is not read-only because of a plan limit or a completed
   project.
3. Check the connection. Status changes save immediately and show a small
   confirmation. If the browser is offline, the change is not queued.
4. Refresh the page. If the old status returns, the change did not reach the
   server; try again.

### A status cannot be deleted

A status cannot be deleted while it contains tasks. Move those tasks to another
status first. Deleting a status never deletes its tasks.

### Filters return no results

Filters combine with AND logic. A task must match every active filter.

- Clear the search field.
- Set project, assignee, status, and priority back to **All**.
- Check whether the due-date range excludes the task.
- Confirm the task was not moved to another project.

Filters never delete tasks, and clearing them restores the full list.

### Project progress looks wrong

Progress is completed tasks divided by all tasks in the project. Check:

- Whether recent tasks were added, which lowers the percentage.
- Whether a status other than the complete status is being used for finished
  work.
- Whether deleted tasks were removed.
- Whether the project has zero tasks. A project with no tasks shows 0%.

Project status (Active, Paused, Completed) is separate from progress and does not
change automatically.

### Cannot create a project

On Free, only 3 projects that are not Completed can exist. Mark a finished
project Completed or upgrade to Team. On a read-only workspace, resolve the
billing issue or plan limit first.

### Cannot add tasks to a project

- The project may be marked Completed.
- The workspace may be read-only because of a failed payment or because it is
  over a plan limit after a downgrade.
- A Guest cannot create tasks at all.

### CSV import skips rows

Check the import summary for the exact reason. Common causes:

| Message | Fix |
| --- | --- |
| Unknown project | Create the project first, or correct the project name |
| Unknown assignee | Invite the person first, or use a member's workspace email |
| Invalid date | Use `YYYY-MM-DD`, for example `2026-11-18` |
| Unknown status | Use an existing status name from that project |
| Invalid priority | Use `Low`, `Medium`, or `High` |
| Duplicate task | A task with the same title already exists in that project |
| File too large | Split the file; maximum is 5 MB and 2,000 rows |
| Encoding error | Save the CSV as UTF-8 |

The importer does not create projects, members, or statuses.

## Notifications and summaries

### No email notifications

1. Check **Settings → Notifications** and confirm the relevant toggle is on.
2. Check spam and quarantine for `no-reply@flowbase.app`.
3. Confirm the action actually triggers email. Status changes do not send email;
   assignments, due-date changes, comments, and Friday summaries do.
4. Ask an Admin whether the workspace or email domain blocks external mail.
5. In-app notifications may still appear even when email is disabled.

### Friday summary did not arrive

- Friday summaries are available on Team, Scale, and Enterprise only.
- The summary is sent at 4:00pm in the workspace time zone, not the member's
  local time zone.
- The member must be an Admin or Member and must have the Friday summary toggle
  on. Guests never receive summaries.
- A workspace with no activity that week still receives a summary, but it may say
  that no tasks moved.
- Check spam and confirm the workspace time zone under **Settings → Workspace**.

### Too many notifications

Turn off **Task assignments**, **Guest activity**, or **Friday summary** under
**Settings → Notifications**. Each person controls their own preferences.
Workspace Admins cannot change another member's notification settings.

## Billing

### Card declined

Flowbase retries failed payments on days 1, 3, and 7. To resolve:

1. Confirm the card is not expired and has sufficient funds.
2. Check whether the card issuer blocks recurring international charges.
3. Update the card in billing settings.
4. Ask the billing contact to approve the charge if the card requires approval.

After 7 days of failed payment, the workspace becomes read-only. If payment is
still not resolved, it moves to Free. Data is retained.

### Charged after cancelling

Check the cancellation confirmation email and the billing history.

- Cancellation stops the next renewal; it does not refund the current period.
- If the charge occurred after the stated access end date, or a duplicate charge
  appears, contact support@flowbase.app with the invoice number. Confirmed
  incorrect charges are refunded in full.

### Seat count looks wrong

- Guests are free and do not count.
- Invited members do not consume a seat until they accept.
- Removed members free the seat immediately.
- Monthly plans receive a credit on the next invoice; annual plans receive the
  credit at renewal.
- Deactivated members do not count.

If the count still looks wrong, send support the workspace URL, the invoice
number, and the names of the members in question.

### Need a VAT or GST invoice

Add the tax ID and billing address under billing settings before the next
renewal. Flowbase applies the tax treatment supported by the billing country.
Existing invoices are not automatically reissued with a new tax ID; contact
support within 30 days of the invoice.

### Need a purchase order or bank transfer

Team and Scale support card payments only. Enterprise supports annual invoicing,
ACH, and wire transfer under the agreement. Contact sales@flowbase.app.

## Browser and performance

### Board or timeline is slow

- Close unused browser tabs.
- Use the current version of Chrome, Edge, Firefox, or Safari.
- Filter to one project or one assignee before opening timeline view.
- Disable browser extensions that inject scripts into every page.
- Try a private window to rule out an extension or stale cache.

Very large boards (more than 2,000 tasks in one project) are not the intended use
of a single project. Split the work into projects or use list filters.

### Mobile layout is cramped

Board and timeline views are designed for desktop. On mobile, use list view and
the task detail panel. Rotating to landscape provides more room. There is no
native mobile app.

### Changes appear on one device but not another

- Refresh the page.
- Confirm both devices are signed in to the same workspace.
- Check for an active status page incident.
- Changes save immediately, but an offline browser does not queue them.

## Data and recovery

### A task or project was deleted by mistake

- Deleted tasks cannot be restored from the interface. The task content is
  permanently removed.
- Deleted projects are soft-deleted for 30 days. Contact support@flowbase.app
  within 30 days with the project name and workspace URL to request a restore.
- After 30 days, deleted projects and their tasks are permanently removed.

### A workspace was deleted by mistake

A deleted workspace enters a 30-day recovery window. An Admin can contact
support to restore it within that window. After 30 days, the workspace and its
data are permanently deleted. See
[account-billing.md](account-billing.md).

### Activity history is missing

Free shows 7 days, Team 1 year, and Scale 3 years. Older activity is hidden, not
immediately deleted. Upgrading restores access to history within the new
retention window.

## Demo-specific behavior

The Flowbase demo in this repository is frontend-only.

- Sign-in and signup validate input but do not create accounts.
- Refreshing the dashboard restores the original sample tasks and statuses.
- **Reset demo data** in the banner or settings does the same without refreshing.
- No email is sent from invite, notification, or billing actions.
- No data is written to a database.

These behaviors are expected and are not bugs.

## Before contacting support

Include:

- Workspace URL.
- Your account email.
- The project or task name.
- What you expected to happen and what happened instead.
- The time and your time zone.
- Browser and version.
- A screenshot or screen recording, if possible.
- Any invoice number for billing issues.

Send to support@flowbase.app. Check status.flowbase.app first for active
incidents.

## Related documentation

- [Product overview](product-overview.md)
- [Features](features.md)
- [Pricing and plans](pricing.md)
- [Signup and onboarding](signup-onboarding.md)
- [Common questions](faq.md)
- [Account and billing](account-billing.md)
