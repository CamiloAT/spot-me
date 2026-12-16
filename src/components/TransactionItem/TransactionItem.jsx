import IconButton from '../IconButton/IconButton'
import {
  ArrowDownLeftIcon,
  ArrowUpRightIcon,
  PencilIcon,
  TrashIcon,
} from '../Icons/Icons'
import { formatDate } from '../../utils/date'
import { formatMoney } from '../../utils/format'
import './TransactionItem.css'

export default function TransactionItem({ transaction, onEdit, onDelete }) {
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
          <IconButton
            size="sm"
            tone="edit"
            onClick={() => onEdit(transaction)}
            aria-label={`Editar ${label} del ${formatDate(transaction.date)}`}
            title="Editar movimiento"
          >
            <PencilIcon size={15} />
          </IconButton>
          <IconButton
            size="sm"
            danger
            onClick={() => onDelete(transaction)}
            aria-label={`Eliminar ${label} del ${formatDate(transaction.date)}`}
            title="Eliminar movimiento"
          >
            <TrashIcon size={15} />
          </IconButton>
        </div>
      </div>
    </li>
  )
}
