-- All money is whole Indian rupees. A NULL price means "not set yet": the engine never guesses one.
create table admin_users (
  id serial primary key, email text not null unique, password_hash text not null, created_at timestamptz not null default now()
);
create table admin_sessions (
  token_hash text primary key, user_id int not null references admin_users on delete cascade, expires_at timestamptz not null
);
create table rate_limits (key text not null, at timestamptz not null default now());
create index on rate_limits (key, at);

create table settings (key text primary key, value jsonb not null);

create table seasons (
  id serial primary key, name text not null,
  start_md text not null check (start_md ~ '^[01]\d-[0-3]\d$'), end_md text not null check (end_md ~ '^[01]\d-[0-3]\d$'),
  priority int not null default 0
);
create table stays (
  id serial primary key, name text not null,
  kind text not null check (kind in ('hotel','resort','houseboat')),
  category text not null, location text not null, room_type text not null default 'Standard room',
  priority int not null default 0,
  max_extra_beds int not null default 1 check (max_extra_beds >= 0),
  child_free_upto int not null default 5, adult_from int not null default 12,
  active boolean not null default true, supplier text not null default '', rates_checked_on date, notes text not null default ''
);
create table stay_rates (
  id serial primary key, stay_id int not null references stays on delete cascade,
  season_id int references seasons on delete cascade,
  base_plan text not null default 'CP' check (base_plan in ('EP','CP','MAP','AP')),
  room int not null check (room >= 0), extra_bed int check (extra_bed >= 0),
  child_bed int check (child_bed >= 0), child_no_bed int check (child_no_bed >= 0),
  breakfast int check (breakfast >= 0), lunch int check (lunch >= 0), dinner int check (dinner >= 0),
  child_meal_percent int not null default 100 check (child_meal_percent between 0 and 100),
  unique nulls not distinct (stay_id, season_id)
);
create table vehicles (
  id serial primary key, slug text not null unique, name text not null, examples text not null default '',
  seats int not null check (seats > 0), bags int not null default 0, sort int not null default 0,
  image text not null default '', active boolean not null default true
);
create table vehicle_rates (
  id serial primary key, vehicle_id int not null references vehicles on delete cascade,
  season_id int references seasons on delete cascade,
  per_day int check (per_day >= 0), per_km int check (per_km >= 0), driver_night int not null default 0 check (driver_night >= 0),
  unique nulls not distinct (vehicle_id, season_id)
);
create table routes (
  id serial primary key, from_place text not null, to_place text not null, distance_km int check (distance_km > 0),
  unique (from_place, to_place), check (from_place <> to_place)
);
create table route_fares (
  id serial primary key, route_id int not null references routes on delete cascade, vehicle_id int not null references vehicles on delete cascade,
  one_way int not null check (one_way >= 0), round_trip int check (round_trip >= 0), unique (route_id, vehicle_id)
);
create table activities (
  id serial primary key, slug text not null unique, name text not null, details text not null default '',
  bucket text not null default 'sightseeing' check (bucket in ('sightseeing','extra')),
  unit text not null default 'person' check (unit in ('person','vehicle','booking','room')),
  price int check (price >= 0), child_price int check (child_price >= 0), child_free_below int not null default 0,
  sort int not null default 0, active boolean not null default true
);
create table packages (
  id serial primary key, slug text not null unique, title text not null, summary text not null,
  categories text[] not null default '{}', nights int not null check (nights between 1 and 21),
  start_from text not null default 'srinagar-airport', hotel_category text not null default '3-deluxe',
  stay_mix text not null default 'hotel_houseboat', meal_plan text not null default 'MAP', vehicle text not null default 'sedan',
  destinations text[] not null default '{}', seasons text[] not null default '{}',
  min_guests int not null default 1, max_guests int not null default 40,
  art text not null default 'dal', image text not null default '', sort int not null default 0, active boolean not null default true
);
create table testimonials (
  id serial primary key, name text not null, place text not null default '', trip text not null default '',
  quote text not null, rating int check (rating between 1 and 5), published boolean not null default false, sort int not null default 0
);
create table media (id uuid primary key default gen_random_uuid(), name text not null, mime text not null, bytes bytea not null, created_at timestamptz not null default now());

create sequence enquiry_no start 1001;
create table enquiries (
  id serial primary key, ref text not null unique default 'BG' || nextval('enquiry_no'), token text not null unique,
  kind text not null check (kind in ('tour','cab')),
  status text not null default 'New' check (status in ('New','Contacted','Quoted','Confirmed','Cancelled')),
  name text not null, whatsapp text not null, email text not null default '', city text not null default '',
  travel_date date not null, input jsonb not null, source jsonb not null default '{}', admin_notes text not null default '',
  consent boolean not null, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create index on enquiries (created_at desc);
create table quotes (
  id serial primary key, enquiry_id int not null references enquiries on delete cascade, version int not null,
  data jsonb not null, author text not null default 'engine', created_at timestamptz not null default now(), unique (enquiry_id, version)
);
create table notifications (
  id serial primary key, enquiry_id int not null references enquiries on delete cascade,
  channel text not null, status text not null, detail text not null default '', created_at timestamptz not null default now()
);
create table events (
  id bigserial primary key, name text not null, path text not null default '', campaign text not null default '', visitor text not null default '',
  created_at timestamptz not null default now()
);
create index on events (created_at, name);

-- Supabase exposes public tables through its own API. RLS with no policies closes that door;
-- this app connects as the table owner, from the server only.
do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' and tablename in
    ('admin_users','admin_sessions','rate_limits','settings','seasons','stays','stay_rates','vehicles','vehicle_rates','routes','route_fares','activities','packages','testimonials','media','enquiries','quotes','notifications','events')
  loop execute format('alter table %I enable row level security', t); end loop;
end $$;
