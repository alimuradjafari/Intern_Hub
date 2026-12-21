# InternHub MongoDB Schema

## Status and migration policy

This document defines the agreed target contract. It does not prove that the shared Atlas database currently matches every field or index; a read-only database inspection is required before migration.

The first read-only connectivity inspection succeeded on 2026-12-19 and confirmed all nine agreed collection names. Field types, indexes, and existing document compatibility still require read-only verification as each owning service is refactored.

Rules:

- Do not create a new Atlas cluster.
- Do not run destructive schema initialization scripts.
- Never run the AI repository's `mongodb_schema.py` against shared data.
- Use MongoDB `ObjectId` for primary keys and references unless a documented exception is approved.
- Store canonical fields in snake_case.
- Translate to camelCase DTOs in service mapping functions.
- Previous local data requires no migration. Refactor services directly to this contract while preserving all existing shared Atlas data.
- Perform a read-only collection inspection before any shared-database write.

## Canonical collections

### `student`

```text
_id: ObjectId
first_name: string
last_name: string
email: string
password_hash: string
created_at: date
```

Required index:

```text
unique(email)
```

Proposed authentication extensions:

```text
status: ACTIVE | SUSPENDED
is_email_verified: boolean
terms_accepted_at: date | null
last_login_at: date | null
```

### `management`

```text
_id: ObjectId
first_name: string
last_name: string
email: string
password_hash: string
created_at: date
```

Required index: `unique(email)`.

Proposed extension: `status: ACTIVE | SUSPENDED`.

### `company`

```text
_id: ObjectId
company_name: string
industry: string
location: string
website: string
contact_email: string
password_hash: string
verified: boolean
created_at: date
```

Required index: `unique(contact_email)`.

Proposed extensions:

```text
verification_status: PENDING | APPROVED | REJECTED | SUSPENDED
verified_at: date | null
rejection_reason: string | null
last_login_at: date | null
```

`verified` may be preserved for teammate compatibility while `verification_status` provides a clearer workflow. If both exist, their synchronization must be defined in one service.

### `resume`

```text
_id: ObjectId
student_id: ObjectId -> student._id
institute: string
education: string
cgpa: number
semester: number
experience_months: number
phone_number: string
skills: string[]
projects: string[]
embedding: number[]
updated_at: date
```

Required index: `unique(student_id)`.

Proposed extensions required by the existing student portal:

```text
location: string
summary: string
education_records: [{ title, detail }]
experience: [{ title, detail }]
revision: non-negative integer
read_at: date
```

`education` remains the normalized AI-friendly summary; `education_records` preserves structured UI records.

### `internship`

```text
_id: ObjectId
company_id: ObjectId -> company._id
title: string
description: string
duration: string
internship_mode: string
required_skills: string[]
min_cgpa: number
target_semester: number
min_experience_months: number
stipend: number
status: OPEN | CLOSED
dsl_policy: string
embedding: number[]
updated_at: date
```

Required indexes:

```text
index(company_id)
index(status)
```

Proposed portal extensions:

```text
location: string
deadline: date
created_at: date
logo_color: string | null
```

Open-listing queries should use both `status == OPEN` and a future `deadline` when present.

### `applications`

```text
_id: ObjectId
student_id: ObjectId -> student._id
resume_id: ObjectId -> resume._id
job_id: ObjectId -> internship._id
match_score: number
matched_skills: string[]
status: MATCHED | APPLIED | INTERVIEW | SELECTED | REJECTED
interview_details: object | null
tasks: object[]
created_at: date
```

Required indexes:

```text
unique(student_id, job_id)
index(job_id)
index(student_id, created_at descending)
```

Semantics:

- `MATCHED`: AI recommendation only.
- `APPLIED`: explicit student submission.
- The AI may create/update `MATCHED`; it must never set `APPLIED`.
- Applying to a previously matched role transitions the record from `MATCHED` to `APPLIED`.

Proposed status extensions:

```text
SHORTLISTED
WITHDRAWN
```

Proposed data extensions:

```text
note: string
profile_snapshot: object
cv_document_id: ObjectId | null
mentor: string | null
feedback: string | null
grade: string | null
withdrawn_at: date | null
updated_at: date
```

Status transitions should be validated by the owning service, not accepted as arbitrary client input.

### `notification_logs`

```text
_id: ObjectId
student_id: ObjectId -> student._id
resume_id: ObjectId -> resume._id
job_id: ObjectId -> internship._id
channel: string
status: string
sent_at: date
```

Required index: `unique(student_id, job_id)`.

Possible extensions: `error_code`, `attempt_count`, and `updated_at`, without storing provider secrets or sensitive message bodies.

