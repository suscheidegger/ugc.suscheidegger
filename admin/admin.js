/* =====================================================================
   PAINEL DA SU
   Tudo aqui conversa com o Supabase pelo objeto window.banco (js/banco.js).
   Se uma tabela faltar, a aba avisa e o resto continua funcionando.
   ===================================================================== */
const DONA = "su.contatougc@gmail.com";
const db = window.banco;
const $ = (s, el) => (el || document).querySelector(s);
const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
const esc = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
/* textos da biblioteca têm <b> e <em>: deixa só essas marcações passarem */
const rico = (t) => esc(t).replace(/&lt;(\/?)(b|em|strong|i)&gt;/g, "<$1$2>");
const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const num = (v) => { const n = Number(v); return isFinite(n) ? n : 0; };

const NICHOS = [["cabelo", "Cabelo"], ["pele", "Pele, Corpo & Autocuidado"], ["saude", "Saúde, Fitness & Suplementos"], ["apps", "Apps, Educação & Finanças"], ["food", "Food & Bebidas"], ["moda", "Moda & Acessórios"]];
/* nichos antigos (antes da reorganização) caem no nicho novo mais parecido */
const NICHO_ANTIGO = { beleza: "pele", fitness: "saude", tech: "apps", tiktokshop: "saude" };
const nichoAtual = (c) => NICHO_ANTIGO[c] || c;
const nomeNicho = (c) => (NICHOS.find((n) => n[0] === nichoAtual(c)) || [c, c || "sem nicho"])[1];
const SITUACOES = [["lead", "Lead"], ["conversando", "Conversando"], ["cliente", "Cliente"], ["parada", "Parada"]];
const FUNIL = ["Briefing", "Roteiro", "Aprovação Roteiro", "Gravação", "Edição", "Aprovado", "Entregue"];
const TIPOS_CAL = [["gravar", "Gravar"], ["editar", "Editar"], ["postar", "Postar"]];
const TITULOS = { portfolio: "Portfólio", marcas: "Marcas trabalhadas", abordagem: "Marcas para abordagem", prospeccao: "Prospecção", calendario: "Calendário", campanhas: "Campanhas", canvas: "UGC Canvas", checklist: "Checklist do portfólio", transcricoes: "Transcrições" };

const ICONES = {
  mais: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  editar: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
  apagar: '<svg viewBox="0 0 24 24"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></svg>',
  olho: '<svg viewBox="0 0 24 24"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  olhoFechado: '<svg viewBox="0 0 24 24"><path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6C3.9 8.3 2 12 2 12s3.5 7 10 7c1.6 0 3-.4 4.3-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>',
  alca: '<svg viewBox="0 0 24 24"><circle cx="9" cy="6" r="1.2"/><circle cx="15" cy="6" r="1.2"/><circle cx="9" cy="12" r="1.2"/><circle cx="15" cy="12" r="1.2"/><circle cx="9" cy="18" r="1.2"/><circle cx="15" cy="18" r="1.2"/></svg>',
  baixar: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
  whats: '<svg viewBox="0 0 24 24"><path d="M4 20l1.3-4A8 8 0 1 1 8 18.7z"/><path d="M9 9.5c.3 2 2 4.2 5 5l1.2-1.3-2-1-1 .8c-.8-.4-1.5-1.1-2-2l.8-1-1-2z"/></svg>',
  insta: '<svg viewBox="0 0 24 24"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r=".8"/></svg>',
  esquerda: '<svg viewBox="0 0 24 24"><path d="M15 6l-6 6 6 6"/></svg>',
  direita: '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
  estrela: '<svg viewBox="0 0 24 24"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/></svg>',
  abre: '<svg viewBox="0 0 24 24" class="seta-abre"><path d="M6 9l6 6 6-6"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>'
};

/* ---------- datas (sempre no horário do Brasil do seu computador) ---------- */
const isoLocal = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
const deISO = (s) => { const p = String(s).slice(0, 10).split("-").map(Number); return new Date(p[0], p[1] - 1, p[2]); };
const HOJE = isoLocal(new Date());
const diasAte = (iso) => Math.round((deISO(iso) - deISO(HOJE)) / 86400000);
const dataCurta = (iso) => { if (!iso) return ""; const d = deISO(iso); return String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear(); };
const plural = (n, um, varios) => n + " " + (n === 1 ? um : varios);

/* ---------- avisos, toast e erros em português ---------- */
const avisosMostrados = new Set();
function explicarErro(tabela, erro) {
  const m = String((erro && (erro.message || erro.details)) || erro || "");
  const c = erro && erro.code;
  if (tabela === "roteiros" && /bucket not found|not found/i.test(m)) return "A pasta trancada dos roteiros ainda não existe. Rode no Supabase o bloco 19 do <b>banco.sql</b>.";
  if (tabela === "roteiros" && /row-level security|unauthorized|permission/i.test(m)) return "O Supabase não deixou guardar o roteiro. Confira se entrou com " + esc(DONA) + " e se o bloco 19 do <b>banco.sql</b> foi rodado.";
  if (c === "42P01" || c === "PGRST205" || /does not exist|could not find the table/i.test(m)) return "A tabela <b>" + esc(tabela) + "</b> não existe no banco. Rode o arquivo banco.sql no Supabase para criar.";
  if (c === "42703" || c === "PGRST204" || /column/i.test(m)) return "Falta um campo na tabela <b>" + esc(tabela) + "</b>. Rode o banco.sql de novo no Supabase.";
  if (c === "42501" || /permission|row-level security|not allowed/i.test(m)) return "O banco não deixou acessar a tabela <b>" + esc(tabela) + "</b>. Confira se entrou com " + esc(DONA) + " e se o banco.sql foi rodado.";
  if (/fetch|network/i.test(m)) return "Sem conexão com o banco agora. Confira a internet e recarregue.";
  return "Algo deu errado com a tabela <b>" + esc(tabela) + "</b>: " + esc(m);
}
function avisar(tabela, erro) {
  const texto = explicarErro(tabela, erro);
  if (avisosMostrados.has(texto)) return;
  avisosMostrados.add(texto);
  const div = document.createElement("div");
  div.className = "aviso";
  div.innerHTML = texto;
  $("#avisos").appendChild(div);
}
let toastTimer;
function toast(texto) {
  const t = $("#toast");
  t.textContent = texto;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { t.hidden = true; }, 2600);
}

/* ---------- conversa com o banco, sem nunca derrubar o painel ---------- */
async function consulta(tabela, montar) {
  try {
    const { data, error } = await montar(db.from(tabela));
    if (error) throw error;
    return data || [];
  } catch (erro) {
    avisar(tabela, erro);
    return null;
  }
}
async function gravar(tabela, dados, id) {
  try {
    const q = id ? db.from(tabela).update(dados).eq("id", id) : db.from(tabela).insert(dados);
    const { error } = await q;
    if (error) throw error;
    return true;
  } catch (erro) {
    toast("Não consegui salvar. Veja o aviso no topo.");
    avisar(tabela, erro);
    return false;
  }
}
async function apagar(tabela, id) {
  try {
    const { error } = await db.from(tabela).delete().eq("id", id);
    if (error) throw error;
    return true;
  } catch (erro) {
    toast("Não consegui apagar. Veja o aviso no topo.");
    avisar(tabela, erro);
    return false;
  }
}

/* ---------- janela e formulários ---------- */
function abrirJanela(titulo, html, larga) {
  $("#janelaTitulo").textContent = titulo;
  $("#janelaCorpo").innerHTML = html;
  $(".janela").classList.toggle("larga", !!larga);
  $("#janela").hidden = false;
  const primeiro = $("#janelaCorpo input, #janelaCorpo select, #janelaCorpo textarea, #janelaCorpo button");
  if (primeiro) setTimeout(() => primeiro.focus(), 30);
}
function fecharJanela() { $("#janela").hidden = true; $("#janelaCorpo").innerHTML = ""; if (typeof recarregarDepois !== "undefined" && recarregarDepois) { recarregarDepois = false; recarregar(); } }
$("#janelaFechar").addEventListener("click", fecharJanela);
$("#janela").addEventListener("click", (e) => { if (e.target.id === "janela") fecharJanela(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("#janela").hidden) fecharJanela(); });

/* campos: { n: nome, r: rótulo, t: tipo, op: opções, inteiro, req, dica } */
function formulario({ titulo, campos, valores, aoSalvar, aoApagar }) {
  const v = valores || {};
  const html = '<form id="formJanela" novalidate><div class="form-grade">' + campos.map((c) => {
    const val = v[c.n] == null ? (c.padrao == null ? "" : c.padrao) : v[c.n];
    const id = "f-" + c.n;
    if (c.t === "check") return '<div class="inteiro"><label class="check"><input type="checkbox" id="' + id + '"' + (val === true || val === "true" ? " checked" : "") + "> " + esc(c.r) + "</label></div>";
    let campo;
    if (c.t === "select") campo = '<select id="' + id + '">' + c.op.map((o) => '<option value="' + esc(o[0]) + '"' + (String(val) === String(o[0]) ? " selected" : "") + ">" + esc(o[1]) + "</option>").join("") + "</select>";
    else if (c.t === "textarea") campo = '<textarea id="' + id + '">' + esc(val) + "</textarea>";
    else campo = '<input id="' + id + '" type="' + (c.t || "text") + '"' + (c.t === "number" ? ' step="' + (c.passo || "1") + '"' : "") + ' value="' + esc(val) + '"' + (c.dica ? ' placeholder="' + esc(c.dica) + '"' : "") + ">";
    return '<div class="' + (c.inteiro ? "inteiro" : "") + '"><label for="' + id + '">' + esc(c.r) + (c.req ? " *" : "") + "</label>" + campo + "</div>";
  }).join("") + '</div><p class="erro-form" id="erroForm" hidden></p><div class="form-rodape">' +
    (aoApagar ? '<button type="button" class="btn btn-perigo" id="btnApagarForm">' + ICONES.apagar + "Apagar</button>" : "") +
    '<span class="espaco"></span><button type="button" class="btn" id="btnCancelarForm">Cancelar</button><button type="submit" class="btn btn-principal">Salvar</button></div></form>';
  abrirJanela(titulo, html);
  $("#btnCancelarForm").addEventListener("click", fecharJanela);
  if (aoApagar) $("#btnApagarForm").addEventListener("click", async () => {
    if (!confirm("Apagar de vez? Isso não tem volta.")) return;
    if (await aoApagar()) fecharJanela();
  });
  $("#formJanela").addEventListener("submit", async (e) => {
    e.preventDefault();
    const dados = {};
    for (const c of campos) {
      const el = $("#f-" + c.n);
      let val;
      if (c.t === "check") val = el.checked;
      else if (c.t === "number") val = el.value === "" ? null : Number(el.value);
      else val = el.value.trim() === "" ? null : el.value.trim();
      if (c.req && (val === null || val === "")) {
        const erro = $("#erroForm"); erro.textContent = "Preencha o campo \"" + c.r + "\"."; erro.hidden = false; el.focus(); return;
      }
      dados[c.n] = val;
    }
    const botao = $("#formJanela button[type=submit]");
    botao.disabled = true;
    const ok = await aoSalvar(dados);
    botao.disabled = false;
    if (ok) fecharJanela();
  });
}

