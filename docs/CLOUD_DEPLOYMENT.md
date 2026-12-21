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

## Step 2: Put the other services in Docker

Status: **Completed and tested**

We added Dockerfiles for these services:

| Image | What it runs | Container port |
|---|---|---:|
| `internhub-student:dev` | Student API | 5002 |
| `internhub-organisation:dev` | Organisation API | 5003 |
| `internhub-ai:dev` | Python AI API | 8000 |
| `internhub-web:dev` | Built React website served by NGINX | 8080 |

Each image was built and started separately. Every `/health` endpoint returned HTTP 200, and Docker marked all four containers as `healthy`.

### Why does the Web image have two parts?

The first part uses Node.js to turn the React source code into small production files. The second part copies those files into NGINX, which is a lightweight web server. Node.js is not included in the final Web image.

### Why did the Student service need a small code change?

The Student service originally listened only on `127.0.0.1`. Inside Docker, that address accepts requests only from the same container. Docker could not send host requests to it.

Local development still uses `127.0.0.1`. The Student Dockerfile sets `HOST=0.0.0.0`, which allows Docker to forward requests into the container.

### What did we keep out of the images?

Every service has a `.dockerignore` file. These files keep local `.env` files, installed packages, test caches, and Git files out of the images. Real configuration is given when a container starts.

## Step 3: Start the full system with Docker Compose

Status: **Completed and tested**

Compose started all five services in the correct order. Web, Auth, Student, Organisation, AI, and the public internships endpoint returned HTTP 200. Student also reached Auth and AI by their private Docker names. Docker reported all five containers as `healthy`.

Docker Compose reads `compose.yaml` and starts all five containers together. Instead of opening five terminals, run this from the project folder:

```powershell
docker compose up --build -d
```

- `up` starts the services.
- `--build` rebuilds an image when its files changed.
- `-d` runs the containers in the background.

Check them with:

```powershell
docker compose ps
```

Open the website at `http://localhost:5173`.

Inside Docker, services use simple network names. For example, Student calls Auth at `http://auth:5001/api/auth`. The browser still uses `http://localhost` because the browser runs on your computer, not inside Docker.

Stop the system with:

```powershell
docker compose down
```

`down` removes the containers and Docker network. It does not delete MongoDB Atlas data or the built images.

## Step 4: Prepare local Kubernetes

Status: **Files added; Docker Desktop Kubernetes must be enabled before deployment**

The `k8s` folder now has one Deployment and one ClusterIP Service for each InternHub service.

- A **Deployment** tells Kubernetes to keep a container running.
- A **ClusterIP Service** gives that container a stable private network name.
- The `internhub` namespace keeps our project objects together.
- `kustomization.yaml` lists all the files so we can apply them with one command.

Real secrets are not stored in these YAML files. Before deployment, local Kubernetes Secrets will be created from the ignored service `.env` files.

### Enable Kubernetes in Docker Desktop

1. Open Docker Desktop.
2. Open **Settings**.
3. Select **Kubernetes**.
4. Turn on **Enable Kubernetes**.
5. Select **Apply & restart**.
6. Wait until Docker Desktop says Kubernetes is running.

Check it in PowerShell:

```powershell
kubectl get nodes
```

The expected result is one node with the status `Ready`.

## Next steps

Implemented in `k8s/` and validated offline with `kubectl kustomize k8s`:

- `readinessProbe` and `livenessProbe` on all 5 services (`/health`).
- CPU and memory `requests` and `limits` on all 5 services.
- `k8s/ingress.yaml` (`nginx` class) routing `/api/auth`, `/api/student`, `/api/organisation`, and `/` (keeping `ai` private inside the cluster).
- `k8s/hpa.yaml` autoscaling `student` from 1 to 3 replicas at 60% CPU.
- Optional `VITE_AUTH_URL`, `VITE_STUDENT_URL`, and `VITE_ORGANISATION_URL` build args in `web/Dockerfile` (defaults stay `http://localhost:5001/5002/5003`).

Remaining live steps (once Docker Desktop is started):

1. Confirm `kube-proxy` and all nodes are healthy (`kubectl get pods -n kube-system`).
2. Install NGINX Ingress Controller and Metrics Server in Docker Desktop Kubernetes.
3. Apply manifests (`kubectl apply -k k8s`).
4. Rebuild `internhub-web:dev` with relative API URLs (`/api/auth`, `/api/student`, `/api/organisation`) if using Ingress on `http://localhost` (and update `WEB_ORIGIN` to `http://localhost`).
5. Test low, normal, and high traffic, plus pod recovery, update, and rollback.
6. Record screenshots, results, and estimated costs.

MongoDB will stay in Atlas. We will not commit real secrets or send real emails during tests.

## Step 5: Public deployment on Render

`render.yaml` deploys all six services as Docker web services on Render (free tier; services sleep after 15 minutes idle).

### Why does Web proxy `/api/*`?

Auth uses `HttpOnly`, `Secure`, and `SameSite=Strict` cookies. If the website and Auth live on different public subdomains, browsers block those cookies. `web/nginx.conf.template` forwards `/api/auth`, `/api/student`, `/api/organisation`, `/api/management`, and `/api/public` to the backend services so the browser sees one single HTTPS origin.

### How to deploy

1. Go to [Render](https://render.com) → **New** → **Blueprint**, connect `alimuradjafari/Intern_Hub` (`main` branch).
2. Render reads `render.yaml` and creates 6 services: `internhub-auth`, `internhub-ai`, `internhub-student`, `internhub-organisation`, `internhub-management`, and `internhub-web`.
3. Fill in the prompted environment variables (never commit these values to Git):
   - `MONGODB_URI`: your Atlas connection string (all 5 backend services).
   - `JWT_ACCESS_SECRET` & `COOKIE_SECRET`: two different 64-character hex strings (for `internhub-auth`).
   - `AI_SERVICE_KEY`: same shared secret on `internhub-ai`, `internhub-student`, and `internhub-organisation`.
   - `GROQ_API_KEY`: optional until running live Groq CV extraction (`internhub-ai`).
4. After Render assigns the 6 `https://*.onrender.com` URLs, set the service URL variables and redeploy:
   - `WEB_ORIGIN` = `https://<internhub-web-url>` (on `auth`, `student`, `organisation`, `management`)
   - `AUTH_URL` = `https://<internhub-auth-url>/api/auth` (on `student`, `organisation`, `management`)
   - `AI_AGENT_URL` = `https://<internhub-ai-url>` (on `student`, `organisation`)
   - `AUTH_UPSTREAM` = `https://<internhub-auth-url>` (on `web`)
   - `STUDENT_UPSTREAM` = `https://<internhub-student-url>` (on `web`)
   - `ORGANISATION_UPSTREAM` = `https://<internhub-organisation-url>` (on `web`)
   - `MANAGEMENT_UPSTREAM` = `https://<internhub-management-url>` (on `web`)
5. Keep `EMAIL_DELIVERY_ENABLED=false` during testing.
6. Verify your MongoDB Atlas Network Access allows Render's outbound connections (or `0.0.0.0/0` temporarily for class demos).
