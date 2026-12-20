# InternHub Project Status

Last audited: 2026-12-19

This document records the status of the local repository and distinguishes implementation from verification. “Implemented” means code exists and is connected. “Tested” means the developer previously reported manual verification or executable checks exist; the repository does not yet have a comprehensive automated test suite.

## Repository state at the audit

- Branch: `main`, tracking `origin/main`.
- Latest audited commit: `95d18c8`.
- No modified or staged tracked files were present.
- `backend/services/ai-agent-service/` was untracked and contained three files copied from the teammate AI repository.
- `backend/api-gateway/` existed but was empty.
- No local organisation service or management service existed.

## Status summary

| Area | Implementation | Verification | Status |
|---|---|---|---|
| Public website | React pages, listings, search/filter UI, responsive layout | Developed and visually used | Implemented |
| Authentication frontend | Registration/login pages for three roles; recovery and approval pages | Registration is connected; production build passes | Implemented except recovery |
| Authentication backend | Unified canonical account repositories, JWT, refresh rotation, logout, sessions, role guards, management seed | Unit tests, startup, health, and protected-route checks pass | Implemented and tested |
| Password recovery | Frontend pages only | No backend endpoints | Pending backend |
| Email verification | Account field exists | No verification flow | Pending |
| Organisation approval | Pending state and page exist | No complete approval-to-login integration | Partial |
| Student portal | Dashboard, profile, internships, applications, files, workspace, support, notifications on shared collections | Mapping tests, service health, protected-route check, lint, and build pass | Implemented and tested |
| Student matching | Local skill-overlap ranking and optional external matcher call | Integrated fallback behavior exists | Implemented baseline |
| Organisation portal | Figma-aligned React portal connected to a canonical organisation service | Mapper tests, service startup, Atlas connection, health/auth guards, and web build pass | Implemented and tested |
| Administration portal | Figma-aligned React portal and views | Not connected to an API | Frontend implemented; integration pending |
| Management backend | Exists in teammate repository | Read-only code audit completed | Available for adaptation |
| AI agent | Secured FastAPI service, student CV bridge, consent flow, and both matching directions | Python tests, health, authorization, student tests, lint, and build pass | Integrated; live Groq CV test pending configured key |
| Shared database migration | Contract agreed in principle | Shared data not inspected during audit | Pending approval |
| Automated tests | No cohesive suite | Student/management test scripts are absent or placeholders | Pending |

## Implemented local functionality

### Web application

- React 19 single-page application with Vite and Tailwind CSS.
- Public landing page and internship discovery components.
- Role-aware routes for students, organisations, and administrators.
- Shared dashboard layout, sidebar, headers, forms, cards, and responsive behavior.
- Authentication state restoration, scheduled access-token renewal, and cross-tab synchronization.

### Authentication service

- Express and Mongoose service on the intended auth boundary.
- Student registration in `student` and organisation registration in `company`.
- Student, organisation, and administrator login through `student`, `company`, and `management`.
- bcrypt password hashing.
- Fifteen-minute HS256 access tokens with issuer/audience validation.
- Seven-day signed HttpOnly refresh cookies.
- Hashed refresh tokens, rotation, expiry, and session revocation.
- Database session validation on protected requests.
- Role authorization, login rate limiting, request validation, CORS, and origin checks.
- Canonical role mapping between `STUDENT`/`COMPANY`/`MANAGEMENT` and frontend roles.
- Company verification enforcement during organisation login.

### Student service

- Authenticated student-only API with auth-service verification.
- Automatic profile creation on first access.
- Profile details, education, experience, skills, revision checks, and profile completeness.
- Photo processing and CV/document storage in MongoDB.
- Internship browsing, saving, searching, filtering, and match scores.
- Application submission, snapshots, tracking, withdrawal, and CSV export.
- Selected-placement workspace, tasks, submissions, feedback, and grades.
- Support ticket creation/closure and notification-read state.
- Canonical persistence through `student`, `resume`, `internship`, `company`, and `applications`.
- Dedicated extension collections for saved internships, original documents, and support tickets.
- Explicit transition from AI `MATCHED` recommendations to student `APPLIED` actions.

