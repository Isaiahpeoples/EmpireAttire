import type { Metadata } from 'next'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import SectionTitle from '@/components/global/SectionTitle'
import EmptyList from '@/components/global/EmptyList'
import { fetchUserOrders } from '@/utils/queries'
import { formatCurrency, formatDate } from '@/utils/format'

export const metadata: Metadata = {
  title: 'Orders',
}

async function OrdersPage() {
  const orders = await fetchUserOrders()

  if (orders.length === 0) {
    return (
      <EmptyList
        heading="You have no orders yet."
        href="/products"
        actionLabel="Start shopping"
      />
    )
  }

  return (
    <>
      <SectionTitle text="Your Orders" />
      <div className="space-y-10">
        {orders.map((order) => (
          <div key={order.id}>
            <div className="flex flex-wrap justify-between gap-2 mb-4">
              <p className="font-medium">{formatDate(order.createdAt)}</p>
              <p className="text-muted-foreground">
                Total {formatCurrency(order.orderTotal)}
              </p>
            </div>
            <Table>
              <TableCaption>
                {order.products} {order.products === 1 ? 'item' : 'items'} · Tax{' '}
                {formatCurrency(order.tax)} · Shipping{' '}
                {formatCurrency(order.shipping)}
              </TableCaption>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Size</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>Price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {order.orderItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="capitalize">{item.name}</TableCell>
                    <TableCell>{item.size}</TableCell>
                    <TableCell>{item.amount}</TableCell>
                    <TableCell>{formatCurrency(item.price)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        ))}
      </div>
    </>
  )
}
export default OrdersPage
