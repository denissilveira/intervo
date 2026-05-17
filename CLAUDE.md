# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # start dev server on localhost:3000
npm run build     # production build (also catches type errors via Next.js)
npm run lint      # ESLint
node node_modules/typescript/bin/tsc --noEmit  # type-check only (tsc binary is broken in this project; use node directly)
```

> After any change, run the tsc command above to verify there are no type errors before considering the task done.

## Architecture

**Intervo** is a personal interview-tracking app. Single user, Google OAuth only.

### Data model (Supabase/PostgreSQL with RLS)

Three tables — all rows are scoped to `auth.uid()` via Row Level Security:
- `companies` — recruiter contact info
- `interview_processes` — a candidacy at a company (status, salary range, remote type, source link)
- `interview_stages` — individual interview rounds within a process (scheduled_at, score 1-5, meeting link, feedback)

Migration is in `supabase/migrations/001_initial.sql`. TypeScript types (hand-written, not generated) are in `src/lib/types/database.ts` — this is the source of truth for enum values and their display labels/colors.

### Next.js App Router layout

```
src/app/
  (auth)/login/         → public login page
  auth/callback/        → OAuth code-exchange route
  (dashboard)/          → protected layout with sidebar; all routes here require auth
    page.tsx            → dashboard (stats + upcoming stages)
    companies/[id]/     → company detail + its processes
    processes/[id]/     → process detail + interview stages
```

`src/middleware.ts` guards all routes: unauthenticated → `/login`, authenticated on `/login` → `/`.

### Supabase client pattern

- `src/lib/supabase/client.ts` — browser client (use in `'use client'` components and form submit handlers)
- `src/lib/supabase/server.ts` — server client (use in Server Components and route handlers; requires `await`)

### UI component library

Shadcn/ui v4 with **`@base-ui/react`** (not Radix UI). This is a breaking difference:
- Use `render={<Element />}` prop instead of `asChild` on Trigger/Close components
- `Select.Root` `onValueChange` callback type is `(value: string | null) => void` — always null-coalesce: `v ?? ''`
- Dialog/Sheet open state is controlled manually (`useState`) in wrapper components; do not rely on uncontrolled Trigger behavior

### Forms

All forms use `react-hook-form` + `zod`. Pattern: define a `schema`, infer `FormValues`, pass `zodResolver(schema)` to `useForm`. Mutations call the Supabase browser client directly then `router.refresh()` to revalidate Server Component data.
