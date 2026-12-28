import { useMemo, useState } from 'react'
import Button from '../../components/Button/Button'
import DebtorForm from '../../components/DebtorForm/DebtorForm'
import DebtorRow from '../../components/DebtorRow/DebtorRow'
import EmptyState from '../../components/EmptyState/EmptyState'
import InstallPrompt from '../../components/InstallPrompt/InstallPrompt'
import QuickActions from '../../components/QuickActions/QuickActions'
import { HomeListSkeleton, TotalCardSkeleton } from '../../components/Skeletons/Skeletons'
import TransactionForm from '../../components/TransactionForm/TransactionForm'
import UserMenu from '../../components/UserMenu/UserMenu'
import {
  AlertTriangleIcon,
  LockIcon,
  LogoMark,
  SearchIcon,
  UserPlusIcon,
  WalletIcon,
  XIcon,
} from '../../components/Icons/Icons'
import { APP_NAME, APP_TAGLINE } from '../../config'
import { getDebtorBalance } from '../../hooks/useDebtors'
import { formatMoney, normalizeText } from '../../utils/format'
import './Home.css'

const FILTERS = [
  { id: 'all', label: 'Todos' },
  { id: 'pending', label: 'Pendientes' },
  { id: 'settled', label: 'Saldados' },
]

