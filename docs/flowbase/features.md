# Flowbase features

This document describes what Flowbase does, how each feature behaves, and which
plans include it. Plan names and limits match [pricing.md](pricing.md).

## Projects

Projects group related work and provide the main navigation inside a workspace.
Each project has a name, description, status, due date, members, and a board.

### Project statuses

| Status | When to use it |
| --- | --- |
| Active | Work is underway this week or this cycle |
| Planning | Scope is being shaped; work has not started |
| Paused | Work is intentionally stopped; the project is not complete |
| Completed | All planned work is delivered |

Project status is set manually. It does not change automatically when every task
is done. Progress, however, is calculated automatically.

### Progress

Project progress is the percentage of tasks in the project that are in a status
marked as complete. By default, only **Done** counts as complete. If a team
renames **Done**, the renamed status remains the complete status.

Archived or deleted tasks do not count toward progress. Adding a task to a
project can lower progress, because the denominator increases.

### Project views

- **Board** — columns for each status. Available on every plan.
- **List** — a compact table of tasks. Available on every plan.
- **Timeline** — tasks laid out by due date, with project milestones.
  Available on Team, Scale, and Enterprise.

The view choice is per project. It does not change what other members see.

## Tasks

A task is the smallest unit of work in Flowbase. Every task has one project, one
assignee, one status, one priority, and one due date.

### Creating tasks

Members and Admins can create tasks from the task list, from a project board, or
by adding a row in list view. New tasks default to:

- Status: the first status in the project, usually **To do**.
- Priority: **Medium**.
- Assignee: the person creating the task.
- Due date: seven days from creation.

All four values can be changed before saving. A task title is required and must
be between 3 and 140 characters long.

### Editing tasks

Click a task to open its detail panel. From there a Member or Admin can change the
title, assignee, priority, due date, status, and project. Moving a task to another
project records both the old and new project in activity history.

Guests can open tasks in projects they can access. They can change the status of
tasks assigned to them and add comments, but they cannot move a task to another
project or change its assignee.

### Status changes

Status changes save immediately. There is no separate save button in board or
list view. Each change is recorded in the project activity feed with the person,
the previous status, the new status, and a timestamp.

On the task detail panel, status changes are included in the same save action as
other edits.

### Priorities

| Priority | Intended use |
| --- | --- |
| Low | Nice to have; can slip without blocking anyone |
| Medium | Normal planned work |
| High | Blocks a person, a launch, or a commitment |

Priority affects sorting and filters. It does not send a separate notification.
Assignment and due-date changes are what trigger assignment email.

### Due dates and time zones

Due dates are calendar dates, not timestamps. A task due on November 18 is due on
November 18 in the workspace's default time zone. Changing the workspace time
zone does not shift existing due dates.

The task list labels due dates relatively:

- **Overdue by N days** when the date has passed and the task is not Done.
- **Due today**.
- **Due tomorrow**.
- **Due in N days** for later dates.

Completed tasks are not marked overdue.

### Task deletion

Members and Admins can delete a task from its detail panel. Deletion is permanent
after a confirmation step. Activity history keeps a record that the task was
deleted, but the task content is removed. There is no trash bin or restore action
in the current release.

## Search and filters

### Task search

Search matches task titles using case-insensitive partial matching. Searching
`nav` finds `Finalize navigation IA`. Search does not look inside descriptions or
comments.

Task filters can be combined:

- Project
- Assignee
- Status
- Priority
- Due date range

When multiple filters are active, a task must match all of them (AND logic). For
example, filtering to **Website refresh**, **Jonas Weber**, and **In review**
shows only tasks that meet all three conditions.

Filter state is local to the current view. Navigating away and returning resets
the filters. Filters never delete or modify tasks.

### Project search

Project search matches project names and descriptions. It is separate from task
search and does not search inside tasks.

## Board and status customization

A project board has between two and six statuses. New projects start with To do,
In progress, In review, and Done.

Admins and Members can:

- Rename a status.
- Reorder statuses.
- Add a status, up to six total.
- Delete an empty status.

A status cannot be deleted while tasks are in it. Move those tasks to another
status first. Deleting a status does not delete tasks.

Changes apply to the whole project immediately and appear in project activity.

## Team and roles

### Admins

Admins can manage billing, change the plan, edit workspace settings, invite and
remove members, change roles, create and delete projects, and access the audit
log on Scale.

### Members

Members can create projects, create and edit tasks, invite guests to projects
they belong to, and view every project in the workspace.

### Guests

Guest access is available on Team and above. A guest:

