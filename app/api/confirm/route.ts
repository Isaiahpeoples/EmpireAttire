import { redirect } from 'next/navigation'
import { type NextRequest } from 'next/server'
import { fulfillPaidOrder } from '@/utils/orders'

export const GET = async (req: NextRequest) => {
  const { searchParams } = new URL(req.url)
  const session_id = searchParams.get('session_id')

  if (!session_id) {
    redirect('/cart')
  }

  try {
    await fulfillPaidOrder(session_id)
  } catch (err) {
    console.log(err)
    return Response.json(
      { error: 'Unable to confirm payment' },
      { status: 500 }
    )
  }
  redirect('/orders')
}
