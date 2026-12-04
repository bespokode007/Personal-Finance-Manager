-- Our Money: initial schema. All money is whole paise (bigint). Balances are derived, never stored.

create table household_members (
  email text primary key,
  name  text not null
);

-- True when the signed-in user is Ali or his wife.
create function is_member() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from household_members where email = auth.jwt() ->> 'email')
$$;

create table accounts (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('bank', 'cash', 'fx')),
  name text not null,
  currency text not null default 'INR',
  last4 text check (last4 ~ '^[0-9]{4}$'),
  opening_balance bigint not null default 0, -- minor units of `currency`
  created_at timestamptz not null default now()
);

create table gold_items (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  grams numeric(10, 3) not null check (grams > 0),
  purity text not null check (purity in ('22K', '24K')),
  bought_on date,
  paid bigint check (paid >= 0)
);

create table qardan_deposits (
  id uuid primary key default gen_random_uuid(),
  amount bigint not null check (amount > 0),
  from_account uuid not null references accounts,
  given_on date not null,
  returns_on date not null,
  return_amount bigint not null check (return_amount > 0),
  status text not null default 'active' check (status in ('active', 'returned'))
);

create table transactions (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('expense', 'income', 'transfer')),
  amount bigint not null check (amount > 0),
  from_account uuid references accounts,
  to_account uuid references accounts,
  qardan_id uuid references qardan_deposits, -- set when money moves to or from a deposit
  category text,
  date date not null default current_date,
  note text,
  added_by text not null default (auth.jwt() ->> 'email'),
  is_agency boolean not null default false,
  created_at timestamptz not null default now(),
  check (
    (type = 'expense'  and from_account is not null and to_account is null) or
    (type = 'income'   and to_account is not null and from_account is null) or
    (type = 'transfer' and (from_account is not null or to_account is not null)
                       and from_account is distinct from to_account)
  )
);
create index on transactions (date desc);

create table budgets (
  id uuid primary key default gen_random_uuid(),
  month date not null check (extract(day from month) = 1),
  category text not null,
  limit_amount bigint not null check (limit_amount >= 0),
  unique (month, category)
);

create table subscriptions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  amount bigint not null check (amount > 0),
  cycle text not null default 'monthly' check (cycle in ('monthly', 'yearly')),
  renews_on date not null
);

-- code: USD, AED, ... or GOLD22 / GOLD24 (rupees per gram).
create table rates (
  code text primary key,
  inr_value numeric(14, 4) not null check (inr_value > 0),
  synced_at timestamptz not null default now(),
  is_manual boolean not null default false
);

-- Both household members see and edit everything; nobody else sees anything.
do $$
declare t text;
begin
  foreach t in array array['household_members','accounts','gold_items','qardan_deposits',
                           'transactions','budgets','subscriptions','rates'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy household on %I for all to authenticated using (is_member()) with check (is_member())', t);
  end loop;
end $$;
