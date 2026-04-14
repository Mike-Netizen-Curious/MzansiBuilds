# Architecture

## Overview

MzansiBuilds is a full-stack web application built on Next.js 14 using the
App Router. The frontend and backend logic live in a single repository. The
database, authentication, and realtime functionality are provided by Supabase.

---

## Architecture diagram

```
Browser
  │
  ├── Next.js App (Vercel Edge)
  │     ├── Server Components  → read data at request time (no loading states)
  │     ├── Client Components  → interactive UI (forms, buttons, realtime)
  │     └── API Routes         → auth callbacks
  │
  └── Supabase
        ├── PostgreSQL          → all persistent data
        ├── Row Level Security  → access control at the database layer
        ├── Auth                → JWT-based sessions via cookies
        └── Realtime            → live comments and notifications
```

---

## Technical decisions

### Next.js App Router over Pages Router
Server Components allow data fetching at the component level without
useEffect or loading spinners. Pages that show project feeds and profiles
are fully server-rendered for fast initial load and good SEO.

### Supabase over a custom backend
The assignment required a working platform within a tight deadline. Supabase
provides auth, a Postgres database, row-level security, and realtime
subscriptions out of the box. This removed the need to build and secure a
separate API server.

### Row Level Security (RLS) over application-layer checks
Access control is enforced at the database level, not just in component
logic. Even if a UI bug exposes a button it shouldn't, the database will
reject the write. This is the correct security architecture for a
multi-tenant platform.

### Server Components for reads, Client Components for writes
Data that does not need interactivity (feed, project details, profile view,
wall) is fetched in Server Components — no client-side loading states, no
exposed API keys, fast page renders. Forms and realtime elements (comments,
notifications) are Client Components.

---

## Data flow — raising a hand to collaborate

```
1. Developer B clicks "Raise hand" on a project card (Client Component)
2. Client inserts a row into collab_requests (RLS: requester_id = auth.uid())
3. Client inserts a row into notifications for the project owner
4. Supabase Realtime fires a postgres_changes event to the owner's browser
5. The owner's NotificationBell badge increments in real time
6. Owner visits /notifications — sees the request with Accept / Decline
7. On Accept:
   a. collab_requests.status → 'accepted'
   b. Row inserted into project_collaborators
   c. Notification sent back to Developer B
8. Developer B now passes RLS checks on projects UPDATE and milestones INSERT
```

---

## Data flow — completing a project

```
1. Owner sets stage = 'completed' in EditProjectForm
2. Supabase UPDATE fires the on_project_stage_change trigger
3. Trigger sets is_completed = true and completed_at = now()
4. /wall page queries projects WHERE is_completed = true
5. Project appears on the Celebration Wall automatically
```

---



## Security model

| Concern | Approach |
|---|---|
| Authentication | Supabase Auth with httpOnly cookie sessions |
| Authorisation | Row Level Security on every table |
| Secret management | Environment variables via Vercel, never committed |
| Collaborator access | Separate `project_collaborators` table checked by RLS |
| Owner-only actions | Stage changes and deletes gated by `user_id = auth.uid()` |