/* =====================================================================
   PROSPECÇÃO: o e-mail de apresentação para as marcas da sua base
   Este arquivo carrega antes do admin.js e usa as ferramentas dele
   ($, esc, toast, abrirJanela...) só quando a aba abre.
   Os e-mails SEMPRE vêm da tabela marcas (abas Marcas do painel).
   Nenhuma chave secreta aqui: quem fala com o Resend é a função
   enviar-emails, lá no Supabase.
   ===================================================================== */
const PROSP_GUARDA = "painel-su-prospeccao";
const PROSP_TESTADO = "painel-su-prospeccao-testado";
const PROSP_LOTE = 100;
const PORTFOLIO_URL = "https://suscheidegger.github.io/ugc.suscheidegger/";
const RODAPE_SAIR = "Não quer mais receber meus e-mails? É só responder com SAIR.";
const MODELO_INICIAL = {
  modo: "texto",
  assunto: "Conteúdo UGC para a {{marca}}",
  texto: "Oi, {{nome}}! Tudo bem?\n\nSou a Sumani, criadora de conteúdo UGC nos nichos de tech, beleza e lifestyle. Adoraria criar vídeos para a {{marca}}, pensados para anúncio e para as redes.\n\nMeu portfólio, com vídeos que já fiz para outras marcas, está logo aqui embaixo.\n\nSe fizer sentido, te mando uma proposta com ideias de roteiro para a {{marca}}.\n\nUm abraço,\nSumani Scheidegger",
  botaoTexto: "Ver meu portfólio",
  botaoLink: PORTFOLIO_URL,
  html: "",
  opcao: "selecionadas",
  jeito: "rascunho",
  pularJa: true
};
const ICONES_PROSP = {
  envelope: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3.5 7l8.5 6 8.5-6"/></svg>',
  enviar: '<svg viewBox="0 0 24 24"><path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/></svg>',
  copiar: '<svg viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
  certo: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  tela: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  base: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="6" rx="7.5" ry="3"/><path d="M4.5 6v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3V6M4.5 12v6c0 1.7 3.4 3 7.5 3s7.5-1.3 7.5-3v-6"/></svg>',
  fechar: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>'
};

function lerModeloProsp() {
  try { return Object.assign({}, MODELO_INICIAL, JSON.parse(localStorage.getItem(PROSP_GUARDA) || "{}")); }
  catch (e) { return Object.assign({}, MODELO_INICIAL); }
}
const prosp = {
  marcas: [], envios: null, optout: null, temSel: true, temLista: true, temEnviadoEm: true,
  m: lerModeloProsp(),
  fila: null, filaTotal: 0,
  buscaHist: "", soErros: false,
  ocupado: false, resumo: ""
};
let guardaTimer;
function guardarModeloProsp() {
  clearTimeout(guardaTimer);
  guardaTimer = setTimeout(() => { try { localStorage.setItem(PROSP_GUARDA, JSON.stringify(prosp.m)); } catch (e) {} }, 300);
}

/* ---------- montar o e-mail ---------- */
const primeiroNomeMarca = (marca) => String(marca || "").trim().split(/\s+/)[0] || "";
function linkificar(textoSeguro) {
  return textoSeguro.replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g, (u) => '<a href="' + u + '" style="color:#b5563a;text-decoration:underline;" target="_blank">' + u + "</a>");
}
function htmlDoTexto(m) {
  const paragrafos = String(m.texto || "").replace(/\r/g, "").split(/\n{2,}/).map((p) => p.trim()).filter(Boolean)
    .map((p) => '<p style="margin:0 0 16px;">' + linkificar(esc(p)).replace(/\n/g, "<br>") + "</p>").join("\n");
  const link = String(m.botaoLink || "").trim();
  const botao = String(m.botaoTexto || "").trim() && /^https?:\/\//i.test(link)
    ? '<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:6px 0 18px;"><tr><td style="border-radius:999px;background:#b5563a;">' +
      '<a href="' + esc(link) + '" target="_blank" style="display:inline-block;padding:12px 26px;font-family:Arial,Helvetica,sans-serif;font-size:15px;font-weight:bold;color:#ffffff;text-decoration:none;border-radius:999px;">' + esc(m.botaoTexto.trim()) + "</a></td></tr></table>"
    : "";
  return '<!DOCTYPE html>\n<html lang="pt-BR">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title></title>\n</head>\n' +
    '<body style="margin:0;padding:0;background:#ffffff;">\n' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff;"><tr><td align="center" style="padding:28px 16px;">\n' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;">\n' +
    '<tr><td style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#2b2622;text-align:left;">\n' +
    paragrafos + "\n" + botao + "\n</td></tr>\n" +
    '<tr><td style="padding-top:22px;border-top:1px solid #eeeeee;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:1.5;color:#9a948e;">' + esc(RODAPE_SAIR) + "</td></tr>\n" +
    "</table>\n</td></tr></table>\n</body>\n</html>";
}
const htmlAtualProsp = () => prosp.m.modo === "html" ? String(prosp.m.html || "") : htmlDoTexto(prosp.m);
function personalizarHtml(html, marca) {
  const nome = primeiroNomeMarca(marca);
  return String(html).replace(/\{\{\s*nome\s*\}\}/gi, esc(nome)).replace(/\{\{\s*marca\s*\}\}/gi, esc(marca));
}
function personalizarTexto(texto, marca) {
  return String(texto).replace(/\{\{\s*nome\s*\}\}/gi, primeiroNomeMarca(marca)).replace(/\{\{\s*marca\s*\}\}/gi, marca);
}
/* versão em texto puro, para o Gmail */
function textoSimplesProsp(marca) {
  const m = prosp.m;
  if (m.modo === "html") {
    const doc = new DOMParser().parseFromString(personalizarHtml(m.html || "", marca)
      .replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|div|tr|h\d|li|table)>/gi, "\n\n"), "text/html");
    return (doc.body ? doc.body.textContent : "").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  }
  let t = personalizarTexto(String(m.texto || "").trim(), marca);
  if (String(m.botaoTexto || "").trim() && /^https?:\/\//i.test(String(m.botaoLink || "").trim())) t += "\n\n" + m.botaoTexto.trim() + ": " + m.botaoLink.trim();
  return t + "\n\n" + RODAPE_SAIR;
}
const assinaturaProsp = () => prosp.m.assunto + "\n" + htmlAtualProsp();

