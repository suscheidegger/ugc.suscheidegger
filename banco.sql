-- =====================================================================
-- BANCO DE DADOS DO PORTFÓLIO E DO PAINEL DA SUMANI
-- Onde colar: Supabase > seu projeto > SQL Editor > New query.
-- Cole TUDO de uma vez e clique em "Run". Pode rodar de novo sem medo:
-- o que já existe não é duplicado.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. QUEM É A DONA
-- Uma função pequena que responde "sim" só quando quem está logado é
-- a Sumani. Todas as trancas lá embaixo usam essa função.
-- ---------------------------------------------------------------------
create or replace function public.e_a_dona()
returns boolean
language sql
stable
as $$
  select coalesce(auth.jwt() ->> 'email', '') = 'su.contatougc@gmail.com';
$$;


-- ---------------------------------------------------------------------
-- 2. VÍDEOS
-- Os vídeos que aparecem no portfólio (destaques e galeria).
-- destaque: o número de visualizações, por exemplo "+5M views no TikTok".
--           Os vídeos com destaque aparecem lá em cima, nos destaques.
-- ordem:    quanto menor, mais pra cima o vídeo aparece.
-- visivel:  falso esconde o vídeo do site sem apagar.
-- exemplo:  marca a linha de exemplo, que nunca aparece no site.
-- ---------------------------------------------------------------------
create table if not exists public.videos (
  id         bigint generated always as identity primary key,
  titulo     text not null,
  link       text,
  nicho      text,
  formato    text default 'vídeo UGC 9:16',
  marca      text,
  legenda    text,
  capa       text,
  destaque   text,
  ordem      integer default 0,
  visivel    boolean default true,
  exemplo    boolean default false,
  criado_em  timestamptz default now()
);


-- ---------------------------------------------------------------------
-- 3. MARCAS
-- A sua base de contatos de empresa.
-- situacao: lead, conversando, cliente ou parada.
-- origem:   "site" quando a marca chegou pelo formulário do portfólio.
-- ---------------------------------------------------------------------
create table if not exists public.marcas (
  id              bigint generated always as identity primary key,
  nome            text not null,
  instagram       text,
  email           text,
  telefone        text,
  situacao        text default 'lead'
                  check (situacao in ('lead', 'conversando', 'cliente', 'parada')),
  obs             text,
  ultimo_contato  date,
  origem          text default 'painel',
  exemplo         boolean default false,
  criado_em       timestamptz default now()
);


-- ---------------------------------------------------------------------
-- 4. CALENDÁRIO
-- O que você vai gravar, editar ou postar, e em que dia.
-- ---------------------------------------------------------------------
create table if not exists public.calendario (
  id         bigint generated always as identity primary key,
  titulo     text not null,
  marca      text,
  tipo       text default 'gravar' check (tipo in ('gravar', 'editar', 'postar')),
  data       date not null,
  status     text default 'a fazer' check (status in ('a fazer', 'feito')),
  exemplo    boolean default false,
  criado_em  timestamptz default now()
);


-- ---------------------------------------------------------------------
-- 5. CAMPANHAS
-- Os trabalhos fechados com as marcas.
-- status segue o funil: Briefing, Roteiro, Aprovação Roteiro, Gravação,
-- Edição, Aprovado, Entregue.
-- ---------------------------------------------------------------------
create table if not exists public.campanhas (
  id         bigint generated always as identity primary key,
  campanha   text not null,
  cliente    text,
  tipo       text default 'Conteúdo' check (tipo in ('Conteúdo', 'Publicidade')),
  status     text default 'Briefing'
             check (status in ('Briefing', 'Roteiro', 'Aprovação Roteiro', 'Gravação', 'Edição', 'Aprovado', 'Entregue')),
  qtd        integer default 1,
  valor      numeric(10, 2) default 0,
  prazo      date,
  pagamento  text default 'pendente' check (pagamento in ('pendente', 'pago')),
  ativa      boolean default true,
  favorita   boolean default false,
  exemplo    boolean default false,
  criado_em  timestamptz default now()
);


