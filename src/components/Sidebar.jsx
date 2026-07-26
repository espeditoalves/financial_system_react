import { useEffect, useRef, useState } from 'react'
import logo from '../assets/logo.png'

const ICONS = {
  dashboard: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M3 11.5 12 4l9 7.5" /><path d="M5 10v9.5a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V10" /></svg>
  ),
  accounts: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M7 3h8l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z" /><path d="M9 11h6M9 15h6" /></svg>
  ),
  installments: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="7" width="14" height="10" rx="2" /><path d="M7 7V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2" /></svg>
  ),
  paid: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="m8.5 12.5 2.5 2.5 4.5-5" /></svg>
  ),
  payment_methods: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M4 21V10l8-6 8 6v11" /><path d="M9 21v-6h6v6M4 10h16" /></svg>
  ),
  categories: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.9 4.3L5 8l4 3.5L7.8 16 12 13.5 16.2 16 15 11.5l4-3.5-5.1-.7Z" /></svg>
  ),
  contact: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" /></svg>
  ),
  profile: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4" /><path d="M4 20c0-3.5 3.5-6 8-6s8 2.5 8 6" /></svg>
  ),
  gear: (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" /></svg>
  ),
}

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Home' },
  { id: 'accounts', label: 'Contas' },
  { id: 'installments', label: 'Parcelamentos' },
  { id: 'paid', label: 'Pagas' },
]

const SETTINGS_ITEMS = [
  { id: 'profile', label: 'Perfil' },
  { id: 'payment_methods', label: 'Meios de Pagamento' },
  { id: 'categories', label: 'Categorias' },
  { id: 'contact', label: 'Fale comigo' },
]

export default function Sidebar({ currentPage, setCurrentPage, currentMonth, user, onLogout }) {
  const [gearOpen, setGearOpen] = useState(false)
  const gearRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (gearRef.current && !gearRef.current.contains(e.target)) {
        setGearOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const formatMonth = (ym) => {
    const [y, m] = ym.split('-')
    return new Date(y, m - 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
  }

  const capitalize = (str) => {
    if (!str) return ''
    return str.charAt(0).toUpperCase() + str.slice(1)
  }

  const displayName = user.user_metadata?.full_name || user.email
  const initial = displayName.charAt(0).toUpperCase()

  const goTo = (page) => {
    setCurrentPage(page)
    setGearOpen(false)
  }

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <img src={logo} alt="" className="brand-mark" />
        <span className="logo-text">FinançasCasa</span>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => setCurrentPage(item.id)}
            className={`nav-item ${currentPage === item.id ? 'active' : ''}`}
          >
            {ICONS[item.id]}
            <span>{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="sidebar-footer" ref={gearRef}>
        <div className="sidebar-account">
          <span className="avatar">{initial}</span>
          <div className="account-info">
            <div className="account-name">{displayName}</div>
            <div className="account-month">📅 {capitalize(formatMonth(currentMonth))}</div>
          </div>
          <button
            className={`gear-btn ${gearOpen ? 'open' : ''}`}
            onClick={() => setGearOpen((v) => !v)}
            title="Configurações"
            aria-label="Configurações"
          >
            {ICONS.gear}
          </button>

          {gearOpen && (
            <div className="gear-menu">
              {SETTINGS_ITEMS.map((item) => (
                <button key={item.id} className="gear-menu-item" onClick={() => goTo(item.id)}>
                  {ICONS[item.id]}
                  {item.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          onClick={onLogout}
          className="btn btn-ghost btn-sm"
          style={{ width: '100%', color: 'var(--error)', borderColor: 'rgba(239, 68, 68, 0.2)', background: 'rgba(239, 68, 68, 0.05)' }}
        >
          Sair da Conta
        </button>
      </div>
    </aside>
  )
}
