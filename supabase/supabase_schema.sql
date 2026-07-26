-- ============================================================
-- FINANCIAL SYSTEM — SUPABASE SCHEMA
-- Execute este script inteiro no SQL Editor do Supabase
-- (Dashboard > SQL Editor > New Query > Cole tudo > Run)
-- ============================================================

-- ────────────────────────────────────────────────────────────
-- 1. TABELA: categories (categorias editáveis por usuário)
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.categories (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  icon TEXT DEFAULT '📦',
  color TEXT DEFAULT '#6366f1',
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (user_id, name)
);

CREATE INDEX IF NOT EXISTS idx_categories_user ON public.categories(user_id);

-- ────────────────────────────────────────────────────────────
-- 2. TABELA: payment_methods (meios de pagamento por usuário)
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.payment_methods (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  type TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE (user_id, name)
);

CREATE INDEX IF NOT EXISTS idx_payment_methods_user ON public.payment_methods(user_id);

-- ────────────────────────────────────────────────────────────
-- 3. TABELA: accounts (contas ativas / pendentes)
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.accounts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL CHECK (amount >= 0),
  type TEXT NOT NULL CHECK (type IN ('unico', 'recorrente', 'parcelado')),
  total_installments INTEGER DEFAULT 1,
  current_installment INTEGER DEFAULT 1,
  due_date DATE NOT NULL,
  description TEXT,
  recurrence_id TEXT,
  payment_method TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_accounts_user ON public.accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_accounts_due_date ON public.accounts(due_date);
CREATE INDEX IF NOT EXISTS idx_accounts_category ON public.accounts(category);
CREATE INDEX IF NOT EXISTS idx_accounts_recurrence ON public.accounts(recurrence_id);

-- ────────────────────────────────────────────────────────────
-- 4. TABELA: paid_accounts (contas pagas / arquivadas)
-- ────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.paid_accounts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  type TEXT NOT NULL,
  due_date DATE NOT NULL,
  payment_date DATE NOT NULL,
  payment_method TEXT,
  description TEXT,
  recurrence_id TEXT,
  original_account_id UUID,
  amount_paid NUMERIC(12,2),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_paid_accounts_user ON public.paid_accounts(user_id);
CREATE INDEX IF NOT EXISTS idx_paid_accounts_due_date ON public.paid_accounts(due_date);
CREATE INDEX IF NOT EXISTS idx_paid_accounts_payment_date ON public.paid_accounts(payment_date);
CREATE INDEX IF NOT EXISTS idx_paid_accounts_recurrence ON public.paid_accounts(recurrence_id);

-- ============================================================
-- 5. ROW LEVEL SECURITY (RLS)
-- Cada usuário vê/edita SOMENTE seus próprios dados
-- ============================================================

-- categories
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own categories"
  ON public.categories FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own categories"
  ON public.categories FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own categories"
  ON public.categories FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own categories"
  ON public.categories FOR DELETE
  USING (auth.uid() = user_id);

-- payment_methods
ALTER TABLE public.payment_methods ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own payment_methods"
  ON public.payment_methods FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own payment_methods"
  ON public.payment_methods FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own payment_methods"
  ON public.payment_methods FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own payment_methods"
  ON public.payment_methods FOR DELETE
  USING (auth.uid() = user_id);

-- accounts
ALTER TABLE public.accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own accounts"
  ON public.accounts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own accounts"
  ON public.accounts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own accounts"
  ON public.accounts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own accounts"
  ON public.accounts FOR DELETE
  USING (auth.uid() = user_id);

-- paid_accounts
ALTER TABLE public.paid_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own paid_accounts"
  ON public.paid_accounts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own paid_accounts"
  ON public.paid_accounts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own paid_accounts"
  ON public.paid_accounts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own paid_accounts"
  ON public.paid_accounts FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================================
-- 6. SEED: Categorias e Meios Padrão para Novos Usuários
-- ============================================================
-- Função que cria registros padrão no cadastro
CREATE OR REPLACE FUNCTION public.handle_new_user_setup()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.categories (user_id, name, icon, color) VALUES
    (NEW.id, 'Moradia',      '🏠', '#6366f1'),
    (NEW.id, 'Alimentação',  '🍽️', '#f59e0b'),
    (NEW.id, 'Transporte',   '🚗', '#10b981'),
    (NEW.id, 'Saúde',        '🏥', '#ef4444'),
    (NEW.id, 'Educação',     '📚', '#8b5cf6'),
    (NEW.id, 'Lazer',        '🎮', '#ec4899'),
    (NEW.id, 'Serviços',     '⚡', '#06b6d4'),
    (NEW.id, 'Outros',       '📦', '#94a3b8')
  ON CONFLICT (user_id, name) DO NOTHING;

  INSERT INTO public.payment_methods (user_id, name, type) VALUES
    (NEW.id, 'Dinheiro', 'Dinheiro'),
    (NEW.id, 'Débito',   'Cartão de Débito'),
    (NEW.id, 'AMEX',     'Cartão de Crédito'),
    (NEW.id, 'PIX',      'Pix'),
    (NEW.id, 'Boleto',   'Outros')
  ON CONFLICT (user_id, name) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger: executa automaticamente no auth.users
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_setup();
