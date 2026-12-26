-- Adura Music Consult starter schema.
-- Apply this migration in the AMC Supabase project's SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  role text not null default 'student' check (role in ('student','parent','tutor','admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.prevent_profile_role_change()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  if auth.uid() is not null and new.role is distinct from old.role then
    raise exception 'Only a trusted administrator can change account roles';
  end if;
  new.updated_at = now();
  return new;
end;
$$;
drop trigger if exists profiles_protect_role on public.profiles;
create trigger profiles_protect_role before update on public.profiles
for each row execute function public.prevent_profile_role_change();

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.is_amc_staff()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.profiles where id = auth.uid() and role in ('admin','tutor')); $$;
create or replace function public.is_amc_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin'); $$;

create table if not exists public.programmes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  email text,
  interest text not null default 'General enquiry',
  message text not null default '',
  status text not null default 'new' check (status in ('new','contacted','closed')),
  created_at timestamptz not null default now()
);
create table if not exists public.enrollments (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  programme_id uuid references public.programmes(id) on delete set null,
  level text,
  delivery_mode text check (delivery_mode in ('virtual','on_site')),
  status text not null default 'pending' check (status in ('pending','active','paused','completed','cancelled')),
  created_at timestamptz not null default now()
);
create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  tutor_id uuid references public.profiles(id) on delete set null,
  programme_id uuid references public.programmes(id) on delete set null,
  starts_at timestamptz not null,
  duration_minutes integer not null default 60,
  format text not null default 'virtual' check (format in ('virtual','on_site')),
  meeting_url text,
  topic text,
  notes text,
  created_at timestamptz not null default now()
);
create table if not exists public.attendance (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  status text not null check (status in ('present','absent','excused')),
  tutor_note text,
  created_at timestamptz not null default now(),
  unique (lesson_id, student_id)
);
create table if not exists public.learning_resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  storage_path text,
  programme_id uuid references public.programmes(id) on delete set null,
  published boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  instructions text not null default '',
  student_id uuid references public.profiles(id) on delete cascade,
  tutor_id uuid references public.profiles(id) on delete set null,
  due_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.assignment_submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  storage_path text,
  student_note text,
  tutor_feedback text,
  submitted_at timestamptz not null default now()
);
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text not null default '',
  category text not null default 'Accessories',
  price_ngn integer,
  stock_count integer not null default 0,
  image_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  status text not null default 'pending' check (status in ('pending','paid','processing','shipped','completed','cancelled')),
  total_ngn integer not null default 0,
  delivery_address text,
  payment_reference text,
  created_at timestamptz not null default now()
);
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price_ngn integer not null default 0
);
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null default '',
  published boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
alter table public.programmes enable row level security;
alter table public.enquiries enable row level security;
alter table public.enrollments enable row level security;
alter table public.lessons enable row level security;
alter table public.attendance enable row level security;
alter table public.learning_resources enable row level security;
alter table public.assignments enable row level security;
alter table public.assignment_submissions enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.announcements enable row level security;

create policy "profiles read own or staff" on public.profiles for select to authenticated using (id = auth.uid() or public.is_amc_staff());
create policy "profiles update own basic info" on public.profiles for update to authenticated using (id = auth.uid() or public.is_amc_admin()) with check (id = auth.uid() or public.is_amc_admin());
create policy "programmes public read active" on public.programmes for select using (active or public.is_amc_staff());
create policy "programmes admin manage" on public.programmes for all to authenticated using (public.is_amc_admin()) with check (public.is_amc_admin());
create policy "enquiries public submit" on public.enquiries for insert with check (length(trim(full_name)) > 0 and length(trim(phone)) > 0);
create policy "enquiries staff read" on public.enquiries for select to authenticated using (public.is_amc_staff());
create policy "enquiries admin manage" on public.enquiries for update to authenticated using (public.is_amc_admin()) with check (public.is_amc_admin());
create policy "enrollments student or staff read" on public.enrollments for select to authenticated using (student_id = auth.uid() or public.is_amc_staff());
create policy "enrollments staff manage" on public.enrollments for all to authenticated using (public.is_amc_staff()) with check (public.is_amc_staff());
create policy "lessons student tutor staff read" on public.lessons for select to authenticated using (student_id = auth.uid() or tutor_id = auth.uid() or public.is_amc_staff());
create policy "lessons staff manage" on public.lessons for all to authenticated using (public.is_amc_staff()) with check (public.is_amc_staff());
create policy "attendance student tutor staff read" on public.attendance for select to authenticated using (student_id = auth.uid() or public.is_amc_staff());
create policy "attendance staff manage" on public.attendance for all to authenticated using (public.is_amc_staff()) with check (public.is_amc_staff());
create policy "resources published or staff read" on public.learning_resources for select using (published or public.is_amc_staff());
create policy "resources staff manage" on public.learning_resources for all to authenticated using (public.is_amc_staff()) with check (public.is_amc_staff());
create policy "assignments student or staff read" on public.assignments for select to authenticated using (student_id = auth.uid() or public.is_amc_staff());
create policy "assignments staff manage" on public.assignments for all to authenticated using (public.is_amc_staff()) with check (public.is_amc_staff());
create policy "submissions student or staff read" on public.assignment_submissions for select to authenticated using (student_id = auth.uid() or public.is_amc_staff());
create policy "students submit assignments" on public.assignment_submissions for insert to authenticated with check (student_id = auth.uid());
create policy "staff review submissions" on public.assignment_submissions for update to authenticated using (public.is_amc_staff()) with check (public.is_amc_staff());
create policy "products public read active" on public.products for select using (active or public.is_amc_staff());
create policy "products admin manage" on public.products for all to authenticated using (public.is_amc_admin()) with check (public.is_amc_admin());
create policy "customer order read" on public.orders for select to authenticated using (customer_id = auth.uid() or public.is_amc_admin());
create policy "customer place own order" on public.orders for insert to authenticated with check (customer_id = auth.uid());
create policy "admin manage orders" on public.orders for update to authenticated using (public.is_amc_admin()) with check (public.is_amc_admin());
create policy "customer order items read" on public.order_items for select to authenticated using (exists (select 1 from public.orders o where o.id = order_id and (o.customer_id = auth.uid() or public.is_amc_admin())));
create policy "customer add own order items" on public.order_items for insert to authenticated with check (exists (select 1 from public.orders o where o.id = order_id and o.customer_id = auth.uid()));
create policy "announcements public read published" on public.announcements for select using (published or public.is_amc_staff());
create policy "announcements admin manage" on public.announcements for all to authenticated using (public.is_amc_admin()) with check (public.is_amc_admin());

grant usage on schema public to anon, authenticated;
grant select on public.programmes, public.products, public.learning_resources, public.announcements to anon, authenticated;
grant insert on public.enquiries to anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;
grant usage, select on all sequences in schema public to authenticated;
