-- Visitas à página inicial, com a origem (UTM), e conversão em metas.
-- Execute este arquivo uma única vez no SQL Editor do Supabase.

begin;

create table public.visits (
  id uuid primary key,
  utm_source text check (char_length(utm_source) between 1 and 200),
  utm_medium text check (char_length(utm_medium) between 1 and 200),
  utm_campaign text check (char_length(utm_campaign) between 1 and 200),
  utm_term text check (char_length(utm_term) between 1 and 200),
  utm_content text check (char_length(utm_content) between 1 and 200),
  created_at timestamptz not null default now(),
  -- Preenchido pelo banco quando a visita gera a primeira meta. Fica aqui, e
  -- não só na meta, para a conversão continuar contando se a meta for excluída.
  converted_at timestamptz
);

-- Qualquer pessoa registra uma visita, mas ninguém lê, altera ou define a
-- data e a conversão pelo site.
revoke all on public.visits from anon, authenticated;
grant insert (id, utm_source, utm_medium, utm_campaign, utm_term, utm_content)
  on public.visits to anon, authenticated;

alter table public.visits enable row level security;

create policy "Registrar visita"
  on public.visits for insert to anon, authenticated
  with check (true);

alter table public.goals
  add column visit_id uuid references public.visits (id) on delete set null;

create index goals_visit_id_idx on public.goals (visit_id);

-- Marca a visita como convertida ao cadastrar a meta. Se a visita não existir,
-- a meta é salva sem origem: a medição nunca impede o cadastro.
create function public.mark_visit_converted()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.visit_id is not null then
    update public.visits
      set converted_at = coalesce(converted_at, now())
      where id = new.visit_id;
    if not found then
      new.visit_id := null;
    end if;
  end if;
  return new;
end;
$$;

revoke execute on function public.mark_visit_converted() from public, anon, authenticated;

create trigger goals_mark_visit_converted
  before insert on public.goals
  for each row execute function public.mark_visit_converted();

-- Totais públicos, sem nenhum dado individual.
create function public.visit_totals()
returns table (visits bigint, conversions bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select count(*), count(converted_at) from public.visits;
$$;

-- As 20 origens com mais visitas. Maiúsculas não criam origens separadas.
create function public.campaign_totals()
returns table (
  source text,
  medium text,
  campaign text,
  visits bigint,
  conversions bigint
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    lower(utm_source),
    lower(utm_medium),
    lower(utm_campaign),
    count(*),
    count(converted_at)
  from public.visits
  group by 1, 2, 3
  order by 4 desc, 5 desc, 1, 2, 3
  limit 20;
$$;

revoke execute on function public.visit_totals(), public.campaign_totals() from public;
grant execute on function public.visit_totals(), public.campaign_totals()
  to anon, authenticated;

commit;
