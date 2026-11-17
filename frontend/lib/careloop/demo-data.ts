import type {
  Conversation,
  ConversationMessage,
  ConversationStatus,
  Customer,
  CustomerActivity,
  CustomerStatus,
  EmailEvent,
  EmailFlow,
  SupportTicket,
  TicketDetail,
  TicketPriority,
  TicketStatus,
} from "@/lib/careloop/types";

/** Fixed "now" so relative timestamps stay deterministic in the demo. */
export const DEMO_NOW = "2026-11-15T14:30:00Z";

export const CUSTOMER_STATUS_LABELS: Record<CustomerStatus, string> = {
  active: "Active",
  trialing: "Trialing",
  inactive: "Inactive",
  churned: "Churned",
};

export const CUSTOMER_STATUS_ORDER: CustomerStatus[] = [
  "active",
  "trialing",
  "inactive",
  "churned",
];

export const CONVERSATION_STATUS_LABELS: Record<ConversationStatus, string> = {
  open: "Open",
  waiting: "Waiting",
  resolved: "Resolved",
};

export const CONVERSATION_STATUS_ORDER: ConversationStatus[] = [
  "open",
  "waiting",
  "resolved",
];

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  open: "Open",
  in_progress: "In progress",
  waiting: "Waiting",
  resolved: "Resolved",
};

export const TICKET_STATUS_ORDER: TicketStatus[] = [
  "open",
  "in_progress",
  "waiting",
  "resolved",
];

export const TICKET_PRIORITY_LABELS: Record<TicketPriority, string> = {
  low: "Low",
  normal: "Normal",
  high: "High",
  urgent: "Urgent",
};

export const TICKET_PRIORITY_ORDER: TicketPriority[] = [
  "urgent",
  "high",
  "normal",
  "low",
];

export const CUSTOMERS: Customer[] = [
  {
    id: 101,
    name: "Elena Fischer",
    email: "elena@brightpath.io",
    status: "active",
    created_at: "2026-02-14T10:00:00Z",
    last_active_at: "2026-11-15T13:52:00Z",
  },
  {
    id: 102,
    name: "Marcus Reed",
    email: "marcus@cobaltlabs.com",
    status: "active",
    created_at: "2026-03-02T09:15:00Z",
    last_active_at: "2026-11-15T11:10:00Z",
  },
  {
    id: 103,
    name: "Aisha Rahman",
    email: "aisha@northstar.co",
    status: "trialing",
    created_at: "2026-10-30T15:40:00Z",
    last_active_at: "2026-11-15T09:42:00Z",
  },
  {
    id: 104,
    name: "Daniel Cho",
    email: "daniel@choandco.com",
    status: "active",
    created_at: "2026-01-19T08:30:00Z",
    last_active_at: "2026-11-14T18:20:00Z",
  },
  {
    id: 105,
    name: "Sofia Mendes",
    email: "sofia@lumenworks.pt",
    status: "inactive",
    created_at: "2025-12-08T12:10:00Z",
    last_active_at: "2026-09-21T16:45:00Z",
  },
  {
    id: 106,
    name: "Tom Whelan",
    email: "tom@harborline.ie",
    status: "active",
    created_at: "2026-04-11T13:25:00Z",
    last_active_at: "2026-11-15T08:05:00Z",
  },
  {
    id: 107,
    name: "Priyanka Shah",
    email: "priyanka@stackwell.dev",
    status: "trialing",
    created_at: "2026-11-04T10:05:00Z",
    last_active_at: "2026-11-13T16:35:00Z",
  },
  {
    id: 108,
    name: "Lucas Meyer",
    email: "lucas@fieldkit.app",
    status: "inactive",
    created_at: "2026-05-22T11:55:00Z",
    last_active_at: "2026-10-02T09:30:00Z",
  },
  {
    id: 109,
    name: "Grace Kim",
    email: "grace@plainsight.studio",
    status: "active",
    created_at: "2026-06-15T14:20:00Z",
    last_active_at: "2026-11-15T12:18:00Z",
  },
  {
    id: 110,
    name: "Omar Haddad",
    email: "omar@atlasops.ae",
    status: "churned",
    created_at: "2025-10-04T07:50:00Z",
    last_active_at: "2026-08-14T17:05:00Z",
  },
  {
    id: 111,
    name: "Nina Rossi",
    email: "nina@rossidesign.it",
    status: "active",
    created_at: "2026-07-09T10:40:00Z",
    last_active_at: "2026-11-14T20:44:00Z",
  },
  {
    id: 112,
    name: "Sam Patel",
    email: "sam@verdant.health",
    status: "trialing",
    created_at: "2026-11-08T09:00:00Z",
    last_active_at: "2026-11-15T10:26:00Z",
  },
];

