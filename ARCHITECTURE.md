# Architecture & decisions

**Careloop · YARC Builder Fellowship · Track 05 — Support (Tech)**

---

## What this is

Careloop is an AI-powered customer lifecycle and support platform built around
a fictional SaaS product called Flowbase. The two applications — a Next.js
frontend and a FastAPI backend — share a PostgreSQL database and are designed to
run entirely on a developer laptop with no cloud accounts required.

---

## Repository layout

```
careloop/
├── frontend/          # Next.js 16 · React 19 · TypeScript · Tailwind CSS 4
├── backend/           # Python 3.12 · FastAPI · LangGraph · SQLAlchemy 2
├── docs/flowbase/     # RAG knowledge base (seven Markdown product docs)
├── infrastructure/    # DB operations and troubleshooting notes
├── docker-compose.yml # PostgreSQL via pgvector/pgvector:pg17
└── .env.example
```

---

## Stack choices

### Why FastAPI + LangGraph, not a hosted AI platform

The brief asks for full disclosure on models and cost. Using a local stack
(Ollama `qwen3:4b` + `all-minilm`) means every component is inspectable and the
per-response cost is $0. LangGraph gives explicit, testable nodes rather than a
black-box chain: you can read the graph, mock any node, and unit-test each
decision in isolation.

### Why PostgreSQL + pgvector, not a dedicated vector store

The conversation history, tickets, customers, and email events all live in
Postgres already. Adding `pgvector` keeps the retrieval query co-located with
the rest of the data, so a single transaction can commit the retrieved answer,
the new message, and any escalation ticket atomically. A separate vector store
would require a two-phase write with no easy rollback.

### Why Next.js App Router with a `/careloop-api/*` rewrite proxy

The frontend runs on `localhost:3000` and the backend on `:8000`. Rather than
configure CORS or expose the backend directly to the browser, a Next.js rewrite
maps `/careloop-api/*` → `http://localhost:8000/*`. This keeps every fetch
same-origin in the browser, makes the API URL a single config variable
(`CARELOOP_API_URL` in `frontend/.env.local`), and means the production path
(put a real reverse-proxy in front) requires no frontend code change.

---

## The grounded chat pipeline

```
POST /api/v1/answer
        │
        ▼
  receive_query          validate customer + conversation; load bounded history
        │
        ▼
  load_context           attach customer record
        │
        ▼
  retrieve_documents     all-minilm embeddings → pgvector ANN search
        │                score = 0.4 × cosine + 0.6 × lexical term coverage
        ▼
  evaluate_relevance     score ≥ 0.42?
       / \
      /   \
fallback   generate_answer   qwen3:4b with grounded prompt + source citations
      \   /
       \ /
  decide_escalation      regex rules (see below)
       / \
      /   \
ticket    persist         commit messages + ticket in one transaction
```

**Retrieval score formula.** Pure cosine similarity rewards semantic closeness
but misses exact product terms like "Team plan" or "Starter". The 60/40
lexical/semantic blend keeps precision high for product-specific questions
without losing recall on paraphrased ones.

**Relevance threshold (0.42).** Below this, the bot says "I don't have enough
information" rather than hallucinating. The value is a starting point; tune it
against a labeled question set before production use.

**Conversation memory.** The last 12 messages are loaded from Postgres in
ascending order, capped further at 1,200 characters per message and 6,000 total.
The LangGraph state is request-scoped; Postgres messages are the durable store.
This means the memory survives server restarts and horizontal scaling without
any external session store.

---

## Escalation rules

Escalation is deterministic regex, not a model judgment call. This was a
deliberate choice: a model deciding whether to escalate is slower, costs tokens,
and can be talked out of it. Regex fires consistently.

| Pattern | Priority |
|---|---|
| "speak to a human", "real person", "agent", etc. | high |
| Strong frustration words ("furious", "unacceptable", etc.) | high |
| Urgent/security/fraud language | urgent |
| Account-specific request + retrieval below threshold | high |
| Second consecutive failed answer in conversation history | high |

One open AI escalation ticket per conversation is enforced by a partial unique
index (`WHERE escalation_reason IS NOT NULL AND status IN ('open', 'in_progress', 'waiting')`),
so a noisy customer cannot flood the queue.

The ticket stores, at escalation time:
- `escalation_reason`: a machine-readable label (`explicit_human_request`, etc.)
- `handoff_summary`: a structured brief (JSON) with the headline, mood and the
  words that set it, what the AI already tried and with which sources, the
  latest message, a reason-specific next step, and a suggested opening line.
- `conversation_summary`: the same brief as plain text, for older clients.

The brief is built without a model call. It always exists, even when the LLM is
down, it adds no latency or tokens to the escalation, and it cannot omit a
failed attempt because a model chose to. The trade-off is that it quotes
rather than paraphrases. An LLM-written one-line summary could sit on top later,
with this one as the fallback.

---

## Human handoff: one chat, two sides

Escalation alone would leave the customer talking to a bot that has already
given up. So when an escalation ticket is open, the conversation **belongs to a
person**:

