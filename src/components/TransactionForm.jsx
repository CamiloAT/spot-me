import { useState } from 'react'
import { CURRENCY_SYMBOL } from '../config'
import { isValidISODate, todayISO } from '../utils/date'
import { roundMoney } from '../utils/format'
import Modal from './Modal'
import { ArrowDownLeftIcon, ArrowUpRightIcon } from './Icons'

const MAX_AMOUNT = 999_999_999_999

export default function TransactionForm({
  debtorName,
  transaction = null,
  initialType = 'loan',
  onSubmit,
  onClose,
}) {
  const isEdit = Boolean(transaction)
  const [type, setType] = useState(transaction?.type ?? initialType)
  const [amount, setAmount] = useState(transaction ? String(transaction.amount) : '')
  const [date, setDate] = useState(transaction?.date ?? todayISO())
  const [reason, setReason] = useState(transaction?.reason ?? '')
  const [error, setError] = useState('')

  const title = isEdit
    ? 'Editar movimiento'
    : type === 'loan'
      ? 'Registrar préstamo'
      : 'Registrar devolución'

  const handleSubmit = (event) => {
    event.preventDefault()

    const parsedAmount = Number(String(amount).replace(',', '.'))
    if (!String(amount).trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Ingresa un monto mayor que cero.')
      return
    }
    if (parsedAmount > MAX_AMOUNT) {
      setError('El monto es demasiado alto.')
      return
    }
    if (!isValidISODate(date)) {
      setError('Elige una fecha válida.')
      return
    }

    const cleanReason = reason.trim()
    if (type === 'loan' && !cleanReason) {
      setError('El motivo es obligatorio para los préstamos.')
      return
    }

    try {
      onSubmit({
        type,
        amount: roundMoney(parsedAmount),
        date,
        reason: cleanReason,
      })
    } catch (submitError) {
      setError(submitError?.message || 'No se pudo guardar el movimiento.')
    }
  }

  return (
    <Modal
      title={title}
      subtitle={debtorName ? `Cuenta de ${debtorName}` : undefined}
      onClose={onClose}
    >
      <form className="form" onSubmit={handleSubmit} noValidate>
        <fieldset className="segmented">
          <legend className="field__label">Tipo de movimiento</legend>
          <div className="segmented__options">
            <label
              className={`segmented__option ${
                type === 'loan' ? 'is-active segmented__option--loan' : ''
              }`}
            >
              <input
                className="sr-only"
                type="radio"
                name="transaction-type"
                value="loan"
                checked={type === 'loan'}
                onChange={() => {
                  setType('loan')
                  setError('')
                }}
              />
              <ArrowUpRightIcon size={17} />
              Préstamo
            </label>
            <label
              className={`segmented__option ${
                type === 'payment' ? 'is-active segmented__option--payment' : ''
              }`}
            >
              <input
                className="sr-only"
                type="radio"
                name="transaction-type"
                value="payment"
                checked={type === 'payment'}
                onChange={() => {
                  setType('payment')
                  setError('')
                }}
              />
              <ArrowDownLeftIcon size={17} />
              Devolución
            </label>
          </div>
        </fieldset>

        <div className="form__grid">
          <div className="field">
            <label className="field__label" htmlFor="tx-amount">
              Monto <span className="field__required">*</span>
            </label>
            <div className="input-affix">
              <span className="input-affix__prefix" aria-hidden="true">
                {CURRENCY_SYMBOL}
              </span>
              <input
                id="tx-amount"
                className="field__input input-affix__input"
                type="number"
                inputMode="decimal"
                step="0.01"
                min="0.01"
                value={amount}
                onChange={(event) => {
                  setAmount(event.target.value)
                  if (error) setError('')
                }}
                placeholder="0"
                data-autofocus
              />
            </div>
          </div>

          <div className="field">
            <label className="field__label" htmlFor="tx-date">
              Fecha <span className="field__required">*</span>
            </label>
            <input
              id="tx-date"
              className="field__input"
              type="date"
              value={date}
              onChange={(event) => {
                setDate(event.target.value)
                if (error) setError('')
              }}
            />
          </div>
        </div>
        <p className="form__hint form__hint--tight">
          Puedes elegir una fecha pasada o futura.
        </p>

        <div className="field">
          <label className="field__label" htmlFor="tx-reason">
            Motivo{' '}
            {type === 'loan' ? (
              <span className="field__required">*</span>
            ) : (
              <span className="field__optional">(opcional)</span>
            )}
          </label>
          <textarea
            id="tx-reason"
            className="field__input field__input--textarea"
            value={reason}
            onChange={(event) => {
              setReason(event.target.value)
              if (error) setError('')
            }}
            placeholder={
              type === 'loan'
                ? 'Ej.: préstamo para el arriendo'
                : 'Ej.: abono en efectivo'
            }
            maxLength={240}
            rows={3}
          />
          <p className="form__hint">
            {type === 'loan'
              ? 'Describe para qué fue el préstamo. Te servirá para futuras aclaraciones.'
              : 'Agrega una nota si quieres recordar cómo te pagó.'}
          </p>
        </div>

        {error ? (
          <p className="form__error" role="alert">
            {error}
          </p>
        ) : null}

        <div className="form-actions">
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Cancelar
          </button>
          <button
            type="submit"
            className={`btn ${type === 'payment' ? 'btn--payment' : 'btn--primary'}`}
          >
            {isEdit
              ? 'Guardar cambios'
              : type === 'loan'
                ? 'Guardar préstamo'
                : 'Guardar devolución'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
