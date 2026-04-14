# MzansiBuilds

A platform for South African developers to build publicly and keep up with
what others are building. Share your projects, track milestones, collaborate,
and celebrate shipped work.

> Built for the Derivco Code Skills Challenge — April 2026

---

## Features

- **Account management** — sign up, log in, edit your developer profile
- **Project entries** — create projects with stage, tech stack, and support needed
- **Live feed** — see what others are building, comment, and raise a hand to collaborate
- **Milestone tracking** — log progress updates on your projects
- **Collaboration** — send and accept collaboration requests with notification system
- **Celebration Wall** — completed projects are automatically showcased

---

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 14 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS |
| Database | Supabase (PostgreSQL) |
| Auth | Supabase Auth |
| Realtime | Supabase Realtime |
| Deployment | Vercel |

---

## Getting started

### Prerequisites
- Node.js 20+
- A Supabase project
- A Vercel account (for deployment)

### Local setup

```bash
# 1. Clone the repository
git clone https://github.com/Mike-Netizen-Curious/mzansibuilds.git
cd mzansibuilds

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env.local
# Fill in your Supabase credentials in .env.local

# 4. Run the database migrations
# Copy the contents of docs/DATABASE.md SQL block
# and run it in your Supabase SQL Editor

# 5. Start the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### Environment variables

```env
NEXT_PUBLIC_SUPABASE_URL=https://rnvutjasdvbfvwwekbzp.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJudnV0amFzZHZiZnZ3d2VrYnpwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU1NDc2MjEsImV4cCI6MjA5MTEyMzYyMX0.Q0a0phxuVA4ky7inb5gShDVVMNghXU-2T4NfXIoAe4g
```

---

## Project structure

```
mzansibuilds/
├── app/
│   ├── auth/              # Login and signup pages
│   ├── feed/              # Live developer feed
│   ├── notifications/     # Notification centre
│   ├── profile/           # View and edit profiles
│   ├── projects/          # Create, view, edit projects + milestones
│   └── wall/              # Celebration wall
├── components/            # Shared UI components
├── lib/
│   └── supabase/          # Supabase client (browser + server)
├── docs/                  # Project documentation
└── .github/workflows/     # CI/CD pipelines
```

---

## Documentation

- [Architecture](docs/Architecture.md)
- [Database schema](docs/Database.md)
- [API reference](docs/API.md)
- [User guide](docs/UserGuide.md)

---


## Author

**Michael Bougardt** — [github.Mike-Netizen-Curious](https://github.com/Mike-Netizen-Curious)