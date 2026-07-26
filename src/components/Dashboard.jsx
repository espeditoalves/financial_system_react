import { useState, useEffect } from 'react'
import CashFlowChart from './charts/CashFlowChart'
import CategoryDonutChart from './charts/CategoryDonutChart'

export default function Dashboard({
  user,
  currentMonth,
  setCurrentMonth,
  summary,
  accounts = [],
  paidAccounts = [],
  historyChartData = [],
  categories = [],
  onPayAccount,
  onDeleteAccount,
  onOpenNewAccountModal
}) {
  const [filterTab, setFilterTab] = useState('all')

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0)
  }

  const capitalize = (str) => {
    if (!str) return ''
    return str.charAt(0).toUpperCase() + str.slice(1)
  }

  const getCategoryIcon = (catName) => {
    const cat = categories.find(c => c.name.toLowerCase() === catName.toLowerCase())
    return cat ? cat.icon : '📦'
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return ''
    const [y, m, d] = dateStr.split('-')
    return new Date(y, m - 1, d).toLocaleDateString('pt-BR')
  }

  const changeMonth = (offset) => {
    const [year, month] = currentMonth.split('-').map(Number)
    const newDate = new Date(year, month - 1 + offset, 1)
    const newYear = newDate.getFullYear()
    const newMonth = String(newDate.getMonth() + 1).padStart(2, '0')
    setCurrentMonth(`${newYear}-${newMonth}`)
  }

  const formatMonthLabel = (ym) => {
    const [y, m] = ym.split('-')
    return new Date(y, m - 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
  }

  const today = new Date().toISOString().slice(0, 10)

  // Combina contas ativas e pagas para o mês selecionado
  const activeMonthAccounts = accounts.filter(a => a.due_date.slice(0, 7) === currentMonth).map(a => ({ ...a, isPaid: false }))
  const paidMonthAccounts = paidAccounts.filter(a => a.payment_date.slice(0, 7) === currentMonth).map(a => ({ ...a, isPaid: true }))
  
  const allMonthAccounts = [...activeMonthAccounts, ...paidMonthAccounts]

  // Filtra de acordo com a aba selecionada no Dashboard
  const displayedAccounts = allMonthAccounts.filter(acc => {
    if (filterTab === 'pago') return acc.isPaid
    if (filterTab === 'pendente') return !acc.isPaid && acc.due_date >= today
    if (filterTab === 'atrasado') return !acc.isPaid && acc.due_date < today
    return true
  })

  // Agrupa gastos de paid_accounts e accounts por categoria para o Donut Chart
  const categoryMap = {}
  allMonthAccounts.forEach(acc => {
    const catName = acc.category
    const catObj = categories.find(c => c.name.toLowerCase() === catName.toLowerCase())
    const color = catObj ? catObj.color : '#6366f1'
    const icon = catObj ? catObj.icon : '📦'
    
    if (!categoryMap[catName]) {
      categoryMap[catName] = { name: catName, value: 0, color, icon }
    }
    categoryMap[catName].value += Number(acc.amount_paid || acc.amount)
  })

  const donutChartData = Object.values(categoryMap).map(c => ({
    ...c,
    value: Number(c.value.toFixed(2))
  }))

  const progressPercent = summary.total_month > 0
    ? Math.round((summary.total_paid / summary.total_month) * 100)
    : 0

  return (
    <div className="dashboard-container">
      {/* Cabeçalho */}
      <div className="glass-panel" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ textAlign: 'left', marginBottom: '4px', background: 'none', webkitTextFillColor: 'initial', color: '#fff', fontSize: '1.8rem', fontWeight: 800 }}>Dashboard Financeiro</h1>
          <p className="subtitle" style={{ margin: 0, textAlign: 'left', fontSize: '0.85rem' }}>
            Olá, {user.user_metadata?.full_name || user.email}! Acompanhe suas contas.
          </p>
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div className="month-nav" style={{ display: 'flex', alignItems: 'center', background: 'rgba(255,255,255,0.05)', borderRadius: '12px', padding: '4px 8px', border: '1px solid var(--glass-border)' }}>
            <button className="month-nav-btn" onClick={() => changeMonth(-1)} title="Mês anterior" style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', padding: '6px 12px', fontSize: '1rem', width: 'auto', marginTop: 0 }}>&#8249;</button>
            <span className="month-nav-label" style={{ fontWeight: 600, fontSize: '0.9rem', padding: '0 8px', minWidth: '110px', textAlign: 'center' }}>
              {capitalize(formatMonthLabel(currentMonth))}
            </span>
            <button className="month-nav-btn" onClick={() => changeMonth(1)} title="Próximo mês" style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', padding: '6px 12px', fontSize: '1rem', width: 'auto', marginTop: 0 }}>&#8250;</button>
          </div>
          <button className="btn btn-primary" onClick={onOpenNewAccountModal} style={{ width: 'auto', padding: '10px 18px', marginTop: 0 }}>
            + Nova Conta
          </button>
        </div>
      </div>

      {/* Grid de Resumos */}
      <div className="cards-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px' }}>
        {/* Total do Mês */}
        <div className="card card-total" style={{ display: 'flex', gap: '14px', alignItems: 'center', background: 'var(--glass-bg)', padding: '20px', borderRadius: '20px', border: '1px solid var(--glass-border)' }}>
          <div className="card-icon-wrap card-icon-blue" style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(99,102,241,0.1)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>💰</div>
          <div className="card-info">
            <span className="card-label" style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Total do Mês</span>
            <span className="card-value" style={{ display: 'block', fontSize: '1.4rem', fontWeight: 700, color: '#fff', margin: '2px 0' }}>{formatCurrency(summary.total_month)}</span>
            <span className="card-context" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{allMonthAccounts.length} contas lançadas</span>
          </div>
        </div>

        {/* Pago */}
        <div className="card card-pago" style={{ display: 'flex', gap: '14px', alignItems: 'center', background: 'var(--glass-bg)', padding: '20px', borderRadius: '20px', border: '1px solid var(--glass-border)' }}>
          <div className="card-icon-wrap card-icon-green" style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(16,185,129,0.1)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>✅</div>
          <div className="card-info">
            <span className="card-label" style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Pago</span>
            <span className="card-value" style={{ display: 'block', fontSize: '1.4rem', fontWeight: 700, color: 'var(--success)', margin: '2px 0' }}>{formatCurrency(summary.total_paid)}</span>
            <span className="card-context" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>de {formatCurrency(summary.total_month)}</span>
          </div>
        </div>

        {/* Pendente */}
        <div className="card card-pendente" style={{ display: 'flex', gap: '14px', alignItems: 'center', background: 'var(--glass-bg)', padding: '20px', borderRadius: '20px', border: '1px solid var(--glass-border)' }}>
          <div className="card-icon-wrap card-icon-yellow" style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(245,158,11,0.1)', color: '#f59e0b', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>⏳</div>
          <div className="card-info">
            <span className="card-label" style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Pendente</span>
            <span className="card-value" style={{ display: 'block', fontSize: '1.4rem', fontWeight: 700, color: '#f59e0b', margin: '2px 0' }}>{formatCurrency(summary.total_pending)}</span>
            <span className="card-context" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{activeMonthAccounts.length} pendentes</span>
          </div>
        </div>

        {/* Atrasadas */}
        <div className="card card-vencendo" style={{ display: 'flex', gap: '14px', alignItems: 'center', background: 'var(--glass-bg)', padding: '20px', borderRadius: '20px', border: '1px solid var(--glass-border)' }}>
          <div className="card-icon-wrap card-icon-red" style={{ width: '42px', height: '42px', borderRadius: '10px', background: 'rgba(239,68,68,0.1)', color: 'var(--error)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem' }}>⚠️</div>
          <div className="card-info">
            <span className="card-label" style={{ display: 'block', fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Atrasadas</span>
            <span className="card-value" style={{ display: 'block', fontSize: '1.4rem', fontWeight: 700, color: 'var(--error)', margin: '2px 0' }}>{summary.overdue_count}</span>
            <span className="card-context" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>requer atenção</span>
          </div>
        </div>
      </div>

      {/* Barra de Progresso */}
      <div className="progress-section" style={{
        background: 'var(--glass-bg)',
        border: '1px solid var(--glass-border)',
        padding: '16px 20px',
        borderRadius: '20px'
      }}>
        <div className="progress-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
          <span className="progress-title" style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Progresso de Pagamento</span>
          <span className="progress-pct-badge" style={{ background: 'rgba(16,185,129,0.15)', color: 'var(--success)', padding: '2px 8px', borderRadius: '6px', fontSize: '0.8rem', fontWeight: 700 }}>{progressPercent}%</span>
        </div>
        <div className="progress-bar-bg" style={{ height: '8px', background: 'rgba(255,255,255,0.05)', borderRadius: '4px', overflow: 'hidden', marginBottom: '6px' }}>
          <div className="progress-bar-fill" style={{ width: `${progressPercent}%`, height: '100%', background: 'linear-gradient(to right, var(--primary), var(--success))', transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1)' }}></div>
        </div>
        <div className="progress-detail" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          {formatCurrency(summary.total_paid)} pagos de {formatCurrency(summary.total_month)}
        </div>
      </div>

      {/* Grid de Gráficos */}
      <div className="charts-grid">
        {/* Gráfico de Evolução do Saldo */}
        <div className="glass-panel" style={{ height: 350, display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ marginBottom: '16px', fontWeight: 700, fontSize: '1rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Realizado vs Projetado (12 meses)</h3>
          <div style={{ flex: 1, minHeight: 0 }}>
            <CashFlowChart data={historyChartData} />
          </div>
        </div>

        {/* Gráfico de Gastos por Categoria */}
        <div className="glass-panel" style={{ height: 350, display: 'flex', flexDirection: 'column' }}>
          <h3 style={{ marginBottom: '16px', fontWeight: 700, fontSize: '1rem', textTransform: 'uppercase', color: 'var(--text-muted)' }}>Gastos por Categoria</h3>
          <div style={{ flex: 1, minHeight: 0 }}>
            <CategoryDonutChart data={donutChartData} total={summary.total_month} />
          </div>
        </div>
      </div>

      {/* Seção das Contas do Mês */}
      <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
        <div className="dashboard-main glass-panel" style={{ padding: '20px' }}>
          <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px', flexWrap: 'wrap', gap: '12px' }}>
            <h2 className="section-title" style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0, textTransform: 'uppercase', color: 'var(--text-muted)' }}>Contas do Mês</h2>
            <div className="filter-tabs" style={{ display: 'flex', gap: '8px', background: 'rgba(255,255,255,0.03)', padding: '4px', borderRadius: '10px', border: '1px solid var(--glass-border)' }}>
              <button className={`filter-tab ${filterTab === 'all' ? 'active' : ''}`} onClick={() => setFilterTab('all')} style={{ width: 'auto', padding: '6px 12px', fontSize: '0.8rem', background: filterTab === 'all' ? 'var(--primary)' : 'transparent', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', marginTop: 0 }}>Todas</button>
              <button className={`filter-tab ${filterTab === 'pendente' ? 'active' : ''}`} onClick={() => setFilterTab('pendente')} style={{ width: 'auto', padding: '6px 12px', fontSize: '0.8rem', background: filterTab === 'pendente' ? 'var(--primary)' : 'transparent', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', marginTop: 0 }}>Pendentes</button>
              <button className={`filter-tab ${filterTab === 'pago' ? 'active' : ''}`} onClick={() => setFilterTab('pago')} style={{ width: 'auto', padding: '6px 12px', fontSize: '0.8rem', background: filterTab === 'pago' ? 'var(--primary)' : 'transparent', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', marginTop: 0 }}>Pagas</button>
              <button className={`filter-tab ${filterTab === 'atrasado' ? 'active' : ''}`} onClick={() => setFilterTab('atrasado')} style={{ width: 'auto', padding: '6px 12px', fontSize: '0.8rem', background: filterTab === 'atrasado' ? 'var(--primary)' : 'transparent', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', marginTop: 0 }}>Atrasadas</button>
            </div>
          </div>

          <div className="contas-list" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {displayedAccounts.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                Nenhuma conta correspondente a esta aba neste mês.
              </div>
            ) : (
              displayedAccounts.map(acc => (
                <div
                  key={acc.id}
                  className={`conta-item ${acc.isPaid ? 'paid' : (acc.due_date < today ? 'overdue' : 'pending')}`}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '12px 16px',
                    borderRadius: '12px',
                    border: '1px solid var(--glass-border)',
                    background: 'rgba(255,255,255,0.01)',
                    transition: 'all 0.2s',
                    flexWrap: 'wrap',
                    gap: '12px'
                  }}
                >
                  <div className="conta-info" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span className="conta-icon" style={{ fontSize: '1.4rem' }}>{getCategoryIcon(acc.category)}</span>
                    <div>
                      <div className="conta-name" style={{ fontWeight: 600, color: '#fff' }}>{acc.name}</div>
                      <div className="conta-meta" style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                        Venc: {formatDate(acc.due_date)} {acc.isPaid && ` · Pago em: ${formatDate(acc.payment_date)}`} · {acc.category}
                      </div>
                    </div>
                  </div>
                  <div className="conta-actions" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div className="conta-price" style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '1rem' }}>
                      {formatCurrency(acc.isPaid ? (acc.amount_paid || acc.amount) : acc.amount)}
                    </div>
                    {acc.isPaid ? (
                      <span className="status-badge status-paid" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                        ✅ Pago
                      </span>
                    ) : (
                      <button
                        className="btn btn-sm btn-success"
                        onClick={() => onPayAccount(acc)}
                        style={{ width: 'auto', padding: '6px 12px', fontSize: '0.8rem', marginTop: 0 }}
                      >
                        Pagar
                      </button>
                    )}
                    <button
                      className="btn-icon"
                      onClick={() => onDeleteAccount(acc.id, acc.isPaid)}
                      style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1rem' }}
                    >
                      🗑️
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
