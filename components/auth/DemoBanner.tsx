import { auth } from '@clerk/nextjs/server'

function DemoBanner() {
  const { userId } = auth()
  if (userId || !process.env.DEMO_USER_ID) return null

  return (
    <div className="border-b bg-muted/60">
      <p className="mx-auto max-w-6xl px-8 py-3 text-sm text-muted-foreground xl:max-w-7xl">
        Demo shopper available in the menu.
      </p>
    </div>
  )
}

export default DemoBanner
