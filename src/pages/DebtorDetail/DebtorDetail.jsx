import { useMemo, useState } from 'react'
import Avatar from '../../components/Avatar/Avatar'
import AvatarPicker from '../../components/AvatarPicker/AvatarPicker'
import Badge from '../../components/Badge/Badge'
import Button from '../../components/Button/Button'
import ConfirmDialog from '../../components/ConfirmDialog/ConfirmDialog'
import DebtorForm from '../../components/DebtorForm/DebtorForm'
import EmptyState from '../../components/EmptyState/EmptyState'
import IconButton from '../../components/IconButton/IconButton'
import TopBar from '../../components/TopBar/TopBar'
import TransactionForm from '../../components/TransactionForm/TransactionForm'
import TransactionItem from '../../components/TransactionItem/TransactionItem'
import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  CameraIcon,
  CheckIcon,
  NoteIcon,
  PencilIcon,
  PhoneIcon,
  TrashIcon,
} from '../../components/Icons/Icons'
import { getDebtorBalance, sortTransactions } from '../../hooks/useDebtors'
import { formatDate, formatMonth, monthKey } from '../../utils/date'
import { describeBalance, formatMoney } from '../../utils/format'
import './DebtorDetail.css'

export default function DebtorDetail({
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
  const [photoPickerOpen, setPhotoPickerOpen] = useState(false)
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

  const handleTransactionSubmit = async (data) => {
    if (transactionModal?.transaction) {
      await onUpdateTransaction(debtor.id, transactionModal.transaction.id, data)
    } else {
      await onAddTransaction(debtor.id, data)
    }
  }

  const handleEditDebtor = (data) => {
    return onUpdateDebtor(debtor.id, data)
  }

  const handleConfirm = async () => {
    if (!confirm) return

    if (confirm.kind === 'debtor') {
      await onDeleteDebtor(debtor.id)
      return
    }

    await onRemoveTransaction(debtor.id, confirm.transaction.id)
  }

  const phoneHref = debtor.phone ? `tel:${debtor.phone.replace(/[^\d+]/g, '')}` : ''

  return (
    <main className="page page--detail">
      <TopBar label="Cuenta" onBack={onBack}>
        <div className="topbar__actions">
          <IconButton
            tone="edit"
            onClick={() => setEditingDebtor(true)}
            aria-label="Editar datos del deudor"
          >
            <PencilIcon />
          </IconButton>
          <IconButton
            danger
            onClick={() => setConfirm({ kind: 'debtor' })}
            aria-label="Eliminar deudor"
          >
            <TrashIcon />
          </IconButton>
        </div>
      </TopBar>

      <div className="detail-layout">
        <aside className="detail-sidebar">
          <section className="profile">
            <button
              type="button"
              className="profile__avatar"
              onClick={() => setPhotoPickerOpen(true)}
              aria-label="Cambiar foto de perfil"
            >
              <Avatar name={debtor.name} avatar={debtor.avatar} size="lg" />
              <span className="profile__avatar-badge" aria-hidden="true">
                <CameraIcon size={13} />
              </span>
            </button>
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
              <Badge
                tone={info.tone}
                icon={info.tone === 'settled' ? <CheckIcon size={12} /> : null}
              >
                {info.label}
              </Badge>
            </div>
            <p className="balance-panel__amount">{formatMoney(balance)}</p>
            <p className="balance-panel__hint">{balanceHint}</p>
          </section>

          <div className="detail-actions">
            <Button
              variant="primary"
              size="action"
              onClick={() => setTransactionModal({ initialType: 'loan' })}
              aria-label="Registrar préstamo"
            >
              <ArrowUpRightIcon size={18} />
              Préstamo
            </Button>
            <Button
              variant="payment"
              size="action"
              onClick={() => setTransactionModal({ initialType: 'payment' })}
              aria-label="Registrar devolución"
            >
              <ArrowDownLeftIcon size={18} />
              Devolución
            </Button>
          </div>
        </aside>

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
                      <TransactionItem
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
      </div>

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

      {photoPickerOpen ? (
        <AvatarPicker
          name={debtor.name}
          selected={debtor.avatar}
          onSelect={(avatar) => onUpdateDebtor(debtor.id, { avatar })}
          onClose={() => setPhotoPickerOpen(false)}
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
