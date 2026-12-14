export async function onRequestGet({ request, env }) {
  const url = new URL(request.url);
  // Se não informar ?competencia=YYYY-MM, assume o mês atual (UTC)
  const competencia = url.searchParams.get("competencia") || new Date().toISOString().slice(0, 7);

  if (!/^\d{4}-\d{2}$/.test(competencia)) {
    return Response.json({ erro: "Formato de competência inválido. Use YYYY-MM." }, { status: 400 });
  }

  try {
    const [agentesRes, totaisMesRes, caixaGeralRes] = await env.DB.batch([
      // 1. Lista todos os agentes ativos + status de pagamento na competência
      env.DB.prepare(`
        SELECT 
          a.id,
          a.nome,
          a.matricula,
          p.id AS pagamento_id,
          p.valor_centavos,
          p.data_pagamento,
          p.observacao,
          CASE WHEN p.id IS NOT NULL THEN 1 ELSE 0 END AS pago
        FROM agentes a
        LEFT JOIN pagamentos p 
          ON p.agente_id = a.id AND p.competencia = ?
        WHERE a.ativo = 1
        ORDER BY a.nome ASC
      `).bind(competencia),

      // 2. Totais arrecadados e gastos no mês consultado
      env.DB.prepare(`
        SELECT
          COALESCE((SELECT SUM(valor_centavos) FROM pagamentos WHERE competencia = ?), 0) AS arrecadado_mes,
          COALESCE((SELECT SUM(valor_centavos) FROM despesas WHERE competencia = ?), 0) AS gasto_mes
      `).bind(competencia, competencia),

      // 3. Saldo acumulado histórico (tudo que entrou menos tudo que saiu)
      env.DB.prepare(`
        SELECT
          COALESCE((SELECT SUM(valor_centavos) FROM pagamentos), 0) -
          COALESCE((SELECT SUM(valor_centavos) FROM despesas), 0) AS saldo_total
      `)
    ]);

    return Response.json({
      competencia,
      resumo: {
        arrecadado_mes_centavos: totaisMesRes.results[0].arrecadado_mes,
        gasto_mes_centavos: totaisMesRes.results[0].gasto_mes,
        saldo_caixa_centavos: caixaGeralRes.results[0].saldo_total,
      },
      agentes: agentesRes.results
    });
  } catch (err) {
    return Response.json({ erro: "Falha ao consultar o banco D1", detalhe: err.message }, { status: 500 });
  }
}