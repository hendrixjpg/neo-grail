import React from 'react';
import { Instagram, Twitter } from 'lucide-react';

interface FooterProps {
  setView: (view: 'home' | 'shop' | 'cart-checkout') => void;
}

export default function Footer({ setView }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white text-black border-t border-zinc-100 py-16" id="app-footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Upper footer grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 md:gap-8 pb-12 border-b border-zinc-100" id="footer-upper">
          
          {/* Brand statement column */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('home')}>
              <span className="font-sans font-black tracking-tighter text-lg text-black">
                NEO.GRAIL
              </span>
              <span className="text-[8px] font-mono border border-black bg-black text-white px-1.5 py-0.5 select-none font-black">
                ATHLETICS
              </span>
            </div>
            <p className="text-zinc-500 font-sans text-xs leading-relaxed max-w-xs font-medium">
              Designed for motion. Engineered to last. Heavyweight premium-grade garments crafted to elevate street style and athletic luxury.
            </p>
            <div className="flex items-center gap-4 pt-2">
              <a href="#" className="text-zinc-400 hover:text-black transition" aria-label="Instagram">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="text-zinc-400 hover:text-black transition" aria-label="Twitter">
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick links columns */}
          <div>
            <h3 className="text-xs font-sans font-extrabold uppercase tracking-wide text-black mb-4">
              Explore Collections
            </h3>
            <ul className="space-y-2.5 text-xs font-sans font-medium text-zinc-500">
              <li>
                <button onClick={() => setView('shop')} className="hover:text-black transition text-left">
                  Outerwear & Jackets
                </button>
              </li>
              <li>
                <button onClick={() => setView('shop')} className="hover:text-black transition text-left">
                  Utility Cargo Pants
                </button>
              </li>
              <li>
                <button onClick={() => setView('shop')} className="hover:text-black transition text-left">
                  Graphic Boxy Tees
                </button>
              </li>
              <li>
                <button onClick={() => setView('shop')} className="hover:text-black transition text-left">
                  Active Footwear
                </button>
              </li>
              <li>
                <button onClick={() => setView('shop')} className="hover:text-black transition text-left">
                  Athletic Accessories
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-sans font-extrabold uppercase tracking-wide text-black mb-4">
              Support
            </h3>
            <ul className="space-y-2.5 text-xs font-sans font-medium text-zinc-500">
              <li><a href="#" className="hover:text-black transition">Track Order</a></li>
              <li><a href="#" className="hover:text-black transition">Returns & Exchanges</a></li>
              <li><a href="#" className="hover:text-black transition">Shipping & Delivery</a></li>
              <li><a href="#" className="hover:text-black transition">Authenticity Guarantee</a></li>
              <li><a href="#" className="hover:text-black transition">Contact Support</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-sans font-extrabold uppercase tracking-wide text-black mb-4">
              Company & Legal
            </h3>
            <ul className="space-y-2.5 text-xs font-sans font-medium text-zinc-500">
              <li><a href="#" className="hover:text-black transition">Sustainability Charter</a></li>
              <li><a href="#" className="hover:text-black transition">Terms of Use</a></li>
              <li><a href="#" className="hover:text-black transition">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-black transition">Cookie Preferences</a></li>
              <li><a href="#" className="hover:text-black transition">Careers</a></li>
            </ul>
          </div>

        </div>

        {/* Lower footer checkout safe statement */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-10 text-[10px] font-sans text-zinc-400 uppercase tracking-widest font-bold" id="footer-lower">
          <div>
            © {currentYear} NEO.GRAIL INC. ALL RIGHTS RESERVED.
          </div>
          <div className="flex flex-wrap gap-4 items-center justify-center">
            <span>SECURE PAYMENT VIA VISA • MASTER CARD • PAYSTACK • MOBILE MONEY</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