## Partially completed areas

### Authentication

- Forgot-password and reset-password screens have no backend flow.
- Email verification remains pending.
- The teammate management service must still be changed to trust the unified auth service instead of issuing its own tokens.

### Organisation portal

- The React portal now loads canonical organisation data through a dedicated API client while preserving its design.
- The organisation service authorizes verified companies through central auth and persists company profile, internships, applicant stages, placements, tasks, team assignments, and feedback in the shared schema.
- Company-to-student AI matching is exposed only as an authenticated internal-service call with internship ownership checks.
- Organisation support tickets remain pending because they are not represented in the current portal UI.

### Administration portal

- Local UI is not connected to the teammate management backend.
- The teammate backend provides useful endpoints but has a separate JWT contract, broad CORS, destructive delete operations, limited validation, and no meaningful automated tests.

### AI agent

- The teammate service now runs locally with a pinned dependency manifest and internal-only FastAPI endpoints.
- It rejects untrusted service calls, requires explicit student consent, validates identity ownership, limits PDF size, and never creates accounts.
- It reads matching and notification settings from `platform_settings`, preserves `MATCHED` semantics, and suppresses email unless explicitly enabled in configuration and platform settings.
- A live Groq extraction test remains pending local configuration of a valid provider key and a synthetic CV.

## Updated implementation direction

- Previous local/development data is disposable; no legacy-data migration is required.
- Backend services will be refactored directly to the shared schema.
- Existing teammate data and collections in the shared Atlas database must be preserved.
- The read-only connectivity gate succeeded against `internhub` and confirmed nine existing canonical collections: `agent_traces`, `applications`, `company`, `internship`, `management`, `notification_logs`, `platform_settings`, `resume`, and `student`.

## Pending functionality

- Read-only field and index compatibility inspection during each owning service refactor.
- Management integration with the shared schema.
- Management service integration on port 5004 using the local frontend.
- Secure AI service integration on port 8000.
- Password recovery and email verification.
- Comprehensive automated tests and CI.
- Deployment configuration, monitoring, and production hardening.

## Cloud deployment status

- Auth service Dockerfile and restricted build context are implemented.
- The `internhub-auth:dev` image builds successfully, connects through runtime configuration, returns HTTP 200, and reaches Docker's `healthy` state.
- Student, Organisation, AI, and Web images build successfully and pass their container health checks.
- Docker Compose starts the full in-scope system, all services pass health checks, and private service-name networking works.
- Five Kubernetes Deployments, five ClusterIP Services, health probes, CPU/memory requests & limits, an Ingress (`k8s/ingress.yaml`), and a `student` HPA (`k8s/hpa.yaml`) pass `kubectl kustomize k8s` rendering checks.
- Base Deployments and Services were previously verified running in Docker Desktop Kubernetes (`internhub` namespace); Docker Desktop is currently stopped, so applying the updated manifests, verifying `kube-proxy`, installing NGINX Ingress Controller + Metrics Server, and recording load/recovery/rollback evidence remain next.

## Known cleanup candidates

- `web/src/pages/student/StudentPortal.jsx` and `web/src/student/StudentPortal.jsx` are identical; the routed application uses the former.
- Several older split student pages and mock-data files appear to be superseded by the consolidated portal and require import verification before removal.
- A malformed tracked filename exists at the repository root and appears unrelated to runtime code.
- Default Vite assets and the empty API gateway may be unused.
- Cleanup must occur only after dependency and Git-history review.

## Test limitations

- Auth has ad hoc scripts rather than a repeatable unit/integration suite.
- Student and organisation services have focused contract/mapper tests but not complete endpoint integration coverage.
- The web project has lint/build commands but no component or end-to-end tests.
- Teammate management and AI repositories do not provide adequate automated coverage.
- Database-connected scripts were not run during the audit because shared database access was explicitly prohibited.

