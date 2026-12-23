-- Rassi Pesca: banco do catálogo (Supabase)
-- Rode este arquivo inteiro no Supabase: SQL Editor > New query > colar > Run.
-- Pode rodar de novo sem perder dados (cria só o que ainda não existe).
--
-- O que ele cria:
--   products  catálogo do site (qualquer pessoa lê; só a equipe da loja grava)
--   staff     quem é da equipe da loja (pode entrar na Área da loja)
--   bucket "produtos" no Storage para as fotos (qualquer pessoa vê; só a equipe envia)

-- ---------- Produtos ----------
create table if not exists public.products (
  id          text primary key,
  name        text not null check (length(name) between 1 and 140),
  brand       text,
  category    text not null,
  type        text,
  image       text not null,                 -- foto principal (link do Storage, caminho do CDN ou assets/...)
  images      text[],                        -- todas as fotos, quando tiver mais de uma
  price       numeric(10,2) not null check (price > 0),          -- preço no cartão (ou o preço promocional)
  list_price  numeric(10,2) check (list_price is null or list_price > price), -- preço "de" quando está em promoção
  tag         text check (tag in ('Novidade', 'Vitrine', 'Oferta')),
  featured    boolean not null default false, -- destaque na página inicial
  sold_out    boolean not null default false, -- esgotado
  description text,
  length_m    numeric(4,2),                  -- varas: comprimento em metros
  parts       smallint,                      -- varas: número de partes
  extra       jsonb not null default '{}'::jsonb, -- outros campos da ficha técnica
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists products_category_idx on public.products (category);
create index if not exists products_created_idx on public.products (created_at desc);

create or replace function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end $$;

drop trigger if exists products_touch on public.products;
create trigger products_touch before update on public.products
  for each row execute function public.touch_updated_at();

-- ---------- Equipe da loja ----------
create table if not exists public.staff (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  name       text,
  created_at timestamptz not null default now()
);

-- Diz se quem está logado é da equipe. "security definer" para as regras não dependerem
-- de a pessoa conseguir ler a tabela staff. Fica no schema "private", que a API não expõe:
-- ninguém consegue chamar a função direto pela internet, só as regras abaixo usam.
create schema if not exists private;
create or replace function private.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff where user_id = (select auth.uid()));
$$;
revoke all on function private.is_staff() from public;
grant usage on schema private to authenticated;
grant execute on function private.is_staff() to authenticated;

-- ---------- Regras de acesso (RLS) ----------
alter table public.products enable row level security;
alter table public.staff enable row level security;

drop policy if exists "todos leem produtos" on public.products;
create policy "todos leem produtos" on public.products
  for select to anon, authenticated using (true);

drop policy if exists "equipe cadastra produtos" on public.products;
create policy "equipe cadastra produtos" on public.products
  for insert to authenticated with check (private.is_staff());

drop policy if exists "equipe edita produtos" on public.products;
create policy "equipe edita produtos" on public.products
  for update to authenticated using (private.is_staff()) with check (private.is_staff());

drop policy if exists "equipe exclui produtos" on public.products;
create policy "equipe exclui produtos" on public.products
  for delete to authenticated using (private.is_staff());

-- Cada pessoa da equipe só enxerga a própria linha (o painel usa isso para saber se tem acesso).
drop policy if exists "ve o proprio cadastro de equipe" on public.staff;
create policy "ve o proprio cadastro de equipe" on public.staff
  for select to authenticated using (user_id = (select auth.uid()));
-- Sem regra de insert/update/delete: a equipe só é alterada aqui pelo SQL Editor.

