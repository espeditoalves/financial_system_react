# 🏗️ Migração do Sistema Financeiro para React + Supabase

Transformar o projeto `financial_system_complex` (React/Vite) de um rascunho com apenas Auth + Dashboard de demo em um **sistema financeiro profissional completo**, migrando toda a lógica de negócio e dados do `financial_system_simple` (FastAPI/SQLite) para uma arquitetura moderna com **Supabase** como backend.

---

## 📊 Análise dos Projetos Atuais

### Projeto Simples (`financial_system_simple`)
- **Stack**: FastAPI + SQLite + Vanilla JS
- **Banco**: SQLite local (`data/finance.db`) com **4 tabelas**: `accounts`, `payments`, `paid_accounts`, `payment_methods`
- **Funcionalidades completas**:
  - ✅ Dashboard com cards de resumo (Total Mês, Pago, Pendente, Atrasadas)
  - ✅ Barra de progresso de pagamento
  - ✅ CRUD completo de contas (únicas, recorrentes, parceladas)
  - ✅ Sistema de pagamentos com movimentação para tabela de "pagas"
  - ✅ Gestão de parcelamentos com agrupamento por recurrence_id
  - ✅ Histórico de contas pagas agrupadas por mês
  - ✅ Gráfico de Fluxo de Caixa (Realizado vs Projetado) com Plotly
  - ✅ Gráfico de gastos por categoria (donut)
  - ✅ CRUD de meios de pagamento
  - ✅ Filtros e pesquisa
  - ✅ Navegação mensal

### Projeto Complexo (`financial_system_complex`) — Estado Atual
- **Stack**: React 19 + Vite + Supabase + Recharts
- **Estado**: Apenas **esqueleto** — Auth funcional + Dashboard com dados mockados
- **Componentes**: `Auth.jsx`, `Dashboard.jsx` (3 gráficos com dados fake)
- **Supabase**: Apenas autenticação configurada, **sem tabelas no banco**

---

## User Review Required

> [!IMPORTANT]
> **Credenciais Supabase**: O arquivo `.env` já possui URL e anon key do Supabase. As tabelas e Row Level Security (RLS) precisarão ser criadas **diretamente no painel do Supabase** ou via SQL Editor. Eu criarei os scripts SQL completos, mas você precisará executá-los no SQL Editor do Supabase.

> [!WARNING]
> **Migração de dados**: O banco `finance.db` do projeto simples possui dados reais. Criarei um script de migração (Node.js) que lê o SQLite e insere no Supabase via API. Esse script precisará ser executado **uma única vez** com suas credenciais.

> [!IMPORTANT]  
> **Plotly → Recharts**: O projeto simples usa Plotly para gráficos. No React, o projeto já tem Recharts instalado. Substituirei todos os gráficos por equivalentes Recharts com design premium.

---

## Open Questions

> [!IMPORTANT]
> **1. Categorias fixas ou dinâmicas?** No sistema simples, as categorias (Moradia, Alimentação, Transporte, etc.) são hardcoded. Deseja que eu crie uma tabela `categories` no Supabase para que sejam editáveis pelo usuário, ou prefere manter fixas no código?

> [!IMPORTANT]
> **2. Multi-usuário?** Com Supabase Auth, cada usuário terá seu próprio login. Os dados financeiros devem ser **isolados por usuário** (cada um vê somente os seus dados via RLS)? Ou será uso apenas pessoal (single-user)?

> [!IMPORTANT]
> **3. Service Role Key para migração**: Para o script de migração de dados do SQLite → Supabase, precisarei da **Service Role Key** do Supabase (diferente da anon key), pois ela permite bypass de RLS para inserção em massa. Você pode obtê-la em **Project Settings > API > service_role key**. Sem ela, a migração respeitará RLS e precisará de um user_id associado.

> [!IMPORTANT]
> **4. Dashboard Streamlit**: O projeto simples tem integração com Streamlit para dashboard analítico externo. Deseja que repliquemos essa funcionalidade de exportação ou será descartada, já que teremos dashboard integrado no React?

---

## Proposed Changes

A implementação será dividida em **6 fases** independentes e incrementais.

---