- Sees only the projects they are invited to.
- Can view the project board, list, and task details for those projects.
- Can change the status of tasks assigned to them.
- Can comment on tasks in invited projects.
- Cannot see the member directory, other projects, billing, or workspace
  settings.
- Does not consume a paid member seat.

Guests are invited per project. Removing a guest from a project removes their
access immediately.

### Roles and plan limits

| Capability | Free | Team | Scale | Enterprise |
| --- | --- | --- | --- | --- |
| Admin and Member roles | Yes | Yes | Yes | Yes |
| Guest access | No | Yes | Yes | Yes |
| Custom roles and project-level permissions | No | No | Yes | Yes |
| SSO | No | No | Yes | Yes |
| SCIM provisioning | No | No | Yes | Yes |

## Timeline view

Timeline view is available on Team and above. It places tasks on a horizontal
axis by due date and groups them by project or assignee. Use it to spot weeks
with too much work and to check whether a launch date is realistic.

Timeline view is read-only for dates; drag-to-reschedule is not part of the
current release. Change a due date from the task detail panel instead.

## Friday weekly summary

Friday summaries are available on Team, Scale, and Enterprise. Every Friday at
4:00pm in the workspace's default time zone, Flowbase prepares a summary for
each project the recipient can access.

The summary includes:

- Tasks completed since the previous Friday.
- Tasks that moved into review.
- Open tasks that are overdue.
- Tasks due in the coming week.
- A short list of projects with no movement.

Admins and Members can opt in or out under **Settings → Notifications**. Guests
do not receive Friday summaries.

The summary is sent by email and can be edited in the workspace before sharing.
Flowbase does not send it to clients automatically.

Free workspaces do not have Friday summaries. They can still review projects
manually at any time.

## Notifications

Flowbase sends in-app notifications and, when enabled, email notifications for:

- A task assigned to you.
- A due date change on a task assigned to you.
- A comment on a task you follow.
- A guest completing or commenting on a task (optional).
- A Friday summary (Team and above).
- Billing and workspace administration events.

Each person controls their own notification preferences. Workspace Admins cannot
turn on another person's email notifications.

Flowbase does not send a notification for every status change. Status changes
appear in project activity instead, to avoid inbox noise.

## Activity history

Flowbase records project activity: task creation, status changes, assignment
changes, due-date changes, comments, project status changes, and membership
changes.

History retention by plan:

| Plan | History retained and visible |
| --- | --- |
| Free | 7 days |
| Team | 1 year |
| Scale | 3 years |
| Enterprise | Contracted, up to 3 years by default |

Older activity is hidden when the retention window ends. It is not deleted
immediately, so upgrading a workspace restores access to older history. Deleting
a workspace removes all history after the 30-day recovery window described in
[account-billing.md](account-billing.md).

## CSV import and export

### Import

Members and Admins can import tasks from a CSV file. The file must:

- Be UTF-8 encoded and no larger than 5 MB.
- Contain no more than 2,000 data rows.
- Use a header row with these columns: `Task`, `Project`, `Assignee`,
  `Status`, `Priority`, `Due date`.
- Use `YYYY-MM-DD` for dates.
- Use the assignee's workspace email address.
- Use a project name that already exists in the workspace.

Rows with an unknown project, unknown assignee, or invalid date are skipped and
reported in the import summary. Import does not create projects, members, or
statuses. Run the import again after fixing skipped rows; previously imported
rows are not duplicated if they match an existing task title in the same project.

### Export

Every plan can export the current project as a CSV file. Scale and Enterprise can
request a full workspace export from support; it is delivered within five
business days.

## Security and administration

- All traffic uses TLS 1.2 or later.
- Workspace data is encrypted at rest with AES-256.
- Passwords are hashed with a memory-hard algorithm and are never stored in
  plain text.
- Two-factor authentication with an authenticator app is available on all plans.
- SSO and SCIM are available on Scale and Enterprise.
- Scale includes an audit log covering sign-ins, role changes, billing changes,
  and project deletions.
- Scale includes a 99.9% monthly uptime SLA. Free and Team do not include a
  contractual SLA.

Detailed security questions can be sent to support@flowbase.app. A SOC 2 Type II
report is available under NDA for Scale and Enterprise customers.

## Platform support

Flowbase is a responsive web application. It works in the current and previous
major versions of Chrome, Edge, Firefox, and Safari. A desktop viewport of at
least 1280px is recommended for board and timeline work. Mobile browsers can
view and update tasks, but the timeline is desktop-only.

There are no native iOS or Android apps in the current release.

## Related documentation

- [Pricing and plans](pricing.md)
- [Signup and onboarding](signup-onboarding.md)
- [Troubleshooting](troubleshooting.md)
- [Account and billing](account-billing.md)
