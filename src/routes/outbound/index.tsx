import { createFileRoute } from '@tanstack/react-router'
import { Outbound } from '../../components/Inbound'
import { getOutbound, getProducts } from '../../lib/queries'

export const Route = createFileRoute('/outbound/')({
    component: Outbound,
    loader: async () => ({
        docs: await getOutbound(),
        products: await getProducts(),
    }),
})
