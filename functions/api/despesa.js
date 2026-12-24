export async function onRequestPost({ request, env }) {
  const token = (request.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "").trim();
  if (!env.ADMIN_TOKEN || token !== env.ADMIN_TOKEN) {
    return Response.json({ erro: "Não autorizado." }, { status: 401 });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ erro: "JSON inválido." }, { status: 400 });
  }

  const { acao = "criar", id, competencia, descricao, quantidade = 1, valor_centavos, data_despesa } = body;

  try {
    if (acao === "excluir") {
      if (!id) return Response.json({ erro: "ID da despesa é obrigatório." }, { status: 400 });
      await env.DB.prepare(`DELETE FROM despesas WHERE id = ?`).bind(id).run();
      return Response.json({ sucesso: true, mensagem: "Despesa excluída." });
    }

    if (!/^\d{4}-\d{2}$/.test(competencia) || !descricao || !descricao.trim()) {
      return Response.json({ erro: "Competência e descrição são obrigatórias." }, { status: 400 });
    }

    const qtdNum = Number(quantidade);
    if (!Number.isInteger(qtdNum) || qtdNum < 1 || qtdNum > 5) {
      return Response.json({ erro: "A quantidade deve ser um número inteiro de 1 a 5." }, { status: 400 });
    }

    if (typeof valor_centavos !== "number" || valor_centavos <= 0) {
      return Response.json({ erro: "Informe um valor válido maior que zero." }, { status: 400 });
    }

    const dataValida = /^\d{4}-\d{2}-\d{2}$/.test(data_despesa)
      ? data_despesa
      : new Date().toISOString().slice(0, 10);

    await env.DB.prepare(`
      INSERT INTO despesas (competencia, descricao, quantidade, valor_centavos, data_despesa)
      VALUES (?, ?, ?, ?, ?)
    `).bind(competencia, descricao.trim(), qtdNum, Math.round(valor_centavos), dataValida).run();

    return Response.json({ sucesso: true, mensagem: "Despesa registrada com sucesso." });
  } catch (err) {
    return Response.json({ erro: "Erro ao registrar despesa", detalhe: err.message }, { status: 500 });
  }
}
