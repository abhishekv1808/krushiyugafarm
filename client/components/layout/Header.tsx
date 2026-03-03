'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useAuth } from '@/context/AuthContext';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount, cartTotal } = useCart();

  const handleSignOut = async () => {
    await logout();
    router.push('/login');
  };

  const navLinks = [
    { name: 'HOME', href: '/' },
    { name: 'PRODUCTS', href: '/products' },
    { name: 'ORDER', href: '/order' },
    { name: 'FREE DAY', href: '/freeRegistrationLink' },
    { name: 'ABOUT', href: '/about' },
    { name: 'LOCATIONS', href: '/locations' },
    { name: 'CONTACT', href: '/contact' },
  ];

  return (
    <header className="w-full z-50">
      {/* Top Bar */}
      <div className="bg-primary text-white text-xs py-2 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              📞 +91 98765 43210
            </span>
            <span className="hidden sm:inline">|</span>
            <span className="hidden sm:inline">Welcome to Krushiyuga Farm!</span>
          </div>
          <div className="flex items-center gap-4">
            <span>India (INR ₹)</span>
            <span>English</span>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="bg-white shadow-sm border-b border-gray-100 sticky top-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <div className="flex-shrink-0 flex items-center">
              <Link href="/" className="flex items-center gap-2 group">
                <div className="relative w-40 h-16">
                  <Image
                    src="/logo.png"
                    alt="Krushiyuga Farm"
                    fill
                    className="object-contain"
                  />
                </div>
              </Link>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex space-x-8">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`text-sm font-bold transition-colors hover:text-primary tracking-wide ${
                    pathname === link.href ? 'text-primary' : 'text-gray-700'
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </nav>

            {/* Right Icons */}
            <div className="hidden md:flex items-center gap-6">
              <button className="text-gray-600 hover:text-primary transition-colors">
                <span className="text-xl">🔍</span>
              </button>
              
              {user ? (
                 <Link href="/profile" className="text-gray-600 hover:text-primary transition-colors flex items-center gap-2" title="My Profile">
                   <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                      {user.name ? user.name[0].toUpperCase() : (user.email ? user.email[0].toUpperCase() : 'U')}
                   </div>
                 </Link>
              ) : (
                 <Link href="/login" className="text-gray-600 hover:text-primary transition-colors" title="Login">
                   <span className="text-xl">👤</span>
                 </Link>
              )}

              <Link href="/cart" className="flex items-center gap-3 bg-primary/10 px-4 py-2 rounded-full hover:bg-primary/20 transition-colors group">
                <div className="relative">
                  <span className="text-xl text-primary">🛒</span>
                  <span className="absolute -top-2 -right-2 bg-primary text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">{cartCount}</span>
                </div>
                <span className="text-sm font-bold text-primary group-hover:text-primary-dark">₹{cartTotal.toFixed(2)}</span>
              </Link>
            </div>

            {/* Mobile Menu Button */}
            <div className="flex md:hidden">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="text-gray-600 hover:text-primary focus:outline-none p-2"
              >
                <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  {isMenuOpen ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  )}
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-t border-gray-100">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`block px-3 py-2 rounded-md text-base font-medium ${
                    pathname === link.href
                      ? 'text-primary bg-green-50'
                      : 'text-gray-600 hover:text-primary hover:bg-gray-50'
                  }`}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.name}
                </Link>
              ))}
              {user ? (
                 <>
                   <Link
                      href="/profile"
                      className="block w-full text-center mt-4 px-4 py-2 text-base font-medium text-primary bg-primary/10 rounded-lg hover:bg-primary/20"
                      onClick={() => setIsMenuOpen(false)}
                    >
                      My Profile ({user.email})
                    </Link>
                   <button
                      onClick={() => { setIsMenuOpen(false); handleSignOut(); }}
                      className="block w-full text-center mt-2 px-4 py-2 text-base font-medium text-red-600 hover:text-red-800"
                    >
                      Sign Out
                    </button>
                 </>
              ) : (
                  <Link
                    href="/login"
                    className="block w-full text-center mt-4 px-4 py-2 text-base font-medium text-white bg-primary rounded-lg hover:bg-primary-dark"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Login / Register
                  </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
