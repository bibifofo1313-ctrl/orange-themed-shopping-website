create index if not exists inquiry_items_listing_idx
on public.inquiry_items (listing_id);

create index if not exists newsletter_subscriptions_user_profile_idx
on public.newsletter_subscriptions (user_profile_id);

drop policy if exists "Sellers can manage listing images"
on public.listing_images;

create policy "Sellers can insert listing images"
on public.listing_images
for insert
to authenticated
with check (
  exists (
    select 1
    from public.listings as l
    where l.id = listing_images.listing_id
      and l.seller_profile_id = public.current_profile_id()
  )
);

create policy "Sellers can update listing images"
on public.listing_images
for update
to authenticated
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

create policy "Sellers can delete listing images"
on public.listing_images
for delete
to authenticated
using (
  exists (
    select 1
    from public.listings as l
    where l.id = listing_images.listing_id
      and l.seller_profile_id = public.current_profile_id()
  )
);

drop policy if exists "Owners can read their newsletter subscriptions"
on public.newsletter_subscriptions;

create policy "Owners can read their newsletter subscriptions"
on public.newsletter_subscriptions
for select
to authenticated
using (user_profile_id = public.current_profile_id());