-- ---------------------------------------------------------------------
-- 6. MARCADOS
-- Guarda o que você já marcou no checklist. Cada item tem uma chave
-- de texto, por exemplo "capa-0".
-- ---------------------------------------------------------------------
create table if not exists public.marcados (
  chave          text primary key,
  marcado        boolean default true,
  atualizado_em  timestamptz default now()
);


-- ---------------------------------------------------------------------
-- 7. VISITAS
-- Uma linha por visita no portfólio, para as métricas do painel.
-- Não guarda nome, e-mail nem nada de quem visita: só o dia, a página
-- e de onde a pessoa veio (Instagram, Google, link direto...).
-- ---------------------------------------------------------------------
create table if not exists public.visitas (
  id      bigint generated always as identity primary key,
  data    timestamptz default now(),
  pagina  text,
  origem  text
);


-- ---------------------------------------------------------------------
-- 8. LIGAR A TRANCA (RLS) EM TODAS AS TABELAS
-- Com a tranca ligada, ninguém lê nem escreve nada, a não ser o que as
-- regras do bloco 9 deixarem.
-- ---------------------------------------------------------------------
alter table public.videos     enable row level security;
alter table public.marcas     enable row level security;
alter table public.calendario enable row level security;
alter table public.campanhas  enable row level security;
alter table public.marcados   enable row level security;
alter table public.visitas    enable row level security;


-- ---------------------------------------------------------------------
-- 9. AS REGRAS DA TRANCA
-- 9a. Você, logada, pode ler, criar, mudar e apagar tudo, em todas as tabelas.
-- ---------------------------------------------------------------------
drop policy if exists "dona faz tudo" on public.videos;
create policy "dona faz tudo" on public.videos
  for all to authenticated using (public.e_a_dona()) with check (public.e_a_dona());

drop policy if exists "dona faz tudo" on public.marcas;
create policy "dona faz tudo" on public.marcas
  for all to authenticated using (public.e_a_dona()) with check (public.e_a_dona());

drop policy if exists "dona faz tudo" on public.calendario;
create policy "dona faz tudo" on public.calendario
  for all to authenticated using (public.e_a_dona()) with check (public.e_a_dona());

drop policy if exists "dona faz tudo" on public.campanhas;
create policy "dona faz tudo" on public.campanhas
  for all to authenticated using (public.e_a_dona()) with check (public.e_a_dona());

drop policy if exists "dona faz tudo" on public.marcados;
create policy "dona faz tudo" on public.marcados
  for all to authenticated using (public.e_a_dona()) with check (public.e_a_dona());

drop policy if exists "dona faz tudo" on public.visitas;
create policy "dona faz tudo" on public.visitas
  for all to authenticated using (public.e_a_dona()) with check (public.e_a_dona());

-- 9b. Exceção 1: qualquer pessoa pode MANDAR o formulário do site,
--     que entra em marcas como "lead". Mandar sim, ler não.
drop policy if exists "formulario do site cria lead" on public.marcas;
create policy "formulario do site cria lead" on public.marcas
  for insert to anon, authenticated
  with check (situacao = 'lead' and origem = 'site' and coalesce(exemplo, false) = false);

-- 9c. Exceção 2: qualquer pessoa pode REGISTRAR uma visita. Registrar sim, ler não.
drop policy if exists "qualquer um registra visita" on public.visitas;
create policy "qualquer um registra visita" on public.visitas
  for insert to anon, authenticated
  with check (true);

-- 9d. Exceção 3 (necessária para o site funcionar): qualquer pessoa pode
--     LER os vídeos visíveis, porque são eles que aparecem no portfólio.
--     Vídeos escondidos e a linha de exemplo continuam só para você.
drop policy if exists "site le videos visiveis" on public.videos;
create policy "site le videos visiveis" on public.videos
  for select to anon, authenticated
  using (visivel = true and coalesce(exemplo, false) = false);


-- ---------------------------------------------------------------------
-- 10. PERMISSÕES BÁSICAS
-- O Supabase só deixa passar o que está aqui E nas regras acima.
-- ---------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on
  public.videos, public.marcas, public.calendario, public.campanhas, public.marcados, public.visitas
  to authenticated;
