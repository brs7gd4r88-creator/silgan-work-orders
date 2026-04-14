-- People table
create table people (
  id bigint generated always as identity primary key,
  name text not null,
  title text,
  "group" text not null check ("group" in ('line', 'shop', 'management')),
  line_number smallint,
  shift text check (shift in ('day', 'swing', 'graveyard')),
  created_at timestamptz default now()
);

-- Work orders table
create table work_orders (
  id bigint generated always as identity primary key,
  line_number smallint not null check (line_number between 1 and 8),
  description text not null,
  priority text not null check (priority in ('emergency', 'high', 'normal')),
  status text not null default 'open' check (status in ('open', 'accepted', 'in_progress', 'complete')),
  submitted_by text not null,
  submitted_at timestamptz default now(),
  accepted_by text,
  accepted_at timestamptz,
  assigned_by text,
  scheduled_date date,
  completed_at timestamptz
);

-- Shop help requests table
create table shop_help_requests (
  id bigint generated always as identity primary key,
  line_number smallint not null check (line_number between 1 and 8),
  requested_by text not null,
  note text,
  requested_at timestamptz default now()
);

-- Push subscriptions table
create table push_subscriptions (
  id bigint generated always as identity primary key,
  person_name text not null,
  person_group text not null,
  endpoint text not null unique,
  p256dh text not null,
  auth text not null,
  created_at timestamptz default now()
);

-- Enable realtime on work_orders and shop_help_requests
alter publication supabase_realtime add table work_orders;
alter publication supabase_realtime add table shop_help_requests;

-- Allow anonymous read/write (no auth for v1)
alter table people enable row level security;
alter table work_orders enable row level security;
alter table shop_help_requests enable row level security;
alter table push_subscriptions enable row level security;

create policy "Allow all on people" on people for all using (true) with check (true);
create policy "Allow all on work_orders" on work_orders for all using (true) with check (true);
create policy "Allow all on shop_help_requests" on shop_help_requests for all using (true) with check (true);
create policy "Allow all on push_subscriptions" on push_subscriptions for all using (true) with check (true);
