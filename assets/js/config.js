/* ============================================================
   config.js — ÚNICO lugar com dados comerciais substituíveis.
   Trocar nome / WhatsApp / e-mail / destino do formulário = editar SÓ aqui
   (e o <title>/meta description do index.html, que são estáticos por SEO).

   ATENÇÃO (#1218, staging local — NÃO publicar sem carimbo do Olho
   Clínico + aprovação do Vitor): formEndpoint abaixo é o FormSubmit
   AJAX já previsto (#477/#603), custo zero, mas a ativação NÃO foi
   feita: o 1º envio dispara e-mail 'Activate Form' para
   prumostudi015@gmail.com e só o clique do dono do e-mail ativa a
   captura. Até ativar + testar envio real interno aprovado, não
   afirmar captura ao vivo. form.js só mostra 'Recebido' se a resposta
   JSON trouxer success=true (FormSubmit responde HTTP 200 também sem
   ativação); sem confirmação, cai no fallback honesto mailto/copiar.

   Script clássico (não módulo ES) de propósito: funciona em file://,
   Vercel e qualquer host estático, sem build.
   ============================================================ */
window.SITE = {
  name: "PRUMO", // PROVISÓRIO — aguardando aprovação do Vitor (opções na DESIGN-SPEC §2)
  descriptor: "estúdio de sites",
  whatsappNumber: "", // NÃO USAR: retorno por WhatsApp proibido (ordem do Vitor, tarefa #477). Manter vazio.
  formEndpoint: "https://formsubmit.co/ajax/prumostudi015@gmail.com", // PREPARADO #1218, NÃO ATIVADO: exige clique 'Activate Form' do Vitor na caixa prumostudi015@gmail.com após o 1º envio de teste aprovado. Sem ativação, nada é entregue/capturado.
  email: "prumostudi015@gmail.com", // Aprovado pelo Vitor em 22/12/2026 (#107b) como destino de contato da página. Aparece no contato e no rodapé (mailto).
  instagramDirect: "https://ig.me/m/prumostudi0" // CTA de retorno inbound #1218: direct oficial @prumostudi0 (nunca WhatsApp).
};