export const CONVERSATIONS: Conversation[] = [
  {
    id: 2101,
    customer_id: 101,
    status: "open",
    created_at: "2026-11-15T12:05:00Z",
    updated_at: "2026-11-15T14:18:00Z",
  },
  {
    id: 2102,
    customer_id: 102,
    status: "open",
    created_at: "2026-11-15T09:20:00Z",
    updated_at: "2026-11-15T13:42:00Z",
  },
  {
    id: 2103,
    customer_id: 103,
    status: "waiting",
    created_at: "2026-11-14T16:10:00Z",
    updated_at: "2026-11-15T12:05:00Z",
  },
  {
    id: 2104,
    customer_id: 104,
    status: "open",
    created_at: "2026-11-14T11:35:00Z",
    updated_at: "2026-11-15T11:20:00Z",
  },
  {
    id: 2105,
    customer_id: 105,
    status: "resolved",
    created_at: "2026-11-13T10:15:00Z",
    updated_at: "2026-11-14T16:40:00Z",
  },
  {
    id: 2106,
    customer_id: 106,
    status: "open",
    created_at: "2026-11-15T08:40:00Z",
    updated_at: "2026-11-15T10:12:00Z",
  },
  {
    id: 2107,
    customer_id: 107,
    status: "waiting",
    created_at: "2026-11-13T14:30:00Z",
    updated_at: "2026-11-14T15:25:00Z",
  },
  {
    id: 2108,
    customer_id: 109,
    status: "resolved",
    created_at: "2026-11-12T09:05:00Z",
    updated_at: "2026-11-13T17:50:00Z",
  },
  {
    id: 2109,
    customer_id: 110,
    status: "resolved",
    created_at: "2026-11-10T13:45:00Z",
    updated_at: "2026-11-11T11:30:00Z",
  },
];