```
customer message ──► POST /answer ──► load_context
                                          │ open escalation ticket?
                               yes ◄──────┴──────► no: normal RAG pipeline
                                │
                         handoff_relay: store message, answer = null,
                         return handoff state (bot stays quiet)

agent reply ──► POST /conversations/{id}/messages (role agent, author_name)
                 first reply: system "Sam joined" + ticket open → in_progress

customer chat ──► GET /conversations/{id}/updates?after_id=N   (every 4 s)
                 agent/system messages + {status, agent_joined, agent_name}

PATCH /tickets/{id} status=resolved ──► system "Sam marked this resolved"
                 next customer message goes to the assistant again
```

Decisions:

- **Relay as a graph branch, not a separate endpoint.** The widget keeps one
  send path, and idempotency keys work the same in both modes.
- **Polling, not WebSockets.** A 4-second poll runs only while a person owns
  the chat (plus once on load). It is stateless behind any proxy and needs no
  extra infrastructure. At around 1,000 concurrent handoffs that is about 250
  cheap indexed reads a second; past that, move to SSE.
- **The cursor is the message ID**, not a timestamp. SQLite and Postgres store
  timestamps at different precision; IDs are monotonic in both.
- **Agent replies carry the ticket ID in metadata**, so "has an agent joined
  *this* handoff" is exact even when a conversation escalates twice.
- **Failure counting resets at each resolution**, so a chat handed back to the
  assistant doesn't re-escalate on failures from before the handoff.
- **`/updates` checks `customer_id` ownership** and answers 404 on a mismatch.
  That stops casual ID probing, but it is not authentication (see below).

In the drawer, the agent sees the brief first, then the live transcript, then
a reply box prefilled by **Use as opening**. Their first reply claims the
ticket. The customer is never asked to repeat anything because the agent
starts out knowing more than the customer has typed in the last minute.

---

## Lifecycle email engine

Emails are static templates — no model call per email, so delivery cost is
whatever your SMTP provider charges (zero with the default `outbox` transport).

**Deduplication.** Every email has a `dedupe_key` claimed in `email_events`
before delivery. The key is a stable function of customer ID, flow, step, and
(for nudges) the date activity stopped. Overlapping cron runs and manual
retriggers are safe.

**Trigger integration.** Welcome email 1 and offboarding email 1 fire inside
the same HTTP request that creates or churns the customer. Steps 2+ are picked
up by the scheduled sweep. This means no message is lost if the scheduler is
delayed, but the first email is never delayed by a cron window.

**Four flows, documented trigger logic.** Every flow exposes its `trigger_kind`
and `trigger_logic` fields from `GET /api/v1/emails/flows`, so the admin UI can
show the exact rule without hardcoding it in the frontend.

---

## Testing approach

All tests run against an in-memory SQLite database with no network dependencies:

```bash
DATABASE_URL=sqlite:// python -m unittest discover -s tests
```

LangGraph nodes that call Ollama are tested with `unittest.mock.patch` so the
suite passes offline. The email engine tests use a fixed `now` parameter to
verify day-2, day-5, and 14-day rules deterministically without sleeping.

**62 tests** cover: knowledge retrieval, support workflow nodes, email engine
trigger logic and deduplication, conversation/ticket CRUD, and the PATCH ticket
endpoint including partial updates and 404 handling, and the full human
handoff loop (escalate, relay, agent joins, poll, resolve, assistant resumes).

---

## Where this breaks first

1. **Local model throughput.** `qwen3:4b` on a laptop handles one request at a
   time. A second concurrent customer waits; a handful will hit the 120-second
   timeout. Solution: a GPU server or a cloud provider swap.

2. **Regex escalation.** Sarcasm, typos, and non-English text slip through.
   "I'm not angry, just curious about cancellation" escalates. Solution: a
   classifier fine-tuned on support transcripts.

3. **Untuned relevance threshold.** `0.42` is a starting estimate. Too high →
   the bot says "I don't know" to answerable questions. Too low → it answers
   from weak matches. Solution: label a question set, plot precision/recall, pick
   the knee.

4. **Email sweep in one process.** The run loads every engaged customer into
   memory and sends serially. Fine for thousands, not hundreds of thousands.
   Solution: cursor-based pagination + a task queue.

5. **No authentication.** Every endpoint is open. The email triggers and the
   PATCH ticket endpoint are especially exposed. Solution: API keys or OAuth
   before any public deployment.

6. **No unsubscribe or bounce handling.** Legally required before sending to
   real customers in most jurisdictions.

---

## What a production path looks like

| Concern | Current | Production |
|---|---|---|
| Inference | Local Ollama `qwen3:4b` | Any OpenAI-compatible endpoint; swap `LLM_BASE_URL` and `LLM_MODEL` |
| Embeddings | Local Ollama `all-minilm` | Same swap; reindex after model change |
| Auth | None | API keys on the backend; NextAuth or Clerk on the frontend |
| Email | Outbox (logged only) | Set `EMAIL_TRANSPORT=smtp` + provider credentials |
| Scheduler | Manual CLI | Cron job or cloud scheduler calling `POST /api/v1/emails/run` |
| Scaling | Single process | Stateless FastAPI → horizontal; Postgres connection pool |
| Containers | None | Add `Dockerfile` per service; extend `docker-compose.yml` |