grant select on public.videos to anon;
grant insert on public.marcas, public.visitas to anon;
grant execute on function public.e_a_dona() to anon, authenticated;


-- ---------------------------------------------------------------------
-- 11. LINHAS DE EXEMPLO
-- Uma linha de exemplo em cada lista, só para você ver o formato.
-- Apague pelo painel quando quiser. Só entram se a tabela estiver vazia.
-- ---------------------------------------------------------------------
insert into public.marcas (nome, instagram, email, telefone, situacao, obs, ultimo_contato, exemplo)
select 'Marca exemplo', '@marcaexemplo', 'contato@marcaexemplo.com', '27999999999', 'lead',
       'Linha de exemplo, pode apagar', current_date, true
where not exists (select 1 from public.marcas);

insert into public.calendario (titulo, marca, tipo, data, status, exemplo)
select 'Gravar vídeo de exemplo', 'Marca exemplo', 'gravar', current_date + 2, 'a fazer', true
where not exists (select 1 from public.calendario);

insert into public.campanhas (campanha, cliente, tipo, status, qtd, valor, prazo, pagamento, ativa, favorita, exemplo)
select 'Campanha exemplo', 'Marca exemplo', 'Conteúdo', 'Briefing', 1, 0, current_date + 7, 'pendente', true, false, true
where not exists (select 1 from public.campanhas);


