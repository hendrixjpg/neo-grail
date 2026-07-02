import React, { useState } from 'react';
import { ShoppingBag, Heart, Search, User, Menu, X, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CartItem, WishlistItem } from '../types';

interface NavbarProps {
  currentView: 'home' | 'shop' | 'cart-checkout' | 'vendor-portal';
  setView: (view: 'home' | 'shop' | 'cart-checkout' | 'vendor-portal') => void;
  cart: CartItem[];
  wishlist: WishlistItem[];
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  toggleCart: () => void;
  toggleWishlist: () => void;
  toggleAccount: () => void;
  onOpenOrderTracker: () => void;
}

export default function Navbar({
  currentView,
  setView,
  cart,
  wishlist,
  searchQuery,
  setSearchQuery,
  toggleCart,
  toggleWishlist,
  toggleAccount,
  onOpenOrderTracker,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);
  const wishlistCount = wishlist.length;

  const handleNavClick = (view: 'home' | 'shop' | 'cart-checkout' | 'vendor-portal') => {
    setView(view);
    setMobileMenuOpen(false);
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-zinc-100 text-black transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <div className="flex items-center gap-2 cursor-pointer font-sans" onClick={() => handleNavClick('home')} id="nav-logo">
            <span className="font-sans font-black tracking-tighter text-2xl uppercase text-black">
              NEO.GRAIL
            </span>
            <span className="hidden sm:block text-[8px] font-mono border border-black bg-black text-white px-2 py-0.5 select-none uppercase tracking-widest font-black">
              ATHLETICS
            </span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <button
              onClick={() => handleNavClick('home')}
              className={`font-sans tracking-wide text-xs uppercase font-extrabold transition-all relative py-2 ${
                currentView === 'home' ? 'text-black' : 'text-zinc-400 hover:text-black'
              }`}
              id="nav-home-btn"
            >
              Home
              {currentView === 'home' && (
                <motion.div
                  layoutId="activeNavLine"
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-black"
                />
              )}
            </button>
            <button
              onClick={() => handleNavClick('shop')}
              className={`font-sans tracking-wide text-xs uppercase font-extrabold transition-all relative py-2 ${
                currentView === 'shop' ? 'text-black' : 'text-zinc-400 hover:text-black'
              }`}
              id="nav-shop-btn"
            >
              Shop All
              {currentView === 'shop' && (
                <motion.div
                  layoutId="activeNavLine"
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-black"
                />
              )}
            </button>
            <button
              onClick={() => handleNavClick('cart-checkout')}
              className={`font-sans tracking-wide text-xs uppercase font-extrabold transition-all relative py-2 ${
                currentView === 'cart-checkout' ? 'text-black' : 'text-zinc-400 hover:text-black'
              }`}
              id="nav-cart-btn"
            >
              Cart & Checkout
              {currentView === 'cart-checkout' && (
                <motion.div
                  layoutId="activeNavLine"
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-black"
                />
              )}
            </button>

            <button
              onClick={onOpenOrderTracker}
              className="font-sans tracking-wide text-xs uppercase font-extrabold transition-all relative py-2 text-zinc-400 hover:text-black flex items-center gap-1"
              id="nav-track-btn"
            >
              Track Order
            </button>
          </div>

          {/* Search, Wishlist, Cart & Account Actions */}
          <div className="flex items-center space-x-3 sm:space-x-5">
            
            {/* Search Input */}
            <div className={`relative hidden sm:flex items-center rounded-full bg-zinc-100 hover:bg-zinc-200/80 transition-all duration-300 px-4 py-2 ${
              isSearchFocused ? 'ring-1 ring-black w-56 md:w-72' : 'w-48 md:w-56'
            }`} id="nav-search-container">
              <Search className="w-4 h-4 text-zinc-500 shrink-0" />
              <input
                type="text"
                placeholder="Search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => {
                  setIsSearchFocused(true);
                  if (currentView !== 'shop') setView('shop');
                }}
                onBlur={() => setIsSearchFocused(false)}
                className="ml-2 bg-transparent border-none text-xs text-black focus:outline-none w-full placeholder-zinc-400 font-sans font-medium"
                id="nav-search-input"
              />
              {searchQuery && (
                <X
                  className="w-3.5 h-3.5 text-zinc-500 cursor-pointer hover:text-black"
                  onClick={() => setSearchQuery('')}
                />
              )}
            </div>

            {/* Mobile Search Button */}
            <button
              onClick={() => {
                setView('shop');
                setTimeout(() => {
                  const input = document.getElementById('nav-search-input');
                  if (input) input.focus();
                }, 100);
              }}
              className="p-1.5 text-zinc-600 hover:text-black rounded-full hover:bg-zinc-100 transition sm:hidden"
              aria-label="Search"
              id="nav-search-mobile-btn"
            >
              <Search className="w-5 h-5" />
            </button>

            {/* Wishlist Trigger */}
            <button
              onClick={toggleWishlist}
              className="relative p-2 text-black hover:text-zinc-600 rounded-full hover:bg-zinc-100 transition"
              aria-label="Wishlist"
              id="nav-wishlist-btn"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute top-0 right-0 bg-black text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart Trigger */}
            <button
              onClick={toggleCart}
              className="relative p-2 text-black hover:text-zinc-600 rounded-full hover:bg-zinc-100 transition"
              aria-label="Cart"
              id="nav-cart-trigger-btn"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute top-0 right-0 bg-black text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>

            {/* User Account Dropdown */}
            <button
              onClick={toggleAccount}
              className="p-2 text-black hover:text-zinc-600 rounded-full hover:bg-zinc-100 transition"
              aria-label="Account"
              id="nav-account-btn"
            >
              <User className="w-5 h-5" />
            </button>

            {/* Mobile Menu Icon */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-1.5 text-gray-400 hover:text-black rounded-full hover:bg-gray-100 transition"
              aria-label="Mobile Menu"
              id="nav-mobile-toggle-btn"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            className="md:hidden border-t border-gray-100 bg-white overflow-hidden"
            id="mobile-nav-panel"
          >
            <div className="px-4 py-6 space-y-4">
              <button
                onClick={() => handleNavClick('home')}
                className={`block w-full text-left font-sans text-xs uppercase font-extrabold py-2 tracking-widest ${
                  currentView === 'home' ? 'text-black underline underline-offset-4 decoration-2' : 'text-zinc-500 hover:text-black'
                }`}
                id="mobile-nav-home-btn"
              >
                Home
              </button>
              <button
                onClick={() => handleNavClick('shop')}
                className={`block w-full text-left font-sans text-xs uppercase font-extrabold py-2 tracking-widest ${
                  currentView === 'shop' ? 'text-black underline underline-offset-4 decoration-2' : 'text-zinc-500 hover:text-black'
                }`}
                id="mobile-nav-shop-btn"
              >
                Shop All
              </button>
              <button
                onClick={() => handleNavClick('cart-checkout')}
                className={`block w-full text-left font-sans text-xs uppercase font-extrabold py-2 tracking-widest ${
                  currentView === 'cart-checkout' ? 'text-black underline underline-offset-4 decoration-2' : 'text-zinc-500 hover:text-black'
                }`}
                id="mobile-nav-cart-btn"
              >
                Cart & Checkout
              </button>

              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenOrderTracker();
                }}
                className="block w-full text-left font-sans text-xs uppercase font-bold py-2 tracking-widest text-zinc-600 hover:text-black"
                id="mobile-nav-track-btn"
              >
                Track Order
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
