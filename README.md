# 💧 Controle de Coleta e Aquisição de Água — Agentes de Trânsito de Santarém

![Versão](https://img.shields.io/badge/vers%C3%A3o-2.0-blue)
![Hospedagem](https://img.shields.io/badge/Cloudflare-Pages-F38020?logo=cloudflare&logoColor=white)
![Banco de Dados](https://img.shields.io/badge/Cloudflare-D1%20(SQLite)-003B57?logo=sqlite&logoColor=white)

**Versão 2.0** do site de controle de coleta e aquisição de água dos agentes de trânsito de Santarém.

🔗 **Acesse o sistema em produção:** [https://pgt-agt.pages.dev/](https://pgt-agt.pages.dev/)

---

## 📋 Sobre o Projeto

Aplicação web desenvolvida para dar transparência e agilidade ao acompanhamento das contribuições mensais e das despesas com aquisição de água mineral dos agentes de trânsito de Santarém.

Na **Versão 2.0**, o sistema foi reestruturado para operar em arquitetura *serverless* na borda (Cloudflare), eliminando servidores pesados e garantindo carregamento instantâneo em dispositivos móveis, com separação clara entre consulta pública e gestão administrativa.

---

## ⚙️ Funcionalidades

* **Consulta Pública em Tempo Real:** Qualquer agente pode filtrar por mês de referência, buscar por nome ou código de agente, verificar o status de adimplência (*Pago* ou *Pendente*) e acompanhar o resumo financeiro (arrecadado no mês, despesas do mês e saldo total acumulado em caixa).
* **Modo Administrador Protegido:** Os controles de escrita ficam ocultos por padrão e são liberados apenas mediante autenticação via token de sessão (`ADMIN_TOKEN`).
* **Gestão de Coletas:** Registro rápido de baixa de contribuição mensal (valor padrão de **R$ 10,00**, ajustável), adição de observações e estorno de lançamentos.
* **Gestão de Agentes:** Cadastro de novos participantes com código de agente opcional e inativação segura (preserva o histórico financeiro dos meses anteriores).
* **Controle de Despesas:** Lançamento de saídas com descrição, valor e data específica da compra, além de exclusão administrativa.

---

## 🛠️ Arquitetura e Stack Tecnológica

| Camada | Tecnologia | Descrição |
| :--- | :--- | :--- |
| **Front-end** | HTML5, CSS3 e Vanilla JS | Interface responsiva em JavaScript puro, sem dependências externas ou etapas de build. |
| **Hospedagem e API** | Cloudflare Pages & Pages Functions | Endpoints serverless em JavaScript executados na borda. |
| **Banco de Dados** | Cloudflare D1 (SQLite) | Banco relacional distribuído com valores monetários armazenados em centavos (`INTEGER`) para precisão financeira. |

---

## 📁 Estrutura do Repositório

```text
pagamento_agentes/
├── public/
│   └── index.html              # Interface web responsiva (consulta pública + painel admin)
├── functions/
│   └── api/
│       ├── resumo.js           # GET  /api/resumo?competencia=YYYY-MM (leitura pública)
│       ├── pagamento.js        # POST /api/pagamento (baixa e estorno de coletas)
│       ├── agente.js           # POST /api/agente (cadastro e inativação de agentes)
│       └── despesa.js          # POST /api/despesa (lançamento e exclusão de despesas)
├── schema.sql                  # Estrutura relacional das tabelas e índices do banco D1
└── wrangler.toml               # Configuração de vínculo (binding) com o Cloudflare D1
