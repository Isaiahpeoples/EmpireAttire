import { stripe, isStripeTestMode } from '@/utils/stripe'
import { DEMO_EMAIL, DEMO_FIRST_NAME, DEMO_LAST_NAME } from '@/utils/demo'

const DEMO_BILLING = {
  name: `${DEMO_FIRST_NAME} ${DEMO_LAST_NAME}`,
  email: DEMO_EMAIL,
  address: {
    line1: '123 Empire Avenue',
    city: 'New York',
    state: 'NY',
    postal_code: '10001',
    country: 'US',
  },
}

export const getCheckoutCustomerOptions = async ({
  userId,
  email,
}: {
  userId: string
  email?: string | null
}) => {
  const isDemoUser = userId === process.env.DEMO_USER_ID

  if (isStripeTestMode() && isDemoUser) {
    const customerId = await ensureDemoStripeCustomer()
    return {
      customer: customerId,
      customer_update: {
        address: 'auto' as const,
        name: 'auto' as const,
      },
      saved_payment_method_options: {
        payment_method_save: 'enabled' as const,
        allow_redisplay_filters: ['always' as const],
      },
    }
  }

  if (email) {
    return { customer_email: email }
  }

  return {}
}

const ensureDemoStripeCustomer = async () => {
  const existing = await stripe.customers.list({
    email: DEMO_EMAIL,
    limit: 1,
  })

  const customer =
    existing.data[0] ||
    (await stripe.customers.create({
      email: DEMO_EMAIL,
      name: DEMO_BILLING.name,
      address: DEMO_BILLING.address,
    }))

  const paymentMethods = await stripe.paymentMethods.list({
    customer: customer.id,
    type: 'card',
  })

  if (paymentMethods.data.length === 0) {
    const paymentMethod = await stripe.paymentMethods.attach('pm_card_visa', {
      customer: customer.id,
    })
    await stripe.paymentMethods.update(paymentMethod.id, {
      allow_redisplay: 'always',
      billing_details: DEMO_BILLING,
    })
    await stripe.customers.update(customer.id, {
      invoice_settings: {
        default_payment_method: paymentMethod.id,
      },
    })
  } else {
    const [paymentMethod] = paymentMethods.data
    if (paymentMethod.allow_redisplay !== 'always') {
      await stripe.paymentMethods.update(paymentMethod.id, {
        allow_redisplay: 'always',
        billing_details: DEMO_BILLING,
      })
    }
  }

  return customer.id
}
