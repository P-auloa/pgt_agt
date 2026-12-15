# pgt_agt
Controle de Coleta e Aquisição de Água — Agentes de Trânsito de Santarém
Versão 2.0 do site de controle de coleta e aquisição de água dos agentes de trânsito de Santarém.
🔗 Acesse o sistema em produção: https://pgt-agt.pages.dev/
Sobre o Projeto
Aplicação web desenvolvida para dar transparência e agilidade ao acompanhamento das contribuições mensais e das despesas com aquisição de água mineral dos agentes de trânsito de Santarém.
Na Versão 2.0, o sistema foi reestruturado para operar em arquitetura serverless na borda (Cloudflare), eliminando servidores pesados e garantindo carregamento instantâneo em dispositivos móveis, com separação clara entre consulta pública e gestão administrativa.
Funcionalidades
Consulta Pública em Tempo Real: Qualquer agente pode filtrar por mês de referência, buscar por nome ou código de agente, verificar o status de adimplência (Pago ou Pendente) e acompanhar o resumo financeiro (arrecadado no mês, despesas do mês e saldo total acumulado em caixa).
Modo Administrador Protegido: Os controles de escrita ficam ocultos por padrão e são liberados apenas mediante autenticação via token de sessão (ADMIN_TOKEN).
Gestão de Coletas: Registro rápido de baixa de contribuição mensal (valor padrão de R$ 10,00, ajustável), adição de observações e estorno de lançamentos.
Gestão de Agentes: Cadastro de novos participantes com código de agente opcional e inativação segura (preserva o histórico financeiro dos meses anteriores).
Controle de Despesas: Lançamento de saídas com descrição, valor e data específica da compra, além de exclusão administrativa.
Arquitetura e Stack Tecnológica
Front-end: HTML5, CSS3 e JavaScript puro (Vanilla JS), sem dependências externas ou etapas de build.
Hospedagem e API: Cloudflare Pages e Pages Functions (endpoints serverless em JavaScript).
Banco de Dados: Cloudflare D1 (SQLite relacional distribuído), com armazenamento de valores monetários em centavos (INTEGER) para precisão financeira.