import { useMemo, useState } from 'react'
import { getDebtorBalance, sortTransactions } from '../hooks/useDebtors'
import { formatDate, formatMonth, monthKey } from '../utils/date'
import { describeBalance, formatMoney } from '../utils/format'
import Avatar from './Avatar'
import ConfirmDialog from './ConfirmDialog'
import DebtorForm from './DebtorForm'
import EmptyState from './EmptyState'
import TransactionForm from './TransactionForm'
import {
  ArrowDownLeftIcon,
  ArrowLeftIcon,
  ArrowUpRightIcon,
  CheckIcon,
  NoteIcon,
  PencilIcon,
  PhoneIcon,
  TrashIcon,
} from './Icons'

function TransactionRow({ transaction, onEdit, onDelete }) {
  const isLoan = transaction.type === 'loan'
  const label = isLoan ? 'préstamo' : 'devolución'

  return (
    <li className={`tx tx--${transaction.type}`}>
      <span className="tx__icon">
        {isLoan ? <ArrowUpRightIcon size={18} /> : <ArrowDownLeftIcon size={18} />}
      </span>

      <div className="tx__content">
        <div className="tx__meta">
          <span className="tx__type">{isLoan ? 'Préstamo' : 'Devolución'}</span>
          <span className="tx__date">{formatDate(transaction.date)}</span>
        </div>
        <p className={`tx__reason ${transaction.reason ? '' : 'tx__reason--empty'}`}>
          {transaction.reason || 'Sin motivo'}
        </p>
      </div>

      <div className="tx__side">
        <span className="tx__amount">
          {isLoan ? '+' : '−'}
          {formatMoney(transaction.amount)}
        </span>
        <div className="tx__actions">
          <button
            type="button"
            className="icon-button icon-button--sm"
            onClick={() => onEdit(transaction)}
            aria-label={`Editar ${label} del ${formatDate(transaction.date)}`}
            title="Editar movimiento"
          >
            <PencilIcon size={15} />
          </button>
          <button
            type="button"
            className="icon-button icon-button--sm icon-button--danger"
            onClick={() => onDelete(transaction)}
            aria-label={`Eliminar ${label} del ${formatDate(transaction.date)}`}
            title="Eliminar movimiento"
          >
            <TrashIcon size={15} />
          </button>
        </div>
      </div>
    </li>
  )
}

