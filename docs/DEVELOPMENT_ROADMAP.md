# InternHub Development Roadmap

## Roadmap principles

- Work in small phases with review gates.
- Preserve working UI and student functionality.
- Establish contracts before moving data.
- Keep migrations reversible and non-destructive.
- Add tests alongside each integration rather than postponing all testing.
- Update this roadmap and `PROJECT_STATUS.md` when a phase changes state.

## Phase 0 — Documentation and architecture baseline

Status: **Completed**

Deliverables:

- Current project audit.
- Permanent development instructions.
- Architecture, database, status, and roadmap documentation.
- Identification of authentication, schema, AI, and management conflicts.

Exit condition: team reviews and accepts the baseline before database work.

## Phase 1 — Shared database architecture and connectivity

Status: **Completed**

Dependencies:

- Locally configured Atlas credentials.
- Teammate confirmation of the intended database and environment.
- Verified backup ownership and recovery procedure.

Tasks:

1. Inspect collection names, indexes, validators, counts, and field types without reading unnecessary personal data.
2. Identify duplicate emails within and across account types.
3. Confirm whether IDs and references are ObjectIds or strings.
4. Check existing application statuses and unexpected fields.
5. Confirm actual `platform_settings` contents and singleton convention.
6. Compare Python, Mongoose, and current database assumptions.
7. Standardize every backend service on `MONGODB_URI` and `DB_NAME`.
8. Record approved extensions in `DATABASE_SCHEMA.md`.

Exit condition: canonical collections are confirmed through read-only connectivity, configuration names are standardized, and no data mutation occurs in this phase.

## Phase 2 — Contract helpers and automated test foundation

Status: **Completed for authentication; remaining service DTO contracts continue with their owning phases**

Tasks:

- Add role mapping between canonical and frontend roles.
- Add application status mapping and transition validation.
- Add ObjectId validation utilities.
- Add snake_case database to camelCase DTO mappers.
- Establish test runners for auth, student, web, and migration packages.
- Add unit tests for all mapping functions before repository cutover.
- Add sanitized `.env.example` files containing names and documentation only.

Exit condition: contracts are executable and tested without a live shared database.

## Phase 3 — Unified authentication

Status: **Completed locally**

Dependencies:

- Approved account mapping.
- Decision on duplicate emails across account types.
- Confirmed management JWT consumers.

Tasks:

- Replace generic-account persistence with repositories for `student`, `company`, and `management`.
- Preserve explicit portal selection during login.
- Map roles consistently.
- Enforce company approval.
- Extend sessions with account type and canonical account ID.
- Preserve refresh rotation, expiry, revocation, issuer, and audience checks.
- Adapt student service verification to the finalized auth response.
- Remove the need for the management service to issue separate tokens.
- Add auth integration and security regression tests.

Exit condition: all three roles authenticate through one service and protected service calls pass tests.

## Phase 4 — Shared-schema repository cutover

Status: **Completed for authentication and student repositories**

Dependencies:

- Database backup.
- Approved target indexes and extensions.
- Non-production rehearsal data.

Tasks:

- Refactor repositories directly to the canonical collections.
- Preserve all existing shared records and ObjectIds.
- Add only compatibility-safe fields and indexes after checking existing data.
- Remove obsolete local seed/demo behavior after dependency review.
- Verify counts and referential integrity without destructive operations.

Exit condition: repositories use the canonical contract and existing shared records remain intact.

## Phase 5 — Student service shared-schema cutover

Status: **Completed locally**

Tasks:

- Replace current collection access with canonical repositories.
- Preserve existing frontend DTOs.
- Move saved roles to the approved representation.
- Map uppercase canonical application statuses to UI labels.
- Preserve documents, snapshots, support tickets, tasks, feedback, grades, and notification state.
- Verify local skill matching before enabling external AI matching.
- Run API integration and student workflow tests.

Exit condition: current student workflows pass against the shared schema without frontend redesign.

## Phase 6 — Organisation service

Status: **Completed locally**

Tasks:

