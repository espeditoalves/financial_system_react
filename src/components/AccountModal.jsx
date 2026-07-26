import { useState, useEffect } from 'react'

export default function AccountModal({
  isOpen,
  onClose,
  onSave,
  initialData = null,
  categories = [],
  paymentMethods = []
}) {
  const [name, setName] = useState('')
  const [category, setCategory] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('')
  const [amount, setAmount] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [type, setType] = useState('unico') // unico, recorrente, parcelado
  const [installments, setInstallments] = useState('12') // Se recorrente, vira meses. Se parcelado, vira parcelas.
  const [currentInstallment, setCurrentInstallment] = useState('1')
  const [description, setDescription] = useState('')
  const [updateAll, setUpdateAll] = useState(false)

  // Preenche dados se estiver editando
  useEffect(() => {
    if (initialData) {
      setName(initialData.name || '')
      setCategory(initialData.category || (categories[0]?.name || ''))
      setPaymentMethod(initialData.payment_method || (paymentMethods[0]?.name || ''))
      setAmount(initialData.amount || '')
      setDueDate(initialData.due_date || '')
      setType(initialData.type || 'unico')
      setInstallments(String(initialData.total_installments || 1))
      setCurrentInstallment(String(initialData.current_installment || 1))
      setDescription(initialData.description || '')
      setUpdateAll(false)
    } else {
      // Limpa os campos para criação
      setName('')
      setCategory(categories[0]?.name || '')
      setPaymentMethod(paymentMethods[0]?.name || '')
      setAmount('')
      setDueDate(new Date().toISOString().slice(0, 10))
      setType('unico')
      setInstallments('12')
      setCurrentInstallment('1')
      setDescription('')
      setUpdateAll(false)
    }
  }, [initialData, isOpen, categories, paymentMethods])

  if (!isOpen) return null

  const calcInstallmentValue = () => {
    const total = parseFloat(amount) || 0
    const n = parseInt(installments) || 1
    const value = total / n
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim()) return alert('Informe o nome da conta')
    if (!amount || parseFloat(amount) <= 0) return alert('Informe um valor válido')
    if (!dueDate) return alert('Informe a data de vencimento')

    onSave({
      id: initialData?.id,
      name: name.trim(),
      category,
      payment_method: paymentMethod,
      amount: parseFloat(amount),
      due_date: dueDate,
      type,
      total_installments: type === 'unico' ? 1 : parseInt(installments) || 1,
      current_installment: type === 'parcelado' ? parseInt(currentInstallment) || 1 : 1,
      description,
      recurrence_id: initialData?.recurrence_id,
      update_all: updateAll
    })
  }

  return (
    <div className="modal-overlay open" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{ maxWidth: '500px' }}>
        <div className="modal-header">
          <h2 className="modal-title">{initialData ? 'Editar Conta' : 'Nova Conta'}</h2>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="modal-body">
          <div className="form-row">
            <div className="form-group">
              <label>Nome da Conta *</label>
              <input
                type="text"
                placeholder="Ex: Conta de Luz"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Categoria</label>
              <select value={category} onChange={(e) => setCategory(e.target.value)}>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.icon} {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Meio de Pagamento</label>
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
              <label>Valor Total (R$) *</label>
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Data de Vencimento *</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Tipo de Pagamento - Desabilitado ou Ocultado na edição se for recorrente/parcelado para simplificar, mas disponível na criação */}
          {!initialData && (
            <div className="form-group">
              <label>Tipo de Pagamento</label>
              <div className="radio-group" style={{ display: 'flex', gap: '16px', marginTop: '4px' }}>
                <label className="radio-item" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <input
                    type="radio"
                    name="tipo"
                    value="unico"
                    checked={type === 'unico'}
                    onChange={() => setType('unico')}
                  />
                  <span>Único</span>
                </label>
                <label className="radio-item" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <input
                    type="radio"
                    name="tipo"
                    value="parcelado"
                    checked={type === 'parcelado'}
                    onChange={() => setType('parcelado')}
                  />
                  <span>Parcelado</span>
                </label>
                <label className="radio-item" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <input
                    type="radio"
                    name="tipo"
                    value="recorrente"
                    checked={type === 'recorrente'}
                    onChange={() => setType('recorrente')}
                  />
                  <span>Recorrente</span>
                </label>
              </div>
            </div>
          )}

          {/* Campos condicionais baseados no Tipo */}
          {!initialData && type === 'parcelado' && (
            <div className="parcelamento-fields" style={{ animation: 'fadeIn 0.3s' }}>
              <div className="form-row">
                <div className="form-group">
                  <label>Número de Parcelas</label>
                  <input
                    type="number"
                    min="2"
                    max="120"
                    value={installments}
                    onChange={(e) => setInstallments(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Valor da Parcela</label>
                  <input
                    type="text"
                    value={calcInstallmentValue()}
                    readOnly
                    style={{ background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)' }}
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Parcela Inicial</label>
                <input
                  type="number"
                  min="1"
                  value={currentInstallment}
                  onChange={(e) => setCurrentInstallment(e.target.value)}
                />
              </div>
            </div>
          )}

          {!initialData && type === 'recorrente' && (
            <div className="recorrente-fields" style={{ animation: 'fadeIn 0.3s' }}>
              <div className="form-group">
                <label>Repetir por quantos meses?</label>
                <input
                  type="number"
                  min="1"
                  max="60"
                  value={installments}
                  onChange={(e) => setInstallments(e.target.value)}
                />
                <small style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '4px', display: 'block' }}>
                  Serão criados registros de contas independentes para cada mês.
                </small>
              </div>
            </div>
          )}

          {/* Opção de atualização em massa se for edição e possuir grupo */}
          {initialData && initialData.recurrence_id && (
            <div className="form-group" style={{ margin: '16px 0', padding: '10px', background: 'rgba(99, 102, 241, 0.05)', borderRadius: '8px', border: '1px solid rgba(99, 102, 241, 0.1)' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', margin: 0 }}>
                <input
                  type="checkbox"
                  checked={updateAll}
                  onChange={(e) => setUpdateAll(e.target.checked)}
                />
                <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--primary)' }}>
                  Atualizar todos os registros futuros desta recorrência
                </span>
              </label>
            </div>
          )}

          <div className="form-group">
            <label>Observações</label>
            <textarea
              rows="2"
              placeholder="Notas adicionais sobre a conta..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="modal-footer" style={{ padding: '16px 0 0 0', display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
            <button type="button" className="btn btn-ghost" onClick={onClose} style={{ width: 'auto', marginTop: 0 }}>
              Cancelar
            </button>
            <button type="submit" className="btn btn-primary" style={{ width: 'auto', marginTop: 0 }}>
              Salvar Conta
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
