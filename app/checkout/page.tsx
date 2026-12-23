'use client'
import axios from 'axios'
import { useSearchParams } from 'next/navigation'
import React, { Suspense, useCallback } from 'react'
import { loadStripe } from '@stripe/stripe-js'
import {
  EmbeddedCheckoutProvider,
  EmbeddedCheckout,
} from '@stripe/react-stripe-js'

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY as string
)

const isTestCheckout =
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?.startsWith('pk_test')

function CheckoutForm() {
  const searchParams = useSearchParams()
  const orderId = searchParams.get('orderId')

  const fetchClientSecret = useCallback(async () => {
    const response = await axios.post('/api/payment', {
      orderId,
    })
    return response.data.clientSecret
  }, [orderId])

  if (!orderId) {
    return <p>Missing order. Return to your cart and try again.</p>
  }

  return (
    <div id="checkout" className="space-y-6">
      {isTestCheckout ? (
        <div className="rounded-md border bg-muted/50 p-4 text-sm">
          <p className="font-medium">Demo checkout</p>
          <p className="mt-2 text-muted-foreground">
            This store uses Stripe test mode. If the saved demo card is not
            already filled in, use card number 4242 4242 4242 4242, any future
            expiry, any CVC, and any ZIP code.
          </p>
        </div>
      ) : null}
      <EmbeddedCheckoutProvider
        stripe={stripePromise}
        options={{ fetchClientSecret }}
      >
        <EmbeddedCheckout />
      </EmbeddedCheckoutProvider>
    </div>
  )
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<p>Loading checkout...</p>}>
      <CheckoutForm />
    </Suspense>
  )
}
