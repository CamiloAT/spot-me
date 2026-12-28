import { useMemo, useState } from 'react'
import Button from '../Button/Button'
import CustomSelect from '../CustomSelect/CustomSelect'
import DatePicker from '../DatePicker/DatePicker'
import { Form, FormActions, FormError, FormField } from '../Form/Form'
import Modal from '../Modal/Modal'
import { ArrowDownLeftIcon, ArrowUpRightIcon } from '../Icons/Icons'
import { CURRENCY_SYMBOL } from '../../config'
import { isValidISODate, todayISO } from '../../utils/date'
import {
  formatMoneyInput,
  formatMoneyValue,
  parseMoneyInput,
  roundMoney,
} from '../../utils/format'
import './TransactionForm.css'

const MAX_AMOUNT = 999_999_999_999

export default function TransactionForm({
  debtorName,
  debtors = null,
  transaction = null,
  initialType = 'loan',
  onSubmit,
  onClose,
}) {
  const isEdit = Boolean(transaction)
  const requiresDebtor = Array.isArray(debtors)
  const [debtorId, setDebtorId] = useState('')
  const [type, setType] = useState(transaction?.type ?? initialType)
  const [amount, setAmount] = useState(() =>
    transaction ? formatMoneyValue(transaction.amount) : '',
  )
  const [date, setDate] = useState(transaction?.date ?? todayISO())
  const [reason, setReason] = useState(transaction?.reason ?? '')
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const debtorOptions = useMemo(
    () =>
      requiresDebtor
        ? debtors.map((debtor) => ({ value: debtor.id, label: debtor.name }))
        : [],
    [debtors, requiresDebtor],
  )

  const title = isEdit
    ? 'Editar movimiento'
    : type === 'loan'
      ? 'Registrar préstamo'
      : 'Registrar devolución'

  const handleSubmit = async (event, close) => {
    event.preventDefault()
    if (isSubmitting) return

    if (requiresDebtor) {
      if (debtors.length === 0) {
        setError('Primero agrega un deudor.')
        return
      }
      if (!debtorId) {
        setError('Elige el deudor del movimiento.')
        return
      }
    }

    const parsedAmount = parseMoneyInput(amount)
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

    setIsSubmitting(true)
    setError('')

    try {
      const payload = {
        type,
        amount: roundMoney(parsedAmount),
        date,
        reason: cleanReason,
      }

      if (requiresDebtor) payload.debtorId = debtorId

      await onSubmit(payload)
      close()
    } catch (submitError) {
      setError(submitError?.message || 'No se pudo guardar el movimiento.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Modal
      title={title}
      subtitle={
        requiresDebtor
          ? 'Selecciona el deudor y completa los datos del movimiento.'
          : debtorName
            ? `Cuenta de ${debtorName}`
            : undefined
      }
      onClose={onClose}
    >
      {({ close }) => (
      <Form className="transaction-form" onSubmit={(event) => handleSubmit(event, close)}>
        {requiresDebtor ? (
          <FormField id="tx-debtor" label="Deudor" required>
            <CustomSelect
              id="tx-debtor"
              value={debtorId}
              onChange={(nextValue) => {
                setDebtorId(nextValue)
                if (error) setError('')
              }}
              options={debtorOptions}
              placeholder="Selecciona un deudor"
              menuLabel="Deudores"
              autoFocus
            />
          </FormField>
        ) : null}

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
          <FormField id="tx-amount" label="Monto" required>
            <div className="input-affix">
              <span className="input-affix__prefix" aria-hidden="true">
                {CURRENCY_SYMBOL}
              </span>
              <input
                id="tx-amount"
                className="field__input input-affix__input"
                type="text"
                inputMode="decimal"
                autoComplete="off"
                value={amount}
                onChange={(event) => {
                  setAmount(formatMoneyInput(event.target.value))
                  if (error) setError('')
                }}
                placeholder="0"
                data-autofocus={requiresDebtor ? undefined : ''}
              />
            </div>
          </FormField>

          <FormField id="tx-date" label="Fecha" required>
            <DatePicker
              id="tx-date"
              value={date}
              onChange={(nextDate) => {
                setDate(nextDate)
                if (error) setError('')
              }}
            />
          </FormField>
        </div>

        <p className="form__hint form__hint--tight">
          Puedes elegir una fecha pasada o futura.
        </p>

        <FormField
          id="tx-reason"
          label="Motivo"
          optional
          hint={
            type === 'loan'
              ? 'Describe para qué fue el préstamo. Te servirá para futuras aclaraciones.'
              : 'Agrega una nota si quieres recordar cómo te pagó.'
          }
        >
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
        </FormField>

        <FormError>{error}</FormError>

        <FormActions>
          <Button variant="ghost" onClick={close} disabled={isSubmitting}>
            Cancelar
          </Button>
          <Button
            type="submit"
            variant={type === 'payment' ? 'payment' : 'primary'}
            disabled={isSubmitting}
            aria-busy={isSubmitting}
          >
            {isSubmitting
              ? 'Guardando…'
              : isEdit
                ? 'Guardar cambios'
                : type === 'loan'
                  ? 'Guardar préstamo'
                  : 'Guardar devolución'}
          </Button>
        </FormActions>
      </Form>
      )}
    </Modal>
  )
}
