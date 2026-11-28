# Careloop

Careloop is an AI-powered customer lifecycle and support platform. This repository
is the project monorepo. The frontend also contains **Flowbase**, a fictional
workflow-management SaaS product that serves as Careloop's demo environment.

## Repository layout

```
careloop/
├── frontend/          # Next.js Flowbase demo UI (App Router) + TypeScript + Tailwind CSS
├── backend/           # Python + FastAPI
├── infrastructure/    # Database operations and infrastructure docs
├── docs/              # Flowbase product knowledge base and engineering docs
├── docker-compose.yml # Local PostgreSQL service
├── .env.example       # Placeholder configuration variables
└── README.md
```

## Applications

| Application | Stack | Default URL |
| --- | --- | --- |
| `frontend` | Next.js 16, React 19, TypeScript, Tailwind CSS 4, App Router | http://localhost:3000 |
| `backend` | Python 3.12, FastAPI, Uvicorn | http://localhost:8000 |

The two applications are independent: each can be installed, run and deployed on
its own. They do not share a package manager or a build step.

## Flowbase demo product

Flowbase is the fictional workflow-management product that Careloop uses as its
demo environment. The product screens (projects, tasks, team, settings) are
frontend-only and use client-side sample data. The support chat at
`/dashboard/support` is the exception: it calls the Careloop backend.

The visual language is a warm paper palette, deep ink green, and a burnt-orange
accent, with Instrument Serif for display headings and Inter for interface text.
All icons are inline SVG components, and no additional UI or icon dependencies
were added.

### Routes

| Route | Description |
| --- | --- |
| `/` | Marketing landing page: hero, dashboard preview, features, how it works, pricing, CTA, footer |
| `/signup` | Signup form with local validation and a demo-mode confirmation |
| `/login` | Login form with local validation, demo-mode confirmation, and a password-reset notice |
| `/dashboard` | Demo workspace overview: stats, up-next tasks, project momentum, activity |
| `/dashboard/projects` | Project cards with search, status filters, progress, members, and task counts |
| `/dashboard/tasks` | Task table with search, project/assignee/status filters, inline status changes, and task creation |
| `/dashboard/team` | Member directory with workload, time zones, roles, and an invite form |
| `/dashboard/settings` | Workspace details, notification toggles, plan summary, and demo data reset |

### Demo interactions

- Sidebar navigation across all dashboard sections, with active state and a
  mobile drawer.
- Inline task status changes from the overview and tasks pages.
- Project search and status filtering.
- Task search and combined project, assignee, and status filtering.
- Task creation with title, project, assignee, priority, and due date validation.
- Team invite validation and confirmation.
- Workspace settings save, notification toggles, and a confirmed demo-data reset.
- Demo-data reset is also available from the dashboard banner.

### Demo data

The demo workspace is **Northwind Studio**, a six-person studio on a Team trial
with five projects and twenty-four tasks. All dashboard data lives in a client-side
React context so changes survive sidebar navigation. It is not persisted:

- Refreshing the page restores the original sample tasks and statuses.
- **Reset demo data** in the banner or settings restores the same seed.
- Signup, login, invites, and billing actions validate input but do not create
  accounts, send email, or charge anything.

The dashboard is labelled as demo data in the top bar and in a persistent banner.
No part of the demo should be treated as a real customer record.

### Product documentation

The Flowbase knowledge base lives in [`docs/flowbase/`](docs/flowbase/README.md):

- [Product overview](docs/flowbase/product-overview.md)
- [Features](docs/flowbase/features.md)
- [Pricing and plans](docs/flowbase/pricing.md)
- [Signup and onboarding](docs/flowbase/signup-onboarding.md)
- [Common questions](docs/flowbase/faq.md)
- [Troubleshooting](docs/flowbase/troubleshooting.md)
- [Account and billing](docs/flowbase/account-billing.md)

The documents are written as customer-facing product documentation and are
intended to seed Careloop's RAG knowledge base. Plans, limits, trial terms,
refund policy, support targets, and retention rules are consistent across all
seven documents.

## Prerequisites

- Node.js 20+ and npm
- Python 3.12+
- Docker Desktop (Windows/macOS) or Docker Engine with Compose (Linux)

## Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:3000.

