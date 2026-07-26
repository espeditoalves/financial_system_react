import { useState } from 'react'

export default function ProfilePage({ user, onUpdateName, onUpdatePassword }) {
  const [name, setName] = useState(user.user_metadata?.full_name || '')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const handleNameSubmit = (e) => {
    e.preventDefault()
    if (!name.trim()) return alert('Informe um nome')
    onUpdateName(name.trim())
  }

  const handlePasswordSubmit = (e) => {
    e.preventDefault()
    if (password.length < 6) return alert('A senha deve ter pelo menos 6 caracteres')
    if (password !== confirmPassword) return alert('As senhas não coincidem')
    onUpdatePassword(password)
    setPassword('')
    setConfirmPassword('')
  }

  return (
    <div className="page active">
      <div className="page-header" style={{ marginBottom: '24px' }}>
        <h1 className="page-title" style={{ textAlign: 'left', color: '#fff', fontSize: '2rem', fontWeight: 800 }}>Perfil</h1>
        <p className="page-subtitle" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Gerencie seu nome e sua senha de acesso</p>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '480px' }}>
        <form onSubmit={handleNameSubmit} className="glass-panel">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff', marginBottom: '16px' }}>Nome de exibição</h2>
          <div className="form-group">
            <label>Nome</label>
            <input
              type="text"
              placeholder="Seu nome"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>E-mail</label>
            <input type="email" value={user.email} disabled style={{ opacity: 0.6, cursor: 'not-allowed' }} />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: 'auto', marginTop: '16px' }}>
            Salvar nome
          </button>
        </form>

        <form onSubmit={handlePasswordSubmit} className="glass-panel">
          <h2 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#fff', marginBottom: '16px' }}>Alterar senha</h2>
          <div className="form-group">
            <label>Nova senha</label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Confirmar nova senha</label>
            <input
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: 'auto', marginTop: '16px' }}>
            Salvar senha
          </button>
        </form>
      </div>
    </div>
  )
}