/* ---------- ler o banco ---------- */
function avisoProsp(tabela, erro) {
  const c = erro && erro.code, msg = String((erro && erro.message) || "");
  let texto;
  if (c === "42P01" || c === "PGRST205" || /does not exist|could not find the table/i.test(msg)) {
    texto = "A tabela <b>" + esc(tabela) + "</b> ainda não existe. Rode o arquivo <b>disparo.sql</b> no Supabase (SQL Editor). O resto da aba continua funcionando.";
  } else texto = explicarErro(tabela, erro);
  if (avisosMostrados.has(texto)) return;
  avisosMostrados.add(texto);
  const div = document.createElement("div");
  div.className = "aviso"; div.innerHTML = texto;
  $("#avisos").appendChild(div);
}
async function todasAsLinhasProsp(tabela, campos) {
  const tudo = [];
  try {
    for (let de = 0; de < 50000; de += 1000) {
      const { data, error } = await db.from(tabela).select(campos).order("id", { ascending: false }).range(de, de + 999);
      if (error) throw error;
      tudo.push(...(data || []));
      if (!data || data.length < 1000) break;
    }
    return tudo;
  } catch (erro) { avisoProsp(tabela, erro); return null; }
}
async function carregarProsp() {
  const [ms, envs, opt] = await Promise.all([
    todasAsLinhasProsp("marcas", "*"),
    todasAsLinhasProsp("email_envios", "id,email,assunto,status,erro,via,marca_id,criado_em"),
    todasAsLinhasProsp("email_optout", "id,email,criado_em")
  ]);
  prosp.marcas = (ms || []).filter((m) => !m.exemplo);
  const tem = (campo) => !prosp.marcas.length || prosp.marcas.some((m) => Object.prototype.hasOwnProperty.call(m, campo));
  prosp.temSel = tem("selecionada");
  prosp.temFav = tem("favorita");
  prosp.temLista = tem("lista");
  prosp.temEnviadoEm = tem("email_enviado_em");
  prosp.envios = envs;
  prosp.optout = opt;
  if (!prosp.temSel) avisoProsp("marcas", { code: "PGRST204", message: "column selecionada" });
}

/* ---------- números ---------- */
const emailNorm = (e) => String(e || "").trim().toLowerCase();
function setOptout() { return new Set((prosp.optout || []).map((o) => emailNorm(o.email))); }
function setRecebidos(assunto) {
  return new Set((prosp.envios || []).filter((e) => e.status === "ok" && e.via !== "teste" && (assunto == null || e.assunto === assunto)).map((e) => emailNorm(e.email)));
}
function numerosProsp() {
  const comEmail = prosp.marcas.filter((m) => emailValido(m.email));
  const fora = setOptout(), ok = setRecebidos();
  const envReais = (prosp.envios || []).filter((e) => e.via !== "teste");
  const unicos = new Set(comEmail.map((m) => emailNorm(m.email)));
  return {
    base: prosp.marcas.length,
    comEmail: comEmail.length,
    aEnviar: [...unicos].filter((e) => !ok.has(e) && !fora.has(e)).length,
    receberam: prosp.envios ? ok.size : null,
    falhas: prosp.envios ? new Set(envReais.filter((e) => e.status === "erro").map((e) => emailNorm(e.email))).size : null,
    descadastrados: prosp.optout ? prosp.optout.length : null,
    enviadosTotal: prosp.envios ? envReais.filter((e) => e.status === "ok").length : null
  };
}

/* ---------- pra quem vai ---------- */
const ROTULOS_SITUACAO = { lead: "Só os leads", conversando: "Só quem está conversando", cliente: "Só quem já é cliente", parada: "Só as paradas" };
const listaDaProsp = (m) => m.lista || "abordagem";
function marcasDaOpcao(v) {
  if (v === "selecionadas") return prosp.marcas.filter((m) => m.selecionada);
  if (v === "favoritas") return prosp.marcas.filter((m) => m.favorita);
  if (v === "todas") return prosp.marcas.slice();
  if (v.startsWith("lista:")) return prosp.marcas.filter((m) => listaDaProsp(m) === v.slice(6));
  if (v.startsWith("sit:")) return prosp.marcas.filter((m) => (m.situacao || "") === v.slice(4));
  return [];
}
function opcoesProsp() {
  const contaEmail = (v) => marcasDaOpcao(v).filter((m) => emailValido(m.email)).length;
  const op = [];
  if (prosp.temSel) op.push(["selecionadas", "Só as marcas que eu selecionei (" + prosp.marcas.filter((m) => m.selecionada).length + ")"]);
  if (prosp.temFav) op.push(["favoritas", "Só as favoritas (" + contaEmail("favoritas") + ")"]);
  op.push(["teste", "Só pra mim (teste)"]);
  op.push(["todas", "Todas as marcas que têm e-mail (" + contaEmail("todas") + ")"]);
  if (prosp.temLista) {
    op.push(["lista:abordagem", "Só as Marcas para abordagem (" + contaEmail("lista:abordagem") + ")"]);
    op.push(["lista:trabalhadas", "Só as Marcas trabalhadas (" + contaEmail("lista:trabalhadas") + ")"]);
  }
  const ordem = SITUACOES.map((s) => s[0]);
  const sits = [...new Set(prosp.marcas.map((m) => m.situacao || ""))].sort((a, b) => (ordem.indexOf(a) + 99 * (ordem.indexOf(a) < 0)) - (ordem.indexOf(b) + 99 * (ordem.indexOf(b) < 0)));
  sits.forEach((s) => op.push(["sit:" + s, (s ? (ROTULOS_SITUACAO[s] || "Só a situação " + s) : "Só as sem situação") + " (" + contaEmail("sit:" + s) + ")"]));
  return op;
}
const rotuloOpcao = (v) => ((opcoesProsp().find((o) => o[0] === v) || ["", v])[1]).replace(/\s*\(\d+\)$/, "");
function destinatariosDa(v) {
  if (v === "teste") { const eu = [{ email: DONA, marca: nomeExemploProsp(), ids: [] }]; return { base: [], semEmail: 0, repetidos: 0, descadastrados: 0, unicos: eu, aEnviar: eu, jaReceberam: 0 }; }
  const base = marcasDaOpcao(v);
  const fora = setOptout();
  const mapa = new Map();
  let semEmail = 0, repetidos = 0, descadastrados = 0;
  base.forEach((m) => {
    if (!emailValido(m.email)) { semEmail++; return; }
    const e = emailNorm(m.email);
    if (mapa.has(e)) { repetidos++; mapa.get(e).ids.push(m.id); return; }
    mapa.set(e, { email: e, marca: String(m.nome || "").trim(), ids: [m.id] });
  });
  const unicos = [];
  mapa.forEach((d) => { if (fora.has(d.email)) descadastrados++; else unicos.push(d); });
  /* quem vai receber de fato: tira quem já recebeu este mesmo assunto, se a caixinha estiver marcada */
  const ja = prosp.m.pularJa && prosp.envios ? setRecebidos(prosp.m.assunto) : new Set();
  const aEnviar = unicos.filter((u) => !ja.has(u.email));
  return { base, semEmail, repetidos, descadastrados, unicos, aEnviar, jaReceberam: unicos.length - aEnviar.length };
}
function nomeExemploProsp() {
  const v = prosp.m.opcao === "teste" ? "todas" : prosp.m.opcao;
  const m = marcasDaOpcao(v).find((x) => emailValido(x.email) && x.nome) || prosp.marcas.find((x) => emailValido(x.email) && x.nome);
  return m ? String(m.nome).trim() : "Marca Exemplo";
}

/* =====================================================================
   DESENHO DA ABA
   ===================================================================== */
