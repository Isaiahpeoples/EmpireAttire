import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { fetchAdminOrders, fetchAdminSalesSummary } from '@/utils/queries'
import { formatCurrency, formatDate } from '@/utils/format'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

async function SalesPage() {
  const [orders, summary] = await Promise.all([
    fetchAdminOrders(),
    fetchAdminSalesSummary(),
  ])

  return (
    <div className="space-y-8">
      <div className="grid gap-4 md:grid-cols-4">
        <SummaryCard title="Revenue" value={formatCurrency(summary.revenue)} />
        <SummaryCard title="Orders" value={String(summary.orders)} />
        <SummaryCard title="Items sold" value={String(summary.itemsSold)} />
        <SummaryCard title="Products" value={String(summary.products)} />
      </div>
      <Table>
        <TableCaption>Total orders : {orders.length}</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Email</TableHead>
            <TableHead>Items</TableHead>
            <TableHead>Order Total</TableHead>
            <TableHead>Tax</TableHead>
            <TableHead>Shipping</TableHead>
            <TableHead>Date</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.map((order) => {
            const { products, orderTotal, tax, shipping, createdAt, email } =
              order

            return (
              <TableRow key={order.id}>
                <TableCell>{email}</TableCell>
                <TableCell>
                  {order.orderItems.length > 0
                    ? order.orderItems
                        .map((item) => `${item.name} (${item.size}) x${item.amount}`)
                        .join(', ')
                    : products}
                </TableCell>
                <TableCell>{formatCurrency(orderTotal)}</TableCell>
                <TableCell>{formatCurrency(tax)}</TableCell>
                <TableCell>{formatCurrency(shipping)}</TableCell>
                <TableCell>{formatDate(createdAt)}</TableCell>
              </TableRow>
            )
          })}
        </TableBody>
      </Table>
    </div>
  )
}

function SummaryCard({ title, value }: { title: string; value: string }) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-2xl font-semibold">{value}</p>
      </CardContent>
    </Card>
  )
}

export default SalesPage
