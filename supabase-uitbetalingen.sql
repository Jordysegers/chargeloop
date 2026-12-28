-- ChargeLoop uitbetalingen: eenmalig uitvoeren in Supabase (SQL Editor > New query > plak > Run)
-- Voer eerst supabase-partners.sql uit. Dit bestand mag je veilig nog een keer uitvoeren.

-- 1. Wat de partner zelf kiest: hoe vaak uitbetalen en op welke rekening
create table if not exists public.partner_payout_settings (
  partner_id uuid primary key references public.partners(id) on delete cascade,
  freq text not null default 'month' check (freq in ('month','quarter','halfyear','year')),
  account_name text not null default '' check (length(account_name) <= 100),
  iban text not null default '' check (iban = '' or iban ~ '^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$'),
  iban_changed_at timestamptz,               -- wordt door de database gezet, niet door de partner
  updated_at timestamptz not null default now()
);

-- 2. Afgesloten periodes met het definitieve bedrag
create table if not exists public.payouts (
  id uuid primary key default gen_random_uuid(),
  partner_id uuid references public.partners(id) on delete set null,  -- historie blijft bewaard
  partner_name text not null,
  partner_email text not null default '',
  freq text not null,
  period_start date not null,
  period_end date not null,
  rentals integer not null default 0,
  gross_cents bigint not null default 0,
  fee_cents bigint not null default 0,
  net_cents bigint not null default 0,
  share_pct numeric(5,2) not null,
  amount_cents bigint not null check (amount_cents >= 0),
  readers jsonb not null default '[]'::jsonb,
  status text not null default 'open' check (status in ('open','paid','none')),  -- none = niets uit te betalen
  paid_at timestamptz,
  paid_iban text,
  created_at timestamptz not null default now(),
  check (period_end >= period_start),
  unique (partner_id, period_start)
);
create index if not exists payouts_status_idx on public.payouts (status, period_end);

-- Wijzigt een bestaand rekeningnummer, dan ziet de beheerder dat voordat hij overmaakt
create or replace function public.payout_settings_stamp() returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  if tg_op = 'INSERT' then new.iban_changed_at := null;
  elsif old.iban <> '' and new.iban <> old.iban then new.iban_changed_at := now();
  else new.iban_changed_at := old.iban_changed_at;
  end if;
  return new;
end $$;
drop trigger if exists payout_settings_stamp on public.partner_payout_settings;
create trigger payout_settings_stamp before insert or update on public.partner_payout_settings
  for each row execute function public.payout_settings_stamp();

alter table public.partner_payout_settings enable row level security;
alter table public.payouts enable row level security;

drop policy if exists "beheerder beheert uitbetaalgegevens" on public.partner_payout_settings;
drop policy if exists "partner leest eigen uitbetaalgegevens" on public.partner_payout_settings;
drop policy if exists "partner maakt eigen uitbetaalgegevens" on public.partner_payout_settings;
drop policy if exists "partner wijzigt eigen uitbetaalgegevens" on public.partner_payout_settings;
drop policy if exists "beheerder beheert uitbetalingen" on public.payouts;
drop policy if exists "partner leest eigen uitbetalingen" on public.payouts;

create policy "beheerder beheert uitbetaalgegevens" on public.partner_payout_settings
  for all to authenticated
  using ((auth.jwt() ->> 'email') = 'jordysegers@hotmail.com')
  with check ((auth.jwt() ->> 'email') = 'jordysegers@hotmail.com');
create policy "partner leest eigen uitbetaalgegevens" on public.partner_payout_settings
  for select to authenticated
  using (partner_id in (select id from public.partners where lower(email) = lower(auth.jwt() ->> 'email')));
create policy "partner maakt eigen uitbetaalgegevens" on public.partner_payout_settings
  for insert to authenticated
  with check (partner_id in (select id from public.partners where active and lower(email) = lower(auth.jwt() ->> 'email')));
create policy "partner wijzigt eigen uitbetaalgegevens" on public.partner_payout_settings
  for update to authenticated
  using (partner_id in (select id from public.partners where active and lower(email) = lower(auth.jwt() ->> 'email')))
  with check (partner_id in (select id from public.partners where active and lower(email) = lower(auth.jwt() ->> 'email')));

-- Bedragen en de status "betaald" kan alleen de beheerder aanpassen. Een partner leest alleen de eigen uitbetalingen.
create policy "beheerder beheert uitbetalingen" on public.payouts
  for all to authenticated
  using ((auth.jwt() ->> 'email') = 'jordysegers@hotmail.com')
  with check ((auth.jwt() ->> 'email') = 'jordysegers@hotmail.com');
create policy "partner leest eigen uitbetalingen" on public.payouts
  for select to authenticated
  using (partner_id in (select id from public.partners where lower(email) = lower(auth.jwt() ->> 'email')));

revoke all on public.partner_payout_settings from anon;
revoke all on public.payouts from anon;
grant select, insert, update, delete on public.partner_payout_settings to authenticated;
grant select, insert, update, delete on public.payouts to authenticated;

notify pgrst, 'reload schema';
