/* Configuração do site.
   SUPABASE: projeto do banco. Vazio = modo demonstração (tudo fica no navegador).
     url:     Project Settings > Data API > Project URL
     anonKey: Project Settings > API Keys > chave "anon" / "publishable" (é pública: pode ficar no código)
     NUNCA coloque aqui a chave "service_role" / "secret".
   SITE.demo: mostra a faixa "Demonstração" no topo.
   Na publicação pelo GitHub Pages este arquivo é gerado de novo a partir das variáveis do
   repositório (Settings > Secrets and variables > Actions > Variables), se elas existirem. */
window.UF = window.UF || {};
// Projeto de testes rassi-pesca-dev (a loja real terá outro projeto)
UF.SUPABASE = {
  url: "https://nhkmwqwfsqqjfafdzlfy.supabase.co",
  anonKey: "sb_publishable_gsJAbznzWkiDaCLySSUXgA_EmTURiND"
};
UF.SITE = { demo: true };
