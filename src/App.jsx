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
import { useDebtors } from './hooks/useDebtors'
import DebtorDetail from './pages/DebtorDetail/DebtorDetail'
import Home from './pages/Home/Home'
import NotFound from './pages/NotFound/NotFound'

const APP_TITLE = 'Spot Me · Préstamos personales'
const HOME_PATH = '/'
const debtorPath = (id) => `/debtor/${encodeURIComponent(id)}`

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

function HomePage({ debtors, totalBalance, pendingCount, onCreateDebtor }) {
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
      onCreateDebtor={onCreateDebtor}
      onOpenDebtor={openDebtor}
    />
  )
}

function DebtorDetailPage({
  debtors,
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
    (debtorId) => {
      onDeleteDebtor(debtorId)
      navigate(HOME_PATH, { replace: true })
    },
    [navigate, onDeleteDebtor],
  )

  if (!debtor) {
    return <NotFound onBack={goHome} />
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

  useEffect(() => {
    document.title = APP_TITLE
  }, [])

  const goHome = useCallback(() => {
    navigate(HOME_PATH, { replace: true })
  }, [navigate])

  return <NotFound onBack={goHome} />
}

// Redirect the old Spanish path to the English route.
function LegacyDebtorRedirect() {
  const { id } = useParams()
  return <Navigate to={debtorPath(id ?? '')} replace />
}

export default function App() {
  const {
    debtors,
    totalBalance,
    pendingCount,
    storageError,
    addDebtor,
    updateDebtor,
    removeDebtor,
    addTransaction,
    updateTransaction,
    removeTransaction,
  } = useDebtors()

  return (
    <BrowserRouter>
      <LegacyHashRedirect />
      <ScrollToTop />
      <AppAlert>{storageError}</AppAlert>

      <Routes>
        <Route
          path="/"
          element={
            <HomePage
              debtors={debtors}
              totalBalance={totalBalance}
              pendingCount={pendingCount}
              onCreateDebtor={addDebtor}
            />
          }
        />
        <Route
          path="/debtor/:id"
          element={
            <DebtorDetailPage
              debtors={debtors}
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
