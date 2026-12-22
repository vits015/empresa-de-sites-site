/* ============================================================
   config.js — ÚNICO lugar com dados comerciais substituíveis.
   Trocar nome / WhatsApp / e-mail / destino do formulário = editar SÓ aqui
   (e o <title>/meta description do index.html, que são estáticos por SEO).

   ATENÇÃO: nome, WhatsApp e e-mail abaixo são PROVISÓRIOS e aguardam
   aprovação do Vitor. NÃO inventar número: enquanto whatsappNumber e
   formEndpoint estiverem vazios, o site se comporta de forma honesta —
   botões de WhatsApp levam ao formulário e o formulário monta a
   mensagem para copiar (ver form.js / main.js).

   Script clássico (não módulo ES) de propósito: funciona em file://,
   Vercel e qualquer host estático, sem build.
   ============================================================ */
window.SITE = {
  name: "PRUMO", // PROVISÓRIO — aguardando aprovação do Vitor (opções na DESIGN-SPEC §2)
  descriptor: "estúdio de sites",
  whatsappNumber: "", // NÃO USAR: retorno por WhatsApp proibido (ordem do Vitor, tarefa #477). Manter vazio.
  formEndpoint: "", // DECISÃO DO VITOR — destino do formulário (POST JSON). Opção A (FormSubmit): "https://formsubmit.co/ajax/<e-mail confirmado>". Opção B: URL de endpoint próprio que ele indicar. Vazio = formulário só monta a mensagem para copiar (não captura).
  email: "" // DECISÃO DO VITOR — e-mail da Prumo a confirmar. Preenchido, aparece no contato e no rodapé (mailto). Não inventar endereço.
};
