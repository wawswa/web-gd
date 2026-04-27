import { createFileRoute } from '@tanstack/react-router'
import { ProductDetail } from '../../components/Products'
import { getProductBySku } from '../../lib/queries'

export const Route = createFileRoute('/products/$sku')({
  component: function ProductDetailPage() {
    const { sku } = Route.useParams()
    return <ProductDetail sku={sku} />
  },
  loader: async ({ params }) => getProductBySku({ data: params.sku }),
})
