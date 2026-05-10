# 💰 Sistema de Controle Financeiro

Este é um sistema de gestão financeira pessoal de alta performance, focado em uma experiência de usuário **premium** e arquitetura moderna. O projeto utiliza tecnologias de ponta para garantir segurança, velocidade e um design state-of-the-art.

## 🚀 Tecnologias Utilizadas

- **Frontend**: [React](https://reactjs.org/) + [Vite](https://vitejs.dev/) (Velocidade de desenvolvimento e performance em tempo de execução)
- **Backend (BaaS)**: [Supabase](https://supabase.com/) (Autenticação, Banco de Dados PostgreSQL e Segurança)
- **Estilização**: Vanilla CSS com variáveis modernas e **Glassmorphism**
- **Ícones/Fontes**: Google Fonts (Inter)

## ✨ Funcionalidades Implementadas

### 1. Sistema de Autenticação Robusto
- **Cadastro de Usuários**: Interface intuitiva para novos usuários, incluindo campo para Nome Completo.
- **Login Seguro**: Autenticação via e-mail e senha integrada ao Supabase Auth.
- **Gestão de Metadados**: O sistema armazena e recupera o nome do usuário diretamente dos metadados de autenticação.
- **Persistência de Sessão**: O usuário permanece logado mesmo após atualizar a página, graças ao monitoramento em tempo real do estado da sessão.

### 2. Design Premium e UI/UX
- **Dark Mode Nativo**: Interface otimizada para redução de fadiga visual com tons de azul profundo e slate.
- **Glassmorphism**: Uso de cartões translúcidos com efeitos de desfoque de fundo (`backdrop-filter`) e bordas vítreas.
- **Micro-animações**: Feedback visual em botões, inputs e transições de tela.
- **Layout Responsivo**: Preparado para se adaptar a diferentes tamanhos de tela.

### 3. Dashboard Protegida (Rascunho)
- Área restrita acessível apenas para usuários autenticados.
- Exibição personalizada de boas-vindas utilizando o nome do usuário.
- Fluxo de Logout funcional e seguro.

## 🛠️ Como rodar o projeto

1. Instale as dependências:
   ```bash
   npm install
   ```

2. Configure o arquivo `.env` com suas chaves do Supabase:
   ```env
   VITE_SUPABASE_URL=sua_url_do_supabase
   VITE_SUPABASE_ANON_KEY=sua_chave_anon_key
   ```

3. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```

## 💡 Dica para Devs Python (Ambiente Virtual)

Se você vem do Python, pode encarar a estrutura do Node.js da seguinte forma:

| Conceito | Em Python | Em Node.js |
| :--- | :--- | :--- |
| **Onde ficam as bibliotecas** | `.venv/lib/site-packages` | `node_modules` |
| **Lista de dependências** | `requirements.txt` | `package.json` |
| **Trava de versões exatas** | `pip freeze` | `package-lock.json` |
| **Instalador** | `pip install` | `npm install` |

**Nota**: Ao contrário da `venv`, você não precisa "ativar" nada no Node.js. O ambiente já é isolado por padrão na pasta `node_modules`.

---

## 📈 Próximos Passos
- [ ] Criação das tabelas de Transações (Receitas/Despesas).
- [ ] Dashboard com gráficos financeiros.
- [ ] Filtros por categorias e datas.
- [ ] Exportação de relatórios.

---
*Projeto em desenvolvimento ativo.*
