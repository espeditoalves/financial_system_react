# 💰 Sistema de Controle Financeiro

Aplicação web para gestão financeira pessoal: contas a pagar (únicas, recorrentes e parceladas), histórico de pagamentos, meios de pagamento e dashboard com indicadores e gráficos — tudo isolado por usuário via autenticação e Row Level Security do Supabase.

## Stack

- **Frontend**: [React 19](https://react.dev/) + [Vite](https://vitejs.dev/)
- **Backend (BaaS)**: [Supabase](https://supabase.com/) — Postgres, Auth e Row Level Security
- **Gráficos**: [Recharts](https://recharts.org/)
- **Estilização**: CSS puro, dark mode nativo com Glassmorphism

## Funcionalidades

- Autenticação por e-mail/senha (cadastro e login) via Supabase Auth
- Dashboard mensal: total do mês, pago, pendente, contas atrasadas e gráficos (fluxo de caixa e gastos por categoria)
- CRUD completo de contas (únicas, recorrentes e parceladas)
- Registro de pagamentos com arquivamento automático em histórico
- Gestão de parcelamentos agrupados por recorrência
- CRUD de meios de pagamento e categorias
- Dados isolados por usuário via Row Level Security no Postgres

## Quick start

```bash
npm install
cp .env.example .env   # preencha com suas chaves do Supabase
npm run dev
```

Acesse `http://localhost:5173` e cadastre-se pela tela inicial.

## Documentação

| Documento | Conteúdo |
| :--- | :--- |
| [docs/setup.md](docs/setup.md) | Setup local passo a passo e troubleshooting |
| [docs/supabase.md](docs/supabase.md) | Provisionamento do Supabase: schema, RLS, autenticação |
| [docs/architecture.md](docs/architecture.md) | Stack, estrutura de pastas, modelo de dados, fluxo de autenticação |
| [docs/deployment.md](docs/deployment.md) | Deploy na Vercel e variáveis de ambiente |

## Scripts

| Comando | Descrição |
| :--- | :--- |
| `npm run dev` | Servidor de desenvolvimento |
| `npm run build` | Build de produção (`dist/`) |
| `npm run preview` | Serve o build de produção localmente |
| `npm run lint` | Roda o ESLint |