-- ---------- Fotos (Storage) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('produtos', 'produtos', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do nothing;

drop policy if exists "equipe envia fotos" on storage.objects;
create policy "equipe envia fotos" on storage.objects
  for insert to authenticated with check (bucket_id = 'produtos' and private.is_staff());

drop policy if exists "equipe troca fotos" on storage.objects;
create policy "equipe troca fotos" on storage.objects
  for update to authenticated using (bucket_id = 'produtos' and private.is_staff());

drop policy if exists "equipe apaga fotos" on storage.objects;
create policy "equipe apaga fotos" on storage.objects
  for delete to authenticated using (bucket_id = 'produtos' and private.is_staff());

-- Versão antiga da função (ficava exposta na API). Some depois que as regras acima usam a nova.
drop function if exists public.is_staff();

-- =====================================================================================
-- Recursos da loja (dez/2026): avisos de chegada, configurações do site e estatísticas
-- =====================================================================================

-- ---------- Avisos de chegada ("me avise quando chegar") ----------
-- O visitante deixa nome e WhatsApp num produto esgotado. Só a equipe vê a lista.
create table if not exists public.stock_alerts (
  id         bigint generated always as identity primary key,
  product_id text not null references public.products (id) on delete cascade,
  variant    text check (variant is null or char_length(variant) <= 60),
  name       text not null check (char_length(name) between 2 and 80),
  phone      text not null check (phone ~ '^[0-9]{10,13}$'),
  created_at timestamptz not null default now()
);
create index if not exists stock_alerts_product_idx on public.stock_alerts (product_id);
alter table public.stock_alerts enable row level security;

drop policy if exists "visitante pede aviso" on public.stock_alerts;
create policy "visitante pede aviso" on public.stock_alerts
  for insert to anon, authenticated with check (char_length(name) between 2 and 80);
drop policy if exists "equipe ve avisos" on public.stock_alerts;
create policy "equipe ve avisos" on public.stock_alerts
  for select to authenticated using (private.is_staff());
drop policy if exists "equipe apaga avisos" on public.stock_alerts;
create policy "equipe apaga avisos" on public.stock_alerts
  for delete to authenticated using (private.is_staff());

-- ---------- Configurações do site (ex.: banner da página inicial) ----------
create table if not exists public.site_settings (
  key        text primary key check (char_length(key) <= 40),
  value      jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.site_settings enable row level security;

drop policy if exists "todos leem configuracoes" on public.site_settings;
create policy "todos leem configuracoes" on public.site_settings
  for select to anon, authenticated using (true);
drop policy if exists "equipe cria configuracoes" on public.site_settings;
create policy "equipe cria configuracoes" on public.site_settings
  for insert to authenticated with check (private.is_staff());
drop policy if exists "equipe edita configuracoes" on public.site_settings;
create policy "equipe edita configuracoes" on public.site_settings
  for update to authenticated using (private.is_staff()) with check (private.is_staff());
drop policy if exists "equipe apaga configuracoes" on public.site_settings;
create policy "equipe apaga configuracoes" on public.site_settings
  for delete to authenticated using (private.is_staff());

-- ---------- Estatísticas dos produtos (relatório da Área da loja) ----------
-- Só contagens: qual produto foi visto, posto no carrinho ou pedido. Nada sobre quem visitou.
create table if not exists public.product_events (
  id         bigint generated always as identity primary key,
  product_id text not null check (char_length(product_id) <= 80),
  kind       text not null check (kind in ('view', 'cart', 'order')),
  qty        smallint not null default 1 check (qty between 1 and 99),
  created_at timestamptz not null default now()
);
create index if not exists product_events_created_idx on public.product_events (created_at desc);
alter table public.product_events enable row level security;

drop policy if exists "visitante registra evento" on public.product_events;
create policy "visitante registra evento" on public.product_events
  for insert to anon, authenticated with check (kind in ('view', 'cart', 'order'));
drop policy if exists "equipe le eventos" on public.product_events;
create policy "equipe le eventos" on public.product_events
  for select to authenticated using (private.is_staff());

-- Resumo por produto nos últimos N dias. "security invoker": roda com as regras de quem chama,
-- então só a equipe (que pode ler product_events) recebe números.
create or replace function public.product_report(days integer default 30)
returns table (product_id text, views bigint, carts bigint, orders bigint)
language sql stable security invoker set search_path = '' as $$
  select e.product_id,
         count(*) filter (where e.kind = 'view'),
         coalesce(sum(e.qty) filter (where e.kind = 'cart'), 0),
         coalesce(sum(e.qty) filter (where e.kind = 'order'), 0)
  from public.product_events e
  where e.created_at > now() - make_interval(days => greatest(1, least(days, 365)))
  group by e.product_id;
$$;
revoke all on function public.product_report(integer) from public, anon;
grant execute on function public.product_report(integer) to authenticated;