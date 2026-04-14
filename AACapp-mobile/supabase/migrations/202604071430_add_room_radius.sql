alter table public.rooms
  add column if not exists radius numeric null;

comment on column public.rooms.radius is
  'Optional per-room BLE detection radius in meters. Null falls back to the existing app RSSI-based room detection behavior.';

drop policy if exists "Admins can update rooms" on public.rooms;
create policy "Admins can update rooms"
  on public.rooms
  for update
  to authenticated
  using (
    exists (
      select 1
      from public.user_profiles
      where user_profiles.id = auth.uid()
        and user_profiles.role = 'admin'
    )
  )
  with check (
    exists (
      select 1
      from public.user_profiles
      where user_profiles.id = auth.uid()
        and user_profiles.role = 'admin'
    )
  );
