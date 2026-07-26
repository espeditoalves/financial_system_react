import { useState, useEffect } from 'react'

export default function PaymentModal({
  isOpen,
  onClose,
  onConfirm,
  accountData = null,
  paymentMethods = []
}) {
  const [amountPaid, setAmountPaid] = useState('')
  const [paymentDate, setPaymentDate] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('')
  const [notes, setNotes] = useState('')

  useEffect(() => {
    if (accountData) {
      setAmountPaid(String(accountData.amount || ''))
      setPaymentDate(new Date().toISOString().slice(0, 10))
      setPaymentMethod(accountData.payment_method || (paymentMethods[0]?.name || ''))
      setNotes('')
    }
  }, [accountData, isOpen, paymentMethods])

  if (!isOpen || !accountData) return null

  const formatCurrency = (val) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val || 0)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const amt = parseFloat(amountPaid)
    if (isNaN(amt) || amt <= 0) return alert('Informe um valor pago válido')
    if (!paymentDate) return alert('Informe a data de pagamento')

    onConfirm(accountData.id, {
      amount_paid: amt,
      payment_date: paymentDate,
      payment_method: paymentMethod,
      notes: notes.trim()
    })
  }

  return (
    <div className="modal-overlay open" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: '400px' }}>
        <div className="modal-header">
          <h2 className="modal-title">Registrar Pagamento</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '16px' }}>
            Confirme os detalhes da liquidação da conta:
          </p>

          <div style={{
            background: 'rgba(255,255,255,0.03)',
            border: '1px solid var(--glass-border)',
            borderRadius: '12px',
            padding: '12px 16px',
            marginBottom: '20px'
          }}>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Conta</div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: '#fff', marginBottom: '6px' }}>{accountData.name}</div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Valor Original</div>
            <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--primary)' }}>{formatCurrency(accountData.amount)}</div>
          </div>

          <div className="form-group">
            <label>Valor a ser Pago (R$)</label>
            <input
              type="number"
              step="0.01"
              style={{ fontWeight: 700, color: 'var(--success)', fontSize: '1.1rem' }}
              value={amountPaid}
              onChange={(e) => setAmountPaid(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Data de Pagamento</label>
            <input
              type="date"
              value={paymentDate}
              onChange={(e) => setPaymentDate(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Forma de Pagamento</label>
            <select value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)}>
              <option value="">Nenhum</option>
              {paymentMethods.map((m) => (
                <option key={m.id} value={m.name}>
                  {m.name} ({m.type})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Justificativa / Observação</label>
            <textarea
              rows="2"
              placeholder="Ex: Pago adiantado, com desconto, juros, etc."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="modal-footer" style={{ padding: '16px 0 0 0', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <button type="button" className="btn btn-ghost" onClick={onClose} style={{ width: 'auto', marginTop: 0 }}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-success" style={{ width: 'auto', marginTop: 0 }}>
              ✅ Confirmar Pagamento
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
