import { useState } from 'react'
import { supabase } from '../lib/supabase'
import logo from '../assets/logo.png'

export default function Auth() {
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  const handleAuth = async (e) => {
    e.preventDefault()
    setLoading(true)
    setMessage({ type: '', text: '' })

    try {
      if (isSignUp) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: username,
            },
          },
        })
        if (error) throw error
        setMessage({ type: 'success', text: 'Cadastro realizado! Verifique seu e-mail para confirmar.' })
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        })
        if (error) throw error
        setMessage({ type: 'success', text: 'Login realizado com sucesso!' })
      }
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Ocorreu um erro.' })
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = async () => {
    if (!email) {
      setMessage({ type: 'error', text: 'Digite seu e-mail acima para receber o link de redefinição.' })
      return
    }
    setLoading(true)
    setMessage({ type: '', text: '' })
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      })
      if (error) throw error
      setMessage({ type: 'success', text: 'Enviamos um link de redefinição de senha para o seu e-mail.' })
    } catch (error) {
      setMessage({ type: 'error', text: error.message || 'Não foi possível enviar o e-mail de redefinição.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="glass-panel auth-card">
      <div className="auth-brand">
        <img src={logo} alt="" className="brand-mark" />
        <span className="brand-name">FinançasCasa</span>
      </div>

      <h1>{isSignUp ? 'Criar Conta' : 'Bem-vindo de volta'}</h1>
      <p className="subtitle">
        {isSignUp
          ? 'Comece a gerenciar suas finanças hoje mesmo.'
          : 'Acesse sua conta para continuar.'}
      </p>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleAuth}>
        {isSignUp && (
          <div className="form-group">
            <label>Nome Completo</label>
            <input
              type="text"
              placeholder="Seu nome"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
        )}
        <div className="form-group">
          <label>E-mail</label>
          <input
            type="email"
            placeholder="seu@email.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label>Senha</label>
          <input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {!isSignUp && (
          <div className="auth-forgot-row">
            <span className="auth-link" onClick={handleForgotPassword}>
              Esqueceu a senha?
            </span>
          </div>
        )}

        <button type="submit" className="btn btn-primary" disabled={loading} style={{ width: '100%' }}>
          {loading ? 'Processando...' : isSignUp ? 'Cadastrar' : 'Entrar'}
        </button>
      </form>

      <div className="auth-footer">
        {isSignUp ? (
          <>
            Já tem uma conta?{' '}
            <span className="auth-link" onClick={() => setIsSignUp(false)}>
              Faça login
            </span>
          </>
        ) : (
          <>
            Não tem uma conta?{' '}
            <span className="auth-link" onClick={() => setIsSignUp(true)}>
              Cadastre-se
            </span>
          </>
        )}
      </div>
    </div>
  )
}