create table if not exists public.course_progress (
  course_id text primary key,
  status text not null check (status in ('done', 'ip', 'signup', 'next', 'retake', 'todo')),
  note text,
  updated_at timestamptz not null default now()
);

alter table public.course_progress
add column if not exists note text;

-- Allowed statuses (re-run safe; updates older tables that lack 'signup'/'next').
alter table public.course_progress drop constraint if exists course_progress_status_check;
alter table public.course_progress
add constraint course_progress_status_check
check (status in ('done', 'ip', 'signup', 'next', 'retake', 'todo'));

alter table public.course_progress enable row level security;

drop policy if exists "Course progress is publicly readable" on public.course_progress;
create policy "Course progress is publicly readable"
on public.course_progress
for select
using (true);

drop policy if exists "Authenticated users can insert progress" on public.course_progress;
create policy "Authenticated users can insert progress"
on public.course_progress
for insert
to authenticated
with check (true);

drop policy if exists "Authenticated users can update progress" on public.course_progress;
create policy "Authenticated users can update progress"
on public.course_progress
for update
to authenticated
using (true)
with check (true);

drop policy if exists "Authenticated users can delete progress" on public.course_progress;
create policy "Authenticated users can delete progress"
on public.course_progress
for delete
to authenticated
using (true);
