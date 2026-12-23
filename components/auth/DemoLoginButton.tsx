'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSignIn } from '@clerk/nextjs'
import { Button } from '@/components/ui/button'
import { ReloadIcon } from '@radix-ui/react-icons'

function DemoLoginButton({
  className,
  variant = 'outline',
  size = 'default',
  label = 'Continue as demo',
}: {
  className?: string
  variant?: 'default' | 'outline' | 'secondary' | 'ghost'
  size?: 'default' | 'sm' | 'lg'
  label?: string
}) {
  const { isLoaded, signIn, setActive } = useSignIn()
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  const handleDemoLogin = async () => {
    if (!isLoaded || pending) return
    setPending(true)
    setError('')

    try {
      const response = await fetch('/api/demo-login', { method: 'POST' })
      const data = await response.json()
      if (!response.ok || !data.token) {
        throw new Error(data.error || 'Demo login failed')
      }

      const result = await signIn.create({
        strategy: 'ticket',
        ticket: data.token,
      })

      if (result.status !== 'complete' || !result.createdSessionId) {
        throw new Error('Demo login could not be completed')
      }

      await setActive({ session: result.createdSessionId })
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Demo login failed')
    } finally {
      setPending(false)
    }
  }

  return (
    <div className={className}>
      <Button
        type="button"
        variant={variant}
        size={size}
        onClick={handleDemoLogin}
        disabled={!isLoaded || pending}
      >
        {pending ? (
          <>
            <ReloadIcon className="mr-2 h-4 w-4 animate-spin" />
            Signing in...
          </>
        ) : (
          label
        )}
      </Button>
      {error ? <p className="mt-2 text-sm text-destructive">{error}</p> : null}
    </div>
  )
}

export default DemoLoginButton
