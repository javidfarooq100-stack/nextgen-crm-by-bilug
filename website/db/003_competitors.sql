-- Prices other companies advertise. Staff reference only: the quotation engine never reads this table.
create table competitor_rates (
  id serial primary key, company text not null, item text not null,
  segment text not null check (segment in ('tour-3n','tour-4n','tour-5n','tour-6n','honeymoon','offbeat','cab-day','cab-trip')),
  class text not null check (class in ('3-star','4-star','5-star','sedan','suv','crysta','tempo')),
  party text not null default '', price int not null check (price > 0), price_to int check (price_to >= price),
  basis text not null check (basis in ('person','couple','vehicle')),
  gst text not null default 'unknown' check (gst in ('extra','included','unknown')),
  notes text not null default '', source_url text not null check (source_url ~ '^https?://'), checked_on date not null
);
alter table competitor_rates enable row level security;
