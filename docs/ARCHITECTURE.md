# InternHub Architecture

## System purpose

InternHub connects university students, organisations, and university management. It supports internship discovery, recruitment, placement management, administration, and AI-assisted matching.

The target is a small microservices architecture with clear ownership rather than a collection of independent login systems.

## Target service topology

```text
React SPA (5173)
   |
   |-- Auth API -------------> Auth Service (5001) -------> Shared MongoDB
   |                              |
   |                              `-- sessions
   |
   |-- Student API ----------> Student Service (5002) ----> Shared MongoDB
   |                              |
   |                              `-- internal AI calls
   |
   |-- Organisation API -----> Organisation Service (5003) -> Shared MongoDB
   |                              |
   |                              `-- internal AI calls
   |
   `-- Management API -------> Management Service (5004) -> Shared MongoDB
                                  |
                                  `-- platform settings

Student/Organisation services ---> AI Agent Service (8000) ---> Groq-compatible API
                                              |
                                              `-------------> Shared MongoDB
```

An API gateway may be added later if routing, deployment, or cross-cutting concerns justify it. The current `backend/api-gateway/` directory is empty, so services are presently addressed directly.

## Frontend responsibilities

The React SPA owns:

- Public website and Figma-aligned presentation.
- Role-specific navigation and portal views.
- Form interaction and client-side usability validation.
- Access-token use and session state through `AuthProvider`.
- Stable camelCase view models returned by backend APIs.

The frontend must not:

- Read MongoDB directly.
- Decide trusted user identity from user-supplied IDs.
- store refresh tokens in JavaScript-accessible storage.
- Call privileged AI or database operations directly.
- Reimplement authentication separately for each portal.

## Auth service — port 5001

The auth service is the sole identity and token authority. Its canonical collection adapters and polymorphic refresh sessions are implemented.

Responsibilities:

- Register students and companies into their canonical collections.
- Authenticate students, companies, and management accounts.
- Map canonical roles to frontend roles.
- Enforce company verification during login.
- Hash passwords and prevent credential disclosure.
- Issue short-lived access tokens.
- Create, rotate, validate, expire, and revoke refresh sessions.
- Return the current authenticated identity through `/api/auth/me`.
- Provide role authorization used by other services.
- Eventually support password recovery and email verification.

Canonical-to-frontend role mapping:

| Canonical | Frontend/API account role |
|---|---|
| `STUDENT` | `student` |
| `COMPANY` | `organisation` |
| `MANAGEMENT` | `admin` |

Other services should either call auth `/me` with the bearer token or use a shared verifier that follows exactly the same issuer, audience, payload, and session rules.

## Student service — port 5002

Responsibilities:

- Authorize student requests.
- Map canonical snake_case documents to camelCase student DTOs.
- Manage student profile and resume data.
- List and rank open internships.
- Manage saved internships and explicit applications.
- Preserve `MATCHED` recommendations separately from `APPLIED` actions.
- Manage original CVs, supporting documents, and profile photos.
- Manage placement tasks, submissions, feedback, and grades.
- Manage student support tickets and notification state.
- Request AI extraction/matching only with authenticated identity and recorded consent.

The service now uses canonical shared collections and maps their snake_case fields into the existing camelCase portal DTOs. Saved internships, original documents, and support tickets use additive extension collections.

Current implementation verifies each request through auth `/me`. This is secure and simple for the semester project, although a later shared verification package could reduce request latency.

## Organisation service — port 5003

The service is implemented as an Express API backed by the shared canonical collections. It delegates identity and session verification to auth `/me` and rejects non-company or unverified identities.

Responsibilities:

- Authorize verified company accounts.
- Manage company profile data.
- Create, update, publish, close, and list internships.
- Review applicants and AI matches.
- Transition applications through approved statuses.
- Assign placement tasks and mentors.
- Record feedback and grades.
- Manage organisation support tickets.
- Trigger job-to-student AI matching through an internal authenticated call.

The existing portal consumes an overview DTO shaped for its current React state. Mutations accept one validated top-level state slice at a time, verify company ownership, and map camelCase view models to canonical snake_case documents. This compatibility boundary avoids a frontend redesign while the persistence model changes.

## Management service — port 5004

The management service is a safe local adaptation of the teammate service's responsibilities. It runs on port 5004, delegates identity and session verification to central auth, and maps canonical documents to the existing administration portal.

Responsibilities:

- Authorize management accounts through the central auth contract.
- Provide platform overview and analytics.
- Review and approve companies.
- View students, resumes, applications, and placements.
- Manage administrators through an approved workflow.
- Read and update platform settings.
- Moderate records without unsafe default deletion.

Permanent deletion should be exceptional. Suspension, rejection, archival, or soft deletion is safer for shared relational data.

The implemented API provides a consolidated read model plus focused approval, account-status, moderation, and settings mutations. Password hashes are explicitly excluded from account queries. Administrator invitation is not persisted until a secure activation contract is added.

## AI agent service — port 8000

The teammate FastAPI/LangGraph service is integrated behind an internal service-key boundary.

Responsibilities:

- Extract structured information from consented CV content.
- Validate extracted fields with Pydantic.
- Store normalized resume information separately from the original document.
- Calculate vector and skill-coverage match scores.
- Enforce CGPA, semester, experience, and DSL rules.
- Produce skill-gap advice.
- Create or update `MATCHED` recommendation records.
- Support student-to-internship and internship-to-student matching.
- Write operational traces that do not expose private chain-of-thought.
- Respect settings such as match threshold and email enablement.

The browser must not invoke privileged AI endpoints directly. Student and organisation services provide trusted identity and authorization context. The student service exposes a consent-gated CV bridge that loads the authenticated student's stored original PDF. Company matching verifies internship ownership before processing.

## API communication rules

### Browser to service

- HTTPS in deployed environments.
- JSON REST APIs, except binary document upload/download.
- Bearer access token for protected APIs.
- Refresh cookie sent only to auth endpoints with credentials enabled.
- DTOs use frontend-friendly camelCase.

### Service to auth

- Forward the bearer token to `/api/auth/me`, or verify it through an identical shared contract.
- Never trust role or identity fields supplied in request bodies.
- Fail closed if authentication cannot be verified.

### Service to AI

- Use internal authenticated requests.
- Pass the identity established by the calling service, not a browser-selected identity.
- Apply timeouts and safe fallback behavior.
- Never convert an AI recommendation into an explicit application.
- Disable real email during development and tests.

## Current versus target state

| Concern | Current | Target |
|---|---|---|
| Identity storage | `student`, `company`, `management` | Implemented in central auth |
| Token authority | Central auth for all four backend services | Implemented |
| Student data | Shared canonical collections with DTO mapping | Implemented |
| Organisation backend | Dedicated service and connected portal on port 5003 | Implemented; broader endpoint integration tests remain |
| Management backend | Adapted service and connected portal on port 5004 | Implemented baseline; invitation flow pending |
| AI integration | Secured FastAPI service and student bridge | Live provider validation pending configured key |
| API gateway | Empty directory | Optional future component |

## Cross-cutting principles

- Validate all external input.
- Use least-privilege database and service credentials.
- Keep secrets outside source control.
- Use explicit indexes for identity and relationship invariants.
- Keep services independently testable.
- Prefer reversible, additive migrations.
- Preserve the React design while changing persistence behind stable APIs.

