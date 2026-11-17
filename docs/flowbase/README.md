# Flowbase documentation index

Flowbase is the fictional workflow-management product used as the demo
environment for Careloop. This folder is the product knowledge base: product
behavior, plans, onboarding, support answers, and billing policy.

## Documents

| Document | Covers |
| --- | --- |
| [Product overview](product-overview.md) | What Flowbase is, who it is for, core concepts, demo workspace, support channels |
| [Features](features.md) | Projects, tasks, statuses, search, views, team roles, summaries, CSV, security |
| [Pricing and plans](pricing.md) | Free, Team, Scale, Enterprise; trials; seats; billing cycles; refunds |
| [Signup and onboarding](signup-onboarding.md) | Account creation, verification, workspace setup, invites, templates, first week, SSO |
| [Common questions](faq.md) | Short answers to the questions support receives most often |
| [Troubleshooting](troubleshooting.md) | Symptom-based fixes for sign-in, access, tasks, email, billing, and browsers |
| [Account and billing](account-billing.md) | Account settings, roles, seat changes, invoices, cancellation, refunds, deletion |

## Canonical facts

Use these values when answering questions. They are repeated consistently across
the documents above.

### Product

- Product name: **Flowbase**.
- Category: workflow and project management for product teams.
- Demo workspace: **Northwind Studio**, 6 members, 5 projects, 24 sample tasks.
- Demo behavior: frontend-only; changes reset on refresh or **Reset demo data**.
- Project statuses: Active, Planning, Paused, Completed.
- Task statuses: To do, In progress, In review, Done; up to 6 per project.
- Task priorities: Low, Medium, High.
- Roles: Admin, Member, Guest.
- Views: Board and list on all plans; timeline on Team and above.

### Plans

| Plan | Price | Members | Active projects | History | Support |
| --- | --- | --- | --- | --- | --- |
| Free | $0 | 5 | 3 | 7 days | Best effort |
| Team | $14/user/mo annual; $17 monthly | Unlimited, paid per member | Unlimited | 1 year | 24 business hours |
| Scale | $32/user/mo annual; $39 monthly | Unlimited, paid per member | Unlimited | 3 years | 4 business hours |
| Enterprise | Custom | Custom | Unlimited | Contracted | Contracted |

- Guests are free on Team and above.
- Trial: 14 days on Team, no card required, no auto-charge.
- Annual billing saves about 18% versus monthly.
- First paid subscription refundable within 30 days; renewals non-refundable.
- Prices in USD, excluding taxes.

### Support

- Support: support@flowbase.app
- Sales: sales@flowbase.app
- Security: security@flowbase.app
- Help center: help.flowbase.app
- Status: status.flowbase.app
- Hours: Monday–Friday, 9:00am–6:00pm US Eastern, excluding US holidays.

### Retention and deletion

- Free activity history: 7 days; Team: 1 year; Scale: 3 years.
- Older activity is hidden, not immediately deleted.
- Deleted tasks: permanent.
- Deleted projects: recoverable for 30 days.
- Deleted workspaces: recoverable for 30 days, then permanently deleted.
- Failed payment: retries on days 1, 3, and 7; 7-day grace; then read-only; then
  Free. Data is retained.

## Documentation scope

These documents describe the product as a customer would experience it. The
repository's demo implementation is intentionally smaller: it has no accounts,
database writes, email delivery, payments, or AI support. See the root
[README](../../README.md) for the demo routes and run instructions.