const traco = (n) => n == null ? "-" : n.toLocaleString("pt-BR");
async function renderProspeccao(el) {
  el.innerHTML = '<p class="vazio">Carregando...</p>';
  await carregarProsp();
  desenharProsp(el);
}
function capaProsp(n) {
  return '<section class="prosp-capa">' +
    '<div class="prosp-capa-texto">' +
      '<div class="prosp-capa-linha"><span class="prosp-capa-icone">' + ICONES_PROSP.envelope + "</span>" +
        "<div><h2>Prospecção</h2><p>Seu e-mail de apresentação para várias marcas da sua base de uma vez, cada uma chamada pelo nome.</p></div></div>" +
      '<div class="prosp-capa-etiquetas"><span>teste antes, sempre</span><span>a chave vive no Supabase</span><span>quem responde SAIR sai da lista</span></div>' +
    "</div>" +
    '<div class="prosp-capa-numero"><strong>' + traco(n.enviadosTotal) + "</strong><small>enviados até agora</small></div>" +
  "</section>";
}
function cartoesProsp(n) {
  const c = (cor, valor, nome, contexto) => '<div class="prosp-num" style="--cor:' + cor + '"><strong>' + traco(valor) + "</strong><span>" + nome + "</span>" + (contexto ? "<small>" + contexto + "</small>" : "") + "</div>";
  return '<section class="prosp-numeros">' +
    c("var(--terra)", n.comEmail, "marcas com e-mail", "de " + plural(n.base, "marca", "marcas") + " na base") +
    c("#c28a1e", n.aEnviar, "a enviar", "ainda não receberam nada") +
    c("var(--oliva)", n.receberam, "já receberam", n.receberam == null ? "falta a tabela de registro" : "e-mails diferentes") +
    c("#4f7392", n.falhas, "falhas", n.falhas == null ? "" : n.falhas ? "pra limpar da base" : "nenhuma até agora") +
    c("#c25b4e", n.descadastrados, "descadastrados", n.descadastrados == null ? "falta a tabela de descadastro" : "responderam SAIR") +
  "</section>";
}
function desenharProsp(el) {
  el = el || $("#aba-prospeccao");
  const n = numerosProsp();
  const m = prosp.m;
  if (!prosp.temSel && m.opcao === "selecionadas") m.opcao = "todas";
  if (!opcoesProsp().some((o) => o[0] === m.opcao)) m.opcao = prosp.temSel ? "selecionadas" : "todas";
  let corpo;
  if (n.comEmail === 0) {
    corpo = '<section class="cartao prosp-vazio">' + ICONES_PROSP.base +
      "<h2>Sua base ainda está sem e-mail</h2>" +
      "<p>Os e-mails da Prospecção vêm da sua aba Marcas. Cadastre o e-mail das marcas ou importe a sua planilha primeiro, e depois volte aqui.</p>" +
      '<button class="btn btn-principal" data-ir="abordagem">Ir para Marcas para abordagem</button></section>';
  } else {
    corpo =
    '<div class="prosp-grade">' +
      '<div class="prosp-form">' +
        '<section class="cartao prosp-bloco">' +
          '<div class="prosp-passo"><span>1</span><h2>Pra quem vai</h2></div>' +
          '<p class="prosp-origem">' + ICONES_PROSP.base + "<span>Os e-mails vêm da sua aba <b>Marcas</b>. Para mudar quem recebe, mexa lá.</span></p>" +
          '<select id="pOpcao" class="prosp-campo">' + opcoesProsp().map((o) => '<option value="' + esc(o[0]) + '"' + (o[0] === m.opcao ? " selected" : "") + ">" + esc(o[1]) + "</option>").join("") + "</select>" +
          '<div id="pConta" class="prosp-conta"></div>' +
          '<label class="prosp-check"><input type="checkbox" id="pPularJa"' + (m.pularJa ? " checked" : "") + "><span>Pular quem já recebeu este mesmo assunto<small>Serve para continuar um disparo que parou no meio sem mandar duas vezes para a mesma pessoa.</small></span></label>" +
        "</section>" +
        '<section class="cartao prosp-bloco">' +
          '<div class="prosp-passo"><span>2</span><h2>Escrever o e-mail</h2></div>' +
          '<div class="segmentos prosp-modo" id="pModo"><button type="button" data-modo="texto">Texto fácil</button><button type="button" data-modo="html">HTML</button></div>' +
          '<label class="prosp-rotulo" for="pAssunto">Assunto</label><input id="pAssunto" class="prosp-campo" value="' + esc(m.assunto) + '">' +
          '<div class="prosp-chaves"><span>Colocar no texto:</span><button type="button" data-chave="{{nome}}">{{nome}}</button><button type="button" data-chave="{{marca}}">{{marca}}</button>' +
            '<button type="button" class="prosp-modelo" id="pModeloPronto">Começar do modelo pronto</button></div>' +
          '<div id="pAreaTexto">' +
            '<textarea id="pTexto" class="prosp-campo prosp-texto" placeholder="Escreva o e-mail normalmente. Use {{nome}} e {{marca}} onde quiser o nome da marca.">' + esc(m.texto) + "</textarea>" +
            '<div class="prosp-dupla"><div><label class="prosp-rotulo" for="pBotaoTexto">Texto do botão (opcional)</label><input id="pBotaoTexto" class="prosp-campo" value="' + esc(m.botaoTexto) + '" placeholder="Ver meu portfólio"></div>' +
            '<div><label class="prosp-rotulo" for="pBotaoLink">Link do botão</label><input id="pBotaoLink" class="prosp-campo" value="' + esc(m.botaoLink) + '" placeholder="https://..."></div></div>' +
          "</div>" +
          '<div id="pAreaHtml">' +
            '<textarea id="pHtml" class="prosp-campo prosp-html" spellcheck="false" placeholder="Cole aqui o HTML pronto do e-mail.">' + esc(m.html) + "</textarea>" +
            '<p class="prosp-nota">Neste modo sai exatamente o que estiver aqui, sem nada por cima. Deixe o rodapé do SAIR no HTML.</p>' +
          "</div>" +
          '<p class="prosp-nota">{{nome}} vira o primeiro nome da marca e {{marca}} vira o nome completo. O texto fica guardado sozinho neste navegador.</p>' +
        "</section>" +
        '<section class="cartao prosp-bloco">' +
          '<div class="prosp-passo"><span>3</span><h2>Enviar</h2></div>' +
          '<div class="segmentos prosp-modo" id="pJeito"><button type="button" data-jeito="resend">Pelo Resend (automático)</button><button type="button" data-jeito="rascunho">Modo rascunho (Gmail)</button></div>' +
          '<div id="pEnviar"></div>' +
        "</section>" +
      "</div>" +
      '<aside class="prosp-previa-col">' +
        '<div class="prosp-previa-topo"><div><b>Prévia</b><small id="pExemplo"></small></div><button type="button" class="btn btn-mini" id="pTelaCheia">' + ICONES_PROSP.tela + "Ver em tela cheia</button></div>" +
        '<div class="prosp-palco">' + janelaMailHTML("pMail") + "</div>" +
        '<p class="prosp-lembrete">Antes de disparar, mande o teste para você mesma e abra no celular.</p>' +
      "</aside>" +
    "</div>";
  }
  el.innerHTML = capaProsp(n) + cartoesProsp(n) + corpo +
    '<section class="cartao" id="pHistorico"></section>' +
    '<section class="cartao" id="pDescadastro"></section>';
  ligarProsp(el);
}
function janelaMailHTML(id) {
  return '<div class="prosp-mail" id="' + id + '">' +
    '<div class="prosp-mail-cabeca"><span class="prosp-avatar">S</span><div class="prosp-mail-quem">' +
      '<b class="prosp-mail-assunto"></b><small>Sumani Scheidegger &lt;' + esc(DONA) + "&gt; <span>para você</span></small></div></div>" +
    '<iframe class="prosp-mail-corpo" title="Prévia do e-mail" sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"></iframe>' +
  "</div>";
}
function encherJanelaMail(caixa) {
  if (!caixa) return;
  const marca = nomeExemploProsp();
  $(".prosp-mail-assunto", caixa).textContent = personalizarTexto(prosp.m.assunto || "(sem assunto)", marca);
  const quadro = $("iframe", caixa);
  let html = personalizarHtml(htmlAtualProsp(), marca);
  if (!html.trim()) html = '<p style="font-family:Arial;color:#9a948e;padding:20px">O e-mail aparece aqui quando você escrever.</p>';
  html = /<head[^>]*>/i.test(html) ? html.replace(/<head([^>]*)>/i, '<head$1><base target="_blank">') : '<base target="_blank">' + html;
  quadro.onload = () => { try { quadro.style.height = Math.max(260, quadro.contentDocument.documentElement.scrollHeight) + "px"; } catch (e) {} };
  quadro.srcdoc = html;
}
function atualizarPrevia() {
  encherJanelaMail($("#pMail"));
  const ex = $("#pExemplo"); if (ex) ex.textContent = "exemplo com: " + nomeExemploProsp();
  const cheia = $("#pMailCheio"); if (cheia) encherJanelaMail(cheia);
}

