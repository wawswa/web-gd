import { createFileRoute } from '@tanstack/react-router'
import { Users } from '../components/Users'
import { getUsers } from '../lib/queries'

export const Route = createFileRoute('/users')({
  component: Users,
  loader: async () => getUsers(),
})
