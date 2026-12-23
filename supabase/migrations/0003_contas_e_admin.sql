-- Contas: leva as metas do navegador para a conta e restringe ao admin os
-- resultados por campanha.
-- Execute este arquivo uma única vez no SQL Editor do Supabase.
--
-- Para tornar uma conta admin, depois de criá-la pelo site, execute:
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'email-da-conta';

begin;

-- Quem é admin. Sem nenhuma permissão pelo site: só se altera por aqui.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Mesma consulta de antes, agora recusada para quem não é admin. O total
-- (visit_totals) continua público, para o resumo da página inicial.
create or replace function public.campaign_totals()
returns table (
  source text,
  medium text,
  campaign text,
  visits bigint,
  conversions bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Acesso restrito ao admin.' using errcode = 'insufficient_privilege';
  end if;

  return query
    select
      lower(v.utm_source),
      lower(v.utm_medium),
      lower(v.utm_campaign),
      count(*),
      count(v.converted_at)
    from public.visits v
    group by 1, 2, 3
    order by 4 desc, 5 desc, 1, 2, 3
    limit 20;
end;
$$;

revoke execute on function public.campaign_totals() from public, anon;
grant execute on function public.campaign_totals() to authenticated;

-- Quem cadastrou metas sem conta e depois entra em uma conta existente leva as
-- metas junto. A sessão anônima pede um código; a conta usa o código uma vez.
create table public.goal_transfers (
  token uuid primary key default gen_random_uuid(),
  from_user_id uuid not null unique references auth.users (id) on delete cascade,
  expires_at timestamptz not null default now() + interval '10 minutes'
);

alter table public.goal_transfers enable row level security;
revoke all on public.goal_transfers from anon, authenticated;

-- As movimentações acompanham a meta quando ela muda de dono.
alter table public.transactions
  drop constraint transactions_goal_id_user_id_fkey,
  add constraint transactions_goal_id_user_id_fkey
    foreign key (goal_id, user_id) references public.goals (id, user_id)
    on update cascade on delete cascade;

create function public.start_goal_transfer()
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_token uuid;
begin
  if not exists (
    select 1 from auth.users where id = (select auth.uid()) and is_anonymous
  ) then
    raise exception 'Só uma sessão sem conta pode transferir metas.'
      using errcode = 'insufficient_privilege';
  end if;

  insert into public.goal_transfers (from_user_id)
    values ((select auth.uid()))
    on conflict (from_user_id) do update
      set token = gen_random_uuid(), expires_at = now() + interval '10 minutes'
    returning token into new_token;
  return new_token;
end;
$$;

-- Retorna quantas metas foram transferidas. Código inválido não transfere nada.
create function public.finish_goal_transfer(transfer_token uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  previous_user_id uuid;
  moved integer;
begin
  if (select auth.uid()) is null then
    raise exception 'Entre em uma conta.' using errcode = 'insufficient_privilege';
  end if;

  delete from public.goal_transfers
    where token = transfer_token and expires_at > now()
    returning from_user_id into previous_user_id;
  if previous_user_id is null then
    return 0;
  end if;

  update public.goals
    set user_id = (select auth.uid())
    where user_id = previous_user_id;
  get diagnostics moved = row_count;
  return moved;
end;
$$;

revoke execute on function
  public.start_goal_transfer(), public.finish_goal_transfer(uuid)
  from public, anon;
grant execute on function
  public.start_goal_transfer(), public.finish_goal_transfer(uuid)
  to authenticated;

commit;