export const CONVERSATION_MESSAGES: ConversationMessage[] = [
  {
    id: 31001,
    conversation_id: 2101,
    role: "customer",
    content:
      "Hi — we're rolling Careloop out to the support team next week. Can we route billing questions to a separate inbox?",
    created_at: "2026-11-15T12:04:00Z",
  },
  {
    id: 31002,
    conversation_id: 2101,
    role: "agent",
    content:
      "Hi Elena. Yes — create a second inbox and add a routing rule for the billing tag. Do you want billing to bypass the general queue entirely?",
    created_at: "2026-11-15T12:20:00Z",
  },
  {
    id: 31003,
    conversation_id: 2101,
    role: "customer",
    content: "Entirely, please. Billing should only go to Marta and me.",
    created_at: "2026-11-15T13:55:00Z",
  },
  {
    id: 31004,
    conversation_id: 2101,
    role: "agent",
    content:
      "Done in your staging workspace. I've sent the rule name and two test conversations so you can confirm before Monday.",
    created_at: "2026-11-15T14:18:00Z",
  },
  {
    id: 31005,
    conversation_id: 2102,
    role: "customer",
    content:
      "Our SSO connection is stuck in a redirect loop after we rotated the certificate.",
    created_at: "2026-11-15T09:18:00Z",
  },
  {
    id: 31006,
    conversation_id: 2102,
    role: "agent",
    content:
      "Thanks Marcus. I can see the new certificate on file. We need to update the ACS URL on your identity provider — sending the exact value now.",
    created_at: "2026-11-15T09:41:00Z",
  },
  {
    id: 31007,
    conversation_id: 2102,
    role: "customer",
    content: "That fixed it. Thanks for the fast turnaround.",
    created_at: "2026-11-15T13:05:00Z",
  },
  {
    id: 31008,
    conversation_id: 2102,
    role: "agent",
    content:
      "Great. I've updated your IT contact and left the old certificate valid until Friday in case anyone is mid-login.",
    created_at: "2026-11-15T13:42:00Z",
  },
  {
    id: 31009,
    conversation_id: 2103,
    role: "customer",
    content:
      "We can't add our sixth teammate. The trial says the workspace is at its limit.",
    created_at: "2026-11-14T16:10:00Z",
  },
  {
    id: 31010,
    conversation_id: 2103,
    role: "agent",
    content:
      "Can you confirm the workspace URL and the email you're inviting? Trial workspaces should allow the full team.",
    created_at: "2026-11-14T16:35:00Z",
  },
  {
    id: 31011,
    conversation_id: 2103,
    role: "customer",
    content: "It's northstar-help and the invite is for dev@northstar.co.",
    created_at: "2026-11-14T18:02:00Z",
  },
  {
    id: 31012,
    conversation_id: 2103,
    role: "system",
    content: "Waiting on customer confirmation of the invited email.",
    created_at: "2026-11-15T12:05:00Z",
  },
  {
    id: 31013,
    conversation_id: 2104,
    role: "customer",
    content:
      "Export has been stuck at 80% for forty minutes. We need the archive for an audit on Tuesday.",
    created_at: "2026-11-14T11:35:00Z",
  },
  {
    id: 31014,
    conversation_id: 2104,
    role: "agent",
    content:
      "Sorry about that. I'm opening an engineering ticket and will keep the export in the queue.",
    created_at: "2026-11-14T11:52:00Z",
  },
  {
    id: 31015,
    conversation_id: 2104,
    role: "customer",
    content: "Still stuck. Is there a workaround?",
    created_at: "2026-11-14T15:10:00Z",
  },
  {
    id: 31016,
    conversation_id: 2104,
    role: "agent",
    content:
      "Engineering found a timeout in the archive job. We're re-running it in chunks and will send a download link as soon as it completes.",
    created_at: "2026-11-15T10:50:00Z",
  },
  {
    id: 31017,
    conversation_id: 2104,
    role: "agent",
    content:
      "The first chunk is ready. The remaining two should finish within the hour.",
    created_at: "2026-11-15T11:20:00Z",
  },
  {
    id: 31018,
    conversation_id: 2105,
    role: "customer",
    content:
      "We were charged twice in September. Can you send a corrected receipt?",
    created_at: "2026-11-13T10:15:00Z",
  },
  {
    id: 31019,
    conversation_id: 2105,
    role: "agent",
    content:
      "You're right — the second charge was refunded on September 18. I've attached a corrected receipt showing the refund.",
    created_at: "2026-11-13T11:02:00Z",
  },
  {
    id: 31020,
    conversation_id: 2105,
    role: "customer",
    content: "Perfect, thank you.",
    created_at: "2026-11-13T11:40:00Z",
  },
  {
    id: 31021,
    conversation_id: 2105,
    role: "system",
    content: "Conversation resolved after 24 hours of inactivity.",
    created_at: "2026-11-14T16:40:00Z",
  },
  {
    id: 31022,
    conversation_id: 2106,
    role: "customer",
    content:
      "Webhook retries are delivering duplicate ticket.created events.",
    created_at: "2026-11-15T08:38:00Z",
  },
  {
    id: 31023,
    conversation_id: 2106,
    role: "agent",
    content:
      "Are you using the delivery ID in the header? Retries reuse the same ID.",
    created_at: "2026-11-15T09:05:00Z",
  },
  {
    id: 31024,
    conversation_id: 2106,
    role: "customer",
    content:
      "We were deduping on the event body, not the header. That explains it.",
    created_at: "2026-11-15T09:52:00Z",
  },
  {
    id: 31025,
    conversation_id: 2106,
    role: "agent",
    content:
      "Exactly. I'll leave the ticket open until you've deployed the change.",
    created_at: "2026-11-15T10:12:00Z",
  },
  {
    id: 31026,
    conversation_id: 2107,
    role: "customer",
    content:
      "The weekly digest keeps arriving on Sunday night. It should be Monday morning.",
    created_at: "2026-11-13T14:30:00Z",
  },
  {
    id: 31027,
    conversation_id: 2107,
    role: "agent",
    content:
      "Your workspace time zone is set to UTC. Changing it to Asia/Kolkata should move the send window.",
    created_at: "2026-11-13T15:12:00Z",
  },
  {
    id: 31028,
    conversation_id: 2107,
    role: "customer",
    content:
      "I changed it yesterday, but this week's digest still arrived on Sunday.",
    created_at: "2026-11-14T15:25:00Z",
  },
  {
    id: 31029,
    conversation_id: 2107,
    role: "system",
    content: "Waiting on customer to confirm next week's delivery.",
    created_at: "2026-11-14T15:25:00Z",
  },
  {
    id: 31030,
    conversation_id: 2108,
    role: "customer",
    content:
      "Can we export a customer's full conversation history for a legal request?",
    created_at: "2026-11-12T09:05:00Z",
  },
  {
    id: 31031,
    conversation_id: 2108,
    role: "agent",
    content:
      "Yes. Use the customer export in Settings → Data. It includes messages, tickets, and email events.",
    created_at: "2026-11-12T09:44:00Z",
  },
  {
    id: 31032,
    conversation_id: 2108,
    role: "customer",
    content: "Got it, downloaded.",
    created_at: "2026-11-12T10:20:00Z",
  },
  {
    id: 31033,
    conversation_id: 2108,
    role: "system",
    content: "Resolved by Grace Kim.",
    created_at: "2026-11-13T17:50:00Z",
  },
  {
    id: 31034,
    conversation_id: 2109,
    role: "customer",
    content:
      "Please confirm our workspace was deleted and what you retain.",
    created_at: "2026-11-10T13:45:00Z",
  },
  {
    id: 31035,
    conversation_id: 2109,
    role: "agent",
    content:
      "The workspace was deleted on August 15. Backups expire after 30 days, so nothing remains.",
    created_at: "2026-11-10T14:20:00Z",
  },
  {
    id: 31036,
    conversation_id: 2109,
    role: "customer",
    content: "Thanks. Please email the confirmation.",
    created_at: "2026-11-11T10:05:00Z",
  },
  {
    id: 31037,
    conversation_id: 2109,
    role: "system",
    content: "Confirmation sent to omar@atlasops.ae.",
    created_at: "2026-11-11T11:30:00Z",
  },
];

