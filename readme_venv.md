# Guia Técnico — Setup e Execução do Projeto

Guia de referência com tudo que é necessário para configurar e rodar o `financial_system_complex` do zero em uma máquina nova (Windows / PowerShell).

## Stack

- **Frontend**: React 19 + Vite
- **Backend (BaaS)**: Supabase (Auth + Postgres + RLS)
- **Gráficos**: Recharts
- **Migração de dados**: script Python (`migrate_data.py`) que traz dados de um SQLite antigo (`financial_system_simple`) para o Supabase

## Pré-requisitos

| Ferramenta | Uso | Verificar instalação |
| :--- | :--- | :--- |
| [Node.js LTS](https://nodejs.org) | Rodar o app React/Vite (`npm`) | `node --version` / `npm --version` |
| Python 3.x | Rodar o script de migração de dados (opcional) | `python --version` |
| Conta no [Supabase](https://supabase.com) | Banco de dados e autenticação | — |

> Se `npm` não for reconhecido no PowerShell (`CommandNotFoundException`), o Node.js não está instalado ou o terminal foi aberto antes da instalação — instale o Node.js e **abra um novo terminal**.

---

## 1. Configurar o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. No **SQL Editor**, rode o script [supabase/supabase_schema.sql](supabase/supabase_schema.sql). Isso cria as tabelas `categories`, `payment_methods`, `accounts`, `paid_accounts` e as políticas de RLS (cada usuário só vê os próprios dados).
3. Em **Project Settings > API**, copie a **URL** e a **anon key** do projeto.

Detalhes completos em [SUPABASE_INSTRUCTIONS.md](SUPABASE_INSTRUCTIONS.md).

## 2. Configurar variáveis de ambiente

Copie o exemplo e preencha com as chaves do passo anterior:

```powershell
Copy-Item .env.example .env
```

```env
VITE_SUPABASE_URL=https://seu-subdominio.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anonima-aqui
```

> O login com GitHub no painel do Supabase serve apenas para você administrar o projeto — não tem relação com os usuários (e-mail/senha) da aplicação.

## 3. Instalar dependências e rodar o app

```powershell
npm install
npm run dev
```

Acesse `http://localhost:5173`. Na tela inicial, clique em **"Cadastre-se"** para criar um usuário (e-mail/senha) — esse é o login usado dentro do app, independente da conta Supabase/GitHub.

### Scripts disponíveis

| Comando | Descrição |
| :--- | :--- |
| `npm run dev` | Sobe o servidor de desenvolvimento (Vite) |
| `npm run build` | Gera o build de produção em `dist/` |
| `npm run preview` | Serve o build de produção localmente |
| `npm run lint` | Roda o ESLint |

---

## 4. Ambiente Python (opcional — apenas para migrar dados antigos)

Usado somente pelo script [migrate_data.py](migrate_data.py), que copia dados de um SQLite legado (`../financial_system_simple/data/finance.db`) para o Supabase.

### Criar a venv
(somente se a pasta `venv` ainda não existir)

```powershell
python -m venv venv
```

### Ativar

```powershell
.\venv\Scripts\Activate.ps1
```

### Desativar

```powershell
deactivate
```

### Instalar dependências

```powershell
.\venv\Scripts\pip install -r requirements.txt
```

### Erro de política de execução

Se ao ativar aparecer `...cannot be loaded because running scripts is disabled...`, rode uma vez:

```powershell
Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
```

### Rodar a migração

```powershell
python migrate_data.py
```

O script vai pedir **e-mail e senha**. Use as credenciais de um usuário **já cadastrado no app** (via "Cadastre-se" no passo 3) — não a conta do Supabase/GitHub. Se aparecer `invalid_credentials`, é porque esse usuário ainda não existe ou a senha está errada; crie/confirme a conta pelo app antes de migrar.

---

## Estrutura do projeto (resumo)

```
src/
  components/      # Telas e componentes React (Auth, Dashboard, Sidebar, etc.)
  lib/
    supabase.js        # Cliente Supabase (auth)
    supabaseService.js # Chamadas às tabelas (accounts, payment_methods, etc.)
supabase/
  supabase_schema.sql  # Schema SQL (tabelas + RLS) a rodar no painel Supabase
migrate_data.py     # Script de migração SQLite -> Supabase
requirements.txt    # Dependências Python do script de migração
```

## Troubleshooting

| Problema | Causa | Solução |
| :--- | :--- | :--- |
| `npm : termo não reconhecido` | Node.js não instalado / PATH não recarregado | Instalar Node.js e abrir novo terminal |
| `running scripts is disabled` ao ativar a venv | Política de execução do PowerShell | `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned` |
| `invalid_credentials` no `migrate_data.py` | Usuário não existe no app (confundido com login GitHub/Supabase) | Cadastrar conta pela tela "Cadastre-se" do app e usar essas credenciais |
| `VITE_SUPABASE_URL ou VITE_SUPABASE_ANON_KEY não definidos` | Falta o `.env` | Copiar `.env.example` para `.env` e preencher as chaves |