-- ---------------------------------------------------------------------
-- 12. OS VÍDEOS QUE JÁ ESTÃO NO SEU SITE
-- Estes são os vídeos de verdade que hoje aparecem no portfólio.
-- Entram só se a tabela estiver vazia, para não duplicar.
-- A primeira linha é a de exemplo, escondida do site.
-- ---------------------------------------------------------------------
insert into public.videos (titulo, link, nicho, formato, marca, legenda, capa, destaque, ordem, visivel, exemplo)
select * from (values
  ('Vídeo de exemplo', 'https://youtube.com/shorts/exemplo', 'beleza', 'vídeo UGC 9:16', 'Marca exemplo', 'Linha de exemplo, pode apagar', null, null, 0, false, true),
  ('Queda capilar após uso de canetas emagrecedoras', 'https://youtube.com/shorts/CW-AYMA9fko', 'beleza', 'vídeo UGC 9:16', 'Vichy', 'Storytelling: emagrecimento com canetas e queda capilar', 'fotos/vichy-queda-1.jpg', '+5M views no TikTok', 10, true, false),
  ('App de Treino', 'https://youtube.com/shorts/i7gsoW5zoXQ', 'fitness', 'vídeo UGC 9:16', 'Befit', null, 'fotos/befit-app-treino.jpg', null, 20, true, false),
  ('App de Cashback', 'https://youtube.com/shorts/YhtDiq2FYSk', 'tech', 'vídeo UGC 9:16', 'Méliuz', null, 'fotos/meliuz-cashback.jpg', null, 30, true, false),
  ('App Emissor de Notas Fiscais', 'https://youtube.com/shorts/sKdXU4DWR_k', 'tech', 'vídeo UGC 9:16', 'Spedy', null, 'fotos/spedy-notas-fiscais.jpg', null, 40, true, false),
  ('Higiene pessoal', 'https://youtube.com/shorts/Rgbuq1aSnl4', 'beleza', 'vídeo UGC 9:16', 'Francis', null, 'fotos/francis-higiene-1.jpg', null, 50, true, false),
  ('Higiene pessoal', 'https://youtube.com/shorts/DLEdzxQxdeU', 'beleza', 'vídeo UGC 9:16', 'Francis', null, 'fotos/francis-higiene-2.jpg', null, 60, true, false),
  ('Higiene pessoal', 'https://youtube.com/shorts/Xp0R2R70NHo', 'beleza', 'vídeo UGC 9:16', 'Francis', null, 'fotos/francis-higiene-3.jpg', null, 70, true, false),
  ('Queda capilar após uso de canetas emagrecedoras', 'https://youtube.com/shorts/DYN0ALRt8oc', 'beleza', 'vídeo UGC 9:16', 'Vichy', 'Continuação da história real', 'fotos/vichy-queda-2.jpg', null, 80, true, false),
  ('Dove', 'https://youtube.com/shorts/G4OEneCsXGQ', 'beleza', 'vídeo UGC 9:16', null, 'Storytelling, cuidados com o cabelo no verão', 'fotos/dove-storytelling.jpg', null, 90, true, false),
  ('Dove', 'https://youtube.com/shorts/2JlpJbOEZoo', 'beleza', 'vídeo UGC 9:16', null, 'Vídeo sensorial', 'fotos/dove-cabelo.jpg', null, 100, true, false),
  ('Viagem na Neve', 'https://youtube.com/shorts/dJHrM11cTdE', 'beleza', 'vídeo UGC 9:16', 'Neutrogena', 'Vídeo sensorial, combinação perfeita com o produto', 'fotos/neutrogena-neve.jpg', null, 110, true, false),
  ('Reset nos fios', 'https://youtube.com/shorts/ep6TrEITP4U', 'beleza', 'vídeo UGC 9:16', 'Eudora', 'Vídeo nativo', 'fotos/eudora-reset-nativo.jpg', null, 120, true, false),
  ('Campanha Seda + Kibon', 'https://youtube.com/shorts/iUxpZAafD9M', 'beleza', 'vídeo UGC 9:16', null, 'Lembrança olfativa', 'fotos/seda-kibon.jpg', null, 130, true, false),
  ('Doce proteico', 'https://youtube.com/shorts/EiJ54jmAojU', 'fitness', 'vídeo UGC 9:16', 'Dulce Protein', 'Vídeo nativo', 'fotos/dulce-doce-de-leite.jpg', null, 140, true, false),
  ('App de Administração Financeira', 'https://youtube.com/shorts/OYdNpn8Fmcc', 'tech', 'vídeo UGC 9:16', 'Trinta', null, 'fotos/trinta-financas.jpg', null, 150, true, false),
  ('App de Consulta de Score', 'https://youtube.com/shorts/rXV79uRLobI', 'tech', 'vídeo UGC 9:16', 'APROV', null, 'fotos/aprov-score.jpg', null, 160, true, false),
  ('Curso de Inglês', 'https://youtube.com/shorts/SffYENMb8XA', 'tech', 'vídeo UGC 9:16', 'Open English', 'Formato dinâmico + edição criativa', 'fotos/open-english-curso.jpg', null, 170, true, false),
  ('App de Audiobook', 'https://youtube.com/shorts/kxTNePILPGw', 'tech', 'vídeo UGC 9:16', '12min', 'Conversão com edição criativa como gancho', 'fotos/12min-audiobook.jpg', null, 180, true, false),
  ('Faculdade a distância', 'https://youtube.com/shorts/PWWeAwnd3AM', 'tech', 'vídeo UGC 9:16', 'Uniasselvi', 'formato diálogo', 'fotos/uniasselvi-faculdade.jpg', null, 190, true, false),
  ('Campanha Mercado Livre', 'https://youtube.com/shorts/CDg7aBYDRew', 'tech', 'vídeo UGC 9:16', null, 'Dica de amiga', 'fotos/mercado-livre-descontaco.jpg', null, 200, true, false),
  ('Escalada indoor', 'https://youtube.com/shorts/S7Mx66lQjeQ', 'fitness', 'vídeo UGC 9:16', 'Toca', 'Vitória, ES', 'fotos/toca-escalada.jpg', null, 210, true, false),
  ('Vela Aromática', 'https://youtube.com/shorts/ViTCasie7js', 'fitness', 'vídeo UGC 9:16', 'Avatim', 'Storytelling, momento de relaxamento', 'fotos/avatim-vela.jpg', null, 220, true, false),
  ('Kit Acidificante', 'https://youtube.com/shorts/efD1OfnH-gM', 'beleza', 'vídeo UGC 9:16', null, 'Storytelling, gancho fitness', 'fotos/kit-acidificante.jpg', null, 230, true, false),
  ('Kit L’Oréal', 'https://youtube.com/shorts/bnHTmCoRoTM', 'beleza', 'vídeo UGC 9:16', null, 'Reagindo ao Elseve Collagen Lifter', 'fotos/loreal-collagen.jpg', null, 240, true, false),
  ('Kit Recovery', 'https://youtube.com/shorts/TId5cuwATCs', 'beleza', 'vídeo UGC 9:16', 'Phytoca', 'Storytelling, cuidados em casa', 'fotos/kit-recovery.jpg', null, 250, true, false),
  ('Kit L’Oréal', 'https://youtube.com/shorts/u7eRDOBHco0', 'beleza', 'vídeo UGC 9:16', null, 'Storytelling com edição criativa', 'fotos/loreal-storytelling.jpg', null, 260, true, false),
  ('Loja Física', 'https://youtube.com/shorts/_-OLafF-2CY', 'beleza', 'vídeo UGC 9:16', null, 'Kit promocional', 'fotos/loja-fisica-kit.jpg', '+14K views no Instagram', 270, true, false),
  ('Mudanças da Pele com Emagrecimento', 'https://youtube.com/shorts/tDrZDFjqBJA', 'beleza', 'vídeo UGC 9:16', 'O Boticário', 'História real', 'fotos/boticario-pele.jpg', null, 280, true, false),
  ('Kit Creamy', 'https://youtube.com/shorts/3__UChr8bJU', 'beleza', 'vídeo UGC 9:16', null, 'Storytelling com edição criativa', 'fotos/creamy-storytelling.jpg', null, 290, true, false),
  ('Kit Creamy', 'https://youtube.com/shorts/rLlOyCJmhGM', 'beleza', 'vídeo UGC 9:16', null, 'Storytelling, 28+', 'fotos/creamy-2.jpg', null, 300, true, false),
  ('Sérums Skence', 'https://youtube.com/shorts/fwVJzz1g09w', 'beleza', 'vídeo UGC 9:16', null, 'Vídeo sensorial', 'fotos/skence-serums.jpg', null, 310, true, false),
  ('Kit Creamy', 'https://youtube.com/shorts/Xm8u7FtKihE', 'beleza', 'vídeo UGC 9:16', null, 'Rotina de skincare diurna', 'fotos/creamy-rotina.jpg', null, 320, true, false),
  ('Empresa de Marketing', 'https://youtube.com/shorts/mC0qsaWkrR4', 'tech', 'vídeo UGC 9:16', null, 'Gravado em loja do nicho, formato nativo', 'fotos/empresa-marketing.jpg', null, 330, true, false),
  ('Escola de Programação', 'https://youtube.com/shorts/Ni049NCnzjY', 'tech', 'vídeo UGC 9:16', null, 'Vídeo nativo', 'fotos/escola-programacao.jpg', null, 340, true, false),
  ('Cinta Modeladora', 'https://youtube.com/shorts/eeauEFjChz8', 'fitness', 'vídeo UGC 9:16', null, 'Mais segurança para se sentir bem no seu corpo', 'fotos/cinta-modeladora.jpg', null, 350, true, false),
  ('Treino + Foco', 'https://youtube.com/shorts/1MlMpFBDsNg', 'fitness', 'vídeo UGC 9:16', null, 'Storytelling, trabalho e treino', 'fotos/treino-foco.jpg', null, 360, true, false),
  ('Rotina Noturna', 'https://youtube.com/shorts/uM2idlBBo-4', 'fitness', 'vídeo UGC 9:16', null, 'Antes de uma corrida, storytelling vida fitness', 'fotos/rotina-noturna.jpg', null, 370, true, false),
  ('Skincare começa por dentro', 'https://youtube.com/shorts/6guEiEIsEhg', 'fitness', 'vídeo UGC 9:16', 'Authentic Nutri', 'Vídeo nativo, storytelling', 'fotos/skincare-dentro.jpg', null, 380, true, false),
  ('Campanha Dove × FIFA', 'https://youtube.com/shorts/9vbI67yxOxc', 'fitness', 'vídeo UGC 9:16', null, 'Arrume-se comigo', 'fotos/dove-fifa.jpg', null, 390, true, false),
  ('Campanha Rexona × FIFA', 'https://youtube.com/shorts/C30Y-HYeTX0', 'fitness', 'vídeo UGC 9:16', null, 'Convite para sorteio', 'fotos/rexona-fifa.jpg', null, 400, true, false),
  ('Barrinha de Proteína', 'https://youtube.com/shorts/joP1IvOB92U', 'fitness', 'vídeo UGC 9:16', null, 'Storytelling, gancho rotina de corrida', 'fotos/barrinha-proteina.jpg', null, 410, true, false),
  ('Termogênico', 'https://youtube.com/shorts/AxPJDT4xFFU', 'fitness', 'vídeo UGC 9:16', null, 'Dica de amiga', 'fotos/termogenico.jpg', null, 420, true, false),
  ('Desodorante', 'https://youtube.com/shorts/FtMIv69A6FY', 'beleza', 'vídeo UGC 9:16', null, 'Formato nativo', 'fotos/desodorante.jpg', '+7K views no Instagram', 430, true, false),
  ('Creatina', 'https://youtube.com/shorts/Tu7XvDN_mn0', 'fitness', 'vídeo UGC 9:16', null, 'Formato nativo', 'fotos/creatina.jpg', null, 440, true, false),
  ('Clínica Médica', 'https://youtube.com/shorts/fYU6mMFjkCg', 'fitness', 'vídeo UGC 9:16', null, 'Storytelling de emagrecimento', 'fotos/clinica-emagrecimento.jpg', null, 450, true, false),
  ('Clínica Médica', 'https://youtube.com/shorts/FnDPceFlODo', 'fitness', 'vídeo UGC 9:16', null, 'Storytelling de resultados', 'fotos/clinica-resultados.jpg', null, 460, true, false),
  ('Dilatador Nasal', 'https://youtube.com/shorts/3n6kbZGEjWg', 'fitness', 'vídeo UGC 9:16', 'Breevo', null, 'fotos/breevo-dilatador.jpg', null, 470, true, false),
  ('Tônico Capilar', 'https://youtube.com/shorts/OHAxmGLey9Q', 'beleza', 'vídeo UGC 9:16', 'Sallve', null, 'fotos/sallve-tonico.jpg', null, 480, true, false),
  ('Óculos de Sol', 'https://youtube.com/shorts/_YAUoYMSawI', 'moda', 'vídeo UGC 9:16', null, 'Conteúdo de estilo e lifestyle', 'fotos/oculos-de-sol.jpg', null, 490, true, false),
  ('Acessórios de Prata', 'https://youtube.com/shorts/ANuSfria-KU', 'moda', 'vídeo UGC 9:16', null, 'Vídeo sensorial', 'fotos/acessorios-prata.jpg', null, 500, true, false),
  ('Loja de Roupas Versáteis', 'https://youtube.com/shorts/jVnrw62KxN4', 'moda', 'vídeo UGC 9:16', null, 'Formato nativo', 'fotos/loja-roupas.jpg', null, 510, true, false),
  ('Campanha Kinder Bueno', 'https://youtube.com/shorts/WO5zOy8rj8I', 'food', 'vídeo UGC 9:16', null, 'Storytelling', 'fotos/kinder-bueno.jpg', null, 520, true, false),
  ('Gelateria', 'https://youtube.com/shorts/zscBhhSQuiw', 'food', 'vídeo UGC 9:16', null, 'Em parceria com a equipe de marketing', 'fotos/gelateria.jpg', null, 530, true, false),
  ('Termogênico', 'https://youtube.com/shorts/oDP5mbSI3yg', 'tiktokshop', 'vídeo UGC 9:16', null, 'Gancho: menos inchaço sem ansiedade', 'fotos/termogenico-tiktok.jpg', null, 540, true, false),
  ('Ashwagandha', 'https://youtube.com/shorts/2nvCuE1XOXQ', 'tiktokshop', 'vídeo UGC 9:16', null, 'Gancho SOP', 'fotos/ashwagandha.jpg', null, 550, true, false),
  ('Haircare', 'https://youtube.com/shorts/z1ccAJZNj4g', 'tiktokshop', 'vídeo UGC 9:16', null, 'Gancho: proteção a altas temperaturas', 'fotos/haircare-temperaturas.jpg', null, 560, true, false),
  ('Haircare', 'https://youtube.com/shorts/KE5UFjYG0pM', 'tiktokshop', 'vídeo UGC 9:16', null, 'Chamada para L’Oréal Paris', 'fotos/haircare-loreal-paris.jpg', null, 570, true, false),
  ('Duplinha de produtos', 'https://youtube.com/shorts/JtzsDAUcOxE', 'beleza', 'vídeo UGC 9:16', 'L’Oréal', 'Vídeo nativo', 'fotos/loreal-duplinha.jpg', null, 580, true, false),
  ('Campanha Herbíssimo', 'https://youtube.com/shorts/4L5-6_SIy84', 'tiktokshop', 'vídeo UGC 9:16', null, 'Campanha Top 3, TikTok One', 'fotos/campanha-top3.jpg', null, 590, true, false)
) as v(titulo, link, nicho, formato, marca, legenda, capa, destaque, ordem, visivel, exemplo)
where not exists (select 1 from public.videos);