function contaProsp() {
  const caixa = $("#pConta"); if (!caixa) return;
  const v = prosp.m.opcao;
  if (v === "teste") { caixa.innerHTML = '<div class="prosp-conta-num"><strong>1</strong><span>só você, em ' + esc(DONA) + "</span></div>"; return; }
  const d = destinatariosDa(v);
  if (v === "favoritas" && !d.base.length) {
    caixa.innerHTML = '<div class="prosp-alerta">Você ainda não favoritou nenhuma marca. Clique na estrelinha das marcas em Marcas para abordagem e volte aqui.' +
      '<div class="prosp-alerta-botoes"><button type="button" class="btn btn-mini" data-ir="abordagem">Ir para Marcas para abordagem</button></div></div>';
    return;
  }
  if (v === "selecionadas" && !d.base.length) {
    caixa.innerHTML = '<div class="prosp-alerta">Você ainda não selecionou nenhuma marca. Marque as caixinhas na aba Marcas e volte aqui.' +
      '<div class="prosp-alerta-botoes"><button type="button" class="btn btn-mini" data-ir="abordagem">Ir para Marcas para abordagem</button><button type="button" class="btn btn-mini" data-ir="marcas">Marcas trabalhadas</button></div></div>';
    return;
  }
  const extras = [];
  if (d.semEmail) extras.push(plural(d.semEmail, "ficou de fora por não ter e-mail", "ficaram de fora por não ter e-mail"));
  if (d.repetidos) extras.push(plural(d.repetidos, "e-mail repetido vai uma vez só", "e-mails repetidos vão uma vez só"));
  if (d.descadastrados) extras.push(plural(d.descadastrados, "descadastrado será pulado", "descadastrados serão pulados"));
  if (d.jaReceberam) extras.push(plural(d.jaReceberam, "já recebeu este assunto e será pulado", "já receberam este assunto e serão pulados"));
  caixa.innerHTML = '<div class="prosp-conta-num"><strong>' + d.aEnviar.length + "</strong><span>" + (d.aEnviar.length === 1 ? "marca vai receber" : "marcas vão receber") + "</span></div>" +
    (extras.length ? '<p class="prosp-conta-extra">' + extras.map(esc).join(" · ") + "</p>" : "");
}

function enviarProsp() {
  const caixa = $("#pEnviar"); if (!caixa) return;
  if (prosp.m.jeito === "resend") {
    caixa.innerHTML =
      '<p class="prosp-nota">O Resend manda sozinho, em lotes de ' + PROSP_LOTE + ". Enquanto você não tiver um domínio seu verificado lá, ele só entrega para você mesma. Para as marcas, use o modo rascunho.</p>" +
      '<div class="prosp-botoes"><button type="button" class="btn" id="pTeste">' + ICONES_PROSP.envelope + "Enviar teste pra mim</button>" +
      '<button type="button" class="btn btn-principal" id="pDisparar">' + ICONES_PROSP.enviar + "Disparar</button></div>" +
      '<div id="pProgresso">' + prosp.resumo + "</div>";
    $("#pTeste").addEventListener("click", enviarTesteResend);
    $("#pDisparar").addEventListener("click", dispararResend);
  } else {
    caixa.innerHTML =
      '<p class="prosp-nota">Funciona sem Resend nenhum. O painel monta o e-mail de cada marca, já com o nome dela, numa fila. Você abre no Gmail e só clica em enviar.</p>' +
      '<div class="prosp-botoes"><button type="button" class="btn" id="pTesteGmail">' + ICONES_PROSP.envelope + "Abrir teste pra mim no Gmail</button>" +
      '<button type="button" class="btn btn-principal" id="pMontarFila">Montar a fila</button></div>' +
      '<div id="pFila"></div>';
    $("#pTesteGmail").addEventListener("click", () => {
      if (!textoOk()) return;
      window.open(linkGmail({ email: DONA, marca: nomeExemploProsp() }), "_blank", "noopener");
    });
    $("#pMontarFila").addEventListener("click", montarFila);
    desenharFila();
  }
}

