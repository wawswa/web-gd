import { createFileRoute } from '@tanstack/react-router'
import { Inbound } from '../../components/Inbound'
import { getInbound, getProducts } from '../../lib/queries'

export const Route = createFileRoute('/inbound/')({
  component: Inbound,
  loader: async () => ({
    docs: await getInbound(),
    products: await getProducts(),
  }),
})
