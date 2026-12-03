// @ts-nocheck
/* =====================================================================
   FUNÇÃO enviar-emails (o carteiro do painel da Su)
   Roda no Supabase (Edge Functions) e manda os e-mails pelo Resend.

   A chave do Resend NÃO fica aqui: ela é lida do segredo RESEND_API_KEY,
   guardado no painel do Supabase (Edge Functions > Secrets).

   Segredo opcional RESEND_FROM: o remetente. Enquanto você não tiver
   domínio verificado no Resend, fica o remetente de teste deles, que só
   entrega para o seu próprio e-mail. Com domínio verificado, crie o
   segredo RESEND_FROM com algo como: Sumani Scheidegger <oi@seudominio.com>
   ===================================================================== */

const DONA = "su.contatougc@gmail.com";        /* único usuário aceito */
const RESPONDER_PARA = "su.contatougc@gmail.com"; /* onde caem as respostas */
const MAXIMO = 250;                             /* destinatários por chamada */
const PAUSA = 200;                              /* ms entre envios (uns 5 por segundo) */

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const responder = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { ...CORS, "Content-Type": "application/json" } });
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
const escHtml = (t) => String(t == null ? "" : t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const primeiroNome = (marca) => String(marca || "").trim().split(/\s+/)[0] || "";
const EMAIL_OK = /^[^\s@,;()"<>]+@[^\s@,;()"<>]+\.[^\s@,;()"<>]+$/;
const hojeNoBrasil = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
const listaIn = (valores) => "(" + valores.map((v) => '"' + String(v).replace(/"/g, "") + '"').join(",") + ")";

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  if (req.method !== "POST") return responder({ erro: "metodo", mensagem: "Use POST." }, 405);

  const URL_BANCO = Deno.env.get("SUPABASE_URL");
  const chavePublica = req.headers.get("apikey") || Deno.env.get("SUPABASE_ANON_KEY") || "";
  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();

  /* 1. Só entra quem está logado, e só o usuário da Su */
  if (!token) return responder({ erro: "nao_logada", mensagem: "Entre no painel antes de enviar." }, 401);
  const quem = await fetch(URL_BANCO + "/auth/v1/user", { headers: { apikey: chavePublica, Authorization: "Bearer " + token } });
  if (!quem.ok) return responder({ erro: "nao_logada", mensagem: "Sessão inválida. Entre de novo no painel." }, 401);
  const usuario = await quem.json().catch(() => ({}));
  if (String(usuario.email || "").toLowerCase() !== DONA) {
    return responder({ erro: "sem_permissao", mensagem: "Este usuário não pode enviar e-mails." }, 403);
  }

  const CHAVE_RESEND = Deno.env.get("RESEND_API_KEY");
  if (!CHAVE_RESEND) return responder({ erro: "sem_chave", mensagem: "Falta o segredo RESEND_API_KEY no Supabase." }, 500);
  const REMETENTE = Deno.env.get("RESEND_FROM") || "Sumani Scheidegger <onboarding@resend.dev>";

  /* 2. O que veio do painel: destinatários, assunto e HTML */
  let corpo;
  try { corpo = await req.json(); } catch (e) { return responder({ erro: "corpo_invalido", mensagem: "Pedido sem dados." }, 400); }
  const assunto = String(corpo.assunto || "").trim();
  const html = String(corpo.html || "");
  const teste = corpo.teste === true;
  let lista = Array.isArray(corpo.destinatarios) ? corpo.destinatarios : [];
  if (!assunto || !html) return responder({ erro: "faltou_texto", mensagem: "Faltou o assunto ou o texto." }, 400);
  /* no teste, vai só para a Su, não importa o que veio */
  if (teste) lista = [{ email: DONA, marca: String((lista[0] && lista[0].marca) || "Marca Exemplo") }];

  /* 3. No máximo 250 por chamada */
  if (lista.length > MAXIMO) return responder({ erro: "muitos", mensagem: "No máximo " + MAXIMO + " destinatários por vez." }, 400);

  /* conversa com o banco usando o login da própria Su (as trancas RLS valem) */
  const banco = (caminho, opcoes = {}) => fetch(URL_BANCO + "/rest/v1/" + caminho, {
    ...opcoes,
    headers: { apikey: chavePublica, Authorization: "Bearer " + token, "Content-Type": "application/json", ...(opcoes.headers || {}) },
  });

  /* nunca o mesmo e-mail duas vezes no mesmo disparo */
  const motivos = { repetido: 0, invalido: 0, descadastro: 0, ja_recebeu: 0 };
  const vistos = new Map();
  for (const d of lista) {
    const email = String((d && d.email) || "").trim().toLowerCase();
    if (!EMAIL_OK.test(email)) { motivos.invalido++; continue; }
    const ids = (Array.isArray(d.ids) ? d.ids : [d.id]).filter((x) => x != null && /^\d+$/.test(String(x)));
    if (vistos.has(email)) { motivos.repetido++; vistos.get(email).ids.push(...ids); continue; }
    vistos.set(email, { email, marca: String(d.marca || "").trim(), ids });
  }
  let fila = Array.from(vistos.values());

  if (!teste && fila.length) {
    const emails = fila.map((d) => d.email);
    /* 5. pula quem pediu para sair. Se não der para conferir, não envia nada. */
    const r1 = await banco("email_optout?select=email&email=in." + encodeURIComponent(listaIn(emails)));
    if (!r1.ok) return responder({ erro: "falta_tabela", tabela: "email_optout", mensagem: "Não consegui ler a tabela email_optout. Rode o disparo.sql." }, 500);
    const fora = new Set((await r1.json()).map((o) => String(o.email).toLowerCase()));
    fila = fila.filter((d) => { if (fora.has(d.email)) { motivos.descadastro++; return false; } return true; });

    /* pula quem já recebeu este mesmo assunto (para continuar um disparo que parou) */
    if (corpo.pular_ja_recebidos !== false && fila.length) {
      const r2 = await banco("email_envios?select=email&status=eq.ok&via=neq.teste&assunto=eq." + encodeURIComponent(assunto) +
        "&email=in." + encodeURIComponent(listaIn(fila.map((d) => d.email))));
      if (!r2.ok) return responder({ erro: "falta_tabela", tabela: "email_envios", mensagem: "Não consegui ler a tabela email_envios. Rode o disparo.sql." }, 500);
      const ja = new Set((await r2.json()).map((o) => String(o.email).toLowerCase()));
      fila = fila.filter((d) => { if (ja.has(d.email)) { motivos.ja_recebeu++; return false; } return true; });
    }
  }

  let enviados = 0, falhas = 0, cotaAcabou = false, tipoCota = "", faltando = 0;
  const erros = [];
  const hoje = hojeNoBrasil();

  for (let i = 0; i < fila.length; i++) {
    const d = fila[i];
    /* 4. troca {{nome}} e {{marca}} */
    const nome = primeiroNome(d.marca);
    const trocarTexto = (s) => s.replace(/\{\{\s*nome\s*\}\}/gi, nome).replace(/\{\{\s*marca\s*\}\}/gi, d.marca);
    const trocarHtml = (s) => s.replace(/\{\{\s*nome\s*\}\}/gi, escHtml(nome)).replace(/\{\{\s*marca\s*\}\}/gi, escHtml(d.marca));

    let r, dados = {};
    for (let tentativa = 0; tentativa < 3; tentativa++) {
      try {
        r = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: "Bearer " + CHAVE_RESEND, "Content-Type": "application/json" },
          body: JSON.stringify({
            from: REMETENTE,
            to: [d.email],
            subject: trocarTexto(assunto),
            html: trocarHtml(html),
            reply_to: RESPONDER_PARA,                                       /* 7 */
            headers: { "List-Unsubscribe": "<mailto:" + RESPONDER_PARA + "?subject=SAIR>" }, /* 8 */
          }),
        });
        dados = await r.json().catch(() => ({}));
      } catch (e) {
        r = null; dados = { name: "sem_conexao", message: String(e && e.message || e) };
      }
      const nomeErro = String(dados.name || "");
      /* passou do ritmo: espera um pouco e tenta de novo (até 2 vezes) */
      if (r && r.status === 429 && !/quota/i.test(nomeErro) && tentativa < 2) { await esperar(1200); continue; }
      break;
    }

    const nomeErro = String(dados.name || "");
    /* 10. cota acabou: para na hora */
    if (/daily_quota_exceeded|monthly_quota_exceeded/i.test(nomeErro)) {
      cotaAcabou = true;
      tipoCota = /monthly/i.test(nomeErro) ? "mensal" : "diaria";
      faltando = fila.length - i;
      break;
    }

    /* 9. uma linha por destinatário no registro */
    const deuCerto = !!(r && r.ok && dados.id);
    const registro = {
      email: d.email,
      assunto,
      status: deuCerto ? "ok" : "erro",
      erro: deuCerto ? null : ((nomeErro ? nomeErro + ": " : "") + (dados.message || ("resposta " + (r ? r.status : "sem conexão")))).slice(0, 500),
      resend_id: deuCerto ? String(dados.id) : null,
      via: teste ? "teste" : "resend",
      marca_id: d.ids[0] ? Number(d.ids[0]) : null,
    };
    if (deuCerto) enviados++; else { falhas++; if (erros.length < 20) erros.push({ email: d.email, erro: registro.erro }); }

    const tarefas = [
      banco("email_envios", { method: "POST", headers: { Prefer: "return=minimal" }, body: JSON.stringify(registro) }).catch(() => null),
      esperar(PAUSA), /* 6. 200 ms entre um envio e outro */
    ];
    /* marca a marca como enviada, com a data de hoje */
    if (deuCerto && !teste && d.ids.length) {
      tarefas.push(banco("marcas?id=in.(" + d.ids.map(Number).join(",") + ")", {
        method: "PATCH", headers: { Prefer: "return=minimal" }, body: JSON.stringify({ email_enviado_em: hoje }),
      }).catch(() => null));
    }
    await Promise.all(tarefas);
  }

  /* 11. o resumo */
  return responder({
    enviados,
    falhas,
    pulados: motivos.repetido + motivos.invalido + motivos.descadastro + motivos.ja_recebeu,
    motivos,
    erros,
    cota_acabou: cotaAcabou,
    tipo_cota: tipoCota,
    faltando,
    remetente_teste: !Deno.env.get("RESEND_FROM"),
  });
});
