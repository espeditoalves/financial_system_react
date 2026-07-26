export default function Sidebar({ currentPage, setCurrentPage, currentMonth, user, onLogout }) {
  const formatMonth = (ym) => {
    const [y, m] = ym.split('-')
    return new Date(y, m - 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
  }

  const capitalize = (str) => {
    if (!str) return ''
    return str.charAt(0).toUpperCase() + str.slice(1)
  }

  const navItems = [
    { id: 'dashboard', label: 'Home', icon: '🏠' },
    { id: 'accounts', label: 'Contas', icon: '📋' },
    { id: 'installments', label: 'Parcelamentos', icon: '💳' },
    { id: 'paid', label: 'Pagas', icon: '✅' },
    { id: 'payment_methods', label: 'Meios de Pagamento', icon: '🏦' }
  ]

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-icon">💰</div>
        <span className="logo-text">FinançasCasa</span>
      </div>

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setCurrentPage(item.id)}
            className={`nav-item ${currentPage === item.id ? 'active' : ''}`}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              background: 'transparent',
              border: 'none',
              textAlign: 'left',
              padding: '12px 16px',
              cursor: 'pointer',
              color: currentPage === item.id ? '#fff' : 'var(--text-muted)',
              fontWeight: currentPage === item.id ? 600 : 500,
              borderRadius: '12px',
              transition: 'all 0.2s',
              gap: '12px',
              fontSize: '0.95rem'
            }}
          >
            <span className="nav-icon" style={{ fontSize: '1.2rem' }}>{item.icon}</span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer" style={{ padding: '16px', borderTop: '1px solid var(--glass-border)', marginTop: 'auto' }}>
        <div className="user-info" style={{ marginBottom: '12px', display: 'flex', flexDirection: 'column' }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#fff', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {user.user_metadata?.full_name || user.email}
          </span>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Usuário Ativo</span>
        </div>
        <div className="current-month-display" style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600, marginBottom: '12px' }}>
          📅 {capitalize(formatMonth(currentMonth))}
        </div>
        <button
          onClick={onLogout}
          className="btn btn-ghost"
          style={{
            padding: '8px 12px',
            fontSize: '0.85rem',
            width: '100%',
            marginTop: 0,
            border: '1px solid rgba(239, 68, 68, 0.2)',
            color: 'var(--error)',
            background: 'rgba(239, 68, 68, 0.05)'
          }}
        >
          Sair da Conta
        </button>
      </div>
    </aside>
  )
}
