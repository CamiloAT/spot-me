import { useCallback, useEffect, useState } from 'react'
import DebtorDetailView from './components/DebtorDetailView'
import DebtorListView from './components/DebtorListView'
import EmptyState from './components/EmptyState'
import { AlertTriangleIcon, ArrowLeftIcon, UsersIcon } from './components/Icons'
import { useDebtors } from './hooks/useDebtors'

const HOME_PATH = '/'

function parseRoute() {
  const path = window.location.hash.replace(/^#/, '')
  const match = path.match(/^\/deudor\/([^/]+)\/?$/)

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
      navigate(`/deudor/${encodeURIComponent(id)}`)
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
      {storageError ? (
        <div className="app-alert" role="alert">
          <AlertTriangleIcon size={16} />
          <span>{storageError}</span>
        </div>
      ) : null}

      {route.view === 'debtor' ? (
        selectedDebtor ? (
          <DebtorDetailView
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
          <main className="page page--not-found">
            <header className="detail-topbar">
              <button
                type="button"
                className="icon-button"
                onClick={goHome}
                aria-label="Volver al inicio"
              >
                <ArrowLeftIcon />
              </button>
              <span className="detail-topbar__label">Cuenta</span>
              <span className="detail-topbar__spacer" aria-hidden="true" />
            </header>

            <EmptyState
              icon={<UsersIcon size={26} />}
              title="Cuenta no encontrada"
              description="Este deudor ya no existe o el enlace no es correcto. Vuelve al inicio para revisar tu libreta."
              action={
                <button type="button" className="btn btn--primary" onClick={goHome}>
                  Volver al inicio
                </button>
              }
            />
          </main>
        )
      ) : (
        <DebtorListView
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