export default function DebtorDetailView({
  debtor,
  onBack,
  onUpdateDebtor,
  onDeleteDebtor,
  onAddTransaction,
  onUpdateTransaction,
  onRemoveTransaction,
}) {
  const [transactionModal, setTransactionModal] = useState(null)
  const [editingDebtor, setEditingDebtor] = useState(false)
  const [confirm, setConfirm] = useState(null)

  const balance = getDebtorBalance(debtor)
  const info = describeBalance(balance)
  const movementCount = debtor.transactions.length

  const groups = useMemo(() => {
    const sorted = sortTransactions(debtor.transactions)
    const result = []

    for (const transaction of sorted) {
      const key = monthKey(transaction.date)
      const current = result[result.length - 1]
      if (!current || current.key !== key) {
        result.push({
          key,
          label: formatMonth(transaction.date),
          items: [transaction],
        })
      } else {
        current.items.push(transaction)
      }
    }

    return result
  }, [debtor.transactions])

  const balanceHint =
    movementCount === 0
      ? 'Aún no hay movimientos registrados.'
      : info.tone === 'pending'
        ? `Calculado con ${movementCount} movimiento${movementCount === 1 ? '' : 's'}.`
        : info.tone === 'settled'
          ? 'No hay saldo pendiente con esta persona.'
          : 'Ha pagado más de lo prestado; el saldo queda a su favor.'

  const handleTransactionSubmit = (data) => {
    if (transactionModal?.transaction) {
      onUpdateTransaction(debtor.id, transactionModal.transaction.id, data)
    } else {
      onAddTransaction(debtor.id, data)
    }
    setTransactionModal(null)
  }

  const handleEditDebtor = (data) => {
    onUpdateDebtor(debtor.id, data)
    setEditingDebtor(false)
  }

  const handleConfirm = () => {
    if (!confirm) return

    if (confirm.kind === 'debtor') {
      onDeleteDebtor(debtor.id)
      return
    }

    onRemoveTransaction(debtor.id, confirm.transaction.id)
  }

  const phoneHref = debtor.phone ? `tel:${debtor.phone.replace(/[^\d+]/g, '')}` : ''

  return (
    <main className="page page--detail">
      <header className="detail-topbar">
        <button
          type="button"
          className="icon-button"
          onClick={onBack}
          aria-label="Volver al inicio"
        >
          <ArrowLeftIcon />
        </button>
        <span className="detail-topbar__label">Cuenta</span>
        <button
          type="button"
          className="icon-button"
          onClick={() => setEditingDebtor(true)}
          aria-label="Editar datos del deudor"
        >
          <PencilIcon />
        </button>
      </header>

      <section className="profile">
        <Avatar name={debtor.name} size="lg" />
        <div className="profile__info">
          <h1 className="profile__name">{debtor.name}</h1>
          {debtor.phone ? (
            <a className="profile__contact" href={phoneHref}>
              <PhoneIcon size={14} />
              <span>{debtor.phone}</span>
            </a>
          ) : null}
          {debtor.note ? (
            <p className="profile__contact profile__contact--note">
              <NoteIcon size={14} />
              <span>{debtor.note}</span>
            </p>
          ) : null}
        </div>
      </section>

      <section className={`balance-panel balance-panel--${info.tone}`}>
        <div className="balance-panel__top">
          <span className="balance-panel__label">
            {info.tone === 'pending'
              ? 'Saldo pendiente'
              : info.tone === 'credit'
                ? 'Saldo a favor'
                : 'Cuenta saldada'}
          </span>
          <span className={`badge badge--${info.tone}`}>
            {info.tone === 'settled' ? <CheckIcon size={12} /> : null}
            {info.label}
          </span>
        </div>
        <p className="balance-panel__amount">{formatMoney(balance)}</p>
        <p className="balance-panel__hint">{balanceHint}</p>
      </section>

      <div className="detail-actions">
        <button
          type="button"
          className="btn btn--primary btn--action"
          onClick={() => setTransactionModal({ initialType: 'loan' })}
          aria-label="Registrar préstamo"
        >
          <ArrowUpRightIcon size={18} />
          Préstamo
        </button>
        <button
          type="button"
          className="btn btn--payment btn--action"
          onClick={() => setTransactionModal({ initialType: 'payment' })}
          aria-label="Registrar devolución"
        >
          <ArrowDownLeftIcon size={18} />
          Devolución
        </button>
      </div>

      <section className="history" aria-labelledby="history-title">
        <div className="section-heading">
          <h2 className="section-heading__title" id="history-title">
            Historial
          </h2>
          <span className="section-heading__meta">
            {movementCount} movimiento{movementCount === 1 ? '' : 's'}
          </span>
        </div>

        {movementCount === 0 ? (
          <EmptyState
            icon={<NoteIcon size={24} />}
            title="Sin movimientos todavía"
            description="Cuando registres un préstamo o una devolución, aparecerá aquí en orden cronológico."
          />
        ) : (
          <div className="history__groups">
            {groups.map((group) => (
              <div className="history__group" key={group.key}>
                <h3 className="history__month">{group.label}</h3>
                <ul className="tx-list">
                  {group.items.map((transaction) => (
                    <TransactionRow
                      key={transaction.id}
                      transaction={transaction}
                      onEdit={(item) =>
                        setTransactionModal({ transaction: item, initialType: item.type })
                      }
                      onDelete={(item) => setConfirm({ kind: 'transaction', transaction: item })}
                    />
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </section>

      <footer className="detail-footer">
        <button
          type="button"
          className="link-button link-button--danger"
          onClick={() => setConfirm({ kind: 'debtor' })}
        >
          <TrashIcon size={15} />
          Eliminar deudor
        </button>
      </footer>

      {transactionModal ? (
        <TransactionForm
          debtorName={debtor.name}
          transaction={transactionModal.transaction ?? null}
          initialType={transactionModal.initialType}
          onSubmit={handleTransactionSubmit}
          onClose={() => setTransactionModal(null)}
        />
      ) : null}

      {editingDebtor ? (
        <DebtorForm
          debtor={debtor}
          onSubmit={handleEditDebtor}
          onClose={() => setEditingDebtor(false)}
        />
      ) : null}

      {confirm?.kind === 'transaction' ? (
        <ConfirmDialog
          title="Eliminar movimiento"
          message={`Se eliminará ${
            confirm.transaction.type === 'loan' ? 'el préstamo' : 'la devolución'
          } de ${formatMoney(confirm.transaction.amount)} del ${formatDate(
            confirm.transaction.date,
          )}. Esta acción no se puede deshacer.`}
          confirmLabel="Sí, eliminar"
          onConfirm={handleConfirm}
          onClose={() => setConfirm(null)}
        />
      ) : null}

      {confirm?.kind === 'debtor' ? (
        <ConfirmDialog
          title="Eliminar deudor"
          message={`Se eliminará a ${debtor.name} junto con sus ${movementCount} movimiento${
            movementCount === 1 ? '' : 's'
          }. Esta acción no se puede deshacer.`}
          confirmLabel="Sí, eliminar"
          onConfirm={handleConfirm}
          onClose={() => setConfirm(null)}
        />
      ) : null}
    </main>
  )
}