export const SUPPORT_TICKETS: SupportTicket[] = [
  {
    id: 4201,
    customer_id: 104,
    conversation_id: 2104,
    status: "in_progress",
    priority: "high",
    created_at: "2026-11-14T09:10:00Z",
  },
  {
    id: 4202,
    customer_id: 103,
    conversation_id: 2103,
    status: "open",
    priority: "urgent",
    created_at: "2026-11-15T08:25:00Z",
  },
  {
    id: 4203,
    customer_id: 105,
    conversation_id: null,
    status: "resolved",
    priority: "normal",
    created_at: "2026-11-10T14:05:00Z",
  },
  {
    id: 4204,
    customer_id: 106,
    conversation_id: 2106,
    status: "waiting",
    priority: "normal",
    created_at: "2026-11-13T16:40:00Z",
  },
  {
    id: 4205,
    customer_id: 107,
    conversation_id: 2107,
    status: "open",
    priority: "low",
    created_at: "2026-11-14T11:15:00Z",
  },
  {
    id: 4206,
    customer_id: 110,
    conversation_id: null,
    status: "resolved",
    priority: "high",
    created_at: "2026-11-05T10:20:00Z",
  },
];

export const TICKET_DETAILS: Record<number, TicketDetail> = {
  4201: {
    ticket_id: 4201,
    subject: "Bulk export stalls at 80%",
    description:
      "Daniel is exporting 18 months of conversation history for an audit. The progress bar reaches 80% and then resets. He has tried Chrome and Safari and needs the archive by Tuesday.",
    assignee: "Ravi Menon",
    updated_at: "2026-11-15T11:20:00Z",
    tags: ["export", "data"],
    timeline: [
      {
        label: "Ticket created",
        detail: "Raised from conversation #2104 by Daniel Cho.",
        at: "2026-11-14T09:10:00Z",
      },
      {
        label: "Assigned to Ravi Menon",
        detail: "Routed to the data platform queue.",
        at: "2026-11-14T09:22:00Z",
      },
      {
        label: "Engineering investigation",
        detail: "Archive job timeout reproduced in production.",
        at: "2026-11-15T10:50:00Z",
      },
    ],
  },
  4202: {
    ticket_id: 4202,
    subject: "Trial workspace cannot add a sixth seat",
    description:
      "Aisha is evaluating Careloop with a six-person support team. The invite screen says the workspace is at its member limit even though the trial should include unlimited seats.",
    assignee: "Unassigned",
    updated_at: "2026-11-15T09:10:00Z",
    tags: ["trial", "members"],
    timeline: [
      {
        label: "Ticket created",
        detail: "Raised from conversation #2103 by Aisha Rahman.",
        at: "2026-11-15T08:25:00Z",
      },
      {
        label: "Awaiting triage",
        detail: "Priority set to urgent because the trial decision is on Monday.",
        at: "2026-11-15T08:26:00Z",
      },
    ],
  },
  4203: {
    ticket_id: 4203,
    subject: "Corrected receipt for duplicate charge",
    description:
      "Sofia was charged twice in September; one charge was refunded. She asked for a corrected receipt for her finance team.",
    assignee: "Ravi Menon",
    updated_at: "2026-11-14T16:40:00Z",
    tags: ["billing", "receipt"],
    timeline: [
      {
        label: "Ticket created",
        detail: "Raised by Sofia Mendes from the billing form.",
        at: "2026-11-10T14:05:00Z",
      },
      {
        label: "Receipt sent",
        detail: "Corrected receipt attached and confirmed by the customer.",
        at: "2026-11-13T11:40:00Z",
      },
      {
        label: "Resolved",
        detail: "No further action required.",
        at: "2026-11-14T16:40:00Z",
      },
    ],
  },
  4204: {
    ticket_id: 4204,
    subject: "Webhook retries duplicate events",
    description:
      "Tom's integration receives the same ticket.created event three times whenever a retry happens. He needs an idempotency key before enabling the production workflow.",
    assignee: "Lena Ortiz",
    updated_at: "2026-11-15T09:55:00Z",
    tags: ["webhooks", "integrations"],
    timeline: [
      {
        label: "Ticket created",
        detail: "Raised from conversation #2106 by Tom Whelan.",
        at: "2026-11-13T16:40:00Z",
      },
      {
        label: "Root cause identified",
        detail: "Customer is deduping on the event body instead of the delivery ID.",
        at: "2026-11-15T09:52:00Z",
      },
      {
        label: "Waiting on customer",
        detail: "Customer is deploying the deduplication change.",
        at: "2026-11-15T09:55:00Z",
      },
    ],
  },
  4205: {
    ticket_id: 4205,
    subject: "Weekly digest arrives on Sunday",
    description:
      "Priyanka's team has the weekly digest set to Monday, but it arrives Sunday evening. The workspace time zone is Asia/Kolkata.",
    assignee: "Unassigned",
    updated_at: "2026-11-14T11:15:00Z",
    tags: ["notifications", "timezone"],
    timeline: [
      {
        label: "Ticket created",
        detail: "Raised from conversation #2107 by Priyanka Shah.",
        at: "2026-11-14T11:15:00Z",
      },
    ],
  },
  4206: {
    ticket_id: 4206,
    subject: "Data deletion confirmation",
    description:
      "Omar cancelled in August and requested workspace deletion. He is following up on the written confirmation and retention timeline.",
    assignee: "Lena Ortiz",
    updated_at: "2026-11-11T15:05:00Z",
    tags: ["privacy", "deletion"],
    timeline: [
      {
        label: "Ticket created",
        detail: "Raised by Omar Haddad from the privacy request form.",
        at: "2026-11-05T10:20:00Z",
      },
      {
        label: "Deletion verified",
        detail: "Workspace deleted on August 15; backups expired after 30 days.",
        at: "2026-11-10T14:20:00Z",
      },
      {
        label: "Resolved",
        detail: "Written confirmation sent to the customer.",
        at: "2026-11-11T15:05:00Z",
      },
    ],
  },
};