function ligarProsp(el) {
  const m = prosp.m;
  el.addEventListener("click", (e) => { const b = e.target.closest("[data-ir]"); if (b) abrirAba(b.dataset.ir); });
  desenharHistorico();
  desenharDescadastro();
  if (!$("#pOpcao")) return;

  const modo = () => {
    $$("#pModo button").forEach((b) => b.classList.toggle("ativo", b.dataset.modo === m.modo));
    $("#pAreaTexto").hidden = m.modo !== "texto";
    $("#pAreaHtml").hidden = m.modo !== "html";
    $("#pModeloPronto").hidden = m.modo !== "html";
  };
  const jeito = () => { $$("#pJeito button").forEach((b) => b.classList.toggle("ativo", b.dataset.jeito === m.jeito)); enviarProsp(); };
  modo(); jeito(); contaProsp(); atualizarPrevia();

  $("#pOpcao").addEventListener("change", (e) => { m.opcao = e.target.value; prosp.fila = null; guardarModeloProsp(); contaProsp(); atualizarPrevia(); desenharFila(); });
  $("#pPularJa").addEventListener("change", (e) => { m.pularJa = e.target.checked; guardarModeloProsp(); contaProsp(); });
  $("#pModo").addEventListener("click", (e) => {
    const b = e.target.closest("[data-modo]"); if (!b) return;
    m.modo = b.dataset.modo;
    if (m.modo === "html" && !String(m.html || "").trim()) { m.html = htmlDoTexto(m); $("#pHtml").value = m.html; }
    prosp.fila = null; guardarModeloProsp(); modo(); atualizarPrevia(); desenharFila();
  });
  $("#pJeito").addEventListener("click", (e) => { const b = e.target.closest("[data-jeito]"); if (!b) return; m.jeito = b.dataset.jeito; guardarModeloProsp(); jeito(); });
  let previaTimer;
  const mudou = () => { guardarModeloProsp(); clearTimeout(previaTimer); previaTimer = setTimeout(() => { atualizarPrevia(); contaProsp(); }, 250); };
  [["#pAssunto", "assunto"], ["#pTexto", "texto"], ["#pBotaoTexto", "botaoTexto"], ["#pBotaoLink", "botaoLink"], ["#pHtml", "html"]].forEach(([sel, campo]) => {
    $(sel).addEventListener("input", (e) => { m[campo] = e.target.value; if (prosp.fila) { prosp.fila = null; desenharFila(); } mudou(); });
  });
  /* botões {{nome}} e {{marca}}: entram onde o cursor estiver */
  let ultimoCampo = $("#pTexto");
  ["#pAssunto", "#pTexto", "#pHtml"].forEach((s) => $(s).addEventListener("focus", (e) => { ultimoCampo = e.target; }));
  $$(".prosp-chaves [data-chave]").forEach((b) => b.addEventListener("click", () => {
    let campo = ultimoCampo;
    if (campo.closest("[hidden]")) campo = m.modo === "html" ? $("#pHtml") : $("#pTexto");
    const ini = campo.selectionStart == null ? campo.value.length : campo.selectionStart, fim = campo.selectionEnd == null ? ini : campo.selectionEnd;
    campo.value = campo.value.slice(0, ini) + b.dataset.chave + campo.value.slice(fim);
    campo.focus(); campo.selectionStart = campo.selectionEnd = ini + b.dataset.chave.length;
    campo.dispatchEvent(new Event("input"));
  }));
  $("#pModeloPronto").addEventListener("click", () => {
    if (String(m.html || "").trim() && !confirm("Trocar o HTML do campo pelo modelo pronto (feito a partir do modo texto)?")) return;
    m.html = htmlDoTexto(m); $("#pHtml").value = m.html; mudou();
  });
  $("#pTelaCheia").addEventListener("click", abrirTelaCheia);
}

function abrirTelaCheia() {
  fecharTelaCheia();
  const fundo = document.createElement("div");
  fundo.className = "prosp-cheia"; fundo.id = "pCheia";
  fundo.innerHTML = '<div class="prosp-cheia-caixa"><button type="button" class="prosp-cheia-fechar" aria-label="Fechar">' + ICONES_PROSP.fechar + "</button>" + janelaMailHTML("pMailCheio") + "</div>";
  document.body.appendChild(fundo);
  encherJanelaMail($("#pMailCheio"));
  fundo.addEventListener("click", (e) => { if (e.target === fundo || e.target.closest(".prosp-cheia-fechar")) fecharTelaCheia(); });
}
function fecharTelaCheia() { const f = $("#pCheia"); if (f) f.remove(); }
document.addEventListener("keydown", (e) => { if (e.key === "Escape") fecharTelaCheia(); });

/* ---------- conferências antes de enviar ---------- */
function textoOk() {
  const m = prosp.m;
  if (!String(m.assunto || "").trim()) { toast("Escreva o assunto do e-mail."); $("#pAssunto").focus(); return false; }
  if (m.modo === "texto" && !String(m.texto || "").trim()) { toast("Escreva o texto do e-mail."); $("#pTexto").focus(); return false; }
  if (m.modo === "html" && !String(m.html || "").trim()) { toast("Cole o HTML do e-mail."); $("#pHtml").focus(); return false; }
  return true;
}
function semSairOk() {
  if (prosp.m.modo !== "html" || /SAIR/.test(prosp.m.html || "")) return true;
  return confirm("O seu HTML está sem o rodapé do SAIR (a frase dizendo que é só responder SAIR para não receber mais). É importante ter. Enviar mesmo assim?");
}
function semSelecao(d) {
  const v = prosp.m.opcao;
  if ((v !== "selecionadas" && v !== "favoritas") || d.base.length) return false;
  const fav = v === "favoritas";
  abrirJanela(fav ? "Nenhuma marca favorita" : "Nenhuma marca selecionada",
    (fav ? "<p>A opção escolhida é <b>só as favoritas</b>, mas nenhuma marca tem estrela. Vá para Marcas para abordagem, clique na estrelinha das marcas e volte aqui.</p>"
      : '<p>A opção escolhida é <b>só as marcas que eu selecionei</b>, mas nenhuma marca está selecionada. Vá para a aba Marcas, marque as caixinhas e volte aqui.</p>') +
    '<div class="form-rodape"><span class="espaco"></span><button class="btn" id="jCancelar">Fechar</button><button class="btn btn-principal" id="jIr">Ir para Marcas para abordagem</button></div>');
  $("#jCancelar").addEventListener("click", fecharJanela);
  $("#jIr").addEventListener("click", () => { fecharJanela(); abrirAba("abordagem"); });
  return true;
}
function perguntarLimparSelecao() {
  if (prosp.m.opcao !== "selecionadas" || !prosp.marcas.some((x) => x.selecionada)) return;
  abrirJanela("Limpar a seleção?",
    "<p>Terminou. Quer desmarcar as marcas selecionadas na aba Marcas? Se você ainda vai mandar outro e-mail para essa mesma lista, deixe como está.</p>" +
    '<div class="form-rodape"><span class="espaco"></span><button class="btn" id="jManter">Manter seleção</button><button class="btn btn-principal" id="jLimpar">Limpar seleção</button></div>');
  $("#jManter").addEventListener("click", fecharJanela);
  $("#jLimpar").addEventListener("click", async () => {
    const ids = prosp.marcas.filter((x) => x.selecionada).map((x) => x.id);
    try {
      for (let i = 0; i < ids.length; i += 200) {
        const { error } = await db.from("marcas").update({ selecionada: false }).in("id", ids.slice(i, i + 200));
        if (error) throw error;
      }
      prosp.marcas.forEach((x) => { x.selecionada = false; });
      toast("Seleção limpa.");
    } catch (erro) { avisar("marcas", erro); toast("Não consegui limpar. Veja o aviso no topo."); }
    fecharJanela();
    redesenharNumeros();
  });
}
/* atualiza capa, cartões, contagem e histórico sem apagar o que está escrito */
function redesenharNumeros() {
  const n = numerosProsp();
  const capa = $(".prosp-capa"), cart = $(".prosp-numeros");
  if (capa) capa.outerHTML = capaProsp(n);
  if (cart) cart.outerHTML = cartoesProsp(n);
  const sel = $("#pOpcao");
  if (sel) sel.innerHTML = opcoesProsp().map((o) => '<option value="' + esc(o[0]) + '"' + (o[0] === prosp.m.opcao ? " selected" : "") + ">" + esc(o[1]) + "</option>").join("");
  contaProsp(); desenharHistorico(); desenharDescadastro();
}

