import { clerkClient } from '@clerk/nextjs/server'

export const POST = async () => {
  const demoUserId = process.env.DEMO_USER_ID
  if (!demoUserId) {
    return Response.json(
      { error: 'Demo login is not configured' },
      { status: 503 }
    )
  }

  try {
    const client = await clerkClient()
    const signInToken = await client.signInTokens.createSignInToken({
      userId: demoUserId,
      expiresInSeconds: 60,
    })

    return Response.json({ token: signInToken.token })
  } catch (error) {
    console.log(error)
    return Response.json(
      { error: 'Unable to start demo login' },
      { status: 500 }
    )
  }
}
