create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.upsert_profile_for_auth_user(
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'name',
      new.raw_user_meta_data ->> 'full_name',
      new.raw_user_meta_data ->> 'preferred_username'
    ),
    new.email,
    coalesce(
      new.raw_user_meta_data ->> 'username',
      new.raw_user_meta_data ->> 'preferred_username'
    )
  );

  return new;
end;
$$;

create or replace function public.ensure_current_profile(
  p_display_name text default null,
  p_email text default null,
  p_username text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
begin
  return public.upsert_profile_for_auth_user(
    auth.uid(),
    coalesce(
      nullif(trim(p_display_name), ''),
      auth.jwt() -> 'user_metadata' ->> 'name',
      auth.jwt() -> 'user_metadata' ->> 'full_name',
      auth.jwt() -> 'user_metadata' ->> 'preferred_username'
    ),
    coalesce(
      nullif(trim(p_email), ''),
      auth.email(),
      auth.jwt() ->> 'email'
    ),
    coalesce(
      nullif(trim(p_username), ''),
      auth.jwt() -> 'user_metadata' ->> 'username',
      auth.jwt() -> 'user_metadata' ->> 'preferred_username'
    )
  );
end;
$$;
