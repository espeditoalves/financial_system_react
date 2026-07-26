import { useState } from 'react'

export default function InstallmentsPage({
  accounts = [],
  paidAccounts = [],
  onPayAccount,
  onEditAccount,
  onDeleteAccount, // onDeleteAccount(id, isPaid)
  onOpenNewAccountModal
}) {
  const formatCurrency = (val) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0)
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return ''
    const [y, m, d] = dateStr.split('-')
    return new Date(y, m - 1, d).toLocaleDateString('pt-BR')
  }

  const today = new Date().toISOString().slice(0, 10)

  // Junta as contas parceladas ativas e pagas
  const parceladosActive = accounts.filter(a => a.type === 'parcelado').map(a => ({ ...a, isPaid: false }))
  const parceladosPaid = paidAccounts.filter(a => a.type === 'parcelado').map(a => ({ ...a, isPaid: true }))
  
  const allParcelados = [...parceladosActive, ...parceladosPaid]

  // Agrupa por recurrence_id
  const groups = {}
  allParcelados.forEach(acc => {
    const rid = acc.recurrence_id || 'avulso'
    if (!groups[rid]) groups[rid] = []
    groups[rid].push(acc)
  })

  const groupList = Object.values(groups)

  return (
    <div className="page active">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 className="page-title" style={{ textAlign: 'left', background: 'none', webkitTextFillColor: 'initial', color: '#fff', fontSize: '2rem', fontWeight: 800 }}>Parcelamentos</h1>
          <p className="page-subtitle" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Acompanhe e liquide suas compras parceladas</p>
        </div>
        <button className="btn btn-primary" onClick={onOpenNewAccountModal} style={{ width: 'auto', marginTop: 0 }}>
          <span>+</span> Novo Parcelamento
        </button>
      </div>

      {groupList.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '40px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '12px' }}>💳</div>
          <p style={{ color: 'var(--text-muted)' }}>Nenhum parcelamento registrado no momento.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          {groupList.map((group, idx) => {
            // Ordena as parcelas por data de vencimento
            group.sort((a, b) => a.due_date.localeCompare(b.due_date))

            // Tenta pegar o nome limpo removendo a parte "(X/Y)"
            const firstName = group[0].name.split(' (')[0]
            const totalAmount = group.reduce((sum, a) => sum + Number(a.amount), 0)
            const paidCount = group.filter(a => a.isPaid).length
            const isFullyPaid = paidCount === group.length

            return (
              <div
                key={idx}
                className="glass-panel"
                style={{
                  padding: '20px',
                  borderRadius: '20px',
                  border: isFullyPaid ? '1px solid rgba(16, 185, 129, 0.2)' : '1px solid var(--glass-border)',
                  background: isFullyPaid ? 'rgba(16, 185, 129, 0.01)' : 'var(--glass-bg)'
                }}
              >
                {/* Cabeçalho do Grupo */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px',
                  marginBottom: '16px',
                  borderBottom: '1px solid var(--glass-border)',
                  paddingBottom: '16px'
                }}>
                  <div>
                    <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#fff', margin: 0 }}>
                      {firstName}
                    </h3>
                    <p style={{ margin: '4px 0 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                      Grupo ID: {group[0].recurrence_id || 'Avulso'}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      Progresso:{' '}
                      <strong style={{ color: isFullyPaid ? 'var(--success)' : '#fff' }}>
                        {paidCount}/{group.length}
                      </strong>
                    </div>
                    <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                      Valor Total:{' '}
                      <strong style={{ color: 'var(--primary)' }}>
                        {formatCurrency(totalAmount)}
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Tabela de Parcelas */}
                <div className="table-responsive">
                  <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid var(--glass-border)', textAlign: 'left', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        <th style={{ padding: '10px 16px' }}>Parcela</th>
                        <th style={{ padding: '10px 16px' }}>Vencimento</th>
                        <th style={{ padding: '10px 16px' }}>Valor</th>
                        <th style={{ padding: '10px 16px' }}>Status</th>
                        <th style={{ padding: '10px 16px', textAlign: 'right' }}>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {group.map(acc => {
                        const instLabel = acc.name.includes('(')
                          ? acc.name.split(' (')[1].replace(')', '')
                          : '1/1'

                        let statusLabel = 'Pendente'
                        let statusClass = 'pending'

                        if (acc.isPaid) {
                          statusLabel = 'Pago'
                          statusClass = 'paid'
                        } else if (acc.due_date < today) {
                          statusLabel = 'Atrasado'
                          statusClass = 'overdue'
                        }

                        return (
                          <tr
                            key={acc.id}
                            style={{
                              borderBottom: '1px solid rgba(255,255,255,0.02)',
                              opacity: acc.isPaid ? 0.7 : 1
                            }}
                          >
                            <td style={{ padding: '12px 16px', fontWeight: 700, color: '#fff' }}>
                              {instLabel}
                            </td>
                            <td style={{ padding: '12px 16px', fontSize: '0.85rem' }}>
                              {formatDate(acc.due_date)}
                            </td>
                            <td style={{ padding: '12px 16px', fontWeight: 600, color: 'var(--primary)' }}>
                              {formatCurrency(acc.amount)}
                            </td>
                            <td style={{ padding: '12px 16px' }}>
                              <span className={`status-badge status-${statusClass}`} style={{ fontSize: '0.75rem', padding: '2px 8px' }}>
                                {statusLabel}
                              </span>
                            </td>
                            <td style={{ padding: '12px 16px', textAlign: 'right' }}>
                              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                {!acc.isPaid ? (
                                  <>
                                    <button
                                      className="btn btn-sm btn-success"
                                      onClick={() => onPayAccount(acc)}
                                      style={{ width: 'auto', padding: '4px 10px', fontSize: '0.75rem', marginTop: 0 }}
                                    >
                                      💸 Pagar
                                    </button>
                                    <button
                                      className="btn-icon"
                                      title="Editar"
                                      onClick={() => onEditAccount(acc)}
                                      style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1rem' }}
                                    >
                                      ✏️
                                    </button>
                                  </>
                                ) : null}
                                <button
                                  className="btn-icon"
                                  title="Excluir"
                                  onClick={() => onDeleteAccount(acc.id, acc.isPaid)}
                                  style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1rem' }}
                                >
                                  🗑️
                                </button>
                              </div>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
