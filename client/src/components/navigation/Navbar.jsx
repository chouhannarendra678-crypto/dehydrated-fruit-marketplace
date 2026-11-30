import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, Heart, Sparkles, Store } from 'lucide-react';
import { useSelector } from 'react-redux';
import SearchBar from './SearchBar';
import CartIcon from './CartIcon';
import UserMenu from './UserMenu';
import { selectWishlistCount } from '../../redux/slices/wishlistSlice';

const Navbar = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const wishlistCount = useSelector(selectWishlistCount);
  const location = useLocation();

  const searchParams = new URLSearchParams(location.search);
  const tab = searchParams.get('tab');

  const navLinks = [
    {
      name: 'Home',
      path: '/',
      isActive: location.pathname === '/',
    },
    {
      name: 'Explore Fruits',
      path: '/explore',
      isActive:
        (location.pathname === '/explore' && tab !== 'brands' && tab !== 'sellers') ||
        location.pathname.startsWith('/categories/'),
    },
    {
      name: 'Brands',
      path: '/brands',
      isActive:
        location.pathname === '/brands' ||
        location.pathname === '/sellers' ||
        (location.pathname === '/explore' && (tab === 'brands' || tab === 'sellers')),
    },
  ];

  return (
    <header className="sticky top-0 z-40 bg-oat/95 backdrop-blur-xs border-b border-forest/15 transition-shadow w-full max-w-full">
      {/* Top Banner */}
      <div className="bg-forest text-oat text-[10px] sm:text-[11px] py-1.5 px-3 sm:px-4 text-center font-medium tracking-wide flex items-center justify-center gap-1.5 sm:gap-2 border-b border-forest-dark w-full">
        <Sparkles className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-tomato shrink-0" />
        <span className="truncate sm:overflow-visible sm:whitespace-normal">
          100% Sun-Dried &amp; Dehydrated Fruits Directly From Certified Orchards
        </span>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 desktop:px-8 w-full">
        <div className="flex items-center justify-between h-14 sm:h-16 tablet:h-18 gap-1.5 sm:gap-3 tablet:gap-6 min-w-0">

          {/* Left: Mobile menu trigger & Brand Logo */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
            {/* Mobile menu trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="tablet:hidden p-1.5 rounded-md text-forest hover:bg-oat-dark/50 focus:outline-none shrink-0"
              aria-label="Toggle Navigation"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* Brand Logo */}
            <Link to="/" className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-md bg-forest text-oat flex items-center justify-center font-bold text-xs sm:text-base shadow-2xs font-display shrink-0">
                <span className="text-tomato">D</span>F
              </div>
              <div className="flex flex-col min-w-0">
                <span className="font-bold text-xs xs:text-sm sm:text-base tablet:text-lg tracking-tight text-forest leading-tight font-display truncate">
                  Dehydrated<span className="text-forest-muted font-normal">Fruits</span>
                </span>
                <span className="text-[8px] uppercase tracking-widest text-ink-muted hidden sm:inline">
                  Multi-Vendor Marketplace
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Nav Links */}
          <nav className="hidden tablet:flex items-center gap-6 text-xs sm:text-sm font-semibold tracking-wide uppercase">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                className={`transition-colors hover:text-forest ${
                  link.isActive
                    ? 'text-forest font-bold border-b-2 border-forest pb-0.5'
                    : 'text-forest/70 font-medium'
                }`}
              >
                {link.name}
              </Link>
            ))}
            <Link
              to="/sell-with-us"
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-md border border-forest/30 text-forest bg-oat-light/60 hover:bg-forest hover:text-white transition-colors"
            >
              <Store className="w-3.5 h-3.5" />
              Sell With Us
            </Link>
          </nav>

          {/* Search Bar (tablet & desktop) */}
          <div className="hidden tablet:block flex-1 max-w-sm mx-2">
            <SearchBar />
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1 sm:gap-2 tablet:gap-3 shrink-0">
            {/* Wishlist */}
            <Link
              to="/wishlist"
              className="relative p-1.5 sm:p-2 rounded-md text-forest hover:bg-oat-dark/40 transition-colors hidden sm:flex items-center justify-center"
              aria-label="Wishlist"
            >
              <Heart className="w-4 h-4 sm:w-5 sm:h-5 text-forest" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-tomato text-white font-bold text-[9px] sm:text-[10px] min-w-3.5 h-3.5 sm:min-w-4 sm:h-4 px-1 rounded-full flex items-center justify-center shadow-xs">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart Icon */}
            <CartIcon />

            {/* User Menu */}
            <UserMenu />
          </div>
        </div>

        {/* Mobile Search Bar below navbar on small screens */}
        <div className="tablet:hidden pb-2.5 pt-0.5">
          <SearchBar />
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="tablet:hidden fixed inset-x-0 top-[98px] sm:top-[106px] bg-oat-light border-b border-forest/15 shadow-elevated z-50 p-5 sm:p-6 animate-in slide-in-from-top-2 duration-150">
          <nav className="flex flex-col gap-3.5">
            {navLinks.map((link) => (
              <Link
                key={link.name}
                to={link.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`text-sm sm:text-base font-semibold tracking-wide transition-colors ${
                  link.isActive
                    ? 'text-forest font-bold'
                    : 'text-forest/75 hover:text-forest'
                }`}
              >
                {link.name}
              </Link>
            ))}
            <Link
              to="/sell-with-us"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-forest p-2.5 rounded-md bg-oat border border-forest/20"
            >
              <Store className="w-4 h-4" />
              Sell With Us
            </Link>
            <Link
              to="/wishlist"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 text-xs sm:text-sm font-medium text-forest pt-2 border-t border-forest/10"
            >
              <Heart className="w-4 h-4 text-forest/70" />
              Wishlist ({wishlistCount})
            </Link>

            {/* Quick Mobile Register / Sign In */}
            <div className="pt-2 border-t border-forest/10 flex items-center gap-2 xs:hidden">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center py-2 text-xs font-semibold rounded-md border border-forest/20 text-forest bg-oat-light hover:bg-forest hover:text-white transition-colors"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="flex-1 text-center py-2 text-xs font-semibold rounded-md bg-forest text-white hover:bg-forest-dark transition-colors shadow-2xs"
              >
                Register
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Navbar;

