# Flowbase product overview

Flowbase is a workflow management product for teams that ship together. It gives
product, design, engineering, marketing, and customer-facing teams one shared
place to plan projects, assign tasks, track status, and review the week.

Flowbase is intentionally narrower than a general work-management suite. The
product focuses on four things:

1. **Projects with a clear owner and due date.**
2. **Tasks with exactly one assignee and one due date.**
3. **Statuses that match how the team actually works.**
4. **A weekly summary that removes the need to narrate progress twice.**

## Who Flowbase is for

Flowbase is designed for teams of 3–50 people who run their work in weekly or
two-week cycles. Typical customers include:

- Product and engineering teams shipping software.
- Design studios managing client projects.
- Marketing teams coordinating campaigns and launches.
- Small agencies that need one shared view across several client accounts.

It is not a replacement for a help desk, a CRM, or a document editor. Teams that
need ticket SLAs, sales pipelines, or long-form documentation usually keep those
tools and use Flowbase for delivery work.

## Core concepts

### Workspace

A workspace is the top-level container for a team. It holds members, projects,
tasks, activity history, and billing settings. Most customers have one workspace.
A user can belong to more than one workspace and switch between them from the
workspace menu.

Each workspace has:

- A name, for example `Northwind Studio`.
- A URL slug, for example `northwind-studio`, which appears in shared links as
  `flowbase.app/northwind-studio`.
- A default time zone, used for due dates and Friday summaries.
- A setting for whether the week starts on Monday or Sunday.
- A plan (Free, Team, Scale, or Enterprise).

### Projects

A project groups related work. Every project has:

- A name and a short description.
- A status: **Active**, **Planning**, **Paused**, or **Completed**.
- A progress percentage, derived from completed tasks.
- A due date.
- A set of members.
- A board with up to six statuses.

Projects are the main unit of access control. Members can see every project in
the workspace. Guests see only the projects they have been invited to.

### Tasks

A task is a single piece of work. Every task has:

- A title.
- One project.
- One assignee.
- One status.
- A priority: **Low**, **Medium**, or **High**.
- A due date.

Flowbase does not use sub-tasks in the current release. If a piece of work needs
its own owner or date, it should be its own task.

### Statuses

New projects start with four statuses:

| Status | Meaning |
| --- | --- |
| To do | Not started |
| In progress | Actively being worked on |
| In review | Waiting for feedback or approval |
| Done | Complete |

Teams can rename these statuses, reorder them, or add up to two more for a total
of six. A common fifth status is **Blocked**; a common sixth is **Next week**.
Changing a task's status is saved immediately and recorded in project activity.

### People and roles

Flowbase has three roles:

- **Admin** — manages billing, workspace settings, members, and all projects.
- **Member** — creates projects and tasks, edits work, and invites guests.
- **Guest** — sees only invited projects and can update tasks assigned to them.

Every workspace must have at least one Admin. Guest access is available on Team,
Scale, and Enterprise plans, but not on Free.

## What Flowbase includes

- Board and list views for every project.
- Timeline view on Team and above.
- Task search and filters by project, assignee, status, and priority.
- Inline status changes from the task list and project board.
- Custom project statuses (up to six).
- Guest access to individual projects on Team and above.
- Friday weekly summaries on Team and above.
- Email and in-app notifications.
- CSV import and export.
- Activity history: 7 days on Free, 1 year on Team, 3 years on Scale.

The full feature list and plan differences are documented in
[features.md](features.md) and [pricing.md](pricing.md).

## The Flowbase demo

Flowbase is a fictional product built as the demo environment for Careloop. The
public demo workspace is **Northwind Studio**, a six-person studio on a Team
trial. It contains five projects and twenty-four sample tasks.

The demo is frontend-only. It does not create accounts, send email, charge
cards, or store data on a server. Changes to task statuses, new tasks, filters,
and settings live in local browser state and reset when the page is refreshed or
when **Reset demo data** is used.

Demo data is always labelled inside the product. Nothing in the demo should be
treated as a real customer record.

## Support

| Channel | Details |
| --- | --- |
| Help center | help.flowbase.app — setup guides, billing articles, and troubleshooting |
| Support email | support@flowbase.app |
| Sales | sales@flowbase.app |
| System status | status.flowbase.app |

Support hours are Monday–Friday, 9:00am–6:00pm US Eastern, excluding US
holidays. Response targets depend on the plan:

- **Free** — best effort, usually within two business days.
- **Team** — within 24 hours on business days.
- **Scale** — within 4 business hours.
- **Enterprise** — per the contracted support terms.

## Related documentation

- [Features](features.md)
- [Pricing and plans](pricing.md)
- [Signup and onboarding](signup-onboarding.md)
- [Common questions](faq.md)
- [Troubleshooting](troubleshooting.md)
- [Account and billing](account-billing.md)
