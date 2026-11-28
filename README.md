# Careloop

AI support for **Flowbase**, a fake workflow SaaS: grounded chat, lifecycle emails, and handoff to a human, all in one system.

Design decisions and trade-offs: [ARCHITECTURE.md](ARCHITECTURE.md).

## What it does

- **Grounded chat:** answers only from the Flowbase docs and shows its sources. When the docs don't cover a question it says so instead of guessing. It remembers the conversation.
- **Escalation:** hands off when the customer asks for a person, uses frustration words, stays negative for two messages, needs an account change, or gets two failed answers in a row.
- **Human handoff:** once escalated the bot goes quiet and messages go to the agent. The agent sees a brief (issue, mood, what the AI tried, next step) and replies live in the same chat. Resolving hands the chat back to the bot.
- **Lifecycle emails:** welcome (3), inactivity nudge (2), feature update (1) and offboarding (2), with final copy, documented triggers and signed unsubscribe links.
- **Admin:** a ticket queue with the handoff brief and live transcript, plus an email center showing every email in every flow.

## Stack

| Part | Tech |
| --- | --- |
| Frontend | Next.js 16, React 19, Tailwind 4 (`frontend/`) |
| Backend | FastAPI, LangGraph, SQLAlchemy, Alembic (`backend/`) |
| Data | PostgreSQL 17 + pgvector (Docker) |
| Models | Local Ollama: `qwen3:4b` (chat) and `all-minilm` (embeddings). No API keys needed. |

## Run it

Needs Node 20+, Python 3.12+, Docker and [Ollama](https://ollama.com/download).

```powershell
Copy-Item .env.example .env
docker compose up -d
ollama pull qwen3:4b
ollama pull all-minilm
```

Backend (from `backend/`):

```powershell
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
alembic upgrade head
python -m app.services.knowledge.cli ingest
uvicorn app.main:app --reload
```

Create a demo customer:

```powershell
curl.exe -X POST http://localhost:8000/api/v1/customers -H "Content-Type: application/json" -d '{\"name\": \"Priya Raman\", \"email\": \"priya@example.com\", \"status\": \"active\"}'
```

Frontend (from `frontend/`): copy `.env.example` to `.env.local`, set `NEXT_PUBLIC_FLOWBASE_DEMO_CUSTOMER_ID` to that customer's ID, then:

```powershell
npm install
npm run dev
```

| URL | What |
| --- | --- |
| http://localhost:3000/dashboard/support | Customer chat |
| http://localhost:3000/admin/tickets | Agent queue and handoff |
| http://localhost:3000/admin/emails | Every email in every flow |
| http://localhost:8000/docs | API docs |

Tests: `cd backend; $env:DATABASE_URL="sqlite://"; python -m unittest discover -s tests` (81 tests).

## Demo in 2 minutes

1. In the chat, ask "How much does the Team plan cost?" You get an answer with sources.
2. Type "This is ridiculous, I was charged twice. I want to talk to a person." The chat is handed to a person.
3. Send another message. The bot stays quiet and the message is marked "Sent to the Flowbase team".
4. In `/admin/tickets`, open the ticket, read the brief, click **Use as opening** and send.
5. Back in the chat, Sam joins and replies. Mark the ticket resolved and the bot takes over again.

## API

```bash
curl -X POST http://localhost:8000/api/v1/answer \
  -H "Content-Type: application/json" \
  -d '{"question": "How much does the Team plan cost?", "customer_id": 1, "conversation_id": null}'
```

```json
{
  "answer": "The Team plan is $14 per user/month billed annually or $17 billed monthly.",
  "conversation_id": 12,
  "sources": [{"document": "pricing.md", "section": "Plan comparison"}],
  "escalate": false,
  "escalation_reason": null,
  "handoff": null
}
```

`answer` is `null` while a person owns the chat, because the message went to them. Other endpoints:

| Endpoint | Use |
| --- | --- |
| `GET /api/v1/conversations/{id}/updates?customer_id=&after_id=` | Chat polls for agent replies and handoff state |
| `POST /api/v1/conversations/{id}/messages` | Agent reply (`role: agent`, `author_name`) |
| `PATCH /api/v1/tickets/{id}` | Change status; `resolved` hands the chat back to the bot |
| `GET /api/v1/emails/flows` | Flows, triggers and copy |
| `POST /api/v1/emails/run` | Send due emails (run from cron) |
| `POST /api/v1/emails/unsubscribe` | Signed unsubscribe |

## Escalation rules

| Trigger | Priority |
| --- | --- |
| Asks for a human | high |
| Frustration words ("ridiculous", "fed up") | high |
| Two clearly negative messages in a row (sentiment score) | high |
| Account change with no matching docs | high |
| Second failed answer in a row | high |
| Security / fraud / chargeback words | urgent |

These are rules, not a model, so the bot can't be talked out of escalating. Each conversation has at most one open ticket.

## Email flows

| Flow | Emails | Trigger |
| --- | --- | --- |
| Welcome | 3 | Signup, then day 2 and day 5 |
| Inactivity nudge | 2 | 14 days quiet, then 7 days later |
| Feature update | 1 | Manual, to customers active in the last 30 days |
| Offboarding | 2 | Status set to churned, then 7 days later |

Every email has a dedupe key, so retries never double-send. The sweep processes customers in batches of 500. Unsubscribing stops everything except the two account emails ("workspace ready", "you're cancelled").

## Cost

| | Per answer (typical to worst case) | Per 100k answers |
| --- | --- | --- |
| Local `qwen3:4b` | $0 | $0 (you pay for the machine) |
| Claude Haiku 5.5 ($0.10 / $0.50 per 1M tokens) | $0.00024 to $0.00047 | $24 to $47 |
| Claude Sonnet 5.5 ($2 / $10 per 1M tokens) | $0.0048 to $0.0093 | $480 to $930 |

Token budget from the code's caps: about 1,400 input and 200 output tokens typical, 2,900 and 350 at most. Escalations, relayed messages and "I don't know" replies make no model call. Emails make no model call either; delivery is about $0.16 per 1,000 on Amazon SES. Prices are as of November 2026.

## Security

Staff endpoints need `CARELOOP_ADMIN_API_KEY`. `/admin` asks for a sign-in when `CARELOOP_ADMIN_PASSWORD` is set, and the Next.js proxy adds the key server-side so it never reaches the browser. Chat, reply polling and unsubscribe stay public. With nothing set, it's open for local development.

## Where it breaks first

1. The local model answers one chat at a time. Fix: a hosted model.
2. The chat uses a demo customer ID, not a real login.
3. The 0.42 relevance threshold isn't tuned on labelled questions.
4. The rules and sentiment scoring are English-only.
5. Staff share one password, with no per-agent accounts.
6. Emails send one at a time, with no bounce handling.
7. Agent replies arrive by polling every 4s, fine up to about 1k live handoffs.

## Repo layout

```
frontend/        Flowbase product, chat widget, Careloop Admin
backend/         API, LangGraph workflow, email engine, tests
docs/flowbase/   Product docs the chat answers from
infrastructure/  Database notes
```
