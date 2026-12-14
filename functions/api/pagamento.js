export async function onRequestPost({ request, env }) {
  // 1. Verificação de autenticação via token de ambiente
  const authHeader = request.headers.get("Authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();

  if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) {
    return Response.json({ erro: "Não autorizado." }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ erro: "JSON inválido no corpo da requisição." }, { status: 400 });
  }

  const { agente_id, competencia, valor_centavos, observacao = null, acao = "pagar" } = body;

  // 2. Validação básica dos parâmetros
  if (!agente_id || !/^\d{4}-\d{2}$/.test(competencia)) {
    return Response.json({ erro: "agente_id e competencia (YYYY-MM) são obrigatórios." }, { status: 400 });
  }

  try {
    // Caso seja estorno, remove o registro do mês
    if (acao === "estornar") {
      await env.DB.prepare(`
        DELETE FROM pagamentos WHERE agente_id = ? AND competencia = ?
      `).bind(agente_id, competencia).run();

      return Response.json({ sucesso: true, mensagem: "Pagamento estornado." });
    }

    // Caso seja registro/atualização de pagamento
    if (typeof valor_centavos !== "number" || valor_centavos <= 0) {
      return Response.json({ erro: "valor_centavos deve ser um inteiro positivo." }, { status: 400 });
    }

    await env.DB.prepare(`
      INSERT INTO pagamentos (agente_id, competencia, valor_centavos, observacao, data_pagamento)
      VALUES (?, ?, ?, ?, datetime('now'))
      ON CONFLICT(agente_id, competencia) DO UPDATE SET
        valor_centavos = excluded.valor_centavos,
        observacao = excluded.observacao,
        data_pagamento = datetime('now')
    `).bind(agente_id, competencia, Math.round(valor_centavos), observacao).run();

    return Response.json({ sucesso: true, mensagem: "Pagamento registrado com sucesso." });
  } catch (err) {
    return Response.json({ erro: "Erro ao gravar no D1", detalhe: err.message }, { status: 500 });
  }
}