-- ---------------------------------------------------------------------
-- 13. CÓDIGO DE RASTREIO DAS CAMPANHAS (acrescentado depois)
-- O código dos Correios do produto que a marca enviou.
-- ---------------------------------------------------------------------
alter table public.campanhas add column if not exists rastreio text;


-- ---------------------------------------------------------------------
-- 14. RECORRÊNCIA DAS MARCAS (acrescentado depois)
-- vezes: quantas vezes você já trabalhou com a marca.
-- A situação deixa de começar como "lead" quando você cadastra pelo painel.
-- ---------------------------------------------------------------------
alter table public.marcas add column if not exists vezes integer;
alter table public.marcas alter column situacao drop default;


-- ---------------------------------------------------------------------
-- 15. TRANSCRIÇÕES (acrescentado depois)
-- Vídeos de referência que você gosta (YouTube, Instagram, TikTok),
-- com o roteiro transcrito e as suas observações. Só você lê e escreve.
-- ---------------------------------------------------------------------
create table if not exists public.transcricoes (
  id             bigint generated always as identity primary key,
  titulo         text,
  link           text,
  plataforma     text,
  roteiro        text,
  obs            text,
  criado_em      timestamptz default now(),
  atualizado_em  timestamptz default now()
);
alter table public.transcricoes enable row level security;
drop policy if exists "dona faz tudo" on public.transcricoes;
create policy "dona faz tudo" on public.transcricoes
  for all to authenticated using (public.e_a_dona()) with check (public.e_a_dona());
