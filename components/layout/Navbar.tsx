'use client'

import Link from 'next/link'
import { usePathname, useSearchParams } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Menu, X } from 'lucide-react'

const navLinks = [
  { name: 'Catalogue', href: '/books' },
  { name: 'Recommendations', href: '/recommendations' },
  { name: 'About', href: '/about' },
]

export function Navbar() {
  const pathname = usePathname()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  return (
    <header className="border-b border-border bg-background/95 backdrop-blur-md sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 py-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
              RD
            </div>
            <Link href="/" className="font-heading font-bold text-xl tracking-tight text-foreground">
              River Dam Book Store
            </Link>
          </div>

          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                href={link.href}
                className={`text-sm font-medium transition-colors ${
                  pathname === link.href
                    ? 'text-primary'
                    : 'text-muted-foreground hover:text-primary'
                }`}
              >
                {link.name}
              </Link>
            ))}
            <Link
              href="/admin/login"
              className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors"
            >
              Staff Login
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link href="/books" className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-primary border border-primary rounded hover:bg-primary hover:text-primary-foreground transition-colors">
              Browse Books
            </Link>
            <button
              className="lg:hidden p-2 text-muted-foreground hover:text-primary"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle mobile menu"
            >
              {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="lg:hidden border-t border-border bg-background p-4">
            <nav className="space-y-2">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={`block px-3 py-2 text-sm font-medium rounded transition-colors ${
                    pathname === link.href
                      ? 'bg-primary text-primary-foreground'
                      : 'text-muted-foreground hover:bg-secondary hover:text-primary'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <Link
                href="/admin/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block px-3 py-2 text-sm font-medium rounded text-muted-foreground hover:bg-secondary hover:text-primary transition-colors"
              >
                Staff Login
              </Link>
            </nav>
          </div>
        )}
      </div>
    </header>
  )
}

export function Footer() {
  return (
    <footer className="border-t border-border bg-secondary mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
                RD
              </div>
              <span className="font-heading font-bold text-lg tracking-tight text-foreground">
                River Dam Book Store
              </span>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed max-w-md">
              An independent bookstore in the heart of Kampala, serving readers for over 11 years.
              Discover new arrivals, reserve books for in-store pickup, and share your recommendations.
            </p>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-6">
              Browse
            </h3>
            <ul className="space-y-3">
              <li>
                <Link href="/books" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Book Catalogue
                </Link>
              </li>
              <li>
                <Link href="/recommendations" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  Reader Recommendations
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-sm text-muted-foreground hover:text-primary transition-colors">
                  About Us
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="font-heading text-sm font-semibold text-foreground uppercase tracking-wider mb-6">
              Visit
            </h3>
            <ul className="space-y-3">
              <li className="text-sm text-muted-foreground">
                Kampala, Uganda
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border pt-8">
          <p className="text-xs text-muted-foreground text-center">
            River Dam Book Store. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}
