-- CareCircle schema, membership helpers, and row-level security.
-- Apply this file in the Supabase SQL editor, or with the Supabase CLI.

create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null,
  created_at timestamptz not null default now()
);

create table public.circles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  join_code text not null unique,
  created_by uuid not null references auth.users (id),
  created_at timestamptz not null default now(),
  constraint circles_name_length check (char_length(trim(name)) between 1 and 80),
  constraint circles_join_code_format check (join_code ~ '^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$')
);

create table public.circle_members (
  circle_id uuid not null references public.circles (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'member',
  joined_at timestamptz not null default now(),
  primary key (circle_id, user_id),
  constraint circle_members_role_check check (role in ('owner', 'member'))
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references public.circles (id) on delete cascade,
  title text not null,
  notes text,
  assignee_id uuid references auth.users (id) on delete set null,
  due_date date,
  created_by uuid not null references auth.users (id),
  completed_at timestamptz,
  completed_by uuid references auth.users (id),
  created_at timestamptz not null default now(),
  constraint tasks_title_length check (char_length(trim(title)) between 1 and 120),
  constraint tasks_notes_length check (notes is null or char_length(notes) <= 500)
);

create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  circle_id uuid not null references public.circles (id) on delete cascade,
  name text not null,
  role text not null,
  phone text,
  notes text,
  created_by uuid not null references auth.users (id),
  created_at timestamptz not null default now(),
  constraint contacts_name_length check (char_length(trim(name)) between 1 and 80),
  constraint contacts_role_length check (char_length(trim(role)) between 1 and 80),
  constraint contacts_phone_length check (phone is null or char_length(phone) <= 40),
  constraint contacts_notes_length check (notes is null or char_length(notes) <= 500)
);

create index circle_members_user_id_idx on public.circle_members (user_id);
create index tasks_circle_id_idx on public.tasks (circle_id);
create index contacts_circle_id_idx on public.contacts (circle_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Member'
    )
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- STABLE + SECURITY DEFINER so policies can check membership without
-- recursive RLS lookups on circle_members.
create or replace function public.is_circle_member(target_circle_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.circle_members
    where circle_id = target_circle_id
      and user_id = auth.uid()
  );
$$;

revoke all on function public.is_circle_member(uuid) from public;
grant execute on function public.is_circle_member(uuid) to authenticated;

-- Create the circle and add the creator as owner in one transaction.
-- Direct inserts are blocked by RLS until membership exists.
create or replace function public.create_circle(p_name text, p_join_code text)
returns public.circles
language plpgsql
security definer
set search_path = public
as $$
declare
  new_circle public.circles;
  cleaned_name text := trim(p_name);
  cleaned_code text := upper(trim(p_join_code));
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  if cleaned_name is null or char_length(cleaned_name) < 1 or char_length(cleaned_name) > 80 then
    raise exception 'Invalid circle name';
  end if;

  if cleaned_code !~ '^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$' then
    raise exception 'Invalid join code';
  end if;

  insert into public.circles (name, join_code, created_by)
  values (cleaned_name, cleaned_code, auth.uid())
  returning * into new_circle;

  insert into public.circle_members (circle_id, user_id, role)
  values (new_circle.id, auth.uid(), 'owner');

  return new_circle;
end;
$$;

revoke all on function public.create_circle(text, text) from public;
grant execute on function public.create_circle(text, text) to authenticated;

-- Join by code without revealing whether a code exists beyond a generic failure.
create or replace function public.join_circle(p_code text)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  target public.circles;
  cleaned_code text := upper(trim(p_code));
begin
  if auth.uid() is null then
    raise exception 'Not authenticated';
  end if;

  select *
    into target
  from public.circles
  where join_code = cleaned_code;

  if target.id is null then
    raise exception 'Invalid join code';
  end if;

  insert into public.circle_members (circle_id, user_id, role)
  values (target.id, auth.uid(), 'member')
  on conflict (circle_id, user_id) do nothing;

  return target.id;
end;
$$;

revoke all on function public.join_circle(text) from public;
grant execute on function public.join_circle(text) to authenticated;

grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.circles to authenticated;
grant select, insert, update, delete on public.circle_members to authenticated;
grant select, insert, update, delete on public.tasks to authenticated;
grant select, insert, update, delete on public.contacts to authenticated;

alter table public.profiles enable row level security;
alter table public.circles enable row level security;
alter table public.circle_members enable row level security;
alter table public.tasks enable row level security;
alter table public.contacts enable row level security;

create policy profiles_select_visible
  on public.profiles
  for select
  to authenticated
  using (
    id = auth.uid()
    or exists (
      select 1
      from public.circle_members as mine
      join public.circle_members as theirs
        on mine.circle_id = theirs.circle_id
      where mine.user_id = auth.uid()
        and theirs.user_id = profiles.id
    )
  );

create policy profiles_update_own
  on public.profiles
  for update
  to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create policy circles_select_member
  on public.circles
  for select
  to authenticated
  using (public.is_circle_member(id));

create policy circles_insert_member
  on public.circles
  for insert
  to authenticated
  with check (public.is_circle_member(id) and created_by = auth.uid());

create policy circles_update_member
  on public.circles
  for update
  to authenticated
  using (public.is_circle_member(id))
  with check (public.is_circle_member(id));

create policy circles_delete_member
  on public.circles
  for delete
  to authenticated
  using (public.is_circle_member(id));

create policy circle_members_select_member
  on public.circle_members
  for select
  to authenticated
  using (public.is_circle_member(circle_id));

create policy circle_members_insert_member
  on public.circle_members
  for insert
  to authenticated
  with check (public.is_circle_member(circle_id));

create policy circle_members_update_member
  on public.circle_members
  for update
  to authenticated
  using (public.is_circle_member(circle_id))
  with check (public.is_circle_member(circle_id));

create policy circle_members_delete_member
  on public.circle_members
  for delete
  to authenticated
  using (public.is_circle_member(circle_id));

create policy tasks_select_member
  on public.tasks
  for select
  to authenticated
  using (public.is_circle_member(circle_id));

create policy tasks_insert_member
  on public.tasks
  for insert
  to authenticated
  with check (public.is_circle_member(circle_id) and created_by = auth.uid());

create policy tasks_update_member
  on public.tasks
  for update
  to authenticated
  using (public.is_circle_member(circle_id))
  with check (public.is_circle_member(circle_id));

create policy tasks_delete_member
  on public.tasks
  for delete
  to authenticated
  using (public.is_circle_member(circle_id));

create policy contacts_select_member
  on public.contacts
  for select
  to authenticated
  using (public.is_circle_member(circle_id));

create policy contacts_insert_member
  on public.contacts
  for insert
  to authenticated
  with check (public.is_circle_member(circle_id) and created_by = auth.uid());

create policy contacts_update_member
  on public.contacts
  for update
  to authenticated
  using (public.is_circle_member(circle_id))
  with check (public.is_circle_member(circle_id));

create policy contacts_delete_member
  on public.contacts
  for delete
  to authenticated
  using (public.is_circle_member(circle_id));
