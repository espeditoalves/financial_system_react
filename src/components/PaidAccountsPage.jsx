import { useState } from 'react'

export default function PaidAccountsPage({ paidAccounts = [], onDeletePaidAccount }) {
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0)
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return ''
    const [y, m, d] = dateStr.split('-')
    return new Date(y, m - 1, d).toLocaleDateString('pt-BR')
  }

  const capitalize = (str) => {
    if (!str) return ''
    return str.charAt(0).toUpperCase() + str.slice(1)
  }

  const formatMonth = (ym) => {
    const [y, m] = ym.split('-')
    return new Date(y, m - 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
  }

  // Agrupa as contas pagas por mês da data de pagamento (payment_date)
  const groups = {}
  paidAccounts.forEach(acc => {
    const monthKey = acc.payment_date.slice(0, 7) // YYYY-MM
    if (!groups[monthKey]) groups[monthKey] = []
    groups[monthKey].push(acc)
  })

  // Ordena os meses de forma decrescente (mais recentes primeiro)
  const sortedMonths = Object.keys(groups).sort().reverse()

  return (
    <div className="page active">
      <div className="page-header" style={{ marginBottom: '24px' }}>
        <h1 className="page-title" style={{ textAlign: 'left', background: 'none', webkitTextFillColor: 'initial', color: '#fff', fontSize: '2rem', fontWeight: 800 }}>Contas Pagas</h1>
        <p className="page-subtitle" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Histórico completo de contas liquidadas e arquivadas</p>
      </div>

      {sortedMonths.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '40px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '12px' }}>✅</div>
          <p style={{ color: 'var(--text-muted)' }}>Nenhuma conta paga encontrada no histórico.</p>
        </div>
      ) : (
        sortedMonths.map(monthKey => {
          const monthAccounts = groups[monthKey]
          const monthTotal = monthAccounts.reduce((sum, acc) => sum + Number(acc.amount_paid || acc.amount), 0)

          return (
            <div key={monthKey} className="month-group" style={{ marginBottom: '32px' }}>
              <div className="month-group-header" style={{
                fontSize: '1.1rem',
                fontWeight: 700,
                color: '#fff',
                marginBottom: '12px'
              }}>
                ✅ {capitalize(formatMonth(monthKey))}
              </div>

              <div className="table-responsive" style={{
                background: 'var(--glass-bg)',
                border: '1px solid var(--glass-border)',
                borderRadius: '16px',
                overflow: 'hidden'
              }}>
                <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--glass-border)', textAlign: 'left', background: 'rgba(255,255,255,0.01)', fontSize: '0.85rem' }}>
                      <th style={{ padding: '16px' }}>Vencimento</th>
                      <th style={{ padding: '16px' }}>Data Pgto</th>
                      <th style={{ padding: '16px' }}>Conta</th>
                      <th style={{ padding: '16px' }}>Vl. Original</th>
                      <th style={{ padding: '16px' }}>Vl. Pago</th>
                      <th style={{ padding: '16px' }}>Categoria</th>
                      <th style={{ padding: '16px' }}>Meio Pgto</th>
                      <th style={{ padding: '16px' }}>Justificativa</th>
                      <th style={{ padding: '16px', textAlign: 'right' }}>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {monthAccounts.map(acc => {
                      const diff = Number(acc.amount_paid || acc.amount) - Number(acc.amount)
                      const isDiff = diff !== 0

                      return (
                        <tr
                          key={acc.id}
                          style={{
                            borderBottom: '1px solid rgba(255,255,255,0.02)',
                            transition: 'background 0.2s'
                          }}
                        >
                          <td style={{ padding: '14px 16px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            {formatDate(acc.due_date)}
                          </td>
                          <td style={{ padding: '14px 16px', fontSize: '0.9rem', fontWeight: 600, color: 'var(--success)' }}>
                            {formatDate(acc.payment_date)}
                          </td>
                          <td style={{ padding: '14px 16px', fontWeight: 600, color: '#fff' }}>
                            {acc.name}
                          </td>
                          <td style={{ padding: '14px 16px', fontSize: '0.85rem', color: 'var(--text-muted)', textDecoration: isDiff ? 'line-through' : 'none' }}>
                            {formatCurrency(acc.amount)}
                          </td>
                          <td style={{
                            padding: '14px 16px',
                            fontWeight: 700,
                            color: isDiff ? (diff > 0 ? 'var(--error)' : 'var(--success)') : 'inherit'
                          }}>
                            {formatCurrency(acc.amount_paid || acc.amount)}
                          </td>
                          <td style={{ padding: '14px 16px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            {acc.category}
                          </td>
                          <td style={{ padding: '14px 16px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                            {acc.payment_method || '-'}
                          </td>
                          <td style={{
                            padding: '14px 16px',
                            fontSize: '0.8rem',
                            fontStyle: 'italic',
                            color: 'var(--text-muted)',
                            maxWidth: '180px',
                            whiteSpace: 'nowrap',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                          }} title={acc.notes || ''}>
                            {acc.notes || '-'}
                          </td>
                          <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                            <button
                              className="btn-icon"
                              title="Excluir do Histórico"
                              onClick={() => onDeletePaidAccount(acc.id)}
                              style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1rem' }}
                            >
                              🗑️
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                  <tfoot>
                    <tr style={{ background: 'rgba(16, 185, 129, 0.02)', fontWeight: 700 }}>
                      <td colSpan="4" style={{ padding: '16px', textAlign: 'right', color: 'var(--text-muted)' }}>
                        TOTAL PAGO EM {formatMonth(monthKey).toUpperCase()}:
                      </td>
                      <td style={{ padding: '16px', color: 'var(--success)', fontSize: '1.1rem' }}>
                        {formatCurrency(monthTotal)}
                      </td>
                      <td colSpan="4"></td>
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
