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

  const { acao = "criar", id, nome, matricula } = body;

  try {
    if (acao === "inativar") {
      if (!id) return Response.json({ erro: "ID do agente é obrigatório." }, { status: 400 });
      await env.DB.prepare(`UPDATE agentes SET ativo = 0 WHERE id = ?`).bind(id).run();
      return Response.json({ sucesso: true, mensagem: "Agente removido da lista ativa." });
    }

    if (!nome || !nome.trim()) {
      return Response.json({ erro: "O nome do agente é obrigatório." }, { status: 400 });
    }

    const codigoLimpo = matricula && matricula.trim() ? matricula.trim() : null;

    await env.DB.prepare(`
      INSERT INTO agentes (nome, matricula, ativo) VALUES (?, ?, 1)
    `).bind(nome.trim(), codigoLimpo).run();

    return Response.json({ sucesso: true, mensagem: "Agente cadastrado com sucesso." });
  } catch (err) {
    if (err.message && err.message.includes("UNIQUE")) {
      return Response.json({ erro: "Já existe um agente cadastrado com esse código de agente." }, { status: 409 });
    }
    return Response.json({ erro: "Erro ao salvar agente", detalhe: err.message }, { status: 500 });
  }
}