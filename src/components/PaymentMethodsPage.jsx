import { useState } from 'react'

export default function PaymentMethodsPage({
  paymentMethods = [],
  onCreatePaymentMethod,
  onUpdatePaymentMethod,
  onDeletePaymentMethod
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [name, setName] = useState('')
  const [type, setType] = useState('Cartão de Crédito')

  const getIconForType = (typeStr) => {
    if (typeStr.includes('Crédito')) return '💳'
    if (typeStr.includes('Débito')) return '💳'
    if (typeStr.includes('Conta')) return '🏦'
    if (typeStr.includes('Pix')) return '⚡'
    if (typeStr.includes('Dinheiro')) return '💵'
    return '💰'
  }

  const openCreateModal = () => {
    setEditingId(null)
    setName('')
    setType('Cartão de Crédito')
    setIsOpen(true)
  }

  const openEditModal = (method) => {
    setEditingId(method.id)
    setName(method.name)
    setType(method.type)
    setIsOpen(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim()) return alert('Informe o nome do meio de pagamento')

    if (editingId) {
      onUpdatePaymentMethod(editingId, { name: name.trim(), type })
    } else {
      onCreatePaymentMethod({ name: name.trim(), type })
    }
    setIsOpen(false)
  }

  return (
    <div className="page active">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 className="page-title" style={{ textAlign: 'left', background: 'none', webkitTextFillColor: 'initial', color: '#fff', fontSize: '2rem', fontWeight: 800 }}>Meios de Pagamento</h1>
          <p className="page-subtitle" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Gerencie suas contas bancárias, cartões de crédito/débito e carteiras</p>
        </div>
        <button className="btn btn-primary" onClick={openCreateModal} style={{ width: 'auto', marginTop: 0 }}>
          <span>+</span> Novo Meio
        </button>
      </div>

      {paymentMethods.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '40px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '12px' }}>💳</div>
          <p style={{ color: 'var(--text-muted)' }}>Nenhum meio de pagamento cadastrado.</p>
        </div>
      ) : (
        <div className="glass-panel" style={{ padding: 0, overflow: 'hidden', borderRadius: '16px' }}>
          <div className="table-responsive">
            <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--glass-border)', textAlign: 'left', background: 'rgba(255,255,255,0.01)' }}>
                  <th style={{ padding: '16px' }}>Meio de Pagamento</th>
                  <th style={{ padding: '16px' }}>Tipo</th>
                  <th style={{ padding: '16px', textAlign: 'right' }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {paymentMethods.map(m => (
                  <tr key={m.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span style={{ fontSize: '1.4rem' }}>{getIconForType(m.type)}</span>
                        <strong style={{ color: '#fff', fontWeight: 600 }}>{m.name}</strong>
                      </div>
                    </td>
                    <td style={{ padding: '14px 16px', fontSize: '0.9rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                      {m.type}
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                        <button
                          className="btn-icon"
                          title="Editar"
                          onClick={() => openEditModal(m)}
                          style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.1rem' }}
                        >
                          ✏️
                        </button>
                        <button
                          className="btn-icon"
                          title="Excluir"
                          onClick={() => onDeletePaymentMethod(m.id)}
                          style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.1rem' }}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Compacto Local */}
      {isOpen && (
        <div className="modal-overlay open" onClick={(e) => e.target === e.currentTarget && setIsOpen(false)}>
          <div className="modal" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h2 className="modal-title">{editingId ? 'Editar Meio de Pagamento' : 'Novo Meio de Pagamento'}</h2>
              <button className="modal-close" onClick={() => setIsOpen(false)}>✕</button>
            </div>

            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-group">
                <label>Nome (Ex: AMEX, Itaú, Santander)</label>
                <input
                  type="text"
                  placeholder="Ex: Itaú Flex"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Tipo</label>
                <select value={type} onChange={(e) => setType(e.target.value)}>
                  <option value="Cartão de Crédito">💳 Cartão de Crédito</option>
                  <option value="Cartão de Débito">💳 Cartão de Débito</option>
                  <option value="Conta Corrente">🏦 Conta Corrente</option>
                  <option value="Pix">⚡ Pix</option>
                  <option value="Dinheiro">💵 Dinheiro</option>
                </select>
              </div>

              <div className="modal-footer" style={{ padding: '16px 0 0 0', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                <button type="button" className="btn btn-ghost" onClick={() => setIsOpen(false)} style={{ width: 'auto', marginTop: 0 }}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary" style={{ width: 'auto', marginTop: 0 }}>
                  Salvar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
