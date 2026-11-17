# Infrastructure

Local infrastructure for Careloop. Currently this covers the PostgreSQL database
used during development, defined in the root [`docker-compose.yml`](../docker-compose.yml).
Database models and migrations live in `backend/` and are applied with Alembic;
see the root [README](../README.md#run-database-migrations).

## Database migrations

The initial schema is created by Alembic (not by Docker). With the container
healthy:

```bash
cd backend
source .venv/bin/activate
alembic upgrade head
```

Check the applied revision with `alembic current` and inspect tables with:

```bash
docker compose exec postgres psql -U careloop -d careloop -c "\dt"
```

For Windows, use `127.0.0.1` in `DATABASE_URL` instead of `localhost` to avoid
IPv6 connection stalls.

## What the service provides

- **Image:** `postgres:17-alpine`
- **Container:** `careloop-postgres`
- **Port:** `127.0.0.1:${POSTGRES_PORT}` on the host, mapped to `5432` in the container
- **Volume:** `careloop-postgres-data` mounted at `/var/lib/postgresql/data`
- **Health check:** `pg_isready` against the configured database and user
- **Restart policy:** `unless-stopped` (starts with Docker, stays down after a manual stop)

The port is bound to `127.0.0.1` so the development database is not reachable
from other machines on the network.

## Configuration

All values come from the root `.env` file (Docker Compose loads it automatically):

| Variable | Default | Purpose |
| --- | --- | --- |
| `POSTGRES_DB` | `careloop` | Database created on first start |
| `POSTGRES_USER` | `careloop` | Superuser created on first start |
| `POSTGRES_PASSWORD` | *(required)* | Password for that user |
| `POSTGRES_PORT` | `5432` | Host port exposed by the container |

`POSTGRES_PASSWORD` is required: Compose refuses to start without it. Set the
values once at the repository root:

```bash
cp .env.example .env
# Windows PowerShell: Copy-Item .env.example .env
```

Then edit `.env` and replace the placeholder password. `.env` is ignored by Git.

> `POSTGRES_*` values are only applied when the data volume is first created.
> Changing them later does not alter an existing database; see
> [Reset the database](#reset-the-database).

## Start

From the repository root:

```bash
docker compose up -d
```

Check status and wait for `healthy`:

```bash
docker compose ps
docker inspect --format "{{.State.Health.Status}}" careloop-postgres
```

Follow logs if it does not become healthy:

```bash
docker compose logs -f postgres
```

## Verify connectivity

Run `pg_isready` inside the container:

```bash
docker compose exec postgres pg_isready -U careloop -d careloop
```

Expected output: `/var/run/postgresql:5432 - accepting connections`.

Run a query with `psql`:

```bash
docker compose exec postgres psql -U careloop -d careloop -c "SELECT version();"
```

Connect from the host with a local `psql` client (optional):

```bash
psql "postgresql://careloop:<password>@localhost:5432/careloop"
```

Connection settings for GUI clients (pgAdmin, DBeaver, TablePlus):

| Field | Value |
| --- | --- |
| Host | `localhost` |
| Port | value of `POSTGRES_PORT` (default `5432`) |
| Database | value of `POSTGRES_DB` |
| User | value of `POSTGRES_USER` |
| Password | value of `POSTGRES_PASSWORD` |

## Stop

```bash
docker compose stop       # stop the container, keep it and its data
docker compose down       # stop and remove the container, keep the volume
```

Data remains in the `careloop-postgres-data` volume across stops, restarts and
`down`. To start again, run `docker compose up -d`.

## Persistence

The named volume `careloop-postgres-data` is the only source of truth for data.
Removing the container does not remove it.

Inspect the volume:

```bash
docker volume ls | findstr careloop     # Windows
docker volume inspect careloop-postgres-data
```

### Reset the database

This permanently deletes all local data:

```bash
docker compose down -v
docker compose up -d
```

The next start re-creates the database using the current `POSTGRES_*` values.

## Troubleshooting

### `failed to connect to the docker API ... dockerDesktopLinuxEngine`

Docker Desktop is not running. Start it from the Start menu or:

```powershell
Start-Process "C:\Program Files\Docker\Docker\Docker Desktop.exe"
```

Wait until the whale icon shows "Engine running", then retry. Confirm with
`docker info`.

### `Set POSTGRES_PASSWORD in the root .env file`

There is no `.env` at the repository root, or the variable is missing/empty.
Create it from `.env.example` and set a password. Compose only reads `.env` from
the directory where the command runs, so run commands from the repository root
or pass `--env-file .env`.

### Port already in use

If startup fails with `bind: address failed to bind port ... 5432`, something
else is using the port (often a locally installed PostgreSQL). Either stop that
service or change `POSTGRES_PORT` in `.env`, for example:

```dotenv
POSTGRES_PORT=5433
```

Then update the host side of `DATABASE_URL` in your notes and run
`docker compose up -d` again.

### Container is `unhealthy`

```bash
docker compose logs postgres
docker compose exec postgres pg_isready -U careloop -d careloop
```

Common causes:

- The container is still initializing on first start; the health check has a
  15-second grace period. Wait and re-check `docker compose ps`.
- `POSTGRES_PASSWORD` changed after the volume was created, so the existing
  database still has the old password. Restore the old value or reset the
  database with `docker compose down -v`.

### Authentication failed for user

The password is baked into the database when the volume is first initialized.
Changing `POSTGRES_PASSWORD` in `.env` afterwards has no effect on existing data.
Reuse the original password or reset the volume.

### Windows line-ending or encoding issues in `.env`

Compose can misread `.env` files saved with a UTF-8 BOM or CRLF. Save `.env` as
UTF-8 without BOM and with LF line endings if values look mangled.

### Slow first start on Windows

The first run pulls the image and initializes the data directory, which can take
a minute or two. Subsequent starts are much faster.

### WSL / disk space

Docker Desktop stores the volume inside its WSL virtual disk. If Docker reports
I/O errors, check free disk space and restart Docker Desktop.

## Security notes

- `.env` is git-ignored; only `.env.example` with placeholders is committed.
- The port is bound to `127.0.0.1`, not `0.0.0.0`.
- These credentials are for local development only. Use a secret manager and
  managed PostgreSQL for any deployed environment.