export const EMAIL_EVENTS: EmailEvent[] = [
  {
    id: 5101,
    customer_id: 101,
    event_type: "welcome",
    status: "opened",
    created_at: "2026-02-14T10:02:00Z",
  },
  {
    id: 5102,
    customer_id: 102,
    event_type: "welcome",
    status: "opened",
    created_at: "2026-03-02T09:18:00Z",
  },
  {
    id: 5103,
    customer_id: 103,
    event_type: "welcome",
    status: "delivered",
    created_at: "2026-10-30T15:42:00Z",
  },
  {
    id: 5104,
    customer_id: 104,
    event_type: "welcome",
    status: "opened",
    created_at: "2026-01-19T08:32:00Z",
  },
  {
    id: 5105,
    customer_id: 105,
    event_type: "inactivity_nudge",
    status: "sent",
    created_at: "2026-10-05T09:00:00Z",
  },
  {
    id: 5106,
    customer_id: 106,
    event_type: "welcome",
    status: "opened",
    created_at: "2026-04-11T13:28:00Z",
  },
  {
    id: 5107,
    customer_id: 107,
    event_type: "welcome",
    status: "delivered",
    created_at: "2026-11-04T10:07:00Z",
  },
  {
    id: 5108,
    customer_id: 108,
    event_type: "inactivity_nudge",
    status: "bounced",
    created_at: "2026-10-16T09:00:00Z",
  },
  {
    id: 5109,
    customer_id: 109,
    event_type: "welcome",
    status: "opened",
    created_at: "2026-06-15T14:22:00Z",
  },
  {
    id: 5110,
    customer_id: 110,
    event_type: "offboarding",
    status: "sent",
    created_at: "2026-08-15T10:00:00Z",
  },
  {
    id: 5111,
    customer_id: 111,
    event_type: "welcome",
    status: "delivered",
    created_at: "2026-07-09T10:42:00Z",
  },
  {
    id: 5112,
    customer_id: 112,
    event_type: "welcome",
    status: "opened",
    created_at: "2026-11-08T09:02:00Z",
  },
  {
    id: 5113,
    customer_id: 101,
    event_type: "feature_update",
    status: "opened",
    created_at: "2026-11-12T14:00:00Z",
  },
  {
    id: 5114,
    customer_id: 104,
    event_type: "feature_update",
    status: "delivered",
    created_at: "2026-11-12T14:00:00Z",
  },
  {
    id: 5115,
    customer_id: 106,
    event_type: "feature_update",
    status: "opened",
    created_at: "2026-11-12T14:00:00Z",
  },
  {
    id: 5116,
    customer_id: 109,
    event_type: "feature_update",
    status: "delivered",
    created_at: "2026-11-12T14:00:00Z",
  },
  {
    id: 5117,
    customer_id: 102,
    event_type: "feature_update",
    status: "opened",
    created_at: "2026-11-13T14:00:00Z",
  },
  {
    id: 5118,
    customer_id: 105,
    event_type: "offboarding",
    status: "sent",
    created_at: "2026-10-20T10:00:00Z",
  },
];

