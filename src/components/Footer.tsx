import React from 'react';
import { Sparkles, Github, Instagram, Twitter } from 'lucide-react';

interface FooterProps {
  setView: (view: 'home' | 'shop' | 'cart-checkout') => void;
}

export default function Footer({ setView }: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white text-black border-t border-gray-100 py-16" id="app-footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Upper footer grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 md:gap-8 pb-12 border-b border-gray-100" id="footer-upper">
          
          {/* Brand statement column */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView('home')}>
              <span className="font-sans font-black tracking-tighter text-lg text-black">
                NEO.GRAIL
              </span>
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
            </div>
            <p className="text-gray-400 font-sans text-xs leading-relaxed max-w-xs">
              Futuristic, small-batch streetwear items cut to perfection for the unyielding generation. 
              Always heavyweight. Always curated.
            </p>
            <div className="flex items-center gap-4 pt-2">
              <a href="#" className="text-gray-400 hover:text-black transition" aria-label="Instagram">
                <Instagram className="w-4 h-4" />
              </a>
              <a href="#" className="text-gray-400 hover:text-black transition" aria-label="Twitter">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="text-gray-400 hover:text-black transition" aria-label="GitHub">
                <Github className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick links columns */}
          <div>
            <h3 className="text-xs font-sans font-black uppercase tracking-widest text-black mb-4">
              Explore Collections
            </h3>
            <ul className="space-y-2.5 text-xs font-sans text-gray-400">
              <li>
                <button onClick={() => setView('shop')} className="hover:text-black transition text-left font-medium">
                  Outerwear & Parkas
                </button>
              </li>
              <li>
                <button onClick={() => setView('shop')} className="hover:text-black transition text-left font-medium">
                  Utility Cargo Pants
                </button>
              </li>
              <li>
                <button onClick={() => setView('shop')} className="hover:text-black transition text-left font-medium">
                  Graphic Boxy Tees
                </button>
              </li>
              <li>
                <button onClick={() => setView('shop')} className="hover:text-black transition text-left font-medium">
                  Brutalist Footwear
                </button>
              </li>
              <li>
                <button onClick={() => setView('shop')} className="hover:text-black transition text-left font-medium">
                  Cyber Accessories
                </button>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-sans font-black uppercase tracking-widest text-black mb-4">
              Vault Support
            </h3>
            <ul className="space-y-2.5 text-xs font-sans text-gray-400">
              <li><a href="#" className="hover:text-black transition font-medium">Track Despatch</a></li>
              <li><a href="#" className="hover:text-black transition font-medium">30-Day Returns Policy</a></li>
              <li><a href="#" className="hover:text-black transition font-medium">Authenticity Guarantee</a></li>
              <li><a href="#" className="hover:text-black transition font-medium">Secure Payments</a></li>
              <li><a href="#" className="hover:text-black transition font-medium">Get Support Support</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-sans font-black uppercase tracking-widest text-black mb-4">
              Corporate / Legals
            </h3>
            <ul className="space-y-2.5 text-xs font-sans text-gray-400 font-medium">
              <li><a href="#" className="hover:text-black transition">Sustainability Charter</a></li>
              <li><a href="#" className="hover:text-black transition">Terms of Service</a></li>
              <li><a href="#" className="hover:text-black transition">Privacy Policy</a></li>
              <li><a href="#" className="hover:text-black transition">Cookies Config</a></li>
              <li><a href="#" className="hover:text-black transition">Sitemap Archive</a></li>
            </ul>
          </div>

        </div>

        {/* Lower footer checkout safe statement */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-10 text-[10px] font-mono text-gray-400 uppercase tracking-widest font-bold" id="footer-lower">
          <div>
            © {currentYear} NEO.GRAIL INC. ALL COUTURE RESERVED.
          </div>
          <div className="flex flex-wrap gap-4 items-center justify-center">
            <span>SECURE PAYMENT VIA CHROME • STRIPE • APPLE PAY • VISA</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
