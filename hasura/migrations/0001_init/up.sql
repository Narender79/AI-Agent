create extension if not exists pgcrypto;

do $$ begin
  create type org_role as enum ('owner', 'editor', 'viewer');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type step_type as enum (
    'llm_call',
    'http_request',
    'db_write',
    'notify',
    'conditional_branch',
    'approval_gate'
  );
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type trigger_type as enum ('manual', 'webhook', 'scheduled', 'database_event');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type run_status as enum ('queued', 'running', 'paused', 'succeeded', 'failed', 'cancelled');
exception
  when duplicate_object then null;
end $$;

do $$ begin
  create type step_run_status as enum ('pending', 'running', 'paused', 'succeeded', 'failed', 'skipped');
exception
  when duplicate_object then null;
end $$;

create table if not exists organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  quota_limit integer not null default 100,
  quota_used integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists org_members (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  user_id uuid not null,
  role org_role not null,
  created_at timestamptz not null default now(),
  unique (org_id, user_id)
);

create table if not exists workflows (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references organizations(id) on delete cascade,
  name text not null,
  description text,
  is_active boolean not null default true,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists workflow_steps (
  id uuid primary key default gen_random_uuid(),
  workflow_id uuid not null references workflows(id) on delete cascade,
  position integer not null,
  type step_type not null,
  config jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  unique (workflow_id, position)
);

create table if not exists workflow_triggers (
  id uuid primary key default gen_random_uuid(),
  workflow_id uuid not null references workflows(id) on delete cascade,
  type trigger_type not null,
  config jsonb not null default '{}'::jsonb,
  secret_hash text,
  created_at timestamptz not null default now()
);

create table if not exists workflow_runs (
  id uuid primary key default gen_random_uuid(),
  workflow_id uuid not null references workflows(id) on delete cascade,
  org_id uuid not null references organizations(id) on delete cascade,
  status run_status not null default 'queued',
  started_by uuid,
  triggered_by text,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  completed_at timestamptz
);

create table if not exists step_runs (
  id uuid primary key default gen_random_uuid(),
  workflow_run_id uuid not null references workflow_runs(id) on delete cascade,
  workflow_step_id uuid not null references workflow_steps(id) on delete cascade,
  status step_run_status not null default 'pending',
  input jsonb not null default '{}'::jsonb,
  output jsonb not null default '{}'::jsonb,
  error text,
  attempt_count integer not null default 0,
  approved_by uuid,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workflow_run_id, workflow_step_id)
);

create index if not exists idx_org_members_user_id on org_members(user_id);
create index if not exists idx_workflows_org_id on workflows(org_id);
create index if not exists idx_workflow_steps_workflow_id on workflow_steps(workflow_id);
create index if not exists idx_workflow_triggers_workflow_id on workflow_triggers(workflow_id);
create index if not exists idx_workflow_runs_org_id on workflow_runs(org_id);
create index if not exists idx_workflow_runs_workflow_id on workflow_runs(workflow_id);
create index if not exists idx_step_runs_run_id on step_runs(workflow_run_id);

create or replace view org_usage_monthly as
select
  o.id as org_id,
  o.name as org_name,
  date_trunc('month', now()) as usage_month,
  coalesce(count(wr.id), 0)::integer as run_count,
  o.quota_used,
  o.quota_limit
from organizations o
left join workflow_runs wr
  on wr.org_id = o.id
 and wr.created_at >= date_trunc('month', now())
group by o.id, o.name, o.quota_used, o.quota_limit;
