
CREATE TABLE IF NOT EXISTS agentes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    matricula TEXT UNIQUE,
    ativo INTEGER NOT NULL DEFAULT 1,
    criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);


CREATE TABLE IF NOT EXISTS pagamentos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    agente_id INTEGER NOT NULL,
    competencia TEXT NOT NULL,       
    valor_centavos INTEGER NOT NULL,  
    data_pagamento TEXT NOT NULL DEFAULT (datetime('now')),
    observacao TEXT,
    FOREIGN KEY (agente_id) REFERENCES agentes(id) ON DELETE CASCADE,
    UNIQUE(agente_id, competencia) 
);


CREATE TABLE IF NOT EXISTS despesas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    competencia TEXT NOT NULL,
    quantidade INTEGER NOT NULL DEFAULT 1,
    descricao TEXT NOT NULL,
    valor_centavos INTEGER NOT NULL,
    data_despesa TEXT NOT NULL DEFAULT (datetime('now'))
);


CREATE INDEX IF NOT EXISTS idx_pagamentos_competencia ON pagamentos(competencia);
CREATE INDEX IF NOT EXISTS idx_despesas_competencia ON despesas(competencia);
