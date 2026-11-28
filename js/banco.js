/* =====================================================================
   LIGAÇÃO COM O SUPABASE
   Este arquivo é usado pelo portfólio, pelo login e pelo painel.
   A chave abaixo é a PÚBLICA (publishable): ela pode ficar no site,
   porque quem protege os dados são as trancas (RLS) do banco.sql.
   Nunca coloque aqui a chave secreta (service_role / secret).
   ===================================================================== */
window.SUPABASE_URL = "https://ypjfisdcijcwtpuwtrtz.supabase.co";
window.SUPABASE_CHAVE_PUBLICA = "sb_publishable_LCqaNkQpOnQppfC6Dy9NBQ_jfepcjSy";

window.banco = null;
try {
  if (window.supabase && window.supabase.createClient) {
    window.banco = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_CHAVE_PUBLICA);
  }
} catch (erro) {
  console.warn("Não consegui ligar o Supabase:", erro);
}
