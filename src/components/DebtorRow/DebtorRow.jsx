import Avatar from '../Avatar/Avatar'
import Badge from '../Badge/Badge'
import { CheckIcon, ChevronRightIcon } from '../Icons/Icons'
import { describeBalance, formatMoney } from '../../utils/format'
import './DebtorRow.css'

export default function DebtorRow({ debtor, balance, onOpen }) {
  const info = describeBalance(balance)
  const movementCount = debtor.transactions.length
  const meta =
    debtor.note ||
    debtor.phone ||
    (movementCount
      ? `${movementCount} movimiento${movementCount === 1 ? '' : 's'}`
      : 'Sin movimientos todavía')

  return (
    <li>
      <button
        type="button"
        className="debtor-row"
        onClick={() => onOpen(debtor.id)}
        aria-label={`Abrir cuenta de ${debtor.name}. ${info.label}: ${formatMoney(
          balance,
        )}`}
      >
        <Avatar name={debtor.name} avatar={debtor.avatar} />
        <span className="debtor-row__content">
          <span className="debtor-row__name">{debtor.name}</span>
          <span className="debtor-row__meta">{meta}</span>
        </span>
        <span className="debtor-row__balance">
          <span className={`debtor-row__amount debtor-row__amount--${info.tone}`}>
            {formatMoney(balance)}
          </span>
          <Badge
            tone={info.tone}
            icon={info.tone === 'settled' ? <CheckIcon size={12} /> : null}
          >
            {info.label}
          </Badge>
        </span>
        <ChevronRightIcon size={17} className="debtor-row__chevron" />
      </button>
    </li>
  )
}
