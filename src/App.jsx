import { useState, useEffect, useCallback } from 'react'
import { supabase } from './lib/supabase'
import { supabaseService } from './lib/supabaseService'
import Auth from './components/Auth'
import Sidebar from './components/Sidebar'
import Dashboard from './components/Dashboard'
import AccountsPage from './components/AccountsPage'
import InstallmentsPage from './components/InstallmentsPage'
import PaidAccountsPage from './components/PaidAccountsPage'
import PaymentMethodsPage from './components/PaymentMethodsPage'
import CategoriesPage from './components/CategoriesPage'
import ContactPage from './components/ContactPage'
import ProfilePage from './components/ProfilePage'
import ResetPasswordPage from './components/ResetPasswordPage'
import AccountModal from './components/AccountModal'
import PaymentModal from './components/PaymentModal'
import Toast from './components/Toast'

const VALID_PAGES = ['dashboard', 'accounts', 'installments', 'paid', 'payment_methods', 'categories', 'contact', 'profile']
const CURRENT_PAGE_STORAGE_KEY = 'financeApp:currentPage'

function App() {
  const [session, setSession] = useState(null)
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false)
  const [currentPage, setCurrentPageState] = useState(() => {
    const stored = localStorage.getItem(CURRENT_PAGE_STORAGE_KEY)
    return VALID_PAGES.includes(stored) ? stored : 'dashboard'
  })
  const [currentMonth, setCurrentMonth] = useState(() => new Date().toISOString().slice(0, 7))

  // Mantém a página atual salva para sobreviver a um reload
  const setCurrentPage = useCallback((page) => {
    localStorage.setItem(CURRENT_PAGE_STORAGE_KEY, page)
    setCurrentPageState(page)
  }, [])

  // Dados do banco
  const [accounts, setAccounts] = useState([])
  const [paidAccounts, setPaidAccounts] = useState([])
  const [paymentMethods, setPaymentMethods] = useState([])
  const [categories, setCategories] = useState([])
  const [summary, setSummary] = useState({ total_month: 0, total_paid: 0, total_pending: 0, overdue_count: 0 })
  const [historyChartData, setHistoryChartData] = useState([])

  // UI Modals e Toasts
  const [toast, setToast] = useState({ message: '', type: 'success' })
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false)
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false)
  const [selectedAccountForEdit, setSelectedAccountForEdit] = useState(null)
  const [selectedAccountForPayment, setSelectedAccountForPayment] = useState(null)

  // Dispara uma notificação toast
  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
  }, [])

  // Carrega todos os dados do Supabase
  const loadData = useCallback(async () => {
    if (!session?.user) return
    try {
      const [
        allActive,
        allPaid,
        methods,
        cats,
        monthSummary,
        chartData
      ] = await Promise.all([
        supabaseService.getAccounts(),
        supabaseService.getPaidAccounts(),
        supabaseService.getPaymentMethods(),
        supabaseService.getCategories(),
        supabaseService.getDashboardSummary(currentMonth),
        supabaseService.getHistoryChartData()
      ])

      setAccounts(allActive)
      setPaidAccounts(allPaid)
      setPaymentMethods(methods)
      setCategories(cats)
      setSummary(monthSummary)
      setHistoryChartData(chartData)
    } catch (err) {
      console.error('Erro ao carregar dados:', err)
      showToast('Erro ao carregar dados do banco', 'error')
    }
  }, [session, currentMonth, showToast])

  // Escuta mudanças de sessão
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
    })

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session)
      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true)
      }
      if (!session) {
        // Limpa estados ao sair
        setAccounts([])
        setPaidAccounts([])
        setPaymentMethods([])
        setCategories([])
        setCurrentPage('dashboard')
      }
    })

    return () => subscription.unsubscribe()
  }, [])

  // Recarrega dados sempre que a sessão ou o mês corrente muda
  useEffect(() => {
    if (session) {
      loadData()
    }
  }, [session, currentMonth, loadData])

  const handleLogout = async () => {
    await supabase.auth.signOut()
    showToast('Sessão encerrada com sucesso!')
  }

  // ────────────────────────────────────────────────────────────
  // GESTÃO DE CONTAS (CRUD)
  // ────────────────────────────────────────────────────────────
  const handleOpenNewAccountModal = () => {
    setSelectedAccountForEdit(null)
    setIsAccountModalOpen(true)
  }

  const handleOpenEditAccountModal = (account) => {
    setSelectedAccountForEdit(account)
    setIsAccountModalOpen(true)
  }

  const handleSaveAccount = async (accountData) => {
    try {
      if (accountData.id) {
        // Update
        await supabaseService.updateAccount(accountData.id, accountData)
        showToast('Conta atualizada com sucesso!')
      } else {
        // Create
        await supabaseService.createAccount(accountData)
        showToast('Conta cadastrada com sucesso!')
      }
      setIsAccountModalOpen(false)
      loadData()
    } catch (err) {
      console.error(err)
      showToast(err.message || 'Erro ao salvar a conta', 'error')
    }
  }

  const handleDeleteAccount = async (id, isPaid = false) => {
    if (!window.confirm(`Tem certeza que deseja excluir esta conta ${isPaid ? 'paga' : ''}?`)) return
    try {
      if (isPaid) {
        await supabaseService.deletePaidAccount(id)
      } else {
        await supabaseService.deleteAccount(id)
      }
      showToast('Conta excluída com sucesso!')
      loadData()
    } catch (err) {
      console.error(err)
      showToast('Erro ao excluir a conta', 'error')
    }
  }

  // ────────────────────────────────────────────────────────────
  // GESTÃO DE PAGAMENTOS
  // ────────────────────────────────────────────────────────────
  const handleOpenPaymentModal = (account) => {
    setSelectedAccountForPayment(account)
    setIsPaymentModalOpen(true)
  }

  const handleConfirmPayment = async (accountId, paymentData) => {
    try {
      await supabaseService.payAccount(accountId, paymentData)
      showToast('Pagamento registrado com sucesso! Conta arquivada.')
      setIsPaymentModalOpen(false)
      loadData()
    } catch (err) {
      console.error(err)
      showToast('Erro ao registrar pagamento', 'error')
    }
  }

  // ────────────────────────────────────────────────────────────
  // MEIOS DE PAGAMENTO (CRUD)
  // ────────────────────────────────────────────────────────────
  const handleCreatePaymentMethod = async (data) => {
    try {
      await supabaseService.createPaymentMethod(data)
      showToast('Meio de pagamento criado com sucesso!')
      loadData()
    } catch (err) {
      console.error(err)
      showToast('Erro ao criar meio de pagamento', 'error')
    }
  }

  const handleUpdatePaymentMethod = async (id, data) => {
    try {
      await supabaseService.updatePaymentMethod(id, data)
      showToast('Meio de pagamento atualizado com sucesso!')
      loadData()
    } catch (err) {
      console.error(err)
      showToast('Erro ao atualizar meio de pagamento', 'error')
    }
  }

  const handleDeletePaymentMethod = async (id) => {
    if (!window.confirm('Excluir este meio de pagamento?')) return
    try {
      await supabaseService.deletePaymentMethod(id)
      showToast('Meio de pagamento excluído!')
      loadData()
    } catch (err) {
      console.error(err)
      showToast('Erro ao excluir meio de pagamento', 'error')
    }
  }

  // ────────────────────────────────────────────────────────────
  // CATEGORIAS (CRUD)
  // ────────────────────────────────────────────────────────────
  const handleCreateCategory = async (data) => {
    try {
      await supabaseService.createCategory(data)
      showToast('Categoria criada com sucesso!')
      loadData()
    } catch (err) {
      console.error(err)
      showToast(err.message || 'Erro ao criar categoria', 'error')
    }
  }

  const handleUpdateCategory = async (id, data) => {
    try {
      await supabaseService.updateCategory(id, data)
      showToast('Categoria atualizada com sucesso!')
      loadData()
    } catch (err) {
      console.error(err)
      showToast('Erro ao atualizar categoria', 'error')
    }
  }

  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Excluir esta categoria?')) return
    try {
      await supabaseService.deleteCategory(id)
      showToast('Categoria excluída!')
      loadData()
    } catch (err) {
      console.error(err)
      showToast('Erro ao excluir categoria', 'error')
    }
  }

  // ────────────────────────────────────────────────────────────
  // PERFIL DO USUÁRIO
  // ────────────────────────────────────────────────────────────
  const handleUpdateName = async (fullName) => {
    try {
      const { error } = await supabase.auth.updateUser({ data: { full_name: fullName } })
      if (error) throw error
      showToast('Nome atualizado com sucesso!')
    } catch (err) {
      console.error(err)
      showToast(err.message || 'Erro ao atualizar o nome', 'error')
    }
  }

  const handleUpdatePassword = async (password) => {
    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) throw error
      showToast('Senha atualizada com sucesso!')
    } catch (err) {
      console.error(err)
      showToast(err.message || 'Erro ao atualizar a senha', 'error')
    }
  }

  // Roteador de telas
  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return (
          <Dashboard
            user={session.user}
            currentMonth={currentMonth}
            setCurrentMonth={setCurrentMonth}
            summary={summary}
            accounts={accounts}
            paidAccounts={paidAccounts}
            historyChartData={historyChartData}
            categories={categories}
            onPayAccount={handleOpenPaymentModal}
            onDeleteAccount={handleDeleteAccount}
            onOpenNewAccountModal={handleOpenNewAccountModal}
          />
        )
      case 'accounts':
        return (
          <AccountsPage
            accounts={accounts}
            categories={categories}
            paymentMethods={paymentMethods}
            onEditAccount={handleOpenEditAccountModal}
            onPayAccount={handleOpenPaymentModal}
            onDeleteAccount={handleDeleteAccount}
            onOpenNewAccountModal={handleOpenNewAccountModal}
          />
        )
      case 'installments':
        return (
          <InstallmentsPage
            accounts={accounts}
            paidAccounts={paidAccounts}
            onPayAccount={handleOpenPaymentModal}
            onEditAccount={handleOpenEditAccountModal}
            onDeleteAccount={handleDeleteAccount}
            onOpenNewAccountModal={handleOpenNewAccountModal}
          />
        )
      case 'paid':
        return (
          <PaidAccountsPage
            paidAccounts={paidAccounts}
            onDeletePaidAccount={(id) => handleDeleteAccount(id, true)}
          />
        )
      case 'payment_methods':
        return (
          <PaymentMethodsPage
            paymentMethods={paymentMethods}
            onCreatePaymentMethod={handleCreatePaymentMethod}
            onUpdatePaymentMethod={handleUpdatePaymentMethod}
            onDeletePaymentMethod={handleDeletePaymentMethod}
          />
        )
      case 'categories':
        return (
          <CategoriesPage
            categories={categories}
            onCreateCategory={handleCreateCategory}
            onUpdateCategory={handleUpdateCategory}
            onDeleteCategory={handleDeleteCategory}
          />
        )
      case 'contact':
        return <ContactPage user={session.user} />
      case 'profile':
        return (
          <ProfilePage
            user={session.user}
            onUpdateName={handleUpdateName}
            onUpdatePassword={handleUpdatePassword}
          />
        )
      default:
        return <div style={{ padding: '24px' }}>Página não encontrada</div>
    }
  }

  if (isPasswordRecovery) {
    return <ResetPasswordPage onDone={() => setIsPasswordRecovery(false)} />
  }

  if (!session) {
    return (
      <div style={{ display: 'flex', minHeight: '100vh', width: '100vw', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
        <Auth />
      </div>
    )
  }

  return (
    <div className="app-layout" style={{ display: 'flex', minHeight: '100vh', width: '100vw' }}>
      {/* Sidebar de Navegação */}
      <Sidebar
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        currentMonth={currentMonth}
        user={session.user}
        onLogout={handleLogout}
      />

      {/* Conteúdo Principal */}
      <main className="main-content" style={{ flex: 1, padding: '24px 40px', overflowX: 'hidden' }}>
        {renderPage()}
      </main>

      {/* Modal global de criar/editar conta */}
      <AccountModal
        isOpen={isAccountModalOpen}
        onClose={() => setIsAccountModalOpen(false)}
        onSave={handleSaveAccount}
        initialData={selectedAccountForEdit}
        categories={categories}
        paymentMethods={paymentMethods}
      />

      {/* Modal global de pagamento de conta */}
      <PaymentModal
        isOpen={isPaymentModalOpen}
        onClose={() => setIsPaymentModalOpen(false)}
        onConfirm={handleConfirmPayment}
        accountData={selectedAccountForPayment}
        paymentMethods={paymentMethods}
      />

      {/* Sistema global de Toasts de notificação */}
      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />
    </div>
  )
}

export default App
