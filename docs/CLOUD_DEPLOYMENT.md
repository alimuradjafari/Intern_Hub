# InternHub Cloud Setup

This guide explains our Docker and Kubernetes work in simple steps. For now, it covers the Student and Organisation system. We will add the Administration service later.

## Step 1: Put the Auth service in Docker

Status: **Completed and tested**

We started with the Auth service because students and organisations need it to sign in.

We built a Docker image called `internhub-auth:dev`. We then started a container from the image and checked the following:

- It connected to MongoDB Atlas.
- Its `/health` endpoint returned HTTP 200.
- Docker showed its status as `healthy`.
- Its secrets came from the local `.env` file at run time. They were not copied into the image.
- The temporary test container was removed after the test.

### What is the Dockerfile doing?

The Dockerfile is at `backend/services/auth-service/Dockerfile`.

| Line | Simple meaning |
|---|---|
| `FROM node:24-bookworm-slim` | Start with a small system that already has Node.js 24. |
| `ENV` | Set safe default values such as the service port. |
| `WORKDIR /app` | Use `/app` as the service folder inside the container. |
| `COPY package.json package-lock.json` | Copy the list of Node packages first. |
| `npm ci --omit=dev` | Install only the packages needed to run the service. |
| `COPY src` | Copy the Auth source code into the image. |
| `USER node` | Run the service as a normal user instead of the root user. |
| `EXPOSE 5001` | Show that the Auth service listens on port 5001. |
| `HEALTHCHECK` | Ask `/health` whether the service is working. |
| `CMD` | Start the Auth service. |

The `.dockerignore` file tells Docker which files not to copy. It leaves out `.env`, `node_modules`, tests, Git files, and other development files.

## Build the Auth image

First, open Docker Desktop. Then run this command from the InternHub project folder:

```powershell
docker build -t internhub-auth:dev backend/services/auth-service
```

- `docker build` creates an image.
- `-t internhub-auth:dev` gives the image a name and tag.
- The last part tells Docker where to find the Dockerfile.

## Run the Auth container

Make sure the normal Auth service is not already using port 5001. Then run:

```powershell
docker run --name internhub-auth-dev --rm `
  --env-file backend/services/auth-service/.env `
  -p 5001:5001 `
  internhub-auth:dev
```

- `--name` gives the container a readable name.
- `--rm` removes the container after it stops.
- `--env-file` loads local configuration without adding it to the image.
- `-p 5001:5001` connects computer port 5001 to container port 5001.

In another PowerShell window, check it:

```powershell
Invoke-WebRequest -UseBasicParsing http://localhost:5001/health
docker inspect --format='{{.State.Health.Status}}' internhub-auth-dev
```

Important: `localhost` inside a container means that same container. When one container needs another service, it must use the other container's network name.

## Next steps

1. Add Docker to the Student, Organisation, AI, and Web services.
2. Use Docker Compose to start the whole system with one command.
3. Add the system to local Kubernetes.
4. Add Kubernetes networking and health checks.
5. Set safe CPU and memory amounts.
6. Add automatic scaling to one busy service.
7. Test low, normal, and high traffic.
8. Record screenshots, results, recovery tests, updates, rollbacks, and estimated costs.

MongoDB will stay in Atlas. We will not commit real secrets or send real emails during tests.
