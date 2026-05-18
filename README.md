# Intervo

A personal job interview tracker built for people who apply to multiple companies at once and need to keep everything organized — companies, open positions, interview rounds, feedback, and scheduled dates, all in one place.

## What it does

You land a lot of interviews at once and quickly lose track: what stage is each process at, who's the recruiter, when's the next call, what did they say last time? Intervo solves that.

- **Companies** — store name, website, and recruiter contact
- **Interview processes** — track each application with status, salary range, remote type, and a link to the job posting
- **Interview stages** — log each round with date, interviewer, meeting link, your personal score (1–5 stars), feedback received, and notes

The status pipeline covers the full lifecycle: `Bookmarked → Applied → Screening → Interviewing → Offer → Accepted` (plus `Rejected` and `Withdrawn`).

## Tech stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| UI components | Shadcn/ui v4 (`@base-ui/react`) |
| Backend / DB | Supabase (PostgreSQL + Row Level Security) |
| Auth | Google OAuth or email/password via Supabase Auth |
| Forms | React Hook Form + Zod |

## Running locally

### Prerequisites

- Node.js 18+
- [Podman](https://podman.io/) or Docker (for the local Supabase stack)

### 1. Install dependencies

```bash
npm install
```

### 2. Start the local Supabase stack

```bash
DOCKER_HOST=unix:///var/run/docker.sock supabase start
```

> **Podman users on macOS:** use `unix:///var/run/docker.sock` — this symlink is created automatically by Podman Desktop. If it doesn't exist, point it to your Podman machine socket: `podman machine inspect --format '{{.ConnectionInfo.PodmanSocket.Path}}'`.

On first run this pulls the Supabase Docker images (~2 GB). Subsequent starts are instant. The migration in `supabase/migrations/001_initial.sql` runs automatically.

### 3. Configure environment variables

```bash
cp .env.local.example .env.local
```

Get the local credentials from the Supabase status output:

```bash
DOCKER_HOST=unix:///var/run/docker.sock supabase status --output json
```

Fill in `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<ANON_KEY from supabase status>
```

### 4. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You'll see the landing page. Use **email + password** to sign in — no Google credentials needed locally. If the account doesn't exist yet it's created automatically.

### Stopping

```bash
# Stop the Next.js dev server
Ctrl+C

# Stop Supabase containers (keeps data)
DOCKER_HOST=unix:///var/run/docker.sock supabase stop

# Stop and wipe all local data
DOCKER_HOST=unix:///var/run/docker.sock supabase stop --no-backup
```

## Using the app

### Adding a company

Go to **Empresas → Adicionar**. Fill in the company name (required), website, and recruiter contact. A company is just a container — the actual job applications live under it.

### Tracking an interview process

Under a company, click **Novo processo** and fill in the role, status, salary range, and job posting link. You can also create processes directly from the **Processos** page and pick the company from the dropdown.

Update the status as the process evolves — this is the main signal on the dashboard.

### Logging interview stages

Open a process and click **Nova etapa**. Each stage has:

- **Name** — free text with autocomplete suggestions (e.g. "Entrevista técnica")
- **Order** — controls the display sequence
- **Status** — Pending / Scheduled / Completed / Cancelled
- **Date and time** — used for the upcoming interviews widget on the dashboard
- **Meeting link** — opens in a new tab from the stage card
- **Score** — your personal rating of how it went (1–5 stars)
- **Feedback** — what the interviewers said
- **Notes** — your own prep notes or observations

### Dashboard

The home screen shows: total processes, active count, interviewing count, offer count, the next 5 scheduled stages, and the 5 most recently updated processes. It updates in real time as you edit data.

## Deploying to production

### Supabase cloud

1. Create a project at [supabase.com](https://supabase.com)
2. Run the migration: paste `supabase/migrations/001_initial.sql` into the SQL Editor and execute
3. Enable Google OAuth: **Authentication → Providers → Google** (requires a Google Cloud OAuth client)
4. Copy the **Project URL** and **anon key** from **Settings → API**

### Vercel

```bash
npm install -g vercel
vercel
```

Set the environment variables in the Vercel dashboard:

```
NEXT_PUBLIC_SUPABASE_URL=https://<project>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
```

In Supabase → **Authentication → URL Configuration**:
- **Site URL**: `https://your-app.vercel.app`
- **Redirect URLs**: `https://your-app.vercel.app/**`

## Project structure

```
src/
├── app/
│   ├── (auth)/login/        # Landing page + login form
│   ├── auth/callback/       # OAuth code exchange
│   └── (dashboard)/         # All protected routes
│       ├── page.tsx         # Dashboard
│       ├── companies/       # Company list and detail
│       └── processes/       # Process list and detail (with stages)
├── components/
│   ├── companies/           # CompanyForm, CompanyDialog, DeleteCompanyButton
│   ├── processes/           # ProcessForm, ProcessDialog, DeleteProcessButton
│   ├── stages/              # StageForm, StageDialog, StageCard
│   └── layout/              # Sidebar
├── lib/
│   ├── supabase/            # client.ts (browser) and server.ts (RSC)
│   └── types/database.ts    # Hand-written TypeScript types + display labels
└── middleware.ts             # Auth guard: unauthenticated → /login
supabase/
└── migrations/001_initial.sql
```

## Development notes

Type-check before committing:

```bash
node node_modules/typescript/bin/tsc --noEmit
```

> The `tsc` binary is broken in this project — always invoke it via `node` directly.

The UI library is Shadcn/ui v4 which uses `@base-ui/react` instead of Radix UI. Two things that differ from the common Shadcn examples you'll find online:
- Trigger/Close components use `render={<Element />}` instead of `asChild`
- `Select.Root` `onValueChange` is typed `(value: string | null) => void` — always null-coalesce the value