/* =====================================================================
   ENVIO PELO RESEND (função enviar-emails no Supabase)
   ===================================================================== */
async function chamarCarteiro(corpo) {
  try {
    const { data, error } = await db.functions.invoke("enviar-emails", { body: corpo });
    if (error) {
      let info = {};
      const status = error.context && error.context.status;
      try { if (error.context && typeof error.context.json === "function") info = await error.context.json(); } catch (e) {}
      return { erro: info.erro || (status === 404 ? "sem_funcao" : status === 401 ? "nao_logada" : error.name === "FunctionsFetchError" ? "sem_funcao" : "desconhecido"),
        mensagem: info.mensagem || info.message || info.msg || error.message, status, tabela: info.tabela };
    }
    return data || {};
  } catch (e) { return { erro: "sem_funcao", mensagem: String((e && e.message) || e) }; }
}
function explicarCarteiro(r) {
  switch (r.erro) {
    case "sem_funcao": return "Não consegui falar com a função <b>enviar-emails</b> no Supabase. Ela já foi criada e publicada? Enquanto isso, o modo rascunho funciona sem ela.";
    case "sem_chave": return "Falta guardar a chave do Resend no Supabase, em Edge Functions, Secrets, com o nome <b>RESEND_API_KEY</b>.";
    case "nao_logada": return "O Supabase não aceitou o seu login" + (/jwt/i.test(r.mensagem || "") ? " (ele respondeu: " + esc(r.mensagem) + "). Na função enviar-emails, desligue a opção de conferir JWT (a função já confere sozinha que é você)." : ". Saia do painel e entre de novo.");
    case "sem_permissao": return "Só o login " + esc(DONA) + " pode enviar.";
    case "falta_tabela": return "Falta a tabela <b>" + esc(r.tabela || "") + "</b>. Rode o disparo.sql no Supabase.";
    case "muitos": return "Lote grande demais. Recarregue o painel e tente de novo.";
    default: return "A função respondeu com um problema: " + esc(r.mensagem || r.erro || "desconhecido") + ".";
  }
}
async function enviarTesteResend() {
  if (prosp.ocupado || !textoOk() || !semSairOk()) return;
  const botao = $("#pTeste");
  if (botao) { botao.disabled = true; botao.textContent = "Enviando teste..."; }
  const r = await chamarCarteiro({ teste: true, assunto: prosp.m.assunto, html: htmlAtualProsp(), destinatarios: [{ email: DONA, marca: nomeExemploProsp() }] });
  let msg;
  if (r.erro) msg = '<div class="prosp-alerta">' + explicarCarteiro(r) + "</div>";
  else if (r.enviados) {
    try { localStorage.setItem(PROSP_TESTADO, assinaturaProsp()); } catch (e) {}
    msg = '<div class="prosp-ok">' + ICONES_PROSP.certo + "<span>Teste enviado para <b>" + esc(DONA) + "</b>. Abra no celular e confira se o nome da marca entrou nos lugares certos. Depois disso, o Disparar libera.</span></div>";
  } else {
    msg = '<div class="prosp-alerta">O Resend não aceitou o teste: ' + esc((r.erros && r.erros[0] && r.erros[0].erro) || "sem detalhe") + ". Confira a chave e o remetente no Supabase.</div>";
  }
  prosp.resumo = msg;
  await carregarProsp();
  redesenharNumeros();
  enviarProsp();
}
function dispararResend() {
  if (prosp.ocupado || !textoOk()) return;
  const v = prosp.m.opcao;
  if (v === "teste") { enviarTesteResend(); return; }
  const d = destinatariosDa(v);
  if (semSelecao(d)) return;
  if (!d.unicos.length) { toast("Nenhuma marca com e-mail nessa seleção."); return; }
  if (!d.aEnviar.length) { toast("Todas dessa seleção já receberam este assunto."); return; }
  if (!semSairOk()) return;
  let testado = ""; try { testado = localStorage.getItem(PROSP_TESTADO) || ""; } catch (e) {}
  if (testado !== assinaturaProsp()) {
    abrirJanela("Primeiro, o teste",
      "<p>Você ainda não mandou o teste <b>deste texto</b> para você mesma. Mande o teste, abra no celular, confira o nome da marca e depois volte para disparar.</p>" +
      '<div class="form-rodape"><span class="espaco"></span><button class="btn" id="jFechar">Fechar</button><button class="btn btn-principal" id="jTeste">Enviar teste agora</button></div>');
    $("#jFechar").addEventListener("click", fecharJanela);
    $("#jTeste").addEventListener("click", () => { fecharJanela(); enviarTesteResend(); });
    return;
  }
  const n = d.aEnviar.length;
  abrirJanela("Confirmar o disparo",
    '<div class="prosp-confirma"><strong>' + n + "</strong><p>Vai para <b>" + plural(n, "marca", "marcas") + "</b>, da lista <b>" + esc(rotuloOpcao(v)) + "</b>, e não dá para desfazer.</p>" +
    '<p class="prosp-nota">Assunto: ' + esc(prosp.m.assunto) + (d.jaReceberam ? "<br>" + plural(d.jaReceberam, "marca já recebeu este assunto e fica de fora.", "marcas já receberam este assunto e ficam de fora.") : "") + "</p></div>" +
    '<div class="form-rodape"><span class="espaco"></span><button class="btn" id="jCancelar">Cancelar</button><button class="btn btn-principal" id="jSim">' + ICONES_PROSP.enviar + "Sim, disparar para " + n + "</button></div>");
  $("#jCancelar").addEventListener("click", fecharJanela);
  $("#jSim").addEventListener("click", () => { fecharJanela(); executarDisparo(d.aEnviar, v); });
}
async function executarDisparo(lista, opcao) {
  prosp.ocupado = true;
  const assunto = prosp.m.assunto, html = htmlAtualProsp();
  const tot = { enviados: 0, falhas: 0, pulados: 0, cota: false, tipoCota: "", faltando: 0, erro: null };
  const caixa = () => $("#pProgresso");
  const barra = (feitos) => {
    const c = caixa(); if (!c) return;
    const pct = Math.round((feitos / lista.length) * 100);
    c.innerHTML = '<div class="prosp-progresso"><div class="prosp-progresso-topo"><b>Enviando...</b><span>' + feitos + " de " + lista.length + "</span></div>" +
      '<div class="progresso"><i style="width:' + pct + '%"></i></div><small>Não feche esta página até terminar.</small></div>';
  };
  $$("#pTeste, #pDisparar").forEach((b) => { b.disabled = true; });
  barra(0);
  let feitos = 0;
  for (let i = 0; i < lista.length; i += PROSP_LOTE) {
    const lote = lista.slice(i, i + PROSP_LOTE);
    const r = await chamarCarteiro({ assunto, html, pular_ja_recebidos: prosp.m.pularJa, destinatarios: lote.map((d) => ({ email: d.email, marca: d.marca, ids: d.ids })) });
    if (r.erro) { tot.erro = r; tot.faltando = lista.length - feitos; break; }
    tot.enviados += r.enviados || 0; tot.falhas += r.falhas || 0; tot.pulados += r.pulados || 0;
    if (r.cota_acabou) { tot.cota = true; tot.tipoCota = r.tipo_cota; tot.faltando = (r.faltando || 0) + (lista.length - i - lote.length); feitos += lote.length - (r.faltando || 0); break; }
    feitos += lote.length;
    barra(feitos);
  }
  prosp.ocupado = false;
  let html2 = '<div class="prosp-resumo"><h3>Resumo do disparo</h3><div class="prosp-resumo-num">' +
    '<div style="--cor:var(--oliva)"><strong>' + tot.enviados + "</strong><span>enviados</span></div>" +
    '<div style="--cor:#4f7392"><strong>' + tot.falhas + "</strong><span>falhas</span></div>" +
    '<div style="--cor:#c28a1e"><strong>' + tot.pulados + "</strong><span>pulados</span></div></div>";
  if (tot.cota) {
    html2 += '<div class="prosp-alerta"><b>A cota ' + (tot.tipoCota === "mensal" ? "do mês" : "do dia") + " do Resend acabou no meio do disparo.</b> Faltaram " + plural(tot.faltando, "marca", "marcas") + ". " +
      (tot.tipoCota === "mensal" ? "Ela só volta no mês que vem (ou mudando de plano no Resend). " : "Volte amanhã, ") +
      "deixe <b>o mesmo assunto e o mesmo texto</b>, mantenha marcada a caixinha <b>pular quem já recebeu este mesmo assunto</b> e dispare de novo: ele manda só para quem faltou.</div>";
  } else if (tot.erro) {
    html2 += '<div class="prosp-alerta">' + explicarCarteiro(tot.erro) + (feitos ? " O disparo parou no meio. Quando resolver, dispare de novo com a caixinha de pular quem já recebeu marcada." : "") + "</div>";
  }
  if (tot.falhas) html2 += '<p class="prosp-nota">As falhas ficam no histórico aqui embaixo (filtro "Só erros"), para você limpar a base depois.</p>';
  html2 += "</div>";
  prosp.resumo = html2;
  await carregarProsp();
  redesenharNumeros();
  enviarProsp();
  if (tot.enviados) perguntarLimparSelecao();
}

