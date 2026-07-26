import { useState } from 'react'

export default function AccountsPage({
  accounts = [],
  categories = [],
  paymentMethods = [],
  onEditAccount,
  onPayAccount,
  onDeleteAccount,
  onOpenNewAccountModal
}) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')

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

  const formatMonth = (ym) => {
    const [y, m] = ym.split('-')
    return new Date(y, m - 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
  }

  const today = new Date().toISOString().slice(0, 10)

  // Filtros aplicados às contas
  const filteredAccounts = accounts.filter(acc => {
    const matchesSearch = acc.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = !selectedCategory || acc.category === selectedCategory
    
    // Status das contas ativas (accounts):
    // Como estão na tabela 'accounts', elas são PENDENTES por padrão.
    // Mas podem estar atrasadas se due_date < hoje.
    const isOverdue = acc.due_date < today
    const status = isOverdue ? 'atrasado' : 'pendente'
    const matchesStatus = !selectedStatus || status === selectedStatus

    return matchesSearch && matchesCategory && matchesStatus
  })

  // Agrupamento por mês (baseado em due_date YYYY-MM)
  const grouped = {}
  filteredAccounts.forEach(acc => {
    const monthKey = acc.due_date.slice(0, 7)
    if (!grouped[monthKey]) grouped[monthKey] = []
    grouped[monthKey].push(acc)
  })

  // Ordena os meses cronologicamente
  const sortedMonths = Object.keys(grouped).sort()

  return (
    <div className="page active">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 className="page-title" style={{ textAlign: 'left', background: 'none', webkitTextFillColor: 'initial', color: '#fff', fontSize: '2rem', fontWeight: 800 }}>Contas</h1>
          <p className="page-subtitle" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Gerencie suas contas a vencer e em atraso</p>
        </div>
        <button className="btn btn-primary" onClick={onOpenNewAccountModal} style={{ width: 'auto', marginTop: 0 }}>
          <span>+</span> Nova Conta
        </button>
      </div>

      {/* Barra de Filtros */}
      <div className="search-bar" style={{
        display: 'flex',
        gap: '16px',
        marginBottom: '24px',
        flexWrap: 'wrap',
        background: 'var(--glass-bg)',
        padding: '16px',
        borderRadius: '16px',
        border: '1px solid var(--glass-border)'
      }}>
        <input
          type="text"
          className="search-input"
          placeholder="🔍 Pesquisar conta por nome..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ flex: 2, minWidth: '200px' }}
        />
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          style={{ flex: 1, minWidth: '150px' }}
        >
          <option value="">Todas as categorias</option>
          {categories.map(c => (
            <option key={c.id} value={c.name}>{c.icon} {c.name}</option>
          ))}
        </select>
        <select
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          style={{ flex: 1, minWidth: '150px' }}
        >
          <option value="">Todos os status</option>
          <option value="pendente">⏳ Pendente</option>
          <option value="atrasado">⚠️ Atrasado</option>
        </select>
      </div>

      {/* Listagem em Tabelas Agrupadas por Mês */}
      {sortedMonths.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '40px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '12px' }}>📂</div>
          <p style={{ color: 'var(--text-muted)' }}>Nenhuma conta encontrada para os filtros aplicados.</p>
        </div>
      ) : (
        sortedMonths.map(monthKey => {
          const monthAccounts = grouped[monthKey]
          const monthTotal = monthAccounts.reduce((sum, acc) => sum + Number(acc.amount), 0)

          return (
            <div key={monthKey} className="month-group" style={{ marginBottom: '32px' }}>
              <div className="month-group-header" style={{
                fontSize: '1.1rem',
                fontWeight: 700,
                color: '#fff',
                marginBottom: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <span>📅 {capitalize(formatMonth(monthKey))}</span>
                <span style={{ fontSize: '0.85rem', color: 'var(--primary)', fontWeight: 600 }}>
                  ({monthAccounts.length} {monthAccounts.length === 1 ? 'conta' : 'contas'})
                </span>
              </div>

              <div className="table-responsive" style={{
                background: 'var(--glass-bg)',
                border: '1px solid var(--glass-border)',
                borderRadius: '16px',
                overflow: 'hidden'
              }}>
                <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--glass-border)', textAlign: 'left', background: 'rgba(255,255,255,0.01)' }}>
                      <th style={{ padding: '16px' }}>Vencimento</th>
                      <th style={{ padding: '16px' }}>Conta</th>
                      <th style={{ padding: '16px' }}>Valor</th>
                      <th style={{ padding: '16px' }}>Categoria</th>
                      <th style={{ padding: '16px' }}>Meio Pgto</th>
                      <th style={{ padding: '16px' }}>Tipo</th>
                      <th style={{ padding: '16px' }}>Status</th>
                      <th style={{ padding: '16px', textAlign: 'right' }}>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {monthAccounts.map(acc => {
                      const isOverdue = acc.due_date < today
                      const statusClass = isOverdue ? 'overdue' : 'pending'
                      const statusLabel = isOverdue ? 'Atrasado' : 'Pendente'

                      return (
                        <tr
                          key={acc.id}
                          className={statusClass}
                          style={{
                            borderBottom: '1px solid rgba(255,255,255,0.04)',
                            transition: 'background 0.2s'
                          }}
                        >
                          <td style={{ padding: '14px 16px', fontSize: '0.9rem', fontWeight: 600 }}>
                            {formatDate(acc.due_date)}
                          </td>
                          <td style={{ padding: '14px 16px' }}>
                            <div className="td-conta" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span style={{ fontSize: '1.2rem' }}>{getCategoryIcon(acc.category)}</span>
                              <span style={{ fontWeight: 600, color: '#fff' }}>{acc.name}</span>
                            </div>
                          </td>
                          <td style={{ padding: '14px 16px', fontWeight: 700, color: 'var(--primary)' }}>
                            {formatCurrency(acc.amount)}
                          </td>
                          <td style={{ padding: '14px 16px', fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                            {acc.category}
                          </td>
                          <td style={{ padding: '14px 16px', fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                            {acc.payment_method || '-'}
                          </td>
                          <td style={{ padding: '14px 16px', fontSize: '0.85rem' }}>
                            <span style={{
                              padding: '4px 8px',
                              borderRadius: '6px',
                              background: 'rgba(255,255,255,0.05)',
                              color: 'var(--text-muted)',
                              fontWeight: 600,
                              textTransform: 'uppercase'
                            }}>
                              {acc.type}
                            </span>
                          </td>
                          <td style={{ padding: '14px 16px' }}>
                            <span className={`status-badge status-${statusClass}`}>
                              {statusLabel}
                            </span>
                          </td>
                          <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                            <div className="td-actions" style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                              <button
                                className="btn btn-sm btn-success"
                                onClick={() => onPayAccount(acc)}
                                style={{ width: 'auto', padding: '6px 12px', fontSize: '0.8rem', marginTop: 0 }}
                              >
                                💸 Pagar
                              </button>
                              <button
                                className="btn-icon"
                                title="Editar"
                                onClick={() => onEditAccount(acc)}
                                style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.1rem' }}
                              >
                                ✏️
                              </button>
                              <button
                                className="btn-icon"
                                title="Excluir"
                                onClick={() => onDeleteAccount(acc.id)}
                                style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.1rem' }}
                              >
                                🗑️
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                  <tfoot>
                    <tr style={{ background: 'rgba(255,255,255,0.015)', fontWeight: 700 }}>
                      <td colSpan="2" style={{ padding: '16px', textAlign: 'right', color: 'var(--text-muted)' }}>
                        TOTAL DO MÊS:
                      </td>
                      <td style={{ padding: '16px', color: 'var(--primary)', fontSize: '1.05rem' }}>
                        {formatCurrency(monthTotal)}
                      </td>
                      <td colSpan="5"></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          )
        })
      )}
    </div>
  )
}