grant select, insert, update, delete on public.transcricoes to authenticated;


-- ---------------------------------------------------------------------
-- 16. DUAS LISTAS DE MARCAS (acrescentado depois)
-- lista: "trabalhadas" (marcas com quem você já trabalhou) ou
--        "abordagem" (marcas para abordar). O formulário do site cai em "abordagem".
-- ---------------------------------------------------------------------
alter table public.marcas add column if not exists lista text default 'abordagem';
-- Pronto. Se aparecer "Success. No rows returned", deu tudo certo.

-- ---------------------------------------------------------------------
-- 17. FAVORITAS (estrelinha em Marcas para abordagem)
-- As favoritas ficam fixas no topo e viram uma opção na Prospecção.
-- ---------------------------------------------------------------------
alter table public.marcas add column if not exists favorita boolean default false;

-- ---------------------------------------------------------------------
-- 18. LEADS AO VIVO (aba Portfólio)
-- Faz o Supabase avisar o painel na hora em que alguém preenche o formulário.
-- ---------------------------------------------------------------------
alter publication supabase_realtime add table public.marcas;

-- ---------------------------------------------------------------------
-- 19. ROTEIRO EM ARQUIVO NAS CAMPANHAS
-- Cria a pasta trancada "roteiros" (só você abre) e os campos na campanha.
-- ---------------------------------------------------------------------
alter table public.campanhas add column if not exists roteiro_arquivo text;
alter table public.campanhas add column if not exists roteiro_nome text;
insert into storage.buckets (id, name, public, file_size_limit)
values ('roteiros', 'roteiros', false, 52428800)
on conflict (id) do update set public = false;
drop policy if exists "dona le roteiros" on storage.objects;
drop policy if exists "dona envia roteiros" on storage.objects;
drop policy if exists "dona troca roteiros" on storage.objects;
drop policy if exists "dona apaga roteiros" on storage.objects;
create policy "dona le roteiros" on storage.objects for select to authenticated
  using (bucket_id = 'roteiros' and public.e_a_dona());
