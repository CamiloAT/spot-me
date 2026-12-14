import Button from '../../components/Button/Button'
import EmptyState from '../../components/EmptyState/EmptyState'
import TopBar from '../../components/TopBar/TopBar'
import { UsersIcon } from '../../components/Icons/Icons'
import './NotFound.css'

export default function NotFound({ onBack }) {
  return (
    <main className="page page--not-found">
      <TopBar label="Cuenta" onBack={onBack} />

      <EmptyState
        icon={<UsersIcon size={26} />}
        title="Cuenta no encontrada"
        description="Este deudor ya no existe o el enlace no es correcto. Vuelve al inicio para revisar tu libreta."
        action={<Button onClick={onBack}>Volver al inicio</Button>}
      />
    </main>
  )
}
