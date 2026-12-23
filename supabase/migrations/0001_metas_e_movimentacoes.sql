-- Metas e movimentações, com acesso restrito ao dono dos dados.
-- Execute este arquivo uma única vez no SQL Editor do Supabase.

begin;

create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name text not null check (char_length(btrim(name)) between 1 and 80),
  target_amount numeric(12, 2) not null check (target_amount > 0),
  deadline date not null,
  created_at timestamptz not null default now(),
  unique (id, user_id)
);

create index goals_user_id_idx on public.goals (user_id);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  goal_id uuid not null,
  user_id uuid not null default auth.uid(),
  type text not null check (type in ('deposit', 'withdrawal')),
  amount numeric(12, 2) not null check (amount > 0),
  occurred_on date not null,
  created_at timestamptz not null default now(),
  -- Garante que a movimentação e a meta pertencem à mesma pessoa.
  foreign key (goal_id, user_id) references public.goals (id, user_id) on delete cascade
);

create index transactions_goal_id_idx on public.transactions (goal_id, user_id);

-- Impede que o saldo de uma meta fique negativo, tanto ao registrar uma
-- retirada quanto ao excluir um aporte.
create function public.check_goal_balance()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  changed_goal_id uuid := case when tg_op = 'DELETE' then old.goal_id else new.goal_id end;
  balance numeric;
begin
  -- Trava a meta para que duas retiradas simultâneas não usem o mesmo saldo.
  perform 1 from public.goals where id = changed_goal_id for update;

  select coalesce(sum(case when type = 'deposit' then amount else -amount end), 0)
    into balance
    from public.transactions
    where goal_id = changed_goal_id;

  if balance < 0 then
    raise exception 'O saldo da meta não pode ficar negativo.' using errcode = 'check_violation';
  end if;

  return null;
end;
$$;

revoke execute on function public.check_goal_balance() from public;

create trigger transactions_check_balance
  after insert or update or delete on public.transactions
  for each row execute function public.check_goal_balance();

-- Permissões: só pessoas com sessão (inclusive anônima) usam as tabelas.
revoke all on public.goals, public.transactions from anon, authenticated;
grant select, insert, update, delete on public.goals to authenticated;
grant select, insert, delete on public.transactions to authenticated;

-- Row Level Security: cada pessoa só enxerga e altera as próprias linhas.
alter table public.goals enable row level security;
alter table public.transactions enable row level security;

create policy "Acessar somente as próprias metas"
  on public.goals for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "Acessar somente as próprias movimentações"
  on public.transactions for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

commit;
