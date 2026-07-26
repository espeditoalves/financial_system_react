import { supabase } from './supabase'

/**
 * Retorna as datas de início e fim para um mês específico no formato YYYY-MM.
 */
function getMonthRange(monthStr) {
  // monthStr: "YYYY-MM"
  const startDate = `${monthStr}-01`
  const [year, month] = monthStr.split('-').map(Number)
  // O dia 0 do próximo mês nos dá o último dia do mês atual
  const lastDay = new Date(year, month, 0).getDate()
  const endDate = `${monthStr}-${String(lastDay).padStart(2, '0')}`
  return { startDate, endDate }
}

export const supabaseService = {
  // ────────────────────────────────────────────────────────────
  // CATEGORIAS
  // ────────────────────────────────────────────────────────────
  async getCategories() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Usuário não autenticado')

    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name')
    if (error) throw error
    return data
  },

  async createCategory({ name, icon, color }) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Usuário não autenticado')

    const { data, error } = await supabase
      .from('categories')
      .insert([{ user_id: user.id, name, icon, color }])
      .select()
    if (error) throw error
    return data[0]
  },

  async updateCategory(id, { name, icon, color }) {
    const { data, error } = await supabase
      .from('categories')
      .update({ name, icon, color })
      .eq('id', id)
      .select()
    if (error) throw error
    return data[0]
  },

  async deleteCategory(id) {
    const { error } = await supabase
      .from('categories')
      .delete()
      .eq('id', id)
    if (error) throw error
    return true
  },

  // ────────────────────────────────────────────────────────────
  // MEIOS DE PAGAMENTO
  // ────────────────────────────────────────────────────────────
  async getPaymentMethods() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Usuário não autenticado')

    const { data, error } = await supabase
      .from('payment_methods')
      .select('*')
      .order('name')
    if (error) throw error
    return data
  },

  async createPaymentMethod({ name, type }) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Usuário não autenticado')

    const { data, error } = await supabase
      .from('payment_methods')
      .insert([{ user_id: user.id, name, type }])
      .select()
    if (error) throw error
    return data[0]
  },

  async updatePaymentMethod(id, { name, type }) {
    const { data, error } = await supabase
      .from('payment_methods')
      .update({ name, type })
      .eq('id', id)
      .select()
    if (error) throw error
    return data[0]
  },

  async deletePaymentMethod(id) {
    const { error } = await supabase
      .from('payment_methods')
      .delete()
      .eq('id', id)
    if (error) throw error
    return true
  },

  // ────────────────────────────────────────────────────────────
  // CONTAS ATIVAS (ACCOUNTS)
  // ────────────────────────────────────────────────────────────
  async getAccounts(monthStr = null) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Usuário não autenticado')

    let query = supabase.from('accounts').select('*')

    if (monthStr) {
      const { startDate, endDate } = getMonthRange(monthStr)
      query = query.gte('due_date', startDate).lte('due_date', endDate)
    }

    const { data, error } = await query.order('due_date')
    if (error) throw error
    return data
  },

  async createAccount(account) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Usuário não autenticado')

    // Se for pagamento único, insere apenas um registro
    if (account.type === 'unico') {
      const { data, error } = await supabase
        .from('accounts')
        .insert([{
          user_id: user.id,
          name: account.name,
          category: account.category,
          amount: account.amount,
          type: account.type,
          total_installments: 1,
          current_installment: 1,
          due_date: account.due_date,
          description: account.description,
          payment_method: account.payment_method
        }])
        .select()
      if (error) throw error
      return data[0]
    }

    // Para recorrente ou parcelado, cria múltiplos registros
    const iterations = account.total_installments || 1
    const startDate = new Date(account.due_date + 'T12:00:00') // evita problemas de timezone
    const recurrenceId = `rec_${Date.now()}`
    const recordsToInsert = []

    for (let i = 0; i < iterations; i++) {
      const currentDate = new Date(startDate)
      currentDate.setMonth(startDate.getMonth() + i)
      const formattedDate = currentDate.toISOString().slice(0, 10)

      let amount = account.amount
      let name = account.name
      let currentInst = 1
      let totalInst = 1

      if (account.type === 'parcelado') {
        const instNum = (account.current_installment || 1) + i
        name = `${account.name} (${instNum}/${account.total_installments})`
        amount = Number((account.amount / account.total_installments).toFixed(2))
      } else if (account.type === 'recorrente') {
        totalInst = 1
        currentInst = 1
      }

      recordsToInsert.push({
        user_id: user.id,
        name,
        category: account.category,
        amount,
        type: account.type,
        total_installments: totalInst,
        current_installment: currentInst,
        due_date: formattedDate,
        description: account.description,
        recurrence_id: recurrenceId,
        payment_method: account.payment_method
      })
    }

    const { data, error } = await supabase
      .from('accounts')
      .insert(recordsToInsert)
      .select()
    if (error) throw error
    return data[0]
  },

  async updateAccount(id, accountUpdate) {
    const { update_all, ...updateData } = accountUpdate

    // 1. Busca a conta atual para pegar o recurrence_id e due_date se for update_all
    if (update_all) {
      const { data: dbAccount, error: fetchErr } = await supabase
        .from('accounts')
        .select('*')
        .eq('id', id)
        .single()
      if (fetchErr) throw fetchErr

      if (dbAccount && dbAccount.recurrence_id) {
        // Atualiza todas as contas recorrentes/parceladas do mesmo grupo do dia atual em diante
        const { error } = await supabase
          .from('accounts')
          .update({
            name: updateData.name,
            category: updateData.category,
            amount: updateData.amount,
            description: updateData.description,
            payment_method: updateData.payment_method
          })
          .eq('recurrence_id', dbAccount.recurrence_id)
          .gte('due_date', dbAccount.due_date)

        if (error) throw error
        return dbAccount
      }
    }

    // Atualização normal de um único registro
    const { data, error } = await supabase
      .from('accounts')
      .update(updateData)
      .eq('id', id)
      .select()

    if (error) throw error
    return data[0]
  },

  async deleteAccount(id) {
    const { error } = await supabase
      .from('accounts')
      .delete()
      .eq('id', id)
    if (error) throw error
    return true
  },

  // ────────────────────────────────────────────────────────────
  // CONTAS PAGAS (PAID_ACCOUNTS)
  // ────────────────────────────────────────────────────────────
  async getPaidAccounts(monthStr = null) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Usuário não autenticado')

    let query = supabase.from('paid_accounts').select('*')

    if (monthStr) {
      const { startDate, endDate } = getMonthRange(monthStr)
      // O histórico de pagamentos agrupa por data de pagamento (payment_date) ou de vencimento (due_date)?
      // No app.js antigo, agrupava pela data do pagamento: payment_date
      query = query.gte('payment_date', startDate).lte('payment_date', endDate)
    }

    const { data, error } = await query.order('payment_date', { ascending: false })
    if (error) throw error
    return data
  },

  async payAccount(accountId, paymentData) {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) throw new Error('Usuário não autenticado')

    // 1. Busca a conta ativa original
    const { data: dbAccount, error: fetchErr } = await supabase
      .from('accounts')
      .select('*')
      .eq('id', accountId)
      .single()
    
    if (fetchErr) throw fetchErr
    if (!dbAccount) throw new Error('Conta não encontrada')

    // 2. Insere na tabela de pagas
    const { error: insertErr } = await supabase
      .from('paid_accounts')
      .insert([{
        user_id: user.id,
        name: dbAccount.name,
        category: dbAccount.category,
        amount: dbAccount.amount,
        type: dbAccount.type,
        due_date: dbAccount.due_date,
        payment_date: paymentData.payment_date,
        payment_method: paymentData.payment_method,
        description: dbAccount.description,
        recurrence_id: dbAccount.recurrence_id,
        original_account_id: dbAccount.id,
        amount_paid: paymentData.amount_paid,
        notes: paymentData.notes
      }])

    if (insertErr) throw insertErr

    // 3. Remove das contas ativas
    const { error: deleteErr } = await supabase
      .from('accounts')
      .delete()
      .eq('id', accountId)

    if (deleteErr) throw deleteErr
    return true
  },

  async deletePaidAccount(id) {
    const { error } = await supabase
      .from('paid_accounts')
      .delete()
      .eq('id', id)
    if (error) throw error
    return true
  },

  // ────────────────────────────────────────────────────────────
  // DASHBOARD E GRÁFICOS
  // ────────────────────────────────────────────────────────────
  async getDashboardSummary(monthStr) {
    const active = await this.getAccounts(monthStr)
    const paid = await this.getPaidAccounts(monthStr)

    const today = new Date().toISOString().slice(0, 10)

    let totalMonth = 0
    let totalPaid = 0
    let overdueCount = 0

    // Contas ativas são não pagas (pendentes)
    active.forEach(acc => {
      totalMonth += Number(acc.amount)
      if (acc.due_date < today) {
        overdueCount++
      }
    })

    // Contas arquivadas em paid_accounts são pagas
    paid.forEach(acc => {
      totalMonth += Number(acc.amount)
      totalPaid += Number(acc.amount_paid || acc.amount)
    })

    return {
      total_month: totalMonth,
      total_paid: totalPaid,
      total_pending: totalMonth - totalPaid,
      overdue_count: overdueCount,
      activeCount: active.length,
      paidCount: paid.length
    }
  },

  async getHistoryChartData() {
    const active = await this.getAccounts()
    const paid = await this.getPaidAccounts()

    // Mapeamento de histórico por mês
    const historyData = {}
    paid.forEach(acc => {
      const month = acc.payment_date.slice(0, 7) // YYYY-MM
      historyData[month] = (historyData[month] || 0) + Number(acc.amount_paid || acc.amount)
    })

    // Mapeamento de projeção (ativo) por mês
    const projectionData = {}
    active.forEach(acc => {
      const month = acc.due_date.slice(0, 7) // YYYY-MM
      projectionData[month] = (projectionData[month] || 0) + Number(acc.amount)
    })

    // Gera timeline de 12 meses (últimos 6 meses até os próximos 6 meses)
    const today = new Date()
    const timeline = []
    for (let i = -6; i <= 6; i++) {
      const d = new Date(today.getFullYear(), today.getMonth() + i, 1)
      const y = d.getFullYear()
      const m = String(d.getMonth() + 1).padStart(2, '0')
      timeline.push(`${y}-${m}`)
    }

    const monthsPt = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"]

    return timeline.map(ym => {
      const [y, m] = ym.split('-').map(Number)
      const label = `${monthsPt[m - 1]}/${String(y).slice(2)}`
      return {
        month: ym,
        label,
        pago: historyData[ym] ? Number(historyData[ym].toFixed(2)) : 0,
        projetado: projectionData[ym] ? Number(projectionData[ym].toFixed(2)) : 0
      }
    })
  }
}