export default function Home({
  debtors,
  totalBalance,
  pendingCount,
  isLoading = false,
  loadError = '',
  onReload,
  onCreateDebtor,
  onOpenDebtor,
  onAddTransaction,
}) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)
  const [transactionForm, setTransactionForm] = useState(null)

  const settledCount = useMemo(
    () => debtors.filter((debtor) => Math.abs(getDebtorBalance(debtor)) <= 0.004).length,
    [debtors],
  )
  const creditCount = useMemo(
    () => debtors.filter((debtor) => getDebtorBalance(debtor) < -0.004).length,
    [debtors],
  )

  const debtorsWithBalance = useMemo(
    () =>
      debtors.map((debtor) => ({
        ...debtor,
        balance: getDebtorBalance(debtor),
      })),
    [debtors],
  )

  const visibleDebtors = useMemo(() => {
    const normalizedQuery = normalizeText(query)

    const matches = debtorsWithBalance.filter((debtor) => {
      const inQuery =
        !normalizedQuery ||
        normalizeText(debtor.name).includes(normalizedQuery) ||
        normalizeText(debtor.note).includes(normalizedQuery) ||
        normalizeText(debtor.phone).includes(normalizedQuery)

      if (!inQuery) return false
      if (filter === 'pending') return debtor.balance > 0.004
      if (filter === 'settled') return Math.abs(debtor.balance) <= 0.004
      return true
    })

    const rank = (balance) => {
      if (balance > 0.004) return 0
      if (balance < -0.004) return 1
      return 2
    }

    return matches.sort((a, b) => {
      const rankDifference = rank(a.balance) - rank(b.balance)
      if (rankDifference !== 0) return rankDifference
      return a.name.localeCompare(b.name, 'es', { sensitivity: 'base' })
    })
  }, [debtorsWithBalance, filter, query])

  const hasDebtors = debtors.length > 0
  const showLoading = isLoading && !hasDebtors
  const showLoadError = !isLoading && Boolean(loadError) && !hasDebtors
  const dataReady = !showLoading && !showLoadError

  const filters = creditCount
    ? [...FILTERS, { id: 'credit', label: 'A favor' }]
    : FILTERS

  const counts = {
    all: debtors.length,
    pending: pendingCount,
    settled: settledCount,
    credit: creditCount,
  }

  // "Saldados" includes zero balances; "A favor" is listed separately when present.
  const filteredDebtors =
    filter === 'credit'
      ? visibleDebtors.filter((debtor) => debtor.balance < -0.004)
      : visibleDebtors

  const handleCreate = async (data) => {
    const debtor = await onCreateDebtor(data)
    if (debtor?.id) onOpenDebtor(debtor.id)
    return debtor
  }

  const handleTransactionSubmit = ({ debtorId, ...transaction }) => {
    return onAddTransaction(debtorId, transaction)
  }

  const clearFilters = () => {
    setQuery('')
    setFilter('all')
  }

  const totalLabel = !hasDebtors
    ? 'Total por cobrar'
    : totalBalance > 0.004
      ? 'Total por cobrar'
      : totalBalance < -0.004
        ? 'Saldo a favor de tus deudores'
        : 'Todo saldado'

  return (
    <main className="page page--home">
      <header className="app-header">
        <div className="brand">
          <LogoMark size={44} />
          <div className="brand__text">
            <p className="brand__name">{APP_NAME}</p>
            <p className="brand__tagline">{APP_TAGLINE}</p>
          </div>
        </div>
        <UserMenu />
      </header>

      <aside className="home-sidebar">
        <section
          className="total-card"
          aria-label={showLoading ? 'Cargando total' : totalLabel}
          aria-busy={showLoading || undefined}
        >
          <span className="total-card__ring total-card__ring--one" aria-hidden="true" />
          <span className="total-card__ring total-card__ring--two" aria-hidden="true" />
          {showLoading ? (
            <TotalCardSkeleton />
          ) : (
            <>
              <div className="total-card__top">
                <p className="total-card__label">
                  {dataReady ? totalLabel : 'Total por cobrar'}
                </p>
                {hasDebtors ? (
                  <span className="total-card__badge">
                    {pendingCount} pendiente{pendingCount === 1 ? '' : 's'}
                  </span>
                ) : null}
              </div>
              <p className="total-card__amount">
                {dataReady ? formatMoney(totalBalance) : '—'}
              </p>
              <p className="total-card__hint">
                {showLoadError
                  ? 'No se pudieron cargar tus datos.'
                  : hasDebtors
                    ? `${debtors.length} deudor${debtors.length === 1 ? '' : 'es'} en tu libreta${
                        settledCount ? ` · ${settledCount} al día` : ''
                      }${creditCount ? ` · ${creditCount} a favor` : ''}`
                    : 'Agrega a tu primer deudor y empieza a llevar la cuenta.'}
              </p>
            </>
          )}
        </section>

        <InstallPrompt />
      </aside>

      <section className="home-main">
        <div className="money-header">
          <h1 className="money-header__title">Deudores</h1>
          {hasDebtors ? (
            <span className="money-header__count">
              {debtors.length} {debtors.length === 1 ? 'cuenta' : 'cuentas'}
            </span>
          ) : null}
        </div>

        {showLoading ? (
          <HomeListSkeleton />
        ) : showLoadError ? (
          <EmptyState
            icon={<AlertTriangleIcon size={26} />}
            title="No se pudieron cargar tus deudores"
            description={loadError}
            action={
              <Button onClick={onReload}>
                Reintentar
              </Button>
            }
          />
        ) : null}

        {dataReady && hasDebtors ? (
          <div className="home-toolbar">
            <div className="search">
              <SearchIcon size={18} className="search__icon" />
              <input
                type="text"
                className="search__input"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Buscar por nombre…"
                aria-label="Buscar deudor por nombre"
                inputMode="search"
                autoComplete="off"
              />
              {query ? (
                <button
                  type="button"
                  className="search__clear"
                  onClick={() => setQuery('')}
                  aria-label="Limpiar búsqueda"
                >
                  <XIcon size={15} />
                </button>
              ) : null}
            </div>

            <div className="filters" role="group" aria-label="Filtrar deudores">
              {filters.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`chip ${filter === item.id ? 'chip--active' : ''}`}
                  onClick={() => setFilter(item.id)}
                  aria-pressed={filter === item.id}
                >
                  {item.label}
                  <span className="chip__count">{counts[item.id]}</span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {dataReady && !hasDebtors ? (
          <EmptyState
            icon={<WalletIcon size={26} />}
            title="Tu libreta está vacía"
            description="Agrega a la primera persona a la que le prestaste dinero y registra cada movimiento desde ahí."
            action={
              <Button onClick={() => setShowForm(true)}>
                <UserPlusIcon size={18} />
                Agregar primer deudor
              </Button>
            }
          />
        ) : dataReady && filteredDebtors.length === 0 ? (
          <EmptyState
            icon={<SearchIcon size={26} />}
            title="Sin resultados"
            description="No encontramos deudores con esos filtros. Prueba con otro nombre o límpialos."
            action={
              <Button variant="ghost" onClick={clearFilters}>
                Limpiar filtros
              </Button>
            }
          />
        ) : dataReady ? (
          <ul className="debtor-list">
            {filteredDebtors.map((debtor) => (
              <DebtorRow
                key={debtor.id}
                debtor={debtor}
                balance={debtor.balance}
                onOpen={onOpenDebtor}
              />
            ))}
          </ul>
        ) : null}
      </section>

      {dataReady && !showForm && !transactionForm ? (
        <QuickActions
          canRegisterTransactions={hasDebtors}
          onAddDebtor={() => setShowForm(true)}
          onRegisterLoan={() => setTransactionForm({ initialType: 'loan' })}
          onRegisterPayment={() => setTransactionForm({ initialType: 'payment' })}
        />
      ) : null}

      <footer className="app-footer">
        <LockIcon size={13} />
        <span>Datos sincronizados en la nube</span>
      </footer>

      {showForm ? (
        <DebtorForm onClose={() => setShowForm(false)} onSubmit={handleCreate} />
      ) : null}

      {transactionForm ? (
        <TransactionForm
          debtors={debtors}
          initialType={transactionForm.initialType}
          onSubmit={handleTransactionSubmit}
          onClose={() => setTransactionForm(null)}
        />
      ) : null}
    </main>
  )
}
