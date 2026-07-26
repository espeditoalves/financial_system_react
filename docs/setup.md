# Setup Local

Guia para rodar o projeto na sua máquina do zero.

## Pré-requisitos

| Ferramenta | Versão recomendada | Verificar |
| :--- | :--- | :--- |
| [Node.js](https://nodejs.org) | LTS (18+) | `node --version` |
| npm | incluso no Node.js | `npm --version` |
| Conta no [Supabase](https://supabase.com) | — | — |

## 1. Instalar dependências

```bash
npm install
```

## 2. Configurar variáveis de ambiente

Copie o arquivo de exemplo:

```bash
cp .env.example .env
```

Preencha com a URL e a anon key do seu projeto Supabase (**Project Settings > API**):

```env
VITE_SUPABASE_URL=https://seu-subdominio.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anonima-aqui
```

Se ainda não tiver um projeto Supabase configurado, siga [supabase.md](supabase.md) primeiro.

## 3. Rodar o servidor de desenvolvimento

```bash
npm run dev
```

Acesse `http://localhost:5173`. Clique em **"Cadastre-se"** para criar sua conta (e-mail/senha) — esse login é interno da aplicação e independente da conta que você usa para acessar o painel do Supabase.

## Scripts disponíveis

| Comando | Descrição |
| :--- | :--- |
| `npm run dev` | Sobe o servidor de desenvolvimento (Vite) |
| `npm run build` | Gera o build de produção em `dist/` |
| `npm run preview` | Serve o build de produção localmente |
| `npm run lint` | Roda o ESLint |

## Troubleshooting

| Problema | Causa | Solução |
| :--- | :--- | :--- |
| `npm : termo não reconhecido` (PowerShell) | Node.js não instalado / PATH não recarregado | Instalar Node.js e abrir um novo terminal |
| `VITE_SUPABASE_URL ou VITE_SUPABASE_ANON_KEY não definidos` | Falta o `.env` | Copiar `.env.example` para `.env` e preencher as chaves |
| `invalid_credentials` ao fazer login | Usuário não cadastrado, ou e-mail não confirmado | Cadastre-se pela tela do app; veja a seção de confirmação de e-mail em [supabase.md](supabase.md) |