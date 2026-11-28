"""Flow definitions and final copy for the four Flowbase lifecycle email flows.

Copy rules (one voice across every mail):
- One idea and one button per email. Short sentences. No exclamation marks.
- Every product claim matches docs/flowbase/, the same content the chat cites.
- Every email can be answered; a reply reaches a person.
"""

from __future__ import annotations

from dataclasses import dataclass, field


@dataclass(frozen=True)
class EmailStep:
    id: str
    label: str
    delay_days: int
    delay_label: str
    subject: str
    preheader: str
    body: tuple[str, ...]
    cta_label: str
    cta_path: str
    # Transactional emails (account created, cancellation confirmed) still send
    # after a customer unsubscribes; everything else stops.
    transactional: bool = False


@dataclass(frozen=True)
class EmailFlow:
    id: str
    name: str
    purpose: str
    audience: str
    trigger_kind: str  # "event", "schedule", or "manual"
    trigger: str
    trigger_logic: tuple[str, ...]
    steps: tuple[EmailStep, ...] = field(default_factory=tuple)

    def step(self, step_id: str) -> EmailStep | None:
        return next((item for item in self.steps if item.id == step_id), None)


WELCOME_WINDOW_DAYS = 14
INACTIVITY_DAYS = 14
FEATURE_UPDATE_ACTIVE_DAYS = 30