function baixarCSV(nomeArquivo, cabecalho, linhas) {
  const celula = (v) => { const s = String(v == null ? "" : v); return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  const texto = "﻿" + [cabecalho, ...linhas].map((l) => l.map(celula).join(";")).join("\r\n");
  const url = URL.createObjectURL(new Blob([texto], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url; a.download = nomeArquivo; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
const tagExemplo = (item) => item && item.exemplo ? '<span class="etiqueta-exemplo">exemplo</span>' : "";

/* =====================================================================
   NAVEGAÇÃO
   ===================================================================== */
const ABAS = { portfolio: renderPortfolio, marcas: (el) => renderMarcas(el, "trabalhadas"), abordagem: (el) => renderMarcas(el, "abordagem"), prospeccao: renderProspeccao, calendario: renderCalendario, campanhas: renderCampanhas, canvas: renderCanvas, transcricoes: renderTranscricoes, checklist: renderChecklist };
let abaAtual = "portfolio";
async function abrirAba(nome) {
  if (!ABAS[nome]) nome = "portfolio";
  abaAtual = nome;
  $$(".menu-item").forEach((b) => b.classList.toggle("ativo", b.dataset.aba === nome));
  $$(".aba").forEach((s) => { s.hidden = s.id !== "aba-" + nome; });
  $("#tituloAba").textContent = TITULOS[nome];
  document.title = TITULOS[nome] + " | Painel da Su";
  if (location.hash !== "#" + nome) history.replaceState(null, "", "#" + nome);
  $("#menu").classList.remove("aberto");
  const el = $("#aba-" + nome);
  try {
    await ABAS[nome](el);
  } catch (erro) {
    console.error(erro);
    el.innerHTML = '<div class="aviso">Esta aba teve um problema para abrir: ' + esc(erro.message || erro) + ". As outras abas continuam funcionando.</div>";
  }
}
function recarregar() { return abrirAba(abaAtual); }
$$(".menu-item").forEach((b) => b.addEventListener("click", () => abrirAba(b.dataset.aba)));
$("#btnGaveta").addEventListener("click", () => $("#menu").classList.toggle("aberto"));
$("#menuFundo").addEventListener("click", () => $("#menu").classList.remove("aberto"));
$("#btnSair").addEventListener("click", async () => { try { await db.auth.signOut(); } catch (erro) {} location.replace("../login/"); });

/* =====================================================================
   LEADS DO SITE (quem preencheu o formulário ou pediu o mídia kit)
   Ficam na aba Portfólio e chegam ao vivo, sem recarregar a página.
   ===================================================================== */
let leadsSite = [];
const leadsConhecidos = new Set();
let leadsNovos = 0;
let leadsCarregados = false;
async function buscarLeads() {
  const lista = await consulta("marcas", (q) => q.select("id, nome, email, telefone, instagram, obs, criado_em").eq("origem", "site").order("criado_em", { ascending: false }).limit(300));
  if (lista === null) return null;
  leadsSite = lista;
  lista.forEach((l) => leadsConhecidos.add(String(l.id)));
  leadsCarregados = true;
  return lista;
}
const quandoLead = (iso) => {
  if (!iso) return "";
  const d = new Date(iso), hoje = new Date(), ontem = new Date(); ontem.setDate(hoje.getDate() - 1);
  const hora = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  if (d.toDateString() === hoje.toDateString()) return "hoje às " + hora;
  if (d.toDateString() === ontem.toDateString()) return "ontem às " + hora;
  return dataCurta(d.toISOString()) + " às " + hora;
};
function desenharLeads() {
  const caixa = $("#listaLeads"); if (!caixa) return;
  caixa.innerHTML = leadsSite.length === 0
    ? '<p class="vazio">Quando alguém preencher o formulário do seu portfólio ou pedir o mídia kit, aparece aqui na hora.</p>'
    : '<ul class="leads">' + leadsSite.map((l) =>
        '<li data-lead="' + l.id + '"' + (l._novo ? ' class="novo"' : "") + ">" +
          '<div class="lead-info"><b>' + esc(l.nome || "Sem nome") + "</b>" + (l._novo ? ' <span class="pilula p-lead">novo</span>' : "") +
            '<small class="lead-quando">' + quandoLead(l.criado_em) + "</small>" +
            (l.email ? '<a href="mailto:' + esc(l.email) + '">' + esc(l.email) + "</a>" : "") +
            (l.telefone ? ' <a href="' + esc(linkWhats(l.telefone)) + '" target="_blank" rel="noopener">' + esc(l.telefone) + "</a>" : "") +
            (l.obs ? '<p class="lead-msg">' + esc(l.obs) + "</p>" : "") +
          "</div>" +
          '<div class="lead-acoes">' +
            '<button class="btn btn-mini" data-lead-acao="abordagem" title="Passa este lead para a aba Marcas para abordagem">Mandar para abordagem</button>' +
            '<button class="btn-icone" data-lead-acao="apagar" title="Apagar este lead">' + ICONES.apagar + "</button>" +
          "</div></li>").join("") + "</ul>";
}
async function acaoLead(e) {
  const b = e.target.closest("[data-lead-acao]"); if (!b) return;
  const li = b.closest("[data-lead]");
  const lead = leadsSite.find((l) => String(l.id) === li.dataset.lead); if (!lead) return;
  if (b.dataset.leadAcao === "abordagem") {
    b.disabled = true;
    /* muda a origem para sair daqui e aparecer em Marcas para abordagem */
    const dados = { origem: "site-lead", situacao: "lead" };
    if (temCampo("lista")) dados.lista = "abordagem";
    if (await gravar("marcas", dados, lead.id)) {
      leadsSite = leadsSite.filter((l) => l !== lead);
      toast((lead.nome || "Lead") + " foi para Marcas para abordagem.");
      desenharLeads();
    } else b.disabled = false;
  } else if (b.dataset.leadAcao === "apagar") {
    if (!confirm("Apagar o lead " + (lead.nome || "") + "? Isso não tem volta.")) return;
    if (await apagar("marcas", lead.id)) { leadsSite = leadsSite.filter((l) => l !== lead); toast("Lead apagado."); desenharLeads(); }
  }
}
function zerarLeadsNovos() {
  leadsNovos = 0;
  const selo = $("#seloLeads"); if (selo) selo.hidden = true;
  document.title = document.title.replace(/^\(\d+\) /, "");
}
function chegouLead(lead) {
  if (!lead || lead.origem !== "site" || leadsConhecidos.has(String(lead.id))) return;
  leadsConhecidos.add(String(lead.id));
  lead._novo = true;
  leadsSite.unshift(lead);
  toast("Novo lead do site: " + (lead.nome || lead.email || "sem nome"));
  if (abaAtual === "portfolio" && !document.hidden) { desenharLeads(); return; }
  if (abaAtual === "portfolio") desenharLeads();
  leadsNovos++;
  const selo = $("#seloLeads"); if (selo) { selo.textContent = leadsNovos; selo.hidden = false; }
  document.title = "(" + leadsNovos + ") " + document.title.replace(/^\(\d+\) /, "");
}
/* ao vivo: o Supabase avisa na hora; e, por garantia, confere de 30 em 30 segundos */
function ligarLeadsAoVivo() {
  try {
    db.channel("leads-site")
      .on("postgres_changes", { event: "INSERT", schema: "public", table: "marcas", filter: "origem=eq.site" }, (msg) => chegouLead(msg.new))
      .subscribe();
  } catch (erro) { console.warn("Tempo real indisponível:", erro); }
  setInterval(async () => {
    if (!leadsCarregados) { await buscarLeads(); return; }
    try {
      const { data, error } = await db.from("marcas").select("id, nome, email, telefone, instagram, obs, criado_em, origem").eq("origem", "site").order("criado_em", { ascending: false }).limit(20);
      if (!error && data) data.slice().reverse().forEach(chegouLead);
    } catch (erro) {}
  }, 30000);
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && abaAtual === "portfolio") zerarLeadsNovos(); });

/* =====================================================================
   1. PORTFÓLIO
   ===================================================================== */
let videos = [];
let filtroNichoVideos = "todos";
/* link de capa copiado do YouTube Studio (i9.ytimg.com...) expira: troca pela capa pública oficial */
const capaPublica = (c) => { const m = String(c || "").match(/^https?:\/\/i\d+\.ytimg\.com\/vi\/([\w-]+)\//); return m ? "https://i.ytimg.com/vi/" + m[1] + "/oar2.jpg" : c; };
const srcCapa = (c) => { c = capaPublica(c); return !c ? "" : /^https?:\/\//.test(c) ? c : "../" + c.replace(/^\.?\//, ""); };
/* capa automática: com o campo Capa vazio, usa a imagem do próprio vídeo do YouTube */
const capaYoutube = (link) => { const m = String(link || "").match(/(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/)|youtu\.be\/)([\w-]{6,})/); return m ? "https://i.ytimg.com/vi/" + m[1] + "/oar2.jpg" : ""; };
const capaDoVideo = (v) => v.capa ? srcCapa(v.capa) : capaYoutube(v.link);

async function renderPortfolio(el) {
  el.innerHTML = '<p class="vazio">Carregando...</p>';
  const desde = new Date(); desde.setDate(desde.getDate() - 13); desde.setHours(0, 0, 0, 0);
  const [lista, visitas] = await Promise.all([
    consulta("videos", (q) => q.select("*").order("ordem", { ascending: true })),
    consulta("visitas", (q) => q.select("data, origem, pagina").gte("data", desde.toISOString()).limit(20000))
  ]);
  videos = (lista || []).map((v) => Object.assign(v, { nicho: nichoAtual(v.nicho) }));
  const vis = visitas || [];
  await buscarLeads();
  zerarLeadsNovos();

  /* visitas por dia, últimos 14 dias */
  const dias = [];
  for (let i = 13; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); dias.push({ iso: isoLocal(d), rotulo: String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0"), n: 0 }); }
  vis.forEach((v) => { const dia = dias.find((d) => d.iso === isoLocal(new Date(v.data))); if (dia) dia.n++; });
  const total14 = vis.length, hojeN = dias[dias.length - 1].n;
  const noAr = videos.filter((v) => v.visivel && !v.exemplo);
  const contar = (arr, campo) => arr.reduce((acc, x) => { const k = x[campo] || "Direto"; acc[k] = (acc[k] || 0) + 1; return acc; }, {});
  const topo = (obj) => Object.entries(obj).sort((a, b) => b[1] - a[1]);
  const nichoTop = topo(contar(noAr, "nicho"))[0];
  const origens = topo(contar(vis, "origem"));
  const maxDia = Math.max(1, ...dias.map((d) => d.n));
  const maxOrigem = origens.length ? origens[0][1] : 1;

  el.innerHTML =
    '<div class="faixa-numeros">' +
      "<div><small>Visitas em 14 dias</small><strong>" + total14 + "</strong></div>" +
      "<div><small>Visitas hoje</small><strong>" + hojeN + "</strong></div>" +
      "<div><small>Vídeos no ar</small><strong>" + noAr.length + "</strong></div>" +
      "<div><small>Nicho mais forte</small><strong>" + (nichoTop ? esc(nomeNicho(nichoTop[0])) : "ainda nada") + "</strong>" + (nichoTop ? "<span>" + plural(nichoTop[1], "vídeo", "vídeos") + "</span>" : "") + "</div>" +
      "<div><small>De onde mais vêm</small><strong>" + (origens.length ? esc(origens[0][0]) : "ainda nada") + "</strong>" + (origens.length ? "<span>" + plural(origens[0][1], "visita", "visitas") + "</span>" : "") + "</div>" +
    "</div>" +
    '<div class="cartao cartao-leads"><div class="leads-topo"><h2>Leads do site</h2><span class="ao-vivo" title="A lista se atualiza sozinha"><i></i>ao vivo</span></div><div id="listaLeads"></div></div>' +
    '<div class="duas-colunas">' +
      '<div class="cartao"><h2>Visitas nos últimos 14 dias</h2>' +
        (total14 === 0
          ? '<p class="vazio">Quando as pessoas começarem a visitar o seu portfólio, aqui aparece uma barrinha por dia com o número de visitas dos últimos 14 dias.</p>'
          : '<div class="grafico">' + dias.map((d) => '<div class="coluna" title="' + d.rotulo + ": " + plural(d.n, "visita", "visitas") + '"><b>' + (d.n || "") + '</b><div class="barra" style="height:' + Math.round((d.n / maxDia) * 100) + '%"></div><small>' + d.rotulo.slice(0, 2) + "</small></div>").join("") + "</div>") +
      "</div>" +
      '<div class="cartao"><h2>Por onde chegaram</h2>' +
        (origens.length === 0
          ? '<p class="vazio">Aqui vai aparecer de onde vêm as visitas: Instagram, TikTok, Google, link direto...</p>'
          : '<ul class="lista-origens">' + origens.slice(0, 8).map(([nome, n]) => "<li><span>" + esc(nome) + "</span><b>" + n + '</b><span class="trilho"><i style="width:' + Math.round((n / maxOrigem) * 100) + '%"></i></span></li>').join("") + "</ul>") +
      "</div>" +
    "</div>" +
    '<div class="barra-acoes"><h2 style="font-size:14px;margin:0">Meus vídeos</h2><span class="espaco"></span><button class="btn btn-principal" id="btnNovoVideo">' + ICONES.mais + "Adicionar vídeo</button></div>" +
    '<div class="sub-abas" id="filtroNichos"></div>' +
    '<div class="tabela-caixa"><table><thead><tr><th style="width:34px"></th><th style="width:50px">Capa</th><th>Título</th><th>Marca</th><th>Nicho</th><th>Destaque</th><th style="width:120px"></th></tr></thead><tbody id="tbVideos"></tbody></table></div>';

  /* botões de nicho, iguais aos do portfólio, com quantos vídeos cada um tem */
  const linhaVideo = (v) => '<tr data-id="' + v.id + '" class="' + (v.visivel ? "" : "escondido") + '">' +
    '<td><span class="alca" title="Arraste para mudar a ordem">' + ICONES.alca + "</span></td>" +
    "<td>" + (capaDoVideo(v) ? '<img class="mini-capa" src="' + esc(capaDoVideo(v)) + '" alt="" loading="lazy" onerror="if(this.src.indexOf(\'oar2\')>0){this.src=this.src.replace(\'oar2\',\'hqdefault\')}">' : '<span class="mini-capa"></span>') + "</td>" +
    '<td><div class="texto-curto" title="' + esc(v.titulo) + '">' + esc(v.titulo) + tagExemplo(v) + "</div>" + (v.legenda ? '<small style="color:var(--tinta-suave)">' + esc(v.legenda) + "</small>" : "") + "</td>" +
    "<td>" + esc(v.marca) + "</td><td>" + esc(nomeNicho(v.nicho)) + (v.tiktok_shop ? ' <span class="pilula p-tiktok">TikTok Shop</span>' : "") + "</td><td>" + esc(v.destaque) + "</td>" +
    '<td><div class="acoes-linha">' +
      '<button class="btn-icone" data-acao="subir" title="Subir uma posição"><svg viewBox="0 0 24 24"><path d="M12 19V5M6 11l6-6 6 6"/></svg></button>' +
      '<button class="btn-icone" data-acao="descer" title="Descer uma posição"><svg viewBox="0 0 24 24"><path d="M12 5v14M6 13l6 6 6-6"/></svg></button>' +
      '<button class="btn-icone" data-acao="olho" title="' + (v.visivel ? "Esconder do site" : "Mostrar no site") + '">' + (v.visivel ? ICONES.olho : ICONES.olhoFechado) + "</button>" +
      '<button class="btn-icone" data-acao="editar" title="Editar">' + ICONES.editar + "</button>" +
      '<button class="btn-icone" data-acao="apagar" title="Apagar">' + ICONES.apagar + "</button>" +
    "</div></td></tr>";
  const desenharVideos = () => {
    const contagem = {};
    videos.forEach((v) => { contagem[v.nicho] = (contagem[v.nicho] || 0) + 1; });
    if (filtroNichoVideos !== "todos" && !contagem[filtroNichoVideos]) filtroNichoVideos = "todos";
    $("#filtroNichos").innerHTML = [["todos", "Todos"], ...NICHOS.filter((n) => contagem[n[0]])].map((n) =>
      '<button type="button" data-nicho="' + n[0] + '" class="' + (filtroNichoVideos === n[0] ? "ativo" : "") + '">' + esc(n[1]) + " (" + (n[0] === "todos" ? videos.length : contagem[n[0]]) + ")</button>").join("");
    const lista = filtroNichoVideos === "todos" ? videos : videos.filter((v) => v.nicho === filtroNichoVideos);
    $("#tbVideos").innerHTML = lista.length === 0 ? '<tr><td colspan="7" class="vazio">Nenhum vídeo ainda. Clique em "Adicionar vídeo".</td></tr>' : lista.map(linhaVideo).join("");
  };
  desenharVideos();
  desenharLeads();
  $("#listaLeads").addEventListener("click", acaoLead);
  $("#filtroNichos").addEventListener("click", (e) => { const b = e.target.closest("[data-nicho]"); if (!b) return; filtroNichoVideos = b.dataset.nicho; desenharVideos(); });

  $("#btnNovoVideo").addEventListener("click", () => formVideo(null));
  const tb = $("#tbVideos");
  tb.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-acao]"); if (!b) return;
    const v = videos.find((x) => String(x.id) === b.closest("tr").dataset.id); if (!v) return;
    if (b.dataset.acao === "subir" || b.dataset.acao === "descer") {
      /* setinhas: trocam o vídeo de lugar com o vizinho de cima ou de baixo (dentro do nicho escolhido) */
      const tr = b.closest("tr");
      const vizinho = b.dataset.acao === "subir" ? tr.previousElementSibling : tr.nextElementSibling;
      if (!vizinho || !vizinho.dataset.id) return;
      tb.insertBefore(tr, b.dataset.acao === "subir" ? vizinho : vizinho.nextSibling);
      tb.dispatchEvent(new CustomEvent("ordemMudou"));
      return;
    }
    if (b.dataset.acao === "editar") formVideo(v);
    if (b.dataset.acao === "apagar" && confirm("Apagar o vídeo \"" + v.titulo + "\"? Isso não tem volta.")) { if (await apagar("videos", v.id)) { toast("Vídeo apagado"); recarregar(); } }
    if (b.dataset.acao === "olho") { if (await gravar("videos", { visivel: !v.visivel }, v.id)) { toast(v.visivel ? "Vídeo escondido do site" : "Vídeo de volta no site"); recarregar(); } }
  });
  ativarArrastar(tb);
}

/* arrastar pela alcinha (funciona com mouse e no celular) */
function ativarArrastar(tb) {
  tb.addEventListener("pointerdown", (e) => {
    const alca = e.target.closest(".alca"); if (!alca) return;
    const linha = alca.closest("tr");
    e.preventDefault();
    linha.classList.add("arrastando");
    document.body.style.userSelect = "none";
    /* o movimento é ouvido na página inteira: assim o arraste não se perde
       quando a linha troca de lugar na tabela */
    const mover = (ev) => {
      ev.preventDefault();
      const embaixo = document.elementFromPoint(ev.clientX, ev.clientY);
      const alvo = embaixo ? embaixo.closest("tr") : null;
      if (!alvo || alvo === linha || alvo.parentNode !== tb) return;
      const r = alvo.getBoundingClientRect();
      tb.insertBefore(linha, ev.clientY > r.top + r.height / 2 ? alvo.nextSibling : alvo);
    };
    const soltar = () => {
      document.removeEventListener("pointermove", mover); document.removeEventListener("pointerup", soltar); document.removeEventListener("pointercancel", soltar);
      document.body.style.userSelect = "";
      linha.classList.remove("arrastando");
      salvarOrdem(tb);
    };
    document.addEventListener("pointermove", mover, { passive: false }); document.addEventListener("pointerup", soltar); document.addEventListener("pointercancel", soltar);
  });
  tb.addEventListener("ordemMudou", () => salvarOrdem(tb));
}

/* grava no banco a ordem que está na tela */
async function salvarOrdem(tb) {
  const ids = $$("tr[data-id]", tb).map((tr) => tr.dataset.id);
  const achar = (id) => videos.find((x) => String(x.id) === id);
  /* em "Todos" a ordem é refeita de 10 em 10. Dentro de um nicho, os vídeos trocam de lugar
     entre si, reaproveitando as posições que já tinham, sem mexer nos outros nichos. */
  const ordens = filtroNichoVideos === "todos"
    ? ids.map((_, i) => (i + 1) * 10)
    : ids.map((id) => num((achar(id) || {}).ordem)).sort((a, b) => a - b);
  const mudancas = ids.map((id, i) => ({ id: id, ordem: ordens[i] })).filter((m) => { const v = achar(m.id); return v && v.ordem !== m.ordem; });
  if (!mudancas.length) return;
  const resultados = await Promise.all(mudancas.map((m) => gravar("videos", { ordem: m.ordem }, m.id)));
  mudancas.forEach((m) => { const v = achar(m.id); if (v) v.ordem = m.ordem; });
  videos.sort((a, b) => num(a.ordem) - num(b.ordem));
  toast(resultados.every(Boolean) ? "Ordem salva. O site já mostra assim." : "Parte da ordem não foi salva.");
}

function formVideo(v) {
  /* vídeo novo entra no topo: ordem menor que a do primeiro da lista */
  const menor = videos.length ? videos.reduce((m, x) => Math.min(m, num(x.ordem)), Infinity) : 10;
  formulario({
    titulo: v ? "Editar vídeo" : "Novo vídeo",
    valores: v || { visivel: true, ordem: menor - 10, formato: "vídeo UGC 9:16", nicho: filtroNichoVideos !== "todos" ? filtroNichoVideos : "cabelo", tiktok_shop: false },
    campos: [
      { n: "titulo", r: "Título", req: true, inteiro: true },
      { n: "link", r: "Link do vídeo", t: "url", inteiro: true, dica: "https://youtube.com/shorts/..." },
      { n: "nicho", r: "Nicho", t: "select", op: NICHOS },
      { n: "marca", r: "Marca" },
      { n: "formato", r: "Formato", dica: "vídeo UGC 9:16" },
      { n: "destaque", r: "Destaque", dica: "+2,4M views no TikTok" },
      { n: "legenda", r: "Legenda (aparece embaixo do título)", inteiro: true },
      { n: "capa", r: "Capa", inteiro: true, dica: "deixe vazio para usar a capa oficial do YouTube" },
      { n: "ordem", r: "Ordem (menor aparece antes)", t: "number" },
      { n: "tiktok_shop", r: "Vídeo do TikTok Shop (mostra o selo no card)", t: "check" },
      { n: "visivel", r: "Mostrar no site", t: "check" }
    ],
    aoSalvar: async (d) => { if (videos.length && !videos.some((x) => Object.prototype.hasOwnProperty.call(x, "tiktok_shop"))) { delete d.tiktok_shop; avisar("videos", { code: "42703", message: "column tiktok_shop" }); } const ok = await gravar("videos", d, v && v.id); if (ok) { toast(v ? "Vídeo atualizado" : "Vídeo adicionado. Já está no site."); recarregar(); } return ok; },
    aoApagar: v ? async () => { const ok = await apagar("videos", v.id); if (ok) { toast("Vídeo apagado"); recarregar(); } return ok; } : null
  });
}

/* =====================================================================
   2. MARCAS
   ===================================================================== */
let marcas = [];
let listaMarcas = "trabalhadas"; /* qual das duas abas de marcas está aberta */
const LISTAS = [["trabalhadas", "Trabalhadas"], ["abordagem", "Para abordagem"]];
const filtrosMarcas = { trabalhadas: { texto: "", situacao: "" }, abordagem: { texto: "", situacao: "" } };
const linkInsta = (i) => { if (!i) return ""; const s = String(i).trim(); return /^https?:\/\//.test(s) ? s : "https://instagram.com/" + s.replace(/^@/, ""); };
const linkWhats = (t) => { let d = String(t || "").replace(/\D/g, ""); if (!d) return ""; if (d.length <= 11) d = "55" + d; return "https://wa.me/" + d; };
const pilulaSituacao = (s) => !s ? "" : '<span class="pilula p-' + esc(s) + '">' + esc((SITUACOES.find((x) => x[0] === s) || [s, s])[1]) + "</span>";
/* recorrência: quantas vezes trabalhou com a marca (2 ou mais = recorrente) */
const celulaVezes = (n) => !num(n) ? "" : num(n) + "x" + (num(n) >= 2 ? ' <span class="pilula p-cliente">recorrente</span>' : "");
/* campos que só existem depois de rodar os pedacinhos de SQL */
const temCampo = (campo) => !marcas.length || marcas.some((m) => Object.prototype.hasOwnProperty.call(m, campo));
const temVezes = () => temCampo("vezes");
const temLista = () => temCampo("lista");
/* em qual lista a marca está (antes do SQL das listas, todas contam como trabalhadas) */
const listaDa = (m) => m.lista || (temLista() ? "abordagem" : "trabalhadas");

/* ---------- seleção para a Prospecção (fica salva na coluna "selecionada") ---------- */
const emailValido = (e) => /^[^\s@,;()"<>]+@[^\s@,;()"<>]+\.[^\s@,;()"<>]+$/.test(String(e || "").trim());
const temSelecao = () => temCampo("selecionada");
const temFavorita = () => temCampo("favorita");
let visiveisMarcas = [];
async function marcarSelecao(ids, valor) {
  try {
    for (let i = 0; i < ids.length; i += 200) {
      const { error } = await db.from("marcas").update({ selecionada: valor }).in("id", ids.slice(i, i + 200));
      if (error) throw error;
    }
    const conjunto = new Set(ids.map(String));
    marcas.forEach((m) => { if (conjunto.has(String(m.id))) m.selecionada = valor; });
    return true;
  } catch (erro) {
    toast("Não consegui salvar a seleção. Veja o aviso no topo.");
    avisar("marcas", erro);
    return false;
  }
}
function desenharBarraSelecao() {
  const barra = $("#barraSelecao"); if (!barra) return;
  if (!temSelecao()) {
    barra.innerHTML = '<span class="sel-dica">Para escolher marcas a dedo para a Prospecção, rode o arquivo <b>disparo.sql</b> no Supabase.</span>';
    return;
  }
  const total = marcas.filter((m) => m.selecionada).length;
  const aqui = marcas.filter((m) => m.selecionada && listaDa(m) === listaMarcas).length;
  const podem = visiveisMarcas.filter((m) => emailValido(m.email)).length;
  barra.innerHTML =
    '<span class="sel-conta"><b>' + plural(total, "marca selecionada", "marcas selecionadas") + "</b>" +
      (total && aqui !== total ? " (" + aqui + " nesta lista)" : "") + "</span>" +
    '<button class="btn btn-mini" data-acao="todas"' + (podem ? "" : " disabled") + ">Selecionar as " + podem + " com e-mail deste filtro</button>" +
    (total ? '<button class="btn btn-mini" data-acao="limpar">Limpar seleção</button>' : "") +
    (total ? '<button class="btn btn-mini btn-ir-prosp" data-acao="ir">Ir para a Prospecção</button>' : "");
}

async function renderMarcas(el, lista) {
  listaMarcas = lista || "trabalhadas";
  const filtro = filtrosMarcas[listaMarcas];
  el.innerHTML = '<p class="vazio">Carregando...</p>';
  marcas = ((await consulta("marcas", (q) => q.select("*").order("criado_em", { ascending: false }))) || []).filter((m) => m.origem !== "site");
  if (listaMarcas === "abordagem" && marcas.length && !temLista()) avisar("marcas", { code: "42703", message: "column lista" });
  if (listaMarcas === "abordagem" && marcas.length && !temFavorita()) {
    const texto = "Para favoritar marcas e fixar no topo, rode no Supabase a linha nova do <b>banco.sql</b> (bloco 17, coluna favorita).";
    if (!avisosMostrados.has(texto)) { avisosMostrados.add(texto); const d = document.createElement("div"); d.className = "aviso"; d.innerHTML = texto; $("#avisos").appendChild(d); }
  }
  el.innerHTML =
    '<div class="barra-acoes">' +
      '<input class="campo-busca" id="buscaMarcas" type="search" placeholder="Buscar por nome, @ ou e-mail" value="' + esc(filtro.texto) + '">' +
      '<select class="filtro" id="filtroSituacao"><option value="">Todas as situações</option>' +
        [["sem", "Sem situação"], ...SITUACOES, ["recorrentes", "Só recorrentes"]].map((s) => '<option value="' + s[0] + '"' + (filtro.situacao === s[0] ? " selected" : "") + ">" + s[1] + "</option>").join("") + "</select>" +
      '<span class="espaco"></span>' +
      '<button class="btn" id="btnImportar"><svg viewBox="0 0 24 24"><path d="M12 15V4M7 9l5-5 5 5M5 20h14"/></svg>Importar planilha</button><input type="file" id="arquivoPlanilha" accept=".csv,.xlsx,.xls,text/csv" hidden>' +
      '<button class="btn" id="btnMoverMarcas" title="Passar marcas desta lista para a outra"><svg viewBox="0 0 24 24"><path d="M4 8h13l-4-4M20 16H7l4 4"/></svg>Mover marcas</button>' +
      '<button class="btn" id="btnCsvMarcas">' + ICONES.baixar + "Baixar CSV</button>" +
      '<button class="btn btn-principal" id="btnNovaMarca">' + ICONES.mais + "Adicionar marca</button>" +
    "</div>" +
    '<div class="barra-selecao" id="barraSelecao"></div>' +
    '<div class="tabela-caixa"><table><thead><tr><th class="col-sel" title="Selecionar para a Prospecção"></th><th>Marca</th><th>Trabalhos</th><th>Instagram</th><th>E-mail</th><th>Telefone</th><th>Situação</th><th>Observação</th><th>Último contato</th></tr></thead><tbody id="tbMarcas"></tbody></table></div>';
  const daLista = () => marcas.filter((m) => listaDa(m) === listaMarcas);
  const passaFiltro = (m) => {
    const f = filtro.situacao;
    if (!f) return true;
    if (f === "sem") return !m.situacao;
    if (f === "recorrentes") return num(m.vezes) >= 2;
    return m.situacao === f;
  };
  const desenhar = () => {
    const t = filtro.texto.toLowerCase();
    const base = daLista();
    const lista2 = base.filter((m) => passaFiltro(m) &&
      (!t || [m.nome, m.instagram, m.email].some((x) => String(x || "").toLowerCase().includes(t))));
    /* Marcas trabalhadas: sempre em ordem alfabética */
    if (listaMarcas === "trabalhadas") {
      const nomeOrd = (m) => semAcento(m.nome).replace(/^[^a-z0-9]+/, "");
      lista2.sort((a, b) => nomeOrd(a).localeCompare(nomeOrd(b), "pt-BR", { numeric: true }));
    }
    /* favoritas fixadas no topo (só em Marcas para abordagem) */
    const comFavorita = listaMarcas === "abordagem" && temFavorita();
    if (comFavorita) lista2.sort((a, b) => (b.favorita ? 1 : 0) - (a.favorita ? 1 : 0));
    /* total ao lado do título, acompanhando a busca e o filtro */
    $("#tituloAba").textContent = TITULOS[abaAtual] + " · " + lista2.length;
    visiveisMarcas = lista2;
    desenharBarraSelecao();
    const vazio = listaMarcas === "abordagem" ? "Nenhuma marca para abordar ainda. Quem mandar o formulário do site aparece aqui como Lead." : "Sua lista de marcas trabalhadas ainda está vazia.";
    const comSelecao = temSelecao();
    $("#tbMarcas").innerHTML = lista2.length === 0
      ? '<tr><td colspan="9" class="vazio">' + (base.length ? "Nenhuma marca com esse filtro." : vazio) + "</td></tr>"
      : lista2.map((m) => '<tr class="clicavel' + (m.selecionada ? " selecionada" : "") + (comFavorita && m.favorita ? " favorita" : "") + '" data-id="' + m.id + '">' +
          '<td class="col-sel' + (comFavorita ? " com-estrela" : "") + '" data-fora>' +
            (comFavorita ? '<button type="button" class="estrela' + (m.favorita ? " ligada" : "") + '" data-fav="' + m.id + '" title="' + (m.favorita ? "Tirar dos favoritos" : "Favoritar e fixar no topo") + '">' + ICONES.estrela + "</button>" : "") +
            (comSelecao ? '<input type="checkbox" class="sel-marca" data-sel="' + m.id + '"' + (m.selecionada ? " checked" : "") +
            (emailValido(m.email) ? ' title="Selecionar para a Prospecção"' : ' disabled title="Sem e-mail, não dá para selecionar"') + ">" : "") + "</td>" +
          "<td><b style=\"font-weight:500\">" + esc(m.nome) + "</b>" + tagExemplo(m) + "</td>" +
          '<td style="white-space:nowrap">' + celulaVezes(m.vezes) + "</td>" +
          "<td>" + (m.instagram ? '<a href="' + esc(linkInsta(m.instagram)) + '" target="_blank" rel="noopener" data-fora>' + esc(m.instagram) + "</a>" : "") + "</td>" +
          "<td>" + (m.email ? '<a href="mailto:' + esc(m.email) + '" data-fora>' + esc(m.email) + "</a>" : "") +
            (m.email_enviado_em ? '<small class="enviado-em">e-mail enviado em ' + dataCurta(m.email_enviado_em) + "</small>" : "") + "</td>" +
          "<td>" + (m.telefone ? '<span style="display:inline-flex;align-items:center;gap:4px">' + esc(m.telefone) + ' <a class="btn-icone" href="' + esc(linkWhats(m.telefone)) + '" target="_blank" rel="noopener" title="Abrir no WhatsApp" data-fora>' + ICONES.whats + "</a></span>" : "") + "</td>" +
          "<td>" + pilulaSituacao(m.situacao) + '</td><td><div class="texto-curto" title="' + esc(m.obs) + '">' + esc(m.obs) + "</div></td><td>" + dataCurta(m.ultimo_contato) + "</td></tr>").join("");
  };
  desenhar();
  $("#buscaMarcas").addEventListener("input", (e) => { filtro.texto = e.target.value; desenhar(); });
  $("#filtroSituacao").addEventListener("change", (e) => { filtro.situacao = e.target.value; desenhar(); });
  $("#btnNovaMarca").addEventListener("click", () => formMarca(null));
  $("#tbMarcas").addEventListener("change", async (e) => {
    const caixa = e.target.closest("[data-sel]"); if (!caixa) return;
    const id = Number(caixa.dataset.sel);
    caixa.closest("tr").classList.toggle("selecionada", caixa.checked);
    if (!(await marcarSelecao([id], caixa.checked))) { caixa.checked = !caixa.checked; caixa.closest("tr").classList.toggle("selecionada", caixa.checked); }
    desenharBarraSelecao();
  });
  $("#barraSelecao").addEventListener("click", async (e) => {
    const b = e.target.closest("button[data-acao]"); if (!b) return;
    if (b.dataset.acao === "ir") { abrirAba("prospeccao"); return; }
    if (b.dataset.acao === "todas") {
      const ids = visiveisMarcas.filter((m) => emailValido(m.email) && !m.selecionada).map((m) => m.id);
      if (!ids.length) { toast("As marcas com e-mail deste filtro já estão selecionadas."); return; }
      b.disabled = true;
      if (await marcarSelecao(ids, true)) toast(plural(ids.length, "marca selecionada", "marcas selecionadas") + ".");
    } else if (b.dataset.acao === "limpar") {
      const ids = marcas.filter((m) => m.selecionada).map((m) => m.id);
      if (!ids.length) return;
      const fora = marcas.filter((m) => m.selecionada && listaDa(m) !== listaMarcas).length;
      if (fora && !confirm("Isso também desmarca " + plural(fora, "marca", "marcas") + " da outra lista. Limpar tudo?")) return;
      b.disabled = true;
      if (await marcarSelecao(ids, false)) toast("Seleção limpa.");
    }
    desenhar();
  });
  $("#tbMarcas").addEventListener("click", async (e) => {
    const fav = e.target.closest("[data-fav]");
    if (fav) {
      const m = marcas.find((x) => String(x.id) === fav.dataset.fav); if (!m) return;
      fav.disabled = true;
      const novo = !m.favorita;
      if (await gravar("marcas", { favorita: novo }, m.id)) { m.favorita = novo; toast(novo ? m.nome + " fixada no topo." : m.nome + " saiu dos favoritos."); }
      desenhar();
      return;
    }
    if (e.target.closest("[data-fora]")) return;
    const tr = e.target.closest("tr[data-id]"); if (!tr) return;
    formMarca(marcas.find((m) => String(m.id) === tr.dataset.id));
  });
  $("#btnMoverMarcas").addEventListener("click", () => abrirMoverMarcas(daLista()));
  $("#btnImportar").addEventListener("click", () => $("#arquivoPlanilha").click());
  $("#arquivoPlanilha").addEventListener("change", async (e) => { const arq = e.target.files[0]; e.target.value = ""; if (arq) abrirImportacao(arq); });
  $("#btnCsvMarcas").addEventListener("click", () => baixarCSV("marcas-" + listaMarcas + "-" + HOJE + ".csv",
    ["Marca", "Trabalhos", "Instagram", "E-mail", "Telefone", "Situação", "Observação", "Último contato"],
    daLista().map((m) => [m.nome, num(m.vezes) || "", m.instagram, m.email, m.telefone, m.situacao ? (SITUACOES.find((s) => s[0] === m.situacao) || ["", m.situacao])[1] : "", m.obs, dataCurta(m.ultimo_contato)])));
}

/* =====================================================================
   IMPORTAR PLANILHA (CSV) PARA A BASE DE MARCAS
   ===================================================================== */
const CAMPOS_IMPORT = [["", "Não importar"], ["nome", "Marca"], ["instagram", "Instagram"], ["email", "E-mail"], ["telefone", "Telefone"], ["situacao", "Situação"], ["obs", "Observação"], ["ultimo_contato", "Último contato"], ["vezes", "Quantas vezes trabalhei"]];
const semAcento = (s) => String(s == null ? "" : s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

/* adivinha o que é cada coluna pelo nome do cabeçalho */
function adivinharCampo(cabecalho) {
  const c = semAcento(cabecalho);
  if (!c) return "obs";
  if (/e-?mail/.test(c)) return "email";
  if (/insta|arroba|^@|perfil/.test(c)) return "instagram";
  if (/^data|ultimo contato|data do contato|quando|enviad/.test(c)) return "ultimo_contato";
  if (/telefone|whats|zap|celular|fone|numero|tel\b|outro contato|^contato$/.test(c)) return "telefone";
  if (/situacao|status|etapa|fase/.test(c)) return "situacao";
  if (/vezes|trabalhos|recorren/.test(c)) return "vezes";
  if (/^(marca|empresa|nome|brand|cliente|razao|loja|lead)/.test(c)) return "nome";
  /* o resto (seguidores, categoria, o que vende, links...) vai para a observação, para não perder nada */
  return "obs";
}

/* lê o arquivo aceitando o jeito que o Excel e o Google Planilhas salvam (com ou sem acento quebrado) */
async function lerTextoArquivo(arquivo) {
  const buf = await arquivo.arrayBuffer();
  let texto;
  try { texto = new TextDecoder("utf-8", { fatal: true }).decode(buf); }
  catch (erro) { texto = new TextDecoder("windows-1252").decode(buf); }
  return texto.replace(/^﻿/, "");
}

/* separa o CSV em linhas e colunas (aceita ponto e vírgula, vírgula ou tab, e textos entre aspas) */
function lerCSV(texto) {
  const primeira = texto.split(/\r?\n/)[0] || "";
  const conta = (ch) => primeira.split(ch).length - 1;
  const sep = [";", ",", "\t"].sort((a, b) => conta(b) - conta(a))[0];
  const linhas = []; let linha = [], campo = "", aspas = false;
  for (let i = 0; i < texto.length; i++) {
    const ch = texto[i];
    if (aspas) {
      if (ch === '"') { if (texto[i + 1] === '"') { campo += '"'; i++; } else aspas = false; }
      else campo += ch;
    } else if (ch === '"') aspas = true;
    else if (ch === sep) { linha.push(campo); campo = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && texto[i + 1] === "\n") i++;
      linha.push(campo); campo = "";
      if (linha.some((c) => c.trim() !== "")) linhas.push(linha);
      linha = [];
    } else campo += ch;
  }
  linha.push(campo);
  if (linha.some((c) => c.trim() !== "")) linhas.push(linha);
  return linhas;
}

function situacaoDaPlanilha(v) {
  const s = semAcento(v);
  if (!s) return null;
  if (/lead|novo|prospec|abord|a contatar|contatar/.test(s)) return "lead";
  if (/contatad/.test(s)) return "conversando";
  if (/convers|negoci|proposta|aguard|respond/.test(s)) return "conversando";
  if (/client|fech|aprov|ativo/.test(s)) return "cliente";
  if (/parad|perd|sem resp|recus|nao|cancel/.test(s)) return "parada";
  return null;
}
function dataDaPlanilha(v) {
  const s = String(v || "").trim();
  let m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/);
  if (m) { let a = Number(m[3]); if (a < 100) a += 2000; const d = new Date(a, Number(m[2]) - 1, Number(m[1])); return isNaN(d) ? null : isoLocal(d); }
  m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return m[1] + "-" + m[2].padStart(2, "0") + "-" + m[3].padStart(2, "0");
  return null;
}

/* lê planilhas do Excel (.xlsx) com a biblioteca SheetJS, carregada só quando precisa */
function carregarSheetJS() {
  if (window.XLSX) return Promise.resolve(window.XLSX);
  return new Promise((ok, falha) => {
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js";
    s.onload = () => ok(window.XLSX);
    s.onerror = () => falha(new Error("Não consegui carregar o leitor de Excel."));
    document.head.appendChild(s);
  });
}
const celulaTexto = (v) => v instanceof Date ? isoLocal(v) : String(v == null ? "" : v);
async function lerPlanilha(arquivo) {
  if (/\.xlsx?$/i.test(arquivo.name)) {
    const XLSX = await carregarSheetJS();
    const wb = XLSX.read(await arquivo.arrayBuffer(), { type: "array", cellDates: true });
    return wb.SheetNames.map((nome) => ({
      nome: nome,
      linhas: XLSX.utils.sheet_to_json(wb.Sheets[nome], { header: 1, raw: true, defval: "" })
        .map((l) => l.map(celulaTexto)).filter((l) => l.some((c) => c.trim() !== ""))
    })).filter((t) => t.linhas.length);
  }
  return [{ nome: arquivo.name, linhas: lerCSV(await lerTextoArquivo(arquivo)) }];
}

/* ---------- mover marcas de uma lista para a outra ---------- */
function abrirMoverMarcas(daqui) {
  if (!temLista()) { avisar("marcas", { code: "42703", message: "column lista" }); return; }
  const destino = listaMarcas === "abordagem" ? "trabalhadas" : "abordagem";
  const nomeDestino = destino === "abordagem" ? "Marcas para abordagem" : "Marcas trabalhadas";
  if (!daqui.length) { toast("Esta lista está vazia."); return; }
  /* cada importação de planilha vira um grupo (marcas criadas com até 5 minutos de diferença) */
  const importadas = daqui.filter((m) => m.origem === "planilha" && m.criado_em).sort((a, b) => String(a.criado_em).localeCompare(String(b.criado_em)));
  const grupos = [];
  importadas.forEach((m) => {
    const t = new Date(m.criado_em).getTime();
    const g = grupos[grupos.length - 1];
    if (g && t - g.fim <= 5 * 60 * 1000) { g.itens.push(m); g.fim = t; } else grupos.push({ inicio: t, fim: t, itens: [m] });
  });
  const hora = (t) => { const d = new Date(t); return dataCurta(d.toISOString()) + " às " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };
  const amostra = (itens) => itens.slice(0, 3).map((m) => m.nome).join(", ") + (itens.length > 3 ? " e mais " + (itens.length - 3) : "");
  const opcoes = [];
  grupos.slice().reverse().forEach((g) => opcoes.push({ titulo: "Planilha importada em " + hora(g.inicio), itens: g.itens }));
  if (grupos.length > 1) opcoes.push({ titulo: "Todas as marcas que vieram de planilha", itens: importadas });
  const selecionadas = daqui.filter((m) => m.selecionada);
  if (selecionadas.length) opcoes.push({ titulo: "Só as marcas que estão com a caixinha marcada", itens: selecionadas });
  opcoes.push({ titulo: "A lista inteira", itens: daqui });
  abrirJanela("Mover marcas para " + nomeDestino,
    '<p style="margin:0 0 12px;color:var(--tinta-suave);font-size:13px">Escolha quais marcas desta lista vão para <b>' + nomeDestino + "</b>. Nada é apagado, elas só trocam de aba.</p>" +
    '<div class="mover-opcoes">' + opcoes.map((o, i) =>
      '<label class="mover-opcao"><input type="radio" name="moverQual" value="' + i + '"' + (i === 0 ? " checked" : "") + ">" +
      "<span><b>" + esc(o.titulo) + "</b> · " + plural(o.itens.length, "marca", "marcas") + "<small>" + esc(amostra(o.itens)) + "</small></span></label>").join("") + "</div>" +
    '<div class="form-rodape"><span class="espaco"></span><button class="btn" id="moverCancelar">Cancelar</button><button class="btn btn-principal" id="moverConfirmar">Mover</button></div>');
  $("#moverCancelar").addEventListener("click", fecharJanela);
  $("#moverConfirmar").addEventListener("click", async () => {
    const escolha = opcoes[Number($("input[name=moverQual]:checked").value)];
    const ids = escolha.itens.map((m) => m.id);
    const botao = $("#moverConfirmar"); botao.disabled = true; botao.textContent = "Movendo...";
    let ok = 0;
    try {
      for (let i = 0; i < ids.length; i += 200) {
        const lote = ids.slice(i, i + 200);
        const { error } = await db.from("marcas").update({ lista: destino }).in("id", lote);
        if (error) throw error;
        ok += lote.length;
      }
    } catch (erro) { avisar("marcas", erro); }
    fecharJanela();
    toast(ok === ids.length ? plural(ok, "marca movida", "marcas movidas") + " para " + nomeDestino + "." : "Movi " + ok + " de " + ids.length + ". Veja o aviso no topo.");
    recarregar();
  });
}

/* tira o e-mail, o telefone e o @ de dentro de textos misturados */
const achaEmail = (v) => { const m = String(v).match(/[\w.+-]+@[\w-]+\.[\w.-]+/); return m ? m[0].toLowerCase() : ""; };
const achaTelefone = (v) => { const m = String(v).match(/\+?\d[\d\s().-]{7,}\d/); return m ? m[0].replace(/[^\d+]/g, "") : ""; };
const arrobaDoInsta = (v) => { const m = String(v).match(/instagram\.com\/([\w.]+)/i); return m ? "@" + m[1] : String(v).trim(); };

async function abrirImportacao(arquivo) {
  let tabelas;
  try { tabelas = await lerPlanilha(arquivo); }
  catch (erro) { toast("Não consegui ler esse arquivo. Tente salvar a planilha como CSV ou Excel (.xlsx)."); return; }
  tabelas = tabelas.filter((t) => t.linhas.length >= 2);
  if (!tabelas.length) { toast("A planilha está vazia ou só tem o cabeçalho."); return; }
  const existentes = new Set();
  marcas.forEach((m) => { if (m.nome) existentes.add("n:" + semAcento(m.nome).replace(/^@/, "")); if (m.email) existentes.add("e:" + semAcento(m.email)); if (m.instagram) existentes.add("i:" + semAcento(arrobaDoInsta(m.instagram)).replace(/^@/, "")); });
  let tabelaAtual = 0;
  let prontas = [];

  const desenhar = () => {
    const linhas = tabelas[tabelaAtual].linhas;
    const cab = linhas[0].map((c) => String(c).trim());
    const dados = linhas.slice(1);
    const mapa = cab.map(adivinharCampo);
    if (!mapa.includes("nome")) mapa[0] = "nome";
    const exemplo = (i) => { const l = dados.find((d) => String(d[i] || "").trim()); return l ? String(l[i]).trim() : ""; };
    abrirJanela("Importar planilha",
      '<p style="margin:0 0 10px;color:var(--tinta-suave);font-size:13px">' + esc(arquivo.name) + " · " + plural(dados.length, "linha encontrada", "linhas encontradas") + ". Confira o que é cada coluna:</p>" +
      (tabelas.length > 1 ? '<div class="form-grade" style="margin-bottom:10px"><div><label for="impAba">Aba da planilha</label><select id="impAba">' + tabelas.map((t, i) => '<option value="' + i + '"' + (i === tabelaAtual ? " selected" : "") + ">" + esc(t.nome) + " (" + (t.linhas.length - 1) + ")</option>").join("") + "</select></div></div>" : "") +
      '<div class="tabela-caixa" style="margin-bottom:12px"><table><thead><tr><th>Coluna da planilha</th><th>Vai para</th><th>Exemplo</th></tr></thead><tbody>' +
        cab.map((c, i) => "<tr><td>" + esc(c || "(sem nome)") + '</td><td><select class="filtro" data-col="' + i + '">' + CAMPOS_IMPORT.map((o) => '<option value="' + o[0] + '"' + (mapa[i] === o[0] ? " selected" : "") + ">" + o[1] + "</option>").join("") + '</select></td><td><div class="texto-curto" style="max-width:220px" title="' + esc(exemplo(i)) + '">' + esc(exemplo(i)) + "</div></td></tr>").join("") +
      "</tbody></table></div>" +
      '<div class="form-grade" style="margin-bottom:12px">' +
        '<div><label for="impLista">Colocar em</label><select id="impLista">' + LISTAS.map((l) => '<option value="' + l[0] + '"' + (l[0] === listaMarcas ? " selected" : "") + ">" + (l[0] === "abordagem" ? "Marcas para abordagem" : "Marcas trabalhadas") + "</option>").join("") + "</select></div>" +
        '<div><label class="check" style="margin-top:22px"><input type="checkbox" id="impPular" checked> Pular marcas que já estão no painel</label></div>' +
      "</div>" +
      '<div id="impResumo"></div>' +
      '<div class="form-rodape"><span class="espaco"></span><button class="btn" id="impCancelar">Cancelar</button><button class="btn btn-principal" id="impConfirmar">Importar para ' + (listaMarcas === "abordagem" ? "Marcas para abordagem" : "Marcas trabalhadas") + '</button></div>', true);

    const montar = () => {
      const sel = $$("#janelaCorpo select[data-col]").map((s) => s.value);
      const pular = $("#impPular").checked;
      const vistos = new Set();
      let jaExiste = 0, semNome = 0, repetidas = 0;
      prontas = [];
      dados.forEach((linha) => {
        const m = { obs: [] };
        sel.forEach((campo, i) => {
          const v = String(linha[i] == null ? "" : linha[i]).trim();
          if (!campo || !v) return;
          const rotulo = cab[i] || "Info";
          if (campo === "obs") m.obs.push(/observ|^obs|nota|coment/i.test(semAcento(rotulo)) ? v : rotulo + ": " + v);
          else if (campo === "situacao") { const s = situacaoDaPlanilha(v); if (s) m.situacao = s; else m.obs.push(rotulo + ": " + v); }
          else if (campo === "ultimo_contato") { const d = dataDaPlanilha(v); if (d) m.ultimo_contato = d; else m.obs.push(rotulo + ": " + v); }
          else if (campo === "vezes") { const n = parseInt(v, 10); if (n > 0) m.vezes = n; }
          else if (campo === "email") { const e = achaEmail(v); if (e && !m.email) m.email = e; if (!e || v.toLowerCase() !== e) m.obs.push(rotulo + ": " + v); }
          else if (campo === "telefone") { const t = achaTelefone(v); if (t && !m.telefone) m.telefone = t; if (!t || v.replace(/[^\d+]/g, "") !== t) m.obs.push(rotulo + ": " + v); }
          else if (campo === "instagram") { if (!m.instagram) m.instagram = arrobaDoInsta(v); }
          else if (campo === "nome") { if (!m.nome) m.nome = v; }
        });
        if (!m.nome) m.nome = m.instagram ? m.instagram : (m.email || "");
        if (!m.nome) { semNome++; return; }
        const chaves = ["n:" + semAcento(m.nome).replace(/^@/, "")];
        if (m.email) chaves.push("e:" + semAcento(m.email));
        if (m.instagram) chaves.push("i:" + semAcento(m.instagram).replace(/^@/, ""));
        if (chaves.some((k) => vistos.has(k))) { repetidas++; return; }
        chaves.forEach((k) => vistos.add(k));
        if (pular && chaves.some((k) => existentes.has(k))) { jaExiste++; return; }
        m.obs = m.obs.join(" · ") || null;
        prontas.push(m);
      });
      $("#impResumo").innerHTML =
        '<p style="margin:0 0 8px;font-size:13px"><b style="font-weight:600">' + plural(prontas.length, "marca nova vai entrar", "marcas novas vão entrar") + "</b>" +
          (jaExiste ? " · " + plural(jaExiste, "já está no painel", "já estão no painel") + " (pulada" + (jaExiste > 1 ? "s" : "") + ")" : "") +
          (repetidas ? " · " + plural(repetidas, "repetida na planilha", "repetidas na planilha") : "") +
          (semNome ? " · " + plural(semNome, "linha sem nome", "linhas sem nome") + " (ignorada" + (semNome > 1 ? "s" : "") + ")" : "") + "</p>" +
        (prontas.length ? '<div class="tabela-caixa"><table><thead><tr><th>Marca</th><th>Instagram</th><th>E-mail</th><th>Telefone</th><th>Situação</th><th>Observação</th></tr></thead><tbody>' +
          prontas.slice(0, 5).map((m) => "<tr><td>" + esc(m.nome) + "</td><td>" + esc(m.instagram) + "</td><td>" + esc(m.email) + "</td><td>" + esc(m.telefone) + "</td><td>" + pilulaSituacao(m.situacao) + '</td><td><div class="texto-curto" style="max-width:220px" title="' + esc(m.obs) + '">' + esc(m.obs) + "</div></td></tr>").join("") +
          "</tbody></table></div>" + (prontas.length > 5 ? '<p style="font-size:12px;color:var(--tinta-suave);margin:6px 0 0">Mostrando as 5 primeiras de ' + prontas.length + ".</p>" : "") : "");
      $("#impConfirmar").textContent = prontas.length ? "Importar " + plural(prontas.length, "marca", "marcas") : "Nada para importar";
      $("#impConfirmar").disabled = !prontas.length;
    };
    montar();
    $("#janelaCorpo").addEventListener("change", (e) => {
      if (e.target.id === "impAba") { tabelaAtual = Number(e.target.value); desenhar(); return; }
      if (e.target.id === "impLista") $("#impConfirmar").textContent = "Importar para " + (e.target.value === "abordagem" ? "Marcas para abordagem" : "Marcas trabalhadas");
      montar();
    });
    $("#impCancelar").addEventListener("click", fecharJanela);
    $("#impConfirmar").addEventListener("click", async () => {
      const lista = $("#impLista").value;
      const botao = $("#impConfirmar"); botao.disabled = true; botao.textContent = "Importando...";
      const registros = prontas.map((m) => {
        const r = { nome: m.nome, instagram: m.instagram || null, email: m.email || null, telefone: m.telefone || null, situacao: m.situacao || null, obs: m.obs, ultimo_contato: m.ultimo_contato || null, origem: "planilha" };
        if (temVezes()) r.vezes = m.vezes || null;
        if (temLista()) r.lista = lista;
        return r;
      });
      let ok = 0;
      for (let i = 0; i < registros.length; i += 200) {
        const lote = registros.slice(i, i + 200);
        try {
          const { error } = await db.from("marcas").insert(lote);
          if (error) throw error;
          ok += lote.length;
        } catch (erro) { avisar("marcas", erro); break; }
      }
      fecharJanela();
      toast(ok === registros.length ? plural(ok, "marca importada", "marcas importadas") + " com sucesso" : "Importei " + ok + " de " + registros.length + ". Veja o aviso no topo.");
      if (lista !== listaMarcas && ok) abrirAba(lista === "abordagem" ? "abordagem" : "marcas"); else recarregar();
    });
  };
  desenhar();
}

function formMarca(m) {
  formulario({
    titulo: m ? "Editar marca" : "Nova marca",
    valores: m ? Object.assign({}, m, { lista: listaDa(m) }) : { lista: listaMarcas },
    campos: [
      { n: "nome", r: "Marca", req: true, inteiro: true },
      { n: "lista", r: "Lista", t: "select", op: LISTAS },
      { n: "vezes", r: "Quantas vezes trabalhei com a marca", t: "number", dica: "ex: 2" },
      { n: "situacao", r: "Situação", t: "select", op: [["", "Sem situação"], ...SITUACOES] },
      { n: "instagram", r: "Instagram", dica: "@marca" },
      { n: "email", r: "E-mail", t: "email" },
      { n: "telefone", r: "Telefone", t: "tel", dica: "27999999999" },
      { n: "ultimo_contato", r: "Último contato", t: "date" },
      { n: "obs", r: "Observação", t: "textarea", inteiro: true }
    ],
    aoSalvar: async (d) => {
      if (!temVezes()) { delete d.vezes; avisar("marcas", { code: "42703", message: "column vezes" }); }
      if (!temLista()) { delete d.lista; avisar("marcas", { code: "42703", message: "column lista" }); }
      const ok = await gravar("marcas", d, m && m.id);
      if (ok) {
        const mudou = d.lista && d.lista !== listaMarcas;
        toast(mudou ? "Marca salva e movida para " + (d.lista === "abordagem" ? "Marcas para abordagem" : "Marcas trabalhadas") : (m ? "Marca atualizada" : "Marca adicionada"));
        recarregar();
      }
      return ok;
    },
    aoApagar: m ? async () => { const ok = await apagar("marcas", m.id); if (ok) { toast("Marca apagada"); recarregar(); } return ok; } : null
  });
}


/* =====================================================================
   3. CALENDÁRIO
   ===================================================================== */
let eventos = [], campanhasCal = [];
const estadoCal = { mes: (() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), 1); })(), tipo: "todos" };

function itensDoDia(iso) {
  const itens = [];
  if (estadoCal.tipo !== "prazos") eventos.filter((e) => e.data === iso && (estadoCal.tipo === "todos" || e.tipo === estadoCal.tipo))
    .forEach((e) => itens.push({ tipo: e.tipo, texto: e.titulo, feito: e.status === "feito", ev: e }));
  if (estadoCal.tipo === "todos" || estadoCal.tipo === "prazos") campanhasCal.filter((c) => c.prazo === iso)
    .forEach((c) => itens.push({ tipo: "prazo", texto: "Prazo: " + c.campanha, feito: c.status === "Entregue", camp: c }));
  return itens;
}
const botaoItem = (it, i) => '<button class="cal-item p-' + esc(it.tipo) + (it.feito ? " feito" : "") + '" data-item="' + i + '" title="' + esc(it.texto) + '">' + esc(it.texto) + "</button>";

async function renderCalendario(el) {
  el.innerHTML = '<p class="vazio">Carregando...</p>';
  const [ev, camps] = await Promise.all([
    consulta("calendario", (q) => q.select("*").order("data", { ascending: true })),
    consulta("campanhas", (q) => q.select("*").not("prazo", "is", null))
  ]);
  eventos = (ev || []).map((e) => ({ ...e, data: String(e.data).slice(0, 10) }));
  campanhasCal = (camps || []).map((c) => ({ ...c, prazo: String(c.prazo).slice(0, 10) }));
  desenharCalendario(el);
}

function desenharCalendario(el) {
  const mes = estadoCal.mes;
  const nomeMesBruto = mes.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  const nomeMes = nomeMesBruto.charAt(0).toUpperCase() + nomeMesBruto.slice(1);
  const deslocamento = (mes.getDay() + 6) % 7; /* segunda = 0 */
  const diasNoMes = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate();
  const semanas = Math.ceil((deslocamento + diasNoMes) / 7);
  const inicio = new Date(mes.getFullYear(), mes.getMonth(), 1 - deslocamento);
  const mapaItens = {};
  let celulas = "";
  for (let i = 0; i < semanas * 7; i++) {
    const d = new Date(inicio.getFullYear(), inicio.getMonth(), inicio.getDate() + i);
    const iso = isoLocal(d);
    const itens = itensDoDia(iso);
    mapaItens[iso] = itens;
    celulas += '<div class="cal-dia' + (d.getMonth() !== mes.getMonth() ? " fora" : "") + (iso === HOJE ? " hoje" : "") + '" data-dia="' + iso + '">' +
      '<span class="cal-num">' + d.getDate() + "</span>" +
      '<button class="cal-mais-btn" data-novo="' + iso + '" title="Adicionar neste dia">' + ICONES.mais + "</button>" +
      itens.slice(0, 3).map(botaoItem).join("") +
      (itens.length > 3 ? '<button class="cal-ver-mais" data-ver="' + iso + '">+' + (itens.length - 3) + " mais</button>" : "") +
      "</div>";
  }
  const atrasados = eventos.filter((e) => e.status !== "feito" && e.data < HOJE).sort((a, b) => a.data.localeCompare(b.data));

  el.innerHTML =
    '<div class="cal-topo">' +
      '<button class="btn-icone" id="calAntes" title="Mês anterior">' + ICONES.esquerda + "</button>" +
      "<h2>" + esc(nomeMes) + "</h2>" +
      '<button class="btn-icone" id="calDepois" title="Próximo mês">' + ICONES.direita + "</button>" +
      '<button class="btn" id="calHoje">Este mês</button>' +
      '<span class="espaco" style="flex:1"></span>' +
      '<div class="segmentos" id="calTipos">' + [["todos", "Tudo"], ...TIPOS_CAL, ["prazos", "Prazos"]].map((t) => '<button data-tipo="' + t[0] + '" class="' + (estadoCal.tipo === t[0] ? "ativo" : "") + '">' + t[1] + "</button>").join("") + "</div>" +
      '<button class="btn btn-principal" id="calNovo">' + ICONES.mais + "Adicionar</button>" +
    "</div>" +
    '<div class="cal-grade">' + ["seg", "ter", "qua", "qui", "sex", "sáb", "dom"].map((s) => '<div class="cal-semana">' + s + "</div>").join("") + celulas + "</div>" +
    '<div class="cartao" style="margin-top:16px"><h2>Ficou pra trás</h2>' +
      (atrasados.length === 0 ? '<p class="vazio">Nada atrasado. Tudo em dia!</p>' :
        '<ul class="atrasados">' + atrasados.map((e) => '<li><input type="checkbox" data-feito="' + e.id + '" title="Marcar como feito"><span class="pilula p-' + esc(e.tipo) + '">' + esc((TIPOS_CAL.find((t) => t[0] === e.tipo) || ["", e.tipo])[1]) + '</span><a href="#" data-editar="' + e.id + '">' + esc(e.titulo) + "</a>" + (e.marca ? '<small style="color:var(--tinta-suave)">' + esc(e.marca) + "</small>" : "") + '<span class="dias">há ' + plural(-diasAte(e.data), "dia", "dias") + "</span></li>").join("") + "</ul>") +
    "</div>";

  $("#calAntes").addEventListener("click", () => { estadoCal.mes = new Date(mes.getFullYear(), mes.getMonth() - 1, 1); desenharCalendario(el); });
  $("#calDepois").addEventListener("click", () => { estadoCal.mes = new Date(mes.getFullYear(), mes.getMonth() + 1, 1); desenharCalendario(el); });
  $("#calHoje").addEventListener("click", () => { const d = new Date(); estadoCal.mes = new Date(d.getFullYear(), d.getMonth(), 1); desenharCalendario(el); });
  $("#calTipos").addEventListener("click", (e) => { const b = e.target.closest("[data-tipo]"); if (!b) return; estadoCal.tipo = b.dataset.tipo; desenharCalendario(el); });
  $("#calNovo").addEventListener("click", () => formEvento(null, HOJE));
  $(".cal-grade", el).addEventListener("click", (e) => {
    const novo = e.target.closest("[data-novo]"); if (novo) { formEvento(null, novo.dataset.novo); return; }
    const ver = e.target.closest("[data-ver]"); if (ver) { abrirDia(ver.dataset.ver, mapaItens[ver.dataset.ver]); return; }
    const item = e.target.closest("[data-item]");
    const dia = e.target.closest("[data-dia]"); if (!dia) return;
    if (item) { abrirItem(mapaItens[dia.dataset.dia][Number(item.dataset.item)]); return; }
    formEvento(null, dia.dataset.dia);
  });
  const lista = $(".atrasados", el);
  if (lista) lista.addEventListener("click", async (e) => {
    const marcar = e.target.closest("[data-feito]");
    if (marcar) { if (await gravar("calendario", { status: "feito" }, marcar.dataset.feito)) { toast("Marcado como feito"); recarregar(); } return; }
    const ed = e.target.closest("[data-editar]");
    if (ed) { e.preventDefault(); formEvento(eventos.find((x) => String(x.id) === ed.dataset.editar)); }
  });
}

function abrirItem(it) { if (!it) return; if (it.camp) formCampanha(it.camp); else formEvento(it.ev); }

function abrirDia(iso, itens) {
  abrirJanela(dataCurta(iso),
    '<ul class="dia-lista">' + (itens || []).map((it, i) => '<li><span class="pilula p-' + esc(it.tipo) + '">' + esc(it.tipo === "prazo" ? "Prazo" : (TIPOS_CAL.find((t) => t[0] === it.tipo) || ["", it.tipo])[1]) + '</span><a href="#" data-i="' + i + '"' + (it.feito ? ' style="text-decoration:line-through"' : "") + ">" + esc(it.texto) + "</a></li>").join("") + "</ul>" +
    '<button class="btn btn-principal" id="btnAddDia">' + ICONES.mais + "Adicionar neste dia</button>");
  $(".dia-lista").addEventListener("click", (e) => { const a = e.target.closest("[data-i]"); if (!a) return; e.preventDefault(); abrirItem(itens[Number(a.dataset.i)]); });
  $("#btnAddDia").addEventListener("click", () => formEvento(null, iso));
}

function formEvento(ev, dataInicial) {
  formulario({
    titulo: ev ? "Editar item do calendário" : "Novo item no calendário",
    valores: ev || { data: dataInicial || HOJE, tipo: estadoCal.tipo && TIPOS_CAL.some((t) => t[0] === estadoCal.tipo) ? estadoCal.tipo : "gravar", status: "a fazer" },
    campos: [
      { n: "titulo", r: "O que é", req: true, inteiro: true },
      { n: "marca", r: "Marca" },
      { n: "tipo", r: "Tipo", t: "select", op: TIPOS_CAL },
      { n: "data", r: "Dia", t: "date", req: true },
      { n: "status", r: "Status", t: "select", op: [["a fazer", "A fazer"], ["feito", "Feito"]] }
    ],
    aoSalvar: async (d) => { const ok = await gravar("calendario", d, ev && ev.id); if (ok) { toast(ev ? "Item atualizado" : "Item adicionado"); recarregar(); } return ok; },
    aoApagar: ev ? async () => { const ok = await apagar("calendario", ev.id); if (ok) { toast("Item apagado"); recarregar(); } return ok; } : null
  });
}

/* =====================================================================
   4. CAMPANHAS
   ===================================================================== */
let campanhas = [];
const estadoCamp = { filtro: "todas", busca: "", col: "prazo", dir: 1 };
/* abas das campanhas: Todas = ainda falta gravar; Ativas = já gravada e ainda não paga; Finalizadas = paga */
const AINDA_GRAVAR = ["Briefing", "Roteiro", "Aprovação Roteiro", "Gravação"];
const grupoCamp = (c) => (!c.status || AINDA_GRAVAR.includes(c.status)) ? "todas" : c.pagamento === "pago" ? "finalizadas" : "ativas";
const ABAS_CAMP = [["todas", "Todas", "Campanhas que você ainda precisa gravar"], ["ativas", "Ativas", "Já gravadas e ainda não pagas"], ["finalizadas", "Finalizadas", "Já pagas"]];
const COLUNAS_CAMP = [["favorita", ""], ["campanha", "Campanha"], ["cliente", "Cliente"], ["tipo", "Tipo"], ["status", "Status"], ["qtd", "Qtd"], ["valor", "Valor"], ["prazo", "Prazo"], ["rastreio", "Rastreio"], ["pagamento", "Pagamento"]];

/* código de rastreio: o botão abre o site dos Correios já pesquisando o código */
const ICONE_CAIXA = '<svg viewBox="0 0 24 24" style="width:14px;height:14px"><path d="M3.5 7.5L12 3l8.5 4.5v9L12 21l-8.5-4.5z"/><path d="M3.5 7.5L12 12l8.5-4.5M12 12v9"/></svg>';
const linkCorreios = (codigo) => "https://rastreamento.correios.com.br/app/index.php?objetos=" + encodeURIComponent(codigo);
function botaoRastreio(codigo) {
  if (!codigo) return "";
  return '<a class="btn" style="padding:4px 10px;font-size:12px" href="' + esc(linkCorreios(codigo)) + '" target="_blank" rel="noopener" data-fora title="Rastrear ' + esc(codigo) + ' nos Correios">' + ICONE_CAIXA + "Rastrear</a>";
}
/* o campo só existe depois de rodar o pedacinho de SQL do rastreio */
function temRastreio() {
  const lista = campanhas.length ? campanhas : campanhasCal;
  return !lista.length || lista.some((c) => Object.prototype.hasOwnProperty.call(c, "rastreio"));
}

function comparar(a, b, col) {
  if (col === "status") return FUNIL.indexOf(a.status) - FUNIL.indexOf(b.status);
  if (col === "qtd" || col === "valor") return num(a[col]) - num(b[col]);
  if (col === "favorita") return (a.favorita ? 1 : 0) - (b.favorita ? 1 : 0);
  if (col === "prazo") { if (!a.prazo && !b.prazo) return 0; if (!a.prazo) return 1; if (!b.prazo) return -1; return a.prazo.localeCompare(b.prazo); }
  return String(a[col] || "").localeCompare(String(b[col] || ""), "pt-BR", { sensitivity: "base" });
}
function alertaPrazo(c) {
  if (!c.prazo || c.status === "Entregue") return "";
  const d = diasAte(c.prazo);
  if (d < 0) return '<span class="alerta alerta-vermelho">atrasado ' + plural(-d, "dia", "dias") + "</span>";
  if (d === 0) return '<span class="alerta alerta-amarelo">vence hoje</span>';
  if (d <= 3) return '<span class="alerta alerta-amarelo">vence em ' + plural(d, "dia", "dias") + "</span>";
  return "";
}

async function renderCampanhas(el) {
  el.innerHTML = '<p class="vazio">Carregando...</p>';
  campanhas = ((await consulta("campanhas", (q) => q.select("*"))) || []).map((c) => ({ ...c, prazo: c.prazo ? String(c.prazo).slice(0, 10) : null }));
  const reais = campanhas.filter((c) => !c.exemplo);
  const total = reais.length, ativas = reais.filter((c) => c.ativa).length;
  const valorTotal = reais.reduce((s, c) => s + num(c.valor), 0);
  const videosTotal = reais.reduce((s, c) => s + num(c.qtd), 0);
  const ticket = videosTotal > 0 ? valorTotal / videosTotal : 0;
  const receber = reais.filter((c) => c.pagamento !== "pago").reduce((s, c) => s + num(c.valor), 0);
  const recebido = reais.filter((c) => c.pagamento === "pago").reduce((s, c) => s + num(c.valor), 0);

  el.innerHTML =
    '<div class="faixa-numeros">' +
      "<div><small>Campanhas</small><strong>" + total + "</strong></div>" +
      "<div><small>Ativas</small><strong>" + ativas + "</strong></div>" +
      "<div><small>Valor total</small><strong>" + brl.format(valorTotal) + "</strong><span>" + brl.format(ticket) + " por vídeo</span></div>" +
      "<div><small>A receber</small><strong>" + brl.format(receber) + "</strong><span>" + brl.format(recebido) + " já recebido</span></div>" +
    "</div>" +
    '<div class="barra-acoes">' +
      '<div class="segmentos" id="campFiltro">' + ABAS_CAMP.map((f) => '<button data-f="' + f[0] + '" title="' + f[2] + '" class="' + (estadoCamp.filtro === f[0] ? "ativo" : "") + '">' + f[1] + " (" + campanhas.filter((c) => grupoCamp(c) === f[0]).length + ")</button>").join("") + "</div>" +
      '<input class="campo-busca" id="buscaCamp" type="search" placeholder="Buscar campanha ou cliente" value="' + esc(estadoCamp.busca) + '">' +
      '<span class="espaco"></span>' +
      '<button class="btn" id="btnCsvCamp">' + ICONES.baixar + "Baixar CSV</button>" +
      '<button class="btn btn-principal" id="btnNovaCamp">' + ICONES.mais + "Adicionar campanha</button>" +
    "</div>" +
    '<div class="tabela-caixa"><table><thead><tr id="thCamp"></tr></thead><tbody id="tbCamp"></tbody></table></div>';

  const desenhar = () => {
    $("#thCamp").innerHTML = COLUNAS_CAMP.map(([col, rot]) => '<th class="ordenavel' + (estadoCamp.col === col ? " ordenado" : "") + '" data-col="' + col + '">' + (col === "favorita" ? ICONES.estrela.replace("<svg", '<svg style="width:14px;height:14px"') : rot) +
      '<span class="seta">' + (estadoCamp.col === col ? (estadoCamp.dir > 0 ? "▲" : "▼") : "⇅") + "</span></th>").join("");
    const t = estadoCamp.busca.toLowerCase();
    const lista = campanhas.filter((c) => grupoCamp(c) === estadoCamp.filtro &&
      (!t || [c.campanha, c.cliente].some((x) => String(x || "").toLowerCase().includes(t))))
      .sort((a, b) => comparar(a, b, estadoCamp.col) * estadoCamp.dir);
    $("#tbCamp").innerHTML = lista.length === 0
      ? '<tr><td colspan="10" class="vazio">' + (campanhas.length ? (estadoCamp.busca ? "Nenhuma campanha com essa busca." : { todas: "Nada para gravar agora. 🎉", ativas: "Nenhuma campanha gravada esperando pagamento.", finalizadas: "Nenhuma campanha paga ainda." }[estadoCamp.filtro]) : "Nenhuma campanha ainda. Clique em \"Adicionar campanha\".") + "</td></tr>"
      : lista.map((c) => '<tr class="clicavel' + (c.favorita ? " favorita" : "") + '" data-id="' + c.id + '">' +
          '<td><button class="estrela' + (c.favorita ? " ligada" : "") + '" data-estrela title="Destacar">' + ICONES.estrela + "</button></td>" +
          '<td><b style="font-weight:500">' + esc(c.campanha) + "</b>" + tagExemplo(c) +
            (c.roteiro_arquivo ? ' <button class="btn-icone clipe" data-fora data-roteiro title="Abrir o roteiro: ' + esc(c.roteiro_nome || "arquivo") + '">' + ICONE_CLIPE + "</button>" : "") +
            "</td><td>" + esc(c.cliente) + "</td>" +
          '<td><span class="pilula ' + (c.tipo === "Publicidade" ? "p-publicidade" : "p-conteudo") + '">' + esc(c.tipo) + "</span></td>" +
          '<td><span class="pilula ' + (c.status === "Entregue" ? "p-entregue" : c.status === "Aprovado" ? "p-aprovado" : "p-status") + '">' + esc(c.status) + "</span></td>" +
          "<td>" + num(c.qtd) + "</td><td>" + brl.format(num(c.valor)) + "</td>" +
          '<td style="white-space:nowrap">' + dataCurta(c.prazo) + alertaPrazo(c) + "</td>" +
          "<td>" + botaoRastreio(c.rastreio) + "</td>" +
          '<td><span class="pilula ' + (c.pagamento === "pago" ? "p-pago" : "p-pendente") + '">' + (c.pagamento === "pago" ? "Pago" : "Pendente") + "</span></td></tr>").join("");
  };
  desenhar();
  $("#thCamp").addEventListener("click", (e) => { const th = e.target.closest("[data-col]"); if (!th) return; if (estadoCamp.col === th.dataset.col) estadoCamp.dir *= -1; else { estadoCamp.col = th.dataset.col; estadoCamp.dir = 1; } desenhar(); });
  $("#campFiltro").addEventListener("click", (e) => { const b = e.target.closest("[data-f]"); if (!b) return; estadoCamp.filtro = b.dataset.f; $$("#campFiltro button").forEach((x) => x.classList.toggle("ativo", x === b)); desenhar(); });
  $("#buscaCamp").addEventListener("input", (e) => { estadoCamp.busca = e.target.value; desenhar(); });
  $("#btnNovaCamp").addEventListener("click", () => formCampanha(null));
  $("#tbCamp").addEventListener("click", async (e) => {
    const tr = e.target.closest("tr[data-id]"); if (!tr) return;
    const c = campanhas.find((x) => String(x.id) === tr.dataset.id); if (!c) return;
    if (e.target.closest("[data-roteiro]")) { abrirRoteiro(c.roteiro_arquivo); return; }
    if (e.target.closest("[data-fora]")) return;
    if (e.target.closest("[data-estrela]")) { if (await gravar("campanhas", { favorita: !c.favorita }, c.id)) { c.favorita = !c.favorita; desenhar(); } return; }
    formCampanha(c);
  });
  $("#btnCsvCamp").addEventListener("click", () => baixarCSV("campanhas-" + HOJE + ".csv",
    ["Favorita", "Campanha", "Cliente", "Tipo", "Status", "Qtd", "Valor", "Prazo", "Rastreio", "Pagamento", "Ativa"],
    campanhas.map((c) => [c.favorita ? "sim" : "", c.campanha, c.cliente, c.tipo, c.status, num(c.qtd), num(c.valor).toFixed(2).replace(".", ","), dataCurta(c.prazo), c.rastreio || "", c.pagamento === "pago" ? "Pago" : "Pendente", c.ativa ? "sim" : "não"])));
}

function formCampanha(c) {
  formulario({
    titulo: c ? "Editar campanha" : "Nova campanha",
    valores: c || { tipo: "Conteúdo", status: "Briefing", qtd: 1, valor: 0, pagamento: "pendente", ativa: true, favorita: false },
    campos: [
      { n: "campanha", r: "Campanha", req: true, inteiro: true },
      { n: "cliente", r: "Cliente" },
      { n: "tipo", r: "Tipo", t: "select", op: [["Conteúdo", "Conteúdo"], ["Publicidade", "Publicidade"]] },
      { n: "status", r: "Status", t: "select", op: FUNIL.map((s) => [s, s]) },
      { n: "prazo", r: "Prazo", t: "date" },
      { n: "qtd", r: "Quantidade de vídeos", t: "number" },
      { n: "valor", r: "Valor (R$)", t: "number", passo: "0.01" },
      { n: "pagamento", r: "Pagamento", t: "select", op: [["pendente", "Pendente"], ["pago", "Pago"]] },
      { n: "rastreio", r: "Código de rastreio (Correios)", dica: "AA123456789BR" },
      { n: "ativa", r: "Campanha ativa (desmarque quando finalizar)", t: "check" },
      { n: "favorita", r: "Destacar com estrela", t: "check" }
    ],
    aoSalvar: async (d) => { if (temRoteiroArquivo()) { d.roteiro_arquivo = anexo.caminho || null; d.roteiro_nome = anexo.nome || null; } d.qtd = d.qtd == null ? 0 : d.qtd; d.valor = d.valor == null ? 0 : d.valor; if (d.rastreio) d.rastreio = d.rastreio.replace(/\s+/g, "").toUpperCase(); if (!temRastreio()) { delete d.rastreio; avisar("campanhas", { code: "42703", message: "column rastreio" }); } const ok = await gravar("campanhas", d, c && c.id); if (ok) { toast(c ? "Campanha atualizada" : "Campanha adicionada"); recarregar(); } return ok; },
    aoApagar: c ? async () => { const ok = await apagar("campanhas", c.id); if (ok) { if (c.roteiro_arquivo) apagarArquivoRoteiro(c.roteiro_arquivo); toast("Campanha apagada"); recarregar(); } return ok; } : null
  });
  /* roteiro em arquivo (PDF, Word, imagem...) guardado na pasta trancada "roteiros" do Supabase */
  const anexo = { caminho: c ? c.roteiro_arquivo : null, nome: c ? c.roteiro_nome : null };
  const bloco = document.createElement("div");
  bloco.className = "roteiro-anexo";
  $("#formJanela .form-grade").after(bloco);
  const desenharAnexo = (status) => {
    if (!temRoteiroArquivo()) { bloco.innerHTML = '<label>Roteiro (arquivo)</label><p class="dica-anexo">Para anexar o roteiro, rode no Supabase o bloco 19 do <b>banco.sql</b> (pasta trancada dos roteiros).</p>'; return; }
    bloco.innerHTML = '<label>Roteiro (arquivo)</label>' +
      (status ? '<p class="dica-anexo">' + esc(status) + "</p>"
        : anexo.caminho
          ? '<div class="anexo-linha">' + ICONE_CLIPE + '<span class="anexo-nome" title="' + esc(anexo.nome) + '">' + esc(anexo.nome || "roteiro") + "</span>" +
            '<button type="button" class="btn btn-mini" data-anexo="abrir">Abrir</button>' +
            '<button type="button" class="btn btn-mini" data-anexo="trocar">Trocar</button>' +
            '<button type="button" class="btn btn-mini" data-anexo="remover">Remover</button></div>'
          : '<button type="button" class="btn" data-anexo="trocar">' + ICONE_CLIPE + "Anexar roteiro</button>" +
            '<p class="dica-anexo">PDF, Word, imagem ou o arquivo que você tiver, até 50 MB.</p>') +
      '<input type="file" id="arquivoRoteiro" hidden>';
  };
  desenharAnexo();
  /* numa campanha que já existe, grava na hora para o arquivo não se perder */
  const gravarNaHora = async () => {
    if (!c) return true;
    const ok = await gravar("campanhas", { roteiro_arquivo: anexo.caminho || null, roteiro_nome: anexo.nome || null }, c.id);
    if (ok) { c.roteiro_arquivo = anexo.caminho || null; c.roteiro_nome = anexo.nome || null; }
    return ok;
  };
  bloco.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-anexo]"); if (!b) return;
    if (b.dataset.anexo === "abrir") abrirRoteiro(anexo.caminho);
    if (b.dataset.anexo === "trocar") $("#arquivoRoteiro").click();
    if (b.dataset.anexo === "remover") {
      if (!confirm("Remover o arquivo do roteiro desta campanha?")) return;
      const velho = anexo.caminho;
      anexo.caminho = null; anexo.nome = null;
      if (await gravarNaHora()) { apagarArquivoRoteiro(velho); toast("Roteiro removido."); if (c) recarregarDepois = true; }
      desenharAnexo();
    }
  });
  bloco.addEventListener("change", async (e) => {
    if (e.target.id !== "arquivoRoteiro") return;
    const arq = e.target.files[0]; if (!arq) return;
    if (arq.size > 50 * 1024 * 1024) { toast("Esse arquivo passa de 50 MB. Tente um menor."); return; }
    desenharAnexo("Enviando " + arq.name + "...");
    const limpo = semAcento(arq.name).replace(/[^\w.-]+/g, "-").replace(/-+/g, "-").slice(-80) || "roteiro";
    const caminho = "campanha-" + (c ? c.id : "nova") + "/" + Date.now() + "-" + limpo;
    try {
      const { error } = await db.storage.from("roteiros").upload(caminho, arq, { contentType: arq.type || "application/octet-stream", upsert: false });
      if (error) throw error;
    } catch (erro) {
      desenharAnexo();
      toast("Não consegui enviar o arquivo. Veja o aviso no topo.");
      avisar("roteiros", erro);
      return;
    }
    const velho = anexo.caminho;
    anexo.caminho = caminho; anexo.nome = arq.name;
    if (await gravarNaHora()) {
      if (velho) apagarArquivoRoteiro(velho);
      toast(c ? "Roteiro anexado e salvo." : "Roteiro anexado. Clique em Salvar para criar a campanha.");
      if (c) recarregarDepois = true;
    }
    desenharAnexo();
  });
}
let recarregarDepois = false;
const ICONE_CLIPE = '<svg viewBox="0 0 24 24"><path d="M21 11.5l-8.6 8.6a5 5 0 01-7.1-7.1l8.6-8.6a3.3 3.3 0 014.7 4.7l-8.6 8.6a1.7 1.7 0 01-2.4-2.4l7.9-7.9"/></svg>';
function temRoteiroArquivo() {
  return !campanhas.length || campanhas.some((c) => Object.prototype.hasOwnProperty.call(c, "roteiro_arquivo"));
}
async function abrirRoteiro(caminho) {
  if (!caminho) return;
  const janela = window.open("", "_blank");
  try {
    const { data, error } = await db.storage.from("roteiros").createSignedUrl(caminho, 600);
    if (error) throw error;
    if (janela) janela.location.href = data.signedUrl; else location.href = data.signedUrl;
  } catch (erro) {
    if (janela) janela.close();
    toast("Não consegui abrir o roteiro. Veja o aviso no topo.");
    avisar("roteiros", erro);
  }
}
function apagarArquivoRoteiro(caminho) {
  if (!caminho) return;
  try { db.storage.from("roteiros").remove([caminho]).then(() => {}, () => {}); } catch (erro) {}
}

