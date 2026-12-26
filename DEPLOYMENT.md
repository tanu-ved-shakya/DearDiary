# DearDiary deployment guide

This guide deploys the Express application (serving both the frontend and REST
API) to Render using the repository's Dockerfile. Redis caching and the BullMQ
emotion-analysis worker remain intact in the codebase behind `REDIS_ENABLED`
so you can deploy the app now and enable background processing later without
code changes.

## Prerequisites

- A GitHub repository connected to Render.
- A MongoDB Atlas cluster with a database user and an IP access rule that
  allows the Render service to connect.
- Production values for every required secret. Never commit `.env` or copy
  production values into `.env.example`.

Required application variables (Phase 1 — frontend + backend):

| Variable | Purpose |
| --- | --- |
| `PORT` | Render supplies this automatically; local default is `5000`. |
| `MONGO_URI` | MongoDB Atlas connection string. |
| `JWT_SECRET` | Long, random signing secret. |
| `GEMINI_API_KEY` | Google Gemini API key. |
| `REDIS_ENABLED` | Leave unset or set to `false` to run without Redis/BullMQ. |

Optional variables (Phase 2 — enable later for Redis cache + BullMQ worker):

| Variable | Purpose |
| --- | --- |
| `REDIS_ENABLED` | Set to `true` on both the web service and worker to activate Redis and BullMQ. |
| `REDIS_URL` | Hosted Redis URL, preferably `rediss://...` when TLS is required. |
| `REDIS_TLS` | Set to `true` for a TLS Redis endpoint when the URL is not `rediss://`. |
| `REDIS_HOST`, `REDIS_PORT`, `REDIS_USERNAME`, `REDIS_PASSWORD` | Alternative connection settings when `REDIS_URL` is empty. |

For local development, copy `.env.example` to `.env`. Keep `REDIS_ENABLED=false`
to run without Redis, or set `REDIS_ENABLED=true` with a local Redis instance.

## Local Docker validation

Build the image from the repository root:

```bash
docker build -t deardiary:local .
```

Run it with a local environment file:

```bash
docker run --rm --env-file .env -p 5000:5000 deardiary:local
```

The container serves the frontend and API from the same Express process.
Verify the process health without checking dependency health:

```bash
curl http://localhost:5000/health
```

Expected response:

```json
{"status":"ok"}
```

## Phase 1: Deploy frontend + backend on Render (no Redis/worker required)

1. In Render, create a **Web Service** from the connected GitHub repository.
2. Select **Docker** as the runtime.
3. Set the root directory to the repository root (`.`).
4. Set the Dockerfile path to `./Dockerfile`.
5. Leave the Docker command empty so the image uses `npm start`.
6. Set the health check path to `/health`.
7. Add the required environment variables: `MONGO_URI`, `JWT_SECRET`,
   `GEMINI_API_KEY`, and `REDIS_ENABLED=false`. Render supplies `PORT`; do not
   hardcode a production port.
8. Configure the service branch as `main` and enable automatic deploys.

Render builds the Dockerfile, starts `node server.js` through `npm start`, and
Express binds to `0.0.0.0` so the Render router can reach it. With
`REDIS_ENABLED=false`, Express makes **no Redis connection attempts**, skips
caching and job queueing silently, and reads/writes directly to MongoDB.

## Phase 2 (future): Enable Redis cache + BullMQ worker

When you are ready to turn on caching and background emotion analysis:

1. Provision a hosted Redis service that supports BullMQ blocking operations
   and persistent connections.
2. On the existing Render **Web Service**, set `REDIS_ENABLED=true` and add
   `REDIS_URL` (plus `REDIS_TLS=true` if the endpoint uses TLS without a
   `rediss://` scheme). Redeploy the web service.
3. Create a second Render **Background Worker** from the same repository:
   - Select **Docker** and use the repository root and `./Dockerfile`.
   - Override the Docker command to `npm run worker`.
   - Add `MONGO_URI`, `JWT_SECRET`, `GEMINI_API_KEY`, `REDIS_ENABLED=true`,
     `REDIS_URL`, `REDIS_TLS`, and any Redis credential variables used by the
     web service. `PORT` is not required for the worker.
   - Enable automatic deploys from `main`.

The worker consumes the existing `emotion-analysis` queue and connects to the
same MongoDB and Redis instances. Do not run it as a second process inside the
web service. If started while `REDIS_ENABLED` is not `true`, the worker logs a
notice and exits cleanly. Both services handle `SIGTERM` and `SIGINT`
gracefully.

## MongoDB Atlas and Redis

In MongoDB Atlas, create a least-privilege application user and allow only the
network access required by the deployment (for Render, either allow your
service's outbound IPs or `0.0.0.0/0` on the starter tier with a strong user
password). Store the complete connection string only in Render's environment
settings.

For Redis (when enabled later), use a provider URL compatible with ioredis. A
`rediss://` URL enables TLS automatically; alternatively set `REDIS_TLS=true`
with a `redis://` URL or the individual host/port settings.

## GitHub Actions CI and deployment gating

`.github/workflows/ci.yml` runs for pull requests targeting `main` and pushes
to `main`. It installs from `package-lock.json` with `npm ci` and builds the
Docker image. There is no configured lint or application test script to run;
the existing `npm test` is a placeholder that intentionally fails, so CI does
not invoke it. The Selenium/TestNG project is a separate manual test suite in
`WebsiteTests/`.

In GitHub branch protection for `main`, require the CI `validate` job to pass
before merging. In Render, connect the same repository, select `main`, enable
automatic deploys, and choose the **After CI Checks Pass** deploy option when
it is available for the account/service. If that option is not shown, keep
automatic deploys disabled and deploy from Render only after the required
GitHub check has passed; this avoids introducing a deploy hook secret.

No GitHub secret is needed for this pipeline because GitHub Actions only
validates the image. Production secrets remain in Render.

## Verification, failures, and rollback

- Check `https://<render-service>.onrender.com/health` after deployment.
- Confirm the web service log prints:
  `Redis disabled (REDIS_ENABLED !== "true"); running without cache/queue`
  (or `Redis enabled` once Phase 2 is active).
- Confirm there are no `ECONNREFUSED` / Redis error logs when
  `REDIS_ENABLED=false`.
- A healthy `/health` response only confirms that Express is responsive; it
  does not claim that MongoDB, Redis, or Gemini is healthy.
- If a deploy fails, inspect the failed build or service logs, correct the
  configuration, and redeploy the commit after CI passes.
- To roll back, use Render's deploy history to redeploy the last known-good
  deploy or commit. Then fix the failed commit and merge a new change through
  the protected `main` branch.

## Startup commands

| Service | Command |
| --- | --- |
| Web (Phase 1 & 2) | `npm start` (`node server.js`) |
| Worker (Phase 2 only) | `npm run worker` (`node src/workers/emotionWorker.js`) |