/* =====================================================================
   MODO RASCUNHO (plano B, sem Resend): fila para enviar pelo Gmail
   ===================================================================== */
function linkGmail(item) {
  return "https://mail.google.com/mail/?view=cm&fs=1&authuser=" + encodeURIComponent(DONA) +
    "&to=" + encodeURIComponent(item.email) +
    "&su=" + encodeURIComponent(personalizarTexto(prosp.m.assunto, item.marca)) +
    "&body=" + encodeURIComponent(textoSimplesProsp(item.marca));
}
function montarFila() {
  if (!textoOk()) return;
  const v = prosp.m.opcao;
  if (v === "teste") { window.open(linkGmail({ email: DONA, marca: nomeExemploProsp() }), "_blank", "noopener"); return; }
  const d = destinatariosDa(v);
  if (semSelecao(d)) return;
  const fila = d.aEnviar.slice();
  if (!fila.length) { toast(d.unicos.length ? "Todas dessa seleção já receberam este assunto." : "Nenhuma marca com e-mail nessa seleção."); return; }
  if (!semSairOk()) return;
  prosp.fila = fila; prosp.filaTotal = fila.length;
  desenharFila();
}
function desenharFila() {
  const caixa = $("#pFila"); if (!caixa) return;
  if (!prosp.fila) { caixa.innerHTML = ""; return; }
  if (!prosp.fila.length) {
    caixa.innerHTML = '<div class="prosp-ok">' + ICONES_PROSP.certo + "<span>Fila terminada. " + plural(prosp.filaTotal, "e-mail ficou", "e-mails ficaram") + " prontos nesta rodada.</span></div>";
    return;
  }
  const it = prosp.fila[0];
  const feitos = prosp.filaTotal - prosp.fila.length;
  caixa.innerHTML =
    '<div class="prosp-fila">' +
      '<div class="prosp-progresso-topo"><b>Marca ' + (feitos + 1) + " de " + prosp.filaTotal + "</b><span>" + plural(prosp.fila.length, "falta", "faltam") + "</span></div>" +
      '<div class="progresso"><i style="width:' + Math.round((feitos / prosp.filaTotal) * 100) + '%"></i></div>' +
      '<dl class="prosp-fila-dados"><dt>Para</dt><dd><b>' + esc(it.marca) + "</b> &lt;" + esc(it.email) + "&gt;</dd>" +
      "<dt>Assunto</dt><dd>" + esc(personalizarTexto(prosp.m.assunto, it.marca)) + "</dd></dl>" +
      '<div class="prosp-fila-texto">' + esc(textoSimplesProsp(it.marca)) + "</div>" +
      '<div class="prosp-botoes">' +
        '<button type="button" class="btn" id="fCopiar">' + ICONES_PROSP.copiar + "Copiar texto</button>" +
        '<a class="btn" id="fGmail" href="' + esc(linkGmail(it)) + '" target="_blank" rel="noopener">' + ICONES_PROSP.envelope + "Abrir no Gmail</a>" +
        '<button type="button" class="btn btn-principal" id="fEnviada">' + ICONES_PROSP.certo + "Marcar como enviada</button>" +
        '<button type="button" class="btn" id="fPular">Pular por agora</button>' +
      "</div>" +
    "</div>";
  $("#fCopiar").addEventListener("click", () => copiarEmailProsp(it));
  $("#fPular").addEventListener("click", () => { prosp.fila.push(prosp.fila.shift()); desenharFila(); });
  $("#fEnviada").addEventListener("click", async (e) => {
    e.target.closest("button").disabled = true;
    await marcarEnviadaGmail(it);
    prosp.fila.shift();
    redesenharNumeros();
    desenharFila();
    if (!prosp.fila.length) perguntarLimparSelecao();
  });
}
async function copiarEmailProsp(it) {
  const texto = textoSimplesProsp(it.marca);
  try {
    if (window.ClipboardItem && navigator.clipboard.write) {
      const html = personalizarHtml(htmlAtualProsp(), it.marca);
      await navigator.clipboard.write([new ClipboardItem({ "text/html": new Blob([html], { type: "text/html" }), "text/plain": new Blob([texto], { type: "text/plain" }) })]);
    } else await navigator.clipboard.writeText(texto);
    toast("Copiado. Cole no corpo do e-mail.");
  } catch (e) {
    try { await navigator.clipboard.writeText(texto); toast("Copiado. Cole no corpo do e-mail."); }
    catch (e2) { toast("O navegador não deixou copiar. Selecione o texto e copie na mão."); }
  }
}
async function marcarEnviadaGmail(it) {
  const registro = { email: it.email, assunto: prosp.m.assunto, status: "ok", via: "gmail", marca_id: it.ids[0] || null };
  try {
    const { error } = await db.from("email_envios").insert(registro);
    if (error) throw error;
    if (prosp.envios) prosp.envios.unshift(Object.assign({ id: Date.now(), criado_em: new Date().toISOString() }, registro));
  } catch (erro) { avisoProsp("email_envios", erro); }
  if (prosp.temEnviadoEm && it.ids.length) {
    try {
      const { error } = await db.from("marcas").update({ email_enviado_em: HOJE }).in("id", it.ids);
      if (error) throw error;
      prosp.marcas.forEach((x) => { if (it.ids.includes(x.id)) x.email_enviado_em = HOJE; });
    } catch (erro) { avisoProsp("marcas", erro); }
  }
  toast(it.marca + " marcada como enviada.");
}

