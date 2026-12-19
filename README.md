# InternHub

InternHub is a university semester project that connects **students**, **organisations (companies)**, and **university management** for internship discovery, applications, placement tracking, and AI-assisted matching.

It is built as a small **microservices** application — meaning the backend is split into separate services, each responsible for one part of the platform.

---

## Services and Ports

| Service | Port | Tech Stack | Current Status |
| --- | ---: | --- | --- |
| Web (Frontend) | `5173` | React, Vite, Tailwind CSS, React Router, Lucide React | Implemented & containerized |
| Auth Service | `5001` | Node.js, Express, MongoDB (Mongoose), JWT, bcrypt, Zod | Implemented & containerized |
| Student Service | `5002` | Node.js, Express, MongoDB | Implemented & containerized |
| Organisation Service | `5003` | Node.js, Express, MongoDB | Implemented & containerized |
| AI Agent Service | `8000` | Python, FastAPI, LangGraph, Groq-compatible API, PyMongo, PyPDF | Implemented & containerized (live Groq CV test pending) |
| Management Service | `5004` | Node.js, Express, MongoDB | In progress on a separate feature branch |

MongoDB stays **external** in MongoDB Atlas (not inside Docker or Kubernetes).

---

## How the System Fits Together

- **Web (`5173`)**: Public website, login/registration, and portals for students, organisations, and administrators.
- **Auth (`5001`)**: The only service that creates login tokens. It uses short-lived access tokens, HttpOnly refresh cookies, refresh-token rotation, and database-backed sessions.
- **Student (`5002`)**: Profiles, internship browsing/saving, applications, uploaded CVs/documents, workspace tasks, and support tickets.
- **Organisation (`5003`)**: Company profiles, internship postings, applicant review, placements, tasks, and feedback.
- **AI Agent (`8000`)**: Extracts skills from CVs and suggests matches behind internal authenticated service calls.
  - AI only creates `MATCHED` recommendations — students always apply manually (`APPLIED`).
  - Real emails are disabled during development and testing (`EMAIL_DELIVERY_ENABLED=false`).

---

## Project Structure

```text
InternHub/
├── web/                  # React frontend (Vite + Tailwind CSS + NGINX Dockerfile)
├── backend/
│   └── services/
│       ├── auth-service/
│       ├── student-service/
│       ├── organisation-service/
│       └── ai-agent-service/
├── k8s/                  # Basic Kubernetes Deployments and ClusterIP Services
├── docs/                 # Architecture, database schema, roadmap, and cloud guide
└── compose.yaml          # Starts all 5 active services together with Docker Compose
```

---

## Quick Start with Docker Compose

**Docker Compose** lets you start all five services together with one command instead of opening five terminals.

### 1. Prerequisites

- Docker Desktop installed and running.
- Local `.env` files created for each backend service (copy from each service's `.env.example` and fill in your own values — never commit `.env` files):
  - `backend/services/auth-service/.env`
  - `backend/services/student-service/.env`
  - `backend/services/organisation-service/.env`
  - `backend/services/ai-agent-service/.env`

All backend services use `MONGODB_URI` and `DB_NAME` (default database name: `internhub`).

### 2. Start all services

```powershell
docker compose up --build -d
```

Check that the containers are running and healthy:

```powershell
docker compose ps
```

Open the website at: `http://localhost:5173`

### 3. Stop all services

```powershell
docker compose down
```

This stops the containers and removes the temporary Docker network. It does **not** delete MongoDB Atlas data.

---

## Running on Local Kubernetes

Basic Kubernetes manifests are in the `k8s/` folder (managed with `kustomization.yaml`) for the `internhub` namespace:

- A **Deployment** keeps each service's container running.
- A **ClusterIP Service** gives each service a stable private address inside the cluster.

Make sure Kubernetes is enabled in **Docker Desktop → Settings → Kubernetes**, and create local Secrets from your ignored `.env` files before applying:

```powershell
kubectl get nodes
kubectl get pods -n internhub
kubectl get services -n internhub
```

For full step-by-step Docker and Kubernetes instructions, see [docs/CLOUD_DEPLOYMENT.md](docs/CLOUD_DEPLOYMENT.md).

*Note: Adding Ingress (browser routing without port-forwarding), health probes, CPU/memory limits, Metrics Server, and autoscaling (HPA) are the remaining Phase 11 steps.*

---

## Safety Rules

- Never commit `.env` files, passwords, API keys, tokens, or database connection strings.
- Do not send real emails during development or automated tests.
- Require student consent before sending CV data to an external AI provider.
- Do not run destructive scripts against the shared MongoDB Atlas database.

---

## Documentation

- [docs/PROJECT_STATUS.md](docs/PROJECT_STATUS.md) — Current progress and testing status
- [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) — Service roles and communication
- [docs/DATABASE_SCHEMA.md](docs/DATABASE_SCHEMA.md) — Shared MongoDB collections and mappings
- [docs/DEVELOPMENT_ROADMAP.md](docs/DEVELOPMENT_ROADMAP.md) — Development phases and next steps
- [docs/CLOUD_DEPLOYMENT.md](docs/CLOUD_DEPLOYMENT.md) — Simple guide for Docker and Kubernetes
