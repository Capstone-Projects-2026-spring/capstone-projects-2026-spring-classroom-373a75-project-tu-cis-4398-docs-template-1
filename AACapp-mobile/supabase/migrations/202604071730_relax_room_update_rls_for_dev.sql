drop policy if exists "Admins can update rooms" on public.rooms;
drop policy if exists "Dev can update rooms" on public.rooms;

create policy "Dev can update rooms"
  on public.rooms
  for update
  to anon, authenticated
  using (true)
  with check (true);
