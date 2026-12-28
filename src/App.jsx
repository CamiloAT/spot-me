import { useCallback, useEffect } from 'react'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom'
import AppAlert from './components/AppAlert/AppAlert'
import Button from './components/Button/Button'
import EmptyState from './components/EmptyState/EmptyState'
import TopBar from './components/TopBar/TopBar'
import { useAuth } from './auth/AuthProvider'
import { useDebtors } from './hooks/useDebtors'
import DebtorDetail from './pages/DebtorDetail/DebtorDetail'
import Home from './pages/Home/Home'
import Login from './pages/Login/Login'
import NotFound from './pages/NotFound/NotFound'

const APP_TITLE = 'Spot Me · Préstamos personales'
const HOME_PATH = '/'
const debtorPath = (id) => `/debtor/${encodeURIComponent(id)}`

// App paths that make sense while signed out: the login gate and debtor deep links.
const PUBLIC_PATH_PATTERNS = [
  /^\/$/,
  /^\/debtor\/[^/]+\/?$/,
  /^\/deudor\/[^/]+\/?$/,
]

function isPublicPath(pathname) {
  return PUBLIC_PATH_PATTERNS.some((pattern) => pattern.test(pathname))
}

// Keep old hash links working by translating them into React Router paths.
function LegacyHashRedirect() {
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const match = window.location.hash.match(/^#\/(?:debtor|deudor)\/([^/]+)\/?$/)
    if (!match) return

    try {
      navigate(debtorPath(decodeURIComponent(match[1])), { replace: true })
    } catch {
      // Ignore malformed legacy links and fall back to home.
    }
  }, [location, navigate])

  return null
}

function ScrollToTop() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [pathname])

  return null
}

function HomePage({
  debtors,
  totalBalance,
  pendingCount,
  isLoading,
  loadError,
  onReload,
  onCreateDebtor,
  onAddTransaction,
}) {
  const navigate = useNavigate()

  useEffect(() => {
    document.title = APP_TITLE
  }, [])

  const openDebtor = useCallback(
    (id) => {
      navigate(debtorPath(id))
    },
    [navigate],
  )

  return (
    <Home
      debtors={debtors}
      totalBalance={totalBalance}
      pendingCount={pendingCount}
      isLoading={isLoading}
      loadError={loadError}
      onReload={onReload}
      onCreateDebtor={onCreateDebtor}
      onOpenDebtor={openDebtor}
      onAddTransaction={onAddTransaction}
    />
  )
}

function DebtorDetailStatus({ isLoading, message, onBack, onReload }) {
  return (
    <main className="page page--detail">
      <TopBar label="Cuenta" onBack={onBack} />
      {isLoading ? (
        <div role="status" aria-live="polite">
          <EmptyState
            title="Cargando deudor…"
            description="Sincronizando con la nube de Neon."
          />
        </div>
      ) : (
        <EmptyState
          title="No se pudo cargar el deudor"
          description={message}
          action={<Button onClick={onReload}>Reintentar</Button>}
        />
      )}
    </main>
  )
}

function DebtorDetailPage({
  debtors,
  isLoading,
  loadError,
  onReload,
  onUpdateDebtor,
  onDeleteDebtor,
  onAddTransaction,
  onUpdateTransaction,
  onRemoveTransaction,
}) {
  const { id } = useParams()
  const navigate = useNavigate()
  const debtor = debtors.find((item) => item.id === id)

  useEffect(() => {
    document.title = debtor ? `${debtor.name} · Spot Me` : APP_TITLE
  }, [debtor])

  const goHome = useCallback(() => {
    navigate(HOME_PATH, { replace: true })
  }, [navigate])

  const handleDeleteDebtor = useCallback(
    async (debtorId) => {
      await onDeleteDebtor(debtorId)
      navigate(HOME_PATH, { replace: true })
    },
    [navigate, onDeleteDebtor],
  )

  if (!debtor) {
    if (isLoading) {
      return <DebtorDetailStatus isLoading onBack={goHome} />
    }
    if (loadError) {
      return (
        <DebtorDetailStatus
          message={loadError}
          onBack={goHome}
          onReload={onReload}
        />
      )
    }
    return <NotFound authenticated onHome={goHome} />
  }

  return (
    <DebtorDetail
      key={debtor.id}
      debtor={debtor}
      onBack={goHome}
      onUpdateDebtor={onUpdateDebtor}
      onDeleteDebtor={handleDeleteDebtor}
      onAddTransaction={onAddTransaction}
      onUpdateTransaction={onUpdateTransaction}
      onRemoveTransaction={onRemoveTransaction}
    />
  )
}

function MissingPage() {
  const navigate = useNavigate()

  const goHome = useCallback(() => {
    navigate(HOME_PATH, { replace: true })
  }, [navigate])

  return <NotFound authenticated onHome={goHome} />
}

// Redirect the old Spanish path to the English route.
function LegacyDebtorRedirect() {
  const { id } = useParams()
  return <Navigate to={debtorPath(id ?? '')} replace />
}

function AuthenticatedApp({ userId }) {
  const {
    debtors,
    totalBalance,
    pendingCount,
    isLoading,
    loadError,
    storageError,
    reload,
    addDebtor,
    updateDebtor,
    removeDebtor,
    addTransaction,
    updateTransaction,
    removeTransaction,
  } = useDebtors(userId)

  return (
    <BrowserRouter>
      <LegacyHashRedirect />
      <ScrollToTop />
      <AppAlert>{storageError || (debtors.length > 0 ? loadError : '')}</AppAlert>

      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              debtors={debtors}
              totalBalance={totalBalance}
              pendingCount={pendingCount}
              isLoading={isLoading}
              loadError={loadError}
              onReload={reload}
              onCreateDebtor={addDebtor}
              onAddTransaction={addTransaction}
            />
          }
        />
        <Route
          path="/debtor/:id"
          element={
            <DebtorDetailPage
              debtors={debtors}
              isLoading={isLoading}
              loadError={loadError}
              onReload={reload}
              onUpdateDebtor={updateDebtor}
              onDeleteDebtor={removeDebtor}
              onAddTransaction={addTransaction}
              onUpdateTransaction={updateTransaction}
              onRemoveTransaction={removeTransaction}
            />
          }
        />
        <Route path="/deudor/:id" element={<LegacyDebtorRedirect />} />
        <Route path="*" element={<MissingPage />} />
      </Routes>
    </BrowserRouter>
  )
}

export default function App() {
  const { isConfigured, isPending, user } = useAuth()

  if (!isConfigured) return <Login status="config-missing" />
  if (isPending) return <Login status="loading" />
  if (!user) {
    return isPublicPath(window.location.pathname) ? <Login /> : <NotFound />
  }

  // Keying by user id remounts the data hook for the newly signed-in account.
  return <AuthenticatedApp key={user.id} userId={user.id} />
}