FLOWS: tuple[EmailFlow, ...] = (
    EmailFlow(
        id="welcome",
        name="Welcome series",
        purpose="Get a new workspace to one real project in its first week.",
        audience="New customers with status trialing or active",
        trigger_kind="event",
        trigger="Customer created. Email 1 sends immediately; emails 2 and 3 follow on day 2 and day 5.",
        trigger_logic=(
            "Email 1 fires inside POST /api/v1/customers, in the same request that creates the customer.",
            "Emails 2 and 3 fire on the scheduled run once created_at is 2 and 5 days old.",
            f"Only customers created in the last {WELCOME_WINDOW_DAYS} days qualify, so old accounts are never backfilled.",
            "Later steps are skipped for customers who are inactive or churned.",
            "Dedupe key: welcome:{customer_id}:{step_id}. Each step sends once per customer.",
        ),
        steps=(
            EmailStep(
                id="welcome-1",
                label="Email 1 · Welcome",
                delay_days=0,
                delay_label="Sends immediately",
                subject="Your Flowbase workspace is ready",
                preheader="One real project is all day one needs.",
                body=(
                    "Hi {first_name},",
                    "Your workspace is ready, and your 14-day Team trial has started. No card needed, and nothing is charged when it ends.",
                    "Today's job is small: add one real project. Not a test one. Give every task an owner and a due date, and Flowbase does the rest.",
                    "Stuck on anything? Reply to this email. A person reads it.",
                ),
                cta_label="Create your first project",
                cta_path="/dashboard/projects",
                transactional=True,
            ),
            EmailStep(
                id="welcome-2",
                label="Email 2 · First board review",
                delay_days=2,
                delay_label="2 days after signup",
                subject="Day 3: is your board telling the truth?",
                preheader="A two-minute check that keeps the board honest.",
                body=(
                    "Hi {first_name},",
                    "A board is only useful if it matches what is actually happening. Two minutes now saves a confused standup later.",
                    "Move tasks to where they really are. If work is waiting on feedback, add an In review status so it stops hiding in In progress. Then filter by assignee and check nobody is carrying everything.",
                    "That is the whole habit.",
                ),
                cta_label="Open your tasks",
                cta_path="/dashboard/tasks",
            ),
            EmailStep(
                id="welcome-3",
                label="Email 3 · Bring the team",
                delay_days=5,
                delay_label="5 days after signup",
                subject="Flowbase is quieter alone",
                preheader="Invite the people whose names are on the tasks.",
                body=(
                    "Hi {first_name},",
                    "Flowbase works when the people doing the work can see it. Invite the teammates whose names are already on your tasks.",
                    "Clients and contractors can join as guests. Guests are free on every paid plan and during your trial.",
                    "One more thing while you are on Team: every Friday at 4:00pm you get a summary of what shipped, what is in review, and what is overdue. You can edit it before sharing.",
                ),
                cta_label="Invite your team",
                cta_path="/dashboard/team",
            ),
        ),
    ),
    EmailFlow(
        id="inactivity_nudge",
        name="Inactivity nudge",
        purpose="Check in once a workspace goes quiet, before it quietly leaves.",
        audience="Trialing or active customers with no activity for 14 days",
        trigger_kind="schedule",
        trigger=f"No activity for {INACTIVITY_DAYS} days. A second, final email follows 7 days later if still quiet.",
        trigger_logic=(
            f"The scheduled run selects trialing or active customers whose last_active_at (or created_at if never active) is at least {INACTIVITY_DAYS} days old.",
            "Email 2 requires email 1 for the same quiet period to be at least 7 days old.",
            "last_active_at advances whenever the customer chats with support or PATCH /api/v1/customers/{id} sends touch_activity, which ends the quiet period.",
            "Dedupe key: inactivity_nudge:{customer_id}:{step_id}:{date activity stopped}. A customer who returns and goes quiet again starts a new period.",
            "At most two nudges per quiet period. There is no third email.",
        ),
        steps=(
            EmailStep(
                id="nudge-1",
                label="Email 1 · Check in",
                delay_days=INACTIVITY_DAYS,
                delay_label=f"After {INACTIVITY_DAYS} quiet days",
                subject="Your board misses you (it told us)",
                preheader="Two weeks quiet. Busy, or stuck?",
                body=(
                    "Hi {first_name},",
                    "It has been two weeks since anything moved in your workspace. That usually means one of two things: you are busy, or something got in the way.",
                    "If it is the second, hit reply and tell us in a sentence what you were trying to do. We will point you to the fix or sort it ourselves.",
                    "If you are just busy, ignore this. Your projects are exactly where you left them.",
                ),
                cta_label="Pick up where you left off",
                cta_path="/dashboard",
            ),
            EmailStep(
                id="nudge-2",
                label="Email 2 · Last nudge",
                delay_days=7,
                delay_label="7 days after email 1, if still quiet",
                subject="Last nudge, promise",
                preheader="One small way back in, then we stop emailing.",
                body=(
                    "Hi {first_name},",
                    "This is the last check-in. We would rather be useful than loud.",
                    "If the full setup felt like too much, start with one project and three tasks. The Free plan covers up to three active projects, so there is no clock on it.",
                    "And if Flowbase is not the right fit, that is fine too. Reply and tell us why. It helps more than you would think.",
                ),
                cta_label="Start with one project",
                cta_path="/dashboard/projects",
            ),
        ),
    ),
    EmailFlow(
        id="feature_update",
        name="Feature update",
        purpose="Announce a shipped change in terms of what the customer can now do.",
        audience="Active or trialing customers seen in the last 30 days",
        trigger_kind="manual",
        trigger="Manual send by an operator, once per campaign key.",
        trigger_logic=(
            "POST /api/v1/emails/feature-update with a campaign_key starts the send.",
            f"Audience: status trialing or active, and last_active_at within {FEATURE_UPDATE_ACTIVE_DAYS} days.",
            "Dedupe key: feature_update:{campaign_key}:{customer_id}. Re-running a campaign only reaches customers who have not received it.",
            "Use dry_run to see the audience before sending.",
        ),
        steps=(
            EmailStep(
                id="update-1",
                label="Email 1 · What changed",
                delay_days=0,
                delay_label="Manual send",
                subject="Your Friday summary writes itself now",
                preheader="What shipped, what is stuck, what is next. Every Friday at 4:00pm.",
                body=(
                    "Hi {first_name},",
                    "Every Friday at 4:00pm, Flowbase now prepares a weekly summary for each project you can see.",
                    "It covers tasks completed since last Friday, tasks that moved into review, anything overdue, what is due next week, and projects with no movement.",
                    "You can edit it before sharing. We never send it to clients for you. It is included on Team, Scale, and Enterprise, and you can opt out under Settings → Notifications.",
                ),
                cta_label="Check your notification settings",
                cta_path="/dashboard/settings",
            ),
        ),
    ),
    EmailFlow(
        id="offboarding",
        name="Offboarding",
        purpose="Close the account clearly, protect the data, and leave the door open.",
        audience="Customers whose status changes to churned",
        trigger_kind="event",
        trigger="Customer status changes to churned. A follow-up sends 7 days later.",
        trigger_logic=(
            "Email 1 fires inside PATCH /api/v1/customers/{id} when status becomes churned.",
            "Email 2 fires on the scheduled run once email 1 is 7 days old and the customer is still churned.",
            "The scheduled run also sends email 1 to any churned customer who has no offboarding email yet, as a safety net.",
            "Dedupe key: offboarding:{customer_id}:{step_id}.",
            "Churned customers receive no welcome, nudge, or feature update emails.",
        ),
        steps=(
            EmailStep(
                id="offboarding-1",
                label="Email 1 · Cancellation confirmed",
                delay_days=0,
                delay_label="Sends immediately",
                subject="You're cancelled. Here's what happens next",
                preheader="Nothing is deleted. Here is exactly what changes.",
                body=(
                    "Hi {first_name},",
                    "Your Flowbase subscription is cancelled and will not renew. No hoops, no hard feelings.",
                    "You keep full access until the end of the period you paid for. After that the workspace moves to the Free plan. Nothing is deleted. Projects and members over the Free limits become read-only.",
                    "Want a copy of your work? Every plan can export a project as CSV.",
                    "If something we did pushed you out, reply and tell us. We read every one.",
                ),
                cta_label="Export a project",
                cta_path="/dashboard/projects",
                transactional=True,
            ),
            EmailStep(
                id="offboarding-2",
                label="Email 2 · Door stays open",
                delay_days=7,
                delay_label="7 days after email 1",
                subject="The door stays open",
                preheader="Your work is still there if you come back.",
                body=(
                    "Hi {first_name},",
                    "One last note from us, then quiet.",
                    "Your projects and tasks are still in your workspace. If you come back, they will be where you left them, and upgrading again lifts the read-only limits straight away.",
                    "Thanks for giving Flowbase a go.",
                ),
                cta_label="Open your workspace",
                cta_path="/dashboard",
            ),
        ),
    ),
)

FLOW_BY_ID = {flow.id: flow for flow in FLOWS}


def get_flow(flow_id: str) -> EmailFlow | None:
    return FLOW_BY_ID.get(flow_id)
