import { createFileRoute } from '@tanstack/react-router'
import { AlertsPage } from '../components/Opname'
import { getAlerts } from '../lib/queries'

export const Route = createFileRoute('/alerts')({
  component: AlertsPage,
  loader: async () => getAlerts(),
})
