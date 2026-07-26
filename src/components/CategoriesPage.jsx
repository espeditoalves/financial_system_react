import { useState } from 'react'

export default function CategoriesPage({
  categories = [],
  onCreateCategory,
  onUpdateCategory,
  onDeleteCategory
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [name, setName] = useState('')
  const [icon, setIcon] = useState('📦')
  const [color, setColor] = useState('#6366f1')

  const openCreateModal = () => {
    setEditingId(null)
    setName('')
    setIcon('📦')
    setColor('#6366f1')
    setIsOpen(true)
  }

  const openEditModal = (category) => {
    setEditingId(category.id)
    setName(category.name)
    setIcon(category.icon || '📦')
    setColor(category.color || '#6366f1')
    setIsOpen(true)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!name.trim()) return alert('Informe o nome da categoria')

    if (editingId) {
      onUpdateCategory(editingId, { name: name.trim(), icon, color })
    } else {
      onCreateCategory({ name: name.trim(), icon, color })
    }
    setIsOpen(false)
  }

  return (
    <div className="page active">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h1 className="page-title" style={{ textAlign: 'left', color: '#fff', fontSize: '2rem', fontWeight: 800 }}>Categorias</h1>
          <p className="page-subtitle" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Organize suas contas por tipo de gasto</p>
        </div>
        <button className="btn btn-primary" onClick={openCreateModal} style={{ width: 'auto', marginTop: 0 }}>
          <span>+</span> Nova Categoria
        </button>
      </div>

      {categories.length === 0 ? (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '40px' }}>
          <div style={{ fontSize: '3rem', marginBottom: '12px' }}>🏷️</div>
          <p style={{ color: 'var(--text-muted)' }}>Nenhuma categoria cadastrada.</p>
        </div>
      ) : (
        <div className="glass-panel" style={{ padding: 0, overflow: 'hidden', borderRadius: '16px' }}>
          <div className="table-responsive">
            <table className="data-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--glass-border)', textAlign: 'left', background: 'rgba(255,255,255,0.01)' }}>
                  <th style={{ padding: '16px' }}>Categoria</th>
                  <th style={{ padding: '16px', textAlign: 'right' }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {categories.map(c => (
                  <tr key={c.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                    <td style={{ padding: '14px 16px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        <span
                          style={{
                            width: '32px', height: '32px', borderRadius: '9px',
                            background: `${c.color}22`, border: `1px solid ${c.color}44`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: '1.1rem', flexShrink: 0
                          }}
                        >
                          {c.icon || '📦'}
                        </span>
                        <strong style={{ color: '#fff', fontWeight: 600 }}>{c.name}</strong>
                      </div>
                    </td>
                    <td style={{ padding: '14px 16px', textAlign: 'right' }}>
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                        <button
                          className="btn-icon"
                          title="Editar"
                          onClick={() => openEditModal(c)}
                          style={{ background: 'transparent', border: 'none', cursor: 'pointer', fontSize: '1.1rem' }}
                        >
                          ✏️
                        </button>
                        <button
                          className="btn-icon"
                          title="Excluir"
                          onClick={() => onDeleteCategory(c.id)}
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

      {isOpen && (
        <div className="modal-overlay open" onClick={(e) => e.target === e.currentTarget && setIsOpen(false)}>
          <div className="modal" style={{ maxWidth: '400px' }}>
            <div className="modal-header">
              <h2 className="modal-title">{editingId ? 'Editar Categoria' : 'Nova Categoria'}</h2>
              <button className="modal-close" onClick={() => setIsOpen(false)}>✕</button>
            </div>

            <form onSubmit={handleSubmit} className="modal-body">
              <div className="form-group">
                <label>Nome</label>
                <input
                  type="text"
                  placeholder="Ex: Assinaturas"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Ícone (emoji)</label>
                  <input
                    type="text"
                    placeholder="📦"
                    value={icon}
                    maxLength={4}
                    onChange={(e) => setIcon(e.target.value)}
                  />
                </div>
                <div className="form-group">
                  <label>Cor</label>
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    style={{ padding: '4px', height: '46px', cursor: 'pointer' }}
                  />
                </div>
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
