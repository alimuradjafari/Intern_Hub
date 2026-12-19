# InternHub Development Instructions

InternHub is a university semester project and a learning-focused microservices application. Preserve working behavior and develop it in small, reviewable phases.

## Project boundaries

- Frontend: React, Vite, JavaScript/JSX, Tailwind CSS, React Router, Lucide React.
- Backend: Node.js, Express, REST, MongoDB, Mongoose/native driver, Zod, JWT, refresh sessions, bcrypt.
- AI service: Python, FastAPI, LangGraph, Groq-compatible client, PyMongo, Pydantic, PyPDF.
- Do not introduce Java integration.
- Keep the existing Figma-based frontend and visual system. Do not replace it with teammate frontends.

## Required workflow

1. Inspect the current files and Git status before changing anything.
2. Read the relevant files under `docs/` before architectural or database work.
3. Make focused changes that follow existing conventions; do not rewrite the project from scratch.
4. Explain important design decisions and new files using clear student-level language. Define technical terms before using them.
5. Run proportionate lint, build, and tests after changes. Report failures honestly.
6. Update the relevant documentation when a phase, API, schema, or architectural decision changes.
7. Commit and push each successfully tested development phase separately. Use short, plain commit messages that a student can understand.

## Safety and security

- Never display, commit, or copy environment values, passwords, database credentials, API keys, tokens, or connection strings.
- The shared Atlas cluster is the target environment. Inspect it read-only before the first write and preserve all existing teammate data and collections.
- Never run the AI repository's `mongodb_schema.py` against shared data; it contains destructive collection-wiping behavior.
- Previous local databases contain no important data, so legacy-data migration is unnecessary. Refactor services directly to the shared schema.
- Do not make destructive shared-database changes. Prefer additive indexes/fields and compatibility-safe updates.
- Do not send real emails during development or automated testing.
- Use synthetic CVs for initial AI tests and require student consent before sending CV data to an external AI provider.
- Preserve original uploaded documents separately from extracted resume information.
- Avoid automatic account creation by the AI service and avoid duplicate identities.

## Architectural rules

- The auth service is the sole token issuer for students, companies, and management users.
- Preserve short-lived access tokens, HttpOnly refresh cookies, refresh-token rotation, and session revocation.
- Canonical database roles are `STUDENT`, `COMPANY`, and `MANAGEMENT`; frontend roles are `student`, `organisation`, and `admin`. Map them at service boundaries.
- Use MongoDB `ObjectId` references consistently in the shared schema.
- Use `MONGODB_URI` and `DB_NAME` consistently across backend services. The intended database name is `internhub` unless the team confirms otherwise.
- Keep database fields in canonical snake_case and map them to frontend camelCase DTOs in backend services.
- Preserve `MATCHED` as an AI recommendation and `APPLIED` as an explicit student action. AI must never submit an application.
- Place the AI service behind authenticated service-to-service calls; the browser should not supply trusted identity IDs directly.
- Preserve the current document and support-ticket functionality through approved schema extensions.

## Service ports

- Web: `5173`
- Auth: `5001`
- Student: `5002`
- Organisation: `5003`
- Management: `5004`
- AI: `8000`

## Documentation ownership

Keep these files current:

- `docs/PROJECT_STATUS.md` for delivery and test status.
- `docs/ARCHITECTURE.md` for service boundaries and communication.
- `docs/DATABASE_SCHEMA.md` for canonical collections, mappings, and approved extensions.
- `docs/DEVELOPMENT_ROADMAP.md` for phase progress, dependencies, and gates.