/* =====================================================================
   5. CHECKLIST DO PORTFÓLIO (conteúdo vem de js/biblioteca.js)
   ===================================================================== */
let marcados = {};
let subAba = "checklist";
const abertas = new Set();
const revisaoMarcada = new Set();

async function renderChecklist(el) {
  const B = window.Biblioteca;
  if (!B) { el.innerHTML = '<div class="aviso">Não encontrei o arquivo js/biblioteca.js. Ele traz o conteúdo do checklist.</div>'; return; }
  const lidos = await consulta("marcados", (q) => q.select("chave, marcado"));
  marcados = {};
  (lidos || []).forEach((m) => { if (m.marcado) marcados[m.chave] = true; });
  el.innerHTML = '<div class="sub-abas" id="subAbas">' +
    [["checklist", "Checklist do portfólio"], ["referencias", "Referências de vídeo"], ["roteiros", "Roteiros"], ["ideias", "Ideias por nicho"], ["revisar", "Revisar meu roteiro"]]
      .map((s) => '<button data-sub="' + s[0] + '" class="' + (subAba === s[0] ? "ativo" : "") + '">' + s[1] + "</button>").join("") +
    '</div><div id="subConteudo"></div>';
  $("#subAbas").addEventListener("click", (e) => { const b = e.target.closest("[data-sub]"); if (!b) return; subAba = b.dataset.sub; $$("#subAbas button").forEach((x) => x.classList.toggle("ativo", x === b)); desenharSub(); });
  desenharSub();
}

