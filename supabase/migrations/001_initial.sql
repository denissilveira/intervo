-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Companies table
create table public.companies (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  name        text not null,
  website     text,
  recruiter_name    text,
  recruiter_contact text,
  notes       text,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Interview processes table
create table public.interview_processes (
  id           uuid primary key default uuid_generate_v4(),
  user_id      uuid not null references auth.users(id) on delete cascade,
  company_id   uuid not null references public.companies(id) on delete cascade,
  role_title   text not null,
  status       text not null default 'bookmarked'
                 check (status in ('bookmarked','applied','screening','interviewing','offer','rejected','withdrawn','accepted')),
  salary_min   numeric,
  salary_max   numeric,
  currency     text default 'BRL',
  location     text,
  remote_type  text check (remote_type in ('remote','hybrid','onsite')),
  source_link  text,
  notes        text,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

-- Interview stages table
create table public.interview_stages (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid not null references auth.users(id) on delete cascade,
  process_id    uuid not null references public.interview_processes(id) on delete cascade,
  stage_name    text not null,
  stage_order   integer not null default 0,
  scheduled_at  timestamptz,
  status        text not null default 'pending'
                  check (status in ('pending','scheduled','completed','cancelled')),
  interviewer   text,
  meeting_link  text,
  feedback      text,
  your_score    integer check (your_score between 1 and 5),
  notes         text,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

-- Auto-update updated_at
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger companies_updated_at
  before update on public.companies
  for each row execute function public.set_updated_at();

create trigger processes_updated_at
  before update on public.interview_processes
  for each row execute function public.set_updated_at();

create trigger stages_updated_at
  before update on public.interview_stages
  for each row execute function public.set_updated_at();

-- Indexes
create index on public.interview_processes(user_id, status);
create index on public.interview_processes(company_id);
create index on public.interview_stages(process_id);
create index on public.interview_stages(user_id, scheduled_at);

-- Row Level Security
alter table public.companies           enable row level security;
alter table public.interview_processes enable row level security;
alter table public.interview_stages    enable row level security;

-- RLS policies — users can only see and modify their own data
create policy "companies: own rows" on public.companies
  using (user_id = auth.uid());

create policy "processes: own rows" on public.interview_processes
  using (user_id = auth.uid());

create policy "stages: own rows" on public.interview_stages
  using (user_id = auth.uid());