### Fase 1 — Banco de Dados Supabase (SQL)

Criação de todas as tabelas no Supabase, mapeando fielmente o schema do SQLite com melhorias.

#### [NEW] [supabase_schema.sql](file:///C:/Users/xpalves1997/OneDrive/06_Projetos_pessoais/financial_system_complex/supabase/supabase_schema.sql)

Script SQL completo para executar no SQL Editor do Supabase:

```sql
-- Tabelas a criar:
-- 1. accounts (contas ativas/pendentes)
--    - id (UUID, PK, auto-gen)
--    - user_id (UUID, FK → auth.users)
--    - name, category, amount, type (unico/recorrente/parcelado)
--    - total_installments, current_installment, due_date
--    - description, recurrence_id, payment_method
--    - created_at
--
-- 2. paid_accounts (contas pagas/arquivadas)
--    - Mesmos campos + payment_date, original_account_id, amount_paid, notes
--
-- 3. payment_methods (meios de pagamento customizáveis)
--    - id, user_id, name, type, created_at
--
-- 4. RLS Policies: cada usuário vê/edita somente seus registros
```

**Melhorias em relação ao SQLite:**
- IDs UUID ao invés de integers auto-incrementados
- `user_id` em todas as tabelas para isolamento multi-tenant
- Constraint `CHECK` para validar `type` (unico/recorrente/parcelado)
- Índices em `due_date`, `category`, `recurrence_id` para performance
- RLS (Row Level Security) habilitado

---

### Fase 2 — Camada de Serviço (Supabase Client)

Toda a comunicação com o Supabase isolada em módulos de serviço reutilizáveis.

#### [NEW] [supabaseService.js](file:///C:/Users/xpalves1997/OneDrive/06_Projetos_pessoais/financial_system_complex/src/lib/supabaseService.js)

Funções de acesso ao banco:

| Função | Descrição |
|--------|-----------|
| `getAccountsByMonth(month)` | Busca contas ativas filtradas por mês |
| `getAllAccounts()` | Busca todas as contas ativas |
| `createAccount(data)` | Cria conta (única, recorrente ou parcelada com múltiplos registros) |
| `updateAccount(id, data)` | Atualiza conta (com suporte a update_all via recurrence_id) |
| `deleteAccount(id)` | Exclui conta ativa |
| `payAccount(accountId, paymentData)` | Move conta para paid_accounts + delete de accounts |
| `getPaidAccountsByMonth(month)` | Busca contas pagas filtradas por mês |
| `getAllPaidAccounts()` | Busca todas as contas pagas |
| `deletePaidAccount(id)` | Exclui conta paga |
| `getDashboardSummary(month)` | Calcula totais (mês, pago, pendente, atrasadas) |
| `getHistoryChartData()` | Dados para gráfico de fluxo de caixa (12 meses) |
| `getCategoryBreakdown(month)` | Dados para gráfico de categorias |
| `getPaymentMethods()` | Lista meios de pagamento |
| `createPaymentMethod(data)` | Cria meio de pagamento |
| `updatePaymentMethod(id, data)` | Atualiza meio de pagamento |
| `deletePaymentMethod(id)` | Exclui meio de pagamento |

---

### Fase 3 — Componentes React (Core do Sistema)

Refatoração completa da UI, transformando o rascunho atual em sistema profissional.

#### [MODIFY] [App.jsx](file:///C:/Users/xpalves1997/OneDrive/06_Projetos_pessoais/financial_system_complex/src/App.jsx)
- Adicionar sistema de roteamento interno (state-based, sem react-router)
- Gerenciar `currentPage` e `currentMonth` como estado global
- Prover contexto de autenticação

#### [NEW] [Sidebar.jsx](file:///C:/Users/xpalves1997/OneDrive/06_Projetos_pessoais/financial_system_complex/src/components/Sidebar.jsx)
- Navegação lateral com ícones e labels
- Páginas: Home, Contas, Parcelamentos, Pagas, Meios de Pagamento
- Indicador de mês atual no footer
- Responsivo (colapsável em mobile)

