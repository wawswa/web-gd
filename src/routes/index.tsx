import { createFileRoute } from '@tanstack/react-router'
import { Dashboard } from '../components/Dashboard'
import { getDashboardStats } from '../lib/queries'

export const Route = createFileRoute('/')({
  component: Dashboard,
  loader: async () => getDashboardStats(),
})
