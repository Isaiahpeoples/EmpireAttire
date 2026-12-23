import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import Navbar from '@/components/navbar/Navbar'
import DemoBanner from '@/components/auth/DemoBanner'
import Footer from '@/components/global/Footer'
import Container from '@/components/global/Container'
import Providers from './providers'
import { ClerkProvider } from '@clerk/nextjs'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: {
    default: 'Empire Attire',
    template: '%s | Empire Attire',
  },
  description:
    'Empire Attire is a clothing store for timeless pieces, everyday staples, and standout accessories.',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <ClerkProvider>
      <html lang="en" suppressHydrationWarning>
        <body className={`${inter.className} min-h-screen flex flex-col`}>
          <Providers>
            <Navbar />
            <DemoBanner />
            <Container className="py-16 flex-1 w-full">{children}</Container>
            <Footer />
          </Providers>
        </body>
      </html>
    </ClerkProvider>
  )
}
