export default function ContactPage({ user }) {
  const supportEmail = user?.email || ''
  const mailtoHref = `mailto:${supportEmail}?subject=${encodeURIComponent('Contato - FinançasCasa')}`

  return (
    <div className="page active">
      <div className="page-header" style={{ marginBottom: '24px' }}>
        <h1 className="page-title" style={{ textAlign: 'left', color: '#fff', fontSize: '2rem', fontWeight: 800 }}>Fale comigo</h1>
        <p className="page-subtitle" style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Dúvidas, sugestões ou algo quebrado? Manda um e-mail.
        </p>
      </div>

      <div className="glass-panel" style={{ maxWidth: '480px', padding: '32px' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>✉️</div>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px', lineHeight: 1.6 }}>
          Clique no botão abaixo para abrir seu cliente de e-mail com o destinatário já preenchido.
        </p>
        <a
          href={mailtoHref}
          className="btn btn-primary"
          style={{ display: 'inline-flex', width: 'auto', textDecoration: 'none' }}
        >
          Enviar e-mail
        </a>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '16px' }}>
          {supportEmail}
        </p>
      </div>
    </div>
  )
}