export const EMAIL_FLOWS: EmailFlow[] = [
  {
    id: "welcome",
    name: "Welcome",
    purpose:
      "Give every new customer a clear first step instead of dropping them into an empty workspace.",
    trigger: "Customer record created or a 14-day trial starts.",
    audience: "New trials and new paid workspaces",
    status: "live",
    lastEdited: "2026-11-08T16:20:00Z",
    steps: [
      {
        id: "welcome-1",
        label: "Email 1 · Welcome",
        delay: "Sends immediately",
        subject: "Welcome to Careloop",
        preheader:
          "Your workspace is ready. Here is the shortest path to your first useful week.",
        body: [
          "Hi {{first_name}},",
          "Welcome to Careloop. Your workspace is ready, and you do not need to configure anything before you start.",
          "The fastest way to get value is to connect one support inbox and let Careloop group the first week of conversations for you. You can invite the rest of your team afterwards.",
        ],
        cta: "Open your workspace",
      },
      {
        id: "welcome-2",
        label: "Email 2 · First week",
        delay: "2 days later",
        subject: "A shorter first week with Careloop",
        preheader: "Three small setup steps that make the inbox noticeably calmer.",
        body: [
          "Hi {{first_name}},",
          "A few teams have asked what to do after the first inbox is connected. These three steps tend to make the biggest difference:",
          "1. Add one routing rule for billing or bug reports.\n2. Invite the teammate who triages new conversations.\n3. Turn on the daily digest so nothing waits overnight unnoticed.",
          "If you would rather have someone walk through it with you, reply to this email and we will set up a 20-minute call.",
        ],
        cta: "Review your setup",
      },
      {
        id: "welcome-3",
        label: "Email 3 · Invite the team",
        delay: "5 days later",
        subject: "Bring your team into the loop",
        preheader: "Shared ownership is where the inbox stops being one person's job.",
        body: [
          "Hi {{first_name}},",
          "Careloop works best when the whole support team can see the same queue. Invite your teammates and assign a default owner for each inbox.",
          "Guests are free on every paid plan, so you can include a product manager or finance partner without adding a seat.",
        ],
        cta: "Invite your team",
      },
    ],
  },
  {
    id: "inactivity_nudge",
    name: "Inactivity nudge",
    purpose:
      "Reopen the conversation when a customer has gone quiet before they quietly cancel.",
    trigger:
      "No customer reply, ticket update, or product activity for 14 days.",
    audience: "Customers with an active workspace",
    status: "paused",
    lastEdited: "2026-10-29T11:45:00Z",
    steps: [
      {
        id: "inactivity-1",
        label: "Email 1 · Check in",
        delay: "After 14 quiet days",
        subject: "Everything okay?",
        preheader: "No pressure — just checking whether Careloop is still useful.",
        body: [
          "Hi {{first_name}},",
          "We noticed your workspace has been quiet for a couple of weeks. That can mean the team is heads-down, or it can mean something is stuck.",
          "If it is the second one, reply with a sentence about what you were trying to do. We will point you to the right place or fix it ourselves.",
        ],
        cta: "Tell us what is stuck",
      },
      {
        id: "inactivity-2",
        label: "Email 2 · Shorter path back",
        delay: "7 days after email 1",
        subject: "A shorter path back into Careloop",
        preheader: "One inbox, one queue, one report — nothing else to set up.",
        body: [
          "Hi {{first_name}},",
          "If the full setup felt like too much, start smaller. Connect one inbox and leave everything else for later.",
          "The daily digest will still show you what came in, what is waiting, and what needs a reply. You can add routing and lifecycle email once the queue feels manageable.",
        ],
        cta: "Start with one inbox",
      },
    ],
  },
  {
    id: "feature_update",
    name: "Feature update",
    purpose:
      "Explain a shipped improvement in the context of a real support workflow.",
    trigger: "Manual send to a selected customer segment.",
    audience: "Active customers, last seen in 30 days",
    status: "draft",
    lastEdited: "2026-11-13T17:10:00Z",
    steps: [
      {
        id: "feature-1",
        label: "Email 1 · What changed",
        delay: "Manual send",
        subject: "Faster search, and a cleaner shared view",
        preheader: "Two changes that make the busiest part of the queue easier.",
        body: [
          "Hi {{first_name}},",
          "We shipped two changes this week that should make the day-to-day queue easier to run.",
          "Search now covers ticket descriptions and internal notes, not just conversation text. Shared views also remember the filters each teammate last used, so the queue opens where they left it.",
          "Both changes are live in your workspace today. No migration or setup is required.",
        ],
        cta: "See what changed",
      },
      {
        id: "feature-2",
        label: "Email 2 · Use case",
        delay: "3 days after email 1",
        subject: "One saved view for every queue",
        preheader: "A simple setup for teams that triage from the same inbox.",
        body: [
          "Hi {{first_name}},",
          "If several people share triage, saved views are the quickest way to stop the queue from becoming a group guess.",
          "Most teams keep three: unassigned and urgent, waiting on us, and waiting on the customer. Each view keeps its own filters and sort order.",
        ],
        cta: "Create a saved view",
      },
    ],
  },
  {
    id: "offboarding",
    name: "Offboarding",
    purpose:
      "Close the account clearly, hand over the data, and leave the door open.",
    trigger: "Subscription cancelled or workspace scheduled for deletion.",
    audience: "Churned customers",
    status: "live",
    lastEdited: "2026-09-18T09:30:00Z",
    steps: [
      {
        id: "offboarding-1",
        label: "Email 1 · Before you go",
        delay: "Sends immediately",
        subject: "Before you go",
        preheader: "Your export options and what happens to your workspace next.",
        body: [
          "Hi {{first_name}},",
          "Your Careloop subscription has been cancelled. The workspace remains available in read-only mode until {{access_end_date}}.",
          "You can export conversations, tickets, and customer records from Settings → Data before that date. We do not delete anything before the retention window in your agreement.",
        ],
        cta: "Export your data",
      },
      {
        id: "offboarding-2",
        label: "Email 2 · Data ready",
        delay: "7 days later",
        subject: "Your data export is ready",
        preheader: "A final copy of your workspace, plus the deletion timeline.",
        body: [
          "Hi {{first_name}},",
          "Your export is ready. The download link is valid for seven days and includes conversation history, support tickets, customer records, and lifecycle email events.",
          "If you requested deletion, the workspace and its backups will be removed according to the timeline confirmed by our support team. Reply to this email if you need that confirmation resent.",
        ],
        cta: "Download your export",
      },
    ],
  },
];

