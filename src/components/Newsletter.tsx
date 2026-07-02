import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function Newsletter() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubmitted(true);
    setEmail('');
  };

  return (
    <div className="bg-zinc-50 border-y border-zinc-100 py-20 sm:py-24" id="newsletter-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        
        {/* Elegant small badge */}
        <div className="inline-flex items-center gap-2 px-3 py-1 bg-black text-white rounded-full mb-6">
          <span className="text-[9px] font-sans uppercase tracking-widest font-black">
            MEMBERS ONLY ACCESS
          </span>
        </div>

        {/* Large Headline */}
        <h2 className="text-3xl sm:text-5xl font-sans font-black tracking-tighter uppercase text-zinc-950 mb-4">
          BECOME A MEMBER
        </h2>
        
        <p className="max-w-md mx-auto text-zinc-500 text-sm tracking-tight leading-relaxed mb-8 font-sans font-medium">
          Join the collective to unlock exclusive athletic releases, priority streetwear drops, and early lookbook access.
        </p>

        <AnimatePresence mode="wait">
          {!submitted ? (
            <motion.form
              key="newsletter-form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={handleSubscribe}
              className="max-w-md mx-auto flex items-center bg-white border border-zinc-200 rounded-full p-1.5 focus-within:border-black focus-within:ring-1 focus-within:ring-black transition-all duration-300"
              id="newsletter-form"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                className="flex-grow bg-transparent border-none text-xs text-black placeholder-zinc-400 px-4 focus:outline-none font-sans font-medium"
              />
              <button
                type="submit"
                className="py-2.5 px-6 bg-black text-white hover:bg-zinc-800 rounded-full transition duration-300 flex items-center justify-center shrink-0 font-sans text-xs uppercase font-extrabold tracking-wider"
                aria-label="Subscribe"
              >
                Sign Up
              </button>
            </motion.form>
          ) : (
            <motion.div
              key="newsletter-success"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-md mx-auto p-4 rounded-full bg-black text-white text-xs font-sans uppercase tracking-wider flex items-center justify-center gap-2"
              id="newsletter-success-msg"
            >
              <Check className="w-4 h-4 text-emerald-400" />
              WELCOME TO THE COLLECTIVE. ACCESS CONFIRMED.
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
