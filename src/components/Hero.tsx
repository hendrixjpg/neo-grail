import React from 'react';
import { ArrowUpRight, Sparkles, TrendingUp, ShieldCheck, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { HERO_IMAGE } from '../data';

interface HeroProps {
  onShopClick: () => void;
}

export default function Hero({ onShopClick }: HeroProps) {
  return (
    <div className="relative bg-[#FAFAFA] border-b border-gray-100 overflow-hidden" id="hero-section">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Copywriting & Editorial Messaging */}
          <div className="lg:col-span-7 relative z-10">
            
            {/* Minimalist Pill Tag */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50 border border-blue-100 mb-6"
              id="hero-badge"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span className="text-[10px] font-mono tracking-widest uppercase text-blue-600 font-bold">
                Drop 001 — S/S 2026 Collection
              </span>
            </motion.div>

            {/* Premium Large Typography */}
            <motion.h1
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.1 }}
              className="text-5xl sm:text-7xl md:text-8xl font-sans font-black tracking-tighter uppercase leading-[0.9] mb-6 text-black"
              id="hero-title"
            >
              Wear Your <br />
              <span className="text-gray-300">Identity</span>
            </motion.h1>

            {/* Intro Copy */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-gray-500 text-sm sm:text-base md:text-lg leading-relaxed mb-8 max-w-lg font-medium italic"
              id="hero-description"
            >
              A fusion of high-fashion luxury and architectural streetwear. Designed for the generation that refuses to be defined or fit into mainstream paradigms.
            </motion.p>

            {/* Double action buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="flex flex-wrap gap-4 items-center mb-12"
              id="hero-actions"
            >
              <button
                onClick={onShopClick}
                className="group px-8 py-4 bg-black text-white font-sans text-xs uppercase font-bold tracking-widest rounded-full hover:bg-gray-800 transition-colors flex items-center gap-3 shadow-lg shadow-black/10"
                id="hero-shop-now-btn"
              >
                Shop Collection
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
              </button>
              <button
                onClick={() => {
                  const trendingSection = document.getElementById('trending-products');
                  if (trendingSection) {
                    trendingSection.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="px-8 py-4 bg-transparent text-black font-sans text-xs uppercase font-bold tracking-widest rounded-full border border-black hover:bg-black hover:text-white transition-all duration-300"
                id="hero-lookbook-btn"
              >
                View Lookbook
              </button>
            </motion.div>

          </div>

          {/* Right Column: Highlight Product Portrait */}
          <div className="lg:col-span-5 flex justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative w-full max-w-md aspect-[3/4] bg-gray-200 rounded-3xl overflow-hidden shadow-2xl border border-gray-100"
              id="hero-image-container"
            >
              <img
                src={HERO_IMAGE}
                alt="NEO.GRAIL S/S Editorial"
                className="w-full h-full object-cover object-center transform hover:scale-105 transition-transform duration-700"
                referrerPolicy="no-referrer"
                id="hero-bg-img"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
              <div className="absolute bottom-6 left-6 text-white">
                <span className="text-[10px] font-bold uppercase tracking-widest text-blue-400 block mb-1">Editorial Pick</span>
                <h4 className="text-sm font-black uppercase tracking-wider">Aero Tech Blazer</h4>
              </div>
            </motion.div>
          </div>

        </div>

        {/* Feature Highlights Grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-gray-100 pt-10 mt-12"
          id="hero-features"
        >
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-2xl bg-white border border-gray-100 text-blue-600 shadow-sm">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-sans font-bold tracking-widest uppercase text-black">450+ GSM COUTURE</h3>
              <p className="text-xs text-gray-400 font-sans mt-1">Super heavy drape & custom patterns.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-2xl bg-white border border-gray-100 text-blue-600 shadow-sm">
              <TrendingUp className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-sans font-bold tracking-widest uppercase text-black">LIMITED GRAILS</h3>
              <p className="text-xs text-gray-400 font-sans mt-1">Small batch drops. No fast-fashion waste.</p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="p-3 rounded-2xl bg-white border border-gray-100 text-blue-600 shadow-sm">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-sans font-bold tracking-widest uppercase text-black">NEXT-DAY DESPATCH</h3>
              <p className="text-xs text-gray-400 font-sans mt-1">Fully tracked & premium insured shipping.</p>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
