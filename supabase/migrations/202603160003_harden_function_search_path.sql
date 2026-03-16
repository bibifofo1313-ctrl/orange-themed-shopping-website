create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.assign_listing_owner()
returns trigger
language plpgsql
set search_path = public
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