function sanfonaHTML(id, cabeca, corpo, lado) {
  return '<div class="sanfona' + (abertas.has(id) ? " aberta" : "") + '" data-sanfona="' + esc(id) + '"><button type="button">' + cabeca + '<span class="lado">' + (lado || "") + ICONES.abre + '</span></button><div class="sanfona-corpo">' + corpo + "</div></div>";
}
function ligarSanfonas(caixa) {
  caixa.addEventListener("click", (e) => {
    const b = e.target.closest(".sanfona > button"); if (!b) return;
    const s = b.parentNode; const id = s.dataset.sanfona;
    s.classList.toggle("aberta");
    if (s.classList.contains("aberta")) abertas.add(id); else abertas.delete(id);
  });
}

function desenharSub() {
  const B = window.Biblioteca, caixa = $("#subConteudo");
  const novo = caixa.cloneNode(false); caixa.replaceWith(novo); /* limpa os eventos antigos */
  const el = $("#subConteudo");

  if (subAba === "checklist") {
    const secoes = B.CHECKLIST || [];
    const totalItens = secoes.reduce((s, sec) => s + (sec.itens || []).length, 0);
    const feitos = secoes.reduce((s, sec) => s + (sec.itens || []).filter((_, i) => marcados["checklist:" + sec.id + ":" + i]).length, 0);
    const pct = (a, b) => (b > 0 ? Math.round((a / b) * 100) : 0);
    el.innerHTML = '<div class="progresso-geral"><b style="font-weight:500">' + pct(feitos, totalItens) + '% pronto</b><span class="progresso"><i style="width:' + pct(feitos, totalItens) + '%"></i></span><small style="color:var(--tinta-suave)">' + feitos + " de " + totalItens + "</small></div>" +
      secoes.map((sec) => {
        const itens = sec.itens || [];
        const f = itens.filter((_, i) => marcados["checklist:" + sec.id + ":" + i]).length;
        return sanfonaHTML("ck-" + sec.id,
          "<span>" + esc(sec.emoji) + '</span><span><span class="titulo">' + esc(sec.nome) + '</span><span class="resumo">' + esc(sec.resumo) + "</span></span>",
          '<div class="porque"><b>Por que importa:</b> ' + rico(sec.porque) + "</div>" +
          itens.map((it, i) => { const chave = "checklist:" + sec.id + ":" + i; const m = !!marcados[chave];
            return '<label class="item-check' + (m ? " marcado" : "") + '"><input type="checkbox" data-chave="' + esc(chave) + '"' + (m ? " checked" : "") + '><span><span class="t">' + rico(it.t) + '</span><span class="d">' + rico(it.d) + "</span></span></label>"; }).join(""),
          f + "/" + itens.length + '<span class="progresso"><i style="width:' + pct(f, itens.length) + '%"></i></span>');
      }).join("");
    ligarSanfonas(el);
    el.addEventListener("change", async (e) => {
      const cx = e.target.closest("[data-chave]"); if (!cx) return;
      const chave = cx.dataset.chave, marcado = cx.checked;
      if (marcado) marcados[chave] = true; else delete marcados[chave];
      desenharSub();
      try {
        const { error } = await db.from("marcados").upsert({ chave: chave, marcado: marcado, atualizado_em: new Date().toISOString() });
        if (error) throw error;
      } catch (erro) { avisar("marcados", erro); toast("Marquei aqui, mas não consegui salvar no banco."); }
    });
  }

  if (subAba === "referencias") {
    const refs = B.REFERENCIAS || [];
    el.innerHTML = '<div class="grade-ref">' + refs.map((r, i) => '<button class="ref" data-ref="' + i + '"><div class="ref-capa cor-' + esc(r.cor || "areia") + '"><span class="est">' + esc(r.estilo) + "</span>" + esc(r.emoji) + '<span class="dur">' + esc(r.duracao) + "</span></div><h3>" + esc(r.titulo) + "</h3><small>" + esc(r.marca) + "</small></button>").join("") + "</div>";
    el.addEventListener("click", (e) => {
      const b = e.target.closest("[data-ref]"); if (!b) return;
      const r = refs[Number(b.dataset.ref)];
      abrirJanela(r.emoji + " " + r.titulo,
        '<div class="ficha"><p>' + esc([r.marca, r.estilo, r.duracao, r.audiencia].filter(Boolean).join(" · ")) + "</p>" +
        '<h3>Gancho</h3><p class="gancho">' + rico(r.gancho) + "</p>" +
        "<h3>Por que funciona</h3><p>" + rico(r.porque) + "</p>" +
        "<h3>Diferencial</h3><p>" + rico(r.diferencial) + "</p>" +
        "<h3>Erro comum</h3><p>" + rico(r.erro) + "</p>" +
        '<h3>Roteiro</h3><ul class="blocos">' + (r.roteiro || []).map((b2) => '<li><span class="tempo">' + esc(b2.t) + "</span><span>" + rico(b2.o) + "</span></li>").join("") + "</ul>" +
        (r.youtube ? '<div class="form-rodape"><span class="espaco"></span><a class="btn btn-principal" href="' + esc(r.youtube) + '" target="_blank" rel="noopener">' + ICONES.play + "Assistir</a></div>" : "") + "</div>", true);
    });
  }

  if (subAba === "roteiros") {
    el.innerHTML = (B.TIPOS || []).map((t) => sanfonaHTML("tp-" + t.id,
      "<span>" + esc(t.emoji) + '</span><span><span class="titulo">' + esc(t.nome) + '</span><span class="resumo">' + esc(t.duracao) + "</span></span>",
      '<div class="porque"><b>Quando usar:</b> ' + rico(t.porque) + "</div>" +
      '<ul class="blocos">' + (t.beats || []).map((b2) => '<li><span class="tempo">' + esc(b2.t) + "</span><span>" + rico(b2.o) + "</span></li>").join("") + "</ul>" +
      ((t.erros || []).length ? '<h3 style="font-size:13px;font-weight:600;margin:12px 0 4px">Erros comuns</h3><ul style="margin:0;padding-left:18px;font-size:13px;color:var(--tinta-suave)">' + t.erros.map((x) => "<li>" + rico(x) + "</li>").join("") + "</ul>" : ""))).join("");
    ligarSanfonas(el);
  }

  if (subAba === "ideias") {
    el.innerHTML = (B.NICHOS || []).map((n) => sanfonaHTML("ni-" + n.id,
      "<span>" + esc(n.emoji) + '</span><span class="titulo">' + esc(n.nome) + "</span>",
      '<ul class="ideias">' + (n.ideias || []).map((i2) => "<li><b>" + rico(i2.t) + "</b><span>Gancho: " + rico(i2.gancho) + "</span></li>").join("") + "</ul>",
      plural((n.ideias || []).length, "ideia", "ideias"))).join("");
    ligarSanfonas(el);
  }

  if (subAba === "revisar") {
    let texto = "";
    try { texto = localStorage.getItem("roteiroEmRevisao") || ""; } catch (erro) {}
    const blocos = B.REVISAO || [];
    const total = blocos.reduce((s, b2) => s + (b2.itens || []).length, 0);
    el.innerHTML = '<textarea class="roteiro" id="txtRoteiro" placeholder="Cole aqui o seu roteiro para revisar">' + esc(texto) + "</textarea>" +
      '<div class="progresso-geral"><b style="font-weight:500">' + revisaoMarcada.size + " de " + total + ' conferidos</b><span class="progresso"><i style="width:' + (total ? Math.round((revisaoMarcada.size / total) * 100) : 0) + '%"></i></span><button class="btn" id="btnLimparRev">Começar de novo</button></div>' +
      blocos.map((b2, bi) => '<div class="cartao"><h2>' + esc(b2.emoji) + " " + esc(b2.bloco) + "</h2>" +
        (b2.itens || []).map((it, i) => { const k = bi + ":" + i, m = revisaoMarcada.has(k);
          return '<label class="item-check' + (m ? " marcado" : "") + '"><input type="checkbox" data-rev="' + k + '"' + (m ? " checked" : "") + '><span><span class="t">' + rico(it.t) + '</span><span class="d">' + rico(it.d) + "</span></span></label>"; }).join("") + "</div>").join("");
    $("#txtRoteiro").addEventListener("input", (e) => { try { localStorage.setItem("roteiroEmRevisao", e.target.value); } catch (erro) {} });
    $("#btnLimparRev").addEventListener("click", () => { revisaoMarcada.clear(); try { localStorage.removeItem("roteiroEmRevisao"); } catch (erro) {} desenharSub(); });
    el.addEventListener("change", (e) => { const cx = e.target.closest("[data-rev]"); if (!cx) return; if (cx.checked) revisaoMarcada.add(cx.dataset.rev); else revisaoMarcada.delete(cx.dataset.rev); desenharSub(); });
  }
}