/* =====================================================================
   HISTÓRICO E DESCADASTRO
   ===================================================================== */
const COMO_ENVIO = { resend: "Resend", gmail: "Gmail", teste: "Teste" };
function quandoProsp(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  return dataCurta(isoLocal(d)) + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
}
function desenharHistorico() {
  const caixa = $("#pHistorico"); if (!caixa) return;
  if (!prosp.envios) {
    caixa.innerHTML = "<h2>Histórico</h2><p class=\"vazio\">O histórico aparece aqui depois que você rodar o disparo.sql no Supabase.</p>";
    return;
  }
  const busca = emailNorm(prosp.buscaHist);
  const linhas = prosp.envios.filter((e) => (!busca || emailNorm(e.email).includes(busca)) && (!prosp.soErros || e.status === "erro"));
  const mostrar = linhas.slice(0, 300);
  const cabeca = '<div class="prosp-hist-topo"><h2>Histórico <small id="pHistTitulo">' + plural(prosp.envios.length, "envio", "envios") + "</small></h2>" +
    '<input class="campo-busca" id="pBuscaHist" type="search" placeholder="Buscar por e-mail" value="' + esc(prosp.buscaHist) + '">' +
    '<label class="prosp-check prosp-check-mini"><input type="checkbox" id="pSoErros"' + (prosp.soErros ? " checked" : "") + "><span>Só erros</span></label>" +
    '<button type="button" class="btn btn-mini" id="pCsvHist">' + ICONES.baixar + "Baixar CSV</button></div>";
  const tabela = '<div class="tabela-caixa"><table><thead><tr><th>Para</th><th>Assunto</th><th>Quando</th><th>Como</th><th>Resultado</th></tr></thead><tbody>' +
    (mostrar.length ? mostrar.map((e) => "<tr><td>" + esc(e.email) + "</td><td>" + esc(e.assunto) + '</td><td style="white-space:nowrap">' + quandoProsp(e.criado_em) + "</td><td>" + esc(COMO_ENVIO[e.via] || e.via || "") + "</td><td>" +
      (e.status === "ok" ? '<span class="pilula p-cliente">enviado</span>' : '<span class="pilula p-erro">erro</span> <small class="prosp-erro">' + esc(e.erro || "") + "</small>") + "</td></tr>").join("")
      : '<tr><td colspan="5" class="vazio">' + (prosp.envios.length ? "Nada com essa busca." : "Nenhum e-mail enviado ainda.") + "</td></tr>") +
    "</tbody></table></div>" + (linhas.length > 300 ? '<p class="prosp-nota">Mostrando os 300 mais recentes. Use a busca para achar os outros.</p>' : "");
  if ($("#pHistTabela", caixa)) { $("#pHistTabela", caixa).innerHTML = tabela; $("#pHistTitulo", caixa).textContent = plural(prosp.envios.length, "envio", "envios"); return; }
  caixa.innerHTML = cabeca + '<div id="pHistTabela">' + tabela + "</div>";
  $("#pBuscaHist").addEventListener("input", (e) => { prosp.buscaHist = e.target.value; desenharHistorico(); });
  $("#pSoErros").addEventListener("change", (e) => { prosp.soErros = e.target.checked; desenharHistorico(); });
  $("#pCsvHist").addEventListener("click", () => baixarCSV("envios-" + HOJE + ".csv", ["E-mail", "Assunto", "Quando", "Como", "Resultado", "Erro"],
    prosp.envios.map((e) => [e.email, e.assunto, quandoProsp(e.criado_em), COMO_ENVIO[e.via] || e.via || "", e.status === "ok" ? "enviado" : "erro", e.erro || ""])));
}
function desenharDescadastro() {
  const caixa = $("#pDescadastro"); if (!caixa) return;
  if (!prosp.optout) {
    caixa.innerHTML = "<h2>Descadastrados</h2><p class=\"vazio\">A lista de descadastro aparece aqui depois que você rodar o disparo.sql no Supabase.</p>";
    return;
  }
  caixa.innerHTML = "<h2>Descadastrados <small>quem respondeu SAIR nunca mais recebe</small></h2>" +
    '<p class="prosp-nota">Quando uma marca responder SAIR, cole o e-mail dela aqui. Vale para todos os próximos disparos, no Resend e na fila do Gmail.</p>' +
    '<form class="prosp-optout-form" id="pOptForm"><input class="campo-busca" id="pOptEmail" type="email" placeholder="email@damarca.com" required>' +
    '<button class="btn btn-principal" type="submit">' + ICONES.mais + "Descadastrar</button></form>" +
    (prosp.optout.length ? '<ul class="prosp-optout">' + prosp.optout.map((o) => "<li><span>" + esc(o.email) + "</span><small>" + dataCurta(isoLocal(new Date(o.criado_em))) + '</small><button type="button" class="btn-icone" data-tirar="' + o.id + '" title="Tirar do descadastro">' + ICONES.apagar + "</button></li>").join("") + "</ul>"
      : '<p class="vazio">Ninguém pediu para sair até agora.</p>');
  $("#pOptForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = emailNorm($("#pOptEmail").value);
    if (!emailValido(email)) { toast("Esse e-mail parece incompleto."); return; }
    if (prosp.optout.some((o) => emailNorm(o.email) === email)) { toast("Esse e-mail já está no descadastro."); return; }
    try {
      const { data, error } = await db.from("email_optout").insert({ email }).select("id,email,criado_em").single();
      if (error) throw error;
      prosp.optout.unshift(data);
      toast(email + " não recebe mais.");
    } catch (erro) { avisoProsp("email_optout", erro); toast("Não consegui salvar. Veja o aviso no topo."); }
    redesenharNumeros();
  });
  $$("[data-tirar]", caixa).forEach((b) => b.addEventListener("click", async () => {
    const o = prosp.optout.find((x) => String(x.id) === b.dataset.tirar);
    if (!o || !confirm("Tirar " + o.email + " do descadastro? Ele volta a poder receber os seus e-mails.")) return;
    if (await apagar("email_optout", o.id)) { prosp.optout = prosp.optout.filter((x) => x !== o); redesenharNumeros(); }
  }));
}
