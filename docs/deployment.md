# Deploy (Vercel)

Como publicar o projeto na Vercel a partir do repositório Git.

## 1. Conectar o repositório

No painel da [Vercel](https://vercel.com), importe o repositório do GitHub deste projeto. A Vercel detecta automaticamente o framework (**Vite**).

## 2. Configurar variáveis de ambiente

O arquivo `.env` **não** é versionado (está no `.gitignore`), então as chaves precisam ser cadastradas manualmente:

1. **Project Settings > Environment Variables**.
2. Adicione, para os ambientes **Production**, **Preview** e **Development**:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`

Os valores são os mesmos do seu `.env` local — veja [supabase.md](supabase.md) para onde obtê-los.

## 3. Configurações de build

Normalmente detectadas automaticamente, mas confira em **Settings > Build & Development Settings**:

| Configuração | Valor |
| :--- | :--- |
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |
| Install Command | `npm install` |

## 4. Deploys automáticos

Com o repositório conectado, a Vercel builda automaticamente a cada `git push`:

- **Push na branch de produção** (`master`) → gera um **Production Deployment**, atualizando a URL principal.
- **Push em outra branch** ou abertura de **Pull Request** → gera um **Preview Deployment**, com URL própria, sem afetar produção.

Esse comportamento pode ser ajustado em **Project Settings > Git** (branches ignoradas, ignored build step, etc.).

## 5. Pós-deploy

Depois do primeiro deploy, acesse a URL gerada e teste o fluxo de cadastro/login. Se o Supabase estiver com **"Confirm email"** ativado (recomendado em produção), o usuário precisará confirmar o e-mail antes do primeiro login — veja [supabase.md](supabase.md).