/* =====================================================================
   6. TRANSCRIÇÕES (vídeos de referência com roteiro e observações)
   ===================================================================== */
let transcricoes = [];
let transcAtual = null; /* id da transcrição aberta, ou "nova" */
let buscaTransc = "";

function redeDoLink(link) {
  const l = String(link || "");
  if (/tiktok/i.test(l)) return "TikTok";
  if (/instagram/i.test(l)) return "Instagram";
  if (/youtu/i.test(l)) return "YouTube";
  return l ? "Outro" : "";
}
/* transforma o link no player oficial da rede, para assistir dentro do painel */
function playerDoLink(link) {
  const l = String(link || "");
  const tiktok = l.match(/tiktok\.com\/.*video\/(\d+)/);
  if (tiktok) return "https://www.tiktok.com/embed/v2/" + tiktok[1];
  const insta = l.match(/instagram\.com\/(?:[^/]+\/)?(?:reel|reels|p)\/([^/?#]+)/);
  if (insta) return "https://www.instagram.com/reel/" + insta[1] + "/embed/";
  const yt = l.match(/(?:youtube\.com\/(?:shorts\/|watch\?v=|embed\/)|youtu\.be\/)([\w-]{6,})/);
  if (yt) return "https://www.youtube.com/embed/" + yt[1] + "?rel=0";
  return null;
}

async function renderTranscricoes(el) {
  el.innerHTML = '<p class="vazio">Carregando...</p>';
  const lista = await consulta("transcricoes", (q) => q.select("*").order("atualizado_em", { ascending: false }));
  if (lista === null) {
    el.innerHTML = '<p class="vazio">A tabela de transcrições ainda não existe. Rode o pedacinho de SQL das transcrições no Supabase e recarregue.</p>';
    return;
  }
  transcricoes = lista;
  if (transcAtual !== "nova" && !transcricoes.some((t) => String(t.id) === String(transcAtual))) transcAtual = transcricoes.length ? transcricoes[0].id : "nova";
  el.innerHTML =
    '<div class="transc-grade">' +
      '<aside class="cartao transc-lista">' +
        '<button class="btn btn-principal" id="btnNovaTransc" style="width:100%;justify-content:center">' + ICONES.mais + "Nova transcrição</button>" +
        '<input class="campo-busca" id="buscaTransc" type="search" placeholder="Buscar no título ou no roteiro" value="' + esc(buscaTransc) + '" style="width:100%;min-width:0;margin:10px 0">' +
        '<ul id="listaTransc"></ul>' +
      "</aside>" +
      '<section class="cartao transc-editor" id="editorTransc"></section>' +
    "</div>";
  const desenharLista = () => {
    const t = buscaTransc.toLowerCase();
    const itens = transcricoes.filter((x) => !t || [x.titulo, x.roteiro, x.obs].some((c) => String(c || "").toLowerCase().includes(t)));
    $("#listaTransc").innerHTML = itens.length === 0
      ? '<li class="vazio">' + (transcricoes.length ? "Nada encontrado." : "Nenhuma transcrição salva ainda.") + "</li>"
      : itens.map((x) => '<li><button type="button" data-transc="' + x.id + '" class="' + (String(x.id) === String(transcAtual) ? "ativo" : "") + '">' +
          '<b>' + esc(x.titulo || "Sem título") + "</b><small>" + esc([x.plataforma, dataCurta(String(x.criado_em || "").slice(0, 10))].filter(Boolean).join(" · ")) + "</small></button></li>").join("");
  };
  desenharLista();
  $("#buscaTransc").addEventListener("input", (e) => { buscaTransc = e.target.value; desenharLista(); });
  $("#listaTransc").addEventListener("click", (e) => { const b = e.target.closest("[data-transc]"); if (!b) return; transcAtual = b.dataset.transc; desenharLista(); desenharEditor(); });
  $("#btnNovaTransc").addEventListener("click", () => { transcAtual = "nova"; desenharLista(); desenharEditor(); });
  desenharEditor();
}

function desenharEditor() {
  const caixa = $("#editorTransc"); if (!caixa) return;
  const novo = caixa.cloneNode(false); caixa.replaceWith(novo); /* limpa os eventos antigos */
  const el = $("#editorTransc");
  const t = transcAtual === "nova" ? {} : (transcricoes.find((x) => String(x.id) === String(transcAtual)) || {});
  el.innerHTML =
    "<h2>" + (t.id ? "Editar transcrição" : "Nova transcrição") + "</h2>" +
    '<div class="form-grade">' +
      '<div class="inteiro"><label for="tLink">Link do vídeo (YouTube, Instagram ou TikTok)</label>' +
        '<div style="display:flex;gap:8px;flex-wrap:wrap"><input id="tLink" type="url" value="' + esc(t.link) + '" placeholder="Cole o link aqui" style="flex:1;min-width:200px">' +
        '<button type="button" class="btn" id="btnCarregar">' + ICONES.play + "Carregar</button>" +
        '<button type="button" class="btn" id="btnTokscript">Transcrever no TokScript</button></div></div>' +
      '<div class="inteiro transc-player" id="playerTransc"></div>' +
      '<div class="inteiro"><label for="tTitulo">Título</label><input id="tTitulo" value="' + esc(t.titulo) + '" placeholder="Ex: gancho de pergunta, skincare"></div>' +
      '<div class="inteiro"><label for="tRoteiro">Roteiro (transcrição)</label><textarea id="tRoteiro" class="transc-roteiro" placeholder="Cole aqui o texto do vídeo">' + esc(t.roteiro) + "</textarea></div>" +
      '<div class="inteiro"><label for="tObs">Observações</label><textarea id="tObs" placeholder="O que você gostou, o gancho, como usar no seu conteúdo">' + esc(t.obs) + "</textarea></div>" +
    "</div>" +
    '<div class="form-rodape">' + (t.id ? '<button type="button" class="btn btn-perigo" id="btnApagarTransc">' + ICONES.apagar + "Apagar</button>" : "") +
      '<span class="espaco"></span><button type="button" class="btn btn-principal" id="btnSalvarTransc">Salvar</button></div>';

  const mostrarPlayer = () => {
    const link = $("#tLink").value.trim();
    const url = playerDoLink(link);
    $("#playerTransc").innerHTML = !link ? '<p class="vazio">Cole o link e clique em "Carregar" para assistir aqui.</p>'
      : url ? '<iframe src="' + esc(url) + '" title="Vídeo de referência" allow="encrypted-media; picture-in-picture; fullscreen" allowfullscreen loading="lazy"></iframe><a href="' + esc(link) + '" target="_blank" rel="noopener" class="abrir-fora-adm">não carregou? abrir no ' + esc(redeDoLink(link)) + "</a>"
      : '<p class="vazio">Não reconheci esse link. Ele precisa ser do YouTube, Instagram ou TikTok. <a href="' + esc(link) + '" target="_blank" rel="noopener">Abrir o link</a></p>';
  };
  mostrarPlayer();
  $("#btnCarregar").addEventListener("click", mostrarPlayer);
  $("#tLink").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); mostrarPlayer(); } });
  $("#btnTokscript").addEventListener("click", async () => {
    const link = $("#tLink").value.trim();
    if (link) { try { await navigator.clipboard.writeText(link); toast("Link copiado. Cole no TokScript e traga o texto de volta."); } catch (erro) { toast("Copie o link do campo e cole no TokScript."); } }
    window.open(/instagram/i.test(link) ? "https://tokscript.com/instagram-transcript-generator" : "https://tokscript.com", "_blank", "noopener");
  });
  $("#btnSalvarTransc").addEventListener("click", async () => {
    const link = $("#tLink").value.trim();
    const dados = { link: link || null, plataforma: redeDoLink(link) || null, titulo: $("#tTitulo").value.trim() || null, roteiro: $("#tRoteiro").value || null, obs: $("#tObs").value || null, atualizado_em: new Date().toISOString() };
    if (!dados.link && !dados.titulo && !dados.roteiro) { toast("Coloque pelo menos o link, o título ou o roteiro."); return; }
    try {
      if (t.id) {
        const { error } = await db.from("transcricoes").update(dados).eq("id", t.id);
        if (error) throw error;
      } else {
        const { data, error } = await db.from("transcricoes").insert(dados).select("id").single();
        if (error) throw error;
        transcAtual = data.id;
      }
      toast("Transcrição salva");
      recarregar();
    } catch (erro) { avisar("transcricoes", erro); toast("Não consegui salvar. Veja o aviso no topo."); }
  });
  if (t.id) $("#btnApagarTransc").addEventListener("click", async () => {
    if (!confirm("Apagar esta transcrição? Isso não tem volta.")) return;
    if (await apagar("transcricoes", t.id)) { transcAtual = null; toast("Transcrição apagada"); recarregar(); }
  });
}