export const customerById = new Map(
  CUSTOMERS.map((customer) => [customer.id, customer]),
);

export const conversationById = new Map(
  CONVERSATIONS.map((conversation) => [conversation.id, conversation]),
);

export const ticketById = new Map(
  SUPPORT_TICKETS.map((ticket) => [ticket.id, ticket]),
);

export function messagesForConversation(conversationId: number) {
  return CONVERSATION_MESSAGES.filter(
    (message) => message.conversation_id === conversationId,
  );
}

export function conversationPreview(conversationId: number) {
  const firstCustomerMessage = CONVERSATION_MESSAGES.find(
    (message) =>
      message.conversation_id === conversationId && message.role === "customer",
  );
  return firstCustomerMessage?.content ?? "No messages in this conversation yet.";
}

export function ticketsForCustomer(customerId: number) {
  return SUPPORT_TICKETS.filter((ticket) => ticket.customer_id === customerId);
}

export function conversationsForCustomer(customerId: number) {
  return CONVERSATIONS.filter(
    (conversation) => conversation.customer_id === customerId,
  );
}

export function emailEventsForCustomer(customerId: number) {
  return EMAIL_EVENTS.filter((event) => event.customer_id === customerId);
}

export function customerActivity(customerId: number): CustomerActivity[] {
  const conversations = conversationsForCustomer(customerId).map(
    (conversation): CustomerActivity => ({
      id: `conversation-${conversation.id}`,
      kind: "conversation",
      title: `Conversation #${conversation.id}`,
      detail:
        conversation.status === "resolved"
          ? "Conversation resolved"
          : `Conversation ${CONVERSATION_STATUS_LABELS[conversation.status].toLowerCase()}`,
      at: conversation.updated_at,
    }),
  );

  const tickets = ticketsForCustomer(customerId).map(
    (ticket): CustomerActivity => ({
      id: `ticket-${ticket.id}`,
      kind: "ticket",
      title: TICKET_DETAILS[ticket.id]?.subject ?? `Ticket #${ticket.id}`,
      detail: `Ticket ${TICKET_STATUS_LABELS[ticket.status].toLowerCase()} · ${
        TICKET_PRIORITY_LABELS[ticket.priority]
      } priority`,
      at: TICKET_DETAILS[ticket.id]?.updated_at ?? ticket.created_at,
    }),
  );

  const emails = emailEventsForCustomer(customerId).map(
    (event): CustomerActivity => {
      const flow = EMAIL_FLOWS.find((item) => item.id === event.event_type);
      return {
        id: `email-${event.id}`,
        kind: "email",
        title: flow?.name ?? "Lifecycle email",
        detail: `Email ${event.status}`,
        at: event.created_at,
      };
    },
  );

  return [...conversations, ...tickets, ...emails]
    .sort((a, b) => b.at.localeCompare(a.at))
    .slice(0, 6);
}

