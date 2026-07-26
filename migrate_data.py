import os
import sys
import sqlite3
import requests
from dotenv import load_dotenv

# Carrega chaves do .env
load_dotenv()

SUPABASE_URL = os.getenv("VITE_SUPABASE_URL")
SUPABASE_ANON_KEY = os.getenv("VITE_SUPABASE_ANON_KEY")

if not SUPABASE_URL or not SUPABASE_ANON_KEY:
    print("❌ Erro: VITE_SUPABASE_URL ou VITE_SUPABASE_ANON_KEY não definidos no arquivo .env")
    sys.exit(1)

# Caminho padrão do banco do projeto simples
SQLITE_DB_PATH = os.path.join("..", "financial_system_simple", "data", "finance.db")

if not os.path.exists(SQLITE_DB_PATH):
    # Tenta caminho absoluto caso esteja rodando de outro diretório
    alternative_path = r"C:\Users\xpalves1997\OneDrive\06_Projetos_pessoais\financial_system_simple\data\finance.db"
    if os.path.exists(alternative_path):
        SQLITE_DB_PATH = alternative_path
    else:
        print(f"❌ Erro: Arquivo de banco de dados SQLite não encontrado em {SQLITE_DB_PATH}")
        sys.exit(1)

print("🚀 Iniciando migração de dados do SQLite para o Supabase...")
print(f"📂 Banco de dados SQLite localizado em: {SQLITE_DB_PATH}")

# Solicita dados de autenticação do usuário para respeitar RLS e isolar os dados
print("\n🔑 Digite as credenciais da sua conta do Supabase para onde migrar os dados:")
email = input("E-mail: ").strip()
password = input("Senha: ").strip()

if not email or not password:
    print("❌ Erro: E-mail e senha são obrigatórios.")
    sys.exit(1)

# Faz o login no Supabase para obter o JWT token e o UUID do usuário
print("\n🔐 Autenticando no Supabase...")
auth_url = f"{SUPABASE_URL}/auth/v1/token?grant_type=password"
auth_headers = {
    "apikey": SUPABASE_ANON_KEY,
    "Content-Type": "application/json"
}
auth_body = {
    "email": email,
    "password": password
}

try:
    auth_resp = requests.post(auth_url, json=auth_body, headers=auth_headers)
    if auth_resp.status_code != 200:
        print(f"❌ Erro na autenticação: {auth_resp.json().get('error_description', auth_resp.text)}")
        sys.exit(1)
    
    auth_data = auth_resp.json()
    access_token = auth_data.get("access_token")
    user_id = auth_data.get("user", {}).get("id")
    print(f"✅ Autenticado com sucesso! User UUID: {user_id}")

except Exception as e:
    print(f"❌ Falha de rede ao conectar com Supabase: {e}")
    sys.exit(1)

# Headers para as requisições de migração (inserção em lote)
headers = {
    "apikey": SUPABASE_ANON_KEY,
    "Authorization": f"Bearer {access_token}",
    "Content-Type": "application/json",
    "Prefer": "return=minimal"
}

# Conexão com SQLite
conn = sqlite3.connect(SQLITE_DB_PATH)
conn.row_factory = sqlite3.Row
cursor = conn.cursor()

def migrate_table(table_name, supabase_table, mapper_func):
    try:
        cursor.execute(f"SELECT * FROM {table_name}")
        rows = cursor.fetchall()
        if not rows:
            print(f"ℹ️ Tabela {table_name} vazia no SQLite. Ignorando.")
            return

        print(f"📦 Migrando {len(rows)} registros de {table_name}...")
        
        batch = []
        for row in rows:
            mapped_item = mapper_func(dict(row), user_id)
            batch.append(mapped_item)

        # Envia em lotes de 100
        batch_size = 100
        for i in range(0, len(batch), batch_size):
            chunk = batch[i:i + batch_size]
            url = f"{SUPABASE_URL}/rest/v1/{supabase_table}"
            resp = requests.post(url, json=chunk, headers=headers)
            if resp.status_code not in [200, 201]:
                print(f"⚠️ Erro ao inserir lote de {table_name}: Status {resp.status_code}")
                print(resp.text)
                return False

        print(f"✅ Tabela {table_name} migrada com sucesso!")
        return True
    except Exception as e:
        print(f"❌ Erro ao migrar {table_name}: {e}")
        return False

# ────────────────────────────────────────────────────────────
# Funções de mapeamento para cada tabela
# ────────────────────────────────────────────────────────────
def map_payment_method(row, uid):
    # SQLite: name, type
    return {
        "user_id": uid,
        "name": row["name"],
        "type": row["type"]
    }

def map_account(row, uid):
    # SQLite: name, category, amount, type, total_installments, current_installment, due_date, description, recurrence_id, payment_method, created_at
    # Formata a categoria com inicial maiúscula para bater com as categorias padrão
    category = row["category"].capitalize() if row["category"] else "Outros"
    if category == "Alimentacao":
        category = "Alimentação"
    elif category == "Saude":
        category = "Saúde"
    elif category == "Educacao":
        category = "Educação"
    elif category == "Servicos":
        category = "Serviços"

    return {
        "user_id": uid,
        "name": row["name"],
        "category": category,
        "amount": float(row["amount"]),
        "type": row["type"],
        "total_installments": int(row["total_installments"]) if row["total_installments"] else 1,
        "current_installment": int(row["current_installment"]) if row["current_installment"] else 1,
        "due_date": row["due_date"],
        "description": row["description"],
        "recurrence_id": row["recurrence_id"],
        "payment_method": row["payment_method"]
    }

def map_paid_account(row, uid):
    # SQLite: name, category, amount, type, due_date, payment_date, payment_method, description, recurrence_id, original_account_id, amount_paid, notes, created_at
    category = row["category"].capitalize() if row["category"] else "Outros"
    if category == "Alimentacao":
        category = "Alimentação"
    elif category == "Saude":
        category = "Saúde"
    elif category == "Educacao":
        category = "Educação"
    elif category == "Servicos":
        category = "Serviços"

    # Nota: original_account_id no SQLite é um integer, no Supabase é UUID. Deixamos em branco para evitar erro de cast.
    return {
        "user_id": uid,
        "name": row["name"],
        "category": category,
        "amount": float(row["amount"]),
        "type": row["type"],
        "due_date": row["due_date"],
        "payment_date": row["payment_date"],
        "payment_method": row["payment_method"],
        "description": row["description"],
        "recurrence_id": row["recurrence_id"],
        "amount_paid": float(row["amount_paid"]) if row["amount_paid"] is not None else float(row["amount"]),
        "notes": row["notes"]
    }

# Executa migrações
success = True
success = success and migrate_table("payment_methods", "payment_methods", map_payment_method)
success = success and migrate_table("accounts", "accounts", map_account)
success = success and migrate_table("paid_accounts", "paid_accounts", map_paid_account)

conn.close()

if success:
    print("\n🎉 MIGRACAO CONCLUIDA COM SUCESSO! Todos os seus dados foram migrados para o Supabase.")
else:
    print("\n⚠️ Migração concluída com alguns avisos ou erros. Por favor, verifique as mensagens acima.")
