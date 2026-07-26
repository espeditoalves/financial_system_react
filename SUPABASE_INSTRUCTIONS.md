# 🛠️ Como Configurar o Supabase no seu Projeto

Siga este passo a passo simples para configurar o banco de dados no seu painel do Supabase e migrar todos os seus dados do SQLite.

---

## Passo 1 — Executar o Schema do Banco de Dados

1. Acesse o painel do [Supabase](https://supabase.com) e entre no seu projeto.
2. No menu lateral esquerdo, clique em **SQL Editor** (ícone de terminal `>_`).
3. Clique em **New Query** (ou **New Blank Query**).
4. Abra o arquivo local [supabase_schema.sql](file:///c:/Users/xpalves1997/OneDrive/06_Projetos_pessoais/financial_system_complex/supabase/supabase_schema.sql), copie todo o seu conteúdo e cole no campo de texto do editor no Supabase.
5. Clique no botão **Run** (no canto inferior direito do editor).
6. Verifique se aparece a mensagem `Success. No rows returned`.

> [!NOTE]
> Isso criará automaticamente as tabelas `categories`, `payment_methods`, `accounts` e `paid_accounts`, além de configurar a segurança Row Level Security (RLS) para que cada usuário logado veja apenas as suas próprias finanças. Também ativa um trigger que popula automaticamente categorias padrão (Moradia, Alimentação, etc.) e meios de pagamento para qualquer nova conta criada.

---

## Passo 2 — Verificar suas Credenciais de Ambiente

Abra o arquivo [.env](file:///c:/Users/xpalves1997/OneDrive/06_Projetos_pessoais/financial_system_complex/.env) e certifique-se de que a URL e a Anon Key correspondem ao seu projeto do Supabase:

```env
VITE_SUPABASE_URL=https://seu-subdominio.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anonima-aqui
```

Você pode obter essas chaves no painel do Supabase em **Project Settings** > **API**.

---

## Passo 3 — Migrar seus Dados Existentes (Opcional)

Se você quiser trazer todas as suas contas e históricos do projeto antigo para este novo banco de dados:

1. Certifique-se de ter as dependências do Python instaladas no seu ambiente. Você precisará de `requests` e `python-dotenv`:
   ```bash
   pip install requests python-dotenv
   ```
   *(Ou se estiver usando a venv do projeto simples, ative-a antes de rodar o comando)*.

2. Execute o script de migração:
   ```bash
   python migrate_data.py
   ```

3. O script solicitará seu **E-mail** e **Senha** cadastrados na tela de login da sua aplicação React. Ele usará esses dados para fazer login e associar todo o histórico do SQLite a esse usuário específico no Supabase.

---

## Passo 4 — Executar o Projeto

Agora você já pode iniciar a aplicação localmente:

1. Instale as dependências da aplicação:
   ```bash
   npm install
   ```
2. Rode o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```
3. Abra o navegador no endereço exibido (geralmente `http://localhost:5173`).
4. Cadastre uma conta (Sign Up) com e-mail e senha, ou faça login caso já tenha uma conta cadastrada.