### `agent_traces`

```text
_id: ObjectId
record_id: ObjectId
mode: string
verified_count: number
skill_gap_count: number
emails_sent: number
reasoning_trace: string[]
created_at: date
```

Traces must contain operational summaries only. Do not store private chain-of-thought, secrets, full CV contents, or unnecessary personal information.

### `platform_settings`

Recommended singleton ID: `global_config`.

```text
_id: string
min_match_score_threshold: number 0..100
university_min_cgpa: number 0..4
require_company_approval: boolean
enable_email_notifications: boolean
maintenance_mode: boolean
updated_at: date
```

The AI and relevant services should read these settings through a controlled service/repository boundary rather than hard-coding the match threshold.

## Additional approved/proposed collections

### `sessions`

Preserve refresh-session security across three account collections:

```text
_id: ObjectId
account_id: ObjectId
account_type: STUDENT | COMPANY | MANAGEMENT
token_hash: string
expires_at: date
revoked_at: date | null
created_at: date
updated_at: date
```

Indexes:

```text
index(account_id, account_type)
unique(token_hash)
TTL(expires_at)
```

This collection and its indexes have been initialized successfully in the shared database. It contained no session documents immediately after initialization.

### `student_documents`

Proposed replacement/evolution of `student_files`:

```text
_id: ObjectId
student_id: ObjectId -> student._id
slot: photo | cv | doc1..doc5
original_filename: string
mime_type: string
size: number
data: binary or approved storage reference
created_at: date
updated_at: date
```

Required index: `unique(student_id, slot)`.

Original CV data must remain separate from the normalized `resume` document.

The collection and index have been initialized; it was empty at initialization.

### `support_tickets`

Proposed shared support model:

```text
_id: ObjectId
account_id: ObjectId
account_type: STUDENT | COMPANY
status: OPEN | CLOSED
message: string
reply: string | null
created_at: date
updated_at: date
```

Required index: `index(account_id, account_type, updated_at descending)`.

The collection and index have been initialized; it was empty at initialization.

### `moderation_reports`

Additive administration extension; MongoDB creates it only when the first real report is written:

```text
_id: ObjectId
priority: HIGH | MEDIUM | LOW
title: string
subject: string
status: OPEN | UPHELD | DISMISSED
appeal: boolean
notes: string
created_at: date
updated_at: date
```

Recommended index: `index(status, priority, created_at descending)`. The management service can read an absent collection safely and does not seed demo reports.

Account moderation uses the canonical uppercase `status` field plus additive `status_notes` and `updated_at` fields on `student`, `company`, and `management`. Company approval additionally uses `approval_status` and `approval_notes`; the canonical `company.verified` boolean remains the login authority.

## Current local schema differences

### `accounts`

Current fields include email, password hash, lowercase role, account status, email verification, accepted terms, last login, and timestamps. It combines all roles into one collection.

Target mapping:

- Student accounts → `student`
- Organisation accounts → `company`
- Admin accounts → `management`

The migration must map fields and IDs; it must not simply rename `accounts`.

### `student_profiles`

Current profiles contain personal information, structured education/experience, skills, saved internship IDs, revision, and notification-read time.

Target mapping:

- Identity/name → `student`
- Academic/profile data → `resume`
- Saved internships require either a proposed `saved_internships` collection or an approved field extension. A separate collection is preferable for indexed ObjectId relationships.

Proposed `saved_internships`:

```text
_id: ObjectId
student_id: ObjectId
job_id: ObjectId
created_at: date
unique(student_id, job_id)
```

This collection and unique index have been initialized; it was empty at initialization.

### `student_roles`

Current records use frontend-oriented fields such as `company`, `workType`, `weeks`, `deadline`, and `published`, and may use string IDs.

Target: `internship`, joined to `company` through `company_id`, with canonical names and ObjectIds.

### `student_applications`

Current applications use UUID strings, copied role/company fields, title-case statuses, snapshots, tasks, feedback, and grades.

Target: ObjectId-based `applications`, canonical uppercase statuses, references, and approved extensions preserving the current functionality.

### `student_files` and `student_tickets`

These have no complete equivalent in the teammate contract. Preserve their behavior through `student_documents` and `support_tickets`; do not discard them during migration.

## Shared-database refactoring invariants

- Every migrated reference points to an existing target record.
- No student, company, or management password is re-exposed or logged.
- Existing canonical documents keep their ObjectIds and relationships.
- Refactored services do not rename, drop, wipe, or recreate shared collections destructively.
- New indexes are reviewed for compatibility with existing data before creation.
- Seed and demo scripts are never run against the shared environment unless explicitly designed and approved for it.

