-- =====================================================================
-- DISPARO DE E-MAILS (aba Prospecção do painel)
-- Onde colar: Supabase > SQL Editor > New query > cole tudo > Run.
-- Pode rodar mais de uma vez sem problema: nada aqui apaga dado seu.
-- (O aviso "destructive operations" aparece por causa das linhas
--  "drop policy if exists", que só recriam as trancas. Pode confirmar.)
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. REGISTRO DE ENVIOS
-- Uma linha para cada e-mail que saiu (ou tentou sair).
-- status: "ok" quando foi entregue ao Resend (ou marcado no Gmail),
--         "erro" quando voltou com problema.
-- via:    "resend" (automático), "gmail" (modo rascunho) ou "teste".
-- ---------------------------------------------------------------------
create table if not exists public.email_envios (
  id         bigint generated always as identity primary key,
  email      text not null,
  assunto    text not null,
  status     text not null default 'ok' check (status in ('ok', 'erro')),
  erro       text,
  resend_id  text,
  via        text default 'resend',
  marca_id   bigint,
  criado_em  timestamptz default now()
);
create index if not exists email_envios_assunto on public.email_envios (assunto);
create index if not exists email_envios_email   on public.email_envios (email);


-- ---------------------------------------------------------------------
-- 2. DESCADASTRO
-- Quem respondeu SAIR. Quem está aqui nunca mais recebe disparo.
-- ---------------------------------------------------------------------
create table if not exists public.email_optout (
  id         bigint generated always as identity primary key,
  email      text not null unique,
  criado_em  timestamptz default now()
);


-- ---------------------------------------------------------------------
-- 3. DOIS CAMPOS NOVOS NA SUA TABELA DE MARCAS (sem apagar nada)
-- selecionada:      a caixinha de seleção da aba Marcas.
-- email_enviado_em: o dia em que a marca recebeu o seu e-mail.
-- ---------------------------------------------------------------------
alter table public.marcas add column if not exists selecionada boolean default false;
alter table public.marcas add column if not exists email_enviado_em date;
update public.marcas set selecionada = false where selecionada is null;


-- ---------------------------------------------------------------------
-- 4. TRANCAS (RLS): só você, logada, lê e escreve.
-- Ninguém deslogado enxerga nada destas duas tabelas.
-- ---------------------------------------------------------------------
alter table public.email_envios enable row level security;
alter table public.email_optout enable row level security;

drop policy if exists "dona faz tudo" on public.email_envios;
create policy "dona faz tudo" on public.email_envios
  for all to authenticated using (public.e_a_dona()) with check (public.e_a_dona());

drop policy if exists "dona faz tudo" on public.email_optout;
create policy "dona faz tudo" on public.email_optout
  for all to authenticated using (public.e_a_dona()) with check (public.e_a_dona());

revoke all on public.email_envios, public.email_optout from anon;
grant select, insert, update, delete on public.email_envios, public.email_optout to authenticated;
