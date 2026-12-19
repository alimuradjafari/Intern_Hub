# InternHub Cloud Deployment

This document records the container and Kubernetes learning path for the in-scope Student and Organisation platform. The administration service remains deferred.

## Phase 1 — Auth service container

Status: **Completed and locally verified**

Verification completed with image `internhub-auth:dev`: the container connected to Atlas using runtime-injected configuration, `/health` returned HTTP 200 on temporary host port 5101, and Docker reported the container as `healthy`. The temporary container was stopped and removed after verification.

The first containerized component is `backend/services/auth-service`. It is a good starting point because every protected workflow depends on authentication and it already exposes `/health`.

### Dockerfile walkthrough

| Instruction | Purpose |
|---|---|
| `FROM node:24-bookworm-slim` | Uses a small Debian-based Node 24 runtime compatible with the project's native bcrypt dependency. |
| `ENV` | Defines non-secret production defaults. Secrets remain runtime configuration. |
| `WORKDIR /app` | Gives the container a predictable application directory. |
| `COPY package*.json` | Copies dependency manifests before source code so Docker can cache dependency installation. |
| `npm ci --omit=dev` | Performs a reproducible production-only installation from `package-lock.json`. |
| `COPY src` | Copies only runtime source files; tests, local dependencies, and environment files are excluded. |
| `USER node` | Runs the application as an unprivileged user instead of root. |
| `EXPOSE 5001` | Documents the container's listening port. It does not publish the port by itself. |
| `HEALTHCHECK` | Calls the existing `/health` endpoint so Docker can report container health. |
| `CMD` | Starts the Auth service when the container launches. |

The `.dockerignore` file prevents secrets, local dependencies, tests, Git metadata, and development-only files from entering the Docker build context.

### Build

Run from the repository root after Docker Desktop reports that its engine is running:

```powershell
docker build -t internhub-auth:dev backend/services/auth-service
```

### Run safely

The container requires the same environment variable names as local development. Pass the ignored Auth `.env` file at runtime; never copy it into the image:

```powershell
docker run --name internhub-auth-dev --rm `
  --env-file backend/services/auth-service/.env `
  -p 5001:5001 `
  internhub-auth:dev
```

In another terminal:

```powershell
Invoke-WebRequest -UseBasicParsing http://localhost:5001/health
docker inspect --format='{{.State.Health.Status}}' internhub-auth-dev
```

When running inside Docker or Kubernetes, service URLs must use container or Kubernetes Service names rather than `localhost`. `localhost` inside a container refers to that same container.

## Planned cloud phases

1. Containerize and verify Auth.
2. Containerize Student, Organisation, AI, and Web.
3. Run the complete in-scope system with Docker Compose.
4. Add Kubernetes Deployments and ClusterIP Services.
5. Add Ingress, readiness/liveness probes, and resource controls.
6. Add Metrics Server and one HPA.
7. Run controlled k6 low/normal/peak experiments.
8. Record self-healing, rolling-update, rollback, metrics, and cost evidence.

MongoDB remains in Atlas. Real secrets are never committed. Real email remains disabled during development and load tests.
