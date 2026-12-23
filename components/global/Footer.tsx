import Link from 'next/link'
import Container from './Container'
import { FaCrown } from 'react-icons/fa6'

const footerLinks = [
  { href: '/products', label: 'Shop' },
  { href: '/about', label: 'About' },
  { href: '/shipping', label: 'Shipping' },
  { href: '/returns', label: 'Returns' },
  { href: '/privacy', label: 'Privacy' },
]

function Footer() {
  return (
    <footer className="border-t mt-auto">
      <Container className="py-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-2">
          <FaCrown className="w-5 h-5 text-primary" />
          <p className="font-medium">Empire Attire</p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
          {footerLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hover:text-foreground capitalize"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} Empire Attire
        </p>
      </Container>
    </footer>
  )
}

export default Footer