create policy "dona envia roteiros" on storage.objects for insert to authenticated
  with check (bucket_id = 'roteiros' and public.e_a_dona());
create policy "dona troca roteiros" on storage.objects for update to authenticated
  using (bucket_id = 'roteiros' and public.e_a_dona()) with check (bucket_id = 'roteiros' and public.e_a_dona());
create policy "dona apaga roteiros" on storage.objects for delete to authenticated
  using (bucket_id = 'roteiros' and public.e_a_dona());
-- Pronto. Se aparecer "Success. No rows returned", deu tudo certo.

-- ---------------------------------------------------------------------
-- 20. NICHOS NOVOS E SELO TIKTOK SHOP
-- Cabelo / Pele, Corpo & Autocuidado / Saúde, Fitness & Suplementos /
-- Apps, Educação & Finanças / Food & Bebidas / Moda & Acessórios
-- ---------------------------------------------------------------------
alter table public.videos add column if not exists tiktok_shop boolean default false;
update public.videos set tiktok_shop = true where nicho = 'tiktokshop';
update public.videos set nicho = 'cabelo' where id in (2,9,10,13,14,24,25,26,27,28,49,57,58,59,63);
update public.videos set nicho = 'pele'   where id in (6,7,8,11,12,23,29,30,31,32,33,40,41,44,60,62,64);
update public.videos set nicho = 'saude'  where id in (3,15,22,37,38,39,42,43,45,46,47,48,55,56,65);
update public.videos set nicho = 'apps'   where id in (4,5,16,17,18,19,20,21,34,35,68);
update public.videos set nicho = 'food'   where id in (53,54,61,66,67);
update public.videos set nicho = 'moda'   where id in (36,50,51,52);
-- vídeos escondidos que sobraram com nicho antigo
update public.videos set nicho = 'pele'  where nicho = 'beleza';
update public.videos set nicho = 'saude' where nicho in ('fitness', 'tiktokshop');
update public.videos set nicho = 'apps'  where nicho = 'tech';
-- Pronto. Se aparecer "Success. No rows returned", deu tudo certo.