#### [MODIFY] [Dashboard.jsx](file:///C:/Users/xpalves1997/OneDrive/06_Projetos_pessoais/financial_system_complex/src/components/Dashboard.jsx)
- **Substituir dados mockados por dados reais do Supabase**
- 4 cards de resumo: Total do Mês, Pago, Pendente, Atrasadas
- Barra de progresso de pagamento
- Lista de contas do mês com filtros (Todas, Pendentes, Pagas, Atrasadas)
- Gráfico donut de gastos por categoria (Recharts)
- Navegação mensal (← mês →)

#### [NEW] [AccountsPage.jsx](file:///C:/Users/xpalves1997/OneDrive/06_Projetos_pessoais/financial_system_complex/src/components/AccountsPage.jsx)
- Tabela completa de contas agrupadas por mês
- Busca por nome
- Filtros por categoria e status
- Edição inline de campos (nome, valor, data, categoria)
- Botão "Pagar" e "Excluir" por linha
- Totais por grupo mensal

#### [NEW] [InstallmentsPage.jsx](file:///C:/Users/xpalves1997/OneDrive/06_Projetos_pessoais/financial_system_complex/src/components/InstallmentsPage.jsx)
- Parcelamentos agrupados por `recurrence_id`
- Card por compra parcelada com progresso (X/Y parcelas pagas)
- Tabela interna com cada parcela, vencimento, valor e status
- Ações de editar/pagar/excluir por parcela

#### [NEW] [PaidAccountsPage.jsx](file:///C:/Users/xpalves1997/OneDrive/06_Projetos_pessoais/financial_system_complex/src/components/PaidAccountsPage.jsx)
- Histórico de contas pagas agrupadas por mês
- Tabela com: Vencimento, Data Pagamento, Nome, Valor Original, Valor Pago, Categoria, Forma Pgto, Justificativa
- Total pago por mês no footer da tabela

#### [NEW] [PaymentMethodsPage.jsx](file:///C:/Users/xpalves1997/OneDrive/06_Projetos_pessoais/financial_system_complex/src/components/PaymentMethodsPage.jsx)
- Tabela de meios de pagamento com nome, tipo e ações (editar/excluir)
- Modal para criar/editar

#### [NEW] [AccountModal.jsx](file:///C:/Users/xpalves1997/OneDrive/06_Projetos_pessoais/financial_system_complex/src/components/AccountModal.jsx)
- Modal reutilizável para criar/editar contas
- Campos: nome, categoria, forma de pagamento, valor, data vencimento
- Tipo de pagamento (único/parcelado/recorrente) com campos dinâmicos
- Cálculo automático de valor da parcela
- Suporte a "atualizar todos futuros" em recorrências

#### [NEW] [PaymentModal.jsx](file:///C:/Users/xpalves1997/OneDrive/06_Projetos_pessoais/financial_system_complex/src/components/PaymentModal.jsx)
- Modal para registrar pagamento
- Campos: valor pago (editável), data do pagamento, forma de pagamento, justificativa
- Exibe info da conta original

#### [NEW] [Toast.jsx](file:///C:/Users/xpalves1997/OneDrive/06_Projetos_pessoais/financial_system_complex/src/components/Toast.jsx)
- Sistema de notificações toast (sucesso/erro)
- Auto-dismiss com animação

---

### Fase 4 — Design System & Estilização

#### [MODIFY] [index.css](file:///C:/Users/xpalves1997/OneDrive/06_Projetos_pessoais/financial_system_complex/src/index.css)

Refatoração completa do CSS com design system profissional:

| Aspecto | Implementação |
|---------|--------------|
| **Cores** | Paleta dark-mode premium com tons de slate/indigo (já existente, expandir) |
| **Tipografia** | Inter (já configurado) + pesos 300-800 |
| **Layout** | Sidebar + main content, grid responsivo |
| **Cards** | Glassmorphism com `backdrop-filter: blur()` + bordas vítreas |
| **Tabelas** | Estilização premium com hover states, zebra striping sutil |
| **Modais** | Overlay + slide-in com animação `cubic-bezier` |
| **Botões** | Variantes (primary, success, danger, ghost) com hover/active states |
| **Inputs/Selects** | Estilo glass com focus ring animado |
| **Progress bar** | Gradiente animado verde |
| **Status badges** | Cores semânticas (verde=pago, amarelo=pendente, vermelho=atrasado) |
| **Responsividade** | Mobile-first com sidebar colapsável + stacked layout |
| **Animações** | Entrada de componentes com `@keyframes fadeIn`, hover com `translateY` |

