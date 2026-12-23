import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Privacy',
}

function PrivacyPage() {
  return (
    <section className="max-w-2xl">
      <h1 className="text-4xl font-bold">Privacy</h1>
      <p className="mt-6 text-lg leading-8 text-muted-foreground">
        Empire Attire uses your account details to process orders, keep your
        cart, and show order history. Payment information is handled by Stripe
        and is not stored on this site.
      </p>
      <p className="mt-4 text-lg leading-8 text-muted-foreground">
        We do not sell personal information. You can request account deletion
        through the email on your Clerk profile.
      </p>
    </section>
  )
}

export default PrivacyPage
