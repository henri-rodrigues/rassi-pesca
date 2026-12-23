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