- Create the Express organisation service on port 5003.
- Add verified-company authorization.
- Implement company profile APIs.
- Implement internship CRUD and publication lifecycle.
- Implement applicants, status transitions, tasks, feedback, and grades.
- Add organisation support tickets.
- Connect the existing organisation React portal through an API client.
- Add validation, authorization, repository, and integration tests.

Exit condition: organisation workflows persist to canonical collections and interoperate with student applications.

## Phase 7 — Management service integration

Status: **Completed locally; secure administrator invitation remains in Phase 9**

Tasks:

- Import/adapt the teammate backend to port 5004.
- Replace its independent JWT login with central auth verification.
- Retain the local Figma-based admin frontend.
- Connect overview, analytics, companies, students, approvals, and settings.
- Fix teammate endpoint mismatches.
- Replace default hard deletion with suspension/archival or guarded administrative workflows.
- Add request validation, constrained CORS, error handling, and tests.

Exit condition: administrators use the main login/session system and the local admin UI controls the shared platform safely.

## Phase 8 — Secure AI agent integration

Status: **Implemented; live synthetic-CV provider test pending**

Dependencies:

- Canonical identities and ObjectIds.
- Approved consent UX and privacy behavior.
- Development email suppression.
- Platform settings available.

Tasks:

- Import the complete FastAPI service and dependency manifest.
- Remove automatic placeholder student/company account creation.
- Add internal authentication and trusted identity propagation.
- Enforce file size/type rules and synthetic CV tests.
- Record consent before external AI processing.
- Keep original documents separate from extracted resumes.
- Read threshold and notification flags from platform settings.
- Create `MATCHED` recommendations only.
- Prevent real email in development/test environments.
- Sanitize health responses and agent traces.
- Add deterministic fallback, contract, and integration tests.

Exit condition: both matching directions work safely without duplicate accounts, unintended applications, or real test email.

## Phase 9 — Authentication completion

Status: **Pending Phase 3**

Tasks:

- Email verification.
- Forgot-password request flow.
- One-time, expiring reset tokens.
- Password reset and session revocation.
- Organisation approval notifications where approved.
- Security and rate-limit tests.

Exit condition: existing recovery and approval frontend pages use completed backend flows.

## Phase 10 — Cleanup, quality, and release readiness

Status: **In progress — cross-service unit tests and production build pass**

Tasks:

- Remove only confirmed duplicate and unused files.
- Correct repository ignore rules and remove tracked dependencies/caches from imported code.
- Add service READMEs and API examples without secrets.
- Add CI for lint, build, unit, and integration tests.
- Add structured logs, health/readiness checks, and safe error responses.
- Validate responsive design and accessibility across all portals.
- Perform a final backup and migration rehearsal.
- Prepare deployment and demonstration instructions.

Exit condition: reproducible setup, passing tests, documented deployment, and a verified rollback plan.

## Dependency overview

```text
Phase 1: Shared database architecture
   -> Phase 2: Contracts/tests
      -> Phase 3: Unified auth
         -> Phase 4: Migration tooling
            -> Phase 5: Student cutover
               -> Phase 6: Organisation
               -> Phase 7: Management
               -> Phase 8: AI integration

Phase 3 -> Phase 9: Recovery/verification
Phases 5-9 -> Phase 10: Release readiness
```

## Current next activity

Sync the Render Blueprint (`render.yaml`) to deploy `internhub-management` alongside the live Student, Organisation, Auth, AI, and Web services, then complete Kubernetes live evidence and Phase 9/10 cleanup.

## Phase 11 — Cloud deployment

Status: **In progress — all five core services deployed live on Render; `management-service` added for Render sync; Kubernetes probes, limits, Ingress, and HPA manifests validated offline**

Scope:

- Containerize Web, Auth, Student, Organisation, Management, and AI.
- Keep MongoDB Atlas external to the cluster.
- Verify the complete container system with Docker Compose.
- Add Kubernetes Deployments, ClusterIP Services, Ingress, health probes, and resource controls.
- Add Metrics Server and one evidence-based HPA.
- Run safe read-only load tests and document scaling, self-healing, update, rollback, and cost results.

Exit condition: the in-scope platform runs reproducibly in local Kubernetes and Render, and the cloud-rubric evidence is recorded without committed secrets or real test email.