/* =====================================================================
   7. UGC CANVAS (marcas e aplicativos em que a Su se inscreveu)
   ===================================================================== */
let inscricoes = [];
const estadoCanvas = { busca: "", filtro: "todas" };
/* a ordem daqui é a ordem da lista: o que falta gravar fica no topo */
const VIDEO_CANVAS = [["precisa", "Precisa gravar", "p-aprovado"], ["gravado", "Já gravei", "p-pago"], ["nao", "Não precisa", "p-status"]];
/* resposta da marca: cada situação é também uma aba no topo; sem resposta marcada conta como aguardando */
const RESPOSTA_CANVAS = [["aguardando", "Aguardando resposta", "p-aprovado"], ["aceita", "Fui aceita", "p-pago"], ["recusada", "Não fui aceita", "p-recusada"]];
const respostaCanvas = (i) => RESPOSTA_CANVAS.find((x) => x[0] === i.resposta) || RESPOSTA_CANVAS[0];
/* o campo só existe depois de rodar o pedacinho de SQL da resposta */
const temResposta = () => !inscricoes.length || inscricoes.some((i) => Object.prototype.hasOwnProperty.call(i, "resposta"));
const ondeCanvas = (o) => {
  const s = String(o || "").trim();
  if (!/^https?:\/\//i.test(s)) return esc(s);
  return '<a href="' + esc(s) + '" target="_blank" rel="noopener" data-fora title="' + esc(s) + '">' + esc(s.replace(/^https?:\/\/(www\.)?/i, "").split(/[/?#]/)[0]) + "</a>";
};
async function renderCanvas(el) {
  el.innerHTML = '<p class="vazio">Carregando...</p>';
  const lidas = await consulta("ugc_canvas", (q) => q.select("*").order("criado_em", { ascending: false }));
  if (lidas === null) { el.innerHTML = '<p class="vazio">Não consegui abrir esta lista. Veja o aviso no topo.</p>'; return; }
  inscricoes = lidas;
  el.innerHTML =
    '<div class="barra-acoes">' +
      '<div class="segmentos" id="canvasFiltro">' + [["todas", "Todas"], ...RESPOSTA_CANVAS].map((f) => '<button data-f="' + f[0] + '" class="' + (estadoCanvas.filtro === f[0] ? "ativo" : "") + '">' + f[1] + " (" + inscricoes.filter((i) => f[0] === "todas" || respostaCanvas(i)[0] === f[0]).length + ")</button>").join("") + "</div>" +
      '<input class="campo-busca" id="buscaCanvas" type="search" placeholder="Buscar por marca ou lugar" value="' + esc(estadoCanvas.busca) + '">' +
      '<span class="espaco"></span>' +
      '<button class="btn btn-principal" id="btnNovaCanvas">' + ICONES.mais + "Adicionar marca</button>" +
    "</div>" +
    '<div class="tabela-caixa"><table><thead><tr><th>Marca</th><th>Por onde me inscrevi</th><th>Resposta</th><th>Vídeo</th></tr></thead><tbody id="tbCanvas"></tbody></table></div>';
  const posicao = (i) => { const p = VIDEO_CANVAS.findIndex((v) => v[0] === i.video); return p < 0 ? VIDEO_CANVAS.length : p; };
  const desenhar = () => {
    const t = semAcento(estadoCanvas.busca);
    const lista = inscricoes.filter((i) => (estadoCanvas.filtro === "todas" || respostaCanvas(i)[0] === estadoCanvas.filtro) && (!t || [i.marca, i.onde].some((x) => semAcento(x).includes(t)))).sort((a, b) => posicao(a) - posicao(b));
    $("#tituloAba").textContent = TITULOS.canvas + " · " + lista.length;
    $("#tbCanvas").innerHTML = lista.length === 0
      ? '<tr><td colspan="4" class="vazio">' + (inscricoes.length ? (t ? "Nenhuma marca com essa busca." : "Nenhuma marca nesta aba.") : 'Nenhuma inscrição ainda. Clique em "Adicionar marca".') + "</td></tr>"
      : lista.map((i) => {
          const v = VIDEO_CANVAS.find((x) => x[0] === i.video), resp = respostaCanvas(i);
          return '<tr class="clicavel" data-id="' + i.id + '"><td><b style="font-weight:500">' + esc(i.marca) + "</b></td><td>" + ondeCanvas(i.onde) + '</td><td><span class="pilula ' + resp[2] + '">' + resp[1] + "</span></td><td>" + (v ? '<span class="pilula ' + v[2] + '">' + v[1] + "</span>" : "") + "</td></tr>";
        }).join("");
  };
  desenhar();
  $("#canvasFiltro").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    estadoCanvas.filtro = b.dataset.f;
    document.querySelectorAll("#canvasFiltro button").forEach((x) => x.classList.toggle("ativo", x === b));
    desenhar();
  });
  $("#buscaCanvas").addEventListener("input", (e) => { estadoCanvas.busca = e.target.value; desenhar(); });
  $("#btnNovaCanvas").addEventListener("click", () => formCanvas(null));
  $("#tbCanvas").addEventListener("click", (e) => {
    if (e.target.closest("[data-fora]")) return;
    const tr = e.target.closest("tr[data-id]"); if (!tr) return;
    formCanvas(inscricoes.find((i) => String(i.id) === tr.dataset.id));
  });
}
function formCanvas(i) {
  formulario({
    titulo: i ? "Editar inscrição" : "Nova inscrição",
    valores: i ? { ...i, resposta: respostaCanvas(i)[0] } : { video: "precisa", resposta: estadoCanvas.filtro === "todas" ? "aguardando" : estadoCanvas.filtro },
    campos: [
      { n: "marca", r: "Marca ou aplicativo", req: true, inteiro: true },
      { n: "onde", r: "Por onde me inscrevi", inteiro: true, dica: "site da marca, Instagram, e-mail ou cole o link" },
      ...(temResposta() ? [{ n: "resposta", r: "Resposta", t: "select", inteiro: true, op: RESPOSTA_CANVAS }] : []),
      { n: "video", r: "Precisa gravar vídeo?", t: "select", inteiro: true, op: VIDEO_CANVAS }
    ],
    aoSalvar: async (d) => { const ok = await gravar("ugc_canvas", d, i && i.id); if (ok) { toast(i ? "Inscrição atualizada" : "Inscrição adicionada"); recarregar(); } return ok; },
    aoApagar: i ? async () => { const ok = await apagar("ugc_canvas", i.id); if (ok) { toast("Inscrição apagada"); recarregar(); } return ok; } : null
  });
}

/* =====================================================================
   INÍCIO: confere a sessão ANTES de mostrar qualquer coisa
   ===================================================================== */
(async function iniciar() {
  if (!db) {
    document.documentElement.classList.remove("trancado");
    $("#avisos").innerHTML = '<div class="aviso">Não consegui carregar o Supabase. Confira a internet e recarregue a página.</div>';
    return;
  }
  let sessao = null;
  try { const { data } = await db.auth.getSession(); sessao = data && data.session; } catch (erro) { sessao = null; }
  if (!sessao) { location.replace("../login/"); return; }
  db.auth.onAuthStateChange((evento) => { if (evento === "SIGNED_OUT") location.replace("../login/"); });
  $("#menuEmail").textContent = sessao.user.email || "";
  document.documentElement.classList.remove("trancado");
  if (String(sessao.user.email || "").toLowerCase() !== DONA) {
    $("#avisos").innerHTML = '<div class="aviso">Você entrou com <b>' + esc(sessao.user.email) + "</b>. O banco só libera os dados para " + esc(DONA) + ".</div>";
  }
  abrirAba((location.hash || "").replace("#", "") || "portfolio");
  buscarLeads().then(ligarLeadsAoVivo);
})();