---

### Fase 5 — Script de Migração de Dados

#### [NEW] [migrate_to_supabase.mjs](file:///C:/Users/xpalves1997/OneDrive/06_Projetos_pessoais/financial_system_complex/supabase/migrate_to_supabase.mjs)

Script Node.js para migrar dados do SQLite (`finance.db`) para o Supabase:

1. Lê o arquivo `finance.db` do projeto simples usando `better-sqlite3`
2. Para cada tabela (`accounts`, `paid_accounts`, `payment_methods`):
   - Mapeia os campos para o novo schema (incluindo `user_id`)
   - Insere em lote no Supabase via API REST
3. Validação: conta registros inseridos vs originais
4. **Executar uma única vez** após criar as tabelas no Supabase

---

### Fase 6 — Gráficos com Recharts

#### [NEW] [charts/CashFlowChart.jsx](file:///C:/Users/xpalves1997/OneDrive/06_Projetos_pessoais/financial_system_complex/src/components/charts/CashFlowChart.jsx)
- Substitui o gráfico Plotly do projeto simples
- `BarChart` (projetado) + `AreaChart` (realizado) sobrepostos
- Timeline de 12 meses (6 passados + 6 futuros)
- Formatação em R$ BRL

#### [NEW] [charts/CategoryDonutChart.jsx](file:///C:/Users/xpalves1997/OneDrive/06_Projetos_pessoais/financial_system_complex/src/components/charts/CategoryDonutChart.jsx)
- `PieChart` donut com total no centro
- Legenda customizada
- Cores por categoria

---

## 📁 Estrutura Final do Projeto

```
financial_system_complex/
├── .env
├── index.html
├── package.json
├── vite.config.js
├── supabase/
│   ├── supabase_schema.sql          ← SQL para criar tabelas no Supabase
│   └── migrate_to_supabase.mjs      ← Script de migração (one-shot)
└── src/
    ├── main.jsx
    ├── App.jsx                       ← Roteamento + Auth guard
    ├── index.css                     ← Design system completo
    ├── lib/
    │   ├── supabase.js               ← Cliente Supabase (existente)
    │   └── supabaseService.js        ← Camada de serviço (CRUD)
    └── components/
        ├── Auth.jsx                  ← Login/Signup (existente, ajustes leves)
        ├── Sidebar.jsx               ← Navegação lateral
        ├── Dashboard.jsx             ← Home com dados reais
        ├── AccountsPage.jsx          ← Listagem/gestão de contas
        ├── InstallmentsPage.jsx      ← Parcelamentos agrupados
        ├── PaidAccountsPage.jsx      ← Histórico de pagas
        ├── PaymentMethodsPage.jsx    ← Gestão de meios de pagamento
        ├── AccountModal.jsx          ← Modal criar/editar conta
        ├── PaymentModal.jsx          ← Modal registrar pagamento
        ├── Toast.jsx                 ← Notificações
        └── charts/
            ├── CashFlowChart.jsx     ← Fluxo de caixa 12 meses
            └── CategoryDonutChart.jsx ← Donut por categoria
```

---

## Verification Plan

### Automated Tests
- `npm run build` — verificar que o projeto compila sem erros
- `npm run lint` — verificar padrões de código

### Manual Verification
1. **Auth**: Testar login/signup/logout via UI
2. **CRUD Contas**: Criar conta única, parcelada e recorrente → verificar no Supabase Table Editor
3. **Pagamento**: Pagar uma conta → verificar que moveu para `paid_accounts`
4. **Dashboard**: Verificar que cards, progresso e gráficos refletem dados reais
5. **Parcelamentos**: Verificar agrupamento por compra, progresso X/Y
6. **Migração**: Executar script → comparar contagem de registros SQLite vs Supabase
7. **Responsividade**: Testar em viewport mobile (< 768px)
8. **RLS**: Verificar que um usuário não consegue ver dados de outro (se multi-user)
