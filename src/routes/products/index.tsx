import { createFileRoute } from '@tanstack/react-router'
import { Products } from '../../components/Products'
import { getProducts } from '../../lib/queries'

export const Route = createFileRoute('/products/')({
  component: Products,
  loader: async () => getProducts(),
})
