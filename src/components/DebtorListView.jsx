import { useMemo, useState } from 'react'
import { APP_NAME, APP_TAGLINE } from '../config'
import { getDebtorBalance } from '../hooks/useDebtors'
import { describeBalance, formatMoney, normalizeText } from '../utils/format'
import Avatar from './Avatar'
import DebtorForm from './DebtorForm'
import EmptyState from './EmptyState'
import InstallPrompt from './InstallPrompt'
import {
  CheckIcon,
  ChevronRightIcon,
  LockIcon,
  PlusIcon,
  SearchIcon,
  UserPlusIcon,
  WalletIcon,
  XIcon,
  LogoMark,
} from './Icons'

const FILTERS = [
  { id: 'all', label: 'Todos' },
  { id: 'pending', label: 'Pendientes' },
  { id: 'settled', label: 'Saldados' },
]

export default function DebtorListView({
  debtors,
  totalBalance,
  pendingCount,
  onCreateDebtor,
  onOpenDebtor,
}) {
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [showForm, setShowForm] = useState(false)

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

  const filters = creditCount
    ? [...FILTERS, { id: 'credit', label: 'A favor' }]
    : FILTERS

  const counts = {
    all: debtors.length,
    pending: pendingCount,
    settled: settledCount,
    credit: creditCount,
  }

  // "Saldados" incluye saldos en cero; "A favor" se separa solo si existe.
  const filteredDebtors =
    filter === 'credit'
      ? visibleDebtors.filter((debtor) => debtor.balance < -0.004)
      : visibleDebtors

  const handleCreate = (data) => {
    const debtor = onCreateDebtor(data)
    setShowForm(false)
    if (debtor?.id) onOpenDebtor(debtor.id)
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
    <main className="page">
      <header className="app-header">
        <div className="brand">
          <LogoMark size={44} />
          <div className="brand__text">
            <p className="brand__name">{APP_NAME}</p>
            <p className="brand__tagline">{APP_TAGLINE}</p>
          </div>
        </div>
      </header>

      <section className="total-card" aria-label={totalLabel}>
        <span className="total-card__ring total-card__ring--one" aria-hidden="true" />
        <span className="total-card__ring total-card__ring--two" aria-hidden="true" />
        <div className="total-card__top">
          <p className="total-card__label">{totalLabel}</p>
          {hasDebtors ? (
            <span className="total-card__badge">
              {pendingCount} pendiente{pendingCount === 1 ? '' : 's'}
            </span>
          ) : null}
        </div>
        <p className="total-card__amount">{formatMoney(totalBalance)}</p>
        <p className="total-card__hint">
          {hasDebtors
            ? `${debtors.length} deudor${debtors.length === 1 ? '' : 'es'} en tu libreta${
                settledCount ? ` · ${settledCount} al día` : ''
              }${creditCount ? ` · ${creditCount} a favor` : ''}`
            : 'Agrega a tu primer deudor y empieza a llevar la cuenta.'}
        </p>
      </section>

      <InstallPrompt />

      <div className="money-header">
        <h1 className="money-header__title">Deudores</h1>
        {hasDebtors ? (
          <span className="money-header__count">
            {debtors.length} {debtors.length === 1 ? 'cuenta' : 'cuentas'}
          </span>
        ) : null}
      </div>

      {hasDebtors ? (
        <>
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
        </>
      ) : null}

      {!hasDebtors ? (
        <EmptyState
          icon={<WalletIcon size={26} />}
          title="Tu libreta está vacía"
          description="Agrega a la primera persona a la que le prestaste dinero y registra cada movimiento desde ahí."
          action={
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => setShowForm(true)}
            >
              <UserPlusIcon size={18} />
              Agregar primer deudor
            </button>
          }
        />
      ) : filteredDebtors.length === 0 ? (
        <EmptyState
          icon={<SearchIcon size={26} />}
          title="Sin resultados"
          description="No encontramos deudores con esos filtros. Prueba con otro nombre o límpialos."
          action={
            <button type="button" className="btn btn--ghost" onClick={clearFilters}>
              Limpiar filtros
            </button>
          }
        />
      ) : (
        <ul className="debtor-list">
          {filteredDebtors.map((debtor) => {
            const info = describeBalance(debtor.balance)
            const movements = debtor.transactions.length
            const meta =
              debtor.note ||
              debtor.phone ||
              (movements
                ? `${movements} movimiento${movements === 1 ? '' : 's'}`
                : 'Sin movimientos todavía')

            return (
              <li key={debtor.id}>
                <button
                  type="button"
                  className="debtor-row"
                  onClick={() => onOpenDebtor(debtor.id)}
                  aria-label={`Abrir cuenta de ${debtor.name}. ${info.label}: ${formatMoney(
                    debtor.balance,
                  )}`}
                >
                  <Avatar name={debtor.name} />
                  <span className="debtor-row__content">
                    <span className="debtor-row__name">{debtor.name}</span>
                    <span className="debtor-row__meta">{meta}</span>
                  </span>
                  <span className="debtor-row__balance">
                    <span className={`debtor-row__amount debtor-row__amount--${info.tone}`}>
                      {formatMoney(debtor.balance)}
                    </span>
                    <span className={`badge badge--${info.tone}`}>
                      {info.tone === 'settled' ? <CheckIcon size={12} /> : null}
                      {info.label}
                    </span>
                  </span>
                  <ChevronRightIcon size={17} className="debtor-row__chevron" />
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {hasDebtors ? (
        <button type="button" className="fab" onClick={() => setShowForm(true)}>
          <PlusIcon size={20} />
          Agregar deudor
        </button>
      ) : null}

      <footer className="app-footer">
        <LockIcon size={13} />
        <span>Datos guardados solo en este dispositivo · Funciona sin conexión</span>
      </footer>

      {showForm ? (
        <DebtorForm onClose={() => setShowForm(false)} onSubmit={handleCreate} />
      ) : null}
    </main>
  )
}