Other scripts: `npm run build`, `npm run start`, `npm run lint`.

## Run the backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

- API root: http://localhost:8000/
- Health check: http://localhost:8000/health
- Interactive docs: http://localhost:8000/docs

## Run PostgreSQL

```bash
cp .env.example .env        # Windows PowerShell: Copy-Item .env.example .env
docker compose up -d
docker compose ps
```

The database listens on `localhost:${POSTGRES_PORT}` (default `5432`) with the
name, user and password from `.env`. Data is stored in the named Docker volume
`careloop-postgres-data` and survives container restarts.

```bash
docker compose stop         # stop, keep data
docker compose down         # remove container, keep data
docker compose down -v      # remove container AND delete data
```

See [infrastructure/README.md](infrastructure/README.md) for details and
troubleshooting.

## Run database migrations

The backend loads `DATABASE_URL` from the repository-root `.env` file, so start
PostgreSQL and apply migrations from the `backend/` directory:

```bash
cd backend
source .venv/bin/activate        # Windows: .venv\Scripts\Activate.ps1
alembic upgrade head             # apply pending migrations
alembic current                  # show the applied revision
alembic history                  # list migrations
alembic downgrade -1             # roll back one migration
```

To create a new migration after changing a model:

```bash
alembic revision --autogenerate -m "describe the change"
```

Use `127.0.0.1` rather than `localhost` in `DATABASE_URL` on Windows: the
PostgreSQL container publishes on IPv4, and some clients stall on `::1` first.

## API

The API listens on http://localhost:8000. Interactive OpenAPI docs are at `/docs`
and the schema at `/openapi.json`.

List endpoints are read-only, return JSON arrays ordered by `id` ascending, and
support offset pagination with `skip` (default `0`, minimum `0`) and `limit`
(default `50`, range `1`-`100`). Timestamps are ISO 8601 UTC.

### `GET /health`

Reports API and database availability separately. Returns `200` when both are
healthy and `503` when the database is unreachable.

```json
{"status": "ok", "api": "ok", "database": "ok"}
```

```json
{"status": "degraded", "api": "ok", "database": "unavailable"}
```

### `GET /api/v1/customers`

`skip` and `limit` pagination.

```json
[
  {
    "id": 1,
    "name": "Alice Anderson",
    "email": "alice@example.com",
    "status": "active",
    "created_at": "2026-11-01T09:30:00Z",
    "last_active_at": "2026-11-14T18:05:00Z"
  }
]
```

`last_active_at` may be `null`. Returns `[]` when no customers exist.

### `GET /api/v1/conversations`

```json
[
  {
    "id": 1,
    "customer_id": 1,
    "status": "open",
    "created_at": "2026-11-10T12:00:00Z",
    "updated_at": "2026-11-14T18:05:00Z"
  }
]
```

Returns `[]` when no conversations exist.

### `GET /api/v1/conversations/{conversation_id}`

Returns the conversation fields above plus a `customer` object matching the
customer response schema and a `messages` array ordered by `created_at` (ID is
used as a stable tie-breaker).

```json
{
  "id": 1,
  "customer_id": 1,
  "status": "open",
  "created_at": "2026-11-10T12:00:00Z",
  "updated_at": "2026-11-14T18:05:00Z",
  "customer": { "id": 1, "name": "Alice Anderson", "email": "alice@example.com", "status": "active", "created_at": "2026-11-01T09:30:00Z", "last_active_at": null },
  "messages": [
    { "id": 1, "conversation_id": 1, "role": "customer", "content": "Hello", "created_at": "2026-11-14T18:00:00Z" }
  ]
}
```

### `POST /api/v1/conversations/{conversation_id}/messages`

Creates and returns a persisted message (`201 Created`). Roles are `customer`,
`agent`, or `system`; `content` must not be empty. The conversation's
`updated_at` timestamp advances with a newly created message.

```json
{ "role": "customer", "content": "Hello" }
```

### `GET /api/v1/tickets`

```json
[
  {
    "id": 1,
    "customer_id": 1,
    "conversation_id": 1,
    "status": "open",
    "priority": "high",
    "created_at": "2026-11-12T08:15:00Z"
  }
]
```

`conversation_id` may be `null`. Returns `[]` when no tickets exist.