-- ---------------------------------------------------------------------
-- 21. UGC CANVAS
-- Marcas e aplicativos em que você se inscreveu. Só você lê e escreve.
-- video: "precisa" (falta gravar), "gravado" ou "nao" (não precisa)
-- ---------------------------------------------------------------------
create table if not exists public.ugc_canvas (
  id         bigint generated always as identity primary key,
  marca      text not null,
  onde       text,
  video      text default 'precisa',
  criado_em  timestamptz default now()
);
alter table public.ugc_canvas enable row level security;
drop policy if exists "dona faz tudo" on public.ugc_canvas;
create policy "dona faz tudo" on public.ugc_canvas
  for all to authenticated using (public.e_a_dona()) with check (public.e_a_dona());
revoke all on public.ugc_canvas from anon;
grant select, insert, update, delete on public.ugc_canvas to authenticated;
-- Pronto. Se aparecer "Success. No rows returned", deu tudo certo.

-- ---------------------------------------------------------------------
-- 22. RESPOSTA DA MARCA NO UGC CANVAS
-- resposta: "aguardando", "aceita" ou "recusada" (não fui aceita)
-- ---------------------------------------------------------------------
alter table public.ugc_canvas add column if not exists resposta text default 'aguardando';
-- Pronto. Se aparecer "Success. No rows returned", deu tudo certo.
