alter table public.reviews
  add column if not exists booking_id uuid references public.bookings(id) on delete set null,
  add column if not exists invite_token uuid,
  add column if not exists moderation_status text not null default 'pending',
  add column if not exists photo_url text,
  add column if not exists invitation_sent_at timestamptz;

do $$
begin
  if not exists (select 1 from pg_constraint where conname = 'reviews_moderation_status_check') then
    alter table public.reviews
      add constraint reviews_moderation_status_check
      check (moderation_status in ('pending', 'approved', 'rejected'));
  end if;
end $$;

update public.reviews
  set moderation_status = case when published then 'approved' else 'pending' end
  where moderation_status is null;

create unique index if not exists reviews_one_per_booking
  on public.reviews(booking_id) where booking_id is not null;

create unique index if not exists reviews_unique_invite_token
  on public.reviews(invite_token) where invite_token is not null;

create table if not exists public.review_invitations (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings(id) on delete cascade,
  tour_id uuid references public.tours(id) on delete set null,
  tour_title text not null,
  customer_name text not null,
  customer_email text,
  customer_phone text,
  token uuid not null unique default gen_random_uuid(),
  status text not null default 'pending' check (status in ('pending', 'sent', 'completed', 'expired')),
  created_at timestamptz not null default now(),
  sent_at timestamptz,
  expires_at timestamptz not null default (now() + interval '30 days')
);

alter table public.review_invitations enable row level security;

drop policy if exists "Staff can manage review invitations" on public.review_invitations;
create policy "Staff can manage review invitations"
  on public.review_invitations for all to public
  using (is_staff_or_admin())
  with check (is_staff_or_admin());

drop policy if exists "Public can submit reviews" on public.reviews;
create policy "Invited customers can submit reviews"
  on public.reviews for insert to public
  with check (
    booking_id is not null
    and invite_token is not null
    and published = false
    and moderation_status = 'pending'
  );

create or replace function public.get_review_invitation(p_token uuid)
returns table (
  booking_id uuid,
  tour_id uuid,
  tour_title text,
  customer_name text,
  token uuid
)
language sql
security definer
set search_path = public
as $$
  select i.booking_id, i.tour_id, i.tour_title, i.customer_name, i.token
  from public.review_invitations i
  where i.token = p_token
    and i.status in ('pending', 'sent')
    and i.expires_at > now()
  limit 1;
$$;

revoke all on function public.get_review_invitation(uuid) from public;
grant execute on function public.get_review_invitation(uuid) to anon, authenticated;

create or replace function public.complete_review_invitation(p_token uuid)
returns void
language sql
security definer
set search_path = public
as $$
  update public.review_invitations
  set status = 'completed'
  where token = p_token and status in ('pending', 'sent');
$$;

revoke all on function public.complete_review_invitation(uuid) from public;
grant execute on function public.complete_review_invitation(uuid) to anon, authenticated;