export function recentWorkspaceActivity(limit = 6): Array<
  CustomerActivity & { customer: Customer }
> {
  const items: Array<CustomerActivity & { customer: Customer }> = [];

  CONVERSATIONS.forEach((conversation) => {
    const customer = customerById.get(conversation.customer_id);
    if (!customer) {
      return;
    }
    items.push({
      id: `conversation-${conversation.id}`,
      customer,
      kind: "conversation",
      title: `Conversation #${conversation.id}`,
      detail: `${customer.name} · ${
        CONVERSATION_STATUS_LABELS[conversation.status]
      }`,
      at: conversation.updated_at,
    });
  });

  SUPPORT_TICKETS.forEach((ticket) => {
    const customer = customerById.get(ticket.customer_id);
    if (!customer) {
      return;
    }
    items.push({
      id: `ticket-${ticket.id}`,
      customer,
      kind: "ticket",
      title: TICKET_DETAILS[ticket.id]?.subject ?? `Ticket #${ticket.id}`,
      detail: `${customer.name} · ${
        TICKET_PRIORITY_LABELS[ticket.priority]
      } priority`,
      at: ticket.created_at,
    });
  });

  EMAIL_EVENTS.forEach((event) => {
    const customer = customerById.get(event.customer_id);
    if (!customer) {
      return;
    }
    const flow = EMAIL_FLOWS.find((item) => item.id === event.event_type);
    items.push({
      id: `email-${event.id}`,
      customer,
      kind: "email",
      title: `${flow?.name ?? "Lifecycle"} email`,
      detail: `${customer.name} · ${event.status}`,
      at: event.created_at,
    });
  });

  return items.sort((a, b) => b.at.localeCompare(a.at)).slice(0, limit);
}

export const OVERVIEW_COUNTS = {
  customers: CUSTOMERS.length,
  activeConversations: CONVERSATIONS.filter(
    (conversation) => conversation.status !== "resolved",
  ).length,
  openConversations: CONVERSATIONS.filter(
    (conversation) => conversation.status === "open",
  ).length,
  waitingConversations: CONVERSATIONS.filter(
    (conversation) => conversation.status === "waiting",
  ).length,
  openTickets: SUPPORT_TICKETS.filter(
    (ticket) => ticket.status !== "resolved",
  ).length,
  urgentTickets: SUPPORT_TICKETS.filter(
    (ticket) =>
      ticket.status !== "resolved" &&
      (ticket.priority === "urgent" || ticket.priority === "high"),
  ).length,
  emailsSent: EMAIL_EVENTS.filter((event) => event.status !== "bounced").length,
  emailEvents: EMAIL_EVENTS.length,
};

export const CUSTOMER_STATUS_COUNTS = CUSTOMER_STATUS_ORDER.reduce(
  (counts, status) => {
    counts[status] = CUSTOMERS.filter(
      (customer) => customer.status === status,
    ).length;
    return counts;
  },
  {} as Record<CustomerStatus, number>,
);

export const CONVERSATION_STATUS_COUNTS = CONVERSATION_STATUS_ORDER.reduce(
  (counts, status) => {
    counts[status] = CONVERSATIONS.filter(
      (conversation) => conversation.status === status,
    ).length;
    return counts;
  },
  {} as Record<ConversationStatus, number>,
);
