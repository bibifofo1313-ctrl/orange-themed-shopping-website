create type public.listing_type as enum ('blade', 'rubber');
create type public.listing_condition as enum ('new_in_box', 'used_excellent', 'good');
create type public.listing_status as enum ('draft', 'active', 'reserved', 'sold', 'archived');
create type public.inquiry_status as enum ('pending', 'in_review', 'completed', 'cancelled');
create type public.newsletter_status as enum ('subscribed', 'unsubscribed');

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users (id) on delete set null,
  legacy_user_id text unique,
  display_name text not null check (char_length(trim(display_name)) >= 2),
  avatar_url text,
  city text,
  rating_average numeric(2,1) not null default 5.0 check (rating_average >= 0 and rating_average <= 5),
  rating_count integer not null default 0 check (rating_count >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.profile_contacts (
  profile_id uuid primary key references public.profiles (id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profile_contacts_email_lowercase check (email = lower(email))
);

create unique index profile_contacts_email_key on public.profile_contacts (email);

create table public.listings (
  id uuid primary key default gen_random_uuid(),
  legacy_product_id text unique,
  seller_profile_id uuid not null references public.profiles (id) on delete restrict,
  title text not null check (char_length(trim(title)) >= 2),
  brand text not null check (char_length(trim(brand)) >= 2),
  product_type public.listing_type not null,
  condition public.listing_condition not null,
  status public.listing_status not null default 'active',
  price integer not null check (price > 0),
  original_price integer check (original_price is null or original_price >= price),
  speed smallint not null check (speed between 1 and 10),
  spin smallint not null check (spin between 1 and 10),
  control smallint not null check (control between 1 and 10),
  description text not null check (char_length(trim(description)) >= 16),
  primary_image_url text,
  is_featured_deal boolean not null default false,
  is_new_arrival boolean not null default false,
  listed_at date not null default ((now() at time zone 'utc'))::date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index listings_status_listed_at_idx on public.listings (status, listed_at desc);
create index listings_seller_idx on public.listings (seller_profile_id, listed_at desc);
create index listings_brand_idx on public.listings (brand);
create index listings_type_idx on public.listings (product_type);
create index listings_price_idx on public.listings (price);

create table public.listing_images (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings (id) on delete cascade,
  image_url text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create unique index listing_images_listing_sort_key on public.listing_images (listing_id, sort_order);

create table public.favorites (
  user_profile_id uuid not null references public.profiles (id) on delete cascade,
  listing_id uuid not null references public.listings (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_profile_id, listing_id)
);

create index favorites_listing_idx on public.favorites (listing_id);

create table public.inquiries (
  id uuid primary key default gen_random_uuid(),
  legacy_transaction_id text unique,
  buyer_profile_id uuid not null references public.profiles (id) on delete restrict,
  status public.inquiry_status not null default 'pending',
  total_items integer not null check (total_items > 0),
  total_amount integer not null check (total_amount >= 0),
  notes text,
  submitted_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index inquiries_buyer_idx on public.inquiries (buyer_profile_id, submitted_at desc);
create index inquiries_status_idx on public.inquiries (status, submitted_at desc);

create table public.inquiry_items (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.inquiries (id) on delete cascade,
  listing_id uuid references public.listings (id) on delete set null,
  seller_profile_id uuid not null references public.profiles (id) on delete restrict,
  item_title text not null,
  item_brand text not null,
  quantity integer not null check (quantity > 0),
  unit_price integer not null check (unit_price > 0),
  amount integer generated always as (quantity * unit_price) stored,
  created_at timestamptz not null default now()
);

create index inquiry_items_inquiry_idx on public.inquiry_items (inquiry_id);
create index inquiry_items_seller_idx on public.inquiry_items (seller_profile_id, created_at desc);

create table public.newsletter_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_profile_id uuid references public.profiles (id) on delete set null,
  email text not null,
  status public.newsletter_status not null default 'subscribed',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint newsletter_subscriptions_email_lowercase check (email = lower(email))
);

create unique index newsletter_subscriptions_email_key on public.newsletter_subscriptions (email);

create trigger touch_profiles_updated_at
before update on public.profiles
for each row
execute function public.touch_updated_at();

create trigger touch_profile_contacts_updated_at
before update on public.profile_contacts
for each row
execute function public.touch_updated_at();

create trigger touch_listings_updated_at
before update on public.listings
for each row
execute function public.touch_updated_at();

create trigger touch_inquiries_updated_at
before update on public.inquiries
for each row
execute function public.touch_updated_at();

create trigger touch_newsletter_subscriptions_updated_at
before update on public.newsletter_subscriptions
for each row
execute function public.touch_updated_at();

create or replace function public.current_profile_id()
returns uuid
language sql
stable
security definer
set search_path = public
as $$
  select p.id
  from public.profiles as p
  where p.auth_user_id = auth.uid()
  limit 1;
$$;

grant execute on function public.current_profile_id() to anon, authenticated;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  next_profile_id uuid;
  normalized_email text;
  normalized_name text;
begin
  normalized_email := lower(coalesce(new.email, new.id::text || '@no-email.local'));
  normalized_name := trim(
    coalesce(
      new.raw_user_meta_data ->> 'name',
      split_part(normalized_email, '@', 1),
      'שחקן חדש'
    )
  );

  insert into public.profiles (auth_user_id, display_name)
  values (new.id, normalized_name)
  on conflict (auth_user_id) do update
    set display_name = excluded.display_name,
        updated_at = now()
  returning id into next_profile_id;

  insert into public.profile_contacts (profile_id, email)
  values (next_profile_id, normalized_email)
  on conflict (profile_id) do update
    set email = excluded.email,
        updated_at = now();

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;

create trigger on_auth_user_created
after insert on auth.users
for each row
execute function public.handle_new_auth_user();

create or replace function public.assign_listing_owner()
returns trigger
language plpgsql
as $$
begin
  if new.seller_profile_id is null then
    new.seller_profile_id := public.current_profile_id();
  end if;

  if new.seller_profile_id is null then
    raise exception 'seller_profile_id is required';
  end if;

  return new;
end;
$$;

create trigger assign_listing_owner_before_insert
before insert on public.listings
for each row
execute function public.assign_listing_owner();

create or replace function public.create_inquiry(p_items jsonb, p_notes text default null)
returns table (
  inquiry_id uuid,
  status public.inquiry_status,
  total_items integer,
  total_amount integer,
  submitted_at timestamptz
)
language plpgsql
security definer
set search_path = public
as $$
declare
  buyer_profile_id uuid;
  requested_count integer;
  found_count integer;
  next_total_items integer;
  next_total_amount integer;
  next_inquiry_id uuid;
  next_status public.inquiry_status;
  next_submitted_at timestamptz;
begin
  buyer_profile_id := public.current_profile_id();

  if buyer_profile_id is null then
    raise exception 'Authentication is required to create an inquiry';
  end if;

  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'At least one inquiry item is required';
  end if;

  with requested as (
    select
      (item ->> 'listing_id')::uuid as listing_id,
      greatest(coalesce((item ->> 'quantity')::integer, 1), 1) as quantity
    from jsonb_array_elements(p_items) as item
  ),
  normalized as (
    select listing_id, sum(quantity)::integer as quantity
    from requested
    where listing_id is not null
    group by listing_id
  ),
  priced as (
    select
      l.id,
      l.price,
      n.quantity
    from normalized as n
    join public.listings as l
      on l.id = n.listing_id
    where l.status = 'active'
  ),
  validation as (
    select
      (select count(*) from normalized) as requested_count,
      count(*)::integer as found_count,
      coalesce(sum(quantity), 0)::integer as total_items,
      coalesce(sum(price * quantity), 0)::integer as total_amount
    from priced
  )
  select
    validation.requested_count,
    validation.found_count,
    validation.total_items,
    validation.total_amount
  into
    requested_count,
    found_count,
    next_total_items,
    next_total_amount
  from validation;

  if requested_count is null or requested_count = 0 then
    raise exception 'No valid listing identifiers were provided';
  end if;

  if found_count <> requested_count then
    raise exception 'One or more listings are unavailable for inquiry';
  end if;

  insert into public.inquiries (buyer_profile_id, status, total_items, total_amount, notes)
  values (buyer_profile_id, 'pending', next_total_items, next_total_amount, p_notes)
  returning id, status, submitted_at
  into next_inquiry_id, next_status, next_submitted_at;

  insert into public.inquiry_items (
    inquiry_id,
    listing_id,
    seller_profile_id,
    item_title,
    item_brand,
    quantity,
    unit_price
  )
  with requested as (
    select
      (item ->> 'listing_id')::uuid as listing_id,
      greatest(coalesce((item ->> 'quantity')::integer, 1), 1) as quantity
    from jsonb_array_elements(p_items) as item
  ),
  normalized as (
    select listing_id, sum(quantity)::integer as quantity
    from requested
    where listing_id is not null
    group by listing_id
  )
  select
    next_inquiry_id,
    l.id,
    l.seller_profile_id,
    l.title,
    l.brand,
    normalized.quantity,
    l.price
  from normalized
  join public.listings as l
    on l.id = normalized.listing_id
  where l.status = 'active';

  return query
  select
    next_inquiry_id,
    next_status,
    next_total_items,
    next_total_amount,
    next_submitted_at;
end;
$$;

grant execute on function public.create_inquiry(jsonb, text) to authenticated;

create or replace view public.marketplace_listing_feed
with (security_invoker = true) as
select
  l.id,
  l.legacy_product_id,
  l.title,
  l.brand,
  l.product_type,
  l.condition,
  l.status,
  l.price,
  l.original_price,
  l.speed,
  l.spin,
  l.control,
  l.description,
  coalesce(
    array_agg(li.image_url order by li.sort_order) filter (where li.image_url is not null),
    case
      when l.primary_image_url is not null then array[l.primary_image_url]
      else array[]::text[]
    end
  ) as images,
  l.primary_image_url,
  l.is_featured_deal,
  l.is_new_arrival,
  l.listed_at,
  l.created_at,
  p.id as seller_profile_id,
  p.legacy_user_id as seller_legacy_user_id,
  p.display_name as seller_name,
  p.rating_average as seller_rating,
  p.rating_count as seller_rating_count
from public.listings as l
join public.profiles as p
  on p.id = l.seller_profile_id
left join public.listing_images as li
  on li.listing_id = l.id
group by
  l.id,
  p.id;

grant usage on schema public to anon, authenticated;

revoke all on table public.profile_contacts from anon, authenticated;
revoke all on table public.newsletter_subscriptions from anon, authenticated;
grant select on table public.profiles to anon, authenticated;
grant select on table public.listings to anon, authenticated;
grant insert, update, delete on table public.listings to authenticated;
grant select on table public.listing_images to anon, authenticated;
grant insert, update, delete on table public.listing_images to authenticated;
grant select, insert, delete on table public.favorites to authenticated;
grant select on table public.inquiries to authenticated;
grant select on table public.inquiry_items to authenticated;
grant insert on table public.newsletter_subscriptions to anon;
grant select, insert, update, delete on table public.newsletter_subscriptions to authenticated;
grant select on table public.marketplace_listing_feed to anon, authenticated;
grant select, update on table public.profile_contacts to authenticated;

alter table public.profiles enable row level security;
alter table public.profile_contacts enable row level security;
alter table public.listings enable row level security;
alter table public.listing_images enable row level security;
alter table public.favorites enable row level security;
alter table public.inquiries enable row level security;
alter table public.inquiry_items enable row level security;
alter table public.newsletter_subscriptions enable row level security;

create policy "Public profiles are readable"
on public.profiles
for select
using (true);

create policy "Own contact details are readable"
on public.profile_contacts
for select
using (profile_id = public.current_profile_id());

create policy "Own contact details are editable"
on public.profile_contacts
for update
using (profile_id = public.current_profile_id())
with check (profile_id = public.current_profile_id());

create policy "Marketplace listings are public when active"
on public.listings
for select
using (status = 'active' or seller_profile_id = public.current_profile_id());

create policy "Sellers can create their own listings"
on public.listings
for insert
with check (seller_profile_id = public.current_profile_id());

create policy "Sellers can update their own listings"
on public.listings
for update
using (seller_profile_id = public.current_profile_id())
with check (seller_profile_id = public.current_profile_id());

create policy "Sellers can delete their own listings"
on public.listings
for delete
using (seller_profile_id = public.current_profile_id());

create policy "Listing images are public"
on public.listing_images
for select
using (true);

create policy "Sellers can manage listing images"
on public.listing_images
for all
using (
  exists (
    select 1
    from public.listings as l
    where l.id = listing_images.listing_id
      and l.seller_profile_id = public.current_profile_id()
  )
)
with check (
  exists (
    select 1
    from public.listings as l
    where l.id = listing_images.listing_id
      and l.seller_profile_id = public.current_profile_id()
  )
);

create policy "Users can read their own favorites"
on public.favorites
for select
using (user_profile_id = public.current_profile_id());

create policy "Users can save their own favorites"
on public.favorites
for insert
with check (user_profile_id = public.current_profile_id());

create policy "Users can remove their own favorites"
on public.favorites
for delete
using (user_profile_id = public.current_profile_id());

create policy "Inquiry participants can read inquiries"
on public.inquiries
for select
using (
  buyer_profile_id = public.current_profile_id()
  or exists (
    select 1
    from public.inquiry_items as ii
    where ii.inquiry_id = inquiries.id
      and ii.seller_profile_id = public.current_profile_id()
  )
);

create policy "Inquiry participants can read inquiry items"
on public.inquiry_items
for select
using (
  exists (
    select 1
    from public.inquiries as i
    where i.id = inquiry_items.inquiry_id
      and (
        i.buyer_profile_id = public.current_profile_id()
        or inquiry_items.seller_profile_id = public.current_profile_id()
      )
  )
);

create policy "Owners can read their newsletter subscriptions"
on public.newsletter_subscriptions
for select
using (
  user_profile_id = public.current_profile_id()
  or (
    user_profile_id is null
    and auth.role() = 'service_role'
  )
);

create policy "Authenticated users can create their own newsletter subscriptions"
on public.newsletter_subscriptions
for insert
to authenticated
with check (
  user_profile_id is null
  or user_profile_id = public.current_profile_id()
);

create policy "Anonymous newsletter signup is allowed"
on public.newsletter_subscriptions
for insert
to anon
with check (user_profile_id is null);

create policy "Owners can update their newsletter subscriptions"
on public.newsletter_subscriptions
for update
using (user_profile_id = public.current_profile_id())
with check (user_profile_id = public.current_profile_id());

create policy "Owners can delete their newsletter subscriptions"
on public.newsletter_subscriptions
for delete
using (user_profile_id = public.current_profile_id());
