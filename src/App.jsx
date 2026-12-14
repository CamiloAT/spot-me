import { useCallback, useEffect, useState } from 'react'
import AppAlert from './components/AppAlert/AppAlert'
import { useDebtors } from './hooks/useDebtors'
import DebtorDetail from './pages/DebtorDetail/DebtorDetail'
import Home from './pages/Home/Home'
import NotFound from './pages/NotFound/NotFound'

const HOME_PATH = '/'

function parseRoute() {
  const path = window.location.hash.replace(/^#/, '')
  // Accept the old Spanish path as an alias so previously saved links keep working.
  const match = path.match(/^\/(?:debtor|deudor)\/([^/]+)\/?$/)

  if (!match) return { view: 'home' }

  try {
    return { view: 'debtor', id: decodeURIComponent(match[1]) }
  } catch {
    return { view: 'home' }
  }
}

export default function App() {
  const [route, setRoute] = useState(parseRoute)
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

  const navigate = useCallback((path, { replace = false } = {}) => {
    const nextHash = path.startsWith('#') ? path : `#${path}`

    if (window.location.hash !== nextHash) {
      if (replace) {
        window.history.replaceState(null, '', nextHash)
      } else {
        window.history.pushState(null, '', nextHash)
      }
    }

    setRoute(parseRoute())
  }, [])

  useEffect(() => {
    const syncRoute = () => setRoute(parseRoute())
    window.addEventListener('hashchange', syncRoute)
    window.addEventListener('popstate', syncRoute)

    return () => {
      window.removeEventListener('hashchange', syncRoute)
      window.removeEventListener('popstate', syncRoute)
    }
  }, [])

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' })
  }, [route])

  const selectedDebtor =
    route.view === 'debtor' ? debtors.find((debtor) => debtor.id === route.id) : null

  useEffect(() => {
    document.title = selectedDebtor
      ? `${selectedDebtor.name} · Spot Me`
      : 'Spot Me · Préstamos personales'
  }, [selectedDebtor])

  const goHome = useCallback(() => {
    navigate(HOME_PATH, { replace: true })
  }, [navigate])

  const openDebtor = useCallback(
    (id) => {
      navigate(`/debtor/${encodeURIComponent(id)}`)
    },
    [navigate],
  )

  const handleDeleteDebtor = useCallback(
    (id) => {
      removeDebtor(id)
      navigate(HOME_PATH, { replace: true })
    },
    [navigate, removeDebtor],
  )

  return (
    <>
      <AppAlert>{storageError}</AppAlert>

      {route.view === 'debtor' ? (
        selectedDebtor ? (
          <DebtorDetail
            key={selectedDebtor.id}
            debtor={selectedDebtor}
            onBack={goHome}
            onUpdateDebtor={updateDebtor}
            onDeleteDebtor={handleDeleteDebtor}
            onAddTransaction={addTransaction}
            onUpdateTransaction={updateTransaction}
            onRemoveTransaction={removeTransaction}
          />
        ) : (
          <NotFound onBack={goHome} />
        )
      ) : (
        <Home
          debtors={debtors}
          totalBalance={totalBalance}
          pendingCount={pendingCount}
          onCreateDebtor={addDebtor}
          onOpenDebtor={openDebtor}
        />
      )}
    </>
  )
}
