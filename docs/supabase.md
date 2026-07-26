# Configuração do Supabase

Como provisionar o backend (banco de dados + autenticação) para este projeto.

## 1. Criar o projeto

1. Acesse [supabase.com](https://supabase.com) e crie um novo projeto.
2. Aguarde o provisionamento do banco Postgres.

> O login no painel do Supabase (inclusive via GitHub) é apenas para **administrar** o projeto. Ele não tem relação com os usuários (e-mail/senha) que fazem login dentro da aplicação — esses são gerenciados separadamente pelo Supabase Auth do próprio projeto.

## 2. Rodar o schema do banco

1. No painel, abra **SQL Editor > New Query**.
2. Copie todo o conteúdo de [`supabase/supabase_schema.sql`](../supabase/supabase_schema.sql) e cole no editor.
3. Clique em **Run**. Espera-se a mensagem `Success. No rows returned`.

Isso cria:

- **Tabelas**: `categories`, `payment_methods`, `accounts`, `paid_accounts` — todas com `user_id` referenciando `auth.users`.
- **Row Level Security (RLS)**: políticas de SELECT/INSERT/UPDATE/DELETE em cada tabela, garantindo que cada usuário só acesse os próprios dados (`auth.uid() = user_id`).
- **Trigger `on_auth_user_created`**: ao criar um novo usuário (`auth.users`), popula automaticamente categorias padrão (Moradia, Alimentação, Transporte, etc.) e meios de pagamento padrão (Dinheiro, Débito, Crédito, PIX, Boleto) para esse usuário.

Veja a arquitetura completa do modelo de dados em [architecture.md](architecture.md).

## 3. Obter as chaves da API

Em **Project Settings > API**, copie:
- **Project URL** → `VITE_SUPABASE_URL`
- **anon public key** → `VITE_SUPABASE_ANON_KEY`

Use esses valores no `.env` local (veja [setup.md](setup.md)) e nas variáveis de ambiente do deploy (veja [deployment.md](deployment.md)).

## 4. Configurações de autenticação (Authentication > Sign In / Providers)

| Opção | Recomendação |
| :--- | :--- |
| **Allow new users to sign up** | Ativado — necessário para o fluxo de "Cadastre-se" do app |
| **Confirm email** | Ativado em produção (exige clique no link de confirmação antes do primeiro login). Pode ser desativado temporariamente em ambiente de desenvolvimento/teste para agilizar a criação de contas sem depender do e-mail chegar. |

### Se um usuário ficar com `invalid_credentials` mesmo com a senha certa
Normalmente é porque a conta foi criada com **"Confirm email"** ativado e o e-mail de confirmação ainda não foi clicado. Duas opções:
1. Clicar no link enviado por e-mail.
2. Em **Authentication > Users**, abrir o usuário e confirmar manualmente — ou, se for um usuário de teste, excluí-lo e recriar a conta com a opção "Confirm email" desativada.