### `GET /api/v1/tickets/{ticket_id}`

Returns the ticket fields above plus a `customer` object matching the customer
response schema. A nullable `conversation_id` is preserved.

### `POST /api/v1/tickets`

Creates a ticket and returns the ticket with customer information (`201
Created`). `customer_id` must refer to an existing customer. `conversation_id`
may be omitted or `null`; if supplied, it must refer to a conversation owned by
that customer. Status values are `open`, `in_progress`, `waiting`, or
`resolved`. Priority values are `low`, `normal`, `high`, or `urgent`.

```json
{
  "customer_id": 1,
  "conversation_id": 1,
  "status": "open",
  "priority": "normal"
}
```

### Errors

Missing conversations, tickets, customers, or referenced conversations return
`404`. Invalid message roles, ticket status/priority values, and a ticket linked
to another customer's conversation return `422`. Invalid pagination values also
return `422` with FastAPI's standard validation body. If PostgreSQL is
unavailable, database-backed endpoints return `503`:

```json
{"detail": "Database unavailable"}
```

## Configuration

Copy `.env.example` to `.env` at the repository root and adjust the values as
needed. `.env` files are ignored by Git; never commit real secrets.

`docker compose` reads the `POSTGRES_*` values, and the backend and Alembic read
`DATABASE_URL` from the same file. Careloop Admin reads the FastAPI base URL from
`CARELOOP_API_URL` in `frontend/.env.local` (see `frontend/.env.example`). Next.js
proxies `/careloop-api/*` requests to this service so browser requests stay
same-origin. Set the variable before building and starting the frontend.

The Flowbase customer chat is available at `/dashboard/support`. It uses the
existing `POST /api/v1/answer` endpoint through that same proxy. Because the
Flowbase demo has no authenticated customer identity, configure
`NEXT_PUBLIC_FLOWBASE_DEMO_CUSTOMER_ID` in `frontend/.env.local` to an existing
Careloop customer ID (the example defaults to `1`). Set
`NEXT_PUBLIC_SUPPORT_AGENT_NAME` to the name customers see when an agent replies
from Careloop Admin (defaults to `Sam`). The chat retains its
conversation and pending idempotency key in local browser storage for continuity
and safe retries.

## Flowbase knowledge base

Task 1.9 adds a Markdown ingestion and vector retrieval foundation for the
documents in `docs/flowbase/`. Run database migrations before indexing:

```powershell
cd backend
..\.venv\Scripts\alembic.exe upgrade head
..\.venv\Scripts\python.exe -m app.services.knowledge.cli ingest
..\.venv\Scripts\python.exe -m app.services.knowledge.cli search "How much does the Team plan cost?" --top-k 5
```

The PostgreSQL service uses the `pgvector/pgvector:pg17` image and installs the
`vector` extension through the additive Alembic migration. Existing application
tables are preserved. Keep `EMBEDDING_DIMENSIONS=384` aligned with the migrated
vector column; changing vector dimensions requires a reviewed schema migration
and reindex.

Embedding configuration is read from the repository `.env` file or process
environment:

| Variable | Code fallback | Purpose |
| --- | --- | --- |
| `EMBEDDING_PROVIDER` | `openai-compatible` | `hashing` for offline development, or `openai-compatible` |
| `EMBEDDING_MODEL` | `all-minilm` | Provider model identifier |
| `EMBEDDING_API_KEY` | `ollama` | Local Ollama placeholder; remote providers require their secret |
| `EMBEDDING_BASE_URL` | `http://127.0.0.1:11434/v1` | OpenAI-compatible API base URL |
| `EMBEDDING_DIMENSIONS` | `384` | Vector width; must match the database schema |
| `KNOWLEDGE_CHUNK_SIZE` | `900` | Maximum characters per chunk |
| `KNOWLEDGE_CHUNK_OVERLAP` | `120` | Overlap characters between chunks |
| `KNOWLEDGE_RETRIEVAL_TOP_K` | `5` | Default number of retrieval results |

