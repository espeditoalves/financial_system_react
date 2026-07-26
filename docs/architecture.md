# Arquitetura

Visão técnica do projeto: stack, estrutura de pastas, modelo de dados e fluxo de autenticação.

## Stack

| Camada | Tecnologia |
| :--- | :--- |
| Frontend | [React 19](https://react.dev/) + [Vite](https://vitejs.dev/) |
| Backend (BaaS) | [Supabase](https://supabase.com/) — Postgres + Auth + Row Level Security |
| Gráficos | [Recharts](https://recharts.org/) |
| Estilização | CSS puro (Glassmorphism, dark mode nativo) |
| Lint | ESLint |

## Estrutura de pastas

```
src/
  components/
    Auth.jsx                # Tela de login / cadastro
    Sidebar.jsx              # Navegação lateral
    Dashboard.jsx             # Resumo do mês + gráficos
    AccountsPage.jsx           # Listagem/gestão de contas ativas
    InstallmentsPage.jsx        # Contas parceladas agrupadas
    PaidAccountsPage.jsx          # Histórico de contas pagas
    PaymentMethodsPage.jsx          # CRUD de meios de pagamento
    AccountModal.jsx                  # Modal de criar/editar conta
    PaymentModal.jsx                    # Modal de registrar pagamento
    Toast.jsx                             # Notificações globais
    charts/
      CashFlowChart.jsx                     # Fluxo de caixa (realizado vs projetado)
      CategoryDonutChart.jsx                  # Gastos por categoria
  lib/
    supabase.js       # Cliente Supabase (auth + client)
    supabaseService.js  # Camada de acesso a dados (CRUD das tabelas)
  App.jsx    # Roteamento de páginas + estado global + orquestração dos handlers
supabase/
  supabase_schema.sql  # Schema SQL (tabelas, RLS, trigger de seed)
```

`App.jsx` mantém o estado global (sessão, dados carregados, modais) e delega o roteamento entre páginas via um switch simples baseado em `currentPage` — não há biblioteca de rotas.

## Modelo de dados (Supabase / Postgres)

Todas as tabelas têm `user_id` referenciando `auth.users(id)` e RLS habilitado (`auth.uid() = user_id`), isolando os dados por usuário.

| Tabela | Propósito | Campos principais |
| :--- | :--- | :--- |
| `categories` | Categorias de gasto, editáveis por usuário | `name`, `icon`, `color` |
| `payment_methods` | Meios de pagamento do usuário | `name`, `type` |
| `accounts` | Contas ativas/pendentes (únicas, recorrentes ou parceladas) | `name`, `category`, `amount`, `type`, `total_installments`, `current_installment`, `due_date`, `recurrence_id`, `payment_method` |
| `paid_accounts` | Contas já pagas (arquivadas) | mesmos campos de `accounts` + `payment_date`, `amount_paid`, `notes` |

Quando uma conta é paga, a aplicação move o registro de `accounts` para `paid_accounts` (não existe soft-delete/flag de status).

Ao criar um novo usuário, um trigger no Postgres (`on_auth_user_created`) popula automaticamente categorias e meios de pagamento padrão — detalhes em [supabase.md](supabase.md).

## Fluxo de autenticação

1. `src/lib/supabase.js` inicializa o cliente Supabase com `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`.
2. `Auth.jsx` chama `supabase.auth.signUp` ou `supabase.auth.signInWithPassword`.
3. `App.jsx` escuta mudanças de sessão via `supabase.auth.onAuthStateChange` e `getSession()`, guardando a sessão no estado local.
4. Enquanto não há sessão, `App.jsx` renderiza somente `<Auth />`. Com sessão ativa, renderiza o layout completo (`Sidebar` + página atual) e carrega os dados do usuário (`loadData`) via `supabaseService`.
5. Todas as chamadas subsequentes ao Supabase (REST via `supabase-js`) respeitam RLS usando o JWT da sessão — cada usuário só lê/escreve suas próprias linhas.