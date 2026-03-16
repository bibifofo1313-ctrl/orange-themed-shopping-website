create or replace function public.upsert_profile_for_auth_user(
  p_auth_user_id uuid,
  p_display_name text default null,
  p_email text default null
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  next_profile_id uuid;
  normalized_email text;
  normalized_name text;
begin
  if p_auth_user_id is null then
    return null;
  end if;

  normalized_email := lower(
    coalesce(
      nullif(trim(p_email), ''),
      p_auth_user_id::text || '@no-email.local'
    )
  );

  normalized_name := trim(
    coalesce(
      nullif(trim(p_display_name), ''),
      split_part(normalized_email, '@', 1),
      'New Player'
    )
  );

  insert into public.profiles (auth_user_id, display_name)
  values (p_auth_user_id, normalized_name)
  on conflict (auth_user_id) do update
    set display_name = excluded.display_name,
        updated_at = now()
  returning id into next_profile_id;

  insert into public.profile_contacts (profile_id, email)
  values (next_profile_id, normalized_email)
  on conflict (profile_id) do update
    set email = excluded.email,
        updated_at = now();

  return next_profile_id;
end;
$$;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.upsert_profile_for_auth_user(
    new.id,
    new.raw_user_meta_data ->> 'name',
    new.email
  );

  return new;
end;
$$;

create or replace function public.ensure_current_profile(
  p_display_name text default null,
  p_email text default null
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
      auth.jwt() -> 'user_metadata' ->> 'name'
    ),
    coalesce(
      nullif(trim(p_email), ''),
      auth.email(),
      auth.jwt() ->> 'email'
    )
  );
end;
$$;

grant execute on function public.ensure_current_profile(text, text) to authenticated;