The deterministic hashing provider remains available for offline development,
but is not a semantic neural embedding model. The recommended local neural setup
uses Ollama's [`all-minilm`](https://ollama.com/library/all-minilm) model through
its OpenAI-compatible embedding endpoint;
the model's native output is 384 dimensions, matching the existing pgvector
column, as shown in its [model artifact metadata](https://ollama.com/library/all-minilm%3Av2/blobs/797b70c4edf8).
Start Ollama and fetch the model with `ollama pull all-minilm`, then set
`EMBEDDING_PROVIDER=openai-compatible`, `EMBEDDING_MODEL=all-minilm`,
`EMBEDDING_API_KEY=ollama` (a local placeholder ignored by Ollama),
`EMBEDDING_BASE_URL=http://127.0.0.1:11434/v1`, and
`EMBEDDING_DIMENSIONS=384`. The provider checks returned vector dimensions.
Reindex after changing the embedding model or provider; ingestion detects the
stored model metadata and replaces embeddings while preserving the documents and
chunk metadata. Provider failures abort and roll back the current ingestion
transaction. Search returns retrieved text and source metadata only. This
retrieval service does not generate answers; grounded answer generation and
escalation are provided by the support engine below.

## Careloop AI support engine

`POST /api/v1/answer` runs a LangGraph workflow over the existing PostgreSQL
conversation, message, ticket, and knowledge tables. The graph validates the
customer/conversation, loads the latest bounded history, retrieves chunks,
checks relevance, generates or returns a safe fallback, decides on escalation,
then commits the customer/assistant messages and any ticket together.

The repository `.env.example` and backend code defaults select local Ollama
`qwen3:4b` and local Ollama `all-minilm`; no cloud inference service or paid account is required
for the default development setup. `gemma3:4b` is an available local chat
alternative. Configure the chat completion provider in the root `.env`:

| Variable | Code fallback | Purpose |
| --- | --- | --- |
| `LLM_PROVIDER` | `ollama` | Local Ollama by default; other OpenAI-compatible providers remain optional |
| `LLM_MODEL` | `qwen3:4b` | Chat completion model identifier; `gemma3:4b` is a local alternative |
| `OLLAMA_API_KEY` | `ollama` | Local-only placeholder; never expose as a frontend variable |
| `LLM_API_KEY` | empty | Fallback secret for other OpenAI-compatible services |
| `LLM_BASE_URL` | `http://localhost:11434/v1` | OpenAI-compatible API root |
| `LLM_TIMEOUT_SECONDS` | `120` | Synchronous request timeout |
| `ANSWER_RELEVANCE_THRESHOLD` | `0.42` | Minimum retrieval score for generation |
| `CONVERSATION_HISTORY_LIMIT` | `12` | Maximum prior messages included in the model prompt |

The Ollama provider uses the existing OpenAI-compatible adapter and its
`max_tokens` request field. The default configuration targets only the local
Ollama endpoint at `http://localhost:11434/v1`; cloud providers remain optional
and are not contacted by the default setup. The adapter keeps any provider key
server-side. Local Ollama ignores the placeholder `OLLAMA_API_KEY=ollama`.

For a fresh local setup, install [Ollama](https://ollama.com/download), then
pull the models and prepare the environment:

```powershell
ollama pull qwen3:4b
ollama pull all-minilm
# Optional chat alternative:
ollama pull gemma3:4b
Copy-Item .env.example .env
```

Keep the local values `LLM_PROVIDER=ollama`, `LLM_MODEL=qwen3:4b`,
`LLM_BASE_URL=http://localhost:11434/v1`, `OLLAMA_API_KEY=ollama`,
`EMBEDDING_PROVIDER=openai-compatible`, `EMBEDDING_MODEL=all-minilm`,
`EMBEDDING_API_KEY=ollama`, `EMBEDDING_BASE_URL=http://127.0.0.1:11434/v1`,
and `EMBEDDING_DIMENSIONS=384`. Set `LLM_MODEL=gemma3:4b` to use the local
alternative. Do not put Ollama credentials in `NEXT_PUBLIC_*` variables.

Start the services in separate terminals:

```powershell
ollama serve
docker compose up -d postgres
cd backend
..\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

Then in another terminal start the Flowbase frontend:

```powershell
cd frontend
npm run dev
```

For live validation, start PostgreSQL, Ollama, FastAPI, and the frontend as
above. Check `GET /health`, then search and send a question to the local API:

```powershell
cd backend
..\.venv\Scripts\python.exe -m app.services.knowledge.cli search "How do I organize work into projects?" --top-k 5
```

Send a question to `POST /api/v1/answer` using an existing `customer_id` and
`conversation_id: null`; pass the returned conversation ID with follow-up
questions. Test unrelated questions and direct human-support requests to check
the fallback and escalation paths. Local inference has no per-token API charge;
resource use depends on your machine and the model downloaded. If you explicitly
configure a cloud provider, its pricing and data handling apply instead.

`POST /api/v1/answer` accepts:

```json
{
  "question": "How much does the Team plan cost?",
  "customer_id": 1,
  "conversation_id": null
}
```

An optional `Idempotency-Key` header makes client retries return the prior
answer without persisting a second message pair. Reusing a key with a different
customer, conversation, or question returns a conflict. Without a conversation
ID, the API creates a conversation. Existing conversation IDs must exist and
belong to the supplied customer.

Example response:

```json
{
  "answer": "The Team plan is $14 per user/month billed annually or $17 billed monthly.",
  "conversation_id": 12,
  "sources": [
    {"document": "pricing.md", "section": "Plan comparison"}
  ],
  "escalate": false,
  "escalation_reason": null,
  "handoff": null
}
```

While a person owns the conversation (an escalation ticket is open), `answer`
is `null`: the message is relayed to the human and no AI answer is generated.
`handoff` then carries the ticket state; see [Human handoff](#human-handoff).

The relevance score is computed by the retrieval service as `0.4 × cosine
similarity + 0.6 × lexical query-term coverage`; only chunks scoring at least
`ANSWER_RELEVANCE_THRESHOLD` are provided to the LLM and cited. With the default
threshold of `0.42`, a low or empty result skips generation and returns a
clearly worded insufficient-information response. This is a deterministic
retrieval gate, not a model confidence score. Adjust it against a labeled
question set before production use.

The LangGraph stages are `receive_query` → `load_context` →
`retrieve_documents` → `evaluate_relevance` → conditional `generate_answer` or
`fallback_answer`. Generation conditionally routes to `decide_escalation` on
success or `llm_failure_fallback` on provider errors; `decide_escalation`
conditionally routes to `create_escalation_ticket` or directly to persistence.
Conversation memory is loaded from PostgreSQL in ascending message order, capped to the latest 12
messages by default, and the new user/assistant pair is committed atomically.
The LangGraph state itself is request-scoped; PostgreSQL messages are the
durable memory. Stored agent messages are mapped to assistant turns, and system
messages are omitted from model history. History is additionally capped at 1,200
characters per message and 6,000 characters total, retaining the most recent
messages first.

Escalation rules:

- A direct request for a human or strong frustration opens a high-priority ticket.
- Sensitive/account-specific requests open a ticket if retrieved documentation
  is below threshold.
- A second consecutive failed attempt in the same recent conversation history
  opens a ticket for repeated insufficient knowledge, retrieval failures, or LLM
  failures. History is bounded by `CONVERSATION_HISTORY_LIMIT`.
- Urgent/security/fraud language raises priority to `urgent`.
- One unresolved AI escalation ticket is kept open per conversation. The ticket
  stores the escalation reason and a structured handoff brief (see
  [Human handoff](#human-handoff)).
- Failed answers are counted only since the last resolved handoff, so a chat a
  person handed back does not re-escalate on old failures.

Two additive migrations add nullable message idempotency/response metadata and
nullable escalation reason/summary ticket fields, plus a partial unique index
that prevents concurrent open AI escalation tickets for one conversation.
Existing message/ticket rows remain valid. Missing customer/conversation returns
`404`; ownership or request conflicts return `422`/`409`; database failures return `503`. Provider timeouts,
rate limits, and malformed responses return a safe service-unavailable answer;
repeated failures can escalate. A database failure aborts the transaction, so
the API does not claim a message or ticket was saved.

The `0.42` threshold has not been tuned against a labeled question set, so
treat it as a starting point. Prompt grounding and citations reduce unsupported
claims but do not guarantee that a generative model cannot hallucinate. The
customer chat UI is at `/dashboard/support` and escalation tickets appear in
`/admin/tickets`, where an agent can take over the same chat live (see
[Human handoff](#human-handoff)).

Example request with curl:

```bash
curl -X POST http://localhost:8000/api/v1/answer \
  -H "Content-Type: application/json" \
  -H "Idempotency-Key: demo-001" \
  -d '{"question": "How much does the Team plan cost?", "customer_id": 1, "conversation_id": null}'
```

### Model cost estimate

For GPT-6 Luna at standard rates of `$0.10 / 1M input tokens` and `$0.50 / 1M
output tokens`, an illustrative 4,000-token prompt plus 300-token answer costs
about `$0.00055 per response`, or `$0.55 per 1,000 responses`. This assumes one
completion per answer, no cache discounts, and excludes embedding fees, retries,
taxes, and provider-specific charges. Actual token usage depends on retrieved
chunk length and conversation history. Rates and model details should be checked
against the current [GPT-6 Luna model page](https://developers.openai.com/api/docs/models/gpt-6-luna)
and [API pricing](https://developers.openai.com/api/docs/pricing).

## Human handoff

Escalation is only half of a handoff. The other half is the person actually
showing up in the same chat, already knowing the story. Careloop closes that
loop end to end.

### What the customer sees

| State | Chat behaviour |
| --- | --- |
| Assistant | Grounded answers with sources. |
| Escalated, waiting | The assistant says it has passed the whole conversation to a person. A banner reads "You're next in line for a person… no need to repeat anything." Anything the customer types is **relayed to the human, not answered by the bot** (`answer: null`), and marked "Sent to the Flowbase team". |
| Agent joined | A system line ("Sam from the Flowbase team joined the chat. They've read everything above.") followed by the agent's replies in their own colour, with their name. The header switches to "You're chatting with Sam". |
| Resolved | A system line says Sam marked it resolved and the assistant is back. The next question goes to the assistant again, and failures from before the handoff no longer count toward re-escalation. |

The chat polls `GET /api/v1/conversations/{id}/updates` every 4 seconds while a
person owns the conversation, and once on page load so replies that arrived
while the tab was closed still appear.

### What the agent sees

`/admin/tickets` opens a **handoff brief** above the live transcript (which
refreshes every 4 seconds while the ticket is open):

- **Headline**: the escalation reason plus the latest message that actually
  describes the problem, so "this is ridiculous, get me a person" is skipped in
  favour of "I was charged twice".
- **Mood**: `calm`, `frustrated` or `urgent`, with the words that triggered it.
- **What they need**, **what the AI already tried** (each question with its
  outcome and the docs it cited), and the **latest message**.
- **Suggested next step**, specific to the escalation reason.
- **Suggested opening line**, which a button drops into the reply box, for
  example "Hi Priya, I'm picking this up from our assistant. I've read the
  whole conversation, so there's no need to repeat anything."

The brief is built deterministically from stored messages
(`backend/app/services/support/handoff.py`), so it is always there, costs no
tokens, and cannot leave something out because a model was talked out of it.
It is stored as JSON in `support_tickets.handoff_summary`; a plain-text version
stays in `conversation_summary` for older clients.

The agent's first reply moves the ticket from `open` to `in_progress`. A
customer reply moves a `waiting` ticket back to `in_progress`. Resolving posts
the closing system message exactly once.

### Endpoints

```bash
# Agent reply (author_name is what the customer sees)
curl -X POST http://localhost:8000/api/v1/conversations/12/messages \
  -H "Content-Type: application/json" \
  -d '{"role": "agent", "content": "Hi Priya, refunding the duplicate charge now.", "author_name": "Sam"}'

# Customer chat polling: agent/system messages after a cursor, plus handoff state
curl "http://localhost:8000/api/v1/conversations/12/updates?customer_id=1&after_id=0"

# Hand the chat back to the assistant
curl -X PATCH http://localhost:8000/api/v1/tickets/7 \
  -H "Content-Type: application/json" -d '{"status": "resolved"}'
```

`/updates` returns `404` when `customer_id` does not own the conversation, so
IDs cannot be probed. This is a demo-level check, not authentication.

```json
{
  "conversation_id": 12,
  "messages": [
    {"id": 76, "conversation_id": 12, "role": "system", "content": "Sam from the Flowbase team joined the chat. They've read everything above.", "created_at": "2026-11-28T16:34:34Z", "author_name": null},
    {"id": 77, "conversation_id": 12, "role": "agent", "content": "Hi Priya, refunding the duplicate charge now.", "created_at": "2026-11-28T16:34:34Z", "author_name": "Sam"}
  ],
  "handoff": {"ticket_id": 7, "status": "in_progress", "active": true, "agent_joined": true, "agent_name": "Sam"}
}
```

### Demo script

1. In `/dashboard/support`, ask a pricing question (the assistant answers with sources).
2. Type "This is ridiculous, I was charged twice. I want to talk to a person."
3. Keep typing ("invoice 1042"); note the bot stays quiet and the message is marked sent to the team.
4. In `/admin/tickets`, open the ticket: read the brief, click **Use as opening**, send.
5. Back in the chat, Sam joins and replies within a few seconds.
6. Mark the ticket resolved; the chat announces it and the assistant answers the next question.

## Lifecycle email engine

Four flows, one voice, one shared HTML layout. The copy lives in
`backend/app/services/email/flows.py`; every product claim in it matches
`docs/flowbase/`, the same content the chat cites. The emails are static
templates with a first-name merge field. No model call is made per email.

### Trigger logic

| Flow | Emails | Trigger | Fires from |
| --- | --- | --- | --- |
| Welcome series | 3 | Customer created (email 1), then day 2 and day 5 | `POST /api/v1/customers` for email 1; scheduled run for 2 and 3 |
| Inactivity nudge | 2 | No activity for 14 days; final nudge 7 days later if still quiet | Scheduled run |
| Feature update | 1 | Manual send, once per campaign key, to customers active in the last 30 days | `POST /api/v1/emails/feature-update` |
| Offboarding | 2 | Status changes to `churned` (email 1), then 7 days later | `PATCH /api/v1/customers/{id}` for email 1; scheduled run for 2 |

Rules that apply to every flow:

- **No duplicates.** Each email has a unique `dedupe_key` in `email_events`
  (for example `welcome:12:welcome-2`). The key is claimed in the database
  before delivery, so overlapping runs and retries cannot send a second copy.
- **Suppression.** Only `trialing` and `active` customers get welcome, nudge and
  feature emails. `churned` customers get offboarding only. `inactive` customers
  get nothing.
- **Welcome window.** Welcome steps only apply to customers created in the last
  14 days, so existing accounts are not backfilled.
- **Quiet periods.** Activity is `last_active_at` (falling back to `created_at`).
  It advances when the customer chats with support or when
  `PATCH /api/v1/customers/{id}` sends `{"touch_activity": true}`. The nudge
  dedupe key includes the date activity stopped, so a customer who returns and
  goes quiet again gets a fresh pair of nudges, and never more than two per
  period.

The same rules are returned by `GET /api/v1/emails/flows` and shown on
`/admin/emails`.

### Scheduled run

Run the sweep from cron or Task Scheduler. Hourly is enough.

```powershell
cd backend
..\.venv\Scripts\python.exe -m app.services.email.cli run --dry-run   # list what is due
..\.venv\Scripts\python.exe -m app.services.email.cli run             # send it
..\.venv\Scripts\python.exe -m app.services.email.cli feature-update friday-summary
```

### Delivery

| Variable | Default | Purpose |
| --- | --- | --- |
| `EMAIL_TRANSPORT` | `outbox` | `outbox` records each email with status `logged` and sends nothing. `smtp` delivers. |
| `EMAIL_FROM` | `Flowbase <hello@flowbase.app>` | From header |
| `APP_BASE_URL` | `http://localhost:3000` | Base for button links |
| `SMTP_HOST` / `SMTP_PORT` | `localhost` / `1025` | SMTP server (defaults suit a local catcher such as Mailpit) |
| `SMTP_USERNAME` / `SMTP_PASSWORD` | empty | Optional login |
| `SMTP_STARTTLS` | `false` | Set `true` for providers that require STARTTLS |

Event statuses are `logged` (outbox), `sent` (SMTP accepted) and `failed`
(SMTP rejected or unreachable). A failed email keeps its dedupe key and is not
retried automatically. Opens, clicks, bounces and unsubscribes are not tracked.

### Endpoints

```bash
# Every flow with trigger logic, final copy and sent count
curl http://localhost:8000/api/v1/emails/flows

# One email rendered exactly as sent (optionally for a real customer)
curl "http://localhost:8000/api/v1/emails/flows/welcome/steps/welcome-1/preview?customer_id=1"

# Create a customer; welcome email 1 is sent in the same request
curl -X POST http://localhost:8000/api/v1/customers \
  -H "Content-Type: application/json" \
  -d '{"name": "Asha Rao", "email": "asha@example.com", "status": "trialing"}'

# See what the scheduled run would send, then send it
curl -X POST http://localhost:8000/api/v1/emails/run \
  -H "Content-Type: application/json" -d '{"dry_run": true}'
curl -X POST http://localhost:8000/api/v1/emails/run

# Churn a customer; the cancellation email is sent in the same request
curl -X PATCH http://localhost:8000/api/v1/customers/1 \
  -H "Content-Type: application/json" -d '{"status": "churned"}'

# Manual feature update, once per campaign key
curl -X POST http://localhost:8000/api/v1/emails/feature-update \
  -H "Content-Type: application/json" -d '{"campaign_key": "friday-summary"}'

# Sent log, newest first
curl http://localhost:8000/api/v1/emails/events
```

`POST /api/v1/emails/run` also accepts `"now": "2026-12-10T00:00:00Z"` to
evaluate triggers as if it were a later date. This is a demo aid for showing the
day-2, day-5 and 14-day rules without waiting.

### Cost per email

Emails are templates, so there is no model cost per email. The only per-email
cost is delivery, which is whatever your SMTP provider charges. With the default
`outbox` transport nothing is sent and the cost is zero.

### Where this would break first

- **Local model speed.** `qwen3:4b` on a laptop answers one chat at a time. A
  second simultaneous customer waits; a handful will hit the 120-second timeout.
- **Escalation by word list.** Frustration and human-request detection are
  regular expressions. Sarcasm, typos and other languages slip through, and
  "I'm not angry, just curious" escalates.
- **Untuned relevance threshold.** `0.42` is a guess. Too high and the bot says
  "I don't know" to answerable questions; too low and it answers from weak
  matches.
- **Email sweep in one process.** The run loads every engaged customer into
  memory and sends serially. It is fine for thousands of customers, not
  hundreds of thousands, and a slow SMTP server stalls the whole run.
- **No unsubscribe or bounce handling.** Required before sending to real
  customers.
- **No authentication.** Every endpoint, including the email triggers, is open.

## Careloop Admin

Careloop Admin is the separate frontend experience under `/admin`:

- `/admin` — database-backed overview counts and recent records
- `/admin/customers` — customer directory, lifecycle filters and customer detail
- `/admin/conversations` — conversation records, status filters and available details
- `/admin/tickets` — support tickets, priority/status filters and ticket detail
- `/admin/emails` — live lifecycle flows, trigger logic, backend-rendered previews, sent log, and run-trigger buttons
- `/admin/settings` — local settings preview and integration placeholders

Customers, conversations, tickets and overview data load from the list APIs.
The ticket drawer loads the handoff brief and the live conversation transcript,
and agents reply from it. Ticket descriptions and timelines are not represented
by the current backend APIs.

## Scope

Included:

- Monorepo directory structure
- Next.js frontend with TypeScript, Tailwind CSS and the App Router
- Flowbase demo product UI: landing page, auth screens, interactive dashboard
- Flowbase product documentation for the Careloop knowledge base
- FastAPI backend with a health endpoint
- PostgreSQL container with persistent storage and a health check
- SQLAlchemy 2.0 models and an initial Alembic migration
- Read API endpoints for customers, conversations and support tickets
- Conversation detail and message creation endpoints
- Support ticket detail and creation endpoints
- LangGraph AI support endpoint with grounded answers, conversation memory and ticket escalation
- Lifecycle email engine: four flows with event, scheduled and manual triggers, an outbox, and optional SMTP delivery
- Customer create and update endpoints that fire welcome and offboarding emails
- Database-aware health check
- Root README, `.gitignore` and `.env.example`

Intentionally not included yet: real authentication or session handling,
frontend persistence, general update/delete endpoints, email open/bounce
tracking and unsubscribe handling, and other business features. The applications are not containerized.
