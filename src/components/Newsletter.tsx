import React, { useState } from 'react';
import { ArrowRight, Sparkles, Check } from 'lucide-react';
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
    <div className="bg-[#FAFAFA] border-y border-gray-100 py-16 sm:py-20" id="newsletter-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        
        {/* Animated small badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-blue-50 border border-blue-100 rounded-full mb-6">
          <Sparkles className="w-3 h-3 text-blue-600" />
          <span className="text-[10px] font-mono uppercase tracking-widest text-blue-600 font-bold">
            SECURE FIRST ACCESS
          </span>
        </div>

        {/* Large Headline */}
        <h2 className="text-3xl sm:text-5xl font-sans font-black tracking-tighter uppercase text-black mb-4">
          Never Miss A Drop.
        </h2>
        
        <p className="max-w-lg mx-auto text-gray-500 text-xs sm:text-sm tracking-wide leading-relaxed mb-8">
          Join our global streetwear community. Get priority SMS/Email alerts for limited-release drops, 
          exclusive archives, and members-only lookbook previews.
        </p>

        <AnimatePresence mode="wait">
          {!submitted ? (
            <motion.form
              key="newsletter-form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={handleSubscribe}
              className="max-w-md mx-auto flex items-center bg-white border border-gray-100 rounded-2xl p-1.5 focus-within:border-gray-300 transition-all duration-300"
              id="newsletter-form"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email for drop alerts..."
                className="flex-grow bg-transparent border-none text-xs text-black placeholder-gray-400 px-4 focus:outline-none font-sans"
              />
              <button
                type="submit"
                className="p-3.5 bg-black text-white hover:bg-blue-600 rounded-xl transition duration-300 flex items-center justify-center shrink-0"
                aria-label="Subscribe"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </motion.form>
          ) : (
            <motion.div
              key="newsletter-success"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-md mx-auto p-4 rounded-xl bg-blue-50 border border-blue-200 text-blue-600 text-xs font-mono uppercase tracking-widest flex items-center justify-center gap-2"
              id="newsletter-success-msg"
            >
              <Check className="w-4 h-4" />
              Secure: Email locked in. Prepare for the next Drop.
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
